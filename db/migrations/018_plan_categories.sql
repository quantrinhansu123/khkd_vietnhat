BEGIN;
ALTER TABLE public.ke_hoach ADD COLUMN IF NOT EXISTS hang_muc text;
COMMIT;
