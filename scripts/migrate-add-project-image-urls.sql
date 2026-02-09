-- Add image_urls array to projects for multiple images per project.
-- Run this in Supabase SQL Editor if your projects table was created before this change.
ALTER TABLE projects ADD COLUMN IF NOT EXISTS image_urls TEXT[] DEFAULT '{}';

-- Optionally backfill: copy existing image_url into image_urls if empty
UPDATE projects
SET image_urls = array_append(COALESCE(image_urls, '{}'), image_url)
WHERE image_url IS NOT NULL
  AND (image_urls IS NULL OR image_urls = '{}');
