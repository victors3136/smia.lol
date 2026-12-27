# Supabase migrations

These ordered migrations define the `posts` table, its RLS policies, the public `post-media` bucket, and its Storage policies. The second migration lets an admin clean up media attached to another admin's post.

Create new migrations with `npx supabase migration new <description>`. Review the SQL and test it against a local Supabase database before pushing to a remote project. See [../README.md](../README.md) for safe remote migration commands.
