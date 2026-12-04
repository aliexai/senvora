import type { Metadata } from "next";
import { getContentMap } from "@/lib/site";
import CeoEditor from "@/components/admin/ceo-editor";

export const metadata: Metadata = { title: "CEO profile" };

export default async function AdminCeoPage() {
  const map = await getContentMap();
  const values: Record<string, string> = Object.fromEntries(map.entries());

  return (
    <div className="mx-auto max-w-6xl">
      <p className="label text-accent-deep">Leadership</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">CEO profile</h1>
      <p className="mt-2 max-w-2xl text-[0.9rem] text-mute">
        Manage the leadership introduction, portrait, expertise and social profiles shown on the homepage and About
        page.
      </p>
      <div className="mt-8">
        <CeoEditor values={values} />
      </div>
    </div>
  );
}
