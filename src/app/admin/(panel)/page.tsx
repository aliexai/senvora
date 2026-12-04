import Link from "next/link";
import type { Metadata } from "next";
import { FolderKanban, Globe, FileText, Inbox, Wrench, Plus, ArrowUpRight, CircleAlert } from "lucide-react";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { inquiries } from "@/db/schema";
import { getAllProjectsAdmin, formatDate, getServices } from "@/lib/site";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [projects, services, inquiryRows] = await Promise.all([
    getAllProjectsAdmin(),
    getServices(true),
    db.select().from(inquiries).orderBy(desc(inquiries.createdAt)).limit(6),
  ]);

  const published = projects.filter((p) => p.status === "published").length;
  const drafts = projects.length - published;
  const unread = await db
    .select({ id: inquiries.id })
    .from(inquiries)
    .where(eq(inquiries.status, "unread"));

  const stats = [
    { label: "Total projects", value: projects.length, icon: FolderKanban },
    { label: "Published", value: published, icon: Globe },
    { label: "Drafts", value: drafts, icon: FileText },
    { label: "Services", value: services.length, icon: Wrench },
    { label: "Unread inquiries", value: unread.length, icon: Inbox },
  ];

  const quick = [
    { href: "/admin/projects/new", label: "Add project", icon: Plus },
    { href: "/admin/services", label: "Manage services", icon: Wrench },
    { href: "/admin/content", label: "Edit website content", icon: FileText },
    { href: "/admin/inquiries", label: "Read inquiries", icon: Inbox },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label text-accent-deep">Overview</p>
          <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Dashboard</h1>
          <p className="mt-2 text-[0.9rem] text-mute">
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <Link href="/admin/projects/new" className="btn btn-accent">
          <Plus size={16} />
          New project
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="card p-5">
            <div className="flex items-center justify-between">
              <span className="label text-mute">{s.label}</span>
              <s.icon size={15} className="text-accent-deep" />
            </div>
            <p className="mt-4 font-display text-[2rem] leading-none font-semibold text-ink">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Recent projects */}
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-[0.95rem] font-semibold text-ink">Recent project updates</h2>
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 text-[0.8rem] text-mute transition-colors hover:text-ink"
            >
              All projects
              <ArrowUpRight size={13} />
            </Link>
          </div>
          {projects.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-[0.9rem] text-mute">No projects yet.</p>
              <Link href="/admin/projects/new" className="btn btn-primary mt-4">
                <Plus size={15} />
                Create the first project
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {projects.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/projects/${p.id}`}
                      className="block truncate text-[0.9rem] font-medium text-ink transition-colors hover:text-accent-deep"
                    >
                      {p.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[0.68rem] tracking-wide text-mute uppercase">
                      {p.category?.name ?? "Uncategorised"} · updated {formatDate(p.updatedAt) || "—"}
                    </p>
                  </div>
                  <span
                    className={`rounded px-2 py-1 font-mono text-[0.62rem] tracking-[0.14em] uppercase ${
                      p.status === "published" ? "bg-emerald-50 text-success" : "bg-amber-50 text-warning"
                    }`}
                  >
                    {p.status}
                  </span>
                  {p.featured && (
                    <span className="hidden rounded bg-accent-soft px-2 py-1 font-mono text-[0.62rem] tracking-[0.14em] text-accent-deep uppercase sm:block">
                      Featured
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-6">
          {/* Quick actions */}
          <section className="card p-5">
            <h2 className="text-[0.95rem] font-semibold text-ink">Quick actions</h2>
            <ul className="mt-4 space-y-2">
              {quick.map((q) => (
                <li key={q.href}>
                  <Link
                    href={q.href}
                    className="flex items-center gap-3 rounded-md border border-line px-3.5 py-2.5 text-[0.85rem] text-ink transition-colors hover:border-ink hover:bg-tint"
                  >
                    <q.icon size={15} className="text-accent-deep" />
                    {q.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Latest inquiries */}
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="text-[0.95rem] font-semibold text-ink">Latest inquiries</h2>
              <Link href="/admin/inquiries" className="text-[0.8rem] text-mute hover:text-ink">
                View all
              </Link>
            </div>
            {inquiryRows.length === 0 ? (
              <p className="px-5 py-6 text-[0.85rem] text-mute">No inquiries yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {inquiryRows.slice(0, 4).map((i) => (
                  <li key={i.id} className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          i.status === "unread" ? "bg-accent" : i.status === "replied" ? "bg-success" : "bg-line-strong"
                        }`}
                        aria-hidden
                      />
                      <p className="truncate text-[0.875rem] font-medium text-ink">{i.name}</p>
                    </div>
                    <p className="mt-1 truncate text-[0.8rem] text-mute">{i.subject}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {drafts > 0 && (
        <p className="mt-6 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-[0.85rem] text-warning">
          <CircleAlert size={15} />
          {drafts} project{drafts === 1 ? " is" : "s are"} still in draft and hidden from the public website.
        </p>
      )}
    </div>
  );
}
