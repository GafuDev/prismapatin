"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { clearPrivateSwCache } from "../../lib/sw-cache";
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
  Menu,
  X,
  Activity,
  ChevronDown,
  ClipboardCheck,
  Dumbbell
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

export interface SubMenuItem {
  name: string;
  href: string;
}

export const ACTIVITY_SUBITEMS: readonly SubMenuItem[] = [
  { name: "Misiones", href: "/dashboard/training/missions" },
  { name: "Ejercicios", href: "/dashboard/training/exercises" },
  { name: "Plantillas", href: "/dashboard/training/templates" },
  { name: "Links", href: "/dashboard/training/links" },
  { name: "Revisar", href: "/dashboard/training/review" },
];

export const menuItems: readonly MenuItem[] = [
  { name: "Resumen", href: "/dashboard", icon: LayoutDashboard, permission: "viewDashboardSummary" },
  { name: "Mi Perfil", href: "/dashboard/profile", icon: User, permission: "viewProfile" },
  { name: "Deportistas", href: "/dashboard/members", icon: Users, permission: "viewMembers" },
  { name: "Misiones", href: "/dashboard/missions", icon: Target, permission: "viewMissions" },
  { name: "Entrenamientos", href: "/dashboard/training/links", icon: Dumbbell, permission: "viewTraining" },
  { name: "Ranking", href: "/dashboard/ranking", icon: Medal, permission: "viewRanking" },
  { name: "Feed", href: "/dashboard/feed", icon: MessageSquare, permission: "reactFeed" },
  { name: "Temporadas", href: "/dashboard/seasons", icon: CalendarRange, permission: "viewSeasons" },
  { name: "Asistencia", href: "/dashboard/attendance", icon: ClipboardCheck, permission: "viewClubAttendance" },
  { name: "Grupos", href: "/dashboard/settings/groups", icon: Users, permission: "viewGroups" },
  { name: "Blog", href: "/dashboard/blog", icon: BookOpen, permission: "manageBlog" },
  { name: "Configuración", href: "/dashboard/settings/account", icon: Settings, permission: "viewProfile" },
];

export function getVisibleMenuItems(role?: Role): MenuItem[] {
  const isCoachOrAbove = can(role, "manageMissions");
  return menuItems.filter((item) => {
    if (item.href === "/dashboard/profile" && role === "OWNER") return false;
    if (item.href === "/dashboard/missions" && isCoachOrAbove) return false;
    if (item.href === "/dashboard/training/links" && isCoachOrAbove) return false;
    return can(role, item.permission);
  });
}

function SidebarHeader({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex items-center justify-between mb-4 px-2">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-xs" style={{ background: "linear-gradient(135deg, var(--brand-primary), var(--brand-secondary))" }}>
          P
        </div>
        <div>
          <h2 className="font-black text-[#0F172A] tracking-tight leading-none text-base">Prisma Patín</h2>
          <span className="text-[10px] font-bold uppercase tracking-widest mt-1 block" style={{ color: "var(--brand-primary)" }}>Panel de Control</span>
        </div>
      </div>
      <button type="button" onClick={onClose} aria-label="Cerrar menú" className="md:hidden p-2 rounded-xl text-slate-400 hover:text-slate-700 min-h-11 min-w-11 flex items-center justify-center cursor-pointer">
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

function SidebarLogout({ onLogout }: { onLogout: () => void }) {
  return (
    <div className="pb-3 mb-3 border-b border-slate-100">
      <button
        type="button"
        onClick={onLogout}
        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition group cursor-pointer min-h-11"
      >
        <LogOut className="w-4 h-4 text-slate-400 group-hover:text-rose-600 transition" />
        Cerrar sesión
      </button>
    </div>
  );
}

function useActivitiesExpanded(pathname: string) {
  const isTraining = pathname.startsWith("/dashboard/training");
  const [expanded, setExpanded] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("sidebar-activities-expanded");
      setExpanded(stored !== null ? stored === "true" || isTraining : isTraining);
    } catch {
      if (isTraining) setExpanded(true);
    }
  }, [isTraining]);

  const toggle = () => {
    setExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("sidebar-activities-expanded", String(next));
      } catch {
        // Ignora errores si localStorage está deshabilitado
      }
      return next;
    });
  };

  return { expanded, toggle, isTraining };
}

function ActivitySubmenuList({ pathname }: { pathname: string }) {
  return (
    <div className="pl-9 pr-1 py-1 space-y-1">
      {ACTIVITY_SUBITEMS.map((sub) => {
        const isSubActive = pathname === sub.href || pathname.startsWith(sub.href + "/");
        return (
          <Link
            key={sub.href}
            href={sub.href}
            className={cn(
              "block px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors",
              isSubActive ? "bg-pink-50 text-[var(--brand-primary)] font-bold" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
            )}
          >
            {sub.name}
          </Link>
        );
      })}
    </div>
  );
}

function SidebarActivities({ pathname }: { pathname: string }) {
  const { expanded, toggle, isTraining } = useActivitiesExpanded(pathname);

  return (
    <div className="flex flex-col">
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "group relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl transition-all duration-300 min-h-11 w-full text-left cursor-pointer",
          isTraining ? "font-bold bg-slate-50 text-[var(--brand-primary)]" : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
        )}
      >
        <div className="flex items-center gap-3">
          <Activity
            className={cn("w-5 h-5 transition-transform duration-300 group-hover:scale-110", isTraining ? "text-[var(--brand-primary)]" : "text-[#64748B]")}
          />
          <span className="text-sm font-bold">Actividades</span>
        </div>
        {expanded ? <ChevronDown className="w-4 h-4 opacity-70" /> : <ChevronRight className="w-4 h-4 opacity-70" />}
      </button>

      {expanded && <ActivitySubmenuList pathname={pathname} />}
    </div>
  );
}

function SidebarNavItem({ item, isActive }: { item: MenuItem; isActive: boolean }) {
  return (
    <Link
      href={item.href}
      className={cn(
        "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl transition-all duration-300 min-h-11",
        isActive ? "font-bold bg-slate-50" : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
      )}
      style={{ color: isActive ? "var(--brand-primary)" : undefined }}
    >
      {isActive && (
        <motion.div
          layoutId="sidebar-active"
          className="absolute inset-0 bg-slate-50/80 border border-slate-100 rounded-2xl"
          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
        />
      )}
      <item.icon
        className={cn("w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110", isActive ? "" : "text-[#64748B]")}
        style={{ color: isActive ? "var(--brand-primary)" : undefined }}
      />
      <span className="relative z-10 text-sm font-bold">{item.name}</span>
      {isActive && (
        <motion.div initial={false} animate={{ opacity: 1, x: 0 }} className="ml-auto relative z-10">
          <ChevronRight className="w-4 h-4 opacity-70" style={{ color: "var(--brand-primary)" }} />
        </motion.div>
      )}
    </Link>
  );
}

function SidebarNav({ items, pathname, role }: { items: MenuItem[]; pathname: string; role?: Role }) {
  const isCoachOrAbove = can(role, "manageMissions");

  return (
    <nav className="grow flex flex-col gap-2 overflow-y-auto pr-1">
      {items.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href === "/dashboard/settings/account" && pathname.startsWith("/dashboard/settings")) ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href));

        const isMembers = item.href === "/dashboard/members";

        return (
          <React.Fragment key={item.href}>
            <SidebarNavItem item={item} isActive={isActive} />
            {isMembers && isCoachOrAbove && <SidebarActivities pathname={pathname} />}
          </React.Fragment>
        );
      })}
    </nav>
  );
}

export default function Sidebar({ role }: { role?: Role }) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => { setIsOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const handleSignOut = async () => {
    const ok = await confirmAction({
      title: "¿Cerrar sesión?",
      text: "¿Estás seguro que deseas salir?",
      confirmButtonText: "Sí, salir",
      cancelButtonText: "Cancelar",
    });
    if (ok) {
      await clearPrivateSwCache();
      void signOut({ callbackUrl: "/" });
    }
  };

  const allowedItems = getVisibleMenuItems(role);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed top-3 left-3 z-50 p-2.5 rounded-2xl bg-white shadow-md border border-slate-100 min-h-11 min-w-11 flex items-center justify-center text-slate-700 cursor-pointer"
        aria-label="Abrir menú"
      >
        <Menu className="w-5 h-5 text-slate-700" />
      </button>

      {isOpen && (
        <div onClick={() => setIsOpen(false)} className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-xs z-40 transition-opacity" aria-hidden="true" />
      )}

      <aside
        className={cn(
          "bg-white flex flex-col shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-100 p-6 overflow-hidden transition-transform duration-300",
          "fixed inset-y-0 left-0 z-50 w-72 h-full rounded-r-3xl",
          "md:relative md:translate-x-0 md:w-70 md:h-[calc(100vh-32px)] md:sticky md:top-4 md:rounded-3xl md:z-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <SidebarHeader onClose={() => setIsOpen(false)} />
        <SidebarLogout onLogout={handleSignOut} />
        <SidebarNav items={allowedItems} pathname={pathname} role={role} />
      </aside>
    </>
  );
}
