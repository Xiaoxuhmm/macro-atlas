# Glossary part A notes (lessons 01.1, 01.2, 01.3, 02.1, 02.2, 02.3)

## Deliverables
- `docs/glossary-parts/A.js`: `window.ATLAS_GLOSSARY_A`, 122 global entries (agencies, accounting terms, price/labour terms, IS/LM and policy-rate terms, FRED series ids).
- Per-lesson `gloss: {...}` inserted (before `id:`) in lessons 01.1, 01.2, 01.3, 02.1, 02.2, 02.3. Nothing else in those files was changed (diffed against a backup: 0 removed lines).
- Why R/E/M/C/W/A/B labels are per-lesson, not global: their meaning differs by lesson. R = row of that lesson's relationship table (all six lessons agree on this). E = numbered equation (all lessons; 02.1 also has an E index table). M = mechanism / causal chain, but M1..M6 name different things in each lesson. C (01.1 only) = concept-table number; W1/W2 (01.1) = illustrative worked examples; A#/B# (02.3) = worked-example rows (A = policy-rate IS-LM, B = classical LM). Texts for R/E were extracted programmatically from each page's own tables and equation titles.
- Q1..Q4 are global (quarter). `M1/M2` in 02.2 is overridden to mean the money aggregates, because that one occurrence is not the mechanism label.

## Verification sources (accessed 2026-12-06)
- FRED series pages (title, units, frequency): PCEC, GPDI, GCE, NETEXP, EXPGS, IMPGS, FPI, CBI, GDPA, GNPA, GDIA, W994RC1A027NBEA, AD01RC1A027NBEA, IEABC, GDPC1, GDPDEF, CPIAUCSL, CPILFESL, PCEPI, PCEPILFE, GDPPOT, UNRATE, U6RATE, FEDFUNDS, DFF, DFEDTAR (discontinued), DFEDTARU, DFEDTARL, WALCL, WRESBAL, RRPONTSYD, USREC.
- BLS Employment Situation Table A-15 (https://www.bls.gov/news.release/empsit.t15.htm): U-1 to U-6 definitions, marginally attached, discouraged, part time for economic reasons.
- Fed Board press releases / Federal Register (June-July 2021) via search: IORR and IOER replaced by single IORB effective 2021-07-29; FRED discontinued IOER/IORR.
- Remaining standard expansions (BEA, BLS, NBER, SNA, NIPA, CFC, GOS, NOS, IVA, NPISH, OER, CPS, ICP, WEO, FEDS, FHLB, TGA, EFFR, ARRA, journal names) were written from established knowledge, not re-fetched; the VA reviewer may want to spot-check them. EFFR is described as the volume-weighted median, per the New York Fed's definition.

## Omitted / not covered (no tooltip, by design)
- `Chodorow-Reich` (author surname, 02.1): not an abbreviation.
- `Ac0` (02.1 info panel): text-join artifact of the node label "自主支出 A" followed by "c0+Ī+G−c1T"; not a real token.
- `Ample-Reserves` (02.2): hyphenated English phrase inside a source title.
- Compound tokens that glosscheck reports because `/` is treated as part of a token (e.g. GNI/GNP, PCE/GDPDEF, L/N, E/N, Y/Y, Q4/Q4, WP/13/10, MD/P, MS/, R/15, IS/LM, OMO/QT, M/P, A/NW, NW/NW, D/Y, FRED/BEA, BLS/BEA, CFC/, DIY/, ICP/World, IOR/IOER, IORB/, DFEDTARU/DFEDTARL). The engine's matcher uses whole-token boundaries where `/` is a separator, so each component that has an entry (GNI, GNP, PCE, GDPDEF, Q4, IS, OMO, QT, ...) still gets its tooltip; single-letter variables (L, N, E, U, Y, R, H, P, M, D) are defined in equation symbol tables per AUTHORING.md. After my entries, glosscheck reports only these artifacts plus the two items above.

## Ambiguous keys / judgment calls
- `IOR` (02.2): the page uses it as a generic "interest on reserves" and as "更早为 IOR/IOER". Fed's official abbreviations were IORR (required) and IOER (excess). I defined IOR neutrally as the generic term; if the page author meant IORR specifically, adjust.
- `IS`, `LM`, `IS-LM-PC`: expansions follow Blanchard's naming (Investment-Saving; Liquidity-Money; IS-LM-PC = IS-LM with Phillips curve). Not re-verified against the book text (not consulted).
- `MA`, `PTER`, `YD`, `KT`, `TR`, `IC`, `VA`, `SD`, `DI`, `FA`, `NFI`, `NCT`, `CU`, `ON`, `IM`, `A0`, `Y0` are lesson-local (`gloss`), because they are site notation or collide with other meanings (SD = standard deviation, MA = moving average, VA = reviewer role in AUTHORING.md). `Y0` has two different local meanings (02.1 baseline equilibrium output; 02.3 reference output in the interest-rate rule).
- 01.3 `M1` meaning ("名义 GDP = 价格 × 实际产出" chain) is inferred from its single use on the page ("名义 GDP 增长 = 经济增长" pitfall, "M1 反方向"); worth a glance by the page author.
- 02.2 `M4` is the regime comparison (corridor / floor / textbook) per the table note "本课知识稿 M4".
- 02.3 has no A2 entry (not rendered on the page).
- `FY2024` / `FY2025` gloss states US federal fiscal years (Oct 1 to Sep 30), which is what the page's cases use.
