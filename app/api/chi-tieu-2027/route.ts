import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const error = (message: string, status: number) => NextResponse.json({ error: message }, { status });
const columns = "id, ten, ky, gia_tri::double precision[] AS gia_tri";

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const origin = request.headers.get("origin");
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    && (!origin || origin === `http://${host}` || origin === `https://${host}`);
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return error("Chỉ hỗ trợ truy cập cục bộ.", 403);
  try {
    const result = await db.query(`SELECT ${columns} FROM public.chi_tieu_2027 ORDER BY thu_tu, id`);
    return NextResponse.json(result.rows);
  } catch {
    return error("Không tải được chỉ tiêu từ Supabase.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return error("Dữ liệu không hợp lệ.", 400);
  const { id, ky, gia_tri: values, remove } = body;
  if (id != null && (typeof id !== "string" || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id))) {
    return error("Mã chỉ tiêu không hợp lệ.", 400);
  }
  try {
    if (remove === true) {
      if (!id) return error("Thiếu mã chỉ tiêu.", 400);
      const result = await db.query("DELETE FROM public.chi_tieu_2027 WHERE id = $1", [id]);
      return result.rowCount ? NextResponse.json({ id }) : error("Không tìm thấy chỉ tiêu.", 404);
    }
    const name = typeof body.ten === "string" ? body.ten.trim() : "";
    if (!name || (ky !== "quarter" && ky !== "month") || !Array.isArray(values)
      || values.length !== (ky === "quarter" ? 4 : 12)
      || !values.every((value) => typeof value === "number" && Number.isFinite(value))) {
      return error("Vui lòng nhập tên chỉ tiêu và số liệu cho từng kỳ.", 400);
    }
    const result = id
      ? await db.query(`UPDATE public.chi_tieu_2027 SET ten = $1, ky = $2, gia_tri = $3 WHERE id = $4 RETURNING ${columns}`, [name, ky, values, id])
      : await db.query(`INSERT INTO public.chi_tieu_2027 (ten, ky, gia_tri) VALUES ($1, $2, $3) RETURNING ${columns}`, [name, ky, values]);
    return result.rowCount ? NextResponse.json(result.rows[0]) : error("Không tìm thấy chỉ tiêu.", 404);
  } catch {
    return error("Không lưu được thay đổi vào Supabase.", 500);
  }
}
