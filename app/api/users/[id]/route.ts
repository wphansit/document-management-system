import { assertSameOrigin, handle, json, requireActor } from "../../../../src/lib/http";
import { changeRole } from "../../../../src/lib/users";
import type { Role } from "../../../../src/lib/types";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const body = (await request.json()) as { role?: Role };
    return json({ data: await changeRole(actor, id, body.role ?? "viewer") });
  });
}
