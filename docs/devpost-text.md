# Devpost project text (draft)

**Project name:** Machinery Readiness Desk

**Tagline:** Two agentic websites that tell machinery makers what EU Machinery Regulation 2023/1230 means for each product, with the article behind every answer.

## Inspiration
From 20 January 2027 every machine placed on the EU market must meet Regulation (EU) 2023/1230. Small makers, many of them agricultural machinery exporters outside the EU, have to work out scope, the Annex I category, the allowed conformity modules and the new rules for digital instructions, mostly from a long legal text in a second language. A wrong answer can mean a product that cannot be sold, or a notified body brought in too late.

## What it does
- **Machinery Readiness Desk** checks a product kind against the Regulation: in scope or excluded (Article 2), Annex I Part A or B, the modules Article 25 allows, whether a notified body is needed, the duties for digital instructions (Article 10(7)) and the transitional rule (Article 52). It lists which of the 24 minimum instruction contents of Annex III 1.7.4.2 are missing, keeps a readiness list in the visitor's tab and issues a numbered readiness report after a confirmation dialog.
- **Machinery Rulebook** is a public reference site on a second origin. Its bridge shares two read-only lookups with any agent site.
- The desk's agent asks the rulebook for the wording of an article, only after the visitor allows it on the consent card.

## How we built it
Built on the Open Agentic Web starter runtime, copied unchanged. The rules live in one data module with references, read from the consolidated EUR-Lex text 02023R1230-20260727; plain functions decide, and the page's form and the agent's website actions call the same functions. The desk network has a front agent and an internal specialist for the instructions check; tools are grounded website actions with read, write and irreversible effects. 29 automated tests run the real runtime with a scripted model. The project was built with Claude (Anthropic) as the coding assistant.

## Challenges
Keeping the model out of legal decisions; reading a regulation whose application date was corrected after publication (14 to 20 January 2027, OJ L 169); and keeping each model call under the size budget while the product list has 35 kinds.

## What we learned
A small deterministic core makes an agent trustworthy in a regulated domain, and the partner model of the Open Agentic Web is a natural fit for a shared, public rulebook that many industry sites can call.

## What's next
Turkish and German pages, more product groups (lifting, agricultural sprayers), and a template for the EU declaration of conformity.

**Built with:** JavaScript, HTML, CSS, Open Agentic Web runtime, HOCON, EUR-Lex, Claude.

**Links:** desk https://machinery-readiness-desk.netlify.app, rulebook https://machinery-rulebook.netlify.app, repository https://github.com/selimalp1979/machinery-readiness-desk, demo video (to be added).
