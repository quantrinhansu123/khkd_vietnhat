BEGIN;
LOCK TABLE public.chi_tieu_2027 IN ACCESS EXCLUSIVE MODE;

-- Reuse the original monthly revenue breakdown when it matches the quarterly row.
WITH merged AS (
  UPDATE public.chi_tieu_2027 AS q
  SET ky = 'month', gia_tri = m.gia_tri
  FROM public.chi_tieu_2027 AS m
  WHERE q.id = '10a00000-0000-4000-8000-000000000003'
    AND q.ky = 'quarter'
    AND m.id = '10a00000-0000-4000-8000-000000000005'
    AND m.ky = 'month'
    AND q.gia_tri = ARRAY(
      SELECT m.gia_tri[n] + m.gia_tri[n + 1] + m.gia_tri[n + 2]
      FROM generate_series(1, 10, 3) AS g(n) ORDER BY n
    )
  RETURNING m.id
)
DELETE FROM public.chi_tieu_2027 WHERE id IN (SELECT id FROM merged);

-- Spread each remaining quarterly amount over its three months, keeping the exact total.
UPDATE public.chi_tieu_2027 AS q
SET ky = 'month', gia_tri = ARRAY(
  SELECT CASE WHEN m = 3 THEN amount - 2 * part ELSE part END
  FROM unnest(q.gia_tri) WITH ORDINALITY AS v(amount, quarter)
  CROSS JOIN LATERAL (SELECT trunc(amount / 3, CASE WHEN amount = trunc(amount) THEN 0 ELSE 2 END) AS part) AS p
  CROSS JOIN generate_series(1, 3) AS g(m)
  ORDER BY quarter, m
)
WHERE ky = 'quarter';

ALTER TABLE public.chi_tieu_2027 DROP CONSTRAINT IF EXISTS chi_tieu_2027_month_only;
ALTER TABLE public.chi_tieu_2027 ADD CONSTRAINT chi_tieu_2027_month_only CHECK (ky = 'month');
COMMIT;
