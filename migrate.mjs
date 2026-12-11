import { readFile } from "node:fs/promises";
import pg from "pg";
const { Pool } = pg;
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required for the controlled migration runner.");
const pool = new Pool({ connectionString: url, max: 1, ssl: { rejectUnauthorized: true } });
try {
  const sql = await readFile(new URL("./supabase/migrations/202612030001_auth_profiles_roles_and_inventory.sql", import.meta.url), "utf8");
  await pool.query(sql);
  process.stdout.write("PNG CONNECT PostgreSQL migration applied.\n");
} finally { await pool.end(); }
