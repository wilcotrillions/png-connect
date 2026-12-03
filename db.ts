import { Pool } from "pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

let localPool: Pool | undefined;

export async function getDbPool(): Promise<Pool> {
  if (process.env.DATABASE_URL) {
    localPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 5, ssl: process.env.NODE_ENV === "production" ? { rejectUnauthorized: true } : undefined });
    return localPool;
  }
  const { env } = await getCloudflareContext({ async: true });
  const connectionString = (env as CloudflareEnv).HYPERDRIVE?.connectionString;
  if (!connectionString) throw new Error("Database is not configured. Set DATABASE_URL locally or configure the HYPERDRIVE binding in Cloudflare.");
  return new Pool({ connectionString, max: 5 });
}
