# GHOST BUS STORIES — RLS security baseline

## Delivered in PR #70

- Enables PostgreSQL row-level security on every table introduced by migration 0001.
- Adds a fail-closed request identity helper using the transaction-local `app.user_id` setting.
- Adds owner/participant policies for profiles, media, follows, posts, post-media links, comments, reactions, blocks, reports, and notifications.
- Requires a post-media link to reference both a post owned by the current user and media owned by that same user.
- Removes the ineffective initial post-body check constraint.
- Adds a two-user SQL smoke test for cross-user reads and spoofed writes.

## Critical deployment contract

The API must verify the platform JWT on the server, derive the immutable user UUID from the verified claims, then set `app.user_id` with `set_config('app.user_id', $1, true)` inside the same database transaction as the request. The value must never come from request JSON, query parameters, headers supplied as identity, or client-controlled app state.

The database connection used by the API must be a dedicated runtime role that is not a table owner, superuser, or `BYPASSRLS` role. Migrations run under a separate owner/migration role. Do not grant the runtime role ownership, schema DDL, or broad administrative privileges.

The custom setting is a defense-in-depth boundary, not authentication by itself: a party with arbitrary SQL execution under the runtime connection can change custom settings. Parameterized queries, strict input handling, least-privilege grants, and server-side JWT verification remain mandatory. PostgreSQL table owners normally bypass RLS; superusers and BYPASSRLS roles always bypass it. See the PostgreSQL documentation: https://www.postgresql.org/docs/current/ddl-rowsecurity.html

## Deliberately conservative behavior

This baseline is owner-only. It does not yet expose public profiles, follower-only posts, feed reads, or moderation queues to other users. Those access paths must be added only with explicit policies and authorization tests. This prevents accidentally treating a public visibility field as a complete authorization implementation.

## Validation still required

- Apply migrations to a disposable PostgreSQL instance and run `stories/db/tests/rls_smoke.sql` using a configured non-owner `stories_runtime` role.
- Add negative tests for every table, block relationships, media ownership, update/delete attempts, and missing/malformed identity context.
- Add API integration tests proving JWT verification and transaction-scoped identity binding.
- Review backup/restore and moderation access separately; privileged roles must be tightly controlled.
- Do not expose the API until these tests pass and grants/roles are reviewed.

## Status

The migration and smoke-test script are committed as implementation artifacts. They have not been applied to a live database or executed against a provisioned PostgreSQL instance by this PR. No production isolation claim is made.
