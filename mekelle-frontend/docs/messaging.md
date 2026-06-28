# Messaging (Writer → Admin)

A direct-message channel where any signed-in user (writer) can message the
**admins**, and admins can reply. It is intentionally **one-directional by
participant**: writers talk to "the admins", not to each other.

## Concept

- A **thread** is all messages that share the same `userId` — i.e. one writer's
  conversation. There is exactly **one thread per writer**.
- Any admin can read and reply to any thread; the reply is attributed to that
  admin but still belongs to the writer's thread.

## Backend (NestJS + Prisma)

**Model** — `Message` (`prisma/schema.prisma`):

| field | meaning |
|---|---|
| `userId` | the writer who owns the thread |
| `senderId` | who actually wrote the message (writer or an admin) |
| `fromAdmin` | `true` when written by an admin |
| `body` | message text |
| `readAt` | when the *other* party read it (nullable) |
| `createdAt` | timestamp |

**Endpoints** (`src/messages/`):

Writer (any authenticated user, scoped to their own thread):
- `GET  /api/v1/messages` — my thread (marks admin messages read).
- `POST /api/v1/messages` — send a message to the admins. Body: `{ body }`.

Admin (`@Roles('ADMIN')`):
- `GET  /api/v1/admin/messages` — inbox: one row per writer thread, with the
  last message and an **unread** count (writer→admin messages not yet read),
  newest activity first.
- `GET  /api/v1/admin/messages/:userId` — a writer's full thread (marks the
  writer's messages read).
- `POST /api/v1/admin/messages/:userId` — reply in that thread.

Read tracking: opening a thread marks the *counterparty's* unread messages as
read (`markRead`), which is what drives the admin inbox unread badges.

## Frontend (Next.js)

**API + hooks**
- `lib/api/messages.ts` — typed fetchers (`getMyMessages`, `sendMessage`,
  `getThreads`, `getThread`, `replyToThread`).
- `hooks/use-messages.ts` — TanStack Query hooks. The thread queries
  **poll every 15s** (`refetchInterval`) so replies appear without a manual
  refresh, and mutations invalidate the relevant caches.

**Pages**
- `app/(public)/dashboard/messages/page.tsx` — the writer's chat with the
  admins: chat bubbles (own messages right, admin replies left), an input, and
  auto-scroll to the newest message. Linked from the dashboard via a
  **Messages** button.
- `app/(admin)/admin/messages/page.tsx` — admin inbox: a thread list (avatar,
  name, last-message preview, unread badge) beside the selected conversation
  with a reply box. Added to the admin sidebar as **Messages**.

## Notes / future work

- Delivery is **poll-based** (15s). For true real-time, reuse the SSE pattern
  from `src/feed/` to push new messages.
- No attachments or rich text — plain text only (max 2000 chars).
- Threads are per-writer; there is no writer-to-writer messaging by design.
