BEGIN;

CREATE TABLE IF NOT EXISTS public.nhan_su (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ma_nhan_su text NOT NULL UNIQUE CHECK (btrim(ma_nhan_su) <> ''),
  ho_ten text NOT NULL CHECK (btrim(ho_ten) <> ''),
  chuc_vu text NOT NULL DEFAULT '',
  phong_ban text NOT NULL DEFAULT '',
  so_dien_thoai text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  ngay_vao_lam date,
  ngay_nghi_viec date,
  trang_thai text NOT NULL DEFAULT 'dang_lam'
    CHECK (trang_thai IN ('thu_viec', 'dang_lam', 'tam_nghi', 'da_nghi')),
  luong_thang numeric(18,2) NOT NULL DEFAULT 0 CHECK (luong_thang >= 0),
  bao_hiem_thang numeric(18,2) NOT NULL DEFAULT 0 CHECK (bao_hiem_thang >= 0),
  phu_cap_thang numeric(18,2) NOT NULL DEFAULT 0 CHECK (phu_cap_thang >= 0),
  ghi_chu text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ngay_nghi_viec IS NULL OR ngay_vao_lam IS NULL OR ngay_nghi_viec >= ngay_vao_lam)
);

COMMENT ON TABLE public.nhan_su IS 'Hồ sơ nhân sự; các khoản tiền lưu theo đơn vị VND.';
COMMENT ON COLUMN public.nhan_su.bao_hiem_thang IS 'Chi phí bảo hiểm hàng tháng của doanh nghiệp, đơn vị VND.';

CREATE INDEX IF NOT EXISTS nhan_su_phong_ban_idx ON public.nhan_su (phong_ban);
CREATE INDEX IF NOT EXISTS nhan_su_trang_thai_idx ON public.nhan_su (trang_thai);

CREATE OR REPLACE FUNCTION public.set_nhan_su_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER nhan_su_updated_at
BEFORE UPDATE ON public.nhan_su
FOR EACH ROW EXECUTE FUNCTION public.set_nhan_su_updated_at();

-- Access goes through the server database connection, as with customer data.
ALTER TABLE public.nhan_su ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.nhan_su FROM anon, authenticated;

COMMIT;
