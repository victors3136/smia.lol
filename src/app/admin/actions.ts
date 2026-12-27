"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_TITLE_LENGTH,
  POST_MEDIA_BUCKET,
  UPLOAD_LIMITS,
} from "@/lib/app-constants";
import { getAdminLoginEmail, hasConfiguredAdmins, isAdminUser } from "@/lib/admin";
import { getUploadInfo, sanitizeUploadFileName } from "@/lib/upload-validation";
import { createClient } from "@/lib/supabase/server";

const FILE_NAME_MAX_LENGTH = 180;
const POST_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STORAGE_OBJECT_PATH_PATTERN = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.(jpg|png|gif|webp|txt|md)$/i;

type PostFormState = {
  error: string | null;
};

async function getAdminClient() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    return null;
  }

  return { supabase, user };
}

export async function preparePostUpload(fileNameValue: string, fileSize: number) {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin upload is not configured on this server yet." };
  }

  const admin = await getAdminClient();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to upload." };
  }

  const fileName = sanitizeUploadFileName(fileNameValue);
  const uploadInfo = getUploadInfo(fileName);
  if (!uploadInfo) {
    return { error: "Choose a JPEG, PNG, GIF, WebP, .txt, or .md file." };
  }

  const limit = UPLOAD_LIMITS[uploadInfo.kind];
  if (!Number.isSafeInteger(fileSize) || fileSize <= 0 || fileSize > limit.bytes) {
    return { error: `${limit.fileLabel} must be ${limit.sizeLabel} or smaller.` };
  }

  return {
    error: null,
    path: `${admin.user.id}/${crypto.randomUUID()}.${uploadInfo.extension}`,
    fileName: fileName.slice(0, FILE_NAME_MAX_LENGTH),
    fileKind: uploadInfo.kind,
    mimeType: uploadInfo.mimeType,
  };
}

async function verifyUploadedFile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  path: string,
  fileName: string,
) {
  const uploadInfo = getUploadInfo(fileName);
  if (!uploadInfo) return "The uploaded file type is not supported.";

  const limit = UPLOAD_LIMITS[uploadInfo.kind];

  try {
    const publicUrl = supabase.storage.from(POST_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
    const response = await fetch(publicUrl, { method: "HEAD", cache: "no-store" });
    if (!response.ok) return "Upload did not complete. Please try uploading the file again.";

    const size = Number(response.headers.get("content-length"));
    if (!Number.isSafeInteger(size) || size <= 0) {
      return "The upload completed, but its size could not be verified. Please retry.";
    }
    if (size > limit.bytes) return `This file is too large. ${limit.fileLabel} must be ${limit.sizeLabel} or smaller.`;

    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType !== uploadInfo.mimeType) {
      return "The uploaded file type does not match its filename.";
    }
  } catch {
    return "The upload could not be verified. Check your connection and try again.";
  }

  return null;
}

async function removeUploadedFile(supabase: Awaited<ReturnType<typeof createClient>>, path: string) {
  try {
    await supabase.storage.from(POST_MEDIA_BUCKET).remove([path]);
  } catch {
    console.error("Unable to remove a failed post attachment.");
  }
}

export async function signInAdmin(
  _previousState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin sign-in is not configured on this server yet." };
  }

  const usernameValue = formData.get("username");
  const passwordValue = formData.get("password");
  const username = typeof usernameValue === "string" ? usernameValue.trim() : "";
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!username || !password) {
    return { error: "Enter your username and password." };
  }

  const email = getAdminLoginEmail(username);
  if (!email) {
    return { error: "Username or password is incorrect." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      return { error: "Username or password is incorrect." };
    }

    if (!isAdminUser(data.user)) {
      await supabase.auth.signOut({ scope: "local" });
      return { error: "This account is not permitted to access the admin area." };
    }
  } catch {
    return { error: "Unable to sign in right now. Check the Supabase configuration and try again." };
  }

  redirect("/admin");
}

export async function createPost(
  _previousState: PostFormState,
  formData: FormData,
): Promise<PostFormState> {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin publishing is not configured on this server yet." };
  }

  const admin = await getAdminClient();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to publish." };
  }

  const rawTitle = formData.get("title");
  const rawContent = formData.get("content");
  const rawFilePath = formData.get("filePath");
  const rawFileName = formData.get("fileName");
  const rawFileKind = formData.get("fileKind");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  const content = typeof rawContent === "string" ? rawContent.trim() : "";

  if (title.length > MAX_POST_TITLE_LENGTH) {
    return { error: `Titles must be ${MAX_POST_TITLE_LENGTH} characters or fewer.` };
  }
  if (content.length > MAX_POST_CONTENT_LENGTH) {
    return { error: `Notes must be ${MAX_POST_CONTENT_LENGTH.toLocaleString("en-US")} characters or fewer.` };
  }

  const hasAttachment = typeof rawFilePath === "string" || typeof rawFileName === "string" || typeof rawFileKind === "string";
  if (!content && !hasAttachment) {
    return { error: "Add a note or attach a file before publishing." };
  }

  let uploadedPath: string | null = null;
  let fileInfo: { kind: "image" | "document"; fileName: string } | null = null;

  if (hasAttachment) {
    if (typeof rawFilePath !== "string" || typeof rawFileName !== "string" || typeof rawFileKind !== "string") {
      return { error: "The attachment details are incomplete. Select the file again and retry." };
    }

    const fileName = sanitizeUploadFileName(rawFileName);
    const uploadInfo = getUploadInfo(fileName);
    const pathMatch = STORAGE_OBJECT_PATH_PATTERN.exec(rawFilePath);
    if (!pathMatch || pathMatch[1] !== admin.user.id || !uploadInfo || uploadInfo.kind !== rawFileKind ||
      rawFilePath.split(".").pop()?.toLowerCase() !== uploadInfo.extension) {
      return { error: "The attachment details are invalid. Select the file again and retry." };
    }

    uploadedPath = rawFilePath;
    fileInfo = { kind: uploadInfo.kind, fileName };

    const verificationError = await verifyUploadedFile(admin.supabase, uploadedPath, fileName);
    if (verificationError) {
      await removeUploadedFile(admin.supabase, uploadedPath);
      return { error: verificationError };
    }
  }

  const { error: insertError } = await admin.supabase.from("posts").insert({
    author_id: admin.user.id,
    title: title || null,
    content: content || null,
    file_bucket: POST_MEDIA_BUCKET,
    file_path: uploadedPath,
    file_name: fileInfo?.fileName.slice(0, FILE_NAME_MAX_LENGTH) ?? null,
    file_kind: fileInfo?.kind ?? null,
  });

  if (insertError) {
    if (uploadedPath) {
      await removeUploadedFile(admin.supabase, uploadedPath);
    }
    return { error: "The post could not be published. Apply the posts migration and verify the admin database policies." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/");
}

export async function deletePost(
  _previousState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  const admin = await getAdminClient();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to delete posts." };
  }

  const postIdValue = formData.get("postId");
  const postId = typeof postIdValue === "string" ? postIdValue : "";
  if (!POST_ID_PATTERN.test(postId)) {
    return { error: "This post could not be found." };
  }

  const { data: post, error: lookupError } = await admin.supabase
    .from("posts")
    .select("id, file_bucket, file_path")
    .eq("id", postId)
    .maybeSingle();

  if (lookupError || !post) {
    return { error: "This post could not be found." };
  }

  const { error: deleteError, count } = await admin.supabase
    .from("posts")
    .delete({ count: "exact" })
    .eq("id", postId);

  if (deleteError || count !== 1) {
    return { error: "The post could not be deleted. Please try again." };
  }

  if (post.file_path && post.file_bucket === POST_MEDIA_BUCKET) {
    const { error: storageError } = await admin.supabase
      .storage
      .from(POST_MEDIA_BUCKET)
      .remove([post.file_path]);

    if (storageError) {
      console.error("Post was deleted, but its attachment cleanup failed:", storageError.message);
    }
  }

  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/");
}

export async function signOutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}