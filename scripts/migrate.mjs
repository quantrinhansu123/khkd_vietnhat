import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import { Pool } from "pg";

const env = readFileSync(".env.local", "utf8");
const url = env.match(/^DATABASE_URL=(.*)$/m)?.[1]?.trim();
if (!url) {
  console.error("Missing DATABASE_URL");
  process.exit(1);
}

const pool = new Pool({
  connectionString: url,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 20000,
});

const bootstrap = `
CREATE TABLE IF NOT EXISTS public.khach_hang (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ho_ten text NOT NULL CHECK (btrim(ho_ten) <> ''),
  so_dien_thoai text NOT NULL DEFAULT '',
  dia_chi text NOT NULL DEFAULT '',
  loai_khach text,
  ten_cong_ty text,
  nhu_cau text,
  mo_ta_chi_tiet text,
  don_hang text,
  dac_diem text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS khach_hang_created_at_idx ON public.khach_hang (created_at DESC);
ALTER TABLE public.khach_hang ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.khach_hang FROM anon, authenticated;
`;

try {
  const client = await pool.connect();
  console.log("Connected.");
  await client.query(bootstrap);
  console.log("Ensured khach_hang.");

  const dir = join("db", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    const sql = readFileSync(join(dir, file), "utf8");
    try {
      await client.query(sql);
      console.log("OK", file);
    } catch (e) {
      console.error("FAIL", file, e.message);
      throw e;
    }
  }

  const tables = await client.query(
    `SELECT tablename FROM pg_tables
     WHERE schemaname='public' AND tablename IN ('khach_hang','nghien_cuu_doi_thu')
     ORDER BY 1`
  );
  console.log("tables:", tables.rows.map((r) => r.tablename).join(", "));
  client.release();
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
