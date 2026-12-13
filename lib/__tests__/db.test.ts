jest.mock('expo-sqlite', () => ({
  openDatabaseSync: jest.fn(() => ({ name: 'fake-db' })),
  openDatabaseAsync: jest.fn(),
}));

jest.mock('drizzle-orm/expo-sqlite', () => ({
  drizzle: jest.fn(() => ({
    name: 'fake-drizzle',
    whoAmI(this: { name: string }) {
      return this.name;
    },
  })),
}));

import { Platform } from 'react-native';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseAsync, openDatabaseSync } from 'expo-sqlite';
import { db, warmUpDatabase } from '@/lib/db';
import * as schema from '@/lib/db/schema';

afterEach(() => {
  jest.restoreAllMocks();
});

describe('数据库连接', () => {
  const client = db as unknown as { whoAmI: () => string };

  it('首次访问时才打开本地数据库并交给 Drizzle', () => {
    expect(openDatabaseSync).not.toHaveBeenCalled();

    expect(client.whoAmI()).toBe('fake-drizzle');
    expect(openDatabaseSync).toHaveBeenCalledWith('bookkeeping.db');
    expect(drizzle).toHaveBeenCalledWith({ name: 'fake-db' }, { schema });

    expect(client.whoAmI()).toBe('fake-drizzle');
    expect(openDatabaseSync).toHaveBeenCalledTimes(1);
  });

  it('非 Web 平台无需预热', async () => {
    await expect(warmUpDatabase()).resolves.toBeUndefined();
    expect(openDatabaseAsync).not.toHaveBeenCalled();
  });

  it('Web 平台先异步预热数据库再允许同步访问', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    const closeAsync = jest.fn().mockResolvedValue(undefined);
    (openDatabaseAsync as jest.Mock).mockResolvedValue({ closeAsync });

    let webWarmUp: typeof warmUpDatabase | undefined;
    jest.isolateModules(() => {
      webWarmUp = require('@/lib/db').warmUpDatabase;
    });

    await webWarmUp?.();

    expect(openDatabaseAsync).toHaveBeenCalledWith('bookkeeping.db');
    expect(closeAsync).toHaveBeenCalledTimes(1);
  });
});
