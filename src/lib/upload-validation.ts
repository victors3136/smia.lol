import { UPLOAD_LIMITS, type UploadKind } from "@/lib/app-constants";

export type UploadInfo = {
  extension: string;
  mimeType: string;
  kind: UploadKind;
};

type UploadFormat = {
  info: UploadInfo;
  findContentError: (file: File) => Promise<string | null>;
};

function imageFormat(extension: string, mimeType: string, matches: (header: Uint8Array) => boolean): UploadFormat {
  return {
    info: { extension, mimeType, kind: "image" },
    async findContentError(file) {
      const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      return matches(header) ? null : "The image data does not match the filename extension.";
    },
  };
}

function documentFormat(extension: string, mimeType: string): UploadFormat {
  return {
    info: { extension, mimeType, kind: "document" },
    async findContentError(file) {
      try {
        const contents = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
        return contents.includes("\u0000") ? "Text files cannot contain binary data." : null;
      } catch {
        return "Text and Markdown files must use UTF-8 encoding.";
      }
    },
  };
}

function decodeBytes(header: Uint8Array, start: number, end: number) {
  return new TextDecoder().decode(header.slice(start, end));
}

const JPEG = imageFormat("jpg", "image/jpeg", (header) => header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff);
const MARKDOWN = documentFormat("md", "text/markdown");

const UPLOAD_FORMATS = new Map<string, UploadFormat>([
  ["jpg", JPEG],
  ["jpeg", JPEG],
  ["png", imageFormat("png", "image/png", (header) => header.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10")],
  ["gif", imageFormat("gif", "image/gif", (header) => ["GIF87a", "GIF89a"].includes(decodeBytes(header, 0, 6)))],
  ["webp", imageFormat("webp", "image/webp", (header) => decodeBytes(header, 0, 4) === "RIFF" && decodeBytes(header, 8, 12) === "WEBP")],
  ["txt", documentFormat("txt", "text/plain")],
  ["md", MARKDOWN],
  ["markdown", MARKDOWN],
]);

function getUploadFormat(fileName: string) {
  return UPLOAD_FORMATS.get(fileName.split(".").pop()?.toLowerCase() ?? "");
}

export function sanitizeUploadFileName(name: string) {
  return name.split(/[\\/]/).pop()?.replace(/[\u0000-\u001f\u007f]/g, "").trim() || "upload";
}

export function getUploadInfo(fileName: string): UploadInfo | null {
  return getUploadFormat(sanitizeUploadFileName(fileName))?.info ?? null;
}

export function getSizeLimitError(kind: UploadKind, size: number) {
  const limit = UPLOAD_LIMITS[kind];
  return size > limit.bytes ? `${limit.fileLabel} must be ${limit.sizeLabel} or smaller.` : null;
}

export async function validateUploadFile(file: File): Promise<{ fileName: string } | { error: string }> {
  if (file.size === 0) return { error: "The selected file is empty." };

  const fileName = sanitizeUploadFileName(file.name);
  const format = getUploadFormat(fileName);
  if (!format) return { error: "Choose a JPEG, PNG, GIF, or WebP image, or a .txt/.md file." };

  const error = getSizeLimitError(format.info.kind, file.size) ?? await format.findContentError(file);
  return error ? { error } : { fileName };
}
