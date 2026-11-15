import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { requireRole } from "../../../lib/permissions";
import TrainingTabs from "../../../components/training/TrainingTabs";

export const dynamic = "force-dynamic";

export default async function TrainingLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  requireRole(session, ["COACH", "ADMIN", "OWNER"], "/dashboard/profile");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Entrenamiento
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Catálogo, plantillas, misiones y recursos del club.
        </p>
      </div>
      <TrainingTabs />
      {children}
    </div>
  );
}
