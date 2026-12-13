import { Platform } from 'react-native';
import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { openDatabaseAsync, openDatabaseSync } from 'expo-sqlite';
import * as schema from './schema';

type Database = ExpoSQLiteDatabase<typeof schema>;

let instance: Database | null = null;

function createDb(): Database {
  if (!instance) {
    instance = drizzle(openDatabaseSync('bookkeeping.db'), { schema });
  }
  return instance;
}

export const db = new Proxy({} as Database, {
  get(_target, property) {
    const client = createDb();
    const value = Reflect.get(client, property, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});

let warmUpPromise: Promise<void> | null = null;

/**
 * Web 端的同步 SQLite 依赖 SharedArrayBuffer 与 worker 握手，
 * 首次同步调用前必须让事件循环空转一次，worker 才能启动完成。
 * 原生平台无需预热。
 */
export function warmUpDatabase(): Promise<void> {
  if (Platform.OS !== 'web') {
    return Promise.resolve();
  }

  warmUpPromise ??= openDatabaseAsync('bookkeeping.db').then((database) =>
    database.closeAsync()
  );

  return warmUpPromise;
}
