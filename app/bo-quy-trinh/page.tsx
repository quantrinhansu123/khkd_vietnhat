import AidaTouchpoints from "@/components/AidaTouchpoints";
import BcgMatrix from "@/components/BcgMatrix";
import Business6P from "@/components/Business6P";
import CompetitorAnalysis from "@/components/CompetitorAnalysis";
import CrmCare from "@/components/CrmCare";
import CustomerApproach from "@/components/CustomerApproach";
import CustomerFunnel from "@/components/CustomerFunnel";
import KaizenJournal from "@/components/KaizenJournal";
import SmartProcess from "@/components/SmartProcess";
import SwotMatrix from "@/components/SwotMatrix";
import { tows } from "@/lib/data";

export default function ProcessKitPage() {
  return (
    <div
      id="product-kit"
      className="product-kit"
      role="region"
      aria-labelledby="product-kit-title"
    >
      <div className="product-kit-head">
        <small>Deliverable sản phẩm</small>
        <h2 id="product-kit-title">
          Sản phẩm nhận được bộ quy trình vận hành bằng app
        </h2>
        <p>
          Gói công cụ trong app: tiếp cận khách hàng, AIDA, phễu khách hàng,
          khung 6P, SWOT, TOWS, BCG, phân tích đối thủ, CRM CSKH, SMART và nhật
          ký Kaizen — vận hành thống nhất trên một hệ thống.
        </p>
        <div className="product-kit-toc">
          <a href="#approach">Tiếp cận KH</a>
          <a href="#aida">AIDA</a>
          <a href="#pheu">Phễu khách hàng</a>
          <a href="#six-p">6P</a>
          <a href="#swot">SWOT</a>
          <a href="#tows">TOWS</a>
          <a href="#bcg">BCG khách hàng</a>
          <a href="#doi-thu">Phân tích đối thủ</a>
          <a href="#crm">CRM CSKH</a>
          <a href="#smart">SMART</a>
          <a href="#kaizen">Nhật ký Kaizen</a>
        </div>
      </div>

      <div className="product-kit-body">
        <CustomerApproach />
        <AidaTouchpoints />
        <CustomerFunnel />
        <Business6P />

        <SwotMatrix />

        <section id="tows">
          <h2>05 / Ma trận chiến lược TOWS</h2>
          <div className="grid">
            {tows.map((block) => (
              <div className={`tile ${block.tone}`} key={block.code}>
                <h3>{block.code}</h3>
                <b>{block.strategy}</b>
                <p>{block.actions}</p>
              </div>
            ))}
          </div>
        </section>

        <BcgMatrix />
        <CompetitorAnalysis />
        <CrmCare />
        <SmartProcess />
        <KaizenJournal />
      </div>
    </div>
  );
}
