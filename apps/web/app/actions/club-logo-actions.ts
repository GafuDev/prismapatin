"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { revalidatePath } from "next/cache";
import { processAvatar } from "../../lib/image-utils";
import { saveAvatar, versionedAvatarUrl } from "../../lib/avatar-storage";
import { withActionLogging } from "../../lib/action-logger";
import { logger } from "@repo/logger";

interface UploadResult {
    success: boolean;
    logoUrl?: string;
    error?: string;
}

export const uploadClubLogoAction = withActionLogging(
    "uploadClubLogoAction",
    async (formData: FormData): Promise<UploadResult> => {
        try {
            const session = await getServerSession(authOptions);
            if (!session?.user?.tenantId || session.user.role !== "OWNER") {
                return { success: false, error: "FORBIDDEN" };
            }

            const file = formData.get("file") as File | null;
            if (!file) return { success: false, error: "missing_file" };

            const buffer = Buffer.from(await file.arrayBuffer());
            const processed = await processAvatar(buffer);
            if (!processed) return { success: false, error: "invalid_image" };

            const baseLogoUrl = await saveAvatar(processed, session.user.tenantId, "logo-club");
            const logoUrl = versionedAvatarUrl(baseLogoUrl);
            await prisma.tenant.update({
                where: { id: session.user.tenantId },
                data: { logoUrl },
            });

            logger.info("Logo del club actualizado", { tenantId: session.user.tenantId });
            revalidatePath("/dashboard/settings/profile");
            revalidatePath("/dashboard");

            return { success: true, logoUrl };
        } catch (error) {
            logger.error("[uploadClubLogoAction] Error", {
                error: error instanceof Error ? error.message : String(error),
            });
            return { success: false, error: "internal_error" };
        }
    }
);