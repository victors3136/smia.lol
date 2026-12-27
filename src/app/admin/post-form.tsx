"use client";

import { useActionState } from "react";
import { createPost } from "@/app/admin/actions";

export function PostForm() {
  const [state, formAction, isPending] = useActionState(createPost, {
    error: null,
    success: false,
  });

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-title">
          Title <span className="text-[var(--muted)]">(optional)</span>
        </label>
        <input
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm outline-none transition placeholder:text-[#929890] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="post-title"
          maxLength={160}
          name="title"
          placeholder="A short title"
          type="text"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-content">
          Note
        </label>
        <textarea
          className="min-h-36 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-[#929890] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="post-content"
          maxLength={10000}
          name="content"
          placeholder="Write a note for the feed…"
          rows={5}
        />
        <p className="mt-2 text-xs text-[var(--muted)]">Plain text, up to 10,000 characters.</p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-file">
          Attach a file <span className="text-[var(--muted)]">(optional)</span>
        </label>
        <input
          accept="image/jpeg,image/png,image/webp,image/gif,text/plain,text/markdown,.txt,.md"
          className="block w-full cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm file:mr-4 file:border-0 file:bg-[#eaf0eb] file:px-4 file:py-3 file:font-medium file:text-[var(--accent)] hover:file:bg-[#dfe9e1]"
          id="post-file"
          name="file"
          type="file"
        />
        <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
          Images (JPEG, PNG, WebP, GIF) up to 5 MB, or .txt/.md documents up to 1 MB.
        </p>
      </div>

      {state.error && (
        <p aria-live="polite" className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-5 text-red-800" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p aria-live="polite" className="rounded-xl bg-[#eaf0eb] px-4 py-3 text-sm leading-5 text-[var(--accent)]" role="status">
          Post published to the public feed.
        </p>
      )}

      <button
        className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244b39] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-65"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Publishing…" : "Publish post"}
      </button>
    </form>
  );
}
