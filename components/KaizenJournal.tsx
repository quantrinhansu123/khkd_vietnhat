"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import {
  kaizenSeed,
  kaizenStatuses,
  type KaizenEntry,
  type KaizenStatus,
} from "@/lib/data";

type Row = KaizenEntry & { id: string };

function newId() {
  return `kz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function KaizenJournal() {
  const [rows, setRows] = useState<Row[]>(() =>
    kaizenSeed.map((e) => ({ ...e, id: newId() }))
  );

  const stats = useMemo(() => {
    const total = rows.length;
    const done = rows.filter((r) => r.status === "Hoàn thành").length;
    const doing = rows.filter((r) => r.status === "Đang làm").length;
    return { total, done, doing };
  }, [rows]);

  function update<K extends keyof KaizenEntry>(id: string, key: K, value: KaizenEntry[K]) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addRow() {
    setRows((prev) => [
      {
        id: newId(),
        date: today(),
        area: "",
        problem: "",
        action: "",
        owner: "",
        result: "",
        status: "Đề xuất",
      },
      ...prev,
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <section id="kaizen">
      <h2>Nhật ký Kaizen</h2>
      <p>
        Ghi nhận cải tiến liên tục: vấn đề → hành động → kết quả. Thêm mới, chỉnh
        sửa trạng thái; dùng cho họp tuần / quý và KPI Cải tiến Kaizen.
      </p>

      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="tile">
          <small>Tổng mục</small>
          <div className="big">{stats.total}</div>
        </div>
        <div className="tile">
          <small>Đang làm</small>
          <div className="big">{stats.doing}</div>
        </div>
        <div className="tile">
          <small>Hoàn thành</small>
          <div className="big">{stats.done}</div>
        </div>
      </div>

      <div className="scroll">
        <table className="kaizen-table">
          <thead>
            <tr>
              <th>Ngày</th>
              <th>Khu vực</th>
              <th>Vấn đề</th>
              <th>Hành động</th>
              <th>Phụ trách</th>
              <th>Kết quả</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <input
                    type="date"
                    value={r.date}
                    aria-label="Ngày"
                    onChange={(e) => update(r.id, "date", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="kaizen-input"
                    placeholder="VD: CSKH"
                    value={r.area}
                    aria-label="Khu vực"
                    onChange={(e) => update(r.id, "area", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    className="kaizen-area"
                    rows={2}
                    placeholder="Vấn đề gặp phải"
                    value={r.problem}
                    aria-label="Vấn đề"
                    onChange={(e) => update(r.id, "problem", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    className="kaizen-area"
                    rows={2}
                    placeholder="Cải tiến thực hiện"
                    value={r.action}
                    aria-label="Hành động"
                    onChange={(e) => update(r.id, "action", e.target.value)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    className="kaizen-input"
                    placeholder="Người / bộ phận"
                    value={r.owner}
                    aria-label="Phụ trách"
                    onChange={(e) => update(r.id, "owner", e.target.value)}
                  />
                </td>
                <td>
                  <textarea
                    className="kaizen-area"
                    rows={2}
                    placeholder="Kết quả đo được"
                    value={r.result}
                    aria-label="Kết quả"
                    onChange={(e) => update(r.id, "result", e.target.value)}
                  />
                </td>
                <td>
                  <select
                    className="kaizen-select"
                    value={r.status}
                    aria-label="Trạng thái"
                    onChange={(e) =>
                      update(r.id, "status", e.target.value as KaizenStatus)
                    }
                  >
                    {kaizenStatuses.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <RowActions>
                    <button
                      type="button"
                      className="bcg-del"
                      aria-label="Xóa mục Kaizen"
                      onClick={() => removeRow(r.id)}
                    >
                      Xóa
                    </button>
                  </RowActions>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" onClick={addRow}>
        + Thêm mục Kaizen
      </button>
    </section>
  );
}
