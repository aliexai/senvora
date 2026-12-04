import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { admins, siteSettings } from "@/db/schema";

/**
 * Password recovery. This server has no SMTP configured, so instead of
 * pretending to send an email we mint a single-use, 30-minute reset token
 * and write the full reset link to the server console — the operator
 * (who has server access) completes the reset. The token is stored in the
 * database, never returned to the browser.
 */
export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!email) return NextResponse.json({ error: "Enter your admin email." }, { status: 400 });

    const rows = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
    // Same response whether or not the account exists (no user enumeration).
    const generic = {
      ok: true,
      message:
        "If that address matches an admin account, a single-use reset link has been generated. This server has no outbound email configured, so the link is written to the server console log for the operator to use within 30 minutes.",
    };
    if (!rows[0]) return NextResponse.json(generic);

    const token = randomBytes(24).toString("hex");
    const expires = Date.now() + 30 * 60_000;
    await db
      .insert(siteSettings)
      .values({ key: "auth.reset", value: `${token}:${expires}` })
      .onConflictDoUpdate({ target: siteSettings.key, set: { value: `${token}:${expires}`, updatedAt: new Date() } });

    const origin = new URL(req.url).origin;
    console.warn(`[senvora] Password reset requested for ${email}. Reset link (valid 30 min):\n  ${origin}/admin/login?reset=${token}`);

    return NextResponse.json(generic);
  } catch (err) {
    console.error("[auth/forgot]", err);
    return NextResponse.json({ error: "Could not process the request." }, { status: 500 });
  }
}
