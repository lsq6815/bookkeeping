import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db';
import { transactions } from '@/lib/db/schema';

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

export async function deleteTransaction(id: number) {
  return db.delete(transactions).where(eq(transactions.id, id)).run();
}
