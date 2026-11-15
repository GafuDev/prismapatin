import { redirect } from "next/navigation";

export default function TrainingIndexPage() {
  redirect("/dashboard/training/exercises");
}
