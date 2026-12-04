import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projectImages, projects } from "@/db/schema";
import { getCategories } from "@/lib/site";
import ProjectForm from "@/components/admin/project-form";
import type { ProjectInput } from "@/lib/admin-types";

export const metadata: Metadata = { title: "Edit project" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const rows = await db
    .select({ project: projects, category: projects.categoryId })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);
  const row = rows[0];
  if (!row) notFound();

  const images = await db
    .select()
    .from(projectImages)
    .where(eq(projectImages.projectId, id));

  const p = row.project;
  const initial: ProjectInput & { id: string; images: { id: string; url: string; alt: string }[] } = {
    id: p.id,
    title: p.title,
    slug: p.slug,
    categoryId: p.categoryId ?? "",
    status: p.status === "published" ? "published" : "draft",
    featured: p.featured,
    sample: p.sample,
    projectDate: p.projectDate ?? "",
    excerpt: p.excerpt,
    overview: p.overview,
    problem: p.problem,
    solution: p.solution,
    outcome: p.outcome,
    clientIndustry: p.clientIndustry,
    technologies: p.technologies ?? [],
    features: p.features ?? [],
    coverImage: p.coverImage ?? "",
    videoUrl: p.videoUrl ?? "",
    projectUrl: p.projectUrl ?? "",
    seoTitle: p.seoTitle,
    seoDescription: p.seoDescription,
    images: images
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((i) => ({ id: i.id, url: i.url, alt: i.alt })),
  };

  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl">
      <p className="label text-accent-deep">Portfolio · Edit</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">{p.title}</h1>
      <p className="mt-2 font-mono text-[0.78rem] text-mute">/projects/{p.slug}</p>
      <div className="mt-8">
        <ProjectForm categories={categories} initial={initial} projectId={p.id} />
      </div>
    </div>
  );
}
