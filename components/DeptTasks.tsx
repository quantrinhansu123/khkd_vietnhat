"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import {
  departments,
  deptTaskStatuses,
  deptTasksSeed,
  type DeptTask,
  type DeptTaskStatus,
} from "@/lib/data";

type Row = DeptTask & { id: string };

function newId() {
  return `dp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function deptColor(name: string) {
  return departments.find((d) => d.name === name)?.color ?? "#64748b";
}

export default function DeptTasks() {
  const [rows, setRows] = useState<Row[]>(() =>
    deptTasksSeed.map((t) => ({ ...t, id: newId() }))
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

  function update<K extends keyof DeptTask>(id: string, key: K, value: DeptTask[K]) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addRow() {
    const dept = filterDept === "Tất cả" ? "Kinh doanh" : filterDept;
    setRows((prev) => [
      {
        id: newId(),
        name: "Công việc mới",
        dept,
        owner: dept,
        time: "T1–12",
        status: "Chưa làm",
        note: "",
      },
      ...prev,
    ]);
  }

  return (
    <section id="dept-tasks">
      <h2>10 / Các công việc của phòng</h2>
      <p>
        Phân việc theo phòng ban: lọc, theo dõi trạng thái, thêm hoặc xóa công
        việc từng phòng.
      </p>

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
              <th>Ghi chú</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="timeline-empty">
                  Không có công việc phù hợp bộ lọc.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id}>
                  <td>
                    <input
                      className="kaizen-input dept-task-name"
                      value={row.name}
                      onChange={(e) => update(row.id, "name", e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="kaizen-select"
                      value={row.dept}
                      onChange={(e) => {
                        const d = e.target.value;
                        update(row.id, "dept", d);
                      }}
                    >
                      {deptNames.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={row.owner}
                      onChange={(e) => update(row.id, "owner", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={row.time}
                      onChange={(e) => update(row.id, "time", e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="kaizen-select"
                      value={row.status}
                      onChange={(e) =>
                        update(
                          row.id,
                          "status",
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
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={row.note}
                      onChange={(e) => update(row.id, "note", e.target.value)}
                    />
                  </td>
                  <td>
                    <RowActions>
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
    </section>
  );
}
