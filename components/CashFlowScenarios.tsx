"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import {
  cashFlowMonthsSeed,
  cashFlowScenariosSeed,
  cashSpendTypes,
  digitalBudget,
  digitalTranches,
  type CashFlowMonth,
  type CashFlowScenario,
  type CashSpendType,
} from "@/lib/data";

type ScenarioRow = CashFlowScenario & { id: string };
type MonthRow = CashFlowMonth & { id: string };

function newId() {
  return `cf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const fmt = (n: number) =>
  n.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

export default function CashFlowScenarios() {
  const [scenarios, setScenarios] = useState<ScenarioRow[]>(() =>
    cashFlowScenariosSeed.map((s) => ({ ...s, id: newId() }))
  );
  const [months, setMonths] = useState<MonthRow[]>(() =>
    cashFlowMonthsSeed.map((m) => ({ ...m, id: newId() }))
  );
  const [activeId, setActiveId] = useState<string | null>(null);

  const active = scenarios.find((s) => s.id === activeId) ?? scenarios[1] ?? scenarios[0];

  const monthTotals = useMemo(() => {
    const inflow = months.reduce((s, m) => s + m.inflow, 0);
    const outflow = months.reduce((s, m) => s + m.outflow, 0);
    const safeOutflow = months.reduce((s, m) => s + m.safeOutflow, 0);
    const riskOutflow = months.reduce((s, m) => s + m.riskOutflow, 0);
    return {
      inflow,
      outflow,
      safeOutflow,
      riskOutflow,
      net: inflow - outflow,
    };
  }, [months]);

  const maxBar = useMemo(
    () =>
      Math.max(
        ...months.map((m) =>
          Math.max(m.inflow, m.outflow, m.safeOutflow, m.riskOutflow)
        ),
        1
      ),
    [months]
  );

  const chart = useMemo(() => {
    const W = 720;
    const H = 220;
    const pad = { t: 16, r: 16, b: 28, l: 44 };
    const pw = W - pad.l - pad.r;
    const ph = H - pad.t - pad.b;
    const maxY = maxBar;
    const xOf = (i: number) => pad.l + ((i + 0.5) / months.length) * pw;
    const yOf = (v: number) => pad.t + ph - (v / maxY) * ph;
    const series = [
      { key: "inflow" as const, color: "#16877c", label: "Thu" },
      { key: "outflow" as const, color: "#ed1c24", label: "Chi" },
      { key: "safeOutflow" as const, color: "#e6b800", label: "Chi an toàn" },
      { key: "riskOutflow" as const, color: "#8655ba", label: "Chi mạo hiểm" },
    ];
    const paths = series.map((s) => ({
      ...s,
      d: months
        .map((m, i) => `${i === 0 ? "M" : "L"} ${xOf(i)} ${yOf(m[s.key])}`)
        .join(" "),
    }));
    return { W, H, pad, pw, ph, maxY, xOf, yOf, paths };
  }, [months, maxBar]);

  function updateScenario<K extends keyof CashFlowScenario>(
    id: string,
    key: K,
    value: CashFlowScenario[K]
  ) {
    setScenarios((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addScenario() {
    const row: ScenarioRow = {
      id: newId(),
      name: "Kịch bản mới",
      inflow: 30000,
      outflow: digitalBudget,
      margin: 0.12,
      note: "",
    };
    setScenarios((prev) => [...prev, row]);
    setActiveId(row.id);
  }

  function removeScenario(id: string) {
    setScenarios((prev) => prev.filter((r) => r.id !== id));
    if (activeId === id) setActiveId(null);
  }

  function updateMonth(
    id: string,
    key: "inflow" | "outflow" | "safeOutflow" | "riskOutflow",
    raw: string
  ) {
    const n = Number(raw);
    setMonths((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, [key]: Number.isFinite(n) ? n : 0 } : m
      )
    );
  }

  function updateSpendType(id: string, spendType: CashSpendType) {
    setMonths((prev) =>
      prev.map((m) => (m.id === id ? { ...m, spendType } : m))
    );
  }

  return (
    <section id="cashflow">
      <h2>09 / Kịch bản dòng tiền 2027</h2>
      <p>
        So sánh các kịch bản thu – chi (triệu đồng). Mục tiêu thu{" "}
        <b>30.000 tr = 30 tỷ</b> doanh thu tăng thêm; chi KD số tham chiếu{" "}
        <b>{fmt(digitalBudget)} tr</b> (3% × 30 tỷ).
      </p>

      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="tile">
          <small>Hạn mức năm</small>
          <div className="big">{fmt(digitalBudget)} tr</div>
        </div>
        <div className="tile">
          <small>Thu (bảng tháng)</small>
          <div className="big">{fmt(monthTotals.inflow)} tr</div>
        </div>
        <div className="tile">
          <small>Chi (bảng tháng)</small>
          <div className="big">{fmt(monthTotals.outflow)} tr</div>
        </div>
        <div className="tile">
          <small>Ròng năm</small>
          <div
            className="big"
            style={{ color: monthTotals.net >= 0 ? "#16877c" : "var(--teal)" }}
          >
            {fmt(monthTotals.net)} tr
          </div>
        </div>
      </div>

      <div className="cf-toolbar">
        <button type="button" onClick={addScenario}>
          + Thêm kịch bản
        </button>
      </div>

      <div className="scroll">
        <table className="kaizen-table cf-table">
          <thead>
            <tr>
              <th>Kịch bản</th>
              <th>Thu (tr)</th>
              <th>Chi (tr)</th>
              <th>Ròng (tr)</th>
              <th>Biên (%)</th>
              <th>Ghi chú</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {scenarios.map((row) => {
              const net = row.inflow - row.outflow;
              const selected = active?.id === row.id;
              return (
                <tr
                  key={row.id}
                  className={selected ? "cf-row-active" : undefined}
                  onClick={() => setActiveId(row.id)}
                >
                  <td>
                    <input
                      type="text"
                      className="kaizen-input"
                      value={row.name}
                      aria-label="Tên kịch bản"
                      onChange={(e) =>
                        updateScenario(row.id, "name", e.target.value)
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={row.inflow}
                      aria-label={`Thu ${row.name}`}
                      onChange={(e) =>
                        updateScenario(
                          row.id,
                          "inflow",
                          Number(e.target.value) || 0
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={row.outflow}
                      aria-label={`Chi ${row.name}`}
                      onChange={(e) =>
                        updateScenario(
                          row.id,
                          "outflow",
                          Number(e.target.value) || 0
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <b style={{ color: net >= 0 ? "#16877c" : "var(--teal)" }}>
                      {fmt(net)}
                    </b>
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.1"
                      value={Math.round(row.margin * 1000) / 10}
                      aria-label={`Biên ${row.name}`}
                      onChange={(e) =>
                        updateScenario(
                          row.id,
                          "margin",
                          (Number(e.target.value) || 0) / 100
                        )
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="kaizen-input"
                      value={row.note}
                      aria-label={`Ghi chú ${row.name}`}
                      onChange={(e) =>
                        updateScenario(row.id, "note", e.target.value)
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </td>
                  <td>
                    <RowActions>
                      <button
                        type="button"
                        className="bcg-del"
                        aria-label={`Xóa ${row.name}`}
                        disabled={scenarios.length <= 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeScenario(row.id);
                        }}
                      >
                        Xóa
                      </button>
                    </RowActions>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {active && (
        <div className="cf-active-note">
          Đang xem: <b>{active.name}</b> — biên{" "}
          {(active.margin * 100).toFixed(1)}%, ròng{" "}
          {fmt(active.inflow - active.outflow)} tr. Lợi nhuận góp ước tính:{" "}
          <b>{fmt(active.inflow * active.margin)} tr</b>.
        </div>
      )}

      <h3 className="cf-sub">Dòng tiền theo tháng (có thể sửa)</h3>
      <div className="cf-bars" aria-hidden>
        {months.map((m) => (
          <div className="cf-bar-col" key={m.id}>
            <div className="cf-bar-stack">
              <div
                className="cf-bar in"
                style={{ height: `${(m.inflow / maxBar) * 100}%` }}
                title={`Thu ${fmt(m.inflow)}`}
              />
              <div
                className="cf-bar out"
                style={{ height: `${(m.outflow / maxBar) * 100}%` }}
                title={`Chi ${fmt(m.outflow)}`}
              />
              <div
                className="cf-bar safe"
                style={{ height: `${(m.safeOutflow / maxBar) * 100}%` }}
                title={`Chi an toàn ${fmt(m.safeOutflow)}`}
              />
              <div
                className="cf-bar risk"
                style={{ height: `${(m.riskOutflow / maxBar) * 100}%` }}
                title={`Chi mạo hiểm ${fmt(m.riskOutflow)}`}
              />
            </div>
            <span>{m.label}</span>
          </div>
        ))}
      </div>
      <p className="cf-legend">
        <span className="cf-dot in" /> Thu &nbsp;
        <span className="cf-dot out" /> Chi &nbsp;
        <span className="cf-dot safe" /> Chi an toàn &nbsp;
        <span className="cf-dot risk" /> Chi mạo hiểm
      </p>

      <h3 className="cf-sub">Biểu đồ đường — Thu / Chi / An toàn / Mạo hiểm</h3>
      <div className="cf-line-wrap">
        <svg
          className="cf-line-chart"
          viewBox={`0 0 ${chart.W} ${chart.H}`}
          role="img"
          aria-label="Biểu đồ dòng tiền 12 tháng"
        >
          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const y = chart.pad.t + chart.ph * (1 - t);
            const val = chart.maxY * t;
            return (
              <g key={t}>
                <line
                  x1={chart.pad.l}
                  x2={chart.pad.l + chart.pw}
                  y1={y}
                  y2={y}
                  stroke="#e5e5e5"
                />
                <text
                  x={chart.pad.l - 6}
                  y={y + 4}
                  textAnchor="end"
                  className="cf-axis-text"
                >
                  {fmt(val)}
                </text>
              </g>
            );
          })}
          {chart.paths.map((p) => (
            <path
              key={p.key}
              d={p.d}
              fill="none"
              stroke={p.color}
              strokeWidth="2.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          ))}
          {months.map((m, i) => (
            <g key={m.id}>
              {chart.paths.map((p) => (
                <circle
                  key={p.key}
                  cx={chart.xOf(i)}
                  cy={chart.yOf(m[p.key])}
                  r="3.5"
                  fill={p.color}
                />
              ))}
              <text
                x={chart.xOf(i)}
                y={chart.H - 8}
                textAnchor="middle"
                className="cf-axis-text"
              >
                {m.label}
              </text>
            </g>
          ))}
        </svg>
        <p className="cf-legend">
          <span className="cf-dot in" /> Thu &nbsp;
          <span className="cf-dot out" /> Chi &nbsp;
          <span className="cf-dot safe" /> Chi an toàn &nbsp;
          <span className="cf-dot risk" /> Chi mạo hiểm
        </p>
      </div>

      <div className="scroll">
        <table className="kaizen-table cf-table">
          <thead>
            <tr>
              <th>Tháng</th>
              <th>Loại</th>
              <th>Thu (tr)</th>
              <th>Chi (tr)</th>
              <th>Chi an toàn (tr)</th>
              <th>Chi mạo hiểm (tr)</th>
              <th>Ròng (tr)</th>
            </tr>
          </thead>
          <tbody>
            {months.map((m) => {
              const net = m.inflow - m.outflow;
              return (
                <tr key={m.id}>
                  <td>
                    <b>{m.label}</b>
                  </td>
                  <td>
                    <select
                      className="kaizen-select"
                      value={m.spendType}
                      aria-label={`Loại chi ${m.label}`}
                      onChange={(e) =>
                        updateSpendType(
                          m.id,
                          e.target.value as CashSpendType
                        )
                      }
                    >
                      {cashSpendTypes.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={m.inflow}
                      aria-label={`Thu ${m.label}`}
                      onChange={(e) =>
                        updateMonth(m.id, "inflow", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={m.outflow}
                      aria-label={`Chi ${m.label}`}
                      onChange={(e) =>
                        updateMonth(m.id, "outflow", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={m.safeOutflow}
                      aria-label={`Chi an toàn ${m.label}`}
                      onChange={(e) =>
                        updateMonth(m.id, "safeOutflow", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="any"
                      value={m.riskOutflow}
                      aria-label={`Chi mạo hiểm ${m.label}`}
                      onChange={(e) =>
                        updateMonth(m.id, "riskOutflow", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <b style={{ color: net >= 0 ? "#16877c" : "var(--teal)" }}>
                      {fmt(net)}
                    </b>
                  </td>
                </tr>
              );
            })}
            <tr>
              <td>
                <b>Cả năm</b>
              </td>
              <td>—</td>
              <td>
                <b>{fmt(monthTotals.inflow)}</b>
              </td>
              <td>
                <b>{fmt(monthTotals.outflow)}</b>
              </td>
              <td>
                <b>{fmt(monthTotals.safeOutflow)}</b>
              </td>
              <td>
                <b>{fmt(monthTotals.riskOutflow)}</b>
              </td>
              <td>
                <b
                  style={{
                    color: monthTotals.net >= 0 ? "#16877c" : "var(--teal)",
                  }}
                >
                  {fmt(monthTotals.net)}
                </b>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3 className="cf-sub">Cổng giải ngân</h3>
      <div className="grid">
        {digitalTranches.map((t) => (
          <div className="tile" key={t.name}>
            <small>{t.name}</small>
            <div className="big">{fmt(t.amount)} tr</div>
            <p>{t.gate}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
