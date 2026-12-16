import { NextRequest, NextResponse } from "next/server";
import { mergeActions, resolveAction, seedActions, type ActionRecord } from "@/lib/actionPlan";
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
    const { rows } = await db.query<ActionRecord>("SELECT * FROM public.action_plan_progress ORDER BY id");
    return NextResponse.json(mergeActions(rows));
  } catch {
    return error("Không tải được tiến độ hành động.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const { id, urgent, important, done, name, owner, time } = await request.json().catch(() => null) ?? {};
  const priority = typeof urgent === "boolean" && typeof important === "boolean";
  const completion = typeof done === "boolean";
  const editing = typeof name === "string" && name.trim().length > 0 && name.length <= 2000
    && typeof owner === "string" && owner.length <= 2000 && typeof time === "string" && time.length <= 200;
  if (typeof id !== "string" || id.length > 200
    || (!priority && !completion && !editing)
    || (!editing && (name !== undefined || owner !== undefined || time !== undefined))
    || (!priority && (urgent !== undefined || important !== undefined))
    || (!completion && done !== undefined)) {
    return error("Dữ liệu hành động không hợp lệ.", 400);
  }
  try {
    const existing = await db.query<ActionRecord>("SELECT * FROM public.action_plan_progress WHERE id = $1", [id]);
    if (existing.rows[0]?.deleted || (!existing.rowCount && !seedActions().some((item) => item.id === id))) return error("Không tìm thấy hành động.", 404);
    const { rows } = await db.query(
      `INSERT INTO public.action_plan_progress AS current (id, urgent, important, done, name, owner, time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO UPDATE SET
         urgent = COALESCE(EXCLUDED.urgent, current.urgent),
         important = COALESCE(EXCLUDED.important, current.important),
         done = COALESCE(EXCLUDED.done, current.done),
         name = COALESCE(EXCLUDED.name, current.name),
         owner = COALESCE(EXCLUDED.owner, current.owner),
         time = COALESCE(EXCLUDED.time, current.time)
       WHERE NOT current.deleted RETURNING *`,
      [id, urgent ?? null, important ?? null, done ?? null, editing ? name.trim() : null, editing ? owner.trim() : null, editing ? time.trim() : null],
    );
    if (!rows.length) return error("Không tìm thấy hành động.", 404);
    return NextResponse.json(resolveAction(rows[0]));
  } catch {
    return error("Không lưu được tiến độ hành động.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const data = await request.json().catch(() => null);
  if (!data || typeof data.name !== "string" || !data.name.trim() || data.name.length > 2000
    || typeof data.owner !== "string" || data.owner.length > 2000 || typeof data.time !== "string" || data.time.length > 200
    || ![data.urgent, data.important, data.done].every((value) => typeof value === "boolean")) return error("Dữ liệu hành động không hợp lệ.", 400);
  try {
    const { rows } = await db.query<ActionRecord>(
      "INSERT INTO public.action_plan_progress (id, name, owner, time, urgent, important, done) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [`custom-${crypto.randomUUID()}`, data.name.trim(), data.owner.trim(), data.time.trim(), data.urgent, data.important, data.done],
    );
    return NextResponse.json(resolveAction(rows[0]), { status: 201 });
  } catch { return error("Không thể thêm hành động.", 500); }
}

export async function DELETE(request: NextRequest) {
  if (!allowed(request)) return error("Yêu cầu không được phép.", 403);
  const { id } = await request.json().catch(() => null) ?? {};
  if (typeof id !== "string" || id.length > 200) return error("Dữ liệu không hợp lệ.", 400);
  try {
    const existing = await db.query("SELECT id FROM public.action_plan_progress WHERE id = $1", [id]);
    if (!existing.rowCount && !seedActions().some((item) => item.id === id)) return error("Không tìm thấy hành động.", 404);
    await db.query("INSERT INTO public.action_plan_progress (id, deleted) VALUES ($1, true) ON CONFLICT (id) DO UPDATE SET deleted = true", [id]);
    return NextResponse.json({ id });
  } catch { return error("Không thể xóa hành động.", 500); }
}
