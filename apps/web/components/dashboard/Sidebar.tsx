"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  Trophy, 
  Settings, 
  LogOut,
  ChevronRight
} from "lucide-react";

const menuItems = [
  { name: "Resumen", href: "/dashboard", icon: LayoutDashboard },
  { name: "Miembros", href: "/dashboard/members", icon: Users },
  { name: "Progreso", href: "/dashboard/progress", icon: Trophy },
  { name: "Configuración", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-72 h-[calc(100vh-2rem)] sticky top-4 left-4 flex flex-col bg-white/80 backdrop-blur-xl border border-white/50 rounded-[2.5rem] shadow-2xl shadow-pink-500/5 p-6 overflow-hidden">
      {/* Perfil / Header */}
      <div className="flex items-center gap-3 px-2 mb-10">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-black text-xl shadow-lg shadow-primary/20">
          P
        </div>
        <div>
          <h2 className="font-black text-main-black tracking-tight leading-none">Prisma Patín</h2>
          <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Panel de Control</span>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-grow space-y-2">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 ${
                isActive 
                  ? "text-primary font-bold" 
                  : "text-main-gray hover:text-main-black hover:bg-pink-50/50"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute inset-0 bg-primary/5 border border-primary/10 rounded-2xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              
              <item.icon className={`w-5 h-5 relative z-10 transition-transform group-hover:scale-110 ${isActive ? "text-primary" : "text-main-gray"}`} />
              <span className="relative z-10 text-sm">{item.name}</span>
              
              {isActive && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-auto relative z-10"
                >
                  <ChevronRight className="w-4 h-4 text-primary/40" />
                </motion.div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Sidebar */}
      <div className="pt-6 border-t border-pink-50 mt-auto">
        <button className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-rose-500 font-bold text-sm hover:bg-rose-50 transition-all group">
          <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          Cerrar Sesión
        </button>
      </div>
      
      {/* Decoración sutil */}
      <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-primary/5 rounded-full blur-3xl -z-10" />
    </aside>
  );
}
