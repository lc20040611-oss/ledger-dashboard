export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-4 rounded-[28px] border border-white/70 bg-white/80 px-8 py-10 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
        <div className="space-y-1 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-400">
            Loading
          </p>
          <p className="text-base text-slate-600">正在加载记账数据...</p>
        </div>
      </div>
    </main>
  );
}
