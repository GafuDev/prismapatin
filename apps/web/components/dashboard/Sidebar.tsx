"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import {
  User,
  Users,
  Settings,
  LogOut,
  ChevronRight,
  LayoutDashboard,
  Target,
  Medal,
  CalendarRange,
  MessageSquare,
  BookOpen,
  Link2,
} from "lucide-react";
import type { Role } from "@repo/types";
import type { Permission } from "../../lib/permissions";
import { can } from "../../lib/permissions";
import { confirmAction } from "../../lib/confirm";

interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: Permission;
}

const menuItems: readonly MenuItem[] = [
  { name: "Resumen", href: "/dashboard", icon: LayoutDashboard, permission: "viewDashboardSummary" },
  { name: "Mi Perfil", href: "/dashboard/profile", icon: User, permission: "viewProfile" },
  { name: "Miembros", href: "/dashboard/members", icon: Users, permission: "viewMembers" },
  { name: "Misiones", href: "/dashboard/missions", icon: Target, permission: "viewMissions" },
  { name: "Ranking", href: "/dashboard/ranking", icon: Medal, permission: "viewRanking" },
  { name: "Feed", href: "/dashboard/feed", icon: MessageSquare, permission: "reactFeed" },
  { name: "Temporadas", href: "/dashboard/seasons", icon: CalendarRange, permission: "viewSeasons" },
  { name: "Entrenamientos", href: "/dashboard/links", icon: Link2, permission: "viewLinks" },
  { name: "Blog", href: "/dashboard/blog", icon: BookOpen, permission: "manageBlog" },
  { name: "Configuración", href: "/dashboard/settings", icon: Settings, permission: "manageSettings" },
];

export default function Sidebar({ role }: { role?: Role }) {
  const pathname = usePathname();

  const handleSignOut = async () => {
    const ok = await confirmAction({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro que deseas salir?",
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
    });
    if (ok) {
      void signOut({ callbackUrl: "/" });
    }
  };

  const allowedItems = menuItems.filter((item) => can(role, item.permission));

  return (
    <aside className="w-70 h-[calc(100vh-32px)] sticky top-4 left-4 flex flex-col bg-white rounded-3xl shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-50 p-6 overflow-hidden">
      {/* Perfil / Header */}
      <div className="flex items-center gap-4 px-2 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] flex items-center justify-center text-white font-black text-xl shadow-sm">
          P
        </div>
        <div>
          <h2 className="font-black text-[#0F172A] tracking-tight leading-none text-lg">
            Prisma Patín
          </h2>
          <span className="text-[10px] font-bold text-brand-primary uppercase tracking-widest mt-1 block">
            Panel de Control
          </span>
        </div>
      </div>

      {/* Navegación según permisos */}
      <nav className="grow flex flex-col gap-3 overflow-y-auto pr-1">
        {allowedItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "text-brand-primary font-bold bg-[#FDF2F8]"
                  : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#FDF2F8]"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-[#FDF2F8] border border-pink-100/50 rounded-2xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}

              <item.icon
                className={`w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-brand-primary" : "text-[#64748B]"}`}
              />
              <span className="relative z-10 text-sm">{item.name}</span>

              {isActive && (
                <motion.div
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-auto relative z-10"
                >
                  <ChevronRight className="w-4 h-4 text-brand-primary/60" />
                </motion.div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Sidebar */}
      <div className="pt-6 border-t border-slate-50 mt-auto">
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-500 font-bold text-sm hover:bg-rose-50 transition-all duration-300 group cursor-pointer"
        >
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
