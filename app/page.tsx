import CostOverview from "@/components/CostOverview";
import { disbursementOverview, digitalTranches, overview } from "@/lib/data";

export default function OverviewPage() {
  return (
    <>
      <section id="overview">
        <h2>01 / Tổng quan mục tiêu</h2>
        <div className="grid">
          {overview.map((item) => (
            <div className="tile" key={item.label}>
              <small>{item.label}</small>
              <div className="big">{item.value}</div>
            </div>
          ))}
        </div>
      </section>

      <section id="disbursement">
        <h2>01b / Tổng quan giải ngân</h2>
        <p>
          Ngân sách Kinh doanh số 2027 giải ngân theo 3 cổng; điều kiện mở cổng
          gắn KPI khách mới, CPL và biên đơn.
        </p>
        <div className="grid">
          {disbursementOverview.map((item) => (
            <div className="tile" key={item.label}>
              <small>{item.label}</small>
              <div className="big">{item.value}</div>
            </div>
          ))}
        </div>
        <div className="grid" style={{ marginTop: 16 }}>
          {digitalTranches.map((t) => (
            <div className="tile" key={t.name}>
              <small>{t.name}</small>
              <div className="big">{t.amount.toLocaleString("vi-VN")} tr</div>
              <p>{t.gate}</p>
            </div>
          ))}
        </div>
      </section>

      <CostOverview />
    </>
  );
}
