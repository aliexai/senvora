import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, ShieldCheck, Code2, Layers, Check } from "lucide-react";
import {
  getContent,
  getContentJson,
  getPublishedProjects,
  getServices,
} from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import ProjectCard from "@/components/site/project-card";
import ServiceIcon from "@/components/site/service-icon";
import CeoSection from "@/components/site/ceo-section";
import CtaBand from "@/components/site/cta-band";

export async function generateMetadata(): Promise<Metadata> {
  const [title, description] = await Promise.all([
    getContent("seo.siteTitle", "SENVORA Technologies — Secure. Build. Innovate."),
    getContent("seo.defaultDescription", ""),
  ]);
  const ogImage = await getContent("seo.ogImage", "/images/hero.jpg");
  return {
    title,
    description,
    openGraph: { title, description, images: [{ url: ogImage }] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

type WhyItem = { title: string; body: string };
type ProcessItem = { step: string; title: string; body: string };

const EXPERTISE = [
  {
    icon: ShieldCheck,
    title: "Cybersecurity",
    body: "Authorised penetration testing, vulnerability assessment and threat analysis across web and mobile applications.",
  },
  {
    icon: Code2,
    title: "Software Engineering",
    body: "Custom business software, POS platforms and databases engineered for reliability and long-term maintenance.",
  },
  {
    icon: Layers,
    title: "Digital Solutions",
    body: "Websites, landing pages and product interfaces built to represent your brand and convert your audience.",
  },
];

export default async function HomePage() {
  const [
    headline,
    sub,
    primaryCta,
    secondaryCta,
    eyebrow,
    trustHeadline,
    whyItems,
    processItems,
    services,
    featured,
  ] = await Promise.all([
    getContent("hero.headline", "Secure Digital Solutions. Smarter Business."),
    getContent("hero.subheadline", ""),
    getContent("hero.primaryCta", "Explore Our Services"),
    getContent("hero.secondaryCta", "Start a Project"),
    getContent("hero.eyebrow", "Secure. Build. Innovate."),
    getContent("trust.headline", "Technology That Moves Your Business Forward."),
    getContentJson<WhyItem[]>("why.items", []),
    getContentJson<ProcessItem[]>("process.items", []),
    getServices(),
    getPublishedProjects({ featured: true, limit: 6 }),
  ]);

  const fallbackWhy: WhyItem[] = [];
  const why = whyItems.length ? whyItems : fallbackWhy;
  const process = processItems;

  return (
    <>
      {/* ------------------------------------------------------------ HERO */}
      <section className="relative overflow-hidden border-b border-line bg-white">
        <div className="tech-grid absolute inset-0 opacity-60" aria-hidden />
        <div className="container-x relative grid gap-12 py-16 md:grid-cols-12 md:gap-8 md:py-24">
          <div className="md:col-span-6 md:pr-6 lg:col-span-6">
            <Reveal>
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
                <span className="label text-accent-deep">{eyebrow}</span>
              </div>
            </Reveal>

            <Reveal delay={0.08}>
              <h1 className="mt-6 text-[2.35rem] leading-[1.06] font-semibold tracking-[-0.03em] text-ink sm:text-[3.1rem] lg:text-[3.7rem]">
                {headline}
              </h1>
            </Reveal>

            <Reveal delay={0.16}>
              <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-mute sm:text-[1.075rem]">{sub}</p>
            </Reveal>

            <Reveal delay={0.24}>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/services" className="btn btn-primary">
                  {primaryCta}
                  <ArrowUpRight size={16} strokeWidth={2.2} />
                </Link>
                <Link href="/contact?topic=project" className="btn btn-ghost">
                  {secondaryCta}
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.32}>
              <div className="mt-12 border-t border-line pt-5">
                <p className="label mb-3 text-mute">Core capabilities</p>
                <ul className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-[0.72rem] tracking-wide text-ink-soft uppercase">
                  {services.slice(0, 6).map((s) => (
                    <li key={s.id} className="flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-accent" aria-hidden />
                      {s.title}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>

          <Reveal className="md:col-span-6 lg:col-span-6" delay={0.15} y={28}>
            <div className="relative">
              <div className="absolute -inset-4 hidden rounded-xl border border-line bg-tint/60 md:block" aria-hidden />
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-tint shadow-[var(--shadow-lift)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero.jpg"
                  alt="Laptop displaying a security operations dashboard on a clean white desk"
                  className="h-full w-full object-cover"
                  loading="eager"
                  width={1536}
                  height={1024}
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-panel/25 via-transparent to-transparent" aria-hidden />
              </div>

              <div className="absolute -bottom-6 left-4 rounded-lg border border-line bg-white px-4 py-3 shadow-[var(--shadow-soft)] sm:left-8">
                <p className="label text-accent-deep">Authorised testing</p>
                <p className="mt-1 font-mono text-[0.72rem] tracking-wide text-mute">
                  OWASP · SIGNED SCOPE · REPORTED FINDINGS
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* -------------------------------------------------- TRUST & EXPERTISE */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <div className="grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <SectionLabel index="01">Expertise</SectionLabel>
              <h2 className="mt-6 max-w-md text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
                {trustHeadline}
              </h2>
            </Reveal>

            <div className="grid gap-8 md:col-span-7 md:grid-cols-3 md:gap-6">
              {EXPERTISE.map((e, i) => (
                <Reveal key={e.title} delay={0.06 * i}>
                  <div className="h-full">
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-md border border-line bg-tint text-accent-deep">
                        <e.icon size={20} strokeWidth={1.7} />
                      </span>
                      <span className="label text-line-strong">0{i + 1}</span>
                    </div>
                    <h3 className="mt-5 text-[1.05rem] font-semibold text-ink">{e.title}</h3>
                    <p className="mt-2.5 text-[0.9rem] leading-relaxed text-mute">{e.body}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- SERVICES */}
      <section className="border-b border-line bg-tint">
        <div className="container-x py-20 md:py-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="02">Services</SectionLabel>
              <h2 className="mt-6 max-w-xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
                Six services. One accountable engineering team.
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-ink transition-colors hover:text-accent-deep"
            >
              All services
              <ArrowUpRight size={15} />
            </Link>
          </Reveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.id} delay={0.05 * (i % 3)}>
                <Link
                  href={`/services/${s.slug}`}
                  className="card card-hover group flex h-full flex-col p-6"
                >
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-accent transition-colors group-hover:bg-accent group-hover:text-ink">
                      <ServiceIcon name={s.icon} size={22} />
                    </span>
                    <span className="label text-line-strong">0{i + 1}</span>
                  </div>
                  <h3 className="mt-6 text-[1.02rem] leading-snug font-semibold text-ink">{s.title}</h3>
                  <p className="mt-3 flex-1 text-[0.875rem] leading-relaxed text-mute">{s.summary}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-ink transition-colors group-hover:text-accent-deep">
                    Learn More
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------- FEATURED PROJECTS */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionLabel index="03">Selected work</SectionLabel>
              <h2 className="mt-6 max-w-xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
                Featured projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-ink transition-colors hover:text-accent-deep"
            >
              View portfolio
              <ArrowUpRight size={15} />
            </Link>
          </Reveal>

          {featured.length > 0 ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, i) => (
                <Reveal key={p.id} delay={0.05 * (i % 3)}>
                  <ProjectCard project={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="card mt-12 flex flex-col items-start gap-4 p-8">
              <p className="label text-accent-deep">Portfolio in progress</p>
              <p className="max-w-xl text-[0.95rem] leading-relaxed text-mute">
                No projects are published yet. Real case studies are added from the admin dashboard — until then the
                portfolio stays empty rather than showing invented client work.
              </p>
              <Link href="/contact" className="btn btn-ghost">
                Start a project
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------ WHY US */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <Reveal>
            <SectionLabel index="04">Why SENVORA</SectionLabel>
            <h2 className="mt-6 max-w-2xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
              Why choose SENVORA?
            </h2>
          </Reveal>

          {why.length > 0 && (
            <div className="mt-12 grid gap-x-14 md:grid-cols-2">
              {why.map((w, i) => (
                <Reveal key={w.title} delay={0.04 * (i % 2)}>
                  <div className="flex gap-5 border-t border-line py-7">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-deep">
                      <Check size={13} strokeWidth={2.5} />
                    </span>
                    <div>
                      <div className="flex items-baseline gap-3">
                        <span className="label text-line-strong">{String(i + 1).padStart(2, "0")}</span>
                        <h3 className="text-[1rem] font-semibold text-ink">{w.title}</h3>
                      </div>
                      <p className="mt-2 text-[0.9rem] leading-relaxed text-mute">{w.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------------- LEADERSHIP */}
      <CeoSection index="05" />

      {/* ----------------------------------------------------------- PROCESS */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <Reveal>
            <SectionLabel index="06">Working process</SectionLabel>
            <h2 className="mt-6 max-w-2xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
              Our working process
            </h2>
          </Reveal>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-5">
            {process.map((p, i) => (
              <Reveal as="li" key={p.title} delay={0.05 * i} className="bg-white">
                <div className="group h-full bg-white p-6 transition-colors hover:bg-tint">
                  <span className="font-mono text-[0.72rem] tracking-[0.18em] text-accent-deep">
                    {p.step || String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-4 text-[0.98rem] leading-snug font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2.5 text-[0.85rem] leading-relaxed text-mute">{p.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand index="07" />
    </>
  );
}
