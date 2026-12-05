// Model list and prices for the tools section. One place to update when a
// provider changes a price or ships a model. Prices are US dollars per one
// million tokens, standard (non-batch) rates, read from each provider's own
// pricing page on PRICES_CHECKED_ON.

export const PRICES_CHECKED_ON = "2026-12-05";
export const PRICES_CHECKED_LABEL = "5 Dec 2026";

export const PRICE_SOURCES = {
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  OpenAI: "https://platform.openai.com/docs/pricing",
  Google: "https://ai.google.dev/gemini-api/docs/pricing",
} as const;

export type Provider = keyof typeof PRICE_SOURCES;

// How a token count is produced for a model:
//  o200k       exact, OpenAI's open o200k_base tokenizer running in the browser
//  gpt6        o200k_base count shown as an estimate (no tokenizer published for this family)
//  claude-new  estimate, Claude 4.7 and later (newer tokenizer)
//  claude-prev estimate, Claude Sonnet 4.6 and earlier
//  gemini      estimate, Gemini
export type TokenizerFamily = "o200k" | "gpt6" | "claude-new" | "claude-prev" | "gemini";

export interface LlmModel {
  id: string;
  name: string;
  provider: Provider;
  family: TokenizerFamily;
  /** USD per 1M input tokens. */
  input: number;
  /** USD per 1M output tokens. */
  output: number;
  /** Higher rates that apply when the prompt is longer than `above` tokens. */
  longPrompt?: { above: number; input: number; output: number };
}

export const LLM_MODELS: LlmModel[] = [
  { id: "claude-fable-5-2", name: "Claude Fable 5.2", provider: "Anthropic", family: "claude-new", input: 8, output: 40 },
  { id: "claude-opus-5-5", name: "Claude Opus 5.5", provider: "Anthropic", family: "claude-new", input: 4, output: 20 },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", provider: "Anthropic", family: "claude-new", input: 2, output: 10 },
  {
    id: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    family: "claude-new",
    input: 0.1,
    output: 0.5,
    longPrompt: { above: 100_000, input: 0.5, output: 2.5 },
  },
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: "Anthropic", family: "claude-prev", input: 3, output: 15 },
  { id: "gpt-6.2-astra", name: "GPT-6.2 Astra", provider: "OpenAI", family: "gpt6", input: 8, output: 40, longPrompt: { above: 272_000, input: 16, output: 60 } },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", provider: "OpenAI", family: "gpt6", input: 2, output: 10, longPrompt: { above: 272_000, input: 4, output: 15 } },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", provider: "OpenAI", family: "gpt6", input: 1, output: 5, longPrompt: { above: 272_000, input: 2, output: 7.5 } },
  { id: "gpt-6-luna", name: "GPT-6 Luna", provider: "OpenAI", family: "gpt6", input: 0.1, output: 0.5, longPrompt: { above: 272_000, input: 0.2, output: 0.75 } },
  { id: "gpt-5.5", name: "GPT-5.5", provider: "OpenAI", family: "o200k", input: 5, output: 30, longPrompt: { above: 272_000, input: 10, output: 45 } },
  { id: "gpt-4o", name: "GPT-4o", provider: "OpenAI", family: "o200k", input: 2.5, output: 10 },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", provider: "Google", family: "gemini", input: 4, output: 20 },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", provider: "Google", family: "gemini", input: 3, output: 15 },
  { id: "gemini-4-hydrogen", name: "Gemini 4 Hydrogen", provider: "Google", family: "gemini", input: 1.5, output: 7.5 },
];

export const DEFAULT_MODEL_ID = "claude-sonnet-5-5";
