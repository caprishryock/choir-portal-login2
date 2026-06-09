ALTER PUBLICATION supabase_realtime ADD TABLE public.rsvps;
ALTER TABLE public.rsvps REPLICA IDENTITY FULL;
GRANT SELECT ON public.rsvps TO authenticated;
CREATE POLICY "Authenticated can read rsvps" ON public.rsvps FOR SELECT TO authenticated USING (true);