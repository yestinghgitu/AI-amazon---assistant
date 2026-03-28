import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';

class DB {
  private db: Database | null = null;

  async init() {
    this.db = await open({
      filename: path.join(process.cwd(), 'database.sqlite'),
      driver: sqlite3.Database
    });

    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        upload_id TEXT,
        data JSON,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS uploads_meta (
        upload_id TEXT PRIMARY KEY,
        filename TEXT,
        schema JSON,
        column_mapping JSON,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  async getDb(): Promise<Database> {
    if (!this.db) {
      await this.init();
    }
    return this.db!;
  }

  async insertMeta(meta: any) {
    const db = await this.getDb();
    const uploadId = uuidv4();
    await db.run(
      'INSERT INTO uploads_meta (upload_id, filename, schema, column_mapping) VALUES (?, ?, ?, ?)',
      [uploadId, meta.filename, meta.schema, meta.column_mapping]
    );
    return uploadId;
  }

  async getLatestSchema() {
    const db = await this.getDb();
    const row = await db.get('SELECT schema FROM uploads_meta ORDER BY created_at DESC LIMIT 1');
    return row ? JSON.parse(row.schema) : null;
  }

  async insertRecords(records: any[], uploadId: string) {
    const db = await this.getDb();
    const startTime = Date.now();
    
    try {
      await db.run('BEGIN TRANSACTION');
      const stmt = await db.prepare('INSERT INTO records (upload_id, data) VALUES (?, ?)');
      
      for (const record of records) {
        await stmt.run([uploadId, JSON.stringify(record)]);
      }
      await stmt.finalize();
      await db.run('COMMIT');
      
      const duration = Date.now() - startTime;
      console.log(`[DB] Inserted ${records.length} records in ${duration}ms (ID: ${uploadId})`);
    } catch (error) {
      await db.run('ROLLBACK');
      console.error('[DB] Insert failed, rolled back:', error);
      throw error;
    }
  }

  async getLatestMapping() {
    const db = await this.getDb();
    const row = await db.get('SELECT column_mapping FROM uploads_meta ORDER BY created_at DESC LIMIT 1');
    return row ? JSON.parse(row.column_mapping) : null;
  }

  async getLatestUploadRecords() {
    const db = await this.getDb();
    const latestMeta = await db.get('SELECT upload_id FROM uploads_meta ORDER BY created_at DESC LIMIT 1');
    if (!latestMeta) return [];
    const rows = await db.all('SELECT data FROM records WHERE upload_id = ?', [latestMeta.upload_id]);
    return rows.map(row => JSON.parse(row.data));
  }
}

export const db = new DB();
