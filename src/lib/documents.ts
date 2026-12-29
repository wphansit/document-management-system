import { randomUUID } from "node:crypto";
import { assertCanEdit, assertCanView, getFolder, visibleFolderIds } from "./access";
import { appendAudit } from "./audit";
import { inspectPdfa, sha256Hex } from "./crypto";
import { sql, withTransaction } from "./db";
import { AppError } from "./errors";
import { canPreview, fileKind, inspectUpload, safeFileName } from "./files";
import { buildSearchText, extractPdfText } from "./pdfText";
import { deleteObject, readObject, saveObject } from "./storage";
import { requireAdmin, requireEditor } from "./users";
import type { Actor, DocumentRow, StorageBackend } from "./types";

export type DocumentInput = {
  title: string;
  description?: string;
  folderId: string;
  tags?: string;
  documentNumber: string;
  effectiveDate?: string;
  ownerName?: string;
  containsPii?: boolean;
  piiCategories?: string;
  sourceName?: string;
  fileName: string;
  bytes: Uint8Array;
};

export async function listDocuments(
  actor: Actor,
  query: {
    q?: string;
    folderId?: string;
    tag?: string;
    type?: string;
    sort?: string;
    order?: string;
    pii?: string;
  },
) {
  const folderIds = await visibleFolderIds(actor);
  if (folderIds.length === 0) return [];
  const sort = query.sort === "title" ? "d.title" : query.sort === "effective" ? "d.effective_date" : "d.updated_at";
  const order = query.order === "asc" ? "asc" : "desc";
  const q = (query.q ?? "").trim().slice(0, 120);
  const like = `%${q}%`;
  const rows = await sql<DocumentRow>(
    `select d.id, d.folder_id, d.title, d.description, d.document_number, d.tags, d.contains_pii, d.pii_categories,
            d.owner_id, d.owner_name, d.effective_date::text, d.current_version, d.legal_hold, d.legal_hold_reason,
            d.retention_due_at, d.disposition_status, d.source_name, d.received_at, d.created_at, d.updated_at, d.deleted_at,
            f.name as folder_name, v.mime_type, v.sha256, v.pdfa_status
     from documents d
     join folders f on f.id = d.folder_id
     join document_versions v on v.document_id = d.id and v.version_number = d.current_version
     where d.deleted_at is null
       and d.folder_id = any($1::uuid[])
       and ($2 = '' or d.search_vector @@ plainto_tsquery('simple', $2)
            or d.title ilike $3 or d.description ilike $3 or d.document_number ilike $3
            or v.extracted_text ilike $3
            or exists (select 1 from unnest(d.tags) tag where tag ilike $3))
       and ($4 = '' or d.folder_id = $4::uuid)
       and ($5 = '' or $5 = any(d.tags))
       and ($6 = '' or ($6 = 'pdf' and v.mime_type = 'application/pdf')
            or ($6 = 'image' and v.mime_type like 'image/%')
            or ($6 = 'office' and v.mime_type not like 'image/%' and v.mime_type <> 'application/pdf'))
       and ($7 = '' or ($7 = '1' and d.contains_pii) or ($7 = '0' and not d.contains_pii))
     order by ${sort} ${order} nulls last
     limit 200`,
    [folderIds, q, like, query.folderId ?? "", query.tag ?? "", query.type ?? "", query.pii ?? ""],
  );
  return rows;
}

export async function getDocument(actor: Actor, id: string, auditView = true) {
  const document = await loadDocument(id);
  if (document.deleted_at && actor.role !== "admin") throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  await assertCanView(actor, document.folder_id);
  const versions = await sql(
    `select id, version_number, file_name, mime_type, byte_size, sha256, pdfa_status, pdfa_part, pdfa_conformance,
            uploaded_by_name, note, created_at
     from document_versions where document_id = $1 order by version_number desc`,
    [id],
  );
  if (auditView) {
    await appendAudit({ actor, action: "view", entityType: "document", entityId: id, detail: { title: document.title } });
  }
  return { document, versions, preview: canPreview(document.mime_type ?? "") };
}

export async function createDocument(actor: Actor, input: DocumentInput) {
  requireEditor(actor);
  await assertCanEdit(actor, input.folderId);
  const meta = validateMeta(input);
  const inspected = inspectUpload(input.fileName, input.bytes);
  await assertUniqueNumber(meta.documentNumber);
  const folder = await getFolder(input.folderId);
  const id = randomUUID();
  const versionId = randomUUID();
  const fileName = safeFileName(input.fileName);
  const storageKey = `documents/${id}/v1/${fileName}`;
  const sha256 = sha256Hex(input.bytes);
  const pdfa = inspectPdfa(input.bytes, inspected.mime);
  const extracted = inspected.mime === "application/pdf" ? await extractPdfText(input.bytes) : "";
  const backend = await saveObject(storageKey, input.bytes, inspected.mime);
  const due = retentionDue(folder.retention_days, meta.effectiveDate);

  try {
    await withTransaction(async (q) => {
      await q(
        `insert into documents (
           id, folder_id, title, description, document_number, tags, contains_pii, pii_categories,
           owner_id, owner_name, effective_date, current_version, retention_due_at, source_name, received_at
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,1,$12,$13, now())`,
        [
          id,
          input.folderId,
          meta.title,
          meta.description,
          meta.documentNumber,
          meta.tags,
          meta.containsPii,
          meta.piiCategories,
          actor.id,
          meta.ownerName || actor.name,
          meta.effectiveDate,
          due,
          meta.sourceName,
        ],
      );
      await q(
        `insert into document_versions (
           id, document_id, version_number, file_name, mime_type, byte_size, sha256, storage_key, storage_backend,
           extracted_text, pdfa_status, pdfa_part, pdfa_conformance, uploaded_by, uploaded_by_name
         ) values ($1,$2,1,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
        [
          versionId,
          id,
          fileName,
          inspected.mime,
          input.bytes.byteLength,
          sha256,
          storageKey,
          backend,
          extracted,
          pdfa.status,
          pdfa.part,
          pdfa.conformance,
          actor.id,
          actor.name,
        ],
      );
      await refreshSearch(q, id, meta, extracted);
      await appendAudit(
        { actor, action: "upload", entityType: "document", entityId: id, detail: { documentNumber: meta.documentNumber, sha256 } },
        q,
      );
    });
  } catch (error) {
    await deleteObject(storageKey, backend);
    throw error;
  }
  return getDocument(actor, id, false);
}

export async function addVersion(actor: Actor, documentId: string, fileName: string, bytes: Uint8Array, note: string) {
  requireEditor(actor);
  const document = await loadDocument(documentId);
  if (document.deleted_at) throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  if (document.legal_hold) throw new AppError(409, "legal_hold", "เอกสารอยู่ระหว่าง legal hold จึงเพิ่มเวอร์ชันไม่ได้");
  await assertCanEdit(actor, document.folder_id);
  const inspected = inspectUpload(fileName, bytes);
  const next = document.current_version + 1;
  const safe = safeFileName(fileName);
  const storageKey = `documents/${documentId}/v${next}/${safe}`;
  const sha256 = sha256Hex(bytes);
  const pdfa = inspectPdfa(bytes, inspected.mime);
  const extracted = inspected.mime === "application/pdf" ? await extractPdfText(bytes) : "";
  const backend = await saveObject(storageKey, bytes, inspected.mime);
  try {
    await withTransaction(async (q) => {
      await q(
        `insert into document_versions (
           id, document_id, version_number, file_name, mime_type, byte_size, sha256, storage_key, storage_backend,
           extracted_text, pdfa_status, pdfa_part, pdfa_conformance, uploaded_by, uploaded_by_name, note
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
        [
          randomUUID(),
          documentId,
          next,
          safe,
          inspected.mime,
          bytes.byteLength,
          sha256,
          storageKey,
          backend,
          extracted,
          pdfa.status,
          pdfa.part,
          pdfa.conformance,
          actor.id,
          actor.name,
          note.slice(0, 300),
        ],
      );
      await q("update documents set current_version = $1, updated_at = now() where id = $2", [next, documentId]);
      await refreshSearch(q, documentId, document, extracted);
      await appendAudit({ actor, action: "version", entityType: "document", entityId: documentId, detail: { version: next, sha256 } }, q);
    });
  } catch (error) {
    await deleteObject(storageKey, backend);
    throw error;
  }
  return getDocument(actor, documentId, false);
}

export async function updateMetadata(
  actor: Actor,
  id: string,
  input: { title?: string; description?: string; tags?: string; effectiveDate?: string; containsPii?: boolean; piiCategories?: string },
) {
  requireEditor(actor);
  const document = await loadDocument(id);
  if (document.deleted_at) throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  await assertCanEdit(actor, document.folder_id);
  const title = (input.title ?? document.title).trim();
  if (title.length < 1 || title.length > 200) throw new AppError(400, "invalid_title", "ชื่อเอกสารไม่ถูกต้อง");
  const tags = input.tags === undefined ? document.tags : splitList(input.tags);
  const pii = input.piiCategories === undefined ? document.pii_categories : splitList(input.piiCategories);
  await sql(
    `update documents
     set title = $1, description = $2, tags = $3, effective_date = $4, contains_pii = $5, pii_categories = $6, updated_at = now()
     where id = $7`,
    [
      title,
      (input.description ?? document.description).slice(0, 4000),
      tags,
      input.effectiveDate === undefined ? document.effective_date : input.effectiveDate || null,
      input.containsPii ?? document.contains_pii,
      pii,
      id,
    ],
  );
  const version = await currentVersion(id, document.current_version);
  await refreshSearch(sql, id, { ...document, title, description: input.description ?? document.description, tags }, version.extracted_text);
  await appendAudit({ actor, action: "edit", entityType: "document", entityId: id, detail: { title } });
  return getDocument(actor, id, false);
}

export async function softDelete(actor: Actor, id: string) {
  requireEditor(actor);
  const document = await loadDocument(id);
  if (document.deleted_at) throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  if (document.legal_hold) throw new AppError(409, "legal_hold", "เอกสารอยู่ระหว่าง legal hold จึงลบไม่ได้");
  await assertCanEdit(actor, document.folder_id);
  await sql("update documents set deleted_at = now(), deleted_by = $1, updated_at = now() where id = $2", [actor.id, id]);
  await appendAudit({ actor, action: "delete", entityType: "document", entityId: id, detail: { documentNumber: document.document_number } });
}

export async function listTrash(actor: Actor) {
  requireAdmin(actor);
  return sql<DocumentRow>(
    `select d.id, d.title, d.document_number, d.deleted_at, f.name as folder_name
     from documents d join folders f on f.id = d.folder_id
     where d.deleted_at is not null
     order by d.deleted_at desc`,
  );
}

export async function restoreDocument(actor: Actor, id: string) {
  requireAdmin(actor);
  const document = await loadDocument(id);
  if (!document.deleted_at) throw new AppError(400, "not_deleted", "เอกสารนี้ไม่ได้อยู่ในถังขยะ");
  await sql(
    "update documents set deleted_at = null, deleted_by = null, disposition_status = 'active', updated_at = now() where id = $1",
    [id],
  );
  await appendAudit({ actor, action: "restore", entityType: "document", entityId: id });
}

export async function readDocumentFile(actor: Actor, id: string, versionNumber?: number, download = false) {
  const document = await loadDocument(id);
  if (document.deleted_at && actor.role !== "admin") throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  await assertCanView(actor, document.folder_id);
  const version = await currentVersion(id, versionNumber ?? document.current_version);
  const bytes = await readObject(version.storage_key, version.storage_backend);
  const actual = sha256Hex(bytes);
  if (actual !== version.sha256) {
    await appendAudit({ actor, action: "integrity_fail", entityType: "document", entityId: id, detail: { version: version.version_number } });
    throw new AppError(409, "integrity_mismatch", "ค่าแฮชของไฟล์ไม่ตรงกับที่บันทึกไว้");
  }
  await appendAudit({
    actor,
    action: download ? "download" : "preview",
    entityType: "document",
    entityId: id,
    detail: { version: version.version_number },
  });
  return { bytes, mime: version.mime_type, fileName: version.file_name, inline: !download && canPreview(version.mime_type) };
}

export async function verifyDocument(actor: Actor, id: string, versionNumber?: number) {
  const document = await loadDocument(id);
  await assertCanView(actor, document.folder_id);
  const version = await currentVersion(id, versionNumber ?? document.current_version);
  const bytes = await readObject(version.storage_key, version.storage_backend);
  const actual = sha256Hex(bytes);
  const ok = actual === version.sha256;
  await appendAudit({ actor, action: "verify", entityType: "document", entityId: id, detail: { ok, version: version.version_number } });
  return { ok, expected: version.sha256, actual, version: version.version_number };
}

export async function setLegalHold(actor: Actor, id: string, hold: boolean, reason: string) {
  requireAdmin(actor);
  const document = await loadDocument(id);
  await sql(
    `update documents
     set legal_hold = $1, legal_hold_reason = $2, legal_hold_by = $3, legal_hold_at = case when $1 then now() else null end, updated_at = now()
     where id = $4`,
    [hold, hold ? reason.slice(0, 300) : "", hold ? actor.id : null, id],
  );
  await appendAudit({
    actor,
    action: hold ? "legal_hold" : "legal_hold_release",
    entityType: "document",
    entityId: id,
    detail: { reason, documentNumber: document.document_number },
  });
}

export async function listDueDispositions(actor: Actor) {
  requireAdmin(actor);
  await sql(
    `update documents set disposition_status = 'due'
     where deleted_at is null and legal_hold = false and disposition_status = 'active'
       and retention_due_at is not null and retention_due_at <= now()`,
  );
  return sql<DocumentRow>(
    `select d.id, d.title, d.document_number, d.retention_due_at, d.disposition_status, d.legal_hold, f.name as folder_name,
            f.disposition_action
     from documents d join folders f on f.id = d.folder_id
     where d.deleted_at is null and d.disposition_status = 'due'
     order by d.retention_due_at asc`,
  );
}

export async function decideDisposition(actor: Actor, id: string, decision: "retain" | "destroy" | "transfer", note: string) {
  requireAdmin(actor);
  const document = await loadDocument(id);
  if (document.legal_hold) throw new AppError(409, "legal_hold", "เอกสารอยู่ระหว่าง legal hold จึงทำลายไม่ได้");
  if (decision === "retain") {
    await sql(
      "update documents set disposition_status = 'retained', retention_due_at = now() + interval '365 days', updated_at = now() where id = $1",
      [id],
    );
  } else if (decision === "destroy") {
    const versions = await sql<{ storage_key: string; storage_backend: StorageBackend }>(
      "select storage_key, storage_backend from document_versions where document_id = $1",
      [id],
    );
    for (const version of versions) await deleteObject(version.storage_key, version.storage_backend);
    await sql(
      "update documents set deleted_at = now(), deleted_by = $1, disposition_status = 'destroyed', updated_at = now() where id = $2",
      [actor.id, id],
    );
  } else {
    await sql("update documents set disposition_status = 'transferred', updated_at = now() where id = $1", [id]);
  }
  await appendAudit({
    actor,
    action: "disposition",
    entityType: "document",
    entityId: id,
    detail: { decision, note: note.slice(0, 300), documentNumber: document.document_number },
  });
}

export async function dashboard(actor: Actor) {
  const folderIds = await visibleFolderIds(actor);
  const counts = folderIds.length
    ? await sql<{ documents: string; trash: string }>(
        `select
           count(*) filter (where deleted_at is null)::text as documents,
           count(*) filter (where deleted_at is not null)::text as trash
         from documents where folder_id = any($1::uuid[])`,
        [folderIds],
      )
    : [{ documents: "0", trash: "0" }];
  const recent = folderIds.length
    ? await sql<DocumentRow>(
        `select d.id, d.title, d.document_number, d.updated_at, f.name as folder_name
         from documents d join folders f on f.id = d.folder_id
         where d.deleted_at is null and d.folder_id = any($1::uuid[])
         order by d.updated_at desc limit 8`,
        [folderIds],
      )
    : [];
  const activity =
    actor.role === "admin"
      ? await sql(
          `select actor_name, action, entity_type, entity_id, created_at from audit_events order by seq desc limit 8`,
        )
      : await sql(
          `select actor_name, action, entity_type, entity_id, created_at from audit_events
           where actor_id = $1 order by seq desc limit 8`,
          [actor.id],
        );
  return {
    documentCount: Number(counts[0]?.documents ?? 0),
    trashCount: actor.role === "admin" ? Number(counts[0]?.trash ?? 0) : 0,
    recent,
    activity,
  };
}

async function loadDocument(id: string): Promise<DocumentRow> {
  const rows = await sql<DocumentRow>(
    `select d.id, d.folder_id, d.title, d.description, d.document_number, d.tags, d.contains_pii, d.pii_categories,
            d.owner_id, d.owner_name, d.effective_date::text, d.current_version, d.legal_hold, d.legal_hold_reason,
            d.retention_due_at, d.disposition_status, d.source_name, d.received_at, d.created_at, d.updated_at, d.deleted_at,
            f.name as folder_name, v.mime_type, v.sha256, v.pdfa_status
     from documents d
     join folders f on f.id = d.folder_id
     join document_versions v on v.document_id = d.id and v.version_number = d.current_version
     where d.id = $1`,
    [id],
  );
  if (!rows[0]) throw new AppError(404, "not_found", "ไม่พบเอกสาร");
  return rows[0];
}

async function currentVersion(documentId: string, versionNumber: number) {
  const rows = await sql<{
    version_number: number;
    file_name: string;
    mime_type: string;
    sha256: string;
    storage_key: string;
    storage_backend: StorageBackend;
    extracted_text: string;
  }>(
    `select version_number, file_name, mime_type, sha256, storage_key, storage_backend, extracted_text
     from document_versions where document_id = $1 and version_number = $2`,
    [documentId, versionNumber],
  );
  if (!rows[0]) throw new AppError(404, "not_found", "ไม่พบเวอร์ชัน");
  return rows[0];
}

async function assertUniqueNumber(documentNumber: string) {
  const rows = await sql("select id from documents where document_number = $1", [documentNumber]);
  if (rows[0]) throw new AppError(409, "duplicate_number", "เลขที่เอกสารนี้มีอยู่แล้ว");
}

function validateMeta(input: DocumentInput) {
  const title = input.title.trim();
  const documentNumber = input.documentNumber.trim();
  if (title.length < 1 || title.length > 200) throw new AppError(400, "invalid_title", "ชื่อเอกสารไม่ถูกต้อง");
  if (documentNumber.length < 2 || documentNumber.length > 40) {
    throw new AppError(400, "invalid_number", "เลขที่เอกสารไม่ถูกต้อง");
  }
  if (input.effectiveDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.effectiveDate)) {
    throw new AppError(400, "invalid_date", "วันที่มีผลต้องเป็น YYYY-MM-DD");
  }
  return {
    title,
    documentNumber,
    description: (input.description ?? "").slice(0, 4000),
    tags: splitList(input.tags ?? ""),
    ownerName: (input.ownerName ?? "").slice(0, 120),
    effectiveDate: input.effectiveDate || null,
    containsPii: Boolean(input.containsPii),
    piiCategories: splitList(input.piiCategories ?? ""),
    sourceName: (input.sourceName ?? "").slice(0, 120),
  };
}

function splitList(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((item) => item.slice(0, 40));
}

function retentionDue(days: number, effectiveDate: string | null): string {
  const start = effectiveDate ? new Date(`${effectiveDate}T00:00:00.000Z`) : new Date();
  start.setUTCDate(start.getUTCDate() + days);
  return start.toISOString();
}

async function refreshSearch(
  q: typeof sql,
  id: string,
  meta: { title: string; description: string; document_number?: string; documentNumber?: string; tags: string[] },
  extracted: string,
) {
  const text = buildSearchText([
    meta.title,
    meta.description,
    meta.document_number ?? meta.documentNumber ?? "",
    meta.tags,
    extracted,
  ]);
  await q("update documents set search_vector = to_tsvector('simple', $1) where id = $2", [text, id]);
}

export { fileKind };
