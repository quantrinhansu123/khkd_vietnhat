"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { digitalQuarters } from "@/lib/data";

type Target = { id: string; ten: string; ky: "month" | "quarter"; gia_tri: number[] };

async function request(body?: object) {
  const response = await fetch("/api/chi-tieu-2027", body && {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

export default function OverviewTargets() {
  const [monthly, setMonthly] = useState(false);
  const [targets, setTargets] = useState<Target[]>([]);
  const [editor, setEditor] = useState<{ row?: Target; readOnly?: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const headers = monthly
    ? Array.from({ length: 12 }, (_, index) => `Tháng ${index + 1}`)
    : digitalQuarters.headers;
  const period = monthly ? "month" : "quarter";
  const rows = targets.filter((target) => target.ky === period);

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
        ky: period,
        gia_tri: headers.map((_, index) => Number(form.get(`value-${index}`))),
      });
      setTargets((previous) => editor?.row
        ? previous.map((row) => row.id === updated.id ? updated : row)
        : [...previous, updated]);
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
    <div style={{ marginTop: 24 }}>
      <h3>Chỉ tiêu chi tiết 2027</h3>
      <label>
        Xem chỉ tiêu{" "}
        <select className="kaizen-select" value={monthly ? "month" : "quarter"}
          onChange={(event) => setMonthly(event.target.value === "month")}>
          <option value="quarter">Theo quý</option>
          <option value="month">Theo tháng</option>
        </select>
      </label>
      {" "}<button type="button" disabled={!ready || busy} onClick={() => open()}>Thêm chỉ tiêu</button>
      {!editor && error && <p role="alert">{error}</p>}
      <div className="scroll" style={{ marginTop: 12 }}>
        <table className="kaizen-table" aria-label={monthly ? "Chỉ tiêu theo tháng" : "Chỉ tiêu theo quý"}>
          <thead>
            <tr>
              <th scope="col">Chỉ tiêu</th>
              {headers.map((period) => <th scope="col" key={period}>{period}</th>)}
              <th scope="col">Cả năm</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {!rows.length && <tr><td colSpan={headers.length + 3}>{ready ? "Chưa có chỉ tiêu." : error || "Đang tải…"}</td></tr>}
            {rows.map((row) => (
              <tr key={row.id}>
                <th scope="row">{row.ten}</th>
                {row.gia_tri.map((value, index) => <td key={headers[index]}>{value.toLocaleString("vi-VN")}</td>)}
                <td><strong>{row.gia_tri.reduce((sum, value) => sum + value, 0).toLocaleString("vi-VN")}</strong></td>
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
          <h3 id="target-title">{editor.readOnly ? "Xem chỉ tiêu" : editor.row ? "Sửa chỉ tiêu" : "Thêm chỉ tiêu"} {monthly ? "theo tháng" : "theo quý"}</h3>
          <fieldset disabled={busy || editor.readOnly} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
            <p><label>Tên chỉ tiêu <input className="kaizen-input" name="ten" defaultValue={editor.row?.ten} required autoFocus /></label></p>
            {headers.map((label, index) => (
              <p key={label}><label>{label} <input className="kaizen-input" name={`value-${index}`}
                type="number" step="any" defaultValue={editor.row?.gia_tri[index] ?? 0} required /></label></p>
            ))}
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
