import { auth } from "../../auth";
import { ensureReady } from "./db";
import { AppError, isAppError } from "./errors";
import { findUserById, toActor } from "./users";
import type { Actor } from "./types";

export function json(data: unknown, status = 200): Response {
  return Response.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export async function requireActor(): Promise<Actor> {
  await ensureReady();
  const session = await auth();
  if (!session?.user?.id) throw new AppError(401, "unauthorized", "กรุณาเข้าสู่ระบบ");
  const user = await findUserById(session.user.id);
  if (!user) throw new AppError(401, "unauthorized", "กรุณาเข้าสู่ระบบ");
  return toActor(user);
}

export function assertSameOrigin(request: Request): void {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    throw new AppError(403, "csrf", "คำขอข้ามแหล่งที่มาถูกปฏิเสธ");
  }
  const origin = request.headers.get("origin");
  if (!origin) return;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return;
  const originHost = new URL(origin).host;
  if (originHost !== host) throw new AppError(403, "csrf", "คำขอข้ามแหล่งที่มาถูกปฏิเสธ");
}

export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try {
    return await fn();
  } catch (error) {
    if (isAppError(error)) {
      return json({ error: { code: error.code, message: error.message } }, error.status);
    }
    console.error("request_failed", error instanceof Error ? error.message : "unknown");
    return json({ error: { code: "internal", message: "เกิดข้อผิดพลาดภายในระบบ" } }, 500);
  }
}

export function contentDisposition(fileName: string, inline: boolean): string {
  const fallback = fileName.replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
  const encoded = encodeURIComponent(fileName);
  return `${inline ? "inline" : "attachment"}; filename="${fallback}"; filename*=UTF-8''${encoded}`;
}
