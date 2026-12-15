BEGIN;
CREATE TABLE IF NOT EXISTS public.ke_hoach (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ten_ke_hoach text NOT NULL CHECK (btrim(ten_ke_hoach) <> ''),
  phu_trach text,
  trang_thai text NOT NULL DEFAULT 'Chưa bắt đầu'
    CHECK (trang_thai IN ('Chưa bắt đầu', 'Đang thực hiện', 'Hoàn thành', 'Tạm dừng')),
  noi_dung text,
  thoi_han date,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.ke_hoach ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ke_hoach FROM anon, authenticated;
COMMIT;
