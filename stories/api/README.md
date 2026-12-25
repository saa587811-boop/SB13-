# GHOST BUS STORIES — Supabase Auth + PostgreSQL API

This PR adds a runnable standalone API skeleton and a Supabase Auth client helper. It does not claim that a Supabase project or production database has already been provisioned.

## Authentication

Create a Supabase project and enable email/password authentication with email confirmation. The browser or Capacitor client uses the public project URL and **anon/publishable key** with `client.js`. Example:

```js
const { createStoriesAuthClient, register, login, storiesFetch } = require('./stories/api/client');
const auth = createStoriesAuthClient({
  url: 'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY'
});
await register(auth, email, password, 'https://YOUR_APP_HOST/auth/callback');
await login(auth, email, password);
const profile = await storiesFetch(auth, 'https://YOUR_STORIES_API_HOST', '/v1/me/profile');
```

The public key may be in the app. NEVER put a Supabase `service_role` key, database password, or signing private key in a browser/mobile bundle. Supabase Auth handles passwords; Stories does not store them. The helper requires passwords of at least 12 characters.

For the project's asymmetric JWT signing key, configure:
- `STORIES_JWT_ISSUER=https://YOUR_PROJECT_REF.supabase.co/auth/v1`
- `STORIES_JWT_AUDIENCE=authenticated`
- `STORIES_JWKS_URL=https://YOUR_PROJECT_REF.supabase.co/auth/v1/.well-known/jwks.json`

Use an asymmetric signing key (ES256 recommended). Legacy HS256 tokens are not accepted by this JWKS verifier. The API validates signature, issuer, audience, expiry and UUID subject.

## PostgreSQL and deployment

Create a dedicated Stories database and apply migrations in order: `0001_stories_foundation.sql`, `0002_stories_rls.sql`, then `0003_stories_social_reads.sql`. Apply them with a separate migration owner. The API connection must use `stories_runtime`: non-owner, non-superuser, `NOBYPASSRLS`, with only required DML/function grants. Never use a database owner connection as runtime. SSL certificate verification stays enabled.

Required environment: `STORIES_DATABASE_URL`, `STORIES_JWT_ISSUER`, `STORIES_JWT_AUDIENCE`, `STORIES_JWKS_URL`. Optional: `STORIES_API_PORT` (3100), `STORIES_DATABASE_POOL_MAX` (10). Start using `npm run start:stories-api`; health check is `GET /health`.

## Routes

Except `GET /health`, all routes require `Authorization: Bearer <Supabase access token>`.
- `GET /v1/me/profile`; `PUT /v1/me/profile` — read/create/update own profile.
- `GET /v1/profiles?handle=...` — visibility-filtered profile lookup.
- `GET /v1/posts?limit=20`; `POST /v1/posts`; `DELETE /v1/posts/:uuid`.
- `GET|POST /v1/posts/:uuid/comments`.
- `PUT|DELETE /v1/posts/:uuid/reaction`.
- `POST|DELETE /v1/follows/:userUuid` — follow/unfollow public profiles.

The verified JWT subject is bound to `app.user_id` inside every DB transaction. Client-provided user IDs are ignored for authorization. RLS controls public/follower visibility and mutual blocks. Private-profile follow requests, media storage/scanning, expiring stories, DMs, live video, calls, creator monetization, moderation queues and push notifications are not yet implemented.

## Release gate

Run `npm run test:stories-api`. Before production, create the Supabase project and database, configure secrets, apply migrations, provision least-privilege grants, execute the RLS smoke test and cross-user visibility/block tests against real PostgreSQL, then perform a live sign-up/email-confirmation/login/API test with real Supabase-signed tokens. CI unit tests cannot prove the live provider or database is configured.
