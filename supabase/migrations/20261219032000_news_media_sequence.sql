-- Ordered mixed-media sequence for editorial articles (images and videos).
ALTER TABLE public.news
  ADD COLUMN IF NOT EXISTS media_sequence jsonb NOT NULL DEFAULT '[]'::jsonb;

UPDATE public.news
SET media_sequence =
  (CASE jsonb_typeof(images)
    WHEN 'array' THEN COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('type', 'image', 'src', media.src, 'alt', ''))
       FROM jsonb_array_elements_text(images) AS media(src)),
      '[]'::jsonb
    )
    WHEN 'string' THEN jsonb_build_array(jsonb_build_object('type', 'image', 'src', images #>> '{}', 'alt', ''))
    ELSE '[]'::jsonb
  END)
  ||
  (CASE jsonb_typeof(videos)
    WHEN 'array' THEN COALESCE(
      (SELECT jsonb_agg(jsonb_build_object('type', 'video', 'src', media.src, 'alt', ''))
       FROM jsonb_array_elements_text(videos) AS media(src)),
      '[]'::jsonb
    )
    WHEN 'string' THEN jsonb_build_array(jsonb_build_object('type', 'video', 'src', videos #>> '{}', 'alt', ''))
    ELSE '[]'::jsonb
  END)
WHERE media_sequence = '[]'::jsonb;
