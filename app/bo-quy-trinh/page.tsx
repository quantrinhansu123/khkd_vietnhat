const modules = [
  ["BHTY", "Tiếp cận khách hàng theo bốn bước Biết, Hiểu, Tin và Yêu."],
  ["AIDA", "Xây dựng điểm chạm qua bốn giai đoạn: thu hút, tạo quan tâm, khơi gợi mong muốn và thúc đẩy hành động."],
  ["Phễu khách hàng", "Mô tả hành trình từ nhận biết, hỏi hàng, tư vấn và báo giá đến mua hàng và mua lại."],
  ["Khung 6P", "Rà soát các yếu tố cần phối hợp khi xây dựng phương án kinh doanh."],
  ["SWOT", "Nhận diện điểm mạnh, điểm yếu, cơ hội và thách thức."],
  ["TOWS", "Kết hợp các yếu tố SWOT để đề xuất hướng hành động."],
  ["Phân tích đối thủ", "So sánh sản phẩm, giá, kênh bán và điểm khác biệt trên thị trường."],
  ["SMART", "Xác định mục tiêu cụ thể, đo được, khả thi, phù hợp và có thời hạn."],
  ["Kaizen", "Ghi nhận vấn đề, đề xuất cải tiến và đánh giá kết quả."],
] as const;

const groups = [
  { title: "Quy trình", items: ["Kaizen", "SWOT", "TOWS", "SMART"] },
  { title: "Khách hàng", items: ["AIDA", "BHTY", "Phễu khách hàng"] },
  { title: "MKT", items: ["Khung 6P", "Phân tích đối thủ"] },
];

export default function ProcessKitPage() {
  return (
    <div id="product-kit" className="product-kit" role="region" aria-labelledby="product-kit-title">
      <div className="product-kit-head">
        <h2 id="product-kit-title">Giới thiệu bộ quy trình vận hành</h2>
        <p>Các phương pháp tham khảo để xây dựng kế hoạch kinh doanh, tiếp cận khách hàng và cải tiến quy trình.</p>
      </div>
      <div className="product-kit-body">
        {groups.map(({ title, items }) => (
          <div key={title} style={{ marginBottom: 20 }}>
            <h3>{title}</h3>
            <div className="grid">
              {items.map((name) => (
                <article className="tile" key={name}>
                  <h4 style={{ margin: "0 0 8px" }}>{name}</h4>
                  <p style={{ margin: 0 }}>{modules.find(([label]) => label === name)?.[1]}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
