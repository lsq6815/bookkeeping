import { useTransactionStore } from "@/stores/transactions";
import type { Transaction } from "@/lib/db/schema";

describe("useTransactionStore", () => {
  const mockTransaction: Transaction = {
    id: 1,
    amount: 99.9,
    type: "expense",
    category: "food",
    description: "lunch",
    date: new Date("2026-05-19"),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    useTransactionStore.setState({ transactions: [] });
  });

  it("setTransactions replaces the transaction list", () => {
    useTransactionStore.getState().setTransactions([mockTransaction]);
    expect(useTransactionStore.getState().transactions).toEqual([
      mockTransaction,
    ]);
  });

  it("addTransaction appends to the list", () => {
    const secondTransaction: Transaction = {
      ...mockTransaction,
      id: 2,
      amount: 50,
    };

    useTransactionStore.getState().setTransactions([mockTransaction]);
    useTransactionStore.getState().addTransaction(secondTransaction);

    expect(useTransactionStore.getState().transactions).toHaveLength(2);
    expect(useTransactionStore.getState().transactions[1]).toEqual(
      secondTransaction
    );
  });

  it("removeTransaction 删除指定交易", () => {
    useTransactionStore.getState().setTransactions([mockTransaction]);
    useTransactionStore.getState().removeTransaction(mockTransaction.id);

    expect(useTransactionStore.getState().transactions).toEqual([]);
  });

  it("removeTransaction 对不存在的 id 不改变列表", () => {
    useTransactionStore.getState().setTransactions([mockTransaction]);
    useTransactionStore.getState().removeTransaction(999);

    expect(useTransactionStore.getState().transactions).toEqual([
      mockTransaction,
    ]);
  });

  it("starts with an empty array", () => {
    expect(useTransactionStore.getState().transactions).toEqual([]);
  });
});
