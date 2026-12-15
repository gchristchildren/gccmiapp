-- GCCMI Academy: parents register a child and choose subjects. Admins follow up (new -> contacted -> enrolled).
-- Adds one new table only. Nothing existing is changed or removed. Safe to run more than once.

create table if not exists public.academy_registrations (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null unique references public.children (id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete cascade,
  subjects text[] not null check (
    cardinality(subjects) between 1 and 9
    and subjects <@ array['Mathematics', 'English', 'Coding', 'Web Design', 'Music', 'French', 'Cooking', 'Microsoft Package', 'Diction']
  ),
  note text check (note is null or length(note) <= 500),
  status text not null default 'new' check (status in ('new', 'contacted', 'enrolled', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists academy_registrations_parent_id_idx on public.academy_registrations (parent_id);

alter table public.academy_registrations enable row level security;

do $$
begin
  if not exists (select 1 from pg_policies where tablename = 'academy_registrations' and policyname = 'academy: own or admin read') then
    create policy "academy: own or admin read" on public.academy_registrations for select to authenticated
      using (parent_id = (select auth.uid()) or private.is_admin());
  end if;

  -- Parents can only register their own children, and always start as 'new'.
  if not exists (select 1 from pg_policies where tablename = 'academy_registrations' and policyname = 'academy: parents register own children') then
    create policy "academy: parents register own children" on public.academy_registrations for insert to authenticated
      with check (
        parent_id = (select auth.uid()) and status = 'new'
        and exists (select 1 from public.children c where c.id = child_id and c.parent_id = (select auth.uid()))
      );
  end if;

  -- Parents can change subjects while the registration is still 'new'; admins can change anything.
  if not exists (select 1 from pg_policies where tablename = 'academy_registrations' and policyname = 'academy: parents edit new, admins edit all') then
    create policy "academy: parents edit new, admins edit all" on public.academy_registrations for update to authenticated
      using ((parent_id = (select auth.uid()) and status = 'new') or private.is_admin())
      with check ((parent_id = (select auth.uid()) and status = 'new') or private.is_admin());
  end if;

  if not exists (select 1 from pg_policies where tablename = 'academy_registrations' and policyname = 'academy: own or admin delete') then
    create policy "academy: own or admin delete" on public.academy_registrations for delete to authenticated
      using (parent_id = (select auth.uid()) or private.is_admin());
  end if;
end
$$;

grant select, insert, update, delete on public.academy_registrations to authenticated;
