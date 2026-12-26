# GHOST BUS STORIES — Foundation status

## Scope of this change

This change establishes the first technical contracts for the independent Stories domain:

- PostgreSQL schema migration for Stories-owned profiles, media metadata, follows, posts, comments, reactions, blocks, reports, and notifications.
- Versioned OpenAPI contract for health, profile, post, and comment operations.
- Versioned event naming, envelope, privacy, and idempotency rules.

## Explicitly not implemented by this change

- No API server or endpoint is deployed.
- No database has been provisioned and no migration has been applied.
- No authentication/JWT validation middleware has been connected.
- No object storage, media processing, CDN, push notification, video, call, or live-stream provider is connected.
- No NYX event broker or live integration is connected.

## Required before exposing the API

1. Provision a dedicated PostgreSQL database for Stories; do not point this migration at the existing legacy social JSON store.
2. Add migration execution and rollback procedures, backups, restore drills, and retention policy.
3. Implement server-side token verification against the platform identity issuer.
4. Enforce authorization for every resource and visibility level; add PostgreSQL row-level security after defining the trusted connection/principal model.
5. Add rate limits, request size limits, audit events, moderation workflows, and abuse reporting.
6. Add automated tests for private profiles, follower-only posts, blocks, media ownership, deletion, and cross-user access denial.
7. Deploy behind HTTPS with secrets stored only in the hosting provider.

## Delivery sequence

- Foundation (this change): schema and contracts.
- Service alpha: health endpoint, authentication, profile read/write.
- Social alpha: posts, feed, follows, comments, reactions.
- Trust & Safety: blocks, reports, moderation queue, audit.
- Media: private upload, scanning, transcoding, signed access URLs.
- Realtime: notifications, messaging, calls, and live only after their separate threat and cost reviews.
