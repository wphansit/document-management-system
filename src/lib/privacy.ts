import { randomUUID } from "node:crypto";
import { appendAudit } from "./audit";
import { sql } from "./db";
import { AppError } from "./errors";
import { requireAdmin } from "./users";
import type { Actor } from "./types";

export async function exportMyData(actor: Actor) {
  const documents = await sql(
    `select id, title, document_number, owner_name, created_at from documents where owner_id = $1 order by created_at desc`,
    [actor.id],
  );
  const activity = await sql(
    `select action, entity_type, entity_id, created_at from audit_events where actor_id = $1 order by seq desc limit 200`,
    [actor.id],
  );
  await appendAudit({ actor, action: "privacy_export", entityType: "user", entityId: actor.id });
  return {
    profile: { email: actor.email, name: actor.name, role: actor.role },
    documents,
    activity,
  };
}

export async function createAccessRequest(actor: Actor, requestType: string, note: string) {
  if (!["access", "erasure", "withdraw_consent"].includes(requestType)) {
    throw new AppError(400, "invalid_request", "ประเภทคำขอไม่ถูกต้อง");
  }
  const id = randomUUID();
  await sql(
    "insert into access_requests (id, requester_id, request_type, note) values ($1, $2, $3, $4)",
    [id, actor.id, requestType, note.slice(0, 500)],
  );
  await appendAudit({ actor, action: "privacy_request", entityType: "access_request", entityId: id, detail: { requestType } });
  return { id };
}

export async function listAccessRequests(actor: Actor) {
  requireAdmin(actor);
  return sql(
    `select r.id, r.request_type, r.note, r.status, r.created_at, u.email, u.name
     from access_requests r join users u on u.id = r.requester_id
     order by r.created_at desc`,
  );
}

export async function recordBreach(actor: Actor, summary: string, severity: string) {
  requireAdmin(actor);
  if (!summary.trim()) throw new AppError(400, "invalid_summary", "ต้องระบุรายละเอียดเหตุ");
  if (!["low", "medium", "high"].includes(severity)) throw new AppError(400, "invalid_severity", "ระดับความรุนแรงไม่ถูกต้อง");
  const id = randomUUID();
  await sql(
    "insert into breach_events (id, reported_by, summary, severity) values ($1, $2, $3, $4)",
    [id, actor.id, summary.trim().slice(0, 1000), severity],
  );
  await appendAudit({ actor, action: "breach_log", entityType: "breach", entityId: id, detail: { severity } });
  return { id };
}

export async function listBreaches(actor: Actor) {
  requireAdmin(actor);
  return sql("select id, summary, severity, discovered_at, created_at from breach_events order by created_at desc");
}
