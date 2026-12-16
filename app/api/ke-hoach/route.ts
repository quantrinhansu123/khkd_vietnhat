import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const fields = ["ten_ke_hoach","phu_trach","trang_thai","noi_dung","thoi_han","hang_muc"];
const returning = "id, ten_ke_hoach, hang_muc, muc_tieu, phu_trach, trang_thai, noi_dung, thoi_han::text AS thoi_han";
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
    if (request.nextUrl.searchParams.has("muc-tieu")) {
      const result = await db.query("SELECT name FROM public.ke_hoach_muc_tieu ORDER BY name");
      return NextResponse.json(result.rows.map((row) => row.name));
    }
    const result = await db.query(`SELECT ${returning} FROM public.ke_hoach ORDER BY created_at DESC, id`);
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
    if (body.hang_muc != null && (typeof body.hang_muc !== "string" || body.hang_muc.length > 200)) return error("Hạng mục không hợp lệ (tối đa 200 ký tự).", 400);
    if (!values[0] || !statuses.includes(values[2] ?? "") || (values[4] && !/^\d{4}-\d{2}-\d{2}$/.test(values[4]))) {
      return error("Vui lòng kiểm tra tên kế hoạch, trạng thái và thời hạn.", 400);
    }
    if (body.muc_tieu !== undefined && (!Array.isArray(body.muc_tieu) || body.muc_tieu.length > 100 ||
      !body.muc_tieu.every((goal: unknown) => typeof goal === "string" && goal.trim() && goal.length <= 500))) {
      return error("Mục tiêu phải là danh sách tối đa 100 mục, mỗi mục tối đa 500 ký tự.", 400);
    }
    const objectives = body.muc_tieu === undefined ? undefined : Array.from(new Set<string>(body.muc_tieu.map((goal: string) => goal.trim().replace(/\s+/g, " "))));
    const rawOwners = typeof body.phu_trach === "string" ? (body.phu_trach.trim() ? [body.phu_trach] : []) : body.phu_trach ?? [];
    if (!Array.isArray(rawOwners) || rawOwners.length > 100 || !rawOwners.every((owner: unknown) => typeof owner === "string" && owner.trim() && owner.length <= 500)) {
      return error("Danh sách phụ trách không hợp lệ.", 400);
    }
    const owners = Array.from(new Set<string>(rawOwners.map((owner: string) => owner.trim())));
    const writeFields = objectives === undefined ? fields : [...fields, "muc_tieu"];
    const writeValues: (string | string[] | null)[] = objectives === undefined ? values : [...values, objectives];
    writeValues[fields.indexOf("phu_trach")] = owners;
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const result = id
        ? await client.query(`UPDATE public.ke_hoach SET ${writeFields.map((field, i) => `${field} = $${i + 1}`).join(", ")} WHERE id = $${writeFields.length + 1} RETURNING ${returning}`, [...writeValues, id])
        : await client.query(`INSERT INTO public.ke_hoach (${writeFields.join(", ")}) VALUES (${writeFields.map((_, i) => `$${i + 1}`).join(", ")}) RETURNING ${returning}`, writeValues);
      if (!result.rowCount) {
        await client.query("ROLLBACK");
        return error("Không tìm thấy kế hoạch.", 404);
      }
      if (objectives?.length) await client.query("INSERT INTO public.ke_hoach_muc_tieu (name) SELECT unnest($1::text[]) ON CONFLICT (name) DO NOTHING", [objectives]);
      await client.query("COMMIT");
      return NextResponse.json(result.rows[0]);
    } catch (err) { await client.query("ROLLBACK"); throw err; }
    finally { client.release(); }
  } catch {
    return error("Không thể lưu thay đổi vào Supabase.", 500);
  }
}
