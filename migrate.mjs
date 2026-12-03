import { readFile } from 'node:fs/promises';
import pg from 'pg';

const { Pool } = pg;
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required to run migrations.');
const pool = new Pool({ connectionString: url, max: 1 });
try {
  const sql = await readFile(new URL('../prisma/migrations/0001_initial/migration.sql', import.meta.url), 'utf8');
  await pool.query(sql);
  process.stdout.write('PNG CONNECT initial PostgreSQL schema applied.\n');
} finally {
  await pool.end();
}
