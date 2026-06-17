import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateTransactionAction } from "@/app/actions/transaction-actions";
import { TransactionForm } from "@/components/transaction-form";
import { getPrismaClient } from "@/lib/prisma";
import { formatAmountInput, formatDateInput } from "@/lib/transaction-validation";

type EditTransactionPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const metadata: Metadata = {
  title: "编辑交易",
  description: "修改已有交易记录的类型、金额、分类、日期和备注。",
};

export default async function EditTransactionPage({
  params,
}: EditTransactionPageProps) {
  const { id } = await params;
  let transaction: Awaited<
    ReturnType<ReturnType<typeof getPrismaClient>["transaction"]["findUnique"]>
  >;

  try {
    transaction = await getPrismaClient().transaction.findUnique({
      where: { id },
    });
  } catch {
    return (
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <section className="overflow-hidden rounded-[32px] border border-white/60 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(15,23,42,0.88)_55%,rgba(8,47,73,0.92))] px-5 py-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:px-8 sm:py-8">
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/15"
            >
              返回交易列表
            </Link>
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-amber-200/80">
                Database Status
              </p>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                暂时无法编辑交易
              </h1>
              <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
                当前数据库连接不可用，编辑页无法加载原始记录。请检查数据库环境变量和网络后重试。
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (!transaction) {
    notFound();
  }

  const action = updateTransactionAction.bind(null, transaction.id);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <section className="overflow-hidden rounded-[32px] border border-white/60 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(15,23,42,0.88)_55%,rgba(8,47,73,0.92))] px-5 py-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:px-8 sm:py-8">
        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/15"
          >
            返回交易列表
          </Link>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-200/80">
              Edit Transaction
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              编辑交易记录
            </h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              你可以修改类型、金额、分类、日期和备注，保存后会回到首页列表。
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-3xl">
        <TransactionForm
          action={action}
          mode="edit"
          initialValues={{
            type: transaction.type,
            amount: formatAmountInput(transaction.amountInCents),
            category: transaction.category,
            description: transaction.description ?? "",
            transactionDate: formatDateInput(transaction.transactionDate),
          }}
        />
      </div>
    </main>
  );
}
