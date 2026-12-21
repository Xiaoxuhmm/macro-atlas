/* Course map. `built:true` only after a lesson passed all review gates (set by the maintainer, not by lesson authors). */
window.ATLAS_GROUPS = ["宏观基础", "短期经济", "中期经济", "长期增长", "预期与资产定价", "开放经济", "宏观政策", "现代宏观专题"];
window.ATLAS_CURRICULUM = [
  { id: "01.1", g: 0, title: "国民经济核算与部门关系", en: "National accounts and sectors" },
  { id: "01.2", g: 0, title: "存量、流量与资产负债表", en: "Stocks, flows and balance sheets" },
  { id: "01.3", g: 0, title: "GDP、通胀、失业与潜在产出", en: "GDP, inflation, unemployment, potential output" },
  { id: "02.1", g: 1, title: "商品市场与乘数", en: "Goods market and the multiplier" },
  { id: "02.2", g: 1, title: "货币与政策利率", en: "Money and policy rates" },
  { id: "02.3", g: 1, title: "IS-LM 模型", en: "IS-LM" },
  { id: "02.4", g: 1, title: "风险溢价与信用周期", en: "Risk premiums and credit cycles" },
  { id: "02.5", g: 1, title: "金融危机", en: "Financial crises" },
  { id: "03.1", g: 2, title: "劳动力市场", en: "The labor market" },
  { id: "03.2", g: 2, title: "菲利普斯曲线", en: "The Phillips curve" },
  { id: "03.3", g: 2, title: "预期与供给冲击", en: "Expectations and supply shocks" },
  { id: "03.4", g: 2, title: "IS-LM-PC 模型", en: "IS-LM-PC" },
  { id: "04.1", g: 3, title: "储蓄与资本", en: "Saving and capital" },
  { id: "04.2", g: 3, title: "索洛模型", en: "The Solow model" },
  { id: "04.3", g: 3, title: "技术与全要素生产率", en: "Technology and TFP" },
  { id: "04.4", g: 3, title: "人口与分配", en: "Population and distribution" },
  { id: "05.1", g: 4, title: "收益率曲线", en: "The yield curve" },
  { id: "05.2", g: 4, title: "资产定价", en: "Asset pricing" },
  { id: "05.3", g: 4, title: "跨期消费与投资", en: "Intertemporal consumption and investment" },
  { id: "05.4", g: 4, title: "预期与政策", en: "Expectations and policy" },
  { id: "06.1", g: 5, title: "国际收支", en: "Balance of payments" },
  { id: "06.2", g: 5, title: "全球资本流动", en: "Global capital flows" },
  { id: "06.3", g: 5, title: "汇率与平价条件", en: "Exchange rates and parity" },
  { id: "06.4", g: 5, title: "开放经济政策", en: "Open-economy policy" },
  { id: "06.5", g: 5, title: "汇率制度与三元悖论", en: "Exchange-rate regimes and the trilemma" },
  { id: "07.1", g: 6, title: "规则与可信度", en: "Rules and credibility" },
  { id: "07.2", g: 6, title: "财政与债务动态", en: "Fiscal debt dynamics" },
  { id: "07.3", g: 6, title: "货币政策的局限", en: "Limits of monetary policy" },
  { id: "08.1", g: 7, title: "银行货币创造", en: "Bank money creation" },
  { id: "08.2", g: 7, title: "国债市场与金融抑制", en: "Treasury markets and financial repression" },
  { id: "08.3", g: 7, title: "全球美元流动性", en: "Global dollar liquidity" },
  { id: "08.4", g: 7, title: "AI、产业政策与资本稀缺", en: "AI, industrial policy and capital scarcity" }
];
// Lessons that passed BOTH reviews (accuracy + completeness/rendering). Maintainer-only.
window.ATLAS_BUILT = ["01.2", "01.3", "01.1", "02.1", "02.3", "02.4", "02.5", "03.1", "02.2", "03.2", "04.1", "04.3", "03.3", "04.4", "04.2", "03.4", "05.2", "05.4", "05.1", "05.3", "06.4", "06.5", "06.1", "06.2", "06.3"];
// Lessons whose page exists but is still in review/rework: shown as drafts with a banner.
window.ATLAS_DRAFTS = [];
