export default function TrainingLoading() {
  return (
    <div
      role="status"
      aria-label="Cargando entrenamientos"
      className="space-y-6 max-w-5xl mx-auto animate-pulse"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-64 rounded-xl bg-slate-200" />
          <div className="h-4 w-72 rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-36 rounded-xl bg-slate-200" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-36 rounded-3xl bg-white border border-slate-100 p-5 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="h-5 w-40 rounded bg-slate-200" />
            <div className="h-3 w-full rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <span className="sr-only">Cargando sección de entrenamientos…</span>
    </div>
  );
}
