import { createHash } from "node:crypto";
import type { PdfaStatus } from "./types";

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

export function hashAuditEntry(input: {
  prevHash: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt: string;
  detail: string;
}): string {
  const canonical = [
    input.prevHash,
    input.actorId,
    input.action,
    input.entityType,
    input.entityId,
    input.createdAt,
    input.detail,
  ].join("|");
  return createHash("sha256").update(canonical).digest("hex");
}

export function inspectPdfa(bytes: Uint8Array, mimeType: string): {
  status: PdfaStatus;
  part: string;
  conformance: string;
} {
  if (mimeType !== "application/pdf" && !startsWith(bytes, [0x25, 0x50, 0x44, 0x46])) {
    return { status: "not_pdf", part: "", conformance: "" };
  }
  const text = Buffer.from(bytes).toString("latin1");
  const part = matchValue(text, /pdfaid:part[^0-9]{0,40}([1-4])/i);
  const conformance = matchValue(text, /pdfaid:conformance[^A-Za-z]{0,40}([ABUEF])/i);
  if (part) {
    return { status: "declared", part, conformance };
  }
  return { status: "not_declared", part: "", conformance: "" };
}

function matchValue(text: string, pattern: RegExp): string {
  const match = pattern.exec(text);
  return match?.[1] ?? "";
}

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((value, index) => bytes[index] === value);
}
