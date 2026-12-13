import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { transactions } from '@/lib/db/schema';
import type { TransactionType } from '@/lib/constants/categories';

export interface TransactionPatch {
  amount: number;
  type: TransactionType;
  category: string;
  description: string | null;
}

export async function getTransactions() {
  return db
    .select()
    .from(transactions)
    .orderBy(desc(transactions.date), desc(transactions.id))
    .all();
}

export async function addTransaction(data: typeof transactions.$inferInsert) {
  return db.insert(transactions).values(data).returning().get();
}

export async function updateTransaction(id: number, patch: TransactionPatch) {
  return db
    .update(transactions)
    .set({
      amount: patch.amount,
      type: patch.type,
      category: patch.category,
      description: patch.description,
      updatedAt: new Date(),
    })
    .where(eq(transactions.id, id))
    .returning()
    .get();
}

export async function deleteTransaction(id: number) {
  return db.delete(transactions).where(eq(transactions.id, id)).run();
}
