# Supabase setup

`config.jsonc` configures the local Supabase stack. Ordered schema and policy changes live in `migrations/`; local CLI state under `.temp/` is not part of the project.

## Local database

Install Docker, then run `npx supabase start`. Use `npx supabase db reset` to recreate the local database from the migrations. This command deletes local database data. No seed data is configured.

## Remote database

Supabase CLI v3 defaults database commands to the local stack. For hosted operations, specify the intended project reference explicitly.

```sh
npx supabase migration list --remote=<project-ref>
npx supabase db push --remote=<project-ref> --dry-run
npx supabase db push --remote=<project-ref>
```

Review the project reference and dry-run before applying migrations. The second migration broadens admin attachment deletion to support deleting a post uploaded by another administrator.
