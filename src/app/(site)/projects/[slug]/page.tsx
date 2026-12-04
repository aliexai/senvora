import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Calendar, Layers, Building2, Film, ExternalLink } from "lucide-react";
import { formatDate, getProjectBySlug, getPublishedProjects } from "@/lib/site";
import { Reveal, SectionLabel } from "@/components/reveal";
import Gallery from "@/components/site/gallery";
import ProjectCard from "@/components/site/project-card";
import CtaBand from "@/components/site/cta-band";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription || project.excerpt,
    openGraph: {
      title: project.title,
      description: project.excerpt,
      images: project.coverImage ? [project.coverImage] : undefined,
    },
  };
}

export default async function ProjectDetailPage({ params }: Params) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const related = (await getPublishedProjects({ limit: 6 })).filter((p) => p.id !== project.id).slice(0, 3);

  const meta = [
    { icon: Calendar, label: "Project date", value: formatDate(project.projectDate) || "—" },
    { icon: Layers, label: "Category", value: project.category?.name ?? "Other" },
    { icon: Building2, label: "Client / industry", value: project.clientIndustry || "Confidential" },
  ];

  const isEmbed = project.videoUrl
    ? /(youtube\.com|youtu\.be|vimeo\.com)/i.test(project.videoUrl)
    : false;
  const embedSrc = !project.videoUrl
    ? null
    : isEmbed
      ? /youtu\.be/.test(project.videoUrl)
        ? `https://www.youtube.com/embed/${project.videoUrl.split("youtu.be/")[1]?.split("?")[0]}`
        : /youtube\.com/.test(project.videoUrl)
          ? project.videoUrl.replace("watch?v=", "embed/")
          : `https://player.vimeo.com/video/${project.videoUrl.split("vimeo.com/")[1]?.split("?")[0]}`
      : null;

  return (
    <>
      {/* Cover */}
      <section className="border-b border-line bg-tint">
        <div className="container-x pt-12 md:pt-16">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-[0.8rem] font-medium text-mute transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} />
            All projects
          </Link>

          <div className="mt-8 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded border border-line bg-white px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.16em] text-accent-deep uppercase">
                  {project.category?.name ?? "Project"}
                </span>
                {project.sample && (
                  <span className="rounded border border-accent/40 bg-white px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.16em] text-accent-deep uppercase">
                    Sample / demo entry
                  </span>
                )}
                {project.featured && (
                  <span className="rounded border border-line bg-white px-2.5 py-1 font-mono text-[0.65rem] tracking-[0.16em] text-mute uppercase">
                    Featured
                  </span>
                )}
              </div>
              <h1 className="mt-5 text-[2rem] leading-[1.08] font-semibold tracking-[-0.03em] text-ink sm:text-[2.6rem] md:text-[3rem]">
                {project.title}
              </h1>
              <p className="mt-5 max-w-2xl text-[1rem] leading-relaxed text-mute">{project.excerpt}</p>
            </div>

            <dl className="grid gap-3 self-end md:col-span-4">
              {meta.map((m) => (
                <div key={m.label} className="flex items-center gap-3 border-t border-line pt-3">
                  <m.icon size={15} className="text-accent-deep" />
                  <div>
                    <dt className="label text-mute">{m.label}</dt>
                    <dd className="mt-1 text-[0.9rem] text-ink">{m.value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="container-x pb-14 pt-10 md:pb-16">
          <Reveal>
            <div className="aspect-[16/9] overflow-hidden rounded-lg border border-line bg-white shadow-[var(--shadow-lift)] md:aspect-[2/1]">
              {project.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.coverImage}
                  alt={`${project.title} cover`}
                  className="h-full w-full object-cover"
                  loading="eager"
                />
              ) : (
                <div className="tech-grid h-full w-full" />
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Body */}
      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:gap-14 md:py-20">
          <div className="md:col-span-7">
            <Reveal>
              <SectionLabel index="01">Project overview</SectionLabel>
              <p className="mt-6 text-[1.05rem] leading-relaxed text-ink-soft">{project.overview}</p>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="mt-12 border-t border-line pt-8">
                <SectionLabel index="02">Problem statement</SectionLabel>
                <p className="mt-6 text-[0.975rem] leading-relaxed text-ink-soft">{project.problem}</p>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="mt-12 border-t border-line pt-8">
                <SectionLabel index="03">Our solution</SectionLabel>
                <p className="mt-6 text-[0.975rem] leading-relaxed text-ink-soft">{project.solution}</p>
              </div>
            </Reveal>

            {project.outcome && (
              <Reveal delay={0.05}>
                <div className="mt-12 border-t border-line pt-8">
                  <SectionLabel index="05">Project outcome</SectionLabel>
                  <p className="mt-6 text-[0.975rem] leading-relaxed text-ink-soft">{project.outcome}</p>
                </div>
              </Reveal>
            )}
          </div>

          <aside className="md:col-span-5">
            <Reveal delay={0.1}>
              <div className="card p-6">
                <p className="label text-accent-deep">Technologies used</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {project.technologies.length > 0 ? (
                    project.technologies.map((t) => (
                      <li
                        key={t}
                        className="rounded-full border border-line bg-tint px-3 py-1.5 font-mono text-[0.7rem] tracking-wide text-ink-soft"
                      >
                        {t}
                      </li>
                    ))
                  ) : (
                    <li className="text-[0.85rem] text-mute">Not specified.</li>
                  )}
                </ul>
              </div>

              <div className="card mt-5 p-6">
                <p className="label text-accent-deep">Key features</p>
                <ul className="mt-4 space-y-3">
                  {project.features.length > 0 ? (
                    project.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-[0.9rem] text-ink-soft">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                        {f}
                      </li>
                    ))
                  ) : (
                    <li className="text-[0.85rem] text-mute">Not specified.</li>
                  )}
                </ul>
              </div>

              <div className="mt-5 flex flex-col gap-3">
                {project.projectUrl && (
                  <a href={project.projectUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                    Visit live project
                    <ExternalLink size={15} />
                  </a>
                )}
                <Link href="/contact?topic=project" className="btn btn-accent">
                  Build something like this
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </Reveal>
          </aside>
        </div>
      </section>

      {/* Gallery */}
      {project.images.length > 0 && (
        <section className="border-b border-line bg-tint">
          <div className="container-x py-16 md:py-20">
            <Reveal>
              <SectionLabel index="04">Project gallery</SectionLabel>
              <h2 className="mt-6 text-[1.5rem] font-semibold text-ink sm:text-[1.85rem]">
                Screens, flows and mockups
              </h2>
            </Reveal>
            <div className="mt-9">
              <Gallery images={project.images} title={project.title} />
            </div>
          </div>
        </section>
      )}

      {/* Video */}
      {project.videoUrl && (
        <section className="border-b border-line bg-white">
          <div className="container-x py-16">
            <Reveal>
              <SectionLabel index="06">Project video</SectionLabel>
              <div className="mt-7 aspect-video overflow-hidden rounded-lg border border-line bg-panel">
                {embedSrc ? (
                  <iframe
                    src={embedSrc}
                    title={`${project.title} video`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <a
                    href={project.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-full w-full items-center justify-center gap-2 text-white transition-colors hover:text-accent"
                  >
                    <Film size={18} />
                    <span className="text-[0.9rem]">Open project video</span>
                  </a>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Related */}
      {related.length > 0 && (
        <section className="border-b border-line bg-white">
          <div className="container-x py-16 md:py-20">
            <Reveal className="flex items-end justify-between gap-6">
              <div>
                <SectionLabel index="07">Related projects</SectionLabel>
                <h2 className="mt-6 text-[1.5rem] font-semibold text-ink sm:text-[1.85rem]">Keep exploring</h2>
              </div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 text-[0.85rem] font-medium text-ink transition-colors hover:text-accent-deep"
              >
                All projects
                <ArrowUpRight size={15} />
              </Link>
            </Reveal>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand index="08" />
    </>
  );
}
