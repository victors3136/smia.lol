# Posts

A small website with a public feed for admin posts and a private admin area for text and photo posts.

## Stack and deployment

- **Next.js App Router + React + TypeScript** — public pages and server-rendered app structure.
- **Tailwind CSS** — minimal styling.
- **Supabase** — connected project for Postgres, Auth for the single admin, and Storage for photos.
- **Vercel** — planned hosting and deployment target for the Next.js app.

The Supabase CLI is linked to the `smiamporium` project, and the app's client helpers are configured to use its URL and publishable key from environment variables. The hosted database currently has no user tables. There is no sign-in flow, authorization, or upload behavior yet. The `/admin` page is intentionally a placeholder and is not protected.

## Project map

```text
src/
  app/
    admin/page.tsx       Admin dashboard placeholder
    globals.css          Global styles
    layout.tsx           Shared page shell and metadata
    page.tsx             Public posts page
  lib/
    supabase/
      client.ts          Browser Supabase client helper
      server.ts          Server Supabase client helper
supabase/
  migrations/            Future SQL schema and access-policy migrations
.env.example             Names of required local Supabase settings
```

## Run locally

1. Install Node.js 22 or newer and npm.
2. Install dependencies with `npm install`.
3. If you have not already set up `.env.local`, copy `.env.example` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from the Supabase project. Never put a service-role key or database password in a `NEXT_PUBLIC_` variable.
4. Start the development server with `npm run dev`, then open `http://localhost:3000`.

Useful checks:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Deployment plan

1. Add the posts schema and row-level security policies through versioned SQL files in `supabase/migrations/`; create a private admin account and a Storage bucket with policies that allow only the admin to upload.
2. Connect this repository to Vercel and use its Next.js preset.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to the Vercel project's environment variables, then deploy.
4. Before enabling writes, implement and verify server-side authentication and admin authorization, database RLS, and Storage policies. Do not put a Supabase service-role key in browser code.

Vercel can create preview deployments for branches and production deployments from the configured production branch. Supabase remains the managed data, auth, and image-storage service; the Next.js app is hosted separately on Vercel.
