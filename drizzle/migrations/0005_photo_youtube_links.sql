CREATE OR REPLACE FUNCTION public.is_valid_youtube_url(value text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
STRICT
SET search_path = pg_catalog, public
AS $$
  SELECT value ~* '^https?://(www\.)?youtube\.com/watch\?([^#]*&)?v=[A-Za-z0-9_-]{11}(&[^#]*)?$'
      OR value ~* '^https?://(www\.)?youtube\.com/(shorts|live)/[A-Za-z0-9_-]{11}/?(\?[^#]*)?$'
      OR value ~* '^https?://(www\.)?youtu\.be/[A-Za-z0-9_-]{11}/?(\?[^#]*)?$';
$$;

CREATE OR REPLACE FUNCTION public.gallery_youtube_urls_valid(value jsonb)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = pg_catalog, public
AS $$
  SELECT jsonb_typeof(value) = 'array'
    AND NOT EXISTS (
      SELECT 1
      FROM jsonb_array_elements(value) AS photo
      WHERE photo ? 'youtube_url'
        AND photo->>'youtube_url' IS NOT NULL
        AND NOT public.is_valid_youtube_url(photo->>'youtube_url')
    );
$$;

ALTER TABLE public.artworks
  ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE public.artworks
  ADD CONSTRAINT artworks_youtube_url_valid
  CHECK (youtube_url IS NULL OR public.is_valid_youtube_url(youtube_url));

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS youtube_url text;
ALTER TABLE public.projects
  ADD CONSTRAINT projects_youtube_url_valid
  CHECK (youtube_url IS NULL OR public.is_valid_youtube_url(youtube_url));
ALTER TABLE public.projects
  ADD CONSTRAINT projects_gallery_youtube_urls_valid
  CHECK (public.gallery_youtube_urls_valid(gallery));
