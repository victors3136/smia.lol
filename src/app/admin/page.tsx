import { redirect } from "next/navigation";
import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminEmail(user.email)) {
    redirect("/admin/login");
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
            Admin
          </p>
          <h1 className="mt-1 text-xl font-semibold">Dashboard</h1>
        </div>
        <Link className="text-sm text-[var(--muted)] transition hover:text-[var(--accent)]" href="/">
          View public page
        </Link>
      </header>

      <section className="py-16">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)]">
              Signed in as
            </p>
            <p className="mt-1 text-sm font-medium">{user.email}</p>
          </div>
          <form action={signOutAdmin}>
            <button
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              type="submit"
            >
              Sign out
            </button>
          </form>
        </div>

        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
          Content manager
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Create a post
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-[var(--muted)]">
          Your admin session is active. Text editing and photo uploads can be
          added here once the database and Storage policies are configured.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
            <p className="font-medium">Write a note</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Add a text post and choose when it should be published.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-white p-6">
            <p className="font-medium">Share a photo</p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Upload an image to Supabase Storage and attach it to a post.
            </p>
          </div>
        </div>

        <p className="mt-8 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
          Admin sign-in is enabled. This dashboard is still a placeholder; do
          not enable content writes until database RLS and Storage policies are
          in place.
        </p>
      </section>
    </main>
  );
}
