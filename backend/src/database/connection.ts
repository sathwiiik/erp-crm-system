import Database from 'better-sqlite3';
import path from 'path';
import { config } from '../config/env';

let instance: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (!instance) {
    const dbPath = path.resolve(__dirname, '..', '..', 'data.db');
    instance = new Database(dbPath);
    instance.pragma('journal_mode = WAL');
    instance.pragma('foreign_keys = ON');
  }
  return instance;
}

export function closeDatabase(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}
