import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  admins,
  projectCategories,
  projects,
  services,
  siteContent,
  siteSettings,
} from "@/db/schema";

/* ------------------------------------------------------------------ */
/* Default website content                                             */
/* ------------------------------------------------------------------ */
export const DEFAULT_CONTENT: Record<string, string> = {
  "hero.headline": "Secure Digital Solutions. Smarter Business.",
  "hero.subheadline":
    "We build secure digital experiences, intelligent software solutions, and modern applications that help businesses grow.",
  "hero.primaryCta": "Explore Our Services",
  "hero.secondaryCta": "Start a Project",
  "hero.eyebrow": "Secure. Build. Innovate.",

  "trust.headline": "Technology That Moves Your Business Forward.",
  "trust.sub":
    "Three disciplines, one delivery team — engineering, security and product thinking applied to every engagement.",

  "cta.headline": "Have an Idea? Let's Build Something Powerful.",
  "cta.sub":
    "Tell us what you are building or protecting. We will reply with a clear scope, timeline and next step.",
  "cta.button": "Let's Talk About Your Project",

  "footer.description":
    "SENVORA Technologies is a cybersecurity and software engineering company building secure digital products, business systems and web platforms for growing organisations.",

  "about.intro":
    "SENVORA Technologies delivers modern cybersecurity and software development solutions designed to help businesses operate securely, efficiently, and confidently in the digital world.",
  "about.mission":
    "To help businesses strengthen their digital security, improve operational efficiency, and embrace innovative technology through well-engineered, secure software.",
  "about.vision":
    "To be the technology partner businesses rely on when security and software quality are non-negotiable — bridging the gap between cybersecurity and software innovation.",
  "about.values":
    JSON.stringify([
      { title: "Security First", body: "Every system we build or test is approached with an attacker's mindset and an owner's sense of responsibility." },
      { title: "Engineering Rigour", body: "Clean architecture, reviewed code and documented decisions — because software outlives the sprint it was born in." },
      { title: "Transparency", body: "Clear scopes, honest findings, plain-language reporting. No black boxes, no surprise invoices." },
      { title: "Business Outcomes", body: "Technology is measured by what it does for the business: faster operations, fewer risks, better decisions." },
    ]),
  "about.expertise":
    JSON.stringify([
      "Web & Network Security",
      "Penetration Testing",
      "SOC & Threat Analysis",
      "ISO 27001 / NIST Frameworks",
      "Linux Security",
      "Python & Bash Automation",
      "Full-Stack Web Development",
      "Business & POS Software",
    ]),
  "about.trust":
    JSON.stringify([
      { title: "Authorised, documented testing", body: "All security assessments are performed with explicit client permission and a signed scope of work." },
      { title: "Findings you can act on", body: "Reports pair evidence with prioritised, practical remediation steps — not a raw scanner dump." },
      { title: "Built for handover", body: "We deliver source code, documentation and access so your team is never locked in." },
      { title: "One accountable partner", body: "Security, development and support stay under one roof, so nothing falls between vendors." },
    ]),

  "why.items":
    JSON.stringify([
      { title: "Security-Focused Approach", body: "Threat modelling, secure coding practices and authorised penetration testing built into every delivery." },
      { title: "Custom-Built Solutions", body: "Software shaped around your real workflow — not a template you have to bend your business to fit." },
      { title: "Modern Technologies", body: "Current, maintainable stacks chosen for stability and speed, not for a résumé." },
      { title: "Business-Oriented Development", body: "We start from the operational problem and engineer the shortest reliable path to solving it." },
      { title: "Professional Support", body: "Post-launch maintenance, monitoring and response from the same team that built the product." },
    ]),

  "process.items":
    JSON.stringify([
      { step: "01", title: "Discovery & Consultation", body: "We map your goals, users, constraints and risk surface, then agree on what success looks like." },
      { step: "02", title: "Planning & Strategy", body: "Scope, architecture, milestones and budget are documented before a single line of code is written." },
      { step: "03", title: "Design & Development", body: "Interface design and engineering run in parallel with weekly demos so you always see real progress." },
      { step: "04", title: "Testing & Quality Assurance", body: "Functional testing, security verification and performance checks across devices and browsers." },
      { step: "05", title: "Delivery & Support", body: "Launch, handover documentation, team training and ongoing support once the system is live." },
    ]),

  "contact.email": "sajidtiger76@gmail.com",
  "contact.phone": "03459180218",
  "contact.whatsapp": "03459180218",
  "contact.address": "Lahore, Punjab, Pakistan",
  "contact.hours": "Mon – Sat · 10:00 – 19:00 (PKT)",

  "social.linkedin": "",
  "social.twitter": "",
  "social.github": "",
  "social.facebook": "",
  "social.instagram": "",

  "ceo.show": "true",
  "ceo.name": "Sajid Iqbal",
  "ceo.designation": "CEO & Founder",
  "ceo.company": "SENVORA Technologies",
  "ceo.location": "Lahore, Punjab, Pakistan",
  "ceo.title": "Security Researcher",
  "ceo.headline":
    "Cybersecurity Analyst | SOC & Threat Analysis | ISO 27001, NIST | Linux Security, Python & Bash",
  "ceo.bio":
    "Sajid Iqbal is the CEO and Founder of SENVORA Technologies and a cybersecurity professional with a strong focus on security research, penetration testing, and digital security.\n\nHis professional expertise includes Web Security, Network Security, Bug Bounty, Penetration Testing, SOC & Threat Analysis, ISO 27001, NIST, Linux Security, Python, and Bash.\n\nWith a vision to bridge the gap between cybersecurity and software innovation, he leads SENVORA Technologies in delivering modern software solutions, secure digital experiences, and technology-driven business systems.\n\nHis mission is to help businesses strengthen their digital security, improve operational efficiency, and embrace innovative technology.",
  "ceo.quote": "Technology should empower businesses, while security protects everything they build.",
  "ceo.expertise":
    "Web Security, Network Security, Bug Bounty, Penetration Testing, SOC & Threat Analysis, ISO 27001, NIST, Linux Security, Python, Bash",
  "ceo.linkedin": "",
  "ceo.twitter": "",
  "ceo.github": "",
  "ceo.facebook": "",
  "ceo.instagram": "",
  "ceo.photo": "/images/ceo.jpg",

  "seo.siteTitle": "SENVORA Technologies — Secure. Build. Innovate.",
  "seo.defaultDescription":
    "Cybersecurity, software development, web solutions and digital innovation. SENVORA Technologies builds secure digital products and business systems.",
  "seo.keywords":
    "cybersecurity, penetration testing, web application security, software development, POS system, medical store software, web design, Lahore",
  "seo.ogImage": "/images/hero.jpg",
};

export const DEFAULT_SETTINGS: Record<string, string> = {
  "settings.logoText": "SENVORA",
  "settings.logoSub": "TECHNOLOGIES",
  "settings.favicon": "/images/favicon.svg",
  "settings.contactFormEnabled": "true",
};

const LEGACY_CEO_PHOTO =
  "https://res.cloudinary.com/aznpcrnw/image/upload/f_auto,q_auto,w_1200/v1796392849/WhatsApp_Image_2026-12-03_at_11.17.42_PM.jpg";

/* ------------------------------------------------------------------ */
/* Default services                                                    */
/* ------------------------------------------------------------------ */
const DEFAULT_SERVICES = [
  {
    slug: "web-application-penetration-testing",
    title: "Web Application Penetration Testing",
    icon: "shield-check",
    summary:
      "Professional security assessment of web applications to identify potential vulnerabilities and security weaknesses.",
    description:
      "We assess your web application the way an adversary would — with an authorised, scoped engagement and a clear reporting process. Every test combines automated coverage with manual exploitation to uncover logic flaws, broken access control and configuration issues that scanners miss.",
    features: [
      "Vulnerability Assessment",
      "Security Testing",
      "Risk Analysis",
      "Security Reporting",
      "Remediation Recommendations",
    ],
    image: "/images/proj-pentest.jpg",
    sortOrder: 1,
  },
  {
    slug: "website-design-development",
    title: "Website Design & Development",
    icon: "layout",
    summary:
      "Modern, responsive websites engineered for speed, clarity and conversion — from corporate sites to e-commerce.",
    description:
      "We design and build websites that load fast, rank well and are easy to manage. Every project starts with structure and content hierarchy, then moves into a responsive design system and a maintainable, accessible front end.",
    features: [
      "Business Websites",
      "Corporate Websites",
      "E-commerce Websites",
      "Landing Pages",
      "Responsive Website Development",
    ],
    image: "/images/proj-web.jpg",
    sortOrder: 2,
  },
  {
    slug: "pos-system-development",
    title: "POS System Development",
    icon: "credit-card",
    summary:
      "Point of sale software with billing, inventory and reporting that keeps your counter moving.",
    description:
      "We build POS systems around the way your business actually sells — fast billing screens, live stock levels, customer records and reporting that owners can read without training.",
    features: [
      "Sales & Billing Management",
      "Inventory Management",
      "Stock Tracking",
      "Customer Management",
      "Reports & Analytics",
    ],
    image: "/images/proj-pos.jpg",
    sortOrder: 3,
  },
  {
    slug: "custom-software-development",
    title: "Custom Software Development",
    icon: "code",
    summary:
      "Business management software, workflow systems and databases engineered to your exact process.",
    description:
      "When off-the-shelf tools force your team to work around the software, we build software that works around your team. From internal dashboards to industry-specific systems, we own the full lifecycle: discovery, architecture, build, testing and support.",
    features: [
      "Business Management Software",
      "Custom Workflow Systems",
      "Desktop & Web-Based Software",
      "Database Management Solutions",
      "Industry-Specific Applications",
    ],
    image: "/images/service-software.jpg",
    sortOrder: 4,
  },
  {
    slug: "medical-store-management-software",
    title: "Medical Store Management Software",
    icon: "pill",
    summary:
      "Pharmacy-grade inventory, billing and expiry tracking designed for daily counter operations.",
    description:
      "A complete management system for medical stores: batch and expiry tracking, supplier records, fast billing and business reports that show exactly what is moving, expiring and overdue.",
    features: [
      "Medicine Inventory",
      "Sales & Billing",
      "Stock Management",
      "Expiry Date Tracking",
      "Supplier Management",
      "Business Reports",
    ],
    image: "/images/proj-medical.jpg",
    sortOrder: 5,
  },
  {
    slug: "mobile-application-penetration-testing",
    title: "Mobile Application Penetration Testing",
    icon: "smartphone",
    summary:
      "Authorised security assessment of Android and iOS applications, APIs and their data storage.",
    description:
      "We test mobile applications end to end — client-side controls, API authorisation, local data storage and transport security — and deliver a prioritised report your developers can act on immediately.",
    features: [
      "Mobile Application Security Assessment",
      "Vulnerability Identification",
      "Security Testing",
      "Risk Analysis",
      "Detailed Security Reports",
    ],
    image: "/images/service-security.jpg",
    sortOrder: 6,
  },
];

const DEFAULT_CATEGORIES = [
  { slug: "cybersecurity", name: "Cybersecurity" },
  { slug: "website-development", name: "Website Development" },
  { slug: "pos-systems", name: "POS Systems" },
  { slug: "custom-software", name: "Custom Software" },
  { slug: "medical-store-software", name: "Medical Store Software" },
  { slug: "mobile-app-security", name: "Mobile App Security" },
  { slug: "ui-ux-design", name: "UI/UX Design" },
  { slug: "other-projects", name: "Other Projects" },
];

/* ------------------------------------------------------------------ */
/* Sample portfolio entries — clearly marked as SAMPLE / DEMO          */
/* ------------------------------------------------------------------ */
function sampleProjects(categoryBySlug: Map<string, string>) {
  const now = new Date();
  const iso = (monthsAgo: number) => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 12);
    return d.toISOString().slice(0, 10);
  };

  return [
    {
      slug: "sentinel-web-application-security-assessment",
      title: "Sentinel — Web Application Security Assessment",
      categorySlug: "cybersecurity",
      excerpt:
        "SAMPLE ENTRY — Authorised black-box assessment of a multi-tenant SaaS dashboard covering authentication, session handling and access control.",
      overview:
        "A demonstration of our web application penetration testing engagement: an authorised, time-boxed assessment of a SaaS administration portal, delivered as an evidence-backed report with prioritised remediation.",
      problem:
        "The client needed independent assurance that customer data could not be reached through the public web application before their enterprise pilot.",
      solution:
        "We executed a scoped black-box assessment covering reconnaissance, authentication and session testing, role-based access control, input handling and business logic, then validated each finding manually with reproducible proof-of-concept steps.",
      outcome:
        "A prioritised security report with risk ratings, reproduction evidence and a practical remediation roadmap, plus a retest pass after fixes were applied.",
      technologies: ["Burp Suite", "OWASP Top 10", "Python", "Linux", "Nmap"],
      features: [
        "Authentication & session management testing",
        "Broken access control and IDOR analysis",
        "Business logic flaw identification",
        "Risk-rated findings with evidence",
        "Remediation guidance & retest",
      ],
      clientIndustry: "SaaS / Technology (sample)",
      coverImage: "/images/proj-pentest.jpg",
      projectDate: iso(3),
      sortOrder: 1,
    },
    {
      slug: "counterflow-retail-pos-suite",
      title: "CounterFlow — Retail POS & Inventory Suite",
      categorySlug: "pos-systems",
      excerpt:
        "SAMPLE ENTRY — Desktop point-of-sale suite with live inventory, barcode billing, customer records and daily analytics.",
      overview:
        "A demonstration POS build for a multi-counter retail environment: fast billing, real-time stock movement and reporting designed for staff with minimal computer training.",
      problem:
        "Manual billing and spreadsheet stock control caused over-selling, stock discrepancies and slow end-of-day reconciliation.",
      solution:
        "We built a keyboard-first billing interface backed by a transactional inventory engine, with barcode support, customer history, low-stock alerts and end-of-day summaries.",
      outcome:
        "Counter time reduced to a few keystrokes per item, stock discrepancies surfaced the same day, and owners gained a live view of sales performance.",
      technologies: ["Electron", "React", "Node.js", "PostgreSQL", "Barcode SDK"],
      features: [
        "Sales & billing management",
        "Inventory and stock tracking",
        "Customer management",
        "Low-stock and reorder alerts",
        "Reports & analytics dashboard",
      ],
      clientIndustry: "Retail (sample)",
      coverImage: "/images/proj-pos.jpg",
      projectDate: iso(6),
      sortOrder: 2,
    },
    {
      slug: "rxledger-medical-store-management",
      title: "RxLedger — Medical Store Management Software",
      categorySlug: "medical-store-software",
      excerpt:
        "SAMPLE ENTRY — Pharmacy management system with batch-level expiry tracking, supplier records and GST-ready billing.",
      overview:
        "A demonstration medical store system built for daily counter operations: medicine inventory by batch, expiry monitoring, fast billing and clear business reporting.",
      problem:
        "Expired stock was discovered late, supplier orders were tracked manually, and billing errors were only found during monthly stocktaking.",
      solution:
        "We delivered a batch-aware inventory system with expiry dashboards, supplier and purchase records, prescription-linked billing and scheduled reports for slow-moving and near-expiry items.",
      outcome:
        "Near-expiry stock identified weeks earlier, purchase decisions driven by real movement data, and a repeatable monthly closing process.",
      technologies: ["Next.js", "TypeScript", "PostgreSQL", "Drizzle ORM"],
      features: [
        "Medicine inventory by batch",
        "Sales & billing",
        "Expiry date tracking with alerts",
        "Supplier management",
        "Business reports",
      ],
      clientIndustry: "Healthcare Retail (sample)",
      coverImage: "/images/proj-medical.jpg",
      projectDate: iso(9),
      sortOrder: 3,
    },
    {
      slug: "northline-corporate-website",
      title: "Northline — Corporate Website Rebuild",
      categorySlug: "website-development",
      excerpt:
        "SAMPLE ENTRY — Responsive corporate website with a component design system, CMS-managed content and performance budget.",
      overview:
        "A demonstration corporate site rebuild focused on clarity, accessibility and load performance across mobile networks.",
      problem:
        "The existing site was slow on mobile, difficult for the internal team to update and inconsistent in visual identity.",
      solution:
        "We rebuilt the site on a component design system with structured content models, image optimisation and a strict performance budget.",
      outcome:
        "A site the marketing team updates without developers, with consistently fast first loads and a coherent visual language.",
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
      features: [
        "Component design system",
        "Structured content editing",
        "Responsive layouts for all breakpoints",
        "SEO metadata per page",
        "Performance budget under 2s LCP",
      ],
      clientIndustry: "Professional Services (sample)",
      coverImage: "/images/proj-web.jpg",
      projectDate: iso(12),
      sortOrder: 4,
    },
  ].map((p) => ({
    ...p,
    categoryId: categoryBySlug.get(p.categorySlug) ?? null,
    categorySlug: undefined,
  }));
}

/* ------------------------------------------------------------------ */
/* Idempotent seed                                                     */
/* ------------------------------------------------------------------ */
let seedPromise: Promise<void> | null = null;

async function runSeed() {
  /* ---- admin ---- */
  const existingAdmin = await db.select().from(admins).limit(1);
  if (existingAdmin.length === 0) {
    const email = process.env.ADMIN_EMAIL?.trim();
    let password = process.env.ADMIN_PASSWORD?.trim();
    if (!email || !password) {
      password = randomUUID().replace(/-/g, "") + "Sv!9";
      console.warn(
        `[senvora] ADMIN_EMAIL/ADMIN_PASSWORD not set — generated credentials:\n` +
          `         email: ${email || "admin@senvora.tech"}\n` +
          `         password: ${password}\n` +
          `         Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to choose your own.`,
      );
    }
    await db.insert(admins).values({
      id: randomUUID(),
      email: email || "admin@senvora.tech",
      passwordHash: await bcrypt.hash(password, 12),
      name: "Sajid Iqbal",
      role: "owner",
    });
    console.log(`[senvora] Admin account created for ${email || "admin@senvora.tech"}`);
  }

  /* ---- categories ---- */
  const catCount = await db.select({ id: projectCategories.id }).from(projectCategories).limit(1);
  const categoryBySlug = new Map<string, string>();
  if (catCount.length === 0) {
    for (const [i, c] of DEFAULT_CATEGORIES.entries()) {
      const id = randomUUID();
      await db.insert(projectCategories).values({ id, slug: c.slug, name: c.name, sortOrder: i });
      categoryBySlug.set(c.slug, id);
    }
  } else {
    const all = await db.select().from(projectCategories);
    for (const c of all) categoryBySlug.set(c.slug, c.id);
  }

  /* ---- services ---- */
  const svcCount = await db.select({ id: services.id }).from(services).limit(1);
  if (svcCount.length === 0) {
    for (const s of DEFAULT_SERVICES) {
      await db.insert(services).values({
        id: randomUUID(),
        published: true,
        ...s,
      });
    }
  }

  /* ---- site content ---- */
  const contentRows = await db.select({ key: siteContent.key }).from(siteContent).limit(1);
  if (contentRows.length === 0) {
    for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
      await db.insert(siteContent).values({ key, value });
    }
  } else {
    // fill any missing keys without overwriting existing edits
    const existing = new Set(contentRows.length ? (await db.select().from(siteContent)).map((r) => r.key) : []);
    for (const [key, value] of Object.entries(DEFAULT_CONTENT)) {
      if (!existing.has(key)) await db.insert(siteContent).values({ key, value }).onConflictDoNothing();
    }

    // Replace the former remote default without overwriting an admin-selected portrait.
    const savedPhoto = await db.select({ value: siteContent.value }).from(siteContent).where(eq(siteContent.key, "ceo.photo")).limit(1);
    if (savedPhoto[0]?.value === LEGACY_CEO_PHOTO) {
      await db
        .update(siteContent)
        .set({ value: "/images/ceo.jpg", updatedAt: new Date() })
        .where(eq(siteContent.key, "ceo.photo"));
    }
  }

  /* ---- settings ---- */
  const setCount = await db.select({ key: siteSettings.key }).from(siteSettings).limit(1);
  if (setCount.length === 0) {
    for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
      await db.insert(siteSettings).values({ key, value });
    }
  }

  /* ---- sample projects ---- */
  const projCount = await db.select({ id: projects.id }).from(projects).limit(1);
  if (projCount.length === 0) {
    for (const p of sampleProjects(categoryBySlug)) {
      const { categorySlug: _ignored, ...values } = p as typeof p & { categorySlug?: string };
      void _ignored;
      await db.insert(projects).values({
        id: randomUUID(),
        status: "published",
        featured: true,
        sample: true,
        seoTitle: "",
        seoDescription: "",
        ...values,
      });
    }
  }
}

/** Runs the seed once per server process. Safe to call on every request. */
export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}
