# GHOST BUS STORIES API — authentication boundary (PR #71)

This module establishes the first server-side authentication and database authorization boundary for the separate Stories service. It is not a deployed API and does not connect the legacy social server to the Stories database.

## Security behavior

- Access tokens are verified server-side with the identity issuer's JWKS endpoint using jose.
- Issuer, audience, signature, expiry, and allowed signing algorithm are checked.
- The JWT subject must be a UUID. A client-supplied user ID is never accepted as an authorization input.
- Only the verified UUID is propagated as the request principal.
- Each database operation must use withUserTransaction. It starts a transaction and binds app.user_id using transaction-local set_config(..., true) before any query.
- The PostgreSQL pool must use the dedicated stories_runtime role from PR #70: not table owner, not superuser, and NOBYPASSRLS.
- Transactions commit or roll back and always release their connection.

## Required environment

Configure these secrets in the Stories API service:

- STORIES_JWT_ISSUER: exact trusted issuer URL.
- STORIES_JWT_AUDIENCE: audience expected by the Stories API.
- STORIES_JWKS_URL: HTTPS JWKS endpoint published by that issuer.
- STORIES_DATABASE_URL: connection string for the least-privilege stories_runtime role.

Do not guess issuer, audience, JWKS URL, or database credentials. Do not reuse the legacy application's local session cookie as a Stories JWT.

## Usage

The service creates a pg Pool using STORIES_DATABASE_URL, creates a verifier with createJwtVerifier({ issuer, audience, jwksUrl }), then creates the request authenticator with createAuthenticator({ verifyAccessToken }). In each protected route, call authenticate(req, res). If it returns null, stop processing. Otherwise pass principal.userId to withUserTransaction(pool, principal.userId, callback). Never accept userId from a request body, query parameter, or client-controlled header.

## Validation

Run npm run test:stories-api. Tests cover missing and malformed bearer tokens, strict principal shape, transaction-local identity binding, rollback, and connection release.

## Not included yet

No identity provider has been selected/configured, so issuer settings remain explicit deployment inputs. This PR does not create login/signup endpoints, profile/post CRUD routes, feed visibility policies, media upload, or production infrastructure. Public/follower/moderation reads remain closed under the owner-only RLS baseline. Do not expose the API until the identity provider, database roles/grants, migration execution, RLS smoke test, and API integration tests have been validated.
