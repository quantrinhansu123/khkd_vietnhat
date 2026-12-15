"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import { funnelStagesSeed, type FunnelStage } from "@/lib/data";

type Row = FunnelStage & { id: string };

function newId() {
  return `funnel-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const fmt = (n: number) => n.toLocaleString("vi-VN");

function pct(from: number, to: number) {
  if (from <= 0) return "—";
  return `${((to / from) * 100).toFixed(1)}%`;
}

export default function CustomerFunnel() {
  const [rows, setRows] = useState<Row[]>(() =>
    funnelStagesSeed.map((s) => ({ ...s, id: newId() }))
  );

  const overall = useMemo(() => {
    const first = rows[0]?.volume ?? 0;
    const last = rows[rows.length - 1]?.volume ?? 0;
    return pct(first, last);
  }, [rows]);

  const funnelGeom = useMemo(() => {
    const n = Math.max(rows.length, 1);
    const VW = 560;
    const BAND = 56;
    const GAP = 16;
    const VH = n * BAND + Math.max(0, n - 1) * GAP;
    const topFrac = 0.96;
    const botFrac = 0.4;
    const widthAt = (t: number) => VW * (topFrac + (botFrac - topFrac) * t);

    const bands = rows.map((r, i) => {
      const t0 = i / n;
      const t1 = (i + 1) / n;
      const y0 = i * (BAND + GAP);
      const y1 = y0 + BAND;
      const w0 = widthAt(t0);
      const w1 = widthAt(t1);
      const cx = VW / 2;
      const points = [
        `${cx - w0 / 2},${y0}`,
        `${cx + w0 / 2},${y0}`,
        `${cx + w1 / 2},${y1}`,
        `${cx - w1 / 2},${y1}`,
      ].join(" ");
      return {
        ...r,
        points,
        midY: (y0 + y1) / 2,
        chipY: y1 + GAP / 2 - 9,
        next: rows[i + 1],
      };
    });

    return { VW, VH, bands };
  }, [rows]);

  function update(
    id: string,
    key: "name" | "meaning" | "owner" | "kpi" | "volume",
    value: string
  ) {
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        if (key === "volume") {
          const n = Number(value);
          return { ...r, volume: Number.isFinite(n) && n >= 0 ? n : 0 };
        }
        return { ...r, [key]: value };
      })
    );
  }

  function addStage() {
    setRows((prev) => [
      ...prev,
      {
        id: newId(),
        key: `stage-${prev.length + 1}`,
        name: "Giai đoạn mới",
        meaning: "",
        owner: "",
        kpi: "",
        volume: 0,
        color: "#64748b",
      },
    ]);
  }

  function removeStage(id: string) {
    setRows((prev) => (prev.length <= 2 ? prev : prev.filter((r) => r.id !== id)));
  }

  return (
    <section id="pheu">
      <h2>Phễu khách hàng</h2>
      <p>
        Theo dõi chuyển đổi từ <b>Nhận biết → Lead → Tư vấn → Báo giá → Chốt →
        Mua lại</b>. Sửa số lượng từng tầng để xem tỷ lệ chuyển đổi cập nhật
        ngay — bổ trợ AIDA, tiếp cận Biết–Hiểu–Tin–Yêu và CRM.
      </p>

      <div className="funnel-summary">
        <div>
          <small>Tỷ lệ phễu tổng</small>
          <b>{overall}</b>
          <span>
            {rows[0]?.name ?? "Đầu"} → {rows[rows.length - 1]?.name ?? "Cuối"}
          </span>
        </div>
        <div>
          <small>Đầu phễu</small>
          <b>{fmt(rows[0]?.volume ?? 0)}</b>
          <span>{rows[0]?.kpi || "Volume"}</span>
        </div>
        <div>
          <small>Cuối phễu</small>
          <b>{fmt(rows[rows.length - 1]?.volume ?? 0)}</b>
          <span>{rows[rows.length - 1]?.kpi || "Volume"}</span>
        </div>
      </div>

      <div className="funnel-viz">
        <svg
          className="funnel-svg"
          viewBox={`0 0 ${funnelGeom.VW} ${funnelGeom.VH}`}
          role="img"
          aria-label="Phễu chuyển đổi khách hàng"
        >
          <defs>
            {funnelGeom.bands.map((b) => (
              <linearGradient
                key={`g-${b.id}`}
                id={`funnel-g-${b.id}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={b.color} stopOpacity="0.95" />
                <stop offset="100%" stopColor={b.color} stopOpacity="0.72" />
              </linearGradient>
            ))}
          </defs>

          {funnelGeom.bands.map((b) => (
            <g key={b.id}>
              <polygon
                points={b.points}
                fill={`url(#funnel-g-${b.id})`}
                stroke="#fff"
                strokeWidth="1.5"
              />
              <text
                x={funnelGeom.VW / 2}
                y={b.midY - 7}
                textAnchor="middle"
                className="funnel-svg-name"
              >
                {b.name}
              </text>
              <text
                x={funnelGeom.VW / 2}
                y={b.midY + 12}
                textAnchor="middle"
                className="funnel-svg-vol"
              >
                {fmt(b.volume)}
              </text>
              {b.next && (
                <g>
                  <rect
                    x={funnelGeom.VW / 2 - 30}
                    y={b.chipY}
                    width="60"
                    height="18"
                    rx="9"
                    fill="#fff"
                    stroke={b.color}
                    strokeWidth="1.25"
                  />
                  <text
                    x={funnelGeom.VW / 2}
                    y={b.chipY + 12.5}
                    textAnchor="middle"
                    className="funnel-svg-conv"
                    fill={b.color}
                  >
                    {pct(b.volume, b.next.volume)}
                  </text>
                </g>
              )}
            </g>
          ))}
        </svg>
      </div>

      <div className="funnel-toolbar">
        <p className="funnel-sub">Bảng giai đoạn — chỉnh volume để đo chuyển đổi</p>
        <button type="button" onClick={addStage}>
          + Thêm giai đoạn
        </button>
      </div>

      <div className="scroll">
        <table className="kaizen-table funnel-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Giai đoạn</th>
              <th>Ý nghĩa</th>
              <th>Phụ trách</th>
              <th>KPI</th>
              <th>Số lượng</th>
              <th>→ tầng sau</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const next = rows[i + 1];
              return (
                <tr key={r.id}>
                  <td>
                    <span
                      className="funnel-dot"
                      style={{ background: r.color }}
                      aria-hidden
                    />
                    {i + 1}
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={r.name}
                      onChange={(e) => update(r.id, "name", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={r.meaning}
                      onChange={(e) => update(r.id, "meaning", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={r.owner}
                      onChange={(e) => update(r.id, "owner", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      value={r.kpi}
                      onChange={(e) => update(r.id, "kpi", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      className="kaizen-input"
                      type="number"
                      min={0}
                      value={r.volume}
                      onChange={(e) => update(r.id, "volume", e.target.value)}
                    />
                  </td>
                  <td className="funnel-conv">
                    {next ? pct(r.volume, next.volume) : "—"}
                  </td>
                  <td>
                    <RowActions>
                      <button
                        type="button"
                        className="bcg-del"
                        onClick={() => removeStage(r.id)}
                        disabled={rows.length <= 2}
                        aria-label={`Xóa ${r.name}`}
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
    </section>
  );
}
