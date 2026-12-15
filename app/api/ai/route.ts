import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_INPUT_CHARS = 20000;

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chưa cấu hình OPENAI_API_KEY trong .env.local" },
      { status: 500 }
    );
  }

  let body: { task?: string; data?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ" }, { status: 400 });
  }

  const task = String(body.task ?? "").slice(0, 2000);
  const data = JSON.stringify(body.data ?? "", null, 2);
  if (!task) {
    return NextResponse.json({ error: "Thiếu yêu cầu (task)" }, { status: 400 });
  }
  if (data.length > MAX_INPUT_CHARS) {
    return NextResponse.json(
      { error: "Dữ liệu quá dài, hãy lọc bớt rồi thử lại" },
      { status: 413 }
    );
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "Bạn là chuyên gia phân tích kinh doanh cho công ty sản xuất và phân phối xốp, vật liệu cách nhiệt và bao bì tại Việt Nam (biên lợi nhuận gộp 4–10%). Trả lời bằng tiếng Việt, ngắn gọn, có cấu trúc. Chỉ dùng thông tin trong dữ liệu được cung cấp; thiếu thông tin thì nói rõ là thiếu, không bịa số liệu.",
        },
        { role: "user", content: `${task}\n\nDỮ LIỆU:\n${data}` },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    return NextResponse.json(
      { error: `OpenAI trả lỗi ${res.status}`, detail: detail.slice(0, 300) },
      { status: 502 }
    );
  }

  const json = await res.json();
  const text: string = json?.choices?.[0]?.message?.content ?? "";
  return NextResponse.json({ text });
}
