export default function PanelInternalLoading() {
  return (
    <div className="flex min-h-screen animate-pulse bg-[#F6F8F7]">
      <div className="hidden w-64 bg-[#064E3B]/90 lg:block" />
      <div className="flex-1 space-y-6 p-6">
        <div className="h-14 rounded-xl bg-white shadow-2xs" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
          <div className="h-28 rounded-2xl bg-white" />
        </div>
        <div className="h-72 rounded-2xl bg-white" />
      </div>
    </div>
  );
}

