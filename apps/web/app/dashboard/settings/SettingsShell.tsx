"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserCircle, Building2, Shield, CreditCard, Megaphone } from "lucide-react";
import type { SettingsTab } from "./tabs";

export { ALL_TABS, getTabsForRole } from "./tabs";
export type { SettingsTab };

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  "/dashboard/settings/account": UserCircle,
  "/dashboard/settings/profile": Building2,
  "/dashboard/settings/banners": Megaphone,
  "/dashboard/settings/security": Shield,
  "/dashboard/settings/subscription": CreditCard,
};

function SettingsHeader() {
  return (
    <div>
      <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
        Configuración
      </h1>
      <p className="text-sm text-slate-500 mt-1">
        Gestiona tu cuenta, el club, la seguridad y la suscripción.
      </p>
    </div>
  );
}

function SettingsTabItem({
  tab,
  active,
}: {
  tab: SettingsTab;
  active: boolean;
}) {
  const Icon = tab.icon ?? ICON_MAP[tab.href] ?? UserCircle;
  return (
    <Link
      href={tab.href}
      className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold whitespace-nowrap transition ${
        active
          ? "bg-[var(--brand-primary)] text-white shadow-sm"
          : "text-slate-600 hover:bg-slate-50"
      }`}
    >
      <Icon className="w-4 h-4" />
      {tab.label}
    </Link>
  );
}

function SettingsNav({ tabs, pathname }: { tabs: SettingsTab[]; pathname: string }) {
  return (
    <nav className="flex gap-1 p-1 bg-white rounded-2xl border border-slate-100 overflow-x-auto">
      {tabs.map((tab) => (
        <SettingsTabItem key={tab.href} tab={tab} active={pathname === tab.href} />
      ))}
    </nav>
  );
}

interface SettingsShellProps {
  tabs: SettingsTab[];
  children: React.ReactNode;
}

export default function SettingsShell({ tabs, children }: SettingsShellProps) {
  const pathname = usePathname();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <SettingsHeader />
      <SettingsNav tabs={tabs} pathname={pathname} />
      {children}
    </div>
  );
}
