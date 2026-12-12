import Image from "next/image";

export default function SiteHeader() {
  return (
    <header>
      <div className="header-inner">
        <Image
          src="/logo-viet-nhat-ipt.png"
          alt="Việt Nhật IPT"
          width={320}
          height={120}
          className="header-logo"
          priority
        />
        <div className="header-copy">
          <small>Hệ thống quản trị chiến lược · Việt Nhật IPT</small>
          <h1>Mục tiêu · BSC · KPI · SWOT · TOWS</h1>
          <p>Kế hoạch doanh nghiệp 2027 — từ mục tiêu đến thực thi</p>
        </div>
      </div>
    </header>
  );
}
