import { getTableConfig } from 'drizzle-orm/sqlite-core';
import { categories, transactions } from '@/lib/db/schema';

describe('数据库 schema', () => {
  it('transactions 表包含预期列与约束', () => {
    const config = getTableConfig(transactions);

    expect(config.name).toBe('transactions');
    expect(config.columns.map((column) => column.name)).toEqual([
      'id',
      'amount',
      'type',
      'category',
      'description',
      'date',
      'created_at',
      'updated_at',
    ]);
    expect(
      config.columns.find((column) => column.name === 'id')?.primary
    ).toBe(true);
    expect(
      config.columns.find((column) => column.name === 'amount')?.notNull
    ).toBe(true);
    expect(
      config.columns.find((column) => column.name === 'description')?.notNull
    ).toBe(false);
  });

  it('categories 使用 (type, id) 复合主键并带默认值', () => {
    const config = getTableConfig(categories);

    expect(config.name).toBe('categories');
    expect(config.columns.map((column) => column.name)).toEqual([
      'id',
      'type',
      'label',
      'emoji',
      'tint',
      'sort_order',
      'is_system',
      'created_at',
      'updated_at',
    ]);
    expect(config.primaryKeys).toHaveLength(1);
    expect(
      config.primaryKeys[0].columns.map((column) => column.name)
    ).toEqual(['type', 'id']);

    expect(
      config.columns.find((column) => column.name === 'tint')?.default
    ).toBe('cream');
    expect(
      config.columns.find((column) => column.name === 'sort_order')?.default
    ).toBe(0);
    expect(
      config.columns.find((column) => column.name === 'is_system')?.default
    ).toBe(false);
  });

  it('时间列默认值生成当前时间', () => {
    [transactions, categories].forEach((table) => {
      const config = getTableConfig(table);

      config.columns
        .filter(
          (column) =>
            column.name === 'created_at' || column.name === 'updated_at'
        )
        .forEach((column) => {
          expect(column.defaultFn?.()).toBeInstanceOf(Date);
        });
    });
  });
});
