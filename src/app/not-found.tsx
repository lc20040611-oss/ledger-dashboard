import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <section className="w-full max-w-2xl rounded-[32px] border border-white/60 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(15,23,42,0.88)_55%,rgba(8,47,73,0.92))] px-6 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-200/80">
          404
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          页面不存在
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
          你访问的页面可能已经被删除、移动，或者链接地址不正确。返回首页继续查看交易和统计数据。
        </p>
        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-slate-100"
          >
            返回首页
          </Link>
        </div>
      </section>
    </main>
  );
}
