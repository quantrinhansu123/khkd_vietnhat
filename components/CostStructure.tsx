"use client";

import { useEffect, useState } from "react";
import { digitalChannels } from "@/lib/data";
import MonthlyCostAllocation from "@/components/MonthlyCostAllocation";
import {
  defaultCostRows,
  loadCostRows,
  type CostRow,
} from "@/lib/costStorage";

const fmt = (value: number) =>
  value.toLocaleString("vi-VN", { maximumFractionDigits: 2 });

export default function CostStructure() {
  const [rows, setRows] = useState<CostRow[]>(defaultCostRows);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setRows(loadCostRows());
    setReady(true);
  }, []);

  return (
    <section id="cost-structure">
      <h2>11 / Cơ cấu chi phí 2027</h2>
      <p>Chi phí đã phân bổ theo khoảng tháng được chọn. Đơn vị: triệu đồng.</p>

      <MonthlyCostAllocation costs={rows} costsReady={ready} />
      <h3 className="cf-sub">
        Ngân sách quảng cáo theo kênh — kế hoạch tham khảo ban đầu
      </h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Kênh</th>
              <th scope="col">Ngân sách năm (tr)</th>
            </tr>
          </thead>
          <tbody>
            {digitalChannels.map((channel) => (
              <tr key={channel.name}>
                <th scope="row">{channel.name}</th>
                <td>{fmt(channel.ads)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng quảng cáo</th>
              <td>
                <b>
                  {fmt(
                    digitalChannels.reduce((sum, channel) => sum + channel.ads, 0)
                  )}
                </b>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <p>
        Bảng kênh là kế hoạch ban đầu, không tự thay đổi khi sửa khoản mục và
        không cộng thêm vào tổng chi phí phía trên.
      </p>
    </section>
  );
}
