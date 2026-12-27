# Posts

A small website with a public feed for admin posts and a private admin area for notes, photos, and text or Markdown attachments.

## Stack and deployment

- **Next.js App Router + React + TypeScript** — public pages and server-rendered app structure.
- **Tailwind CSS** — minimal styling.
- **Supabase** — connected project for Postgres, Auth for allowlisted admins, and Storage for photos.
- **Vercel** — planned hosting and deployment target for the Next.js app.

The Supabase CLI is linked to the `smiamporium` project. `/admin` accepts a configured username and password; the server maps that username to the allowlisted Supabase Auth email. The account must also have the trusted `app_metadata.is_admin` claim. Posts are stored in Postgres; attachments are stored in a public media bucket with admin-only uploads. The app uses only the Supabase URL and publishable key—never a service-role key.

## Project map

```text
src/
  app/
    admin/page.tsx       Protected post composer
    admin/actions.ts     Admin-authenticated post and upload actions
    admin/post-form.tsx  Note, image, and text-file form
    admin/login/         Admin sign-in page and form
    feed/post-card.tsx   Public feed post display
    globals.css          Global styles
    layout.tsx           Shared page shell and metadata
    page.tsx             Public posts page
  lib/admin.ts           Server-only admin authorization checks
  lib/posts.ts           Public feed query
  lib/
    supabase/
      client.ts          Browser Supabase client helper
      server.ts          Server Supabase client helper
  proxy.ts               Refreshes Supabase sessions on admin routes
public/
  trees/                 Editable SVG pine silhouettes used by the sky scene
supabase/
  migrations/            Posts table, RLS, and media bucket migration
.env.example             Names of required local Supabase and admin settings
```

## Run locally

1. Install Node.js 22 or newer and npm.
2. Install dependencies with `npm install`.
3. Configure `.env.local` with the Supabase URL, publishable key, `ADMIN_EMAILS` (comma-separated exact admin emails), `ADMIN_USERNAME` (one or more comma-separated username aliases), and `ADMIN_LOGIN_EMAIL` (the corresponding email for the Supabase Auth account). Every alias signs into that same account with the same password; usernames are app-side aliases, while Supabase Auth still uses the mapped email internally. Never put a service-role key or database password in a `NEXT_PUBLIC_` variable.
4. The posts table, row-level policies, and `post-media` public bucket migration has been applied to the linked production project. For a different environment, review the target and apply it with `npx supabase db push --remote`.
5. In Supabase **Authentication → Users**, create/invite the admin and set the trusted **App Metadata** field `is_admin` to boolean `true`. Do not put this claim in User Metadata; users can edit that themselves. The email must also be listed in `ADMIN_EMAILS`. Sign out and back in after changing App Metadata so the access token gets the updated claim.
6. Start the development server with `npm run dev`, then open `http://localhost:3000`.

The public feed keeps its header controls icon-only, with a persisted day/night toggle and admin-only plus button. Decorative forest silhouettes come from editable SVGs in `public/trees/` and sway with page scroll. Posts appear in a single chronological column with cursor-based “load more” paging. The composer accepts JPEG, PNG, GIF, and WebP images up to 5 MB, plus UTF-8 `.txt` and `.md` files up to 1 MB. Each post can include a title, plain-text note, and one optional attachment. After publishing, admins return to the feed, where they can delete posts.

Useful checks:

- `npm run lint`
- `npm run typecheck`
- `npm run build`

## Deployment plan

1. Apply and verify the checked-in migration against the intended Supabase project; configure admin Auth App Metadata as described above.
2. Connect this repository to Vercel and use its Next.js preset.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_EMAILS`, `ADMIN_USERNAME`, and `ADMIN_LOGIN_EMAIL` to the Vercel project's environment variables, then deploy.
4. Add `ADMIN_EMAILS` to Vercel Production and redeploy after changing it. The Data API and Storage policies independently enforce which data is public and which Auth users can upload or publish. Do not weaken them or put a Supabase service-role key in browser code.

Vercel can create preview deployments for branches and production deployments from the configured production branch. Supabase remains the managed data, auth, and image-storage service; the Next.js app is hosted separately on Vercel.
