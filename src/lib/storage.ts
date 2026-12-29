import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put, del } from "@vercel/blob";
import type { StorageBackend } from "./types";

export function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.VERCEL && process.env.BLOB_STORE_ID));
}

export async function saveObject(key: string, bytes: Uint8Array, contentType: string): Promise<StorageBackend> {
  assertSafeKey(key);
  if (blobConfigured()) {
    await put(key, Buffer.from(bytes), {
      access: "private",
      contentType,
      addRandomSuffix: false,
    });
    return "blob";
  }
  const filePath = localPath(key);
  await mkdir(/* turbopackIgnore: true */ path.dirname(filePath), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ filePath, Buffer.from(bytes));
  return "local";
}

export async function readObject(key: string, backend: StorageBackend): Promise<Uint8Array> {
  assertSafeKey(key);
  if (backend === "blob") {
    const result = await get(key, { access: "private", useCache: false });
    if (!result || result.statusCode !== 200 || !result.stream) {
      throw new Error("blob_missing");
    }
    const buffer = Buffer.from(await new Response(result.stream).arrayBuffer());
    return new Uint8Array(buffer);
  }
  return new Uint8Array(await readFile(/* turbopackIgnore: true */ localPath(key)));
}

export async function deleteObject(key: string, backend: StorageBackend): Promise<void> {
  assertSafeKey(key);
  if (backend === "blob") {
    await del(key).catch(() => undefined);
    return;
  }
  await unlink(/* turbopackIgnore: true */ localPath(key)).catch(() => undefined);
}

function localRoot(): string {
  const configured = process.env.DMS_FILES_DIR;
  if (configured) return path.resolve(/* turbopackIgnore: true */ configured);
  return path.join(/* turbopackIgnore: true */ process.cwd(), ".data", "files");
}

function localPath(key: string): string {
  const resolved = path.resolve(localRoot(), key);
  if (!resolved.startsWith(localRoot() + path.sep) && resolved !== localRoot()) {
    throw new Error("unsafe_storage_key");
  }
  return resolved;
}

function assertSafeKey(key: string): void {
  if (!key || key.includes("..") || key.startsWith("/") || key.includes("\\")) {
    throw new Error("unsafe_storage_key");
  }
}
