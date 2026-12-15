import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const fields = ["ten_ke_hoach","phu_trach","trang_thai","noi_dung","thoi_han"];
const statuses = ["Chưa bắt đầu","Đang thực hiện","Hoàn thành","Tạm dừng"];
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}` || origin === `https://${host}`);
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return error("Chỉ hỗ trợ truy cập trên máy cục bộ.", 403);
  try {
    const result = await db.query("SELECT id, ten_ke_hoach, phu_trach, trang_thai, noi_dung, thoi_han::text AS thoi_han FROM public.ke_hoach ORDER BY created_at DESC, id");
    return NextResponse.json(result.rows);
  } catch {
    return error("Không tải được danh sách kế hoạch.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return error("Dữ liệu không hợp lệ.", 400);
  const id = body.id;
  if (id != null && (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))) {
    return error("ID kế hoạch không hợp lệ.", 400);
  }
  try {
    if (body.remove === true && id) {
      const result = await db.query("DELETE FROM public.ke_hoach WHERE id = $1 RETURNING id", [id]);
      return result.rowCount ? NextResponse.json(result.rows[0]) : error("Không tìm thấy kế hoạch.", 404);
    }
    const values = fields.map((field) => typeof body[field] === "string" ? body[field].trim() || null : null);
    if (!values[0] || !statuses.includes(values[2] ?? "") || (values[4] && !/^\d{4}-\d{2}-\d{2}$/.test(values[4]))) {
      return error("Vui lòng kiểm tra họ tên, trạng thái và lịch hẹn.", 400);
    }
    const result = id
      ? await db.query(`UPDATE public.ke_hoach SET ${fields.map((field, i) => `${field} = $${i + 1}`).join(", ")} WHERE id = $6 RETURNING id, ten_ke_hoach, phu_trach, trang_thai, noi_dung, thoi_han::text AS thoi_han`, [...values, id])
      : await db.query(`INSERT INTO public.ke_hoach (${fields.join(", ")}) VALUES (${fields.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING id, ten_ke_hoach, phu_trach, trang_thai, noi_dung, thoi_han::text AS thoi_han`, values);
    return result.rowCount ? NextResponse.json(result.rows[0]) : error("Không tìm thấy kế hoạch.", 404);
  } catch {
    return error("Không thể lưu thay đổi vào Supabase.", 500);
  }
}
