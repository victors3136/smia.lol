import { DetailedError, Upload } from "tus-js-client";
import { preparePostUpload } from "@/app/admin/actions";
import { POST_MEDIA_BUCKET } from "@/lib/app-constants";
import { createClient } from "@/lib/supabase/client";
import { requireSupabaseConfig } from "@/lib/supabase/config";
import { validateUploadFile } from "@/lib/upload-validation";

const TUS_CHUNK_SIZE = 6 * 1024 * 1024;
const TUS_RETRY_DELAYS = [0, 3_000, 5_000, 10_000, 20_000];

export type UploadProgress = { label: string; percent: number | null };

export class UploadError extends Error {}

async function withUploadError<T>(work: Promise<T>, message: string): Promise<T> {
  try {
    return await work;
  } catch {
    throw new UploadError(message);
  }
}

async function getBrowserSession() {
  const { data, error } = await createClient().auth.getSession();
  if (error) throw error;
  return data.session;
}

function describeTransferError(error: unknown) {
  const status = error instanceof DetailedError ? error.originalResponse?.getStatus() : undefined;

  if (status === 401 || status === 403) return "Upload permission was denied. Sign out, sign in, and try again.";
  if (status === 413) return "Storage rejected this file size. Choose a smaller file.";
  if (status) return `Upload failed (Storage returned ${status}). Check your connection and try again.`;
  return "Upload interrupted before it finished. Check your connection and try again.";
}

function getResumableEndpoint(supabaseUrl: string) {
  const storageUrl = new URL(supabaseUrl);
  storageUrl.hostname = storageUrl.hostname.replace(/\.supabase\.co$/, ".storage.supabase.co");
  return new URL("/storage/v1/upload/resumable", storageUrl).toString();
}

function transferFile({
  file,
  path,
  mimeType,
  accessToken,
  onPercent,
}: {
  file: File;
  path: string;
  mimeType: string;
  accessToken: string;
  onPercent: (percent: number) => void;
}) {
  const { url, publishableKey } = requireSupabaseConfig();

  return new Promise<void>((resolve, reject) => {
    new Upload(file, {
      endpoint: getResumableEndpoint(url),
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
      onProgress: (bytesUploaded, bytesTotal) => onPercent(Math.floor((bytesUploaded / bytesTotal) * 100)),
      onError: reject,
      onSuccess: () => resolve(),
    }).start();
  });
}

export async function uploadPostFile(file: File, onProgress: (progress: UploadProgress) => void) {
  const validation = await withUploadError(
    validateUploadFile(file),
    "The selected file could not be read. Choose it again and retry.",
  );
  if ("error" in validation) throw new UploadError(validation.error);

  const session = await withUploadError(
    getBrowserSession(),
    "Could not connect to your admin session. Sign in again and retry.",
  );
  if (!session) throw new UploadError("Your admin session has expired. Sign in again to upload.");

  onProgress({ label: "Preparing upload", percent: null });
  const prepared = await withUploadError(
    preparePostUpload(file.name, file.size),
    "Could not prepare the upload. Check your connection and try again.",
  );
  if (prepared.error !== null) throw new UploadError(prepared.error);

  const { path, fileName, fileKind, mimeType } = prepared;
  const label = `Uploading ${validation.fileName}`;
  onProgress({ label, percent: 0 });
  try {
    await transferFile({
      file,
      path,
      mimeType,
      accessToken: session.access_token,
      onPercent: (percent) => onProgress({ label, percent }),
    });
  } catch (error) {
    throw new UploadError(describeTransferError(error));
  }

  return { path, fileName, fileKind };
}
