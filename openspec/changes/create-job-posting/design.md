# Design

## Context

See `proposal.md` for motivation and `specs/job-postings/spec.md` for behavior.

The app is a React Router 8 Framework Mode project with Flat Routes, SSR enabled, Tailwind, shadcn (`Button` only), Zod, and Drizzle ORM. There is no `app/db/`, no services, and no product routes. The template welcome page lives at `app/routes/home.tsx`, which Flat Routes maps to `/home`; `/` currently has no index route. PostgreSQL is defined in Compose and `DATABASE_URL` is already in `.env.example`. Project rules keep schema in application code and forbid creating or applying migrations unless the user explicitly asks.

## Goals / Non-Goals

**Goals:**
- Persist a job posting through the layered path: route → service → Drizzle.
- Keep the mutation URL at `POST /api/jobs` using Flat Routes (`api.jobs`), not a nested `routes/api/` folder.
- Keep the user on `/` after submit by posting with a fetcher.

**Non-Goals:**
- Job analysis, interview configuration, interview runtime, listing, editing, or deleting postings.
- Generating or applying SQL migrations.
- Authentication, shadcn expansion beyond the fields this form needs, or Zustand.

## Decisions

### Home page owns the form; API owns the write
`/` renders the form. The form posts to `/api/jobs` with a fetcher so a successful or failed API response can update the same page. A document `<Form action="/api/jobs">` would navigate the browser to the JSON resource route.

Alternative: post to the page `action` on `/`. Rejected because the user asked for backend URLs under `api/`.

### Flat Route file layout
- Page: `app/routes/_index/route.tsx` → `/`. Use a folder route so the form, schema, and components stay colocated.
- API: `app/routes/api.jobs/route.ts` → `/api/jobs`.
- Remove `app/routes/home.tsx` and `app/welcome/` so the template screen is gone.
- Do not create `app/routes/api/jobs/route.ts`; Flat Routes would not map that folder to `/api/jobs`.

### Request and response shape
`POST /api/jobs` accepts `multipart/form-data` or `application/x-www-form-urlencoded` with `title` and `description`, matching a normal HTML form. JSON may be accepted if it does not complicate the form path.

Success: `201` with `{ id, title, description }`.
Validation failure: `400` with field errors keyed by `title` and `description`.
Unexpected persistence failure: `500` without stack traces.

Trim both fields. Reject empty strings. Cap title at 200 characters and description at 20_000 characters so a paste cannot unbounded-write the table.

### Persistence model
Table `jobs`:
- `id`: UUID primary key
- `title`: text, not null
- `description`: text, not null
- `created_at`: timestamptz, not null, default now

`PRODUCT.md` later stores analysis, interviews, and reports as separate records. This table only holds the raw posting.

Use `title` rather than `name` so the stored field matches the product language ("job title").

### Server modules
- `app/db/schema.ts`: Drizzle table definition
- `app/db/client.server.ts`: Drizzle client from `DATABASE_URL`, using `drizzle-orm/postgres`
- `app/services/create-job-posting.server.ts`: validate-already-done input → insert → return the stored row
- Route `action` parses the request, calls the service, and maps the result to HTTP

The API route does not talk to Drizzle directly.

### UI
Replace the welcome screen. Use existing Tailwind tokens and shadcn `Button`. Add `Input`, `Textarea`, and `Label` from shadcn because product UI work has started and those primitives are the form controls. Show pending state from `fetcher.state`. Show field errors and a saved confirmation from `fetcher.data`.

UI copy stays in English to match the current app shell and `PRODUCT.md`.

### Schema application is a separate, user-gated step
Implementation writes the Drizzle schema. It does not run `drizzle-kit generate`, `migrate`, or `push`, and it does not edit `drizzle/` or `migrations/`. End-to-end persistence needs the `jobs` table to exist; that apply step waits for an explicit user request.

## Risks / Trade-offs

- [Table missing at runtime] → The API returns 500 until the user authorizes schema apply. Tasks call this out instead of applying migrations.
- [Fetcher vs document POST] → Fetcher keeps `/` visible and matches the spec. Direct `POST /api/jobs` still works for non-browser clients.
- [No list endpoint] → The only confirmation after save is the success message and the 201 body. Listing can come later.
- [Drizzle 1.0 RC API drift] → Follow the installed `drizzle-orm@1.0.0-rc.6` types, including `drizzle-orm/postgres`.

## Migration Plan

1. Land schema and client in application code.
2. Stop before generate/migrate/push.
3. When the user asks, apply the schema with the project's chosen migration flow.
4. Rollback of this change is deleting the new routes, service, and schema files. No production data exists yet.

## Open Questions

- Whether later screens should live at `/` or move the form to `/jobs` once analysis exists. This change puts the form on `/` as the product entry point.
