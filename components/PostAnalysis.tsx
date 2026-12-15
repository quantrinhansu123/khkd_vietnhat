"use client";

import { useState, type FormEvent } from "react";

export default function PostAnalysis() {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  async function analyze(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const content = String(form.get("content") ?? "").trim();
    if (!content) return;
    setBusy(true);
    setError("");
    setResult("");
    try {
      const response = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: "Phân tích các bài viết được cung cấp. Nêu đối tượng, thông điệp, lời kêu gọi hành động, điểm mạnh và điểm cần cải thiện. Nếu có nhiều bài, so sánh cách triển khai. Đề xuất hướng viết phù hợp cho Việt Nhật IPT. Không suy đoán lượt tương tác hoặc hiệu quả nếu thiếu dữ liệu.",
          data: { brand: String(form.get("brand") ?? "").trim(), content },
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không phân tích được bài viết.");
      setResult(data.text || "Chưa nhận được kết quả phân tích.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không phân tích được bài viết.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="phan-tich-bai-viet">
      <h2>Phân tích bài viết</h2>
      <p>Dán nội dung một hoặc nhiều bài viết. Nếu có nhiều bài, tách bằng tiêu đề hoặc dòng trống.</p>
      <form onSubmit={analyze}>
        <p><label>Tên đối thủ hoặc thương hiệu <input name="brand" className="kaizen-input" maxLength={200} /></label></p>
        <p><label>Nội dung bài viết <textarea name="content" className="kaizen-input" rows={6} maxLength={12000} required /></label></p>
        <button type="submit" disabled={busy}>{busy ? "Đang phân tích…" : "Phân tích bài viết"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {result && <div className="tile" style={{ marginTop: 16, whiteSpace: "pre-wrap" }} role="status">{result}</div>}
    </section>
  );
}
