# Research notes and sources

Status tags: **[measured]** we ran it in this project; **[sourced]** read on a web page on the date shown; **[unverified]** from memory or a secondary source: check before quoting. Date of this file: 2026-11-28.

## A. Measured in this project

- **Paytm UPI QR decode [measured, 2026-11-28].** A QR from the Paytm app "receive money" screen (personal-type account, shown with a verified tick) decoded with OpenCV to `upi://pay?pa=<phone-based id>@ptyes&pn=Mr%20<NAME IN CAPITALS>`. Findings: the text is a standard UPI URI; `pa` is the UPI ID; `pn` is URL-encoded and is the account holder's name, not a shop name; there is **no `mc=` (merchant category) field**, so this is a personal-style QR. A printed business or soundbox QR was **not** tested. The parser must read only `pa` and `pn`, URL-decode `pn`, and let the merchant edit the shop name. The `pa` here contains a phone number: never commit it.
- **Groq `openai/gpt-oss-120b` with our agent [measured, 2026-11-29, from the laptop]:** /dev 'Test AI': JSON reply 0.7 s, tool call 0.5 s. Single mode: plan of 3 messages, LLM step 1.4–1.7 s, whole run about 2.6–2.8 s; failed with 'not valid JSON' until `reasoning_effort: low` and `response_format: json_object` were sent (the model's thinking used the token budget). Loop mode: 4–6 tool calls then `submit_plan`, about 5.8 s; once hit HTTP 429 'tokens per minute (TPM): Limit 8000' on the `on_demand` tier, once HTTP 400 'Tool call validation failed'. Quality seen: invented reward promises and product news, Hindi labelled English, Hindi for Marathi customers (all now caught or avoided in code except free-form invented facts).
- **Test fixtures:** use `upi://pay?pa=shop@upi&pn=Sharma%20Tea%20Stall` and a second one with extra fields (`mc=5812&tr=abc123&cu=INR`) to prove the parser ignores unknown fields.

## B. LLM options for the agent (checked 2026-11-28)

Exchange rate used: ₹94 per US dollar (rupee closed at ₹94.20 on 13 Nov 2026 [sourced](https://hdfcsky.com/news/rupee-falls-8-paise-to-close-at-94-20-against-us-dollar); check today's rate). Per-run estimate assumes 20K input and 2K output tokens (our estimate, not measured); 200 runs covers build plus demo.

| Model | $ per 1M in / out | ₹ per run | ₹ for 200 runs | Notes |
|---|---|---|---|---|
| Groq `openai/gpt-oss-20b` | 0.075 / 0.30 | 0.20 | 39 | Prices from a third-party page. Tool use yes, parallel calls no. |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | 0.10 / 0.50 | 0.28 | 56 | Two third-party price pages; one lists higher rates above 100K input tokens (we stay far below). Verify in the Anthropic console. |
| OpenAI `gpt-6-luna` | 0.10 / 0.50 (derived) | 0.28 | 56 | Derived from the Flex table (half of Standard); not stated directly. Function calling not checked for this model. |
| Groq `openai/gpt-oss-120b` | 0.15 / 0.60 | 0.39 | 79 | Tool use and JSON mode yes, parallel no. Listed as 30 RPM, 1K RPD, 8K TPM, 200K TPD; the page did not say whether that is free or Developer. |
| Gemini `gemini-3.1-flash-lite` | 0.25 / 1.50 | 0.75 | 150 | Free tier exists; limits not published on the docs page. |
| Gemini `gemini-2.5-flash` | 0.30 / 2.50 | 1.03 | 207 | Output price includes thinking tokens. |
| OpenAI `gpt-6.1-terra` | 1.00 / 5.00 (derived) | 2.82 | 564 | Derived as above. |
| Gemini `gemini-3.5-flash` | 1.50 / 9.00 | 4.51 | 902 | Thinking tokens count as output. |

- **Correction:** `llama-3.3-70b-versatile` on Groq is not in the rate-limit table we read, and a third-party page shows it as sales-only. Do not plan around it.
- Groq tool-use table lists tool use and JSON mode for gpt-oss-20b/120b, qwen3.8-27b, minimax-m2.7, muse-spark-open, llama-3.3-70b, llama-3.1-8b. Groq marks qwen, minimax and muse-spark as **preview** ("not for production"). A community thread titled "gpt-oss-120b ignoring tools" exists (title only; not read): test tool calling before relying on it.
- Cerebras: $5 trial credit expiring after 30 days; `gpt-oss-120b` is 5 requests/min on the trial.
- OpenAI marks GPT-5 mini deprecated; there is no free API tier.
- **Decision rule:** cost is not the deciding factor (all options are under about ₹900 for 200 runs). Choose on tool-call reliability and on Hindi/Marathi message quality: run the same prompt on two models and have the user read the output. Keep the provider in `.env`.
- Sources: [Groq models](https://console.groq.com/docs/models), [Groq tool use](https://console.groq.com/docs/tool-use/overview), [Groq rate limits](https://console.groq.com/docs/rate-limits), [Groq prices (third party)](https://www.morphllm.com/groq-pricing), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing), [OpenAI pricing](https://developers.openai.com/api/docs/pricing), [Haiku 5.5 price](https://www.aipricing.guru/models/claude-haiku-5-5/), [Cerebras limits](https://inference-docs.cerebras.ai/support/rate-limits).

## C. Paytm and WhatsApp facts

- **Merchant scale [sourced earlier, re-verify the URL before quoting]:** 4.9 crore registered merchants and 1.51 crore merchant subscriptions in Q4 FY26, as reported by Paytm. The deck uses exactly this wording. The earlier blog title said "storefronts" while the body said "merchant subscriptions": use "merchant subscriptions".
- **Paytm Payment Gateway [sourced earlier, unverified for hackathon teams]:** a staging environment (`securestage.paytmpayments.com`) with a Test MID and Merchant Key from the dashboard API-keys section; production keys need an activated account. Payment status via callback and Transaction Status API. Whether hackathon teams can get staging keys without full onboarding is **unknown**; a teammate is trying, otherwise ask a Paytm mentor.
- **Dynamic QR per transaction:** described as enterprise-only [unverified]; not usable for us.
- **Paytm AI Soundbox [sourced earlier]:** alerts, summaries, voice help, "customer notifications"; the page lists "more contextual merchant engagement" as a direction and describes no retention tool. The merchant app was **not** checked.
- **WhatsApp Business [sourced earlier, unverified detail]:** has QR codes and short links, labels, catalog, broadcast and an AI business agent; some features are limited to eligible users in select countries. We use only free `wa.me` prefilled links: no API, no cost, the merchant taps send.

## D. Services we depend on

- **Open-Meteo** forecast API: free, no key, fair-use; attribute it; cache 30 min per lane. Use `hourly=precipitation_probability,precipitation&timezone=Asia/Kolkata&forecast_days=1`.
- **MapLibre GL JS** with the CARTO Positron style (`https://basemaps.cartocdn.com/gl/positron-gl-style/style.json`), keep the attribution (CARTO, OpenStreetMap contributors). 3D building extrusion is optional: try a `fill-extrusion` layer on the style's building layer; if it is not available, use pitch and tilt only.
- **`wa.me` links:** `https://wa.me/<country code + number, digits only>?text=<URL-encoded text>`. A tap opens WhatsApp with the text ready; the app cannot know if the user pressed send.
- **Camera and HTTPS:** browsers allow the camera only on HTTPS or `localhost`, so phones need an HTTPS URL. Vercel gives one automatically (`https://<project>.vercel.app`), which is why we deploy there instead of tunnelling to a laptop. [browser rule is standard; Vercel's automatic HTTPS was not re-read today, so treat it as unverified until the first deploy]
- **Vercel [sourced 2026-11-28]:** Hobby is free; functions run up to 300 s with Fluid compute (default and maximum on Hobby); 1,000,000 function invocations and 100 deployments per day included; default function region is Washington D.C. (`iad1`) and can be changed. Pages: [functions limits](https://vercel.com/docs/functions/limits), [Hobby plan](https://vercel.com/docs/plans/hobby). Non-commercial-use terms not read.
- **Supabase [sourced 2026-11-28]:** Free plan: 2 active projects, 500 MB database, 5 GB egress, 50,000 monthly active users, 1 GB storage; free projects are paused after 1 week of inactivity; Pro from $25/month ([pricing](https://supabase.com/pricing.md)). For serverless use the transaction pooler (port 6543) and disable prepared statements; for IPv4-only networks use the session pooler (port 5432); the direct connection is IPv6-only unless the IPv4 add-on is bought ([connect docs](https://supabase.com/docs/guides/database/connecting-to-postgres)).

## E. To check before the event

1. Event rules: is pre-built code allowed; start time; pitch length; judging criteria.
2. A real business or soundbox Paytm QR decoded with our parser.
3. Paytm gateway test keys (teammate).
4. What Paytm's merchant app already offers for repeat customers.
5. LLM tool calling with our real tools on the chosen provider; Hindi and Marathi output read by a native speaker.
6. Venue Wi-Fi; phone hotspot as backup; the backup demo video.
