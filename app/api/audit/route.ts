import { listAudit, verifyAuditChain } from "../../../src/lib/audit";
import { handle, json, requireActor } from "../../../src/lib/http";
import { requireAdmin } from "../../../src/lib/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const actor = await requireActor();
    requireAdmin(actor);
    return json({ data: await listAudit(100), chain: await verifyAuditChain() });
  });
}
