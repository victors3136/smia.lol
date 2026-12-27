"use client";

import { useActionState } from "react";
import { type FormEvent } from "react";
import { deletePost } from "@/app/admin/actions";

export function DeletePostForm({ postId }: { postId: string }) {
  const [state, formAction, isPending] = useActionState(deletePost, { error: null });

  function confirmDelete(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm("Delete this post and its attachment? This cannot be undone.")) {
      event.preventDefault();
    }
  }

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-2" onSubmit={confirmDelete}>
      <input name="postId" type="hidden" value={postId} />
      <button
        aria-label={isPending ? "Deleting post" : "Delete post"}
        className={`icon-button delete-post-button${isPending ? " delete-post-button--pending" : ""}`}
        disabled={isPending}
        type="submit"
      >
        {isPending ? (
          <svg aria-hidden="true" className="delete-post-icon delete-post-icon--pending" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 7.5V12l3 2" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
          </svg>
        ) : (
          <svg aria-hidden="true" className="delete-post-icon" fill="none" viewBox="0 0 24 24">
            <path d="M4.5 7h15m-10 0V4.8h5V7m3.3 0-.8 12H7l-.8-12m4 3.2v5.5m3.6-5.5v5.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
          </svg>
        )}
      </button>
      {state.error && (
        <p aria-live="polite" className="w-full text-xs" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
