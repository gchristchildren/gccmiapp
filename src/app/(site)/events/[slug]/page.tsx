import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { EventArticle } from "@/components/EventArticle";
import { ButtonLink, Container } from "@/components/ui";
import { formatDate } from "@/lib/content";
import { eventTextPreview } from "@/lib/eventText";
import { toMediaItems } from "@/lib/media";
import { abs, breadcrumbSchema, pageMeta } from "@/lib/seo";
import { createPublicClient } from "@/lib/supabase/public";

// Rendered fresh on each visit so new photos and edits show straight away.
export const dynamic = "force-dynamic";

async function load(slug: string) {
  const db = createPublicClient();
  const { data: event } = await db.from("events").select("*").eq("slug", slug).eq("published", true).maybeSingle();
  if (!event) return null;
  const { data: media } = await db.from("event_media").select("id, kind, path, thumb_path, embed_url, caption").eq("event_id", event.id).order("created_at");
  return { event, items: toMediaItems(media ?? []) };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) return { title: "Event" };
  const first = d.items.find((m) => m.kind === "image");
  const text = (d.event.summary && eventTextPreview(d.event.summary)) || `${d.event.title}, ${formatDate(d.event.starts_on)}${d.event.venue ? ` at ${d.event.venue}` : ""}.`;
  return pageMeta({
    title: d.event.title,
    description: text.length > 158 ? `${text.slice(0, 155).trimEnd()}...` : text,
    path: `/events/${d.event.slug}`,
    image: first?.src ?? null,
  });
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await load(slug);
  if (!d) notFound();
  const { event, items } = d;
  const past = event.starts_on < new Date().toISOString().slice(0, 10);
  // The first photo is the cover picture; the gallery below shows everything else.
  const cover = items.find((m) => m.kind === "image");
  const rest = items.filter((m) => m !== cover);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Events", path: "/events" }, { name: event.title, path: `/events/${event.slug}` }]),
          {
            "@context": "https://schema.org",
            "@type": "Event",
            name: event.title,
            description: event.summary ? eventTextPreview(event.summary) : undefined,
            startDate: event.starts_on,
            eventStatus: "https://schema.org/EventScheduled",
            location: { "@type": "Place", name: event.venue || "To be confirmed", address: event.address || event.venue || "To be confirmed" },
            organizer: { "@id": abs("/#organization") },
            url: abs(`/events/${event.slug}`),
            image: items.find((m) => m.kind === "image")?.src,
          },
        ]}
      />
      <article>
        <EventArticle event={event} cover={cover} past={past} />

        <Container className="pb-16">
          {rest.length ? (
            <section>
              <h2 className="text-2xl font-bold">Photos and videos</h2>
              <div className="mt-6"><MediaGallery items={rest} eventTitle={event.title} /></div>
            </section>
          ) : (
            past && <p className="text-center text-muted">Photos and videos from this event will be added soon.</p>
          )}
          <div className="mt-12 text-center"><ButtonLink href="/events" variant="secondary">← See all events</ButtonLink></div>
        </Container>
      </article>
    </>
  );
}
