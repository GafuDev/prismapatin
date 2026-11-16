"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, LayoutTemplate, Target, Link2, ClipboardCheck } from "lucide-react";

const TABS = [
  { href: "/dashboard/training/exercises", label: "Ejercicios", icon: Dumbbell },
  { href: "/dashboard/training/templates", label: "Plantillas", icon: LayoutTemplate },
  { href: "/dashboard/training/missions", label: "Misiones", icon: Target },
  { href: "/dashboard/training/links", label: "Links", icon: Link2 },
  { href: "/dashboard/training/review", label: "Revisión", icon: ClipboardCheck },
];

export default function TrainingTabs() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 p-1 bg-white rounded-2xl border border-slate-100 overflow-x-auto">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const active = pathname.startsWith(tab.href);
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
  );
}
