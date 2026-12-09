import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";
import { Users } from "lucide-react";
import { ButtonLink, Card, Container, PageHero } from "@/components/ui";
import { allTestimonials } from "@/lib/content";

export const metadata = pageMeta({
  title: "Testimonials: What Families Say About GCCMI",
  description: "Read what parents and children say about GCCMI Bible Club and our online Christian programmes for children.",
  path: "/testimonial",
});

export default function Testimonials() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Testimonials", path: "/testimonial" }])} />
      <PageHero
        title="What families are saying"
        body="Words from parents and children who are part of the GCCMI family."
      />
      <Container className="py-16">
        <div className="gap-5 md:columns-2">
          {allTestimonials.map((t) => (
            <Card key={t.name} className="mb-5 flex break-inside-avoid flex-col justify-between">
              <div className="space-y-3 text-sm">
                {t.quote.split("\n\n").map((para, i, arr) => (
                  <p key={i}>
                    {i === 0 && "“"}
                    {para}
                    {i === arr.length - 1 && "”"}
                  </p>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-brand">
                  <Users className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted">{t.role}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <ButtonLink href="/programmes/bible-club">Join Bible Club</ButtonLink>
        </div>
      </Container>
    </>
  );
}
