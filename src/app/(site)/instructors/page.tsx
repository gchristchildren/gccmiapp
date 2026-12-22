import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import Image from "next/image";
import { Container, PageHero, SectionHeading } from "@/components/ui";
import { instructorGroups } from "@/lib/instructors";
import { GalleryTabs } from "@/components/GalleryTabs";

export const metadata = pageMeta({
  title: "Our Instructors and Team",
  description: "Meet the Bible Club teachers, Academy instructors and team members who teach children and support families at GCCMI.",
  path: "/instructors",
});

export default function Instructors() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Gallery", path: "/gallery" }, { name: "Instructors", path: "/instructors" }])} />
      <PageHero title="Our instructors" body="The teachers, leaders and mentors behind our Academy, Bible Club and Masterclass." />
      <Container className="space-y-16 py-14">
        <GalleryTabs active="instructors" />
        {instructorGroups.map((g, gi) => (
          <section key={g.group}>
            <SectionHeading eyebrow={`${g.items.length} ${g.items.length === 1 ? "person" : "people"}`} title={g.group} />
            {/* Rows of 2 / 3 / 4; an unfinished last row is centred so the section stays balanced. */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              {g.items.map((it, i) => (
                <figure key={it.src} className="w-[calc(50%-0.5rem)] overflow-hidden rounded-3xl sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] border border-line bg-surface shadow-card">
                  <div className="relative aspect-[4/5] bg-brand-soft">
                    <Image
                      src={it.src}
                      alt={`${g.group}: ${it.label}`}
                      fill
                      sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
                      className="object-cover object-top"
                      loading={gi === 0 && i < 4 ? "eager" : "lazy"}
                    />
                  </div>
                  <figcaption className="p-3 text-center">
                    <span className="inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand">{it.label}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
