import { create } from 'zustand';
import { Transaction } from '@/lib/db/schema';

interface TransactionStore {
  transactions: Transaction[];
  setTransactions: (transactions: Transaction[]) => void;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (transaction: Transaction) => void;
  removeTransaction: (id: number) => void;
  reassignCategory: (
    type: Transaction['type'],
    fromId: string,
    toId: string
  ) => void;
}

export const useTransactionStore = create<TransactionStore>((set) => ({
  transactions: [],
  setTransactions: (transactions) => set({ transactions }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [...state.transactions, transaction],
    })),
  updateTransaction: (transaction) =>
    set((state) => ({
      transactions: state.transactions.map((item) =>
        item.id === transaction.id ? transaction : item
      ),
    })),
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),
  reassignCategory: (type, fromId, toId) =>
    set((state) => ({
      transactions: state.transactions.map((transaction) =>
        transaction.type === type && transaction.category === fromId
          ? { ...transaction, category: toId }
          : transaction
      ),
    })),
}));
