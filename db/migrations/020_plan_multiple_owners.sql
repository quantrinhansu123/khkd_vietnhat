BEGIN;
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'ke_hoach'
      AND column_name = 'phu_trach' AND data_type = 'text'
  ) THEN
    ALTER TABLE public.ke_hoach ALTER COLUMN phu_trach TYPE text[]
      USING CASE WHEN phu_trach IS NULL OR btrim(phu_trach) = '' THEN '{}'::text[] ELSE ARRAY[phu_trach] END;
  END IF;
END $$;
ALTER TABLE public.ke_hoach ALTER COLUMN phu_trach SET DEFAULT '{}';
UPDATE public.ke_hoach SET phu_trach = '{}' WHERE phu_trach IS NULL;
ALTER TABLE public.ke_hoach ALTER COLUMN phu_trach SET NOT NULL;
COMMIT;
