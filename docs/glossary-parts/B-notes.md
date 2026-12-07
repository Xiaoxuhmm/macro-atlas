# Glossary part B notes (lessons 02.4, 02.5, 03.1, 03.2)

## Verification
- FRED series titles: fetched each series page on fred.stlouisfed.org (page <title>) for BAA10Y, DGS10, DFF, FEDFUNDS, BAMLH0A0HYM2, GDPC1, USREC, UNRATE, TEDRATE (FRED marks it DISCONTINUED), JTSJOL/JOR/HIL/TSL/QUL/LDL, UNEMPLOY, UEMP27OV, UEMPMEAN, UEMPMED, CIVPART, LRUNTTTTUSA156S (annual, not seasonally adjusted), PRS85006173, CPIAUCSL, PCEPILFE, NROU.
- Other acronyms (agencies, programs, journals, instruments) are standard names written from knowledge, not individually web-checked; model symbols and lesson-specific terms taken from how each lesson uses them.
- Coverage check: glosscheck with B.js merged leaves only false positives (below).

## Local `gloss` added (only property added to the lesson files)
- 02.4: E1-E5/E4a/E4b (numbered equations on that page), BGG, GZ.
- 02.5: HAP, R&R.
- 03.1: LD, AN, WN, PY, MC, LRUNTTTT, A156S, country codes FR/DE/ES/GB/JP/IT.
- 03.2: E1-E10 (E6a/b/c), SR (sacrifice ratio), PC (Phillips curve), P/P.

## Label conventions
- R<n> = row of the lesson's relationship table; M<n> = causal/mechanism chain; same meaning in all four lessons, so generated globally (R1-R30, M1-M9) with a generic tooltip. The row content differs per lesson. If part A defines these too, keep one.
- E<n> differs: 02.4 E1-E5 are equation/assumption labels; 03.2 E1-E10 are equations/derivations/relations; so only per-lesson `gloss`. 02.5 and 03.1 have no E labels.
- Ambiguous keys: SR (03.2: sacrifice ratio; may be "short run" elsewhere), PC (03.2 only in gloss; global use of PC in IS-LM-PC), IS/LM (global entries, single words in capitals), US (global, generic).

## Omitted (no entry)
- GAO-24-107033: report number; could not verify the report title.
- Case-Shiller, JPMorgan, LLC, EconPapers, JSTOR, Anti-Inflation, Pandemic-Era, Bear/Lehman: proper nouns / words, not abbreviations.
- Roman numerals II, III, LVIII; quarter label Q1; page numbers S167, S199.
- Slash compounds (A/E, E/A, E/E, S/L, S/M, A/M, V/U, U/L, W/P, P/W, W/A, H/U, H/V, H/L, V/L, MBS/CDO, MBS/ABS, TARP/QE, FEDFUNDS/DFF, BLS/OECD, JTSJOL/UNEMPLOY, R3/R4, R13/14, R16/R17, R7/R8): ratios or lists whose parts are covered separately.
- WSW, PSP: artefacts of adjacent text in info panels (WS + W, PS + P).

## Possible lesson bug
- 02.5 diagram edge/series info (gloss-check shows `S/10/100`): the text "Δp/p = −k·S/10/100" looks like a typo for `S/M` (M = absorption capacity, as in the page's equation 3). Not changed (outside scope).
