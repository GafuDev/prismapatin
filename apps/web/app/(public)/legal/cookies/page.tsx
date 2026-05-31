/**
 * legal/cookies/page.tsx
 *
 * Política de Cookies de Prisma Patín.
 * Explica qué cookies usa el sistema y por qué.
 * Nota: usamos únicamente cookies esenciales de sesión (NextAuth).
 */
import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Política de Cookies | Prisma Patín",
  description: "Información sobre las cookies que utiliza la plataforma Prisma Patín."
};

export default function CookiesPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-4">
        <Link
          href="/legal"
          className="text-xs font-bold text-[#64748B] hover:text-[#F472B6] transition-colors flex items-center gap-1"
        >
          ← Volver al Centro Legal
        </Link>
      </div>

      <article className="max-w-3xl mx-auto px-6 pb-24">
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-8">
          <div className="space-y-2">
            <p className="text-[10px] font-black text-[#F472B6] uppercase tracking-widest">Legal</p>
            <h1 className="text-3xl font-black text-[#0F172A]">Política de Cookies</h1>
            <p className="text-sm text-[#64748B]">Última actualización: mayo 2026</p>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-6 text-sm leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">¿Qué son las Cookies?</h2>
              <p className="text-[#64748B]">
                Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando
                visitas un sitio web. Permiten que el sitio recuerde tus preferencias y tu sesión
                activa.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">Cookies que Utilizamos</h2>
              <p className="text-[#64748B] mb-4">
                Prisma Patín utiliza <strong>exclusivamente cookies esenciales</strong> para el
                funcionamiento de la autenticación. No usamos cookies de rastreo ni publicidad.
              </p>

              {/* Tabla de cookies */}
              <div className="rounded-2xl overflow-hidden border border-slate-100">
                <table className="w-full text-xs">
                  <thead className="bg-pink-50/50">
                    <tr>
                      <th className="text-left px-4 py-3 font-black text-[#0F172A]">Cookie</th>
                      <th className="text-left px-4 py-3 font-black text-[#0F172A]">Propósito</th>
                      <th className="text-left px-4 py-3 font-black text-[#0F172A]">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    <tr>
                      <td className="px-4 py-3 font-mono text-[#F472B6]">
                        next-auth.session-token
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">
                        Mantiene la sesión activa del usuario
                      </td>
                      <td className="px-4 py-3 text-[#64748B]">8 horas</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono text-[#F472B6]">next-auth.csrf-token</td>
                      <td className="px-4 py-3 text-[#64748B]">Protección contra ataques CSRF</td>
                      <td className="px-4 py-3 text-[#64748B]">Sesión</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-mono text-[#F472B6]">next-auth.callback-url</td>
                      <td className="px-4 py-3 text-[#64748B]">Redirección post-login</td>
                      <td className="px-4 py-3 text-[#64748B]">Sesión</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">Control de Cookies</h2>
              <p className="text-[#64748B]">
                Puedes desactivar las cookies desde la configuración de tu navegador, pero esto
                impedirá el acceso al área privada (dashboard) ya que requiere la cookie de sesión.
              </p>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
