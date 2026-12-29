import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const stalePaths = [
  "docs/01-bos.md",
  "docs/02-prd.md",
  "docs/03-requirements.md",
  "docs/04-architecture.md",
  "docs/05-design.md",
  "docs/06-tasks.md",
  "docs/07-test-cases.md",
  "docs/compliance.md",
  "docs/DEMO_LOGIN.md",
  "docs/guidelines/GUARDRAIL.md",
];

describe("documentation links", () => {
  it("resolves every relative markdown link", () => {
    const files = markdownFiles(root).filter((file) => !file.includes(`${path.sep}node_modules${path.sep}`));
    const broken: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const href of linksIn(text)) {
        if (isExternal(href) || href.startsWith("/")) continue;
        const [target, hash] = href.split("#");
        const resolved = target ? path.resolve(path.dirname(file), target) : file;
        if (!exists(resolved)) {
          broken.push(`${path.relative(root, file)} -> ${href}`);
          continue;
        }
        if (hash && resolved.endsWith(".md") && !hasHeading(resolved, hash)) {
          broken.push(`${path.relative(root, file)} -> ${href} (missing heading)`);
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("does not keep the old document paths", () => {
    const files = [
      ...markdownFiles(path.join(root, "docs")),
      path.join(root, "README.md"),
      path.join(root, "AGENTS.md"),
      ...sourceFiles(path.join(root, "app")),
      ...sourceFiles(path.join(root, "src")),
    ];
    const hits: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, "utf8");
      for (const stale of stalePaths) {
        if (text.includes(stale)) hits.push(`${path.relative(root, file)} contains ${stale}`);
      }
    }
    expect(hits).toEqual([]);
  });
});

function linksIn(text: string): string[] {
  const links: string[] = [];
  const pattern = /\[[^\]]*]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const match of text.matchAll(pattern)) links.push(match[1]);
  return links;
}

function isExternal(href: string): boolean {
  return /^(https?:|mailto:|tel:)/i.test(href);
}

function exists(file: string): boolean {
  try {
    return statSync(file).isFile() || statSync(file).isDirectory();
  } catch {
    return false;
  }
}

function hasHeading(file: string, hash: string): boolean {
  const wanted = decodeURIComponent(hash).toLowerCase();
  return readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => line.startsWith("#"))
    .some((line) => slug(line.replace(/^#+\s*/, "")) === wanted);
}

function slug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}

function markdownFiles(dir: string): string[] {
  return walk(dir, (file) => file.endsWith(".md"));
}

function sourceFiles(dir: string): string[] {
  return walk(dir, (file) => file.endsWith(".ts") || file.endsWith(".tsx"));
}

function walk(dir: string, keep: (file: string) => boolean): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...walk(full, keep));
    else if (keep(full)) found.push(full);
  }
  return found;
}
