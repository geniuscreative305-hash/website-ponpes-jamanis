export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse space-y-8 px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-56 rounded-3xl bg-emerald-950/10" />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="h-44 rounded-2xl bg-slate-200/70" />
        <div className="h-44 rounded-2xl bg-slate-200/70" />
        <div className="h-44 rounded-2xl bg-slate-200/70" />
      </div>
    </div>
  );
}

