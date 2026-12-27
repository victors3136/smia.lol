export const POST_PAGE_SIZE = 8;
export const MAX_POST_TITLE_LENGTH = 160;
export const MAX_POST_CONTENT_LENGTH = 10_000;
export const POST_MEDIA_BUCKET = "post-media";

export type UploadKind = "image" | "document";

export const UPLOAD_LIMITS: Record<UploadKind, { bytes: number; fileLabel: string; sizeLabel: string }> = {
  image: { bytes: 20 * 1024 * 1024, fileLabel: "Images", sizeLabel: "20 MB" },
  document: { bytes: 2 * 1024 * 1024, fileLabel: "Text and Markdown files", sizeLabel: "2 MB" },
};
