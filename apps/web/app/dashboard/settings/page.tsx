import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SettingsIndexPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) {
    redirect("/auth/login?callbackUrl=/dashboard/settings");
  }

  if (["OWNER", "ADMIN"].includes(session.user.role ?? "")) {
    redirect("/dashboard/settings/profile");
  }

  redirect("/dashboard/settings/account");
}
