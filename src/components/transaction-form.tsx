"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/submit-button";
import {
  buildTransactionFormValues,
  emptyTransactionFormState,
  type TransactionFormState,
  type TransactionFormValues,
} from "@/lib/transaction-validation";

type TransactionFormProps = {
  action: (
    state: TransactionFormState,
    formData: FormData,
  ) => Promise<TransactionFormState>;
  mode: "create" | "edit";
  initialValues?: Partial<TransactionFormValues>;
};

function FieldError({ error }: { error?: string }) {
  if (!error) {
    return null;
  }

  return <p className="text-sm text-rose-600">{error}</p>;
}

export function TransactionForm({
  action,
  mode,
  initialValues,
}: TransactionFormProps) {
  const baseState = {
    ...emptyTransactionFormState,
    values: buildTransactionFormValues(initialValues),
  };
  const [state, formAction] = useActionState(action, baseState);
  const values = state.values;

  return (
    <form
      action={formAction}
      className="space-y-6 rounded-[28px] border border-white/70 bg-white/80 p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur md:p-7"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
          Quick Entry
        </p>
        <h2 className="text-xl font-semibold tracking-tight text-slate-950">
          {mode === "create" ? "新增交易" : "编辑交易"}
        </h2>
        <p className="text-sm leading-6 text-slate-500">
          {mode === "create"
            ? "填写交易信息后会直接写入本地数据库。"
            : "修改后会覆盖原有交易记录。"}
        </p>
      </div>

      {state.message ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.message}
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm text-slate-700">
          <span className="font-medium">交易类型</span>
          <select
            name="type"
            defaultValue={values.type}
            className="min-h-11 w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 outline-none transition focus:border-slate-400 focus:bg-white"
          >
            <option value="EXPENSE">支出</option>
            <option value="INCOME">收入</option>
          </select>
          <FieldError error={state.fieldErrors.type} />
        </label>

        <label className="space-y-2 text-sm text-slate-700">
          <span className="font-medium">金额</span>
          <input
            name="amount"
            type="text"
            inputMode="decimal"
            placeholder="例如 28.50"
            defaultValue={values.amount}
            className="min-h-11 w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 outline-none transition focus:border-slate-400 focus:bg-white"
          />
          <FieldError error={state.fieldErrors.amount} />
        </label>

        <label className="space-y-2 text-sm text-slate-700">
          <span className="font-medium">分类</span>
          <input
            name="category"
            type="text"
            placeholder="例如 餐饮、交通、工资"
            defaultValue={values.category}
            className="min-h-11 w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 outline-none transition focus:border-slate-400 focus:bg-white"
          />
          <FieldError error={state.fieldErrors.category} />
        </label>

        <label className="space-y-2 text-sm text-slate-700">
          <span className="font-medium">交易日期</span>
          <input
            name="transactionDate"
            type="date"
            defaultValue={values.transactionDate}
            className="min-h-11 w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 outline-none transition focus:border-slate-400 focus:bg-white"
          />
          <FieldError error={state.fieldErrors.transactionDate} />
        </label>
      </div>

      <label className="block space-y-2 text-sm text-slate-700">
        <span className="font-medium">备注</span>
        <textarea
          name="description"
          rows={4}
          placeholder="可选"
          defaultValue={values.description}
          className="w-full rounded-2xl border border-slate-200/80 bg-slate-50/80 px-4 py-3 outline-none transition focus:border-slate-400 focus:bg-white"
        />
        <FieldError error={state.fieldErrors.description} />
      </label>

      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2">
        <p className="text-xs leading-5 text-slate-400">
          金额最多保留两位小数，日期与分类为必填项。
        </p>
        <SubmitButton
          idleLabel={mode === "create" ? "保存交易" : "保存修改"}
          pendingLabel={mode === "create" ? "保存中..." : "修改中..."}
        />
      </div>
    </form>
  );
}
