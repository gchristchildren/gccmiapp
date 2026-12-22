-- Optional short label shown on an event's picture (e.g. "Birthday Outreach") instead of its category.
-- ADD-ONLY: one new, empty, optional column. Existing rows and columns are not changed.
alter table public.events add column if not exists label text check (label is null or length(label) <= 40);
