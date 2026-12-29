import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

process.env.DMS_FORCE_LOCAL = "1";
process.env.DMS_PGLITE = "memory";
process.env.NODE_ENV = "test";
process.env.DMS_FILES_DIR = mkdtempSync(path.join(tmpdir(), "dms-files-"));
delete process.env.DATABASE_URL;
delete process.env.VERCEL;
delete process.env.BLOB_READ_WRITE_TOKEN;
