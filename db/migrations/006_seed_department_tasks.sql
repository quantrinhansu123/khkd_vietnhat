BEGIN;

INSERT INTO public.cong_viec_phong
  (id, ten_cong_viec, phong, phu_trach, thoi_gian, trang_thai, ghi_chu)
VALUES
  ('plan-2027-1', 'Phân tích SWOT', 'Ban giám đốc', 'Ban giám đốc', 'T1', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-2', 'Xây dựng TOWS', 'Ban giám đốc', 'Ban giám đốc', 'T1–2', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-3', 'Xây dựng BSC', 'Ban giám đốc', 'Ban giám đốc', 'T2', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-4', 'Phân bổ KPI', 'Trưởng phòng', 'Trưởng phòng', 'T2–3', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-5', 'Thành lập Nhóm KD số (tuyển, tracking, landing)', 'Kinh doanh số', 'Kinh doanh số', 'T1–2', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-6', 'Cổng giải ngân KD số lần 1', 'Ban giám đốc', 'Ban giám đốc', 'T3', 'Chưa làm', 'Ưu tiên gấp · quan trọng'),
  ('plan-2027-7', 'Mở rộng thị trường', 'Kinh doanh', 'Kinh doanh', 'T3–12', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-8', 'Chăm sóc khách hàng', 'CSKH', 'CSKH', 'Cả năm', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-9', 'Làm ấm khách cũ nhóm C–D qua Zalo/email', 'Kinh doanh số', 'Kinh doanh số', 'T2–12', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-10', 'Chạy quảng cáo Google, Facebook, Zalo', 'Kinh doanh số', 'Kinh doanh số', 'T2–12', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-11', 'Remarketing và tệp tương tự từ khách cũ', 'Kinh doanh số', 'Kinh doanh số', 'T4–12', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-12', 'Cổng giải ngân KD số lần 2', 'Ban giám đốc', 'Ban giám đốc', 'T6', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-13', 'Cổng giải ngân KD số lần 3', 'Ban giám đốc', 'Ban giám đốc', 'T9', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-14', 'Chuẩn hóa quy trình', 'Vận hành', 'Vận hành', 'T3–6', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-15', 'Chuyển đổi số', 'IT', 'IT', 'T4–9', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-16', 'Kiểm soát chi phí', 'Tài chính', 'Tài chính', 'Cả năm', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-17', 'Đào tạo nhân sự', 'Nhân sự', 'Nhân sự', 'Hàng quý', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-18', 'Đánh giá BSC', 'Ban giám đốc', 'Ban giám đốc', 'Hàng tháng', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-19', 'Rà soát SWOT', 'Ban giám đốc', 'Ban giám đốc', 'Hàng quý', 'Chưa làm', 'Quan trọng'),
  ('plan-2027-20', 'Thử sàn TMDT (90 ngày)', 'Kinh doanh số', 'Kinh doanh số', 'T2–4', 'Chưa làm', '')
ON CONFLICT (id) DO NOTHING;

COMMIT;
