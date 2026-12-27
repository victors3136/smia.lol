# Smiamporium

A small public post feed with an admin-only composer for notes, images, and text or Markdown attachments.

**Production:** [smiamporium.vercel.app](https://smiamporium.vercel.app/)

## Features

- Chronological feed with cursor-based pagination and an image lightbox.
- Day, night, pink sunrise, and orange sunset themes saved in the browser.
- Shared rounded pixel-step outlines across post cards and admin surfaces.
- Admin sign-in, post publishing, attachment uploads, and post deletion.
- Responsive forest scene with one roaming cat. Press or touch and hold the cat to make it smile; drag the fish from its basket to make it chase.
- Simplified mobile scene and reduced-motion support.

## Stack

- Next.js App Router 16, React 19, and TypeScript.
- Tailwind CSS 4 and global scene styling.
- Supabase Auth, Postgres with RLS, and Storage via `@supabase/ssr` and `supabase-js`.
- Vercel deployment.

## Project map

- `src/app/page.tsx` and `src/app/api/posts/route.ts`: public feed and pagination endpoint.
- `src/app/feed/`: shared sky layout, post cards, image lightbox, forest, cat, and fish interaction.
- `src/app/admin/`: protected composer, server actions, and login form.
- `src/lib/`: Supabase clients, admin checks, post queries, app constraints, feed paging, and sky preference helpers.
- `public/`: logo, cat/fish/basket sprites, bushes, tree SVGs, and button icons in `public/icons/`.
- `supabase/migrations/`: posts schema, RLS policies, and Storage policies.

## Local development

Requirements: Node.js 22 or newer and npm. Docker is needed only for the local Supabase stack.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `ADMIN_EMAILS`, `ADMIN_USERNAME`, and `ADMIN_LOGIN_EMAIL`.
   - `ADMIN_EMAILS` is a comma-separated email allowlist.
   - `ADMIN_USERNAME` accepts one or more comma-separated aliases that map to the same Supabase Auth account.
   - `ADMIN_LOGIN_EMAIL` is that account's email and must also appear in `ADMIN_EMAILS`.
3. In Supabase **Authentication → Users**, create the admin account and set its trusted **App Metadata** value `is_admin` to boolean `true`. Do not use editable User Metadata for authorization. Sign out and back in after changing this claim.
4. To run Supabase locally, use `npx supabase start`. Recreate the local database and apply its migrations with `npx supabase db reset`. **This resets local database data.** No seed data is configured.
5. Run `npm run dev` and open `http://localhost:3000`.

The app's server-side admin checks require both `app_metadata.is_admin` and `ADMIN_EMAILS`. Database and Storage write policies use the trusted `app_metadata.is_admin` claim; keep it assigned only to intended admins. The `post-media` Storage bucket is public, so attachment URLs can be read by anyone who has them. Upload only media intended to be public.

The admin page authenticates the mapped Supabase Auth user. Changing that user's Auth password changes the password accepted by the page and requires signing in again. The separate Supabase database password is not used by this app.

The composer allows JPEG, PNG, GIF, or WebP images up to 20 MB, and UTF-8 `.txt` or `.md` documents up to 2 MB. Files upload directly to Supabase Storage in resumable chunks, with progress and upload-stage errors; only post metadata goes through the Next.js Server Action. This avoids proxying large multipart bodies through Vercel Functions. Each post can have a title, plain-text note, and one attachment.

## Database migrations

Before changing a remote database, verify its project reference and inspect migration history:

```sh
npx supabase migration list --remote=<project-ref>
npx supabase db push --remote=<project-ref> --dry-run
```

Review the target and dry-run output before applying pending migrations with `npx supabase db push --remote=<project-ref>`. Supabase CLI v3 is local-first; specify the intended project for hosted operations. See [supabase/README.md](supabase/README.md) and [supabase/migrations/README.md](supabase/migrations/README.md).

## Deployment

The production site is hosted on Vercel at the URL above. Configure the five environment variables listed under Local development in the Vercel project. Keep `.env.local`, database credentials, and Supabase service-role or secret keys out of source control and browser code.

After confirming the intended Vercel project and environment variables, deploy with `npx vercel deploy --prod --verify`.

## Quality checks

```sh
npm run lint
npm run typecheck
npm run build
```

There is no automated unit or browser test script at present. Verify user-facing behavior in a browser when changing interactions.
