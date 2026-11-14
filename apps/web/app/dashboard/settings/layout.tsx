"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Shield, CreditCard } from "lucide-react";

const TABS = [
  { href: "/dashboard/settings/profile", label: "Perfil", icon: Building2 },
  { href: "/dashboard/settings/security", label: "Seguridad", icon: Shield },
  { href: "/dashboard/settings/subscription", label: "Suscripción", icon: CreditCard },
];

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">
          Configuración
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Gestiona el club, la seguridad y tu suscripción.
        </p>
      </div>

      <nav className="flex gap-1 p-1 bg-white rounded-2xl border border-slate-100 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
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
        })}
      </nav>

      {children}
    </div>
  );
}
