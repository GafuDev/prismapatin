import React from "react";
import Link from "next/link";
import { FOOTER_LINKS, SITE_CONFIG } from "../../lib/constants";
import { logger } from "@repo/logger";
import NewsletterForm from "../ui/NewsletterForm";

export default function Footer() {
  try {
    return (
      <footer className="bg-gradient-to-br from-[#0F172A] via-[#1E1B2E] to-[#2A1F3D] text-white pt-20 pb-10 px-6 md:px-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Columna 1: Marca + Propuesta */}
          <div className="space-y-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
                P
              </div>
              <span className="font-bold text-white tracking-tight text-xl uppercase">PRISMA</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              {SITE_CONFIG.description}
            </p>
            <div className="text-slate-500 text-xs">
              © {new Date().getFullYear()} {SITE_CONFIG.name}. Todos los derechos reservados.
            </div>
          </div>

          {/* Columna 2: Navegación */}
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-widest text-slate-300">Explorar</h4>
            <ul className="space-y-4">
              {FOOTER_LINKS.navigation.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-primary transition-colors text-sm font-medium"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 3: Legal */}
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-widest text-slate-300">Soporte</h4>
            <ul className="space-y-4">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-primary transition-colors text-sm font-medium"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Columna 4: Redes + Newsletter */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h4 className="font-bold text-sm uppercase tracking-widest text-slate-300">Conectar</h4>
              <div className="flex gap-4">
                {FOOTER_LINKS.social.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:bg-primary hover:text-white hover:border-primary transition-all group shadow-sm"
                    aria-label={item.name}
                  >
                    <span className="text-xs font-bold group-hover:scale-110 transition-transform">
                      {item.name.charAt(0)}
                    </span>
                  </a>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-bold text-sm uppercase tracking-widest text-slate-300">Newsletter</h4>
              <p className="text-slate-500 text-xs">Recibe inspiración y noticias de nuestro club.</p>
              <NewsletterForm />
            </div>
          </div>
        </div>

        {/* Separador Visual Final */}
        <div className="mt-20 pt-8 border-t border-white/5 text-center">
          <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-slate-600 font-bold">
            <span className="w-8 h-[1px] bg-slate-800" />
            Deslízate · Brilla · Inspira
            <span className="w-8 h-[1px] bg-slate-800" />
          </div>
        </div>
      </footer>
    );
  } catch (error) {
    logger.error("Error rendering Footer component", { error });
    return null;
  }
}
