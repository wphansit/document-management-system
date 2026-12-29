import { createFolder, listFolders } from "../../../src/lib/folders";
import { assertSameOrigin, handle, json, requireActor } from "../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const actor = await requireActor();
    return json({ data: await listFolders(actor) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const body = (await request.json()) as Record<string, unknown>;
    const data = await createFolder(actor, {
      name: String(body.name ?? ""),
      parentId: typeof body.parentId === "string" ? body.parentId : null,
      description: typeof body.description === "string" ? body.description : "",
      accessMode: body.accessMode === "restricted" ? "restricted" : "open",
      retentionDays: typeof body.retentionDays === "number" ? body.retentionDays : undefined,
      dispositionAction: body.dispositionAction === "destroy" || body.dispositionAction === "transfer" ? body.dispositionAction : "review",
    });
    return json({ data }, 201);
  });
}
