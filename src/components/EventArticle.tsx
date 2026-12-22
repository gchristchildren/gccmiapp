import { ArrowLeft, BookOpen, CalendarDays, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import { CoverImage } from "@/components/CoverImage";
import { RichText } from "@/components/RichText";
import { ButtonLink } from "@/components/ui";
import { formatDate } from "@/lib/content";
import { eventTextPreview, eventTextToBlocks } from "@/lib/eventText";

export type ArticleEvent = {
  title: string;
  category: string;
  starts_on: string;
  time_label: string;
  venue: string;
  address: string;
  summary: string;
  register_url: string | null;
  label?: string | null;
};

const wrap = "mx-auto w-full px-4 sm:px-6";

/**
 * The top of an event's page, laid out like a blog post: title, date line, cover picture, the write-up and an
 * "Event details" box. Used on the public event page and in the admin preview, so both always look the same.
 */
export function EventArticle({ event, cover, past }: { event: ArticleEvent; cover?: { src: string; thumb: string | null; caption: string | null } | null; past: boolean }) {
  const words = event.summary ? eventTextPreview(event.summary).split(" ").length : 0;
  const minutes = words > 120 ? Math.max(1, Math.round(words / 200)) : 0;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue} ${event.address}`)}`;
  const date = event.starts_on ? formatDate(event.starts_on) : "Date to be set";

  return (
    <>
      <div className={`${wrap} max-w-3xl pt-10 sm:pt-14`}>
        <Link href="/events" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-brand"><ArrowLeft className="size-4" /> All events</Link>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-brand-soft px-3 py-1 text-brand">{event.label || event.category}</span>
          <span className="rounded-full border border-line px-3 py-1 text-muted">{past ? "Past event" : "Upcoming event"}</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">{event.title || "Event title"}</h1>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-y border-line py-4 text-sm text-muted">
          <li className="flex items-center gap-2"><CalendarDays className="size-4 text-brand" />{date}</li>
          {event.time_label && <li className="flex items-center gap-2"><Clock className="size-4 text-brand" />{event.time_label}</li>}
          {event.venue && <li className="flex items-center gap-2"><MapPin className="size-4 text-brand" />{event.venue}</li>}
          {minutes > 0 && <li className="flex items-center gap-2"><BookOpen className="size-4 text-brand" />{minutes} min read</li>}
        </ul>
      </div>

      {cover && (
        <figure className={`${wrap} mt-8 max-w-4xl`}>
          <CoverImage src={cover.src} blurSrc={cover.thumb} alt={cover.caption || event.title} fit="natural" className="rounded-3xl border border-line" />
          {cover.caption && <figcaption className="mt-2 text-center text-sm text-muted">{cover.caption}</figcaption>}
        </figure>
      )}

      <div className={`${wrap} max-w-3xl py-10 sm:py-12`}>
        {event.summary.trim() ? (
          <div className="text-[1.05rem] leading-8 sm:text-lg sm:leading-8">
            <RichText text={eventTextToBlocks(event.summary)} />
          </div>
        ) : (
          <p className="text-muted">More details will be added here soon.</p>
        )}

        <aside className="mt-12 rounded-3xl border border-line bg-surface p-6 shadow-card">
          <h2 className="text-lg font-bold">Event details</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div className="flex gap-3"><CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Date</dt><dd className="text-muted">{date}</dd></div></div>
            {event.time_label && <div className="flex gap-3"><Clock className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Time</dt><dd className="text-muted">{event.time_label}</dd></div></div>}
            {event.venue && <div className="flex gap-3 sm:col-span-2"><MapPin className="mt-0.5 size-4 shrink-0 text-brand" /><div><dt className="font-semibold">Venue</dt><dd className="text-muted">{event.venue}{event.address ? `, ${event.address}` : ""}</dd></div></div>}
          </dl>
          <div className="mt-5 flex flex-wrap gap-3">
            {!past && (event.register_url ? <ButtonLink href={event.register_url} external>Register</ButtonLink> : <ButtonLink href="/events">Register on the events page</ButtonLink>)}
            {event.venue && <ButtonLink href={map} variant="secondary" external>Open map</ButtonLink>}
          </div>
        </aside>
      </div>
    </>
  );
}
