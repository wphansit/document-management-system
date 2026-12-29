import { AppError } from "./errors";
import { LOCAL_UPLOAD_LIMIT, VERCEL_UPLOAD_LIMIT } from "./types";

const TYPES: Record<string, { mime: string; magic?: number[][] }> = {
  pdf: { mime: "application/pdf", magic: [[0x25, 0x50, 0x44, 0x46]] },
  png: { mime: "image/png", magic: [[0x89, 0x50, 0x4e, 0x47]] },
  jpg: { mime: "image/jpeg", magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: "image/jpeg", magic: [[0xff, 0xd8, 0xff]] },
  gif: { mime: "image/gif", magic: [[0x47, 0x49, 0x46, 0x38]] },
  webp: { mime: "image/webp" },
  doc: { mime: "application/msword", magic: [[0xd0, 0xcf, 0x11, 0xe0]] },
  xls: { mime: "application/vnd.ms-excel", magic: [[0xd0, 0xcf, 0x11, 0xe0]] },
  ppt: { mime: "application/vnd.ms-powerpoint", magic: [[0xd0, 0xcf, 0x11, 0xe0]] },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    magic: [[0x50, 0x4b]],
  },
  xlsx: {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    magic: [[0x50, 0x4b]],
  },
  pptx: {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    magic: [[0x50, 0x4b]],
  },
};

export function uploadLimitBytes(): number {
  const override = Number(process.env.DMS_MAX_UPLOAD_BYTES ?? "");
  if (Number.isFinite(override) && override > 0) return override;
  return process.env.VERCEL ? VERCEL_UPLOAD_LIMIT : LOCAL_UPLOAD_LIMIT;
}

export function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "file";
  const cleaned = base.replace(/[^\w.\-ก-๙ ]+/g, "_").trim();
  return cleaned.slice(0, 120) || "file";
}

export function inspectUpload(fileName: string, bytes: Uint8Array): { mime: string; extension: string } {
  if (bytes.byteLength === 0) {
    throw new AppError(400, "empty_file", "ไฟล์ว่าง ไม่สามารถอัปโหลดได้");
  }
  if (bytes.byteLength > uploadLimitBytes()) {
    throw new AppError(400, "file_too_large", `ไฟล์ใหญ่เกิน ${Math.round(uploadLimitBytes() / (1024 * 1024))} MB`);
  }
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
  const spec = TYPES[extension];
  if (!spec) {
    throw new AppError(400, "unsupported_type", "รองรับเฉพาะ PDF, ไฟล์ Office และรูปภาพ");
  }
  if (extension === "webp") {
    const riff = Buffer.from(bytes.subarray(0, 4)).toString("ascii") === "RIFF";
    const webp = Buffer.from(bytes.subarray(8, 12)).toString("ascii") === "WEBP";
    if (!riff || !webp) throw new AppError(400, "type_mismatch", "เนื้อหาไฟล์ไม่ตรงกับนามสกุล");
  } else if (spec.magic && !spec.magic.some((magic) => magic.every((value, index) => bytes[index] === value))) {
    throw new AppError(400, "type_mismatch", "เนื้อหาไฟล์ไม่ตรงกับนามสกุล");
  }
  return { mime: spec.mime, extension };
}

export function canPreview(mime: string): boolean {
  return mime === "application/pdf" || mime.startsWith("image/");
}

export function fileKind(mime: string): "pdf" | "office" | "image" | "other" {
  if (mime === "application/pdf") return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime.includes("officedocument") || mime.includes("msword") || mime.includes("ms-excel") || mime.includes("ms-powerpoint")) {
    return "office";
  }
  return "other";
}
