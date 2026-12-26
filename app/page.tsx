import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Boxes, Hotel } from "lucide-react";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";
import { industries } from "@/data/industries";
import { products } from "@/data/products";
import { serviceDivisions } from "@/data/service-content";
import { pageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = {
  ...pageMetadata(
    "Technology and Innovation for Modern Organizations",
    "NANAKAY GLOBAL TECHNOLOGIES delivers digital solutions, enterprise software, cloud infrastructure, AI automation, and technology consulting in Ghana and international markets.",
    "/",
  ),
  title: { absolute: `${siteConfig.name} | ${siteConfig.tagline}` },
  openGraph: {
    type: "website",
    locale: "en_GH",
    siteName: siteConfig.name,
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: "Digital solutions, enterprise software, cloud infrastructure, AI automation, and technology consulting.",
    url: new URL("/", siteConfig.url),
  },
};

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <Container className="home-hero-grid">
          <div className="home-hero-copy">
            <p className="home-kicker"><span />Technology for what comes next</p>
            <h1>Build systems that move your organization forward.</h1>
            <p className="home-intro">
              We design and engineer websites, enterprise software, cloud infrastructure,
              and practical automation for organizations that need technology to work—
              reliably and clearly.
            </p>
            <div className="home-actions">
              <ButtonLink href="/contact">Start a conversation <ArrowRight size={17} /></ButtonLink>
              <Link className="home-text-link" href="/services">Explore capabilities <ArrowUpRight size={16} /></Link>
            </div>
          </div>
          <div className="home-hero-media">
            <Image
              alt="Technology team collaborating in a modern workspace"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              src="/images/hero-team.webp"
            />
            <div className="home-hero-caption">
              <span>01</span>
              <p>Strategy, engineering and delivery<br />working as one practice.</p>
            </div>
          </div>
        </Container>
      </section>

      <section className="home-manifesto">
        <Container className="home-manifesto-grid">
          <p className="home-section-index">01 / Perspective</p>
          <blockquote>
            Technology should simplify operations, not add another layer of complexity.
          </blockquote>
          <div className="home-manifesto-copy">
            <p>
              NANAKAY works with leaders and teams to turn operational needs into
              maintainable digital systems—with clear ownership, disciplined delivery,
              and no unnecessary theatre.
            </p>
            <Link href="/about">About the company <ArrowUpRight size={16} /></Link>
          </div>
        </Container>
      </section>

      <section className="home-capabilities">
        <Container>
          <div className="home-section-heading">
            <p className="home-section-index">02 / Capabilities</p>
            <h2>Connected expertise.<br />One accountable team.</h2>
            <Link href="/services">View all services <ArrowUpRight size={16} /></Link>
          </div>
          <div className="capability-list">
            {serviceDivisions.map((division, index) => (
              <Link className="capability-row" href="/services" key={division.title}>
                <span className="capability-number">{String(index + 1).padStart(2, "0")}</span>
                <h3>{division.title}</h3>
                <p>{division.description}</p>
                <ArrowUpRight aria-hidden="true" className="capability-arrow" size={22} />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="home-products">
        <Container>
          <div className="home-section-heading home-section-heading-light">
            <p className="home-section-index">03 / Software</p>
            <h2>Products built around<br />real operating needs.</h2>
          </div>
          <div className="product-grid">
            {products.map((product) => {
              const Icon = product.slug === "stockflow" ? Boxes : Hotel;
              return (
                <Link className="product-feature" href="/products" key={product.slug}>
                  <div className="product-feature-meta">
                    <Icon aria-hidden="true" size={23} />
                    <span>{product.category}</span>
                  </div>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <span className="product-feature-link">Explore product <ArrowUpRight size={16} /></span>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="home-industries">
        <Container>
          <div className="home-section-heading">
            <p className="home-section-index">04 / Industry context</p>
            <h2>Built for the way<br />your sector operates.</h2>
          </div>
          <div className="industry-grid">
            {industries
              .filter((industry) => ["education", "hospitality", "retail-and-ecommerce", "restaurants", "professional-services", "smes-startups"].includes(industry.slug))
              .map((industry, index) => (
                <Link className="industry-feature" href={`/industries/${industry.slug}`} key={industry.slug}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{industry.title}</h3>
                  <ArrowUpRight aria-hidden="true" size={18} />
                </Link>
              ))}
          </div>
        </Container>
      </section>

      <section className="home-closing">
        <Container className="home-closing-grid">
          <p className="home-section-index">05 / Start here</p>
          <h2>Have a challenge worth solving?</h2>
          <div>
            <p>Tell us what your organization needs to improve. We’ll help define a practical path forward.</p>
            <ButtonLink href="/contact">Request a consultation <ArrowRight size={17} /></ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
