// Token counting, cost and "smaller version" helpers for the token counter
// tool. Everything here runs in the browser; no text is sent anywhere.
import type { LlmModel, TokenizerFamily } from "@/data/llmModels";
import ratioData from "@/data/tokenRatios.json";

// Written by scripts/tools/calibrate-tokens.mjs. For each estimated family and
// kind of text: `ratio` is that provider's token count divided by the
// o200k_base count, and `p90` is the error (percent) that 90 percent of the
// held-out samples stayed within. Empty until the calibration has been run.
type KindKey = "prose" | "code" | "json";
type FamilyRatios = Partial<Record<KindKey, { ratio: number; p90: number }>> & { identical?: boolean };
const RATIOS = (ratioData as { calibrated: boolean; families: Record<string, FamilyRatios> });
const ratioFor = (family: TokenizerFamily, kind: TextKind) =>
  RATIOS.calibrated && kind !== "empty" ? RATIOS.families[family]?.[kind as KindKey] ?? null : null;

/** Measured error (percent) for an estimated family, or null when not calibrated. */
export function errorFor(family: TokenizerFamily, kind: TextKind): number | null {
  if (family === "o200k") return null;
  if (family === "gpt6" && RATIOS.families.gpt6?.identical) return null;
  const r = ratioFor(family, kind);
  return r ? Math.max(1, Math.round(r.p90)) : null;
}

/** Longest text the tool will count, to keep the page responsive. */
export const MAX_CHARS = 1_000_000;

export type Counter = (text: string) => number;

let o200kPromise: Promise<Counter> | null = null;

/** Loads OpenAI's o200k_base tokenizer on first use (a separate chunk). */
export function loadO200k(): Promise<Counter> {
  if (!o200kPromise) {
    o200kPromise = import("gpt-tokenizer/encoding/o200k_base").then((m) => {
      // Text such as "<|endoftext|>" is counted as ordinary characters, the
      // way it is when it arrives inside a user message.
      const none = new Set<string>();
      return (text: string) => m.countTokens(text, { disallowedSpecial: none });
    });
    o200kPromise.catch(() => {
      o200kPromise = null;
    });
  }
  return o200kPromise;
}

// o200k_base averaged 4.70 characters per token on this site's English prose
// (scripts/tools/measure-tokens.mjs, 5 Dec 2026). Anthropic documents about 3.5
// English characters per token for Sonnet 4.6 and earlier and about 30 percent
// more tokens on Claude 4.7 and later; Google documents about 4 characters per
// token for Gemini. The ratios below are those figures relative to o200k_base.
const O200K_PROSE_CHARS_PER_TOKEN = 4.7;
const DOC_RATIO = {
  "claude-prev": O200K_PROSE_CHARS_PER_TOKEN / 3.5,
  "claude-new": (O200K_PROSE_CHARS_PER_TOKEN / 3.5) * 1.3,
  gemini: O200K_PROSE_CHARS_PER_TOKEN / 4,
} as const;

export const isExact = (family: TokenizerFamily, o200kReady: boolean) => family === "o200k" && o200kReady;

/**
 * Token count for one tokenizer family.
 * - o200k: exact when the tokenizer is loaded.
 * - gpt6: the o200k_base count, shown as an estimate.
 * - claude-prev: about 3.5 English characters per token (Anthropic's glossary).
 * - claude-new: about 30 percent more tokens than claude-prev (Anthropic's docs).
 * - gemini: about 4 characters per token (Google's token docs).
 * `o200k` is null while the tokenizer is loading or if it failed to load; the
 * OpenAI families then fall back to 4 characters per token.
 * When a calibration file exists and the tokenizer is loaded, estimated
 * families use the measured ratio to the o200k_base count for this kind of text
 * instead of the documented characters-per-token figures.
 */
export function countFor(family: TokenizerFamily, text: string, o200k: Counter | null, kind: TextKind = "prose"): number {
  if (!text) return 0;
  const chars = text.length;
  const measured = family !== "o200k" && o200k ? ratioFor(family, kind) : null;
  if (measured && o200k) return Math.round(o200k(text) * measured.ratio);
  // No calibration yet: scale the exact o200k_base count by the ratio the
  // providers' documented figures imply for English prose. This follows the
  // text's real token density (code and JSON pack more tokens per character),
  // which a flat characters-per-token figure does not.
  if (o200k && family in DOC_RATIO) return Math.round(o200k(text) * DOC_RATIO[family as keyof typeof DOC_RATIO]);
  switch (family) {
    case "o200k":
    case "gpt6":
      return o200k ? o200k(text) : Math.ceil(chars / 4);
    case "claude-prev":
      return Math.ceil(chars / 3.5);
    case "claude-new":
      return Math.ceil((chars / 3.5) * 1.3);
    case "gemini":
      return Math.ceil(chars / 4);
  }
}

export function costPerCall(model: LlmModel, inputTokens: number, outputTokens: number): number {
  const long = model.longPrompt && inputTokens > model.longPrompt.above ? model.longPrompt : null;
  const inRate = long ? long.input : model.input;
  const outRate = long ? long.output : model.output;
  return (inputTokens * inRate + outputTokens * outRate) / 1_000_000;
}

export function formatUsd(value: number): string {
  if (!Number.isFinite(value)) return "-";
  if (value === 0) return "$0.00";
  if (value >= 1000) return "$" + Math.round(value).toLocaleString("en-US");
  if (value >= 1) return "$" + value.toFixed(2);
  // Below one dollar: three significant figures, no exponent.
  const digits = Math.min(8, Math.max(2, 2 - Math.floor(Math.log10(value))));
  return "$" + value.toFixed(digits);
}

export const formatInt = (n: number) => n.toLocaleString("en-US");

/** Parses a digits-only field; anything else becomes 0. Capped at `max`. */
export function cleanInt(raw: string, max: number): number {
  const n = Math.floor(Number(String(raw).replace(/[^0-9]/g, "")) || 0);
  return Math.min(max, Math.max(0, n));
}

export type TextKind = "json" | "code" | "prose" | "empty";

export interface Variant {
  name: string;
  text: string;
  /** Shown under the converted text. */
  caution: string;
}

const CODE_HINT = /^\s*(def|class|import|from|function|const|let|var|public|private|package|#include|using|fn|func)\b|[{};]\s*$/m;

function parseJson(text: string): unknown | undefined {
  const t = text.trim();
  if (!/^[[{]/.test(t)) return undefined;
  try {
    return JSON.parse(t);
  } catch {
    return undefined;
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isScalar = (v: unknown) => v === null || typeof v !== "object";

/** A list of same-shaped flat records, at the root or under a single key. */
function tabularRows(data: unknown): Record<string, unknown>[] | null {
  let rows: unknown = data;
  if (isRecord(data)) {
    const keys = Object.keys(data);
    if (keys.length !== 1) return null;
    rows = data[keys[0]];
  }
  if (!Array.isArray(rows) || rows.length < 2 || !rows.every(isRecord)) return null;
  const cols = Object.keys(rows[0]).join("\u0000");
  const ok = rows.every((r) => Object.keys(r).join("\u0000") === cols && Object.values(r).every(isScalar));
  return ok ? (rows as Record<string, unknown>[]) : null;
}

function toCsv(rows: Record<string, unknown>[]): string {
  const cell = (v: unknown) => {
    const s = v === null ? "" : String(v);
    return /[",\n\r]/.test(s) || s !== s.trim() ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const cols = Object.keys(rows[0]);
  return [cols.map(cell).join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
}

const tidySpacing = (text: string, keepIndent: boolean) =>
  (keepIndent ? text : text.replace(/[ \t]{2,}/g, " "))
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

// Conservative filler swaps. Each keeps the instruction's meaning; the result
// is still labelled as an edit so the reader checks it.
const TIGHTEN: [RegExp, string][] = [
  [/\bin order to\b/gi, "to"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bat this point in time\b/gi, "now"],
  [/\bin the event that\b/gi, "if"],
  [/\bis able to\b/gi, "can"],
  [/\bare able to\b/gi, "can"],
  [/\ba (?:large )?number of\b/gi, "many"],
  [/\bplease make sure (?:that |to )?/gi, ""],
  [/\bmake sure (?:that |to )/gi, ""],
  [/\bit is important (?:that|to) /gi, ""],
  [/\bplease\b,?[ \t]*/gi, ""],
  [/\bkindly\b,?[ \t]*/gi, ""],
  [/[ \t]{2,}/g, " "],
];

const capitalizeSentenceStarts = (text: string) => text.replace(/(^|[.!?]\s+|\n)([a-z])/g, (_m, pre: string, ch: string) => pre + ch.toUpperCase());

export function detectKind(text: string): TextKind {
  if (!text.trim()) return "empty";
  if (parseJson(text) !== undefined) return "json";
  return CODE_HINT.test(text) ? "code" : "prose";
}

/**
 * What kind of text this is, and the alternative versions worth counting.
 * JSON gets real format conversions; prose and code get spacing clean-up, and
 * prose also gets a filler-phrase pass. The caller counts each version and
 * keeps the ones that are smaller.
 */
export async function buildVariants(text: string): Promise<{ kind: TextKind; variants: Variant[] }> {
  if (!text.trim()) return { kind: "empty", variants: [] };

  const data = parseJson(text);
  if (data !== undefined) {
    const sameData = "Same data, new format. Check that your model answers as well with it before switching.";
    const variants: Variant[] = [{ name: "Minified JSON", text: JSON.stringify(data), caution: "Same JSON without spaces and line breaks." }];
    try {
      const [{ encode }, { stringify }] = await Promise.all([import("@toon-format/toon"), import("yaml")]);
      variants.push({ name: "TOON", text: encode(data), caution: sameData });
      variants.push({ name: "YAML", text: stringify(data).trimEnd(), caution: sameData });
    } catch {
      // Converters failed to load (offline): keep the versions that need no library.
    }
    const rows = tabularRows(data);
    if (rows) variants.push({ name: "CSV", text: toCsv(rows), caution: sameData + " CSV drops the outer key and keeps only the rows." });
    return { kind: "json", variants };
  }

  if (CODE_HINT.test(text)) {
    return {
      kind: "code",
      variants: [{ name: "Tidy spacing", text: tidySpacing(text, true), caution: "Only trailing spaces and extra blank lines removed. Code and comments are unchanged." }],
    };
  }

  const tidy = tidySpacing(text, false);
  const tighter = capitalizeSentenceStarts(TIGHTEN.reduce((t, [re, to]) => t.replace(re, to), tidy));
  return {
    kind: "prose",
    variants: [
      { name: "Tidy spacing", text: tidy, caution: "Only spacing changed. No words removed." },
      { name: "Tighter wording", text: tighter, caution: "This edits your wording. Read it before using it." },
    ],
  };
}

export const SHORTEN_PROMPT =
  "Rewrite the text below to use as few tokens as possible. Keep every instruction, fact, number, name and constraint. " +
  "Remove filler, repetition and politeness. Use short sentences or a list where that is shorter. Return only the rewritten text.\n\n" +
  "<text>\n[paste your text here]\n</text>";
