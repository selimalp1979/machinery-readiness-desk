# Machinery Readiness Desk

EU Machinery Regulation (EU) 2023/1230 applies from **20 January 2027** and replaces Directive 2006/42/EC. Thousands of small machinery makers, many of them agricultural machinery exporters outside the EU, now have to answer three questions for every product: does the Regulation apply, which conformity procedure is allowed, and is the instructions manual complete. Getting the second one wrong is expensive: a PTO drive shaft, for example, moves to Annex I Part A and can no longer be self-certified.

This project turns that question set into two small agentic websites for the Open Agentic Web.

**Live:** desk at https://machinery-readiness-desk.netlify.app and rulebook at https://machinery-rulebook.netlify.app (each on its own origin).

| Site | What it does | Agents | Website actions |
|---|---|---|---|
| `machinery-desk/` | Checks a product, keeps a readiness list in the visitor's tab and issues a numbered readiness report | `readiness_desk` (front) and `instructions_checker` (internal specialist) | `get_desk_state`, `assess_product`, `check_instructions` (reads), `add_product`, `remove_product` (writes), `issue_report` (irreversible, confirmed in a dialog) |
| `machinery-rulebook/` | Public reference: short readings of 12 provisions with their article and the EUR-Lex source | `rulebook_librarian` | `list_topics`, `get_provision`, shared through its bridge with every site |

The desk calls the rulebook as a **peer on a second origin**, only after the visitor agrees on the consent card. The rulebook receives the request text only: never the readiness list, the chat history or the visitor's key handling.

## Grounded by design

The model never decides the law. `rules.js` holds the rules as data with their references, and plain functions decide:

- scope and exclusions (Article 2), including the tractor exclusion of Article 2(2)(i) and "except machinery mounted on those tractors";
- Annex I Part A and Part B categories and the modules Article 25(2) to (4) allow;
- the duties of digital instructions (Article 10(7)) and of products for non-professional users;
- the 24 minimum contents of the instructions for use, Annex III 1.7.4.2(1) items (a) to (x);
- the transitional rule of Article 52 and the dates of Article 54, as corrected in OJ L 169 of 4 July 2023.

The page's own form and the assistant call the same functions, so both give the same answer. Every fact was read from the consolidated text `02023R1230-20260727` on EUR-Lex on 11 December 2026. It is a reading aid, not legal advice.

## How the conformance points are met

1. Two networks with `agent-manifest.json`, `<network>.network.json`, `links.json` and discovery files, served over HTTPS.
2. Runs entirely in the browser with the runtime in `runtime/`; the visitor brings their own key (BYOK, default router Otari).
3. The front agent calls an internal agent (`instructions_checker`) and grounded website actions.
4. The desk loads the rulebook from a second origin after the consent card; `peer_policy` is closed and only the rulebook's origin is in `allowed_peers`.
5. The key stays with the visitor's router; the rulebook gets only the request text.
6. The readiness list is page state and never leaves the desk; the partner rules forbid product or company names in requests.
7. Errors are visible: an invalid network, a composition cycle, a denied origin and a stale report version each fail with a message (`machinery-desk/tests/conformance.test.mjs` and `agentified.test.mjs`). Over-budget requests are stopped by the runtime's per-turn limits, and a test keeps every model call under 16,000 characters.

## Run locally

```shell
# from the agentify-website skill of cognizant-ai-labs/agentic-web
node SKILL/scripts/serve_site.mjs machinery-desk --port 8080
node SKILL/scripts/serve_site.mjs machinery-rulebook --port 8081
node SKILL/scripts/check_partner.mjs http://localhost:8081/machinery_rulebook --origin http://localhost:8080
node --test "machinery-desk/tests/*.test.mjs"      # 24 tests
node --test "machinery-rulebook/tests/*.test.mjs"  # 5 tests
```

To publish, host each folder on its own origin (the `_headers` files set the CORS and sandbox headers for Cloudflare Pages or Netlify), then point the desk at the rulebook:

```shell
cd machinery-desk && node set-partner.mjs https://<rulebook-host> SKILL
```

## Credits

Built with Claude (Anthropic) on the Open Agentic Web starter (`cognizant-ai-labs/agentic-web`, Apache-2.0). The runtime in each `runtime/` folder is copied unchanged from that starter. Regulation text: EUR-Lex, © European Union. No third-party fonts, images or logos are used.
