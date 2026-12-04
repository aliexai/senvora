import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatDate, type ProjectWithCategory } from "@/lib/site";

export default function ProjectCard({
  project,
  priority = false,
}: {
  project: ProjectWithCategory;
  priority?: boolean;
}) {
  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-tint"
        tabIndex={-1}
        aria-hidden
      >
        {project.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.coverImage}
            alt={project.title}
            loading={priority ? "eager" : "lazy"}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="tech-grid flex h-full w-full items-center justify-center bg-tint">
            <span className="label text-mute">No image</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded border border-white/25 bg-panel/80 px-2 py-1 text-[0.6rem] font-medium tracking-[0.16em] text-white uppercase backdrop-blur">
          {project.category?.name ?? "Project"}
        </span>
        {project.sample && (
          <span className="absolute right-3 top-3 rounded border border-accent/40 bg-white/95 px-2 py-1 text-[0.6rem] font-semibold tracking-[0.16em] text-accent-deep uppercase">
            Sample
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="label mb-2.5 flex items-center gap-2 text-mute">
          <span>{formatDate(project.projectDate) || "—"}</span>
          <span className="h-px flex-1 bg-line" aria-hidden />
        </div>
        <h3 className="text-[1.05rem] leading-snug font-semibold text-ink">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-accent-deep">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 text-[0.875rem] leading-relaxed text-mute">{project.excerpt}</p>
        <Link
          href={`/projects/${project.slug}`}
          className="mt-5 inline-flex items-center gap-1.5 self-start text-[0.8rem] font-medium tracking-wide text-ink transition-colors hover:text-accent-deep"
        >
          View Project
          <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
