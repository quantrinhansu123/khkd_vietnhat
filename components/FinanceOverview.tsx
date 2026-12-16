"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CashFlowScenarios from "@/components/CashFlowScenarios";
import { COST_STORAGE_KEY, MONTHLY_COST_STORAGE_KEY, loadCostMonths, loadCostRows, type CostMonth, type CostRow } from "@/lib/costStorage";
import { financeSummary, type FinanceLine } from "@/lib/financeSummary";
import styles from "./FinanceOverview.module.css";

const balanceKey = "khkd-finance-opening-balance-v1";
const fmt = (value: number) => value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
const monthNumbers = Array.from({ length: 12 }, (_, index) => index + 1);

function Lines({ lines }: { lines: FinanceLine[] }) {
  return <>{lines.map((line) => <div className={styles.row} key={line.id}>
    <span>{line.name}<small>Tháng {line.month}{line.note ? ` · ${line.note}` : ""}</small></span>
    <strong>{fmt(line.amount)} tr</strong>
  </div>)}</>;
}

export default function FinanceOverview() {
  const [months, setMonths] = useState<CostMonth[]>([]);
  const [costs, setCosts] = useState<CostRow[]>([]);
  const [fromMonth, setFromMonth] = useState(1);
  const [toMonth, setToMonth] = useState(12);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function load() {
      try {
        const savedMonths = loadCostMonths();
        if (localStorage.getItem(MONTHLY_COST_STORAGE_KEY) && !savedMonths) throw new Error();
        const savedBalance = Number(localStorage.getItem(balanceKey) ?? 0);
        if (!Number.isFinite(savedBalance)) throw new Error();
        setMonths(savedMonths ?? []);
        setCosts(loadCostRows());
        setOpeningBalance(savedBalance);
        setError("");
        setReady(true);
      } catch { setError("Không thể đọc dữ liệu tài chính trên trình duyệt. Vui lòng tải lại trang."); }
    }
    function storageChanged(event: StorageEvent) {
      if (!event.key || [COST_STORAGE_KEY, MONTHLY_COST_STORAGE_KEY, balanceKey].includes(event.key)) load();
    }
    load();
    window.addEventListener("focus", load);
    window.addEventListener("storage", storageChanged);
    return () => { window.removeEventListener("focus", load); window.removeEventListener("storage", storageChanged); };
  }, []);

  const summary = financeSummary(months, costs, fromMonth, toMonth);
  const period = fromMonth === toMonth ? `Tháng ${fromMonth}` : `Tháng ${fromMonth}–${toMonth}`;
  const startingBalance = openingBalance + summary.previousNet;
  const money = (value: number) => ready ? `${fmt(value)} tr` : "…";

  function updateOpening(raw: string) {
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    try {
      localStorage.setItem(balanceKey, String(value));
      setOpeningBalance(value);
      setError("");
    } catch { setError("Không thể lưu số dư đầu năm. Vui lòng thử lại."); }
  }

  return <section className={styles.finance}>
    <div className={styles.header}>
      <div><h2>Tài chính 2027</h2><p>Thu nhập, chi phí và số dư · Đơn vị: triệu đồng</p></div>
      <Link href="/co-cau-chi-phi">Quản lý thu / chi</Link>
    </div>
    <div className={styles.filters}>
      <label>Từ tháng <select value={fromMonth} onChange={(event) => {
        const month = Number(event.target.value); setFromMonth(month); setToMonth((end) => Math.max(end, month));
      }}>{monthNumbers.map((month) => <option key={month} value={month}>{month}</option>)}</select></label>
      <label>Đến tháng <select value={toMonth} onChange={(event) => {
        const month = Number(event.target.value); setToMonth(month); setFromMonth((start) => Math.min(start, month));
      }}>{monthNumbers.map((month) => <option key={month} value={month}>{month}</option>)}</select></label>
    </div>
    {error && <p role="alert">{error}</p>}
    <div className={styles.columns}>
      <div className={styles.column}>
        <h3>Thu nhập</h3>
        <Lines lines={summary.income} />
        {!summary.income.length && <p className={styles.empty}>{ready ? "Chưa có khoản thu trong kỳ." : "Đang tải…"}</p>}
        <div className={styles.total}><span>Tổng thu nhập</span><strong>{money(summary.totalIncome)}</strong></div>
      </div>
      <div className={styles.column}>
        <h3>Chi phí</h3>
        {summary.expenses.map((group, index) => <div className={styles.row} key={index}>
          <span>{group.name}</span><strong>{money(group.amount)}</strong>
        </div>)}
        {!summary.expenses.length && <p className={styles.empty}>Chưa có hạng mục chi phí.</p>}
        <div className={styles.total}><span>Tổng chi phí</span><strong>{money(summary.totalExpense)}</strong></div>
      </div>
    </div>
    <div className={styles.balance}>
      <label className={styles.opening}>Số dư đầu năm <input type="number" step="any" disabled={!ready} value={openingBalance} onChange={(event) => updateOpening(event.target.value)} /> tr</label>
      <span>Số dư đầu kỳ · {period}<strong style={{ display: "block" }}>{money(startingBalance)}</strong></span>
    </div>
    <div className={styles.balance} aria-live="polite">
      <span>{summary.net >= 0 ? "Thặng dư" : "Thâm hụt"}<small>Thu nhập − Chi phí · {period}</small></span>
      <strong>{money(summary.net)}</strong>
    </div>
    <div className={styles.balance} aria-live="polite">
      <span>Số dư cuối kỳ<small>Số dư đầu kỳ + Thu nhập − Chi phí</small></span>
      <strong>{money(startingBalance + summary.net)}</strong>
    </div>
    <h3 style={{ marginTop: 24 }}>Chi tiết ngân sách</h3>
    <details className={styles.group}>
      <summary><span>Thu nhập</span><strong>{money(summary.totalIncome)}</strong></summary>
      <Lines lines={summary.income} />
      {!summary.income.length && <p className={styles.empty}>Chưa có khoản thu trong kỳ.</p>}
    </details>
    {summary.expenses.map((group, index) => <details key={index} className={styles.group}>
      <summary><span>{group.name}</span><strong>{money(group.amount)}</strong></summary>
      <Lines lines={group.lines} />
      {!group.lines.length && <p className={styles.empty}>Chưa có khoản chi trong kỳ.</p>}
    </details>)}
    <p className={styles.empty}>Số liệu lấy từ bảng phân bổ theo tháng tại Cơ cấu chi phí.</p>
    <details className={styles.reference}>
      <summary>Kịch bản và kế hoạch dòng tiền tham khảo</summary>
      <CashFlowScenarios />
    </details>
  </section>;
}
