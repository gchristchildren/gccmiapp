import { ArrowLeft, BookOpen, CalendarDays, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/JsonLd";
import { MediaGallery } from "@/components/MediaGallery";
import { RichText } from "@/components/RichText";
import { ButtonLink, Container } from "@/components/ui";
import { formatDate } from "@/lib/content";
import { eventTextPreview, eventTextToBlocks } from "@/lib/eventText";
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
  const words = event.summary ? eventTextPreview(event.summary).split(" ").length : 0;
  const minutes = words > 120 ? Math.max(1, Math.round(words / 200)) : 0;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue} ${event.address}`)}`;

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
        <div className="mx-auto w-full px-4 sm:px-6 max-w-3xl pt-10 sm:pt-14">
          <Link href="/events" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-brand"><ArrowLeft className="size-4" /> All events</Link>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-brand-soft px-3 py-1 text-brand">{event.category}</span>
            <span className="rounded-full border border-line px-3 py-1 text-muted">{past ? "Past event" : "Upcoming event"}</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{event.title}</h1>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-4 text-sm text-muted">
            <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand" />{formatDate(event.starts_on)}</li>
            {event.time_label && <li className="flex items-center gap-2"><Clock className="size-4 text-brand" />{event.time_label}</li>}
            {event.venue && <li className="flex items-center gap-2"><MapPin className="size-4 text-brand" />{event.venue}</li>}
            {minutes > 0 && <li className="flex items-center gap-2"><BookOpen className="size-4 text-brand" />{minutes} min read</li>}
          </ul>
        </div>

        {cover && (
          <div className="mx-auto w-full px-4 sm:px-6 mt-8 max-w-4xl">
            <figure>
              <div className="relative overflow-hidden rounded-3xl border border-line bg-brand-soft">
                {/* Blurred copy fills the sides when the photo is tall or narrow. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover.thumb ?? cover.src} alt="" aria-hidden className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={cover.src} alt={cover.caption || event.title} className="relative mx-auto max-h-[75vh] w-auto max-w-full object-contain" />
              </div>
              {cover.caption && <figcaption className="mt-2 text-center text-sm text-muted">{cover.caption}</figcaption>}
            </figure>
          </div>
        )}

        <div className="mx-auto w-full px-4 sm:px-6 max-w-3xl py-10 sm:py-12">
          {event.summary ? (
            <div className="text-[1.05rem] leading-8 sm:text-lg sm:leading-8">
              <RichText text={eventTextToBlocks(event.summary)} />
            </div>
          ) : (
            <p className="text-muted">More details will be added here soon.</p>
          )}

          <aside className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-card">
            <h2 className="text-lg font-bold">Event details</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Date</dt><dd className="text-muted">{formatDate(event.starts_on)}</dd></div></div>
              {event.time_label && <div className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Time</dt><dd className="text-muted">{event.time_label}</dd></div></div>}
              {event.venue && <div className="flex gap-3 sm:col-span-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Venue</dt><dd className="text-muted">{event.venue}{event.address ? `, ${event.address}` : ""}</dd></div></div>}
            </dl>
            <div className="mt-5 flex flex-wrap gap-3">
              {!past && (event.register_url ? <ButtonLink href={event.register_url} external>Register</ButtonLink> : <ButtonLink href="/events">Register on the events page</ButtonLink>)}
              {event.venue && <ButtonLink href={map} variant="secondary" external>Open map</ButtonLink>}
            </div>
          </aside>
        </div>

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
