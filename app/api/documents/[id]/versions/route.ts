import { addVersion } from "../../../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../../../src/lib/http";
import { AppError } from "../../../../../src/lib/errors";

export const runtime = "nodejs";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new AppError(400, "missing_file", "ต้องแนบไฟล์");
    const data = await addVersion(actor, id, file.name, new Uint8Array(await file.arrayBuffer()), String(form.get("note") ?? ""));
    return json({ data }, 201);
  });
}
