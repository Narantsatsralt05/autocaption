export interface ByteRange {
  offset: number;
  length: number;
}

/**
 * Parses a single-range `Range: bytes=...` header against an object size.
 * Returns null when there is no usable header, "invalid" when it cannot be satisfied.
 */
export function parseRange(header: string | undefined, size: number): ByteRange | null | "invalid" {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null; // multi-range or unknown unit: fall back to the full body
  const [, startText, endText] = match;

  if (startText === "") {
    const suffix = Number(endText);
    if (!suffix) return "invalid";
    const length = Math.min(suffix, size);
    return { offset: size - length, length };
  }

  const start = Number(startText);
  if (start >= size) return "invalid";
  const end = endText === "" ? size - 1 : Math.min(Number(endText), size - 1);
  if (end < start) return "invalid";
  return { offset: start, length: end - start + 1 };
}
