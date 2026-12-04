"use server";

import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { admins, projectCategories, projectImages, projects, services, siteContent, siteSettings, inquiries } from "@/db/schema";
import { createSession, requireAdmin } from "@/lib/session";
import { clearSiteCache, slugify } from "@/lib/site";
import type { ActionResult, ProjectInput, ServiceInput } from "@/lib/admin-types";

function fail(message: string): ActionResult {
  return { ok: false, error: message };
}

function revalidateAll() {
  clearSiteCache();
  // Explicit public routes so statically prerendered pages pick up edits.
  for (const p of ["/", "/about", "/services", "/projects", "/our-process", "/contact"]) {
    revalidatePath(p);
  }
  revalidatePath("/", "layout");
}

async function uniqueProjectSlug(base: string, ignoreId?: string) {
  let slug = slugify(base) || `project-${Date.now()}`;
  for (let i = 0; i < 25; i++) {
    const rows = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, slug)).limit(1);
    if (rows.length === 0 || rows[0].id === ignoreId) return slug;
    slug = `${slugify(base)}-${i + 2}`;
  }
  return `${slugify(base)}-${Date.now()}`;
}

async function uniqueServiceSlug(base: string, ignoreId?: string) {
  let slug = slugify(base) || `service-${Date.now()}`;
  for (let i = 0; i < 25; i++) {
    const rows = await db.select({ id: services.id }).from(services).where(eq(services.slug, slug)).limit(1);
    if (rows.length === 0 || rows[0].id === ignoreId) return slug;
    slug = `${slugify(base)}-${i + 2}`;
  }
  return `${slugify(base)}-${Date.now()}`;
}

function cleanList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  return String(value ?? "")
    .split(/\r?\n|,/)
    .map((v) => v.trim())
    .filter(Boolean);
}

/* ------------------------------- PROJECTS ------------------------- */

export async function saveProjectAction(projectId: string | null, input: ProjectInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!input.title?.trim()) return fail("Project title is required.");
    if (!input.excerpt?.trim()) return fail("A short description is required.");

    const slug = await uniqueProjectSlug(input.slug || input.title, projectId ?? undefined);
    const values = {
      title: input.title.trim(),
      slug,
      categoryId: input.categoryId || null,
      status: input.status === "published" ? "published" : "draft",
      featured: Boolean(input.featured),
      sample: Boolean(input.sample),
      projectDate: input.projectDate || null,
      excerpt: input.excerpt.trim(),
      overview: input.overview ?? "",
      problem: input.problem ?? "",
      solution: input.solution ?? "",
      outcome: input.outcome ?? "",
      clientIndustry: input.clientIndustry ?? "",
      technologies: cleanList(input.technologies),
      features: cleanList(input.features),
      coverImage: input.coverImage || null,
      videoUrl: input.videoUrl || null,
      projectUrl: input.projectUrl || null,
      seoTitle: input.seoTitle || "",
      seoDescription: input.seoDescription || "",
      updatedAt: new Date(),
    };

    let id = projectId;
    if (projectId) {
      await db.update(projects).set(values).where(eq(projects.id, projectId));
    } else {
      id = randomUUID();
      await db.insert(projects).values({ id, ...values, sortOrder: 0 });
    }

    revalidateAll();
    return { ok: true, id: id ?? undefined, message: projectId ? "Project updated." : "Project created." };
  } catch (err) {
    console.error("[saveProject]", err);
    return fail("Could not save the project.");
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(projectImages).where(eq(projectImages.projectId, id));
    await db.delete(projects).where(eq(projects.id, id));
    revalidateAll();
    return { ok: true, message: "Project deleted." };
  } catch (err) {
    console.error("[deleteProject]", err);
    return fail("Could not delete the project.");
  }
}

export async function setProjectFlagAction(
  id: string,
  flag: "featured" | "status" | "sample",
  value: boolean | string,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const patch =
      flag === "status"
        ? { status: value === "published" ? "published" : "draft", updatedAt: new Date() }
        : flag === "featured"
          ? { featured: Boolean(value), updatedAt: new Date() }
          : { sample: Boolean(value), updatedAt: new Date() };
    await db.update(projects).set(patch).where(eq(projects.id, id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("[setProjectFlag]", err);
    return fail("Could not update the project.");
  }
}

export async function addProjectImageAction(
  projectId: string,
  url: string,
  alt: string,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const existing = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, projectId))
      .orderBy(asc(projectImages.sortOrder));
    await db.insert(projectImages).values({
      id: randomUUID(),
      projectId,
      url,
      alt: alt || "",
      sortOrder: existing.length,
    });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("[addProjectImage]", err);
    return fail("Could not add the image.");
  }
}

export async function deleteProjectImageAction(imageId: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(projectImages).where(eq(projectImages.id, imageId));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("[deleteProjectImage]", err);
    return fail("Could not delete the image.");
  }
}

export async function moveProjectImageAction(
  projectId: string,
  imageId: string,
  direction: -1 | 1,
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const rows = await db
      .select()
      .from(projectImages)
      .where(eq(projectImages.projectId, projectId))
      .orderBy(asc(projectImages.sortOrder));

    const index = rows.findIndex((r) => r.id === imageId);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return { ok: true };

    const a = rows[index];
    const b = rows[target];
    await db.update(projectImages).set({ sortOrder: b.sortOrder }).where(eq(projectImages.id, a.id));
    await db.update(projectImages).set({ sortOrder: a.sortOrder }).where(eq(projectImages.id, b.id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("[moveProjectImage]", err);
    return fail("Could not reorder the images.");
  }
}

/* ------------------------------- SERVICES ------------------------- */

export async function saveServiceAction(id: string | null, input: ServiceInput): Promise<ActionResult> {
  try {
    await requireAdmin();
    if (!input.title?.trim()) return fail("Service title is required.");
    const slug = await uniqueServiceSlug(input.slug || input.title, id ?? undefined);
    const values = {
      title: input.title.trim(),
      slug,
      summary: input.summary ?? "",
      description: input.description ?? "",
      icon: input.icon || "shield-check",
      image: input.image || null,
      features: cleanList(input.features),
      published: Boolean(input.published),
      seoTitle: input.seoTitle || "",
      seoDescription: input.seoDescription || "",
      updatedAt: new Date(),
    };

    if (id) {
      await db.update(services).set(values).where(eq(services.id, id));
    } else {
      const max = await db.select({ sortOrder: services.sortOrder }).from(services);
      await db.insert(services).values({
        id: randomUUID(),
        sortOrder: (max.length ? Math.max(...max.map((m) => m.sortOrder)) : 0) + 1,
        ...values,
      });
    }
    revalidateAll();
    return { ok: true, message: id ? "Service updated." : "Service created." };
  } catch (err) {
    console.error("[saveService]", err);
    return fail("Could not save the service.");
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(services).where(eq(services.id, id));
    revalidateAll();
    return { ok: true, message: "Service deleted." };
  } catch (err) {
    console.error("[deleteService]", err);
    return fail("Could not delete the service.");
  }
}

export async function moveServiceAction(id: string, direction: -1 | 1): Promise<ActionResult> {
  try {
    await requireAdmin();
    const rows = await db.select().from(services).orderBy(asc(services.sortOrder));
    const index = rows.findIndex((r) => r.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= rows.length) return { ok: true };
    const a = rows[index];
    const b = rows[target];
    await db.update(services).set({ sortOrder: b.sortOrder }).where(eq(services.id, a.id));
    await db.update(services).set({ sortOrder: a.sortOrder }).where(eq(services.id, b.id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("[moveService]", err);
    return fail("Could not reorder services.");
  }
}

/* --------------------------- CONTENT & SETTINGS -------------------- */

export async function saveContentAction(entries: Record<string, string>): Promise<ActionResult> {
  try {
    await requireAdmin();
    const urlKeys = new Set([
      "ceo.linkedin",
      "ceo.twitter",
      "ceo.github",
      "ceo.facebook",
      "ceo.instagram",
    ]);
    for (const [key, value] of Object.entries(entries)) {
      if (!urlKeys.has(key) || !value.trim()) continue;
      try {
        const url = new URL(value);
        if (url.protocol !== "https:" && url.protocol !== "http:") return fail(`${key} must use an http or https URL.`);
      } catch {
        return fail(`${key} must be a valid URL.`);
      }
    }

    for (const [key, value] of Object.entries(entries)) {
      if (!key) continue;
      await db
        .insert(siteContent)
        .values({ key, value: String(value ?? ""), updatedAt: new Date() })
        .onConflictDoUpdate({ target: siteContent.key, set: { value: String(value ?? ""), updatedAt: new Date() } });
    }
    revalidateAll();
    return { ok: true, message: "Content saved." };
  } catch (err) {
    console.error("[saveContent]", err);
    return fail("Could not save the content.");
  }
}

export async function saveSettingsAction(entries: Record<string, string>): Promise<ActionResult> {
  try {
    await requireAdmin();
    for (const [key, value] of Object.entries(entries)) {
      if (!key) continue;
      await db
        .insert(siteSettings)
        .values({ key, value: String(value ?? ""), updatedAt: new Date() })
        .onConflictDoUpdate({ target: siteSettings.key, set: { value: String(value ?? ""), updatedAt: new Date() } });
    }
    revalidateAll();
    return { ok: true, message: "Settings saved." };
  } catch (err) {
    console.error("[saveSettings]", err);
    return fail("Could not save the settings.");
  }
}

/* ------------------------------ INQUIRIES -------------------------- */

export async function setInquiryStatusAction(
  id: string,
  status: "unread" | "read" | "replied",
): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (err) {
    console.error("[setInquiryStatus]", err);
    return fail("Could not update the enquiry.");
  }
}

export async function deleteInquiryAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(inquiries).where(eq(inquiries.id, id));
    revalidatePath("/admin/inquiries");
    return { ok: true };
  } catch (err) {
    console.error("[deleteInquiry]", err);
    return fail("Could not delete the enquiry.");
  }
}

/* ------------------------------ ACCOUNT ---------------------------- */

export async function updateProfileAction(name: string, email: string): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    if (cleanName.length < 2) return fail("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) return fail("Please enter a valid email address.");

    const clash = await db.select({ id: admins.id }).from(admins).where(eq(admins.email, cleanEmail)).limit(1);
    if (clash.length > 0 && clash[0].id !== session.sub) return fail("That email is already in use.");

    await db
      .update(admins)
      .set({ name: cleanName, email: cleanEmail, updatedAt: new Date() })
      .where(eq(admins.id, session.sub));

    // refresh the session cookie so the sidebar reflects the new name/email
    await createSession({ sub: session.sub, email: cleanEmail, name: cleanName });
    revalidatePath("/admin/settings");
    return { ok: true, message: "Profile updated." };
  } catch (err) {
    console.error("[updateProfile]", err);
    return fail("Could not update the profile.");
  }
}

export async function changePasswordAction(current: string, next: string): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    if (next.length < 10) return fail("New password must be at least 10 characters.");

    const rows = await db.select().from(admins).where(eq(admins.id, session.sub)).limit(1);
    const admin = rows[0];
    if (!admin) return fail("Account not found.");
    if (!(await bcrypt.compare(current, admin.passwordHash))) return fail("Current password is incorrect.");

    await db
      .update(admins)
      .set({ passwordHash: await bcrypt.hash(next, 12), updatedAt: new Date() })
      .where(eq(admins.id, admin.id));
    return { ok: true, message: "Password changed." };
  } catch (err) {
    console.error("[changePassword]", err);
    return fail("Could not change the password.");
  }
}
