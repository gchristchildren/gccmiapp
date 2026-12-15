import Link from "next/link";
import { ConfirmButton } from "@/components/ConfirmButton";
import { Card } from "@/components/ui";
import { cancelAcademyRegistration, saveAcademyRegistration } from "@/lib/actions/academy";
import { requireUser } from "@/lib/auth";
import { academySubjects } from "@/lib/content";
import type { AcademyStatus } from "@/lib/database.types";
import { ageLabel } from "@/lib/format";

export const metadata = { title: "GCCMI Academy" };
export const dynamic = "force-dynamic";

const statusText: Record<AcademyStatus, { label: string; cls: string }> = {
  new: { label: "Received: we'll be in touch", cls: "bg-gold-soft text-gold" },
  contacted: { label: "We've been in touch", cls: "bg-brand-soft text-brand" },
  enrolled: { label: "Enrolled", cls: "bg-brand text-brand-fg" },
  cancelled: { label: "Cancelled", cls: "bg-surface-2 text-muted" },
};

function SubjectPicker({ chosen = [] }: { chosen?: string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">Subjects (tick all you want)</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {academySubjects.map((s) => (
          <label key={s} className="cursor-pointer">
            <input type="checkbox" name="subjects" value={s} defaultChecked={chosen.includes(s)} className="peer sr-only" />
            <span className="inline-block rounded-full border border-line px-4 py-1.5 text-sm peer-checked:border-brand peer-checked:bg-brand peer-checked:text-brand-fg peer-focus-visible:ring-2 peer-focus-visible:ring-brand">{s}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default async function PortalAcademy({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string; cancelled?: string }> }) {
  const { error, saved, cancelled } = await searchParams;
  const { supabase } = await requireUser();
  const [{ data: kids }, { data: regs }] = await Promise.all([
    supabase.from("children").select("id, first_name, last_name, age_group").order("created_at"),
    supabase.from("academy_registrations").select("*").order("created_at"),
  ]);
  const input = "mt-1 w-full rounded-2xl border border-line bg-bg px-4 py-3 text-sm";
  const ok = "rounded-2xl bg-brand-soft px-4 py-3 text-sm text-brand";
  const registered = new Set((regs ?? []).map((r) => r.child_id));
  const available = (kids ?? []).filter((k) => !registered.has(k.id));
  const kidName = (id: string) => {
    const k = (kids ?? []).find((x) => x.id === id);
    return k ? `${k.first_name} ${k.last_name}` : "Your child";
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">GCCMI Academy</h1>
        <p className="mt-1 text-sm text-muted">
          Live group classes on Zoom. Register your child and choose their subjects, and our team will contact you with class times and details.
        </p>
      </div>
      {error && <p role="alert" className="rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</p>}
      {saved && <p role="status" className={ok}>Thank you. Your Academy registration is saved and our team will be in touch.</p>}
      {cancelled && <p role="status" className={ok}>Registration cancelled.</p>}

      {(regs ?? []).map((r) => {
        const st = statusText[r.status];
        return (
          <Card key={r.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-base font-bold">{kidName(r.child_id)}</p>
                <p className="mt-1 text-sm text-muted">{r.subjects.join(", ")}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>{st.label}</span>
            </div>
            {r.status === "new" ? (
              <details className="mt-4 border-t border-line pt-4">
                <summary className="cursor-pointer text-sm font-bold">Change subjects</summary>
                <form action={saveAcademyRegistration} className="mt-3 space-y-4">
                  <input type="hidden" name="child_id" value={r.child_id} />
                  <SubjectPicker chosen={r.subjects} />
                  <label className="block text-sm font-medium">Anything we should know? (optional)<textarea name="note" rows={2} maxLength={500} defaultValue={r.note ?? ""} className={input} /></label>
                  <div className="flex flex-wrap gap-3">
                    <button className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:opacity-90">Save subjects</button>
                  </div>
                </form>
                <form action={cancelAcademyRegistration} className="mt-3">
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message={`Cancel ${kidName(r.child_id)}'s Academy registration?`} className="rounded-full border border-red-500/40 px-5 py-2 text-sm font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400">Cancel registration</ConfirmButton>
                </form>
              </details>
            ) : (
              <p className="mt-3 text-xs text-muted">To change subjects now, please <Link href="/contact" className="font-semibold text-brand hover:underline">contact us</Link>.</p>
            )}
          </Card>
        );
      })}

      <Card>
        <h2 className="font-bold">Register a child for the Academy</h2>
        {!kids?.length ? (
          <p className="mt-3 text-sm text-muted">
            First add your child on the <Link href="/portal/children" className="font-semibold text-brand hover:underline">My children</Link> page, then come back here to choose their subjects.
          </p>
        ) : !available.length ? (
          <p className="mt-3 text-sm text-muted">
            All your children are registered. To register another child, add them on the <Link href="/portal/children" className="font-semibold text-brand hover:underline">My children</Link> page first.
          </p>
        ) : (
          <form action={saveAcademyRegistration} className="mt-4 space-y-4">
            <label className="block text-sm font-medium">Child
              <select name="child_id" required defaultValue={available.length === 1 ? available[0].id : ""} className={input}>
                <option value="" disabled>Choose…</option>
                {available.map((k) => <option key={k.id} value={k.id}>{k.first_name} {k.last_name} ({ageLabel(k.age_group)})</option>)}
              </select>
            </label>
            <SubjectPicker />
            <label className="block text-sm font-medium">Anything we should know? (optional)<textarea name="note" rows={2} maxLength={500} className={input} placeholder="For example, your child's level or best days" /></label>
            <button className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-brand-fg hover:opacity-90">Register for the Academy</button>
          </form>
        )}
      </Card>
    </div>
  );
}
