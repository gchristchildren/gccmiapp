import Link from "next/link";

/** Switches between the photo gallery and the instructors page (both live under "Gallery" in the menu). */
export function GalleryTabs({ active }: { active: "photos" | "instructors" }) {
  const tab = (on: boolean) =>
    `rounded-full border px-5 py-2 text-sm font-semibold transition ${on ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface hover:bg-brand-soft"}`;
  return (
    <nav className="flex flex-wrap gap-2" aria-label="Gallery sections">
      <Link href="/gallery" className={tab(active === "photos")} aria-current={active === "photos" ? "page" : undefined}>Photos</Link>
      <Link href="/instructors" className={tab(active === "instructors")} aria-current={active === "instructors" ? "page" : undefined}>Our instructors</Link>
    </nav>
  );
}
