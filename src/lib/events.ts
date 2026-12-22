import { createPublicClient } from "@/lib/supabase/public";
import type { EventCategory, GccEvent } from "@/lib/content";
import { mediaUrl } from "@/lib/media";

/** Published events from the database, mapped to the shape the site components use. */
export async function fetchPublicEvents(): Promise<GccEvent[]> {
  const db = createPublicClient();
  const [{ data }, { data: media }] = await Promise.all([
    db.from("events").select("*").eq("published", true).order("starts_on"),
    db.from("event_media").select("event_id, kind, path, thumb_path").order("created_at"),
  ]);
  const counts = new Map<string, number>();
  const covers = new Map<string, string>();
  for (const m of media ?? []) {
    counts.set(m.event_id, (counts.get(m.event_id) ?? 0) + 1);
    // The first photo added to an event is its cover picture.
    const file = m.thumb_path ?? m.path;
    if (m.kind === "image" && file && !covers.has(m.event_id)) covers.set(m.event_id, mediaUrl(file));
  }
  return (data ?? []).map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    category: e.category as EventCategory,
    date: e.starts_on,
    time: e.time_label,
    venue: e.venue || "Venue to be confirmed",
    address: e.address,
    summary: e.summary,
    registerUrl: e.register_url ?? undefined,
    mediaCount: counts.get(e.id) ?? 0,
    cover: covers.get(e.id),
    label: e.label ?? undefined,
  }));
}
