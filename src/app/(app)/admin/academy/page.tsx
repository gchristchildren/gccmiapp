import { Download } from "lucide-react";
import Link from "next/link";
import { ActionButton } from "@/components/ActionButton";
import { Card } from "@/components/ui";
import { academyStatuses, loadAcademy, parseAcademyFilter } from "@/lib/academy";
import { setAcademyStatus } from "@/lib/actions/academy";
import { requireAdmin } from "@/lib/auth";
import { academySubjects } from "@/lib/content";
import type { AcademyStatus } from "@/lib/database.types";
import { ageLabel, fmtDate } from "@/lib/format";

export const metadata = { title: "Academy registrations" };
export const dynamic = "force-dynamic";

const badge: Record<AcademyStatus, string> = {
  new: "bg-gold-soft text-gold",
  contacted: "bg-brand-soft text-brand",
  enrolled: "bg-brand text-brand-fg",
  cancelled: "bg-surface-2 text-muted",
};

export default async function AdminAcademy({ searchParams }: { searchParams: Promise<{ subject?: string; status?: string }> }) {
  const filter = parseAcademyFilter(await searchParams);
  const { supabase } = await requireAdmin();
  const [rows, all] = await Promise.all([loadAcademy(supabase, filter), loadAcademy(supabase)]);
  const qs = new URLSearchParams(Object.entries(filter).filter(([, v]) => v) as [string, string][]).toString();
  const input = "mt-1 w-full rounded-2xl border border-line bg-bg px-4 py-2.5 text-sm";
  const active = all.filter((r) => r.status !== "cancelled");
  const perSubject = academySubjects.map((s) => ({ s, n: active.filter((r) => r.subjects.includes(s)).length }));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Academy registrations</h1>
          <p className="text-sm text-muted">Parents register in the portal under GCCMI Academy. Mark each one as you follow up.</p>
        </div>
        <a href={`/admin/academy/export${qs ? `?${qs}` : ""}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-semibold hover:bg-brand-soft">
          <Download className="size-4" /> Download spreadsheet
        </a>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {academyStatuses.map((s) => (
          <Card key={s.value} className="p-4">
            <p className="text-xs font-medium text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-bold">{all.filter((r) => r.status === s.value).length}</p>
          </Card>
        ))}
      </div>

      <Card>
        <h2 className="text-sm font-bold">Children per subject</h2>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {perSubject.map(({ s, n }) => (
            <Link key={s} href={`/admin/academy?subject=${encodeURIComponent(s)}`} className="rounded-full border border-line px-3 py-1 hover:bg-brand-soft">
              {s} <strong className="ml-1">{n}</strong>
            </Link>
          ))}
        </div>
        <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <label className="text-sm font-medium">Subject
            <select name="subject" defaultValue={filter.subject ?? ""} className={input}>
              <option value="">All subjects</option>
              {academySubjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="text-sm font-medium">Status
            <select name="status" defaultValue={filter.status ?? ""} className={input}>
              <option value="">All statuses</option>
              {academyStatuses.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </label>
          <div className="flex gap-2">
            <button className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-brand-fg hover:opacity-90">Filter</button>
            {qs && <Link href="/admin/academy" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold hover:bg-brand-soft">Clear</Link>}
          </div>
        </form>
      </Card>

      <div className="space-y-3">
        {rows.map((r) => (
          <Card key={r.id} className="p-5 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-bold">
                  {r.child.name} <span className="font-normal text-muted">· {r.child.ageGroup ? ageLabel(r.child.ageGroup) : "age not given"}</span>
                </p>
                <p className="text-muted [overflow-wrap:anywhere]">
                  Parent: {r.parent.name}
                  {r.parent.email && <> · <a href={`mailto:${r.parent.email}`} className="text-brand hover:underline">{r.parent.email}</a></>}
                  {r.parent.phone && <> · {r.parent.phone}</>}
                  {r.parent.country && <> · {r.parent.country}</>}
                </p>
                <p className="mt-2"><strong>Subjects:</strong> {r.subjects.join(", ")}</p>
                {r.note && <p className="mt-1 rounded-2xl bg-surface-2 px-3 py-2 text-muted [overflow-wrap:anywhere]">{r.note}</p>}
                <p className="mt-1 text-xs text-muted">Registered {fmtDate(r.createdAt)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${badge[r.status]}`}>
                {academyStatuses.find((s) => s.value === r.status)?.label}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
              {academyStatuses.filter((s) => s.value !== r.status).map((s) => (
                <ActionButton
                  key={s.value}
                  action={setAcademyStatus}
                  fields={{ id: r.id, status: s.value }}
                  confirm={s.value === "cancelled" ? `Mark ${r.child.name}'s registration as cancelled?` : undefined}
                  className={s.value === "enrolled" ? "rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-brand-fg hover:opacity-90" : "rounded-full border border-line px-4 py-1.5 text-xs font-semibold hover:bg-brand-soft"}
                >
                  Mark {s.label.toLowerCase()}
                </ActionButton>
              ))}
            </div>
          </Card>
        ))}
        {!rows.length && <p className="text-sm text-muted">{qs ? "No registrations match these filters." : "No Academy registrations yet."}</p>}
      </div>
    </div>
  );
}
