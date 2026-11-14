/**
 * layout.tsx (dashboard)
 *
 * Layout compartido por todas las rutas del dashboard.
 * Responsive: Drawer y BottomNav en mobile (< md), Sidebar fijo en desktop.
 */
import * as React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@repo/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@repo/db";
import Sidebar from "../../components/dashboard/Sidebar";
import BottomNav from "../../components/dashboard/BottomNav";
import CurrentDate from "../../components/dashboard/CurrentDate";
import DashboardFooter from "../../components/dashboard/DashboardFooter";
import { runWithCorrelationId } from "../../lib/correlation";
import type { Role } from "@repo/types";

function DashboardHeader() {
  return (
    <header className="px-6 md:px-10 py-5 flex items-center justify-between border-b border-slate-50 bg-white/70 backdrop-blur-md sticky top-0 z-10">
      <div className="flex flex-col gap-0.5">
        <h1 className="font-black text-[#0F172A] tracking-tight text-xl md:text-2xl leading-none">
          Bienvenida de nuevo
        </h1>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          Estado del club: Activo
        </p>
      </div>

      <div className="hidden sm:block">
        <CurrentDate />
      </div>
    </header>
  );
}

interface DashboardShellProps {
  role?: Role;
  tenantName: string;
  city?: string | null;
  country?: string | null;
  children: React.ReactNode;
}

function DashboardShell({
  role,
  tenantName,
  city,
  country,
  children
}: DashboardShellProps) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      <Sidebar role={role} />

      <main className="flex-1 pb-24 md:pb-6 px-4 md:px-8 pt-16 md:pt-4 flex flex-col overflow-x-hidden min-w-0">
        <div className="bg-white rounded-3xl border border-slate-100 shadow-[0_4px_32px_rgba(15,23,42,0.03)] overflow-hidden flex flex-col flex-1">
          <DashboardHeader />
          <div className="flex-1 p-4 md:p-8 overflow-y-auto flex flex-col justify-between">
            <div>{children}</div>
            <DashboardFooter tenantName={tenantName} city={city} country={country} />
          </div>
        </div>
      </main>

      <BottomNav role={role} />
    </div>
  );
}

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const correlationId =
    headersList.get("x-correlation-id") ||
    headersList.get("x-request-id") ||
    crypto.randomUUID();

  return runWithCorrelationId(correlationId, async () => {
    const session = await getServerSession(authOptions);
    if (!session?.user?.tenantId) {
      redirect("/auth/login");
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: session.user.tenantId },
      select: { name: true, city: true, country: true },
    });

    return (
      <DashboardShell
        role={session.user.role}
        tenantName={tenant?.name ?? "Mi Club"}
        city={tenant?.city}
        country={tenant?.country}
      >
        {children}
      </DashboardShell>
    );
  });
}
