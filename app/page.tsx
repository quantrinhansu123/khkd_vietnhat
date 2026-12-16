import CostOverview from "@/components/CostOverview";
import OverviewTargets from "@/components/OverviewTargets";
import { overview } from "@/lib/data";
import RegionalSalesMap from "@/components/RegionalSalesMap";

export default function OverviewPage() {
  return (
    <>
      <div className="overview-panels">
        <section id="overview">
          <h2>Tổng quan mục tiêu</h2>
          <div className="grid cost-summary-grid">
            {overview.map((item) => (
              <div className="tile" key={item.label}>
                <small>{item.label}</small>
                <div className="big">{item.value}</div>
              </div>
            ))}
          </div>
          <OverviewTargets />
        </section>

        <CostOverview />
      </div>
      <RegionalSalesMap />
    </>
  );
}
