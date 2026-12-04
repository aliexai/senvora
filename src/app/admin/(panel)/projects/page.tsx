import Link from "next/link";
import type { Metadata } from "next";
import { Plus, FolderKanban } from "lucide-react";
import { getAllProjectsAdmin, formatDate } from "@/lib/site";
import ProjectRowActions from "@/components/admin/project-row-actions";

export const metadata: Metadata = { title: "Projects" };

export default async function AdminProjectsPage() {
  const projects = await getAllProjectsAdmin();

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-accent-deep">Portfolio</p>
          <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Projects</h1>
          <p className="mt-2 text-[0.9rem] text-mute">
            {projects.length} project{projects.length === 1 ? "" : "s"} · drafts stay hidden from the public site.
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn btn-accent">
          <Plus size={16} />
          Add project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="card mt-8 flex flex-col items-start gap-4 p-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-md bg-tint text-accent-deep">
            <FolderKanban size={22} />
          </span>
          <div>
            <h2 className="text-[1.1rem] font-semibold text-ink">No projects yet</h2>
            <p className="mt-2 max-w-lg text-[0.9rem] leading-relaxed text-mute">
              Add your first case study with a cover image, gallery, technologies and outcomes. Mark demo entries as
              sample so visitors never mistake them for real client work.
            </p>
          </div>
          <Link href="/admin/projects/new" className="btn btn-primary">
            <Plus size={15} />
            Create project
          </Link>
        </div>
      ) : (
        <div className="card mt-8 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-line">
                {["Project", "Category", "Status", "Flags", "Updated", ""].map((h) => (
                  <th key={h} className="label px-5 py-3.5 text-mute">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {projects.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-tint/60">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-14 shrink-0 overflow-hidden rounded border border-line bg-tint">
                        {p.coverImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[22rem] truncate text-[0.9rem] font-medium text-ink">{p.title}</p>
                        <p className="font-mono text-[0.66rem] tracking-wide text-mute">/{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[0.85rem] text-ink-soft">{p.category?.name ?? "—"}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded px-2 py-1 font-mono text-[0.62rem] tracking-[0.14em] uppercase ${
                        p.status === "published" ? "bg-emerald-50 text-success" : "bg-amber-50 text-warning"
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5">
                      {p.featured && (
                        <span className="rounded bg-accent-soft px-2 py-1 font-mono text-[0.6rem] tracking-wide text-accent-deep uppercase">
                          Featured
                        </span>
                      )}
                      {p.sample && (
                        <span className="rounded bg-tint px-2 py-1 font-mono text-[0.6rem] tracking-wide text-mute uppercase">
                          Sample
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[0.72rem] text-mute">{formatDate(p.updatedAt) || "—"}</td>
                  <td className="px-5 py-4">
                    <ProjectRowActions
                      id={p.id}
                      title={p.title}
                      status={p.status}
                      featured={p.featured}
                      sample={p.sample}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
