"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, requireUser } from "@/lib/auth";
import { academySubjects } from "@/lib/content";
import type { AcademyStatus } from "@/lib/database.types";

const PAGE = "/portal/academy";
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (error: string): never => redirect(`${PAGE}?error=${encodeURIComponent(error)}`);
const chosenSubjects = (f: FormData) => f.getAll("subjects").map(String).filter((s) => academySubjects.includes(s));

// ---------------------------------------------------------------- parents
/** Registers a child for the Academy, or updates the subjects of a registration that is still new. */
export async function saveAcademyRegistration(f: FormData) {
  const { supabase, user } = await requireUser();
  const childId = text(f, "child_id");
  const subjects = chosenSubjects(f);
  const note = text(f, "note").slice(0, 500) || null;
  if (!childId) back("Please choose a child.");
  if (!subjects.length) back("Please tick at least one subject.");

  const { data: existing } = await supabase.from("academy_registrations").select("id, status").eq("child_id", childId).maybeSingle();
  if (existing && existing.status !== "new") back("This child is already being enrolled. Please contact us to change their subjects.");

  // RLS only allows the parent's own children, and new registrations always start as "new".
  const { error } = existing
    ? await supabase.from("academy_registrations").update({ subjects, note, updated_at: new Date().toISOString() }).eq("id", existing.id)
    : await supabase.from("academy_registrations").insert({ child_id: childId, parent_id: user.id, subjects, note });
  if (error) back("We couldn't save that. Please try again.");
  revalidatePath("/portal", "layout");
  revalidatePath("/admin/academy");
  redirect(`${PAGE}?saved=1`);
}

export async function cancelAcademyRegistration(f: FormData) {
  const { supabase } = await requireUser();
  // RLS limits this to the signed-in parent's own registrations.
  await supabase.from("academy_registrations").delete().eq("id", text(f, "id"));
  revalidatePath("/portal", "layout");
  revalidatePath("/admin/academy");
  redirect(`${PAGE}?cancelled=1`);
}

// ---------------------------------------------------------------- admins
export async function setAcademyStatus(f: FormData): Promise<{ error?: string }> {
  const { supabase } = await requireAdmin();
  const raw = text(f, "status");
  const status = (["new", "contacted", "enrolled", "cancelled"] as const).find((x): x is AcademyStatus => x === raw);
  if (!status) return { error: "Unknown status." };
  const { data, error } = await supabase.from("academy_registrations")
    .update({ status, updated_at: new Date().toISOString() }).eq("id", text(f, "id")).select("id");
  if (error || !data?.length) return { error: "That change didn't go through. Please refresh and try again." };
  revalidatePath("/admin/academy");
  revalidatePath("/portal", "layout");
  return {};
}
