import { sql } from "./db";
import { AppError } from "./errors";
import type { Actor, Folder } from "./types";

export async function getFolder(id: string): Promise<Folder> {
  const rows = await sql<Folder>(
    `select id, parent_id, name, description, access_mode, retention_days, disposition_action
     from folders where id = $1`,
    [id],
  );
  if (!rows[0]) throw new AppError(404, "not_found", "ไม่พบโฟลเดอร์");
  return rows[0];
}

export async function canViewFolder(actor: Actor, folder: Folder): Promise<boolean> {
  if (actor.role === "admin") return true;
  if (folder.access_mode === "open") return true;
  const grant = await grantFor(actor.id, folder.id);
  return grant === "view" || grant === "edit";
}

export async function canEditFolder(actor: Actor, folder: Folder): Promise<boolean> {
  if (actor.role === "admin") return true;
  if (actor.role !== "editor") return false;
  if (folder.access_mode === "open") return true;
  return (await grantFor(actor.id, folder.id)) === "edit";
}

export async function assertCanView(actor: Actor, folderId: string): Promise<Folder> {
  const folder = await getFolder(folderId);
  if (!(await canViewFolder(actor, folder))) {
    throw new AppError(403, "forbidden", "ไม่มีสิทธิ์ดูโฟลเดอร์นี้");
  }
  return folder;
}

export async function assertCanEdit(actor: Actor, folderId: string): Promise<Folder> {
  const folder = await getFolder(folderId);
  if (!(await canEditFolder(actor, folder))) {
    throw new AppError(403, "forbidden", "ไม่มีสิทธิ์แก้ไขโฟลเดอร์นี้");
  }
  return folder;
}

export async function visibleFolderIds(actor: Actor): Promise<string[]> {
  const folders = await sql<Folder>(
    "select id, parent_id, name, description, access_mode, retention_days, disposition_action from folders",
  );
  const visible: string[] = [];
  for (const folder of folders) {
    if (await canViewFolder(actor, folder)) visible.push(folder.id);
  }
  return visible;
}

async function grantFor(userId: string, folderId: string): Promise<string | null> {
  const rows = await sql<{ permission: string }>(
    "select permission from folder_grants where folder_id = $1 and user_id = $2",
    [folderId, userId],
  );
  return rows[0]?.permission ?? null;
}
