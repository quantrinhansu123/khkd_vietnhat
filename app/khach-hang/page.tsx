"use client";

import { useState } from "react";
import CrmCare from "@/components/CrmCare";
import CustomerTable from "@/components/CustomerTable";

export default function CustomerPage() {
  const [showScripts, setShowScripts] = useState(false);
  return (
    <>
      <div className="nav-group-switch" role="group" aria-label="Nội dung khách hàng">
        <button type="button" aria-controls="customer-list-panel" aria-pressed={!showScripts} onClick={() => setShowScripts(false)}>
          Danh sách khách hàng
        </button>
        <button type="button" aria-controls="customer-scripts-panel" aria-pressed={showScripts} onClick={() => setShowScripts(true)}>
          Kịch bản chuyển đổi
        </button>
      </div>
      <div id="customer-list-panel" hidden={showScripts}><CustomerTable /></div>
      <section id="customer-scripts-panel" hidden={!showScripts} aria-labelledby="customer-scripts-heading">
        <h2 id="customer-scripts-heading">Kịch bản chuyển đổi</h2>
        <CrmCare scriptsOnly />
      </section>
    </>
  );
}
