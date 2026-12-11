import { readFile } from "node:fs/promises";
import pg from "pg";

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is required to run the migration.");
}

const pool = new Pool({
  connectionString,
  max: 1,
  ssl: { rejectUnauthorized: true },
});

try {
  const sql = await readFile(new URL("./migration.sql", import.meta.url), "utf8");
  await pool.query(sql);
  process.stdout.write("PNG CONNECT PostgreSQL migration applied.\n");
} finally {
  await pool.end();
}
