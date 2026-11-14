"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { User, Target, Home, Trophy, Calendar, Users, Settings, Dumbbell } from "lucide-react";
import { cn } from "../../lib/utils";
import type { Role } from "@repo/types";

interface NavItem {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}

export const MEMBER_NAV: readonly NavItem[] = [
  { href: "/dashboard/profile", icon: User, label: "Perfil" },
  { href: "/dashboard/missions", icon: Target, label: "Misiones" },
  { href: "/dashboard/feed", icon: Home, label: "Feed" },
  { href: "/dashboard/ranking", icon: Trophy, label: "Ranking" },
  { href: "/dashboard/seasons", icon: Calendar, label: "Temporadas" },
];

export const STAFF_NAV: readonly NavItem[] = [
  { href: "/dashboard", icon: Home, label: "Resumen" },
  { href: "/dashboard/members", icon: Users, label: "Deportistas" },
  { href: "/dashboard/feed", icon: Target, label: "Feed" },
  { href: "/dashboard/links", icon: Dumbbell, label: "Entrena" },
  { href: "/dashboard/settings", icon: Settings, label: "Config" },
];

export default function BottomNav({ role }: { role?: Role }) {
  const pathname = usePathname();
  const items = role === "MEMBER" ? MEMBER_NAV : STAFF_NAV;

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-100 z-30 shadow-[0_-4px_16px_rgba(15,23,42,0.03)]">
      <ul className="flex justify-around items-center h-16">
        {items.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
          return (
            <li key={href} className="flex-1 h-full">
              <Link
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center h-full gap-0.5 text-[10px] font-bold uppercase tracking-wider transition-colors min-h-[44px]",
                  active ? "text-slate-900" : "text-slate-400 hover:text-slate-600"
                )}
                style={{ color: active ? "var(--brand-primary)" : undefined }}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

