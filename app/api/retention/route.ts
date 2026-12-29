import { decideDisposition, listDueDispositions } from "../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const actor = await requireActor();
    return json({ data: await listDueDispositions(actor) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const body = (await request.json()) as { id?: string; decision?: "retain" | "destroy" | "transfer"; note?: string };
    await decideDisposition(actor, String(body.id ?? ""), body.decision ?? "retain", String(body.note ?? ""));
    return json({ data: { id: body.id } });
  });
}
