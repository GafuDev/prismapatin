import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";
import BlogEditor from "../../../../components/blog/BlogEditor";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  const role = session.user.role ?? "";
  if (!["OWNER", "ADMIN"].includes(role) && !session.user.isSuperAdmin) {
    redirect("/dashboard/blog");
  }

  return <BlogEditor />;
}
