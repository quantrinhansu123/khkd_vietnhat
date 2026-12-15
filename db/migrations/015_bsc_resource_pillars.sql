BEGIN;

CREATE TABLE IF NOT EXISTS public.bsc_resource_pillars (
  pillar text PRIMARY KEY,
  items jsonb NOT NULL CHECK (jsonb_typeof(items) = 'array'),
  revision integer NOT NULL DEFAULT 0
);

ALTER TABLE public.bsc_resource_pillars ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.bsc_resource_pillars FROM anon, authenticated;

COMMIT;
