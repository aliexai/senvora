import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { getServices, getServiceBySlug } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import ServiceIcon from "@/components/site/service-icon";
import CtaBand from "@/components/site/cta-band";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service not found" };
  return {
    title: service.seoTitle || service.title,
    description: service.seoDescription || service.summary,
    openGraph: { title: service.title, description: service.summary },
  };
}

export default async function ServiceDetailPage({ params }: Params) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  const others = (await getServices()).filter((s) => s.id !== service.id).slice(0, 3);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-tint">
        <div className="tech-grid absolute inset-0 opacity-70" aria-hidden />
        <div className="container-x relative py-14 md:py-20">
          <Reveal>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-mute transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} />
              All services
            </Link>

            <div className="mt-8 grid gap-10 md:grid-cols-12 md:gap-12">
              <div className="md:col-span-7">
                <span className="flex h-14 w-14 items-center justify-center rounded-md bg-ink text-accent">
                  <ServiceIcon name={service.icon} size={26} />
                </span>
                <h1 className="mt-6 text-[2rem] leading-[1.1] font-semibold tracking-[-0.03em] text-ink sm:text-[2.6rem]">
                  {service.title}
                </h1>
                <p className="mt-5 max-w-2xl text-[1rem] leading-relaxed text-mute">{service.summary}</p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/contact?topic=quote" className="btn btn-primary">
                    Request this service
                    <ArrowUpRight size={16} />
                  </Link>
                  <Link href="/contact?topic=project" className="btn btn-ghost">
                    Ask a question
                  </Link>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-lift)]">
                  {service.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={service.image}
                      alt={service.title}
                      className="h-full w-full object-cover"
                      loading="eager"
                    />
                  ) : (
                    <div className="tech-grid h-full w-full" />
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:gap-14 md:py-20">
          <Reveal className="md:col-span-7">
            <SectionLabel index="Overview">What&apos;s included</SectionLabel>
            <h2 className="mt-6 text-[1.5rem] leading-[1.2] font-semibold text-ink sm:text-[1.85rem]">
              A structured engagement with deliverables you can act on.
            </h2>
            <div className="mt-6 space-y-4 text-[0.975rem] leading-relaxed text-ink-soft">
              <p>{service.description}</p>
              <p>
                Work is delivered in clear phases with a documented scope, progress updates during the engagement and a
                final review session where findings and next steps are walked through with your team.
              </p>
            </div>
          </Reveal>

          <Reveal className="md:col-span-5" delay={0.08}>
            <div className="card p-6">
              <p className="label text-accent-deep">Scope of work</p>
              <ul className="mt-5 space-y-3.5">
                {service.features.map((f, i) => (
                  <li key={f} className="flex items-start gap-3 border-b border-line pb-3.5 last:border-0 last:pb-0">
                    <span className="label mt-0.5 text-line-strong">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex items-start gap-2 text-[0.9rem] text-ink">
                      <Check size={15} className="mt-0.5 shrink-0 text-accent-deep" strokeWidth={2.4} />
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
              <Link href="/contact?topic=quote" className="btn btn-accent mt-6 w-full">
                Get a quote
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {others.length > 0 && (
        <section className="border-b border-line bg-tint">
          <div className="container-x py-16">
            <Reveal>
              <SectionLabel index="More">Related services</SectionLabel>
            </Reveal>
            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {others.map((o) => (
                <Reveal key={o.id}>
                  <Link href={`/services/${o.slug}`} className="card card-hover group flex h-full flex-col p-6">
                    <ServiceIcon name={o.icon} size={20} className="text-accent-deep" />
                    <h3 className="mt-4 text-[0.98rem] leading-snug font-semibold text-ink">{o.title}</h3>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-ink group-hover:text-accent-deep">
                      Learn more
                      <ArrowUpRight size={14} />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand index="Next" />
    </>
  );
}
