import { getCategories } from '@/lib/api/categories';
import { useCategoryStore } from '@/stores/categories';

export async function loadCategories(): Promise<void> {
  const { isLoading, setCategories, setError, setLoading } =
    useCategoryStore.getState();

  if (isLoading) {
    return;
  }

  setLoading(true);
  setError(null);

  try {
    const records = await getCategories();
    setCategories(records);
  } catch (error: unknown) {
    setError(error instanceof Error ? error.message : '分类加载失败');
  } finally {
    setLoading(false);
  }
}
