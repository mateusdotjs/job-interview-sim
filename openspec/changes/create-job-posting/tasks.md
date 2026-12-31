# Tasks

## 1. Persistence foundation

- [ ] 1.1 Add the Drizzle `jobs` table in `app/db/schema.ts` with `id`, `title`, `description`, and `created_at`, and verify the module exports that table and matches the design fields
- [ ] 1.2 Add `app/db/client.server.ts` that creates a Drizzle client from `DATABASE_URL` with `drizzle-orm/postgres`, and verify the module is server-only and `npm run typecheck` succeeds
- [ ] 1.3 Leave migrations ungenerated and unapplied, and verify no files were added under `drizzle/` or `migrations/` and no `drizzle-kit generate`, `migrate`, or `push` command was run

## 2. Create-job API

- [ ] 2.1 Add a Zod schema for `title` and `description` that trims input, rejects blanks, and enforces the 200 / 20000 character limits, and verify invalid samples fail with field errors
- [ ] 2.2 Add `app/services/create-job-posting.server.ts` that inserts a validated posting and returns `{ id, title, description }`, and verify the service imports the database client and does not live in a route file
- [ ] 2.3 Add the Flat Route `app/routes/api.jobs/route.ts` with a `POST` action at `/api/jobs` that validates, calls the service, and returns `201` or `400`, and verify the route has no default component export and does not import Drizzle directly
- [ ] 2.4 Confirm non-POST methods and unexpected persistence errors return a non-success response without stack traces, and verify the action handles those cases

## 3. Job posting form

- [ ] 3.1 Add shadcn `Input`, `Textarea`, and `Label` and verify those components exist under `app/components/ui/`
- [ ] 3.2 Add `app/routes/_index/route.tsx` with a fetcher form for title and description that posts to `/api/jobs`, and verify `/` is the index route and the form action is `/api/jobs`
- [ ] 3.3 Show pending, field-error, and saved states from the fetcher on `/`, and verify a blank submit stays on `/` with errors and a valid submit stays on `/` with a saved confirmation
- [ ] 3.4 Remove `app/routes/home.tsx` and `app/welcome/`, and verify those template files are gone and `/home` is no longer the welcome screen

## 4. Integration checks

- [ ] 4.1 Run `npm run typecheck` and verify it succeeds
- [ ] 4.2 If the app and database are already running and the `jobs` table exists, submit a valid posting from `/` and verify `POST /api/jobs` stores the row; if the table is missing, stop and ask before any migrate or push
- [ ] 4.3 If the app is already running, open `/` in the browser, submit blank and valid values, and verify the form, `api/` request, error state, and saved confirmation

## Workflow follow-up

- Ask the user before generating or applying the `jobs` schema, and before starting the app, Docker, or PostgreSQL.
- Archive the change after review and implementation are complete.
