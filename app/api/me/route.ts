import { handle, json, requireActor } from "../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const actor = await requireActor();
    return json({ data: { name: actor.name, email: actor.email, role: actor.role } });
  });
}
