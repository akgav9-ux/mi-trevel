import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

const globalForDb = globalThis as typeof globalThis & {
  __miTrevelPostgresqlPool?: Pool;
};

function getPool(): Pool {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required. Configure it in the hosting environment.");
  }

  if (!globalForDb.__miTrevelPostgresqlPool) {
    globalForDb.__miTrevelPostgresqlPool = new Pool({
      connectionString: databaseUrl,
      ssl: databaseUrl.includes("localhost")
        ? undefined
        : { rejectUnauthorized: false },
    });
  }

  return globalForDb.__miTrevelPostgresqlPool;
}

export const pool = {
  connect: (...args: Parameters<Pool["connect"]>) => getPool().connect(...args),
  query: (...args: Parameters<Pool["query"]>) => getPool().query(...args),
  end: (...args: Parameters<Pool["end"]>) => getPool().end(...args),
} as Pool;

export const db = drizzle(pool);
