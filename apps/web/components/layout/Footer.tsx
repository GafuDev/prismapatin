import React from "react";
import Link from "next/link";
import { FOOTER_LINKS, SITE_CONFIG } from "../../lib/constants";
import { logger } from "@repo/logger";
import NewsletterForm from "../ui/NewsletterForm";

export default function Footer() {
  try {
    return (
      <footer className="relative overflow-hidden bg-gradient-to-br from-[#F472B6] via-[#C084FC] to-[#A78BFA] text-white pt-24 pb-10 px-6 md:px-12">

        {/* Glow ambiental */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">

          <div className="absolute -top-32 -left-32 w-96 h-96 bg-white/10 blur-3xl rounded-full" />

          <div className="absolute bottom-0 right-0 w-[30rem] h-[30rem] bg-pink-300/20 blur-3xl rounded-full" />

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-purple-300/10 blur-3xl rounded-full" />
        </div>

        {/* Overlay elegante */}
        <div className="absolute inset-0 bg-black/[0.08]" />

        <div className="relative max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-14 lg:gap-10">

          {/* Marca */}
          <div className="space-y-7">

            <Link href="/" className="flex items-center gap-3 group">

              <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-xl shadow-pink-500/20 group-hover:scale-110 transition-transform duration-300">

                <span className="font-black text-lg text-white">
                  P
                </span>

              </div>

              <div>
                <span className="block font-black tracking-tight text-2xl uppercase text-white">
                  PRISMA
                </span>

                <span className="text-xs uppercase tracking-[0.3em] text-white/70">
                  Patín Artístico
                </span>
              </div>
            </Link>

            <p className="text-white/80 text-sm leading-relaxed max-w-xs">
              {SITE_CONFIG.description}
            </p>

            <div className="text-white/60 text-xs">
              © {new Date().getFullYear()} {SITE_CONFIG.name}. Todos los derechos reservados.
            </div>
          </div>

          {/* Navegación */}
          <div className="space-y-6">

            <h4 className="font-black text-sm uppercase tracking-[0.25em] text-white">
              Explorar
            </h4>

            <ul className="space-y-4">
              {FOOTER_LINKS.navigation.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/75 hover:text-white transition-all duration-300 text-sm font-medium hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-6">

            <h4 className="font-black text-sm uppercase tracking-[0.25em] text-white">
              Soporte
            </h4>

            <ul className="space-y-4">
              {FOOTER_LINKS.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-white/75 hover:text-white transition-all duration-300 text-sm font-medium hover:translate-x-1 inline-block"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Redes + Newsletter */}
          <div className="space-y-8">

            {/* Redes */}
            <div className="space-y-6">

              <h4 className="font-black text-sm uppercase tracking-[0.25em] text-white">
                Conectar
              </h4>

              <div className="flex gap-4">

                {FOOTER_LINKS.social.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 hover:bg-white hover:text-[#F472B6] hover:scale-110 transition-all duration-300 shadow-xl shadow-purple-500/10"
                  >
                    <span className="text-sm font-black">
                      {item.name.charAt(0)}
                    </span>
                  </a>
                ))}

              </div>
            </div>

            {/* Newsletter */}
            <div className="space-y-4">

              <h4 className="font-black text-sm uppercase tracking-[0.25em] text-white">
                Newsletter
              </h4>

              <p className="text-white/70 text-xs leading-relaxed">
                Recibe inspiración, noticias y eventos del club.
              </p>

              <NewsletterForm />

            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="relative mt-20 pt-8 border-t border-white/15 text-center">

          <div className="inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-white/60 font-black">

            <span className="w-10 h-px bg-gradient-to-r from-transparent to-white/50" />

            Deslízate · Brilla · Inspira

            <span className="w-10 h-px bg-gradient-to-l from-transparent to-white/50" />

          </div>
        </div>
      </footer>
    );
  } catch (error) {
    logger.error("Error rendering Footer component", { error });
    return null;
  }
}
