import Image from "next/image";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="header-brand">
          <Image
            src="/logo-viet-nhat-ipt.png"
            alt="Việt Nhật IPT"
            width={176}
            height={176}
            className="header-logo"
            priority
          />
        </div>
        <div className="header-copy">
          <small>Hệ thống quản trị chiến lược</small>
          <h1>Kế hoạch kinh doanh 2027</h1>
        </div>
      </div>
    </header>
  );
}
