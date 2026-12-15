BEGIN;

CREATE TABLE IF NOT EXISTS public.nghien_cuu_doi_thu (
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text CHECK (btrim(id) <> ''),
  ten_doi_thu text NOT NULL CHECK (btrim(ten_doi_thu) <> ''),
  website_fanpage text NOT NULL DEFAULT '',
  khu_vuc_dia_chi text NOT NULL DEFAULT '',
  san_pham_chinh text NOT NULL DEFAULT '',
  gia_ban_chiet_khau text NOT NULL DEFAULT '',
  diem_manh text NOT NULL DEFAULT '',
  diem_yeu text NOT NULL DEFAULT '',
  kenh_ban_quang_cao text NOT NULL DEFAULT '',
  khach_hang_muc_tieu text NOT NULL DEFAULT '',
  ngay_cap_nhat date DEFAULT CURRENT_DATE,
  ghi_chu_nguon text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.nghien_cuu_doi_thu IS 'Hồ sơ nghiên cứu đối thủ; tương ứng các trường trên trang /nghien-cuu-doi-thu.';
COMMENT ON COLUMN public.nghien_cuu_doi_thu.id IS 'Dùng text để giữ nguyên ID dt-... của dữ liệu trình duyệt khi nhập vào database.';

CREATE INDEX IF NOT EXISTS nghien_cuu_doi_thu_ten_idx ON public.nghien_cuu_doi_thu (ten_doi_thu);
CREATE INDEX IF NOT EXISTS nghien_cuu_doi_thu_ngay_idx ON public.nghien_cuu_doi_thu (ngay_cap_nhat DESC);

CREATE OR REPLACE FUNCTION public.set_nghien_cuu_doi_thu_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER nghien_cuu_doi_thu_updated_at
BEFORE UPDATE ON public.nghien_cuu_doi_thu
FOR EACH ROW EXECUTE FUNCTION public.set_nghien_cuu_doi_thu_updated_at();

ALTER TABLE public.nghien_cuu_doi_thu ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.nghien_cuu_doi_thu FROM anon, authenticated;

COMMIT;
