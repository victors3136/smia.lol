# Posts

A small website with a public feed for admin posts and a private admin area for text and photo posts.

## Stack and deployment

- **Next.js App Router + React + TypeScript** — public pages and server-rendered app structure.
- **Tailwind CSS** — minimal styling.
- **Supabase** — connected project for Postgres, Auth for allowlisted admins, and Storage for photos.
- **Vercel** — planned hosting and deployment target for the Next.js app.

The Supabase CLI is linked to the `smiamporium` project, and the app's client helpers are configured to use its URL and publishable key from environment variables. The hosted database currently has no user tables. `/admin` now uses Supabase email/password sign-in and a server-only email allowlist; the dashboard itself remains a placeholder without content-write or upload behavior.

## Project map

```text
src/
  app/
    admin/page.tsx       Protected admin dashboard placeholder
    admin/login/         Admin sign-in page and form
    globals.css          Global styles
    layout.tsx           Shared page shell and metadata
    page.tsx             Public posts page
  lib/admin.ts           Server-only admin email allowlist
  lib/
    supabase/
      client.ts          Browser Supabase client helper
      server.ts          Server Supabase client helper
  proxy.ts               Refreshes Supabase sessions on admin routes
supabase/
  migrations/            Future SQL schema and access-policy migrations
.env.example             Names of required local Supabase and admin settings
```

## Run locally

1. Install Node.js 22 or newer and npm.
2. Install dependencies with `npm install`.
3. If you have not already set up `.env.local`, copy `.env.example` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project. Set `ADMIN_EMAILS` to a comma-separated list of the exact email addresses allowed into `/admin` (for example, `admin@example.com`). Create those users in Supabase Auth; the app does not expose sign-up. Never put a service-role key or database password in a `NEXT_PUBLIC_` variable.
4. Start the development server with `npm run dev`, then open `http://localhost:3000`.

Useful checks:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Deployment plan

1. Add the posts schema and row-level security policies through versioned SQL files in `supabase/migrations/`; create the private admin account in Supabase Auth and a Storage bucket with policies that allow only the admin to upload.
2. Connect this repository to Vercel and use its Next.js preset.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and the server-only `ADMIN_EMAILS` allowlist to the Vercel project's environment variables, then deploy.
4. Before enabling writes, implement and verify database RLS and Storage policies. Route authentication does not replace database or Storage authorization. Do not put a Supabase service-role key in browser code.

Vercel can create preview deployments for branches and production deployments from the configured production branch. Supabase remains the managed data, auth, and image-storage service; the Next.js app is hosted separately on Vercel.
