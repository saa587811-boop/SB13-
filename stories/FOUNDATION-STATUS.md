# GHOST BUS STORIES — Foundation status

## Foundation (PR #69)
- PostgreSQL schema and initial API/event contracts are defined.
- No production database or API is provisioned by that foundation change.

## Security baseline (PR #70)
- Adds RLS policies for all foundation tables and an owner-only default access model.
- Adds a SQL smoke-test script for two-user isolation.
- Requires a server-verified identity UUID to be bound transaction-locally as app.user_id.
- Requires a non-owner, non-superuser runtime role with NOBYPASSRLS.
- Does not yet enable public/follower feed access or moderation access.
- Migration and tests are not claimed as executed against a live database.

## Before alpha exposure
1. Provision a dedicated Stories PostgreSQL database.
2. Apply migrations in order with a dedicated migration owner.
3. Configure least-privilege runtime grants and a non-owner stories_runtime role.
4. Verify JWTs server-side and bind the verified subject to app.user_id per transaction.
5. Run the RLS smoke test and expand it to all CRUD paths and media ownership.
6. Implement explicit visibility-aware read policies and API authorization tests.
7. Add rate limits, audit logging, retention/deletion handling, backups and restore drills.
8. Deploy behind HTTPS with secrets stored only in the hosting provider.

## Delivery sequence
- Foundation: schema and contracts.
- Security baseline: RLS and test harness.
- Service alpha: health endpoint, authentication, profile read/write.
- Social alpha: posts, feed, follows, comments, reactions.
- Trust & Safety: blocks, reports, moderation queue, audit.
- Media: private upload, scanning, transcoding and signed access URLs.
- Realtime: notifications, messaging, calls and live after separate threat and cost reviews.
