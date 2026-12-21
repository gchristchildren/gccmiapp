/**
 * Event descriptions are typed into a plain box in admin, so every line break matters.
 * These helpers turn that text into the post format (see richtext.ts) and into a short plain preview.
 */

/** A line typed in CAPITALS (e.g. "📌 1. COMPULSORY ENROLMENT") reads as a section heading. */
function isCapsHeading(line: string): boolean {
  const letters = line.replace(/[^A-Za-z]/g, "");
  return letters.length >= 6 && letters === letters.toUpperCase() && !line.includes("**");
}

/** Keeps each typed line on its own line; runs of "- " (or "1. ") lines become one list. */
export function eventTextToBlocks(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").map((l) => l.trim());
  const blocks: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(list.join("\n"));
    list = [];
  };
  for (const raw of lines) {
    if (!raw) {
      flush();
      continue;
    }
    // "•" and "* " bullets are shown the same as "- ".
    const line = raw.replace(/^[•*]\s+/, "- ");
    const kind = line.startsWith("- ") ? "ul" : /^\d+\.\s+/.test(line) ? "ol" : null;
    if (kind && (!list.length || (list[0].startsWith("- ") ? "ul" : "ol") === kind)) {
      list.push(line);
      continue;
    }
    flush();
    if (kind) list.push(line);
    else blocks.push(isCapsHeading(line) ? `### ${line}` : line);
  }
  flush();
  return blocks.join("\n\n");
}

/** Plain one-paragraph preview: formatting marks removed, links reduced to their text. */
export function eventTextPreview(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|\+\+|~~/g, "")
    .replace(/^\s*(?:[-•*]|#{2,3})\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

