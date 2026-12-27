"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  MAX_DOCUMENT_UPLOAD_SIZE,
  MAX_DOCUMENT_UPLOAD_LABEL,
  MAX_IMAGE_UPLOAD_SIZE,
  MAX_IMAGE_UPLOAD_LABEL,
  MAX_POST_CONTENT_LENGTH,
  MAX_POST_TITLE_LENGTH,
} from "@/lib/app-constants";
import { getAdminLoginEmail, hasConfiguredAdmins, isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

const MEDIA_BUCKET = "post-media";
const FILE_NAME_MAX_LENGTH = 180;
const MEDIA_CACHE_MAX_AGE_SECONDS = "31536000";
const POST_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type PostFormState = {
  error: string | null;
};

type ValidatedUpload =
  | { kind: "image" | "document"; extension: string; mimeType: string; fileName: string }
  | { error: string };

type ImageFormat = {
  extension: string;
  mimeType: string;
  matches: (header: Uint8Array) => boolean;
};

const IMAGE_FORMATS: Record<string, ImageFormat> = {
  jpg: { extension: "jpg", mimeType: "image/jpeg", matches: (header) => header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff },
  jpeg: { extension: "jpg", mimeType: "image/jpeg", matches: (header) => header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff },
  png: { extension: "png", mimeType: "image/png", matches: (header) => header.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" },
  gif: { extension: "gif", mimeType: "image/gif", matches: (header) => ["GIF87a", "GIF89a"].includes(new TextDecoder().decode(header.slice(0, 6))) },
  webp: {
    extension: "webp",
    mimeType: "image/webp",
    matches: (header) => new TextDecoder().decode(header.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(header.slice(8, 12)) === "WEBP",
  },
};

const DOCUMENT_EXTENSIONS = new Set(["txt", "md", "markdown"]);

function sanitizeFileName(name: string) {
  return name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim() || "upload";
}

async function validateDocument(file: File, extension: string, fileName: string): Promise<ValidatedUpload> {
  if (file.size > MAX_DOCUMENT_UPLOAD_SIZE) {
    return { error: `Text and Markdown files must be ${MAX_DOCUMENT_UPLOAD_LABEL} or smaller.` };
  }

  try {
    const contents = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (contents.includes("\u0000")) {
      return { error: "Text files cannot contain binary data." };
    }
  } catch {
    return { error: "Text and Markdown files must use UTF-8 encoding." };
  }

  return {
    kind: "document",
    extension: extension === "markdown" ? "md" : extension,
    mimeType: extension === "txt" ? "text/plain" : "text/markdown",
    fileName,
  };
}

async function getAdminClient() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    return null;
  }

  return { supabase, user };
}

async function validateUpload(file: File): Promise<ValidatedUpload> {
  if (file.size === 0) {
    return { error: "The selected file is empty." };
  }

  const fileName = sanitizeFileName(file.name);
  const extension = fileName.split(".").pop()?.toLowerCase();
  const imageFormat = extension ? IMAGE_FORMATS[extension] : undefined;

  if (imageFormat) {
    if (file.size > MAX_IMAGE_UPLOAD_SIZE) {
      return { error: `Images must be ${MAX_IMAGE_UPLOAD_LABEL} or smaller.` };
    }

    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (imageFormat.matches(header)) {
      return {
        kind: "image",
        extension: imageFormat.extension,
        mimeType: imageFormat.mimeType,
        fileName,
      };
    }

    return { error: "The file contents do not match its filename type." };
  }

  if (extension && DOCUMENT_EXTENSIONS.has(extension)) {
    return validateDocument(file, extension, fileName);
  }

  return { error: "Choose a JPEG, PNG, GIF, or WebP image, or a .txt/.md file." };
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
  const rawFile = formData.get("file");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  const content = typeof rawContent === "string" ? rawContent.trim() : "";

  if (title.length > MAX_POST_TITLE_LENGTH) {
    return { error: `Titles must be ${MAX_POST_TITLE_LENGTH} characters or fewer.` };
  }
  if (content.length > MAX_POST_CONTENT_LENGTH) {
    return { error: `Notes must be ${MAX_POST_CONTENT_LENGTH.toLocaleString("en-US")} characters or fewer.` };
  }

  const file = rawFile instanceof File && rawFile.size > 0 ? rawFile : null;
  if (!content && !file) {
    return { error: "Add a note or attach a file before publishing." };
  }

  let uploadedPath: string | null = null;
  let fileInfo: Exclude<ValidatedUpload, { error: string }> | null = null;

  if (file) {
    const validation = await validateUpload(file);
    if ("error" in validation) {
      return { error: validation.error };
    }

    fileInfo = validation;
    uploadedPath = `${admin.user.id}/${crypto.randomUUID()}.${fileInfo.extension}`;

    try {
      const { error } = await admin.supabase.storage
        .from(MEDIA_BUCKET)
        .upload(uploadedPath, file, {
          cacheControl: MEDIA_CACHE_MAX_AGE_SECONDS,
          contentType: fileInfo.mimeType,
          upsert: false,
        });

      if (error) {
        return { error: "The file could not be uploaded. Check the Storage bucket and policies." };
      }
    } catch {
      return { error: "The file could not be uploaded. Check the Storage bucket and policies." };
    }
  }

  const { error: insertError } = await admin.supabase.from("posts").insert({
    author_id: admin.user.id,
    title: title || null,
    content: content || null,
    file_bucket: MEDIA_BUCKET,
    file_path: uploadedPath,
    file_name: fileInfo?.fileName?.slice(0, FILE_NAME_MAX_LENGTH) ?? null,
    file_kind: fileInfo?.kind ?? null,
  });

  if (insertError) {
    if (uploadedPath) {
      await admin.supabase.storage.from(MEDIA_BUCKET).remove([uploadedPath]);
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

  if (post.file_path && post.file_bucket === MEDIA_BUCKET) {
    const { error: storageError } = await admin.supabase
      .storage
      .from(MEDIA_BUCKET)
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