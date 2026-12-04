import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";
import { getSession } from "@/lib/session";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED: Record<string, { ext: string[]; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": {
    ext: ["jpg", "jpeg"],
    magic: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  "image/png": {
    ext: ["png"],
    magic: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  "image/webp": {
    ext: ["webp"],
    magic: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP",
  },
};

export const runtime = "nodejs";

async function uploadToSupabaseStorage(file: File, buffer: Buffer, name: string) {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "senvora-uploads";

  if (!supabaseUrl || !serviceKey) {
    return null;
  }

  const endpoint = `${supabaseUrl}/storage/v1/object/${encodeURIComponent(bucket)}/${encodeURIComponent(name)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": file.type,
      "x-upsert": "true",
    },
    body: new Uint8Array(buffer),
  });

  if (!response.ok) {
    console.error("[upload] Supabase Storage rejected upload:", response.status, await response.text());
    throw new Error(
      `Image storage failed (${response.status}). Check that the public "${bucket}" bucket exists and storage credentials are valid.`,
    );
  }

  return `${supabaseUrl}/storage/v1/object/public/${encodeURIComponent(bucket)}/${encodeURIComponent(name)}`;
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file received." }, { status: 400 });
    }

    if (file.size === 0) return NextResponse.json({ error: "The file is empty." }, { status: 400 });
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Image must be 5 MB or smaller." }, { status: 413 });
    }

    const type = file.type.toLowerCase();
    const rule = ALLOWED[type];
    if (!rule) {
      return NextResponse.json({ error: "Only JPG, JPEG, PNG and WEBP images are allowed." }, { status: 415 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!rule.magic(buffer)) {
      return NextResponse.json({ error: "File content does not match its declared image type." }, { status: 415 });
    }

    const ext = rule.ext[0];
    const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
    const storedUrl = await uploadToSupabaseStorage(file, buffer, name);
    if (!storedUrl && process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Persistent image storage is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY." },
        { status: 503 },
      );
    }

    let url = storedUrl;
    if (!url) {
      const dir = path.join(process.cwd(), "uploads");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), buffer, { flag: "wx" });
      url = `/api/files/${name}`;
    }

    return NextResponse.json({ ok: true, url, name, size: buffer.length, type });
  } catch (err) {
    console.error("[upload]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 },
    );
  }
}
