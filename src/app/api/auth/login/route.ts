import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { admins } from "@/db/schema";
import { createSession } from "@/lib/session";

const attempts = new Map<string, { count: number; until: number }>();

function limited(ip: string) {
  const now = Date.now();
  const entry = attempts.get(ip);
  if (!entry || entry.until < now) {
    attempts.set(ip, { count: 1, until: now + 15 * 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 8;
}

export async function POST(req: Request) {
  try {
    await ensureSeeded();
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (limited(ip)) {
      return NextResponse.json(
        { error: "Too many attempts. Please wait 15 minutes and try again." },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);
    const email = String(body?.email ?? "").trim().toLowerCase();
    const password = String(body?.password ?? "");
    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const rows = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
    const admin = rows[0];
    const valid = admin ? await bcrypt.compare(password, admin.passwordHash) : false;

    if (!admin || !valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    await createSession({ sub: admin.id, email: admin.email, name: admin.name });
    return NextResponse.json({ ok: true, redirect: "/admin" });
  } catch (err) {
    console.error("[auth/login]", err);
    return NextResponse.json({ error: "Login failed unexpectedly. Please try again." }, { status: 500 });
  }
}
