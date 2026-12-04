import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getContent } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";

export default async function CtaBand({ index = "07" }: { index?: string }) {
  const [headline, sub, button] = await Promise.all([
    getContent("cta.headline", "Have an Idea? Let's Build Something Powerful."),
    getContent("cta.sub", ""),
    getContent("cta.button", "Let's Talk About Your Project"),
  ]);

  return (
    <section className="relative overflow-hidden bg-panel text-white">
      <div className="tech-grid-dark absolute inset-0" aria-hidden />
      <div
        className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/20 blur-[100px]"
        aria-hidden
      />
      <div className="container-x relative py-20 md:py-24">
        <Reveal>
          <SectionLabel index={index}>Next step</SectionLabel>
          <div className="mt-6 grid items-end gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <h2 className="max-w-3xl text-[1.9rem] leading-[1.12] font-semibold text-white sm:text-[2.6rem] md:text-[3.1rem]">
                {headline}
              </h2>
              {sub && <p className="mt-5 max-w-xl text-[0.95rem] leading-relaxed text-white/60">{sub}</p>}
            </div>
            <div className="md:col-span-4 md:justify-self-end">
              <Link href="/contact?topic=quote" className="btn btn-accent w-full sm:w-auto">
                {button}
                <ArrowUpRight size={16} strokeWidth={2.2} />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
