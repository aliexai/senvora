import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getContent, getPublishedProjects } from "@/lib/site";
import PageHeader from "@/components/site/page-header";
import ProjectCard from "@/components/site/project-card";
import { Reveal } from "@/components/reveal";
import CtaBand from "@/components/site/cta-band";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Portfolio of cybersecurity assessments, websites, POS platforms and custom software by SENVORA Technologies.",
};

type Props = { searchParams: Promise<{ category?: string; q?: string }> };

export default async function ProjectsPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const [projects, categories, intro] = await Promise.all([
    getPublishedProjects(),
    getCategories(),
    getContent(
      "projects.intro",
      "A selection of security assessments, platforms and business systems. Sample entries are clearly marked until real case studies are published.",
    ),
  ]);

  const active = category && categories.some((c) => c.slug === category) ? category : undefined;
  const filtered = active ? projects.filter((p) => p.category?.slug === active) : projects;

  return (
    <>
      <PageHeader
        index="03"
        eyebrow="Portfolio"
        title={
          <>
            Work that had to be <span className="text-accent-deep">correct</span> the first time.
          </>
        }
        lede={intro}
      >
        <div className="flex flex-wrap gap-2" role="navigation" aria-label="Project categories">
          <Link
            href="/projects"
            className={`rounded-full border px-4 py-2 font-mono text-[0.7rem] tracking-[0.14em] uppercase transition-colors ${
              !active
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-mute hover:border-ink hover:text-ink"
            }`}
          >
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/projects?category=${c.slug}`}
              className={`rounded-full border px-4 py-2 font-mono text-[0.7rem] tracking-[0.14em] uppercase transition-colors ${
                active === c.slug
                  ? "border-ink bg-ink text-white"
                  : "border-line bg-white text-mute hover:border-ink hover:text-ink"
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </PageHeader>

      <section className="border-b border-line bg-white">
        <div className="container-x py-16 md:py-20">
          {filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p, i) => (
                <Reveal key={p.id} delay={0.05 * (i % 3)}>
                  <ProjectCard project={p} priority={i < 3} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="card mx-auto max-w-2xl p-10 text-center">
              <p className="label text-accent-deep">Nothing published here yet</p>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-mute">
                {active
                  ? "No published projects match this category. New work is added from the admin dashboard."
                  : "The portfolio is empty for now. We deliberately do not publish invented client work — real projects appear here as soon as they are added."}
              </p>
              <Link href="/contact?topic=project" className="btn btn-primary mt-6">
                Start a project
              </Link>
            </div>
          )}

          <p className="mt-10 border-t border-line pt-6 font-mono text-[0.7rem] tracking-[0.14em] text-mute uppercase">
            Showing {filtered.length} of {projects.length} published project{projects.length === 1 ? "" : "s"}
          </p>
        </div>
      </section>

      <CtaBand index="04" />
    </>
  );
}
