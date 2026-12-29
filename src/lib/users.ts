import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { appendAudit } from "./audit";
import { sql } from "./db";
import { AppError } from "./errors";
import type { Actor, Role } from "./types";

type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string | null;
  role: Role;
};

export function toActor(row: UserRow): Actor {
  return { id: row.id, email: row.email, name: row.name, role: row.role };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const rows = await sql<UserRow>("select id, email, name, password_hash, role from users where lower(email) = lower($1)", [
    email.trim(),
  ]);
  return rows[0] ?? null;
}

export async function findUserById(id: string): Promise<UserRow | null> {
  const rows = await sql<UserRow>("select id, email, name, password_hash, role from users where id = $1", [id]);
  return rows[0] ?? null;
}

export async function verifyPassword(email: string, password: string): Promise<Actor | null> {
  const user = await findUserByEmail(email);
  if (!user?.password_hash) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  return ok ? toActor(user) : null;
}

export async function ensureOAuthUser(email: string, name: string): Promise<Actor> {
  const existing = await findUserByEmail(email);
  if (existing) return toActor(existing);
  const role = (await adminCount()) === 0 ? "admin" : "viewer";
  const id = randomUUID();
  await sql(
    `insert into users (id, email, name, role) values ($1, $2, $3, $4)`,
    [id, email.trim().toLowerCase(), name || email, role],
  );
  const created = await findUserById(id);
  if (!created) throw new AppError(500, "user_create_failed", "สร้างผู้ใช้ไม่สำเร็จ");
  await appendAudit({ actor: toActor(created), action: "login", entityType: "user", entityId: id, detail: { provider: "google" } });
  return toActor(created);
}

export async function listUsers(actor: Actor) {
  requireAdmin(actor);
  return sql<{ id: string; email: string; name: string; role: Role; created_at: string }>(
    "select id, email, name, role, created_at from users order by created_at asc",
  );
}

export async function changeRole(actor: Actor, userId: string, role: Role) {
  requireAdmin(actor);
  if (!["admin", "editor", "viewer"].includes(role)) {
    throw new AppError(400, "invalid_role", "บทบาทไม่ถูกต้อง");
  }
  const target = await findUserById(userId);
  if (!target) throw new AppError(404, "not_found", "ไม่พบผู้ใช้");
  if (target.role === "admin" && role !== "admin" && (await adminCount()) <= 1) {
    throw new AppError(400, "last_admin", "ต้องเหลือผู้ดูแลอย่างน้อยหนึ่งคน");
  }
  await sql("update users set role = $1, updated_at = now() where id = $2", [role, userId]);
  await appendAudit({
    actor,
    action: "role_change",
    entityType: "user",
    entityId: userId,
    detail: { from: target.role, to: role },
  });
  return { id: userId, role };
}

export function requireAdmin(actor: Actor): void {
  if (actor.role !== "admin") {
    throw new AppError(403, "forbidden", "ต้องเป็นผู้ดูแลระบบ");
  }
}

export function requireEditor(actor: Actor): void {
  if (actor.role !== "admin" && actor.role !== "editor") {
    throw new AppError(403, "forbidden", "บทบาทนี้แก้ไขเอกสารไม่ได้");
  }
}

async function adminCount(): Promise<number> {
  const rows = await sql<{ count: string }>("select count(*)::text as count from users where role = 'admin'");
  return Number(rows[0]?.count ?? 0);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}
