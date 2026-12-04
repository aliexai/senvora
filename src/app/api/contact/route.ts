import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { inquiries, siteSettings } from "@/db/schema";
import { eq } from "drizzle-orm";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  try {
    await ensureSeeded();

    const enabled = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, "settings.contactFormEnabled"))
      .limit(1);
    if (enabled[0]?.value === "false") {
      return NextResponse.json({ error: "The contact form is currently disabled." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    const subject = String(body.subject ?? "").trim().slice(0, 160);
    const message = String(body.message ?? "").trim();

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json({ error: "Please provide your name (2–120 characters)." }, { status: 400 });
    }
    if (!emailRe.test(email) || email.length > 160) {
      return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
    }
    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json({ error: "Message must be 10–5000 characters." }, { status: 400 });
    }

    // Basic spam control: reject payloads containing multiple links.
    const linkCount = (message.match(/https?:\/\//gi) || []).length;
    if (linkCount > 3) {
      return NextResponse.json({ error: "Please reduce the number of links in your message." }, { status: 400 });
    }

    await db.insert(inquiries).values({
      id: randomUUID(),
      name,
      email,
      phone,
      subject: subject || "Website enquiry",
      message,
      status: "unread",
    });

    return NextResponse.json({
      ok: true,
      message: "Thank you — your enquiry has been received. We will reply within one business day.",
    });
  } catch (err) {
    console.error("[contact]", err);
    return NextResponse.json(
      { error: "We could not send your message right now. Please email sajidtiger76@gmail.com instead." },
      { status: 500 },
    );
  }
}
