import { createAccessRequest, exportMyData, listAccessRequests, listBreaches, recordBreach } from "../../../src/lib/privacy";
import { assertSameOrigin, handle, json, requireActor } from "../../../src/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handle(async () => {
    const actor = await requireActor();
    const url = new URL(request.url);
    if (url.searchParams.get("admin") === "1") {
      return json({ requests: await listAccessRequests(actor), breaches: await listBreaches(actor) });
    }
    return json({ data: await exportMyData(actor) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    assertSameOrigin(request);
    const actor = await requireActor();
    const body = (await request.json()) as { kind?: string; requestType?: string; note?: string; summary?: string; severity?: string };
    if (body.kind === "breach") {
      return json({ data: await recordBreach(actor, String(body.summary ?? ""), String(body.severity ?? "medium")) }, 201);
    }
    return json({ data: await createAccessRequest(actor, String(body.requestType ?? "access"), String(body.note ?? "")) }, 201);
  });
}
