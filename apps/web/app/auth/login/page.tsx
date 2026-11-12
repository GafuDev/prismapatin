import * as React from "react";
import Link from "next/link";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex bg-[#F8FAFC]">
      {/* Lado izquierdo - Branding con gradiente institucional */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-linear-to-br from-[var(--brand-primary)] to-[var(--brand-secondary)] p-12 text-white">
        <div className="text-3xl font-black tracking-tight">Prisma Patín</div>
        <div className="space-y-4">
          <h1 className="text-5xl font-black leading-tight">
            Desliza, brilla<br />e inspira.
          </h1>
          <p className="text-white/80 font-medium text-lg max-w-sm">
            Bienvenida de nuevo. Tu progreso y el de tu club te esperan.
          </p>
        </div>
        <div className="text-sm font-bold text-white/60">
          © 2026 Prisma Patín.
        </div>
      </div>

      {/* Lado derecho - Formulario */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md bg-white p-10 rounded-[2.5rem] shadow-[0_8px_40px_rgba(15,23,42,0.04)] border border-slate-100">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-black text-[#0F172A]">Iniciar Sesión</h2>
            <p className="text-sm text-[#64748B] mt-2">Ingresa tus datos para acceder al dashboard</p>
          </div>
          
          <LoginForm />

          <div className="mt-8 text-center text-sm text-[#64748B]">
            ¿Problemas para entrar? <br />
            <Link href="/contacto" className="text-brand-primary font-bold hover:underline">
              Contacta a tu coach
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
