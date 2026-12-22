"use client";

import * as React from "react";
import { useState } from "react";
import { signIn, getSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    const res = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      tenantSlug: formData.get("tenantSlug"),
      redirect: false,
    });

    if (res?.error) {
      setError("Credenciales inválidas o club no encontrado.");
      setIsLoading(false);
    } else {
      const session = await getSession();
      if (session?.user?.isSuperAdmin) {
        router.push("/super-admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full max-w-sm">
      {error && (
        <div className="bg-red-50 text-red-500 text-sm font-bold p-3 rounded-xl border border-red-100 text-center">
          {error}
        </div>
      )}

      <div className="space-y-1">
        <label htmlFor="login-email" className="text-xs font-bold text-slate-600 ml-1">Email</label>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="tu@email.com"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all text-sm"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="login-password" className="text-xs font-bold text-slate-600 ml-1">Contraseña</label>
        <input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          placeholder="••••••••"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all text-sm"
        />
      </div>

      <div className="space-y-1">
        <label htmlFor="login-tenant" className="text-xs font-bold text-slate-600 ml-1">Club (Tenant)</label>
        <input
          id="login-tenant"
          name="tenantSlug"
          type="text"
          autoComplete="organization"
          required
          placeholder="ej: prisma"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="mt-2 w-full py-3 rounded-2xl bg-brand-primary text-white font-black text-sm hover:opacity-90 hover:shadow-lg transition-all disabled:opacity-50 cursor-pointer min-h-[44px]"
      >
        {isLoading ? "Entrando..." : "Iniciar Sesión"}
      </button>
    </form>
  );
}
