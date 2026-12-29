import { hashAuditEntry } from "./crypto";
import { sql, type Sql, withTransaction } from "./db";
import { MIN_AUDIT_RETENTION_DAYS, type Actor } from "./types";

export type AuditInput = {
  actor: Actor | null;
  action: string;
  entityType: string;
  entityId?: string;
  detail?: Record<string, unknown>;
};

export function auditRetentionPolicy() {
  return { minDays: MIN_AUDIT_RETENTION_DAYS, purgeEnabled: false };
}

export async function appendAudit(input: AuditInput, q?: Sql): Promise<void> {
  const run = async (query: Sql) => {
    await query("select last_hash from audit_chain where id = 1 for update");
    const head = await query<{ last_hash: string }>("select last_hash from audit_chain where id = 1");
    const prevHash = head[0]?.last_hash ?? "GENESIS";
    const createdAt = new Date().toISOString();
    const detail = stableJson(input.detail ?? {});
    const entryHash = hashAuditEntry({
      prevHash,
      actorId: input.actor?.id ?? "",
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? "",
      createdAt,
      detail,
    });
    await query(
      `insert into audit_events
        (actor_id, actor_name, action, entity_type, entity_id, detail, created_at, prev_hash, entry_hash)
       values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8, $9)`,
      [
        input.actor?.id ?? null,
        input.actor?.name ?? "system",
        input.action,
        input.entityType,
        input.entityId ?? "",
        detail,
        createdAt,
        prevHash,
        entryHash,
      ],
    );
    await query("update audit_chain set last_hash = $1 where id = 1", [entryHash]);
  };

  if (q) {
    await run(q);
    return;
  }
  await withTransaction(run);
}

export async function listAudit(limit = 100) {
  return sql<{
    seq: string;
    actor_name: string;
    action: string;
    entity_type: string;
    entity_id: string;
    detail: Record<string, unknown>;
    created_at: string;
    prev_hash: string;
    entry_hash: string;
  }>(
    `select seq, actor_name, action, entity_type, entity_id, detail, created_at, prev_hash, entry_hash
     from audit_events
     order by seq desc
     limit $1`,
    [Math.min(Math.max(limit, 1), 200)],
  );
}

export async function verifyAuditChain(): Promise<{ ok: boolean; checked: number }> {
  const rows = await sql<{
    actor_id: string | null;
    action: string;
    entity_type: string;
    entity_id: string;
    detail: unknown;
    created_at: string | Date;
    prev_hash: string;
    entry_hash: string;
  }>(
    `select actor_id, action, entity_type, entity_id, detail, created_at, prev_hash, entry_hash
     from audit_events order by seq asc`,
  );
  let prev = "GENESIS";
  for (const row of rows) {
    const createdAt = new Date(row.created_at).toISOString();
    const detail = typeof row.detail === "string" ? row.detail : stableJson((row.detail ?? {}) as Record<string, unknown>);
    const expected = hashAuditEntry({
      prevHash: prev,
      actorId: row.actor_id ?? "",
      action: row.action,
      entityType: row.entity_type,
      entityId: row.entity_id,
      createdAt,
      detail,
    });
    if (row.prev_hash !== prev || row.entry_hash !== expected) {
      return { ok: false, checked: rows.length };
    }
    prev = row.entry_hash;
  }
  return { ok: true, checked: rows.length };
}

function stableJson(value: Record<string, unknown>): string {
  return JSON.stringify(sortValue(value));
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, item]) => [key, sortValue(item)]),
    );
  }
  return value;
}
