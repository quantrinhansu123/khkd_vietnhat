BEGIN;

CREATE TABLE IF NOT EXISTS public.bo_quy_trinh (
  ma_muc text PRIMARY KEY CHECK (btrim(ma_muc) <> ''),
  ten_muc text NOT NULL CHECK (btrim(ten_muc) <> ''),
  thu_tu integer NOT NULL CHECK (thu_tu > 0),
  noi_dung jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(noi_dung) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.bo_quy_trinh ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.bo_quy_trinh FROM anon, authenticated;

INSERT INTO public.bo_quy_trinh (ma_muc, ten_muc, thu_tu)
VALUES
  ('approach', 'Tiếp cận khách hàng', 1),
  ('aida', 'AIDA', 2),
  ('pheu', 'Phễu khách hàng', 3),
  ('six-p', '6P', 4),
  ('swot', 'SWOT', 5),
  ('tows', 'TOWS', 6),
  ('bcg', 'BCG khách hàng', 7),
  ('doi-thu', 'Phân tích đối thủ', 8),
  ('crm', 'CRM CSKH', 9),
  ('smart', 'SMART', 10),
  ('kaizen', 'Nhật ký Kaizen', 11)
ON CONFLICT (ma_muc) DO NOTHING;

COMMIT;
