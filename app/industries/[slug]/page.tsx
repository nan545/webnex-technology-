import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { CtaSection } from "@/components/ui/cta-section";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { getIndustry, industries } from "@/data/industries";
import { services } from "@/data/services";
import { pageMetadata } from "@/lib/seo";
import { industryGalleries } from "@/data/industry-galleries";
import { IndustryGallery } from "@/components/industries/industry-gallery";
import { DepthCard } from "@/components/ui/depth-card";

export function generateStaticParams() {
  return industries.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) return { title: "Industry not found" };
  return pageMetadata(
    industry.title,
    industry.introduction,
    `/industries/${industry.slug}`,
  );
}

export default async function IndustryDetailPage({
  params,
}: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const industry = getIndustry(slug);
  if (!industry) notFound();

  return (
    <>
      <PageHero
        description={industry.introduction}
        eyebrow="Areas of focus"
        title={industry.title}
        image={industryGalleries[industry.slug]?.[0]}
      />
      <Container>
        <section className="border-b border-border py-12 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <SectionHeading eyebrow="Sector overview" title={`Understanding ${industry.title.toLowerCase()}.`} />
            <div className="space-y-5 text-base leading-8 text-muted">
              <p>{industry.overview}</p>
              <p>{industry.valueStatement}</p>
            </div>
          </div>
        </section>
      </Container>
      <Container>
        <IndustryGallery
          images={industryGalleries[industry.slug] ?? []}
          title={industry.title}
        />
      </Container>
      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow="Common challenges" title="Problems worth understanding." />
            <ul className="mt-7 space-y-4">
              {industry.challenges.map((challenge) => (
                <li className="flex gap-3 text-sm leading-6 text-muted" key={challenge}>
                  <Check aria-hidden="true" className="mt-0.5 shrink-0 text-blue-700" size={17} />
                  {challenge}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading eyebrow="Possible solutions" title="Technology that fits the context." />
            <ul className="mt-7 space-y-4">
              {industry.solutions.map((solution) => (
                <li className="flex gap-3 text-sm leading-6 text-muted" key={solution}>
                  <Check aria-hidden="true" className="mt-0.5 shrink-0 text-blue-700" size={17} />
                  {solution}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>
      <section className="bg-slate-50 py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Related capabilities" title="Services to explore." />
          <div className="mt-8 flex flex-wrap gap-3">
            {services.slice(0, 6).map((service) => (
              <DepthCard
                className="border border-border bg-white"
                key={service.slug}
              >
                <Link
                  className="flex min-h-11 items-center gap-2 px-4 text-sm font-medium text-navy-800 hover:text-blue-700"
                  href={`/services/${service.slug}`}
                >
                  {service.title} <ArrowRight aria-hidden="true" size={14} />
                </Link>
              </DepthCard>
            ))}
          </div>
          <p className="mt-6 max-w-2xl text-sm leading-6 text-muted">
            These are general areas to explore, not a proposal for a specific
            organization. Requirements and suitable technologies depend on
            each project.
          </p>
          <ButtonLink className="mt-7" href="/contact">
            Discuss your needs <ArrowRight aria-hidden="true" size={16} />
          </ButtonLink>
        </Container>
      </section>
      <CtaSection />
    </>
  );
}
