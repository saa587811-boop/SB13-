# GHOST BUS STORIES — Event contracts

These are integration contracts, not evidence of a running event broker.

## Envelope

Every event uses this envelope:

```json
{
  "id": "uuid",
  "type": "stories.post.published.v1",
  "occurredAt": "2026-12-25T12:00:00Z",
  "producer": "ghost-bus-stories",
  "schemaVersion": 1,
  "subjectUserId": "uuid",
  "data": {
    "postId": "uuid",
    "visibility": "followers"
  }
}
```

## Initial event types

- `stories.profile.updated.v1`
- `stories.post.published.v1`
- `stories.post.deleted.v1`
- `stories.comment.created.v1`
- `stories.follow.created.v1`
- `stories.content.reported.v1`

## Delivery and privacy rules

- Consumers must be idempotent on `id`; retries must not duplicate side effects.
- Events contain identifiers and the minimum metadata required, never post bodies, private messages, media bytes, access tokens, or credentials.
- Consumers must re-check authorization through the Stories API before retrieving content.
- Events are not a grant of access and must not be used to bypass profile or post visibility.
- NYX CENTRAL BRAIN receives only event types explicitly enabled by the user and platform policy.
- Publish through a transactional outbox when the event infrastructure is implemented; do not emit before the database transaction commits.
- Define retention, retry, dead-letter, replay, and deletion behavior before production use.
