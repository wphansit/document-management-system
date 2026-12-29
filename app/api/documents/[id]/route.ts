import { getDocument, softDelete, updateMetadata } from "../../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const actor = await requireActor();
    const { id } = await context.params;
    return json({ data: await getDocument(actor, id) });
  });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const data = await updateMetadata(actor, id, {
      title: typeof body.title === "string" ? body.title : undefined,
      description: typeof body.description === "string" ? body.description : undefined,
      tags: typeof body.tags === "string" ? body.tags : undefined,
      effectiveDate: typeof body.effectiveDate === "string" ? body.effectiveDate : undefined,
      containsPii: typeof body.containsPii === "boolean" ? body.containsPii : undefined,
      piiCategories: typeof body.piiCategories === "string" ? body.piiCategories : undefined,
    });
    return json({ data });
  });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const { id } = await context.params;
    await softDelete(actor, id);
    return json({ data: { id } });
  });
}
