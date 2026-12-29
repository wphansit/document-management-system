import { createDocument, listDocuments } from "../../../src/lib/documents";
import { assertSameOrigin, handle, json, requireActor } from "../../../src/lib/http";
import { AppError } from "../../../src/lib/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handle(async () => {
    const actor = await requireActor();
    const url = new URL(request.url);
    const data = await listDocuments(actor, {
      q: url.searchParams.get("q") ?? "",
      folderId: url.searchParams.get("folderId") ?? "",
      tag: url.searchParams.get("tag") ?? "",
      type: url.searchParams.get("type") ?? "",
      sort: url.searchParams.get("sort") ?? "",
      order: url.searchParams.get("order") ?? "",
      pii: url.searchParams.get("pii") ?? "",
    });
    return json({ data });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new AppError(400, "missing_file", "ต้องแนบไฟล์");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const created = await createDocument(actor, {
      title: String(form.get("title") ?? ""),
      description: String(form.get("description") ?? ""),
      folderId: String(form.get("folderId") ?? ""),
      tags: String(form.get("tags") ?? ""),
      documentNumber: String(form.get("documentNumber") ?? ""),
      effectiveDate: String(form.get("effectiveDate") ?? ""),
      ownerName: String(form.get("ownerName") ?? ""),
      containsPii: String(form.get("containsPii") ?? "") === "true",
      piiCategories: String(form.get("piiCategories") ?? ""),
      sourceName: String(form.get("sourceName") ?? ""),
      fileName: file.name,
      bytes,
    });
    return json({ data: created }, 201);
  });
}
