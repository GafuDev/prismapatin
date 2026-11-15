import { redirect } from "next/navigation";

export default function OldManagePage() {
  redirect("/dashboard/training/missions");
}
