"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { resourcePillars } from "@/lib/data";
import KpiInvestment from "@/components/KpiInvestment";
import investmentStyles from "./KpiInvestment.module.css";

type Perspective = (typeof PERSPECTIVES)[number];
type WeightMap = Record<Perspective, number>;
type Quarter = "Q1" | "Q2" | "Q3" | "Q4";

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
const LOCAL_WEIGHTS_KEY = "bsc-quarter-weights";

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
  const target = Math.max(0, Math.min(100, Math.round(Number.isFinite(raw) ? raw : 0)));
  const othersOld = PERSPECTIVES.filter((p) => p !== perspective).reduce(
    (s, p) => s + (weights[p] || 0),
    0
  );
  const othersNew = 100 - target;
  const next = { ...weights };
  next[perspective] = target;
  const portions = PERSPECTIVES.filter((p) => p !== perspective).map((p) => {
    const exact = othersOld > 0 ? weights[p] / othersOld * othersNew * 10 : othersNew * 10 / 3;
    return { perspective: p, units: Math.floor(exact), remainder: exact - Math.floor(exact) };
  });
  let remaining = Math.round(othersNew * 10) - portions.reduce((sum, portion) => sum + portion.units, 0);
  portions.sort((a, b) => b.remainder - a.remainder);
  for (const portion of portions) {
    if (remaining > 0) { portion.units++; remaining--; }
    next[portion.perspective] = portion.units / 10;
  }
  return next;
}

export default function KpiBoard() {
  const [ready, setReady] = useState(false);
  const [loadingWeights, setLoadingWeights] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<Quarter | null>(null);
  const [simulationQuarter, setSimulationQuarter] = useState<Quarter | null>(null);
  const [baselineWeights, setBaselineWeights] = useState(QUARTER_DEFAULTS);
  const investmentDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (simulationQuarter) investmentDialog.current?.showModal();
  }, [simulationQuarter]);
  function openQuarter(quarter: Quarter) {
    setSelected(quarter);
    if (!loadingWeights && !saving) setSimulationQuarter(quarter);
  }
  const [resourceItems, setResourceItems] = useState<Record<string, string[]> | null>(null);
  const [resourceError, setResourceError] = useState(false);

  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    fetch("/api/bsc-resource-pillars", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const rows: { pillar: string; items: string[] }[] = await response.json();
        setResourceItems(Object.fromEntries(rows.map(({ pillar, items }) => [pillar, items])));
        setResourceError(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setResourceError(true);
      });
    return () => controller.abort();
  }, [selected]);
  const [quarterWeights, setQuarterWeights] = useState<Record<Quarter, WeightMap>>(
    () => ({
      Q1: { ...QUARTER_DEFAULTS.Q1 },
      Q2: { ...QUARTER_DEFAULTS.Q2 },
      Q3: { ...QUARTER_DEFAULTS.Q3 },
      Q4: { ...QUARTER_DEFAULTS.Q4 },
    })
  );

  useEffect(() => {
    void (async () => {
      try {
        const response = await fetch("/api/bsc-weights", { cache: "no-store" });
        if (!response.ok) throw new Error();
        const loaded = await response.json();
        setQuarterWeights(loaded);
        setBaselineWeights(loaded);
        setReady(true);
      } catch {
        try {
          const stored = localStorage.getItem(LOCAL_WEIGHTS_KEY);
          if (stored) {
            const weights = JSON.parse(stored) as Record<Quarter, WeightMap>;
            const valid = QUARTERS.every(({ id }) => {
              const values = PERSPECTIVES.map((perspective) => weights?.[id]?.[perspective]);
              return values.every((value) => Number.isFinite(value) && value >= 0 && value <= 100)
                && Math.abs(values.reduce((sum, value) => sum + value, 0) - 100) < 0.001;
            });
            if (valid) {
              setQuarterWeights(weights);
              setBaselineWeights(weights);
            }
          }
        } catch {
          setMessage("Không đọc được trọng số đã lưu trên trình duyệt.");
        }
      } finally {
        setLoadingWeights(false);
      }
    })();
  }, []);

  async function saveWeights() {
    setSaving(true);
    setMessage("");
    try {
      if (!ready) {
        localStorage.setItem(LOCAL_WEIGHTS_KEY, JSON.stringify(quarterWeights));
        setBaselineWeights(quarterWeights);
        setDirty(false);
        setMessage("Đã lưu trọng số trên trình duyệt này.");
        return;
      }
      const response = await fetch("/api/bsc-weights", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(quarterWeights),
      });
      if (!response.ok) throw new Error();
      setBaselineWeights(quarterWeights);
      setDirty(false);
      setMessage("Đã lưu trọng số trên Supabase.");
    } catch {
      setMessage("Không lưu được trọng số. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  }

  function setQuarterPerspective(
    quarter: Quarter,
    perspective: Perspective,
    raw: number
  ) {
    setDirty(true);
    setMessage("");
    setQuarterWeights((prev) => ({
      ...prev,
      [quarter]: allocateWeight(prev[quarter], perspective, raw),
    }));
  }

  return (
    <section id="kpi">
      <h2>03 / Bảng điểm BSC và KPI</h2>
      <p>Bấm vào một quý để xem bảng mô phỏng đầu tư và tác động lên KPI. Kéo thanh để chỉnh trọng số viễn cảnh.</p>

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
              onClick={() => openQuarter(q.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openQuarter(q.id);
                }
              }}
              aria-expanded={active}
              aria-haspopup="dialog"
              aria-controls="kpi-investment-dialog"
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
                          disabled={loadingWeights || saving}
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
              <button type="button" disabled={loadingWeights || saving} onClick={(event) => { event.stopPropagation(); openQuarter(q.id); }}
                onKeyDown={(event) => event.stopPropagation()} style={{ marginTop: 16 }}>
                Xem chi tiết đầu tư và KPI
              </button>
            </div>
          );
        })}
      </div>
      <dialog id="kpi-investment-dialog" ref={investmentDialog} className={investmentStyles.dialog} aria-labelledby="kpi-investment-title"
        onClose={() => setSimulationQuarter(null)}>
        <div className={investmentStyles.close}><button type="button" onClick={() => investmentDialog.current?.close()}>Đóng</button></div>
        {simulationQuarter && <KpiInvestment key={simulationQuarter} quarter={QUARTERS.find((quarter) => quarter.id === simulationQuarter)!.label}
          baselineWeights={baselineWeights[simulationQuarter]} weights={quarterWeights[simulationQuarter]} allocate={allocateWeight}
          onApply={(weights) => {
            setQuarterWeights((previous) => ({ ...previous, [simulationQuarter]: { ...weights } }));
            setDirty(true);
            setMessage("");
            investmentDialog.current?.close();
          }} />}
      </dialog>
      {selected && (
        <section id="kpi-resource-details" aria-labelledby="kpi-resource-heading">
          <h3 id="kpi-resource-heading">
            Chi tiết các nguồn lực · {QUARTERS.find((quarter) => quarter.id === selected)?.label}
          </h3>
          {resourceError && <p role="status">Không tải được dữ liệu Supabase. Bảng hiển thị các mục mặc định nếu chưa có dữ liệu đã tải.</p>}
          {!resourceItems && !resourceError ? <p role="status">Đang tải nguồn lực…</p> : (
            <div className="scroll">
              <table className="kaizen-table" aria-labelledby="kpi-resource-heading">
                <thead>
                  <tr>
                    <th scope="col">Trụ cột</th>
                    <th scope="col">Quy mô / mục tiêu</th>
                    <th scope="col">Chi tiết</th>
                    <th scope="col">Viễn cảnh và trọng số quý</th>
                  </tr>
                </thead>
                <tbody>
                  {resourcePillars.map((pillar) => {
                    const items = resourceItems?.[pillar.name] ?? pillar.detail;
                    return (
                      <tr key={pillar.name}>
                        <th scope="row">{pillar.name}</th>
                        <td>{pillar.figure}</td>
                        <td>{items.length ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : "—"}</td>
                        <td>
                          {pillar.feeds.map((feed) => {
                            const perspective = feed === "Phát triển" ? "Phát triển nhân sự" : feed;
                            const weight = Math.round(quarterWeights[selected][perspective] * 10) / 10;
                            return <div key={feed}>{perspective} · {weight}%</div>;
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      <div className="cf-toolbar" style={{ marginTop: 14 }}>
        <button type="button" onClick={() => void saveWeights()} disabled={loadingWeights || !dirty || saving}>
          {saving ? "Đang lưu…" : "Lưu tỷ trọng"}
        </button>
        <span role="status">{message || (dirty ? "Có thay đổi chưa lưu." : "")}</span>
        {!loadingWeights && !ready && <span>Tỷ trọng được lưu trên trình duyệt này.</span>}
      </div>

    </section>
  );
}
