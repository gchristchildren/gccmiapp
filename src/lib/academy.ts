import type { SupabaseClient } from "@supabase/supabase-js";
import { academySubjects } from "@/lib/content";
import type { AcademyStatus, Database } from "@/lib/database.types";

type Db = SupabaseClient<Database>;

export const academyStatuses: { value: AcademyStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "enrolled", label: "Enrolled" },
  { value: "cancelled", label: "Cancelled" },
];

export type AcademyFilter = { subject?: string; status?: AcademyStatus };

export function parseAcademyFilter(p: { subject?: string; status?: string }): AcademyFilter {
  return {
    subject: academySubjects.includes(p.subject ?? "") ? p.subject : undefined,
    status: academyStatuses.find((s) => s.value === p.status)?.value,
  };
}

export type AcademyRow = {
  id: string;
  status: AcademyStatus;
  subjects: string[];
  note: string | null;
  createdAt: string;
  child: { name: string; ageGroup: string; dob: string };
  parent: { name: string; email: string; phone: string; country: string };
};

/** Academy registrations with child and parent details, for admins. */
export async function loadAcademy(db: Db, filter: AcademyFilter = {}): Promise<AcademyRow[]> {
  let q = db.from("academy_registrations").select("*").order("created_at", { ascending: false });
  if (filter.status) q = q.eq("status", filter.status);
  if (filter.subject) q = q.contains("subjects", [filter.subject]);
  const { data: regs } = await q;
  if (!regs?.length) return [];
  const [{ data: kids }, { data: parents }] = await Promise.all([
    db.from("children").select("id, first_name, last_name, age_group, date_of_birth").in("id", regs.map((r) => r.child_id)),
    db.from("profiles").select("id, full_name, email, phone, country").in("id", [...new Set(regs.map((r) => r.parent_id))]),
  ]);
  return regs.map((r) => {
    const k = (kids ?? []).find((x) => x.id === r.child_id);
    const p = (parents ?? []).find((x) => x.id === r.parent_id);
    return {
      id: r.id,
      status: r.status,
      subjects: r.subjects,
      note: r.note,
      createdAt: r.created_at,
      child: { name: k ? `${k.first_name} ${k.last_name}` : "(removed)", ageGroup: k?.age_group ?? "", dob: k?.date_of_birth ?? "" },
      parent: { name: p?.full_name || "(no name)", email: p?.email ?? "", phone: p?.phone ?? "", country: p?.country ?? "" },
    };
  });
}
