"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import {
  User,
  Users,
  Trophy,
  Settings,
  LogOut,
  ChevronRight,
  LayoutDashboard,
  Target,
  Medal,
  CalendarRange
} from "lucide-react";

// FASE 2: SIDEBAR REAL
const menuItems = [
  { name: "Resumen", href: "/dashboard", icon: LayoutDashboard },
  { name: "Mi Perfil", href: "/dashboard/profile", icon: User },
  { name: "Miembros", href: "/dashboard/members", icon: Users },
  { name: "Progreso", href: "/dashboard/progress", icon: Trophy },
  { name: "Misiones", href: "/dashboard/missions", icon: Target },
  { name: "Ranking", href: "/dashboard/ranking", icon: Medal },
  { name: "Temporadas", href: "/dashboard/seasons", icon: CalendarRange },
  { name: "Configuración", href: "/dashboard/settings", icon: Settings }
];

export default function Sidebar() {
  const pathname = usePathname();

  function handleSignOut() {
    // Redirige al home tras cerrar sesion. callbackUrl evita loops con el middleware.
    void signOut({ callbackUrl: "/" });
  }

  return ( //aquí cambiamos w-[280px] por w-70 
    <aside className="w-70 h-[calc(100vh-32px)] sticky top-4 left-4 flex flex-col bg-white rounded-3xl shadow-[0_4px_24px_rgba(15,23,42,0.04)] border border-slate-50 p-6 overflow-hidden">
      {/* Perfil / Header */}
      <div className="flex items-center gap-4 px-2 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-linear-to-br from-[#F472B6] to-[#A78BFA] flex items-center justify-center text-white font-black text-xl shadow-sm shadow-pink-200">
          P
        </div>
        <div>
          <h2 className="font-black text-[#0F172A] tracking-tight leading-none text-lg">
            Prisma Patín
          </h2>
          <span className="text-[10px] font-bold text-[#F472B6] uppercase tracking-widest mt-1 block">
            Panel de Control
          </span>
        </div>
      </div>

      {/* Navegación - Flex Column, Gap 12px (FASE 2) */}
      <nav className="grow flex flex-col gap-3">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 ${
                isActive
                  ? "text-[#F472B6] font-bold bg-[#FDF2F8]"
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
                className={`w-5 h-5 relative z-10 transition-transform duration-300 group-hover:scale-110 ${isActive ? "text-[#F472B6]" : "text-[#64748B]"}`}
              />
              <span className="relative z-10 text-sm">{item.name}</span>

              {isActive && (
                <motion.div
                  initial={false}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-auto relative z-10"
                >
                  <ChevronRight className="w-4 h-4 text-[#F472B6]/60" />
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
          className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-rose-500 font-bold text-sm hover:bg-rose-50 transition-all duration-300 group"
        >
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );
}
