"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useRef, useState, type FormEvent } from "react";

type Employee = {
  id: string;
  name: string;
  role: string;
  salary?: string;
  position?: string;
  duties?: string;
};

const storageKey = "khkd-personnel";
const defaultRoles = ["Trưởng nhóm", "Nhân viên"];
const isDepartmentHead = (employee: Employee) =>
  employee.role.trim().toLocaleLowerCase("vi-VN") === "trưởng phòng";

export default function Personnel() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState("");
  const [newRole, setNewRole] = useState(false);
  const [selected, setSelected] = useState<Employee | null>(null);
  const [viewing, setViewing] = useState(false);
  const roles = Array.from(new Set([...defaultRoles, ...employees.map((employee) => employee.role)]));

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) setEmployees(JSON.parse(stored));
      setReady(true);
    } catch {
      setError("Không thể đọc danh sách nhân sự trên trình duyệt.");
    }
  }, []);

  function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") ?? "").trim();
    const role = String(fields.get("role") ?? "").trim();
    if (!name || !role) {
      setError("Vui lòng nhập họ tên và chức vụ.");
      return;
    }

    try {
      const employee = {
        id: selected?.id ?? crypto.randomUUID(),
        name,
        role,
        salary: String(fields.get("salary") ?? "").trim(),
        position: String(fields.get("position") ?? "").trim(),
        duties: String(fields.get("duties") ?? "").trim(),
      };
      const next = selected
        ? employees.map((row) => row.id === selected.id ? employee : row)
        : [...employees, employee];
      localStorage.setItem(storageKey, JSON.stringify(next));
      setEmployees(next);
      dialog.current?.close();
    } catch {
      setError("Không thể lưu nhân sự trên trình duyệt. Vui lòng thử lại.");
    }
  }

  function openEmployee(employee: Employee, readOnly: boolean) {
    setSelected(employee);
    setViewing(readOnly);
    dialog.current?.showModal();
  }

  function deleteEmployee(employee: Employee) {
    if (!window.confirm(`Xóa nhân sự “${employee.name}”?`)) return;
    try {
      const next = employees.filter((row) => row.id !== employee.id);
      localStorage.setItem(storageKey, JSON.stringify(next));
      setEmployees(next);
      setError("");
    } catch {
      setError("Không thể xóa nhân sự. Vui lòng thử lại.");
    }
  }

  return (
    <section id="personnel">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Danh sách nhân sự</h2>
        <button type="button" style={{ flexShrink: 0 }} disabled={!ready} onClick={() => { setError(""); dialog.current?.showModal(); }}>
          Thêm nhân sự
        </button>
      </div>
      <dialog
        ref={dialog}
        className="cost-detail-modal personnel-dialog"
        aria-labelledby="personnel-dialog-title"
        onClose={() => {
          dialog.current?.querySelector("form")?.reset();
          setNewRole(false);
          setSelected(null);
          setViewing(false);
          setError("");
        }}
      >
        <form key={selected?.id ?? "new"} onSubmit={saveEmployee}>
          <h3 id="personnel-dialog-title">{viewing ? "Xem nhân sự" : selected ? "Sửa nhân sự" : "Thêm nhân sự"}</h3>
          <fieldset disabled={viewing} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <p><label>Họ và tên <input className="kaizen-input" name="name" defaultValue={selected?.name} required autoFocus /></label></p>
          <p>
            <label>
              Chức vụ
              <select
                className="kaizen-input"
                name={newRole ? undefined : "role"}
                defaultValue={selected?.role ?? ""}
                required
                onChange={(event) => setNewRole(event.currentTarget.selectedIndex === roles.length + 1)}
              >
                <option value="" disabled>Chọn chức vụ</option>
                {roles.map((role) => <option key={role} value={role}>{role}</option>)}
                <option value="__new__">+ Thêm mới</option>
              </select>
            </label>
          </p>
          {newRole && (
            <p><label>Tên chức vụ mới <input className="kaizen-input" name="role" required autoFocus /></label></p>
          )}
          <p><label>Mức lương <input className="kaizen-input" name="salary" defaultValue={selected?.salary} /></label></p>
          <p><label>Vị trí <input className="kaizen-input" name="position" defaultValue={selected?.position} /></label></p>
          <p><label>Mô tả nhiệm vụ <textarea className="kaizen-input" name="duties" rows={3} defaultValue={selected?.duties} /></label></p>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <div className="cost-modal-actions">
            <button type="button" onClick={() => dialog.current?.close()}>{viewing ? "Đóng" : "Hủy"}</button>
            {!viewing && <button type="submit">Lưu nhân sự</button>}
          </div>
        </form>
      </dialog>
      {error && !dialog.current?.open && <p role="alert">{error}</p>}
      <div className="scroll" style={{ marginTop: 16 }}>
        <table className="kaizen-table">
          <thead>
            <tr>
              <th scope="col">STT</th><th scope="col">Họ và tên</th><th scope="col">Chức vụ</th>
              <th scope="col">Mức lương</th><th scope="col">Vị trí</th><th scope="col">Mô tả nhiệm vụ</th>
              <th scope="col">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr><td colSpan={7}>{ready ? "Chưa có nhân sự." : "Đang tải…"}</td></tr>
            ) : [...employees.filter(isDepartmentHead), ...employees.filter((employee) => !isDepartmentHead(employee))].map((employee, index) => (
              <tr key={employee.id}>
                <td>{index + 1}</td><td>{employee.name}</td><td>{employee.role}</td>
                <td>{employee.salary || "—"}</td><td>{employee.position || "—"}</td>
                <td style={{ whiteSpace: "pre-wrap" }}>{employee.duties || "—"}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <RowActions>
                    <button type="button" onClick={() => openEmployee(employee, true)}>Xem</button>
                    <button type="button" onClick={() => openEmployee(employee, false)}>Sửa</button>
                    <button type="button" onClick={() => deleteEmployee(employee)}>Xóa</button>
                  </RowActions>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
