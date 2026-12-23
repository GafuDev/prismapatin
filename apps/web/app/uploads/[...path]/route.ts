import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { isPublicClubLogoUpload, isPublicPostCoverUpload } from "../../../lib/auth-guard";

function resolveUploadsDir(): string {
    return (
        process.env.UPLOADS_DIR ??
        path.join(process.cwd(), "apps", "web", "public", "uploads")
    );
}

const MIME: Record<string, string> = {
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
};

export async function GET(
    req: NextRequest,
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

        const isPublicUpload =
            isPublicClubLogoUpload(`/uploads/${rel}`) ||
            isPublicPostCoverUpload(`/uploads/${rel}`);
        if (!isPublicUpload) {
            const session = await getServerSession(authOptions);
            if (!session?.user?.tenantId) {
                return NextResponse.json({ error: "unauthorized" }, { status: 401 });
            }
            const targetTenantId = segments[1];
            if (
                !session.user.isSuperAdmin &&
                (!targetTenantId || session.user.tenantId !== targetTenantId)
            ) {
                return NextResponse.json({ error: "forbidden" }, { status: 403 });
            }
        }

        const baseDir = path.resolve(resolveUploadsDir());
        const filePath = path.resolve(baseDir, rel);
        if (!filePath.startsWith(baseDir + path.sep)) {
            return NextResponse.json({ error: "forbidden" }, { status: 403 });
        }

        const file = await fs.readFile(filePath);
        const hash = crypto.createHash("sha256").update(file).digest("hex").slice(0, 16);
        const etag = `"${hash}"`;
        const cacheControl = isPublicUpload
            ? "public, max-age=0, must-revalidate"
            : "private, max-age=0, must-revalidate";

        if (req.headers.get("if-none-match") === etag) {
            return new NextResponse(null, {
                status: 304,
                headers: {
                    ETag: etag,
                    "Cache-Control": cacheControl,
                },
            });
        }

        return new NextResponse(file, {
            status: 200,
            headers: {
                "Content-Type": contentType,
                "Cache-Control": cacheControl,
                ETag: etag,
            },
        });
    } catch {
        return NextResponse.json({ error: "not_found" }, { status: 404 });
    }
}