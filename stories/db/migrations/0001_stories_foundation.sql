-- GHOST BUS STORIES — PostgreSQL foundation
-- Apply only to a dedicated Stories database/schema.
-- Authentication is owned by the platform identity provider; user_id is an external UUID.
-- Do not store passwords, OAuth tokens, or privileged credentials in this database.

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS stories_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  handle VARCHAR(24) NOT NULL UNIQUE,
  display_name VARCHAR(60) NOT NULL,
  bio VARCHAR(300) NOT NULL DEFAULT '',
  avatar_media_id UUID,
  visibility VARCHAR(16) NOT NULL DEFAULT 'public'
    CHECK (visibility IN ('public', 'followers', 'private')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT stories_handle_format CHECK (handle ~ '^[A-Za-z0-9_]{3,24}$')
);

CREATE TABLE IF NOT EXISTS stories_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  media_type VARCHAR(16) NOT NULL CHECK (media_type IN ('image', 'video')),
  mime_type VARCHAR(100) NOT NULL,
  byte_size BIGINT NOT NULL CHECK (byte_size > 0),
  moderation_status VARCHAR(16) NOT NULL DEFAULT 'pending'
    CHECK (moderation_status IN ('pending', 'approved', 'rejected', 'quarantined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE stories_profiles
  ADD CONSTRAINT stories_profiles_avatar_media_fk
  FOREIGN KEY (avatar_media_id) REFERENCES stories_media(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS stories_follows (
  follower_user_id UUID NOT NULL,
  followed_user_id UUID NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'active'
    CHECK (status IN ('pending', 'active')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_user_id, followed_user_id),
  CHECK (follower_user_id <> followed_user_id)
);

CREATE TABLE IF NOT EXISTS stories_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_user_id UUID NOT NULL,
  body VARCHAR(5000) NOT NULL DEFAULT '',
  visibility VARCHAR(16) NOT NULL DEFAULT 'followers'
    CHECK (visibility IN ('public', 'followers', 'private')),
  status VARCHAR(16) NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'hidden', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(body) > 0 OR id IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS stories_post_media (
  post_id UUID NOT NULL REFERENCES stories_posts(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES stories_media(id) ON DELETE RESTRICT,
  position SMALLINT NOT NULL DEFAULT 0 CHECK (position >= 0),
  PRIMARY KEY (post_id, media_id),
  UNIQUE (post_id, position)
);

CREATE TABLE IF NOT EXISTS stories_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES stories_posts(id) ON DELETE CASCADE,
  author_user_id UUID NOT NULL,
  body VARCHAR(2000) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'published'
    CHECK (status IN ('published', 'hidden', 'deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (length(trim(body)) > 0)
);

CREATE TABLE IF NOT EXISTS stories_reactions (
  post_id UUID NOT NULL REFERENCES stories_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  reaction VARCHAR(16) NOT NULL DEFAULT 'like'
    CHECK (reaction IN ('like', 'love', 'laugh', 'support', 'wow')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

CREATE TABLE IF NOT EXISTS stories_blocks (
  blocker_user_id UUID NOT NULL,
  blocked_user_id UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_user_id, blocked_user_id),
  CHECK (blocker_user_id <> blocked_user_id)
);

CREATE TABLE IF NOT EXISTS stories_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id UUID NOT NULL,
  target_type VARCHAR(16) NOT NULL CHECK (target_type IN ('profile', 'post', 'comment', 'media')),
  target_id UUID NOT NULL,
  reason VARCHAR(32) NOT NULL,
  details VARCHAR(2000) NOT NULL DEFAULT '',
  status VARCHAR(16) NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'reviewing', 'actioned', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS stories_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID NOT NULL,
  actor_user_id UUID,
  event_type VARCHAR(48) NOT NULL,
  resource_type VARCHAR(24) NOT NULL,
  resource_id UUID,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS stories_posts_author_created_idx
  ON stories_posts (author_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS stories_posts_feed_idx
  ON stories_posts (created_at DESC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS stories_comments_post_created_idx
  ON stories_comments (post_id, created_at ASC) WHERE status = 'published';
CREATE INDEX IF NOT EXISTS stories_follows_followed_idx
  ON stories_follows (followed_user_id, status);
CREATE INDEX IF NOT EXISTS stories_notifications_inbox_idx
  ON stories_notifications (recipient_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS stories_reports_queue_idx
  ON stories_reports (status, created_at ASC);

COMMIT;
