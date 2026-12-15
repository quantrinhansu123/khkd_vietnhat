BEGIN;
CREATE TABLE IF NOT EXISTS public.bsc_weights (
  id integer PRIMARY KEY CHECK (id = 1),
  weights jsonb NOT NULL CHECK (jsonb_typeof(weights) = 'object'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.bsc_weights ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.bsc_weights FROM anon, authenticated;
INSERT INTO public.bsc_weights (id, weights) VALUES (1, '{
  "Q1":{"Tài chính":40,"Khách hàng":25,"Quy trình":20,"Phát triển nhân sự":15},
  "Q2":{"Tài chính":35,"Khách hàng":30,"Quy trình":20,"Phát triển nhân sự":15},
  "Q3":{"Tài chính":30,"Khách hàng":30,"Quy trình":25,"Phát triển nhân sự":15},
  "Q4":{"Tài chính":35,"Khách hàng":25,"Quy trình":20,"Phát triển nhân sự":20}
}')
ON CONFLICT (id) DO NOTHING;
COMMIT;
