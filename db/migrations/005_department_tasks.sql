BEGIN;

CREATE TABLE IF NOT EXISTS public.cong_viec_phong (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text CHECK (btrim(id) <> ''),
  ten_cong_viec text NOT NULL CHECK (btrim(ten_cong_viec) <> ''),
  phong text NOT NULL CHECK (btrim(phong) <> ''),
  phu_trach text NOT NULL DEFAULT '',
  thoi_gian text NOT NULL DEFAULT '',
  trang_thai text NOT NULL DEFAULT 'Chưa làm',
  ghi_chu text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS cong_viec_phong_filter_idx
  ON public.cong_viec_phong (phong, trang_thai);

ALTER TABLE public.cong_viec_phong ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cong_viec_phong FROM anon, authenticated;

COMMIT;
