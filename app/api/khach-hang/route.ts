import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { Customer } from "@/lib/customer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// This app has no sign-in yet. Keep the database API restricted to local use.
function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false;
  const origin = request.headers.get("origin");
  return !origin || origin === `http://${host}` || origin === `https://${host}`;
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) return NextResponse.json({ error: "Chỉ hỗ trợ truy cập trên máy cục bộ." }, { status: 403 });
  try {
    const result = await db.query(`SELECT id, ho_ten AS name,
      COALESCE(loai_khach, '') AS "customerType", COALESCE(so_dien_thoai, '') AS phone,
      COALESCE(ten_cong_ty, '') AS company, COALESCE(dia_chi, '') AS address,
      COALESCE(nhu_cau, '') AS need, COALESCE(mo_ta_chi_tiet, '') AS detail,
      COALESCE(don_hang, '') AS orders, dac_diem AS characteristics
      FROM public.khach_hang ORDER BY created_at DESC, id`);
    return NextResponse.json({ rows: result.rows });
  } catch {
    return NextResponse.json({ error: "Không tải được khách hàng từ Supabase. Hãy thử lại." }, { status: 500 });
  }
}

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fields = ["name", "customerType", "phone", "company", "address", "need", "detail", "orders"] as const;
export async function POST(request: NextRequest) {
  if (!allowed(request)) return NextResponse.json({ error: "Yêu cầu không được phép." }, { status: 403 });
  let body;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  if (!body || !Array.isArray(body.rows) || !Array.isArray(body.deletedIds) ||
    body.rows.length > 5000 || body.deletedIds.length > 5000 ||
    !body.rows.every((r: Customer) => r && uuid.test(r.id) && fields.every(k => typeof r[k] === "string" && r[k].length <= 50000) && r.name.trim()) ||
    !body.rows.every((r: Customer) => Array.isArray(r.characteristics) &&
      r.characteristics.every(tag => typeof tag === "string" && tag.trim() && tag.length <= 80)) ||
    !body.deletedIds.every((id: unknown) => typeof id === "string" && uuid.test(id))) {
    return NextResponse.json({ error: "Tên khách là bắt buộc; dữ liệu khách hàng phải hợp lệ." }, { status: 400 });
  }
  let client;
  try {
    client = await db.connect();
    await client.query("BEGIN");
    for (const row of body.rows as Customer[]) {
      await client.query(`INSERT INTO public.khach_hang
        (id, ho_ten, loai_khach, so_dien_thoai, ten_cong_ty, dia_chi, nhu_cau, mo_ta_chi_tiet, don_hang, dac_diem)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
        ON CONFLICT (id) DO UPDATE SET ho_ten=EXCLUDED.ho_ten, loai_khach=EXCLUDED.loai_khach,
        so_dien_thoai=EXCLUDED.so_dien_thoai, ten_cong_ty=EXCLUDED.ten_cong_ty,
        dia_chi=EXCLUDED.dia_chi, nhu_cau=EXCLUDED.nhu_cau,
        mo_ta_chi_tiet=EXCLUDED.mo_ta_chi_tiet, don_hang=EXCLUDED.don_hang, dac_diem=EXCLUDED.dac_diem`,
        [row.id, row.name.trim(), row.customerType, row.phone, row.company, row.address, row.need, row.detail, row.orders, row.characteristics]);
    }
    if (body.deletedIds.length) await client.query("DELETE FROM public.khach_hang WHERE id = ANY($1::uuid[])", [body.deletedIds]);
    await client.query("COMMIT");
    return NextResponse.json({ saved: true });
  } catch {
    if (client) await client.query("ROLLBACK").catch(() => {});
    return NextResponse.json({ error: "Không lưu được vào Supabase. Dữ liệu đang nhập vẫn được giữ; hãy thử lại." }, { status: 500 });
  } finally { client?.release(); }
}
