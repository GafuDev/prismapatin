import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { redirect } from "next/navigation";

export default async function TrainingIndexPage() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role === "MEMBER") {
    redirect("/dashboard/training/links");
  }
  redirect("/dashboard/training/exercises");
}
