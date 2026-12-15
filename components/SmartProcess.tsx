"use client";

import RowActions from "@/components/RowActions";
import { useState } from "react";
import {
  smartCriteria,
  smartGoalsSeed,
  smartProcessSteps,
  type SmartGoal,
} from "@/lib/data";

type Row = SmartGoal & { id: string };

function newId() {
  return `sm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const fields: { key: keyof SmartGoal; label: string }[] = [
  { key: "title", label: "Mục tiêu" },
  { key: "specific", label: "S – Cụ thể" },
  { key: "measurable", label: "M – Đo được" },
  { key: "achievable", label: "A – Khả thi" },
  { key: "relevant", label: "R – Phù hợp" },
  { key: "timebound", label: "T – Có hạn" },
  { key: "owner", label: "Phụ trách" },
];

export default function SmartProcess() {
  const [rows, setRows] = useState<Row[]>(() =>
    smartGoalsSeed.map((g) => ({ ...g, id: newId() }))
  );

  function update(id: string, key: keyof SmartGoal, value: string) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addRow() {
    setRows((prev) => [
      {
        id: newId(),
        title: "Mục tiêu mới",
        specific: "",
        measurable: "",
        achievable: "",
        relevant: "",
        timebound: "",
        owner: "",
      },
      ...prev,
    ]);
  }

  function removeRow(id: string) {
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <section id="smart">
      <h2>Quy trình bổ sung SMART</h2>
      <p>
        Chuẩn hóa mục tiêu / KPI theo <b>Specific · Measurable · Achievable ·
        Relevant · Time-bound</b> trước khi giao việc và giải ngân.
      </p>

      <div className="smart-criteria">
        {smartCriteria.map((c) => (
          <div
            className="smart-criterion"
            key={c.letter}
            style={{ borderTopColor: c.color }}
          >
            <span className="smart-letter" style={{ color: c.color }}>
              {c.letter}
            </span>
            <b>{c.name}</b>
            <p>{c.meaning}</p>
            <small>{c.check}</small>
          </div>
        ))}
      </div>

      <h3 className="smart-sub">5 bước áp dụng</h3>
      <ol className="smart-steps">
        {smartProcessSteps.map((s) => (
          <li key={s.step}>
            <b>
              {s.step}. {s.title}
            </b>
            <span>{s.detail}</span>
          </li>
        ))}
      </ol>

      <div className="smart-toolbar">
        <h3 className="smart-sub">Bảng mục tiêu SMART</h3>
        <button type="button" onClick={addRow}>
          + Thêm mục tiêu
        </button>
      </div>

      <div className="smart-goals">
        {rows.map((row, index) => (
          <article className="smart-goal-card" key={row.id}>
            <header>
              <b>Mục tiêu #{rows.length - index}</b>
              <RowActions>
                <button
                  type="button"
                  className="bcg-del"
                  onClick={() => removeRow(row.id)}
                  disabled={rows.length <= 1}
                >
                  Xóa
                </button>
              </RowActions>
            </header>
            <div className="smart-goal-fields">
              {fields.map((f) => (
                <label key={f.key}>
                  <span>{f.label}</span>
                  {f.key === "title" || f.key === "owner" ? (
                    <input
                      type="text"
                      className="kaizen-input"
                      value={row[f.key]}
                      onChange={(e) => update(row.id, f.key, e.target.value)}
                    />
                  ) : (
                    <textarea
                      className="kaizen-area"
                      rows={2}
                      value={row[f.key]}
                      onChange={(e) => update(row.id, f.key, e.target.value)}
                    />
                  )}
                </label>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
