import * as SQLite from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;
let localUserIdPromise: Promise<string> | null = null;

const LOCAL_USER_ID_KEY = 'medial.local.user.id';

function createLocalUserId() {
  return `local_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export async function getCurrentLocalUserId() {
  if (!localUserIdPromise) {
    localUserIdPromise = AsyncStorage.getItem(LOCAL_USER_ID_KEY).then(async (storedUserId) => {
      if (storedUserId) {
        return storedUserId;
      }

      const nextUserId = createLocalUserId();
      await AsyncStorage.setItem(LOCAL_USER_ID_KEY, nextUserId);

      return nextUserId;
    });
  }

  return localUserIdPromise;
}

async function migrate(database: SQLite.SQLiteDatabase) {
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS medications (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      form TEXT NOT NULL,
      strength_value TEXT NOT NULL,
      strength_unit TEXT NOT NULL,
      appearance_color TEXT NOT NULL,
      note TEXT,
      package_quantity INTEGER NOT NULL,
      package_unit TEXT NOT NULL,
      current_quantity INTEGER NOT NULL,
      current_unit TEXT NOT NULL,
      low_stock_enabled INTEGER NOT NULL DEFAULT 0,
      low_stock_threshold INTEGER,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS medications_user_id_idx ON medications(user_id);
  `);

  const localUserId = await getCurrentLocalUserId();

  await database.runAsync('INSERT OR IGNORE INTO users (id, created_at) VALUES (?, ?)', localUserId, new Date().toISOString());
}

export async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('dosen.db').then(async (database) => {
      await migrate(database);
      return database;
    });
  }

  return databasePromise;
}
