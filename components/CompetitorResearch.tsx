"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useMemo, useState } from "react";
import type { Competitor } from "@/lib/competitor";

type FieldKey = Exclude<keyof Competitor, "id">;

const STORAGE_KEY = "khkd-competitors-v1";

const COLUMNS: {
  key: FieldKey;
  label: string;
  kind: "text" | "area" | "date";
  hint?: string;
}[] = [
  { key: "name", label: "Tên đối thủ", kind: "text" },
  { key: "link", label: "Website / Fanpage", kind: "text", hint: "Đường dẫn" },
  { key: "region", label: "Khu vực, địa chỉ", kind: "area", hint: "Nhà máy, kho, miền phục vụ" },
  { key: "products", label: "Sản phẩm chính", kind: "area", hint: "Xốp nổ, xốp hơi, cách nhiệt…" },
  { key: "price", label: "Giá bán, chiết khấu", kind: "area", hint: "Mức giá, chiết khấu theo sản lượng" },
  { key: "strengths", label: "Điểm mạnh", kind: "area" },
  { key: "weaknesses", label: "Điểm yếu", kind: "area" },
  { key: "channels", label: "Kênh bán, quảng cáo", kind: "area", hint: "Sales, đại lý, Zalo, Facebook, sàn TMĐT…" },
  { key: "customers", label: "Khách hàng mục tiêu", kind: "area" },
  { key: "updated", label: "Ngày cập nhật", kind: "date" },
  { key: "note", label: "Ghi chú, nguồn", kind: "area", hint: "Nguồn thông tin, độ tin cậy" },
];

function newId() {
  return `dt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function blankRow(): Competitor {
  const row = { id: newId() } as Competitor;
  for (const c of COLUMNS) row[c.key] = "";
  row.updated = today();
  return row;
}

function csvCell(v: string) {
  return `"${v.replace(/"/g, '""')}"`;
}

export default function CompetitorResearch() {
  const [rows, setRows] = useState<Competitor[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [baseline, setBaseline] = useState<Competitor[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Đang tải dữ liệu từ Supabase…");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [aiText, setAiText] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState("");
  const dirty = JSON.stringify(rows) !== JSON.stringify(baseline);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const response = await fetch("/api/nghien-cuu-doi-thu", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        let legacy: Competitor[] = [];
        try {
          if (!localStorage.getItem(`${STORAGE_KEY}-imported`)) {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (Array.isArray(parsed)) {
              legacy = parsed
                .filter((r) => r && typeof r === "object")
                .map((r) => ({
                  ...blankRow(),
                  ...Object.fromEntries(
                    COLUMNS.map((c) => [c.key, typeof r[c.key] === "string" ? r[c.key] : ""])
                  ),
                  id: typeof r.id === "string" && r.id.trim() ? r.id : newId(),
                }));
            }
          }
        } catch {
          /* Server data remains available if browser storage is blocked. */
        }
        if (cancelled) return;
        const imported = legacy.filter((r) => !result.rows.some((saved: Competitor) => saved.id === r.id));
        setBaseline(result.rows);
        setRows([...imported, ...result.rows]);
        setLoaded(true);
        setMessage(
          imported.length
            ? "Có dữ liệu cũ trong trình duyệt. Bấm Lưu để chuyển lên Supabase."
            : "Đã tải dữ liệu từ Supabase."
        );
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Không tải được dữ liệu.");
          setMessage("");
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [rows, loaded]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => COLUMNS.some((c) => (r[c.key] ?? "").toLowerCase().includes(q)));
  }, [rows, query]);

  function update(id: string, key: FieldKey, value: string) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, [key]: value, ...(key !== "updated" ? { updated: today() } : {}) }
          : r
      )
    );
  }

  function addRow() {
    setQuery("");
    setRows((prev) => [blankRow(), ...prev]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  async function save() {
    if (rows.some((r) => !r.name.trim())) {
      setError("Vui lòng nhập Tên đối thủ cho tất cả các dòng trước khi lưu.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/nghien-cuu-doi-thu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: rows.filter(
            (r) => JSON.stringify(r) !== JSON.stringify(baseline.find((b) => b.id === r.id))
          ),
          deletedIds: baseline.filter((b) => !rows.some((r) => r.id === b.id)).map((b) => b.id),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setBaseline(rows);
      setMessage("Đã lưu thành công vào Supabase.");
      try {
        localStorage.setItem(`${STORAGE_KEY}-imported`, "true");
      } catch {
        /* Optional migration marker. */
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được dữ liệu. Hãy thử lại.");
    } finally {
      setSaving(false);
    }
  }

  async function analyzeWithAi() {
    const filled = rows.filter((r) => r.name.trim());
    if (filled.length === 0) {
      setAiError("Hãy nhập ít nhất một đối thủ có tên trước khi phân tích.");
      return;
    }
    setAiBusy(true);
    setAiError("");
    setAiText("");
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task:
            "Tóm tắt từng đối thủ trong 2–3 dòng, so sánh điểm mạnh và điểm yếu của họ, rồi đề xuất 3 hành động cụ thể để công ty cạnh tranh hiệu quả hơn. Nếu thiếu dữ liệu quan trọng, liệt kê cần bổ sung gì.",
          data: filled.map((r) =>
            Object.fromEntries(COLUMNS.map((c) => [c.label, r[c.key] ?? ""]))
          ),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Không gọi được AI");
      setAiText(json.text || "AI không trả về nội dung.");
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Không gọi được AI");
    } finally {
      setAiBusy(false);
    }
  }

  function exportCsv() {
    const header = COLUMNS.map((c) => csvCell(c.label)).join(",");
    const lines = rows.map((r) => COLUMNS.map((c) => csvCell(r[c.key] ?? "")).join(","));
    const blob = new Blob(["﻿" + [header, ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doi-thu.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="nghien-cuu-doi-thu">
      <h2>Nghiên cứu đối thủ</h2>
      <p>
        Hồ sơ từng đối thủ: sản phẩm, giá, điểm mạnh yếu, kênh bán và khách mục tiêu. Ngày cập nhật
        tự đổi khi bạn sửa một dòng. Sửa trên bảng rồi bấm Lưu để lưu vào Supabase. Chấm điểm so
        sánh nằm ở tab Phân tích đối thủ.
      </p>

      <div className="cust-toolbar">
        <button type="button" onClick={addRow} disabled={!loaded || saving}>
          + Thêm đối thủ
        </button>
        <button type="button" onClick={save} disabled={!loaded || saving || !dirty}>
          {saving ? "Đang lưu…" : "Lưu"}
        </button>
        <button type="button" onClick={exportCsv} disabled={rows.length === 0}>
          Xuất CSV
        </button>
        <button type="button" onClick={analyzeWithAi} disabled={aiBusy || rows.length === 0}>
          {aiBusy ? "AI đang phân tích…" : "Phân tích bằng AI"}
        </button>
        <input
          type="search"
          aria-label="Tìm đối thủ"
          placeholder="Tìm theo tên, sản phẩm, khu vực, điểm mạnh…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="cust-count">
          {visible.length}/{rows.length} đối thủ
        </span>
      </div>
      <p role="status">{dirty ? "Có thay đổi chưa lưu vào Supabase." : message}</p>
      {error && (
        <p role="alert" style={{ color: "#d65a5a" }}>
          {error}
        </p>
      )}
      {!loaded && error && (
        <button type="button" onClick={() => setReload((n) => n + 1)}>
          Thử tải lại
        </button>
      )}

      {saveError && (
        <p style={{ color: "#d65a5a" }}>
          Không lưu được vào trình duyệt (có thể đang bật chế độ riêng tư hoặc chặn lưu trữ). Hãy
          xuất CSV trước khi đóng trang.
        </p>
      )}

      {aiError && <p style={{ color: "#d65a5a" }}>{aiError}</p>}
      {aiText && (
        <div className="tile" style={{ marginBottom: 16, whiteSpace: "pre-wrap" }}>
          <h3>Phân tích của AI</h3>
          {aiText}
          <p className="temple-note">
            Kết quả do AI tạo từ dữ liệu bạn nhập, cần kiểm tra lại trước khi dùng. Dữ liệu các dòng
            có tên được gửi tới OpenAI để xử lý.
          </p>
        </div>
      )}

      <fieldset disabled={!loaded || saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="scroll">
          <table className="cust-table comp-table">
            <thead>
              <tr>
                <th>#</th>
                {COLUMNS.map((c) => (
                  <th key={c.key}>{c.label}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr>
                  <td colSpan={COLUMNS.length + 2}>
                    {!loaded
                      ? "Đang chờ tải dữ liệu từ Supabase…"
                      : rows.length === 0
                        ? "Chưa có đối thủ nào. Bấm “+ Thêm đối thủ” để tạo hồ sơ đầu tiên."
                        : "Không có đối thủ nào khớp từ khóa tìm kiếm."}
                  </td>
                </tr>
              )}
              {visible.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  {COLUMNS.map((c) => (
                    <td key={c.key}>
                      {c.kind === "area" ? (
                        <textarea
                          rows={3}
                          aria-label={c.label}
                          placeholder={c.hint}
                          value={r[c.key] ?? ""}
                          onChange={(e) => update(r.id, c.key, e.target.value)}
                        />
                      ) : c.kind === "date" ? (
                        <input
                          type="date"
                          aria-label={c.label}
                          value={r[c.key] ?? ""}
                          onChange={(e) => update(r.id, c.key, e.target.value)}
                        />
                      ) : (
                        <input
                          type="text"
                          aria-label={c.label}
                          placeholder={c.hint}
                          value={r[c.key] ?? ""}
                          onChange={(e) => update(r.id, c.key, e.target.value)}
                        />
                      )}
                    </td>
                  ))}
                  <td>
                    <RowActions>
                      <button
                        type="button"
                        className="cust-del"
                        aria-label="Xóa đối thủ"
                        onClick={() => removeRow(r.id)}
                      >
                        Xóa
                      </button>
                    </RowActions>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </fieldset>
    </section>
  );
}
