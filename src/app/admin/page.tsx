import { redirect } from "next/navigation";
import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { PostForm } from "@/app/admin/post-form";
import { isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
            Admin
          </p>
          <h1 className="mt-1 text-xl font-semibold">Dashboard</h1>
        </div>
        <div className="flex items-center gap-5">
          <Link className="text-sm text-[var(--muted)] transition hover:text-[var(--accent)]" href="/">
            View public page
          </Link>
          <form action={signOutAdmin}>
            <button
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      <section className="py-16">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
          Content manager
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Make something worth sharing.
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-[var(--muted)]">
          Add a note, attach a photo, or share a small text or Markdown file. New posts appear in the public feed right away.
        </p>

        <div className="mt-10 rounded-3xl border border-[var(--border)] bg-white p-6 shadow-sm sm:p-8" id="add-post">
          <div className="mb-7">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
              New post
            </p>
            <h3 className="mt-2 text-xl font-semibold">Add to the feed</h3>
          </div>
          <PostForm />
        </div>
      </section>
    </main>
  );
}
