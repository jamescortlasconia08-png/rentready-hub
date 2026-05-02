-- Clear orphan demo rows so we can enforce ownership
DELETE FROM public.month_end_unpaid WHERE TRUE;

ALTER TABLE public.month_end_unpaid
  ADD COLUMN IF NOT EXISTS user_id UUID NOT NULL;

DROP POLICY IF EXISTS "Anyone can view month-end unpaid" ON public.month_end_unpaid;
DROP POLICY IF EXISTS "Anyone can insert month-end unpaid" ON public.month_end_unpaid;

CREATE POLICY "Users can view their own month-end unpaid"
  ON public.month_end_unpaid FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own month-end unpaid"
  ON public.month_end_unpaid FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own month-end unpaid"
  ON public.month_end_unpaid FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own month-end unpaid"
  ON public.month_end_unpaid FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_month_end_unpaid_user ON public.month_end_unpaid(user_id);