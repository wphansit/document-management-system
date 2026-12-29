export async function extractPdfText(bytes: Uint8Array): Promise<string> {
  try {
    const { extractText, getDocumentProxy } = await import("unpdf");
    // unpdf transfers the input buffer to its worker, which detaches the original bytes.
    const pdf = await getDocumentProxy(bytes.slice());
    const result = await extractText(pdf, { mergePages: true });
    const text = Array.isArray(result.text) ? result.text.join("\n") : String(result.text ?? "");
    return text.slice(0, 100_000);
  } catch {
    return "";
  }
}

export function buildSearchText(parts: Array<string | string[] | null | undefined>): string {
  return parts
    .flatMap((part) => (Array.isArray(part) ? part : [part ?? ""]))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100_000);
}
