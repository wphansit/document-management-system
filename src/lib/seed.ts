import { randomUUID } from "node:crypto";
import { appendAudit } from "./audit";
import { sha256Hex, inspectPdfa } from "./crypto";
import { sql } from "./db";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_NAME, DEMO_ADMIN_PASSWORD } from "./demoAccount";
import { buildSearchText, extractPdfText } from "./pdfText";
import { samplePdf, samplePng } from "./samplePdf";
import { saveObject } from "./storage";
import { hashPassword } from "./users";

export async function seedIfEmpty(): Promise<void> {
  const users = await sql<{ count: string }>("select count(*)::text as count from users");
  if (Number(users[0]?.count ?? 0) === 0) {
    await seedAdmin();
  }
  const docs = await sql<{ count: string }>("select count(*)::text as count from documents");
  if (Number(docs[0]?.count ?? 0) === 0) {
    await seedLibrary();
  }
}

async function seedAdmin(): Promise<void> {
  const password = demoPassword();
  if (!password) return;
  const email = (process.env.DEMO_ADMIN_EMAIL || DEMO_ADMIN_EMAIL).toLowerCase();
  await sql(
    `insert into users (id, email, name, password_hash, role) values ($1, $2, $3, $4, 'admin')`,
    [randomUUID(), email, DEMO_ADMIN_NAME, await hashPassword(password)],
  );
}

function demoPassword(): string | null {
  if (process.env.DEMO_ADMIN_PASSWORD) return process.env.DEMO_ADMIN_PASSWORD;
  if (process.env.VERCEL) return null;
  return DEMO_ADMIN_PASSWORD;
}

async function seedLibrary(): Promise<void> {
  const admin = await sql<{ id: string; name: string }>("select id, name from users where role = 'admin' order by created_at asc limit 1");
  const ownerId = admin[0]?.id ?? null;
  const ownerName = admin[0]?.name ?? "ระบบตัวอย่าง";

  const folders = [
    { name: "นโยบาย", mode: "open", days: 1825, action: "review" },
    { name: "ทรัพยากรบุคคล", mode: "open", days: 1095, action: "review" },
    { name: "การเงิน", mode: "restricted", days: 2555, action: "review" },
    { name: "แบบฟอร์ม", mode: "open", days: 730, action: "destroy" },
    { name: "คู่มือปฏิบัติงาน", mode: "open", days: 365, action: "transfer" },
  ] as const;

  const folderIds = new Map<string, string>();
  for (const folder of folders) {
    const id = randomUUID();
    folderIds.set(folder.name, id);
    await sql(
      `insert into folders (id, name, description, access_mode, retention_days, disposition_action, created_by)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [id, folder.name, `หมวด${folder.name}`, folder.mode, folder.days, folder.action, ownerId],
    );
  }

  const samples = [
    {
      folder: "นโยบาย",
      title: "นโยบายความปลอดภัยสารสนเทศ",
      number: "IS-001",
      tags: ["ความปลอดภัย", "นโยบาย"],
      text: "information security policy IS-001",
      pdfa: true,
      pii: false,
      file: "IS-001.pdf",
      mime: "application/pdf",
      bytes: samplePdf("information security policy IS-001", true),
      effective: "2024-01-15",
    },
    {
      folder: "นโยบาย",
      title: "นโยบายการเก็บรักษาเอกสาร",
      number: "RM-002",
      tags: ["records", "retention"],
      text: "records retention policy RM-002",
      pdfa: false,
      pii: false,
      file: "RM-002.pdf",
      mime: "application/pdf",
      bytes: samplePdf("records retention policy RM-002"),
      effective: "2025-03-01",
    },
    {
      folder: "ทรัพยากรบุคคล",
      title: "แบบฟอร์มข้อมูลพนักงาน",
      number: "HR-010",
      tags: ["บุคคล"],
      text: "",
      pdfa: false,
      pii: true,
      file: "HR-010.png",
      mime: "image/png",
      bytes: samplePng(),
      effective: "2026-01-10",
    },
    {
      folder: "การเงิน",
      title: "สรุปงบประมาณภายใน",
      number: "FN-100",
      tags: ["งบประมาณ"],
      text: "internal budget summary FN-100",
      pdfa: false,
      pii: false,
      file: "FN-100.pdf",
      mime: "application/pdf",
      bytes: samplePdf("internal budget summary FN-100"),
      effective: "2026-02-01",
    },
    {
      folder: "คู่มือปฏิบัติงาน",
      title: "คู่มือการใช้งานคลังเอกสาร",
      number: "OP-020",
      tags: ["คู่มือ"],
      text: "document library handbook OP-020",
      pdfa: false,
      pii: false,
      file: "OP-020.pdf",
      mime: "application/pdf",
      bytes: samplePdf("document library handbook OP-020"),
      effective: "2026-04-01",
    },
  ];

  for (const sample of samples) {
    const id = randomUUID();
    const folderId = folderIds.get(sample.folder)!;
    const key = `documents/${id}/v1/${sample.file}`;
    const backend = await saveObject(key, sample.bytes, sample.mime);
    const extracted = sample.mime === "application/pdf" ? await extractPdfText(sample.bytes) : sample.text;
    const pdfa = inspectPdfa(sample.bytes, sample.mime);
    const sha = sha256Hex(sample.bytes);
    await sql(
      `insert into documents (
         id, folder_id, title, description, document_number, tags, contains_pii, pii_categories,
         owner_id, owner_name, effective_date, current_version, retention_due_at, source_name
       ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,1, now() + ($12 || ' days')::interval, $13)`,
      [
        id,
        folderId,
        sample.title,
        `เอกสารตัวอย่าง ${sample.number}`,
        sample.number,
        sample.tags,
        sample.pii,
        sample.pii ? ["employee"] : [],
        ownerId,
        ownerName,
        sample.effective,
        String(folders.find((folder) => folder.name === sample.folder)?.days ?? 365),
        "seed",
      ],
    );
    await sql(
      `insert into document_versions (
         id, document_id, version_number, file_name, mime_type, byte_size, sha256, storage_key, storage_backend,
         extracted_text, pdfa_status, pdfa_part, pdfa_conformance, uploaded_by, uploaded_by_name
       ) values ($1,$2,1,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        randomUUID(),
        id,
        sample.file,
        sample.mime,
        sample.bytes.byteLength,
        sha,
        key,
        backend,
        extracted || sample.text,
        pdfa.status,
        pdfa.part,
        pdfa.conformance,
        ownerId,
        ownerName,
      ],
    );
    const search = buildSearchText([sample.title, sample.number, sample.tags, extracted || sample.text]);
    await sql("update documents set search_vector = to_tsvector('simple', $1) where id = $2", [search, id]);
  }

  const policy = await sql<{ id: string }>("select id from documents where document_number = 'IS-001'");
  if (policy[0]) {
    const bytes = samplePdf("information security policy IS-001 revision 2", true);
    const key = `documents/${policy[0].id}/v2/IS-001-v2.pdf`;
    const backend = await saveObject(key, bytes, "application/pdf");
    const extracted = await extractPdfText(bytes);
    await sql(
      `insert into document_versions (
         id, document_id, version_number, file_name, mime_type, byte_size, sha256, storage_key, storage_backend,
         extracted_text, pdfa_status, pdfa_part, pdfa_conformance, uploaded_by, uploaded_by_name, note
       ) values ($1,$2,2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        randomUUID(),
        policy[0].id,
        "IS-001-v2.pdf",
        "application/pdf",
        bytes.byteLength,
        sha256Hex(bytes),
        key,
        backend,
        extracted,
        "declared",
        "1",
        "B",
        ownerId,
        ownerName,
        "ปรับถ้อยคำฉบับที่ 2",
      ],
    );
    await sql("update documents set current_version = 2, updated_at = now() where id = $1", [policy[0].id]);
    await sql("update documents set search_vector = to_tsvector('simple', $1) where id = $2", [
      buildSearchText(["นโยบายความปลอดภัยสารสนเทศ", "IS-001", "ความปลอดภัย", extracted]),
      policy[0].id,
    ]);
  }

  await appendAudit({
    actor: ownerId ? { id: ownerId, email: "", name: ownerName, role: "admin" } : null,
    action: "seed",
    entityType: "system",
    detail: { documents: samples.length },
  });
}
