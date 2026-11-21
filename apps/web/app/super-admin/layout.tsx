"use client";

import * as React from "react";
import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { SuperAdminLogout } from "../../components/super-admin/SuperAdminLogout";

interface NavLinkItem {
  href: string;
  label: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { href: "/super-admin", label: "Clubes" },
  { href: "/super-admin/metrics", label: "Métricas" },
  { href: "/super-admin/tenants/new", label: "Nuevo Club" },
];

function SuperAdminBrand() {
  return (
    <Link href="/super-admin" className="flex items-center gap-2 md:gap-3">
      <div className="w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-gradient-to-br from-[#C084A0] to-[#7C3AED] flex items-center justify-center text-white font-black text-xs md:text-sm">
        SA
      </div>
      <div>
        <p className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-[#7C3AED]">Super Admin</p>
        <p className="text-sm md:text-base font-black">Prisma Patín</p>
      </div>
    </Link>
  );
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav className="hidden md:flex items-center gap-1">
      {NAV_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
            pathname === l.href
              ? "bg-[#7C3AED] text-white"
              : "text-[#1F2937] hover:bg-white"
          }`}
        >
          {l.label}
        </Link>
      ))}
      <Link
        href="/dashboard"
        className="rounded-full px-3 py-1.5 text-sm font-medium text-[#7C3AED] transition hover:bg-[#7C3AED]/10"
      >
        Ver app
      </Link>
      <SuperAdminLogout />
    </nav>
  );
}

function MobileNav({
  pathname,
  onClose,
}: {
  pathname: string;
  onClose: () => void;
}) {
  return (
    <nav className="md:hidden px-4 py-3 space-y-1 border-t border-[#E5E0D8] bg-white">
      {NAV_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={onClose}
          className={`block px-3 py-2 rounded-xl text-sm font-bold transition ${
            pathname === l.href
              ? "bg-[#7C3AED] text-white"
              : "text-[#1F2937] hover:bg-[#FAF7F2]"
          }`}
        >
          {l.label}
        </Link>
      ))}
      <Link
        href="/dashboard"
        onClick={onClose}
        className="block rounded-xl px-3 py-2 text-sm font-medium text-[#7C3AED] transition hover:bg-[#7C3AED]/10"
      >
        Ver app
      </Link>
      <div className="pt-2 border-t border-[#E5E0D8]">
        <SuperAdminLogout />
      </div>
    </nav>
  );
}

export default function SuperAdminLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F2937]">
      <header className="border-b border-[#E5E0D8] bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
          <SuperAdminBrand />
          <DesktopNav pathname={pathname} />
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-xl bg-white border border-[#E5E0D8]"
            aria-label="Abrir menú"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {open && <MobileNav pathname={pathname} onClose={() => setOpen(false)} />}
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-8">{children}</main>
    </div>
  );
}
