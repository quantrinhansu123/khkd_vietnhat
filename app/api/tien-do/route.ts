import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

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
    const { rows } = await db.query("SELECT cong_viec AS rows, revision FROM public.tien_do WHERE id = 1");
    return rows[0] ? NextResponse.json(rows[0]) : error("Chưa có dữ liệu tiến độ.", 404);
  } catch {
    return error("Không tải được tiến độ từ Supabase.", 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const body = await request.json().catch(() => null);
  const entries: unknown = body?.rows;
  if (!Number.isInteger(body?.revision) || body.revision < 0 || !Array.isArray(entries)
    || entries.length > 1000 || !entries.every(validRow)
    || new Set(entries.map((row) => row.id)).size !== entries.length) {
    return error("Dữ liệu tiến độ không hợp lệ. Kiểm tra tên công việc và lịch 12 tháng.", 400);
  }
  try {
    const { rows } = await db.query(
      "UPDATE public.tien_do SET cong_viec = $1::jsonb, revision = revision + 1, updated_at = now() WHERE id = 1 AND revision = $2 RETURNING revision",
      [JSON.stringify(entries), body.revision],
    );
    return rows[0] ? NextResponse.json(rows[0]) : error("Tiến độ đã thay đổi ở phiên khác. Hãy tải lại trước khi chỉnh tiếp.", 409);
  } catch {
    return error("Không lưu được tiến độ vào Supabase.", 500);
  }
}

function validRow(value: unknown): value is { id: string; name: string; people: string[]; months: boolean[] } {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return typeof row.id === "string" && row.id.length > 0 && row.id.length <= 100
    && typeof row.name === "string" && row.name.trim().length > 0 && row.name.length <= 500
    && Array.isArray(row.people) && row.people.length <= 100
    && row.people.every((person) => typeof person === "string" && person.length <= 200)
    && Array.isArray(row.months) && row.months.length === 12
    && row.months.every((month) => typeof month === "boolean");
}
