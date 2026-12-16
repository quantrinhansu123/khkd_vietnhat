"use client";

import RowActions from "@/components/RowActions";
import styles from "./Plans.module.css";
import { useEffect, useRef, useState, type FormEvent } from "react";

const fields = { ten_ke_hoach: "Tên kế hoạch", hang_muc: "Hạng mục", phu_trach: "Phụ trách", trang_thai: "Trạng thái", noi_dung: "Nội dung", thoi_han: "Thời hạn" };
const statuses = ["Chưa bắt đầu","Đang thực hiện","Hoàn thành","Tạm dừng"];
const columns = ["ten_ke_hoach", "hang_muc", "phu_trach", "thoi_han", "trang_thai"] as const;
type Plan = { id: string; muc_tieu: string[]; phu_trach: string[] } & Record<Exclude<keyof typeof fields, "phu_trach">, string | null>;

async function api(payload?: object, path = "/api/ke-hoach") {
  const response = await fetch(path, payload && {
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
  const [newCategory, setNewCategory] = useState(false);
  const [goalCatalog, setGoalCatalog] = useState<string[]>([]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [draftGoals, setDraftGoals] = useState<string[]>([]);
  const [goalText, setGoalText] = useState("");
  const [personnelNames, setPersonnelNames] = useState<string[]>([]);
  const [selectedOwners, setSelectedOwners] = useState<string[]>([]);
  const [personnelError, setPersonnelError] = useState("");
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ row?: Plan; view?: boolean } | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const categories = Array.from(new Set(["Khách hàng", "Vận hành", ...rows.map((row) => row.hang_muc ?? "").filter(Boolean)]));
  const goalOptions = Array.from(new Set([...goalCatalog, ...rows.flatMap((row) => row.muc_tieu ?? []), ...draftGoals, ...selectedGoals]));
  const ownerOptions = Array.from(new Set([...personnelNames, ...(editor?.row?.phu_trach ?? [])]));
  const normalizeGoal = (value: string) => value.trim().replace(/\s+/g, " ");
  function goalName(value: string) {
    const normalized = normalizeGoal(value);
    return goalOptions.find((goal) => goal.toLocaleLowerCase("vi") === normalized.toLocaleLowerCase("vi")) ?? normalized;
  }
  function addGoal() {
    const goal = goalName(goalText);
    if (!goal) return;
    setDraftGoals((previous) => Array.from(new Set([...previous, goal])));
    setSelectedGoals((previous) => Array.from(new Set([...previous, goal])));
    setGoalText("");
  }

  useEffect(() => {
    void Promise.all([api(), api(undefined, "/api/ke-hoach?muc-tieu=1")]).then(([data, goals]) => { setRows(data); setGoalCatalog(goals); setReady(true); })
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (editor) {
      setSelectedGoals(editor.row?.muc_tieu ?? []);
      setSelectedOwners(editor.row?.phu_trach ?? []);
      setDraftGoals([]);
      setGoalText("");
      modal.current?.showModal();
    }
  }, [editor]);

  useEffect(() => {
    function loadPersonnel() {
      try {
        const data: unknown = JSON.parse(localStorage.getItem("khkd-personnel") ?? "[]");
        if (!Array.isArray(data) || !data.every((employee) => employee && typeof employee.name === "string")) throw new Error();
        setPersonnelNames(Array.from(new Set(data.map((employee) => employee.name as string).filter((name) => name.trim()))));
        setPersonnelError("");
      } catch { setPersonnelError("Không thể đọc danh sách nhân sự trên trình duyệt."); }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === "khkd-personnel" || event.key === null) loadPersonnel();
    }
    loadPersonnel();
    window.addEventListener("focus", loadPersonnel);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("focus", loadPersonnel);
      window.removeEventListener("storage", onStorage);
    };
  }, [editor]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || editor?.view) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const enteredCategory = String(values.hang_muc ?? "").trim().replace(/\s+/g, " ");
    values.hang_muc = categories.find((category) => category.toLocaleLowerCase("vi") === enteredCategory.toLocaleLowerCase("vi")) ?? enteredCategory;
    setBusy(true);
    setError("");
    try {
      const objectives = Array.from(new Set([...selectedGoals, ...(goalText.trim() ? [goalName(goalText)] : [])]));
      const row: Plan = await api({ ...values, phu_trach: selectedOwners, muc_tieu: objectives, id: editor?.row?.id });
      setGoalCatalog((previous) => Array.from(new Set([...previous, ...row.muc_tieu])));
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
          <thead><tr>{columns.map((key) => <th key={key} scope="col">{fields[key]}</th>)}<th scope="col">Mục tiêu</th><th scope="col">Thao tác</th></tr></thead>
          <tbody>
            {!rows.length && <tr><td colSpan={columns.length + 2}>{ready ? "Chưa có kế hoạch." : error ? "Không tải được dữ liệu." : "Đang tải…"}</td></tr>}
            {rows.map((row) => (
              <tr key={row.id}>
                {columns.map((key) => <td key={key}>{key === "phu_trach"
                  ? <div className={styles.tags}>{row.phu_trach.length ? row.phu_trach.map((name) => <span key={name} className={styles.tag}>{name}</span>) : "—"}</div>
                  : row[key] || "—"}</td>)}
                <td><div className={styles.tags}>{row.muc_tieu?.length ? row.muc_tieu.map((goal) => <span key={goal} className={styles.tag}>{goal}</span>) : "—"}</div></td>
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
        onClose={() => { setEditor(null); setNewCategory(false); setError(""); }}>
        {editor && (
          <form onSubmit={save}>
            <h3 id="lead-title">{editor.view ? "Xem kế hoạch" : editor.row ? "Sửa kế hoạch" : "Thêm kế hoạch"}</h3>
            <fieldset disabled={editor.view || busy} style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
              {(Object.keys(fields) as (keyof typeof fields)[]).map((key) => {
                if (key === "phu_trach") return (
                  <fieldset key={key} className={styles.goalBox}>
                    <legend>Phụ trách</legend>
                    <div className={styles.tags}>
                      {ownerOptions.map((name) => <label key={name} className={`${styles.tag} ${selectedOwners.includes(name) ? styles.selected : ""}`}>
                        <input type="checkbox" checked={selectedOwners.includes(name)} onChange={(event) => {
                          const checked = event.target.checked;
                          setSelectedOwners((previous) => checked ? [...new Set([...previous, name])] : previous.filter((owner) => owner !== name));
                        }} />
                        <span>{name}</span>
                      </label>)}
                    </div>
                    {personnelError && <span role="alert">{personnelError}</span>}
                    {!personnelError && !personnelNames.length && <span>Chưa có nhân sự. Thêm nhân sự tại mục Nhân sự.</span>}
                  </fieldset>
                );
                const value = editor.row?.[key] ?? "";
                return (
                  <p key={key}><label>{fields[key]}
                    {key === "hang_muc" ? (
                      <>
                        <select className="kaizen-input" name={newCategory ? undefined : key} defaultValue={value}
                          onChange={(event) => setNewCategory(event.currentTarget.selectedIndex === categories.length + 1)}>
                          <option value="">Chọn hạng mục</option>
                          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
                          <option value="__new_category__">+ Thêm hạng mục mới</option>
                        </select>
                        {newCategory && <input className="kaizen-input" name={key} aria-label="Tên hạng mục mới" placeholder="Nhập tên hạng mục mới" maxLength={200} required autoFocus style={{ marginTop: 8 }} />}
                      </>
                    ) : key === "trang_thai" ? (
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
              <fieldset className={styles.goalBox}>
                <legend>Mục tiêu</legend>
                <div className={styles.tags}>
                  {goalOptions.map((goal) => <label key={goal} className={`${styles.tag} ${selectedGoals.includes(goal) ? styles.selected : ""}`}>
                    <input type="checkbox" checked={selectedGoals.includes(goal)} onChange={(event) => {
                      setSelectedGoals((previous) => event.target.checked ? [...previous, goal] : previous.filter((item) => item !== goal));
                    }} />
                    <span>{goal}</span>
                  </label>)}
                  {!goalOptions.length && <span>Chưa có mục tiêu.</span>}
                </div>
                {!editor.view && <div className={styles.goalInput}>
                  <input className="kaizen-input" aria-label="Mục tiêu mới" placeholder="Nhập mục tiêu mới…" maxLength={500} value={goalText}
                    onChange={(event) => setGoalText(event.target.value)} onKeyDown={(event) => {
                      if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); addGoal(); }
                    }} />
                  <button type="button" disabled={!goalText.trim()} onClick={addGoal}>+ Thêm mục tiêu</button>
                </div>}
              </fieldset>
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
