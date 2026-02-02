import * as SQLite from 'expo-sqlite';
import { createTables } from './schema';

class Database {
  private db: SQLite.SQLiteDatabase | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.db = await SQLite.openDatabaseAsync('rider_app.db');
      await createTables(this.db);
      this.isInitialized = true;
      console.log('✅ Database initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database:', error);
      throw error;
    }
  }

  getDatabase(): SQLite.SQLiteDatabase {
    if (!this.db || !this.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      this.isInitialized = false;
    }
  }

  async clearAllData(): Promise<void> {
    const db = this.getDatabase();
    await db.execAsync(`
      DELETE FROM orders;
      DELETE FROM rider_profile;
      DELETE FROM earnings;
      DELETE FROM offline_actions;
    `);
  }
}

export const database = new Database();

