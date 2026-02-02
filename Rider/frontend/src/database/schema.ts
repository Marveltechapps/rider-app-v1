import * as SQLite from 'expo-sqlite';

/**
 * Database schema for offline storage
 * Using SQLite for local data persistence
 */

export interface DBOrder {
  id: string;
  orderNumber: string;
  customerPhoneNumber: string;
  warehouseCode: string;
  items: string; // JSON string
  delivery: string; // JSON string
  payment: string; // JSON string
  pricing: string; // JSON string
  status: string;
  riderAssignment: string | null; // JSON string
  timeline: string; // JSON string
  createdAt: string;
  updatedAt: string;
  syncStatus: 'synced' | 'pending' | 'error';
  lastSyncAt: string | null;
}

export interface DBRiderProfile {
  riderId: string;
  name: string;
  phoneNumber: string;
  email: string | null;
  vehicle: string; // JSON string
  documents: string | null; // JSON string
  bankDetails: string | null; // JSON string
  status: string;
  availability: string;
  stats: string; // JSON string
  earnings: string; // JSON string
  updatedAt: string;
}

export interface DBEarning {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  date: string;
  type: 'delivery' | 'incentive' | 'penalty' | 'adjustment';
  description: string;
  syncStatus: 'synced' | 'pending' | 'error';
}

export interface DBOfflineAction {
  id: string;
  action: string; // 'mark_picked' | 'mark_delivered' | 'update_location' | etc.
  payload: string; // JSON string
  timestamp: string;
  retryCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error: string | null;
}

export const createTables = async (db: SQLite.SQLiteDatabase) => {
  // Orders table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      orderNumber TEXT NOT NULL,
      customerPhoneNumber TEXT NOT NULL,
      warehouseCode TEXT NOT NULL,
      items TEXT NOT NULL,
      delivery TEXT NOT NULL,
      payment TEXT NOT NULL,
      pricing TEXT NOT NULL,
      status TEXT NOT NULL,
      riderAssignment TEXT,
      timeline TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      syncStatus TEXT DEFAULT 'synced',
      lastSyncAt TEXT
    );
  `);

  // Index for faster queries
  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_orders_syncStatus ON orders(syncStatus);
    CREATE INDEX IF NOT EXISTS idx_orders_createdAt ON orders(createdAt DESC);
  `);

  // Rider profile table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS rider_profile (
      riderId TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phoneNumber TEXT NOT NULL,
      email TEXT,
      vehicle TEXT NOT NULL,
      documents TEXT,
      bankDetails TEXT,
      status TEXT NOT NULL,
      availability TEXT NOT NULL,
      stats TEXT NOT NULL,
      earnings TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
  `);

  // Earnings table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS earnings (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL,
      orderNumber TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      syncStatus TEXT DEFAULT 'synced'
    );
  `);

  // Index for earnings
  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_earnings_date ON earnings(date DESC);
    CREATE INDEX IF NOT EXISTS idx_earnings_type ON earnings(type);
  `);

  // Offline actions queue table
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS offline_actions (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      payload TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      retryCount INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      error TEXT
    );
  `);

  // Index for offline actions
  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_offline_actions_status ON offline_actions(status);
    CREATE INDEX IF NOT EXISTS idx_offline_actions_timestamp ON offline_actions(timestamp ASC);
  `);
};

export const dropAllTables = async (db: SQLite.SQLiteDatabase) => {
  await db.execAsync(`
    DROP TABLE IF EXISTS orders;
    DROP TABLE IF EXISTS rider_profile;
    DROP TABLE IF EXISTS earnings;
    DROP TABLE IF EXISTS offline_actions;
  `);
};

