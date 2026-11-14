"use client";

import * as React from "react";
import { useState, useEffect } from "react";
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
  Menu,
  X
} from "lucide-react";
import type { Role } from "@repo/types";
import type { Permission } from "../../lib/permissions";
import { can } from "../../lib/permissions";
import { confirmAction } from "../../lib/confirm";
import { cn } from "../../lib/utils";

interface MenuItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  permission: Permission;
}

const menuItems: readonly MenuItem[] = [
  { name: "Resumen", href: "/dashboard", icon: LayoutDashboard, permission: "viewDashboardSummary" },
  { name: "Mi Perfil", href: "/dashboard/profile", icon: User, permission: "viewProfile" },
  { name: "Deportistas", href: "/dashboard/members", icon: Users, permission: "viewMembers" },
  { name: "Misiones", href: "/dashboard/missions", icon: Target, permission: "viewMissions" },
  { name: "Ranking", href: "/dashboard/ranking", icon: Medal, permission: "viewRanking" },
  { name: "Feed", href: "/dashboard/feed", icon: MessageSquare, permission: "reactFeed" },
  { name: "Temporadas", href: "/dashboard/seasons", icon: CalendarRange, permission: "viewSeasons" },
  { name: "Entrenamientos", href: "/dashboard/links", icon: Link2, permission: "viewLinks" },
  { name: "Blog", href: "/dashboard/blog", icon: BookOpen, permission: "manageBlog" },
  { name: "Configuración", href: "/dashboard/settings", icon: Settings, permission: "manageSettings" },
];

export default function Sidebar({ role }: { role?: Role }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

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
    <>
      {/* Botón hamburguesa mobile */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-3 left-3 z-50 p-2.5 rounded-2xl bg-white shadow-md border border-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-700 cursor-pointer"
        aria-label="Abrir menú"
      >
        <Menu className="w-5 h-5 text-slate-700" />
      </button>

      {/* Overlay oscuro en mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-40 transition-opacity"
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Drawer responsive */}
      <aside
        className={cn(
          "bg-white flex flex-col shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-100 p-6 overflow-hidden transition-transform duration-300",
          "fixed inset-y-0 left-0 z-50 w-72 h-full rounded-r-3xl",
          "md:relative md:translate-x-0 md:w-70 md:h-[calc(100vh-32px)] md:sticky md:top-4 md:rounded-3xl md:z-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Cabecera Sidebar */}
        <div className="flex items-center justify-between mb-8 px-2">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xs"
              style={{
                background: "linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))"
              }}
            >
              P
            </div>
            <div>
              <h2 className="font-black text-[#0F172A] tracking-tight leading-none text-base">
                Prisma Patín
              </h2>
              <span
                className="text-[10px] font-bold uppercase tracking-widest mt-1 block"
                style={{ color: "var(--brand-primary)" }}
              >
                Panel de Control
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar menú"
            className="md:hidden p-2 rounded-xl text-slate-400 hover:text-slate-700 min-h-[44px] min-w-[44px] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navegación según permisos */}
        <nav className="grow flex flex-col gap-2.5 overflow-y-auto pr-1">
          {allowedItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all duration-300 min-h-[44px]",
                  isActive
                    ? "font-bold bg-slate-50"
                    : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
                )}
                style={{
                  color: isActive ? "var(--brand-primary)" : undefined
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-slate-50/80 border border-slate-100 rounded-2xl"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}

                <item.icon
                  className={cn(
                    "w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110",
                    isActive ? "" : "text-[#64748B]"
                  )}
                  style={{
                    color: isActive ? "var(--brand-primary)" : undefined
                  }}
                />
                <span className="relative z-10 text-sm font-bold">{item.name}</span>

                {isActive && (
                  <motion.div
                    initial={false}
                    animate={{ opacity: 1, x: 0 }}
                    className="ml-auto relative z-10"
                  >
                    <ChevronRight
                      className="w-4 h-4 opacity-70"
                      style={{ color: "var(--brand-primary)" }}
                    />
                  </motion.div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer Sidebar */}
        <div className="pt-4 border-t border-slate-100 mt-auto">
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-rose-500 font-bold text-sm hover:bg-rose-50 transition-all duration-300 group cursor-pointer min-h-[44px]"
          >
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
}
