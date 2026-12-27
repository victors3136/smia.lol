"use client";

import { useActionState, useId, useRef } from "react";
import { deletePost } from "@/app/admin/actions";
import { ButtonIcon } from "@/lib/button-icon";

export function DeletePostForm({ postId }: { postId: string }) {
  const [state, formAction, isPending] = useActionState(deletePost, { error: null });
  const formId = useId();
  const dialogId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);

  function closeConfirmation() {
    dialogRef.current?.close();
  }

  return (
    <>
      <form action={formAction} className="flex flex-wrap items-center gap-2" id={formId} onSubmit={closeConfirmation}>
        <input name="postId" type="hidden" value={postId} />
        <button
          aria-label={isPending ? "Deleting post" : "Delete post"}
          className={`icon-button delete-post-button${isPending ? " delete-post-button--pending" : ""}`}
          disabled={isPending}
          onClick={() => dialogRef.current?.showModal()}
          title="Delete post"
          type="button"
        >
          <ButtonIcon
            className={`delete-post-icon${isPending ? " delete-post-icon--pending" : ""}`}
            name={isPending ? "clock" : "trash"}
          />
        </button>
        {state.error && (
          <p aria-live="polite" className="w-full text-xs" role="alert">
            {state.error}
          </p>
        )}
      </form>

      <dialog
        aria-describedby={`${dialogId}-description`}
        aria-labelledby={`${dialogId}-title`}
        className="delete-confirmation pixel-border"
        ref={dialogRef}
      >
        <h2 className="delete-confirmation__title" id={`${dialogId}-title`}>Delete this post?</h2>
        <p className="delete-confirmation__description" id={`${dialogId}-description`}>
          This will permanently delete the post and its attachment. This cannot be undone.
        </p>
        <div className="delete-confirmation__actions">
          <button
            aria-label="Cancel deleting post"
            className="icon-button delete-confirmation__cancel"
            onClick={closeConfirmation}
            title="Cancel"
            type="button"
          >
            <ButtonIcon className="icon-button__icon" name="close" />
          </button>
          <button
            aria-label={isPending ? "Deleting post" : "Confirm delete post"}
            className="icon-button delete-post-button delete-confirmation__confirm"
            disabled={isPending}
            form={formId}
            title="Delete post"
            type="submit"
          >
            <ButtonIcon className="icon-button__icon" name="trash" />
          </button>
        </div>
      </dialog>
    </>
  );
}
