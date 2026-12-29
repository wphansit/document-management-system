import { randomUUID } from "node:crypto";
import { ensureReady, resetForTests, sql } from "../src/lib/db";
import { hashPassword } from "../src/lib/users";
import type { Actor, Role } from "../src/lib/types";

export async function freshDb(): Promise<void> {
  await resetForTests();
  await ensureReady();
}

export async function actorByEmail(email: string): Promise<Actor> {
  const rows = await sql<{ id: string; email: string; name: string; role: Role }>(
    "select id, email, name, role from users where email = $1",
    [email],
  );
  const row = rows[0];
  if (!row) throw new Error(`missing ${email}`);
  return row;
}

export async function createUser(role: Role, email = `${role}-${randomUUID()}@example.test`): Promise<Actor> {
  const id = randomUUID();
  await sql(
    "insert into users (id, email, name, password_hash, role) values ($1, $2, $3, $4, $5)",
    [id, email, role, await hashPassword("password-password"), role],
  );
  return { id, email, name: role, role };
}

export async function folderId(name: string): Promise<string> {
  const rows = await sql<{ id: string }>("select id from folders where name = $1", [name]);
  if (!rows[0]) throw new Error(`missing folder ${name}`);
  return rows[0].id;
}
