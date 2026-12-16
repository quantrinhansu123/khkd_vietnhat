"use client";

import { useState } from "react";
import { kpis } from "@/lib/data";
import { loadCostRows } from "@/lib/costStorage";
import { projectKpi } from "@/lib/kpiSimulation";
import styles from "./KpiInvestment.module.css";

const perspectives = ["Tài chính", "Khách hàng", "Quy trình", "Phát triển nhân sự"] as const;
type Perspective = typeof perspectives[number];
type Weights = Record<Perspective, number>;
const fmt = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const signed = (value: number) => `${value > 0 ? "+" : ""}${fmt(value)}`;
const rateNames = new Set(["Hài lòng", "Giữ chân khách hàng", "Đúng hạn", "Tỷ lệ sai sót", "Báo cáo", "Giữ chân nhân sự", "Nhân sự đạt chuẩn"]);

export default function KpiInvestment({ quarter, baselineWeights, weights, allocate, onApply }: {
  quarter: string; baselineWeights: Weights; weights: Weights;
  allocate: (weights: Weights, perspective: Perspective, value: number) => Weights;
  onApply: (weights: Weights) => void;
}) {
  const [budget, setBudget] = useState(() => loadCostRows().reduce((sum, row) => sum + row.yearly, 0) / 4);
  const [increase, setIncrease] = useState(0);
  const [draft, setDraft] = useState({ ...weights });
  const [metrics, setMetrics] = useState(() => kpis.map((kpi) => ({ baseline: kpi.target, sensitivity: 1 })));
  const afterBudget = budget * (1 + increase / 100);
  const totalWeight = perspectives.reduce((sum, perspective) => sum + draft[perspective], 0);
  return <div>
    <h3 id="kpi-investment-title">Chi tiết đầu tư và tác động KPI · {quarter}</h3>
    <p>Mô phỏng theo giả định: hệ số 1 nghĩa là đầu tư tăng 10% thì chỉ số tăng 10%; với chỉ số càng thấp càng tốt, giá trị giảm theo tỷ lệ nghịch. Có thể sửa mốc KPI và hệ số cho từng chỉ số.</p>
    <div className={styles.controls}>
      <label>Ngân sách gốc của quý (triệu đồng)
        <input type="number" min={0} step="any" value={budget} onChange={(event) => {
          const value = Number(event.target.value); if (Number.isFinite(value) && value >= 0) setBudget(value);
        }} />
      </label>
      <label>Thay đổi tổng đầu tư (%)
        <input type="number" min={-100} max={1000} step={1} value={increase} onChange={(event) => {
          const value = Number(event.target.value); if (Number.isFinite(value)) setIncrease(Math.max(-100, Math.min(1000, value)));
        }} />
      </label>
      <div><span>Ngân sách sau điều chỉnh</span><strong className={styles.total} aria-live="polite">{fmt(afterBudget)} tr</strong></div>
    </div>
    <p className={styles.note}>Ngân sách gốc mặc định bằng ¼ ngân sách năm. Mốc KPI lấy từ kế hoạch tham chiếu, chưa phải số đo thực tế của quý; hãy sửa theo dữ liệu của bạn.</p>
    <div className="scroll">
      <table className="kaizen-table">
        <caption>Phân bổ đầu tư theo viễn cảnh · Tổng tỷ trọng {fmt(totalWeight)}%</caption>
        <thead><tr><th>Viễn cảnh</th><th>Tỷ trọng gốc</th><th>Tỷ trọng mới (%)</th><th>Đầu tư gốc (tr)</th><th>Đầu tư mới (tr)</th><th>Thay đổi đầu tư</th></tr></thead>
        <tbody>{perspectives.map((perspective) => {
          const before = budget * baselineWeights[perspective] / 100;
          const after = afterBudget * draft[perspective] / 100;
          return <tr key={perspective}>
            <td>{perspective}</td><td>{fmt(baselineWeights[perspective])}%</td>
            <td><input type="number" aria-label={`Tỷ trọng đầu tư ${perspective}`} min={0} max={100} step={1} value={draft[perspective]}
              onChange={(event) => setDraft(allocate(draft, perspective, Number(event.target.value)))} /></td>
            <td>{fmt(before)}</td><td>{fmt(after)}</td><td>{before > 0 ? `${signed((after / before - 1) * 100)}%` : "Chưa có mức gốc"}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <h4>Các chỉ số dự kiến sau điều chỉnh</h4>
    <div className="scroll">
      <table className="kaizen-table">
        <thead><tr><th>Viễn cảnh</th><th>Chỉ số</th><th>Mốc gốc</th><th>Hệ số tác động</th><th>Dự kiến</th><th>Chênh lệch</th><th>Thay đổi (%)</th></tr></thead>
        <tbody>{kpis.map((kpi, index) => {
          const perspective = kpi.perspective as Perspective;
          const projection = projectKpi({
            ...metrics[index], beforeBudget: budget * baselineWeights[perspective] / 100,
            afterBudget: afterBudget * draft[perspective] / 100, lowerIsBetter: kpi.lowerIsBetter,
            ceiling: rateNames.has(kpi.name) ? 100 : undefined,
          });
          return <tr key={kpi.name}>
            <td>{perspective}</td><td>{kpi.name}{kpi.lowerIsBetter && <small className={styles.note}> · Càng thấp càng tốt</small>}<small className={styles.note}>{kpi.unit.trim() || "số lượng"}</small></td>
            <td><input type="number" aria-label={`Mốc gốc ${kpi.name}`} min={0} max={rateNames.has(kpi.name) ? 100 : undefined} step="any" value={metrics[index].baseline} onChange={(event) => {
              const value = Number(event.target.value); if (Number.isFinite(value) && value >= 0) setMetrics((previous) => previous.map((metric, i) => i === index ? { ...metric, baseline: rateNames.has(kpi.name) ? Math.min(100, value) : value } : metric));
            }} /></td>
            <td><input type="number" aria-label={`Hệ số tác động ${kpi.name}`} min={0} max={5} step={0.1} value={metrics[index].sensitivity} onChange={(event) => {
              const value = Number(event.target.value); if (Number.isFinite(value) && value >= 0) setMetrics((previous) => previous.map((metric, i) => i === index ? { ...metric, sensitivity: Math.min(5, value) } : metric));
            }} /></td>
            <td>{projection ? fmt(projection.projected) : "Chưa đủ cơ sở"}</td>
            <td>{projection ? `${signed(projection.change)}${kpi.unit}` : "—"}</td>
            <td>{projection?.percent != null ? `${signed(projection.percent)}%` : "—"}</td>
          </tr>;
        })}</tbody>
      </table>
    </div>
    <p className={styles.note}>Công thức: KPI mới = mốc gốc × (đầu tư mới / đầu tư gốc)^hệ số; số mũ âm cho chỉ số càng thấp càng tốt. Các tỷ lệ được giới hạn trong 0–100%. Mức đầu tư gốc bằng 0 cần được bổ sung trước khi so sánh.</p>
    <div className={styles.actions}>
      <button type="button" onClick={() => { setIncrease(0); setDraft({ ...baselineWeights }); setMetrics(kpis.map((kpi) => ({ baseline: kpi.target, sensitivity: 1 }))); }}>Đặt lại mô phỏng</button>
      <button type="button" onClick={() => onApply(draft)}>Áp dụng tỷ trọng vào quý</button>
    </div>
    <p className={styles.note}>Các giá trị mô phỏng chỉ dùng để so sánh. Nút Áp dụng chỉ cập nhật tỷ trọng trên bảng BSC; bấm Lưu trọng số để lưu thay đổi.</p>
  </div>;
}
