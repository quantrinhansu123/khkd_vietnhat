import { perspectiveColors, resourcePillars } from "@/lib/data";

const foundations = [
  "Quản trị dữ liệu",
  "Tuân thủ bảo vệ dữ liệu cá nhân",
  "Phối hợp Sales – CSKH – Kinh doanh số",
];

export default function ResourcePillars() {
  return (
    <div className="temple">
      <h3>Trụ cột nguồn lực nâng đỡ bản đồ BSC</h3>

      <div className="temple-roof">
        MỤC TIÊU 2027: 30 TỶ · BSC: TÀI CHÍNH · KHÁCH HÀNG · QUY TRÌNH · PHÁT
        TRIỂN
      </div>

      <div className="pillars">
        {resourcePillars.map((p) => (
          <div className="pillar" key={p.name}>
            <div className="pillar-head">
              <b>{p.name}</b>
              <span className="pillar-figure">{p.figure}</span>
            </div>
            <div className="pillar-cards">
              {p.detail.map((d) => (
                <div className="pillar-card" key={d}>
                  {d}
                </div>
              ))}
            </div>
            <div className="chips">
              {p.feeds.map((f) => (
                <span
                  key={f}
                  className="chip"
                  style={{ background: perspectiveColors[f] }}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="temple-base">
        <div className="base-title">NỀN MÓNG</div>
        <div className="base-cells">
          {foundations.map((f) => (
            <div className="base-cell" key={f}>
              {f}
            </div>
          ))}
        </div>
      </div>
      <p className="temple-note">
        Nhãn màu cho biết trụ cột nuôi viễn cảnh BSC nào. Số liệu lấy từ đề án
        CSKH và kế hoạch Kinh doanh số.
      </p>
    </div>
  );
}
