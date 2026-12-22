/**
 * Event descriptions are typed into a plain box in admin, so every line break matters.
 * These helpers turn that text into the post format (see richtext.ts) and into a short plain preview.
 */

/** A line typed in CAPITALS (e.g. "📌 1. COMPULSORY ENROLMENT") reads as a section heading. */
function isCapsHeading(line: string): boolean {
  const letters = line.replace(/[^A-Za-z]/g, "");
  return letters.length >= 6 && letters === letters.toUpperCase() && !line.includes("**");
}

/** WhatsApp-style *bold* (one star each side) becomes **bold**. */
const whatsappBold = (line: string) => line.replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![*\w])/g, "$1**$2**");

/**
 * A short line on its own, with no full stop, colon or comma, that comes before a longer paragraph
 * (e.g. "A Call for Partnership") reads as a subheading, like in a blog post.
 */
function isTitleLine(line: string, next: string | undefined): boolean {
  if (!next || next.startsWith("- ") || /^\d+\.\s/.test(next)) return false;
  const plain = line.replace(/\*\*/g, "");
  return (
    plain.length <= 60 &&
    plain.split(/\s+/).length <= 9 &&
    /^[\p{L}\p{Extended_Pictographic}]/u.test(plain) &&
    !/[.,;:!?…"”)]$/.test(plain) &&
    !/[:@]|https?:/.test(plain) &&
    next.length > plain.length
  );
}

/**
 * Emojis are left out when a post is shown (the owner felt they made posts look childish). The saved text is
 * untouched. Keycaps like "1️⃣" become "1."; ©, ® and ™ are kept.
 */
export function stripEmoji(line: string): string {
  return line
    .replace(/(\d)️?⃣/gu, "$1.")
    .replace(/(?![©®™])[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍⃣]/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

/** Keeps each typed line on its own line; runs of "- " (or "1. ") lines become one list. */
export function eventTextToBlocks(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").map(stripEmoji);
  const blocks: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(list.join("\n"));
    list = [];
  };
  lines.forEach((raw, idx) => {
    if (!raw) {
      flush();
      return;
    }
    // "•" and "* " bullets are shown the same as "- ".
    const line = whatsappBold(raw.replace(/^[•*]\s+/, "- "));
    // A numbered line in CAPITALS ("1. COMPULSORY ENROLMENT") is a section heading, not a list item.
    if (!line.startsWith("- ") && isCapsHeading(line)) {
      flush();
      blocks.push(`### ${line.replace(/^\*\*(.*)\*\*$/, "$1")}`);
      return;
    }
    const kind = line.startsWith("- ") ? "ul" : /^\d+\.\s+/.test(line) ? "ol" : null;
    if (kind && (!list.length || (list[0].startsWith("- ") ? "ul" : "ol") === kind)) {
      list.push(line);
      return;
    }
    flush();
    const next = lines.slice(idx + 1).find(Boolean);
    if (kind) list.push(line);
    else blocks.push(isCapsHeading(line) || isTitleLine(line, next) ? `### ${line.replace(/^\*\*(.*)\*\*$/, "$1")}` : line);
  });
  flush();
  return blocks.join("\n\n");
}

/** Plain one-paragraph preview: formatting marks removed, links reduced to their text. */
export function eventTextPreview(text: string): string {
  return text
    .split("\n")
    .map(stripEmoji)
    .join("\n")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|\+\+|~~/g, "")
    .replace(/(^|[\s(])[*_](\S[^*_\n]*?\S|\S)[*_](?=[\s.,!?:;)'’]|$)/gm, "$1$2")
    .replace(/^\s*(?:[-•*]|#{2,3})\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

