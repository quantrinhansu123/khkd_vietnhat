BEGIN;

CREATE TABLE IF NOT EXISTS public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ho_ten text NOT NULL CHECK (btrim(ho_ten) <> ''),
  so_dien_thoai text,
  email text,
  ten_cong_ty text,
  nguon text,
  nhu_cau text,
  nguoi_phu_trach text,
  trang_thai text NOT NULL DEFAULT 'Mới'
    CHECK (trang_thai IN ('Mới', 'Đã liên hệ', 'Đang tư vấn', 'Đang theo dõi', 'Không phù hợp')),
  hen_lien_he_lai timestamptz,
  ghi_chu text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS leads_followup_idx
  ON public.leads (trang_thai, hen_lien_he_lai);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.leads FROM anon, authenticated;

COMMIT;
