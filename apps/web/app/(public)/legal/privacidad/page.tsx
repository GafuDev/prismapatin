/**
 * legal/privacidad/page.tsx
 *
 * Política de Privacidad de Prisma Patín.
 * Informa cómo se recopilan, usan y protegen los datos personales.
 * Diseño: sistema de diseño Prisma (blanco, slate, acentos rosa mínimos).
 */
import React from "react";
import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad | Prisma Patín",
  description: "Conoce cómo Prisma Patín protege y gestiona tus datos personales."
};

export default function PrivacidadPage() {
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
            <h1 className="text-3xl font-black text-[#0F172A]">Política de Privacidad</h1>
            <p className="text-sm text-[#64748B]">Última actualización: mayo 2026</p>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-6 text-sm leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">
                1. Responsable del Tratamiento
              </h2>
              <p className="text-[#64748B]">
                Prisma Patín actúa como responsable del tratamiento de los datos personales
                recopilados a través de esta plataforma, de conformidad con la Ley N° 19.628 sobre
                Protección de la Vida Privada de Chile.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">2. Datos que Recopilamos</h2>
              <p className="text-[#64748B]">
                Recopilamos únicamente los datos necesarios para el funcionamiento del servicio:
              </p>
              <ul className="list-disc list-inside text-[#64748B] space-y-1 ml-2">
                <li>Nombre y apellido de la patinadora</li>
                <li>Fecha de nacimiento (para cálculo de categorías)</li>
                <li>Correo electrónico del usuario vinculado</li>
                <li>Datos de progreso técnico y puntuación</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">3. Finalidad del Tratamiento</h2>
              <p className="text-[#64748B]">
                Los datos son utilizados exclusivamente para: gestión interna del club, seguimiento
                del progreso deportivo, y comunicación entre coaches y patinadoras dentro de la
                misma organización (tenant).
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">4. Aislamiento Multi-Tenant</h2>
              <p className="text-[#64748B]">
                Cada club opera en un entorno aislado. Los datos de un club nunca son accesibles por
                otros clubs. Este aislamiento se garantiza a nivel de base de datos mediante el
                campo{" "}
                <code className="bg-pink-50 text-[#F472B6] px-1 rounded font-mono text-xs">
                  tenantId
                </code>
                .
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">5. Derechos del Titular</h2>
              <p className="text-[#64748B]">
                Tienes derecho a solicitar acceso, rectificación o eliminación de tus datos en
                cualquier momento contactando al administrador de tu club.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-black text-base text-[#0F172A]">6. Seguridad</h2>
              <p className="text-[#64748B]">
                Aplicamos medidas técnicas de seguridad: contraseñas con hash bcrypt, comunicaciones
                cifradas con HTTPS, y cabeceras de seguridad estrictas (CSP, HSTS).
              </p>
            </section>
          </div>
        </div>
      </article>
    </div>
  );
}
