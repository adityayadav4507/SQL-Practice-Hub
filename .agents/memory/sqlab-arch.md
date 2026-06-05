---
name: SQLab architecture
description: Key decisions and gotchas for the SQLab SQL practice app
---

## SQL Sandbox Setup
- Each question gets its own PostgreSQL schema (`q1`, `q2`, ... `q50`) created during seeding.
- User queries run with `SET search_path TO qN, public` inside a READ ONLY transaction.
- The `pool` is imported from `@workspace/db` (already has `pg` as a dep) — do NOT import `pg` directly in `@workspace/api-server` or it won't resolve at build time.

**Why:** `@workspace/api-server` doesn't declare `pg` as a dependency (uses `@workspace/db` as the DB layer). esbuild fails if you import `pg` directly from api-server.

**How to apply:** Always go through `@workspace/db`'s exported `pool` or `db` for any raw DB access in the API server.

## Seeding
- Seed script lives in `scripts/src/seed-questions.ts`, run via `pnpm --filter @workspace/scripts run seed-questions`.
- Scripts package needs `"pg": "^8.20.0"` as a direct dep (not catalog: — no catalog entry for pg).

## Question unlock logic
- Q1 is always unlocked; Q(n) unlocks when Q(n-1) is solved (checked server-side via `user_progress`).
- `order_num` column drives ordering and unlock chain.
