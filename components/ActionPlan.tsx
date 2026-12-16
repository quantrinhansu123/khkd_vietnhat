"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import RowActions from "@/components/RowActions";
import { seedActions, type ActionItem as Item } from "@/lib/actionPlan";
export default function ActionPlan() {
  const [items, setItems] = useState(seedActions);
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Item | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/hanh-dong", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        setItems(await response.json());
        setReady(true);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Không tải được tiến độ từ Supabase. Hãy tải lại trang.");
      });
    return () => controller.abort();
  }, []);

  async function save(id: string, patch: { done: boolean } | { urgent: boolean; important: boolean }) {
    if (!ready || saving || !items.some((item) => item.id === id)) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/hanh-dong", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (!response.ok) throw new Error();
      const saved: Item = await response.json();
      setItems((previous) => previous.map((item) => item.id === id ? saved : item));
    } catch {
      setError("Không lưu được tiến độ vào Supabase. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  function open(item?: Item) {
    setError("");
    setDraft(item ? { ...item } : { id: "", name: "", owner: "", time: "", urgent: false, important: false, done: false });
    dialog.current?.showModal();
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || saving || !ready || !draft.name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/hanh-dong", {
        method: draft.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!response.ok) throw new Error();
      const saved: Item = await response.json();
      setItems((previous) => draft.id ? previous.map((item) => item.id === saved.id ? saved : item) : [...previous, saved]);
      dialog.current?.close();
    } catch { setError("Không lưu được hành động. Vui lòng thử lại."); }
    finally { setSaving(false); }
  }

  async function remove(item: Item) {
    if (!ready || saving || !window.confirm(`Xóa hành động “${item.name}”?`)) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/hanh-dong", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: item.id }),
      });
      if (!response.ok) throw new Error();
      setItems((previous) => previous.filter((row) => row.id !== item.id));
    } catch { setError("Không xóa được hành động. Vui lòng thử lại."); }
    finally { setSaving(false); }
  }

  return (
    <section id="plan">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>07 / Kế hoạch hành động</h2>
        <button type="button" disabled={!ready || saving} onClick={() => open()}>+ Thêm hành động</button>
      </div>
      {error && !dialog.current?.open && <p role="alert">{error}</p>}
      {!ready && !error && <p role="status">Đang tải tiến độ…</p>}
      {saving && <p role="status">Đang lưu…</p>}
      <div className="scroll">
        <table className="kaizen-table">
          <thead>
            <tr>
              <th scope="col">STT</th>
              <th scope="col">Công việc</th>
              <th scope="col">Phụ trách</th>
              <th scope="col">Thời gian</th>
              <th scope="col">Gấp</th>
              <th scope="col">Quan trọng</th>
              <th scope="col">Hoàn thành</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {!items.length && <tr><td colSpan={8}>Chưa có hành động. Bấm Thêm hành động để tạo mới.</td></tr>}
            {items.map((item, index) => (
              <tr key={item.id}>
                <td>{index + 1}</td>
                <td>{item.name}</td>
                <td>{item.owner}</td>
                <td>{item.time}</td>
                <td><input type="checkbox" aria-label={`Gấp: ${item.name}`} checked={item.urgent} disabled={!ready || saving}
                  onChange={(event) => void save(item.id, { urgent: event.target.checked, important: item.important })} /></td>
                <td><input type="checkbox" aria-label={`Quan trọng: ${item.name}`} checked={item.important} disabled={!ready || saving}
                  onChange={(event) => void save(item.id, { urgent: item.urgent, important: event.target.checked })} /></td>
                <td><input type="checkbox" aria-label={`Hoàn thành: ${item.name}`} checked={item.done} disabled={!ready || saving}
                  onChange={(event) => void save(item.id, { done: event.target.checked })} /></td>
                <td><RowActions>
                  <button type="button" disabled={!ready || saving} onClick={() => open(item)}>Sửa</button>
                  <button type="button" disabled={!ready || saving} onClick={() => void remove(item)}>Xóa</button>
                </RowActions></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="action-editor-title"
        onCancel={(event) => { if (saving) event.preventDefault(); }} onClose={() => { setDraft(null); setError(""); }}>
        {draft && <form onSubmit={saveDraft}>
          <h3 id="action-editor-title">{draft.id ? "Sửa hành động" : "Thêm hành động"}</h3>
          <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
            <p><label>Công việc <input className="kaizen-input" autoFocus required maxLength={2000} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label></p>
            <p><label>Phụ trách <input className="kaizen-input" maxLength={2000} value={draft.owner} onChange={(event) => setDraft({ ...draft, owner: event.target.value })} /></label></p>
            <p><label>Thời gian <input className="kaizen-input" maxLength={200} value={draft.time} onChange={(event) => setDraft({ ...draft, time: event.target.value })} /></label></p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
              <label><input type="checkbox" checked={draft.urgent} onChange={(event) => setDraft({ ...draft, urgent: event.target.checked })} /> Gấp</label>
              <label><input type="checkbox" checked={draft.important} onChange={(event) => setDraft({ ...draft, important: event.target.checked })} /> Quan trọng</label>
              <label><input type="checkbox" checked={draft.done} onChange={(event) => setDraft({ ...draft, done: event.target.checked })} /> Hoàn thành</label>
            </div>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" disabled={saving} onClick={() => dialog.current?.close()}>Hủy</button>
            <button type="submit" disabled={saving}>{saving ? "Đang lưu…" : "Lưu hành động"}</button>
          </div>
        </form>}
      </dialog>
    </section>
  );
}
