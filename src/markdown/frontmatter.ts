import * as yaml from 'js-yaml';

export interface FrontmatterResult {
  data: Record<string, unknown>;
  raw: string;
  startIndex: number;
  endIndex: number;
}

const FRONTMATTER_REGEX = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

/**
 * Parses YAML front matter at the beginning of a Markdown document.
 */
export function parseFrontmatter(text: string): FrontmatterResult | null {
  const match = FRONTMATTER_REGEX.exec(text);
  if (!match) {
    return null;
  }

  try {
    const parsed = yaml.load(match[1]);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return {
        data: parsed as Record<string, unknown>,
        raw: match[1],
        startIndex: 0,
        endIndex: match[0].length,
      };
    }
  } catch {
    // Invalid YAML front matter
  }
  return null;
}

/**
 * Returns true if the document has YAML front matter with `marp: true`.
 */
export function isMarpDocument(text: string): boolean {
  const fm = parseFrontmatter(text);
  return fm?.data?.marp === true;
}

/**
 * Toggles `marp: true` / `marp: false` in the document's YAML front matter,
 * or prepends front matter with `marp: true` if none exists.
 */
export function toggleMarpFrontmatter(text: string): string {
  const fm = parseFrontmatter(text);
  if (!fm) {
    const eol = text.includes('\r\n') ? '\r\n' : '\n';
    return `---${eol}marp: true${eol}---${eol}${eol}${text}`;
  }

  const nextValue = fm.data.marp === true ? false : true;
  const updatedData = { ...fm.data, marp: nextValue };
  const dumped = yaml.dump(updatedData, { lineWidth: -1 }).trimEnd();
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const rest = text.slice(fm.endIndex);
  return `---${eol}${dumped}${eol}---${eol}${rest}`;
}
