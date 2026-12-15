"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import {
  aidaStages,
  aidaTouchpointsSeed,
  type AidaTouchpoint,
} from "@/lib/data";

type Row = AidaTouchpoint & { id: string };

const stages: AidaTouchpoint["stage"][] = [
  "Attention",
  "Interest",
  "Desire",
  "Action",
];

function newId() {
  return `aida-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function AidaTouchpoints() {
  const [rows, setRows] = useState<Row[]>(() =>
    aidaTouchpointsSeed.map((t) => ({ ...t, id: newId() }))
  );
  const [filter, setFilter] = useState<"Tất cả" | AidaTouchpoint["stage"]>(
    "Tất cả"
  );

  const visible = useMemo(
    () => (filter === "Tất cả" ? rows : rows.filter((r) => r.stage === filter)),
    [rows, filter]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const s of stages) map[s] = rows.filter((r) => r.stage === s).length;
    return map;
  }, [rows]);

  function update<K extends keyof AidaTouchpoint>(
    id: string,
    key: K,
    value: AidaTouchpoint[K]
  ) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addRow() {
    setRows((prev) => [
      {
        id: newId(),
        stage: filter === "Tất cả" ? "Attention" : filter,
        touchpoint: "Điểm chạm mới",
        channel: "",
        message: "",
        owner: "",
        metric: "",
      },
      ...prev,
    ]);
  }

  return (
    <section id="aida">
      <h2>Quy trình điểm chạm AIDA</h2>
      <p>
        Hành trình marketing <b>Attention → Interest → Desire → Action</b>: mỗi
        giai đoạn có điểm chạm, kênh, thông điệp và chỉ số đo. Bổ trợ cho Biết–
        Hiểu–Tin–Yêu và CRM.
      </p>

      <div className="aida-stages">
        {aidaStages.map((s) => (
          <div
            className="aida-stage"
            key={s.letter}
            style={{ borderTopColor: s.color }}
          >
            <span className="aida-letter" style={{ color: s.color }}>
              {s.letter === "A2" ? "A" : s.letter}
            </span>
            <b>{s.name}</b>
            <p>{s.meaning}</p>
            <ul>
              {s.channels.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <small>KPI: {s.kpi}</small>
            <em>
              {counts[s.name.split(" – ")[0]] ?? 0} điểm chạm trong danh sách
            </em>
          </div>
        ))}
      </div>

      <div className="aida-flow" aria-hidden>
        {stages.map((s, i) => (
          <span key={s} style={{ display: "contents" }}>
            {i > 0 && <span className="aida-arrow">→</span>}
            <span className="aida-flow-pill">{s}</span>
          </span>
        ))}
      </div>

      <div className="aida-toolbar">
        <label>
          Lọc giai đoạn
          <select
            className="kaizen-select"
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as "Tất cả" | AidaTouchpoint["stage"])
            }
          >
            <option value="Tất cả">Tất cả</option>
            {stages.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={addRow}>
          + Thêm điểm chạm
        </button>
      </div>

      <ul className="aida-list">
        {visible.length === 0 && (
          <li className="aida-list-empty">Chưa có điểm chạm nào trong bộ lọc này.</li>
        )}
        {visible.map((row, index) => (
          <li key={row.id} className="aida-list-item">
            <div className="aida-list-head">
              <span className="aida-list-index">{index + 1}</span>
              <label>
                Giai đoạn
                <select
                  className="kaizen-select"
                  value={row.stage}
                  onChange={(e) =>
                    update(
                      row.id,
                      "stage",
                      e.target.value as AidaTouchpoint["stage"]
                    )
                  }
                >
                  {stages.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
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
            </div>
            <div className="aida-list-fields">
              <label>
                Điểm chạm
                <input
                  className="kaizen-input"
                  value={row.touchpoint}
                  onChange={(e) =>
                    update(row.id, "touchpoint", e.target.value)
                  }
                />
              </label>
              <label>
                Kênh
                <input
                  className="kaizen-input"
                  value={row.channel}
                  onChange={(e) => update(row.id, "channel", e.target.value)}
                />
              </label>
              <label className="aida-list-message">
                Thông điệp
                <textarea
                  className="kaizen-area"
                  rows={2}
                  value={row.message}
                  onChange={(e) => update(row.id, "message", e.target.value)}
                />
              </label>
              <label>
                Phụ trách
                <input
                  className="kaizen-input"
                  value={row.owner}
                  onChange={(e) => update(row.id, "owner", e.target.value)}
                />
              </label>
              <label>
                Chỉ số
                <input
                  className="kaizen-input"
                  value={row.metric}
                  onChange={(e) => update(row.id, "metric", e.target.value)}
                />
              </label>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
