# Growth agent

## 1. What it is and is not

A scoped AI step that, once a day or on demand, looks at **one shop's own data** and proposes **at most 3 messages** for the merchant to approve. The merchant sees the reason for each and a visible trace of what was checked.

It is **not** a chat assistant, it **never sends** anything, it does not train or fine-tune a model, it does not give pricing or inventory advice, and it never sees another shop's customers.

**How to describe it (allowed):** "An LLM with tools and guardrails. It picks only from customers our code already cleared. Outcomes are remembered in the prompt, not by training. You tap send."
**Not allowed:** "autonomous", "predicts", "guarantees", "increases sales".

## 2. Modes (env `AGENT_MODE`, per-run override from the UI)

- **loop**: the LLM calls tools (max `agent.max_tool_calls`, about 6 expected) and ends by calling `submit_plan`.
- **single**: our code calls the same tools in order, builds one context blob, and makes **one** LLM call that returns JSON proposals. The trace still lists each tool step, labelled honestly as "gathered by code", and the run is labelled "AI step in a workflow", not an autonomous loop.
- **rules**: no LLM. Deterministic ranking plus templates (section 6).

All three return the same `AgentRun` + `Nudge` objects. **Automatic fallback** loop → single → rules on timeout (`agent.llm_timeout_s`), provider error, or invalid output twice. When a fallback happens, `fallback_used = true` and the trace says so plainly ("LLM unavailable, used rules"). Never hide a fallback.

## 3. Tools (`src/server/agent/tools.ts`; each takes `shop_id`, returns small JSON under about 1.5 KB; all read-only)

| Tool | Returns |
|---|---|
| `list_candidates()` | up to `candidate_limit` customers **already filtered in code** for active consent and cooldown: `customer_id`, `first_name`, `language`, `visits`, `last_visit_days`, `usual_hour`, `usual_weekday` |
| `get_customer_history(customer_id)` | last 10 visit dates at **this shop only** |
| `get_slow_hours()` | `slowest_window` ("15:00–17:00"), visits by hour for the last 28 days, `n_visits` (if `n_visits` is small, says "too few visits to call a slow window") |
| `get_weather()` | `{ rain_window, max_precip_probability, source }` or `{ available:false }` |
| `neighbour_shops()` | opted-in shops within `neighbour_radius_m`: `shop_id`, `name`, `category`, `distance_m`, `complementary`, `reward_text`, `link` |
| `todays_special()` | the merchant's one-liner for today, or null |
| `recent_nudges()` | proposals and outcomes of the last 14 days at this shop |
| `submit_plan(proposals)` | loop mode only: the final structured output |

## 4. Output schema (one proposal)

```json
{
  "customer_id": 12,
  "kind": "winback | slow_hour | neighbour | special",
  "neighbour_shop_id": null,
  "send_window": "today 4–6 PM",
  "reason": "Came 4 times, last visit 11 days ago.",
  "message_text": "Priya ji, 11 din ho gaye! … ",
  "message_lang": "hi",
  "english_gloss": "Priya, it has been 11 days! …",
  "used_facts": [{ "fact": "last_visit_days", "value": 11 }, { "fact": "rain", "value": 80 }]
}
```

## 5. Guardrails (code, after the LLM; they are what makes the demo safe)

1. `customer_id` must be in this run's `list_candidates` result. Otherwise drop the proposal (trace: "1 dropped: not an allowed customer").
2. Consent and cooldown are already enforced by `list_candidates`; re-check right before saving.
3. Caps: at most `max_proposals_per_run` per run and `max_proposals_per_shop_per_day` per day including earlier runs.
4. `message_lang` must equal the customer's language; otherwise use the template for that language.
5. **Fact check:** every item in `used_facts` must match tool data from this run (days since last visit, visit count, rain probability at or above `rain_probability_threshold` and category in `rain_mention_categories`, special text equal to `todays_special`, reward text equal to the shop's or the neighbour's `reward_text`). Every number written in `message_text` must be an allowed value (a fact value, a distance, or a number inside an allowed reward or special text). On failure, replace the message with the template version and record "message replaced by template: <reason>".
6. Length at most `message_max_chars`; no URLs, phone numbers or emoji walls from the LLM. **Code appends** the shop's join link (or the neighbour's link with `?from=<this shop code>`) and a short stop link `…/x/<stop_token>`.
7. No discounts, prices or promises that are not in the merchant's `reward_text` or today's special. No fake urgency ("only 2 left").
8. The reason string shown to the merchant is **built by code from the facts**, not taken from the LLM, so the explanation can never disagree with the data.

## 6. Rules mode (no LLM) and starter templates

Score per candidate: `min(visits,10)*2 + min(last_visit_days,30)/3 + (usual_hour inside slow window ? 3 : 0)`. Take the top `max_proposals_per_run`. Choose `kind`: `winback` if `last_visit_days >= winback_after_days` and `visits >= min_visits_for_winback`; else `special` if a special exists; else `neighbour` if a complementary neighbour exists and `visits >= 2`; else `slow_hour`. Add the rain sentence only if weather allows it.

Starter templates (Roman Hindi and Marathi; **unreviewed: ask the user to read them**):

- winback en: "Hi {name}, it's been {days} days! {shop} is looking forward to seeing you. Come by today?"
- winback hi: "{name} ji, {days} din ho gaye! {shop} mein aapka intezaar hai. Aaj aaiye?"
- winback mr: "{name}, {days} divas zale! {shop} madhe tumchi vaat pahtoy. Aaj yeta ka?"
- special en: "Hi {name}! Today at {shop}: {special}. See you soon?"
- special hi: "{name} ji, aaj {shop} mein: {special}. Aaiye na!"
- special mr: "{name}, aaj {shop} madhe: {special}. Ya na!"
- neighbour en: "Hi {name}! Our neighbour {other} ({distance} m away) has: {other_reward}. Say hi from {shop}."
- neighbour hi: "{name} ji, hamare padosi {other} ({distance} m door) mein: {other_reward}. {shop} ki taraf se namaste!"
- neighbour mr: "{name}, aamche shejari {other} ({distance} m javal) yethe: {other_reward}. {shop} kadun namaskar!"
- rain suffix en: " It's going to rain this evening."
- rain suffix hi: " Shaam ko baarish hai."
- rain suffix mr: " Sandhyakali paus aahe."

The English gloss for the merchant is produced from the English template with the same values.

## 7. Prompt skeleton (loop and single modes)

System: "You help the owner of {shop_name} ({category}) bring customers back. You may only use data returned by tools. Propose at most {n} messages, each for a different customer from list_candidates. For each, give kind, send_window, message_text in the customer's language (short, warm, one reason, no discounts that are not in the shop's reward or today's special), an English gloss, and used_facts listing the exact facts you relied on. Do not invent prices, offers, names or numbers. If there is nothing good to send, return an empty plan and say why."

Tool results are passed back verbatim. Temperature low. The model is told that code adds links and the footer.

## 8. Trace (the demo "wow")

The trace is a list of steps written **by code** in plain language, for example:
1. Checked slow hours → "Quietest window: 3–5 PM (28 days, 61 visits)".
2. Looked at regulars → "14 customers with consent; 11 not messaged this week".
3. Checked weather → "Rain likely 5–8 PM (80%)".
4. Checked neighbours → "Meena Bakery, 180 m, complements tea".
5. LLM drafted 3 messages → "Provider/model, duration".
6. Guardrails → "1 message replaced by template (number not in the data); 0 customers dropped".

The UI renders it as a vertical timeline above the proposal cards.

## 9. Outcome memory (in-context only)

`recent_nudges()` includes for each past proposal whether the customer came back within `scoreboard.return_window_days`. The prompt may use that ("the winback message to a 10-day-lapsed customer led to a return 2 of 5 times"), but code supplies the numbers; the LLM cannot invent them. Below `min_messages_to_show_ratio` messages, say there is too little history.

## 10. Tests (smoke only)

Rules mode returns at most 3 proposals; a non-consenting customer never appears; a customer messaged within 7 days never appears; a message with a number not in the data is replaced; fallback chain works when the provider URL is invalid. Use a fake LLM that returns canned JSON for the loop and single modes.
