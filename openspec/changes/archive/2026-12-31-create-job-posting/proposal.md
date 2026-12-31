# Proposal

## Why

The product starts when a user provides a job title and description, but the app is still the React Router welcome template and has no persistence. This change delivers only that first step: collect the two fields and store them, so later analysis and interview work have a real job record to build on.

## What Changes

- Add the job title and description form at `/`. The current welcome module is `app/routes/home.tsx`, which Flat Routes serves at `/home`, and there is no index route yet.
- Accept the submission on a backend route under the `api/` prefix and persist a job posting in PostgreSQL.
- Validate title and description with Zod before writing to the database.
- Introduce the first Drizzle schema and server database client needed for that write.
- Keep job analysis, interview configuration, interview flow, listing, editing, and authentication out of this change.

## Capabilities

### New Capabilities

- `job-postings`: Capture a job title and description from the user and persist that posting so the application can use it as the starting record for later interview steps.

### Modified Capabilities

- None. The project has no existing specs.

## Impact

- UI: new index route at `/` with the job posting form; remove the template welcome route and its assets.
- API: new `POST /api/jobs` resource route.
- Persistence: new `jobs` table accessed through Drizzle. Schema stays in application code; generating or applying migrations is outside this change until explicitly requested.
- Dependencies: Drizzle ORM and Zod are already installed. The installed Drizzle release includes a first-party Postgres driver, so this change does not need a separate `pg` or `postgres` package unless that driver cannot connect.
- Config: `DATABASE_URL` already exists in `.env.example`. Docker Compose already defines PostgreSQL.
