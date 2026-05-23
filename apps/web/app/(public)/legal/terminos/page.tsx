/**
 * legal/terminos/page.tsx
 * 
 * Términos y Condiciones de Prisma Patín.
 * Página informativa de solo lectura — fondo claro, tipografía limpia.
 * Respeta el sistema de diseño: blanco dominante, acentos rosa mínimos.
 */
import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Términos y Condiciones | Prisma Patín",
  description: "Conoce los términos y condiciones de uso de la plataforma Prisma Patín.",
};

export default function TerminosPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen">
      {/* Navegación de vuelta */}
      <div className="max-w-3xl mx-auto px-6 pt-12 pb-4">
        <Link
          href="/legal"
          className="text-xs font-bold text-[#64748B] hover:text-[#F472B6] transition-colors flex items-center gap-1"
        >
          ← Volver al Centro Legal
        </Link>
      </div>

      {/* Contenido legal */}
      <article className="max-w-3xl mx-auto px-6 pb-24">
        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-10 space-y-8">
          {/* Cabecera */}
          <div className="space-y-2">
            <p className="text-[10px] font-black text-[#F472B6] uppercase tracking-widest">Legal</p>
            <h1 className="text-3xl font-black text-[#0F172A]">Términos y Condiciones</h1>
            <p className="text-sm text-[#64748B]">Última actualización: mayo 2026</p>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-6 text-sm text-[#0F172A] leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-black text-base">1. Aceptación de los Términos</h2>
              <p className="text-[#64748B]">
                Al acceder y utilizar la plataforma Prisma Patín, aceptas quedar vinculado por estos
                Términos y Condiciones. Si no estás de acuerdo con alguno de ellos, te pedimos que
                no utilices nuestros servicios.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base">2. Descripción del Servicio</h2>
              <p className="text-[#64748B]">
                Prisma Patín es una plataforma digital de gestión para clubes de patinaje artístico.
                Permite el seguimiento técnico, la comunicación entre coaches y patinadoras, y la
                gamificación del progreso deportivo.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base">3. Uso Aceptable</h2>
              <p className="text-[#64748B]">
                Los usuarios se comprometen a usar la plataforma de manera respetuosa y conforme
                a la legislación chilena vigente. Queda prohibido el uso para fines comerciales no
                autorizados, la distribución de contenido inapropiado o cualquier actividad que
                comprometa la seguridad del sistema.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base">4. Cuentas de Usuario</h2>
              <p className="text-[#64748B]">
                Cada club opera como un tenant independiente. Las credenciales son de uso personal
                e intransferible. El titular de la cuenta es responsable de mantener la
                confidencialidad de su contraseña.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base">5. Limitación de Responsabilidad</h2>
              <p className="text-[#64748B]">
                Prisma Patín no se hace responsable de daños indirectos derivados del uso de la
                plataforma. Nos comprometemos a mantener el servicio disponible con el mayor
                uptime posible, pero no garantizamos disponibilidad ininterrumpida.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base">6. Modificaciones</h2>
              <p className="text-[#64748B]">
                Nos reservamos el derecho de modificar estos términos en cualquier momento.
                Notificaremos cambios sustanciales a través de la plataforma.
              </p>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
