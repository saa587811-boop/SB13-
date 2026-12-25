-- GHOST BUS STORIES — visibility-aware social reads.
-- Apply after 0001 and 0002. Existing owner policies remain in force for writes.
BEGIN;
-- Let each participant detect blocks in either direction without exposing
-- block relationships to unrelated users.
DROP POLICY IF EXISTS stories_blocks_participant_read ON public.stories_blocks;
CREATE POLICY stories_blocks_participant_read ON public.stories_blocks
  FOR SELECT USING (
    blocker_user_id = public.stories_current_user_id()
    OR blocked_user_id = public.stories_current_user_id()
  );

DROP POLICY IF EXISTS stories_profiles_read ON public.stories_profiles;
CREATE POLICY stories_profiles_read ON public.stories_profiles FOR SELECT USING (
  user_id = public.stories_current_user_id()
  OR (visibility = 'public' AND NOT EXISTS (
    SELECT 1 FROM public.stories_blocks b
    WHERE (b.blocker_user_id=public.stories_current_user_id() AND b.blocked_user_id=user_id)
       OR (b.blocker_user_id=user_id AND b.blocked_user_id=public.stories_current_user_id())))
  OR (visibility = 'followers' AND EXISTS (
    SELECT 1 FROM public.stories_follows f
    WHERE f.follower_user_id=public.stories_current_user_id() AND f.followed_user_id=user_id AND f.status='active')
    AND NOT EXISTS (
    SELECT 1 FROM public.stories_blocks b
    WHERE (b.blocker_user_id=public.stories_current_user_id() AND b.blocked_user_id=user_id)
       OR (b.blocker_user_id=user_id AND b.blocked_user_id=public.stories_current_user_id())))
);
DROP POLICY IF EXISTS stories_posts_read ON public.stories_posts;
CREATE POLICY stories_posts_read ON public.stories_posts FOR SELECT USING (
  status='published' AND (
    author_user_id=public.stories_current_user_id()
    OR (visibility='public' AND NOT EXISTS (
      SELECT 1 FROM public.stories_blocks b
      WHERE (b.blocker_user_id=public.stories_current_user_id() AND b.blocked_user_id=author_user_id)
         OR (b.blocker_user_id=author_user_id AND b.blocked_user_id=public.stories_current_user_id())))
    OR (visibility='followers' AND EXISTS (
      SELECT 1 FROM public.stories_follows f
      WHERE f.follower_user_id=public.stories_current_user_id() AND f.followed_user_id=author_user_id AND f.status='active')
      AND NOT EXISTS (
      SELECT 1 FROM public.stories_blocks b
      WHERE (b.blocker_user_id=public.stories_current_user_id() AND b.blocked_user_id=author_user_id)
         OR (b.blocker_user_id=author_user_id AND b.blocked_user_id=public.stories_current_user_id())))
  )
);
DROP POLICY IF EXISTS stories_comments_read ON public.stories_comments;
CREATE POLICY stories_comments_read ON public.stories_comments FOR SELECT USING (
  status='published' AND EXISTS (
    SELECT 1 FROM public.stories_posts p WHERE p.id=post_id AND p.status='published')
);
DROP POLICY IF EXISTS stories_reactions_read ON public.stories_reactions;
CREATE POLICY stories_reactions_read ON public.stories_reactions FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.stories_posts p WHERE p.id=post_id AND p.status='published')
);
COMMIT;
