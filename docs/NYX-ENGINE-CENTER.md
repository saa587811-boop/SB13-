# NYX Engine Center — configuration

NYX AI is the product identity and orchestration layer. Model vendors are replaceable technical providers; changing provider does not change NYX's identity.

## Server-only environment variables

At least one provider must be configured:

### OpenAI Responses API
- `OPENAI_API_KEY`
- `OPENAI_MODEL`

### OpenAI-compatible Chat Completions provider
- `NYX_COMPAT_BASE_URL` — HTTPS base URL ending in the provider's API root, for example `https://provider.example/v1`.
- `NYX_COMPAT_API_KEY`
- `NYX_COMPAT_MODEL`

### Selection and failover
- `NYX_ENGINE_ORDER` — comma-separated order, for example `openai,compatible`. The default is `openai,compatible`.
- NYX tries configured engines in order and moves to the next provider after a network error, non-success HTTP response, or empty answer.
- The API status endpoint reports provider IDs and model names only. It never returns API keys.
- Provider credentials must be stored as server secrets on the hosting platform. Never put them in browser JavaScript, Android assets, or Git.

## API behavior

- `GET /api/nyx/status` returns the NYX identity, configured engines, and whether failover is available.
- `POST /api/nyx/chat` preserves the existing bounded message validation and rate limit, then calls the engine center.
- A successful response includes `provider`, `model`, and `fallbackUsed`; the assistant identity remains NYX AI.

## Current limits

This first implementation supports OpenAI Responses API and providers compatible with OpenAI Chat Completions. It does not claim that additional providers are connected until their server secrets are configured and a live request is verified. Shared memory, inter-application authorization, synchronization, and Android device testing remain separate implementation tasks.
