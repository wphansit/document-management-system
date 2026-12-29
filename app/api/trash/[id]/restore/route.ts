import { restoreDocument } from "../../../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../../../src/lib/http";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    await restoreDocument(actor, id);
    return json({ data: { id } });
  });
}
