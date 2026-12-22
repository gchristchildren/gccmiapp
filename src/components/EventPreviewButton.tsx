"use client";

import { Eye, X } from "lucide-react";
import { useEffect, useState } from "react";
import { EventArticle, type ArticleEvent } from "@/components/EventArticle";
import { EventCard } from "@/components/EventCard";
import type { EventCategory } from "@/lib/content";

type Cover = { src: string; thumb: string | null; caption: string | null } | null;

/**
 * "Preview" button for the admin event forms. It reads what has been typed so far (nothing is saved) and shows
 * the event exactly as visitors will see it: the card on the Events page and the full post.
 */
export function EventPreviewButton({ cover = null }: { cover?: Cover }) {
  const [data, setData] = useState<ArticleEvent | null>(null);

  useEffect(() => {
    if (!data) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setData(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [data]);

  function open(e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form;
    if (!form) return;
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    setData({
      title: get("title"),
      category: get("category"),
      starts_on: get("starts_on"),
      time_label: get("time_label"),
      venue: get("venue"),
      address: get("address"),
      summary: String(f.get("summary") ?? ""),
      register_url: get("register_url") || null,
      label: get("label") || null,
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  const past = !!data?.starts_on && data.starts_on < today;

  return (
    <>
      <button type="button" onClick={open} className="inline-flex items-center justify-center gap-2 rounded-full border border-line px-6 py-3 text-sm font-semibold hover:bg-brand-soft sm:w-fit">
        <Eye className="size-4" /> Preview
      </button>

      {data && (
        <div role="dialog" aria-modal="true" aria-label="Preview of the event" className="fixed inset-0 z-50 overflow-y-auto bg-bg">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur sm:px-6">
            <p className="text-sm"><span className="font-bold">Preview</span> <span className="text-muted">· nothing has been saved yet</span></p>
            <button type="button" onClick={() => setData(null)} className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-brand-fg hover:opacity-90">
              <X className="size-4" /> Back to editing
            </button>
          </div>

          <section className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">1. How the card looks on the Events page</h2>
            <div className="mt-4 max-w-sm">
              <EventCard
                preview
                past={past}
                event={{
                  id: "preview",
                  slug: "preview",
                  title: data.title || "Event title",
                  category: (data.category || "Community Events") as EventCategory,
                  date: data.starts_on || today,
                  time: data.time_label,
                  venue: data.venue || "Venue to be confirmed",
                  address: data.address,
                  summary: data.summary,
                  registerUrl: data.register_url ?? undefined,
                  cover: cover?.thumb ?? cover?.src,
                  label: data.label ?? undefined,
                }}
              />
            </div>
            {!cover && <p className="mt-3 text-sm text-muted">No cover picture yet. After saving, add photos under &ldquo;Photos and videos&rdquo; and choose one as the cover.</p>}
          </section>

          <section className="mt-10 border-t border-line pt-6">
            <h2 className="mx-auto w-full max-w-6xl px-4 text-xs font-semibold uppercase tracking-wide text-muted sm:px-6">2. The full post (after &ldquo;Read more&rdquo;)</h2>
            <div inert className="pb-16">
              <EventArticle event={data} cover={cover} past={past} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
