export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Cargando panel"
      className="space-y-6 max-w-5xl mx-auto animate-pulse"
    >
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-xl bg-slate-200" />
        <div className="h-4 w-80 rounded-lg bg-slate-100" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-3xl bg-white border border-slate-100 p-5 space-y-3"
          >
            <div className="h-3 w-20 rounded bg-slate-200" />
            <div className="h-7 w-16 rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="h-64 rounded-3xl bg-white border border-slate-100 p-6 space-y-4">
        <div className="h-5 w-44 rounded bg-slate-200" />
        <div className="h-4 w-full rounded bg-slate-100" />
        <div className="h-4 w-5/6 rounded bg-slate-100" />
        <div className="h-4 w-2/3 rounded bg-slate-100" />
      </div>
      <span className="sr-only">Cargando contenido…</span>
    </div>
  );
}
