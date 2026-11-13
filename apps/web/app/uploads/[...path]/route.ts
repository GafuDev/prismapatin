import { NextResponse, type NextRequest } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const UPLOADS_DIR =
    process.env.UPLOADS_DIR ??
    path.join(process.cwd(), "apps", "web", "public", "uploads");

const MIME: Record<string, string> = {
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
};

export async function GET(
    _req: NextRequest,
    { params }: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
    try {
        const { path: segments } = await params;
        const rel = segments.join("/");

        // Sanitización: bloquear path traversal
        if (rel.includes("..") || rel.startsWith("/") || rel.includes("\0")) {
            return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }

        const ext = path.extname(rel).toLowerCase();
        const contentType = MIME[ext];
        if (!contentType) {
            return NextResponse.json({ error: "unsupported_type" }, { status: 415 });
        }

        const filePath = path.join(UPLOADS_DIR, rel);
        const file = await fs.readFile(filePath);

        return new NextResponse(file, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=3600, immutable",
            },
        });
    } catch {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
}