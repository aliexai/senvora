import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import { getContent, getContentJson } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import PageHeader from "@/components/site/page-header";
import CtaBand from "@/components/site/cta-band";

export const metadata: Metadata = {
  title: "Our Process",
  description:
    "How SENVORA Technologies takes a project from discovery to delivery: discovery, planning, design and development, testing, and ongoing support.",
};

type ProcessItem = { step: string; title: string; body: string };

const DELIVERABLES: Record<string, string[]> = {
  "Discovery & Consultation": ["Discovery workshop notes", "Requirements & risk register"],
  "Planning & Strategy": ["Scoped statement of work", "Architecture and milestone plan"],
  "Design & Development": ["Interface design system", "Weekly working builds"],
  "Testing & Quality Assurance": ["Test execution log", "Security verification report"],
  "Delivery & Support": ["Production release", "Handover docs & training", "Support window"],
};

export default async function ProcessPage() {
  const [items, headline, principles] = await Promise.all([
    getContentJson<ProcessItem[]>("process.items", []),
    getContent("trust.headline", "Technology That Moves Your Business Forward."),
    getContentJson<string[]>(
      "process.principles",
      [
        "One point of contact from kickoff to launch",
        "Written scope before any build work begins",
        "Working software shown every week",
        "Security verified before release, not after",
        "Source code and documentation handed over in full",
      ],
    ),
  ]);

  return (
    <>
      <PageHeader
        index="04"
        eyebrow="Our process"
        title={<>A process built to remove <span className="text-accent-deep">surprises</span>.</>}
        lede={headline}
      />

      <section className="border-b border-line bg-white">
        <div className="container-x py-16 md:py-24">
          <ol className="relative">
            {items.map((p, i) => (
              <Reveal as="li" key={p.title} delay={0.05 * i}>
                <div className="grid gap-6 border-t border-line py-10 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-2">
                    <span className="font-mono text-[2.4rem] leading-none font-medium text-line-strong">
                      {p.step || String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="md:col-span-5">
                    <h2 className="text-[1.35rem] leading-snug font-semibold text-ink sm:text-[1.6rem]">{p.title}</h2>
                    <p className="mt-3 text-[0.95rem] leading-relaxed text-mute">{p.body}</p>
                  </div>
                  <div className="md:col-span-5">
                    <div className="rounded-lg border border-line bg-tint p-5">
                      <p className="label text-accent-deep">Deliverables</p>
                      <ul className="mt-3 space-y-2">
                        {(DELIVERABLES[p.title] ?? ["Progress update", "Documented handover"]).map((d) => (
                          <li key={d} className="flex items-start gap-2.5 text-[0.875rem] text-ink-soft">
                            <Check size={15} className="mt-0.5 shrink-0 text-accent-deep" strokeWidth={2.4} />
                            {d}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
          <div className="border-t border-line" />
        </div>
      </section>

      <section className="border-b border-line bg-tint">
        <div className="container-x grid gap-10 py-16 md:grid-cols-12 md:py-20">
          <Reveal className="md:col-span-5">
            <SectionLabel index="04.1">How we operate</SectionLabel>
            <h2 className="mt-6 text-[1.6rem] leading-[1.2] font-semibold text-ink sm:text-[1.95rem]">
              Working principles that hold on a bad week, not just a good one.
            </h2>
          </Reveal>
          <Reveal className="md:col-span-7" delay={0.08}>
            <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
              {principles.map((pr) => (
                <li key={pr} className="flex items-start gap-3 bg-white p-5 text-[0.9rem] text-ink-soft">
                  <Check size={15} className="mt-0.5 shrink-0 text-accent-deep" strokeWidth={2.4} />
                  {pr}
                </li>
              ))}
            </ul>
            <Link href="/contact?topic=project" className="btn btn-primary mt-8">
              Start with a consultation
              <ArrowUpRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand index="04.2" />
    </>
  );
}
