import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const quarters = ["Q1", "Q2", "Q3", "Q4"];
const perspectives = ["Tài chính", "Khách hàng", "Quy trình", "Phát triển nhân sự"];
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}` || origin === `https://${host}`);
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return error("Chỉ hỗ trợ truy cập cục bộ.", 403);
  try {
    const { rows } = await db.query("SELECT weights FROM public.bsc_weights WHERE id = 1");
    return rows[0] ? NextResponse.json(rows[0].weights) : error("Chưa có trọng số BSC.", 404);
  } catch {
    return error("Không tải được trọng số từ Supabase.", 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const body = await request.json().catch(() => null);
  const weights: Record<string, Record<string, number>> = {};
  for (const quarter of quarters) {
    const entry: Record<string, number> = {};
    for (const perspective of perspectives) {
      const value = body?.[quarter]?.[perspective];
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 100) {
        return error("Trọng số phải nằm trong khoảng 0–100%.", 400);
      }
      entry[perspective] = value;
    }
    if (Math.abs(Object.values(entry).reduce((sum, value) => sum + value, 0) - 100) > 0.001) {
      return error("Tổng trọng số mỗi quý phải bằng 100%.", 400);
    }
    weights[quarter] = entry;
  }
  try {
    await db.query("UPDATE public.bsc_weights SET weights = $1, updated_at = now() WHERE id = 1", [weights]);
    return NextResponse.json(weights);
  } catch {
    return error("Không lưu được trọng số vào Supabase.", 500);
  }
}
