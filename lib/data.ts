export type SwotItem = {
  title: string;
  tone: "s" | "w" | "o" | "t";
  items: string[];
};

export type TowsItem = {
  code: string;
  tone: "s" | "w" | "o" | "t";
  strategy: string;
  actions: string;
};

export type KpiRow = {
  swot: string;
  perspective: string;
  name: string;
  target: number;
  unit: string;
  weight: number;
  /** Tháng kế hoạch (1–12), có thể là mốc bắt đầu / tháng trọng tâm */
  month: number;
  lowerIsBetter?: boolean;
};

export type ActionItem = {
  name: string;
  owner: string;
  time: string;
  start: number;
  end: number;
  /** Trục Eisenhower */
  urgent: boolean;
  important: boolean;
};

/** Thứ tự lưới 2×2: trái→phải = Không gấp→Gấp, trên→dưới = Quan trọng→Ít quan trọng */
export const eisenhowerQuads = [
  {
    key: "plan",
    title: "Không gấp · Quan trọng",
    hint: "Lên lịch / đầu tư",
    urgent: false,
    important: true,
    color: "#3478c9",
  },
  {
    key: "do",
    title: "Gấp · Quan trọng",
    hint: "Làm ngay",
    urgent: true,
    important: true,
    color: "#d65a5a",
  },
  {
    key: "later",
    title: "Không gấp · Ít quan trọng",
    hint: "Làm sau / cắt bỏ",
    urgent: false,
    important: false,
    color: "#64748b",
  },
  {
    key: "delegate",
    title: "Gấp · Ít quan trọng",
    hint: "Ủy thác",
    urgent: true,
    important: false,
    color: "#d78a25",
  },
] as const;

export const overview = [
  { label: "Doanh thu tăng thêm", value: "30 tỷ" },
  { label: "Lợi nhuận", value: "5% đến 15%" },
  { label: "Tiết giảm chi phí", value: "20%" },
];

/** Tổng quan giải ngân KD số 2027 (triệu đồng) */
export const disbursementOverview = [
  { label: "Hạn mức năm (3% × 30 tỷ)", value: "900 tr" },
  { label: "Đợt 1 – Quý I", value: "240 tr" },
  { label: "Đợt 2 – Quý II", value: "210 tr" },
  { label: "Đợt 3 – Quý III–IV", value: "450 tr" },
];

export const flowSteps = [
  "Mục tiêu",
  "BSC",
  "KPI",
  "SWOT",
  "TOWS",
  "Hành động",
];

export const swot: SwotItem[] = [
  {
    title: "S – Điểm mạnh",
    tone: "s",
    items: [
      "Nhân sự có kinh nghiệm",
      "Khách hàng ổn định",
      "Chất lượng sản phẩm, dịch vụ",
      "Năng lực vận hành",
      "Uy tín thị trường",
    ],
  },
  {
    title: "W – Điểm yếu",
    tone: "w",
    items: [
      "Chi phí vận hành cao",
      "Quy trình chưa đồng bộ",
      "Năng suất chưa tối ưu",
      "Công nghệ quản lý hạn chế",
      "Thiếu hệ thống KPI",
    ],
  },
  {
    title: "O – Cơ hội",
    tone: "o",
    items: [
      "Mở rộng thị trường",
      "Nhu cầu khách hàng mới",
      "Chuyển đổi số",
      "Hợp tác đối tác",
      "Ứng dụng AI",
    ],
  },
  {
    title: "T – Thách thức",
    tone: "t",
    items: [
      "Cạnh tranh cao",
      "Biến động nguyên vật liệu",
      "Biến động kinh tế",
      "Mất khách hàng",
      "Cạnh tranh nhân lực",
    ],
  },
];

export const tows: TowsItem[] = [
  {
    code: "SO",
    tone: "s",
    strategy: "Phát huy điểm mạnh, tận dụng cơ hội",
    actions: "Mở rộng thị trường, phát triển sản phẩm",
  },
  {
    code: "WO",
    tone: "o",
    strategy: "Khắc phục điểm yếu, tận dụng cơ hội",
    actions: "Chuyển đổi số, đào tạo, chuẩn hóa",
  },
  {
    code: "ST",
    tone: "t",
    strategy: "Phát huy điểm mạnh, hạn chế thách thức",
    actions: "Chất lượng, chăm sóc khách hàng",
  },
  {
    code: "WT",
    tone: "w",
    strategy: "Giảm điểm yếu, phòng tránh rủi ro",
    actions: "Kiểm soát chi phí, quản trị rủi ro",
  },
];

export const strategyLayers = [
  {
    title: "TÀI CHÍNH · 40%",
    detail: "Tăng doanh thu • Tăng lợi nhuận • Giảm chi phí",
    background: "#eaf7ef",
  },
  {
    title: "KHÁCH HÀNG · 25%",
    detail: "Phát triển khách hàng • Hài lòng • Giữ chân",
    background: "#eaf3ff",
  },
  {
    title: "QUY TRÌNH NỘI BỘ · 20%",
    detail: "Chuẩn hóa • Giảm sai sót • Cải tiến",
    background: "#fff5e5",
  },
  {
    title: "HỌC HỎI VÀ PHÁT TRIỂN · 15%",
    detail: "Đào tạo • Công nghệ • Giữ nhân tài",
    background: "#f2eafa",
  },
];

export const kpis: KpiRow[] = [
  { swot: "SO", perspective: "Tài chính", name: "Doanh số", target: 30, unit: " tỷ", weight: 15, month: 12 },
  { swot: "SO", perspective: "Tài chính", name: "Tăng lợi nhuận", target: 15, unit: "%", weight: 15, month: 12 },
  { swot: "WT", perspective: "Tài chính", name: "Tiết giảm chi phí", target: 20, unit: "%", weight: 10, month: 6 },
  { swot: "ST", perspective: "Khách hàng", name: "Hài lòng", target: 90, unit: "%", weight: 10, month: 12 },
  { swot: "SO", perspective: "Khách hàng", name: "Tăng khách hàng mới", target: 20, unit: "%", weight: 10, month: 3 },
  { swot: "ST", perspective: "Khách hàng", name: "Giữ chân khách hàng", target: 85, unit: "%", weight: 5, month: 12 },
  { swot: "WO", perspective: "Quy trình", name: "Đúng hạn", target: 95, unit: "%", weight: 4, month: 3 },
  {
    swot: "WT",
    perspective: "Quy trình",
    name: "Tỷ lệ sai sót",
    target: 2,
    unit: "%",
    weight: 4,
    month: 6,
    lowerIsBetter: true,
  },
  { swot: "WO", perspective: "Quy trình", name: "Sáng kiến", target: 4, unit: "", weight: 4, month: 4 },
  { swot: "WO", perspective: "Quy trình", name: "Báo cáo", target: 95, unit: "%", weight: 4, month: 1 },
  { swot: "WO", perspective: "Quy trình", name: "Cải tiến Kaizen", target: 4, unit: "", weight: 4, month: 1 },
  { swot: "WO", perspective: "Phát triển nhân sự", name: "Đào tạo", target: 24, unit: " giờ/người", weight: 5, month: 3 },
  { swot: "ST", perspective: "Phát triển nhân sự", name: "Giữ chân nhân sự", target: 90, unit: "%", weight: 5, month: 12 },
  { swot: "WO", perspective: "Phát triển nhân sự", name: "Nhân sự đạt chuẩn", target: 90, unit: "%", weight: 5, month: 6 },
];

export const actions: ActionItem[] = [
  { name: "Phân tích SWOT", owner: "Ban giám đốc", time: "T1", start: 1, end: 1, urgent: true, important: true },
  { name: "Xây dựng TOWS", owner: "Ban giám đốc", time: "T1–2", start: 1, end: 2, urgent: true, important: true },
  { name: "Xây dựng BSC", owner: "Ban giám đốc", time: "T2", start: 2, end: 2, urgent: true, important: true },
  { name: "Phân bổ KPI", owner: "Trưởng phòng", time: "T2–3", start: 2, end: 3, urgent: true, important: true },
  { name: "Thành lập Nhóm KD số (tuyển, tracking, landing)", owner: "Kinh doanh số", time: "T1–2", start: 1, end: 2, urgent: true, important: true },
  { name: "Cổng giải ngân KD số lần 1", owner: "Ban giám đốc", time: "T3", start: 3, end: 3, urgent: true, important: true },
  { name: "Mở rộng thị trường", owner: "Kinh doanh", time: "T3–12", start: 3, end: 12, urgent: false, important: true },
  { name: "Chăm sóc khách hàng", owner: "CSKH", time: "Cả năm", start: 1, end: 12, urgent: false, important: true },
  { name: "Làm ấm khách cũ nhóm C–D qua Zalo/email", owner: "Kinh doanh số", time: "T2–12", start: 2, end: 12, urgent: false, important: true },
  { name: "Chạy quảng cáo Google, Facebook, Zalo", owner: "Kinh doanh số", time: "T2–12", start: 2, end: 12, urgent: false, important: true },
  { name: "Remarketing và tệp tương tự từ khách cũ", owner: "Kinh doanh số", time: "T4–12", start: 4, end: 12, urgent: false, important: true },
  { name: "Cổng giải ngân KD số lần 2", owner: "Ban giám đốc", time: "T6", start: 6, end: 6, urgent: false, important: true },
  { name: "Cổng giải ngân KD số lần 3", owner: "Ban giám đốc", time: "T9", start: 9, end: 9, urgent: false, important: true },
  { name: "Chuẩn hóa quy trình", owner: "Vận hành", time: "T3–6", start: 3, end: 6, urgent: false, important: true },
  { name: "Chuyển đổi số", owner: "IT", time: "T4–9", start: 4, end: 9, urgent: false, important: true },
  { name: "Kiểm soát chi phí", owner: "Tài chính", time: "Cả năm", start: 1, end: 12, urgent: false, important: true },
  { name: "Đào tạo nhân sự", owner: "Nhân sự", time: "Hàng quý", start: 1, end: 12, urgent: false, important: true },
  { name: "Đánh giá BSC", owner: "Ban giám đốc", time: "Hàng tháng", start: 1, end: 12, urgent: false, important: true },
  { name: "Rà soát SWOT", owner: "Ban giám đốc", time: "Hàng quý", start: 1, end: 12, urgent: false, important: true },
  { name: "Thử sàn TMDT (90 ngày)", owner: "Kinh doanh số", time: "T2–4", start: 2, end: 4, urgent: true, important: false },
];

// ===== Kế hoạch Kinh doanh số 2027 (đơn vị tiền: triệu đồng) =====
export const digitalCost = {
  oneOff: 45,
  rows: [
    { item: "Nhân sự (lương 28, bảo hiểm 6, phụ cấp 2, dự phòng 1, thưởng 5)", monthly: 42, yearly: 504 },
    { item: "Công cụ và nội dung (website/SEO 2, ZNS 2, chatbot 2, ảnh/video 2)", monthly: 8, yearly: 96 },
    { item: "Quảng cáo (15/20/25/25 theo quý)", monthly: 21.25, yearly: 255 },
  ],
};
export const digitalOpex = digitalCost.rows.reduce((s, r) => s + r.yearly, 0); // 855
export const digitalBudget = digitalOpex + digitalCost.oneOff; // 900

export const digitalTiles = [
  { label: "Hạn mức 2027 (3% × 30 tỷ)", value: "900 tr" },
  { label: "Khách mới từ kênh số", value: "120" },
  { label: "Doanh thu tăng thêm 2027", value: "30 tỷ" },
  { label: "Lợi nhuận mục tiêu", value: "10–15%" },
];

export const digitalChannels = [
  { name: "Google Search + SEO", ads: 102 },
  { name: "Facebook/Instagram", ads: 77 },
  { name: "Zalo Ads + Zalo OA", ads: 38 },
  { name: "Sàn TMDT (thử 90 ngày)", ads: 25 },
  { name: "Remarketing và tệp tương tự", ads: 13 },
];

export const digitalScenarios = [
  { name: "Thận trọng", customers: 80, revenue: 24000, margin: 0.1 },
  { name: "Cơ sở", customers: 120, revenue: 30000, margin: 0.12 },
  { name: "Tích cực", customers: 180, revenue: 36000, margin: 0.15 },
];

/** Kịch bản dòng tiền 2027 — đơn vị: triệu đồng */
export type CashFlowScenario = {
  name: string;
  /** Doanh thu ghi nhận trong năm */
  inflow: number;
  /** Chi phí / giải ngân (OPEX + đầu tư) */
  outflow: number;
  /** Biên góp ước tính (0–1) */
  margin: number;
  note: string;
};

export const cashFlowScenariosSeed: CashFlowScenario[] = [
  {
    name: "Thận trọng",
    inflow: 24000,
    outflow: 900,
    margin: 0.1,
    note: "Doanh thu tăng thêm ~24 tỷ; giải ngân chậm theo cổng",
  },
  {
    name: "Cơ sở",
    inflow: 30000,
    outflow: 900,
    margin: 0.12,
    note: "Mục tiêu +30 tỷ DT; hạn mức KD số 3% = 900 tr",
  },
  {
    name: "Tích cực",
    inflow: 36000,
    outflow: 900,
    margin: 0.15,
    note: "Vượt mục tiêu ~36 tỷ; biên lợi nhuận 10–15%",
  },
];

export type CashSpendType = "Chi an toàn" | "Chi mạo hiểm";

export const cashSpendTypes: CashSpendType[] = [
  "Chi an toàn",
  "Chi mạo hiểm",
];

export type CashFlowMonth = {
  month: number;
  label: string;
  inflow: number;
  outflow: number;
  /** Chi an toàn trong tháng */
  safeOutflow: number;
  /** Chi mạo hiểm trong tháng */
  riskOutflow: number;
  /** Loại chi chủ đạo của tháng */
  spendType: CashSpendType;
};

/** Phân bổ dòng tiền minh họa theo tháng (kịch bản Cơ sở: thu = 30.000 tr = 30 tỷ) */
export const cashFlowMonthsSeed: CashFlowMonth[] = [
  { month: 1, label: "T1", inflow: 800, outflow: 90, safeOutflow: 120, riskOutflow: 40, spendType: "Chi an toàn" },
  { month: 2, label: "T2", inflow: 1000, outflow: 75, safeOutflow: 100, riskOutflow: 35, spendType: "Chi an toàn" },
  { month: 3, label: "T3", inflow: 1400, outflow: 75, safeOutflow: 100, riskOutflow: 45, spendType: "Chi mạo hiểm" },
  { month: 4, label: "T4", inflow: 1600, outflow: 70, safeOutflow: 95, riskOutflow: 40, spendType: "Chi an toàn" },
  { month: 5, label: "T5", inflow: 2000, outflow: 70, safeOutflow: 95, riskOutflow: 50, spendType: "Chi mạo hiểm" },
  { month: 6, label: "T6", inflow: 2400, outflow: 70, safeOutflow: 95, riskOutflow: 45, spendType: "Chi an toàn" },
  { month: 7, label: "T7", inflow: 2600, outflow: 75, safeOutflow: 100, riskOutflow: 55, spendType: "Chi mạo hiểm" },
  { month: 8, label: "T8", inflow: 2800, outflow: 75, safeOutflow: 100, riskOutflow: 50, spendType: "Chi an toàn" },
  { month: 9, label: "T9", inflow: 3200, outflow: 75, safeOutflow: 100, riskOutflow: 60, spendType: "Chi mạo hiểm" },
  { month: 10, label: "T10", inflow: 3400, outflow: 75, safeOutflow: 100, riskOutflow: 55, spendType: "Chi an toàn" },
  { month: 11, label: "T11", inflow: 3800, outflow: 75, safeOutflow: 100, riskOutflow: 65, spendType: "Chi mạo hiểm" },
  { month: 12, label: "T12", inflow: 5000, outflow: 75, safeOutflow: 110, riskOutflow: 70, spendType: "Chi an toàn" },
];

export const digitalQuarters = {
  headers: ["Quý I", "Quý II", "Quý III", "Quý IV"],
  rows: [
    { name: "Chi quảng cáo (tr)", values: [45, 60, 75, 75] },
    { name: "Khách mới", values: [15, 30, 35, 40] },
    { name: "Doanh thu tăng thêm (tr)", values: [3200, 6000, 8600, 12200] },
    { name: "Lead khách cũ chuyển CSKH", values: [30, 60, 60, 50] },
  ],
};

export const digitalTranches = [
  { name: "Đợt 1 – Quý I (gồm đầu tư 45)", amount: 240, gate: "Phê duyệt kế hoạch" },
  { name: "Đợt 2 – Quý II", amount: 210, gate: "Tháng 3: ≥10 khách mới, CPL ≤250.000đ, ≥60% khách cũ có kênh liên lạc hợp lệ" },
  { name: "Đợt 3 – Quý III và IV", amount: 450, gate: "Tháng 6: ≥40 khách, QC/khách ≤3 tr, biên đơn đầu ≥5%. Tháng 9: ≥75 khách, QC/khách ≤2,1 tr, ≥25% mua lần 2" },
];

// ===== Trụ cột nguồn lực (số liệu lấy từ đề án CSKH và kế hoạch Kinh doanh số) =====
export type Perspective = "Tài chính" | "Khách hàng" | "Quy trình" | "Phát triển";

export const perspectiveColors: Record<Perspective, string> = {
  "Tài chính": "#16877c",
  "Khách hàng": "#3478c9",
  "Quy trình": "#d78a25",
  "Phát triển": "#8655ba",
};

export const resourcePillars: {
  name: string;
  figure: string;
  detail: string[];
  feeds: Perspective[];
}[] = [
  {
    name: "Nhân sự",
    figure: "4 người",
    detail: [
      "1 Trưởng nhóm kinh doanh số",
      "2 IT điều khiển đội quân AI",
      "1 nhân viên kinh doanh hỗ trợ CSKH",
      "1 AI tự động tìm khách hàng",
      "1 AI tự động phân tích đối thủ",
      "1 AI tự động tạo bài viết content",
      "Tiếp chạy quảng cáo",
      "Tăng SEO web",
    ],
    feeds: ["Khách hàng", "Phát triển"],
  },
  {
    name: "Khách hàng và dữ liệu",
    figure: "5.400 khách cũ",
    detail: ["Lâu không mua", "Chăm sóc làm ấm khách hàng", "Phân chia chăm sóc lại khách hàng", "Nghiên cứu hành vi data người dùng", "Phục vụ xây Bigdata Doanh nghiệp", "Tìm khách theo insight ẩn (VD: nhóm bán Shopee cần đóng hàng)"],
    feeds: ["Khách hàng", "Tài chính"],
  },
  {
    name: "Công nghệ",
    figure: "6 công cụ",
    detail: [
      "Phần mềm CRM Việt Nhật",
      "Tổng đài IP, Zalo OA",
      "Chatbot AI tự động trả lời khách",
      "AI hỗ trợ phân tích",
      "Công cụ phân tích đối thủ",
      "AI agent",
    ],
    feeds: ["Quy trình", "Phát triển"],
  },
  {
    name: "Quy trình",
    figure: "4 quy trình",
    detail: [
      "Báo cáo rõ ràng, đầy đủ",
      "Quy trình tiếp cận khách hàng: Biết – Hiểu – Tin – Yêu",
      "Kịch bản rõ ràng",
      "Đo lường và họp lại, thay đổi chiến lược",
    ],
    feeds: ["Quy trình", "Khách hàng"],
  },
  {
    name: "Vốn và ngân sách",
    figure: "Đầu tư hệ thống",
    detail: [
      "Chi phí chủ yếu đổ vào hệ thống",
      "Tái sử dụng được với các nhà máy khác",
      "Nhân bản được với nhiều nhân sự",
      "Chuyển thành tài sản của công ty",
    ],
    feeds: ["Tài chính"],
  },
  {
    name: "Chi phí",
    figure: "Tối ưu nhờ AI",
    detail: [
      "Tối ưu chi phí nhân sự: chỉ cần nhân sự trực điều khiển AI",
      "AI nâng trình độ: nhân sự mức lương 6đ làm được việc mức 8đ",
      "Xin ngân sách 3%",
      "Giải ngân theo hiệu quả, tiến độ công việc",
      "Đánh giá theo giai đoạn, giảm thiểu rủi ro",
    ],
    feeds: ["Tài chính", "Phát triển"],
  },
  {
    name: "Sản phẩm",
    figure: "Cải thiện SP",
    detail: ["Kinh doanh phục vụ lấy ý kiến để cải thiện SP"],
    feeds: ["Quy trình", "Khách hàng"],
  },
];

// ===== Ma trận BCG theo loại khách hàng =====
// Số khách mỗi nhóm lấy từ đề án CSKH (giả định lập kế hoạch).
// Khả năng quay lại và giá trị tương đối là SỐ MINH HỌA, cần thay bằng phân tích RFM từ dữ liệu thật.
export const BCG_POTENTIAL_CUT = 10; // % khả năng quay lại mua
export const BCG_VALUE_CUT = 1; // giá trị doanh thu lịch sử tương đối (1 = trung bình)

export type BcgCustomer = {
  name: string;
  potential: number; // khả năng quay lại mua (%)
  value: number; // giá trị doanh thu lịch sử so với trung bình
  customers: number; // số khách trong nhóm
};

export const bcgCustomers: BcgCustomer[] = [
  { name: "Nhóm A – ngừng 3–6 tháng", potential: 25, value: 1.3, customers: 1000 },
  { name: "Nhóm B – ngừng 6–12 tháng", potential: 12, value: 0.8, customers: 1300 },
  { name: "Nhóm C – ngừng 12–24 tháng", potential: 6, value: 1.2, customers: 1500 },
  { name: "Nhóm D – ngừng trên 24 tháng", potential: 3, value: 0.5, customers: 1600 },
];

export const bcgQuadrants = {
  star: {
    title: "Ngôi sao",
    color: "#219653",
    strategy:
      "Giá trị cao, dễ quay lại: ưu tiên số 1, Trưởng nhóm CSKH gọi trực tiếp, báo giá nhanh, bảo đảm công suất và giao đúng hạn.",
  },
  cow: {
    title: "Bò sữa",
    color: "#3478c9",
    strategy:
      "Giá trị lịch sử cao nhưng khó tự quay lại: tìm lý do ngừng mua, chăm sóc làm ấm bằng Zalo/email, ưu đãi theo sản lượng; chỉ gọi khi có phản hồi.",
  },
  question: {
    title: "Dấu hỏi",
    color: "#d78a25",
    strategy:
      "Dễ quay lại nhưng giá trị thấp: tự động hóa (Zalo, chatbot), tìm insight ẩn (VD: nhóm bán Shopee cần đóng hàng), bán kết hợp nhiều dòng để nâng giá trị đơn.",
  },
  dog: {
    title: "Chó",
    color: "#d65a5a",
    strategy:
      "Giá trị thấp, khó quay lại: xác minh dữ liệu trước, chỉ nhắn tự động chi phí thấp, không gọi chủ động; không chi quảng cáo riêng.",
  },
} as const;

export type BcgKey = keyof typeof bcgQuadrants;

export function bcgClass(p: { potential: number; value: number }): BcgKey {
  const highPotential = p.potential >= BCG_POTENTIAL_CUT;
  const highValue = p.value >= BCG_VALUE_CUT;
  if (highPotential && highValue) return "star";
  if (!highPotential && highValue) return "cow";
  if (highPotential && !highValue) return "question";
  return "dog";
}

export const business6P = [
  {
    code: "P1",
    name: "Product – Sản phẩm",
    detail: [
      "Xốp nổ, xốp hơi, xốp pham, vật liệu cách nhiệt",
      "Kinh doanh lấy ý kiến để cải thiện SP",
      "Đúng chất lượng, đúng công suất giao hàng",
    ],
    color: "#16877c",
  },
  {
    code: "P2",
    name: "Price – Giá",
    detail: [
      "Báo giá rõ, chiết khấu theo quy trình",
      "Biên gộp mục tiêu 10–15% lợi nhuận",
      "Giải ngân / ưu đãi theo hiệu quả tiến độ",
    ],
    color: "#3478c9",
  },
  {
    code: "P3",
    name: "Place – Phân phối",
    detail: [
      "Kênh trực tiếp + CSKH + Kinh doanh số",
      "Nhóm Facebook ngành, Zalo OA, website/SEO",
      "Thử sàn TMDT 90 ngày; ship toàn quốc",
    ],
    color: "#d78a25",
  },
  {
    code: "P4",
    name: "Promotion – Xúc tiến",
    detail: [
      "Quảng cáo Google, Facebook, Zalo",
      "App tự động đăng bài / phản hồi hỏi hàng",
      "Remarketing và tệp tương tự từ khách cũ",
    ],
    color: "#8655ba",
  },
  {
    code: "P5",
    name: "People – Con người",
    detail: [
      "Trưởng nhóm KD số + 2 IT điều khiển AI",
      "1 NV kinh doanh hỗ trợ CSKH",
      "AI tìm khách, phân tích đối thủ, tạo content",
    ],
    color: "#d65a5a",
  },
  {
    code: "P6",
    name: "Process – Quy trình",
    detail: [
      "Biết – Hiểu – Tin – Yêu",
      "Báo cáo rõ, kịch bản chuẩn, Kaizen",
      "Đo lường và họp lại thay đổi chiến lược",
    ],
    color: "#176b78",
  },
];

export const customerApproach = [
  {
    step: "Biết",
    title: "Nhận diện & xuất hiện",
    detail: [
      "Xuất hiện trên nhóm Facebook, Google, Zalo, SEO web",
      "App tự động đăng bài / phản hồi hỏi hàng",
      "Quảng cáo đúng insight (VD: shop Shopee cần đóng hàng)",
    ],
    color: "#3478c9",
  },
  {
    step: "Hiểu",
    title: "Nắm nhu cầu & ngữ cảnh",
    detail: [
      "Thu thập thông tin đơn hàng, địa điểm, số lượng",
      "AI phân tích hành vi và phân nhóm khách",
      "Tư vấn đúng sản phẩm (xốp nổ, hơi, cách nhiệt…)",
    ],
    color: "#16877c",
  },
  {
    step: "Tin",
    title: "Xây dựng niềm tin",
    detail: [
      "Báo giá rõ, giao đúng hạn, mẫu / chứng nhận",
      "Kịch bản CSKH thống nhất, chatbot hỗ trợ 24/7",
      "Chăm sóc khách cũ nhóm C–D, làm ấm lại quan hệ",
    ],
    color: "#d78a25",
  },
  {
    step: "Yêu",
    title: "Gắn bó & giới thiệu",
    detail: [
      "Chu kỳ chăm sóc, ưu đãi khách trung thành",
      "Lấy ý kiến cải thiện sản phẩm từ kinh doanh",
      "Khách giới thiệu thêm / mua lặp lại",
    ],
    color: "#8655ba",
  },
];

/** Phễu khách hàng — chuyển đổi từ nhận biết → chốt → mua lại */
export type FunnelStage = {
  key: string;
  name: string;
  meaning: string;
  owner: string;
  kpi: string;
  volume: number;
  color: string;
};

export const funnelStagesSeed: FunnelStage[] = [
  {
    key: "aware",
    name: "Nhận biết",
    meaning: "Khách thấy thương hiệu / sản phẩm trên kênh (FB, Google, Zalo, SEO).",
    owner: "KD số",
    kpi: "Impression, reach",
    volume: 12000,
    color: "#3478c9",
  },
  {
    key: "lead",
    name: "Lead hỏi hàng",
    meaning: "Tin nhắn, form, gọi hỏi xốp / carton / báo giá lần đầu.",
    owner: "CSKH",
    kpi: "Lead mới / tuần",
    volume: 980,
    color: "#16877c",
  },
  {
    key: "consult",
    name: "Tư vấn",
    meaning: "Đã tiếp nhận, làm rõ nhu cầu, phân nhóm A–D.",
    owner: "CSKH",
    kpi: "Tỷ lệ phản hồi ≤2h",
    volume: 420,
    color: "#d78a25",
  },
  {
    key: "quote",
    name: "Báo giá",
    meaning: "Đã gửi báo giá / mẫu; chờ phản hồi hoặc đàm phán.",
    owner: "Trưởng nhóm CSKH",
    kpi: "Số báo giá gửi",
    volume: 210,
    color: "#8655ba",
  },
  {
    key: "won",
    name: "Chốt đơn",
    meaning: "Đơn thành công, giao hàng, ghi nhận doanh thu.",
    owner: "Kinh doanh",
    kpi: "Đơn chốt, DT",
    volume: 78,
    color: "#ed1c24",
  },
  {
    key: "loyal",
    name: "Mua lại",
    meaning: "Chăm sóc sau bán, ưu đãi, giới thiệu thêm khách.",
    owner: "CSKH",
    kpi: "Tỷ lệ mua lại",
    volume: 36,
    color: "#0f766e",
  },
];

/** Quy trình điểm chạm AIDA */
export const aidaStages = [
  {
    letter: "A",
    name: "Attention – Chú ý",
    meaning: "Xuất hiện đúng chỗ để khách nhận ra thương hiệu / sản phẩm.",
    channels: ["Google Search + SEO", "Facebook / nhóm ngành", "Zalo Ads", "App đăng bài tự động"],
    kpi: "Impression, reach, click quảng cáo",
    color: "#3478c9",
  },
  {
    letter: "I",
    name: "Interest – Quan tâm",
    meaning: "Khách dừng lại tìm hiểu vì nội dung khớp nhu cầu (đóng hàng, xốp, carton).",
    channels: ["Landing page", "Bài hỏi hàng trên nhóm FB", "Zalo OA", "Chatbot AI"],
    kpi: "Thời gian xem, tin nhắn / form, CPL",
    color: "#16877c",
  },
  {
    letter: "D",
    name: "Desire – Mong muốn",
    meaning: "Khách muốn mua: thấy giá trị, tin chất lượng, thấy ưu đãi phù hợp.",
    channels: ["Báo giá CRM", "Mẫu / chứng nhận", "Case khách cũ", "Tư vấn CSKH"],
    kpi: "Tỷ lệ phản hồi báo giá, số lần xem bảng giá",
    color: "#d78a25",
  },
  {
    letter: "A2",
    name: "Action – Hành động",
    meaning: "Chốt đơn, thanh toán, giao hàng; chuyển sang chăm sóc Biết–Hiểu–Tin–Yêu.",
    channels: ["Đơn hàng", "CRM pipeline", "Giao hàng", "Remarketing mua lại"],
    kpi: "Đơn chốt, DT ghi nhận, tỷ lệ chuyển đổi",
    color: "#ed1c24",
  },
] as const;

export type AidaTouchpoint = {
  stage: "Attention" | "Interest" | "Desire" | "Action";
  touchpoint: string;
  channel: string;
  message: string;
  owner: string;
  metric: string;
};

export const aidaTouchpointsSeed: AidaTouchpoint[] = [
  {
    stage: "Attention",
    touchpoint: "QC Google từ khóa xốp nổ / carton",
    channel: "Google Ads",
    message: "Xuất hiện khi khách tìm vật liệu đóng hàng",
    owner: "KD số",
    metric: "CTR ≥3%",
  },
  {
    stage: "Attention",
    touchpoint: "App tự động đăng bài nhóm FB ngành",
    channel: "Facebook",
    message: "Hiện diện đều, gắn brand Việt Nhật IPT",
    owner: "App đăng bài",
    metric: "≥X bài/tuần",
  },
  {
    stage: "Interest",
    touchpoint: "Phản hồi hỏi hàng trong nhóm",
    channel: "FB + chatbot",
    message: "Trả lời nhanh, gợi ý đúng loại xốp / thùng",
    owner: "KD số",
    metric: "Phản hồi <30 phút",
  },
  {
    stage: "Interest",
    touchpoint: "Landing + form nhu cầu",
    channel: "Website",
    message: "Thu thập số lượng, địa điểm, loại SP",
    owner: "IT / KD số",
    metric: "Lead hợp lệ / tuần",
  },
  {
    stage: "Desire",
    touchpoint: "Gửi báo giá + mẫu",
    channel: "CRM / Zalo / email",
    message: "Giá rõ, chiết khấu đã duyệt, lịch giao",
    owner: "CSKH",
    metric: "Báo giá trong ngày",
  },
  {
    stage: "Desire",
    touchpoint: "Làm ấm khách cũ nhóm A–B",
    channel: "Gọi / Zalo",
    message: "Nhắc nhu cầu tái mua + ưu đãi sản lượng",
    owner: "Trưởng nhóm CSKH",
    metric: "Tỷ lệ phản hồi",
  },
  {
    stage: "Action",
    touchpoint: "Xác nhận đơn & giao hàng",
    channel: "CRM + Vận hành",
    message: "Chốt SL, công suất, đúng hạn ≥95%",
    owner: "CSKH / SX",
    metric: "Đơn chốt / DT",
  },
  {
    stage: "Action",
    touchpoint: "Remarketing & mua lần 2",
    channel: "FB / Google Retarget",
    message: "Nhắc khách đã xem / đã mua",
    owner: "KD số",
    metric: "≥25% mua lần 2 (cổng T9)",
  },
];

/** Quy trình bổ sung SMART — gắn mục tiêu / KPI */
export const smartCriteria = [
  {
    letter: "S",
    name: "Specific – Cụ thể",
    meaning: "Mục tiêu rõ ràng, không mơ hồ; nêu đúng việc cần đạt.",
    check: "Ai làm gì, với ai, ở đâu?",
    color: "#ed1c24",
  },
  {
    letter: "M",
    name: "Measurable – Đo được",
    meaning: "Có chỉ số / KPI để biết đã đạt hay chưa.",
    check: "Số liệu nào? Bao nhiêu là đạt?",
    color: "#3478c9",
  },
  {
    letter: "A",
    name: "Achievable – Khả thi",
    meaning: "Trong tầm nguồn lực (người, vốn, thời gian, công nghệ).",
    check: "Đủ năng lực và ngân sách chưa?",
    color: "#16877c",
  },
  {
    letter: "R",
    name: "Relevant – Phù hợp",
    meaning: "Khớp mục tiêu chiến lược (BSC, SWOT/TOWS, doanh thu 30 tỷ).",
    check: "Đóng góp gì cho chiến lược 2027?",
    color: "#d78a25",
  },
  {
    letter: "T",
    name: "Time-bound – Có hạn",
    meaning: "Có mốc thời gian (tháng / quý / cổng giải ngân).",
    check: "Hoàn thành trước ngày nào?",
    color: "#8655ba",
  },
] as const;

export const smartProcessSteps = [
  {
    step: 1,
    title: "Chọn mục tiêu từ BSC / hành động",
    detail: "Lấy mục tiêu chiến lược hoặc công việc Eisenhower cần làm rõ.",
  },
  {
    step: 2,
    title: "Viết lại theo 5 tiêu chí SMART",
    detail: "Điền S–M–A–R–T; thiếu tiêu chí nào thì bổ sung trước khi giao việc.",
  },
  {
    step: 3,
    title: "Gắn KPI & chủ sở hữu",
    detail: "Chọn KPI trên bảng điểm, người phụ trách, ngưỡng đạt.",
  },
  {
    step: 4,
    title: "Gắn mốc thời gian & cổng",
    detail: "Tháng kế hoạch, quý, hoặc cổng giải ngân T3 / T6 / T9.",
  },
  {
    step: 5,
    title: "Rà soát & Kaizen",
    detail: "Họp tuần/quý: đạt / lệch kế hoạch → điều chỉnh hoặc ghi nhật ký Kaizen.",
  },
] as const;

export type SmartGoal = {
  title: string;
  specific: string;
  measurable: string;
  achievable: string;
  relevant: string;
  timebound: string;
  owner: string;
};

export const smartGoalsSeed: SmartGoal[] = [
  {
    title: "Tăng doanh thu thêm 30 tỷ năm 2027",
    specific: "Tăng DT từ kênh trực tiếp + CSKH + KD số so với năm gốc",
    measurable: "+30 tỷ doanh thu ghi nhận; theo dõi theo quý trên BSC",
    achievable: "Ngân sách KD số 900 tr (3%); đội 4 người + AI; công suất giao đủ",
    relevant: "Mục tiêu tài chính chiến lược; khớp SWOT SO / ST",
    timebound: "Hoàn thành hết T12/2027; rà soát cuối mỗi quý",
    owner: "Ban giám đốc",
  },
  {
    title: "Giữ chân khách hàng ≥85%",
    specific: "Giữ tỷ lệ khách cũ còn giao dịch trong năm",
    measurable: "KPI Giữ chân ≥85%; đo trên CRM theo nhóm A–D",
    achievable: "CRM CSKH, lịch làm ấm, kịch bản Biết–Hiểu–Tin–Yêu",
    relevant: "Góc nhìn Khách hàng BSC; giảm mất khách (Threat)",
    timebound: "Đạt ngưỡng cuối T12; review tháng",
    owner: "Trưởng nhóm CSKH",
  },
  {
    title: "120 khách mới từ kênh số",
    specific: "Thu hút khách mới qua Google, FB, Zalo, remarketing",
    measurable: "120 khách mới; CPL và QC/khách theo cổng giải ngân",
    achievable: "QC 255 tr/năm; landing + tracking; nhóm KD số",
    relevant: "Hỗ trợ DT tăng thêm; mở rộng thị trường",
    timebound: "Tích lũy cả năm; cổng T3 ≥10, T6 ≥40, T9 ≥75 khách",
    owner: "Kinh doanh số",
  },
];

export type KaizenStatus = "Đề xuất" | "Đang làm" | "Hoàn thành" | "Tạm dừng";

export type KaizenEntry = {
  date: string;
  area: string;
  problem: string;
  action: string;
  owner: string;
  result: string;
  status: KaizenStatus;
};

export const kaizenStatuses: KaizenStatus[] = [
  "Đề xuất",
  "Đang làm",
  "Hoàn thành",
  "Tạm dừng",
];

export const kaizenSeed: KaizenEntry[] = [
  {
    date: "2027-01-08",
    area: "CSKH",
    problem: "Phản hồi hỏi hàng trên nhóm FB chậm, mất lead",
    action: "App tự động phát hiện bài hỏi hàng và gợi ý kịch bản trả lời",
    owner: "Kinh doanh số",
    result: "Thời gian phản hồi trung bình giảm từ 4h xuống dưới 30 phút",
    status: "Đang làm",
  },
  {
    date: "2027-01-15",
    area: "Báo giá",
    problem: "Báo giá chưa thống nhất giữa Sales và CSKH",
    action: "Chuẩn hóa mẫu báo giá + phê duyệt chiết khấu trên CRM",
    owner: "Vận hành",
    result: "Giảm sai lệch giá; khách nhận báo giá trong ngày",
    status: "Đề xuất",
  },
  {
    date: "2027-02-01",
    area: "Giao hàng",
    problem: "Tỷ lệ giao trễ đơn xốp nổ cao vào cuối tháng",
    action: "Lịch sản xuất theo sóng đơn + cảnh báo công suất trên dashboard",
    owner: "Sản xuất",
    result: "Đúng hạn ≥95% trong tháng thử nghiệm",
    status: "Đề xuất",
  },
];

// ===== Phần mềm CRM chăm sóc khách hàng =====
export const crmFeatureTabs = [
  { key: "queue", label: "Hàng chờ" },
  { key: "scripts", label: "Kịch bản" },
  { key: "quotes", label: "Báo giá" },
  { key: "tickets", label: "Ticket" },
  { key: "pipeline", label: "Pipeline" },
] as const;

export type CrmFeatureTab = (typeof crmFeatureTabs)[number]["key"];

export const crmModules: {
  title: string;
  detail: string;
  tab: CrmFeatureTab;
}[] = [
  {
    title: "Hồ sơ 360°",
    detail: "Lịch sử mua, nhóm BCG, ghi chú CSKH, kênh liên hệ trên một thẻ khách.",
    tab: "queue",
  },
  {
    title: "Lịch chăm sóc",
    detail: "Nhắc gọi / Zalo / email theo chu kỳ làm ấm khách cũ nhóm A–D.",
    tab: "queue",
  },
  {
    title: "Kịch bản thoại",
    detail: "Mẫu Biết–Hiểu–Tin–Yêu, thống nhất Sales – CSKH khi gọi / nhắn.",
    tab: "scripts",
  },
  {
    title: "Báo giá & chiết khấu",
    detail: "Mẫu báo giá, phê duyệt chiết khấu, gửi khách trong ngày.",
    tab: "quotes",
  },
  {
    title: "Ticket khiếu nại",
    detail: "Ghi nhận sự cố giao hàng / chất lượng, SLA xử lý, người phụ trách.",
    tab: "tickets",
  },
  {
    title: "Pipeline hành trình",
    detail: "Theo dõi khách trên trục Biết → Hiểu → Tin → Yêu.",
    tab: "pipeline",
  },
  {
    title: "Tổng đài & Zalo OA",
    detail: "Ghi nhận cuộc gọi, chat, chatbot AI trả lời ngoài giờ.",
    tab: "queue",
  },
  {
    title: "Phân nhóm & ưu tiên",
    detail: "Gắn nhóm BCG / RFM, xếp hàng ưu tiên Trưởng nhóm CSKH.",
    tab: "queue",
  },
  {
    title: "Nhắc việc tự động",
    detail: "Cảnh báo đến hạn chăm, khách im lặng quá N ngày, cơ hội tái mua.",
    tab: "queue",
  },
  {
    title: "Báo cáo CSKH",
    detail: "Tỷ lệ giữ chân, phản hồi, doanh thu từ khách cũ theo tuần / quý.",
    tab: "pipeline",
  },
];

export type CrmScript = {
  name: string;
  stage: string;
  channel: string;
  content: string;
};

export const crmScriptsSeed: CrmScript[] = [
  {
    name: "Mở đầu làm ấm nhóm A",
    stage: "Hiểu",
    channel: "Gọi",
    content:
      "Chào anh/chị, em [Tên] Việt Nhật IPT. Kiểm tra lại nhu cầu xốp/carton quý gần đây và ưu đãi sản lượng tháng này.",
  },
  {
    name: "Zalo làm ấm nhóm C–D",
    stage: "Biết",
    channel: "Zalo",
    content:
      "Việt Nhật gửi bảng giá mới + mẫu. Anh/chị cần hỗ trợ đóng hàng/Shopee cứ nhắn em nhé.",
  },
  {
    name: "Chốt đơn sau phản hồi",
    stage: "Tin",
    channel: "Gọi",
    content:
      "Xác nhận số lượng, lịch giao, chiết khấu đã duyệt. Gửi báo giá chính thức trong ngày.",
  },
  {
    name: "Chăm khách thân thiết",
    stage: "Yêu",
    channel: "Email",
    content:
      "Cảm ơn đơn hàng vừa rồi. Mời tham gia ưu đãi khách trung thành / giới thiệu thêm.",
  },
];

export type CrmQuoteStatus = "Nháp" | "Chờ duyệt" | "Đã duyệt" | "Đã gửi" | "Từ chối";

export type CrmQuote = {
  customer: string;
  product: string;
  amount: number;
  discount: number;
  owner: string;
  status: CrmQuoteStatus;
};

export const crmQuoteStatuses: CrmQuoteStatus[] = [
  "Nháp",
  "Chờ duyệt",
  "Đã duyệt",
  "Đã gửi",
  "Từ chối",
];

export const crmQuotesSeed: CrmQuote[] = [
  {
    customer: "KH-A-1024 · Bao bì Hưng Thịnh",
    product: "Xốp nổ + carton",
    amount: 85,
    discount: 5,
    owner: "Trưởng nhóm CSKH",
    status: "Chờ duyệt",
  },
  {
    customer: "KH-B-881 · Shop Shopee",
    product: "Thùng carton hỗn hợp",
    amount: 42,
    discount: 3,
    owner: "CSKH",
    status: "Đã gửi",
  },
  {
    customer: "KH-A-210 · Đại lý miền Trung",
    product: "Xốp nổ cuộn",
    amount: 120,
    discount: 8,
    owner: "Trưởng nhóm CSKH",
    status: "Nháp",
  },
];

export type CrmTicketStatus = "Mới" | "Đang xử lý" | "Chờ KH" | "Đóng";

export type CrmTicket = {
  code: string;
  customer: string;
  topic: string;
  priority: "Cao" | "Trung bình" | "Thấp";
  owner: string;
  sla: string;
  status: CrmTicketStatus;
};

export const crmTicketStatuses: CrmTicketStatus[] = [
  "Mới",
  "Đang xử lý",
  "Chờ KH",
  "Đóng",
];

export const crmTicketsSeed: CrmTicket[] = [
  {
    code: "TK-102",
    customer: "KH-C-440 · Nội thất Minh Anh",
    topic: "Giao trễ đơn xốp cuối tháng",
    priority: "Cao",
    owner: "CSKH",
    sla: "2027-01-09",
    status: "Đang xử lý",
  },
  {
    code: "TK-098",
    customer: "KH-B-881 · Shop Shopee",
    topic: "Sai quy cách thùng",
    priority: "Trung bình",
    owner: "CSKH",
    sla: "2027-01-11",
    status: "Mới",
  },
];

export type CrmJourneyStage = "Biết" | "Hiểu" | "Tin" | "Yêu";

export type CrmPipelineEntry = {
  customer: string;
  stage: CrmJourneyStage;
  value: number;
  owner: string;
};

export const crmJourneyStages: CrmJourneyStage[] = [
  "Biết",
  "Hiểu",
  "Tin",
  "Yêu",
];

export const crmPipelineSeed: CrmPipelineEntry[] = [
  { customer: "Lead FB – hỏi hàng carton", stage: "Biết", value: 15, owner: "KD số" },
  { customer: "KH-B-881 · Shop Shopee", stage: "Hiểu", value: 42, owner: "CSKH" },
  { customer: "KH-A-1024 · Hưng Thịnh", stage: "Tin", value: 85, owner: "Trưởng nhóm CSKH" },
  { customer: "KH-A-210 · Đại lý MT", stage: "Tin", value: 120, owner: "Trưởng nhóm CSKH" },
  { customer: "KH thân thiết miền Nam", stage: "Yêu", value: 200, owner: "CSKH" },
];

export type CrmCareStatus =
  | "Chưa liên hệ"
  | "Đã gọi"
  | "Đã nhắn"
  | "Có phản hồi"
  | "Đã chốt"
  | "Tạm dừng";

export type CrmCareEntry = {
  customer: string;
  segment: string;
  channel: string;
  nextDate: string;
  owner: string;
  note: string;
  status: CrmCareStatus;
};

export const crmCareStatuses: CrmCareStatus[] = [
  "Chưa liên hệ",
  "Đã gọi",
  "Đã nhắn",
  "Có phản hồi",
  "Đã chốt",
  "Tạm dừng",
];

export const crmCareSeed: CrmCareEntry[] = [
  {
    customer: "KH-A-1024 · Công ty Bao bì Hưng Thịnh",
    segment: "Nhóm A",
    channel: "Gọi trực tiếp",
    nextDate: "2027-01-10",
    owner: "Trưởng nhóm CSKH",
    note: "Ngừng mua 4 tháng; hỏi lại xốp nổ + ưu đãi sản lượng",
    status: "Chưa liên hệ",
  },
  {
    customer: "KH-B-881 · Shop Shopee Đóng hàng nhanh",
    segment: "Nhóm B",
    channel: "Zalo",
    nextDate: "2027-01-12",
    owner: "CSKH",
    note: "Insight: cần thùng carton số lượng lớn cuối tuần",
    status: "Đã nhắn",
  },
  {
    customer: "KH-C-440 · Nội thất Minh Anh",
    segment: "Nhóm C",
    channel: "Email",
    nextDate: "2027-01-18",
    owner: "CSKH",
    note: "Làm ấm khách cũ; gửi bảng giá mới + mẫu",
    status: "Đã gọi",
  },
  {
    customer: "KH-A-210 · Đại lý miền Trung",
    segment: "Nhóm A",
    channel: "Gọi trực tiếp",
    nextDate: "2027-01-08",
    owner: "Trưởng nhóm CSKH",
    note: "Có phản hồi hỏi công suất giao tháng 1",
    status: "Có phản hồi",
  },
];

/** Phòng ban & công việc theo phòng */
export const departments = [
  { name: "Ban giám đốc", color: "#ed1c24" },
  { name: "Trưởng phòng", color: "#c41018" },
  { name: "Kinh doanh", color: "#3478c9" },
  { name: "Kinh doanh số", color: "#16877c" },
  { name: "CSKH", color: "#8655ba" },
  { name: "Vận hành", color: "#d78a25" },
  { name: "IT", color: "#176b78" },
  { name: "Tài chính", color: "#0f766e" },
  { name: "Nhân sự", color: "#b45309" },
  { name: "Sản xuất", color: "#64748b" },
] as const;

export type DeptTaskStatus = "Chưa làm" | "Đang làm" | "Hoàn thành" | "Tạm dừng";

export type DeptTask = {
  name: string;
  dept: string;
  owner: string;
  time: string;
  status: DeptTaskStatus;
  note: string;
};

export const deptTaskStatuses: DeptTaskStatus[] = [
  "Chưa làm",
  "Đang làm",
  "Hoàn thành",
  "Tạm dừng",
];

export const deptTasksSeed: DeptTask[] = actions.map((a) => ({
  name: a.name,
  dept: a.owner,
  owner: a.owner,
  time: a.time,
  status: "Chưa làm" as DeptTaskStatus,
  note: a.urgent && a.important ? "Ưu tiên gấp · quan trọng" : a.important ? "Quan trọng" : "",
}));

// ===== Phân tích đối thủ – SỐ MINH HỌA, cần thay bằng dữ liệu khảo sát thật =====
export const competitorNames = ["Công ty mình", "Đối thủ A", "Đối thủ B"];

export const competitorFactors: { name: string; weight: number; scores: number[] }[] = [
  { name: "Giá bán", weight: 20, scores: [3, 3, 2] },
  { name: "Chất lượng sản phẩm", weight: 15, scores: [3, 3, 4] },
  { name: "Giao hàng đúng hạn", weight: 15, scores: [3, 2, 3] },
  { name: "Công suất sản xuất", weight: 10, scores: [2, 4, 3] },
  { name: "Dịch vụ và chăm sóc khách", weight: 10, scores: [3, 2, 2] },
  { name: "Độ phủ 3 miền", weight: 10, scores: [3, 4, 2] },
  { name: "Chính sách công nợ", weight: 10, scores: [2, 3, 3] },
  { name: "Kênh số và quảng cáo", weight: 10, scores: [1, 2, 2] },
];

export const competitorWatch = [
  { item: "Bảng giá, chiết khấu theo sản lượng", source: "Website, báo giá khách chuyển lại, đội sales", cycle: "Hàng tháng" },
  { item: "Quảng cáo đang chạy (nội dung, ưu đãi)", source: "Thư viện quảng cáo Meta, Google Ads Transparency", cycle: "Hàng tuần" },
  { item: "Fanpage, Zalo OA, hoạt động nội dung", source: "Công cụ phân tích đối thủ", cycle: "Hàng tuần" },
  { item: "Thời gian giao, công suất, chính sách công nợ", source: "Khách chung, đại lý", cycle: "Hàng quý" },
  { item: "Sản phẩm mới, dòng thay thế (khay giấy ép)", source: "Triển lãm ngành, đại lý, tin ngành", cycle: "Hàng quý" },
];

/** Mẫu quảng cáo / tài liệu đối thủ thu thập được */
export const competitorAds = [
  {
    name: "Túi Gói Hàng HVT",
    src: "/competitor-hvt-ads.png",
    alt: "Quảng cáo Facebook Túi Gói Hàng HVT — túi PE niêm phong dạng cuộn",
    channel: "Facebook Ads (Tài trợ)",
    offer: "Mua 10 cuộn giảm 7% · mua 1.000 cuộn giảm 28%",
    focus:
      "Shop online đóng hàng chậm mất doanh thu; túi PE niêm phong dạng cuộn, ~100 túi/cuộn, size 15×22–45×60.",
    contacts: "091.180.1688 · hvtpack.com · Shopee / TikTok @tuigoihanghvt",
    insight:
      "Đối thủ bao bì đóng gói cạnh tranh bằng chiết khấu sản lượng lớn + đa kênh (Web, Shopee, TikTok) và định vị nhà máy trực tiếp.",
  },
  {
    name: "Bao Bì Hoàng Nguyên",
    src: "/competitor-hoang-nguyen.png",
    alt: "Bài đăng Facebook Bao Bì Hoàng Nguyên — xưởng sản xuất bao bì, đơn duy trì",
    channel: "Facebook Fanpage (bài công khai)",
    offer: "Không nêu giá / chiết khấu trên bài — thiên về duy trì đơn",
    focus:
      "Hình xưởng: công nhân gia công màng / bao bì nhựa; thông điệp “đơn về để duy trì, lời lãi ít”.",
    contacts: "Fanpage Bao Bì Hoàng Nguyên",
    insight:
      "Đối thủ trong ngành bao bì nhựa; nội dung nhấn cạnh tranh giá / biên mỏng — cần theo dõi bảng giá và công suất thực tế.",
  },
];

export const fiveForces = [
  { name: "Nhà cung cấp", note: "Giá hạt nhựa biến động, ít nguồn thay thế" },
  { name: "Khách mua", note: "Ép giá, đòi công nợ dài, dễ đổi nhà cung cấp" },
  { name: "Đối thủ trong ngành", note: "Cạnh tranh giá, biên gộp chỉ 4–10%" },
  { name: "Sản phẩm thay thế", note: "Khay giấy ép, bao bì thân thiện môi trường thay xốp" },
  { name: "Đối thủ mới", note: "Rào cản thấp ở các dòng xốp đóng gói đơn giản" },
];

export const navLinks = [
  { href: "/", label: "Tổng quan" },
  { href: "/ban-do", label: "Bản đồ chiến lược" },
  { href: "/bsc-kpi", label: "BSC & KPI" },
  { href: "/khach-hang", label: "Khách hàng" },
  { href: "/bo-quy-trinh", label: "Bộ quy trình app" },
  { href: "/doi-thu", label: "Đối thủ" },
  { href: "/nghien-cuu-doi-thu", label: "Nghiên cứu đối thủ" },
  { href: "/hanh-dong", label: "Hành động" },
  { href: "/tien-do", label: "Tiến độ" },
  { href: "/cong-viec-phong", label: "Công việc phòng" },
  { href: "/app-dang-bai", label: "App kinh doanh" },
  { href: "/dong-tien", label: "Kịch bản dòng tiền" },
  { href: "/co-cau-chi-phi", label: "Cơ cấu chi phí" },
  { href: "/nhan-su", label: "Nhân sự" },
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/lead", label: "Lead" },
  { href: "/ke-hoach", label: "Kế hoạch" },
];

export function scoreRank(total: number): string {
  if (total >= 110) return "Xuất sắc";
  if (total >= 100) return "Tốt";
  if (total >= 90) return "Khá";
  if (total >= 80) return "Đạt yêu cầu";
  return "Không đạt";
}

export function kpiScore(
  actual: number,
  row: KpiRow
): number {
  if (row.lowerIsBetter) {
    const ratio = actual === 0 ? 1.2 : Math.min(1.2, row.target / actual);
    return ratio * row.weight;
  }
  return Math.max(0, actual / row.target) * row.weight;
}
