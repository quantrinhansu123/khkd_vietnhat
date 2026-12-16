"use client";

import RowActions from "@/components/RowActions";
import styles from "./DeptTasks.module.css";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  departments,
  deptTaskStatuses,
  deptTasksSeed,
  type DeptTask,
  type DeptTaskStatus,
} from "@/lib/data";

const priorities = [
  { value: "low", label: "Thấp" },
  { value: "medium", label: "Trung bình" },
  { value: "high", label: "Cao" },
  { value: "urgent", label: "Khẩn cấp" },
] as const;
type Priority = (typeof priorities)[number]["value"];
type Row = DeptTask & { id: string; ownerIds: string[]; priority: Priority | "" };
type Employee = { id: string; name: string; role: string };
const personnelStorageKey = "khkd-personnel";

function newId() {
  return `dp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function deptColor(name: string) {
  return departments.find((d) => d.name === name)?.color ?? "#64748b";
}

export default function DeptTasks() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Row | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [personnelReady, setPersonnelReady] = useState(false);
  const [personnelError, setPersonnelError] = useState("");

  useEffect(() => {
    function loadPersonnel() {
      try {
        const stored = localStorage.getItem(personnelStorageKey);
        const parsed: unknown = stored ? JSON.parse(stored) : [];
        if (!Array.isArray(parsed) || !parsed.every((employee) =>
          employee && typeof employee.id === "string" &&
          typeof employee.name === "string" && typeof employee.role === "string"
        )) throw new Error("Invalid personnel");
        setEmployees(parsed);
        setPersonnelError("");
        setPersonnelReady(true);
      } catch {
        setPersonnelReady(false);
        setPersonnelError("Không thể đọc danh sách nhân sự trên trình duyệt.");
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === personnelStorageKey || event.key === null) loadPersonnel();
    }
    loadPersonnel();
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", loadPersonnel);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", loadPersonnel);
    };
  }, []);

  const [rows, setRows] = useState<Row[]>(() =>
    deptTasksSeed.map((t) => ({ ...t, id: newId(), ownerIds: [], priority: "" }))
  );
  const [filterDept, setFilterDept] = useState("Tất cả");
  const [filterStatus, setFilterStatus] = useState("Tất cả");

  const deptNames = useMemo(() => {
    const fromData = new Set(rows.map((r) => r.dept));
    const known = departments.map((d) => d.name);
    const extra = Array.from(fromData).filter((n) => !known.includes(n as never));
    return [...known, ...extra];
  }, [rows]);

  const visible = useMemo(
    () =>
      rows.filter((r) => {
        const okD = filterDept === "Tất cả" || r.dept === filterDept;
        const okS = filterStatus === "Tất cả" || r.status === filterStatus;
        return okD && okS;
      }),
    [rows, filterDept, filterStatus]
  );

  const stats = useMemo(() => {
    return deptNames.map((name) => {
      const list = rows.filter((r) => r.dept === name);
      const done = list.filter((r) => r.status === "Hoàn thành").length;
      return { name, total: list.length, done };
    }).filter((s) => s.total > 0);
  }, [rows, deptNames]);

  function openEditor(row: Row, adding = false) {
    setDraft({ ...row, ownerIds: [...row.ownerIds] });
    setIsNew(adding);
    dialog.current?.showModal();
  }

  function updateDraft<K extends keyof Row>(key: K, value: Row[K]) {
    setDraft((previous) => previous ? { ...previous, [key]: value } : previous);
  }

  function addRow() {
    openEditor({ id: newId(), name: "", dept: filterDept === "Tất cả" ? "Kinh doanh" : filterDept,
      owner: "", ownerIds: [], priority: "", time: "T1–12", status: "Chưa làm", note: "" }, true);
  }

  return (
    <section id="dept-tasks">
      <h2>10 / Các công việc của phòng</h2>
      <p>
        Phân việc theo phòng ban: lọc, theo dõi trạng thái, thêm hoặc xóa công
        việc từng phòng.
      </p>

      {personnelError && <p role="alert">{personnelError}</p>}
      {personnelReady && employees.length === 0 && (
        <p>Chưa có nhân sự. <a href="/nhan-su">Thêm nhân sự</a> để chọn người phụ trách.</p>
      )}

      <div className="dept-cards">
        {stats.map((s) => (
          <button
            type="button"
            key={s.name}
            className={`dept-card${filterDept === s.name ? " active" : ""}`}
            style={{ borderTopColor: deptColor(s.name) }}
            onClick={() =>
              setFilterDept((prev) => (prev === s.name ? "Tất cả" : s.name))
            }
          >
            <b style={{ color: deptColor(s.name) }}>{s.name}</b>
            <span>
              {s.done}/{s.total} hoàn thành
            </span>
          </button>
        ))}
      </div>

      <div className="dept-toolbar">
        <label>
          Phòng
          <select
            className="kaizen-select"
            value={filterDept}
            onChange={(e) => setFilterDept(e.target.value)}
          >
            <option value="Tất cả">Tất cả</option>
            {deptNames.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label>
          Trạng thái
          <select
            className="kaizen-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="Tất cả">Tất cả</option>
            {deptTaskStatuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={addRow}>
          + Thêm công việc
        </button>
      </div>

      <div className="scroll">
        <table className="kaizen-table dept-table">
          <thead>
            <tr>
              <th>Công việc</th>
              <th>Phòng</th>
              <th>Phụ trách</th>
              <th>Thời gian</th>
              <th>Trạng thái</th>
              <th>Mức độ</th>
              <th>Ghi chú</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={8} className="timeline-empty">
                  Không có công việc phù hợp bộ lọc.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.dept}</td>
                  <td><div className={styles.ownerTags}>
                    {employees.filter((employee) => row.ownerIds.includes(employee.id)).map((employee) => <span key={employee.id} className={`${styles.ownerTag} ${styles.selected} ${styles.readOnlyTag}`}>{employee.name}</span>)}
                    {!employees.some((employee) => row.ownerIds.includes(employee.id)) && <span>—</span>}
                  </div></td>
                  <td>{row.time || "—"}</td>
                  <td>{row.status}</td>
                  <td><span className={styles.priority} data-priority={row.priority}>{priorities.find((priority) => priority.value === row.priority)?.label ?? "—"}</span></td>
                  <td className={styles.noteText}>{row.note || "—"}</td>
                  <td>
                    <RowActions>
                      <button type="button" onClick={() => openEditor(row)}>Sửa</button>
                      <button
                        type="button"
                        className="bcg-del"
                        onClick={() =>
                          setRows((prev) => prev.filter((r) => r.id !== row.id))
                        }
                        disabled={rows.length <= 1}
                      >
                        Xóa
                      </button>
                    </RowActions>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="dept-task-editor-title" onClose={() => setDraft(null)}>
        {draft && <form className={styles.editor} onSubmit={(event) => {
          event.preventDefault();
          if (!draft.name.trim()) return;
          const saved = { ...draft, name: draft.name.trim() };
          setRows((previous) => isNew ? [saved, ...previous] : previous.map((row) => row.id === saved.id ? saved : row));
          dialog.current?.close();
        }}>
          <h3 id="dept-task-editor-title">{isNew ? "Thêm công việc" : "Sửa công việc"}</h3>
                  <div className={styles.editorField}><span>Công việc</span>
                    <input
                      className="kaizen-input dept-task-name" aria-label="Công việc" required autoFocus
                      value={draft.name}
                      onChange={(e) => updateDraft("name", e.target.value)}
                    />
                  </div>
                  <div className={styles.editorField}><span>Phòng</span>
                    <select
                      className="kaizen-select" aria-label="Phòng"
                      value={draft.dept}
                      onChange={(e) => {
                        const d = e.target.value;
                        updateDraft("dept", d);
                      }}
                    >
                      {deptNames.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.editorField}><span>Phụ trách</span>
                    <div
                      className={styles.ownerTags}
                      role="group"
                      aria-label={`Phụ trách công việc ${draft.name}`}
                    >
                      {!personnelReady && <span>{personnelError ? "Không tải được nhân sự" : "Đang tải nhân sự…"}</span>}
                      {personnelReady && employees.length === 0 && <span>Chưa có nhân sự</span>}
                      {employees.map((employee) => (
                        <label key={employee.id} className={`${styles.ownerTag} ${draft.ownerIds.includes(employee.id) ? styles.selected : ""}`}>
                          <input
                            type="checkbox"
                            checked={draft.ownerIds.includes(employee.id)}
                            disabled={!personnelReady}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              updateDraft("ownerIds", checked ? [...new Set([...draft.ownerIds, employee.id])] : draft.ownerIds.filter((id) => id !== employee.id));
                            }}
                          />
                          <span>{employee.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className={styles.editorField}><span>Thời gian</span>
                    <input
                      className="kaizen-input"
                      aria-label="Thời gian" value={draft.time}
                      onChange={(e) => updateDraft("time", e.target.value)}
                    />
                  </div>
                  <div className={styles.editorField}><span>Trạng thái</span>
                    <select
                      className="kaizen-select"
                      aria-label="Trạng thái" value={draft.status}
                      onChange={(e) =>
                        updateDraft("status",
                          e.target.value as DeptTaskStatus
                        )
                      }
                    >
                      {deptTaskStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.editorField}><span>Mức độ</span>
                    <select
                      className={`kaizen-select ${styles.priority}`}
                      data-priority={draft.priority}
                      aria-label={`Mức độ ưu tiên của ${draft.name}`}
                      value={draft.priority}
                      onChange={(e) => updateDraft("priority", e.target.value as Priority | "")}
                    >
                      <option value="">Chưa chọn</option>
                      {priorities.map((priority) => (
                        <option key={priority.value} value={priority.value}>{priority.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className={styles.editorField}><span>Ghi chú</span>
                    <textarea
                      className={`kaizen-input ${styles.note}`}
                      aria-label={`Ghi chú công việc ${draft.name}`}
                      rows={3}
                      value={draft.note}
                      onChange={(e) => updateDraft("note", e.target.value)}
                    />
                  </div>

          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>Hủy</button>
            <button type="submit">Lưu công việc</button>
          </div>
        </form>}
      </dialog>
    </section>
  );
}
