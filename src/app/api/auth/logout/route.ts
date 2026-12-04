import { NextResponse } from "next/server";
import { destroySession } from "@/lib/session";

export async function POST(req: Request) {
  await destroySession();
  const origin = new URL(req.url).origin;
  return NextResponse.redirect(`${origin}/admin/login`, { status: 303 });
}
