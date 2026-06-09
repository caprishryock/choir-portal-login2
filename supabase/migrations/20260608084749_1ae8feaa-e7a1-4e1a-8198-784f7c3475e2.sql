
-- Grants for anon to perform admin actions (demo-grade, no Supabase Auth)
GRANT INSERT, UPDATE, DELETE ON public.announcements TO anon;

-- Replace authenticated-only write policies with permissive ones
DROP POLICY IF EXISTS "Authenticated can insert announcements" ON public.announcements;
DROP POLICY IF EXISTS "Authenticated can update announcements" ON public.announcements;
DROP POLICY IF EXISTS "Authenticated can delete announcements" ON public.announcements;
DROP POLICY IF EXISTS "Authenticated can read all announcements" ON public.announcements;

CREATE POLICY "Anyone can manage announcements (demo)"
  ON public.announcements FOR ALL
  USING (true) WITH CHECK (true);

-- Storage: open writes to anon for the announcement-images bucket
DROP POLICY IF EXISTS "Authenticated upload announcement images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated update announcement images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated delete announcement images" ON storage.objects;

CREATE POLICY "Anyone can upload announcement images (demo)"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'announcement-images');

CREATE POLICY "Anyone can update announcement images (demo)"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'announcement-images');

CREATE POLICY "Anyone can delete announcement images (demo)"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'announcement-images');
