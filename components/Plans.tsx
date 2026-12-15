"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";

const fields = { ten_ke_hoach: "Tên kế hoạch", phu_trach: "Phụ trách", trang_thai: "Trạng thái", noi_dung: "Nội dung", thoi_han: "Thời hạn" };
const statuses = ["Chưa bắt đầu","Đang thực hiện","Hoàn thành","Tạm dừng"];
const columns = ["ten_ke_hoach", "phu_trach", "thoi_han", "trang_thai"] as const;
type Plan = { id: string } & Record<keyof typeof fields, string | null>;

async function api(payload?: object) {
  const response = await fetch("/api/ke-hoach", payload && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}


export default function Plans() {
  const [rows, setRows] = useState<Plan[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ row?: Plan; view?: boolean } | null>(null);
  const modal = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    void api().then((data) => { setRows(data); setReady(true); })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (editor) modal.current?.showModal();
  }, [editor]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || editor?.view) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError("");
    try {
      const row: Plan = await api({ ...values, id: editor?.row?.id });
      setRows((previous) => editor?.row ? previous.map((plan) => plan.id === row.id ? row : plan) : [row, ...previous]);
      modal.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không lưu được kế hoạch.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Plan) {
    if (busy || !window.confirm(`Xóa kế hoạch “${row.ten_ke_hoach}”?`)) return;
    setBusy(true);
    setError("");
    try {
      await api({ id: row.id, remove: true });
      setRows((previous) => previous.filter((plan) => plan.id !== row.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được kế hoạch.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Danh sách Kế hoạch</h2>
      <button type="button" disabled={!ready || busy} onClick={() => { setError(""); setEditor({}); }}>Thêm kế hoạch</button>
      {error && !editor && <p role="alert">{error}</p>}
      <div className="scroll" style={{ marginTop: 16 }}>
        <table className="kaizen-table">
          <thead><tr>{columns.map((key) => <th key={key} scope="col">{fields[key]}</th>)}<th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {!rows.length && <tr><td colSpan={columns.length + 1}>{ready ? "Chưa có kế hoạch." : error ? "Không tải được dữ liệu." : "Đang tải…"}</td></tr>}
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((key) => <td key={key}>{row[key] || "—"}</td>)}
                <td style={{ whiteSpace: "nowrap" }}>
                  <RowActions>
                    <button type="button" disabled={busy} onClick={() => { setError(""); setEditor({ row, view: true }); }}>Xem</button>
                    <button type="button" disabled={busy} onClick={() => { setError(""); setEditor({ row }); }}>Sửa</button>
                    <button type="button" disabled={busy} onClick={() => void remove(row)}>Xóa</button>
                  </RowActions>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={modal} className="cost-detail-modal personnel-dialog" aria-labelledby="lead-title"
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        onClose={() => { setEditor(null); setError(""); }}>
        {editor && (
          <form onSubmit={save}>
            <h3 id="lead-title">{editor.view ? "Xem kế hoạch" : editor.row ? "Sửa kế hoạch" : "Thêm kế hoạch"}</h3>
            <fieldset disabled={editor.view || busy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
              {(Object.keys(fields) as (keyof typeof fields)[]).map((key) => {
                const value = editor.row?.[key] ?? "";
                return (
                  <p key={key}><label>{fields[key]}
                    {key === "trang_thai" ? (
                      <select className="kaizen-input" name={key} defaultValue={value || statuses[0]}>
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    ) : key === "noi_dung" ? (
                      <textarea className="kaizen-input" name={key} defaultValue={value} rows={2} />
                    ) : (
                      <input className="kaizen-input" name={key} required={key === "ten_ke_hoach"} autoFocus={key === "ten_ke_hoach"}
                        type={key === "thoi_han" ? "date" : "text"}
                        defaultValue={value} />
                    )}
                  </label></p>
                );
              })}
            </fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="cost-modal-actions">
              <button type="button" disabled={busy} onClick={() => modal.current?.close()}>{editor.view ? "Đóng" : "Hủy"}</button>
              {!editor.view && <button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu kế hoạch"}</button>}
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}
