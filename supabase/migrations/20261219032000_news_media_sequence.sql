-- Ordered mixed-media sequence for editorial articles (images and videos).
ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS media_sequence jsonb NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.news
SET media_sequence = COALESCE(
  (SELECT jsonb_agg(jsonb_build_object('type', 'image', 'src', value, 'alt', ''))
   FROM jsonb_array_elements_text(COALESCE(images, '[]'::jsonb)) AS value),
  '[]'::jsonb
) || COALESCE(
  (SELECT jsonb_agg(jsonb_build_object('type', 'video', 'src', value, 'alt', ''))
   FROM jsonb_array_elements_text(COALESCE(videos, '[]'::jsonb)) AS value),
  '[]'::jsonb
)
WHERE media_sequence = '[]'::jsonb;
