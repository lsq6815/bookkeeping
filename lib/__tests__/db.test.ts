jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({ name: 'fake-db' })),
}));

jest.mock('drizzle-orm/expo-sqlite', () => ({
  drizzle: jest.fn(() => ({ name: 'fake-drizzle' })),
}));

import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { db } from '@/lib/db';
import * as schema from '@/lib/db/schema';

describe('数据库连接', () => {
  it('打开本地数据库并交给 Drizzle', () => {
    expect(openDatabaseSync).toHaveBeenCalledWith('bookkeeping.db');
    expect(drizzle).toHaveBeenCalledWith(
      { name: 'fake-db' },
      { schema }
    );
    expect(db).toEqual({ name: 'fake-drizzle' });
  });
});
