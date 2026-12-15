BEGIN;
ALTER TABLE public.chi_tieu_2027 ADD COLUMN IF NOT EXISTS nhom text;
UPDATE public.chi_tieu_2027
SET nhom = CASE
  WHEN lower(ten) ~ '(doanh thu|doanh số|quảng cáo|chi phí|triệu đồng|lợi nhuận)' THEN 'sales'
  ELSE 'quantity'
END
WHERE nhom IS NULL;
ALTER TABLE public.chi_tieu_2027 ALTER COLUMN nhom SET DEFAULT 'quantity';
ALTER TABLE public.chi_tieu_2027 ALTER COLUMN nhom SET NOT NULL;
ALTER TABLE public.chi_tieu_2027 DROP CONSTRAINT IF EXISTS chi_tieu_2027_nhom_check;
ALTER TABLE public.chi_tieu_2027 ADD CONSTRAINT chi_tieu_2027_nhom_check CHECK (nhom IN ('quantity', 'sales'));
COMMIT;
