"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import RowActions from "@/components/RowActions";

type Procedure = { id: string; name: string; content: string };
const storageKey = "khkd-detailed-procedures-v1";

export default function ProcessKitPage() {
  const [rows, setRows] = useState<Procedure[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ row?: Procedure; view?: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
      if (!Array.isArray(saved) || !saved.every((row) => row && typeof row.id === "string" && typeof row.name === "string" && typeof row.content === "string")) throw new Error();
      setRows(saved);
      setReady(true);
    } catch { setError("Không thể đọc quy trình đã lưu. Vui lòng tải lại trang."); }
  }, []);

  useEffect(() => {
    if (editor) dialog.current?.showModal();
  }, [editor]);

  function persist(next: Procedure[]) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setRows(next);
      setError("");
      return true;
    } catch {
      setError("Không thể lưu quy trình trên trình duyệt. Vui lòng thử lại.");
      return false;
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !editor || editor.view) return;
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const content = String(fields.get("content") ?? "").trim();
    if (!name || !content) return setError("Vui lòng nhập tên quy trình và nội dung chi tiết.");
    const row = { id: editor.row?.id ?? crypto.randomUUID(), name, content };
    if (persist(editor.row ? rows.map((item) => item.id === row.id ? row : item) : [...rows, row])) dialog.current?.close();
  }

  return (
    <section>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Bộ quy trình chi tiết</h2>
        <button type="button" disabled={!ready} onClick={() => { setError(""); setEditor({}); }}>+ Thêm quy trình</button>
      </div>
      {!editor && error && <p role="alert">{error}</p>}
      <div className="scroll">
        <table className="kaizen-table">
          <thead><tr><th scope="col">Tên quy trình</th><th scope="col">Nội dung chi tiết</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {!rows.length && <tr><td colSpan={3}>{ready ? "Chưa có quy trình. Bấm Thêm quy trình để nhập nội dung chi tiết." : "Đang tải…"}</td></tr>}
            {rows.map((row) => <tr key={row.id}>
              <td>{row.name}</td>
              <td style={{ maxWidth: 800, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{row.content}</td>
              <td><RowActions>
                <button type="button" onClick={() => { setError(""); setEditor({ row, view: true }); }}>Xem</button>
                <button type="button" disabled={!ready} onClick={() => { setError(""); setEditor({ row }); }}>Sửa</button>
                <button type="button" disabled={!ready} onClick={() => {
                  if (window.confirm(`Xóa quy trình “${row.name}”?`)) persist(rows.filter((item) => item.id !== row.id));
                }}>Xóa</button>
              </RowActions></td>
            </tr>)}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="procedure-editor-title" onClose={() => { setEditor(null); setError(""); }}>
        {editor && <form onSubmit={save}>
          <h3 id="procedure-editor-title">{editor.view ? "Xem quy trình" : editor.row ? "Sửa quy trình" : "Thêm quy trình"}</h3>
          <p><label>Tên quy trình <input className="kaizen-input" name="name" defaultValue={editor.row?.name} readOnly={editor.view} required autoFocus /></label></p>
          <p><label>Nội dung chi tiết <textarea className="kaizen-input" name="content" rows={12} defaultValue={editor.row?.content} readOnly={editor.view} required
            placeholder="Nhập mục đích, người phụ trách, các bước thực hiện và kết quả cần đạt…" style={{ resize: "vertical" }} /></label></p>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>{editor.view ? "Đóng" : "Hủy"}</button>
            {!editor.view && <button type="submit">Lưu quy trình</button>}
          </div>
        </form>}
      </dialog>
    </section>
  );
}
