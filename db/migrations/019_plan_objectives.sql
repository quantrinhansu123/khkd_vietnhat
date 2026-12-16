BEGIN;
ALTER TABLE public.ke_hoach ADD COLUMN IF NOT EXISTS muc_tieu text[] NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS public.ke_hoach_muc_tieu (
  name text PRIMARY KEY CHECK (btrim(name) <> '' AND length(name) <= 500)
);
ALTER TABLE public.ke_hoach_muc_tieu ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.ke_hoach_muc_tieu FROM anon, authenticated;
COMMIT;
