/** Estimate reading time from plain text (words per minute). */
export function estimateReadingMinutes(text: string, wpm = 200): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wpm));
}

/** Strip TipTap JSON to plain text for reading time. */
export function plainTextFromTiptapJson(json: string): string {
  try {
    const doc = JSON.parse(json) as { type?: string; content?: unknown[] };
    return extractText(doc);
  } catch {
    return "";
  }
}

function extractText(node: unknown): string {
  if (node === null || node === undefined) return "";
  if (typeof node === "string") return node;
  if (typeof node !== "object") return "";
  const o = node as Record<string, unknown>;
  if (typeof o.text === "string") return o.text;
  const parts: string[] = [];
  if (Array.isArray(o.content)) {
    for (const c of o.content) parts.push(extractText(c));
  }
  return parts.join(" ");
}
