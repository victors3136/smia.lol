import { UPLOAD_LIMITS, type UploadKind } from "@/lib/app-constants";

export type UploadInfo = {
  extension: string;
  mimeType: string;
  kind: UploadKind;
};
export type ValidatedUploadFile = UploadInfo & { fileName: string };
export type UploadValidationResult = ValidatedUploadFile | { error: string };

type ImageFormat = UploadInfo & { matches: (header: Uint8Array) => boolean };

const IMAGE_FORMATS: Record<string, ImageFormat> = {
  jpg: { extension: "jpg", mimeType: "image/jpeg", kind: "image", matches: (header) => header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff },
  jpeg: { extension: "jpg", mimeType: "image/jpeg", kind: "image", matches: (header) => header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff },
  png: { extension: "png", mimeType: "image/png", kind: "image", matches: (header) => header.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" },
  gif: { extension: "gif", mimeType: "image/gif", kind: "image", matches: (header) => ["GIF87a", "GIF89a"].includes(new TextDecoder().decode(header.slice(0, 6))) },
  webp: {
    extension: "webp",
    mimeType: "image/webp",
    kind: "image",
    matches: (header) => new TextDecoder().decode(header.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(header.slice(8, 12)) === "WEBP",
  },
};

const DOCUMENT_FORMATS: Record<string, UploadInfo> = {
  txt: { extension: "txt", mimeType: "text/plain", kind: "document" },
  md: { extension: "md", mimeType: "text/markdown", kind: "document" },
  markdown: { extension: "md", mimeType: "text/markdown", kind: "document" },
};

export function sanitizeUploadFileName(name: string) {
  return name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim() || "upload";
}

export function getUploadInfo(fileName: string): UploadInfo | null {
  const extension = sanitizeUploadFileName(fileName).split(".").pop()?.toLowerCase();
  if (!extension) return null;

  const image = IMAGE_FORMATS[extension];
  if (image) return { extension: image.extension, mimeType: image.mimeType, kind: image.kind };
  return DOCUMENT_FORMATS[extension] ?? null;
}

export async function validateUploadFile(file: File): Promise<UploadValidationResult> {
  if (file.size === 0) return { error: "The selected file is empty." };

  const fileName = sanitizeUploadFileName(file.name);
  const extension = fileName.split(".").pop()?.toLowerCase();
  const imageFormat = extension ? IMAGE_FORMATS[extension] : undefined;

  if (imageFormat) {
    const limit = UPLOAD_LIMITS.image;
    if (file.size > limit.bytes) {
      return { error: `${limit.fileLabel} must be ${limit.sizeLabel} or smaller.` };
    }

    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    if (!imageFormat.matches(header)) {
      return { error: "The image data does not match the filename extension." };
    }

    return {
      fileName,
      extension: imageFormat.extension,
      mimeType: imageFormat.mimeType,
      kind: imageFormat.kind,
    };
  }

  const document = extension ? DOCUMENT_FORMATS[extension] : undefined;
  if (!document) {
    return { error: "Choose a JPEG, PNG, GIF, or WebP image, or a .txt/.md file." };
  }
  const limit = UPLOAD_LIMITS.document;
  if (file.size > limit.bytes) {
    return { error: `${limit.fileLabel} must be ${limit.sizeLabel} or smaller.` };
  }

  try {
    const contents = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (contents.includes("\u0000")) return { error: "Text files cannot contain binary data." };
  } catch {
    return { error: "Text and Markdown files must use UTF-8 encoding." };
  }

  return { fileName, ...document };
}
