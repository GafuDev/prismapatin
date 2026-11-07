"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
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
    
    // redirect: false para manejar el error manualmente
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
      // Si es exitoso, navegamos
      router.push("/dashboard");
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
        <label className="text-xs font-bold text-slate-500 ml-1">Email</label>
        <input
          name="email"
          type="email"
          required
          placeholder="tu@email.com"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 transition-all text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 ml-1">Contraseña</label>
        <input
          name="password"
          type="password"
          required
          placeholder="••••••••"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 transition-all text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500 ml-1">Club (Tenant)</label>
        <input
          name="tenantSlug"
          type="text"
          required
          placeholder="ej: prisma"
          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-[#F472B6]/50 transition-all text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="mt-2 w-full py-3 rounded-2xl bg-[#F472B6] text-white font-black text-sm hover:bg-pink-500 hover:shadow-lg hover:shadow-pink-200 transition-all disabled:opacity-50"
      >
        {isLoading ? "Entrando..." : "Iniciar Sesión"}
      </button>
    </form>
  );
}