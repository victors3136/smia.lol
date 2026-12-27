"use client";

import { useActionState } from "react";
import { createPost } from "@/app/admin/actions";

export function PostForm() {
  const [state, formAction, isPending] = useActionState(createPost, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-title">
          Title <span className="text-[var(--muted)]">(optional)</span>
        </label>
        <input
          className="admin-field w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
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
          className="admin-field min-h-36 w-full resize-y rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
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
          className="admin-field admin-file-input block w-full cursor-pointer rounded-xl border text-sm file:mr-4 file:border-0 file:px-4 file:py-3 file:font-medium"
          id="post-file"
          name="file"
          type="file"
        />
        <p className="mt-2 text-xs leading-5">
          Images (JPEG, PNG, WebP, GIF) up to 5 MB, or .txt/.md documents up to 1 MB.
        </p>
      </div>

      {state.error && (
        <p aria-live="polite" className="admin-error rounded-xl border px-4 py-3 text-sm leading-5" role="alert">
          {state.error}
        </p>
      )}
      <button
        aria-label={isPending ? "Publishing post" : "Publish post"}
        className={`icon-button form-submit-button${isPending ? " form-submit-button--pending" : ""}`}
        disabled={isPending}
        title={isPending ? "Publishing post" : "Publish post"}
        type="submit"
      >
        <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
          {isPending ? (
            <>
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
              <path d="M12 7.5V12l3 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
            </>
          ) : (
            <path d="m5 12.5 4.3 4.3L19 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9" />
          )}
        </svg>
      </button>
    </form>
  );
}
