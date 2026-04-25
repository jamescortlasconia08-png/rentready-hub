CREATE TABLE public.month_end_unpaid (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_name TEXT NOT NULL,
  unit TEXT NOT NULL,
  property TEXT NOT NULL,
  amount_due NUMERIC NOT NULL,
  contact TEXT,
  email TEXT,
  month_end_date DATE NOT NULL DEFAULT (date_trunc('month', now()) + interval '1 month - 1 day')::date,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.month_end_unpaid ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view month-end unpaid"
  ON public.month_end_unpaid FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert month-end unpaid"
  ON public.month_end_unpaid FOR INSERT
  WITH CHECK (true);