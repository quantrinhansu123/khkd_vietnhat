"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { digitalQuarters } from "@/lib/data";

const categories = { quantity: "Theo số lượng", sales: "Theo doanh số" } as const;
type Category = keyof typeof categories;
type Target = { id: string; ten: string; nhom: Category; gia_tri: number[] };
const monthHeaders = Array.from({ length: 12 }, (_, index) => `Tháng ${index + 1}`);
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const formatNumber = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 20 });
const annualRevenueGoal = 30_000_000_000;
const revenuePercent = new Intl.NumberFormat("vi-VN", { style: "percent", maximumFractionDigits: 2 });

function TargetValue({ value, sales, total = false }: { value: number; sales: boolean; total?: boolean }) {
  const display = formatNumber(value);
  return (
    <>
      {total ? <strong>{display}</strong> : display}
      {sales && <small className="overview-target-percent">{revenuePercent.format(value / annualRevenueGoal)} của 30 tỷ</small>}
    </>
  );
}

function formatInput(input: HTMLInputElement) {
  const raw = input.value.trim().replaceAll(".", "");
  if (!/^-?\d+(?:,\d+)?$/.test(raw)) return;
  const sign = raw.startsWith("-") ? "-" : "";
  const [whole, decimal] = raw.replace(/^-/, "").split(",");
  const grouped = whole.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  input.value = sign + grouped + (decimal ? `,${decimal}` : "");
}

async function request(body?: object) {
  const response = await fetch("/api/chi-tieu-2027", body && {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export default function OverviewTargets() {
  const [category, setCategory] = useState<Category>("quantity");
  const [monthly, setMonthly] = useState(false);
  const [monthQuarter, setMonthQuarter] = useState(0);
  const [targets, setTargets] = useState<Target[]>([]);
  const [editor, setEditor] = useState<{ row?: Target; readOnly?: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const firstMonth = monthQuarter * 3;
  const headers = monthly ? monthHeaders.slice(firstMonth, firstMonth + 3) : digitalQuarters.headers;
  const visibleTargets = targets.filter((target) => target.nhom === category);

  useEffect(() => {
    void request().then((data) => { setTargets(data); setReady(true); })
      .catch(() => setError("Không tải được chỉ tiêu từ Supabase."));
  }, []);

  useEffect(() => {
    if (editor) dialog.current?.showModal();
  }, [editor]);

  function open(row?: Target, readOnly = false) {
    setError("");
    setEditor({ row, readOnly });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || editor?.readOnly) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const updated: Target = await request({
        id: editor?.row?.id,
        ten: form.get("ten"),
        nhom: form.get("nhom"),
        gia_tri: monthHeaders.map((_, index) =>
          Number(String(form.get(`value-${index}`) ?? "").replaceAll(".", "").replace(",", "."))
        ),
      });
      setTargets((previous) => editor?.row
        ? previous.map((row) => row.id === updated.id ? updated : row)
        : [...previous, updated]);
      setCategory(updated.nhom);
      dialog.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không lưu được chỉ tiêu.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Target) {
    if (busy || !window.confirm(`Xóa chỉ tiêu “${row.ten}”?`)) return;
    setBusy(true);
    setError("");
    try {
      await request({ id: row.id, remove: true });
      setTargets((previous) => previous.filter((target) => target.id !== row.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được chỉ tiêu.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h3 className="overview-detail-title">Chỉ tiêu chi tiết 2027</h3>
      <div className="overview-table-toolbar">
      <div className="cost-period-switch" role="group" aria-label="Nhóm chỉ tiêu">
        {(Object.keys(categories) as Category[]).map((key) => (
          <button type="button" key={key} aria-pressed={key === category} onClick={() => setCategory(key)}>
            {categories[key]}
          </button>
        ))}
      </div>
        <select className="kaizen-select" aria-label="Xem chỉ tiêu theo" value={monthly ? "month" : "quarter"}
          onChange={(event) => setMonthly(event.target.value === "month")}>
          <option value="quarter">Theo quý</option>
          <option value="month">Theo tháng</option>
        </select>
      {monthly && (
        <select className="kaizen-select" aria-label="Quý hiển thị" value={monthQuarter} onChange={(event) => setMonthQuarter(Number(event.target.value))}>
          {digitalQuarters.headers.map((label, index) => <option key={label} value={index}>{label}</option>)}
        </select>
      )}
        <button type="button" disabled={!ready || busy} onClick={() => open()}>+ Thêm chỉ tiêu</button>
      </div>
      {!editor && error && <p role="alert">{error}</p>}
      <div className="scroll overview-table-wrap">
        <table className="kaizen-table" aria-label={monthly ? "Chỉ tiêu theo tháng" : "Chỉ tiêu theo quý"}>
          <thead>
            <tr>
              <th scope="col">Chỉ tiêu</th>
              {headers.map((period) => <th scope="col" key={period}>{period}</th>)}
              {monthly && <th scope="col">Tổng quý</th>}
              <th scope="col">Cả năm</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {!visibleTargets.length && <tr><td colSpan={headers.length + (monthly ? 4 : 3)}>{ready ? "Chưa có chỉ tiêu trong nhóm này." : error || "Đang tải…"}</td></tr>}
            {visibleTargets.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.ten}</th>
                {headers.map((label, index) => <td key={label}><TargetValue sales={row.nhom === "sales"} value={monthly
                  ? row.gia_tri[firstMonth + index] ?? 0
                  : sum(row.gia_tri.slice(index * 3, index * 3 + 3))} /></td>)}
                {monthly && <td><TargetValue sales={row.nhom === "sales"} total value={sum(row.gia_tri.slice(firstMonth, firstMonth + 3))} /></td>}
                <td><TargetValue sales={row.nhom === "sales"} total value={sum(row.gia_tri)} /></td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <RowActions>
                    <button type="button" disabled={busy} onClick={() => open(row, true)}>Xem</button>
                    <button type="button" disabled={busy} onClick={() => open(row)}>Sửa</button>
                    <button type="button" disabled={busy} onClick={() => void remove(row)}>Xóa</button>
                  </RowActions>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="target-title"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClose={() => { setEditor(null); setError(""); }}>
        {editor && <form onSubmit={save}>
          <h3 id="target-title">{editor.readOnly ? "Xem chỉ tiêu" : editor.row ? "Sửa chỉ tiêu" : "Thêm chỉ tiêu"} theo tháng</h3>
          <fieldset disabled={busy || editor.readOnly} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            <p><label>Tên chỉ tiêu <input className="kaizen-input" name="ten" defaultValue={editor.row?.ten} required autoFocus /></label></p>
            <p><label>Nhóm chỉ tiêu <select className="kaizen-select" name="nhom" defaultValue={editor.row?.nhom ?? category}>
              {(Object.keys(categories) as Category[]).map((key) => <option key={key} value={key}>{categories[key]}</option>)}
            </select></label></p>
            <div className="target-month-fields">
              {monthHeaders.map((label, index) => (
                <label key={label}>
                  <span>{label}</span>
                  <input className="kaizen-input" name={`value-${index}`} type="text" inputMode="decimal"
                    defaultValue={formatNumber(editor.row?.gia_tri[index] ?? 0)}
                    onMouseDown={(event) => {
                      const input = event.currentTarget;
                      if (editor.readOnly || event.button !== 0 || document.activeElement === input) return;
                      event.preventDefault();
                      input.focus();
                      input.select();
                    }}
                    onFocus={(event) => {
                      if (editor.readOnly) return;
                      const input = event.currentTarget;
                      input.value = input.value.replaceAll(".", "");
                      input.select();
                    }}
                    onBlur={(event) => formatInput(event.currentTarget)} required />
                </label>
              ))}
            </div>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" disabled={busy} onClick={() => dialog.current?.close()}>{editor.readOnly ? "Đóng" : "Hủy"}</button>
            {!editor.readOnly && <button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu chỉ tiêu"}</button>}
          </div>
        </form>}
      </dialog>
    </div>
  );
}
