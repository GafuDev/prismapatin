import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { prisma } from "@repo/db";
import { redirect, notFound } from "next/navigation";
import BlogEditor from "../../../../components/blog/BlogEditor";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.tenantId) redirect("/auth/login");
  const role = session.user.role ?? "";
  if (!["OWNER", "ADMIN"].includes(role) && !session.user.isSuperAdmin) {
    redirect("/dashboard/blog");
  }

  const { id } = await params;
  const post = await prisma.post.findFirst({
    where: { id, tenantId: session.user.tenantId },
  });
  if (!post) notFound();

  return (
    <BlogEditor
      initial={{
        id: post.id,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverColor: post.coverColor,
        coverImage: post.coverImage,
      }}
    />
  );
}
