# Macro Atlas authoring contract

Audience: an intermediate learner (Chinese, reads English terms) who knows news-level macro and wants the *whole system* understood from first principles, organized around Blanchard *Macroeconomics* (8e). Language: Chinese prose, English terms in parentheses on first use. Dark theme only.

## Pipeline per lesson (four independent agents, never the same agent for two roles)
1. **K – knowledge author** → `docs/lessons/<id>-knowledge.md` (the source of truth; UI-independent).
2. **P – page author** → `lessons/<id>.js` using `atlas.js` (format below; exemplar: `docs/example-lesson.js`). Must render every essential concept/relationship of the manuscript.
3. **VA – accuracy reviewer** → `docs/lessons/<id>-review-accuracy.md`. Adversarial: tries to *disprove* each claim, equation, sign, number, source. Checks both manuscript and rendered page text.
4. **VC – completeness + rendering reviewer** → `docs/lessons/<id>-review-completeness.md`. Compares page against textbook scope and manuscript, finds omissions/misleading simplifications, and runs `node tools/qa.js <id>` and LOOKS at screenshots.
Any blocking finding sends the work back to K or P (a *fresh* author agent gets the review file), then both reviewers re-check. A lesson is done only when both reviews say PASS with zero blocking items.

## Rigor rules (all roles)
- Correctness over coverage over polish. Never invent citations, numbers, quotes, chapter numbers, URLs. Verify every external source with WebFetch/WebSearch; record access date. If you cannot verify, say "未验证" in the doc and do NOT put it on the page as fact. Do not claim to have read the Blanchard text unless you actually consulted it; describe scope by topic ("Blanchard 8e 讲授的主题范围") and mark chapter numbers as unverified unless confirmed from a TOC found online.
- Every illustrative number must be labeled 示意/illustrative; every empirical number needs period, units, source URL, and a note on revisions/definition.
- Always separate: **identity** (accounting, always true) / **behavioral assumption** / **equilibrium condition** / **empirical evidence**. Distinguish nominal/real, stock/flow, gross/net, ex ante/ex post.
- Every causal edge: direction, sign, horizon, assumptions, a counterexample/exception. Follow relationships in *both* directions where economically meaningful (feedbacks).
- No wall of text: short lead + diagram first, detail progressively disclosed (`details` blocks), but nothing essential omitted.

## Knowledge manuscript (`<id>-knowledge.md`) must contain
1. Scope & competency (what the learner can do after; what is deliberately deferred to which lesson id, and why).
2. Concept inventory with precise definitions (term, 英文, definition, unit/type: stock|flow|ratio|price…, identity|behavior).
3. Relationship table: every directed relationship (from → to, kind: identity/behavioral/policy/feedback, sign, horizon, assumptions, exceptions, real-world example).
4. Equations: each with variable definitions/units, derivation steps, assumptions, domain of validity, kind label.
5. Mechanisms as numbered causal chains incl. feedback loops, both directions.
6. Worked numerical examples (fully reconciled; label illustrative) and 1–2 real dated cases with verified sources (period, units, source URL, limitations).
7. Misconceptions & counterexamples; things the model cannot explain.
8. Quiz bank (≥8: calculation, scenario, interpretation, concept) with answers and rationale.
9. Source list with verification status. 10. Self-review log: list what you checked and what remains uncertain.

## Page format (`lessons/<id>.js`)
Call `Atlas.register({...})`; shape as in `docs/example-lesson.js`: `id, summary, objectives[], prerequisites[], blanchard, sections[{id,title,lead,blocks[]}], quiz[], sources[], related[]`. Do **not** set `title/en/group` (taken from curriculum.js). Block types: `text, equation(kind: identity|behavior|equilibrium|definition), derivation, callout(tone: pitfall|counter|note|example|data|identity), table, details, diagram, chart, custom, quiz`.
- **Diagram** (`nodes`, `edges`, optional `zones`, `layers`, `controls+compute`): node `kind` actor|market|var|stock|policy|shock|outcome; edge `kind` money|real|causal|identity|policy|feedback. Every node and edge MUST have its own `info` (`what` required; add `how, formula, sign, horizon, assumption, example, counter, pitfall` where meaningful) — no duplicated prose. Use `via`/`bend` to separate opposite-direction edges. Use `layers` to split dense systems into readable views rather than dropping relationships. `node.goto = sectionId` links into the lesson. `compute(v)` returns `{readouts, nodes:{id:{sub,tone}}, edges:{id:{width,label,active}}, message}` so sliders change geometry/labels/highlighting.
- **Chart**: `x,y` axes (fixed min/max preferred), `series[{id,label,pts,info}]`, `marks`, `vlines/hlines/bands`; `compute(v)` for interactive curves (IS, LM, Phillips, …) or static `series` for real data. Real-data charts need a source and period in `caption`.
- **Lesson structure**: section 1 opens with an overview diagram of the *whole lesson system* (nodes `goto` the sections). Then one section per sub-mechanism, each starting with a visual. Include ≥1 sourced real-data chart or table, ≥1 interactive worked example, ≥1 derivation, ≥1 counterexample, ≥8 quiz questions (mix of calculation/scenario/chart-reading/concept; each with `why` and `section`). Quantity is not the goal: every visual must answer a stated `question`.
- SVG sizes: `w` 640–800; font ≥14 effective; avoid label/edge/node collisions. Keep each diagram ≤ ~14 nodes; split with layers otherwise.
- No external scripts, fonts, or network calls at runtime. ES2019, no modules.
- Test: `node tools/qa.js <id>` (needs lesson built via `?load=`). It must report 0 issues and you must inspect the screenshots in `qa/<id>/{desktop,mobile}/` yourself.

## Abbreviations / glossary (mandatory, added after round 1)
Every English abbreviation or acronym that appears in visible page text (text, diagram node/edge labels and `info`, chart labels, tables, quiz, equations' prose, sources notes) must have a glossary entry. The engine auto-detects them and shows a tooltip on hover/focus/tap; it needs no markup in the lesson.
- Global entries: `glossary.js` → `window.ATLAS_GLOSSARY = { KEY: [English full name, 中文名, 一句话解释(≤60字，准确、不夸大)] }`. Keys are matched case-sensitively as whole tokens (not inside longer alphanumeric tokens). Reuse existing keys; never redefine an existing key differently.
- Lesson-specific entries (local symbols like `E1`, `Y0`, variable letters, or an abbreviation whose meaning here differs from the global one): put `gloss: { KEY: [en, zh, note] }` in `Atlas.register({...})`; these override the global entry on that lesson's page only.
- Page authors (P): after writing the page, run `node tools/glosscheck.js <id>` — it lists every all-caps token / FRED series id / abbreviation on the rendered page that has no glossary entry. Add entries (global if general, `gloss` if local) until it reports none. Math variables inside equation strings that are single letters (Y, C, I, G, T, r, i, π…) are defined in the equation's symbol table and need no glossary entry; multi-letter symbols (NX, NL, MS, MD, WS, PS…) do.
- The entry's explanation is a factual claim and falls under the rigor rules. Do not guess a full name; verify (the reviewers VA will check glossary entries for that lesson).
