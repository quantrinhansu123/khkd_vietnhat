"use client";

import RowActions from "@/components/RowActions";
import { useEffect, useMemo, useState } from "react";
import { actions as actionsSeed, departments } from "@/lib/data";

type Row = {
  id: string;
  name: string;
  people: string[];
  months: boolean[];
};

function newId() {
  return `tl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const peoplePool = Array.from(
  new Set([
    ...departments.map((d) => d.name),
    ...actionsSeed.map((a) => a.owner),
    "Trưởng nhóm CSKH",
    "Trưởng nhóm KD số",
  ])
);

export default function Timeline() {
  const [rows, setRows] = useState<Row[]>([]);
  const [revision, setRevision] = useState<number | null>(null);
  const [savedRows, setSavedRows] = useState<Row[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  /** null = hiện tất cả; 0–11 = chỉ CV có lịch tháng đó */
  const [filterMonth, setFilterMonth] = useState<number | null>(null);
  const [openPeopleId, setOpenPeopleId] = useState<string | null>(null);

  useEffect(() => {
    void fetch("/api/tien-do", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setRows(data.rows);
        setSavedRows(data.rows);
        setRevision(data.revision);
      })
      .catch((err) => setMessage(err instanceof Error ? err.message : "Không tải được tiến độ."));
  }, []);

  async function save() {
    if (saving || revision === null) return;
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/tien-do", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, revision }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRevision(data.revision);
      setSavedRows(rows);
      setMessage("Đã lưu tiến độ trên Supabase.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Không lưu được tiến độ.");
    } finally {
      setSaving(false);
    }
  }

  const allPeople = useMemo(() => {
    const extra = rows.flatMap((r) => r.people);
    return Array.from(new Set([...peoplePool, ...extra])).sort((a, b) =>
      a.localeCompare(b, "vi")
    );
  }, [rows]);

  const visibleRows =
    filterMonth === null
      ? rows
      : rows.filter((r) => r.months[filterMonth]);

  function updateName(id: string, name: string) {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, name } : r)));
  }

  function togglePerson(id: string, person: string) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const has = r.people.includes(person);
        const people = has
          ? r.people.filter((p) => p !== person)
          : [...r.people, person];
        return { ...r, people };
      })
    );
  }

  function toggleMonth(id: string, monthIndex: number) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const months = [...r.months];
        months[monthIndex] = !months[monthIndex];
        return { ...r, months };
      })
    );
  }

  function selectFilterMonth(monthIndex: number) {
    setFilterMonth((prev) => (prev === monthIndex ? null : monthIndex));
  }

  function addRow() {
    setRows((prev) => [
      ...prev,
      {
        id: newId(),
        name: "Công việc mới",
        people: [],
        months: Array.from({ length: 12 }, (_, i) => i === 0),
      },
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
    if (openPeopleId === id) setOpenPeopleId(null);
  }

  return (
    <section id="timeline">
      <h2>08 / Lộ trình 12 tháng</h2>
      <p>
        Bấm T1–T12 trên tiêu đề để lọc theo tháng. Chọn nhiều nhân sự cho mỗi
        công việc; sửa tên, bật/tắt tháng; thêm hoặc xóa dòng.
      </p>
      <div className="timeline-toolbar">
        <button type="button" disabled={revision === null} onClick={addRow}>
          + Thêm mới
        </button>
        <button type="button" disabled={revision === null || rows === savedRows || saving} onClick={() => void save()}>
          {saving ? "Đang lưu…" : "Lưu tiến độ"}
        </button>
        <span role="status">{message || (revision === null ? "Đang tải tiến độ…" : rows !== savedRows ? "Có thay đổi chưa lưu." : "")}</span>
        {filterMonth !== null && (
          <button
            type="button"
            className="bcg-del"
            onClick={() => setFilterMonth(null)}
          >
            Xem tất cả tháng
          </button>
        )}
      </div>
      <div className="scroll">
        <table className="timeline-edit">
          <thead>
            <tr>
              <th>Công việc</th>
              <th>Nhân sự</th>
              <th>
                <div
                  className="months"
                  role="toolbar"
                  aria-label="Lọc theo tháng"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      type="button"
                      key={i}
                      className={`month-label${filterMonth === i ? " selected" : ""}`}
                      aria-pressed={filterMonth === i}
                      aria-label={
                        filterMonth === i
                          ? `Bỏ lọc tháng ${i + 1}`
                          : `Chỉ hiện công việc tháng ${i + 1}`
                      }
                      onClick={() => selectFilterMonth(i)}
                    >
                      T{i + 1}
                    </button>
                  ))}
                </div>
              </th>
              <th>Xóa</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={4} className="timeline-empty">
                  Không có công việc trong tháng T{(filterMonth ?? 0) + 1}.
                </td>
              </tr>
            ) : (
              visibleRows.map((row) => {
                const open = openPeopleId === row.id;
                return (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="text"
                        className="timeline-task-input"
                        value={row.name}
                        aria-label="Tên công việc"
                        onChange={(e) => updateName(row.id, e.target.value)}
                      />
                    </td>
                    <td className="timeline-people-cell">
                      <button
                        type="button"
                        className="timeline-people-btn"
                        aria-expanded={open}
                        aria-label={`Nhân sự ${row.name}`}
                        onClick={() =>
                          setOpenPeopleId((prev) =>
                            prev === row.id ? null : row.id
                          )
                        }
                      >
                        {row.people.length === 0
                          ? "Chọn nhân sự…"
                          : row.people.join(", ")}
                      </button>
                      {open && (
                        <div className="timeline-people-panel">
                          {allPeople.map((person) => {
                            const checked = row.people.includes(person);
                            return (
                              <label key={person} className="timeline-people-option">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => togglePerson(row.id, person)}
                                />
                                <span>{person}</span>
                              </label>
                            );
                          })}
                          <button
                            type="button"
                            className="bcg-del"
                            onClick={() => setOpenPeopleId(null)}
                          >
                            Đóng
                          </button>
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="months">
                        {row.months.map((on, i) => (
                          <button
                            type="button"
                            key={i}
                            className={`month-cell${on ? " active" : ""}${filterMonth === i ? " highlight" : ""}`}
                            aria-label={`${row.name} T${i + 1}`}
                            aria-pressed={on}
                            onClick={() => toggleMonth(row.id, i)}
                          />
                        ))}
                      </div>
                    </td>
                    <td>
                      <RowActions>
                        <button
                          type="button"
                          className="bcg-del"
                          aria-label={`Xóa ${row.name}`}
                          onClick={() => removeRow(row.id)}
                          disabled={rows.length <= 1}
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
