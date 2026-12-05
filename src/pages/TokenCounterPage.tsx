import { useEffect, useMemo, useRef, useState } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import NewsletterSignup from "@/components/NewsletterSignup";
import { Link } from "@/components/SiteLink";
import { trackEvent } from "@/lib/analytics";
import {
  DEFAULT_MODEL_ID,
  LLM_MODELS,
  PRICES_CHECKED_LABEL,
  PRICE_SOURCES,
  type Provider,
  type TokenizerFamily,
} from "@/data/llmModels";
import {
  MAX_CHARS,
  SHORTEN_PROMPT,
  buildVariants,
  cleanInt,
  costPerCall,
  countFor,
  detectKind,
  errorFor,
  formatInt,
  formatUsd,
  loadO200k,
  type Counter,
  type TextKind,
  type Variant,
} from "@/lib/tokenCount";
import { SAMPLE_CODE, SAMPLE_JSON, SAMPLE_PROMPT, SAMPLE_PROMPT_O200K } from "@/data/tokenSamples";
import ratios from "@/data/tokenRatios.json";

const FAMILIES: TokenizerFamily[] = ["o200k", "gpt6", "claude-new", "claude-prev", "gemini"];
const PROVIDERS: ("All" | Provider)[] = ["All", "Anthropic", "OpenAI", "Google"];
const DOT: Record<Provider, string> = { Anthropic: "#e8a06a", OpenAI: "#8fd3ff", Google: "#c9b8ff" };
const DEFAULT_ROWS = 6;
const gpt6Identical = Boolean((ratios as { families?: Record<string, { identical?: boolean }> }).families?.gpt6?.identical);
const estimateLabel = (error: number | null, long = false) => (error === null ? (long ? "≈ Estimate" : "≈ Estimate") : long ? `≈ Estimate, within ${error}%` : `≈ ±${error}%`);

// Keep this list identical to the `faqs` entry for /tools/token-counter in
// scripts/postbuild-seo.mjs (FAQ structured data must match the page text).
const faqs = [
  {
    q: "What is a token in AI?",
    a: "A token is the unit of text a language model reads and bills by. A token can be a whole word, part of a word, a punctuation mark or a single character. Each model family splits text in its own way, so the same text has a different token count on Claude, GPT and Gemini.",
  },
  {
    q: "How many tokens is 1,000 words?",
    a: "It depends on the model and the text. With OpenAI's o200k_base tokenizer, used by GPT-5.5 and GPT-4o, we measured 1,300 tokens per 1,000 words across the text of 74 posts on this site on 5 December 2026. Google's documentation says 100 Gemini tokens are about 60 to 80 English words, which works out to about 1,250 to 1,670 tokens per 1,000 words. Anthropic's documentation says Claude 4.7 and later models produce about 30 percent more tokens than earlier Claude models for the same text.",
  },
  {
    q: "How many words is 1 million tokens?",
    a: "About 769,000 words of English prose with OpenAI's o200k_base tokenizer, from our measurement on this site's posts on 5 December 2026. Code and JSON give fewer words per token: the same tokenizer gave about 447,000 words per million tokens on our TypeScript source files.",
  },
  {
    q: "How many characters are in a token?",
    a: "For English prose we measured 4.7 characters per token with OpenAI's o200k_base tokenizer. Google's documentation gives about 4 characters per token for Gemini, and Anthropic's documentation gives about 3.5 English characters per token for Claude Sonnet 4.6 and earlier. Pretty-printed JSON is denser in tokens: we measured about 3 characters per token on our own JSON files.",
  },
  {
    q: "Which counts on this page are exact and which are estimates?",
    a: "GPT-5.5 and GPT-4o counts are exact: they use OpenAI's open o200k_base tokenizer, running in your browser. Claude and Gemini counts are estimates, because Anthropic and Google do not publish a tokenizer for their current models; we scale the exact OpenAI count using the characters-per-token figures in their documentation. GPT-6 family counts use o200k_base and are marked as estimates, because OpenAI's open tokenizer library had no entry for that family when we checked on 5 December 2026. Estimates are least reliable for code, JSON and languages other than English, and their error has not yet been measured against the providers' counting APIs.",
  },
  {
    q: "Does TOON or CSV use fewer tokens than JSON?",
    a: "For a list of records that all have the same fields, usually yes, because the field names are written once instead of on every record. Paste JSON into the box and this page converts it to TOON, CSV, YAML and minified JSON and counts each version, so the saving shown is for your own data. Nested or irregular data may not get smaller. Check that your model still answers correctly with the new format before you switch.",
  },
  {
    q: "How is the cost per call calculated?",
    a: "Input tokens times the model's input price, plus the expected output tokens times its output price, using each provider's published standard price per million tokens. The monthly figure multiplies that by your calls per day and by 30. Prices were read from the Anthropic, OpenAI and Google pricing pages on 5 December 2026.",
  },
  {
    q: "Is my text uploaded anywhere?",
    a: "No. Counting and format conversion run in your browser. Nothing you paste is sent to a server.",
  },
];

const btn =
  "inline-flex items-center justify-center rounded-md border border-zinc-500 bg-secondary px-3 text-sm font-medium text-foreground min-h-[44px] md:min-h-[34px] hover:bg-secondary/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const linkBtn =
  "inline-flex items-center min-h-[44px] md:min-h-[34px] px-1 text-sm underline text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded";
const field =
  "w-full rounded-md border border-zinc-500 bg-secondary px-3 font-mono text-sm text-foreground min-h-[44px] md:min-h-[34px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const TokenCounterPage = () => {
  const [text, setText] = useState(SAMPLE_PROMPT);
  const [counted, setCounted] = useState(SAMPLE_PROMPT);
  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID);
  const [outRaw, setOutRaw] = useState("500");
  const [callsRaw, setCallsRaw] = useState("1000");
  const [provider, setProvider] = useState<"All" | Provider>("All");
  const [sortByCost, setSortByCost] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [fmtName, setFmtName] = useState("");
  const [status, setStatus] = useState("");
  const [counter, setCounter] = useState<Counter | null>(null);
  const [tokenizerFailed, setTokenizerFailed] = useState(false);
  const [variantSet, setVariantSet] = useState<{ kind: TextKind; variants: Variant[] }>({ kind: "prose", variants: [] });
  const statusTimer = useRef<number>();

  // The tokenizer is a large download (about 1 MB compressed), so it is fetched
  // only when needed: on the first interaction with the tool, when an OpenAI
  // model is selected, or after a short pause on connections without data saver.
  const [wantTokenizer, setWantTokenizer] = useState(false);
  const toolRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (wantTokenizer) return;
    const go = () => setWantTokenizer(true);
    const el = toolRef.current;
    el?.addEventListener("pointerdown", go, { once: true });
    el?.addEventListener("keydown", go, { once: true });
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const timer = saveData ? undefined : window.setTimeout(go, 6000);
    return () => {
      el?.removeEventListener("pointerdown", go);
      el?.removeEventListener("keydown", go);
      window.clearTimeout(timer);
    };
  }, [wantTokenizer]);
  useEffect(() => {
    if (!wantTokenizer) return;
    let live = true;
    loadO200k()
      .then((c) => live && setCounter(() => c))
      .catch(() => live && setTokenizerFailed(true));
    return () => {
      live = false;
    };
  }, [wantTokenizer]);

  // Settings (never the text) can arrive in the link.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const m = p.get("model");
    if (m && LLM_MODELS.some((x) => x.id === m)) setModelId(m);
    if (p.get("out")) setOutRaw(String(cleanInt(p.get("out") || "", 1_000_000)));
    if (p.get("calls")) setCallsRaw(String(cleanInt(p.get("calls") || "", 100_000_000)));
  }, []);

  // Count a moment after typing stops.
  useEffect(() => {
    const t = window.setTimeout(() => setCounted(text), 150);
    return () => window.clearTimeout(t);
  }, [text]);

  const tooLong = counted.length > MAX_CHARS;
  const empty = counted.trim() === "";

  useEffect(() => {
    let live = true;
    if (tooLong) {
      setVariantSet({ kind: "empty", variants: [] });
      return;
    }
    buildVariants(counted).then((v) => live && setVariantSet(v));
    return () => {
      live = false;
    };
  }, [counted, tooLong]);

  const outTokens = cleanInt(outRaw, 1_000_000);
  const calls = cleanInt(callsRaw, 100_000_000);
  // Before the tokenizer arrives, the built-in sample still has an exact count.
  const presetReady = !counter && counted === SAMPLE_PROMPT;
  const o200k: Counter | null = useMemo(() => counter ?? (presetReady ? () => SAMPLE_PROMPT_O200K : null), [counter, presetReady]);
  const o200kPending = !o200k && !tokenizerFailed;
  const selectedFamily = (LLM_MODELS.find((m) => m.id === modelId) || LLM_MODELS[0]).family;
  const selectedIsOpenAI = selectedFamily === "o200k" || selectedFamily === "gpt6";
  useEffect(() => {
    if (selectedIsOpenAI || counted !== SAMPLE_PROMPT) setWantTokenizer(true);
  }, [selectedIsOpenAI, counted]);

  const variantKind = detectKind(counted);
  const familyCounts = useMemo(() => {
    const out = {} as Record<TokenizerFamily, number>;
    for (const f of FAMILIES) out[f] = empty || tooLong ? 0 : countFor(f, counted, o200k, variantKind);
    return out;
  }, [counted, o200k, empty, tooLong, variantKind]);

  const allRows = useMemo(
    () =>
      LLM_MODELS.map((m) => {
        const tokens = familyCounts[m.family];
        const perCall = costPerCall(m, tokens, outTokens);
        const openai = m.family === "o200k" || m.family === "gpt6";
        return {
          model: m,
          tokens,
          perCall,
          perMonth: perCall * calls * 30,
          exact: (m.family === "o200k" || (m.family === "gpt6" && gpt6Identical)) && !!o200k,
          error: errorFor(m.family, variantKind),
          pending: openai && o200kPending,
        };
      }),
    [familyCounts, outTokens, calls, o200k, o200kPending, variantKind],
  );

  const mine = allRows.find((r) => r.model.id === modelId) || allRows[0];
  const blank = empty || tooLong;

  const filtered = allRows.filter((r) => provider === "All" || r.model.provider === provider);
  const ordered = sortByCost ? [...filtered].sort((a, b) => a.perCall - b.perCall) : filtered;
  const visible = showAll ? ordered : ordered.filter((r, i) => i < DEFAULT_ROWS || r.model.id === modelId);

  // Smaller versions of the text, counted for the chosen model.
  const formats = useMemo(() => {
    if (blank || mine.pending || (selectedIsOpenAI && !counter && !tokenizerFailed)) return [];
    const base = mine.tokens;
    return variantSet.variants
      .map((v) => ({ ...v, tokens: countFor(mine.model.family, v.text, counter, detectKind(v.text)) }))
      .filter((v) => v.text !== counted && v.tokens < base)
      .sort((a, b) => a.tokens - b.tokens)
      .map((v) => ({ ...v, pct: Math.round((1 - v.tokens / base) * 100) }))
      .filter((v) => v.pct >= 1);
  }, [variantSet, mine.tokens, mine.pending, mine.model.family, counter, counted, blank, selectedIsOpenAI, tokenizerFailed]);

  const best = formats[0];
  const open = formats.find((f) => f.name === fmtName);
  const bigSaving = !!best && best.pct >= 30;
  const savedPerMonth = best ? ((mine.tokens - best.tokens) * mine.model.input * calls * 30) / 1_000_000 : 0;

  const say = (msg: string) => {
    setStatus(msg);
    window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => setStatus(""), 2500);
  };
  const copy = async (value: string, action: string) => {
    try {
      await navigator.clipboard.writeText(value);
      say("Copied");
      trackEvent("tool_action", { tool: "token-counter", action });
    } catch {
      say("Copy failed. Select the text and copy it by hand.");
    }
  };

  const tokensText = (r: (typeof allRows)[number]) => (blank ? "-" : r.pending ? "…" : formatInt(r.tokens));
  const moneyText = (r: (typeof allRows)[number], v: number) => (blank ? "-" : r.pending ? "…" : formatUsd(v));
  const accuracy = (r: (typeof allRows)[number]) => (r.exact ? "Exact" : "Estimate");

  const loadSample = (value: string, name: string) => {
    setText(value);
    setFmtName("");
    trackEvent("tool_action", { tool: "token-counter", action: `sample_${name}` });
  };

  const tableMarkdown = () =>
    [
      "| Model | Tokens | Count | Per call (USD) | Per month (USD) |",
      "|---|---|---|---|---|",
      ...allRows.map((r) => `| ${r.model.name} | ${tokensText(r)} | ${accuracy(r).toLowerCase()} | ${moneyText(r, r.perCall)} | ${moneyText(r, r.perMonth)} |`),
      "",
      `Assumes ${formatInt(outTokens)} output tokens per call and ${formatInt(calls)} calls a day. Prices checked ${PRICES_CHECKED_LABEL}. Source: https://aiengineerinsights.com/tools/token-counter/`,
    ].join("\n");

  const settingsLink = () =>
    `https://aiengineerinsights.com/tools/token-counter/?model=${encodeURIComponent(modelId)}&out=${outTokens}&calls=${calls}`;

  const stripText = blank
    ? "Paste text to see smaller versions of it."
    : mine.pending || (selectedIsOpenAI && !counter && !tokenizerFailed)
      ? "Loading the tokenizer…"
      : !best
        ? "Already compact. No smaller version of this text found."
        : null;

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="pt-16">
        <div className="container mx-auto max-w-6xl px-4 py-6 md:py-8 space-y-8">
          <section ref={toolRef} aria-labelledby="tool-title" className="space-y-4">
            <div>
              <h1 id="tool-title" className="text-2xl md:text-3xl font-bold tracking-tight text-balance">
                Token Counter and Calculator for Claude, GPT and Gemini
              </h1>
              <p className="mt-1 text-sm md:text-base text-muted-foreground">
                Count tokens and API cost for {LLM_MODELS.length} models. Free. Your text never leaves the browser.
              </p>
            </div>

            <div className="flex flex-wrap gap-4 items-stretch">
              {/* Text box; shows the converted text in place when a smaller version is picked. */}
              <div className="flex-[3_1_420px] min-w-0 rounded-lg border border-zinc-500 bg-card flex flex-col overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 border-b border-border px-2 py-1.5">
                  {!open ? (
                    <>
                      <div role="group" aria-label="Load a sample text" className="flex flex-1 flex-wrap gap-2">
                        <button type="button" className={btn} onClick={() => loadSample(SAMPLE_PROMPT, "prompt")}>
                          Prompt sample
                        </button>
                        <button type="button" className={btn} onClick={() => loadSample(SAMPLE_CODE, "code")}>
                          Code
                        </button>
                        <button type="button" className={btn} onClick={() => loadSample(SAMPLE_JSON, "json")}>
                          JSON
                        </button>
                      </div>
                      <button
                        type="button"
                        className={linkBtn}
                        onClick={() => {
                          setText("");
                          setFmtName("");
                        }}
                      >
                        Clear
                      </button>
                    </>
                  ) : (
                    <>
                      <div role="group" aria-label="Which version to show" className="flex flex-1 flex-wrap gap-2">
                        <button type="button" className={btn} aria-pressed={false} onClick={() => setFmtName("")}>
                          Your text
                        </button>
                        <span
                          aria-current="true"
                          className="inline-flex items-center rounded-md border border-emerald-400 bg-emerald-400/10 px-3 text-sm font-semibold text-emerald-400 min-h-[44px] md:min-h-[34px]"
                        >
                          {open.name} −{open.pct}%
                        </span>
                      </div>
                      <button
                        type="button"
                        className="inline-flex items-center rounded-md bg-emerald-400 px-3 text-sm font-semibold text-black min-h-[44px] md:min-h-[34px] hover:bg-emerald-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        onClick={() => copy(open.text, `copy_format_${open.name}`)}
                      >
                        Copy
                      </button>
                      <button
                        type="button"
                        className={btn}
                        onClick={() => {
                          setText(open.text);
                          setFmtName("");
                          trackEvent("tool_action", { tool: "token-counter", action: `use_format_${open.name}` });
                        }}
                      >
                        Use this text
                      </button>
                    </>
                  )}
                </div>
                {!open ? (
                  <textarea
                    aria-label="Your text"
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      setFmtName("");
                    }}
                    placeholder="Paste a prompt, document, code or JSON"
                    spellCheck={false}
                    className="block w-full h-[140px] md:h-[236px] max-h-[480px] resize-y bg-transparent px-3.5 py-3 font-mono text-[13px] leading-relaxed text-foreground placeholder:text-zinc-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                  />
                ) : (
                  <>
                    <pre
                      tabIndex={0}
                      aria-label={`Your text as ${open.name}`}
                      className="m-0 h-[116px] md:h-[212px] overflow-auto px-3.5 py-3 font-mono text-[13px] leading-relaxed text-foreground whitespace-pre focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    >
                      {open.text}
                    </pre>
                    <p className="m-0 border-t border-border px-3.5 py-1 text-xs text-zinc-300">{open.caution}</p>
                  </>
                )}
              </div>

              {/* Result for the chosen model, with the two cost inputs. */}
              <div aria-live="polite" className="flex-[2_1_300px] min-w-0 rounded-lg border border-border bg-card p-4 flex flex-col gap-3">
                <select aria-label="Your model" value={modelId} onChange={(e) => setModelId(e.target.value)} className={field.replace("font-mono ", "")}>
                  {PROVIDERS.slice(1).map((p) => (
                    <optgroup key={p} label={p}>
                      {LLM_MODELS.filter((m) => m.provider === p).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <div className="flex flex-wrap items-end gap-x-7 gap-y-2">
                  <p className="m-0 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-semibold tabular-nums text-emerald-400">{tokensText(mine)}</span>
                    <span className="text-sm text-muted-foreground">tokens</span>
                  </p>
                  <p className="m-0 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-semibold tabular-nums">{moneyText(mine, mine.perCall)}</span>
                    <span className="text-sm text-muted-foreground">per call</span>
                  </p>
                </div>
                <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-zinc-300">
                  <span
                    className={`rounded-full border px-2.5 py-px text-xs font-medium whitespace-nowrap ${
                      !blank && mine.exact ? "border-emerald-700 text-emerald-400" : "border-zinc-500 text-zinc-300"
                    }`}
                  >
                    {blank ? (tooLong ? "Text too long" : "Paste text to count") : mine.exact ? "✓ Exact count" : estimateLabel(mine.error, true)}
                  </span>
                  {!blank && !mine.pending && (
                    <span>
                      {formatUsd(mine.perMonth)} a month at {formatInt(calls)} calls a day
                    </span>
                  )}
                </p>
                <p className="m-0 text-xs text-muted-foreground tabular-nums">
                  {tooLong
                    ? `Over ${formatInt(MAX_CHARS)} characters. Shorten the text to count it.`
                    : [
                        [counted.length, "character"],
                        [(counted.trim().match(/\S+/g) || []).length, "word"],
                        [counted ? counted.split("\n").length : 0, "line"],
                      ]
                        .map(([n, unit]) => `${formatInt(n as number)} ${unit}${n === 1 ? "" : "s"}`)
                        .join(" · ")}
                </p>
                <div className="mt-auto flex flex-wrap gap-3 border-t border-border pt-3">
                  <label className="flex min-w-0 flex-[1_1_120px] flex-col gap-1 text-xs text-muted-foreground">
                    Output tokens per call
                    <input
                      type="text"
                      inputMode="numeric"
                      value={outRaw}
                      onChange={(e) => setOutRaw(e.target.value)}
                      onBlur={() => setOutRaw(String(outTokens))}
                      className={field}
                    />
                  </label>
                  <label className="flex min-w-0 flex-[1_1_120px] flex-col gap-1 text-xs text-muted-foreground">
                    Calls per day
                    <input
                      type="text"
                      inputMode="numeric"
                      value={callsRaw}
                      onChange={(e) => setCallsRaw(e.target.value)}
                      onBlur={() => setCallsRaw(String(calls))}
                      className={field}
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Smaller versions of the text: one line, green only when the saving is large. */}
            <div
              className={`flex min-h-[40px] flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border px-3 py-1.5 ${
                bigSaving ? "border-emerald-700 bg-emerald-400/5" : "border-border bg-card"
              }`}
            >
              <h2 className="sr-only">Save tokens: smaller versions of your text</h2>
              <p className={`m-0 min-w-0 flex-[1_1_260px] text-zinc-300 ${bigSaving ? "text-[15px]" : "text-[13px]"}`}>
                {stripText ?? (
                  <>
                    <strong className={`font-mono font-semibold ${best.pct >= 10 ? "text-emerald-400" : "text-foreground"}`}>−{best.pct}%</strong> tokens as{" "}
                    {best.name} · {formatInt(mine.tokens)} → {formatInt(best.tokens)}
                    {savedPerMonth >= 1 && <> · saves {formatUsd(savedPerMonth)} a month</>}
                  </>
                )}
              </p>
              <div role="group" aria-label="Smaller versions" className="flex flex-wrap items-center gap-2">
                {formats.slice(0, 4).map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    aria-pressed={fmtName === f.name}
                    onClick={() => {
                      setFmtName(fmtName === f.name ? "" : f.name);
                      trackEvent("tool_action", { tool: "token-counter", action: `view_format_${f.name}` });
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium whitespace-nowrap min-h-[44px] md:min-h-[30px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      fmtName === f.name ? "border-emerald-400 bg-emerald-400/10" : "border-zinc-500 bg-secondary hover:bg-secondary/70"
                    }`}
                  >
                    {f.name}
                    <span className={`font-mono ${f.pct >= 10 ? "text-emerald-400" : "text-zinc-300"}`}>−{f.pct}%</span>
                  </button>
                ))}
                {variantSet.kind === "prose" && !blank && (
                  <button type="button" className={`${linkBtn} !text-primary`} onClick={() => copy(SHORTEN_PROMPT, "copy_shorten_prompt")}>
                    Copy a "shorten this" prompt
                  </button>
                )}
              </div>
            </div>
          </section>

          <section aria-labelledby="by-model" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <h2 id="by-model" className="m-0 text-lg font-semibold">
                Token cost by model
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <div role="group" aria-label="Filter by provider" className="inline-flex overflow-hidden rounded-md border border-zinc-500">
                  {PROVIDERS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={provider === p}
                      onClick={() => {
                        setProvider(p);
                        setShowAll(false);
                      }}
                      className={`px-3 text-[13px] font-medium min-h-[44px] md:min-h-[32px] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                        provider === p ? "bg-foreground text-background" : "bg-secondary text-foreground hover:bg-secondary/70"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button type="button" className={btn} onClick={() => copy(tableMarkdown(), "copy_table")}>
                  Copy table
                </button>
                <button type="button" className={linkBtn} onClick={() => copy(settingsLink(), "copy_link")}>
                  Copy link
                </button>
                <span role="status" className="min-w-[3rem] text-xs text-emerald-400">
                  {status}
                </span>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-border bg-card">
              <table className="w-full border-collapse text-[13px] md:text-sm">
                <caption className="sr-only">Token count and cost for the text above, by model</caption>
                <thead>
                  <tr className="border-b border-border text-left text-xs text-muted-foreground">
                    <th scope="col" className="px-3 md:px-4 py-2 font-medium" aria-sort={sortByCost ? "none" : "ascending"}>
                      <button type="button" onClick={() => setSortByCost(false)} className={`rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${sortByCost ? "" : "text-foreground"}`}>
                        Model{sortByCost ? "" : " ↑"}
                      </button>
                    </th>
                    <th scope="col" className="hidden lg:table-cell px-4 py-2 font-medium">
                      In / out per 1M
                    </th>
                    <th scope="col" className="px-2 md:px-4 py-2 text-right font-medium">
                      Tokens
                    </th>
                    <th scope="col" className="hidden sm:table-cell px-4 py-2 font-medium">
                      Count
                    </th>
                    <th scope="col" className="px-2 md:px-4 py-2 text-right font-medium" aria-sort={sortByCost ? "ascending" : "none"}>
                      <button type="button" onClick={() => setSortByCost(true)} className={`rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${sortByCost ? "text-foreground" : ""}`}>
                        Per call{sortByCost ? " ↑" : ""}
                      </button>
                    </th>
                    <th scope="col" className="px-3 md:px-4 py-2 text-right font-medium">
                      Per month
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((r) => (
                    <tr key={r.model.id} className={`border-b border-border/50 last:border-b-0 ${r.model.id === modelId ? "bg-primary/10" : ""}`}>
                      <th scope="row" className="px-3 md:px-4 py-2 text-left font-semibold">
                        <span className="flex items-center gap-2">
                          <span aria-hidden="true" className="h-2 w-2 flex-none rounded-full" style={{ background: DOT[r.model.provider] }} />
                          <span>{r.model.name}</span>
                          <span className="sr-only">({r.model.provider})</span>
                        </span>
                        <span className="sm:hidden block pl-4 text-[11px] font-normal text-muted-foreground">{r.exact ? "✓ exact" : estimateLabel(r.error).toLowerCase()}</span>
                      </th>
                      <td className="hidden lg:table-cell px-4 py-2 font-mono text-xs text-muted-foreground whitespace-nowrap">
                        ${r.model.input.toFixed(2)} / ${r.model.output.toFixed(2)}
                      </td>
                      <td className="px-2 md:px-4 py-2 text-right font-mono font-medium tabular-nums">{tokensText(r)}</td>
                      <td className="hidden sm:table-cell px-4 py-2">
                        <span
                          className={`rounded-full border px-2.5 py-px text-xs font-medium whitespace-nowrap ${
                            r.exact ? "border-emerald-700 text-emerald-400" : "border-zinc-500 text-zinc-300"
                          }`}
                        >
                          {r.exact ? "✓ Exact" : estimateLabel(r.error)}
                        </span>
                      </td>
                      <td className="px-2 md:px-4 py-2 text-right font-mono tabular-nums">{moneyText(r, r.perCall)}</td>
                      <td className="px-3 md:px-4 py-2 text-right font-mono font-semibold tabular-nums">{moneyText(r, r.perMonth)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {ordered.length > DEFAULT_ROWS && (
                <button
                  type="button"
                  onClick={() => setShowAll(!showAll)}
                  aria-expanded={showAll}
                  className="block w-full border-t border-border py-2.5 text-[13px] font-medium text-primary hover:bg-secondary/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                >
                  {showAll ? "Show fewer" : `Show all ${ordered.length} models`}
                </button>
              )}
            </div>

            <p className="m-0 text-xs text-muted-foreground">
              ✓ Exact = OpenAI's open tokenizer running in your browser. ≈ Estimate = no public tokenizer for that model, see{" "}
              <a href="#accuracy" className="underline">
                how accurate the counts are
              </a>
              . Per call = input plus output tokens, in US dollars, standard rates. Per month = 30 days. Prices checked {PRICES_CHECKED_LABEL} on the{" "}
              <a href={PRICE_SOURCES.Anthropic} target="_blank" rel="noopener noreferrer" className="underline">
                Anthropic
              </a>
              ,{" "}
              <a href={PRICE_SOURCES.OpenAI} target="_blank" rel="noopener noreferrer" className="underline">
                OpenAI
              </a>{" "}
              and{" "}
              <a href={PRICE_SOURCES.Google} target="_blank" rel="noopener noreferrer" className="underline">
                Google
              </a>{" "}
              pricing pages.
            </p>

            <NewsletterSignup
              compact
              className="!mb-0 mt-4"
              heading="The AI Engineer's Brief"
              subtext="One usable thing a week for people building with LLMs. Free."
            />
          </section>

          <section id="accuracy" className="grid gap-x-8 gap-y-6 md:grid-cols-2 scroll-mt-20">
            <div className="space-y-2">
              <h2 className="m-0 text-lg font-semibold">How accurate is this token counter?</h2>
              <dl className="m-0 grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm text-muted-foreground">
                <dt className="font-semibold text-foreground">OpenAI tokenizer</dt>
                <dd className="m-0">
                  GPT-5.5 and GPT-4o are exact: the page runs OpenAI's open o200k_base tokenizer. The GPT-6 family is counted the same way but marked as an
                  estimate, because OpenAI's tokenizer library had no entry for it on {PRICES_CHECKED_LABEL}.
                </dd>
                <dt className="font-semibold text-foreground">Claude tokenizer</dt>
                <dd className="m-0">
                  Not public, so Claude counts are estimates. Anthropic documents about 3.5 English characters per token on Sonnet 4.6 and earlier, and about
                  30 percent more tokens on Claude 4.7 and later. OpenAI's tokenizer averaged 4.70 on our prose, so we scale the exact OpenAI count by
                  1.34 and 1.75.
                </dd>
                <dt className="font-semibold text-foreground">Gemini tokenizer</dt>
                <dd className="m-0">
                  Not public, so Gemini counts are estimates. Google documents about 4 characters per token, so we scale the exact OpenAI count by 1.18.
                </dd>
              </dl>
              <p className="m-0 text-sm text-muted-foreground">
                Scaling the OpenAI count lets an estimate follow how dense your text is: code and JSON use more tokens per character than prose. The
                scale itself comes from figures for English prose, so estimates are least reliable for code, JSON and other languages. We have not yet
                measured their error against the providers' counting APIs; for a billing-grade number, use the provider's own token counting endpoint.
              </p>
            </div>
            <div className="space-y-2">
              <h2 className="m-0 text-lg font-semibold">Tokens per 1,000 words, measured</h2>
              <div className="overflow-hidden rounded-lg border border-border bg-card">
                <table className="w-full border-collapse text-[13px]">
                  <thead>
                    <tr className="border-b border-border text-left text-xs text-muted-foreground">
                      <th scope="col" className="px-3 py-2 font-medium">
                        Text type
                      </th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">
                        Tokens per 1,000 words
                      </th>
                      <th scope="col" className="px-3 py-2 text-right font-medium">
                        Characters per token
                      </th>
                    </tr>
                  </thead>
                  <tbody className="font-mono tabular-nums">
                    <tr className="border-b border-border/50">
                      <th scope="row" className="px-3 py-2 text-left font-sans font-normal">
                        English prose
                      </th>
                      <td className="px-3 py-2 text-right">1,300</td>
                      <td className="px-3 py-2 text-right">4.70</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <th scope="row" className="px-3 py-2 text-left font-sans font-normal">
                        Code (TypeScript, React)
                      </th>
                      <td className="px-3 py-2 text-right">2,237</td>
                      <td className="px-3 py-2 text-right">4.36</td>
                    </tr>
                    <tr>
                      <th scope="row" className="px-3 py-2 text-left font-sans font-normal">
                        JSON, pretty-printed
                      </th>
                      <td className="px-3 py-2 text-right">3,292</td>
                      <td className="px-3 py-2 text-right">2.98</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="m-0 text-xs text-muted-foreground">
                Our own measurement with OpenAI's o200k_base tokenizer (GPT-5.5, GPT-4o) on {PRICES_CHECKED_LABEL}: the text of 74 posts on this site (173,678
                words), 86 of its TypeScript source files and 11 JSON documents (its config files and growth log records). A word is anything between spaces,
                so code and JSON count many symbols per word. Minifying the same JSON cut its tokens by 30 percent. Other models and other text will differ.
              </p>
            </div>
          </section>

          <section aria-labelledby="faq">
            <h2 id="faq" className="mb-2 mt-0 text-lg font-semibold">
              Token counter FAQ
            </h2>
            <div className="border-b border-border">
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0} className="border-t border-border py-2.5">
                  <summary className="cursor-pointer text-[15px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded">{f.q}</summary>
                  <p className="mb-0 mt-1.5 text-sm text-muted-foreground">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <p className="m-0 text-[15px]">
            <span className="text-muted-foreground">Next: </span>
            <Link to="/blog/llm-routing" className="font-semibold text-primary underline-offset-4 hover:underline">
              how LLM routing sends easy prompts to cheaper models
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TokenCounterPage;
