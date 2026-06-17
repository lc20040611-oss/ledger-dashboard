import { TransactionType } from "@prisma/client";

export type TransactionFormValues = {
  type: string;
  amount: string;
  category: string;
  description: string;
  transactionDate: string;
};

export type TransactionFieldErrors = Partial<
  Record<keyof TransactionFormValues, string>
>;

export type TransactionFormState = {
  message: string;
  fieldErrors: TransactionFieldErrors;
  values: TransactionFormValues;
};

export type ValidTransactionInput = {
  type: TransactionType;
  amountInCents: number;
  category: string;
  description: string | null;
  transactionDate: Date;
};

const defaultValues: TransactionFormValues = {
  type: TransactionType.EXPENSE,
  amount: "",
  category: "",
  description: "",
  transactionDate: "",
};

export const emptyTransactionFormState: TransactionFormState = {
  message: "",
  fieldErrors: {},
  values: defaultValues,
};

export function buildTransactionFormValues(
  values?: Partial<TransactionFormValues>,
): TransactionFormValues {
  return {
    ...defaultValues,
    ...values,
  };
}

export function parseTransactionFormData(formData: FormData) {
  const values = buildTransactionFormValues({
    type: String(formData.get("type") ?? ""),
    amount: String(formData.get("amount") ?? ""),
    category: String(formData.get("category") ?? ""),
    description: String(formData.get("description") ?? ""),
    transactionDate: String(formData.get("transactionDate") ?? ""),
  });

  const fieldErrors: TransactionFieldErrors = {};
  const normalizedCategory = values.category.trim();
  const normalizedDescription = values.description.trim();

  let parsedType: TransactionType | null = null;
  if (values.type === TransactionType.INCOME || values.type === TransactionType.EXPENSE) {
    parsedType = values.type;
  } else {
    fieldErrors.type = "请选择正确的交易类型。";
  }

  let amountInCents: number | null = null;
  if (!/^\d+(\.\d{1,2})?$/.test(values.amount.trim())) {
    fieldErrors.amount = "金额格式不正确，最多保留两位小数。";
  } else {
    amountInCents = Math.round(Number(values.amount) * 100);
    if (!Number.isFinite(amountInCents) || amountInCents <= 0) {
      fieldErrors.amount = "金额必须大于 0。";
    }
  }

  if (!normalizedCategory) {
    fieldErrors.category = "分类不能为空。";
  } else if (normalizedCategory.length > 30) {
    fieldErrors.category = "分类不能超过 30 个字符。";
  }

  if (normalizedDescription.length > 200) {
    fieldErrors.description = "备注不能超过 200 个字符。";
  }

  let transactionDate: Date | null = null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(values.transactionDate)) {
    fieldErrors.transactionDate = "请选择正确的日期。";
  } else {
    transactionDate = new Date(`${values.transactionDate}T12:00:00.000Z`);
    if (Number.isNaN(transactionDate.getTime())) {
      fieldErrors.transactionDate = "请选择正确的日期。";
    }
  }

  if (Object.keys(fieldErrors).length > 0 || !parsedType || amountInCents === null || !transactionDate) {
    return {
      success: false as const,
      state: {
        message: "请先修正表单中的问题。",
        fieldErrors,
        values,
      },
    };
  }

  return {
    success: true as const,
    data: {
      type: parsedType,
      amountInCents,
      category: normalizedCategory,
      description: normalizedDescription || null,
      transactionDate,
    } satisfies ValidTransactionInput,
  };
}

export function formatAmountInput(amountInCents: number) {
  return (amountInCents / 100).toFixed(2);
}

export function formatDateInput(date: Date) {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
