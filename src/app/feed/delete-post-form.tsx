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
        className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "Deleting…" : "Delete"}
      </button>
      {state.error && (
        <p aria-live="polite" className="w-full text-xs text-red-700" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
