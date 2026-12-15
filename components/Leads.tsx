"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";

const fields = {
  ho_ten: "Họ và tên", so_dien_thoai: "Điện thoại", email: "Email",
  ten_cong_ty: "Công ty", nguon: "Nguồn", nhu_cau: "Nhu cầu",
  nguoi_phu_trach: "Người phụ trách", trang_thai: "Trạng thái",
  hen_lien_he_lai: "Hẹn liên hệ lại", ghi_chu: "Ghi chú",
};
const statuses = ["Mới", "Đã liên hệ", "Đang tư vấn", "Đang theo dõi", "Không phù hợp"];
const columns = ["ho_ten", "so_dien_thoai", "ten_cong_ty", "nguon", "trang_thai"] as const;
type Lead = { id: string } & Record<keyof typeof fields, string | null>;

async function api(payload?: object) {
  const response = await fetch("/api/lead", payload && {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data;
}

function localDateTime(value: string) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function Leads() {
  const [rows, setRows] = useState<Lead[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ row?: Lead; view?: boolean } | null>(null);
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
    const appointment = values.hen_lien_he_lai;
    if (typeof appointment === "string" && appointment) values.hen_lien_he_lai = new Date(appointment).toISOString();
    setBusy(true);
    setError("");
    try {
      const row: Lead = await api({ ...values, id: editor?.row?.id });
      setRows((previous) => editor?.row ? previous.map((lead) => lead.id === row.id ? row : lead) : [row, ...previous]);
      modal.current?.close();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không lưu được lead.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(row: Lead) {
    if (busy || !window.confirm(`Xóa lead “${row.ho_ten}”?`)) return;
    setBusy(true);
    setError("");
    try {
      await api({ id: row.id, remove: true });
      setRows((previous) => previous.filter((lead) => lead.id !== row.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Không xóa được lead.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Danh sách Lead</h2>
      <button type="button" disabled={!ready || busy} onClick={() => { setError(""); setEditor({}); }}>Thêm lead</button>
      {error && !editor && <p role="alert">{error}</p>}
      <div className="scroll" style={{ marginTop: 16 }}>
        <table className="kaizen-table">
          <thead><tr>{columns.map((key) => <th key={key} scope="col">{fields[key]}</th>)}<th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {!rows.length && <tr><td colSpan={columns.length + 1}>{ready ? "Chưa có lead." : error ? "Không tải được dữ liệu." : "Đang tải…"}</td></tr>}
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
            <h3 id="lead-title">{editor.view ? "Xem lead" : editor.row ? "Sửa lead" : "Thêm lead"}</h3>
            <fieldset disabled={editor.view || busy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
              {(Object.keys(fields) as (keyof typeof fields)[]).map((key) => {
                const value = editor.row?.[key] ?? "";
                return (
                  <p key={key}><label>{fields[key]}
                    {key === "trang_thai" ? (
                      <select className="kaizen-input" name={key} defaultValue={value || statuses[0]}>
                        {statuses.map((status) => <option key={status}>{status}</option>)}
                      </select>
                    ) : key === "nhu_cau" || key === "ghi_chu" ? (
                      <textarea className="kaizen-input" name={key} defaultValue={value} rows={2} />
                    ) : (
                      <input className="kaizen-input" name={key} required={key === "ho_ten"} autoFocus={key === "ho_ten"}
                        type={key === "hen_lien_he_lai" ? "datetime-local" : key === "email" ? "email" : key === "so_dien_thoai" ? "tel" : "text"}
                        defaultValue={key === "hen_lien_he_lai" && value ? localDateTime(value) : value} />
                    )}
                  </label></p>
                );
              })}
            </fieldset>
            {error && <p role="alert">{error}</p>}
            <div className="cost-modal-actions">
              <button type="button" disabled={busy} onClick={() => modal.current?.close()}>{editor.view ? "Đóng" : "Hủy"}</button>
              {!editor.view && <button type="submit" disabled={busy}>{busy ? "Đang lưu…" : "Lưu lead"}</button>}
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}
