import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { getContent, getContentJson } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import PageHeader from "@/components/site/page-header";
import CeoSection from "@/components/site/ceo-section";
import CtaBand from "@/components/site/cta-band";

type Titled = { title: string; body: string };

export async function generateMetadata(): Promise<Metadata> {
  const description = await getContent(
    "about.intro",
    "SENVORA Technologies delivers modern cybersecurity and software development solutions.",
  );
  return {
    title: "About Us",
    description: description.slice(0, 160),
  };
}

export default async function AboutPage() {
  const [intro, mission, vision, values, expertise, trust] = await Promise.all([
    getContent("about.intro", ""),
    getContent("about.mission", ""),
    getContent("about.vision", ""),
    getContentJson<Titled[]>("about.values", []),
    getContentJson<string[]>("about.expertise", []),
    getContentJson<Titled[]>("about.trust", []),
  ]);

  return (
    <>
      <PageHeader
        index="01"
        eyebrow="About SENVORA"
        title={
          <>
            A cybersecurity and software engineering company built on{" "}
            <span className="text-accent-deep">secure by design</span>.
          </>
        }
        lede={intro}
      />

      {/* About + visual */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-12 py-20 md:grid-cols-12 md:gap-14 md:py-24">
          <Reveal className="md:col-span-7">
            <SectionLabel index="01.1">Who we are</SectionLabel>
            <h2 className="mt-6 text-[1.6rem] leading-[1.2] font-semibold text-ink sm:text-[2rem]">
              Technology decisions should reduce risk, not add it.
            </h2>
            <div className="mt-6 space-y-4 text-[0.975rem] leading-relaxed text-ink-soft">
              <p>{intro}</p>
              <p>
                Our team works across the full lifecycle — discovering the real problem, planning the architecture,
                designing the interface, engineering the system, verifying it under test, and supporting it once it is
                live. Security reviews run alongside development rather than at the end, so findings are cheaper to fix
                and easier to own.
              </p>
              <p>
                Engagements are documented, scoped and authorised. You receive source code, credentials and
                documentation as standard — because a partner you cannot leave is not a partner.
              </p>
            </div>
          </Reveal>

          <Reveal className="md:col-span-5" delay={0.1}>
            <div className="relative">
              <div className="aspect-[4/3] overflow-hidden rounded-lg border border-line bg-tint shadow-[var(--shadow-lift)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/about.jpg"
                  alt="Engineers reviewing interface and code layouts in a bright SENVORA workspace"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
                <div className="bg-white p-4">
                  <p className="label text-accent-deep">Focus</p>
                  <p className="mt-1.5 text-[0.85rem] text-ink">Security &amp; software</p>
                </div>
                <div className="bg-white p-4">
                  <p className="label text-accent-deep">Based in</p>
                  <p className="mt-1.5 text-[0.85rem] text-ink">Lahore, Pakistan</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="border-b border-line bg-tint">
        <div className="container-x grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
          <Reveal className="bg-white p-8 md:p-12">
            <p className="label text-accent-deep">Our mission</p>
            <h2 className="mt-5 text-[1.4rem] leading-snug font-semibold text-ink sm:text-[1.65rem]">{mission}</h2>
          </Reveal>
          <Reveal className="bg-white p-8 md:p-12" delay={0.08}>
            <p className="label text-accent-deep">Our vision</p>
            <h2 className="mt-5 text-[1.4rem] leading-snug font-semibold text-ink sm:text-[1.65rem]">{vision}</h2>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <Reveal>
            <SectionLabel index="01.2">Our values</SectionLabel>
            <h2 className="mt-6 max-w-2xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
              How we work when nobody is watching.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-x-14 md:grid-cols-2">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={0.04 * (i % 2)}>
                <div className="flex gap-5 border-t border-line py-7">
                  <span className="label mt-1 text-line-strong">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-[1rem] font-semibold text-ink">{v.title}</h3>
                    <p className="mt-2 text-[0.9rem] leading-relaxed text-mute">{v.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Expertise */}
      <section className="relative overflow-hidden border-b border-line bg-panel text-white">
        <div className="tech-grid-dark absolute inset-0" aria-hidden />
        <div className="container-x relative py-20 md:py-24">
          <div className="grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <div className="flex items-center gap-3">
                <span className="label text-accent">01.3</span>
                <span className="h-px w-8 bg-accent" aria-hidden />
                <span className="label text-white/50">Our expertise</span>
              </div>
              <h2 className="mt-6 text-[1.75rem] leading-[1.16] font-semibold text-white sm:text-[2.2rem]">
                Disciplines we practise daily.
              </h2>
            </Reveal>
            <Reveal className="md:col-span-7" delay={0.08}>
              <ul className="flex flex-wrap gap-2.5">
                {expertise.map((e) => (
                  <li
                    key={e}
                    className="rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[0.75rem] tracking-wide text-white/80"
                  >
                    {e}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Why businesses trust us */}
      <section className="border-b border-line bg-white">
        <div className="container-x py-20 md:py-24">
          <Reveal>
            <SectionLabel index="01.4">Why businesses trust us</SectionLabel>
            <h2 className="mt-6 max-w-2xl text-[1.75rem] leading-[1.16] font-semibold text-ink sm:text-[2.2rem]">
              Confidence comes from how the work is done.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            {trust.map((t, i) => (
              <Reveal key={t.title} delay={0.05 * (i % 2)}>
                <div className="card h-full p-6">
                  <span className="label text-accent-deep">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 text-[1rem] font-semibold text-ink">{t.title}</h3>
                  <p className="mt-2.5 text-[0.9rem] leading-relaxed text-mute">{t.body}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <Link
              href="/services"
              className="mt-10 inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-ink transition-colors hover:text-accent-deep"
            >
              Explore our services
              <ArrowUpRight size={15} />
            </Link>
          </Reveal>
        </div>
      </section>

      <CeoSection index="01.5" />
      <CtaBand index="01.6" />
    </>
  );
}
