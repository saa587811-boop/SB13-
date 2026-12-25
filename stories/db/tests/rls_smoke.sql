-- RLS smoke test for a dedicated, disposable Stories test database.
-- Prerequisites:
--   1. Apply migrations 0001 and 0002 as the table owner.
--   2. Create stories_runtime as a non-owner, non-superuser role with NOBYPASSRLS.
--   3. Grant it the required table/function privileges.
-- Run with psql -v ON_ERROR_STOP=1 -f stories/db/tests/rls_smoke.sql.
-- This test checks row isolation, not JWT validation or API authorization.

BEGIN;
SET LOCAL ROLE stories_runtime;

SELECT set_config('app.user_id', '10000000-0000-4000-8000-000000000001', true);
INSERT INTO public.stories_profiles (user_id, handle, display_name)
VALUES ('10000000-0000-4000-8000-000000000001', 'rls_user_a', 'RLS User A');
INSERT INTO public.stories_posts (author_user_id, body, visibility)
VALUES ('10000000-0000-4000-8000-000000000001', 'Private test post A', 'private');

SELECT set_config('app.user_id', '20000000-0000-4000-8000-000000000002', true);
DO $$
BEGIN
  IF (SELECT count(*) FROM public.stories_profiles
      WHERE user_id = '10000000-0000-4000-8000-000000000001') <> 0 THEN
    RAISE EXCEPTION 'RLS failure: user B can read user A profile';
  END IF;
  IF (SELECT count(*) FROM public.stories_posts
      WHERE author_user_id = '10000000-0000-4000-8000-000000000001') <> 0 THEN
    RAISE EXCEPTION 'RLS failure: user B can read user A post';
  END IF;
END $$;

-- A user must not be able to insert a row under another user's identity.
DO $$
BEGIN
  BEGIN
    INSERT INTO public.stories_posts (author_user_id, body, visibility)
    VALUES ('10000000-0000-4000-8000-000000000001', 'Spoofed post', 'private');
    RAISE EXCEPTION 'RLS failure: cross-user insert unexpectedly succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

ROLLBACK;
