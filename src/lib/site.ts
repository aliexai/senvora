import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { projectCategories, projects, projectImages, services, siteContent, siteSettings } from "@/db/schema";
import type { Project, ProjectCategory, Service } from "@/db/schema";

export type ProjectWithCategory = Project & { category: ProjectCategory | null; images: { url: string; alt: string }[] };

/* ------------------------------ caches ---------------------------- */
type Cache = {
  content: Map<string, string> | null;
  settings: Map<string, string> | null;
  at: number;
};
const globalCache = globalThis as typeof globalThis & { __senvoraCache?: Cache };
const TTL = 10_000;

function cache(): Cache {
  if (!globalCache.__senvoraCache) globalCache.__senvoraCache = { content: null, settings: null, at: 0 };
  return globalCache.__senvoraCache;
}

export function clearSiteCache() {
  const c = cache();
  c.content = null;
  c.settings = null;
  c.at = 0;
}

async function loadContent(): Promise<Map<string, string>> {
  const c = cache();
  if (c.content && Date.now() - c.at < TTL) return c.content;
  await ensureSeeded();
  const rows = await db.select().from(siteContent);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  c.content = map;
  c.at = Date.now();
  return map;
}

async function loadSettings(): Promise<Map<string, string>> {
  const c = cache();
  if (c.settings && Date.now() - c.at < TTL) return c.settings;
  await ensureSeeded();
  const rows = await db.select().from(siteSettings);
  const map = new Map(rows.map((r) => [r.key, r.value]));
  c.settings = map;
  c.at = Date.now();
  return map;
}

/* ------------------------------ content --------------------------- */
export async function getContentMap(): Promise<Map<string, string>> {
  return loadContent();
}

export async function getContent(key: string, fallback = ""): Promise<string> {
  const map = await loadContent();
  const v = map.get(key);
  return v === undefined || v === "" ? fallback : v;
}

export async function getContentJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await getContent(key, "");
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getSetting(key: string, fallback = ""): Promise<string> {
  const map = await loadSettings();
  const v = map.get(key);
  return v === undefined || v === "" ? fallback : v;
}

export async function getSettingsMap(): Promise<Record<string, string>> {
  const map = await loadSettings();
  return Object.fromEntries(map.entries());
}

export type ContactInfo = {
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  hours: string;
};

export async function getContactInfo(): Promise<ContactInfo> {
  return {
    email: await getContent("contact.email", "sajidtiger76@gmail.com"),
    phone: await getContent("contact.phone", "03459180218"),
    whatsapp: await getContent("contact.whatsapp", "03459180218"),
    address: await getContent("contact.address", "Lahore, Punjab, Pakistan"),
    hours: await getContent("contact.hours", ""),
  };
}

export type SocialLinks = Record<string, string>;

export async function getSocialLinks(): Promise<SocialLinks> {
  return {
    linkedin: await getContent("social.linkedin", ""),
    twitter: await getContent("social.twitter", ""),
    github: await getContent("social.github", ""),
    facebook: await getContent("social.facebook", ""),
    instagram: await getContent("social.instagram", ""),
  };
}

/* ------------------------------ services -------------------------- */
export type ServiceRow = Service;

export async function getServices(includeHidden = false): Promise<Service[]> {
  await ensureSeeded();
  const rows = await db.select().from(services).orderBy(services.sortOrder);
  return includeHidden ? rows : rows.filter((s) => s.published);
}

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  await ensureSeeded();
  const rows = await db.select().from(services).where(eq(services.slug, slug)).limit(1);
  return rows[0] ?? null;
}

/* ------------------------------ projects -------------------------- */
async function attach(project: Project, category: ProjectCategory | null): Promise<ProjectWithCategory> {
  const imgs = await db
    .select()
    .from(projectImages)
    .where(eq(projectImages.projectId, project.id))
    .orderBy(projectImages.sortOrder);
  return { ...project, category, images: imgs.map((i) => ({ url: i.url, alt: i.alt })) };
}

export async function getPublishedProjects(opts: { limit?: number; featured?: boolean; categorySlug?: string } = {}) {
  await ensureSeeded();
  const rows = await db
    .select({ project: projects, category: projectCategories })
    .from(projects)
    .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
    .where(eq(projects.status, "published"))
    .orderBy(desc(projects.featured), desc(projects.projectDate), desc(projects.createdAt));

  let list = rows;
  if (opts.featured) list = list.filter((r) => r.project.featured);
  if (opts.categorySlug) list = list.filter((r) => r.category?.slug === opts.categorySlug);
  const sliced = opts.limit ? list.slice(0, opts.limit) : list;
  return Promise.all(sliced.map((r) => attach(r.project, r.category)));
}

export async function getAllProjectsAdmin() {
  await ensureSeeded();
  const rows = await db
    .select({ project: projects, category: projectCategories })
    .from(projects)
    .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
    .orderBy(desc(projects.updatedAt));
  return Promise.all(rows.map((r) => attach(r.project, r.category)));
}

export async function getProjectBySlug(slug: string): Promise<ProjectWithCategory | null> {
  await ensureSeeded();
  const rows = await db
    .select({ project: projects, category: projectCategories })
    .from(projects)
    .leftJoin(projectCategories, eq(projects.categoryId, projectCategories.id))
    .where(eq(projects.slug, slug))
    .limit(1);
  if (!rows[0]) return null;
  if (rows[0].project.status !== "published") return null;
  return attach(rows[0].project, rows[0].category);
}

export async function getCategories(): Promise<ProjectCategory[]> {
  await ensureSeeded();
  return db.select().from(projectCategories).orderBy(projectCategories.sortOrder);
}

/* ------------------------------ helpers --------------------------- */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value + (value.length === 10 ? "T00:00:00" : "")) : value;
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
