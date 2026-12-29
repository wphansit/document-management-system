import { randomUUID } from "node:crypto";
import { assertCanEdit, assertCanView, canViewFolder, getFolder } from "./access";
import { appendAudit } from "./audit";
import { sql } from "./db";
import { AppError } from "./errors";
import { requireAdmin, requireEditor } from "./users";
import type { AccessMode, Actor, DispositionAction, Folder } from "./types";

export async function listFolders(actor: Actor): Promise<Folder[]> {
  const folders = await sql<Folder>(
    `select id, parent_id, name, description, access_mode, retention_days, disposition_action
     from folders order by name asc`,
  );
  const visible: Folder[] = [];
  for (const folder of folders) {
    if (await canViewFolder(actor, folder)) visible.push(folder);
  }
  return visible;
}

export async function createFolder(
  actor: Actor,
  input: {
    name: string;
    parentId?: string | null;
    description?: string;
    accessMode?: AccessMode;
    retentionDays?: number;
    dispositionAction?: DispositionAction;
  },
): Promise<Folder> {
  requireEditor(actor);
  const name = input.name.trim();
  if (name.length < 1 || name.length > 80) throw new AppError(400, "invalid_name", "ชื่อโฟลเดอร์ไม่ถูกต้อง");
  if (input.parentId) await assertCanEdit(actor, input.parentId);
  const accessMode = input.accessMode ?? "open";
  if (accessMode === "restricted" && actor.role !== "admin") {
    throw new AppError(403, "forbidden", "เฉพาะผู้ดูแลที่ตั้งโฟลเดอร์แบบจำกัดได้");
  }
  const retentionDays = input.retentionDays ?? 365;
  if (!Number.isInteger(retentionDays) || retentionDays < 1 || retentionDays > 36500) {
    throw new AppError(400, "invalid_retention", "ระยะเก็บรักษาไม่ถูกต้อง");
  }
  const id = randomUUID();
  await sql(
    `insert into folders (id, parent_id, name, description, access_mode, retention_days, disposition_action, created_by)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      input.parentId ?? null,
      name,
      (input.description ?? "").slice(0, 500),
      accessMode,
      retentionDays,
      input.dispositionAction ?? "review",
      actor.id,
    ],
  );
  await appendAudit({ actor, action: "folder_create", entityType: "folder", entityId: id, detail: { name, accessMode } });
  return getFolder(id);
}

export async function updateFolder(
  actor: Actor,
  id: string,
  input: {
    name?: string;
    accessMode?: AccessMode;
    retentionDays?: number;
    dispositionAction?: DispositionAction;
  },
): Promise<Folder> {
  requireAdmin(actor);
  const folder = await getFolder(id);
  const name = input.name?.trim() || folder.name;
  const retentionDays = input.retentionDays ?? folder.retention_days;
  if (!Number.isInteger(retentionDays) || retentionDays < 1) {
    throw new AppError(400, "invalid_retention", "ระยะเก็บรักษาไม่ถูกต้อง");
  }
  await sql(
    `update folders
     set name = $1, access_mode = $2, retention_days = $3, disposition_action = $4, updated_at = now()
     where id = $5`,
    [name, input.accessMode ?? folder.access_mode, retentionDays, input.dispositionAction ?? folder.disposition_action, id],
  );
  await appendAudit({ actor, action: "folder_update", entityType: "folder", entityId: id, detail: input });
  return getFolder(id);
}

export async function replaceGrants(
  actor: Actor,
  folderId: string,
  grants: Array<{ userId: string; permission: "view" | "edit" }>,
): Promise<void> {
  requireAdmin(actor);
  await getFolder(folderId);
  await sql("delete from folder_grants where folder_id = $1", [folderId]);
  for (const grant of grants) {
    if (grant.permission !== "view" && grant.permission !== "edit") {
      throw new AppError(400, "invalid_grant", "สิทธิ์โฟลเดอร์ไม่ถูกต้อง");
    }
    await sql("insert into folder_grants (folder_id, user_id, permission) values ($1, $2, $3)", [
      folderId,
      grant.userId,
      grant.permission,
    ]);
  }
  await appendAudit({ actor, action: "grant_change", entityType: "folder", entityId: folderId, detail: { count: grants.length } });
}

export async function listGrants(actor: Actor, folderId: string) {
  requireAdmin(actor);
  await assertCanView(actor, folderId);
  return sql<{ user_id: string; permission: string; email: string; name: string }>(
    `select g.user_id, g.permission, u.email, u.name
     from folder_grants g join users u on u.id = g.user_id
     where g.folder_id = $1`,
    [folderId],
  );
}
