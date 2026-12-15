import { NextRequest, NextResponse } from "next/server";
import { resourcePillars } from "@/lib/data";
import { db } from "@/lib/db";

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}` || origin === `https://${host}`);
}

function error(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return error("Chỉ hỗ trợ truy cập cục bộ.", 403);
  try {
    const { rows } = await db.query("SELECT pillar, items, revision FROM public.bsc_resource_pillars");
    return NextResponse.json(rows);
  } catch {
    return error("Không tải được các mục BSC từ Supabase.", 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const body = await request.json().catch(() => null);
  const { pillar, items, revision } = body ?? {};
  if (!resourcePillars.some(({ name }) => name === pillar)
    || !Array.isArray(items) || items.length > 1000
    || !items.every((item) => typeof item === "string" && item.trim() && item.length <= 1000)
    || (revision !== null && (!Number.isSafeInteger(revision) || revision < 0))) {
    return error("Dữ liệu trụ cột không hợp lệ.", 400);
  }
  try {
    const params = [pillar, JSON.stringify(items)];
    const { rows } = revision === null
      ? await db.query(
          "INSERT INTO public.bsc_resource_pillars (pillar, items) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING revision",
          params,
        )
      : await db.query(
          "UPDATE public.bsc_resource_pillars SET items = $2, revision = revision + 1 WHERE pillar = $1 AND revision = $3 RETURNING revision",
          [...params, revision],
        );
    return rows[0] ? NextResponse.json(rows[0]) : error("Trụ cột đã được cập nhật. Hãy tải lại trang trước khi sửa tiếp.", 409);
  } catch {
    return error("Không lưu được các mục BSC vào Supabase.", 500);
  }
}
