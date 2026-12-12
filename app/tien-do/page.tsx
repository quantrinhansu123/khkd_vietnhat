import Timeline from "@/components/Timeline";

export default function ProgressPage() {
  return (
    <>
      <Timeline />
      <section>
        <h2>Cơ chế đánh giá</h2>
        <p>
          <b>Hàng tuần:</b> tiến độ hành động. <b>Hàng tháng:</b> KPI phòng ban.{" "}
          <b>Hàng quý:</b> rà soát SWOT và BSC. <b>6 tháng:</b> đánh giá giữa năm.{" "}
          <b>Cuối năm:</b> tổng kết và xây dựng chiến lược mới.
        </p>
      </section>
    </>
  );
}
