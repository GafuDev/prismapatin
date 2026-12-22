import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center bg-[#F8FAFC]">
      <div className="max-w-md w-full bg-white rounded-3xl border border-slate-100 shadow-sm p-8 space-y-5">
        <p className="text-xs font-black uppercase tracking-widest text-[var(--brand-primary,#F472B6)]">
          Error 404
        </p>
        <h1 className="text-2xl font-black text-slate-900">Página no encontrada</h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          La ruta que buscas no existe o fue movida. Puedes volver al panel principal o al inicio.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/dashboard"
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-xs transition hover:opacity-90"
            style={{ backgroundColor: "var(--brand-primary, #F472B6)" }}
          >
            Ir al Dashboard
          </Link>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}
