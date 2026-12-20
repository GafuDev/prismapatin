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
import Link from "next/link";
import { isSuperAdmin } from "../../lib/permissions";
import { prisma } from "@repo/db";
import Sidebar from "../../components/dashboard/Sidebar";
import BottomNav from "../../components/dashboard/BottomNav";
import CurrentDate from "../../components/dashboard/CurrentDate";
import DashboardFooter from "../../components/dashboard/DashboardFooter";
import InstallPWAButton from "../../components/pwa/InstallPWAButton";
import RealtimeProvider from "../../components/dashboard/RealtimeProvider";
import Avatar from "../../components/ui/Avatar";
import { runWithCorrelationId } from "../../lib/correlation";
import type { Role } from "@repo/types";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function DashboardHeader({
  userAvatar,
  userName,
  userFrameKey,
}: {
  userAvatar?: string | null;
  userName?: string;
  userFrameKey?: string | null;
}) {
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

      <div className="flex items-center gap-4">
        <div className="hidden sm:block">
          <CurrentDate />
        </div>
        {userName && (
          <Link
            href="/dashboard/profile"
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            title="Mi Perfil"
          >
            <Avatar
              src={userAvatar}
              name={userName}
              size="sm"
              frameKey={userFrameKey}
            />
          </Link>
        )}
      </div>
    </header>
  );
}

interface DashboardShellProps {
  role?: Role;
  tenantName: string;
  city?: string | null;
  country?: string | null;
  instagramUrl?: string | null;
  website?: string | null;
  contactEmail?: string | null;
  logoUrl?: string | null;
  showSuperAdminBanner?: boolean;
  userAvatar?: string | null;
  userName?: string;
  userFrameKey?: string | null;
  children: React.ReactNode;
}

function MainBackground() {
  return (
    <div
      className="absolute inset-0 pointer-events-none opacity-[0.04]"
      style={{
        backgroundImage: "radial-gradient(circle, #0F172A 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }}
      aria-hidden
    />
  );
}

function DashboardContent(props: DashboardShellProps) {
  return (
    <div className="relative z-10">
      <DashboardHeader
        userAvatar={props.userAvatar}
        userName={props.userName}
        userFrameKey={props.userFrameKey}
      />
      {props.showSuperAdminBanner && (
        <div
          role="status"
          aria-live="polite"
          className="mx-auto my-4 max-w-7xl rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <strong className="font-semibold">Modo Super Admin.</strong>{" "}
          Estás navegando la app sin un club asignado. Los datos aparecerán vacíos.{" "}
          <Link href="/super-admin" className="font-semibold underline hover:no-underline">
            ← Volver al panel de administración
          </Link>
        </div>
      )}
      <div className="mt-4">{props.children}</div>
      <DashboardFooter
        tenantName={props.tenantName}
        city={props.city}
        country={props.country}
        instagramUrl={props.instagramUrl}
        website={props.website}
        contactEmail={props.contactEmail}
        logoUrl={props.logoUrl}
      />
    </div>
  );
}

function DashboardShell(props: DashboardShellProps) {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      <Sidebar role={props.role} />

      <main className="flex-1 relative pb-24 md:pb-4 px-4 md:px-6 pt-16 md:pt-0 overflow-hidden bg-linear-to-br from-white via-[var(--brand-primary)]/[0.05] to-[var(--brand-secondary)]/[0.07]">
        <MainBackground />
        <DashboardContent {...props} />
      </main>

      <BottomNav role={props.role} />
      <InstallPWAButton />
      <RealtimeProvider />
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
    const showSuperAdminBanner = session ? isSuperAdmin(session) : false;
    if (!session?.user?.tenantId && !showSuperAdminBanner) {
      redirect("/auth/login");
    }

    const tenant = session?.user?.tenantId
      ? await prisma.tenant.findUnique({
          where: { id: session.user.tenantId },
          select: {
            name: true,
            city: true,
            country: true,
            instagramUrl: true,
            website: true,
            contactEmail: true,
            logoUrl: true,
          },
        })
      : null;

    const currentMember =
      session?.user?.id && session.user.tenantId
        ? await prisma.member.findFirst({
            where: { userId: session.user.id, tenantId: session.user.tenantId },
            select: {
              firstName: true,
              lastName: true,
              avatarUrl: true,
              equippedFrame: { select: { styleKey: true } },
            },
          })
        : null;

    if (session?.user?.role === "MEMBER" && !showSuperAdminBanner && !currentMember) {
      redirect("/auth/login");
    }

    const fullName = currentMember
      ? `${currentMember.firstName} ${currentMember.lastName}`.trim()
      : undefined;

    return (
      <DashboardShell
        role={session?.user?.role}
        tenantName={tenant?.name ?? "Mi Club"}
        city={tenant?.city}
        country={tenant?.country}
        instagramUrl={tenant?.instagramUrl}
        website={tenant?.website}
        contactEmail={tenant?.contactEmail}
        logoUrl={tenant?.logoUrl}
        showSuperAdminBanner={showSuperAdminBanner}
        userAvatar={currentMember?.avatarUrl}
        userName={fullName}
        userFrameKey={currentMember?.equippedFrame?.styleKey}
      >
        {children}
      </DashboardShell>
    );
  });
}
