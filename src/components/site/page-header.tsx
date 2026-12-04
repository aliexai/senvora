import type { ReactNode } from "react";
import { Reveal, SectionLabel } from "@/components/reveal";

export default function PageHeader({
  index,
  eyebrow,
  title,
  lede,
  children,
}: {
  index: string;
  eyebrow: string;
  title: ReactNode;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-tint">
      <div className="tech-grid absolute inset-0 opacity-70" aria-hidden />
      <div className="container-x relative py-16 md:py-20">
        <Reveal>
          <SectionLabel index={index}>{eyebrow}</SectionLabel>
          <h1 className="mt-6 max-w-3xl text-[2.1rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[2.7rem] md:text-[3.2rem]">
            {title}
          </h1>
          {lede && (
            <p className="mt-5 max-w-2xl text-[1rem] leading-relaxed text-mute sm:text-[1.05rem]">{lede}</p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </Reveal>
      </div>
    </section>
  );
}
