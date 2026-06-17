"use client";

import Link from "next/link";

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <section className="w-full max-w-2xl rounded-[32px] border border-white/70 bg-white/85 px-6 py-10 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:px-10">
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-rose-500">
          Application Error
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          页面暂时不可用
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-600 sm:text-base">
          出现了一个未预期的问题。你可以重试一次，或者回到首页继续操作。
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center justify-center rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            重新加载
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            返回首页
          </Link>
        </div>
        {process.env.NODE_ENV === "development" ? (
          <pre className="mt-8 overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs leading-6 text-slate-200">
            {error.message}
          </pre>
        ) : null}
      </section>
    </main>
  );
}
