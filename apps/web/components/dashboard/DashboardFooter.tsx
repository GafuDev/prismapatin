import * as React from "react";
import Link from "next/link";

interface DashboardFooterProps {
  tenantName: string;
  city?: string | null;
  country?: string | null;
}

export default function DashboardFooter({ tenantName, city, country }: DashboardFooterProps) {
  const location = [city, country].filter(Boolean).join(", ");

  return (
    <footer className="border-t border-slate-100 bg-white mt-12 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-500">
          <div>
            <p className="font-black text-slate-700">{tenantName}</p>
            {location && <p className="mt-1">{location}</p>}
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/legal/privacidad" className="hover:text-slate-700">Privacidad</Link>
            <Link href="/legal/terminos" className="hover:text-slate-700">Términos</Link>
            <Link href="/legal/cookies" className="hover:text-slate-700">Cookies</Link>
            <Link href="/contacto" className="hover:text-slate-700">Contacto</Link>
          </nav>
          <p className="md:text-right">
            Prisma Patín © 2026
            <br />
            <span className="text-slate-400">Powered by Prisma Patín</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
