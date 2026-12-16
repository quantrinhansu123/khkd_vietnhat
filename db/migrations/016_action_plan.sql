BEGIN;

CREATE TABLE IF NOT EXISTS public.action_plan_progress (
  id text PRIMARY KEY,
  urgent boolean,
  important boolean,
  done boolean,
  CHECK ((urgent IS NULL) = (important IS NULL))
);

ALTER TABLE public.action_plan_progress ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.action_plan_progress FROM anon, authenticated;

COMMIT;
