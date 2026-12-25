-- GHOST BUS STORIES — row-level security baseline
-- Apply after 0001_stories_foundation.sql on the dedicated Stories database.
-- The application MUST set app.user_id from a server-verified identity inside
-- every transaction. Never accept this value from a client request.
-- Runtime connections must use a non-owner, non-superuser role with NOBYPASSRLS.

BEGIN;

CREATE OR REPLACE FUNCTION public.stories_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
PARALLEL SAFE
AS $$
  SELECT NULLIF(current_setting('app.user_id', true), '')::uuid
$$;

-- Fail closed: an absent app.user_id evaluates to NULL and matches no policy.
ALTER TABLE public.stories_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_post_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stories_notifications ENABLE ROW LEVEL SECURITY;

-- Initial baseline is intentionally owner-only. Public/follower feed access
-- must be added later through separately reviewed authorization policies/API.
DROP POLICY IF EXISTS stories_profiles_owner ON public.stories_profiles;
CREATE POLICY stories_profiles_owner ON public.stories_profiles
  USING (user_id = public.stories_current_user_id())
  WITH CHECK (user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_media_owner ON public.stories_media;
CREATE POLICY stories_media_owner ON public.stories_media
  USING (owner_user_id = public.stories_current_user_id())
  WITH CHECK (owner_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_follows_participant ON public.stories_follows;
CREATE POLICY stories_follows_participant ON public.stories_follows
  USING (
    follower_user_id = public.stories_current_user_id()
    OR followed_user_id = public.stories_current_user_id()
  )
  WITH CHECK (follower_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_posts_owner ON public.stories_posts;
CREATE POLICY stories_posts_owner ON public.stories_posts
  USING (author_user_id = public.stories_current_user_id())
  WITH CHECK (author_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_post_media_owner ON public.stories_post_media;
CREATE POLICY stories_post_media_owner ON public.stories_post_media
  USING (
    EXISTS (
      SELECT 1 FROM public.stories_posts p
      WHERE p.id = post_id
        AND p.author_user_id = public.stories_current_user_id()
    )
    AND EXISTS (
      SELECT 1 FROM public.stories_media m
      WHERE m.id = media_id
        AND m.owner_user_id = public.stories_current_user_id()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.stories_posts p
      WHERE p.id = post_id
        AND p.author_user_id = public.stories_current_user_id()
    )
    AND EXISTS (
      SELECT 1 FROM public.stories_media m
      WHERE m.id = media_id
        AND m.owner_user_id = public.stories_current_user_id()
    )
  );

DROP POLICY IF EXISTS stories_comments_owner ON public.stories_comments;
CREATE POLICY stories_comments_owner ON public.stories_comments
  USING (author_user_id = public.stories_current_user_id())
  WITH CHECK (author_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_reactions_owner ON public.stories_reactions;
CREATE POLICY stories_reactions_owner ON public.stories_reactions
  USING (user_id = public.stories_current_user_id())
  WITH CHECK (user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_blocks_owner ON public.stories_blocks;
CREATE POLICY stories_blocks_owner ON public.stories_blocks
  USING (blocker_user_id = public.stories_current_user_id())
  WITH CHECK (blocker_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_reports_owner ON public.stories_reports;
CREATE POLICY stories_reports_owner ON public.stories_reports
  USING (reporter_user_id = public.stories_current_user_id())
  WITH CHECK (reporter_user_id = public.stories_current_user_id());

DROP POLICY IF EXISTS stories_notifications_recipient ON public.stories_notifications;
CREATE POLICY stories_notifications_recipient ON public.stories_notifications
  USING (recipient_user_id = public.stories_current_user_id())
  WITH CHECK (recipient_user_id = public.stories_current_user_id());

-- Remove the ineffective initial check (id IS NOT NULL is guaranteed by PK).
-- Empty-text/image-only post rules belong in the service until media-aware
-- constraints/triggers are introduced.
ALTER TABLE public.stories_posts
  DROP CONSTRAINT IF EXISTS stories_posts_check;

COMMIT;
