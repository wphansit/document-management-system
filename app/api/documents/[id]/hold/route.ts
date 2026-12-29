import { setLegalHold } from "../../../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../../../src/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const body = (await request.json()) as { hold?: boolean; reason?: string };
    await setLegalHold(actor, id, Boolean(body.hold), String(body.reason ?? ""));
    return json({ data: { id, hold: Boolean(body.hold) } });
  });
}
