import type { Metadata } from "next";
import { getContentMap } from "@/lib/site";
import ContentEditor, { type ContentGroup } from "@/components/admin/content-editor";

export const metadata: Metadata = { title: "Website content" };

const GROUPS: ContentGroup[] = [
  {
    id: "home",
    title: "Homepage hero",
    description: "The first thing visitors read. Keep the headline short and specific.",
    fields: [
      { key: "hero.eyebrow", label: "Eyebrow (small label above headline)", type: "text" },
      { key: "hero.headline", label: "Main headline", type: "text" },
      { key: "hero.subheadline", label: "Supporting text", type: "textarea", rows: 3 },
      { key: "hero.primaryCta", label: "Primary button", type: "text" },
      { key: "hero.secondaryCta", label: "Secondary button", type: "text" },
      { key: "trust.headline", label: "Trust & expertise headline", type: "textarea", rows: 2 },
    ],
  },
  {
    id: "about",
    title: "About Us",
    description: "Company introduction, mission, vision and values.",
    fields: [
      { key: "about.intro", label: "Company introduction", type: "textarea", rows: 4 },
      { key: "about.mission", label: "Our mission", type: "textarea", rows: 3 },
      { key: "about.vision", label: "Our vision", type: "textarea", rows: 3 },
      { key: "about.values", label: "Values", type: "jsonPairs", rows: 6 },
      { key: "about.expertise", label: "Expertise tags", type: "jsonLines", rows: 6 },
      { key: "about.trust", label: "Why businesses trust us", type: "jsonPairs", rows: 5 },
    ],
  },
  {
    id: "why",
    title: "Why choose SENVORA",
    fields: [{ key: "why.items", label: "Reasons", type: "jsonPairs", rows: 8 }],
  },
  {
    id: "process",
    title: "Working process",
    description: "Five stages shown on the homepage and the Our Process page.",
    fields: [{ key: "process.items", label: "Steps", type: "jsonSteps", rows: 8 }],
  },
  {
    id: "cta",
    title: "Call to action",
    fields: [
      { key: "cta.headline", label: "Headline", type: "text" },
      { key: "cta.sub", label: "Supporting text", type: "textarea", rows: 2 },
      { key: "cta.button", label: "Button label", type: "text" },
    ],
  },
  {
    id: "footer",
    title: "Footer",
    fields: [{ key: "footer.description", label: "Company description", type: "textarea", rows: 4 }],
  },
  {
    id: "projects",
    title: "Portfolio intro",
    fields: [{ key: "projects.intro", label: "Portfolio page introduction", type: "textarea", rows: 3 }],
  },
];

export default async function AdminContentPage() {
  const map = await getContentMap();
  const values: Record<string, string> = Object.fromEntries(map.entries());

  return (
    <div className="mx-auto max-w-6xl">
      <p className="label text-accent-deep">Website</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Website content</h1>
      <p className="mt-2 max-w-2xl text-[0.9rem] text-mute">
        Edit the text shown across the public website. Changes apply immediately after saving — no code, no redeploy.
      </p>
      <div className="mt-8">
        <ContentEditor groups={GROUPS} values={values} />
      </div>
    </div>
  );
}
