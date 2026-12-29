import { readDocumentFile } from "../../../../../src/lib/documents";
import { contentDisposition, handle, requireActor } from "../../../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const actor = await requireActor();
    const { id } = await context.params;
    const url = new URL(request.url);
    const version = url.searchParams.get("version");
    const file = await readDocumentFile(actor, id, version ? Number(version) : undefined, url.searchParams.get("download") === "1");
    return new Response(Buffer.from(file.bytes), {
      headers: {
        "content-type": file.mime,
        "content-disposition": contentDisposition(file.fileName, file.inline),
        "x-content-type-options": "nosniff",
        "cache-control": "private, no-store",
      },
    });
  });
}
