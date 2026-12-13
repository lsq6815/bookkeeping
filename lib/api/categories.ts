import { and, asc, count, eq, max } from 'drizzle-orm';
import { db } from '@/lib/db';
import {
  categories,
  transactions,
  type CategoryTint,
} from '@/lib/db/schema';
import {
  createCategoryId,
  DEFAULT_CATEGORY_EMOJI,
  DEFAULT_CATEGORY_TINT,
  UNCATEGORIZED_ID,
  type TransactionType,
} from '@/lib/constants/categories';

export interface CategoryInput {
  type: TransactionType;
  label: string;
  emoji: string;
  tint: CategoryTint;
}

export interface CategoryPatch {
  label: string;
  emoji: string;
  tint: CategoryTint;
}

export async function getCategories() {
  return db
    .select()
    .from(categories)
    .orderBy(
      asc(categories.type),
      asc(categories.sortOrder),
      asc(categories.id)
    )
    .all();
}

export async function getCategoryUsageCount(
  type: TransactionType,
  id: string
) {
  const result = db
    .select({ value: count() })
    .from(transactions)
    .where(
      and(eq(transactions.type, type), eq(transactions.category, id))
    )
    .get();

  return result?.value ?? 0;
}

export async function addCategory(data: CategoryInput) {
  const maxOrder = db
    .select({ value: max(categories.sortOrder) })
    .from(categories)
    .where(
      and(eq(categories.type, data.type), eq(categories.isSystem, false))
    )
    .get();

  return db
    .insert(categories)
    .values({
      id: createCategoryId(),
      type: data.type,
      label: data.label.trim(),
      emoji: data.emoji || DEFAULT_CATEGORY_EMOJI,
      tint: data.tint || DEFAULT_CATEGORY_TINT,
      sortOrder: (maxOrder?.value ?? 0) + 10,
    })
    .returning()
    .get();
}

export async function updateCategory(
  type: TransactionType,
  id: string,
  patch: CategoryPatch
) {
  const target = db
    .select()
    .from(categories)
    .where(and(eq(categories.type, type), eq(categories.id, id)))
    .get();

  if (!target) {
    throw new Error('分类不存在');
  }

  if (target.isSystem) {
    throw new Error('「未分类」是系统分类，不能编辑');
  }

  return db
    .update(categories)
    .set({
      label: patch.label.trim(),
      emoji: patch.emoji || DEFAULT_CATEGORY_EMOJI,
      tint: patch.tint || DEFAULT_CATEGORY_TINT,
      updatedAt: new Date(),
    })
    .where(and(eq(categories.type, type), eq(categories.id, id)))
    .returning()
    .get();
}

export async function deleteCategory(type: TransactionType, id: string) {
  return db.transaction((tx) => {
    const target = tx
      .select()
      .from(categories)
      .where(and(eq(categories.type, type), eq(categories.id, id)))
      .get();

    if (!target) {
      throw new Error('分类不存在');
    }

    if (target.isSystem) {
      throw new Error('「未分类」是系统分类，不能删除');
    }

    const result = tx
      .select({ value: count() })
      .from(transactions)
      .where(
        and(eq(transactions.type, type), eq(transactions.category, id))
      )
      .get();
    const affectedTransactions = result?.value ?? 0;

    if (affectedTransactions > 0) {
      tx.update(transactions)
        .set({ category: UNCATEGORIZED_ID, updatedAt: new Date() })
        .where(
          and(eq(transactions.type, type), eq(transactions.category, id))
        )
        .run();
    }

    tx.delete(categories)
      .where(and(eq(categories.type, type), eq(categories.id, id)))
      .run();

    return { affectedTransactions };
  });
}
