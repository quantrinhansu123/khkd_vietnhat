BEGIN;
CREATE TABLE IF NOT EXISTS public.regional_sales (
  province_code text NOT NULL,
  month date NOT NULL CHECK (extract(day FROM month) = 1),
  customers integer CHECK (customers >= 0),
  revenue numeric(20,2) CHECK (revenue >= 0),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (province_code, month)
);
ALTER TABLE public.regional_sales ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.regional_sales FROM anon, authenticated;
COMMIT;
