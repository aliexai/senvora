import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

/* ------------------------------------------------------------------ */
/* 1. Admin profiles                                                   */
/* ------------------------------------------------------------------ */
export const admins = pgTable(
  "admins",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull().default("Site Owner"),
    role: text("role").notNull().default("owner"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("admins_email_idx").on(t.email)],
);

/* ------------------------------------------------------------------ */
/* 2. Project categories                                               */
/* ------------------------------------------------------------------ */
export const projectCategories = pgTable(
  "project_categories",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("project_categories_slug_idx").on(t.slug)],
);

/* ------------------------------------------------------------------ */
/* 3. Projects                                                         */
/* ------------------------------------------------------------------ */
export const projects = pgTable(
  "projects",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    categoryId: text("category_id").references(() => projectCategories.id, {
      onDelete: "set null",
    }),
    excerpt: text("excerpt").notNull().default(""),
    overview: text("overview").notNull().default(""),
    problem: text("problem").notNull().default(""),
    solution: text("solution").notNull().default(""),
    outcome: text("outcome").notNull().default(""),
    clientIndustry: text("client_industry").notNull().default(""),
    technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    projectDate: date("project_date"),
    coverImage: text("cover_image"),
    videoUrl: text("video_url"),
    projectUrl: text("project_url"),
    status: text("status").notNull().default("draft"), // draft | published
    featured: boolean("featured").notNull().default(false),
    sample: boolean("sample").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title").notNull().default(""),
    seoDescription: text("seo_description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("projects_slug_idx").on(t.slug)],
);

/* ------------------------------------------------------------------ */
/* 4. Project images (gallery)                                         */
/* ------------------------------------------------------------------ */
export const projectImages = pgTable(
  "project_images",
  {
    id: text("id").primaryKey(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    alt: text("alt").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("project_images_project_idx").on(t.projectId, t.sortOrder)],
);

/* ------------------------------------------------------------------ */
/* 5. Services                                                         */
/* ------------------------------------------------------------------ */
export const services = pgTable(
  "services",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    description: text("description").notNull().default(""),
    icon: text("icon").notNull().default("terminal"),
    image: text("image"),
    features: jsonb("features").$type<string[]>().notNull().default([]),
    published: boolean("published").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    seoTitle: text("seo_title").notNull().default(""),
    seoDescription: text("seo_description").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("services_slug_idx").on(t.slug)],
);

/* ------------------------------------------------------------------ */
/* 6. Website content (key/value editable sections)                    */
/* ------------------------------------------------------------------ */
export const siteContent = pgTable(
  "site_content",
  {
    key: text("key").primaryKey(),
    value: text("value").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
);

/* ------------------------------------------------------------------ */
/* 7. Contact inquiries                                                */
/* ------------------------------------------------------------------ */
export const inquiries = pgTable(
  "inquiries",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    subject: text("subject").notNull().default(""),
    message: text("message").notNull(),
    status: text("status").notNull().default("unread"), // unread | read | replied
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
);

/* ------------------------------------------------------------------ */
/* 8. Site settings (SEO, logo, social, reset tokens)                  */
/* ------------------------------------------------------------------ */
export const siteSettings = pgTable(
  "site_settings",
  {
    key: text("key").primaryKey(),
    value: text("value").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
);

/* ------------------------------ relations ------------------------- */
export const projectsRelations = relations(projects, ({ one, many }) => ({
  category: one(projectCategories, {
    fields: [projects.categoryId],
    references: [projectCategories.id],
  }),
  images: many(projectImages),
}));

export const projectImagesRelations = relations(projectImages, ({ one }) => ({
  project: one(projects, {
    fields: [projectImages.projectId],
    references: [projects.id],
  }),
}));

export const projectCategoriesRelations = relations(projectCategories, ({ many }) => ({
  projects: many(projects),
}));

export type Admin = typeof admins.$inferSelect;
export type Project = typeof projects.$inferSelect;
export type ProjectImage = typeof projectImages.$inferSelect;
export type ProjectCategory = typeof projectCategories.$inferSelect;
export type Service = typeof services.$inferSelect;
export type Inquiry = typeof inquiries.$inferSelect;
