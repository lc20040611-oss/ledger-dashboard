import { deleteTransactionAction } from "@/app/actions/transaction-actions";

export function DeleteTransactionForm({ id }: { id: string }) {
  const action = deleteTransactionAction.bind(null, id);

  return (
    <form action={action}>
      <button
        type="submit"
        className="rounded-xl border border-rose-200/80 bg-white/80 px-3 py-2 text-sm font-medium text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
      >
        删除
      </button>
    </form>
  );
}
