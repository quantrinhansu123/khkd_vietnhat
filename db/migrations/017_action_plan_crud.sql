BEGIN;
ALTER TABLE public.action_plan_progress
  ADD COLUMN IF NOT EXISTS name text,
  ADD COLUMN IF NOT EXISTS owner text,
  ADD COLUMN IF NOT EXISTS time text,
  ADD COLUMN IF NOT EXISTS deleted boolean NOT NULL DEFAULT false;
COMMIT;
