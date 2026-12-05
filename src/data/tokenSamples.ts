// Sample texts for the token counter. Kept free of imports so the Node
// measurement script can load this file directly.

export const SAMPLE_PROMPT = `You are a support assistant for an online store. Please make sure to answer the customer question using only the order record below. If the record does not contain the answer, say so and offer to connect a human agent.

Order record:
- Order 48213, placed 28 November, two items, shipped 30 November
- Carrier tracking shows "out for delivery"

Customer question: Where is my order and can I still change the delivery address?`;

export const SAMPLE_CODE = `def retry(fn, attempts=3, delay=0.5):
    for i in range(attempts):
        try:
            return fn()
        except TimeoutError:
            if i == attempts - 1:
                raise
            time.sleep(delay * 2 ** i)`;

export const SAMPLE_JSON = JSON.stringify(
  {
    orders: [
      { id: 48213, status: "out_for_delivery", items: 2, total: 64.5, placed: "2026-11-28" },
      { id: 48377, status: "shipped", items: 1, total: 19.99, placed: "2026-11-30" },
      { id: 48402, status: "processing", items: 4, total: 132.0, placed: "2026-12-01" },
      { id: 48519, status: "delivered", items: 1, total: 8.75, placed: "2026-12-02" },
      { id: 48560, status: "cancelled", items: 3, total: 45.2, placed: "2026-12-03" },
    ],
  },
  null,
  2,
);

// Exact o200k_base count of SAMPLE_PROMPT, so the first view shows a real GPT
// number before the tokenizer has been downloaded. Checked by
// scripts/tools/measure-tokens.mjs; update it if the sample changes.
export const SAMPLE_PROMPT_O200K = 91;
