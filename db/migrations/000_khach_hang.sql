BEGIN;

CREATE TABLE IF NOT EXISTS public.khach_hang (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ho_ten text NOT NULL CHECK (btrim(ho_ten) <> ''),
  so_dien_thoai text NOT NULL DEFAULT '',
  dia_chi text NOT NULL DEFAULT '',
  loai_khach text,
  ten_cong_ty text,
  nhu_cau text,
  mo_ta_chi_tiet text,
  don_hang text,
  dac_diem text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS khach_hang_created_at_idx ON public.khach_hang (created_at DESC);

ALTER TABLE public.khach_hang ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.khach_hang FROM anon, authenticated;

COMMIT;
