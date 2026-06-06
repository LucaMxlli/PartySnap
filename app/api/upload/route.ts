import { NextRequest, NextResponse } from "next/server";
import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/storage";

// Node runtime is required to write straight to disk.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Max size per file (default 512 MB), configurable via env.
const MAX_BYTES = Number(process.env.MAX_FILE_BYTES ?? 512 * 1024 * 1024);

function isAllowedType(type: string) {
  return type.startsWith("image/") || type.startsWith("video/");
}

// Sanitize the file name so nobody can break out of the folder.
function safeName(name: string) {
  const base = path
    .basename(name)
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 120);
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return base ? `${stamp}-${base}` : stamp;
}

export async function POST(req: NextRequest) {
  try {
    const rawName = req.nextUrl.searchParams.get("name") ?? "file";
    const contentType = req.headers.get("content-type") ?? "";

    if (!isAllowedType(contentType)) {
      return NextResponse.json(
        { error: "Only images and videos are allowed." },
        { status: 415 },
      );
    }

    const declaredSize = Number(req.headers.get("content-length") ?? 0);
    if (declaredSize && declaredSize > MAX_BYTES) {
      return NextResponse.json({ error: "File is too large." }, { status: 413 });
    }

    if (!req.body) {
      return NextResponse.json(
        { error: "No file received." },
        { status: 400 },
      );
    }

    await mkdir(UPLOAD_DIR, { recursive: true });
    const filename = safeName(rawName);
    const target = path.join(UPLOAD_DIR, filename);

    // Write the request body straight to disk as a stream —
    // never loading the whole file into memory (important for videos).
    const nodeStream = Readable.fromWeb(req.body as any);
    await pipeline(nodeStream, createWriteStream(target));

    return NextResponse.json({ ok: true, filename });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Saving failed. Please try again." },
      { status: 500 },
    );
  }
}
