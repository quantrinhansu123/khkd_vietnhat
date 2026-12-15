import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import type { Competitor } from "@/lib/competitor";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function allowed(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false;
  const origin = request.headers.get("origin");
  return !origin || origin === `http://${host}` || origin === `https://${host}`;
}

export async function GET(request: NextRequest) {
  if (!allowed(request)) {
    return NextResponse.json({ error: "Chỉ hỗ trợ truy cập trên máy cục bộ." }, { status: 403 });
  }
  try {
    const result = await db.query(`SELECT id,
      ten_doi_thu AS name,
      website_fanpage AS link,
      khu_vuc_dia_chi AS region,
      san_pham_chinh AS products,
      gia_ban_chiet_khau AS price,
      diem_manh AS strengths,
      diem_yeu AS weaknesses,
      kenh_ban_quang_cao AS channels,
      khach_hang_muc_tieu AS customers,
      COALESCE(to_char(ngay_cap_nhat, 'YYYY-MM-DD'), '') AS updated,
      ghi_chu_nguon AS note
      FROM public.nghien_cuu_doi_thu
      ORDER BY updated_at DESC, id`);
    return NextResponse.json({ rows: result.rows });
  } catch {
    return NextResponse.json({ error: "Không tải được nghiên cứu đối thủ từ Supabase. Hãy thử lại." }, { status: 500 });
  }
}

const fields = [
  "name", "link", "region", "products", "price",
  "strengths", "weaknesses", "channels", "customers", "updated", "note",
] as const;

export async function POST(request: NextRequest) {
  if (!allowed(request)) {
    return NextResponse.json({ error: "Yêu cầu không được phép." }, { status: 403 });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  if (
    !body ||
    !Array.isArray(body.rows) ||
    !Array.isArray(body.deletedIds) ||
    body.rows.length > 5000 ||
    body.deletedIds.length > 5000 ||
    !body.rows.every(
      (r: Competitor) =>
        r &&
        typeof r.id === "string" &&
        r.id.trim() &&
        r.id.length <= 80 &&
        fields.every((k) => typeof r[k] === "string" && r[k].length <= 50000) &&
        r.name.trim()
    ) ||
    !body.deletedIds.every((id: unknown) => typeof id === "string" && id.trim() && id.length <= 80)
  ) {
    return NextResponse.json(
      { error: "Tên đối thủ là bắt buộc; dữ liệu nghiên cứu đối thủ phải hợp lệ." },
      { status: 400 }
    );
  }

  let client;
  try {
    client = await db.connect();
    await client.query("BEGIN");
    for (const row of body.rows as Competitor[]) {
      await client.query(
        `INSERT INTO public.nghien_cuu_doi_thu
          (id, ten_doi_thu, website_fanpage, khu_vuc_dia_chi, san_pham_chinh, gia_ban_chiet_khau,
           diem_manh, diem_yeu, kenh_ban_quang_cao, khach_hang_muc_tieu, ngay_cap_nhat, ghi_chu_nguon)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, NULLIF($11,'')::date, $12)
         ON CONFLICT (id) DO UPDATE SET
           ten_doi_thu=EXCLUDED.ten_doi_thu,
           website_fanpage=EXCLUDED.website_fanpage,
           khu_vuc_dia_chi=EXCLUDED.khu_vuc_dia_chi,
           san_pham_chinh=EXCLUDED.san_pham_chinh,
           gia_ban_chiet_khau=EXCLUDED.gia_ban_chiet_khau,
           diem_manh=EXCLUDED.diem_manh,
           diem_yeu=EXCLUDED.diem_yeu,
           kenh_ban_quang_cao=EXCLUDED.kenh_ban_quang_cao,
           khach_hang_muc_tieu=EXCLUDED.khach_hang_muc_tieu,
           ngay_cap_nhat=EXCLUDED.ngay_cap_nhat,
           ghi_chu_nguon=EXCLUDED.ghi_chu_nguon`,
        [
          row.id,
          row.name.trim(),
          row.link,
          row.region,
          row.products,
          row.price,
          row.strengths,
          row.weaknesses,
          row.channels,
          row.customers,
          row.updated,
          row.note,
        ]
      );
    }
    if (body.deletedIds.length) {
      await client.query("DELETE FROM public.nghien_cuu_doi_thu WHERE id = ANY($1::text[])", [
        body.deletedIds,
      ]);
    }
    await client.query("COMMIT");
    return NextResponse.json({ saved: true });
  } catch {
    if (client) await client.query("ROLLBACK").catch(() => {});
    return NextResponse.json(
      { error: "Không lưu được vào Supabase. Dữ liệu đang nhập vẫn được giữ; hãy thử lại." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
