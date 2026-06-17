import type { Metadata } from "next";
import Link from "next/link";
import { TransactionType } from "@prisma/client";
import { createTransactionAction } from "@/app/actions/transaction-actions";
import {
  ExpensePieChart,
  TrendLineChart,
} from "@/components/dashboard-charts";
import { DeleteTransactionForm } from "@/components/delete-transaction-form";
import { TransactionForm } from "@/components/transaction-form";
import { getPrismaClient } from "@/lib/prisma";
import { formatDateInput } from "@/lib/transaction-validation";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "首页",
  description: "查看本月收入、支出、结余，以及分类支出和收支趋势图。",
};

function formatCurrency(amountInCents: number) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: "CNY",
  }).format(amountInCents / 100);
}

function formatMonthLabel(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(date);
}

function formatDayLabel(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

type HomePageProps = {
  searchParams?: Promise<{
    type?: string;
    category?: string;
    start?: string;
    end?: string;
  }>;
};

type NormalizedFilters = {
  type: "ALL" | TransactionType;
  category: string;
  start: string;
  end: string;
};

function normalizeDateParam(value?: string) {
  const normalized = value?.trim() ?? "";
  return /^\d{4}-\d{2}-\d{2}$/.test(normalized) ? normalized : "";
}

function normalizeFilters(filters: Awaited<HomePageProps["searchParams"]>): NormalizedFilters {
  const type =
    filters?.type === TransactionType.INCOME || filters?.type === TransactionType.EXPENSE
      ? filters.type
      : "ALL";
  let start = normalizeDateParam(filters?.start);
  let end = normalizeDateParam(filters?.end);

  if (start && end && start > end) {
    [start, end] = [end, start];
  }

  return {
    type,
    category: filters?.category?.trim() ?? "",
    start,
    end,
  };
}

function buildCanonicalSearch(filters: NormalizedFilters) {
  const params = new URLSearchParams();
  if (filters.type !== "ALL") {
    params.set("type", filters.type);
  }
  if (filters.category) {
    params.set("category", filters.category);
  }
  if (filters.start) {
    params.set("start", filters.start);
  }
  if (filters.end) {
    params.set("end", filters.end);
  }
  return params.toString();
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const prisma = getPrismaClient();
  const rawFilters = (await searchParams) ?? {};
  const normalizedFilters = normalizeFilters(rawFilters);
  const rawSearch = new URLSearchParams();
  for (const [key, value] of Object.entries(rawFilters)) {
    if (typeof value === "string" && value) {
      rawSearch.set(key, value);
    }
  }
  const canonicalSearch = buildCanonicalSearch(normalizedFilters);
  if (rawSearch.toString() !== canonicalSearch) {
    redirect(canonicalSearch ? `/?${canonicalSearch}` : "/");
  }
  const now = new Date();
  const monthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  );
  const nextMonthStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1),
  );
  const trendDays = 14;
  const trendStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - trendDays + 1),
  );
  const filterType = normalizedFilters.type;
  const filterCategory = normalizedFilters.category;
  const filterStart = normalizedFilters.start;
  const filterEnd = normalizedFilters.end;
  const transactionWhere = {
    ...(filterType === "ALL" ? {} : { type: filterType }),
    ...(filterCategory
      ? {
          category: {
            contains: filterCategory,
          },
        }
      : {}),
    ...((filterStart || filterEnd)
      ? {
          transactionDate: {
            ...(filterStart ? { gte: new Date(`${filterStart}T00:00:00.000Z`) } : {}),
            ...(filterEnd ? { lte: new Date(`${filterEnd}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };

  let databaseAvailable = true;
  let transactions: Array<{
    id: string;
    type: TransactionType;
    amountInCents: number;
    category: string;
    description: string | null;
    transactionDate: Date;
    createdAt: Date;
  }> = [];
  let totalCount = 0;
  let monthlyIncomeInCents = 0;
  let monthlyExpenseInCents = 0;
  let monthlyExpenseTransactions: Array<{ category: string; amountInCents: number }> = [];
  let trendTransactions: Array<{
    transactionDate: Date;
    type: TransactionType;
    amountInCents: number;
  }> = [];

  try {
    const [
      transactions,
      totalCount,
      monthlyIncome,
      monthlyExpense,
      monthlyExpenseTransactions,
      trendTransactions,
    ] = await Promise.all([
      prisma.transaction.findMany({
        where: transactionWhere,
        orderBy: [{ transactionDate: "desc" }, { createdAt: "desc" }],
        take: 10,
      }),
      prisma.transaction.count({
        where: transactionWhere,
      }),
      prisma.transaction.aggregate({
        _sum: {
          amountInCents: true,
        },
        where: {
          type: TransactionType.INCOME,
          transactionDate: {
            gte: monthStart,
            lt: nextMonthStart,
          },
        },
      }),
      prisma.transaction.aggregate({
        _sum: {
          amountInCents: true,
        },
        where: {
          type: TransactionType.EXPENSE,
          transactionDate: {
            gte: monthStart,
            lt: nextMonthStart,
          },
        },
      }),
      prisma.transaction.findMany({
        where: {
          type: TransactionType.EXPENSE,
          transactionDate: {
            gte: monthStart,
            lt: nextMonthStart,
          },
        },
        select: {
          category: true,
          amountInCents: true,
        },
      }),
      prisma.transaction.findMany({
        where: {
          transactionDate: {
            gte: trendStart,
            lt: nextMonthStart,
          },
        },
        select: {
          transactionDate: true,
          type: true,
          amountInCents: true,
        },
        orderBy: {
          transactionDate: "asc",
        },
      }),
    ]);

    monthlyIncomeInCents = monthlyIncome._sum.amountInCents ?? 0;
    monthlyExpenseInCents = monthlyExpense._sum.amountInCents ?? 0;
  } catch {
    databaseAvailable = false;
  }

  const incomeInCents = monthlyIncomeInCents;
  const expenseInCents = monthlyExpenseInCents;
  const balanceInCents = incomeInCents - expenseInCents;
  const monthLabel = formatMonthLabel(monthStart);
  const piePalette = ["#0f766e", "#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#f59e0b"];
  const expenseCategoryMap = new Map<string, number>();
  for (const item of monthlyExpenseTransactions) {
    expenseCategoryMap.set(
      item.category,
      (expenseCategoryMap.get(item.category) ?? 0) + item.amountInCents,
    );
  }

  const expenseByCategory = Array.from(expenseCategoryMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([category, amountInCents], index, all) => ({
      category,
      amountInCents,
      ratio:
        expenseInCents > 0 ? amountInCents / expenseInCents : 1 / Math.max(all.length, 1),
      color: piePalette[index % piePalette.length],
    }));

  const trendMap = new Map<
    string,
    {
      date: string;
      label: string;
      incomeInCents: number;
      expenseInCents: number;
    }
  >();

  for (let index = 0; index < trendDays; index += 1) {
    const date = new Date(
      Date.UTC(
        trendStart.getUTCFullYear(),
        trendStart.getUTCMonth(),
        trendStart.getUTCDate() + index,
      ),
    );
    const key = formatDateInput(date);
    trendMap.set(key, {
      date: key,
      label: formatDayLabel(date),
      incomeInCents: 0,
      expenseInCents: 0,
    });
  }

  for (const transaction of trendTransactions) {
    const key = formatDateInput(transaction.transactionDate);
    const item = trendMap.get(key);

    if (!item) {
      continue;
    }

    if (transaction.type === TransactionType.INCOME) {
      item.incomeInCents += transaction.amountInCents;
    } else {
      item.expenseInCents += transaction.amountInCents;
    }
  }

  const trendData = Array.from(trendMap.values());
  const summaryCards = [
    {
      label: "本月收入",
      value: formatCurrency(incomeInCents),
      tone: "text-emerald-700",
      surface: "from-emerald-100/90 via-white to-white",
      accent: "bg-emerald-500",
    },
    {
      label: "本月支出",
      value: formatCurrency(expenseInCents),
      tone: "text-amber-700",
      surface: "from-amber-100/90 via-white to-white",
      accent: "bg-amber-500",
    },
    {
      label: "本月结余",
      value: formatCurrency(balanceInCents),
      tone: balanceInCents >= 0 ? "text-slate-950" : "text-rose-700",
      surface: "from-sky-100/90 via-white to-white",
      accent: balanceInCents >= 0 ? "bg-sky-500" : "bg-rose-500",
    },
  ];

  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="overflow-hidden rounded-[32px] border border-white/60 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(15,23,42,0.88)_55%,rgba(8,47,73,0.92))] px-5 py-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:px-8 sm:py-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-200/80">
              Personal Finance Dashboard
            </p>
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                用更轻的方式看清每一笔收支
              </h1>
              <p className="max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                这是你的移动端适配记账首页。上方先看本月概览，下面快速录入，再查看最近交易和后续编辑。
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:min-w-[420px]">
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">
                当前月份
              </p>
              <p className="mt-3 text-lg font-semibold">{monthLabel}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">
                总记录数
              </p>
              <p className="mt-3 text-lg font-semibold">{totalCount}</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur sm:col-span-1">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-300">
                最近更新
              </p>
              <p className="mt-3 text-lg font-semibold">
                {transactions[0]
                  ? formatDateInput(transactions[0].transactionDate)
                  : "暂无记录"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {!databaseAvailable ? (
        <section className="rounded-[28px] border border-amber-200 bg-amber-50/90 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Database Status
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            数据库暂时不可用
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
            当前页面已进入降级模式。图表、统计和交易列表会显示为空状态，新增与编辑也可能失败。请检查
            `DATABASE_URL`、`DIRECT_URL` 和数据库网络连通性后重试。
          </p>
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-3">
        {summaryCards.map((card) => (
          <article
            key={card.label}
            className={`relative overflow-hidden rounded-[28px] border border-white/70 bg-gradient-to-br ${card.surface} p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)]`}
          >
            <div
              className={`absolute right-5 top-5 h-2.5 w-2.5 rounded-full ${card.accent}`}
            />
            <p className="text-sm font-medium text-slate-500">{card.label}</p>
            <p className={`mt-4 text-3xl font-semibold tracking-tight ${card.tone}`}>
              {card.value}
            </p>
            <p className="mt-10 text-xs uppercase tracking-[0.2em] text-slate-400">
              {monthLabel}
            </p>
          </article>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Expense Breakdown
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                按分类统计支出
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                查看 {monthLabel} 各支出分类占比
              </p>
            </div>
            <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-600">
              本月支出
            </div>
          </div>

          <div className="mt-6">
            <ExpensePieChart
              data={expenseByCategory}
              totalExpenseInCents={expenseInCents}
              formatCurrency={formatCurrency}
            />
          </div>
        </section>

        <section className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Cash Flow Trend
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                按日期统计收支趋势
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                最近 {trendDays} 天的收入和支出变化
              </p>
            </div>
            <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-600">
              日趋势
            </div>
          </div>

          <div className="mt-6">
            <TrendLineChart data={trendData} formatCurrency={formatCurrency} />
          </div>
        </section>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
        <div className="xl:sticky xl:top-6 xl:self-start">
          {databaseAvailable ? (
            <TransactionForm action={createTransactionAction} mode="create" />
          ) : (
            <section className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur md:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                Quick Entry
              </p>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                暂停录入
              </h2>
              <p className="mt-2 text-sm leading-7 text-slate-500">
                数据库连接恢复后，这里会重新显示交易录入表单。
              </p>
            </section>
          )}
        </div>

        <section className="rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur sm:p-6">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Activity
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
                  最近 10 条交易
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  共 {totalCount} 条记录，按日期倒序展示
                </p>
              </div>
              <div className="rounded-2xl bg-slate-100 px-3 py-2 text-sm text-slate-600">
                最新记录优先显示
              </div>
            </div>

            <form className="grid gap-3 rounded-[24px] border border-slate-200/80 bg-slate-50/80 p-4 sm:grid-cols-2 xl:grid-cols-5">
              <label className="space-y-2 text-sm text-slate-600">
                <span className="font-medium">类型</span>
                <select
                  name="type"
                  defaultValue={filterType}
                  className="min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-400"
                >
                  <option value="ALL">全部</option>
                  <option value="INCOME">收入</option>
                  <option value="EXPENSE">支出</option>
                </select>
              </label>

              <label className="space-y-2 text-sm text-slate-600">
                <span className="font-medium">分类关键词</span>
                <input
                  name="category"
                  type="text"
                  defaultValue={filterCategory}
                  placeholder="例如 餐饮"
                  className="min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-400"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-600">
                <span className="font-medium">开始日期</span>
                <input
                  name="start"
                  type="date"
                  defaultValue={filterStart}
                  className="min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-400"
                />
              </label>

              <label className="space-y-2 text-sm text-slate-600">
                <span className="font-medium">结束日期</span>
                <input
                  name="end"
                  type="date"
                  defaultValue={filterEnd}
                  className="min-h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-slate-400"
                />
              </label>

              <div className="flex items-end gap-3">
                <button
                  type="submit"
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  筛选
                </button>
                <Link
                  href="/"
                  className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                >
                  重置
                </Link>
              </div>
            </form>
          </div>

          {totalCount === 0 ? (
            <div className="mt-6 rounded-[24px] border border-dashed border-slate-200 bg-slate-50/80 px-6 py-14 text-center text-sm text-slate-500">
              还没有交易记录，先新增一条。
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-4 md:hidden">
                {transactions.map((transaction) => (
                  <article
                    key={transaction.id}
                    className="rounded-[24px] border border-slate-200/80 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            transaction.type === TransactionType.INCOME
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {transaction.type === TransactionType.INCOME ? "收入" : "支出"}
                        </span>
                        <h3 className="text-base font-semibold text-slate-950">
                          {transaction.category}
                        </h3>
                      </div>
                      <p className="text-base font-semibold text-slate-950">
                        {formatCurrency(transaction.amountInCents)}
                      </p>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-500">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                          日期
                        </p>
                        <p className="mt-1 text-slate-700">
                          {formatDateInput(transaction.transactionDate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                          备注
                        </p>
                        <p className="mt-1 text-slate-700">
                          {transaction.description || "-"}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <Link
                        href={`/transactions/${transaction.id}/edit`}
                        className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white"
                      >
                        编辑
                      </Link>
                      <DeleteTransactionForm id={transaction.id} />
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-6 hidden overflow-x-auto md:block">
                <table className="min-w-full border-separate border-spacing-y-3 text-sm">
                  <thead>
                    <tr className="text-left text-slate-500">
                      <th className="px-4 py-2 font-medium">类型</th>
                      <th className="px-4 py-2 font-medium">金额</th>
                      <th className="px-4 py-2 font-medium">分类</th>
                      <th className="px-4 py-2 font-medium">日期</th>
                      <th className="px-4 py-2 font-medium">备注</th>
                      <th className="px-4 py-2 font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((transaction) => (
                      <tr
                        key={transaction.id}
                        className="bg-slate-50/80 text-slate-700 shadow-[0_1px_0_rgba(255,255,255,0.8)]"
                      >
                        <td className="rounded-l-2xl px-4 py-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                              transaction.type === TransactionType.INCOME
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {transaction.type === TransactionType.INCOME ? "收入" : "支出"}
                          </span>
                        </td>
                        <td className="px-4 py-4 font-semibold text-slate-950">
                          {formatCurrency(transaction.amountInCents)}
                        </td>
                        <td className="px-4 py-4">{transaction.category}</td>
                        <td className="px-4 py-4">
                          {formatDateInput(transaction.transactionDate)}
                        </td>
                        <td className="max-w-[220px] px-4 py-4 text-slate-500">
                          {transaction.description || "-"}
                        </td>
                        <td className="rounded-r-2xl px-4 py-4">
                          <div className="flex items-center gap-3">
                            <Link
                              href={`/transactions/${transaction.id}/edit`}
                              className="rounded-xl border border-slate-200 bg-white/90 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-white"
                            >
                              编辑
                            </Link>
                            <DeleteTransactionForm id={transaction.id} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      </section>
    </main>
  );
}
