import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, Check } from "lucide-react";
import { getContent, getServices } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import PageHeader from "@/components/site/page-header";
import ServiceIcon from "@/components/site/service-icon";
import CtaBand from "@/components/site/cta-band";

export async function generateMetadata(): Promise<Metadata> {
  const description = await getContent(
    "seo.defaultDescription",
    "Cybersecurity, software development, web solutions and digital innovation services.",
  );
  return {
    title: "Services",
    description: `Our services — penetration testing, web development, POS systems, custom software and more. ${description}`.slice(0, 170),
  };
}

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <>
      <PageHeader
        index="02"
        eyebrow="Services"
        title={<>Six services that keep businesses <span className="text-accent-deep">secure</span> and running.</>}
        lede="From authorised security testing to the software that runs your counter — every engagement is scoped, documented and delivered by the same engineering team."
      />

      <section className="border-b border-line bg-white">
        <div className="container-x py-16 md:py-20">
          <div className="flex flex-col gap-16 md:gap-20">
            {services.map((s, i) => (
              <Reveal key={s.id}>
                <article className="grid items-center gap-8 md:grid-cols-12 md:gap-12">
                  <div className={`md:col-span-5 ${i % 2 === 1 ? "md:order-2" : ""}`}>
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-tint">
                      {s.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.image}
                          alt={s.title}
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="tech-grid h-full w-full" />
                      )}
                      <span className="absolute left-3 top-3 flex h-9 items-center rounded border border-line bg-white/95 px-3 font-mono text-[0.7rem] tracking-[0.16em] text-accent-deep backdrop-blur">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  <div className={`md:col-span-7 ${i % 2 === 1 ? "md:order-1" : ""}`}>
                    <span className="flex h-12 w-12 items-center justify-center rounded-md bg-ink text-accent">
                      <ServiceIcon name={s.icon} size={22} />
                    </span>
                    <h2 className="mt-5 text-[1.4rem] leading-snug font-semibold text-ink sm:text-[1.7rem]">
                      {s.title}
                    </h2>
                    <p className="mt-4 max-w-2xl text-[0.95rem] leading-relaxed text-mute">{s.summary}</p>

                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-[0.875rem] text-ink-soft">
                          <Check size={15} className="mt-0.5 shrink-0 text-accent-deep" strokeWidth={2.4} />
                          {f}
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={`/services/${s.slug}`}
                      className="mt-7 inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-ink transition-colors hover:text-accent-deep"
                    >
                      View service details
                      <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>

          {services.length === 0 && (
            <div className="card p-8 text-[0.95rem] text-mute">
              No services are published yet. Add them from the admin dashboard.
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-line bg-tint">
        <div className="container-x py-16">
          <Reveal className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <SectionLabel index="02.1">Security engagements</SectionLabel>
              <h2 className="mt-5 text-[1.4rem] leading-snug font-semibold text-ink sm:text-[1.65rem]">
                Testing is performed with explicit client authorisation.
              </h2>
            </div>
            <div className="md:col-span-7">
              <p className="text-[0.95rem] leading-relaxed text-ink-soft">
                Every penetration testing engagement begins with a written scope, a named authorising contact and agreed
                testing windows. We test only the systems listed in that scope, using the credentials and access
                provided, and we report findings directly to you — never to third parties. Test data is handled
                confidentially and destroyed after the engagement unless retention is requested in writing.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand index="02.2" />
    </>
  );
}
