import { NextResponse } from "next/server";
import { readdir, stat } from "node:fs/promises";
import { UPLOAD_DIR, kindForFile } from "@/lib/storage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Returns the list of all uploaded media, newest first.
export async function GET() {
  try {
    let names: string[] = [];
    try {
      names = await readdir(UPLOAD_DIR);
    } catch {
      return NextResponse.json({ items: [] });
    }

    const entries = await Promise.all(
      names.map(async (name) => {
        const kind = kindForFile(name);
        if (!kind) return null;
        try {
          const s = await stat(`${UPLOAD_DIR}/${name}`);
          return {
            name,
            kind,
            mtime: s.mtimeMs,
            url: `/api/file/${encodeURIComponent(name)}`,
          };
        } catch {
          return null;
        }
      }),
    );

    const items = entries
      .filter((e): e is NonNullable<typeof e> => e !== null)
      .sort((a, b) => b.mtime - a.mtime);

    return NextResponse.json({ items });
  } catch (err) {
    console.error("Gallery error:", err);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
