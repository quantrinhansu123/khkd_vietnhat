"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState, type CSSProperties } from "react";
import { kpis, type KpiRow } from "@/lib/data";

type Row = KpiRow & { id: string };
type Perspective = (typeof PERSPECTIVES)[number];
type WeightMap = Record<Perspective, number>;
type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

const SWOT_OPTS = ["SO", "ST", "WO", "WT"] as const;
const PERSPECTIVES = [
  "Tài chính",
  "Khách hàng",
  "Quy trình",
  "Phát triển nhân sự",
] as const;

const QUARTERS: { id: Quarter; label: string; months: number[] }[] = [
  { id: "Q1", label: "Quý I", months: [1, 2, 3] },
  { id: "Q2", label: "Quý II", months: [4, 5, 6] },
  { id: "Q3", label: "Quý III", months: [7, 8, 9] },
  { id: "Q4", label: "Quý IV", months: [10, 11, 12] },
];

const PERSPECTIVE_META: Record<Perspective, { color: string }> = {
  "Tài chính": { color: "#0f766e" },
  "Khách hàng": { color: "#2f6db8" },
  "Quy trình": { color: "#c47d1f" },
  "Phát triển nhân sự": { color: "#6b4ea3" },
};

const QUARTER_DEFAULTS: Record<Quarter, WeightMap> = {
  Q1: { "Tài chính": 40, "Khách hàng": 25, "Quy trình": 20, "Phát triển nhân sự": 15 },
  Q2: { "Tài chính": 35, "Khách hàng": 30, "Quy trình": 20, "Phát triển nhân sự": 15 },
  Q3: { "Tài chính": 30, "Khách hàng": 30, "Quy trình": 25, "Phát triển nhân sự": 15 },
  Q4: { "Tài chính": 35, "Khách hàng": 25, "Quy trình": 20, "Phát triển nhân sự": 20 },
};

function newId() {
  return `kpi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function quarterOfMonth(month: number): Quarter {
  if (month <= 3) return "Q1";
  if (month <= 6) return "Q2";
  if (month <= 9) return "Q3";
  return "Q4";
}

function seedRowsByQuarter(): Record<Quarter, Row[]> {
  const base = kpis.map((k) => ({ ...k, id: newId() }));
  const out: Record<Quarter, Row[]> = { Q1: [], Q2: [], Q3: [], Q4: [] };
  for (const row of base) {
    out[quarterOfMonth(row.month)].push({ ...row, id: newId() });
  }
  // Quý trống: copy khung KPI với tháng giữa quý
  for (const q of QUARTERS) {
    if (out[q.id].length === 0) {
      const mid = q.months[1];
      out[q.id] = base.map((r) => ({ ...r, id: newId(), month: mid }));
    }
  }
  return out;
}

function donutFromWeights(weights: WeightMap): string {
  const total = PERSPECTIVES.reduce((s, p) => s + (weights[p] || 0), 0);
  if (total <= 0) return "conic-gradient(#e2e8f0 0 100%)";
  let cursor = 0;
  const parts: string[] = [];
  for (const p of PERSPECTIVES) {
    const w = weights[p] || 0;
    if (w <= 0) continue;
    const start = (cursor / total) * 100;
    cursor += w;
    const end = (cursor / total) * 100;
    parts.push(`${PERSPECTIVE_META[p].color} ${start}% ${end}%`);
  }
  return `conic-gradient(${parts.join(", ")})`;
}

function allocateWeight(
  weights: WeightMap,
  perspective: Perspective,
  raw: number
): WeightMap {
  const target = Math.max(0, Math.min(100, Math.round(raw)));
  const othersOld = PERSPECTIVES.filter((p) => p !== perspective).reduce(
    (s, p) => s + (weights[p] || 0),
    0
  );
  const othersNew = 100 - target;
  const next = { ...weights };
  next[perspective] = target;
  for (const p of PERSPECTIVES) {
    if (p === perspective) continue;
    if (othersOld <= 0) {
      next[p] = Math.round((othersNew / 3) * 10) / 10;
    } else {
      next[p] = Math.round(((weights[p] / othersOld) * othersNew) * 10) / 10;
    }
  }
  const sum = PERSPECTIVES.reduce((s, p) => s + next[p], 0);
  const diff = Math.round((100 - sum) * 10) / 10;
  if (diff !== 0) {
    next[perspective] = Math.max(0, Math.round((next[perspective] + diff) * 10) / 10);
  }
  return next;
}

export default function KpiBoard() {
  const [selected, setSelected] = useState<Quarter>("Q1");
  const [rowsByQuarter, setRowsByQuarter] = useState(seedRowsByQuarter);
  const [quarterWeights, setQuarterWeights] = useState<Record<Quarter, WeightMap>>(
    () => ({
      Q1: { ...QUARTER_DEFAULTS.Q1 },
      Q2: { ...QUARTER_DEFAULTS.Q2 },
      Q3: { ...QUARTER_DEFAULTS.Q3 },
      Q4: { ...QUARTER_DEFAULTS.Q4 },
    })
  );

  const activeQuarter = useMemo(
    () => QUARTERS.find((q) => q.id === selected)!,
    [selected]
  );
  const rows = rowsByQuarter[selected];

  const tableHint = useMemo(() => {
    const map: WeightMap = {
      "Tài chính": 0,
      "Khách hàng": 0,
      "Quy trình": 0,
      "Phát triển nhân sự": 0,
    };
    for (const r of rows) {
      if ((PERSPECTIVES as readonly string[]).includes(r.perspective)) {
        map[r.perspective as Perspective] += Number(r.weight) || 0;
      }
    }
    return map;
  }, [rows]);

  function update<K extends keyof KpiRow>(id: string, key: K, value: KpiRow[K]) {
    setRowsByQuarter((prev) => ({
      ...prev,
      [selected]: prev[selected].map((r) =>
        r.id === id ? { ...r, [key]: value } : r
      ),
    }));
  }

  function setQuarterPerspective(
    quarter: Quarter,
    perspective: Perspective,
    raw: number
  ) {
    setQuarterWeights((prev) => ({
      ...prev,
      [quarter]: allocateWeight(prev[quarter], perspective, raw),
    }));
  }

  function addRow() {
    setRowsByQuarter((prev) => ({
      ...prev,
      [selected]: [
        ...prev[selected],
        {
          id: newId(),
          swot: "SO",
          perspective: "Tài chính",
          name: "KPI mới",
          target: 0,
          unit: "%",
          weight: 5,
          month: activeQuarter.months[0],
          lowerIsBetter: false,
        },
      ],
    }));
  }

  function removeRow(id: string) {
    setRowsByQuarter((prev) => ({
      ...prev,
      [selected]: prev[selected].filter((r) => r.id !== id),
    }));
  }

  return (
    <section id="kpi">
      <h2>03 / Bảng điểm BSC và KPI</h2>
      <p>
        Chọn từng quý để xem biểu đồ và bảng KPI của quý đó. Kéo thanh để chỉnh
        trọng số viễn cảnh.
      </p>

      <div className="kpi-quarter-grid">
        {QUARTERS.map((q) => {
          const weights = quarterWeights[q.id];
          const total = Math.round(
            PERSPECTIVES.reduce((s, p) => s + weights[p], 0)
          );
          const active = selected === q.id;
          return (
            <div
              className={`kpi-quarter-card${active ? " kpi-quarter-active" : ""}`}
              key={q.id}
              role="button"
              tabIndex={0}
              onClick={() => setSelected(q.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelected(q.id);
                }
              }}
              aria-pressed={active}
            >
              <div className="kpi-quarter-head">
                <h3>{q.label}</h3>
                <small>
                  {q.id} · {total}%
                  {active ? " · đang mở" : ""}
                </small>
              </div>
              <div className="kpi-top kpi-top-compact">
                <div
                  className="donut donut-sm"
                  style={{ background: donutFromWeights(weights) }}
                  data-total={`${total}%`}
                />
                <div
                  className="kpi-sliders"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  {PERSPECTIVES.map((p) => {
                    const pct = Math.round(weights[p] * 10) / 10;
                    return (
                      <label className="kpi-slider-row" key={p}>
                        <span className="kpi-slider-label">
                          <i
                            className="kpi-dot"
                            style={{ background: PERSPECTIVE_META[p].color }}
                          />
                          {p}
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={1}
                          value={pct}
                          aria-label={`${q.label} · ${p}`}
                          style={
                            {
                              "--track": PERSPECTIVE_META[p].color,
                              "--fill": `${pct}%`,
                            } as CSSProperties
                          }
                          onChange={(e) =>
                            setQuarterPerspective(
                              q.id,
                              p,
                              Number(e.target.value)
                            )
                          }
                        />
                        <b className="kpi-slider-pct">{pct}%</b>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="kpi-quarter-table">
        <h3 className="kpi-table-title">KPI {activeQuarter.label}</h3>
        <p className="temple-note" style={{ marginTop: 0 }}>
          Tháng trong quý: T{activeQuarter.months.join(", T")}. Trọng số bảng:
          Tài chính {Math.round(tableHint["Tài chính"])}% · Khách hàng{" "}
          {Math.round(tableHint["Khách hàng"])}% · Quy trình{" "}
          {Math.round(tableHint["Quy trình"])}% · Phát triển nhân sự{" "}
          {Math.round(tableHint["Phát triển nhân sự"])}%.
        </p>

        <div className="scroll">
          <table className="kpi-edit-table">
            <thead>
              <tr>
                <th>SWOT</th>
                <th>Viễn cảnh</th>
                <th>KPI</th>
                <th>Tháng KH</th>
                <th>Mục tiêu</th>
                <th>Đơn vị</th>
                <th>Trọng số %</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <select
                      className="kaizen-select"
                      value={row.swot}
                      aria-label={`SWOT ${row.name}`}
                      onChange={(e) => update(row.id, "swot", e.target.value)}
                    >
                      {SWOT_OPTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      className="kaizen-select"
                      value={row.perspective}
                      aria-label={`Viễn cảnh ${row.name}`}
                      onChange={(e) =>
                        update(row.id, "perspective", e.target.value)
                      }
                    >
                      {PERSPECTIVES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="text"
                      className="kaizen-input"
                      value={row.name}
                      aria-label="Tên KPI"
                      onChange={(e) => update(row.id, "name", e.target.value)}
                    />
                  </td>
                  <td>
                    <select
                      className="kaizen-select kpi-month"
                      value={row.month}
                      aria-label={`Tháng kế hoạch ${row.name}`}
                      onChange={(e) =>
                        update(row.id, "month", Number(e.target.value) || activeQuarter.months[0])
                      }
                    >
                      {activeQuarter.months.map((m) => (
                        <option key={m} value={m}>
                          T{m}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <div className="kpi-target-edit">
                      <select
                        className="kaizen-select kpi-op"
                        value={row.lowerIsBetter ? "≤" : "≥"}
                        aria-label="Toán tử mục tiêu"
                        onChange={(e) =>
                          update(row.id, "lowerIsBetter", e.target.value === "≤")
                        }
                      >
                        <option value="≥">≥</option>
                        <option value="≤">≤</option>
                      </select>
                      <input
                        type="number"
                        step="any"
                        value={row.target}
                        aria-label="Giá trị mục tiêu"
                        onChange={(e) =>
                          update(row.id, "target", Number(e.target.value) || 0)
                        }
                      />
                    </div>
                  </td>
                  <td>
                    <input
                      type="text"
                      className="kaizen-input"
                      value={row.unit}
                      placeholder="%, tỷ…"
                      aria-label="Đơn vị"
                      onChange={(e) => update(row.id, "unit", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      min={0}
                      value={row.weight}
                      aria-label="Trọng số"
                      onChange={(e) =>
                        update(row.id, "weight", Number(e.target.value) || 0)
                      }
                    />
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
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={addRow}>
          + Thêm KPI {activeQuarter.label}
        </button>
        <button type="button" onClick={() => window.print()}>
          In báo cáo / PDF
        </button>
      </div>
    </section>
  );
}
