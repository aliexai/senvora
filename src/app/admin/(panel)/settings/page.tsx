import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { admins } from "@/db/schema";
import { requireAdmin } from "@/lib/session";
import { getContentMap, getSettingsMap } from "@/lib/site";
import SettingsForms from "@/components/admin/settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  const rows = await db.select().from(admins).where(eq(admins.id, session.sub)).limit(1);
  const admin = rows[0];

  const map = await getContentMap();
  const content: Record<string, string> = Object.fromEntries(map.entries());

  const settingsMap = await getSettingsMap();

  return (
    <div className="mx-auto max-w-5xl">
      <p className="label text-accent-deep">Configuration</p>
      <h1 className="mt-3 text-[1.9rem] font-semibold text-ink">Settings</h1>
      <p className="mt-2 max-w-2xl text-[0.9rem] text-mute">
        Account credentials, contact details, company social profiles, SEO and brand assets.
      </p>

      <div className="mt-8">
        <SettingsForms
          content={content}
          settings={settingsMap}
          profile={{
            name: admin?.name ?? session.name,
            email: admin?.email ?? session.email,
          }}
        />
      </div>
    </div>
  );
}
