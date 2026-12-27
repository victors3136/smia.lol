"use client";

import { useActionState, useState } from "react";
import { DetailedError, Upload } from "tus-js-client";
import { AdminFormError, AdminTextField } from "@/app/admin/form-controls";
import { createPost, preparePostUpload } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { validateUploadFile } from "@/lib/upload-validation";
import { ButtonIcon } from "@/lib/button-icon";
import { POST_MEDIA_BUCKET } from "@/lib/app-constants";
import {
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_TITLE_LENGTH,
} from "@/lib/app-constants";

const TUS_CHUNK_SIZE = 6 * 1024 * 1024;
const TUS_RETRY_DELAYS = [0, 3_000, 5_000, 10_000, 20_000];

type UploadProgress = { label: string; percent: number | null };

function createPostMetadata(formData: FormData) {
  const metadata = new FormData();
  metadata.set("title", String(formData.get("title") ?? ""));
  metadata.set("content", String(formData.get("content") ?? ""));
  return metadata;
}

function describeUploadError(error: Error) {
  if (error.message === "Supabase Storage is not configured for uploads.") return error.message;

  if (error instanceof DetailedError) {
    const status = error.originalResponse?.getStatus();
    if (status === 401 || status === 403) return "Upload permission was denied. Sign out, sign in, and try again.";
    if (status === 413) return "Storage rejected this file size. Choose a smaller file.";
    if (status) return `Upload failed (Storage returned ${status}). Check your connection and try again.`;
  }

  return "Upload interrupted before it finished. Check your connection and try again.";
}

function uploadWithTus({
  file,
  path,
  mimeType,
  accessToken,
  onProgress,
}: {
  file: File;
  path: string;
  mimeType: string;
  accessToken: string;
  onProgress: (percent: number) => void;
}) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    throw new Error("Supabase Storage is not configured for uploads.");
  }

  const storageUrl = new URL(supabaseUrl);
  if (storageUrl.hostname.endsWith(".supabase.co")) {
    storageUrl.hostname = storageUrl.hostname.replace(/\.supabase\.co$/, ".storage.supabase.co");
  }

  return new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: new URL("/storage/v1/upload/resumable", storageUrl).toString(),
      headers: {
        apikey: publishableKey,
        authorization: `Bearer ${accessToken}`,
      },
      metadata: {
        bucketName: POST_MEDIA_BUCKET,
        objectName: path,
        contentType: mimeType,
        cacheControl: "31536000",
      },
      chunkSize: TUS_CHUNK_SIZE,
      retryDelays: TUS_RETRY_DELAYS,
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      onProgress(bytesUploaded, bytesTotal) {
        onProgress(Math.floor((bytesUploaded / bytesTotal) * 100));
      },
      onError: reject,
      onSuccess: () => resolve(),
    });

    upload.start();
  });
}

export function PostForm() {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [state, formAction, isPending] = useActionState(async (previousState: { error: string | null }, formData: FormData) => {
    const fileValue = formData.get("file");
    const file = fileValue instanceof File && fileValue.size > 0 ? fileValue : null;
    if (!file) {
      setUploadProgress(null);
      return createPost(previousState, createPostMetadata(formData));
    }

    let validation;
    try {
      validation = await validateUploadFile(file);
    } catch {
      setUploadProgress(null);
      return { error: "The selected file could not be read. Choose it again and retry." };
    }
    if ("error" in validation) {
      setUploadProgress(null);
      return { error: validation.error };
    }

    let supabase: ReturnType<typeof createClient>;
    let session;
    try {
      supabase = createClient();
      const sessionResult = await supabase.auth.getSession();
      session = sessionResult.data.session;
      if (sessionResult.error) throw sessionResult.error;
    } catch {
      setUploadProgress(null);
      return { error: "Could not connect to your admin session. Sign in again and retry." };
    }
    if (!session) {
      setUploadProgress(null);
      return { error: "Your admin session has expired. Sign in again to upload." };
    }

    setUploadProgress({ label: "Preparing upload", percent: null });
    let prepared: Awaited<ReturnType<typeof preparePostUpload>>;
    try {
      prepared = await preparePostUpload(file.name, file.size);
    } catch {
      setUploadProgress(null);
      return { error: "Could not prepare the upload. Check your connection and try again." };
    }
    if (prepared.error || !prepared.path || !prepared.fileName || !prepared.fileKind || !prepared.mimeType) {
      setUploadProgress(null);
      return { error: prepared.error ?? "The upload could not be prepared. Please try again." };
    }

    setUploadProgress({ label: `Uploading ${validation.fileName}`, percent: 0 });
    try {
      await uploadWithTus({
        file,
        path: prepared.path,
        mimeType: prepared.mimeType,
        accessToken: session.access_token,
        onProgress: (percent) => setUploadProgress({ label: `Uploading ${validation.fileName}`, percent }),
      });
    } catch (uploadError) {
      setUploadProgress(null);
      return { error: describeUploadError(uploadError instanceof Error ? uploadError : new Error("Upload failed")) };
    }

    setUploadProgress({ label: "Saving post", percent: 100 });
    const postData = createPostMetadata(formData);
    postData.set("filePath", prepared.path);
    postData.set("fileName", prepared.fileName);
    postData.set("fileKind", prepared.fileKind);

    const result = await createPost(previousState, postData);
    if (result.error) {
      setUploadProgress(null);
    }
    return result;
  }, { error: null });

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

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-content">
          Note
        </label>
        <div className="pixel-border pixel-border--input">
          <textarea
            className="admin-field min-h-36 w-full resize-none border-0 bg-transparent px-4 py-3 text-sm leading-6 outline-none transition focus:ring-2 focus:ring-[var(--accent)]/15"
            disabled={isPending}
            id="post-content"
            maxLength={MAX_POST_CONTENT_LENGTH}
            name="content"
            rows={5}
          />
        </div>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium" htmlFor="post-file">
          Attach a file
        </label>
        <div className="pixel-border pixel-border--input">
          <input
            accept="image/jpeg,.jpg,.jpeg,image/png,image/webp,image/gif,text/plain,text/markdown,.txt,.md"
            className="admin-field admin-file-input block w-full cursor-pointer border-0 bg-transparent text-sm file:mr-4 file:border-0 file:px-4 file:py-3 file:font-medium"
            disabled={isPending}
            id="post-file"
            name="file"
            type="file"
          />
        </div>
      </div>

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
