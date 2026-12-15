import { NextRequest, NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";

const fields = ["ho_ten","so_dien_thoai","email","ten_cong_ty","nguon","nhu_cau","nguoi_phu_trach","trang_thai","hen_lien_he_lai","ghi_chu"];
const statuses = ["Mới", "Đã liên hệ", "Đang tư vấn", "Đang theo dõi", "Không phù hợp"];
const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });
const digest = (value: string) => createHash("sha256").update(value).digest();

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  if (process.env.NODE_ENV === "development" && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}` || origin === `https://${host}`)) return true;
  const token = process.env.LEAD_ACCESS_TOKEN;
  const authorization = request.headers.get("authorization");
  return Boolean(token && token.length >= 32 && authorization
    && timingSafeEqual(digest(authorization), digest(`Bearer ${token}`)));
}

function accessError() {
  return error("Cần mã truy cập để quản lý Lead.", 401);
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return accessError();
  try {
    const result = await db.query("SELECT * FROM public.leads ORDER BY created_at DESC, id");
    return NextResponse.json(result.rows, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return error("Không tải được danh sách lead.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!allowed(request)) return accessError();
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return error("Dữ liệu không hợp lệ.", 400);
  const id = body.id;
  if (id != null && (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))) {
    return error("ID lead không hợp lệ.", 400);
  }
  try {
    if (body.remove === true && id) {
      const result = await db.query("DELETE FROM public.leads WHERE id = $1 RETURNING id", [id]);
      return result.rowCount ? NextResponse.json(result.rows[0]) : error("Không tìm thấy lead.", 404);
    }
    const values = fields.map((field) => typeof body[field] === "string" ? body[field].trim() || null : null);
    if (!values[0] || !statuses.includes(values[7] ?? "") || (values[8] && !Number.isFinite(Date.parse(values[8])))) {
      return error("Vui lòng kiểm tra họ tên, trạng thái và lịch hẹn.", 400);
    }
    const result = id
      ? await db.query(`UPDATE public.leads SET ${fields.map((field, i) => `${field} = $${i + 1}`).join(", ")} WHERE id = $11 RETURNING *`, [...values, id])
      : await db.query(`INSERT INTO public.leads (${fields.join(", ")}) VALUES (${fields.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING *`, values);
    return result.rowCount ? NextResponse.json(result.rows[0]) : error("Không tìm thấy lead.", 404);
  } catch {
    return error("Không thể lưu thay đổi vào Supabase.", 500);
  }
}
