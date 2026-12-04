import { NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";
import path from "path";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  svg: "image/svg+xml",
  avif: "image/avif",
  ico: "image/x-icon",
};

/** Serves uploaded assets from the persistent uploads/ directory. */
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string[] }> }) {
  try {
    const { slug } = await ctx.params;
    const rel = (slug ?? []).join("/");
    if (!rel || rel.includes("..") || rel.startsWith("/")) {
      return new NextResponse("Bad request", { status: 400 });
    }

    const root = path.join(process.cwd(), "uploads");
    const filePath = path.join(root, rel);
    if (!filePath.startsWith(root)) return new NextResponse("Forbidden", { status: 403 });

    const info = await stat(filePath);
    if (!info.isFile()) return new NextResponse("Not found", { status: 404 });

    const ext = path.extname(filePath).slice(1).toLowerCase();
    const type = TYPES[ext];
    if (!type) return new NextResponse("Unsupported file type", { status: 415 });

    const data = await readFile(filePath);
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Content-Length": String(info.size),
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
