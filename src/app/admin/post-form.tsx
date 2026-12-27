"use client";

import { useActionState } from "react";
import { AdminFormError, AdminTextField } from "@/app/admin/form-controls";
import { createPost } from "@/app/admin/actions";
import {
  MAX_DOCUMENT_UPLOAD_LABEL,
  MAX_IMAGE_UPLOAD_LABEL,
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_TITLE_LENGTH,
} from "@/lib/app-constants";

export function PostForm() {
  const [state, formAction, isPending] = useActionState(createPost, {
    error: null,
  });

  return (
    <form action={formAction} className="space-y-5">
      <AdminTextField
        id="post-title"
        label="Title"
        maxLength={MAX_POST_TITLE_LENGTH}
        name="title"
        optional
        placeholder="A short title"
        type="text"
      />

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-content">
          Note
        </label>
        <textarea
          className="admin-field min-h-36 w-full resize-y rounded-xl border px-4 py-3 text-sm leading-6 outline-none transition focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15"
          id="post-content"
          maxLength={MAX_POST_CONTENT_LENGTH}
          name="content"
          placeholder="Write a note for the feed…"
          rows={5}
        />
        <p className="mt-2 text-xs text-[var(--muted)]">
          Plain text, up to {MAX_POST_CONTENT_LENGTH.toLocaleString("en-US")} characters.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-file">
          Attach a file <span className="text-[var(--muted)]">(optional)</span>
        </label>
        <input
          accept="image/jpeg,.jpg,.jpeg,image/png,image/webp,image/gif,text/plain,text/markdown,.txt,.md"
          className="admin-field admin-file-input block w-full cursor-pointer rounded-xl border text-sm file:mr-4 file:border-0 file:px-4 file:py-3 file:font-medium"
          id="post-file"
          name="file"
          type="file"
        />
        <p className="mt-2 text-xs leading-5">
          Images (JPEG, PNG, WebP, GIF) up to {MAX_IMAGE_UPLOAD_LABEL}, or .txt/.md documents up to {MAX_DOCUMENT_UPLOAD_LABEL}.
        </p>
      </div>

      {state.error && <AdminFormError message={state.error} />}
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
