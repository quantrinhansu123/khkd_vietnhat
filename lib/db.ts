import { Pool } from "pg";

const globalDb = globalThis as unknown as { customerPool?: Pool; customerDbConfig?: string };
const config = `${process.env.DATABASE_URL}|${process.env.DATABASE_SSL_VERIFY}`;
if (globalDb.customerPool && globalDb.customerDbConfig !== config) {
  void globalDb.customerPool.end();
  globalDb.customerPool = undefined;
}
export const db = globalDb.customerPool ?? new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: process.env.DATABASE_SSL_VERIFY !== "false" },
  max: 5,
  connectionTimeoutMillis: 15000,
  statement_timeout: 15000,
});
if (process.env.NODE_ENV !== "production") {
  globalDb.customerPool = db;
  globalDb.customerDbConfig = config;
}
