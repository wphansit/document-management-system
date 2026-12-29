import { beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { auditRetentionPolicy, listAudit, verifyAuditChain } from "../src/lib/audit";
import { createFolder } from "../src/lib/folders";
import {
  addVersion,
  createDocument,
  dashboard,
  decideDisposition,
  getDocument,
  listDocuments,
  listDueDispositions,
  listTrash,
  readDocumentFile,
  restoreDocument,
  setLegalHold,
  softDelete,
  updateMetadata,
  verifyDocument,
} from "../src/lib/documents";
import { AppError } from "../src/lib/errors";
import { inspectPdfa, sha256Hex } from "../src/lib/crypto";
import { extractPdfText } from "../src/lib/pdfText";
import { requireAdmin } from "../src/lib/users";
import { createAccessRequest, exportMyData } from "../src/lib/privacy";
import { samplePdf, samplePng } from "../src/lib/samplePdf";
import { sql } from "../src/lib/db";
import { changeRole, verifyPassword } from "../src/lib/users";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from "../src/lib/demoAccount";
import { actorByEmail, createUser, folderId, freshDb } from "./helpers";

beforeEach(async () => {
  await freshDb();
});

describe("auth and roles", () => {
  it("TC-01 seeds the demo admin", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    expect(admin.role).toBe("admin");
    const signedIn = await verifyPassword(DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD);
    expect(signedIn?.role).toBe("admin");
  });

  it("TC-02 new users default to viewer", async () => {
    const viewer = await createUser("viewer");
    expect(viewer.role).toBe("viewer");
  });

  it("TC-04 admin changes a role", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const viewer = await createUser("viewer");
    const updated = await changeRole(admin, viewer.id, "editor");
    expect(updated.role).toBe("editor");
  });

  it("TC-05 viewer cannot change roles", async () => {
    const viewer = await createUser("viewer");
    const other = await createUser("viewer");
    await expect(changeRole(viewer, other.id, "editor")).rejects.toMatchObject({ status: 403 });
  });

  it("TC-03 rejects a wrong password", async () => {
    expect(await verifyPassword(DEMO_ADMIN_EMAIL, "wrong-password")).toBeNull();
  });
});

describe("documents", () => {
  it("TC-06 editor uploads a PDF with metadata", async () => {
    const editor = await createUser("editor");
    const created = await createDocument(editor, {
      title: "นโยบายทดสอบ",
      folderId: await folderId("นโยบาย"),
      documentNumber: "T-100",
      tags: "ทดสอบ",
      fileName: "policy.pdf",
      bytes: samplePdf("policy text T-100"),
    });
    expect(created.document.document_number).toBe("T-100");
    expect(created.document.current_version).toBe(1);
    expect(created.document.sha256).toHaveLength(64);
  });

  it("TC-07 rejects an executable", async () => {
    const editor = await createUser("editor");
    await expect(
      createDocument(editor, {
        title: "bad",
        folderId: await folderId("นโยบาย"),
        documentNumber: "T-101",
        fileName: "bad.exe",
        bytes: new Uint8Array([0x4d, 0x5a]),
      }),
    ).rejects.toMatchObject({ status: 400, code: "unsupported_type" });
  });

  it("TC-08 rejects an oversized file", async () => {
    process.env.DMS_MAX_UPLOAD_BYTES = "32";
    const editor = await createUser("editor");
    await expect(
      createDocument(editor, {
        title: "big",
        folderId: await folderId("นโยบาย"),
        documentNumber: "T-102",
        fileName: "big.pdf",
        bytes: samplePdf("too big for the test limit"),
      }),
    ).rejects.toMatchObject({ status: 400, code: "file_too_large" });
    delete process.env.DMS_MAX_UPLOAD_BYTES;
  });

  it("TC-09 rejects a duplicate document number", async () => {
    const editor = await createUser("editor");
    await expect(
      createDocument(editor, {
        title: "ซ้ำ",
        folderId: await folderId("นโยบาย"),
        documentNumber: "IS-001",
        fileName: "dup.pdf",
        bytes: samplePdf("dup"),
      }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("TC-10 viewer cannot upload", async () => {
    const viewer = await createUser("viewer");
    await expect(
      createDocument(viewer, {
        title: "no",
        folderId: await folderId("นโยบาย"),
        documentNumber: "T-103",
        fileName: "no.pdf",
        bytes: samplePdf("no"),
      }),
    ).rejects.toMatchObject({ status: 403 });
  });

  it("TC-28 rejects a missing file payload", async () => {
    const editor = await createUser("editor");
    await expect(
      createDocument(editor, {
        title: "empty",
        folderId: await folderId("นโยบาย"),
        documentNumber: "T-104",
        fileName: "empty.pdf",
        bytes: new Uint8Array(),
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it("TC-14 and TC-15 keep version history", async () => {
    const editor = await createUser("editor");
    const created = await createDocument(editor, {
      title: "เวอร์ชัน",
      folderId: await folderId("แบบฟอร์ม"),
      documentNumber: "T-200",
      fileName: "v1.pdf",
      bytes: samplePdf("version one text"),
    });
    await addVersion(editor, created.document.id, "v2.pdf", samplePdf("version two text"), "แก้");
    const detail = await getDocument(editor, created.document.id, false);
    expect(detail.versions).toHaveLength(2);
    expect(detail.document.current_version).toBe(2);
    const old = await readDocumentFile(editor, created.document.id, 1, true);
    expect(Buffer.from(old.bytes).toString("latin1")).toContain("version one text");
  });

  it("TC-24 and TC-25 metadata edits follow role", async () => {
    const editor = await createUser("editor");
    const viewer = await createUser("viewer");
    const created = await createDocument(editor, {
      title: "เดิม",
      folderId: await folderId("นโยบาย"),
      documentNumber: "T-201",
      fileName: "meta.pdf",
      bytes: samplePdf("meta"),
    });
    const updated = await updateMetadata(editor, created.document.id, { title: "ใหม่" });
    expect(updated.document.title).toBe("ใหม่");
    await expect(updateMetadata(viewer, created.document.id, { title: "ห้าม" })).rejects.toMatchObject({ status: 403 });
  });

  it("TC-27 serves the current PDF", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const rows = await listDocuments(admin, { q: "IS-001" });
    const file = await readDocumentFile(admin, rows[0].id, undefined, false);
    expect(file.mime).toBe("application/pdf");
    expect(file.inline).toBe(true);
  });
});

describe("search and access", () => {
  it("TC-11 finds title, tag, number, and PDF text", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    expect((await listDocuments(admin, { q: "นโยบายความปลอดภัย" })).length).toBeGreaterThan(0);
    expect((await listDocuments(admin, { q: "IS-001" })).some((row) => row.document_number === "IS-001")).toBe(true);
    expect((await listDocuments(admin, { q: "records retention" })).some((row) => row.document_number === "RM-002")).toBe(true);
    expect((await listDocuments(admin, { tag: "คู่มือ" })).some((row) => row.document_number === "OP-020")).toBe(true);
  });

  it("TC-12 returns nothing for an unknown query", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    expect(await listDocuments(admin, { q: "ไม่มีคำนี้แน่นอนxyz" })).toEqual([]);
  });

  it("TC-13 filters and sorts", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const folder = await folderId("นโยบาย");
    const rows = await listDocuments(admin, { folderId: folder, sort: "title", order: "asc" });
    expect(rows.every((row) => row.folder_id === folder)).toBe(true);
    const titles = rows.map((row) => row.title);
    expect(titles).toEqual([...titles].sort((a, b) => a.localeCompare(b, "th")));
  });

  it("TC-16 and TC-18 hide restricted finance documents", async () => {
    const viewer = await createUser("viewer");
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const finance = await listDocuments(admin, { q: "FN-100" });
    expect(finance).toHaveLength(1);
    const visible = await listDocuments(viewer, { q: "FN-100" });
    expect(visible).toHaveLength(0);
    await expect(readDocumentFile(viewer, finance[0].id, 1, true)).rejects.toMatchObject({ status: 403 });
  });

  it("TC-17 grant lets a viewer see a restricted folder", async () => {
    const viewer = await createUser("viewer");
    const folder = await folderId("การเงิน");
    await sql("insert into folder_grants (folder_id, user_id, permission) values ($1, $2, 'view')", [folder, viewer.id]);
    const visible = await listDocuments(viewer, { q: "FN-100" });
    expect(visible).toHaveLength(1);
  });

  it("TC-29 and TC-30 folder creation follows role", async () => {
    const editor = await createUser("editor");
    const viewer = await createUser("viewer");
    const folder = await createFolder(editor, { name: "โครงการใหม่" });
    expect(folder.name).toBe("โครงการใหม่");
    await expect(createFolder(viewer, { name: "ห้าม" })).rejects.toMatchObject({ status: 403 });
  });
});

describe("trash audit dashboard compliance", () => {
  it("TC-19 TC-20 TC-21 trash and restore", async () => {
    const editor = await createUser("editor");
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const viewer = await createUser("viewer");
    const created = await createDocument(editor, {
      title: "ลบได้",
      folderId: await folderId("แบบฟอร์ม"),
      documentNumber: "T-300",
      fileName: "del.pdf",
      bytes: samplePdf("delete me"),
    });
    await softDelete(editor, created.document.id);
    expect((await listDocuments(editor, { q: "T-300" })).length).toBe(0);
    await expect(restoreDocument(viewer, created.document.id)).rejects.toMatchObject({ status: 403 });
    await restoreDocument(admin, created.document.id);
    expect((await listDocuments(editor, { q: "T-300" })).length).toBe(1);
    expect(await listTrash(admin)).toBeDefined();
  });

  it("TC-22 and TC-23 audit access", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const viewer = await createUser("viewer");
    const rows = await listDocuments(admin, { q: "OP-020" });
    await getDocument(admin, rows[0].id, true);
    const events = await listAudit(50);
    expect(events.some((event) => event.action === "view")).toBe(true);
    expect(events.some((event) => event.action === "seed")).toBe(true);
    expect(() => requireAdmin(viewer)).toThrow();
  });

  it("TC-26 dashboard has counts and recent documents", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const data = await dashboard(admin);
    expect(data.documentCount).toBeGreaterThan(0);
    expect(data.recent.length).toBeGreaterThan(0);
    expect(data.activity.length).toBeGreaterThan(0);
  });

  it("stores and verifies SHA-256", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const rows = await listDocuments(admin, { q: "RM-002" });
    const result = await verifyDocument(admin, rows[0].id);
    expect(result.ok).toBe(true);
    expect(result.expected).toBe(sha256Hex((await readDocumentFile(admin, rows[0].id, 1, true)).bytes));
  });

  it("keeps the audit hash chain intact", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    await listDocuments(admin, {});
    const chain = await verifyAuditChain();
    expect(chain.ok).toBe(true);
    expect(chain.checked).toBeGreaterThan(0);
  });

  it("legal hold blocks delete and disposition", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const editor = await createUser("editor");
    const rows = await listDocuments(admin, { q: "OP-020" });
    await setLegalHold(admin, rows[0].id, true, "คดี");
    await expect(softDelete(editor, rows[0].id)).rejects.toMatchObject({ code: "legal_hold" });
    await sql("update documents set retention_due_at = now() - interval '1 day', disposition_status = 'due' where id = $1", [rows[0].id]);
    await expect(decideDisposition(admin, rows[0].id, "destroy", "no")).rejects.toMatchObject({ code: "legal_hold" });
  });

  it("flags PDF/A identification and PII", async () => {
    const declared = inspectPdfa(samplePdf("pdfa", true), "application/pdf");
    expect(declared.status).toBe("declared");
    expect(declared.part).toBe("1");
    const plain = inspectPdfa(samplePdf("plain"), "application/pdf");
    expect(plain.status).toBe("not_declared");
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const pii = await listDocuments(admin, { pii: "1" });
    expect(pii.some((row) => row.document_number === "HR-010")).toBe(true);
    expect(samplePng()[0]).toBe(0x89);
  });

  it("lists documents due for disposition review", async () => {
    const admin = await actorByEmail(DEMO_ADMIN_EMAIL);
    const rows = await listDocuments(admin, { q: "RM-002" });
    await sql("update documents set retention_due_at = now() - interval '1 day' where id = $1", [rows[0].id]);
    const due = await listDueDispositions(admin);
    expect(due.some((row) => row.document_number === "RM-002")).toBe(true);
    await decideDisposition(admin, rows[0].id, "retain", "ยังใช้");
    const after = await listDueDispositions(admin);
    expect(after.some((row) => row.document_number === "RM-002")).toBe(false);
  });

  it("keeps audit logs and does not enable purge", () => {
    expect(auditRetentionPolicy()).toEqual({ minDays: 90, purgeEnabled: false });
  });

  it("keeps PDF bytes intact after text extraction", async () => {
    const bytes = samplePdf("records retention policy RM-002");
    const before = bytes.byteLength;
    const text = await extractPdfText(bytes);
    expect(text).toContain("RM-002");
    expect(bytes.byteLength).toBe(before);
  });

  it("lets a user export their data and open an access request", async () => {
    const viewer = await createUser("viewer");
    const exported = await exportMyData(viewer);
    expect(exported.profile.email).toBe(viewer.email);
    const request = await createAccessRequest(viewer, "access", "ขอสำเนา");
    expect(request.id).toBeTruthy();
    await expect(createAccessRequest(viewer, "unknown", "")).rejects.toMatchObject({ status: 400 });
  });

  it("meets basic contrast and page language checks", () => {
    const css = readFileSync("app/globals.css", "utf8");
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).toContain('lang="th"');
    expect(layout).toContain("ข้ามไปยังเนื้อหา");
    expect(css).toContain(":focus-visible");
    expect(contrast("#1c241c", "#f4efe4")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#f7f3ea", "#0a3d2e")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#d7ebe3", "#0a3d2e")).toBeGreaterThanOrEqual(4.5);
    expect(css).toContain(".nav .muted");
  });
});

function contrast(foreground: string, background: string): number {
  const l1 = luminance(foreground);
  const l2 = luminance(background);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance(hex: string): number {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((index) => {
    const channel = Number.parseInt(value.slice(index, index + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
