"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_TITLE_LENGTH,
  POST_MEDIA_BUCKET,
} from "@/lib/app-constants";
import type { ActionState } from "@/lib/action-state";
import { getAdminLoginEmail, hasConfiguredAdmins, isAdminUser } from "@/lib/admin";
import { getAdminSession, type AdminSession } from "@/lib/admin-session";
import { getSizeLimitError, getUploadInfo, sanitizeUploadFileName, type UploadInfo } from "@/lib/upload-validation";
import { createClient } from "@/lib/supabase/server";
import { UUID_PATTERN, UUID_SOURCE } from "@/lib/uuid";

const FILE_NAME_MAX_LENGTH = 180;
const STORAGE_OBJECT_PATH_PATTERN = new RegExp(`^(${UUID_SOURCE})/${UUID_SOURCE}\\.(jpg|png|gif|webp|txt|md)$`, "i");

type Attachment = { path: string; fileName: string; info: UploadInfo };

function getText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : null;
}

function refreshAndShowFeed(): never {
  revalidatePath("/");
  revalidatePath("/admin");
  redirect("/");
}

export async function preparePostUpload(fileNameValue: string, fileSize: number) {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin upload is not configured on this server yet." };
  }

  const admin = await getAdminSession();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to upload." };
  }

  const fileName = sanitizeUploadFileName(fileNameValue);
  const uploadInfo = getUploadInfo(fileName);
  if (!uploadInfo) {
    return { error: "Choose a JPEG, PNG, GIF, WebP, .txt, or .md file." };
  }

  // Callers can bypass the form, so a malformed size is treated as over the limit.
  const isValidSize = Number.isSafeInteger(fileSize) && fileSize > 0;
  const sizeError = getSizeLimitError(uploadInfo.kind, isValidSize ? fileSize : Infinity);
  if (sizeError) {
    return { error: sizeError };
  }

  return {
    error: null,
    path: `${admin.user.id}/${crypto.randomUUID()}.${uploadInfo.extension}`,
    fileName: fileName.slice(0, FILE_NAME_MAX_LENGTH),
    fileKind: uploadInfo.kind,
    mimeType: uploadInfo.mimeType,
  };
}

function readAttachment(formData: FormData, userId: string): Attachment | { error: string } | null {
  const path = getText(formData, "filePath");
  const rawFileName = getText(formData, "fileName");
  const fileKind = getText(formData, "fileKind");

  if (path === null && rawFileName === null && fileKind === null) return null;
  if (path === null || rawFileName === null || fileKind === null) {
    return { error: "The attachment details are incomplete. Select the file again and retry." };
  }

  const fileName = sanitizeUploadFileName(rawFileName);
  const info = getUploadInfo(fileName);
  const [, ownerId, extension] = STORAGE_OBJECT_PATH_PATTERN.exec(path) ?? [];
  if (!info || ownerId !== userId || info.kind !== fileKind || extension.toLowerCase() !== info.extension) {
    return { error: "The attachment details are invalid. Select the file again and retry." };
  }

  return { path, fileName, info };
}

async function verifyUploadedFile(supabase: AdminSession["supabase"], { path, info }: Attachment) {
  try {
    const publicUrl = supabase.storage.from(POST_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
    const response = await fetch(publicUrl, {
      method: "HEAD",
      cache: "no-store",
      headers: { "Accept-Encoding": "identity" },
    });
    if (!response.ok) return "Upload did not complete. Please try uploading the file again.";

    const size = Number(response.headers.get("content-length"));
    if (!Number.isSafeInteger(size) || size <= 0) {
      return "The upload completed, but its size could not be verified. Please retry.";
    }
    const sizeError = getSizeLimitError(info.kind, size);
    if (sizeError) return `This file is too large. ${sizeError}`;

    const contentType = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
    if (contentType !== info.mimeType) {
      return "The uploaded file type does not match its filename.";
    }
  } catch {
    return "The upload could not be verified. Check your connection and try again.";
  }

  return null;
}

async function removeUploadedFile(supabase: AdminSession["supabase"], path: string) {
  try {
    await supabase.storage.from(POST_MEDIA_BUCKET).remove([path]);
  } catch {
    console.error("Unable to remove a failed post attachment.");
  }
}

export async function signInAdmin(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin sign-in is not configured on this server yet." };
  }

  const username = getText(formData, "username")?.trim();
  const password = getText(formData, "password");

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

export async function createPost(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin publishing is not configured on this server yet." };
  }

  const admin = await getAdminSession();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to publish." };
  }

  const title = getText(formData, "title")?.trim() ?? "";
  const content = getText(formData, "content")?.trim() ?? "";

  if (title.length > MAX_POST_TITLE_LENGTH) {
    return { error: `Titles must be ${MAX_POST_TITLE_LENGTH} characters or fewer.` };
  }
  if (content.length > MAX_POST_CONTENT_LENGTH) {
    return { error: `Notes must be ${MAX_POST_CONTENT_LENGTH.toLocaleString("en-US")} characters or fewer.` };
  }

  const attachment = readAttachment(formData, admin.user.id);
  if (!content && !attachment) {
    return { error: "Add a note or attach a file before publishing." };
  }

  if (attachment) {
    if ("error" in attachment) return attachment;

    const verificationError = await verifyUploadedFile(admin.supabase, attachment);
    if (verificationError) {
      await removeUploadedFile(admin.supabase, attachment.path);
      return { error: verificationError };
    }
  }

  const { error: insertError } = await admin.supabase.from("posts").insert({
    author_id: admin.user.id,
    title: title || null,
    content: content || null,
    file_bucket: POST_MEDIA_BUCKET,
    file_path: attachment?.path ?? null,
    file_name: attachment?.fileName.slice(0, FILE_NAME_MAX_LENGTH) ?? null,
    file_kind: attachment?.info.kind ?? null,
  });

  if (insertError) {
    if (attachment) {
      await removeUploadedFile(admin.supabase, attachment.path);
    }
    return { error: "The post could not be published. Apply the posts migration and verify the admin database policies." };
  }

  refreshAndShowFeed();
}

export async function deletePost(_previousState: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await getAdminSession();
  if (!admin) {
    return { error: "Your admin session has expired. Sign in again to delete posts." };
  }

  const postId = getText(formData, "postId") ?? "";
  if (!UUID_PATTERN.test(postId)) {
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

  refreshAndShowFeed();
}

export async function signOutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}