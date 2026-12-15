ALTER TABLE public.khach_hang
  ADD COLUMN IF NOT EXISTS dac_diem text[] NOT NULL DEFAULT '{}';
