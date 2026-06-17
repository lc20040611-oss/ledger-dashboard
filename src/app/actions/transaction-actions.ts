"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getPrismaClient } from "@/lib/prisma";
import {
  parseTransactionFormData,
  type TransactionFormState,
} from "@/lib/transaction-validation";

export async function createTransactionAction(
  _prevState: TransactionFormState,
  formData: FormData,
) {
  const parsed = parseTransactionFormData(formData);
  if (!parsed.success) {
    return parsed.state;
  }

  try {
    await getPrismaClient().transaction.create({
      data: parsed.data,
    });
  } catch {
    return {
      message: "保存失败，请检查数据库连接后重试。",
      fieldErrors: {},
      values: {
        type: parsed.data.type,
        amount: (parsed.data.amountInCents / 100).toFixed(2),
        category: parsed.data.category,
        description: parsed.data.description ?? "",
        transactionDate: parsed.data.transactionDate.toISOString().slice(0, 10),
      },
    };
  }

  revalidatePath("/");
  redirect("/");
}

export async function updateTransactionAction(
  id: string,
  _prevState: TransactionFormState,
  formData: FormData,
) {
  const parsed = parseTransactionFormData(formData);
  if (!parsed.success) {
    return parsed.state;
  }

  try {
    await getPrismaClient().transaction.update({
      where: { id },
      data: parsed.data,
    });
  } catch {
    return {
      message: "修改失败，请检查数据库连接后重试。",
      fieldErrors: {},
      values: {
        type: parsed.data.type,
        amount: (parsed.data.amountInCents / 100).toFixed(2),
        category: parsed.data.category,
        description: parsed.data.description ?? "",
        transactionDate: parsed.data.transactionDate.toISOString().slice(0, 10),
      },
    };
  }

  revalidatePath("/");
  revalidatePath(`/transactions/${id}/edit`);
  redirect("/");
}

export async function deleteTransactionAction(id: string) {
  try {
    await getPrismaClient().transaction.delete({
      where: { id },
    });
  } catch {
    return;
  }

  revalidatePath("/");
}
