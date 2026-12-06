# Lead Management System

A full-stack app for tracking customer enquiries and sales leads: register and sign in, add and edit leads, schedule follow-ups, and see live pipeline numbers on a dashboard.

**Stack:** Next.js 15 (App Router) · React 19 + TypeScript · Supabase (PostgreSQL + Auth) · Tailwind CSS v4 · Vercel

- Live app: `<add Vercel URL>`
- Repository: `<add GitHub URL>`

## Features

| Area | What's implemented |
| --- | --- |
| Authentication | Register, sign in, sign out (Supabase Auth, cookie sessions). `/dashboard` and `/leads/*` are protected by middleware; API routes return `401` without a session. |
| Dashboard | Total, New, Follow-up, Converted and Lost counts from the database (one SQL function), a pipeline breakdown, and follow-ups due in the next 7 days with overdue ones flagged. |
| Leads | Create, view, edit, delete. Fields: full name, email, contact number, company, source, status, follow-up date, remarks, created date. |
| Search & filters | Search by name, email or phone (debounced), filter by status, sort by created date, paginate (10 per page). All state lives in the URL, so refresh/back/share work. |
| Data safety | Row Level Security: each user can only read and change their own leads. Validation runs in the browser and again in the API. A lead set to *Follow-up* must have a follow-up date (enforced in UI, API and database). |

## Getting started

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it.
3. **Authentication → Providers → Email**: for local testing you can turn off *Confirm email* so new accounts can sign in immediately. If you keep it on, the confirmation link lands on `/api/auth/callback`.
4. **Authentication → URL Configuration**: set *Site URL* to `http://localhost:3000` (and later your Vercel URL), and add both to *Redirect URLs*.
5. Optional: register in the app, then edit the email in [`supabase/seed.sql`](supabase/seed.sql) and run it to load demo leads.

### 2. Run locally

```bash
git clone <repo-url>
cd lead-management-system
npm install
cp .env.example .env.local   # then fill in the two values from Supabase → Project Settings → API
npm run dev
```

Open http://localhost:3000.

| Script | Does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build (includes type-check) |
| `npm run start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |

### 3. Deploy to Vercel

1. Push to GitHub, then **Vercel → Add New → Project** and import the repo.
2. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under Environment Variables.
3. Deploy, then add the Vercel URL to Supabase's *Site URL* and *Redirect URLs*.

## Environment variables

| Name | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon / publishable key |

The anon key is safe in the browser because every table access is limited by RLS. No service-role key is used anywhere.

## Database schema

Defined in [`supabase/schema.sql`](supabase/schema.sql).

**`public.leads`**

| Column | Type | Notes |
| --- | --- | --- |
| `id` | `uuid` | PK, `gen_random_uuid()` |
| `user_id` | `uuid` | FK → `auth.users`, defaults to `auth.uid()`, cascade delete |
| `full_name` | `text` | 2–120 chars |
| `email` | `text` | required |
| `phone` | `text` | 7–20 chars |
| `company` | `text` | nullable |
| `source` | `lead_source` enum | website, referral, social_media, email_campaign, cold_call, trade_show, other |
| `status` | `lead_status` enum | new, contacted, follow_up, converted, lost |
| `follow_up_date` | `date` | required when status is `follow_up` (check constraint) |
| `remarks` | `text` | ≤ 1000 chars |
| `created_at` | `timestamptz` | default `now()` |
| `updated_at` | `timestamptz` | maintained by trigger |

- **Indexes:** `(user_id, created_at desc)` for the list, `(user_id, status)` for filters and counts, partial `(user_id, follow_up_date)` for upcoming follow-ups.
- **RLS:** select / insert / update / delete policies all require `auth.uid() = user_id`.
- **`lead_stats()`:** returns all dashboard counts in one query using `count(*) filter (where …)`. It's `security invoker`, so RLS still applies.

## REST API

All endpoints are Next.js Route Handlers under `src/app/api`, use JSON, and require a session cookie (except register/login).

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | `{ fullName, email, password }` | `201` |
| `POST` | `/api/auth/login` | `{ email, password }` — sets session cookie | `200` |
| `POST` | `/api/auth/logout` | Clears session | `204` |
| `GET` | `/api/auth/callback` | Email confirmation redirect target | `302` |
| `GET` | `/api/leads?q=&status=&sort=newest\|oldest&page=` | Paginated list | `200` |
| `POST` | `/api/leads` | Create a lead | `201` |
| `GET` | `/api/leads/:id` | One lead | `200` |
| `PUT` | `/api/leads/:id` | Update all editable fields | `200` |
| `DELETE` | `/api/leads/:id` | Delete | `204` |
| `GET` | `/api/leads/stats` | Dashboard counts | `200` |

Errors use one shape: `{ "error": "message", "fieldErrors"?: { "email": "..." } }` with `400` (bad JSON), `401` (not signed in), `404` (not found or not yours), `409` (email already registered), `422` (validation).

## SSR and CSR implementation

The rule used throughout: **pages that show data are Server Components (SSR); anything that reacts to typing or clicking is a Client Component (CSR).**

**Server-side rendered (SSR)** — run on the server on every request, read the session cookie, query Supabase directly and send finished HTML:

- `/dashboard` — stats and upcoming follow-ups.
- `/leads` — the table and pagination. The URL's `?q=&status=&sort=&page=` is parsed on the server and the matching page of results is rendered. Because the state is in the URL, a refresh or shared link renders the same view.
- `/leads/[id]` and `/leads/[id]/edit` — load the lead on the server; unknown or someone else's ID returns 404.
- `(app)/layout.tsx` — verifies the user with `getUser()` and renders the header.

These pages call shared functions in `src/lib/leads.ts` instead of fetching their own `/api` routes, which avoids a pointless extra HTTP request. The Route Handlers call the same functions, so the API and the pages always follow the same rules.

**Client-side rendered (CSR)** — files marked `"use client"`, hydrated in the browser:

- `AuthForm` — login/register forms that POST to `/api/auth/*` and show errors inline.
- `LeadFilters` — search box (debounced 350 ms), status filter and sort. They don't fetch data; they update the URL with `router.replace()` inside `useTransition`, which triggers the server re-render above and shows a spinner meanwhile.
- `LeadForm` — create/edit form. Validates in the browser with the same `validateLeadInput()` the API uses, sends `POST` / `PUT` to the REST API, maps `422` field errors back onto the inputs, then `router.refresh()` so server-rendered pages show the new data.
- `DeleteLeadButton` — two-step confirm, then `DELETE /api/leads/:id`.
- `LogoutButton`, `NavLinks` (active link via `usePathname`).

**Auth across both:** `src/middleware.ts` refreshes the Supabase session cookie on each request and redirects signed-out users away from protected pages. Server code always uses `auth.getUser()` (verified with Supabase) rather than trusting the cookie, and RLS in Postgres is the final check.

## Project structure

```
src/
  app/
    (auth)/login, (auth)/register     public pages
    (app)/layout.tsx                  signed-in shell (header, nav)
    (app)/dashboard/page.tsx          SSR dashboard
    (app)/leads/(list)/page.tsx       SSR list + loading skeleton
    (app)/leads/new, [id], [id]/edit  create / view / edit
    api/auth/*                        register, login, logout, callback
    api/leads/*                       leads REST API + stats
  components/                         UI (client components marked "use client")
  lib/
    leads.ts                          data access (server only)
    validation.ts                     shared validation + query parsing
    constants.ts, types.ts, format.ts
    supabase/                         server + middleware clients
  middleware.ts                       session refresh + route protection
supabase/
  schema.sql                          tables, enums, indexes, RLS, lead_stats()
  seed.sql                            optional demo data
```
#   l e a d - m a n a g e m e n t - s y s t e m  
 