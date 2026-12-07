/* Lesson 04.3 — Technology and TFP. Source of truth: docs/lessons/04.3-knowledge.md */
(function () {
const f = (x, d) => (+x).toFixed(d == null ? 2 : d);
const LESSON_TITLES = { '03.1': '劳动力市场', '04.1': '储蓄与资本', '04.2': '索洛模型', '04.4': '人口与分配', '08.4': 'AI、产业政策与资本稀缺' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* 真实数据（手稿 §6.5 表 B：FRED MFPNFBS 年度指数 2017=100；Fernald 年度表 dtfp、dtfp_util，%/年）：[年, MFPNFBS, dtfp, dtfp_util] */
const MFP = [[1948,47.9,3.71,4.79],[1949,48.48,-0.76,2.42],[1950,51.51,7.17,2.87],[1951,52.79,2.25,0.34],[1952,53.11,1.85,0.89],[1953,53.96,2.42,4.03],[1954,53.81,-0.1,3.86],[1955,56.1,4.53,0.73],[1956,55.33,0.07,0.86],[1957,55.9,1.05,3.86],[1958,55.95,0.14,3.11],[1959,58.47,4.07,-0.09],[1960,58.73,0.69,3.05],[1961,59.59,1.93,1.25],[1962,61.68,3.41,1.42],[1963,63.31,2.92,1.97],[1964,65.68,2.74,1.93],[1965,67.53,3.29,1.42],[1966,69.41,2.8,2.39],[1967,69.33,0.42,3.51],[1968,71.07,2.6,2.49],[1969,70.49,-0.36,-1.16],[1970,70.02,-0.72,2.71],[1971,72.13,2.6,3.06],[1972,74.21,3.17,1.46],[1973,76.33,2.74,1.34],[1974,73.72,-3.72,-1.09],[1975,73.86,0.66,3.2],[1976,76.69,3.41,0.18],[1977,77.89,2.07,1.66],[1978,79.1,1.46,0.61],[1979,78.29,-0.99,-0.18],[1980,76.51,-2.02,0.6],[1981,76.24,0.98,0.25],[1982,73.71,-2.76,0.18],[1983,76.41,1.78,-1.51],[1984,78.15,3.43,1.16],[1985,78.6,0.96,1.83],[1986,79.86,1.04,1.48],[1987,78.47,0.65,-0.08],[1988,79.3,1.33,2.35],[1989,79.46,-0.31,0.06],[1990,79.47,0.09,0.33],[1991,79.17,-0.5,0.77],[1992,81.37,3.19,2.14],[1993,81.05,-0.72,-2.42],[1994,81.37,0.36,-0.85],[1995,81.51,0.33,1.52],[1996,82.27,1.92,1.9],[1997,82.97,1.67,0.72],[1998,84.41,2.36,2.68],[1999,86.22,2.04,2.45],[2000,87.19,1.77,2.25],[2001,87.52,-0.13,2.35],[2002,89.25,1.73,2.33],[2003,91.22,2.1,1.48],[2004,93.33,2.47,1.62],[2005,94.69,1.59,1.56],[2006,95.02,1.02,-0.6],[2007,95.32,-0.81,-0.88],[2008,94.38,-2.06,-0.72],[2009,94.62,-0.15,3.53],[2010,97.04,2.91,-0.36],[2011,96.72,0.26,-0.88],[2012,97.51,0.98,0.63],[2013,97.86,0.04,-0.25],[2014,98.54,0.87,0.71],[2015,99.39,0.67,0.77],[2016,99.34,-0.56,-0.41],[2017,100,0.73,0.75],[2018,100.64,0.77,0.38],[2019,101.94,1.09,2.67],[2020,101.36,-0.23,1.82],[2021,105.57,4.1,1.28],[2022,104.41,-0.99,-0.26],[2023,106.06,0.91,1.95],[2024,107.88,1.67,1.88],[2025,108.85,1.22,0.6]];
const lnPts = MFP.map(r => [r[0], 100 * Math.log(r[1] / 100)]);

/* 稳态与过渡路径（连续时间，Cobb–Douglas）。Euler dt=0.01，与手稿 §6.2 同法。 */
function simPath(s, d, gA0, gA1, gN, a, T) {
  let k = Math.pow(s / (d + gA0 + gN), 1 / (1 - a)); const k0 = k, dt = 0.01, g = [], lvl = [], yt = [];
  let lnr = 0;
  for (let i = 0; i <= T / dt + 0.5; i++) {
    const gk = s * Math.pow(k, a - 1) - (d + gA1 + gN);
    if (i % 100 === 0) { g.push([i / 100, (gA1 + a * gk) * 100]); lvl.push([i / 100, (lnr + a * Math.log(k / k0)) * 100]); yt.push([i / 100, a * Math.log(k / k0) * 100]); }
    lnr += (gA1 - gA0) * dt; k += gk * k * dt;
  }
  return { g, lvl, yt };
}

/* 堆叠条（表 A 的可视化） */
function stackBars(w, K, title, rows, comps, note) {
  const box = K.h('div', 'stack', null, w);
  K.h('b', null, title, box);
  const mx = Math.max.apply(null, rows.map(r => r.vals.reduce((a, b) => a + b, 0))) * 1.02;
  const lg = K.h('div', 'muted small', null, box);
  comps.forEach((c, i) => { const sp = K.h('span', null, '■ ', lg); sp.style.color = `var(--c${i})`; lg.append(c + '　'); });
  rows.forEach(r => {
    const line = K.h('div', null, null, box); line.style.cssText = 'display:grid;grid-template-columns:minmax(96px,150px) 1fr 44px;gap:8px;align-items:center;margin:5px 0';
    K.h('span', 'small', r.label, line);
    const bar = K.h('div', null, null, line); bar.style.cssText = 'display:flex;height:22px;background:#0f141b;border-radius:4px;overflow:hidden';
    r.vals.forEach((v, i) => { const seg = K.h('div', null, null, bar); seg.style.cssText = `width:${Math.max(0, v) / mx * 100}%;background:var(--c${i})`; });
    K.h('span', 'mono small', f(r.vals.reduce((a, b) => a + b, 0), 2), line);
    const vr = K.h('div', 'mono small', null, box); vr.style.cssText = 'display:flex;flex-wrap:wrap;gap:2px 14px;margin:-2px 0 8px 0;padding-left:4px';
    r.vals.forEach((v, i) => { const sp = K.h('span', null, null, vr); const sq = K.h('span', null, '■ ', sp); sq.style.color = `var(--c${i})`; sp.append(f(v, 2)); });
  });
  K.h('p', 'muted small', note, box);
}

Atlas.register({
  id: '04.3',
  gloss: {
    TFP: ['Total Factor Productivity', '全要素生产率', '增加值产出（value-added）增长中不能由测得的资本、劳动投入增长解释的部分（索洛残差）；是度量出来的量，不等于“技术”。'],
    MFP: ['Multifactor Productivity', '多要素生产率', 'BLS 对 TFP 的称谓；私营非农商业部门系列是增加值产出除以劳动与资本的合成投入（FRED 页面写 value-added output / combined inputs；BLS 另有含中间投入的 KLEMS 口径系列，用于制造业等分行业，本课未用）。'],
    CRS: ['Constant Returns to Scale', '规模报酬不变', '全部投入同比例变为 λ 倍，产出也恰为 λ 倍。'],
    IRS: ['Increasing Returns to Scale', '规模报酬递增', '全部投入同比例翻倍，产出多于翻倍。'],
    BGP: ['Balanced Growth Path', '平衡增长路径', '关键比率（k̃、ỹ、K/Y、要素份额）为常数，总量以常数速率增长。'],
    LP: ['Labor Productivity (dLP in Fernald data)', '劳动生产率', '每小时（或每名工人）产出；本课表 A 中为年化增速。'],
    LQ: ['Labor composition / quality (dLQ)', '劳动构成（质量）', '学历、经验等引起的每小时劳动质量变化（Fernald 数据中的估计量）。'],
    BFK: ['Basu, Fernald and Kimball (2006)', '利用率调整方法前身的作者简称', 'BFK (2006) 是利用率调整方法的前身；Fernald 序列依据的是 Basu–Fernald–Fisher–Kimball (2013) 的估计（数据文件说明），与 BFK (2006) 在重叠期大致吻合但不含其全部修正。'],
    BJVW: ['Bloom, Jones, Van Reenen and Webb (2020)', '“思想越来越难找”论文作者简称', '《Are Ideas Getting Harder to Find?》，AER 110(4)。'],
    BRS: ['Brynjolfsson, Rock and Syverson (2021)', '生产率 J 曲线论文作者简称', '《The Productivity J-Curve》，AEJ: Macroeconomics 13(1)。'],
    BFR: ['Byrne, Fernald and Reinsdorf (2016)', '度量问题论文作者简称', '《Does the United States Have a Productivity Slowdown or a Measurement Problem?》，BPEA 2016(1)。'],
    TRIPS: ['Agreement on Trade-Related Aspects of Intellectual Property Rights', '与贸易有关的知识产权协定', 'WTO 协定之一；第 33 条要求专利保护期自申请日起不少于 20 年。'],
    WTO: ['World Trade Organization', '世界贸易组织', '制定并监督多边贸易规则的国际组织。'],
    NSA: ['Not Seasonally Adjusted', '未季调', '数据没有剔除季节性因素。'],
    SF: ['San Francisco (Fed)', '旧金山（联储）', '“SF Fed”指旧金山联邦储备银行（FRBSF），发布 Fernald 的 TFP 数据。'],
    IT: ['Information Technology', '信息技术', '计算机、软件、通信等相关设备与服务。'],
    AI: ['Artificial Intelligence', '人工智能', '本课仅在“无形资本”处顺带提及，具体分析推迟到 08.4。'],
    'R&D': ['Research and Development', '研究与开发', '为产生新知识、新产品或新工艺而投入的支出。'],
    Y694RC1Q027SBEA: ['FRED series: Gross Domestic Product: Research and Development', 'FRED 系列：计入 GDP 的研究与开发', '单位十亿美元，季调年率；来源 BEA。'],
    MFPNFBS: ['FRED series: Private Nonfarm Business Sector: Total Factor Productivity', 'FRED 系列：私营非农商业部门全要素生产率', '来源 BLS，指数 2017=100，年度，未季调。'],
    MPU4910012: ['BLS series code for private nonfarm business MFP', 'BLS 系列代码', 'FRED 的 MFPNFBS 对应的 BLS 系列代码（手稿记录）。'],
    SIC: ['Standard Industrial Classification', '标准产业分类', 'BLS 该系列 1948–1987 年使用的行业分类；1987 年起为 NAICS。'],
    NAICS: ['North American Industry Classification System', '北美产业分类体系', 'BLS 该系列 1987 年起使用的行业分类。'],
    DOI: ['Digital Object Identifier', '数字对象标识符', '论文的永久链接标识。'],
    dtfp: ['dtfp (Fernald variable)', 'Fernald 变量 dtfp', '商业部门 TFP 增速，年化百分比（=400×对数差；年度表为%/年）。'],
    dtfp_util: ['dtfp_util (Fernald variable)', 'Fernald 变量 dtfp_util', '利用率调整后的 TFP 增速。'],
    dY: ['dY (Fernald variable)', 'Fernald 变量 dY', '商业部门产出增速。'],
    dutil: ['dutil (Fernald variable)', 'Fernald 变量 dutil', '利用率（劳动努力度与资本工作周）的增速估计；dtfp_util = dtfp − dutil。'],
    dk: ['dk (Fernald variable)', 'Fernald 变量 dk', '资本投入增速。'],
    dhours: ['dhours (Fernald variable)', 'Fernald 变量 dhours', '劳动小时增速。'],
    dLQ: ['dLQ (Fernald variable)', 'Fernald 变量 dLQ', '劳动构成（质量）增速。'],
    dLP: ['dLP (Fernald variable)', 'Fernald 变量 dLP', '劳动生产率增速。'],
    g_A: ['growth rate of A', 'A 的增速', '技术水平 A 的增长率，约等于 Δln A；本课前半假设外生。'],
    g_N: ['growth rate of N', 'N 的增速', '劳动（就业）的增长率，外生。'],
    g_K: ['growth rate of K', 'K 的增速', '资本存量的增长率。'],
    g_Y: ['growth rate of Y', 'Y 的增速', '产出增长率。'],
    g_TFP: ['growth rate of TFP', 'TFP 的增速', '索洛残差：g_Y − α g_K − (1−α) g_N（定义）。'],
    g_B: ['growth rate of B', 'B 的增速', '希克斯中性技术参数 B 的增速（增长核算的一般形式）。'],
    'g_{Y/N}': ['growth rate of output per worker', '人均产出增速', 'Y/N 的增长率。'],
    'g_{K/N}': ['growth rate of capital per worker', '人均资本增速', 'K/N 的增长率。'],
    E1: ['Equation E1', '式 E1', '本课：生产函数 Y = F(K, AN)。'], E2: ['Equation E2', '式 E2', '本课：集约形式 ỹ = f(k̃)。'],
    E3: ['Equation E3', '式 E3', '本课：资本动态 k̃˙ = s f(k̃) − (δ+g_A+g_N)k̃。'], E4: ['Equation E4', '式 E4', '本课：稳态条件。'],
    E5: ['Equation E5', '式 E5', '本课：Cobb–Douglas 闭式解。'], E6: ['Equation E6', '式 E6', '本课：平衡增长路径上各量的增速。'],
    E7: ['Equation E7', '式 E7', '本课：要素价格（边际产品）。'], E8: ['Equation E8', '式 E8', '本课：增长核算。'],
    E9: ['Equation E9', '式 E9', '本课：劳动生产率分解。'], E10: ['Equation E10', '式 E10', '本课：TFP 与 A 的关系。'],
    E13: ['Equation E13', '式 E13', '本课：思想非竞争性与收益递增。'], E14: ['Equation E14', '式 E14', '本课：规模报酬偏差。'],
    E15: ['Equation E15', '式 E15', '本课：份额度量误差。'], E16: ['Equation E16', '式 E16', '本课：半内生知识生产。'],
    AN: ['A × N (effective labor)', '有效劳动 A·N', '劳动数量 N 乘以劳动效率 A，是定义出来的指数。'],
    BK: ['B × K', '资本乘技术参数 B', '资本增进型（索洛中性）技术进步 F(BK, N) 中的 BK。'],
    RK: ['R × K', '资本收入 R·K', '资本租金率 R 乘资本存量 K；RK/Y 是资本份额，wN/Y 是劳动份额。'],
    'RK/Y': ['R·K / Y', '资本收入占产出的比重', '资本份额 α_K；要素按边际产品付酬时等于 K 的产出弹性。'],
    FRBSF: ['Federal Reserve Bank of San Francisco', '旧金山联邦储备银行', '发布 Fernald 利用率调整 TFP 数据（简称 SF Fed）。'],
    REStat: ['The Review of Economics and Statistics', '《经济与统计评论》', '经济学期刊；Solow (1957) 发表于此。'],
    REStud: ['The Review of Economic Studies', '《经济研究评论》', '经济学期刊；Uzawa (1961)、Jorgenson–Griliches (1967) 发表于此。'],
    JPE: ['Journal of Political Economy', '《政治经济学杂志》', '经济学期刊；Romer (1990)、Jones (1995) 发表于此。'],
    BPEA: ['Brookings Papers on Economic Activity', '《布鲁金斯经济活动论文集》', 'Byrne–Fernald–Reinsdorf (2016) 发表于此。'],
    NX: ['Net exports', '净出口', '本课不使用。']
  },
  summary: '把技术进步放进生产函数 Y = F(K, A·N)：推出有效劳动下的资本动态与平衡增长（人均产出以 g_A 增长），再把“技术”拆成可度量的东西——增长核算与索洛残差 TFP，读美国 1948–2025 的数据，并说明 TFP 度量不等于技术、思想的非竞争性为何带来内生增长。',
  objectives: [
    '写出 Y = F(K, A·N)，由规模报酬不变推出 ỹ = f(k̃)，k̃ = K/(AN)，并推出 k̃˙ = s f(k̃) − (δ+g_A+g_N)k̃ 与稳态',
    '说清平衡增长路径上每个量的增速：Y、K 以 g_A+g_N；Y/N、K/N、w 以 g_A；K/Y、资本回报率、劳动份额不变；区分“水平效应”与“增长效应”',
    '推导增长核算 g_Y = α g_K + (1−α) g_N + TFP，并说出它依赖的假设与偏差来源（份额误差、规模报酬、利用率、度量）',
    '解释 Cobb–Douglas 下 g_TFP = (1−α) g_A，为什么 TFP 不是 g_A，稳态人均增长中 α g_A 来自资本深化',
    '读美国 BLS MFP 指数与 SF Fed Fernald 表，描述 1973 后放缓、1995–2004 回升、2005 后偏低、2020 年后，并说明这是证据而非定论',
    '用思想的非竞争性解释收益递增与研发激励的两难，知道半内生模型 g_A = λn/(1−φ) 是模型结论而非事实'
  ],
  prerequisites: ['01.3', '03.1', '04.1', '04.2'],
  blanchard: 'Blanchard《Macroeconomics》8e 中讲授的“技术进步与增长”主题范围（有效劳动、技术进步下的稳态、增长核算等；本课未查阅原文，章节号未核实，只按主题对应；记号 A、N、K、k̃ 为本课选定，推导步骤是按标准教材做法自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：技术如何进入生产、资本与度量', lead: '技术进步让每个工人“相当于”更多有效劳动；资本随之积累并跟上，于是人均产出长期以 g_A 增长。增长核算则反过来：把测得的产出增长扣掉测得的投入贡献，剩下的残差叫 TFP——它是度量出来的，不等于技术。',
      blocks: [
        { type: 'text', paragraphs: [
          '本课有三个视图（点图顶部按钮切换）：**资本–技术稳态**（A、N、K、Y 与稳态怎样形成）、**增长核算**（测得的投入与残差）、**知识生产与制度**（A 从哪来）。点击任何方框或箭头读解释；方框可跳到对应章节。',
          '**记号提醒**：与 04.2/04.4 对照：本课 g_N ↔ 它们的 n（人口增速），g_A ↔ g（技术增速），k̃、ỹ 是有效劳动口径的人均量（04.2 的 k、y 为人均量）；04.2 在 AK 讨论中用 A 表示资本生产率（Y=AK），本课 A 是劳动增进型技术；E16 中的 n 是研究人员增速，与人口增速 g_N 不同。**范围说明**：技术冲击的短期/中期总供需与工资效应、Kaldor 事实不在本课，此处不展开。本课 α 是**资本份额**（Cobb–Douglas 下是 K 的产出弹性），与 03.2 中菲利普斯曲线的斜率 α 无关；γ 在本课仅用于规模报酬度（§5），与 03.2 的奥肯系数无关。g_X 表示 X 的增长率，约等于 Δln X（年增速不太大时，约 ≲10%/年）。',
          '本课假设 A、N 的增速外生（前半部分），储蓄率 s 与折旧率 δ 为常数，封闭经济。无技术进步的稳态、黄金律与收敛是 04.2 的内容，本课只在 g_A>0 的情形扩展；人口、人力资本与分配推迟到 04.4；AI 与产业政策推迟到 08.4。'] },
        jump('相关课程，点击跳转：', ['04.1', '04.2', '04.4', '08.4']),
        { type: 'diagram', title: '本课系统总览（三个视图）', question: '技术 A 通过哪些边进入产出、资本积累与工资？TFP 残差在哪里被“污染”？A 本身又由什么决定？',
          w: 780, h: 520, fontSize: 15,
          layers: [
            { id: 'cap', label: '资本–技术稳态', hint: '资本–技术稳态视图：A、N 合成有效劳动；k̃ = K/(AN) 的负反馈把资本拉回稳态。' },
            { id: 'acc', label: '增长核算', hint: '增长核算视图：虚线（恒等式）是会计关系，实线是行为/度量假设。' },
            { id: 'idea', label: '知识生产与制度', hint: '知识生产视图：这些是模型内的行为假设与争论，不是已证事实。' }
          ],
          nodes: [
            { id: 'A', x: 95, y: 90, w: 140, label: '技术水平 A', sub: '不可直接观测', kind: 'stock', layers: ['cap', 'acc', 'idea'], goto: 'aug', info: { what: '使每单位劳动“更有效”的生产率参数，Y = F(K, A·N) 中的 A；劳动增进型（哈罗德中性）。', formula: 'g_A = ΔA/A ≈ Δln A', assumption: '前半部分假设 g_A 外生；后半部分（§7）讨论它的来源。', counter: 'A 是模型对象，不是可测量：测得的是 TFP。', pitfall: 'A ≠ TFP；Cobb–Douglas 下 g_TFP = (1−α) g_A。' } },
            { id: 'N', x: 95, y: 205, w: 140, label: '劳动 N', sub: '增速 g_N 外生', kind: 'var', layers: ['cap'], info: { what: '就业（或总小时）。本课把它的增速 g_N 当作外生。', formula: 'g_N = ΔN/N', counter: '人口与劳动参与的内生变化推迟到 04.4。' } },
            { id: 'AN', x: 300, y: 145, w: 170, label: '有效劳动 AN', sub: 'g_A + g_N', kind: 'var', layers: ['cap'], goto: 'aug', info: { what: '劳动数量乘以劳动效率，定义式。技术进步等价于每个工人“变成” A 个单位的劳动。', formula: 'AN；g_{AN} ≈ g_A + g_N', sign: 'A↑ 或 N↑ → AN↑', assumption: '劳动增进型技术进步；其它中性形式见 §2。', counter: 'AN 是定义出来的指数，不是可观测存量。' } },
            { id: 'Y', x: 540, y: 90, w: 170, label: '产出 Y', sub: '流量', kind: 'outcome', layers: ['cap', 'idea'], goto: 'aug', info: { what: '实际产出（流量），由生产函数决定。', formula: 'Y = F(K, A·N) = A·N·f(k̃)', assumption: 'F 对 (K, AN) 规模报酬不变、对每个要素递增且凹。', counter: '短期产出还受总需求限制（本课只讲长期供给侧）。' } },
            { id: 'sav', x: 690, y: 205, w: 150, label: '投资 = 储蓄 sY', sub: '流量', kind: 'var', layers: ['cap'], goto: 'solow', info: { what: '封闭经济里，投资等于储蓄；行为假设储蓄率 s 为常数。', formula: 'I = S = sY', sign: 'Y↑ → sY↑', assumption: '封闭经济；s 固定。', counter: '开放经济里 I ≠ S（06.x）；储蓄率也可能随收入变化。' } },
            { id: 'K', x: 300, y: 330, w: 170, label: '资本存量 K', sub: 'K˙ = I − δK', kind: 'stock', layers: ['cap'], goto: 'solow', info: { what: '存量；由投资增加、折旧减少。', formula: 'K˙ = sY − δK', horizon: '多年', counter: '度量上是永续盘存的估计，且利用率可变（§8）。' } },
            { id: 'dep', x: 690, y: 345, w: 170, label: '折旧 + 稀释', sub: '(δ+g_A+g_N) k̃', kind: 'var', layers: ['cap'], goto: 'solow', info: { what: '维持 k̃ 不变所需的投资：补偿折旧 δk̃，并补偿 A 与 N 增长对 k̃ 的“稀释”。', formula: '(δ + g_A + g_N) k̃', sign: 'g_A↑、g_N↑、δ↑ → 所需投资↑', counter: '这是比较静态的参照线，不是实际支出项目。' } },
            { id: 'kt', x: 95, y: 330, w: 140, label: '人均有效资本 k̃', sub: 'K/(AN)', kind: 'var', layers: ['cap'], goto: 'solow', info: { what: '每单位有效劳动配备的资本；稳态下为常数。', formula: 'k̃ = K/(AN)', counter: '稳态指 k̃ 不变，不是“不增长”。' } },
            { id: 'fp', x: 300, y: 440, w: 170, label: '资本回报 R', sub: 'f′(k̃)', kind: 'var', layers: ['cap'], goto: 'bgp', info: { what: '竞争性企业按边际产品付酬：资本的租金率。稳态下不变。', formula: 'R = ∂F/∂K = f′(k̃)', sign: 'k̃↑ → R↓（f 凹）', assumption: '竞争性要素市场（行为假设）。', counter: '过渡期 R 随 k̃ 变化；有加成或外部性时不成立。' } },
            { id: 'w', x: 95, y: 440, w: 140, label: '实际工资 w', kind: 'var', layers: ['cap'], goto: 'bgp', info: { what: '劳动的边际产品；稳态下以 g_A 增长。', formula: 'w = ∂F/∂N = A[f(k̃) − k̃ f′(k̃)]', sign: 'A↑ → w↑；稳态增速 = g_A', assumption: '竞争性劳动市场；无加成。', counter: '工资并不总跟随生产率（分配争论，04.4）。' } },
            { id: 'meas', x: 95, y: 335, w: 170, label: '度量问题', sub: '利用率、错配、规模报酬、误差', kind: 'shock', layers: ['acc'], goto: 'limits', info: { what: '残差里掺入的所有“不是技术”的东西：利用率的周期波动、资源错配、规模报酬偏差、投入与产出的度量误差、无形资本。', counter: '各项大小多数未知；不要把残差当成“纯技术”。', pitfall: '因此 TFP 下降不等于“技术退步”。' } },
            { id: 'tfp', x: 340, y: 210, w: 200, label: 'TFP 残差', sub: 'g_Y − α g_K − (1−α) g_N', kind: 'outcome', layers: ['acc'], goto: 'acct', info: { what: '索洛残差：产出增速中不能由加权投入增速解释的部分。', formula: 'g_TFP ≡ g_Y − α g_K − (1−α) g_N', assumption: '作为定义恒成立；“= 技术”需竞争、CRS、份额准确。', counter: 'Cobb–Douglas 下只有 (1−α) g_A 来自 g_A。' } },
            { id: 'gK', x: 520, y: 90, w: 170, label: '资本贡献', sub: 'α g_K', kind: 'var', layers: ['acc'], goto: 'acct', info: { what: '资本增速乘资本份额：增长核算里“资本”的贡献。', formula: 'α g_K', assumption: 'α = 资本收入占比（要素按边际产品付酬）。', counter: '资本积累本身部分是对技术进步的反应（§3、§5）。' } },
            { id: 'gN', x: 520, y: 330, w: 170, label: '劳动贡献', sub: '(1−α) g_N', kind: 'var', layers: ['acc'], goto: 'acct', info: { what: '劳动增速（可含劳动质量）乘劳动份额。', formula: '(1−α) g_N（带质量时 (1−α)(g_hours + g_LQ)）', assumption: '劳动份额 1−α。', counter: '小时与质量的度量是估计。' } },
            { id: 'gY', x: 700, y: 210, w: 150, label: '产出增速 g_Y', kind: 'outcome', layers: ['acc'], goto: 'acct', info: { what: '实际产出的增长率。', formula: 'g_Y = α g_K + (1−α) g_N + g_TFP', assumption: '第三项是残差的定义。', counter: '实际产出本身受价格指数与质量调整的影响（01.3）。' } },
            { id: 'lp', x: 690, y: 430, w: 160, label: '劳动生产率增速', sub: 'g_Y − g_N', kind: 'outcome', layers: ['acc'], goto: 'acct', info: { what: '每工人（或每小时）产出的增速，等于资本深化贡献加 TFP。', formula: 'g_Y − g_N = α(g_K − g_N) + g_TFP', counter: '带劳动质量时再加 (1−α) g_LQ。' } },
            { id: 'rd', x: 330, y: 245, w: 190, label: '研发投入 R&D', sub: '研究人员 L_A', kind: 'var', layers: ['idea'], goto: 'ideas', info: { what: '为产生新思想而投入的资源（研究人员、支出）。', formula: 'A˙ = δ_A L_A^λ A^φ（半内生形式，E16）', sign: 'R&D↑ → 新思想↑ → A↑', horizon: '数年至十余年（滞后长）', counter: '研究生产率可能下降（BJVW 2020）；重复研发。' } },
            { id: 'inst', x: 95, y: 340, w: 170, label: '制度与开放', sub: '专利、竞争、教育、贸易', kind: 'policy', layers: ['idea'], goto: 'ideas', info: { what: '决定创新回报与技术扩散的制度：知识产权、竞争政策、教育、贸易与投资开放。', sign: '创新：保护↑ → 回报↑；扩散：保护↑ → 扩散↓', counter: '过度保护可能阻碍累积创新；开放伴随冲击。' } },
            { id: 'nonr', x: 540, y: 200, w: 190, label: '思想的非竞争性', sub: '复制边际成本≈0', kind: 'var', layers: ['idea'], goto: 'ideas', info: { what: '一个思想可被多人同时使用而不减少他人可用量；生产有固定成本，复制几乎免费。', formula: 'F(λK, λN, λA) > λF(K, N, A)', assumption: '技术性质；是否可排他由制度决定。', counter: '非竞争并不意味着应当免费：激励创新需要回报。' } },
            { id: 'drag', x: 330, y: 430, w: 200, label: '研究难度上升', sub: 'A^(φ−1)，φ<1', kind: 'shock', layers: ['idea'], goto: 'ideas', info: { what: '半内生模型里，φ<1 时 A 越高，同样多的研究者带来的增速 g_A 越低（“站在巨人肩膀上”不够强）。', formula: 'g_A = δ_A L_A^λ A^(φ−1)', assumption: 'Jones (1995) 的一种标准设定；φ 的取值有争议。', counter: 'φ>0 表示过去思想有帮助，φ<0 表示“越来越难找”。' } }
          ],
          edges: [
            { id: 'A_AN', from: 'A', to: 'AN', kind: 'identity', layers: ['cap'], label: '', info: { what: 'AN 的定义：A 越高，每个工人提供的有效劳动越多。', sign: 'A↑ → AN↑', horizon: '即期', assumption: '劳动增进型技术进步（哈罗德中性）。', counter: '资本增进或希克斯中性下 A 不以这种形式进入。' } },
            { id: 'N_AN', from: 'N', to: 'AN', kind: 'identity', layers: ['cap'], label: '', info: { what: 'AN 的定义：更多工人提供更多有效劳动。', sign: 'N↑ → AN↑', horizon: '即期', counter: '劳动力的质量变化应计入 A 还是单独核算，取决于口径。' } },
            { id: 'AN_Y', from: 'AN', to: 'Y', kind: 'causal', layers: ['cap'], label: '', info: { what: '更多有效劳动，在给定资本下产出更多。', sign: '+，边际递减', horizon: '即期', assumption: 'F 对 AN 递增且凹。', counter: '若资本不足，有效劳动的作用被稀释（k̃↓）。' } },
            { id: 'K_Y', from: 'K', to: 'Y', kind: 'causal', layers: ['cap'], label: '', info: { what: '更多资本，在给定有效劳动下产出更多，但边际递减。', sign: '+，二阶 −', horizon: '即期', assumption: 'F 凹；非 AK 型。', counter: 'AK 型（无边际递减）下没有这种递减。' } },
            { id: 'Y_sav', from: 'Y', to: 'sav', kind: 'causal', layers: ['cap'], label: 's', info: { what: '产出的一个固定比例 s 被储蓄，封闭经济里即投资。', formula: 'I = sY', sign: '+', horizon: '同期', assumption: 's 常数；封闭经济。', counter: '储蓄率可内生变化；开放经济下投资可由外国储蓄融资。' } },
            { id: 'sav_K', from: 'sav', to: 'K', kind: 'causal', layers: ['cap'], label: '+', info: { what: '投资使资本存量增加。', formula: 'K˙ = I − δK', sign: '+', horizon: '多年', assumption: '投资全部转化为资本（无调整成本）。', counter: '存在调整成本或融资约束时，K 的跟进更慢。' } },
            { id: 'dep_K', from: 'dep', to: 'K', kind: 'causal', layers: ['cap'], label: '−', bend: -20, info: { what: '折旧使资本存量 K 减少。A、N 增长不减少 K，只稀释 k̃ = K/(AN)，那条渠道见边 AN→k̃ 与 g_A+g_N 边。', formula: 'K˙ = sY − δK', sign: '−', horizon: '多年', assumption: 'δ 常数。', counter: '折旧率随资产构成变化（软件折旧快）。' } },
            { id: 'K_kt', from: 'K', to: 'kt', kind: 'identity', layers: ['cap'], label: '', info: { what: 'k̃ 的定义：分子是资本。', sign: 'K↑ → k̃↑', horizon: '即期', counter: '定义关系，非因果。' } },
            { id: 'AN_kt', from: 'AN', to: 'kt', kind: 'identity', layers: ['cap'], label: '', bend: 20, info: { what: 'k̃ 的定义：分母是有效劳动，A 或 N 增长使 k̃ 下降（稀释）。', sign: 'AN↑ → k̃↓', horizon: '即期', counter: '定义关系；若 K 同速增长则 k̃ 不变。' } },
            { id: 'kt_sav', from: 'kt', to: 'K', kind: 'feedback', layers: ['cap'], label: '', bend: -45, info: { what: 'k̃ 低时，Y/K = f(k̃)/k̃ 高，投资率 sY/K 高，K 增长快于 AN，k̃ 回升；k̃ 高时相反。这就是把 k̃ 拉回稳态的力量。', formula: 'g_K = s f(k̃)/k̃ − δ', sign: 'k̃ 越高，g_K 越低', horizon: '多年', assumption: 'f 凹，s、δ 固定。', counter: '储蓄率随收入下降或融资约束时，反馈可能更弱。' } },
            { id: 'kt_fp', from: 'kt', to: 'fp', kind: 'causal', layers: ['cap'], label: '', info: { what: '资本相对稀缺时回报高；k̃ 越高，f′(k̃) 越低。', formula: 'R = f′(k̃)', sign: 'k̃↑ → R↓', horizon: '多年', assumption: 'f 凹；竞争性。', counter: '稳态下 R 为常数。' } },
            { id: 'kt_w', from: 'kt', to: 'w', kind: 'causal', layers: ['cap'], label: '', info: { what: '每有效劳动单位的资本越多，劳动的边际产品越高。', formula: 'w̃ = f(k̃) − k̃ f′(k̃)', sign: 'k̃↑ → w̃↑', horizon: '多年', assumption: '竞争；CRS。', counter: '稳态 k̃ 不变时，w 的增长完全来自 A。' } },
            { id: 'A_w', from: 'A', to: 'w', kind: 'causal', layers: ['cap'], label: '', bend: -100, info: { what: '工资等于 A 乘以每有效劳动单位的工资 w̃：技术进步直接抬高实际工资。', formula: 'w = A·w̃(k̃)', sign: '+', horizon: '长期', assumption: '竞争性劳动市场、无加成。', counter: '有加成 μ 时 w/P = A/(1+μ)，若 μ 变动工资不再同步（分配，04.4）。' } },
            { id: 'AN_dep', from: 'AN', to: 'dep', kind: 'causal', layers: ['cap'], label: 'g_A+g_N', bend: -15, info: { what: '有效劳动增长越快，维持 k̃ 所需的“稀释”投资越多。', formula: '(g_A + g_N) k̃', sign: 'g_A↑ 或 g_N↑ → 所需投资↑', horizon: '长期', counter: '比较静态：这抬高所需投资线，k̃* 下降。' } },
            { id: 'gK_gY', from: 'gK', to: 'gY', kind: 'identity', layers: ['acc'], label: '', info: { what: '资本贡献是 g_Y 的一部分（按定义分解）。', formula: 'α g_K', sign: '+', horizon: '年度', counter: '恒等式只是核算，不能由此推出因果。' } },
            { id: 'gN_gY', from: 'gN', to: 'gY', kind: 'identity', layers: ['acc'], label: '', info: { what: '劳动贡献是 g_Y 的一部分。', formula: '(1−α) g_N', sign: '+', horizon: '年度', counter: '同上。' } },
            { id: 'tfp_gY', from: 'tfp', to: 'gY', kind: 'identity', layers: ['acc'], label: '剩余', info: { what: '残差是 g_Y 中扣除测得投入贡献后剩下的部分——按定义必然使等式成立。', formula: 'g_Y ≡ α g_K + (1−α) g_N + g_TFP', sign: '+', horizon: '年度', assumption: '定义。', counter: '残差大并不意味着“技术”大；它也吸收度量误差。' } },
            { id: 'A_tfp', from: 'A', to: 'tfp', kind: 'causal', layers: ['acc'], label: '(1−α) g_A', info: { what: '在 Cobb–Douglas 与竞争假设下，技术增速只有 (1−α) 的部分显示为 TFP；其余 α g_A 通过资本深化显示为资本贡献。', formula: 'g_TFP = (1−α) g_A', sign: '+', horizon: '长期', assumption: 'Cobb–Douglas；竞争（任意 g_K 下该式成立；稳态假设只用于把 TFP 与资本深化分拆）。', counter: '非 Cobb–Douglas 时关系不同。' } },
            { id: 'meas_tfp', from: 'meas', to: 'tfp', kind: 'causal', layers: ['acc'], label: '污染', info: { what: '度量问题直接进入残差：利用率周期波动抬高或压低度量 TFP；份额高估使 TFP 低估；γ>1 使规模经济被记作技术。', formula: '残差 = g_A + (γ−1) g_x（E14）；Δ = −Δα (g_K − g_N)（E15）', sign: '方向取决于具体问题', horizon: '季度到年', assumption: '见 §5、§8。', counter: '各项的实际大小多数未知。' } },
            { id: 'gY_lp', from: 'gY', to: 'lp', kind: 'identity', layers: ['acc'], label: '− g_N', info: { what: '把 g_N 从两边扣去，得劳动生产率分解。', formula: 'g_Y − g_N = α(g_K − g_N) + g_TFP', sign: '+', horizon: '年度', assumption: '定义恒成立。', counter: '分解不告诉你资本深化与 TFP 谁是“原因”。' } },
            { id: 'rd_A', from: 'rd', to: 'A', kind: 'causal', layers: ['idea'], label: '+', info: { what: '更多研究产生更多新思想，提高 A。', formula: 'A˙ = δ_A L_A^λ A^φ', sign: '+', horizon: '数年至十余年', assumption: '研究有产出（λ∈(0,1]）。', counter: '研究生产率下降；重复研发。' } },
            { id: 'A_Y', from: 'A', to: 'Y', kind: 'causal', layers: ['idea'], label: '+', info: { what: '更高的 A 使同样的 K、N 产出更多。', sign: '+', horizon: '即期', assumption: 'Y = F(K, A·N)。', counter: '技术被误用或缺乏互补投入时，产出提高要等组织变革（J 曲线）。' } },
            { id: 'Y_rd', from: 'Y', to: 'rd', kind: 'feedback', layers: ['idea'], label: '正反馈', bend: 25, info: { what: '更高的产出使社会有更多资源用于研发。', sign: '+', horizon: '多年', assumption: '研发投入随资源增加。', counter: '被“越摘越高的果子”（φ<1）抵消。' } },
            { id: 'inst_rd', from: 'inst', to: 'rd', kind: 'policy', layers: ['idea'], label: '', info: { what: '知识产权与竞争环境决定研发的回报，从而决定研发投入。', sign: '保护↑ → 创新回报↑；垄断租金过高可能压缩累积创新', horizon: '多年', assumption: '创新有固定成本。', counter: '专利丛林、过度保护阻碍后续创新。' } },
            { id: 'inst_A', from: 'inst', to: 'A', kind: 'policy', layers: ['idea'], label: '扩散', bend: -30, info: { what: '开放与教育推动技术扩散，提高 A；保护越强，扩散可能越慢。', sign: '开放 +，保护 −', horizon: '数年', assumption: '有吸收能力。', counter: '扩散不会自动发生；开放伴随冲击与产业转移。' } },
            { id: 'nonr_A', from: 'nonr', to: 'A', kind: 'causal', layers: ['idea'], label: '规模', info: { what: '思想非竞争：规模越大，同一思想服务更多人，平均成本下降，对全部投入收益递增。', formula: 'F(λK, λN, λA) > λF(K, N, A)', sign: '+', horizon: '长期', assumption: '研究人员数量随规模增加。', counter: '半内生模型里仅人口增长才推动长期 g_A。' } },
            { id: 'A_drag', from: 'A', to: 'drag', kind: 'feedback', layers: ['idea'], label: '', bend: 20, info: { what: 'A 越高，若 φ<1，同样的研究者产生的增速越低。', formula: 'g_A = δ_A L_A^λ A^(φ−1)', sign: '−（对 g_A）', horizon: '长期', assumption: 'φ<1。', counter: 'φ=1 时没有这种拖累。' } },
            { id: 'drag_A', from: 'drag', to: 'A', kind: 'feedback', layers: ['idea'], label: '', bend: -20, info: { what: '研究难度上升压低 g_A，需要持续增加研究者才能维持增速。', sign: '−', horizon: '长期', assumption: 'Jones (1995) 设定。', counter: '数据拟合有争议；BJVW 报告研究努力上升、研究生产率下降。' } }
          ] },
        { type: 'callout', tone: 'identity', paragraphs: ['**本课的三类关系**：恒等式（如 k̃ 的定义、g_Y 的分解、g_TFP 的定义）永远成立；行为假设（生产函数、s 常数、要素按边际产品付酬）可被证伪；均衡条件（稳态）依赖前两者。“TFP = 技术”属于第二类，不是恒等式。'] }
      ] },

    /* ============ 2. augmented production function ============ */
    { id: 'aug', title: '技术进入生产函数：有效劳动', lead: '把技术进步写成 Y = F(K, A·N)：A 只通过“有效劳动”AN 进入。规模报酬不变（CRS）时，一切可以化成每单位有效劳动的量。',
      blocks: [
        { type: 'chart', title: 'A 上升使“每工人产出”曲线整体上移', question: '同样的人均资本 K/N，A 翻倍后人均产出增加多少？曲线的弹性（形状）变了吗？',
          w: 740, h: 400,
          x: { min: 0, max: 10, label: '人均资本 K/N（示意单位）', digits: 0, ticks: 5 }, y: { min: 0, max: 7, label: '人均产出 Y/N（示意）', digits: 0, ticks: 7 },
          controls: [{ id: 'A1', label: '新的技术水平 A（旧 A = 1）', min: 1, max: 3, step: 0.1, value: 2, digits: 1 }, { id: 'a', label: '资本份额 α', min: 0.2, max: 0.6, step: 0.05, value: 0.4, digits: 2 }, { id: 'kn', label: '比较点 K/N', min: 1, max: 9, step: 0.5, value: 4, digits: 1 }],
          compute: v => {
            const g = (A, x) => Math.pow(A, 1 - v.a) * Math.pow(x, v.a), pts = A => { const p = []; for (let x = 0; x <= 10.001; x += 0.25) p.push([x, g(A, x)]); return p; };
            return { series: [
              { id: 'old', label: 'A = 1', pts: pts(1), color: 'var(--c0)', labelAt: 'end', labelDy: 16, info: { what: '旧技术下的人均产出曲线：Y/N = A·f(K/(AN)) = (K/N)^α（A=1）。', formula: 'Y/N = A^(1−α) (K/N)^α', assumption: 'Cobb–Douglas；示意。', counter: '这是一条生产可能性曲线，不是时间序列。' } },
              { id: 'new', label: `A = ${f(v.A1, 1)}`, pts: pts(v.A1), color: 'var(--c1)', labelAt: 'end', labelDy: -10, info: { what: '新技术下的曲线：同样的 K/N，Y/N 乘上 A^(1−α)。', formula: 'Y/N = A^(1−α) (K/N)^α', sign: 'A↑ → 整条曲线上移', assumption: '劳动增进型；Cobb–Douglas。', counter: '整条曲线乘以常数 A^(1−α)，弹性仍为 α；A>1 时倍数小于 A，因为技术只提高劳动一侧的效率。' } }
            ], marks: [
              { id: 'p0', label: '旧', x: v.kn, y: g(1, v.kn), dy: 16, info: { what: '旧技术下，该 K/N 的人均产出。', formula: `(K/N)^α = ${f(g(1, v.kn), 3)}`, example: '示意数值。' } },
              { id: 'p1', label: '新', x: v.kn, y: g(v.A1, v.kn), dy: -12, info: { what: '新技术下，同样 K/N 的人均产出。', formula: `A^(1−α)·(K/N)^α = ${f(g(v.A1, v.kn), 3)}`, counter: '这里 K/N 固定，没有让资本积累跟进（那是 §3–§4 的内容）。' } }
            ], readouts: [{ label: '产出倍数 A^(1−α)', value: Math.pow(v.A1, 1 - v.a), digits: 3 }, { label: '对应 A 的倍数', value: v.A1, digits: 1 }], message: `固定 K/N，A 乘以 ${f(v.A1, 1)}，Y/N 乘以 ${f(Math.pow(v.A1, 1 - v.a), 3)}（= A^(1−α)）${v.A1 > 1 ? '，小于 A' : ''}；整体上移，弹性仍为 α。` };
          },
          caption: '示意：Cobb–Douglas，两条曲线均由 Y/N = A^(1−α)(K/N)^α 画出，单位为示意单位，不是真实数据。' },
        { type: 'text', paragraphs: [
          '技术进步有三种“中性”写法，区别在于 A 乘在哪里：**劳动增进型（哈罗德中性）** Y = F(K, A·N)；**希克斯中性** Y = B·F(K, N)（同比例提高所有要素的产出）；**资本增进型（索洛中性）** Y = F(B·K, N)。Cobb–Douglas 下前两者等价（B = A^(1−α)）。',
          '为什么主流教材用劳动增进型？标准结论（Uzawa 1961；本课未读原文）是：若要在 g_{Y/N}>0 的同时有稳态平衡增长（K/Y、资本回报率不变），技术进步在稳态上必须是劳动增进型（或在 Cobb–Douglas 下与之等价）。资本增进型技术进步下没有这样的稳态。'] },
        { type: 'table', title: '三种中性', head: ['类型', '写法', 'A 乘在哪', '平衡增长', 'Cobb–Douglas 下'], rows: [['劳动增进（Harrod）', 'F(K, AN)', '劳动', '可以', '与 Hicks 等价'], ['Hicks 中性', 'B·F(K, N)', '整个函数', '一般不行', 'B = A^(1−α)'], ['资本增进（Solow）', 'F(BK, N)', '资本', '不行（标准结论）', '与前两者等价于 B 的重新定义']], note: '“可以/不行”引自 Uzawa (1961) 的标准结论；本课未读原文，条件是新古典、CRS、外生技术。' },
        { type: 'equation', kind: 'behavior', title: 'E1 含技术进步的生产函数', lines: ['Y = F(K, A·N)', 'F(λK, λAN) = λF(K, AN)　（CRS）'], symbols: [{ sym: 'Y', meaning: '实际产出（流量）', unit: '物量/年' }, { sym: 'K', meaning: '资本存量', unit: '物量' }, { sym: 'N', meaning: '就业（或小时）', unit: '人/小时' }, { sym: 'A', meaning: '劳动增进型技术（效率）', unit: '指数' }, { sym: 'AN', meaning: '有效劳动', unit: '效率单位' }], note: '行为（技术）假设：F 对每个要素递增、凹；A、N 外生。CRS 即“复制工厂”论证：两倍的机器与有效工人造出两倍产出（A 作为非竞争品被视为外生固定时成立，见 §7）。' },
        { type: 'derivation', title: 'E2 集约形式：把一切除以有效劳动', assumptions: ['F 规模报酬不变（CRS）', '记 f(k̃) ≡ F(k̃, 1)，f′>0，f″<0'],
          steps: [
            { expr: 'Y/(AN) = F(K/(AN), 1)', why: '在 CRS 下取 λ = 1/(AN)' },
            { expr: 'k̃ ≡ K/(AN)，ỹ ≡ Y/(AN)', why: '定义：每单位有效劳动的资本与产出（定义式）' },
            { expr: 'ỹ = f(k̃)', why: '代入定义；f(k̃) ≡ F(k̃, 1)' },
            { expr: 'Y = A·N·f(k̃)，Y/N = A·f(k̃)', why: '回到水平量；人均产出 = 技术 × 集约产出' },
            { expr: 'Cobb–Douglas：F = K^α(AN)^(1−α) ⇒ f(k̃) = k̃^α', why: '代入 F 并除以 AN' }
          ], result: 'ỹ = f(k̃)；Y/N = A·f(k̃)。技术进步让 A 增长，k̃ 的动态决定 f(k̃) 如何变化。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['**易混点**：A ≠ TFP。A 是模型里的劳动增进参数（不可观测），TFP 是度量出来的残差。Cobb–Douglas 下 g_TFP = (1−α) g_A，不是 g_A（§5、§6）。'] }
      ] },

    /* ============ 3. capital dynamics ============ */
    { id: 'solow', title: '有技术进步的资本动态与稳态', lead: '储蓄投资要补偿折旧，还要补偿 A 与 N 增长对 k̃ 的“稀释”。当新增投资恰好等于所需投资，k̃ 不变——稳态。',
      blocks: [
        { type: 'chart', title: '有技术进步的索洛图', question: 'g_A 变大时，所需投资线怎样变化？k̃* 和 ỹ* 怎样变？如果起点 k̃₀ 低于稳态，k̃ 往哪里走？',
          w: 760, h: 440,
          x: { min: 0, label: '人均有效资本 k̃ = K/(AN)', digits: 0, ticks: 6 }, y: { min: 0, label: '每单位有效劳动的投资（示意）', digits: 1, ticks: 5 },
          controls: [
            { id: 's', label: '储蓄率 s', min: 10, max: 35, step: 1, value: 20, unit: '%' },
            { id: 'd', label: '折旧率 δ', min: 3, max: 10, step: 0.5, value: 5, unit: '%' },
            { id: 'gA', label: '技术进步率 g_A', min: 0, max: 4, step: 0.5, value: 2, unit: '%' },
            { id: 'gN', label: '劳动增速 g_N', min: 0, max: 2, step: 0.5, value: 1, unit: '%' },
            { id: 'a', label: '资本份额 α', min: 0.3, max: 0.5, step: 0.05, value: 0.5, digits: 2 },
            { id: 'k0', label: '起点 k̃₀', min: 1, max: 12, step: 0.5, value: 3, digits: 1 }
          ],
          compute: v => {
            const s = v.s / 100, d = v.d / 100, gA = v.gA / 100, gN = v.gN / 100, a = v.a, g = d + gA + gN;
            const ks = Math.pow(s / g, 1 / (1 - a)), ys = Math.pow(ks, a), xm = Math.max(1.6 * ks, 1.1 * v.k0, 2);
            const sf = x => s * Math.pow(x, a), pts = []; for (let i = 0; i <= 60; i++) { const x = xm * i / 60; pts.push([x, sf(x)]); }
            const gk0 = s * Math.pow(v.k0, a - 1) - g, gyn0 = gA + a * gk0;
            return { series: [
              { id: 'sf', label: 's·f(k̃)', pts, color: 'var(--c0)', labelAt: 'end', labelDy: -12, info: { what: '新增投资（每单位有效劳动）：储蓄率乘每有效劳动单位的产出。', formula: 's·f(k̃) = s·k̃^α', sign: '凹：k̃ 越高越平缓', assumption: '封闭经济；s 常数；Cobb–Douglas。', counter: '储蓄率若随收入变化，这条线不是 s 的倍数。' } },
              { id: 'req', label: '(δ+g_A+g_N)·k̃', pts: [[0, 0], [xm, g * xm]], color: 'var(--c1)', labelAt: 'end', labelDy: -16, info: { what: '所需投资线：补偿折旧 δk̃，并补偿 A 与 N 增长对 k̃ 的稀释 (g_A+g_N)k̃。', formula: '(δ + g_A + g_N)·k̃', sign: 'g_A↑ → 线变陡 → k̃*↓', assumption: 'δ、g_A、g_N 常数。', counter: '增长核算里 g_A 并不直接可测（§5）。' } },
              { id: 'dep', label: 'δ·k̃（只补折旧）', pts: [[0, 0], [xm, d * xm]], color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: 22, info: { what: '只补偿折旧的投资线，是无技术进步、无人口增长时的参照（04.2 的稳态）。', formula: 'δ·k̃', assumption: '参照用；g_A = g_N = 0 时与所需投资线重合。', counter: '两线的差 (g_A+g_N)k̃ 就是“稀释”。' } }
            ], marks: [
              { id: 'ks', label: `k̃* = ${f(ks, 2)}`, x: ks, y: sf(ks), dy: -14, info: { what: '稳态：新增投资等于所需投资，k̃ 不再变化。', formula: 'k̃* = [s/(δ+g_A+g_N)]^(1/(1−α))', sign: 's↑ → k̃*↑；δ、g_A、g_N↑ → k̃*↓', assumption: 'Cobb–Douglas；f 凹且满足 Inada 条件时解存在且唯一。', counter: 'k̃ = 0 也是解（不稳）。' } },
              { id: 'k0', label: `k̃₀ = ${f(v.k0, 1)}`, x: v.k0, y: sf(v.k0), dy: 24, info: { what: '起点 k̃₀。线 s·f 在所需投资线上方时 k̃ 上升，下方时下降。', formula: `k̃˙ = ${f(sf(v.k0) - g * v.k0, 4)}；g_k̃ = ${f(gk0 * 100, 2)}%`, sign: 'k̃₀<k̃* → k̃˙>0', horizon: '多年收敛', counter: '收敛速度取决于参数（04.2）。' } }
            ], readouts: [
              { label: 'k̃*（稳态）', value: ks, digits: 2 }, { label: 'ỹ* = k̃*^α', value: ys, digits: 3 }, { label: 'K/Y = s/(δ+g_A+g_N)', value: s / g, digits: 3 },
              { label: '资本回报率 R = f′(k̃*) = α·g/s', value: a * g / s, digits: 3 }, { label: '稳态 Y、K 增速 g_A+g_N', value: (gA + gN) * 100, unit: '%/年', digits: 2 },
              { label: '稳态 Y/N、w 增速 = g_A', value: gA * 100, unit: '%/年', digits: 2 }, { label: '其中 TFP (1−α)g_A', value: (1 - a) * gA * 100, unit: '%/年', digits: 2 },
              { label: '其中资本深化 α g_A', value: a * gA * 100, unit: '%/年', digits: 2 }, { label: '起点 g_{Y/N}(0) = g_A + α g_k̃', value: gyn0 * 100, unit: '%/年', digits: 2 }],
            message: v.k0 < ks ? `k̃₀ < k̃*：新增投资线在所需投资线之上，k̃ 以 ${f(gk0 * 100, 2)}%/年上升，起点的人均产出增速 ${f(gyn0 * 100, 2)}% 高于 g_A（过渡期）。` : `k̃₀ ≥ k̃*：所需投资线在上，k̃ 下降（${f(gk0 * 100, 2)}%/年），人均产出增速 ${f(gyn0 * 100, 2)}% 低于 g_A。` };
          },
          caption: '示意：连续时间，Cobb–Douglas，默认值 α=0.5、s=20%、δ=5%、g_A=2%、g_N=1%（手稿 §6.2），得 k̃*=6.25、ỹ*=2.5、K/Y=2.5、R=0.20。横纵轴单位为示意单位。k̃₀=3 时 g_{Y/N}(0)=3.77%（同一手稿例子）。' },
        { type: 'derivation', title: 'E3 资本动态：从 K˙ = I − δK 到 k̃˙', assumptions: ['封闭经济：I = S = sY（s 常数）', 'δ 常数，0<δ<1；g_A、g_N 常数', '连续时间；上点表示对时间求导'],
          steps: [
            { expr: 'K˙ = I − δK', why: '恒等式：存量变化 = 投资 − 折旧' },
            { expr: 'K˙ = sY − δK', why: '行为假设 I = S = sY（封闭经济）' },
            { expr: 'g_k̃ = g_K − g_A − g_N', why: '对 k̃ = K/(AN) 取对数再对时间求导' },
            { expr: 'g_K = sY/K − δ = s·f(k̃)/k̃ − δ', why: 'Y/K = AN·f(k̃)/(AN·k̃) = f(k̃)/k̃' },
            { expr: 'k̃˙/k̃ = s·f(k̃)/k̃ − δ − g_A − g_N', why: '把第 4 行代入第 3 行' },
            { expr: 'k̃˙ = s·f(k̃) − (δ + g_A + g_N)·k̃', why: '两边乘 k̃' }
          ], result: 'k̃˙ = s f(k̃) − (δ+g_A+g_N) k̃（E3）。第 1 行是恒等式，第 2 行是行为假设，第 3–6 行是代数。离散时间近似：忽略 g_A g_N 项，稳态 s f(k̃*) ≈ (δ+g_A+g_N) k̃*。' },
        { type: 'equation', kind: 'equilibrium', title: 'E4–E5 稳态与 Cobb–Douglas 闭式', lines: ['k̃˙ = 0 ⇒ s·f(k̃*) = (δ + g_A + g_N)·k̃*　（E4）', 'f(k̃) = k̃^α ⇒ k̃* = [s/(δ+g_A+g_N)]^(1/(1−α))　（E5）', 'ỹ* = k̃*^α；K/Y = k̃*/ỹ* = s/(δ+g_A+g_N)'], symbols: [{ sym: 'k̃*', meaning: '稳态人均有效资本', unit: '指数' }, { sym: 'ỹ*', meaning: '稳态人均有效产出', unit: '指数' }, { sym: 'α', meaning: '资本份额 = K 的产出弹性（本课记号；与 03.2 的 α 不同）', unit: '比率' }, { sym: 's, δ', meaning: '储蓄率；折旧率', unit: '比率' }, { sym: 'g_A, g_N', meaning: '技术、劳动增速', unit: '%/年' }], note: '推导：两边除以 k̃*，得 k̃*^(α−1) = (δ+g_A+g_N)/s，取 1/(α−1) 次幂。稳定性：f 凹 ⇒ k̃<k̃* 时 k̃ 上升，k̃>k̃* 时下降（负反馈）。' },
        { type: 'table', title: '数值核对：手稿 §6.2（示意）', note: '示意参数 α=0.5, s=0.2, δ=0.05, g_A=0.02, g_N=0.01。', head: ['量', '公式', '数值'], rows: [['δ+g_A+g_N', '0.05+0.02+0.01', '0.08'], ['k̃*', '(0.2/0.08)^(1/0.5) = 2.5²', '6.25'], ['ỹ*', '6.25^0.5', '2.5'], ['K/Y', 's/0.08 = 6.25/2.5', '2.5'], ['R = f′(k̃*)', '0.5·6.25^(−0.5)', '0.20'], ['w̃ = (1−α)ỹ*', '0.5×2.5', '1.25（w = 1.25A）'], ['劳动份额', 'w̃/ỹ*', '0.5']] },
        { type: 'callout', tone: 'counter', paragraphs: ['**例外**：(1) 若储蓄率随收入上升而下降，或存在融资约束，资本不会如模型所说“跟进”；(2) AK 型生产函数（无边际递减）下不存在这样的稳态，s 有增长效应（本课范围外）；(3) 开放经济下 I ≠ S，稳态由全球资本市场而非本国储蓄决定（06.x）。'] }
      ] },

    /* ============ 4. BGP ============ */
    { id: 'bgp', title: '平衡增长：谁以什么速度增长', lead: '稳态上 k̃、ỹ 不变，但 A 与 N 在增长，所以总量增长；人均量以 g_A 增长。储蓄率只改变水平，g_A 才改变长期人均增长率。',
      blocks: [
        { type: 'chart', title: 'g_A 上升后，人均产出增速的路径（起点为旧稳态）', question: 'g_A 由 2% 升至 3%：人均产出增速在 0 年、10 年、50 年各是多少？稳态水平 ỹ* 为什么反而下降？',
          w: 760, h: 420,
          x: { min: 0, max: 100, label: '年（t = 0 时 g_A 突然提高）', digits: 0, ticks: 5 }, y: { min: 0, max: 6, label: '人均产出增速（%/年）', digits: 1, ticks: 6 },
          controls: [
            { id: 'gA0', label: '旧 g_A', min: 0, max: 4, step: 0.5, value: 2, unit: '%' }, { id: 'gA1', label: '新 g_A', min: 0, max: 5, step: 0.5, value: 3, unit: '%' },
            { id: 's', label: '储蓄率 s', min: 10, max: 35, step: 1, value: 20, unit: '%' }, { id: 'd', label: '折旧率 δ', min: 3, max: 10, step: 0.5, value: 5, unit: '%' },
            { id: 'gN', label: '劳动增速 g_N', min: 0, max: 2, step: 0.5, value: 1, unit: '%' }, { id: 'a', label: '资本份额 α', min: 0.3, max: 0.5, step: 0.05, value: 0.5, digits: 2 }
          ],
          compute: v => {
            const p = simPath(v.s / 100, v.d / 100, v.gA0 / 100, v.gA1 / 100, v.gN / 100, v.a, 100), at = t => p.g[t][1];
            return { series: [
              { id: 'g', label: 'g_{Y/N}(t)', pts: p.g, color: 'var(--c0)', labelAt: 'start', labelDy: -12, info: { what: '新 g_A 下人均产出增速的路径：g_{Y/N} = g_A + α g_k̃（g_k̃ = k̃ 的增速）。从旧稳态出发，t=0 时 k̃ 被稀释、下降，所以增速先低于新 g_A，再逐渐逼近。', formula: 'g_{Y/N}(0) = (1−α)·g_A新 + α·g_A旧', sign: '收敛到 g_A新', horizon: '数十年', assumption: 'Euler 数值（dt=0.01）；其余参数不变。', counter: '储蓄率若同时内生调整，路径不同。' } },
              { id: 'old', label: '旧 g_A', pts: [[0, v.gA0], [100, v.gA0]], color: 'var(--c3)', dashed: true, labelAt: 'end', labelDy: 18, info: { what: '旧稳态上的人均产出增速 = 旧 g_A。', formula: 'g_{Y/N} = g_A旧', assumption: '参照线。', counter: '无。' } },
              { id: 'new', label: '新 g_A（长期）', pts: [[0, v.gA1], [100, v.gA1]], color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: -10, info: { what: '长期人均产出增速等于新的 g_A：增长效应。', formula: 'g_{Y/N} → g_A新', assumption: '稳定的 k̃*。', counter: '收敛是渐近的，不是有限期内完成。' } }
            ], marks: [
              { id: 't0', label: `t=0：${f(at(0), 2)}%`, x: 0, y: at(0), dy: 28, info: { what: '起点增速。', formula: '(1−α) g_A新 + α g_A旧', example: '手稿 §6.2：2.5%。' } },
              { id: 't10', label: `t=10：${f(at(10), 2)}%`, x: 10, y: at(10), dy: -16, info: { what: '10 年后的人均产出增速。', example: '手稿 §6.2：≈2.67%。' } },
              { id: 't50', label: `t=50：${f(at(50), 2)}%`, x: 50, y: at(50), dy: 26, info: { what: '50 年后的人均产出增速。', example: '手稿 §6.2：≈2.94%。' } }
            ], readouts: [
              { label: 'g_{Y/N}(0)', value: at(0), unit: '%', digits: 2 }, { label: 'g_{Y/N}(10)', value: at(10), unit: '%', digits: 2 }, { label: 'g_{Y/N}(50)', value: at(50), unit: '%', digits: 2 }, { label: 'g_{Y/N}(100)', value: at(100), unit: '%', digits: 2 }] };
          },
          caption: '示意：连续时间 Euler 数值，Cobb–Douglas，默认值同手稿 §6.2（α=0.5, s=0.2, δ=0.05, g_N=0.01；g_A 由 0.02 升至 0.03）。手稿数值：g_{Y/N}(0)=2.5%，t=10 ≈2.67%，t=50 ≈2.94%，t=99 ≈2.99%。' },
        { type: 'chart', title: '水平与增长：g_A 变化时 ỹ* 与 Y/N 路径的对比', question: '默认 g_A 由 2% 升到 3% 时，稳态 ỹ* 下降 11.1%，为什么人均产出 Y/N 的水平路径从第一天起就不低于旧路径？（滑块改成 g_A 下降则反向）',
          w: 760, h: 420,
          x: { min: 0, max: 100, label: '年', digits: 0, ticks: 5 }, y: { label: '相对旧路径的对数差 ×100（≈ %）', digits: 0, ticks: 6 },
          controls: [
            { id: 'gA0', label: '旧 g_A', min: 0, max: 4, step: 0.5, value: 2, unit: '%' }, { id: 'gA1', label: '新 g_A', min: 0, max: 5, step: 0.5, value: 3, unit: '%' },
            { id: 's', label: '储蓄率 s', min: 10, max: 35, step: 1, value: 20, unit: '%' }, { id: 'd', label: '折旧率 δ', min: 3, max: 10, step: 0.5, value: 5, unit: '%' },
            { id: 'gN', label: '劳动增速 g_N', min: 0, max: 2, step: 0.5, value: 1, unit: '%' }, { id: 'a', label: '资本份额 α', min: 0.3, max: 0.5, step: 0.05, value: 0.5, digits: 2 }
          ],
          compute: v => {
            const g0 = v.d / 100 + v.gA0 / 100 + v.gN / 100, g1 = v.d / 100 + v.gA1 / 100 + v.gN / 100, p = simPath(v.s / 100, v.d / 100, v.gA0 / 100, v.gA1 / 100, v.gN / 100, v.a, 100);
            const ratioStar = Math.pow(g0 / g1, v.a / (1 - v.a)), rr = t => Math.exp(p.lvl[t][1] / 100);
            return { series: [
              { id: 'lvl', label: 'Y/N 新路径 ÷ 旧路径', pts: p.lvl, color: 'var(--c0)', labelAt: 'end', labelDy: -10, info: { what: '人均产出水平相对旧路径的对数差：(g_A新−g_A旧)t + ln(ỹ新/ỹ旧)。', formula: 'ln(Y/N)新 − ln(Y/N)旧 = (g_A新 − g_A旧)t + ln(ỹ新/ỹ旧)', assumption: '起点为旧稳态；Euler 数值。', counter: '若 g_A 下降，该线为负。' } },
              { id: 'yt', label: 'ỹ 新 ÷ ỹ 旧', pts: p.yt, color: 'var(--c1)', labelAt: 'end', labelDy: 18, info: { what: 'ỹ（每有效劳动产出）相对旧稳态的对数差：先下降，趋向 ln(ỹ*新/ỹ*旧)。', formula: 'ln ỹ新 − ln ỹ旧', sign: 'g_A↑ → ỹ*↓', assumption: '起点为旧稳态。', counter: 'ỹ 不是人均产出，而是除以 A 之后的量。' } }
            ], readouts: [
              { label: 'ỹ* 新/旧 − 1', value: (ratioStar - 1) * 100, unit: '%', digits: 1 }, { label: 'Y/N 新÷旧 t=10', value: rr(10), digits: 3 }, { label: 'Y/N 新÷旧 t=50', value: rr(50), digits: 3 }, { label: 'Y/N 新÷旧 t=100', value: rr(100), digits: 3 }],
            message: `ỹ 的稳态水平 ${v.gA1 > v.gA0 ? '下降' : (v.gA1 < v.gA0 ? '上升' : '不变')} ${f(Math.abs(ratioStar - 1) * 100, 1)}%，但 Y/N = A·ỹ：${v.gA1 > v.gA0 ? 'A 增速的差 (g_A新−g_A旧) 很快压过 ỹ 的缓慢变化。' : (v.gA1 < v.gA0 ? 'g_A 下降时 Y/N 路径最终低于旧路径（A 增速的差累积压过 ỹ 的一次性上升）。' : 'g_A 不变，两条路径重合。')}` };
          },
          caption: '示意：同上参数。手稿 §6.2：ỹ* 由 2.5 降至 2.222（−11.1%）；Y/N 新÷旧：t=10 为 1.061，t=50 为 1.485，t=100 为 2.420。纵轴为 100×对数差，数值小时近似百分比。' },
        { type: 'table', title: 'E6 平衡增长路径上各量的增速', head: ['量', '稳态增速', '推导'], rows: [['A', 'g_A', '外生'], ['N', 'g_N', '外生'], ['有效劳动 AN', 'g_A + g_N（离散 ≈）', 'A·N 的增速之和'], ['Y、K', 'g_A + g_N', 'Y = ỹ·A·N，K = k̃·A·N；k̃、ỹ 常数'], ['Y/N、K/N、C/N', 'g_A', 'Y/N = ỹ·A；K/N = k̃·A'], ['K/Y、k̃、ỹ', '0', 'k̃/ỹ 常数'], ['实际工资 w', 'g_A', 'w = A·[f(k̃) − k̃f′(k̃)]'], ['资本回报率 R（租金率）', '0', 'R = f′(k̃*)'], ['劳动份额', '0', 'w̃/ỹ 常数']], note: '这些增速是稳态结论（需 k̃ 已到 k̃*）。离散时间下总量增速为 (1+g_A)(1+g_N) − 1。' },
        { type: 'equation', kind: 'behavior', title: 'E7 要素价格（竞争性企业按边际产品付酬）', lines: ['R = ∂F/∂K = f′(k̃)', 'w = ∂F/∂N = A·[f(k̃) − k̃·f′(k̃)]', 'R·K + w·N = Y　（欧拉定理，CRS）；资本份额 α_K = R K/Y = k̃ f′(k̃)/f(k̃)'], symbols: [{ sym: 'R', meaning: '资本租金率（边际产品）', unit: '产出/资本/年' }, { sym: 'w', meaning: '实际工资', unit: '产出/工人/年' }], note: '这是行为假设，不是恒等式；有加成或外部性时要修订（§5）。推导：Y = A N f(K/(AN))。∂Y/∂K = A N f′·1/(AN) = f′(k̃)；∂Y/∂N = A f + A N f′·(−K/(A N²)) = A[f − k̃ f′]。Cobb–Douglas 下 α_K = α 常数。' },
        { type: 'derivation', title: '比较静态：为什么 s 只有水平效应，g_A 有增长效应', assumptions: ['Cobb–Douglas，α<1', '稳态 k̃* = [s/(δ+g_A+g_N)]^(1/(1−α))'],
          steps: [
            { expr: 'ỹ* = k̃*^α = [s/(δ+g_A+g_N)]^(α/(1−α))', why: 'E5' },
            { expr: 's↑ ⇒ k̃*↑，ỹ*↑', why: '分子变大' },
            { expr: 'ln(Y/N)ₜ = ln A₀ + g_A·t + ln ỹₜ', why: 'Y/N = A·ỹ 取对数；稳态上 ỹ 不变' },
            { expr: '长期 g_{Y/N} = g_A，与 s 无关', why: '稳态上 ln ỹ 为常数；s 只通过 ln ỹ* 影响水平' },
            { expr: 'g_A↑ ⇒ ỹ*↓（分母变大），但 g_{Y/N} → 新的 g_A', why: 'g_A 同时出现在 ỹ* 的分母和 g_A·t 里；后者线性累积，压过前者的一次性下降' }
          ], result: 's↑：水平效应（过渡期增速暂时更高）；g_A↑：增长效应（长期增速提高），但稳态 ỹ* 水平下降——要区分 ỹ 与 Y/N。' },
        { type: 'details', summary: '展开：技术进步如何传导到资本、工资（因果链与反方向）', blocks: [
          { type: 'text', paragraphs: [
            '**M1 技术进步 → 人均产出（含资本跟进）**：A↑ → AN↑ → k̃ = K/(AN) 下降（K 未变）→ f′(k̃)↑（资本相对稀缺）→ 新增投资相对于所需投资的缺口扩大 → K 增速超过 AN 增速 → k̃ 回升，直到 s f(k̃) = (δ+g_A+g_N)k̃（负反馈把 k̃ 拉回稳态）。结果：人均产出增速 = g_A + g_ỹ，稳态时 = g_A。',
            '**反方向**：若 g_A 下降（如 1973 年后的放缓）→ 所需稀释投资减小 → k̃* 上升（K/Y 上升），但 Y/N 增速降至新 g_A。数据里 K/Y 是否因此显著上升，本课未核实，不作断言——现实中资本深化的反应可能较慢，或储蓄率也在变。',
            '**M2 工资与资本回报（稳态）**：A↑ → w = A·w̃ 随 A 增长，R = f′(k̃*) 不变。过渡期 A 突然上升使 k̃ 下降 → R 暂时上升、w̃ 暂时下降。与 03.1 的联系：若价格设定 P = (1+μ)W/A，则 W/P = A/(1+μ)，实际工资增长与生产率增长一致，除非 μ 变动（分配问题，04.4）。该式是本课推导，03.1 本身假定生产率为 1。',
            '**断点**：储蓄率非常数；融资约束；资本不匹配（无形资本，§8）。']}] }
      ] },

    /* ============ 5. growth accounting ============ */
    { id: 'acct', title: '增长核算：把产出增长拆成投入与残差', lead: '索洛残差 g_TFP 的定义是 g_Y 减去加权投入增长，恒成立；说它等于“技术”则需要竞争、CRS、份额准确与投入度量无误。',
      blocks: [
        { type: 'diagram', title: '增长核算计算器', question: '给定 g_Y、g_K、g_N 和 α，残差有多大？残差里可能有什么？',
          w: 760, h: 460, fontSize: 15,
          zones: [{ x: 8, y: 14, w: 292, h: 430, label: '残差里可能有什么（解释，非恒等）' }, { x: 310, y: 14, w: 442, h: 430, label: '核算恒等式' }],
          nodes: [
            { id: 'tech', x: 190, y: 60, w: 200, label: '技术：(1−α) g_A', kind: 'var', goto: 'tfpa', info: { what: '真正的技术进步，在 Cobb–Douglas 下进入 TFP 的是 (1−α)g_A。', formula: 'g_TFP = (1−α) g_A', assumption: 'Cobb–Douglas；竞争。', counter: '其余 α g_A 显示为资本贡献。' } },
            { id: 'util', x: 150, y: 145, w: 200, label: '利用率的周期波动', kind: 'shock', goto: 'limits', info: { what: '投入按小时与存量度量，不是实际使用强度；衰退时劳动囤积、资本闲置使度量 TFP 偏低。', formula: 'dtfp_util = dtfp − dutil（Fernald）', assumption: '利用率调整依赖 Basu–Fernald–Fisher–Kimball (2013) 的估计（Fernald 数据文件说明）；与 BFK (2006) 大致吻合，不含其全部修正。', counter: '调整本身是估计，单年数值噪声大。' } },
            { id: 'mis', x: 130, y: 230, w: 200, label: '错配', kind: 'shock', goto: 'limits', info: { what: '要素在企业间边际产品不等，使总 TFP 低于可达水平；错配改善时总 TFP 上升。', assumption: '企业异质性；Hsieh–Klenow (2009) 提出该方法，本课不引用数值。', counter: '度量难。' } },
            { id: 'irs', x: 150, y: 315, w: 200, label: '规模报酬偏差 γ≠1', kind: 'shock', goto: 'acct', info: { what: '若真实规模报酬 γ>1 而按 CRS 度量，残差把规模经济乘以投入增长记作技术。', formula: '残差 = g_A + (γ−1) g_x', sign: 'γ>1 → 残差高估', assumption: '用成本份额；E14。', counter: 'γ=1 时无偏差，即使存在加成，只要用成本份额。' } },
            { id: 'err', x: 190, y: 400, w: 200, label: '度量误差、无形资本', kind: 'shock', goto: 'limits', info: { what: '价格指数的质量偏差、劳动质量估计、无形投资未资本化等，直接进入残差。', counter: '方向不确定（J 曲线：先低后高）。' } },
            { id: 'tfpn', x: 400, y: 230, w: 160, label: 'TFP 残差', kind: 'outcome', info: { what: '定义为 g_Y − α g_K − (1−α) g_N 的残差。', formula: 'g_TFP ≡ g_Y − α g_K − (1−α) g_N', assumption: '定义恒成立。', counter: '“=技术”是解释，不是定义。' } },
            { id: 'kcon', x: 400, y: 70, w: 160, label: '资本贡献', sub: 'α g_K', kind: 'var', info: { what: '资本增速乘资本份额。', formula: 'α g_K', assumption: 'α = RK/Y；要素按边际产品付酬。', counter: '资本积累部分是对技术进步的反应，因此“资本贡献大”不等于“资本是增长之源”。' } },
            { id: 'lcon', x: 400, y: 390, w: 160, label: '劳动贡献', sub: '(1−α) g_N', kind: 'var', info: { what: '劳动增速乘劳动份额。', formula: '(1−α) g_N', assumption: '劳动份额 = 1 − α；CRS 且无纯利润。', counter: '含质量时用 (1−α)(g_hours+g_LQ)。' } },
            { id: 'gy', x: 650, y: 230, w: 150, label: '产出增速 g_Y', kind: 'outcome', info: { what: '实际产出的增长率。', formula: 'g_Y = α g_K + (1−α) g_N + g_TFP', counter: '第三项是定义出来的残差。' } }
          ],
          edges: [
            { id: 'e_k', from: 'kcon', to: 'gy', kind: 'identity', label: '', info: { what: '资本贡献是 g_Y 的一部分。', sign: '+', horizon: '年度', counter: '核算，非因果。' } },
            { id: 'e_l', from: 'lcon', to: 'gy', kind: 'identity', label: '', info: { what: '劳动贡献是 g_Y 的一部分。', sign: '+', horizon: '年度', counter: '核算，非因果。' } },
            { id: 'e_t', from: 'tfpn', to: 'gy', kind: 'identity', label: '', info: { what: '残差使等式成立。', sign: '+', horizon: '年度', counter: '残差不为零只说明有未被投入解释的部分。' } },
            { id: 'e_tech', from: 'tech', to: 'tfpn', kind: 'causal', label: '', info: { what: '技术进步（行为假设）进入残差。', sign: '+', horizon: '长期', assumption: 'Cobb–Douglas。', counter: '只占一部分。' } },
            { id: 'e_util', from: 'util', to: 'tfpn', kind: 'causal', label: '', info: { what: '利用率上升使度量 TFP 上升（周期性）。', sign: '+', horizon: '季度到年', assumption: '投入按小时与存量度量。', counter: '调整依赖估计。' } },
            { id: 'e_mis', from: 'mis', to: 'tfpn', kind: 'causal', label: '', info: { what: '错配下降（要素重新配置）使总 TFP 上升。', sign: '错配↑ → TFP↓', horizon: '数年', assumption: '企业间边际产品不等。', counter: '微观数据度量困难。' } },
            { id: 'e_irs', from: 'irs', to: 'tfpn', kind: 'causal', label: '', info: { what: 'γ>1 时，规模经济 × 投入增长被记作残差。', formula: '(γ−1) g_x', sign: '+（γ>1）', horizon: '年度', assumption: '按 CRS 度量。', counter: 'γ=1 时为零。' } },
            { id: 'e_err', from: 'err', to: 'tfpn', kind: 'causal', label: '', info: { what: '度量误差与无形资本直接进入残差。', sign: '方向不定', horizon: '年度', assumption: '见 §8。', counter: '难以分离。' } }
          ],
          controls: [
            { id: 'gY', label: '产出增速 g_Y', min: 0, max: 6, step: 0.1, value: 3, unit: '%', digits: 1 }, { id: 'gK', label: '资本增速 g_K', min: 0, max: 8, step: 0.1, value: 4, unit: '%', digits: 1 },
            { id: 'gN', label: '劳动增速 g_N', min: -1, max: 3, step: 0.1, value: 1, unit: '%', digits: 1 }, { id: 'al', label: '资本份额 α', min: 20, max: 50, step: 1, value: 30, unit: '%' }
          ],
          compute: v => { const a = v.al / 100, kc = a * v.gK, lc = (1 - a) * v.gN, res = v.gY - kc - lc, wd = x => 1.5 + Math.min(6, Math.abs(x) * 2);
            return { readouts: [
              { label: '资本贡献 α g_K', value: kc, unit: '%/年', digits: 2 }, { label: '劳动贡献 (1−α) g_N', value: lc, unit: '%/年', digits: 2 }, { label: 'TFP 残差', value: res, unit: '%/年', digits: 2, tone: res < 0 ? 'warn' : '' },
              { label: '劳动生产率 g_Y − g_N', value: v.gY - v.gN, unit: '%/年', digits: 2 }, { label: '其中资本深化 α(g_K−g_N)', value: a * (v.gK - v.gN), unit: '%/年', digits: 2 }],
            nodes: { kcon: { sub: `α g_K = ${f(kc, 2)}` }, lcon: { sub: `(1−α)g_N = ${f(lc, 2)}` }, tfpn: { sub: `残差 = ${f(res, 2)}` }, gy: { sub: `${f(v.gY, 1)}%` } },
            edges: { e_k: { width: wd(kc) }, e_l: { width: wd(lc) }, e_t: { width: wd(res) } },
            message: `劳动生产率 ${f(v.gY - v.gN, 2)} = 资本深化 ${f(a * (v.gK - v.gN), 2)} + TFP ${f(res, 2)}（E9，核算恒等式）。` }; } },
        { type: 'derivation', title: 'E8 增长核算：从 Y = B·F(K, N) 出发', assumptions: ['B 是希克斯中性技术（含任何效率变动）', '竞争性要素市场：B F_K = R，B F_N = w（行为假设）', 'F 规模报酬不变，无纯利润'],
          steps: [
            { expr: 'Y˙/Y = (B F_K·K/Y)(K˙/K) + (B F_N·N/Y)(N˙/N) + B˙/B', why: '对 Y = B F(K, N) 全微分并除以 Y（数学）' },
            { expr: 's_K = R K/Y，s_L = w N/Y', why: '按边际产品付酬：B F_K = R，B F_N = w（行为假设），定义份额' },
            { expr: 's_K + s_L = 1，记 α ≡ s_K', why: '欧拉定理（CRS）+ 无纯利润：R K + w N = Y' },
            { expr: 'g_Y = α g_K + (1−α) g_N + g_B', why: '把第 2、3 行代入第 1 行' },
            { expr: 'g_TFP ≡ g_Y − α g_K − (1−α) g_N', why: '索洛残差的定义（恒等式）；g_TFP = g_B 需要第 2–3 行的行为假设' }
          ], result: '第 5 行是定义，恒成立；“TFP = 技术”需竞争、CRS、份额准确、投入度量无误。离散数据用两期平均份额（Törnqvist）：g_TFP = Δln Y − ᾱ Δln K − (1−ᾱ) Δln N。' },
        { type: 'equation', kind: 'identity', title: 'E9 劳动生产率分解', lines: ['g_Y − g_N = α·(g_K − g_N) + g_TFP', '（带劳动质量时再加 (1−α)·g_LQ；Fernald 数据采用该形式）'], symbols: [{ sym: 'g_K − g_N', meaning: '资本深化（人均资本增速）', unit: '%/年' }, { sym: 'α(g_K−g_N)', meaning: '资本深化贡献', unit: '%/年' }, { sym: 'g_TFP', meaning: 'TFP 增速', unit: '%/年' }, { sym: 'g_LQ', meaning: '劳动质量（构成）增速', unit: '%/年' }], note: '在 g_TFP 的定义下恒成立；不告诉你资本深化与 TFP 谁是“原因”。' },
        { type: 'table', title: '数值例子 6.1（示意）', note: '示意：g_Y=3.0%、g_K=4.0%、g_N=1.0%、α=0.3。拖动上面的滑块可复现。', head: ['项', '计算', '%/年'], rows: [['资本贡献', '0.3×4.0', '1.2'], ['劳动贡献', '0.7×1.0', '0.7'], ['残差 TFP', '3.0 − 1.2 − 0.7', '1.1'], ['劳动生产率 g_Y − g_N', '3.0 − 1.0', '2.0'], ['  = 资本深化 + TFP', '0.3×(4.0−1.0) + 1.1 = 0.9 + 1.1', '2.0 ✓']] },
        { type: 'chart', title: '份额度量误差对残差的影响（E15）', question: '资本份额 α 取错 0.1，TFP 估计偏差多大？资本深化越快，对 α 越敏感吗？',
          w: 740, h: 400,
          x: { min: 0, max: 0.7, label: '度量所用的资本份额 α', digits: 1, ticks: 7 }, y: { label: 'TFP 估计（%/年）', digits: 1, ticks: 6 },
          controls: [
            { id: 'gY', label: 'g_Y', min: 0, max: 6, step: 0.1, value: 3, unit: '%', digits: 1 }, { id: 'gK', label: 'g_K', min: 0, max: 8, step: 0.1, value: 4, unit: '%', digits: 1 }, { id: 'gN', label: 'g_N', min: -1, max: 3, step: 0.1, value: 1, unit: '%', digits: 1 },
            { id: 'at', label: '真实 α', min: 0.2, max: 0.6, step: 0.05, value: 0.4, digits: 2 }, { id: 'am', label: '度量所用 α', min: 0.2, max: 0.6, step: 0.05, value: 0.3, digits: 2 }
          ],
          compute: v => {
            const T = a => (v.gY - v.gN) - a * (v.gK - v.gN), pts = [[0, T(0)], [0.7, T(0.7)]], bias = T(v.am) - T(v.at);
            return { series: [{ id: 'T', label: 'TFP(α)', pts, color: 'var(--c0)', labelAt: 'end', labelDy: -12, info: { what: '给定 g_Y、g_K、g_N，TFP 估计随所用 α 线性下降，斜率为 −(g_K − g_N)。', formula: 'g_TFP = (g_Y − g_N) − α(g_K − g_N)', sign: '−', assumption: '增长核算恒等式（E8）。', counter: 'g_K = g_N（无资本深化）时 α 不影响 TFP。' } }],
              marks: [{ id: 'tr', label: `真实 α → ${f(T(v.at), 2)}`, x: v.at, y: T(v.at), dy: -14, info: { what: '用真实资本份额算出的 TFP。', formula: `${f(v.gY - v.gN, 2)} − ${f(v.at, 2)}×${f(v.gK - v.gN, 2)}` } },
                { id: 'me', label: `度量 α → ${f(T(v.am), 2)}`, x: v.am, y: T(v.am), dy: 24, info: { what: '用度量份额算出的 TFP。', formula: `偏差 = (α真 − α测)(g_K − g_N) = ${f(bias, 2)}`, counter: '符号：α 被低估 ⇒ TFP 被高估。' } }],
              readouts: [{ label: '偏差：度量 − 真实', value: bias, unit: '%/年', digits: 2 }, { label: '资本深化 g_K − g_N', value: v.gK - v.gN, unit: '%/年', digits: 2 }] };
          },
          caption: '示意：公式 ∂g_TFP/∂α = −(g_K − g_N)。手稿 §6.4：真实 α=0.4、度量 0.3：真实 TFP=0.8，度量 1.1，高估 0.3 = 0.1×3.0。' },
        { type: 'chart', title: '规模报酬偏差（E14）', question: '真实规模报酬 γ 大于 1 时，按 CRS 度量的残差比真实技术增速多多少？',
          w: 740, h: 380,
          x: { min: 0.9, max: 1.3, label: '真实规模报酬度 γ', digits: 2, ticks: 8 }, y: { label: '按 CRS 度量的残差（%/年）', digits: 2, ticks: 6 },
          controls: [{ id: 'gA', label: '真实技术增速 g_A', min: 0, max: 3, step: 0.1, value: 1, unit: '%', digits: 1 }, { id: 'gK', label: 'g_K', min: 0, max: 8, step: 0.5, value: 4, unit: '%', digits: 1 }, { id: 'gN', label: 'g_N', min: -1, max: 3, step: 0.5, value: 1, unit: '%', digits: 1 }, { id: 'ac', label: '成本份额 α_c', min: 0.2, max: 0.5, step: 0.05, value: 0.3, digits: 2 }, { id: 'ga', label: '当前 γ', min: 0.9, max: 1.3, step: 0.05, value: 1.1, digits: 2 }],
          compute: v => {
            const gx = v.ac * v.gK + (1 - v.ac) * v.gN, R = g => v.gA + (g - 1) * gx;
            return { series: [{ id: 'res', label: '残差 = g_A + (γ−1)g_x', pts: [[0.9, R(0.9)], [1.3, R(1.3)]], color: 'var(--c0)', labelAt: 'start', labelDy: 22, info: { what: '按 CRS 度量的残差。γ>1 时把规模经济 × 投入增长记作技术。', formula: '残差 = g_A + (γ−1) g_x，g_x = α_c g_K + (1−α_c) g_N', sign: 'γ↑ → 残差↑', assumption: '希克斯中性技术 g_A；成本份额。', counter: 'γ=1 时无偏差，即使存在加成。' } },
              { id: 'true', label: '真实 g_A', pts: [[0.9, v.gA], [1.3, v.gA]], color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: 18, info: { what: '真实技术增速。', counter: '实际中不可观测。' } }],
              marks: [{ id: 'c', label: `γ=${f(v.ga, 2)} → ${f(R(v.ga), 2)}`, x: v.ga, y: R(v.ga), dy: -14, info: { what: '当前 γ 下的残差。', formula: `g_A + (γ−1)g_x = ${f(v.gA, 2)} + ${f(v.ga - 1, 2)}×${f(gx, 2)}`, counter: '偏差 = (γ−1)g_x。' } }],
              readouts: [{ label: 'g_x', value: gx, unit: '%/年', digits: 2 }, { label: '偏差 (γ−1)g_x', value: (v.ga - 1) * gx, unit: '%/年', digits: 2 }] };
          },
          caption: '示意：手稿 §6.4：g_K=4、g_N=1、α_c=0.3，g_x=1.9；真实 γ=1.1、g_A=1.0 ⇒ g_Y=3.09，按 CRS 度量残差 1.19 = 1.0 + 0.19。本课的 γ 与 03.2 的奥肯系数 γ 不同。' },
        { type: 'details', summary: '展开：一般 γ 的推导（E14）', blocks: [{ type: 'derivation', title: '规模报酬偏差', assumptions: ['产出对 K、N 的弹性为 ε_K、ε_L，γ ≡ ε_K + ε_L', '成本最小化给出 ε_K/ε_L = RK/(wN)', '技术 g_A 希克斯中性'],
          steps: [
            { expr: 'g_Y = ε_K g_K + ε_L g_N + g_A', why: '全微分' },
            { expr: 'ε_K = γ α_c，ε_L = γ(1−α_c)，α_c ≡ RK/(RK+wN)', why: '成本最小化（加成对两种投入等比例，故不影响弹性比）' },
            { expr: 'g_x ≡ α_c g_K + (1−α_c) g_N，g_Y = γ g_x + g_A', why: '代入' },
            { expr: '残差 g_Y − g_x = g_A + (γ−1) g_x', why: '按 CRS 度量，扣掉 g_x' }
          ], result: '若真实 γ>1，残差把“规模经济 × 投入增长”记作技术。用“1 − 劳动收入份额”作资本份额时，纯利润被归入资本，等价于 α 的度量偏差（E15）。' }] }
      ] },

    /* ============ 6. TFP vs A ============ */
    { id: 'tfpa', title: 'TFP 与 A：为什么 TFP 增速不等于技术增速', lead: '技术进步引致资本积累。核算里，这部分记在“资本深化”名下；只有 (1−α) 的部分显示为 TFP。',
      blocks: [
        { type: 'chart', title: '稳态下人均产出增速的两种来源', question: '资本份额 α 为 0.4 时，g_A = 2% 有多少记在 TFP 名下，多少记在资本深化名下？',
          w: 740, h: 400,
          x: { min: 0, max: 0.7, label: '资本份额 α', digits: 1, ticks: 7 }, y: { min: 0, max: 4.5, label: '对人均产出增速的贡献（%/年）', digits: 1, ticks: 9 },
          controls: [{ id: 'gA', label: '技术进步率 g_A', min: 0, max: 4, step: 0.5, value: 2, unit: '%', digits: 1 }, { id: 'a', label: '当前 α', min: 0.1, max: 0.6, step: 0.05, value: 0.4, digits: 2 }],
          compute: v => ({ series: [
            { id: 'tfp', label: 'TFP：(1−α)g_A', pts: [[0, v.gA], [0.7, 0.3 * v.gA]], color: 'var(--c0)', labelAt: 'start', labelDy: -12, info: { what: '稳态上 TFP 的贡献：Cobb–Douglas 下 g_TFP = (1−α) g_A。', formula: 'g_TFP = (1−α) g_A', sign: 'α↑ → TFP 份额↓', assumption: 'Cobb–Douglas；竞争。', counter: '非 Cobb–Douglas 时不同。' } },
            { id: 'cd', label: '资本深化：α g_A', pts: [[0, 0], [0.7, 0.7 * v.gA]], color: 'var(--c1)', labelAt: 'end', labelDy: 16, info: { what: '稳态 g_K = g_Y，故 g_{K/N} = g_A，资本深化贡献 α(g_K − g_N)= α g_A。这是技术进步引致的资本积累。', formula: 'α(g_K − g_N) = α g_A', sign: 'α↑ → 贡献↑', assumption: '稳态（BGP）。', counter: '过渡期资本深化可偏离 α g_A。' } },
            { id: 'tot', label: '合计 = g_A', pts: [[0, v.gA], [0.7, v.gA]], color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: -10, info: { what: '两部分之和：稳态 Y/N 增速 = g_A。', formula: '(1−α)g_A + α g_A = g_A', assumption: '稳态。', counter: '这是恒等式意义上的分解，不说明谁是“原因”。' } }],
            marks: [{ id: 'now', label: `α=${f(v.a, 2)}`, x: v.a, y: (1 - v.a) * v.gA, dy: -14, info: { what: '当前 α 下 TFP 的贡献。', formula: `(1−α)g_A = ${f((1 - v.a) * v.gA, 2)}`, example: '手稿 §6.3：α=0.4、g_A=2% ⇒ TFP 1.2%，资本深化 0.8%。' } }],
            readouts: [{ label: 'TFP (1−α)g_A', value: (1 - v.a) * v.gA, unit: '%/年', digits: 2 }, { label: '资本深化 α g_A', value: v.a * v.gA, unit: '%/年', digits: 2 }, { label: 'TFP 占技术增速', value: (1 - v.a) * 100, unit: '%', digits: 0 }] }),
          caption: '示意：稳态（BGP）、Cobb–Douglas。手稿 §6.3：α=0.4、g_A=2% ⇒ g_TFP=1.2%，α g_{K/N}=0.8%，Y/N 增速 2.0%。' },
        { type: 'derivation', title: 'E10 TFP 与 g_A 的关系（Cobb–Douglas）', assumptions: ['Y = K^α (AN)^(1−α)', '第 1–3 步对任意 g_K 成立；仅最后一步（分拆）假设稳态 g_K = g_Y'],
          steps: [
            { expr: 'g_Y = α g_K + (1−α)(g_N + g_A)', why: '对数求导' },
            { expr: 'g_Y = α g_K + (1−α) g_N + g_B，B = A^(1−α)', why: '与 E8 对照；Cobb–Douglas 下希克斯与哈罗德中性等价' },
            { expr: 'g_TFP = (1−α) g_A', why: '残差的定义代入第 1 行' },
            { expr: '稳态：g_{Y/N} = g_A，其中 TFP (1−α) g_A + 资本深化 α(g_K − g_N) = α g_A', why: '稳态 g_K = g_Y = g_A + g_N，故 g_K − g_N = g_A' }
          ], result: '稳态人均产出增速 = g_A；TFP 只占 (1−α)。α=0.4 时 TFP 贡献仅 60%。' },
        { type: 'callout', tone: 'pitfall', paragraphs: ['**因果倒置的陷阱（M3）**：测得 TFP↑ 并不能推出“技术”独立提升了产出。技术进步 → 资本积累 → 投入增长，核算会把这部分记入“资本贡献”而非 TFP。因此“资本贡献大”不等于“资本是增长之源”；“TFP 小”也不等于“技术不重要”。'] }
      ] },

    /* ============ 7. data ============ */
    { id: 'data', title: '证据：战后美国 TFP 的起伏（1948–2025）', lead: '用 BLS 多要素生产率指数（FRED MFPNFBS）看水平与时期增速，用 SF Fed Fernald 表看增长核算。两个口径的排序一致（高—低—回升—低—回升），数值不同（部门范围、产出与投入度量细节不同），不可混用。',
      blocks: [
        { type: 'chart', title: '美国私营非农商业部门 MFP 指数（对数刻度）', question: '1973 年前后、1995 年前后、2004 年后，斜率怎样变化？',
          w: 780, h: 440,
          x: { min: 1948, max: 2025, label: '年', digits: 0, ticks: 7 }, y: { min: -80, max: 20, label: '100×ln(指数/100)，2017 = 0（≈ 对 2017 的 % 差）', digits: 0, ticks: 5 },
          vlines: [{ x: 1973, label: '1973' }, { x: 1995, label: '1995' }, { x: 2004, label: '2004' }, { x: 2019, label: '2019' }],
          series: [{ id: 'mfp', label: 'MFPNFBS', pts: lnPts, color: 'var(--c0)', labelAt: 'start', labelDy: 20, info: { what: 'BLS 私营非农商业部门多要素生产率指数（年度，2017=100）取 100×ln(指数/100) 后的值；斜率约等于增速（%/年）。', formula: '年均对数增速（表 C）：1948→1973 1.863；1973→1995 0.298；1995→2004 1.505；2004→2019 0.589；2019→2025 1.094；1948→2025 1.066（%/年）', assumption: '增加值产出除以劳动与资本合成投入（FRED/BLS）；与 Fernald 序列部门范围、产出取法、投入度量细节不同，水平与增速不可混用。', counter: '时期划分是本课为便于叙述而选的，不是官方分界；不同切分点会改变数字。' } }],
          caption: '来源：FRED MFPNFBS（BLS，私营非农商业部门 TFP，Index 2017=100，年度，未季调；BLS 系列代码 MPU4910012，SIC 1948–1987 与 NAICS 1987 年起拼接），1948–2025 共 78 点，FRED 页面更新于 2026-12-01，下载于 2026-12-06；现行 vintage，会修订。图中纵轴是本课计算的对数点（2017=0）。竖线 1973、1995、2004、2019 是本课为叙述选定的分界，不是官方分界。https://fred.stlouisfed.org/series/MFPNFBS' },
        { type: 'table', title: '表 C：BLS MFP 指数的时期年均对数增速（%/年）', note: '由表 B 第一列端点按 100×ln(终/始)/年数 计算（手稿用未舍入值，末位可能与按两位小数的指数手算差 0.001）。BLS 页面的一则新闻摘要写 2025 年 TFP +0.8%，与此处 FRED 下载值的 0.91%（对数 0.90%）不一致，差异原因（修订或 vintage）未核实；本课采用 FRED 下载值。', head: ['时期', '%/年'], rows: [['1948→1973', '1.863'], ['1973→1995', '0.298'], ['1995→2004', '1.505'], ['2004→2019', '0.589'], ['2019→2025', '1.094'], ['1948→2025', '1.066']] },
        { type: 'custom', render(w, K) {
          const rows = [['1948:Q1–1973:Q2', 1.179, 0.727, 2.156], ['1973:Q3–1995:Q4', 1.217, 1.344, 0.464], ['1996:Q1–2004:Q4', 1.483, 0.682, 1.811], ['2005:Q1–2019:Q4', 1.034, 0.684, 0.492], ['2020:Q1–2025:Q4', 1.121, 0.480, 1.125]];
          stackBars(w, K, '表 A（图）：产出增速 = 资本贡献 + 劳动贡献 + TFP（%/年，Fernald，商业部门）', rows.map(r => ({ label: r[0], vals: [r[1], r[2], r[3]] })), ['资本贡献', '劳动贡献（小时+质量）', 'TFP'], '各时期季度年化增速的算术平均；条的总长为三项之和（因舍入与产出 dY 差至多 0.001）。数据见下表；时期划分是本课选定。');
          const rows2 = [['1948:Q1–1973:Q2', 0.901, 0.184, 2.156], ['1973:Q3–1995:Q4', 0.712, 0.306, 0.464], ['1996:Q1–2004:Q4', 1.248, 0.243, 1.811], ['2005:Q1–2019:Q4', 0.731, 0.254, 0.492], ['2020:Q1–2025:Q4', 0.935, 0.282, 1.125]];
          stackBars(w, K, '劳动生产率增速 = 资本深化 + 劳动质量 + TFP（%/年；E9）', rows2.map(r => ({ label: r[0], vals: [r[1], r[2], r[3]] })), ['资本深化 α(g_k−g_hours)', '劳动质量 (1−α)g_LQ', 'TFP'], '手稿对账：第一行 0.901+0.184+2.156=3.241 = dLP；其余行同样对得上（舍入至 0.001 内）。');
        } },
        { type: 'table', title: '表 A：Fernald 增长核算（美国商业部门，各时期季度年化增速的算术平均，%/年）', note: '来源：SF Fed Fernald 利用率调整 TFP 数据（quarterly_tfp.xlsx，文件头注 Produced on November 06, 2026，并注明数据与估计会修订），2026-12-06 下载；变量为年化百分比变化（=400×对数差）；资本贡献 = 平均(α·dk)，劳动贡献 = 平均((1−α)(dhours+dLQ))；季度恒等式 dtfp = dY − α dk − (1−α)(dhours+dLQ) 经脚本核对。时期划分是本课选定的，包含周期，换切分点会改数字。Fernald, “A Quarterly, Utilization-Adjusted Series on Total Factor Productivity,” FRBSF Working Paper 2012-19。https://www.frbsf.org/research-and-insights/data-and-indicators/total-factor-productivity-tfp/', head: ['时期（季度，含端点）', '季度数', '产出 dY', '资本贡献', '劳动贡献', 'TFP (dtfp)', '利用率调整 TFP', '平均 α', '劳动生产率 dLP'],
          rows: [['1948:Q1–1973:Q2', '102', '4.063', '1.179', '0.727', '2.156', '2.156', '0.320', '3.241'], ['1973:Q3–1995:Q4', '90', '3.025', '1.217', '1.344', '0.464', '0.553', '0.318', '1.482'], ['1996:Q1–2004:Q4', '36', '3.976', '1.483', '0.682', '1.811', '2.034', '0.327', '3.303'], ['2005:Q1–2019:Q4', '60', '2.210', '1.034', '0.684', '0.492', '0.488', '0.379', '1.477'], ['2020:Q1–2025:Q4', '24', '2.726', '1.121', '0.480', '1.125', '1.038', '0.407', '2.342'], ['2005:Q1–2025:Q4', '84', '2.357', '1.059', '0.626', '0.673', '0.645', '0.387', '1.724']] },
        { type: 'callout', tone: 'data', paragraphs: [
          '**读法（证据，非定论）**：(1) **1973 年后放缓**：BLS 1973→1995 年均 0.30%，Fernald TFP 0.46%（调整后 0.55%），对比前一阶段 1.9–2.2%。原因没有共识；候选包括能源价格冲击、度量问题、创新机会减少、监管等，本课不作单因归因。',
          '(2) **1995–2004 回升**：BLS 1.51%，Fernald 1.81%（调整后 2.03%）。Fernald (2015) 的解读把它与信息技术（IT）的生产与使用联系起来（摘要层面，本课未读全文）；这是解读，期间相关不等于因果。',
          '(3) **2004/2005 年后偏低**：BLS 2004→2019 0.59%；Fernald 2005–2019 0.49%。Fernald (2015)：放缓早于大衰退（摘要层面）。此解读有争议。',
          '(4) **2020–2025**：Fernald TFP 1.12%，BLS 2019→2025 1.09%。是否标志趋势变化不能判断：样本短，疫情冲击与构成效应、利用率与修订都会影响。SF Fed 页面（2026-12-06 访问）写：截至 2026:Q3 的过去四个季度，TFP 增长 1.27%，利用率调整 TFP 变动 −0.22%（vintage 2026-11-06，会修订）。',
          '(5) **资本份额 α 并非常数**：Fernald 数据 1948–73 平均 0.32，2005–19 平均 0.38，2020–25 平均 0.41（该序列主要基于公司部门 NIPA 数据；非公司部门假设与公司部门相同）。固定用 0.33 会改变 TFP 估计。',
          '(6) 在 1996–2004 与 2005–2019 之间，劳动生产率增速由 3.303 降到 1.477（−1.826）：资本深化贡献 −0.517，劳动质量 +0.011，TFP −1.319，合计 −1.825（舍入）。TFP 是最大部分（约 72%）。'] },
        { type: 'chart', title: '美国“计入 GDP 的研发”占 GDP 的比重（背景）', question: '研发投入占比上升的同时 TFP 增速为什么没有同步上升？',
          w: 740, h: 380,
          x: { min: 1960, max: 2025, label: '年', digits: 0, ticks: 6 }, y: { min: 2, max: 4, label: 'R&D / GDP（%）', digits: 1, ticks: 8 },
          series: [{ id: 'rd', label: '计入 GDP 的 R&D / GDP', pts: [[1960, 2.33], [1973, 2.37], [1980, 2.44], [1990, 2.79], [2000, 2.78], [2010, 2.84], [2019, 3.25], [2024, 3.53], [2025, 3.53]], color: 'var(--c1)', labelAt: 'start', labelDy: -14, info: { what: 'BEA 国民账户中计入 GDP 的 R&D 投资项目占名义 GDP 的比重（年内四个季度之和之比）。仅画手稿核实的 9 个年份，相邻点间折线不是插值。', formula: '2.33(1960) 2.37(1973) 2.44(1980) 2.79(1990) 2.78(2000) 2.84(2010) 3.25(2019) 3.53(2024) 3.53(2025)', assumption: '名义比；统计范围按 BEA 国民账户口径（政府、企业、非营利的涵盖范围本课未逐项核对）。', counter: '投入≠产出：R&D 占比上升与 TFP 偏低并存，不能据此判断因果。' } }],
          caption: '来源：FRED Y694RC1Q027SBEA（Gross Domestic Product: Research and Development，十亿美元，季调年率，来源 BEA）除以 FRED GDP（名义，十亿美元，季调年率），2026-12-06 下载；每年四个季度之和之比。局限：(a) 这是 BEA 国民账户中计入 GDP 的 R&D 投资，不要读成“全国 R&D 支出”；(b) 名义比；(c) 2013 年 BEA 综合修订起 R&D 被资本化，历史系列经回溯重编；(d) 仅画 9 个年份。' },
        { type: 'details', summary: '展开：表 B（FRED MFPNFBS 指数与 Fernald 年度 dtfp、dtfp_util，1948–2025）', blocks: [
          { type: 'table', title: '表 B', note: 'MFPNFBS：Index 2017=100（两位小数）。dtfp 与 dtfp_util 来自 Fernald 年度表，%/年；该表年度数据的恒等式只是近似（文件说明）。**年度 dtfp_util 噪声大**：如 2009 年 dtfp = −0.15 而 dtfp_util = +3.53，不要用单年作强结论。', head: ['年', 'MFPNFBS', 'dtfp', 'dtfp_util'], rows: MFP.map(r => [String(r[0]), f(r[1], 2), f(r[2], 2), f(r[3], 2)]) }] }
      ] },

    /* ============ 8. ideas ============ */
    { id: 'ideas', title: '技术从哪来：思想、激励与制度', lead: '思想是非竞争的：生产它有固定成本，复制它几乎免费。这使得对全部投入收益递增，也使“谁来付研发成本”成为核心难题。',
      blocks: [
        { type: 'chart', title: '半内生模型的长期 g_A', question: '研究人员增速 n 为 0 时 g_A 是多少？φ 越接近 1，同样的 n 带来的 g_A 为什么更大？',
          w: 740, h: 400,
          x: { min: 0, max: 3, label: '研究人员（人口）增速 n（%/年）', digits: 1, ticks: 6 }, y: { min: 0, label: '长期 g_A（%/年）', digits: 1, ticks: 6 },
          controls: [{ id: 'lam', label: '研究内重复/拥挤 λ', min: 0.2, max: 1, step: 0.05, value: 0.75, digits: 2 }, { id: 'phi', label: '过去思想的帮助 φ', min: -1, max: 0.8, step: 0.1, value: 0.5, digits: 1 }, { id: 'n', label: '当前 n', min: 0, max: 3, step: 0.25, value: 1, unit: '%', digits: 2 }],
          compute: v => { const k = v.lam / (1 - v.phi);
            return { series: [{ id: 'g', label: 'g_A = λn/(1−φ)', pts: [[0, 0], [3, 3 * k]], color: 'var(--c0)', labelAt: 'end', labelDy: -12, info: { what: '半内生模型里，长期 g_A 由研究人员增速 n 决定，而不是由研究人员的水平或政策。', formula: 'g_A = λ n/(1−φ)，需 φ<1', sign: 'n↑ → g_A↑；φ↑ → g_A↑', assumption: 'Jones (1995) 的一种标准设定；g_{L_A} = n；平衡增长。', counter: '这是模型结论，不是事实；与数据的拟合有争议。φ=1 时 g_A 随研究者的水平内生（AK 式，有规模效应）。' } },
              { id: 'phi0', label: 'φ=0 参照：λn', pts: [[0, 0], [3, 3 * v.lam]], color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: 24, info: { what: '参照：φ=0 时 g_A = λ n。', formula: 'g_A = λ n', assumption: '参照用。', counter: 'φ<0 则低于该线（越来越难找）。' } }],
              marks: [{ id: 'now', label: `n=${f(v.n, 2)}% → ${f(v.n * k, 2)}%`, x: v.n, y: v.n * k, dy: 28, info: { what: '当前 n 下的长期 g_A。', formula: `${f(v.lam, 2)}×${f(v.n, 2)}/(1−${f(v.phi, 1)}) = ${f(v.n * k, 3)}`, example: '手稿测验：λ=0.75、φ=0.5、n=1% ⇒ 1.5%；n=0 ⇒ 0。' } }],
              readouts: [{ label: '长期 g_A', value: v.n * k, unit: '%/年', digits: 3 }, { label: '倍数 λ/(1−φ)', value: k, digits: 2 }] }; },
          caption: '示意：模型结论，非事实。A˙ = δ_A L_A^λ A^φ（Jones 1995 的标准形式，本课按该设定自行推导）。φ>0 表示过去思想有帮助，φ<0 表示“越来越难找”。' },
        { type: 'derivation', title: 'E16 半内生知识生产：g_A = λn/(1−φ)', assumptions: ['A˙ = δ_A L_A^λ A^φ；δ_A 效率参数，L_A 研究人员数，λ∈(0,1] 研究内的重复/拥挤，φ<1', '平衡增长：g_A 常数；研究人员以人口增速 n 增长'],
          steps: [
            { expr: 'g_A = A˙/A = δ_A L_A^λ A^(φ−1)', why: '两边除以 A' },
            { expr: 'λ g_{L_A} + (φ−1) g_A = 0', why: 'g_A 常数 ⇒ 对第 1 行取对数求导，左边 g_A 的增速为 0' },
            { expr: 'g_{L_A} = n', why: '假设研究人员按人口增速增长' },
            { expr: 'g_A = λn/(1−φ)', why: '解第 2 行（φ<1）' }
          ], result: '长期 g_A 由 n 决定，而非政策（“半内生”）；n=0 时 g_A=0。该式是特定模型的结论，拟合有争议。' },
        { type: 'derivation', title: 'E13 思想的非竞争性与收益递增', assumptions: ['Y = F(K, N, A)，A 现在是思想存量（生产要素）', '对 (K, N) 给定 A，CRS（“复制工厂”）', 'F 对 A 严格递增'],
          steps: [
            { expr: 'F(λK, λN, A) = λ F(K, N, A)', why: '复制工厂：加倍的资本与劳动造出加倍的产出，无需复制思想' },
            { expr: 'F(λK, λN, λA) > λ F(K, N, A)，λ>1', why: '把 A 也翻倍；F 对 A 严格递增，故产出多于翻倍' },
            { expr: '价格 = 边际成本 ≈ 0 ⇒ 无法收回固定的研发成本', why: '竞争均衡无法为思想定价并补偿固定成本' },
            { expr: '需要某种排他或垄断租金（专利、先发优势、保密）', why: '这是 Romer (1990) 的核心逻辑之一（本课未读全文，按“思想”层面转述）' }
          ], result: '对全部投入（含思想）收益递增；而激励创新要求有回报，由此产生“静态无效率 vs 动态激励”的两难。' },
        { type: 'text', paragraphs: [
          '**研发与证据**：Bloom–Jones–Van Reenen–Webb (2020) 报告研究努力上升而研究生产率下降（以摩尔定律为例，据摘要，芯片密度翻倍所需的研究者数量比 1970 年代初多 18 倍以上；本课未读全文）。这与半内生模型里的 φ<1 一致，但不能由此断言因果。上节 R&D/GDP 的上升与 TFP 的低迷并存，也说明投入≠产出，并可能涉及吸收的滞后。',
          '**制度**：知识产权保护提高创新回报，但也限制扩散；WTO 的 TRIPS 协定第 33 条要求专利保护期自申请日起不少于 20 年（2026-12-06 核对 WTO 文本）。开放（贸易、外商直接投资、人员流动）通过扩散提高 A，但扩散依赖吸收能力，开放也伴随冲击与产业转移。',
          '**错配**：Hsieh–Klenow (2009) 用企业微观数据估计中印制造业的资源错配，提出重配可以大幅提高总 TFP；具体百分比在不同版本中不同，本课不引用。'] },
        { type: 'callout', tone: 'counter', paragraphs: ['**“思想非竞争所以应当免费”**：非竞争性意味着复制边际成本低，社会最优的使用是广泛使用；但激励创新需要回报，这是专利与垄断租金的两难。过度保护阻碍累积创新（专利丛林），保护不足则抑制研发。'] }
      ] },

    /* ============ 9. limits ============ */
    { id: 'limits', title: '度量局限：TFP 能说明什么、不能说明什么', lead: 'TFP 是度量出来的残差：产出、投入、份额每一步的误差都会进入它。它“总结”产出增长中不能由测得投入解释的部分，不是技术的直接读数。',
      blocks: [
        { type: 'diagram', title: 'TFP 的度量链', question: '从实际产出到 TFP 残差，哪些环节会把“不是技术”的东西带进来？',
          w: 760, h: 470, fontSize: 15,
          nodes: [
            { id: 'p', x: 110, y: 60, w: 190, label: '价格指数与质量调整', kind: 'var', info: { what: '名义产出除以价格指数得实际产出；质量/新产品偏差使实际产出少计。', counter: '01.3：价格指数的质量偏差使 TFP 被低估。' } },
            { id: 'yv', x: 380, y: 60, w: 170, label: '实际产出 Y', kind: 'var', info: { what: '增长核算的左边。', formula: 'g_Y', assumption: '产出范围含市场产出；免费数字服务的收益不在 GDP。', counter: 'BFR (2016) 认为免费服务主要是非市场收益，不改变市场部门放缓的判断。' } },
            { id: 'lab', x: 110, y: 175, w: 190, label: '劳动：小时 + 质量 LQ', kind: 'var', info: { what: '劳动投入 = 小时数增速 + 劳动构成（质量）增速。', formula: 'g_hours + g_LQ', assumption: 'LQ 是估计。', counter: '估计误差进入残差。' } },
            { id: 'cap', x: 110, y: 285, w: 190, label: '资本：永续盘存', sub: '服务 ≠ 存量', kind: 'stock', info: { what: '资本存量由永续盘存法累计；资本服务应按用户成本加权，并取决于利用率。', formula: 'K˙ = I − δK', assumption: 'Fernald：由分类的季度 NIPA 投资数据按用户成本加权。', counter: '资本服务 ≠ 资本存量（利用率变化）。' } },
            { id: 'sh', x: 110, y: 395, w: 190, label: '份额 α（NIPA）', kind: 'var', info: { what: '资本份额由 NIPA 估计；非公司部门假设与公司部门相同。', formula: 'α = RK/Y', assumption: '要素按边际产品付酬。', counter: 'α 估计错 Δα，残差偏 −Δα(g_K−g_N)（E15）。' } },
            { id: 'comb', x: 380, y: 285, w: 200, label: '加权投入增速', sub: 'α g_K + (1−α) g_N', kind: 'var', info: { what: '用份额把资本与劳动增速合成一个投入增速。', formula: 'α g_K + (1−α) g_N', assumption: '份额准确；CRS。', counter: '权重变化（Törnqvist 两期平均）也影响数值。' } },
            { id: 'res', x: 640, y: 175, w: 170, label: 'TFP 残差', kind: 'outcome', info: { what: '产出增速减加权投入增速。', formula: 'g_TFP ≡ g_Y − α g_K − (1−α) g_N', counter: '见各输入边。' } },
            { id: 'util', x: 380, y: 410, w: 190, label: '利用率', sub: '劳动努力度、资本工作周', kind: 'shock', info: { what: '投入按小时与存量度量；实际使用强度顺周期。', formula: 'dtfp_util = dtfp − dutil', assumption: 'Fernald 数据文件说明：依据 Basu–Fernald–Fisher–Kimball (2013) 的估计。', counter: '估计本身不确定。' } },
            { id: 'intg', x: 640, y: 70, w: 180, label: '无形资本', sub: 'J 曲线', kind: 'shock', info: { what: '软件、数据、组织资本、研发形成的知识资本，部分未计入或迟计入。', assumption: '无形投资未被充分资本化。', counter: '结论取决于可估计的无形份额。' } },
            { id: 'mis', x: 640, y: 310, w: 180, label: '错配与规模报酬', kind: 'shock', info: { what: '要素在企业间的错配与 γ≠1 使残差偏离技术。', formula: '残差 = g_A + (γ−1) g_x', assumption: '企业异质性。', counter: '度量难。' } }
          ],
          edges: [
            { id: 'p_y', from: 'p', to: 'yv', kind: 'real', label: '', info: { what: '价格指数决定把名义产出折成实际产出的方式。', sign: '偏差：高估价格 → 低估实际产出', horizon: '年度', counter: '质量调整不完美。' } },
            { id: 'y_r', from: 'yv', to: 'res', kind: 'identity', label: '+', info: { what: '产出增速是残差的被减项来源（g_Y 的符号为正）。', sign: '+', horizon: '年度', counter: '核算。' } },
            { id: 'l_c', from: 'lab', to: 'comb', kind: 'identity', label: '', info: { what: '劳动增速进入加权投入。', sign: '+', horizon: '年度', counter: '核算。' } },
            { id: 'c_c', from: 'cap', to: 'comb', kind: 'identity', label: '', info: { what: '资本增速进入加权投入。', sign: '+', horizon: '年度', counter: '核算。' } },
            { id: 's_c', from: 'sh', to: 'comb', kind: 'identity', label: '权重', info: { what: '份额决定两种投入各占多大权重。', sign: '见 E15', horizon: '年度', counter: '份额不准则权重错。' } },
            { id: 'c_r', from: 'comb', to: 'res', kind: 'identity', label: '−', info: { what: '加权投入增速从 g_Y 中扣除。', sign: '−', horizon: '年度', counter: '投入度量高估 ⇒ TFP 低估。' } },
            { id: 'u_r', from: 'util', to: 'res', kind: 'causal', label: '+', info: { what: '利用率上升使度量 TFP 上升（周期性）。', sign: '+', horizon: '季度到年', counter: '利用率调整本身是估计。' } },
            { id: 'i_r', from: 'intg', to: 'res', kind: 'causal', label: 'J 曲线', info: { what: '先投入、后收获：度量 TFP 先偏低后偏高。', sign: '先 −，后 +', horizon: '数年至十年', assumption: '无形投资未被充分资本化。', counter: 'BRS (2021) 对计算机硬件与软件相关无形资本调整后，据摘要到 2017 年底 TFP 水平比官方高 15.9%（未读全文）。' } },
            { id: 'm_r', from: 'mis', to: 'res', kind: 'causal', label: '偏离', info: { what: '错配与规模报酬偏差改变残差。', sign: '方向不定', horizon: '数年', counter: '实证大小未核实，本课未引用。' } }
          ] },
        { type: 'table', title: '度量局限一览', head: ['环节', '问题', '对 TFP 的影响'], rows: [['产出', '质量/新产品偏差；免费服务不在 GDP', '低估实际产出 ⇒ 低估 TFP'], ['劳动', '质量 LQ 是估计', '误差进入残差'], ['资本', '永续盘存；服务 ≠ 存量', '利用率偏差顺周期'], ['无形资本', '软件、数据、组织资本未资本化', 'J 曲线：先低后高，方向取决于份额'], ['份额', 'α 由 NIPA 估计，非公司部门假设', '偏差 = −Δα(g_K − g_N)'], ['规模报酬、加成', 'γ≠1', '偏差 = (γ−1)g_x'], ['周期', '利用率、劳动囤积', 'TFP 顺周期；衰退中度量 TFP 偏低']], note: 'TFP 是“度量中未被解释的部分”（经典表述的意思，不引原文）：它总结产出增长中不能由测得投入解释的部分。' },
        { type: 'text', paragraphs: [
          '**度量问题能不能解释放缓？** Byrne–Fernald–Reinsdorf (2016) 的结论（摘要层面，本课未读全文）：与 IT 相关的度量错误在放缓之前已存在，修正后劳动生产率的放缓并没有变小（据摘要，调整使其更糟），对 TFP 的影响较弱（more muted）；其它量化的度量问题（全球化、页岩气）相对放缓的幅度较小。这是该研究的结论而非定论，仍有学者持不同意见（本课未核实具体文献）。',
          '**索洛悖论**：常被概括为“计算机无处不在，却看不到它在生产率统计里”，据称出自 Solow 1987 年的一篇书评；各来源对报刊出处说法不一，本课未核实原文，因此不引用原话。后来的数据（1995–2004）显示 IT 的生产率效应出现（有滞后）——这是证据与解读，不是定理。'] },
        { type: 'details', summary: '展开：常见误区与反例（点击展开）', blocks: [
          { type: 'table', title: '误区与反例', head: ['误区', '为什么错', '对应'], rows: [
            ['技术进步越快，稳态人均产出 ỹ 越高', 'ỹ* 随 g_A 上升而下降；但 Y/N = Aỹ 的增速上升', 'E5、§4'],
            ['储蓄（资本积累）可以永久提高增速', '本模型（CRS、递减）里 s 只有水平效应；AK 模型例外（范围外）', 'E5、§4'],
            ['TFP 就是技术', 'TFP 是残差：含利用率、错配、规模报酬、度量误差', 'E14、E15'],
            ['TFP 增速 = g_A', 'Cobb–Douglas 下 = (1−α) g_A，其余 α g_A 经资本深化', 'E10'],
            ['资本贡献大说明资本才是增长之源', '资本积累部分是对技术进步的内生反应', 'M3'],
            ['稳态 = 不增长', '稳态是比率不变；Y/N 仍以 g_A 增长', 'E6'],
            ['1973 后放缓是度量问题', '证据不支持单一解释；BFR (2016) 摘要：度量偏误不能解释劳动生产率放缓，对 TFP 影响较弱（有不确定性）', '§8'],
            ['α 在 1948–2025 是常数，可用 0.33 做所有核算', 'Fernald 数据 α 由约 0.32 升至 0.41（表 A）', 'E15']] }] },
        { type: 'callout', tone: 'counter', paragraphs: ['**模型解释不了的**：(1) A 的来源（外生假设；E13、E16 部分回答，但依赖假设）；(2) 为何不同国家 TFP 水平差异巨大（发展核算，04.4 与后续）；(3) 为何增速在 1973、1995、2005 前后改变——这是数据，不是模型预测；(4) 无形资本的度量；(5) 周期与趋势的关系；(6) 储蓄率内生性。'] }
      ] }
  ],
  quiz: [
    { q: '增长核算（示意）：g_Y = 2.5%，g_K = 3.0%，g_N = 0.5%，α = 0.4。TFP 增速是多少（%/年）？', answer: 1.0, tol: 0.01, unit: '%/年', why: 'E8：资本贡献 0.4×3.0 = 1.2；劳动贡献 0.6×0.5 = 0.3；TFP = 2.5 − 1.2 − 0.3 = 1.0。', section: 'acct', type: '计算' },
    { q: '稳态（示意）：Cobb–Douglas，α=0.5，s=0.3，δ=0.06，g_A=0.02，g_N=0.01。k̃* 是多少？', answer: 11.111, tol: 0.01, why: 'E5：δ+g_A+g_N = 0.09；s/0.09 = 3.333；k̃* = 3.333^(1/0.5) = 3.333² = 11.111。ỹ* = √11.111 = 3.333，K/Y = s/0.09 = 3.333。', section: 'solow', type: '计算' },
    { q: '平衡增长（示意）：g_A = 2.5%，g_N = 0.5%，α = 0.4。稳态人均产出 Y/N 的增速（%/年）？', answer: 2.5, tol: 0.01, unit: '%/年', why: 'E6：Y/N = ỹ·A，ỹ 常数，所以增速 = g_A = 2.5。总产出 Y 增速 = g_A+g_N = 3.0。', section: 'bgp', type: '计算' },
    { q: '同上（g_A=2.5%、α=0.4）。稳态 TFP 增速（%/年）？', answer: 1.5, tol: 0.01, unit: '%/年', why: 'E10：g_TFP = (1−α) g_A = 0.6×2.5 = 1.5；资本深化 α g_A = 1.0，合计 2.5。', section: 'tfpa', type: '计算' },
    { q: '6.2 参数（α=0.5，s=0.2，δ=0.05，g_N=0.01），g_A 由 2% 升至 3%。稳态 ỹ* 如何变？长期 Y/N 增速呢？', options: ['ỹ* 上升，长期 Y/N 增速不变', 'ỹ* 由 2.5 降到 2.222（约 −11.1%），长期 Y/N 增速由 2% 升到 3%', 'ỹ* 不变，Y/N 增速上升', 'ỹ* 下降，长期 Y/N 增速也下降'], answer: 1, why: 'E5：k̃* 由 6.25 降到 4.938，ỹ* = k̃*^0.5 由 2.5 降到 2.222（−11.1%）；但 Y/N = A·ỹ，增速 → g_A = 3%。', section: 'bgp', type: '情景' },
    { q: '6.2 参数、g_A=2%：政策使 s 从 0.2 升到 0.3。ỹ* 变成多少？长期 Y/N 增速变吗？', options: ['ỹ* 由 2.5 升到 3.75；长期增速不变（2%）', 'ỹ* 不变；长期增速上升', 'ỹ* 由 2.5 升到 3.75；长期增速升到 3%', 'ỹ* 下降；长期增速不变'], answer: 0, why: 'ỹ* = s/(δ+g)：0.2/0.08 = 2.5，0.3/0.08 = 3.75。s 只有水平效应，长期 Y/N 增速仍为 g_A（过渡期暂时更高）。', section: 'bgp', type: '情景' },
    { q: '读表（表 B/C）：BLS MFP 指数 1973→1995 与 1995→2004 的年均对数增速分别是？这能证明“IT 提高了生产率”吗？', options: ['0.298% 与 1.505%；不能证明因果：只是时期相关，需要行业层面证据；Fernald (2015) 把二者联系起来是一种解读', '1.863% 与 1.093%；能证明因果', '0.589% 与 1.505%；能证明因果', '0.298% 与 1.505%；能证明因果，因为回升发生在 IT 普及之后'], answer: 0, why: '表 C：0.298 与 1.505。时期相关不等于因果；回升与 IT 的联系是 Fernald (2015) 的解读。', section: 'data', type: '图表阅读' },
    { q: '读表 A：1996–2004 → 2005–2019，资本贡献下降多少（%/年）？（1.483 → 1.034）', answer: 0.449, tol: 0.005, unit: '%/年', why: '1.483 − 1.034 = 0.449。同期 TFP 由 1.811 降到 0.492（−1.319），是劳动生产率放缓（3.303→1.477）的最大部分（约 72%）。', section: 'data', type: '图表阅读' },
    { q: '为什么说“TFP 上升 1%”不等于“技术进步率 1%”？', options: ['TFP 是残差：含利用率、错配、规模报酬偏差、度量误差；且 Cobb–Douglas 下 g_TFP = (1−α) g_A', 'TFP 与技术完全无关', '只有劳动贡献才含技术', 'TFP 是恒等式，必然等于技术'], answer: 0, why: 'E10、E14、E15：残差定义恒成立，“=技术”是解释；Cobb–Douglas 下还有 α g_A 通过资本深化显示。', section: 'acct', type: '概念' },
    { q: '增长核算要求哪些假设？若不成立，哪一项会使残差包含“规模经济”？', options: ['竞争性要素市场、CRS、份额准确、投入度量无误；γ>1 时残差 = g_A + (γ−1)g_x', '只要有数据就行', '要素按平均产品付酬', '劳动份额等于 1'], answer: 0, why: 'E8、E14：γ>1 而按 CRS 度量时，残差把规模经济 × 投入增长记作技术。', section: 'acct', type: '概念' },
    { q: '份额误差（示意）：g_K = 4，g_N = 1（%/年），真实 α = 0.4 但度量取 0.3。度量 TFP 比真值高多少（%/年）？', answer: 0.3, tol: 0.005, unit: '%/年', why: 'E15：Δ = (α真−α测)(g_K−g_N) = 0.1×3 = 0.3。已知 g_Y=3：度量 1.1，真值 0.8。', section: 'acct', type: '计算' },
    { q: '为什么竞争均衡无法资助思想的生产？', options: ['复制成本≈0，价格 = 边际成本无法覆盖固定研发成本，需专利/垄断租金；但垄断租金带来静态无效率', '思想的生产成本为零', '思想是竞争性的', '专利会使思想变成竞争性的'], answer: 0, why: 'E13：对全部投入收益递增，竞争性定价不能补偿固定成本。', section: 'ideas', type: '概念' },
    { q: '半内生模型（示意）：λ=0.75，φ=0.5，n=1%。长期 g_A 是多少（%/年）？若 n=0 呢？', answer: 1.5, tol: 0.01, unit: '%/年', why: 'E16：g_A = λn/(1−φ) = 0.75×1/0.5 = 1.5%；n=0 时 g_A=0（该模型内）。注意这是模型结论，不是事实。', section: 'ideas', type: '计算' },
    { q: '判断：“资本份额 α 在 1948–2025 是常数，所以可以用 0.33 做所有核算。”', options: ['错：Fernald 数据中 α 由约 0.32 升到 0.41（表 A），固定值会改变 TFP 估计', '对：α 在竞争下总是 1/3', '对：α 不影响 TFP', '错：α 不能由数据得到'], answer: 0, why: '表 A 平均 α：0.320、0.318、0.327、0.379、0.407；E15：偏差 = −Δα(g_K−g_N)。', section: 'limits', type: '概念' },
    { q: '2009 年 Fernald 年度 dtfp = −0.15，dtfp_util = +3.53。怎么解读最稳妥？', options: ['衰退中利用率下降使度量 TFP 偏低，调整后更高；但调整本身是估计、单年数值噪声大，不宜强解读', '技术在 2009 年大幅进步', '调整后的数据一定更准确', '这证明 TFP 与技术无关'], answer: 0, why: 'Fernald 的利用率调整依据 Basu–Fernald–Fisher–Kimball (2013) 的估计（数据文件说明；与 BFK 2006 大致吻合、不含其全部修正）；年度表恒等式只是近似。', section: 'limits', type: '图表阅读' }
  ],
  sources: [
    { label: 'FRED MFPNFBS（BLS，私营非农商业部门 TFP，2017=100，年度，未季调）', url: 'https://fred.stlouisfed.org/series/MFPNFBS', note: '表 B/C；1948–2025 共 78 点；FRED 页面更新 2026-12-01，下载 2026-12-06；现行 vintage' },
    { label: 'SF Fed：Fernald 利用率调整 TFP（quarterly_tfp.xlsx 及说明页）', url: 'https://www.frbsf.org/research-and-insights/data-and-indicators/total-factor-productivity-tfp/', note: '表 A/B；文件头注“Produced on November 06, 2026”，数据会修订；下载 2026-12-06' },
    { label: 'FRED Y694RC1Q027SBEA 与 GDP（计入 GDP 的 R&D 与名义 GDP）', url: 'https://fred.stlouisfed.org/series/Y694RC1Q027SBEA', note: '研发占比图；单位十亿美元，季调年率；下载 2026-12-06；R&D 的 BEA 涵盖范围未逐项核对' },
    { label: 'BLS 多要素生产率（MFP）', url: 'https://www.bls.gov/mfp/', note: '定义；访问 2026-12-06。页面新闻摘要“2025 TFP +0.8%”与 FRED 差异未解决，本课采用 FRED 值' },
    { label: 'WTO TRIPS 第 33 条（专利保护期）', url: 'https://www.wto.org/english/docs_e/legal_e/27-trips_04c_e.htm', note: '保护期自申请日起不少于 20 年；2026-12-06 核对' },
    { label: 'Solow (1957), Technical Change and the Aggregate Production Function, REStat 39(3)', url: 'https://doi.org/10.2307/1926047', note: '增长核算起源；书目已核实，未读原文' },
    { label: 'Uzawa (1961), Neutral Inventions and the Stability of Growth Equilibrium, REStud 28(2)', url: 'https://doi.org/10.2307/2295709', note: '中性技术进步的标准结论；书目已核实，未读原文' },
    { label: 'Romer (1990), Endogenous Technological Change, JPE 98(5)', url: 'https://doi.org/10.1086/261725', note: '思想非竞争性；书目已核实，未读全文' },
    { label: 'Jones (1995), R&D-Based Models of Economic Growth, JPE 103(4)', url: 'https://doi.org/10.1086/262002', note: 'E16 的设定；本课自行推导，未读原文' },
    { label: 'Fernald (2015), Productivity and Potential Output before, during, and after the Great Recession, NBER Macroeconomics Annual 29', url: 'https://doi.org/10.1086/680580', note: '放缓早于大衰退（摘要层面，未读全文）' },
    { label: 'Basu, Fernald & Kimball (2006), Are Technology Improvements Contractionary?, AER 96(5)', url: 'https://doi.org/10.1257/aer.96.5.1418', note: '利用率调整' },
    { label: 'Byrne, Fernald & Reinsdorf (2016), Does the United States Have a Productivity Slowdown or a Measurement Problem?, BPEA 2016(1)', url: 'https://doi.org/10.1353/eca.2016.0014', note: '结论经摘要概括（非逐字）' },
    { label: 'Brynjolfsson, Rock & Syverson (2021), The Productivity J-Curve, AEJ: Macroeconomics 13(1)', url: 'https://doi.org/10.1257/mac.20180386', note: '15.9% 为摘要数字，未读全文' },
    { label: 'Bloom, Jones, Van Reenen & Webb (2020), Are Ideas Getting Harder to Find?, AER 110(4)', url: 'https://doi.org/10.1257/aer.20180338', note: '“18 倍以上”为摘要层面，未读全文' },
    { label: 'Hsieh & Klenow (2009), Misallocation and Manufacturing TFP in China and India, QJE 124(4)', url: 'https://doi.org/10.1162/qjec.2009.124.4.1403', note: '错配；具体数值因版本而异，本课不引用' },
    { label: 'Jorgenson & Griliches (1967), The Explanation of Productivity Change, REStud 34(3)', url: 'https://doi.org/10.2307/2296675', note: '增长核算（投入精确度量会缩小残差）；书目已核实，结论未读，不引用数值' },
    { label: 'Corrado, Hulten & Sichel (2009), Intangible Capital and U.S. Economic Growth, Review of Income and Wealth 55(3)', url: 'https://doi.org/10.1111/j.1475-4991.2009.00343.x', note: '无形资本；书目已核实，结论未读，不引用数值' }
  ],
  related: [{ id: '04.1', why: '储蓄、资本积累与增长事实' }, { id: '04.2', why: '无技术进步的稳态、黄金律与收敛' }, { id: '04.4', why: '人口、人力资本与分配' }, { id: '03.1', why: '加成 μ 与 W/P = A/(1+μ)' }, { id: '08.4', why: 'AI、产业政策与资本稀缺' }]
});
})();
