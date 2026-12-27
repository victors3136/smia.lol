import Link from "next/link";

export default function AdminPage() {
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
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
          Content manager
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Create a post
        </h2>
        <p className="mt-4 max-w-xl leading-7 text-[var(--muted)]">
          This route is the starting point for the private admin area. Sign-in,
          text editing, and photo uploads will be added after Supabase is
          configured.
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
          Setup placeholder only: this page is not authenticated yet. Do not use
          it to manage private content until admin access controls are in place.
        </p>
      </section>
    </main>
  );
}
