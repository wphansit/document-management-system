import { handle, json, requireActor } from "../../../src/lib/http";
import { listUsers } from "../../../src/lib/users";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const actor = await requireActor();
    return json({ data: await listUsers(actor) });
  });
}
