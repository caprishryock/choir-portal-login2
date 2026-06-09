
-- Table
CREATE TABLE public.announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Rehearsal','Service','Concert','Ministry','Competition','Notice')),
  event_date timestamptz NOT NULL DEFAULT now(),
  description text NOT NULL DEFAULT '',
  author text NOT NULL DEFAULT 'Administrator',
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high')),
  pinned boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  published boolean NOT NULL DEFAULT true,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.announcements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO authenticated;
GRANT ALL ON public.announcements TO service_role;

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published announcements"
  ON public.announcements FOR SELECT
  USING (published = true);

CREATE POLICY "Authenticated can read all announcements"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can insert announcements"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated can update announcements"
  ON public.announcements FOR UPDATE
  TO authenticated
  USING (true) WITH CHECK (true);

CREATE POLICY "Authenticated can delete announcements"
  ON public.announcements FOR DELETE
  TO authenticated
  USING (true);

-- updated_at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER announcements_set_updated_at
BEFORE UPDATE ON public.announcements
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Ensure only one featured row at a time
CREATE OR REPLACE FUNCTION public.enforce_single_featured_announcement()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.featured = true THEN
    UPDATE public.announcements SET featured = false
      WHERE featured = true AND id <> NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER announcements_enforce_single_featured
AFTER INSERT OR UPDATE OF featured ON public.announcements
FOR EACH ROW WHEN (NEW.featured = true)
EXECUTE FUNCTION public.enforce_single_featured_announcement();

-- Storage policies for announcement-images bucket
CREATE POLICY "Public read announcement images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'announcement-images');

CREATE POLICY "Authenticated upload announcement images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'announcement-images');

CREATE POLICY "Authenticated update announcement images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'announcement-images');

CREATE POLICY "Authenticated delete announcement images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'announcement-images');

-- Seed
INSERT INTO public.announcements (title, category, event_date, description, author, priority, pinned, featured, image_url) VALUES
('Easter Vigil Concert 2026', 'Concert', now() + interval '7 days' + interval '19 hours 30 minutes',
 'Annual sacred music concert at San Agustin Church. Open to the public. "Sing to the Lord a new song; sing to the Lord, all the earth." — Psalm 96:1',
 'Maestra Lourdes Reyes', 'high', true, true,
 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=1200&q=80&auto=format&fit=crop'),
('Easter Vigil Concert — Final Rehearsal Schedule', 'Concert', now() + interval '2 days' + interval '18 hours',
 'The full ensemble call is moved to 6:00 PM at the San Agustin Church choir loft. Bring black folders and water.',
 'Maestra Lourdes Reyes', 'high', true, false,
 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&q=80&auto=format&fit=crop'),
('Voice sectional — Sopranos & Altos', 'Rehearsal', now() + interval '1 day' + interval '19 hours',
 'Focus on the Mozart ''Laudate Dominum'' descant. Bring marked scores from last week.',
 'Section Lead — Anna Villaluz', 'normal', true, false, NULL),
('Sunday 8:00 AM Mass — Processional Update', 'Service', now() + interval '3 days' + interval '8 hours',
 'Processional hymn changed to ''All Creatures of Our God and King.'' Verses 1, 3, and 5 only.',
 'Liturgist — Fr. Daniel Soriano', 'normal', false, false, NULL),
('ChoralFest Manila 2026 — Roster confirmed', 'Competition', now() + interval '5 days' + interval '10 hours',
 'We''re competing in the Sacred Music division on March 14. Travel call sheet posted in the lounge.',
 'Choir Manager — Paolo Cruz', 'high', false, false, NULL),
('Outreach: Hospital ministry visit', 'Ministry', now() + interval '6 days' + interval '14 hours',
 'Small ensemble visiting San Juan de Dios pediatric ward. Sign-up sheet in #ministry channel.',
 'Outreach Coordinator — Mika Tan', 'normal', false, false, NULL),
('New folders & robes distribution', 'Notice', now() + interval '8 days' + interval '17 hours',
 'Please collect your assigned folder and robe from the vestry between 5–7 PM this Friday.',
 'Logistics — Jun Aquino', 'low', false, false, NULL),
('Tuesday rehearsal — venue change', 'Rehearsal', now() + interval '4 days' + interval '19 hours',
 'Tuesday''s rehearsal moves to Hall B (Hall A is reserved for the parish assembly).',
 'Maestra Lourdes Reyes', 'normal', false, false, NULL);
