import { ArrowRight, Check, MapPin } from "lucide-react";
import Link from "next/link";
import { cancelEventRegistration, registerForEvent } from "@/lib/actions/events";
import { formatDate, type GccEvent } from "@/lib/content";
import { eventTextPreview } from "@/lib/eventText";
import { CoverImage } from "@/components/CoverImage";

type Props = {
  event: GccEvent;
  past?: boolean;
  /** Registration state for the signed-in user. Omit on public/cached pages to show a "Details" link. */
  registered?: boolean;
  compact?: boolean;
  /** Admin preview: looks the same, but nothing can be clicked. */
  preview?: boolean;
};

/** Event shown as a blog-style card: cover picture, date, title, a short preview and "Read more". */
export function EventCard({ event, past = false, registered = false, compact = false, preview = false }: Props) {
  const href = `/events/${event.slug}`;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${event.venue} ${event.address}`)}`;
  const btn = "rounded-full px-4 py-2 text-sm font-semibold transition";
  return (
    <article inert={preview || undefined} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
      <Link href={href} className="relative block aspect-[16/10] overflow-hidden bg-brand-soft" aria-label={event.title}>
        {event.cover ? (
          <CoverImage src={event.cover} alt="" className="size-full" />
        ) : (
          <div className="flex size-full items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/gccmi-logo.png" alt="" className="h-20 w-auto opacity-80" />
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-brand shadow-sm">{event.label || event.category}</span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {formatDate(event.date)}{event.time ? ` · ${event.time}` : ""}
        </p>
        <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-snug"><Link href={href} className="hover:text-brand">{event.title}</Link></h3>
        {event.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{eventTextPreview(event.summary)}</p>}
        <Link href={href} className="mt-3 inline-flex w-fit items-center gap-1 text-sm font-semibold text-brand hover:underline">
          Read more <ArrowRight className="size-4" />
        </Link>

        <div className="mt-auto pt-5">
          <p className="flex items-center gap-2 border-t border-line pt-4 text-sm text-muted"><MapPin className="size-4 shrink-0 text-brand" /><span className="truncate">{event.venue}</span></p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {past ? (
              <Link href={href} className={`${btn} border border-line hover:bg-brand-soft`}>
                {event.mediaCount ? "See photos & videos" : "View event"}
              </Link>
            ) : (
              <>
                {compact ? (
                  <Link href="/events" className={`${btn} bg-brand text-brand-fg hover:opacity-90`}>Details &amp; register</Link>
                ) : event.registerUrl ? (
                  <a href={event.registerUrl} target="_blank" rel="noopener noreferrer" className={`${btn} bg-brand text-brand-fg hover:opacity-90`}>Register</a>
                ) : registered ? (
                  <form action={cancelEventRegistration} className="flex items-center gap-2">
                    <input type="hidden" name="event_id" value={event.id} />
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand"><Check className="size-4" /> You&apos;re registered</span>
                    <button className="text-xs text-muted underline">Cancel</button>
                  </form>
                ) : (
                  <form action={registerForEvent}>
                    <input type="hidden" name="event_id" value={event.id} />
                    <button className={`${btn} bg-brand text-brand-fg hover:opacity-90`}>Register</button>
                  </form>
                )}
                <a href={map} target="_blank" rel="noopener noreferrer" className={`${btn} border border-line hover:bg-brand-soft`}>Map</a>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
