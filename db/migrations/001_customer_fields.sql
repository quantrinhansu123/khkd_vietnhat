ALTER TABLE public.khach_hang
  ADD COLUMN IF NOT EXISTS loai_khach text,
  ADD COLUMN IF NOT EXISTS ten_cong_ty text,
  ADD COLUMN IF NOT EXISTS nhu_cau text,
  ADD COLUMN IF NOT EXISTS mo_ta_chi_tiet text,
  ADD COLUMN IF NOT EXISTS don_hang text;
