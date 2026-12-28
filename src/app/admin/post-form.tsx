"use client";

import { useActionState, useState } from "react";
import { AdminField, AdminFormError, AdminTextField } from "@/app/admin/form-controls";
import { createPost } from "@/app/admin/actions";
import { UploadError, uploadPostFile, type UploadProgress } from "@/app/admin/upload-post-file";
import { type ActionState, INITIAL_ACTION_STATE } from "@/lib/action-state";
import { MAX_POST_CONTENT_LENGTH, MAX_POST_TITLE_LENGTH } from "@/lib/app-constants";
import { ButtonIcon } from "@/lib/button-icon";

function createPostMetadata(formData: FormData) {
  const metadata = new FormData();
  metadata.set("title", String(formData.get("title") ?? ""));
  metadata.set("content", String(formData.get("content") ?? ""));
  return metadata;
}

export function PostForm() {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [state, formAction, isPending] = useActionState(async (previousState: ActionState, formData: FormData) => {
    const postData = createPostMetadata(formData);
    const fileValue = formData.get("file");
    const file = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;
    if (!file) {
      setUploadProgress(null);
      return createPost(previousState, postData);
    }

    try {
      const uploaded = await uploadPostFile(file, setUploadProgress);
      postData.set("filePath", uploaded.path);
      postData.set("fileName", uploaded.fileName);
      postData.set("fileKind", uploaded.fileKind);
    } catch (error) {
      if (!(error instanceof UploadError)) throw error;
      setUploadProgress(null);
      return { error: error.message };
    }

    setUploadProgress({ label: "Saving post", percent: 100 });
    const result = await createPost(previousState, postData);
    if (result.error) {
      setUploadProgress(null);
    }
    return result;
  }, INITIAL_ACTION_STATE);

  return (
    <form action={formAction} className="space-y-5">
      <AdminTextField
        id="post-title"
        label="Title"
        maxLength={MAX_POST_TITLE_LENGTH}
        name="title"
        placeholder="A short title"
        type="text"
      />

      <AdminField id="post-content" label="Note">
        <textarea
          className="admin-field min-h-36 w-full resize-none border-0 bg-transparent px-4 py-3 text-sm leading-6 outline-none transition focus:ring-2 focus:ring-[var(--accent)]/15"
          disabled={isPending}
          id="post-content"
          maxLength={MAX_POST_CONTENT_LENGTH}
          name="content"
          rows={5}
        />
      </AdminField>

      <AdminField id="post-file" label="Attach a file">
        <input
          accept="image/jpeg,.jpg,.jpeg,image/png,image/webp,image/gif,text/plain,text/markdown,.txt,.md"
          className="admin-field admin-file-input block w-full cursor-pointer border-0 bg-transparent text-sm file:mr-4 file:border-0 file:px-4 file:py-3 file:font-medium"
          disabled={isPending}
          id="post-file"
          name="file"
          type="file"
        />
      </AdminField>

      {uploadProgress && (
        <div aria-live="polite" className="upload-progress text-sm" role="status">
          <p>{uploadProgress.label}{uploadProgress.percent === null ? "…" : ` · ${uploadProgress.percent}%`}</p>
          <progress aria-label={uploadProgress.label} max={100} value={uploadProgress.percent ?? undefined} />
        </div>
      )}

      {state.error && <AdminFormError message={state.error} />}
      <button
        aria-label={isPending ? "Publishing post" : "Publish post"}
        className={`icon-button form-submit-button${isPending ? " form-submit-button--pending" : ""}`}
        disabled={isPending}
        title={isPending ? "Publishing post" : "Publish post"}
        type="submit"
      >
        <ButtonIcon className="icon-button__icon" name={isPending ? "clock" : "check"} />
      </button>
    </form>
  );
}
