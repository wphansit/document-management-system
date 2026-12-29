import { updateFolder } from "../../../../src/lib/folders";
import { assertSameOrigin, handle, json, requireActor } from "../../../../src/lib/http";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const data = await updateFolder(actor, id, {
      name: typeof body.name === "string" ? body.name : undefined,
      accessMode: body.accessMode === "restricted" || body.accessMode === "open" ? body.accessMode : undefined,
      retentionDays: typeof body.retentionDays === "number" ? body.retentionDays : undefined,
      dispositionAction:
        body.dispositionAction === "destroy" || body.dispositionAction === "transfer" || body.dispositionAction === "review"
          ? body.dispositionAction
          : undefined,
    });
    return json({ data });
  });
}
