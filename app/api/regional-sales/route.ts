import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { addressProvince, previousMonth, provinces } from "@/lib/regionalSales";

const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });
function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && (!origin || origin === `http://${host}` || origin === `https://${host}`);
}
const validMonth = (value: unknown): value is string => typeof value === "string" && /^(20\d{2})-(0[1-9]|1[0-2])$/.test(value);
const columns = "province_code, to_char(month, 'YYYY-MM') AS month, customers, revenue::double precision AS revenue";

export async function GET(request: NextRequest) {
  if (!allowed(request)) return error("Chỉ hỗ trợ truy cập cục bộ.", 403);
  const month = request.nextUrl.searchParams.get("month");
  if (!validMonth(month)) return error("Tháng không hợp lệ.", 400);
  try {
    const [statistics, customers] = await Promise.all([
      db.query(`SELECT ${columns} FROM public.regional_sales WHERE month IN ($1::date, $2::date)`, [`${month}-01`, `${previousMonth(month)}-01`]),
      db.query<{ address: string }>("SELECT COALESCE(dia_chi, '') AS address FROM public.khach_hang"),
    ]);
    const counts: Record<string, number> = {};
    let unmatched = 0;
    for (const customer of customers.rows) {
      const code = addressProvince(customer.address);
      if (code) counts[code] = (counts[code] ?? 0) + 1;
      else unmatched++;
    }
    return NextResponse.json({ rows: statistics.rows, counts, unmatched });
  } catch { return error("Không tải được số liệu theo tỉnh. Vui lòng thử lại.", 500); }
}

export async function POST(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const data = await request.json().catch(() => null);
  if (!data || !validMonth(data.month) || !provinces.some((province) => province.code === data.province_code) ||
    !(data.customers === null || (Number.isSafeInteger(data.customers) && data.customers >= 0 && data.customers <= 2147483647)) ||
    !(data.revenue === null || (typeof data.revenue === "number" && Number.isFinite(data.revenue) && data.revenue >= 0 && data.revenue <= 1e15))) return error("Số liệu tỉnh/tháng không hợp lệ.", 400);
  try {
    const result = await db.query(`INSERT INTO public.regional_sales (province_code, month, customers, revenue) VALUES ($1,$2,$3,$4)
      ON CONFLICT (province_code, month) DO UPDATE SET customers = EXCLUDED.customers, revenue = EXCLUDED.revenue, updated_at = now() RETURNING ${columns}`,
    [data.province_code, `${data.month}-01`, data.customers, data.revenue]);
    return NextResponse.json(result.rows[0]);
  } catch { return error("Không lưu được số liệu theo tỉnh. Vui lòng thử lại.", 500); }
}
