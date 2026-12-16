"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import shapes from "@/lib/vietnamProvinces.json";
import { previousMonth, provinces, revenueChange, type RegionalRecord } from "@/lib/regionalSales";
import styles from "./RegionalSalesMap.module.css";

type Data = { rows: RegionalRecord[]; counts: Record<string, number>; unmatched: number };
const fmt = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const money = (value: number | null) => value === null ? "Chưa nhập" : `${fmt(value)} tr`;
const compact = (value: number) => value >= 1000 ? `${fmt(value / 1000)}k` : fmt(value);
const currentMonth = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit" }).format(new Date());
function Trend({ current, previous }: { current: number | null; previous: number | null }) {
  const trend = revenueChange(current, previous);
  if (trend.amount === null) return <span className={styles.muted}>Chưa đủ dữ liệu</span>;
  return <span className={styles.trend} data-direction={trend.direction}>
    {trend.direction === "up" ? "↑" : trend.direction === "down" ? "↓" : "→"} {trend.label}
    <small>{fmt(Math.abs(trend.amount))} tr{trend.percent !== null ? ` (${fmt(Math.abs(trend.percent))}%)` : trend.amount > 0 ? " · Phát sinh mới" : ""}</small>
  </span>;
}

export default function RegionalSalesMap() {
  const [month, setMonth] = useState("2027-01");
  const [selected, setSelected] = useState("01");
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [metric, setMetric] = useState<"customers" | "revenue">("revenue");
  const [zoom, setZoom] = useState(1);
  const [data, setData] = useState<Data>({ rows: [], counts: {}, unmatched: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const [editor, setEditor] = useState<{ code: string; revenue: string; customers: string; automatic: boolean } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => { setMonth(currentMonth()); }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    fetch(`/api/regional-sales?month=${month}`, { cache: "no-store", signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setData(result);
    }).catch((err) => { if (!controller.signal.aborted) setError(err.message || "Không tải được số liệu theo tỉnh."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [month, reload]);
  useEffect(() => { if (editor) dialog.current?.showModal(); }, [editor]);

  const lastMonth = previousMonth(month);
  const rows = useMemo(() => provinces.map((province) => {
    const current = data.rows.find((row) => row.province_code === province.code && row.month === month);
    const previous = data.rows.find((row) => row.province_code === province.code && row.month === lastMonth);
    return { ...province, customers: current?.customers ?? data.counts[province.code] ?? 0,
      automatic: current?.customers == null, revenue: current?.revenue ?? null, previous: previous?.revenue ?? null };
  }), [data, month, lastMonth]);
  const selectedRow = rows.find((row) => row.code === selected)!;
  const visible = rows.filter((row) => row.name.toLocaleLowerCase("vi").includes(query.toLocaleLowerCase("vi")));
  const maximumRevenue = Math.max(0, ...rows.map((row) => row.revenue ?? 0));
  const entered = rows.filter((row) => row.revenue !== null);
  const totalRevenue = entered.reduce((sum, row) => sum + row.revenue!, 0);
  const mapLabels = useMemo(() => {
    const labels = shapes.map((province) => {
      const row = rows.find((entry) => entry.code === province.code)!;
      const value = metric === "customers" ? row.customers : row.revenue;
      const text = loading || error || value === null ? "—" : compact(value);
      return { ...province, x: province.center[0], y: province.center[1], text, width: Math.max(26, text.length * 6 + 12) };
    });
    // Separate nearby labels while retaining leader lines to their provinces.
    for (let iteration = 0; iteration < 100; iteration++) {
      let overlap = false;
      for (let i = 0; i < labels.length; i++) for (let j = i + 1; j < labels.length; j++) {
        const a = labels[i], b = labels[j];
        const dx = b.x - a.x, dy = b.y - a.y;
        const requiredX = (a.width + b.width) / 2 + 3;
        if (Math.abs(dx) < requiredX && Math.abs(dy) < 20) {
          overlap = true;
          const push = (20 - Math.abs(dy)) / 2 + 0.2;
          const direction = dy >= 0 ? 1 : -1;
          a.y -= push * direction; b.y += push * direction;
        }
      }
      for (const label of labels) label.y = Math.max(18, Math.min(600, label.y));
      if (!overlap) break;
    }
    return labels;
  }, [rows, metric, loading, error]);

  function edit(code = selected) {
    const row = data.rows.find((entry) => entry.province_code === code && entry.month === month);
    setError("");
    setEditor({ code, revenue: row?.revenue == null ? "" : String(row.revenue), customers: row?.customers == null ? "" : String(row.customers), automatic: row?.customers == null });
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editor || saving) return;
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/regional-sales", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        province_code: editor.code, month, revenue: editor.revenue.trim() === "" ? null : Number(editor.revenue),
        customers: editor.automatic ? null : editor.customers.trim() === "" ? null : Number(editor.customers),
      }) });
      const saved: RegionalRecord & { error?: string } = await response.json();
      if (!response.ok) throw new Error(saved.error);
      setData((previous) => ({ ...previous, rows: [...previous.rows.filter((row) => row.province_code !== saved.province_code || row.month !== saved.month), saved] }));
      setSelected(editor.code);
      dialog.current?.close();
    } catch (err) { setError(err instanceof Error ? err.message : "Không lưu được số liệu."); }
    finally { setSaving(false); }
  }

  return <section className={styles.section} id="regional-sales" aria-labelledby="regional-sales-heading">
    <div className={styles.header}>
      <div><h2 id="regional-sales-heading">Bản đồ khách hàng và doanh số Việt Nam</h2><p>Chọn tỉnh/thành để xem khách hàng và doanh số so với tháng trước.</p></div>
      <button type="button" disabled={loading || !!error} onClick={() => edit()}>+ Nhập số liệu</button>
    </div>
    <div className={styles.toolbar}>
      <label>Tháng <input type="month" min="2000-01" max="2099-12" value={month} onChange={(event) => {
        if (/^20\d{2}-(0[1-9]|1[0-2])$/.test(event.target.value)) setMonth(event.target.value);
      }} /></label>
      <label>Tìm tỉnh/thành <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tên tỉnh/thành…" /></label>
      <button type="button" disabled={loading} onClick={() => setReload((previous) => previous + 1)}>Làm mới</button>
    </div>
    {error && !editor && <p role="alert">{error}</p>}
    {loading && <p role="status">Đang tải số liệu theo tỉnh…</p>}
    <div className={styles.overview}>
      <div><small>Khách hàng tại các tỉnh</small><strong>{loading || error ? "—" : fmt(rows.reduce((sum, row) => sum + row.customers, 0))}</strong></div>
      <div><small>Doanh số đã nhập · {month}</small><strong>{loading || error ? "—" : entered.length ? money(totalRevenue) : "Chưa nhập"}</strong></div>
      <div><small>Tỉnh đã có doanh số</small><strong>{loading || error ? "—" : `${entered.length} / ${provinces.length}`}</strong></div>
    </div>
    <div className={styles.layout}>
      <div className={styles.mapPanel}>
        <div className={styles.mapToolbar}>
          <div className={styles.metricToggle} role="group" aria-label="Thông số hiển thị trên bản đồ">
            <button type="button" aria-pressed={metric === "customers"} onClick={() => setMetric("customers")}>Số khách hàng</button>
            <button type="button" aria-pressed={metric === "revenue"} onClick={() => setMetric("revenue")}>Doanh số</button>
          </div>
          <div>
            <button type="button" aria-label="Thu nhỏ bản đồ" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - 0.25))}>−</button>
            <span>{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Phóng to bản đồ" disabled={zoom >= 2} onClick={() => setZoom((value) => Math.min(2, value + 0.25))}>+</button>
            <button type="button" onClick={() => setZoom(1)}>Toàn cảnh</button>
          </div>
        </div>
        <p className={styles.mapCaption}>{metric === "customers" ? "Số khách hàng trên từng tỉnh" : "Doanh số từng tỉnh (triệu đồng)"}</p>
        <div className={styles.mapViewport}>
        <svg viewBox="15 5 570 610" className={styles.map} style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }} role="group" aria-label={`Bản đồ Việt Nam tô màu theo doanh số tháng ${month}, hiển thị ${metric === "customers" ? "khách hàng" : "doanh số"}`}>
          <rect x="15" y="5" width="570" height="610" fill="#fafcfd" />
          {shapes.map((province) => {
            const row = rows.find((entry) => entry.code === province.code)!;
            const fill = loading || error || row.revenue === null ? "#e8edf0" : `hsl(210 70% ${95 - Math.sqrt(row.revenue / (maximumRevenue || 1)) * 60}%)`;
            return <path key={province.code} d={province.path} fill={fill} fillRule="evenodd" className={styles.province}
              data-active={selected === province.code} role="button" tabIndex={0} aria-pressed={selected === province.code}
              aria-label={`${province.name}: ${loading || error ? "chưa tải dữ liệu" : `${row.customers} khách; doanh số ${money(row.revenue)}`}`}
              onMouseEnter={() => setHovered(province.code)} onMouseLeave={() => setHovered(null)}
              onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) setFocused(province.code); }} onBlur={() => setFocused(null)}
              onClick={() => setSelected(province.code)} onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); setSelected(province.code); }
              }}>
              <title>{province.name}{!loading && !error ? ` · ${row.customers} khách · ${money(row.revenue)}` : ""}</title>
            </path>;
          })}
          <g pointerEvents="none" aria-hidden="true">
            {mapLabels.filter((label) => label.code === (hovered ?? focused) && Math.hypot(label.x - label.center[0], label.y - label.center[1]) > 4).map((label) => (
              <line key={label.code} x1={label.center[0]} y1={label.center[1]} x2={label.x} y2={label.y} stroke="#64748b" strokeWidth="0.7" />
            ))}
            {mapLabels.filter((label) => label.code === (hovered ?? focused)).map((label) => <g key={label.code} transform={`translate(${label.x}, ${label.y})`}>
              <rect x={-label.width / 2} y="-8.5" width={label.width} height="17" rx="5" fill="#fff" stroke={selected === label.code ? "#ed1c24" : "#94a3b8"} strokeWidth="0.8" />
              <text textAnchor="middle" dy="3.5" fontSize="9.5" fontWeight="600" fill="#111">{label.text}</text>
            </g>)}
          </g>
        </svg>
        </div>
        <div className={styles.colorLegend} aria-label="Thang màu doanh số">
          <span>Doanh số tháng {month}:</span>
          <span className={styles.colorScale}><span>0</span><span className={styles.colorRamp} aria-hidden="true" /><span>{loading || error ? "—" : money(maximumRevenue)}</span></span>
          <span className={styles.noData}><i aria-hidden="true" /> Chưa nhập</span>
        </div>
        <p className={styles.legend}>Rê chuột vào tỉnh để hiện số liệu, hoặc dùng phím Tab để chọn tỉnh. {metric === "customers" ? "0 = chưa có khách trong danh bạ hoặc số liệu tháng." : "— = chưa nhập doanh số; 0 = đã nhập doanh số bằng 0. Đơn vị: triệu đồng."} Màu càng đậm, doanh số tháng đang chọn càng cao; màu xám là chưa nhập doanh số. Bấm vào tỉnh để xem chi tiết.</p>
      </div>
      <div className={styles.details}>
        <div className={styles.provinceHeading}><h3>{selectedRow.name}</h3><button type="button" disabled={loading || !!error} onClick={() => edit()}>Nhập / Sửa</button></div>
        <dl className={styles.metrics}>
          <div><dt>Khách hàng</dt><dd>{loading || error ? "—" : fmt(selectedRow.customers)}</dd><small>{selectedRow.automatic ? "Theo danh bạ hiện tại" : `Số liệu đã nhập cho ${month}`}</small></div>
          <div><dt>Doanh số · {month}</dt><dd>{loading || error ? "—" : money(selectedRow.revenue)}</dd></div>
          <div><dt>Doanh số · {lastMonth}</dt><dd>{loading || error ? "—" : money(selectedRow.previous)}</dd></div>
          <div><dt>So với tháng trước</dt><dd>{loading || error ? "—" : <Trend current={selectedRow.revenue} previous={selectedRow.previous} />}</dd></div>
        </dl>
        <p className={styles.note}>Đơn vị doanh số: triệu đồng. Khách hàng tự đếm theo địa chỉ trong danh bạ hiện tại, hoặc dùng số liệu tháng đã nhập. Địa chỉ tỉnh cũ được quy về tỉnh mới.</p>
        {!loading && !error && data.unmatched > 0 && <p className={styles.note}>Có {fmt(data.unmatched)} khách chưa xác định được tỉnh từ địa chỉ, chưa cộng vào bản đồ.</p>}
        <div className={styles.tableScroll}>
          <table className="kaizen-table">
            <thead><tr><th>Tỉnh/thành</th><th>Khách hàng</th><th>Doanh số {month} (tr)</th><th>Doanh số {lastMonth} (tr)</th><th>Tăng / giảm</th><th /></tr></thead>
            <tbody>{visible.map((row) => <tr key={row.code} data-selected={selected === row.code}>
              <td><button type="button" className={styles.provinceLink} onClick={() => setSelected(row.code)}>{row.name}</button></td>
              <td>{loading || error ? "—" : fmt(row.customers)}</td>
              <td>{loading || error ? "—" : row.revenue === null ? "Chưa nhập" : fmt(row.revenue)}</td>
              <td>{loading || error ? "—" : row.previous === null ? "Chưa nhập" : fmt(row.previous)}</td>
              <td>{loading || error ? "—" : <Trend current={row.revenue} previous={row.previous} />}</td>
              <td><button type="button" disabled={loading || !!error} onClick={() => edit(row.code)}>Sửa</button></td>
            </tr>)}
            {!visible.length && <tr><td colSpan={6}>Không tìm thấy tỉnh/thành.</td></tr>}</tbody>
          </table>
        </div>
      </div>
    </div>
    <dialog ref={dialog} className="cost-detail-modal personnel-dialog" aria-labelledby="regional-editor-title"
      onCancel={(event) => { if (saving) event.preventDefault(); }} onClose={() => { setEditor(null); setError(""); }}>
      {editor && <form onSubmit={save}>
        <h3 id="regional-editor-title">Số liệu tỉnh/tháng · {month}</h3>
        <fieldset disabled={saving} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          <p><label>Tỉnh/thành <select className="kaizen-input" value={editor.code} autoFocus onChange={(event) => edit(event.target.value)}>
            {provinces.map((province) => <option key={province.code} value={province.code}>{province.name}</option>)}
          </select></label></p>
          <p><label>Doanh số (triệu đồng) <input className="kaizen-input" type="number" min={0} max={1e15} step={0.01} value={editor.revenue} onChange={(event) => setEditor({ ...editor, revenue: event.target.value })} placeholder="Để trống nếu chưa có số liệu" /></label></p>
          <p><label><input type="checkbox" checked={editor.automatic} onChange={(event) => setEditor({ ...editor, automatic: event.target.checked })} /> Tự đếm khách hàng từ danh bạ</label></p>
          {editor.automatic ? <p>Danh bạ hiện tại: {data.counts[editor.code] ?? 0} khách.</p> : <p><label>Số khách hàng của tháng <input className="kaizen-input" required type="number" min={0} max={2147483647} step={1} value={editor.customers} onChange={(event) => setEditor({ ...editor, customers: event.target.value })} /></label></p>}
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="cost-modal-actions"><button type="button" disabled={saving} onClick={() => dialog.current?.close()}>Hủy</button><button type="submit" disabled={saving}>{saving ? "Đang lưu…" : "Lưu số liệu"}</button></div>
      </form>}
    </dialog>
  </section>;
}
