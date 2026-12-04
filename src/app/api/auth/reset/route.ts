import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { admins, siteSettings } from "@/db/schema";

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const body = await req.json().catch(() => null);
    const token = String(body?.token ?? "").trim();
    const password = String(body?.password ?? "");

    if (!token || password.length < 10) {
      return NextResponse.json(
        { error: "A valid reset token and a password of at least 10 characters are required." },
        { status: 400 },
      );
    }

    const rows = await db.select().from(siteSettings).where(eq(siteSettings.key, "auth.reset")).limit(1);
    const stored = rows[0]?.value ?? "";
    const [storedToken, storedExpiry] = stored.split(":");
    if (!storedToken || !storedExpiry || Date.now() > Number(storedExpiry) || storedToken !== token) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Request a new one." },
        { status: 400 },
      );
    }

    const adminRows = await db.select().from(admins).limit(1);
    const admin = adminRows[0];
    if (!admin) return NextResponse.json({ error: "No admin account found." }, { status: 400 });

    await db
      .update(admins)
      .set({ passwordHash: await bcrypt.hash(password, 12), updatedAt: new Date() })
      .where(eq(admins.id, admin.id));
    await db
      .update(siteSettings)
      .set({ value: "", updatedAt: new Date() })
      .where(eq(siteSettings.key, "auth.reset"));

    return NextResponse.json({ ok: true, redirect: "/admin/login" });
  } catch (err) {
    console.error("[auth/reset]", err);
    return NextResponse.json({ error: "Could not reset the password." }, { status: 500 });
  }
}
