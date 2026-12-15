import { loadAcademy, parseAcademyFilter } from "@/lib/academy";
import { requireAdmin } from "@/lib/auth";
import { ageLabel } from "@/lib/format";

export const dynamic = "force-dynamic";

// Stops spreadsheet programs running a cell as a formula (=, +, -, @ at the start).
function cell(v: string | number) {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
const csv = (rows: (string | number)[][]) => rows.map((r) => r.map(cell).join(",")).join("\r\n");

export async function GET(req: Request) {
  const { supabase, user } = await requireAdmin();
  const url = new URL(req.url);
  const filter = parseAcademyFilter({ subject: url.searchParams.get("subject") ?? undefined, status: url.searchParams.get("status") ?? undefined });
  const rows = await loadAcademy(supabase, filter);

  // Every download of personal data is recorded before it is handed over (same log as the Parents export).
  const { error } = await supabase
    .from("export_log")
    .insert({ admin_id: user.id, kind: "full", filter: { source: "academy", ...filter }, row_count: rows.length });
  if (error) return new Response("Could not record the download, so it was not made.", { status: 500 });

  const body = csv([
    ["Child", "Age group", "Date of birth", "Subjects", "Status", "Parent", "Email", "Phone", "Country", "Note", "Registered"],
    ...rows.map((r) => [
      r.child.name, r.child.ageGroup ? ageLabel(r.child.ageGroup) : "", r.child.dob, r.subjects.join("; "), r.status,
      r.parent.name, r.parent.email, r.parent.phone, r.parent.country, r.note ?? "", r.createdAt.slice(0, 10),
    ]),
  ]);
  const name = `gccmi-academy-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response("﻿" + body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
