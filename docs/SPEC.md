# Macro Atlas — product specification

Chinese-first, bilingual terminology, original intermediate macroeconomics instruction organized around Olivier Blanchard's Macroeconomics (8th ed.), supplemented by national accounts, monetary finance and international finance. No AI service required during learning.

## Learning experience
- Global directed knowledge graph, with selectable nodes and edges, prerequisite links and causal paths.
- Sequential course reader, search, local progress, quizzes and parameterized models.
- Separate identities, behavioral hypotheses, equilibrium conditions and empirical evidence. Every causal edge should state sign, horizon, assumptions and counterexamples.
- Distinguish nominal/real, stock/flow, gross/net, domestic/national, ex ante/ex post.
- Use illustrative parameters explicitly labeled; empirical figures must have period, units and sources.

## Curriculum (32 lessons)
01 Foundations: 01.1 National accounts and sectors; 01.2 Stocks, flows and balance sheets; 01.3 GDP, inflation, unemployment and potential output.
02 Short run: 02.1 Goods market and multiplier; 02.2 Money and policy rates; 02.3 IS-LM; 02.4 Risk premiums and credit cycles; 02.5 Financial crises.
03 Medium run: 03.1 Labor market; 03.2 Phillips curve; 03.3 Expectations and supply shocks; 03.4 IS-LM-PC.
04 Long run: 04.1 Saving and capital; 04.2 Solow model; 04.3 Technology and TFP; 04.4 Population and distribution.
05 Expectations: 05.1 Yield curve; 05.2 Asset pricing; 05.3 Intertemporal consumption and investment; 05.4 Expectations and policy.
06 Open economy: 06.1 Balance of payments; 06.2 Global capital flows; 06.3 Exchange rates and parity; 06.4 Open-economy policy; 06.5 Exchange-rate regimes and trilemma.
07 Policy: 07.1 Rules and credibility; 07.2 Fiscal debt dynamics; 07.3 Monetary policy limits.
08 Extensions: 08.1 Bank money creation; 08.2 Treasury markets and financial repression; 08.3 Global dollar liquidity; 08.4 AI, industrial policy and capital scarcity.

## Acceptance
Each lesson needs a substantive explanation, mechanism graph, equation with definitions, assumptions, counterexample, real case with source, interactive exercise, quiz with rationale, and cross-links. Full course quality is not established merely by providing a title or a short summary. Maintain status per lesson. Validate links and numerical model endpoints. Do not claim textbook chapter-by-chapter verification without checking the actual contents.

## Architecture
Offline-first static web application, structured content separate from renderer. No external services or dependencies required for initial version. Prefer a dependency-free browser implementation for portability; migrate to React/TypeScript if complexity warrants. Store progress locally. Keep sources and tests in the repository.
