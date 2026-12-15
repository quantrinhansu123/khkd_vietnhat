"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useMemo, useState } from "react";
import type { Customer } from "@/lib/customer";

const STORAGE_KEY = "khkd-customers-v1";
const NEED_SUGGESTIONS = [
  "Xốp nổ",
  "Xốp hơi",
  "Xốp pham",
  "Vật liệu cách nhiệt",
  "Đóng gói hàng",
  "Kho lạnh, nhà xưởng",
];

type TextField = keyof Omit<Customer, "id" | "characteristics">;
const COLUMNS: { key: TextField; label: string }[] = [
  { key: "name", label: "Tên khách" },
  { key: "customerType", label: "Loại khách" },
  { key: "phone", label: "SĐT" },
  { key: "company", label: "Tên công ty" },
  { key: "address", label: "Địa chỉ" },
  { key: "need", label: "Nhu cầu" },
  { key: "detail", label: "Mô tả chi tiết" },
  { key: "orders", label: "Đơn hàng" },
];

function newId() {
  return crypto.randomUUID();
}

function blankRow(): Customer {
  return {
    id: newId(),
    name: "",
    customerType: "",
    phone: "",
    company: "",
    address: "",
    need: "",
    detail: "",
    orders: "",
    characteristics: [],
  };
}

function csvCell(v: string) {
  return `"${v.replace(/"/g, '""')}"`;
}

function CharacteristicPicker({ selected, suggestions, onChange }: {
  selected: string[];
  suggestions: string[];
  onChange: (tags: string[]) => void;
}) {
  const [input, setInput] = useState("");
  const tag = input.trim().normalize("NFC");
  const query = tag.toLowerCase();
  const existing = suggestions.find(option => option.toLowerCase() === query);
  const options = suggestions.filter(option =>
    selected.includes(option) || option.toLowerCase().includes(query));

  function addTag() {
    const value = existing ?? tag;
    if (value && !selected.includes(value)) onChange([...selected, value]);
    setInput("");
  }

  return (
    <div style={{ minWidth: 180 }}>
      <input type="text" aria-label="Tìm hoặc tạo đặc điểm" placeholder="Tìm hoặc tạo tag…"
        maxLength={80} value={input} onChange={event => setInput(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter" && tag) {
            event.preventDefault();
            addTag();
          }
        }} />
      <div style={{ maxHeight: 130, overflowY: "auto" }}>
        {options.map(option => (
          <label key={option} style={{ display: "block" }}>
            <input type="checkbox" checked={selected.includes(option)}
              onChange={event => onChange(event.target.checked
                ? [...selected, option]
                : selected.filter(value => value !== option))} />
            {" "}{option}
          </label>
        ))}
      </div>
      {tag && !existing && <button type="button" onClick={addTag}>Thêm tag “{tag}”</button>}
    </div>
  );
}

export default function CustomerTable() {
  const [rows, setRows] = useState<Customer[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [query, setQuery] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [baseline, setBaseline] = useState<Customer[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("Đang tải dữ liệu từ Supabase…");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const dirty = JSON.stringify(rows) !== JSON.stringify(baseline);
  const characteristicSuggestions = useMemo(() => [...new Set([
    "Giá rẻ", "Freeship", ...baseline.flatMap(row => row.characteristics),
    ...rows.flatMap(row => row.characteristics),
  ])], [baseline, rows]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setError("");
      try {
        const response = await fetch("/api/khach-hang", { cache: "no-store" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        let legacy: Customer[] = [];
        try {
          if (!localStorage.getItem(`${STORAGE_KEY}-imported`)) {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            if (Array.isArray(parsed)) legacy = parsed.filter(r => r && typeof r === "object").map(r => ({
              ...blankRow(), ...Object.fromEntries(COLUMNS.map(c => [c.key, typeof r[c.key] === "string" ? r[c.key] : ""])),
              id: /^[0-9a-f-]{36}$/i.test(r.id || "") ? r.id : newId(),
            }));
          }
        } catch { /* Server data remains available if browser storage is blocked. */ }
        if (cancelled) return;
        const imported = legacy.filter(r => !result.rows.some((saved: Customer) => saved.id === r.id));
        setBaseline(result.rows);
        setRows([...imported, ...result.rows]);
        setLoaded(true);
        setMessage(imported.length ? "Có dữ liệu cũ trong trình duyệt. Bấm Lưu để chuyển lên Supabase." : "Đã tải dữ liệu từ Supabase.");
      } catch (e) {
        if (!cancelled) { setError(e instanceof Error ? e.message : "Không tải được dữ liệu."); setMessage(""); }
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [reload]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    if (rows.some(r => !r.name.trim())) { setError("Vui lòng nhập Tên khách cho tất cả các dòng trước khi lưu."); return; }
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/khach-hang", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rows: rows.filter(r => JSON.stringify(r) !== JSON.stringify(baseline.find(b => b.id === r.id))),
          deletedIds: baseline.filter(b => !rows.some(r => r.id === b.id)).map(b => b.id),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setBaseline(rows);
      setMessage("Đã lưu thành công vào Supabase.");
      try { localStorage.setItem(`${STORAGE_KEY}-imported`, "true"); } catch { /* Optional migration marker. */ }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không lưu được dữ liệu. Hãy thử lại.");
    } finally { setSaving(false); }
  }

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
    return rows.filter((r) =>
      COLUMNS.some((c) => r[c.key].toLowerCase().includes(q)) ||
      r.characteristics.some(tag => tag.toLowerCase().includes(q))
    );
  }, [rows, query]);

  function update<K extends keyof Omit<Customer, "id">>(id: string, key: K, value: Customer[K]) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  }

  function addRow() {
    setQuery("");
    setRows((prev) => [blankRow(), ...prev]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  function exportCsv() {
    const header = [...COLUMNS.map(c => csvCell(c.label)), csvCell("Đặc điểm")].join(",");
    const lines = rows.map(r => [...COLUMNS.map(c => csvCell(r[c.key])), csvCell(r.characteristics.join(", "))].join(","));
    const blob = new Blob(["﻿" + [header, ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "khach-hang.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="khach-hang">
      <h2>Khách hàng</h2>
      <p>
        Sửa trực tiếp trên bảng, sau đó bấm Lưu để lưu thay đổi vào Supabase.
        Thao tác xóa cũng có hiệu lực sau khi bấm Lưu.
      </p>

      <div className="cust-toolbar">
        <button type="button" onClick={addRow} disabled={!loaded || saving}>
          + Thêm khách hàng
        </button>
        <button type="button" onClick={save} disabled={!loaded || saving || !dirty}>
          {saving ? "Đang lưu…" : "Lưu"}
        </button>
        <button type="button" onClick={exportCsv} disabled={rows.length === 0}>
          Xuất CSV
        </button>
        <input
          type="search"
          aria-label="Tìm khách hàng"
          placeholder="Tìm theo tên, loại khách, SĐT, công ty, nhu cầu…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="cust-count">
          {visible.length}/{rows.length} khách
        </span>
      </div>
      <p role="status">{dirty ? "Có thay đổi chưa lưu vào Supabase." : message}</p>
      {error && <p role="alert" style={{ color: "#d65a5a" }}>{error}</p>}
      {!loaded && error && <button type="button" onClick={() => setReload(n => n + 1)}>Thử tải lại</button>}

      {saveError && (
        <p style={{ color: "#d65a5a" }}>
          Không lưu được vào trình duyệt (có thể đang bật chế độ riêng tư hoặc
          chặn lưu trữ). Hãy xuất CSV trước khi đóng trang.
        </p>
      )}

      <datalist id="need-options">
        {NEED_SUGGESTIONS.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>

      <fieldset disabled={!loaded || saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
      <div className="scroll">
        <table className="cust-table">
          <thead>
            <tr>
              <th>#</th>
              {COLUMNS.map((c) => (
                <th key={c.key}>{c.label}</th>
              ))}
              <th>Đặc điểm</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 && (
              <tr>
                <td colSpan={COLUMNS.length + 3}>
                  {!loaded ? "Đang chờ tải dữ liệu từ Supabase…" : rows.length === 0
                    ? "Chưa có khách hàng. Bấm “+ Thêm khách hàng” để nhập khách đầu tiên."
                    : "Không có khách nào khớp từ khóa tìm kiếm."}
                </td>
              </tr>
            )}
            {visible.map((r, i) => (
              <tr key={r.id}>
                <td>{i + 1}</td>
                <td>
                  <input
                    type="text"
                    aria-label="Tên khách"
                    value={r.name}
                    onChange={(e) => update(r.id, "name", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    aria-label="Loại khách"
                    value={r.customerType}
                    onChange={(e) => update(r.id, "customerType", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="tel"
                    aria-label="SĐT"
                    value={r.phone}
                    onChange={(e) => update(r.id, "phone", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    aria-label="Tên công ty"
                    value={r.company}
                    onChange={(e) => update(r.id, "company", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    rows={2}
                    aria-label="Địa chỉ"
                    value={r.address}
                    onChange={(e) => update(r.id, "address", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    list="need-options"
                    aria-label="Nhu cầu"
                    value={r.need}
                    onChange={(e) => update(r.id, "need", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    rows={3}
                    aria-label="Mô tả chi tiết"
                    value={r.detail}
                    onChange={(e) => update(r.id, "detail", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    rows={3}
                    aria-label="Đơn hàng"
                    placeholder="Mã đơn, ngày, giá trị…"
                    value={r.orders}
                    onChange={(e) => update(r.id, "orders", e.target.value)}
                  />
                </td>
                <td>
                  <CharacteristicPicker
                    selected={r.characteristics}
                    suggestions={characteristicSuggestions}
                    onChange={tags => update(r.id, "characteristics", tags)}
                  />
                </td>
                <td>
                  <RowActions>
                    <button
                      type="button"
                      className="cust-del"
                      aria-label="Xóa khách hàng"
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
