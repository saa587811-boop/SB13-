-- SB13 target schema foundation (DRAFT — NOT APPLIED)
-- PostgreSQL 15+. Review against the existing JSON data model before execution.
-- This migration is deliberately additive and does not migrate or delete existing data.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS sb13_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  legacy_user_id TEXT UNIQUE,
  handle TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  bio TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'private'
    CHECK (visibility IN ('public','private')),
  locale TEXT NOT NULL DEFAULT 'fr-FR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sb13_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  body TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'friends'
    CHECK (visibility IN ('public','friends','private','group')),
  status TEXT NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft','published','hidden','deleted')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sb13_posts_feed_idx
  ON sb13_posts (created_at DESC, id DESC)
  WHERE status = 'published';

CREATE TABLE IF NOT EXISTS sb13_media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  object_key TEXT NOT NULL UNIQUE,
  media_type TEXT NOT NULL CHECK (media_type IN ('image','video','audio','document')),
  mime_type TEXT NOT NULL,
  byte_size BIGINT NOT NULL CHECK (byte_size >= 0),
  visibility TEXT NOT NULL DEFAULT 'private'
    CHECK (visibility IN ('public','friends','private','group')),
  processing_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (processing_status IN ('pending','processing','ready','rejected','failed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sb13_post_media (
  post_id UUID NOT NULL REFERENCES sb13_posts(id) ON DELETE CASCADE,
  media_id UUID NOT NULL REFERENCES sb13_media_assets(id) ON DELETE RESTRICT,
  position SMALLINT NOT NULL DEFAULT 0,
  PRIMARY KEY (post_id, media_id)
);

CREATE TABLE IF NOT EXISTS sb13_follows (
  follower_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  followed_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, followed_id),
  CHECK (follower_id <> followed_id)
);
CREATE INDEX IF NOT EXISTS sb13_follows_reverse_idx ON sb13_follows (followed_id, follower_id);

CREATE TABLE IF NOT EXISTS sb13_blocks (
  blocker_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE IF NOT EXISTS sb13_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES sb13_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES sb13_comments(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 5000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sb13_comments_post_idx ON sb13_comments (post_id, created_at, id);

CREATE TABLE IF NOT EXISTS sb13_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kind TEXT NOT NULL CHECK (kind IN ('direct','group')),
  encryption_mode TEXT NOT NULL DEFAULT 'server'
    CHECK (encryption_mode IN ('server','e2ee')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sb13_conversation_members (
  conversation_id UUID NOT NULL REFERENCES sb13_conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner','admin','member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS sb13_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES sb13_conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE RESTRICT,
  client_message_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (sender_id, client_message_id)
);
CREATE INDEX IF NOT EXISTS sb13_messages_conversation_idx
  ON sb13_messages (conversation_id, created_at DESC, id DESC);

CREATE TABLE IF NOT EXISTS sb13_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES sb13_profiles(id) ON DELETE RESTRICT,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason_code TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open','reviewing','actioned','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sb13_reports_queue_idx ON sb13_reports (status, created_at);

-- Payment data is intentionally excluded. Store provider references only,
-- never PAN/CVV or raw payment credentials in SB13 tables.
