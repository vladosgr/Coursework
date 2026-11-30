import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { config } from './congig';
import { pool } from './db';

function quoteIdent(name: string) {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
        throw new Error(`Некорректный идентификатор: ${name}`);
    }
    return `"${name}"`;
}

async function ensureDatabase(): Promise<void> {
    const url = new URL(config.databaseUrl);
    const dbName = decodeURIComponent(url.pathname.replace(/^\//, ''));
    if (!dbName) throw new Error('Не указано имя базы данных в DATABASE_URL');
    const adminUrl = new URL(config.databaseUrl);
    adminUrl.pathname = '/postgres';
    const client = new pg.Client({ connectionString: adminUrl.toString() });
    await client.connect();
    try {
      const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [dbName]);
      if (exists.rowCount === 0) {
        await client.query(`CREATE DATABASE ${quoteIdent(dbName)}`);
        console.log(`Создана база ${dbName}`);
      }
    } finally {
      await client.end();
    }
  }
  
  async function applyMigrations(): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
          id TEXT PRIMARY KEY,
          applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `);
      const dir = path.resolve(process.cwd(), 'migrations');
      const files = fs.readdirSync(dir).filter((file) => file.endsWith('.sql')).sort();
      for (const file of files) {
        const done = await client.query('SELECT 1 FROM schema_migrations WHERE id = $1', [file]);
        if (done.rowCount) {
          console.log(`уже применена: ${file}`);
          continue;
        }
        const sqlText = fs.readFileSync(path.join(dir, file), 'utf8');
        await client.query('BEGIN');
        try {
          await client.query(sqlText);
          await client.query('INSERT INTO schema_migrations (id) VALUES ($1)', [file]);
          await client.query('COMMIT');
          console.log(`применена: ${file}`);
        } catch (error) {
          await client.query('ROLLBACK');
          throw error;
        }
      }
    } finally {
      client.release();
    }
  }
  
  try {
    await ensureDatabase();
    await applyMigrations();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }