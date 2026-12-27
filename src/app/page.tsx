import Link from "next/link";
import { PostCard } from "@/app/feed/post-card";
import { isAdminUser } from "@/lib/admin";
import { getPublishedPosts } from "@/lib/posts";
import { createClient } from "@/lib/supabase/server";

async function isSignedInAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  return !error && isAdminUser(user);
}

export default async function PostsPage() {
  const [posts, isAdmin] = await Promise.all([
    getPublishedPosts(),
    isSignedInAdmin(),
  ]);

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
        <Link className="text-sm font-semibold tracking-wide" href="/">
          POSTS
        </Link>
        {isAdmin ? (
          <Link
            aria-label="Add a post"
            className="flex size-11 items-center justify-center rounded-full bg-[var(--accent)] text-2xl font-light leading-none text-white shadow-sm transition hover:bg-[#244b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            href="/admin#add-post"
            title="Add a post"
          >
            <span aria-hidden="true">+</span>
          </Link>
        ) : (
          <Link
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
            href="/admin"
          >
            Admin
          </Link>
        )}
      </header>

      <section className="max-w-2xl py-20 sm:py-28">
        <p className="mb-4 text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
          Shared updates
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">
          A small space for photos and notes.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--muted)]">
          Small notes, moments, and useful little things—shared here as they happen.
        </p>
      </section>

      <section aria-labelledby="posts-heading" className="border-t border-[var(--border)] pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="posts-heading" className="text-xl font-semibold">
            Latest posts
          </h2>
          <span className="text-sm text-[var(--muted)]">{posts.length} {posts.length === 1 ? "update" : "updates"}</span>
        </div>
        {posts.length > 0 ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {posts.map((post) => <PostCard canDelete={isAdmin} key={post.id} post={post} />)}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[var(--border)] bg-white/60 px-6 py-12 text-center">
            <p className="font-medium">A little quiet for now</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              New notes and photos will find their way here.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
