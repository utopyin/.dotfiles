import {
  closeSync,
  existsSync,
  openSync,
  readFileSync,
  readSync,
} from "node:fs";
import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

/**
 * Search record for one icon. The SVG body is not kept in memory: Raycast caps
 * the extension heap at 100 MB and the core/ui catalogs are ~25 MB each, so we
 * remember where the icon's JSON object sits in icons.json and read it lazily.
 */
export type NucleoIcon = {
  key: string;
  family: string;
  id: string;
  label: string;
  fill: string;
  size: string;
  tags: string[];
  sets: string[];
  component: string | undefined;
  componentPath: string | undefined;
  file: string;
  offset: number;
  length: number;
};

type RawIcon = {
  id: string;
  label: string;
  svg?: string;
  fills?: string[];
  sizes?: string[];
  tags?: (string | null)[];
  component?: string;
  componentPath?: string;
};

export function resolveRoot(raw: string | undefined): string {
  const value = raw?.trim() || "~/.nucleo/skills";
  return resolve(
    value.startsWith("~") ? join(homedir(), value.slice(1)) : value,
  );
}

export function installedFamilies(root: string): string[] {
  const manifestPath = join(root, "manifest.json");
  if (!existsSync(manifestPath)) {
    return [];
  }
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as {
    families?: string[];
  };
  return (manifest.families ?? []).filter((family) =>
    existsSync(join(root, family, "icons.json")),
  );
}

// ---------------------------------------------------------------------------
// Byte-level JSON scanning. Buffers live outside the V8 heap, so we can walk a
// 25 MB catalog and only JSON.parse one small icon object at a time.

const QUOTE = 0x22;
const BACKSLASH = 0x5c;
const OPEN_BRACE = 0x7b;
const CLOSE_BRACE = 0x7d;
const OPEN_BRACKET = 0x5b;
const CLOSE_BRACKET = 0x5d;
const COMMA = 0x2c;
const COLON = 0x3a;

function skipWhitespace(buf: Buffer, i: number): number {
  while (i < buf.length && buf[i]! <= 0x20) i++;
  return i;
}

/** `i` points at an opening quote; returns the index after the closing quote. */
function skipString(buf: Buffer, i: number): number {
  i++;
  while (i < buf.length) {
    const byte = buf[i]!;
    if (byte === BACKSLASH) i += 2;
    else if (byte === QUOTE) return i + 1;
    else i++;
  }
  throw new Error("Unterminated string in icons.json");
}

/** Returns the index just past the JSON value starting at `i`. */
function skipValue(buf: Buffer, i: number): number {
  const first = buf[i];
  if (first === QUOTE) return skipString(buf, i);
  if (first === OPEN_BRACE || first === OPEN_BRACKET) {
    let depth = 0;
    while (i < buf.length) {
      const byte = buf[i]!;
      if (byte === QUOTE) {
        i = skipString(buf, i);
        continue;
      }
      if (byte === OPEN_BRACE || byte === OPEN_BRACKET) depth++;
      else if (byte === CLOSE_BRACE || byte === CLOSE_BRACKET) {
        depth--;
        if (depth === 0) return i + 1;
      }
      i++;
    }
    throw new Error("Unterminated container in icons.json");
  }
  while (
    i < buf.length &&
    buf[i] !== COMMA &&
    buf[i] !== CLOSE_BRACE &&
    buf[i] !== CLOSE_BRACKET
  )
    i++;
  return i;
}

/** Byte ranges of each top-level object member's value. */
function topLevelRanges(buf: Buffer): Map<string, [number, number]> {
  const ranges = new Map<string, [number, number]>();
  let i = skipWhitespace(buf, 0);
  if (buf[i] !== OPEN_BRACE) throw new Error("icons.json is not an object");
  i++;
  for (;;) {
    i = skipWhitespace(buf, i);
    if (i >= buf.length || buf[i] === CLOSE_BRACE) break;
    const keyEnd = skipString(buf, i);
    const key = JSON.parse(buf.toString("utf8", i, keyEnd)) as string;
    i = skipWhitespace(buf, keyEnd);
    if (buf[i] !== COLON) throw new Error("Malformed icons.json");
    const start = skipWhitespace(buf, i + 1);
    const end = skipValue(buf, start);
    ranges.set(key, [start, end]);
    i = skipWhitespace(buf, end);
    if (buf[i] === COMMA) i++;
  }
  return ranges;
}

function* arrayElements(
  buf: Buffer,
  [start, end]: [number, number],
): Generator<[number, number]> {
  let i = start + 1;
  while (i < end) {
    i = skipWhitespace(buf, i);
    if (buf[i] === CLOSE_BRACKET) return;
    const elementEnd = skipValue(buf, i);
    yield [i, elementEnd];
    i = skipWhitespace(buf, elementEnd);
    if (buf[i] === COMMA) i++;
  }
}

// ---------------------------------------------------------------------------
// Loading

const familyCache = new Map<string, Promise<NucleoIcon[]>>();

async function readFamily(root: string, family: string): Promise<NucleoIcon[]> {
  const file = join(root, family, "icons.json");
  const buf = await readFile(file);
  const ranges = topLevelRanges(buf);

  // Intern repeated strings (tags, set labels, fills, sizes) to keep the index small.
  const pool = new Map<string, string>();
  const intern = (value: string) => {
    const existing = pool.get(value);
    if (existing !== undefined) return existing;
    pool.set(value, value);
    return value;
  };

  const setsById = new Map<string, string[]>();
  const setsRange = ranges.get("sets");
  if (setsRange) {
    for (const [s, e] of arrayElements(buf, setsRange)) {
      const set = JSON.parse(buf.toString("utf8", s, e)) as {
        label: string;
        icons: string[];
      };
      const label = intern(set.label);
      for (const iconId of set.icons) {
        const labels = setsById.get(iconId);
        if (labels) labels.push(label);
        else setsById.set(iconId, [label]);
      }
    }
  }

  const iconsRange = ranges.get("icons");
  if (!iconsRange) return [];

  const icons: NucleoIcon[] = [];
  for (const [s, e] of arrayElements(buf, iconsRange)) {
    const raw = JSON.parse(buf.toString("utf8", s, e)) as RawIcon;
    icons.push({
      key: `${family}:${raw.id}`,
      family,
      id: raw.id,
      label: raw.label,
      fill: intern(raw.fills?.[0] ?? ""),
      size: intern(raw.sizes?.[0] ?? ""),
      tags: (raw.tags ?? [])
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => intern(tag.toLowerCase())),
      sets: setsById.get(raw.id) ?? [],
      component: raw.component,
      componentPath: raw.componentPath,
      file,
      offset: s,
      length: e - s,
    });
  }
  return icons;
}

export function loadFamily(
  root: string,
  family: string,
): Promise<NucleoIcon[]> {
  const cacheKey = `${root}::${family}`;
  let pending = familyCache.get(cacheKey);
  if (!pending) {
    pending = readFamily(root, family);
    pending.catch(() => familyCache.delete(cacheKey));
    familyCache.set(cacheKey, pending);
  }
  return pending;
}

export async function loadFamilies(
  root: string,
  families: string[],
): Promise<NucleoIcon[]> {
  // Sequential so only one catalog buffer is alive at a time.
  const loaded: NucleoIcon[][] = [];
  for (const family of families) {
    loaded.push(await loadFamily(root, family));
  }
  return loaded.flat();
}

// ---------------------------------------------------------------------------
// SVG helpers

const SVG_CACHE_LIMIT = 600;
const svgCache = new Map<string, string>();

/** Reads just this icon's object from icons.json and returns its SVG body. */
export function readSvgBody(icon: NucleoIcon): string {
  const cached = svgCache.get(icon.key);
  if (cached !== undefined) return cached;

  const chunk = Buffer.alloc(icon.length);
  const fd = openSync(icon.file, "r");
  try {
    readSync(fd, chunk, 0, icon.length, icon.offset);
  } finally {
    closeSync(fd);
  }
  const body = (JSON.parse(chunk.toString("utf8")) as RawIcon).svg ?? "";

  if (svgCache.size >= SVG_CACHE_LIMIT) {
    const oldest = svgCache.keys().next().value;
    if (oldest !== undefined) svgCache.delete(oldest);
  }
  svgCache.set(icon.key, body);
  return body;
}

function canvasSize(size: string): number {
  const parsed = Number.parseInt(size, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 24;
}

/** Full standalone SVG markup, keeping `currentColor` so it inherits in code. */
export function toSvg(icon: NucleoIcon): string {
  const body = readSvgBody(icon).trim();
  if (body.startsWith("<svg")) {
    return body;
  }
  const size = canvasSize(icon.size);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`;
}

/** Data URI for previews; `currentColor` is replaced since Raycast has no text color context. */
export function toPreviewUri(icon: NucleoIcon, color: string): string {
  const svg = toSvg(icon).replaceAll("currentColor", color);
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

// ---------------------------------------------------------------------------
// Search

const FILL_ALIASES: Record<string, string> = {
  outline: "outline",
  stroke: "outline",
  "outline-duo": "outline-duo",
  glyph: "glyph",
  fill: "glyph",
  filled: "glyph",
  solid: "glyph",
  "glyph-duo": "glyph-duo",
  "fill-duo": "glyph-duo",
  colored: "colored",
  color: "colored",
};

export type ParsedQuery = {
  terms: string[];
  fill: string | undefined;
  size: string | undefined;
  family: string | undefined;
};

/** Pulls family, fill (`outline`, `glyph`…) and size (`24`, `18px`) filters out of free text. */
export function parseQuery(text: string, families: string[] = []): ParsedQuery {
  const parsed: ParsedQuery = {
    terms: [],
    fill: undefined,
    size: undefined,
    family: undefined,
  };
  for (const token of text.toLowerCase().split(/\s+/).filter(Boolean)) {
    const fill = FILL_ALIASES[token];
    const sizeMatch = /^(\d{1,3})(px)?$/.exec(token);
    if (families.includes(token)) {
      parsed.family = token;
    } else if (fill) {
      parsed.fill = fill;
    } else if (sizeMatch) {
      parsed.size = `${sizeMatch[1]}px`;
    } else {
      parsed.terms.push(token);
    }
  }
  return parsed;
}

function scoreTerm(icon: NucleoIcon, term: string): number {
  const label = icon.label;
  if (label === term) return 100;
  if (label.split("-").includes(term)) return 80;
  if (label.startsWith(term)) return 70;
  if (label.includes(term)) return 50;
  if (icon.tags.includes(term)) return 40;
  if (icon.component?.toLowerCase() === term) return 100;
  if (icon.tags.some((tag) => tag.startsWith(term))) return 25;
  if (icon.sets.some((set) => set.toLowerCase().includes(term))) return 10;
  return 0;
}

export function searchIcons(
  icons: NucleoIcon[],
  query: ParsedQuery,
): NucleoIcon[] {
  const filtered = icons.filter(
    (icon) =>
      (!query.family || icon.family === query.family) &&
      (!query.fill || icon.fill === query.fill) &&
      (!query.size || icon.size === query.size),
  );
  if (query.terms.length === 0) {
    return filtered;
  }

  const scored: { icon: NucleoIcon; score: number }[] = [];
  for (const icon of filtered) {
    let total = 0;
    for (const term of query.terms) {
      const score = scoreTerm(icon, term);
      if (score === 0) {
        total = 0;
        break;
      }
      total += score;
    }
    if (total > 0) {
      scored.push({ icon, score: total - icon.label.length * 0.1 });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.icon);
}
