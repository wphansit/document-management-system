import { listGrants, replaceGrants } from "../../../../../src/lib/folders";
import { assertSameOrigin, handle, json, requireActor } from "../../../../../src/lib/http";

export const runtime = "nodejs";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const actor = await requireActor();
    const { id } = await context.params;
    return json({ data: await listGrants(actor, id) });
  });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const body = (await request.json()) as { grants?: Array<{ userId: string; permission: "view" | "edit" }> };
    await replaceGrants(actor, id, body.grants ?? []);
    return json({ data: { id } });
  });
}
