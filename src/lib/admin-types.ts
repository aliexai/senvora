export type ActionResult = { ok: boolean; error?: string; id?: string; message?: string };

export type ProjectInput = {
  title: string;
  slug: string;
  categoryId: string;
  status: "draft" | "published";
  featured: boolean;
  sample: boolean;
  projectDate: string;
  excerpt: string;
  overview: string;
  problem: string;
  solution: string;
  outcome: string;
  clientIndustry: string;
  technologies: string[];
  features: string[];
  coverImage: string;
  videoUrl: string;
  projectUrl: string;
  seoTitle: string;
  seoDescription: string;
};

export type ServiceInput = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  published: boolean;
  seoTitle: string;
  seoDescription: string;
};

export const SERVICE_ICONS = [
  { value: "shield-check", label: "Shield (security)" },
  { value: "layout", label: "Layout (web)" },
  { value: "credit-card", label: "Card (POS)" },
  { value: "code", label: "Code (software)" },
  { value: "pill", label: "Pill (medical)" },
  { value: "smartphone", label: "Phone (mobile)" },
  { value: "server", label: "Server (infrastructure)" },
  { value: "globe", label: "Globe (web)" },
];
