CREATE TABLE public.attendance (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  member_id UUID NOT NULL,
  service_slug TEXT NOT NULL,
  service_title TEXT NOT NULL,
  scanned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  scanned_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.attendance TO authenticated;
GRANT ALL ON public.attendance TO service_role;

ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated can view attendance"
  ON public.attendance FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert attendance"
  ON public.attendance FOR INSERT
  TO authenticated
  WITH CHECK (scanned_by = auth.uid());

CREATE INDEX idx_attendance_service_slug ON public.attendance(service_slug);
CREATE INDEX idx_attendance_scanned_at ON public.attendance(scanned_at DESC);