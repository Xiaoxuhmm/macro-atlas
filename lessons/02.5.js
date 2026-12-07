/* Lesson 02.5 Financial crises. Source of truth: docs/lessons/02.5-knowledge.md
   Policy: only 【已验证】 facts appear as facts; 【有争议】 items are rendered as contested; 【未验证】 items are omitted or marked 未验证. */
(function () {
  const fmt = Atlas.fmt;
  // `goto` is a top-level node option (atlas.js reads item.goto); it is accepted inside `info` for brevity and hoisted here.
  const N = (id, x, y, label, kind, info, o) => { const nd = Object.assign({ id, x, y, label, kind, info }, o || {}); if (info && info.goto) { if (!nd.goto) nd.goto = info.goto; delete info.goto; } return nd; };
  const E = (id, from, to, kind, label, info, o) => Object.assign({ id, from, to, kind, label, info }, o || {});
  const pct = (x, d) => fmt(x, d == null ? 1 : d) + '%';
  // Row of buttons that open other lessons (hash router in index.html).
  const linkRow = (title, items) => ({ type: 'custom', render: (w, api) => { api.h('p', 'muted small', title, w); const row = api.h('div', 'links', null, w); items.forEach(([id, why]) => { const b = api.h('button', null, id + ' — ' + why, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; }); } });
  // FRED data downloaded 2026-12-05 (fredgraph.csv). x = year + (month-1)/12. FEDFUNDS/UNRATE monthly; BAA10Y = monthly mean of daily values; GDP = q/q annualised growth from GDPC1 (current vintage), plotted mid-quarter.
  const FRED = {"unrate":[[2007,4.6],[2007.083,4.5],[2007.167,4.4],[2007.25,4.5],[2007.333,4.4],[2007.417,4.6],[2007.5,4.7],[2007.583,4.6],[2007.667,4.7],[2007.75,4.7],[2007.833,4.7],[2007.917,5],[2008,5],[2008.083,4.9],[2008.167,5.1],[2008.25,5],[2008.333,5.4],[2008.417,5.6],[2008.5,5.8],[2008.583,6.1],[2008.667,6.1],[2008.75,6.5],[2008.833,6.8],[2008.917,7.3],[2009,7.8],[2009.083,8.3],[2009.167,8.7],[2009.25,9],[2009.333,9.4],[2009.417,9.5],[2009.5,9.5],[2009.583,9.6],[2009.667,9.8],[2009.75,10],[2009.833,9.9],[2009.917,9.9],[2010,9.8],[2010.083,9.8],[2010.167,9.9],[2010.25,9.9],[2010.333,9.6],[2010.417,9.4],[2010.5,9.4],[2010.583,9.5],[2010.667,9.5],[2010.75,9.4],[2010.833,9.8],[2010.917,9.3]],"ff":[[2007,5.25],[2007.083,5.26],[2007.167,5.26],[2007.25,5.25],[2007.333,5.25],[2007.417,5.25],[2007.5,5.26],[2007.583,5.02],[2007.667,4.94],[2007.75,4.76],[2007.833,4.49],[2007.917,4.24],[2008,3.94],[2008.083,2.98],[2008.167,2.61],[2008.25,2.28],[2008.333,1.98],[2008.417,2],[2008.5,2.01],[2008.583,2],[2008.667,1.81],[2008.75,0.97],[2008.833,0.39],[2008.917,0.16],[2009,0.15],[2009.083,0.22],[2009.167,0.18],[2009.25,0.15],[2009.333,0.18],[2009.417,0.21],[2009.5,0.16],[2009.583,0.16],[2009.667,0.15],[2009.75,0.12],[2009.833,0.12],[2009.917,0.12],[2010,0.11],[2010.083,0.13],[2010.167,0.16],[2010.25,0.2],[2010.333,0.2],[2010.417,0.18],[2010.5,0.18],[2010.583,0.19],[2010.667,0.19],[2010.75,0.19],[2010.833,0.19],[2010.917,0.18]],"baa":[[2007,1.58],[2007.083,1.55],[2007.167,1.7],[2007.25,1.7],[2007.333,1.64],[2007.417,1.59],[2007.5,1.65],[2007.583,1.98],[2007.667,2.07],[2007.75,1.95],[2007.833,2.25],[2007.917,2.55],[2008,2.8],[2008.083,3.09],[2008.167,3.38],[2008.25,3.29],[2008.333,3.05],[2008.417,2.97],[2008.5,3.15],[2008.583,3.26],[2008.667,3.63],[2008.75,5.06],[2008.833,5.68],[2008.917,6.01],[2009,5.63],[2009.083,5.21],[2009.167,5.6],[2009.25,5.46],[2009.333,4.77],[2009.417,3.77],[2009.5,3.53],[2009.583,2.99],[2009.667,2.91],[2009.75,2.9],[2009.833,2.92],[2009.917,2.78],[2010,2.51],[2010.083,2.65],[2010.167,2.55],[2010.25,2.41],[2010.333,2.63],[2010.417,3.03],[2010.5,3],[2010.583,2.96],[2010.667,3.01],[2010.75,3.18],[2010.833,3.16],[2010.917,2.81]],"gdp":[[2007.125,1.2],[2007.375,2.5],[2007.625,2.3],[2007.875,2.5],[2008.125,-1.7],[2008.375,2.4],[2008.625,-2.1],[2008.875,-8.5],[2009.125,-4.5],[2009.375,-0.7],[2009.625,1.4],[2009.875,4.4],[2010.125,2],[2010.375,3.9],[2010.625,3.1],[2010.875,2.1]]};
  const fredAt = (pts, x) => { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return pts[pts.length - 1][1]; };

  /* ---------- models (pure functions; verified numerically against the manuscript) ---------- */
  // Target-leverage deleveraging with fire-sale price impact (illustrative). A0 = 100.
  function spiral(v, dFix) {
    const lam = v.lam, E0 = 100 / lam;
    let A = 100 - v.L0, E = E0 - v.L0 + v.inj;
    const rounds = [];
    if (E <= 0) return { rounds, status: 'insolvent', E0, E1: E, A1: A, total: 0 };
    const E1 = E, A1 = A; let status = 'ongoing', total = 0;
    for (let n = 1; n <= 10; n++) {
      const S = Math.max(0, A - lam * E);
      if (S < 0.05) { status = n === 1 ? 'none' : 'converged'; break; }
      const delta = dFix ? dFix[n - 1] : Math.min(0.6, v.k * S / 1000);
      A -= S; total += S;
      const loss = A * delta; A -= loss; E -= loss;
      rounds.push({ n, S, delta, loss, A, E });
      if (E <= 0) { status = 'insolvent'; break; }
    }
    return { rounds, status, E0, E1, A1, total };
  }
  // Diamond–Dybvig-type bank with c1 = 1. l = early liquidation value, R = long return, f = impatient share, q = share of patient who run, bs = backstop
  function dd(v) {
    const le = v.bs ? 1 : v.l, w = v.f + v.q * (1 - v.f), need = w / le;
    const c2 = w >= 0.9999 ? NaN : (need >= 1 ? 0 : (1 - need) * v.R / (1 - w));
    return { w, need, c2, unserved: Math.max(0, w - le) * 100, wdPay: w <= le ? 1 : le / w };
  }
  function waitPay(w, v) { const le = v.bs ? 1 : v.l, need = w / le; return need >= 1 ? 0 : (1 - need) * v.R / (1 - w); }
  const wdPay = (w, v) => { const le = v.bs ? 1 : v.l; return w <= le ? 1 : le / w; };
  // IS with risk premium: gap = b (rn - i - x)
  const IS_B = 1.5, IS_RN = 4;
  const isGap = (i, x) => IS_B * (IS_RN - i - x);

  const SPIRAL_CTL = [
    { id: 'lam', label: '目标杠杆 λ*（资产/权益）', min: 5, max: 30, step: 1, value: 20, digits: 0 },
    { id: 'L0', label: '初始资产损失 L₀（占初始资产 100 的单位）', min: 0, max: 4, step: 0.25, value: 2, digits: 2 },
    { id: 'k', label: '价格冲击 k（每卖出 10 单位，价格跌 k%）', min: 0, max: 1.4, step: 0.05, value: 0.5, digits: 2 },
    { id: 'inj', label: '外部注资（单位）', min: 0, max: 3, step: 0.25, value: 0, digits: 2 }
  ];

  Atlas.register({
    id: '02.5',
    gloss: {
      HAP: ['Herndon–Ash–Pollin', '赫恩登–阿什–波林', '三位作者，批评 Reinhart–Rogoff 的“债务—增长”论文的数据编码与加权。'],
      'R&R': ['Reinhart–Rogoff', '莱因哈特–罗格夫', '两位作者；本页涉及其两篇论文：危机后复苏、债务与增长。']
    },
    summary: '一个“小”的资产损失为什么能摧毁高杠杆、靠短期批发融资的机构，又怎样通过甩卖、信贷紧缩与风险溢价变成一场产出崩溃？降息为什么不够？各类政策分别切断链条的哪一环？危机后的复苏是否一定更慢——这一点为什么要标成“有争议”？',
    objectives: [
      '用资产负债表（杠杆、权益、短期批发融资）算出多大的资产跌幅会耗尽权益：ΔE/E = g·λ',
      '画出 2007–2010 美国危机的因果链及其中的反馈环（甩卖螺旋、金融—实体反馈），并指出每一环的符号',
      '用 Diamond–Dybvig 型直觉解释挤兑为何是“自我实现的多重均衡”，并区分零售存款挤兑与批发（回购）融资挤兑',
      '解释为什么降息不够（零下限 + 风险溢价上升），以及流动性便利、资本注入/压力测试、QE、财政刺激各自作用于哪一环',
      '说明主权—银行厄运循环的两个方向，并能把“危机后复苏更慢”这一结论表述为有争议、有样本限制的命题'
    ],
    prerequisites: ['02.3', '02.4'],
    blanchard: 'Blanchard 8e 讲授的主题范围：2007–2010 危机的叙事、金融中介的资产负债表、风险溢价与产出、政策反应（教材章节号未核实，不标注）',
    sections: [
      /* ============ 1. overview ============ */
      { id: 'overview', title: '全景：从房价到产出崩溃的因果链', lead: '先看整条链：每个方框和每条箭头都能点开：面板里写明方向/符号、时间尺度和例外（图上只有部分箭头直接标 (+)/(−)）。用上方的标签切换“正向链 / 反馈环 / 政策切断点”三个视图。',
        blocks: [
          { type: 'text', paragraphs: [
            '**金融危机**（financial crisis）没有统一的量化定义：它指金融中介或市场的融资功能突然、大范围失灵（挤兑、流动性枯竭、大规模破产或救助），并传导到实体经济。各研究用不同标准（银行挤兑、破产、救助），所以“有没有发生危机”本身就取决于定义。',
            '本课的核心论点只有一句：**损失本身不大，但杠杆、短期融资和不透明把它放大成系统性崩溃**。02.4 讲了风险溢价与信贷周期的基本机制，本课只引用结论，把它们接成一条完整的危机链。'] },
          { type: 'diagram', title: '2007–2010 危机因果链（概览）', question: '一次房价回落，怎样经过杠杆、短期融资挤兑、甩卖和信贷紧缩，最终变成产出下降？哪些环节是反馈环？政策分别插在哪里？',
            w: 760, h: 600, fontSize: 16,
            caption: '符号约定：(+) 表示同向变动或正反馈放大，(−) 表示反向；没有符号的箭头在点开的面板里写明“方向/符号”。节点和箭头都可点击，大多数节点的面板底部有“跳到对应章节”（危机前背景节点本课不展开）。',
            layers: [
              { id: 'chain', label: '正向链（链 A）', hint: '正向链：沿箭头从左上走到右下，点击任一箭头看符号与例外。' },
              { id: 'fb', label: '反馈环', hint: '三个闭环：甩卖→价格→权益→甩卖（右下三角）；批发融资→甩卖→价格→抵押品→haircut（左上三角）；价格→权益→信贷→产出→违约→价格（右侧大环）。' },
              { id: 'pol', label: '政策切断点', hint: '政策节点标示它切断的环节；降息的作用被风险溢价抵消。' },
              { id: 'ext', label: '延伸：案例/厄运循环/监管/后果', hint: '本课后半部分：第 7 节数据案例、第 8 节主权—银行厄运循环、第 9 节监管、第 10 节危机后的复苏（有争议）。点节点再点“跳到对应章节”。' }
            ],
            nodes: [
              N('lowrate', 110, 55, '低利率 / 宽松放贷\n与上涨预期', 'shock', { what: '危机前的信用环境：贷款标准放松、对房价继续上涨的预期。', how: '低融资成本与宽松标准抬高住房需求，需求推高房价，房价上涨又强化预期。', sign: '宽松信用 → 房价 +', horizon: '中期（季–年）', assumption: '贷款标准确实放松；预期具有外推性。', counter: '房价上涨不一定伴随信贷繁荣——纯供给限制也能推高房价。', pitfall: '危机原因的相对重要性（监管失败、全球失衡、货币政策、激励）本身有争议，本图只画一条被广泛讨论的链。' }, { layers: ['chain'], w: 180 }),
              N('house_up', 380, 55, '房价与房贷繁荣', 'var', { what: '房价与抵押贷款规模同时上升的阶段。', how: '房价上升抬高抵押品价值，使更多贷款看起来安全，进一步扩张。', horizon: '中期', example: '本页不引用具体房价峰值与峰谷数字（Case-Shiller 点位本课未验证）。', counter: '繁荣期的违约率低，恰恰是因为房价还在涨——它掩盖了风险。' }, { layers: ['chain'], w: 150 }),
              N('secur', 650, 55, '证券化 + 高杠杆 + 短期融资', 'stock', { what: '贷款被打包成证券并分档出售；持有者（尤其影子银行）用高杠杆、短期批发融资持有它们。', how: '证券化分散了独立风险，但相关冲击下，评级与模型会低估尾部相关性；同时它让债权人更难知道“谁持有什么”。', goto: 'leverage', counter: '若持有者了解风险且杠杆低，证券化是无害的。', pitfall: '证券化本身不是坏事；问题是它与杠杆、期限错配、不透明叠加。' }, { layers: ['chain'], w: 190, goto: 'leverage' }),
              N('turn', 650, 175, '房价见顶回落', 'shock', { what: '触发事件：房价由涨转跌（具体日期和幅度本课不引用）。', how: '它使之前被高房价掩盖的违约暴露出来。', counter: '本模型不能解释为什么触发发生在这个时点而不是更早——这是它的边界。' }, { layers: ['chain'], w: 140 }),
              N('opaque', 380, 175, '不透明：\n谁亏了多少？', 'var', { what: '复杂结构使债权人无法分辨哪家机构持有多少损失。', how: '债权人不确定的不是“平均亏多少”，而是“这个交易对手能不能还我”。', goto: 'runs', counter: '清晰的披露或政府担保会弱化这一环。' }, { layers: ['chain', 'pol'], w: 160 }),
              N('price', 380, 295, '资产价值↓\n违约↑', 'var', { what: '抵押贷款违约上升，相关证券价格下跌。', how: '违约上升使贷款池与证券的价值下降；之后甩卖和产出下降会继续压低它。', goto: 'spiral', assumption: '高 LTV、可调利率、次级贷款占比高；负权益使违约变得理性。', counter: '追索权贷款、低 LTV 国家的违约弹性小。' }, { layers: ['chain', 'fb'], w: 140 }),
              N('wholesale', 110, 175, '批发融资撤离\nhaircut↑', 'market', { what: '回购、ABCP、货币基金等短期批发债权人拒绝展期，或提高折价（haircut）。', how: '同样的抵押品能借到的钱变少；债权人没有存款保险，可以随时不展期。', goto: 'runs', counter: '有长期融资或央行常设便利时，这一环弱。', example: 'Reserve Primary Fund 因持有 Lehman 发行的证券，净值于 2008-09-16 跌破 1 美元（SEC LR-21025；见第 3 节与案例表）。' }, { layers: ['chain', 'fb', 'pol'], w: 150 }),
              N('firesale', 110, 295, '被迫甩卖', 'market', { what: '在市场深度不足时被迫低价出售资产。', how: '为满足 haircut 或杠杆约束而卖，买方资金同样受约束，价格偏离基本面。', goto: 'spiral', counter: '有深资金的买家入场（资产管理公司、央行）则价格被吸收，k 很小。' }, { layers: ['chain', 'fb'], w: 130 }),
              N('equity', 380, 415, '银行权益↓\n杠杆约束收紧', 'stock', { what: '损失先记入权益，杠杆越高权益被吞得越快。', how: 'ΔE/E = g·λ；机构维持目标杠杆就必须缩表。', goto: 'leverage', counter: '权益充足或获得注资时，这一环断开。' }, { layers: ['chain', 'fb', 'pol', 'ext'], w: 160 }),
              N('credit', 650, 415, '信贷紧缩\n风险溢价 x↑', 'var', { what: '银行因资本与融资约束削减贷款供给；借款人面对的利率与政策利率之差（x）上升。', how: '借款成本 ≈ i + x；x 内生于金融体系的资产负债表。', goto: 'transmission', counter: '借款人可转向债券市场则影响小；若需求才是约束，则无“紧缩”。' }, { layers: ['chain', 'fb', 'pol', 'ext'], w: 160 }),
              N('output', 650, 295, '投资、消费↓\n产出↓ 失业↑', 'outcome', { what: '总需求下降：投资与耐用品消费对借款成本最敏感。', goto: 'transmission', how: 'IS 曲线左移。', example: '实际 GDP 2007Q4–2009Q2 下降约 4.3%（Fed History，2013 年版本；现行 FRED GDPC1 约 −3.8%）。', counter: '需求弹性低或有替代融资时，传导弱。' }, { layers: ['chain', 'fb', 'pol', 'ext'], w: 160 }),
              N('pol_liq', 110, 55, '最后贷款人\n流动性便利', 'policy', { what: '央行向有偿付能力但缺流动性的机构，凭抵押品提供贷款。', how: '把“融资撤离”变成“向央行融资”，阻止被迫甩卖。', goto: 'policy', counter: '若问题是偿付能力，仅提供流动性不够；还有污名效应。' }, { layers: ['pol'], w: 160 }),
              N('pol_cap', 110, 295, '资本注入\n+ 压力测试', 'policy', { what: '提高权益 E，并公布可信的资本缺口以降低不确定性。', goto: 'policy', how: '资本注入直接增加缓冲；压力测试通过披露减少“谁亏了多少”的不确定。', counter: '压力测试若宽松则失去可信度；注入的资本若被囤积则不增加贷款。' }, { layers: ['pol'], w: 150 }),
              N('pol_qe', 650, 535, '量化宽松 QE', 'policy', { what: '央行大规模购买长期证券，扩大准备金。', goto: 'policy', how: '压低长期利率与风险溢价，支撑资产价格。', counter: '效果大小有争议；对实体经济的传导弱于对金融价格。' }, { layers: ['pol'], w: 140 }),
              N('pol_fis', 650, 175, '财政刺激', 'policy', { what: '政府增加支出或减税，直接补需求。', goto: 'policy', how: '直接抬高总需求，打断“产出↓ → 违约↑”。', counter: '挤出或李嘉图等价会削弱；零下限时乘数可能更大。（具体法案金额本课不引用）' }, { layers: ['pol'], w: 130 }),
              N('case', 380, 295, '数据案例\n与政策时间线', 'outcome', { what: '第 7 节：2007–2010 美国的真实数据（FRED 时间序列）、已核实的事件日期、政策顺序。', how: '把本图的链条与实际数据对照：利率降到近零、风险溢价上升、失业率攀升。', counter: '一组时间序列只能与链条相容，不能单独识别因果。' }, { layers: ['ext'], w: 150, goto: 'case' }),
              N('after', 650, 175, '危机之后：\n复苏更慢吗？', 'outcome', { what: '第 10 节：“危机后复苏更慢”是有争议的命题；R&R 与 Bordo–Haubrich 并列呈现。', counter: '不同样本与度量下结论不同。' }, { layers: ['ext'], w: 160, goto: 'aftermath' }),
              N('doom', 650, 535, '主权—银行\n厄运循环', 'var', { what: '第 8 节：银行持有本国主权债时，银行与政府风险互相放大。', counter: '银行持有少量本国主权债或有可信外部担保时弱。' }, { layers: ['ext'], w: 150, goto: 'doom' }),
              N('reg', 380, 535, '监管：资本要求\n与道德风险', 'policy', { what: '第 9 节：资本要求、压力测试、自救规则，以及救助带来的道德风险。', counter: '监管只能降低概率，不能消除危机。' }, { layers: ['ext'], w: 170, goto: 'regulation' }),
              N('pol_rate', 380, 295, '降息', 'policy', { what: '央行下调政策利率。', goto: 'policy', how: '在正常时期，降息压低借款成本、抬高投资。', counter: '在零下限或 x 上升时，作用被限制——联邦基金目标于 2008 年底前降至 0–0.25%。' }, { layers: ['pol'], w: 110 })
            ],
            edges: [
              E('e_r1', 'lowrate', 'house_up', 'causal', '宽松＋预期↑', { what: '宽松信用与上涨预期推高房价与房贷增长。', sign: '正向 (+)', horizon: '中期（季–年）', assumption: '贷款标准放松、预期房价继续上涨。', counter: '纯供给限制也能推高房价，不一定伴随信贷繁荣。' }, { layers: ['chain'] }),
              E('e_r3', 'house_up', 'secur', 'causal', '打包分档', { what: '房贷被打包证券化，卖给高杠杆机构与投资者。', how: '分散独立风险的同时隐藏了风险的位置。', sign: '双向：分散 / 隐藏', horizon: '中期', assumption: '相关冲击下，评级与模型低估尾部相关性。', counter: '如果持有者了解风险且杠杆低，证券化无害。', example: '关于次级 MBS/CDO 评级过高的争论见 FCIC 报告（细节本课未核实）。' }, { layers: ['chain'] }),
              E('e_opq', 'secur', 'opaque', 'causal', '结构复杂', { what: '分档、再证券化使债权人难以追踪损失落在谁身上。', sign: '复杂性 ↑ → 不确定性 ↑', horizon: '短期（天–月）', assumption: '债权人无法分辨好坏机构。', counter: '清晰披露或政府担保会弱化。' }, { layers: ['chain'] }),
              E('e_r6', 'secur', 'wholesale', 'causal', '短融占比↑', { what: '短期批发融资占比越高，越可能被挤兑。', sign: '短期融资占比 ↑ → 挤兑可能性 ↑', horizon: '短期', assumption: '债权人可随时不展期；无存款保险、无央行兜底。', counter: '有长期融资或央行常设便利时弱。', example: '2008-03-13 Bear Stearns 通知 Fed 将无足够融资，3-14 Fed 授权 FRBNY 经 JPMorgan 放贷；2008-09-15 Lehman 破产申请（Fed History「Support for Specific Institutions」）。' }, { layers: ['chain'], labelAt: 0.35 }),
              E('e_r5', 'opaque', 'wholesale', 'causal', '不敢展期', { what: '对交易对手偿付能力的不确定性使债权人撤离或加价。', sign: '不确定性 ↑ → 融资撤离 ↑', horizon: '短期', assumption: '债权人看不清谁安全。', counter: '若有披露或政府担保则弱化。', example: 'Gorton–Metrick：回购折价上升，类似对“证券化银行”的挤兑（NBER WP 15223 / JFE 2012，据摘要确认）。' }, { layers: ['chain'] }),
              E('e_r2', 'turn', 'price', 'causal', '违约↑', { what: '房价下跌使抵押贷款违约上升，房贷资产价值下降。', sign: '房价 ↓ → 违约 ↑ → 资产价值 ↓', horizon: '中期', assumption: '高 LTV、可调利率、次级占比高；负权益使违约理性。', counter: '追索权贷款、低 LTV 国家违约弹性小。' }, { layers: ['chain'] }),
              E('e_r4', 'price', 'equity', 'identity', '杠杆放大 ×λ', { what: '资产价值下降直接记入权益，杠杆把它放大 λ 倍。', formula: 'ΔE/E = g·λ', sign: '杠杆 ↑ → 脆弱度 ↑', horizon: '短期', assumption: '负债按面值、资产按公允价值计价；忽略表外项目。', counter: '杠杆低或权益充足则无放大；长期持有到期的资产不被迫卖出时，账面损失不必然违约。' }, { layers: ['chain', 'fb'] }),
              E('e_r7b', 'wholesale', 'firesale', 'causal', '可借额↓→卖', { what: 'haircut 上升或拒绝展期使可借额下降，机构被迫卖出资产补缺口。', sign: '可借额 ↓ → 卖出 ↑', horizon: '短期', assumption: '机构没有其他资金来源。', counter: '央行流动性便利可替代撤离的资金，使其不必卖。' }, { layers: ['chain', 'fb'] }),
              E('e_r8', 'firesale', 'price', 'causal', '价格↓ (−)', { what: '被迫卖出在市场深度不足时压低价格。', sign: '卖出 ↑ → 价格 ↓', horizon: '短期', assumption: '买方资金同样受约束，价格偏离基本面。', counter: '有深资金的买家入场则吸收。', example: 'MBS/ABS 价格在甩卖中下跌。' }, { layers: ['chain', 'fb'] }),
              E('e_r10', 'equity', 'credit', 'causal', '放贷能力↓', { what: '银行权益下降使其难以发新权益、债权人拒绝展期，贷款供给下降。', sign: '权益 ↓ → 贷款供给 ↓', horizon: '中期', assumption: '银行难以在困境中发新权益。', counter: '借款人可转向债券市场则影响小；若需求才是约束则无紧缩。', example: '具体贷款标准收紧幅度本课未验证，不引用。' }, { layers: ['chain', 'fb', 'pol', 'ext'] }),
              E('e_r11', 'credit', 'output', 'causal', 'x↑→产出↓ (−)', { what: '信贷供给下降使风险溢价 x 上升，投资与耐用品消费下降。', formula: 'I = I(Y, i + x)，x↑ ⇒ I↓', sign: 'x ↑ → 产出 ↓', horizon: '中期', assumption: 'IS 中投资依赖 i + x。', counter: '需求弹性低或有替代融资时弱。' }, { layers: ['chain', 'fb', 'pol', 'ext'] }),
              E('e_r7a', 'price', 'wholesale', 'feedback', '抵押品↓→haircut↑ (+)', { what: '抵押品价值下降且不确定性上升时，haircut 上调，可借额下降。', sign: '正反馈：价格 ↓ → haircut ↑ → 卖出 ↑ → 价格 ↓', horizon: '短期', assumption: 'haircut 按程序随抵押品风险调整。', counter: 'haircut 固定则无此项。', example: 'Gorton–Metrick 记录了回购折价的上升（据摘要）。' }, { layers: ['fb'] }),
              E('e_r9', 'equity', 'firesale', 'feedback', '再卖出 (+)', { what: '权益下降使杠杆约束收紧，机构为恢复目标杠杆而再次卖出。', sign: '正反馈 (+)', horizon: '短期–中期', assumption: '机构维持目标杠杆，不能或不愿增发权益。', counter: '资本充足或注入资本则中断。', example: '见“甩卖与资产负债表螺旋”一节。' }, { layers: ['fb'] }),
              E('e_r12', 'output', 'price', 'feedback', '违约↑ (+)', { what: '产出下降、失业上升使家庭与企业违约上升，银行损失扩大，资产价值再降。', sign: '正反馈（金融—实体反馈环）', horizon: '中期', assumption: '借款人收入下降。', counter: '强劲社保或再融资缓冲弱化。' }, { layers: ['fb'] }),
              E('e_p1', 'pol_liq', 'wholesale', 'policy', '替代资金', { what: '央行以抵押贷款替代撤走的批发资金，减轻被迫卖出。', sign: '融资压力 ↓', horizon: '短期', assumption: '抵押品合格；央行有权限（如 13(3) 条款）。', counter: '问题是偿付能力时无效；污名效应使机构不敢借。', example: 'AIG 于 2008-09-16 获 FRBNY 贷款（金额本课不引用）。' }, { layers: ['pol'] }),
              E('e_p2', 'pol_cap', 'equity', 'policy', '权益 E↑', { what: '注入权益或优先股提高 E，提升放贷能力、降低挤兑风险。', sign: 'E ↑ → 贷款供给 ↑', horizon: '中期', assumption: '注入规模足够，条款不使银行不敢接受。', counter: '资本被分红或囤积则不增加信贷。' }, { layers: ['pol'] }),
              E('e_p2b', 'pol_cap', 'opaque', 'policy', '披露缺口', { what: '压力测试公布各银行的资本缺口，把“谁亏了多少”变成已知量。', sign: '不确定性 ↓ → 融资与增发恢复', horizon: '短期–中期', assumption: '测试可信，并有后盾（backstop）。', counter: '测试宽松则失去可信度。', example: 'SCAP 于 2009-05-07 公布（见案例表）。' }, { layers: ['pol'] }),
              E('e_p3', 'pol_qe', 'credit', 'policy', '压低 x', { what: '央行买入长期证券，压低长期利率与风险溢价。', sign: 'x ↓、长期利率 ↓', horizon: '中期', assumption: '资产之间不完全替代，购买规模足够大。', counter: '效果大小有争议；对实体传导弱于对金融价格。', example: 'QE 开始于 2008 年 11 月（规模本课未验证）。' }, { layers: ['pol'] }),
              E('e_p4', 'pol_fis', 'output', 'policy', '补需求 (+)', { what: '财政刺激直接增加总需求。', sign: '政府支出 ↑ → 总需求 ↑', horizon: '中期', assumption: '乘数大于零，存在闲置资源。', counter: '挤出或李嘉图等价会削弱；零下限下乘数可能更大。' }, { layers: ['pol'] }),
              E('e_p5', 'pol_rate', 'output', 'policy', '正常时有效', { what: '降息通过降低借款成本抬高投资与产出。', sign: 'i ↓ → Y ↑', horizon: '中期', assumption: '传导到借款成本；未触及零下限。', counter: '在零下限或 x 上升抵消时失效（见下一条）。' }, { layers: ['pol'] }),
              E('e_x1', 'case', 'output', 'real', '失业率、GDP', { what: '第 7 节用真实数据展示产出与失业的恶化（FRED：UNRATE、GDPC1）。', sign: '链条末端的实测对照', horizon: '2007–2010', counter: '时间序列相容不等于因果识别。' }, { layers: ['ext'] }),
              E('e_x2', 'output', 'after', 'causal', '长期后果？', { what: '产出下降之后，复苏的快慢是有争议的经验问题（R24）。', sign: '不确定（有争议）', horizon: '长期', counter: 'Bordo–Haubrich：相对于衰退深度，复苏不一定更慢。' }, { layers: ['ext'] }),
              E('e_x3', 'credit', 'doom', 'causal', '持有主权债', { what: '银行持有本国主权债，使信贷紧缩与主权风险互相联系。', sign: '双向放大', horizon: '中期', assumption: '银行持有大量本国主权债。', counter: '持有少量或有外部担保时弱。' }, { layers: ['ext'] }),
              E('e_x4', 'reg', 'equity', 'policy', '提高缓冲', { what: '资本要求更高使权益缓冲更厚，削弱甩卖与挤兑的起点。', sign: '资本要求 ↑ → E ↑（长期）', horizon: '长期', assumption: '银行以增发/留存收益而不是缩表达标。', counter: '若以缩表达标，短期信贷收缩（见第 9 节）。' }, { layers: ['ext'] }),
              E('e_r14', 'credit', 'pol_rate', 'causal', 'x↑ 抵消降息', { what: '风险溢价上升抵消政策利率的下降：借款成本 = i + x。', formula: '借款利率 ≈ i + x', sign: 'x ↑ → 政策利率下降的效果被抵消', horizon: '短期–中期', assumption: '借款成本为 i + x；x 同时下降时传导恢复。', counter: '若 x 也因政策（QE、注资）而下降，降息传导恢复。' }, { layers: ['pol'] })
            ] },
          { type: 'details', summary: '展开：本课概念小词典', blocks: [
            { type: 'table', head: ['术语', 'English', '定义（要点）'], rows: [
              ['杠杆率', 'leverage ratio', '总资产 / 权益 = A/E。监管常用的“权益/资产”（资本比率）是其倒数。'],
              ['权益（资本）', 'equity / capital', '资产减负债；吸收损失的缓冲。A = D + E。'],
              ['资产负债表', 'balance sheet', '某一时点的资产、负债、权益；损失记入权益。'],
              ['证券化', 'securitization', '把贷款池打包成证券，按优先级分档（tranche）出售。'],
              ['影子银行', 'shadow banking', '不吸收受保险存款，却做期限/流动性转换、依赖批发融资的中介。'],
              ['回购', 'repo', '以证券为抵押的短期（常为隔夜）借款，到期回购。'],
              ['折价', 'haircut / margin', '抵押品价值与贷款额之差的比例；上升表示同样抵押品能借的钱变少。'],
              ['批发融资', 'wholesale funding', '从其他金融机构/货币基金等机构投资者借入的（非零售存款）短期资金。'],
              ['挤兑', 'run', '债权人因预期他人撤离而抢先撤离，使撤离自我实现。'],
              ['甩卖', 'fire sale', '被迫在市场深度不足时低价出售，价格低于基本面价值。'],
              ['资产负债表螺旋', 'balance-sheet spiral', '价格↓ → 权益↓/保证金↑ → 被迫卖出 → 价格再↓。'],
              ['去杠杆', 'deleveraging', '通过出售资产/收缩贷款或增发权益降低 A/E。'],
              ['信贷紧缩', 'credit crunch', '银行因资本/融资约束削减贷款供给，借款人愿付更高价格也借不到。'],
              ['风险溢价', 'risk premium (x)', '借款人面对的利率与政策利率之差。'],
              ['零下限', 'zero lower bound (ZLB)', '名义政策利率难以显著低于 0；有效下限可略为负，故也称 ELB。'],
              ['最后贷款人', 'lender of last resort', '央行危机中向有偿付能力但缺流动性的机构提供抵押贷款（经典的 Bagehot 规则：高于市场利率、凭好抵押品、自由放款；出自 Bagehot《Lombard Street》1873，本页未核对原文）。'],
              ['流动性便利', 'liquidity facility', '央行专门安排的借贷窗口。'],
              ['资本注入', 'recapitalization', '政府/私人向银行注入权益或优先股，提高 E。'],
              ['量化宽松', 'QE', '央行大规模购买长期证券，扩大准备金，压低长期利率/风险溢价。'],
              ['厄运循环', 'sovereign–bank doom loop', '银行持有本国主权债；主权风险与银行困境互相放大。'],
              ['道德风险', 'moral hazard', '因预期被救助而承担过度风险。'],
              ['大而不倒', 'too big to fail', '规模/关联性使政府无法承受其无序倒闭，隐含担保。'],
              ['巴塞尔协议', 'Basel accords', '国际银行资本监管标准（具体比率本课不引用）。'],
              ['压力测试', 'stress test', '在假想不利情景下估算银行损失与资本缺口的监管评估。'],
              ['偿付能力 vs 流动性', 'solvency vs liquidity', '偿付能力：资产价值 > 负债；流动性：能及时兑现。挤兑中两者常难以区分。']
            ] }] }
        ] },

      /* ============ 2. leverage ============ */
      { id: 'leverage', title: '杠杆：为什么“小损失”能耗尽权益', lead: '资产负债表上，损失只记在权益里。权益越薄（杠杆越高），同样的资产跌幅吞掉的权益比例越大。',
        blocks: [
          { type: 'diagram', title: '资产负债表与损失放大', question: '资产价值下跌多少，银行的权益就归零？权益占比不同的两家银行，对同一冲击的反应差多少？',
            w: 800, h: 360, fontSize: 16,
            nodes: [
              N('g', 100, 90, '资产价值变动 g', 'shock', { what: '资产公允价值变动的比例；负值表示损失。', how: '由违约、价格下跌或甩卖引起。', sign: 'g < 0 为损失', horizon: '短期', counter: '长期持有至到期的资产若不被迫卖出，账面损失不必然变成违约。' }, { sub: ' ' }),
              N('A', 330, 90, '资产 A', 'stock', { what: '银行持有的贷款与证券，按公允价值（盯市）计价。', formula: 'A = D + E', example: '示意：资产 100。', assumption: '资产按公允价值计价；忽略表外项目。' }, { sub: ' ' }),
              N('D', 300, 250, '负债 D', 'stock', { what: '银行欠债权人的钱，按面值计。', how: '资产跌价时负债面值不变，所以全部损失由权益承担。', formula: 'D = A − E', counter: '若债权人不展期，负债的“期限”会使它在短期内变成流动性问题。' }, { sub: ' ' }),
              N('E', 520, 170, '权益 E', 'stock', { what: '资产减负债：所有者权益，吸收损失的缓冲。', formula: 'E = A − D', example: '示意：权益 3，其余 97 来自负债。', pitfall: '“权益 3%”意味着只要资产跌 3% 就资不抵债。' }, { sub: ' ' }),
              N('lam', 700, 90, '杠杆 λ = A/E', 'var', { what: '总资产与权益之比；放大倍数。', formula: 'λ = A/E', sign: 'λ ↑ → 对跌价的脆弱度 ↑', pitfall: '监管用的“资本比率 E/A”是其倒数；杠杆数字因口径（总资产/有形权益/风险加权）差别很大。' }, { sub: ' ' }),
              N('out', 700, 270, '权益是否耗尽', 'outcome', { what: '损失后权益的状态；E ≤ 0 即资不抵债。', formula: 'E′ = E + gA', counter: '资不抵债与流动性枯竭在挤兑中会互相转换（见下一节）。' }, { sub: ' ' })
            ],
            edges: [
              E('g_A', 'g', 'A', 'causal', 'ΔA = gA', { what: '价值变动直接改变资产。', sign: 'g<0 → A↓', horizon: '即时', assumption: '盯市计价。' }),
              E('A_E', 'A', 'E', 'identity', 'E = A − D', { what: '资产变动全部落到权益上，因为负债面值不变。', formula: 'ΔE = ΔA', assumption: '负债按面值计、不变。', counter: '若负债也按市值调整（如优先债务被减记），损失可分担。' }, { bend: -12 }),
              E('D_E', 'D', 'E', 'identity', '余额', { what: '负债是权益的反面：D 越大，同样的 A 下 E 越小。', formula: 'E = A − D', sign: 'D ↑ → E ↓' }),
              E('A_lam', 'A', 'lam', 'identity', 'λ = A/E', { what: '资产是杠杆的分子。', formula: 'λ = A/E' }),
              E('E_lam', 'E', 'lam', 'identity', '分母', { what: '权益是杠杆的分母：E 越小，λ 越大。', formula: 'λ = A/E', sign: 'E ↓ → λ ↑（反馈）' }),
              E('lam_out', 'lam', 'out', 'identity', 'ΔE/E = gλ', { what: '权益变动比例等于资产变动比例乘杠杆。', formula: 'ΔE/E = g·λ', sign: '同一 g，λ 越大，权益损失比例越大', assumption: '负债面值不变；资产盯市。', counter: '杠杆低或权益充足则无放大。' }),
              E('E_out', 'E', 'out', 'identity', '缓冲', { what: '权益是缓冲：它吸收损失，吸收完才轮到债权人。', formula: 'E′ = E + gA', sign: '越厚越安全' })
            ],
            controls: [
              { id: 'E0', label: '初始权益 E（资产固定为 100）', min: 1, max: 20, step: 0.5, value: 3, digits: 1 },
              { id: 'g', label: '资产价值变动 g', min: -15, max: 5, step: 0.5, value: -3, unit: '%', digits: 1 }
            ],
            compute: v => {
              const A0 = 100, D = A0 - v.E0, lam = A0 / v.E0, A1 = A0 * (1 + v.g / 100), E1 = A1 - D, dE = (E1 - v.E0) / v.E0 * 100, bust = E1 <= 1e-9;
              return { readouts: [{ label: '杠杆 λ = A/E', value: lam, digits: 1 }, { label: '耗尽权益的资产跌幅', value: v.E0, unit: '%', digits: 1 }, { label: '损失后权益', value: E1, digits: 1, tone: bust ? 'bad' : '' }, { label: '权益变动 g·λ', value: dE, unit: '%', digits: 0, tone: dE < -50 ? 'bad' : dE < 0 ? 'warn' : 'good' }],
                nodes: { g: { sub: `g = ${fmt(v.g, 1)}%` }, A: { sub: `100 → ${fmt(A1, 1)}` }, D: { sub: `${fmt(D, 1)} 不变` }, E: { sub: `${fmt(v.E0, 1)} → ${fmt(E1, 1)}`, tone: bust ? 'bad' : '' }, lam: { sub: `λ = ${fmt(lam, 1)}` }, out: { sub: bust ? '资不抵债' : '仍有权益', tone: bust ? 'bad' : 'good' } },
                edges: { g_A: { width: 1.5 + Math.min(4, Math.abs(v.g) * 0.3), label: `ΔA = ${fmt(A1 - A0, 1)}` }, lam_out: { width: 1.5 + Math.min(5, Math.abs(dE) / 40), label: `${fmt(dE, 0)}%` } },
                message: bust ? `资产只跌 ${fmt(-v.g, 1)}%（≥ ${fmt(v.E0, 1)}%），权益就被耗尽：λ = ${fmt(lam, 1)} 把它放大了 ${fmt(lam, 1)} 倍。` : v.g >= 0 ? '资产升值时杠杆同样放大收益——这是高杠杆吸引人的原因。' : `权益损失 ${fmt(-dE, 0)}%，但仍为正。把初始权益调到 3 再把 g 拉到 −3%，看资不抵债的临界点。` };
            } },
          { type: 'equation', kind: 'identity', title: '(1) 杠杆与损失放大', lines: ['A = D + E，  λ ≡ A/E', 'ΔE = g·A  ⇒  ΔE/E = g·λ', '权益归零的临界跌幅： g* = −1/λ'],
            symbols: [{ sym: 'A, D, E', meaning: '总资产、负债、权益', unit: '货币单位，存量' }, { sym: 'λ', meaning: '杠杆率 A/E', unit: '无量纲' }, { sym: 'g', meaning: '资产价值变动比例（负为损失）', unit: '比例' }],
            note: '会计恒等式 + 定义。有效域：负债按面值计、资产盯市；忽略表外项目和杠杆口径差异。' },
          { type: 'derivation', title: '从资产负债表到 ΔE/E = g·λ', assumptions: ['负债面值 D 不变', '资产按公允价值计价（mark-to-market）', '忽略表外项目'],
            steps: [{ expr: 'E = A − D', why: '权益是资产减负债' }, { expr: 'ΔE = ΔA − ΔD = gA − 0', why: '负债不变，资产变动 gA' }, { expr: 'ΔE/E = gA/E = g·λ', why: '两边除以 E，并用 λ = A/E' }, { expr: 'E′ = 0  ⇔  g·λ = −1  ⇔  g = −1/λ', why: '权益归零的临界条件' }],
            result: 'λ = 33.3（权益 3、资产 100，示意）时，约 3% 的资产下跌就耗尽权益；λ = 10 则需约 10%。' },
          { type: 'chart', title: '同样的资产下跌，不同杠杆下剩下多少权益', question: '杠杆从 10 升到 33 时，耗尽权益（纵轴 0 线）所需的资产跌幅缩小多少？',
            w: 740, h: 400, x: { min: 0, max: 22, label: '资产价值下跌（%）', digits: 0, ticks: 11 }, y: { min: -60, max: 110, label: '剩余权益（占初始权益 %）', digits: 0, ticks: 4 },
            controls: [{ id: 'lam', label: '你的杠杆 λ', min: 5, max: 40, step: 1, value: 20, digits: 0 }],
            compute: v => { const mk = lam => { const xe = Math.min(22, 150 / lam), pts = []; for (let i = 0; i <= 30; i++) { const x = xe * i / 30; pts.push([x, 100 - x * lam]); } return pts; };
              return { series: [
                { id: 'l10', label: 'λ=10', pts: mk(10), color: 'var(--c0)', labelAt: 'end', labelDy: -8, info: { what: '杠杆 10：权益占资产 10%。', formula: '剩余权益 % = 100 − 下跌% × λ', sign: '直线，斜率 −10', assumption: '负债面值不变、资产盯市。', example: '下跌 10% 时权益耗尽。' } },
                { id: 'l33', label: 'λ=33.3', pts: mk(33.3), color: 'var(--c3)', labelAt: 'end', labelDy: -8, info: { what: '杠杆 33.3（示意：权益 3、资产 100，不代表任何真实机构）。', formula: '剩余权益 % = 100 − 下跌% × 33.3', sign: '直线，斜率约 −33', counter: '本课不引用“30:1”这类真实机构杠杆数字（未验证）。', example: '下跌 3% 时权益耗尽。' } },
                { id: 'lx', label: `你的 λ=${fmt(v.lam, 0)}`, pts: mk(v.lam), color: 'var(--c1)', dashed: true, labelAt: 'end', labelDy: -26, info: { what: '用滑块选择的杠杆。', formula: `剩余权益 % = 100 − 下跌% × ${fmt(v.lam, 0)}`, sign: '直线，斜率 −λ', assumption: '同上。', counter: '这是静态放大；动态下被迫卖出会进一步压低价格（见螺旋一节）。' } }],
                hlines: [{ y: 0 }],
                marks: [{ id: 'bust', label: `耗尽点 ${fmt(100 / v.lam, 1)}%`, x: 100 / v.lam, y: 0, dy: -12, info: { what: '你选的杠杆下，权益恰好归零的资产跌幅。', formula: 'g* = 1/λ', example: `λ = ${fmt(v.lam, 0)} → ${fmt(100 / v.lam, 1)}%`, counter: '实际中债权人在权益耗尽之前就可能撤离（挤兑），临界点更低。' } }],
                readouts: [{ label: '耗尽权益的跌幅', value: 100 / v.lam, unit: '%', digits: 1 }] }; } },
          { type: 'table', title: '示意算例（6.1，示意 / illustrative）', head: ['', '银行 A', '对比银行 B'], rows: [['资产 / 负债 / 权益', '100 / 97 / 3', '100 / 90 / 10'], ['杠杆 λ = A/E', '33.3', '10'], ['耗尽权益的资产跌幅 −1/λ', '3%', '10%'], ['资产跌 3% 后的权益', '0（恰好资不抵债）', '7（−30%）']], note: '所有数字为示意，用来演示恒等式，不对应真实机构。' },
          { type: 'callout', tone: 'counter', title: '边界：什么时候杠杆放大不成立', paragraphs: ['权益充足、杠杆低时放大不明显；长期持有到期且融资也是长期的资产，账面损失不必然变成违约。**真正的危险是杠杆 + 短期融资 + 不透明三者叠加**：即使“实际没亏”，债权人也可能因为看不清而撤离。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：危机是由次级贷款的损失规模造成的', paragraphs: ['次级损失的绝对规模远小于其引发的系统损失（量化对比本课未验证）。关键在放大机制：式 (1) 的杠杆、下一节的短期融资挤兑、再下一节的甩卖螺旋。'] }
        ] },

      /* ============ 3. runs ============ */
      { id: 'runs', title: '挤兑：自我实现的撤离，以及 2007–09 年的批发融资挤兑', lead: '挤兑不是“银行真的破产了”才发生：只要每个人都预期别人会撤，撤就是最优选择。同一套参数可以同时存在“不挤兑”和“挤兑”两个均衡。',
        blocks: [
          { type: 'text', paragraphs: [
            '下面用一个 Diamond–Dybvig 型的最小模型（文献出处与年份本页未核实，只用其直觉）：存款人 t=0 各存 1；银行把钱全部投到长期资产。该资产在 t=2 回报 R>1，但若在 t=1 提前清算，每单位只值 ℓ<1。合约承诺 t=1 取款 c₁=1，先到先得（顺序服务）。一部分存款人是“急用”的（比例 f），无论如何都必须在 t=1 取款；其余是“耐心”的，可以取，也可以等到 t=2。',
            '**关键是：耐心者的最优选择取决于他相信别人怎么做。** 这就是“信念自我实现”。'] },
          { type: 'diagram', title: '银行挤兑模拟（Diamond–Dybvig 直觉）', question: '同样的 ℓ、R、f，为什么“耐心者等待”和“耐心者也抢着取”都能自洽？兜底（存款保险/央行）改变了什么？',
            w: 800, h: 430, fontSize: 16,
            nodes: [
              N('pat', 100, 60, '耐心存款人', 'actor', { what: '可以在 t=1 取，也可以等到 t=2 的人。', how: '选择取还是等，取决于他预期别人会怎么做。', formula: '等待回报 c₂；取款回报 ≤ c₁', counter: '若所有人都预期别人不取，等待最优；若预期别人都取，取最优。' }, { sub: ' ' }),
              N('bel', 100, 190, '信念 / 预期', 'var', { what: '对“别人会不会取”的预期。', how: '坏消息、评级下调、同行倒闭都可能使信念从“不取”跳到“取”。', counter: '模型不预测何时发生跳转——时点由外部触发决定。', pitfall: '挤兑不要求银行真的资不抵债，只要求每人预期别人撤。' }, { sub: ' ' }),
              N('imp', 100, 330, '急用存款人', 'actor', { what: '无论如何必须在 t=1 取款的人（比例 f）。', how: '他们的取款是外生的。', formula: 'f' }, { sub: ' ' }),
              N('bank', 360, 190, '银行', 'actor', { what: '用存款投资长期资产，承诺 t=1 取款 c₁（先到先得）。', how: '为付 t=1 的取款，要提前清算部分长期资产。', formula: '需清算 = w·c₁/ℓ', assumption: '存款合约先到先得；资产流动性不足（ℓ<1）。', counter: '有存款保险、央行兜底或暂停兑付时，均衡不再唯一。' }, { sub: ' ' }),
              N('long', 640, 190, '长期资产', 'stock', { what: '银行的长期投资：t=2 回报 R，提前清算只值 ℓ。', formula: 'R > 1 > ℓ', how: '缺乏流动性：这正是银行“期限转换”的价值与脆弱性的来源。' }, { w: 150, sub: ' ' }),
              N('bs', 360, 370, '兜底：\n存款保险 / 央行', 'policy', { what: '承诺在需要时以接近全价向银行提供资金，使清算价值≈1。', how: '兜底使“抢先取”不再有额外好处，从而消除挤兑均衡。', counter: '兜底引起道德风险；暂停兑付也会改变回报但有成本。' }, { w: 170, sub: ' ' })
            ],
            edges: [
              E('dp', 'pat', 'bank', 'money', '存 1', { what: '耐心存款人在 t=0 存入 1。', formula: '存款 = 1/人' }, { bend: -8 }),
              E('di', 'imp', 'bank', 'money', '存 1', { what: '急用存款人在 t=0 存入 1。', formula: '存款 = 1/人' }, { bend: 14 }),
              E('inv', 'bank', 'long', 'money', '投资', { what: '银行把全部存款投入长期资产。', assumption: '示例中全部投资于长期资产（无现金储备）。', counter: '现实银行持有流动性储备，但储备有限。' }, { bend: -12 }),
              E('liq', 'long', 'bank', 'money', '清算 ×ℓ', { what: '提前清算只能换回 ℓ。', formula: '清算 1 单位得 ℓ', sign: 'ℓ ↓ → 挤兑时缺口 ↑', counter: '央行以抵押贷款替代清算时，实际 ℓ ≈ 1。' }, { bend: -12 }),
              E('wi', 'bank', 'imp', 'money', '取 c₁', { what: '急用者在 t=1 取走 c₁=1。', formula: 'c₁ = 1', assumption: '先到先得。' }, { bend: 14 }),
              E('wp', 'bank', 'pat', 'money', '等或取', { what: '耐心者的回报：等待得 c₂，取款至多得 c₁。', formula: 'c₂ = (1 − w/ℓ)·R/(1 − w)', sign: '等待者越少，每人越少；超过 ℓ 则为 0', assumption: '顺序服务；银行资产耗尽后排后面的人得 0。' }, { bend: -8 }),
              E('b2b', 'bel', 'pat', 'causal', '取还是等', { what: '信念决定耐心者的行动。', sign: '预期别人取 → 取', horizon: '即时', counter: '存款保险使“取”不再占优。' }),
              E('bk2b', 'bank', 'bel', 'feedback', '吃紧→更悲观', { what: '看到别人取款、银行吃紧，会强化“别人会取”的预期。', sign: '正反馈（自我实现）', horizon: '短期', counter: '暂停兑付或兜底会切断它。' }),
              E('bs2', 'bs', 'bank', 'policy', '清算价值≈1', { what: '兜底把清算价值抬到接近全价，银行不必贱卖资产。', sign: '等价于 ℓ → 1', assumption: '兜底可信。', counter: '事前引发道德风险。' })
            ],
            controls: [
              { id: 'l', label: '提前清算价值 ℓ', min: 0.5, max: 0.95, step: 0.05, value: 0.8, digits: 2 },
              { id: 'R', label: '长期回报 R', min: 1.1, max: 2, step: 0.1, value: 1.5, digits: 1 },
              { id: 'f', label: '急用者比例 f', min: 0.05, max: 0.5, step: 0.05, value: 0.25, digits: 2 },
              { id: 'q', label: '耐心者中选择“抢着取”的比例', min: 0, max: 1, step: 0.05, value: 0, digits: 2 },
              { id: 'bs', label: '兜底（0 = 无，1 = 有）', min: 0, max: 1, step: 1, value: 0, digits: 0 }
            ],
            compute: v => {
              const r = dd(v), n100 = Math.round(r.unserved * 10) / 10, wait = isNaN(r.c2) ? (v.bs ? `无人等待（兜底下等待回报 = ${fmt(v.R, 1)}）` : '无人等待') : fmt(r.c2, 3);
              const dead = r.need >= 1 && !v.bs;
              return { readouts: [{ label: '取款比例 w（占全部存款人）', value: r.w * 100, unit: '%', digits: 1 }, { label: '需提前清算（占全部资产）', value: Math.min(r.need, 9.99) * 100, unit: '%', digits: 1, tone: dead ? 'bad' : r.need > 0.6 ? 'warn' : '' }, { label: '耐心者等待的回报 c₂', value: wait, tone: !isNaN(r.c2) && r.c2 < 1 ? 'bad' : 'good' }, { label: '100 人中拿不到钱的人数', value: n100, digits: 1, tone: n100 > 0 ? 'bad' : 'good' }],
                nodes: { pat: { sub: isNaN(r.c2) ? '无人等待' : `等待 c₂ = ${wait}`, tone: !isNaN(r.c2) && r.c2 < 1 ? 'bad' : '' }, bel: { sub: v.q > 0.5 ? '预期：别人会取' : v.q > 0 ? '开始动摇' : '预期：别人不取', tone: v.q > 0.5 ? 'bad' : '' }, imp: { sub: `${fmt(v.f * 100, 0)}% 必须取` }, bank: { sub: dead ? '资产耗尽' : `清算 ${fmt(Math.min(r.need, 9.99) * 100, 0)}%`, tone: dead ? 'bad' : '' }, long: { sub: `R=${fmt(v.R, 1)}，ℓ=${fmt(v.l, 2)}${v.bs ? '→1' : ''}` }, bs: { sub: v.bs ? '已启用' : '未启用', tone: v.bs ? 'good' : '' } },
                edges: { wi: { width: 1.5 + v.f * 5 }, wp: { width: 1.5 + v.q * (1 - v.f) * 5, label: v.q > 0 ? '抢着取' : '等或取' }, liq: { width: 1.5 + Math.min(r.need, 1) * 4 }, bk2b: { active: v.q > 0 }, bs2: { active: !!v.bs } },
                message: v.bs ? (v.q > 0 ? '有兜底：即使耐心者中有 ' + fmt(v.q * 100, 0) + '% 人抢着取（q 是人为设定的外生比例），每人仍拿到 1，银行不必贱卖——等待回报 = R，没有人有理由抢先，挤兑均衡消失。' : '有兜底：清算价值≈1，等待回报 = R，没有人有理由抢先——挤兑均衡消失。') : dead ? `取款需求（${fmt(r.w * 100, 0)}%）超过银行能清算支付的上限（${fmt(v.l * 100, 0)}%）：排在后面的人得 0，所以耐心者预期如此就会抢着取。` : v.q === 0 ? '无人挤兑：耐心者等待，得到 c₂ > c₁。试着把“抢着取”的比例拉高。' : '' };
            } },
          { type: 'chart', title: '挤兑的博弈结构：等待 vs 取款', question: '在什么取款比例之上，“取”比“等”更划算？为什么这会产生两个均衡？', w: 760, h: 420,
            x: { min: 0, max: 1, label: '其他存款人中在 t=1 取款的比例 w', digits: 1, ticks: 5 }, y: { min: 0, max: 2, label: '每单位存款的回报', digits: 1, ticks: 4 },
            controls: [
              { id: 'l', label: '提前清算价值 ℓ', min: 0.5, max: 0.95, step: 0.05, value: 0.8, digits: 2 },
              { id: 'R', label: '长期回报 R', min: 1.1, max: 2, step: 0.1, value: 1.5, digits: 1 },
              { id: 'f', label: '急用者比例 f', min: 0.05, max: 0.5, step: 0.05, value: 0.25, digits: 2 },
              { id: 'bs', label: '兜底（0 = 无，1 = 有）', min: 0, max: 1, step: 1, value: 0, digits: 0 }
            ],
            compute: v => {
              const wp = [], dp = []; for (let i = 0; i <= 99; i++) { const w = i / 100; wp.push([w, waitPay(w, v)]); } for (let i = 0; i <= 100; i++) { const w = i / 100; dp.push([w, wdPay(w, v)]); }
              const le = v.bs ? 1 : v.l, wstar = Math.min((v.R - 1) / (v.R / le - 1), le), c2f = waitPay(v.f, v);
              const eq1 = c2f >= 1, eq2 = !v.bs && v.l < 1;
              const marks = [];
              if (eq1) marks.push({ id: 'eq1', label: '均衡 1：不挤兑', x: v.f, y: c2f, dy: -12, info: { what: '只有急用者取款（w = f），耐心者等待的回报 c₂ ≥ 取款回报，所以没人想改变。', formula: 'c₂(f) ≥ 1', sign: '稳定的“好”均衡', counter: '若 R 太低使 c₂ < 1，则连这一均衡也不存在。' } });
              if (eq2) marks.push({ id: 'eq2', label: '均衡 2：挤兑', x: 1, y: wdPay(1, v), dy: 22, info: { what: '人人都取（w = 1）：银行清算全部资产只得 ℓ，取款人平均得 ℓ，而独自等待者得 0，所以取是最优。', formula: '取款回报 = ℓ > 0 = 等待回报', sign: '自我实现的“坏”均衡', counter: '存款保险、央行兜底、暂停兑付会消除它。' } });
              return { series: [
                { id: 'wait', label: '等待的回报 c₂(w)', pts: wp, color: 'var(--c2)', labelAt: 'end', labelDy: -10, info: { what: '耐心者等到 t=2 的回报：银行为他人取款清算资产后，剩余资产增值 R 再分给等待者。', formula: 'c₂(w) = (1 − w/ℓ)·R/(1 − w)，当 w < ℓ；否则为 0', sign: 'w ↑ → c₂ ↓（策略互补性）', assumption: '顺序服务；c₁ = 1；全部资产为长期资产。', counter: '兜底使有效 ℓ = 1，则 c₂ = R，与 w 无关。' } },
                { id: 'wd', label: `取款的回报（名义 ℓ = ${fmt(v.l, 2)}）`, pts: dp, color: 'var(--c1)', labelAt: 'start', labelDy: 18, info: { what: '在 t=1 取款的期望回报：银行还有钱时得 c₁ = 1；资产耗尽后，排在后面的人得 0，期望回报为 ℓ/w。', formula: '= 1，当 w ≤ ℓ；= ℓ/w，当 w > ℓ', sign: '先平后降', assumption: '先到先得；排队位置随机。', counter: '兜底使它恒为 1。' } }],
                vlines: v.bs ? [] : [{ x: wstar, label: `临界 w* = ${fmt(wstar, 2)}` }], marks,
                readouts: [{ label: '不挤兑时等待回报 c₂(f)', value: c2f, digits: 3, tone: c2f >= 1 ? 'good' : 'bad' }, { label: '临界取款比例 w*', value: wstar, digits: 3 }, { label: '均衡个数', value: (eq1 ? 1 : 0) + (eq2 ? 1 : 0), digits: 0, tone: eq1 && eq2 ? 'warn' : 'good' }],
                message: eq1 && eq2 ? '两条曲线交叉：w 小于临界值时等待更好，大于时取款更好——所以同一参数下既有“不挤兑”也有“挤兑”均衡。' : v.bs ? '兜底把等待曲线变成水平线 R：取款不再占优，只剩一个均衡。' : '' }; } },
          { type: 'equation', kind: 'equilibrium', title: '(5) Diamond–Dybvig 型回报结构', lines: ['不挤兑：c₂ = (1 − f·c₁/ℓ)·R / (1 − f)  > c₁', '挤兑：全部取款，银行清算全部资产只得 ℓ；只能付给 ℓ/c₁ 比例的人，其余得 0'],
            symbols: [{ sym: 'ℓ', meaning: 't=1 提前清算的每单位价值（<1）', unit: '每单位存款' }, { sym: 'R', meaning: 't=2 长期回报（>1）', unit: '每单位存款' }, { sym: 'c₁, c₂', meaning: 't=1 承诺取款额与 t=2 等待回报', unit: '每单位存款' }, { sym: 'f', meaning: '必须提前取款的比例', unit: '比例' }],
            note: '行为 + 均衡条件。有效域：先到先得、资产缺乏流动性（ℓ<1）；有存款保险/央行兜底/暂停兑付时均衡不再唯一。模型不预测信念何时跳转。' },
          { type: 'derivation', title: '等待回报 c₂ 的推导（c₁ = 1）', assumptions: ['全部存款投资于长期资产', '先到先得', '取款比例为 w；w < ℓ'],
            steps: [{ expr: '为支付 w 比例的取款需清算 w·c₁/ℓ 单位资产', why: '每清算 1 单位只得 ℓ' }, { expr: '剩余资产 = 1 − w/ℓ', why: '总资产为 1' }, { expr: '剩余资产增值为 (1 − w/ℓ)·R', why: 't=2 回报 R' }, { expr: 'c₂ = (1 − w/ℓ)·R / (1 − w)', why: '平分给 1 − w 比例的等待者' }, { expr: '令 c₂ = c₁ = 1  ⇒  w* = (R − 1)/(R/ℓ − 1)', why: '临界取款比例：低于它等待更好' }],
            result: '数值检验（ℓ=0.8, R=1.5）：w=0.25 时 c₂ = 0.6875×1.5/0.75 = 1.375；w* = 0.5/0.875 ≈ 0.571。' },
          { type: 'table', title: '示意算例（6.3，示意 / illustrative）：100 位存款人', head: ['情形', '过程', '结果'], rows: [
            ['不挤兑', '25 人急用，清算 25/0.8 = 31.25；剩 68.75 × 1.5 = 103.125，分给 75 位耐心者', 'c₂ = 1.375 > 1，等待最优'],
            ['挤兑', '100 人全取：清算全部 100 单位，得 100×0.8 = 80，只够 80 人各得 1', '最后 20 人得 0；耐心者若预期别人会取，等待更差'],
            ['结论', '同一套参数存在两个均衡', '均衡选择由信念决定，不由“基本面”唯一决定']], note: '数字均为示意（ℓ=0.8, R=1.5, c₁=1, 急用 25%）。' },
          { type: 'diagram', title: '资金与风险怎样流动：从房贷到货币基金', question: '为什么抵押贷款的损失会让一只货币基金的持有人受损？谁的钱借给了谁？', w: 760, h: 440, fontSize: 16,
            caption: '概念结构示意，不含数字：蓝色（资金）= 现金流向，橙色（行为因果）= 证券/风险流向，红色（反馈）= 损失沿融资链传回。已核实的真实实例只有一处：Reserve Primary Fund 持有 Lehman 发行的证券 7.85 亿美元，2008-09-16 净值跌破 1 美元（SEC LR-21025）。Lehman 的损失有多少来自房贷资产，本课不下结论。',
            nodes: [
              N('bor', 110, 55, '房贷借款人', 'actor', { what: '向贷款机构借房贷并按期还款的家庭。', how: '还款现金流是整条链最底层的资产。', counter: '房价下跌、利率重置或失业使违约上升，是链条的触发点（见概览）。' }, { w: 150 }),
              N('orig', 380, 55, '发起并打包\n（贷款池）', 'actor', { what: '发起贷款的机构把大量房贷汇集成池，卖给特殊目的载体（SPV）。', how: '汇集使各笔贷款的独立违约相互抵消，风险看起来更分散。', counter: '若各笔违约高度相关（共同的房价冲击），分散不起作用。' }, { w: 170 }),
              N('tr', 650, 55, '分档证券\nMBS / ABS', 'stock', { what: 'SPV 把池里的现金流分成优先级不同的“档”（tranche）：优先档先获偿，次级档先吸收损失。', how: '评级机构给各档评级；高评级档被当作“安全资产”，被需要安全资产的机构大量持有。', counter: '评级与模型低估尾部相关性时，高评级档也会大幅亏损。', pitfall: '分档不会消灭风险，只是重新分配谁先亏。' }, { w: 160 }),
              N('cdo', 380, 175, '再证券化\nCDO', 'stock', { what: '把多个分档证券（常是中间档）再打包、再分档。', how: '使最终产品离底层房贷更远，更难追踪“谁亏了多少”。', counter: 'CDO 的规模、评级与损失数字本课未验证，不引用。' }, { w: 150 }),
              N('hold', 650, 295, '持有者：投行、\nABCP 导管、SIV', 'actor', { what: '持有这些证券的机构，很多属于“影子银行”：不吸收受保险存款，却做期限转换。', how: '用短期融资（回购、商业票据）购买长期证券，杠杆高，资产价格一跌权益就薄（第 2 节）。', counter: '持有者若杠杆低、融资长期，则不易被挤兑。' }, { w: 190 }),
              N('fund', 380, 295, '短期融资：\n回购 / 商业票据', 'market', { what: '持有者以证券作抵押借回购，或发行 ABCP/商业票据，并滚动展期。', how: '期限短（常为隔夜），每次展期都需要债权人同意，也可以提高 haircut。', counter: '有央行常设便利或长期融资时，这一环弱。' }, { w: 180 }),
              N('mmf', 110, 295, '货币基金等\n机构现金池', 'actor', { what: '向市场出借短期现金的机构出资人；货币基金承诺按 1 美元赎回。', how: '它不直接持有房贷，而是持有（或以回购融资给）持有房贷证券的机构的短期债务。持有者亏损或被怀疑亏损 → 其短期债务贬值/不展期 → 货币基金受损或撤离。', example: 'Reserve Primary Fund：持有 Lehman 发行的证券 7.85 亿美元，2008-09-16 净值跌破 1 美元（SEC LR-21025）。Fed History：一只货币基金因 Lehman 商业票据损失，9-16 无法按 1 美元赎回，随后投资者从许多非政府货币基金撤出，财政部推出临时担保计划。', counter: '只投资政府债的基金不走这条渠道。' }, { w: 160, goto: 'runs' })
            ],
            edges: [
              E('s1', 'bor', 'orig', 'money', '还款现金流', { what: '借款人的还款是整条证券化链的现金流来源。', sign: '违约 ↑ → 现金流 ↓', horizon: '月度', counter: '违约集中出现时，现金流下降很快。' }),
              E('s2', 'orig', 'tr', 'causal', '打包分档', { what: '贷款池的现金流按优先级分成不同档的证券出售。', sign: '重新分配风险（总量不变）', assumption: '各档的评级反映真实的违约相关性。', counter: '相关性被低估时，高评级档亏损。' }),
              E('s3', 'tr', 'cdo', 'causal', '再打包', { what: '把分档证券再打包、再分档，形成 CDO。', sign: '层层嵌套 → 不透明性 ↑', assumption: '再打包后的评级模型正确。', counter: '本课不引用 CDO 规模与损失数字。' }),
              E('s4', 'tr', 'hold', 'causal', '出售证券', { what: '分档证券卖给投行、ABCP 导管、SIV 等持有者。', sign: '风险转移到短期融资的持有者', counter: '被长期、低杠杆投资者持有时不易引发挤兑。' }),
              E('s5', 'cdo', 'hold', 'causal', '出售证券', { what: 'CDO 同样被持有者购买。', sign: '风险转移', counter: '同上。' }),
              E('s6', 'mmf', 'fund', 'money', '出借现金', { what: '货币基金等把现金短期借出，换回商业票据或以证券为抵押。', formula: '借款额 = 价格 × (1 − h)', sign: '现金流向融资市场', horizon: '隔夜到数月', counter: '没有存款保险；若有央行或政府担保则不同。' }),
              E('s7', 'fund', 'hold', 'money', '短期融资', { what: '融资市场把短期现金提供给持有者，用来买长期证券。', sign: '融资越短、越依赖展期，越脆弱', horizon: '短期', assumption: '债权人持续展期。', counter: '债权人撤离或提高 haircut 时，持有者被迫卖出（第 3、4 节）。' }),
              E('s8', 'hold', 'mmf', 'feedback', '证券贬值/不透明 → 不展期、亏损传回', { what: '房贷证券贬值或被怀疑贬值，持有者的短期债务变得不安全：债权人不展期、提高 haircut，或直接亏损。', sign: '正反馈：贬值 → 撤离 → 甩卖 → 再贬值', horizon: '短期', assumption: '债权人看不清谁安全（不透明）。', counter: '政府担保或央行流动性便利可切断这条传回。', example: 'Gorton–Metrick（NBER WP 15223）：2007–08 的挤兑发生在回购市场，表现为折价（haircut）上升。' }, { via: [[650, 380], [110, 380]] })
            ] },
          { type: 'diagram', title: '批发融资（回购）挤兑：haircut 取代了“取款”', question: '回购债权人不取走存款，而是提高 haircut——这怎样等价于一次挤兑？', w: 800, h: 340, fontSize: 16,
            nodes: [
              N('lender', 120, 100, '回购债权人（货币基金等）', 'actor', { what: '机构投资者，把现金短期借给投行/ABCP 导管，收下证券做抵押。', how: '没有存款保险，可以随时不展期或要求更高 haircut。', counter: '若有央行常设便利或长期融资，这一环弱。' }, { w: 210, sub: ' ' }),
              N('borrower', 420, 100, '融资方（投行、导管等）', 'actor', { what: '用短期回购融资持有长期证券，杠杆高。', how: 'haircut 决定每 100 抵押品能借多少：借款额 = 价格 × (1 − h)。', formula: '最高杠杆 ≈ 1/h（示意）', pitfall: '2007–09 的主战场是批发/回购/ABCP/货币基金，而不是零售存款。' }, { w: 210, sub: ' ' }),
              N('coll', 420, 250, '抵押品（证券，面值 100）', 'stock', { what: '被抵押的证券；价格下跌或变得不透明会触发 haircut 上升。', how: '价格与 haircut 共同决定可借额。', formula: '可借额 = P·(1 − h)', counter: '示意：面值 100，起始价格 100、h = 2%。' }, { w: 240, sub: ' ' }),
              N('cap', 690, 100, '可借额', 'var', { what: '现在能借到多少钱。', formula: 'B = P·(1 − h)', sign: 'P ↓ 或 h ↑ → B ↓' }, { sub: ' ' }),
              N('gap', 690, 250, '资金缺口', 'outcome', { what: '起始借款额与现在可借额之差；必须靠卖资产或找新资金补上。', formula: '缺口 = max(0, B₀ − B)', how: '缺口迫使被迫卖出，进入甩卖螺旋（下一节）。', counter: '央行流动性便利可替代缺口资金。' }, { sub: ' ' })
            ],
            edges: [
              E('lend', 'lender', 'borrower', 'money', '借出现金', { what: '债权人把现金借给融资方，换取证券抵押。', formula: '借款额 = 价格 × (1 − h)' }, { bend: -10 }),
              E('hc', 'lender', 'cap', 'causal', 'haircut h', { what: '债权人通过调高 haircut 来收紧融资；不需要“取款”。', sign: 'h ↑ → 可借额 ↓', horizon: '短期（常为隔夜展期）', assumption: '债权人对交易对手偿付能力不确定。', counter: '有政府担保或央行兜底时弱化。' }, { via: [[120, 38], [690, 38]] }),
              E('px', 'coll', 'cap', 'causal', '价格 P', { what: '抵押品价格下跌同样降低可借额。', formula: 'B = P(1 − h)', sign: 'P ↓ → B ↓' }),
              E('cap_gap', 'cap', 'gap', 'causal', '低于起始借款', { what: '可借额低于已借出的起始额时产生缺口。', sign: 'B ↓ → 缺口 ↑' }),
              E('gap_coll', 'gap', 'coll', 'feedback', '被迫卖出', { what: '为补缺口而卖证券，进一步压低价格。', sign: '正反馈', horizon: '短期', assumption: '没有其他资金来源。', counter: '央行介入则中断。' })
            ],
            controls: [{ id: 'P', label: '抵押品价格 P', min: 60, max: 100, step: 1, value: 100, digits: 0 }, { id: 'h', label: 'haircut h', min: 1, max: 40, step: 1, value: 2, unit: '%', digits: 0 }],
            compute: v => { const B0 = 100 * (1 - 0.02), B = v.P * (1 - v.h / 100), gap = Math.max(0, B0 - B), lev = 100 / v.h;
              return { readouts: [{ label: '起始借款 B₀（P=100, h=2%）', value: B0, digits: 1 }, { label: '现在可借额 B', value: B, digits: 1 }, { label: '资金缺口', value: gap, digits: 1, tone: gap > 0 ? 'bad' : 'good' }, { label: '隐含最高杠杆 1/h', value: lev, digits: 0 }],
                nodes: { lender: { sub: v.h > 2 ? '提高 haircut' : '照常展期' }, borrower: { sub: gap > 0 ? '需补 ' + fmt(gap, 1) : '无缺口', tone: gap > 0 ? 'bad' : '' }, coll: { sub: `P = ${v.P}, h = ${v.h}%` }, cap: { sub: fmt(B, 1) }, gap: { sub: fmt(gap, 1), tone: gap > 0 ? 'bad' : 'good' } },
                edges: { hc: { label: `h = ${v.h}%`, width: 1.5 + v.h / 10 }, px: { label: `P = ${v.P}`, width: 1.5 + (100 - v.P) / 12 }, gap_coll: { active: gap > 0, width: 1.5 + gap / 6 } },
                message: gap > 0 ? `可借额降到 ${fmt(B, 1)}，比起始借款少 ${fmt(gap, 1)}：没有银行取款，但同样缺了这笔钱。` : 'haircut 与价格都没变：展期顺利，没有缺口。把 haircut 拉到 10% 看看。' }; } },
          { type: 'table', title: '零售存款挤兑 vs 批发融资挤兑', head: ['', '零售存款（Diamond–Dybvig）', '批发融资（2007–09 主战场）'], rows: [
            ['债权人', '个人存款人', '货币基金、其他机构投资者'], ['担保形式', '存款保险（若有）', '抵押品 + haircut；通常无保险'], ['撤离方式', '排队取款', '不展期、提高 haircut'], ['速度', '天–周', '隔夜展期，可在一夜之间'], ['典型对策', '存款保险、暂停兑付、央行贷款', '央行流动性便利、对货币基金的担保（本课不展开）']],
            note: '机制相同——预期别人撤、自己也撤；区别在债权人是谁、担保是什么。' },
          { type: 'callout', tone: 'data', title: '例子：Reserve Primary Fund（SEC 来源）', paragraphs: ['SEC LR-21025（https://www.sec.gov/enforcement-litigation/litigation-releases/lr-21025）：该货币基金持有 Lehman 发行的证券 7.85 亿美元，2008-09-16 净值跌破 1 美元（“broke the buck”）。SEC 在其货币基金 FAQ 页说明：2008-09-22 发出临时令，允许该基金暂停赎回（生效日期本课未核实）。占基金资产的比例各来源口径不一，本课不引用精确值。Fed History 只说“一只著名货币基金”因持有 Lehman 商业票据的损失，于 9-16 无法继续按 1 美元赎回，并未点名该基金。一小块损失就使“以 1 美元赎回”的承诺失效——这正是批发/影子银行渠道上的挤兑。'] },
          { type: 'callout', tone: 'counter', title: '偿付能力 ≠ 流动性，但在挤兑中难分彼此', paragraphs: ['偿付能力：资产价值 > 负债；流动性：能及时兑现。挤兑中，折价出售会使本来有偿付能力者变得无偿付能力——资产价值本身取决于挤兑是否发生。因此“Lehman 是否只缺流动性”是**有争议**的：Fed 的立场（Bernanke 2009-08-21 讲话，https://www.federalreserve.gov/newsevents/speech/bernanke20090821a.htm）是 Lehman 的可用担保品远低于足以担保一笔足够大的 Fed 贷款的数额，而 Fed 不能无担保放贷（《联邦储备法》13(3) 条的法条措辞要求票据“secured to the satisfaction of the Federal Reserve bank”，即令联储银行满意的担保；该措辞出自法条本身（已核对 Fed 网站条文），不是 Ball 或 Bernanke 的话）；Ball（NBER WP 22410，2016，https://www.nber.org/papers/w22410）反驳：缺乏法定权限不是 Fed 当时没有救助的原因，且 Fed 其实有权救助。本页不对此下结论（Alvarez 在 FCIC 的证词只经二手来源转述，未核对原文）。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：挤兑只发生在银行存款上', paragraphs: ['2007–09 的挤兑主要在回购、ABCP、货币基金等批发/影子银行渠道（Gorton–Metrick，据摘要确认）。零售存款挤兑是同一逻辑的特例。'] }
        ] },

      /* ============ 4. spiral ============ */
      { id: 'spiral', title: '甩卖与资产负债表螺旋', lead: '机构为恢复目标杠杆而被迫卖出，卖出压低价格，价格下跌又吞掉权益——于是再卖。这个反馈环收敛还是发散，取决于杠杆与市场承接能力。',
        blocks: [
          { type: 'diagram', title: '资产负债表螺旋：价格 → 权益 → 杠杆约束 → 卖出 → 价格', question: '一个 2 单位的初始损失，在目标杠杆 20 下要卖出多少资产？这个反馈环在什么条件下收敛，什么条件下崩溃？',
            w: 800, h: 430, fontSize: 16,
            nodes: [
              N('px', 130, 215, '资产价格', 'var', { what: '机构持有资产的市场价格；同一价格被多家机构共同计价。', how: '价格下跌使剩余资产损失，也使抵押品价值下降。', counter: '若买家资金充裕（资产管理公司、央行入场），价格被吸收。' }, { sub: ' ' }),
              N('eq', 330, 90, '权益 E', 'stock', { what: '损失先吞掉权益。', formula: 'E′ = E − 损失', counter: '外部注资可抬高 E。' }, { w: 150, sub: ' ' }),
              N('lev', 560, 90, '杠杆约束 λ*', 'var', { what: '机构维持目标杠杆：资产不得超过 λ*·E。', how: '权益下降使允许持有的资产下降。', formula: '需出售 S = A′ − λ*·E′', assumption: '杠杆目标有约束力；不能或不愿增发权益。' }, { sub: ' ' }),
              N('sell', 640, 270, '被迫卖出 S', 'market', { what: '为回到目标杠杆而卖资产，收入全部用来还债。', formula: 'S = (λ* − 1)·L（首轮）', how: '每 1 单位损失要求卖出 λ*−1 单位资产。', counter: '若机构有超额资本，不需要卖出。' }, { sub: ' ' }),
              N('hc', 330, 340, '保证金 / haircut', 'var', { what: '抵押品价值下降且不确定性上升时，债权人提高 haircut。', how: '使可借额下降，增加被迫卖出。', counter: 'haircut 固定则无此项。' }, { w: 170, sub: ' ' }),
              N('cash', 120, 70, '外部注资', 'policy', { what: '政府/私人向银行注入权益，提高 E。', how: '直接抬高允许持有的资产上限，使被迫卖出消失。', counter: '被囤积或用于分红则不增加信贷。' }, { sub: ' ' })
            ],
            edges: [
              E('px_eq', 'px', 'eq', 'identity', 'ΔE = g·A', { what: '价格下跌直接记入权益，杠杆放大。', formula: 'ΔE = g·A', sign: '价格 ↓ → E ↓', assumption: '盯市计价。' }, { bend: -10 }),
              E('eq_lev', 'eq', 'lev', 'identity', 'λ 超标', { what: '权益下降使实际杠杆 A/E 高于目标。', formula: 'λ = A/E ↑', sign: 'E ↓ → 实际杠杆 ↑' }),
              E('lev_sell', 'lev', 'sell', 'causal', '必须缩表', { what: '要回到目标杠杆，必须出售资产。', formula: 'S = A′ − λ*E′', sign: '超标 ↑ → 卖出 ↑', assumption: '目标杠杆有约束力，不能增发权益。' }),
              E('sell_px', 'sell', 'px', 'feedback', '价格↓', { what: '被迫卖出在市场深度不足时压低价格。', formula: 'Δp/p = −k·S/M', sign: '正反馈：卖出 ↑ → 价格 ↓', assumption: '价格对卖出量的线性反应（示意），M 为承接能力。', counter: '买家资金充裕则 k 很小。' }, { bend: -22 }),
              E('px_hc', 'px', 'hc', 'feedback', '抵押品↓', { what: '价格下降使抵押品价值下降，债权人提高 haircut。', sign: '价格 ↓ → haircut ↑', horizon: '短期' }),
              E('hc_sell', 'hc', 'sell', 'causal', '可借额↓', { what: 'haircut 上升降低可借额，增加被迫卖出。', sign: 'haircut ↑ → 卖出 ↑' }),
              E('cash_eq', 'cash', 'eq', 'policy', '注资', { what: '外部注资直接抬高 E，使杠杆约束不再有约束力。', formula: 'E′ = E − 损失 + 注资', sign: '注资 ↑ → 卖出 ↓', counter: '若注资后仍不足，仍需卖出。' })
            ],
            controls: SPIRAL_CTL,
            compute: v => {
              const r = spiral(v), rs = r.rounds, S1 = rs.length ? rs[0].S : 0, cumLoss = r.status === 'insolvent' ? '—' : fmt(r.E0 - (rs.length ? rs[rs.length - 1].E : r.E1), 2);
              const bad = r.status === 'insolvent', lastE = rs.length ? rs[rs.length - 1].E : r.E1;
              const seq = rs.slice(0, 6).map(x => fmt(x.S, 1)).join(' → ');
              const msg = r.status === 'none' ? '没有需要卖出的资产：权益仍足以维持目标杠杆（试着把初始损失调大，或把注资调回 0）。' : bad ? `螺旋崩溃：各轮卖出 ${seq}……权益耗尽。` : r.status === 'converged' ? `螺旋收敛：各轮卖出 ${seq}。` : `10 轮后仍在卖出：${seq}……（接近发散）`;
              return { readouts: [{ label: '首轮出售 S₁', value: S1, digits: 1 }, { label: '放大倍数 S₁/L₀', value: v.L0 > 0 ? S1 / v.L0 : NaN, digits: 1 }, { label: '累计出售', value: r.total, digits: 1, tone: r.total > 60 ? 'bad' : r.total > 30 ? 'warn' : '' }, { label: '终局', value: bad ? '权益耗尽' : r.status === 'none' ? '无需卖出' : r.status === 'converged' ? '收敛' : '未收敛', tone: bad ? 'bad' : r.status === 'converged' || r.status === 'none' ? 'good' : 'warn' }],
                nodes: { px: { sub: rs.length ? `累计跌 ${fmt((1 - rs.reduce((a, x) => a * (1 - x.delta), 1)) * 100, 1)}%` : '未受冲击', tone: rs.length && rs[0].delta > 0.02 ? 'warn' : '' }, eq: { sub: `E: ${fmt(r.E0, 1)} → ${fmt(lastE, 2)}`, tone: bad ? 'bad' : '' }, lev: { sub: `λ* = ${v.lam}` }, sell: { sub: `首轮 ${fmt(S1, 1)}`, tone: S1 > 30 ? 'bad' : S1 > 0 ? 'warn' : '' }, hc: { sub: rs.length ? 'haircut 上升' : '不变' }, cash: { sub: v.inj > 0 ? `注资 ${fmt(v.inj, 1)}` : '无注资', tone: v.inj > 0 ? 'good' : '' } },
                edges: { sell_px: { width: 1.5 + Math.min(5, S1 / 10), label: rs.length ? `价格 −${fmt(rs[0].delta * 100, 1)}%` : '价格↓' }, lev_sell: { width: 1.5 + Math.min(5, S1 / 10), label: S1 > 0 ? `S = ${fmt(S1, 1)}` : '必须缩表' }, cash_eq: { active: v.inj > 0, width: 1.5 + v.inj / 4 }, hc_sell: { active: rs.length > 0 }, px_hc: { active: rs.length > 0 } },
                message: msg };
            } },
          { type: 'equation', kind: 'behavior', title: '(2) 目标杠杆下的去杠杆需求', lines: ['需出售 S = A′ − λ*·E′', '初始 A₀ = λ*·E₀，损失 L 使 A′ = A₀ − L, E′ = E₀ − L：  S = (λ* − 1)·L'],
            symbols: [{ sym: 'λ*', meaning: '目标杠杆（行为假设）', unit: '无量纲' }, { sym: 'L', meaning: '初始损失（资产与权益同减）', unit: '货币单位' }, { sym: 'S', meaning: '为回到目标杠杆所需出售的资产（收入全部还债）', unit: '货币单位' }],
            note: '行为假设 + 恒等式。有效域：杠杆目标有约束力；不能或不愿增发权益；价格取已计价水平。机构有超额资本时无需卖出。放大倍数 S/L = λ* − 1。' },
          { type: 'derivation', title: '为什么 S = (λ* − 1)·L', assumptions: ['机构维持目标杠杆 λ*', '初始处于目标：A₀ = λ*·E₀', '出售收入全部用于偿债'],
            steps: [{ expr: 'A′ = A₀ − L，  E′ = E₀ − L', why: '损失同时减少资产和权益，负债不变' }, { expr: '目标资产 = λ*·E′ = λ*(E₀ − L) = A₀ − λ*L', why: '代入 A₀ = λ*E₀' }, { expr: 'S = A′ − 目标资产 = (A₀ − L) − (A₀ − λ*L)', why: '超出目标的部分要卖掉' }, { expr: 'S = (λ* − 1)·L', why: '整理' }],
            result: '示例（6.2，示意）：λ*=20, L=2 ⇒ S=38——2 的损失导致资产规模缩减 38，约 19 倍。' },
          { type: 'chart', title: '螺旋收敛还是发散：每轮被迫卖出量', question: '价格冲击 k 增大一点，为什么会让螺旋从“收敛”变成“权益耗尽”？注资能阻止它吗？', w: 760, h: 400,
            x: { min: 1, max: 10, label: '轮次', digits: 0, ticks: 9 }, y: { min: 0, max: 100, label: '被迫卖出量 / 累计卖出（占初始资产 100）', digits: 0, ticks: 5 },
            controls: SPIRAL_CTL,
            compute: v => { const r = spiral(v), rs = r.rounds; let cum = 0; const sp = rs.map(x => [x.n, x.S]), cp = rs.map(x => { cum += x.S; return [x.n, cum]; });
              if (sp.length === 1) { sp.push([sp[0][0] + 0.001, sp[0][1]]); cp.push([cp[0][0] + 0.001, cp[0][1]]); }
              const series = []; if (sp.length) { series.push({ id: 'S', label: '每轮卖出 Sₙ', pts: sp, color: 'var(--c3)', labelAt: 'start', labelDy: 18, info: { what: '第 n 轮为回到目标杠杆而卖出的资产。', formula: 'Sₙ₊₁ = (λ*−1)·（第 n 轮价格下跌造成的损失）', sign: '递减为收敛，递增为发散', assumption: '价格冲击 Δp/p = −k·S/1000（示意，线性；S 以初始资产 100 为基准，跌幅上限 60%）；资产同质。', counter: '这是简化模型：实际并不严格，并且 M（承接能力）随时间变化。' } }, { id: 'C', label: '累计卖出', pts: cp, color: 'var(--c0)', dashed: true, labelAt: 'end', labelDy: 18, info: { what: '各轮卖出之和。', formula: 'Σ Sₙ', sign: '单调上升；上限是资产总额', counter: '累计出售不会超过全部资产——在那之前权益通常已耗尽。' } }); }
              const marks = rs.length ? [{ id: 'fin', label: r.status === 'insolvent' ? '权益耗尽' : r.status === 'converged' ? '收敛' : '10 轮仍未止', x: rs[rs.length - 1].n, y: rs[rs.length - 1].S, dy: -28, info: { what: '螺旋的终局：权益耗尽、收敛（卖出量降到可忽略）或 10 轮仍未停止。', formula: r.status === 'insolvent' ? 'E ≤ 0' : '最后一轮 Sₙ', sign: '由 (λ*−1)·k·Aₙ/M 与初始损失、注资共同决定', assumption: '价格冲击为线性示意；最多模拟 10 轮。', counter: '真实中，倒闭前会有政策介入或资产被接管。' } }] : [];
              return { series, marks, hlines: [{ y: 100, label: '全部资产' }], readouts: [{ label: '轮数', value: rs.length, digits: 0 }, { label: '累计出售', value: r.total, digits: 1 }, { label: '终局', value: r.status === 'insolvent' ? '权益耗尽' : r.status === 'none' ? '无需卖出' : r.status === 'converged' ? '收敛' : '未收敛', tone: r.status === 'insolvent' ? 'bad' : '' }],
                message: r.status === 'none' ? '没有螺旋：权益足够，无需卖出。' : r.status === 'insolvent' ? '权益在螺旋中被耗尽：发散。' : '' }; } },
          { type: 'equation', kind: 'behavior', title: '(3) 甩卖螺旋（价格冲击函数，示意）', lines: ['Δp/p = −k·S/M', 'S₍ₙ₊₁₎ ≈ (λ* − 1)·k·(Aₙ/M)·Sₙ，  Aₙ = 第 n 轮卖出后的资产水平；局部收敛条件：比率 (λ* − 1)·k·Aₙ/M < 1（简化，示意）'],
            symbols: [{ sym: 'k', meaning: '价格冲击系数（>0，示意参数）', unit: '无量纲' }, { sym: 'M', meaning: '市场承接能力', unit: '货币单位' }, { sym: 'S', meaning: '一轮出售量', unit: '货币单位' }],
            note: '行为假设，模型简化、仅为示意。推导：卖出 Sₙ 使价格跌 δ = k·Sₙ/M，剩余资产 Aₙ 损失 δ·Aₙ（权益同减），再回到目标杠杆需卖 S′ = (λ*−1)·δ·Aₙ，所以比率为 (λ*−1)·k·Aₙ/M（与 S=(λ*−1)L 一致；手稿原写 λ*·k·A/M，偏大 λ*/(λ*−1) 倍，已更正）。Aₙ 随轮次变小，所以这是局部条件、不是常数。有效域：资产同质、同一价格被多家机构共同计价。反例：买家资金充裕（2009 年后资产管理公司、央行入场）时 k 很小。' },
          { type: 'table', title: '示意算例（6.2，示意）：两轮去杠杆', head: ['步骤', '资产 A', '负债 D', '权益 E', '杠杆 A/E'], rows: [
            ['初始', '100', '95', '5', '20'], ['资产损失 2', '98', '95', '3', '32.7'], ['卖出 38 偿债', '60', '57', '3', '20'], ['第二轮：价格再跌 2%（示意）损失 1.2', '58.8', '57', '1.8', '32.7'], ['（对照分支，从上一行起）注入权益 10（现金计入资产）', '68.8', '57', '11.8', '允许资产 11.8×20 = 236 ≥ 68.8，无需再卖'], ['（主线，不注资）再卖 22.8 偿债', '36', '34.2', '1.8', '20']],
            note: '全部为示意。2 的初始损失使资产缩减 38（约 19 倍）；第二轮价格再跌 2% 是外加的示意冲击。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解：降低杠杆总是“更安全”', paragraphs: ['对单个机构，降杠杆确实更安全；但**所有机构同时去杠杆**会压低价格、削弱他人权益（合成谬误）。这是甩卖外部性：每家的理性选择加总起来使整体更糟。'] }
        ] },

      /* ============ 5. transmission ============ */
      { id: 'transmission', title: '从金融到产出：信贷紧缩、风险溢价与为什么降息不够', lead: '银行的权益问题变成企业和家庭的借款成本问题：借款利率 ≈ 政策利率 + 风险溢价 x。x 飙升时，央行必须把 i 压得同样多才能抵消——而 i 有下限。',
        blocks: [
          { type: 'text', paragraphs: [
            '02.4 说明了 x 由金融中介的资产负债表和风险偏好决定；本课补上关键一环：在危机里，x **不是外生的**，它由前面几节的挤兑、甩卖和权益下降内生推高（R9–R12）。因此“降息”这一常规工具面对的是一个同时在移动的靶子。',
            '下图用一个最简 IS 关系说明：产出缺口 = b·(r̄ − i − x)。数值（b = 1.5，中性借款利率 r̄ = 4%）均为**示意**，只演示符号与零下限的作用。**名义/真实：示意假定通胀预期为 0**，所以名义利率 i 与真实利率相等；现实中投资依赖真实利率，而零下限约束名义利率。'] },
          { type: 'chart', title: '风险溢价上升与零下限：IS 左移，降息抵消不了', question: '风险溢价 x 上升 3 个百分点时，央行需要把政策利率降多少才能让产出回到潜在水平？如果政策利率已在 0 附近会怎样？', w: 780, h: 440,
            caption: '示意：产出缺口 = 1.5×(4 − i − x)，所有数值为示意。名义/真实：模型隐含通胀预期为 0（名义利率 = 真实利率，与 02.3/02.4 一致）；若有正通胀，零下限约束的是名义利率，真实利率可以更低，但投资依赖的是真实利率，所需降幅要用真实利率重算。',
            x: { min: -20, max: 4, label: '产出缺口（占潜在产出 %，示意）', digits: 0, ticks: 7 }, y: { min: -7, max: 12, label: '政策利率 i（%，示意）', digits: 0, ticks: 5 },
            controls: [
              { id: 'x', label: '风险溢价 x（危机前基准 1）', min: 0, max: 8, step: 0.5, value: 4, unit: ' pp', digits: 1 },
              { id: 'i', label: '政策利率 i（零下限：不低于 0）', min: 0, max: 6, step: 0.25, value: 3, unit: '%', digits: 2 }
            ],
            compute: v => { const is = x => { const pts = []; for (let Y = -20; Y <= 4.001; Y += 0.5) pts.push([Y, IS_RN - x - Y / IS_B]); return pts; };
              const gap = isGap(v.i, v.x), need = IS_RN - v.x, bind = need < 0;
              return { series: [
                { id: 'is0', label: '危机前 IS（x = 1）', pts: is(1), color: 'var(--c0)', dashed: true, labelAt: 'start', labelDy: -10, info: { what: '基准风险溢价 x = 1 下的 IS 曲线：政策利率越低，产出越高。', formula: 'i = r̄ − x − Y/b', sign: '向下倾斜', assumption: '投资对借款利率 i + x 敏感；b、r̄ 为示意值。', counter: '若投资对利率不敏感，曲线更陡。' } },
                { id: 'is1', label: `当前 IS（x = ${fmt(v.x, 1)}）`, pts: is(v.x), color: 'var(--c3)', labelAt: 'end', labelDy: -10, info: { what: '当前 x 下的 IS 曲线；x 上升使整条曲线向下（左）平移。', formula: 'i = r̄ − x − Y/b', sign: 'x ↑ → IS 左移', assumption: 'x 在此处为外生输入；实际上它内生于资产负债表（R9–R12）。', counter: '若 x 因 QE、注资或压力测试而下降，则曲线右移回来。' } },
                { id: 'zlb', label: '零下限 i = 0', pts: [[-20, 0], [4, 0]], color: 'var(--gray)', dashed: true, labelAt: 'start', labelDy: 16, info: { what: '名义政策利率的有效下限（现金替代品使其难以显著低于 0；有效下限可略为负，故也称 ELB）。', formula: 'i ≥ 0', assumption: '示意中取 0。', counter: '前瞻指引、QE 等工具不通过降低 i 来作用。' } },
                { id: 'lm', label: `政策利率 i = ${fmt(v.i, 2)}`, pts: [[-20, v.i], [4, v.i]], color: 'var(--c1)', labelAt: 'start', labelDy: -8, info: { what: '央行设定的政策利率（水平线，对应“央行定利率”的 LM 简化）。', formula: 'i = 常数', assumption: 'i 不低于 0（零下限；有效下限可略为负，故也称 ELB）。', counter: '前瞻指引、QE、流动性便利仍可作用，但不通过降低短期名义利率本身。' } }],
                vlines: [{ x: 0, label: '潜在产出' }],
                marks: [{ id: 'eq', label: `均衡：缺口 ${fmt(gap, 1)}%`, x: Math.max(-20, Math.min(4, gap)), y: v.i, dy: 20, info: { what: '当前 x 与 i 下的短期均衡产出缺口。', formula: `缺口 = ${IS_B}×(${IS_RN} − ${fmt(v.i, 2)} − ${fmt(v.x, 1)}) = ${fmt(gap, 2)}`, example: 'x = 1, i = 3 时缺口为 0；x 升到 4 而 i 降到 0 时也为 0——抵消 3pp 的 x 刚好用尽降息空间。', counter: '本图把 x 当外生；若 x 随产出下降继续上升，缺口更大（反馈环）。' } }],
                readouts: [{ label: '产出缺口', value: gap, unit: '%', digits: 1, tone: gap < -1 ? 'bad' : 'good' }, { label: '回到潜在产出所需 i = r̄ − x', value: need, unit: '%', digits: 2, tone: bind ? 'bad' : 'good' }, { label: '借款利率 i + x', value: v.i + v.x, unit: '%', digits: 2 }],
                message: bind ? `所需政策利率 ${fmt(need, 2)}% 低于 0，零下限使它做不到：即使 i = 0，产出缺口仍有 ${fmt(isGap(0, v.x), 1)}%。需要靠 QE（压低 x）、资本注入、财政等。` : Math.abs(gap) < 0.01 && v.x > 1 ? '央行把 i 降到所需水平，抵消了 x 的上升——这是 x 上升幅度没超过降息空间的情形。' : gap < -0.01 ? `x 已升到 ${fmt(v.x, 1)}：把政策利率拉到 ${fmt(need, 2)}% 才能回到潜在产出（滑块里试试）；若这个数是负的，零下限就卡住了。` : '' }; } },
          { type: 'equation', kind: 'behavior', title: '(4) 加入风险溢价的 IS 关系', lines: ['Y = C(Y − T) + I(Y, i + x) + G', 'dY/dx < 0；抵消 Δx 需要 Δi ≈ −Δx（若 I 对 i 与 x 反应对称）', '若 i 已在下限：降 i 的空间为零'],
            symbols: [{ sym: 'i', meaning: '政策利率', unit: '%' }, { sym: 'x', meaning: '风险溢价（借款利率与政策利率之差）', unit: '百分点' }, { sym: 'I', meaning: '投资（对借款利率 i + x 敏感）', unit: '货币单位' }],
            note: '行为方程（IS 的扩展，见 02.3 / 02.4；本课引用其结论，不声称教材文本细节）。假设：投资对借款利率而非政策利率敏感；x 外生（实际上内生于资产负债表，见 R9–R12）；借款利率 = i + x 为简化。' },
          { type: 'derivation', title: '为什么抵消 x 需要等幅降息', assumptions: ['投资只依赖借款利率 i + x', 'x 与 i 的系数对称'],
            steps: [{ expr: 'I = I(Y, i + x)', why: '借款成本 = 政策利率 + 风险溢价' }, { expr: 'ΔI ≈ I′·(Δi + Δx)', why: '一阶近似' }, { expr: 'ΔI = 0  ⇔  Δi = −Δx', why: '要保持投资不变（因而总需求不变）' }, { expr: 'i* = r̄ − x ≥ 0 才可行', why: '政策利率有下限' }],
            result: 'x 上升超过 r̄ 时，所需 i 为负，常规降息力不从心。' },
          { type: 'callout', tone: 'counter', title: '边界：x 是内生的，反馈环把冲击放大', paragraphs: ['金融—实体反馈环：产出下降、失业上升 → 违约增加 → 银行损失扩大 → 信贷供给进一步下降（R12）；银行资产负债表恶化 → x 上升 → IS 左移 → Y 下降 → 资产价值再降。所以上图的 x 实际上会随 Y 一起移动，使静态比较静态低估了衰退的深度。政策利率大幅下降而企业与抵押贷款利率降幅较小，这一现象的幅度本课未量化。'] },
          { type: 'callout', tone: 'note', title: '本课只建模了一条渠道：信贷紧缩 → 风险溢价 → 投资', paragraphs: ['危机向实体经济的传导还有其他渠道，本课没有建模：房价与股价下跌的财富效应压低消费（乘数见 02.1）；失业持续上升（见 03.x 的劳动力市场）；信心与不确定性；全球贸易与美元融资（08.3、06.2）。它们也会使“产出↓ → 违约↑”的反馈更强，但各自大小本课未量化。'] },
          linkRow('相关课程：', [['02.1', '商品市场与乘数'], ['03.1', '劳动力市场（失业持续）'], ['06.2', '全球资本流动'], ['08.3', '全球美元流动性']]),
          { type: 'callout', tone: 'pitfall', title: '常见误解：央行降到 0 就没有办法了', paragraphs: ['零下限约束的是短期名义政策利率。QE、前瞻指引、流动性便利、资本注入仍可起作用（效果大小有争议）。这些工具恰好作用于 x 或融资渠道，而不是降低 i。后两者的政策极限见 07.3。'] },
          { type: 'callout', tone: 'data', title: '2007–2010 美国产出与就业（据 Fed History、BLS 摘要确认）', paragraphs: ['NBER 衰退：2007-12 峰值至 2009-06 谷底。实际 GDP 峰谷降幅约 4.3%。Fed History 原文（英文）：“From peak to trough, US gross domestic product fell by 4.3 percent, making this the deepest recession since World War II.”（该文未给出季度区间；“2007Q4–2009Q2”是本课按 NBER 峰谷月份作的推断，不是原文。）以下是本课自己的注，不属于引文：该文约写于 2013 年，“最深”只对当时成立；现行 FRED GDPC1 2007Q4→2009Q2 约 −3.8%，而 2020 年更深（GDPC1 2019Q4→2020Q2 约 −9.1%）。失业率由约 5% 以下升至 10.0%（2009-10，现行序列；当时首发数字为 10.2%，后修订）。联邦基金目标在 2008 年底前降至 0–0.25%。'] }
        ] },

      /* ============ 6. policy ============ */
      { id: 'policy', title: '政策反应地图：每个工具切断链条的哪一环', lead: '同一条危机链，不同工具作用于不同环节。下面的滑块是开关（0 = 关闭，1 = 开启）：先全部开着看全貌，再逐个关掉，看哪一环失去保护；注意“降息”为何总是被限制。',
        blocks: [
          { type: 'diagram', title: '政策工具与它们作用的环节', question: '最后贷款人、资本注入、压力测试、QE、财政刺激、降息，各自切断链条的哪一环？为什么降息单独不够？', w: 780, h: 650, fontSize: 16,
            nodes: [
              N('run', 390, 55, '批发融资撤离', 'market', { what: '债权人拒绝展期或提高 haircut。', how: '链条的起点：资金被撤走。', counter: '若有央行便利或长期融资则弱。' }, { w: 140, sub: ' ' }),
              N('sale', 390, 165, '被迫甩卖', 'market', { what: '为补资金缺口而低价卖出。', how: '价格下跌，侵蚀权益。', counter: '有深资金买家则被吸收。' }, { w: 130, sub: ' ' }),
              N('eq', 390, 275, '银行权益↓', 'stock', { what: '损失吞掉权益，杠杆约束收紧。', how: '放贷能力下降，也使挤兑风险上升。', counter: '资本充足时断开。' }, { w: 130, sub: ' ' }),
              N('crunch', 390, 385, '信贷紧缩 x↑', 'var', { what: '贷款供给下降，借款人面对的风险溢价上升。', how: '借款成本 = i + x。', counter: '若需求才是约束则无紧缩。' }, { w: 140, sub: ' ' }),
              N('dem', 390, 495, '需求与产出↓', 'outcome', { what: '投资与耐用品消费下降。', how: 'IS 左移。', counter: '弹性低或有替代融资时弱。' }, { w: 150, sub: ' ' }),
              N('dflt', 130, 495, '违约↑ 银行损失↑', 'var', { what: '产出下降使借款人违约增加，银行损失扩大。', how: '金融—实体反馈环，使权益再降。', counter: '强劲的社保与再融资缓冲弱化。' }, { w: 160, sub: ' ' }),
              N('liq', 110, 55, '最后贷款人\n流动性便利', 'policy', { what: '央行向有偿付能力的机构凭抵押品贷款（经典的 Bagehot 规则，1873，本页未核对原文：高于市场利率、凭好抵押品、自由放款）。', how: '替代撤走的批发资金。', counter: '偿付能力问题不能靠它解决；污名效应使机构不敢借。', example: '例如 TAF（Term Auction Facility）、PDCF（Primary Dealer Credit Facility）、TSLF（Term Securities Lending Facility）、CPFF（Commercial Paper Funding Facility）等专门窗口（均为 2007-12 至 2008-10 间设立；日期与细节不展开）。' }, { w: 170, sub: ' ' }),
              N('stress', 110, 165, '压力测试', 'policy', { what: '在假想不利情景下估算各银行的损失与资本缺口，并公布。', how: '把“谁亏了多少”变成已知量，使债权人愿意继续融资，银行能增发。', counter: '测试宽松则失去可信度；之后对 SCAP 的评价有争议。' }, { w: 130, sub: ' ' }),
              N('cap', 110, 275, '资本注入', 'policy', { what: '政府/私人向银行注入权益或优先股，提高 E。', how: '直接增加缓冲，降低挤兑风险、增加放贷能力。', counter: '资本被分红或囤积则无效。', example: 'TARP 授权 7000 亿美元，后削减至 4750 亿，累计拨付约 4435 亿，生命周期成本约 311 亿（GAO，截至 2023-09-30）。' }, { w: 130, sub: ' ' }),
              N('qe', 670, 385, '量化宽松 QE', 'policy', { what: '央行大规模购买长期证券，扩大准备金。', how: '压低长期利率与风险溢价，支撑资产价格。', counter: '效果大小有争议；对实体经济传导弱于对金融价格。', example: '开始于 2008 年 11 月（规模本课未验证）。' }, { w: 140, sub: ' ' }),
              N('rate', 670, 495, '降息', 'policy', { what: '央行下调政策利率。', how: '常规工具：降低借款成本、抬高投资。', counter: '在零下限与 x 上升时作用被限制：联邦基金目标于 2008 年底前降至 0–0.25%。', pitfall: '“降低政策利率就能自动降低企业借款成本”只在 x 不变时成立。' }, { w: 110, sub: ' ' }),
              N('fis', 390, 605, '财政刺激', 'policy', { what: '政府增加支出或减税，直接补需求。', how: '打断“产出↓ → 违约↑”。', counter: '挤出或李嘉图等价会削弱；零下限下乘数可能更大。（具体法案规模本课未验证）' }, { w: 140, sub: ' ' })
            ],
            edges: [
              E('c1', 'run', 'sale', 'causal', '', { what: '融资撤离造成缺口，被迫卖出资产。', sign: '撤离 ↑ → 卖出 ↑' }),
              E('c2', 'sale', 'eq', 'causal', '', { what: '甩卖压低价格，损失记入权益。', sign: '卖出 ↑ → E ↓' }),
              E('c3', 'eq', 'crunch', 'causal', '', { what: '权益下降使贷款供给收缩。', sign: 'E ↓ → 贷款 ↓、x ↑' }),
              E('c4', 'crunch', 'dem', 'causal', '', { what: '风险溢价上升压低投资与耐用品消费。', sign: 'x ↑ → Y ↓' }),
              E('c5', 'dem', 'dflt', 'feedback', '收入↓违约↑', { what: '产出下降使违约上升。', sign: '正反馈' }, { bend: 8 }),
              E('c6', 'dflt', 'eq', 'feedback', '损失↑', { what: '银行损失再度侵蚀权益。', sign: '正反馈' }),
              E('p1', 'liq', 'run', 'policy', '替代资金', { what: '央行贷款替代撤走的批发资金，切断“融资撤离 → 被迫卖出”。', sign: '融资压力 ↓', horizon: '短期', assumption: '抵押品合格；央行有权限。', counter: '问题为偿付能力时无效。', example: 'AIG 于 2008-09-16 获 FRBNY 贷款。' }),
              E('p2', 'stress', 'run', 'policy', '降低不确定性', { what: '披露资本缺口后，债权人能分辨好坏银行，愿意继续展期。', sign: '不确定性 ↓', horizon: '短期–中期', assumption: '测试可信，有后盾。', counter: '宽松测试失去可信度。', example: 'SCAP 于 2009-05-07 公布：19 家银行，10 家需增资。' }),
              E('p3', 'cap', 'eq', 'policy', '增加缓冲', { what: '权益直接增加，提高放贷能力、降低挤兑概率。', sign: 'E ↑ → 贷款 ↑', horizon: '中期', assumption: '规模足够，条款不使银行拒绝。', counter: '资本被囤积则无效。' }),
              E('p4', 'qe', 'crunch', 'policy', '压低 x', { what: '购买长期证券，压低长期利率与风险溢价。', sign: 'x ↓', horizon: '中期', assumption: '资产不完全替代。', counter: '效果大小有争议。' }),
              E('p5', 'rate', 'dem', 'policy', 'i↓ → 需求↑', { what: '降息通过降低借款成本支撑需求。', sign: 'i ↓ → Y ↑', horizon: '中期', assumption: '未触及零下限。', counter: '零下限与 x 上升抵消时失效。' }),
              E('p6', 'fis', 'dem', 'policy', '直接补需求', { what: '财政刺激直接增加总需求，间接打断违约反馈。', sign: 'G ↑ → Y ↑', horizon: '中期', assumption: '存在闲置资源。', counter: '挤出或李嘉图等价会削弱。' }),
              E('p7', 'crunch', 'rate', 'causal', 'x↑ 抵消降息', { what: '风险溢价上升抵消政策利率下降：借款利率 = i + x。', formula: '借款利率 ≈ i + x', sign: 'x ↑ 抵消 i ↓', assumption: 'x 不因政策而同时下降。', counter: '若 QE 或注资同时压低 x，降息传导恢复。' }, { dx: -10 })
            ],
            controls: [
              { id: 'liq', label: '最后贷款人 / 流动性便利', min: 0, max: 1, step: 1, value: 1, digits: 0 },
              { id: 'stress', label: '压力测试', min: 0, max: 1, step: 1, value: 1, digits: 0 },
              { id: 'cap', label: '资本注入', min: 0, max: 1, step: 1, value: 1, digits: 0 },
              { id: 'qe', label: '量化宽松 QE', min: 0, max: 1, step: 1, value: 1, digits: 0 },
              { id: 'rate', label: '降息', min: 0, max: 1, step: 1, value: 1, digits: 0 },
              { id: 'fis', label: '财政刺激', min: 0, max: 1, step: 1, value: 1, digits: 0 }
            ],
            compute: v => { const cut = [v.liq || v.stress, v.cap, v.qe, v.fis].filter(Boolean).length, used = v.liq + v.stress + v.cap + v.qe + v.rate + v.fis;
              const t = on => on ? 'good' : '';
              return { readouts: [{ label: '被直接作用的环节（共 4 个）', value: cut, digits: 0, tone: cut >= 3 ? 'good' : cut > 0 ? 'warn' : 'bad' }, { label: '启用的工具数', value: used, digits: 0 }, { label: '只靠降息能否止血', value: '不能', tone: 'bad' }],
                nodes: { run: { sub: v.liq || v.stress ? '压力被缓解' : '资金撤离', tone: t(v.liq || v.stress) }, sale: { sub: v.liq ? '不必被迫卖' : '被迫卖出' }, eq: { sub: v.cap ? '缓冲增加' : '权益下降', tone: t(v.cap) }, crunch: { sub: v.qe ? 'x 被压低' : 'x 上升', tone: t(v.qe) }, dem: { sub: v.fis ? '需求被支撑' : '需求下降', tone: t(v.fis) }, dflt: { sub: v.fis ? '违约增速放缓' : '违约上升' }, liq: { sub: v.liq ? '已启用' : '未启用', tone: t(v.liq) }, stress: { sub: v.stress ? '已启用' : '未启用', tone: t(v.stress) }, cap: { sub: v.cap ? '已启用' : '未启用', tone: t(v.cap) }, qe: { sub: v.qe ? '已启用' : '未启用', tone: t(v.qe) }, rate: { sub: v.rate ? '已降息，但受限' : '未启用', tone: v.rate ? 'warn' : '' }, fis: { sub: v.fis ? '已启用' : '未启用', tone: t(v.fis) } },
                edges: { p1: { active: !!v.liq, width: v.liq ? 3.5 : 1.5 }, p2: { active: !!v.stress, width: v.stress ? 3.5 : 1.5 }, p3: { active: !!v.cap, width: v.cap ? 3.5 : 1.5 }, p4: { active: !!v.qe, width: v.qe ? 3.5 : 1.5 }, p5: { active: !!v.rate, width: v.rate ? 2.5 : 1.5 }, p6: { active: !!v.fis, width: v.fis ? 3.5 : 1.5 } },
                message: !cut && v.rate ? '只降息：政策利率被零下限与 x 上升抵消，链条的任何一环都没被直接切断。' : cut === 0 ? '没有任何工具启用：链条各环自行放大。打开开关看哪一环被切断。' : cut < 4 ? '部分环节被切断，但仍有环节在放大（例如只管流动性而不管权益，偿付能力问题没解决）。' : '四个环节都被作用到——这只是示意：现实中各工具的效果大小、因果贡献无法用反事实确认。' }; } },
          { type: 'table', title: '政策事实（均据所列来源确认；其余数字本课不引用）', head: ['事项', '内容', '来源与说明'], rows: [
            ['AIG', '2008-09-16 获 FRBNY 贷款（13(3) 条款）', 'Fed History；金额未验证，不引用'],
            ['联邦基金目标', '2008 年底前降至 0–0.25%', 'Fed History 只确认到“年底前”；具体日期与 2007 年底水平未验证，不引用'],
            ['QE', '2008 年 11 月起购买 MBS/国债', 'Fed History；规模与扩容日期未验证，不引用'],
            ['TARP', 'EESA（2008 年 10 月）授权 7000 亿美元；Dodd-Frank 削减至 4750 亿；累计拨付 4435 亿；生命周期成本 311 亿美元（截至 2023-09-30，计入偿还、股息、利息等收入后）', 'GAO-24-107033；签署日期未验证。授权额 ≠ 拨付额 ≠ 成本'],
            ['SCAP 压力测试', '2009-05-07 公布；19 家银行；10 家需增资；总缺口约 1850 亿美元，扣除“已有资本行动与 2009Q1 业绩影响”（Overview PDF 行名 Capital Actions and Effects of Q1 2009 Results，110.4 十亿美元，约 1100 亿）后，净缺口 74.6 十亿美元（约 750 亿）；严重不利情景下 2009–10 损失可达 6000 亿（599.2 的约数）', 'Fed Overview of Results PDF（https://www.federalreserve.gov/newsevents/pressreleases/files/bcreg20090507a1.pdf）；之后对 SCAP 的评价有争议'],
            ['财政刺激 ARRA', '——', '金额与日期未验证，本课不引用']] },
          { type: 'callout', tone: 'counter', title: '政策效果：因果贡献无法用反事实确认', paragraphs: ['没有人观察过“没有 TARP / QE”的世界，所以各政策的因果贡献本质上只能靠模型与事件研究推断。例如 LIBOR–OIS 利差从约 360–370bp 回落到 100bp 以下，与政策便利、担保和流动性注入相关，但归因有争议（不确定性下降、同期 SCAP 等也有贡献）。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：流动性问题 = 偿付能力问题；救助一定产生道德风险所以不该救', paragraphs: ['最后贷款人解决“缺现金但有偿付能力”；资本注入提高权益、解决偿付能力与信贷供给；挤兑中两者难以彻底区分。至于救助：事前的道德风险与事后的系统性代价是权衡，Lehman 不救之后混乱加剧并不证明“救助总是更好”。FCIC 批评的是处理上的前后不一致（Bear Stearns 救助 vs Lehman 不救）。'] }
        ] },

      /* ============ 7. case ============ */
      { id: 'case', title: '案例：2007–2010 美国金融危机的数据（含来源与局限）', lead: '下表和下面的 FRED 图只列出被来源确认的日期与数字；每个数字都带来源、口径和局限。先看时间线（顺序），再看数据（量级）。',
        blocks: [
          { type: 'table', title: '2007–2010 美国危机：已验证的日期与数字', head: ['事项', '值 / 日期', '来源与局限'], rows: [
            ['NBER 衰退', '2007-12 峰值至 2009-06 谷底', 'Fed History「Great Recession and its aftermath」；BLS 同样给出'],
            ['实际 GDP', '峰谷降幅约 4.3%。Fed History 原文（英文）：“From peak to trough, US gross domestic product fell by 4.3 percent, making this the deepest recession since World War II.”（该文未给出季度区间；2007Q4–2009Q2 是本课的推断。）本课自己的注（非引文）：该文约写于 2013 年，“最深”只对当时成立；现行 FRED GDPC1 2007Q4→2009Q2 约 −3.8%（16915.2 → 16269.1，十亿美元链式价格）', 'Fed History（约 2013 年版本数据）；FRED GDPC1 为现行修订版。本课注：2020 年的衰退更深（GDPC1 2019Q4→2020Q2 约 −9.1%），所以今天不能再说“战后最深”'],
            ['失业率', '由约 5% 以下升至峰值 10.0%（2009-10，现行序列）；当时首发为 10.2%，后修订', 'BLS Spotlight 2012、Fed History；注意首发 vs 修订'],
            ['Lehman', '2008-09-15 破产申请', 'Fed History「Support for Specific Institutions」（经搜索摘要确认）'],
            ['AIG', '2008-09-16 获 FRBNY 贷款（13(3)）', '同上；金额未验证，不引用'],
            ['Reserve Primary Fund', '持有 Lehman 发行的证券 7.85 亿美元；2008-09-16 净值跌破 1 美元；SEC 于 2008-09-22 发出临时令允许暂停赎回（生效日期未核实）', 'SEC LR-21025；SEC Reserve Fund FAQ（reservefundmmffaq.htm）。占资产比例各来源口径不一，不引用精确值。Fed History 只提到“一只货币基金”，未点名'],
            ['LIBOR–OIS 3 个月利差', '2008-10 中旬峰值约 360–370bp（危机前水平：本课未找到可引用来源，不列）；2009 年 1 月初降至 100bp 以下', 'Fed Bulletin 2009 图 2（峰值“约 360bp、2008 年 10 月中旬”；“2009 年 1 月第一周降到 100bp 以下”，已抓取）；其他来源给 365–370bp 的略不同口径（二手确认）；LIBOR 本身被指存在测量问题，作压力指标有争议'],
            ['TARP', '授权 7000 亿 → 削减至 4750 亿 → 累计拨付 4435 亿美元；生命周期成本 311 亿美元（截至 2023-09-30，计入偿还、出售、股息与利息等收入后）', 'GAO-24-107033。授权额 ≠ 拨付额 ≠ 成本'],
            ['SCAP', '2009-05-07：19 家银行，10 家需增资，缺口约 1850 亿', 'Fed 结果概览 PDF（Overview of Results，bcreg20090507a1.pdf）；新闻稿本身只给出 19 家'],
            ['QE', '2008 年 11 月起', 'Fed History；规模未验证'],
            ['FCIC 结论', '2011-01 报告：危机“可避免”，源于人为行动与不作为；批评政府对 Bear（获救）与 Lehman（未获救）的处理不一致', 'FCIC 结论页本机无法直接打开，上述两点经二手来源确认；该报告对回购融资、杠杆等的具体论述未核验，本课不引用']],
            note: '局限：同一变量在不同修订版或定义下数字不同（实际 GDP 的年度版本、失业率首发 vs 修订）。危机成因的相对重要性（监管失败 vs 全球失衡 vs 货币政策 vs 激励）是有争议的。' },
          { type: 'table', title: '政策与事件时间线（只含已核实的日期）：先流动性，后资本，再非常规', head: ['日期', '事件', '性质', '来源'], rows: [
            ['2007-12', 'NBER 衰退峰值', '背景', 'Fed History「Great Recession and its aftermath」；FRED USREC'],
            ['2008-03-13 / 03-14', 'Bear Stearns 通知 Fed 将无足够融资；3-14 Fed 授权 FRBNY 经 JPMorgan 放贷（13(3)）', '流动性（最后贷款人）', 'Fed History「Support for Specific Institutions」；Fed 网页 Bear Stearns, JPMorgan Chase, and Maiden Lane LLC'],
            ['2008-03-16', 'Bear Stearns 接受 JPMorgan 合并提议（Maiden Lane LLC 的贷款日期，所引 Fed 页面未给出，本表不列）', '流动性 / 资产处置', '同上（Fed 网页）'],
            ['2008-09-15', 'Lehman Brothers 申请破产', '倒闭（未救助）', 'Fed History「Support for Specific Institutions」'],
            ['2008-09-16', 'FRBNY 向 AIG 提供贷款；Reserve Primary Fund 净值跌破 1 美元', '流动性；货币基金挤兑', 'Fed History；SEC LR-21025'],
            ['2008-09-22', 'SEC 发出临时令，允许 Reserve Primary Fund 等暂停赎回', '监管', 'SEC Reserve Fund FAQ；SEC IC-28386'],
            ['2008-10', 'EESA 授权 TARP（7000 亿美元；具体签署日未验证）', '资本（后用于资本注入等）', 'GAO-24-107033'],
            ['2008-11', 'Fed 开始购买 MBS / 国债（QE）', '非常规', 'Fed History'],
            ['2008-12（数据观察，自 12-10 起；不是政策公告日）', '有效联邦基金利率日度值已降到约 0.1–0.2%，此后至 2010-12-31 一直在 0.05–0.25%', '常规工具触及下限', 'FRED DFF（日度）；Fed History 只说“年底前”降至 0–0.25% 目标'],
            ['2009-05-07', 'SCAP 压力测试结果公布', '资本 / 披露', 'Fed Overview of Results PDF'],
            ['2009-06', 'NBER 衰退谷底', '背景', 'Fed History；FRED USREC'],
            ['2009-10', '失业率峰值 10.0%（现行序列）', '结果', 'FRED UNRATE']],
            note: '顺序读法：先是对单个机构的流动性支持（Bear、AIG），再是货币基金与 Lehman 引发的全面撤离，随后才是资本（TARP、SCAP）与非常规政策（QE）。这不是说每一步“有效”——效果归因见政策一节。' },
          { type: 'chart', title: '真实数据（FRED）：政策利率降到近零，风险溢价却飙升', question: '2008 年联邦基金利率被压到近零时，借款人面对的信用溢价（BAA10Y 作代理）发生了什么？', w: 760, h: 420,
            x: { min: 2007, max: 2011, label: '年份（月度：2007-01 至 2010-12）', ticks: 4, fmt: v => String(Math.round(v)) }, y: { min: 0, max: 7, label: '%（BAA10Y 为百分点）', digits: 0, ticks: 7 },
            caption: '数据：FRED（下载于 2026-12-05）。FEDFUNDS = 有效联邦基金利率月均；BAA10Y = Moody’s Baa 公司债收益率减 10 年期国债收益率，日度数据取月均，是 02.4 中风险溢价 x 的**粗略代理**（它还含 10 年国债收益率因避险而下降的成分，也含期限与违约成分，不等于 x）。灰色带 = NBER 衰退（FRED USREC：2008-01 至 2009-06 的月份）。NBER 峰值月为 2007-12，USREC 从其后一个月起标记，所以灰带从 2008.0 画起，图上 2007-12 的点落在带外属正常。限制：同一时间序列无法单独识别因果。',
            compute: () => { const lb = 2008 + 258 / 366; return { series: [
                { id: 'ff', label: '联邦基金利率 FEDFUNDS', pts: FRED.ff, color: 'var(--c1)', labelAt: 'end', labelDy: -8, info: { what: '有效联邦基金利率的月均（%）。2007 年初约 5%，2008-12 月均 0.16%。', formula: '来源 FRED FEDFUNDS（月度，Board of Governors）', horizon: '2007-01 至 2010-12', counter: 'Fed History 只确认目标“2008 年底前降至 0–0.25%”；这里画的是有效利率的实际月均，不是目标。', pitfall: '日度序列 DFF 在 2008-12-10 起已在 0.09–0.18% 附近，月均会平滑掉这些。' } },
                { id: 'baa', label: 'BAA10Y（风险溢价代理）', pts: FRED.baa, color: 'var(--c3)', labelAt: 'end', labelDy: -16, info: { what: 'Moody’s Baa 公司债收益率与 10 年期国债收益率之差（百分点，日度数据的月均）。2007-06 约 1.6，2008-12 月均约 6.0（日度峰值 6.16，2008-12-04）。', formula: 'x 的代理 ≈ Baa 收益率 − 10 年国债收益率', counter: '它同时反映违约预期、风险偏好与国债收益率的下行（避险），所以不等于 02.4 中的 x；2008-10-13 当天缺值，月均用其余交易日。', example: '政策利率已近零，而这个利差仍比 2007 年中高出约 4 个百分点：降息没有把借款成本拉下来（对应 R14）。' } }],
              bands: [{ x0: 2008, x1: 2009.5, label: 'NBER 衰退' }],
              marks: [{ id: 'leh', label: 'Lehman 破产 2008-09-15', x: lb, y: fredAt(FRED.baa, lb), dy: 30, info: { what: 'Lehman 申请破产的日期（Fed History）。', counter: '日期来自 Fed History；图上的点位于该日附近 BAA10Y 月均的线性插值处，只作位置标记。' } },
                { id: 'baapk', label: 'BAA10Y 月均 6.01（2008-12）', x: 2008 + 11 / 12, y: 6.01, dy: -10, info: { what: '2007–2010 年 BAA10Y 月均的最高值。', example: '日度峰值 6.16（2008-12-04）。' } },
                { id: 'ffd', label: '联邦基金 0.16（2008-12）', x: 2008 + 11 / 12, y: 0.16, dy: -34, info: { what: '2008-12 的有效联邦基金利率月均。', example: '日度 DFF 自 2008-12-10 起至 2010-12-31 介于 0.05–0.25%。' } }],
              readouts: [{ label: 'BAA10Y 月均 2007-06 → 2008-12', value: '1.59 → 6.01 pp' }, { label: 'FEDFUNDS 月均 2008-12', value: '0.16%' }, { label: '日度 DFF 2008-12-10 至 2010-12-31', value: '0.05–0.25%' }] }; } },
          { type: 'chart', title: '真实数据（FRED）：失业率与实际 GDP 增速', question: '同一时期，实体经济发生了什么？失业率的峰值落在 NBER 衰退结束之前还是之后？', w: 760, h: 420,
            x: { min: 2007, max: 2011, label: '年份（失业率为月度，GDP 为季度）', ticks: 4, fmt: v => String(Math.round(v)) }, y: { min: -10, max: 14, label: '%', digits: 0, ticks: 12 },
            caption: '数据：FRED（下载于 2026-12-05）。UNRATE = 失业率（季调，BLS，月度）；GDP 增速 = 由 GDPC1（实际 GDP，季调年率，BEA，现行修订版）计算的环比折年率 ((Qₜ/Qₜ₋₁)⁴ − 1) × 100，画在季度中点。灰色带 = NBER 衰退（USREC；NBER 峰值月 2007-12，USREC 从其后一个月 2008-01 起标记，所以灰带从 2008.0 画起）。限制：GDPC1 会修订；Fed History 的 −4.3% 是 2013 年版本，现行版本 2007Q4→2009Q2 约 −3.8%。',
            compute: () => ({ series: [
                { id: 'ur', label: '失业率 UNRATE', pts: FRED.unrate, color: 'var(--c3)', labelAt: 'end', labelDy: -16, info: { what: '失业率（%，季调）。2007-12 为 5.0，2009-10 达峰值 10.0，2010-12 为 9.3。', formula: '来源 FRED UNRATE（BLS，月度）', horizon: '2007-01 至 2010-12', counter: 'BLS 首发 2009-10 为 10.2%，后修订为 10.0%（现行序列）。', pitfall: '失业率是滞后指标：峰值（2009-10）在 NBER 谷底（2009-06）之后四个月。' } },
                { id: 'gdp', label: '实际 GDP 环比折年率', pts: FRED.gdp, color: 'var(--c0)', labelAt: 'start', labelDy: 20, info: { what: '由 GDPC1 计算的季度环比折年增长率（%）。最低为 2008Q4 约 −8.5%（现行版本）。', formula: '((Qₜ / Qₜ₋₁)⁴ − 1) × 100', counter: '折年率放大单季波动；GDPC1 的 2007Q4→2009Q2 累计变动约 −3.8%（16915.2 → 16269.1）。', pitfall: '这是现行修订版；2013 年版本的 −4.3% 是另一个口径。' } }],
              bands: [{ x0: 2008, x1: 2009.5, label: 'NBER 衰退' }],
              marks: [{ id: 'urpk', label: '失业率峰值 10.0（2009-10）', x: 2009.75, y: 10.0, dy: -10, info: { what: '失业率峰值（现行序列）。', example: '首发为 10.2%。' } },
                { id: 'ur07', label: '5.0（2007-12）', x: 2007 + 11 / 12, y: 5.0, dy: -10, info: { what: 'NBER 衰退峰值月的失业率。' } },
                { id: 'gdpmin', label: '2008Q4：−8.5%（折年）', x: 2008.875, y: -8.5, dy: 20, info: { what: '现行版本中环比折年率的最低点。', counter: '2013 年版本的数字不同。' } }],
              readouts: [{ label: '失业率 2007-12 → 2009-10', value: '5.0 → 10.0%' }, { label: 'GDPC1 2007Q4 → 2009Q2', value: '−3.8%' }, { label: '失业率 2010-12', value: '9.3%' }] }) },
          { type: 'details', summary: '展开：本课刻意不引用的数字（未验证）', blocks: [
            { type: 'text', paragraphs: ['以下数字本课作者没有在一手来源上确认，所以**不放在页面上当作事实**：2007 年底联邦基金目标的具体水平；联邦基金降至 0–0.25% 的具体日期；TED 利差峰值（FRED 页注明：3 个月美元 LIBOR 已于 2022-01-31 从 FRED 移除，TEDRATE 序列因此停更；只有定义与这一停更说明被确认）；QE 各轮规模与扩容日期；ARRA 的金额与通过日期；TARP 的签署日期；AIG 贷款金额；Case-Shiller 房价峰谷；2008Q4–2009 银行贷款标准收紧幅度；欧元区各国细节、ECB 的具体政策与日期；Basel III 各项比率；Diamond–Dybvig 的原文细节；Jordà–Schularick–Taylor 的具体结果；真实机构的“30:1”杠杆；Lehman 为何未被救助的具体原因。'] }] }
        ] },

      /* ============ 8. doom ============ */
      { id: 'doom', title: '主权—银行厄运循环（简述，定性）', lead: '当银行持有大量本国主权债时，银行与政府的风险会互相放大：两个方向，一个闭环。',
        blocks: [
          { type: 'diagram', title: '主权—银行厄运循环', question: '主权债价格下跌怎样吞掉银行权益？银行困境又怎样回到主权？用上方标签看两个方向。', w: 760, h: 480, fontSize: 16,
            layers: [{ id: 'all', label: '完整闭环', hint: '完整的两条路径合在一起形成循环。' }, { id: 'd1', label: '方向 1：银行 → 主权', hint: '银行危机 → 救助成本与税收下降 → 主权债务 ↑ → 主权风险 ↑。' }, { id: 'd2', label: '方向 2：主权 → 银行', hint: '主权风险 ↑ → 债价 ↓、融资成本 ↑、担保价值 ↓ → 银行权益 ↓。' }],
            nodes: [
              N('sp', 100, 100, '主权债价格↓', 'var', { what: '主权风险上升使政府债券价格下跌（收益率上升）。', how: '银行持有的主权债按市价重估。', counter: '若有可信的外部担保或央行兜底，价格不会大幅下跌。' }, { layers: ['all', 'd2'], w: 140, sub: ' ' }),
              N('be', 390, 100, '银行权益↓', 'stock', { what: '银行权益 = 资产 − 负债，资产中包含主权债 B_g。', formula: 'E_b = A_b − D_b', how: '主权债价格下跌直接损失；融资成本上升与担保价值下降则间接削弱。', counter: '银行持有少量本国主权债时影响小。' }, { layers: ['all', 'd1', 'd2'], w: 150, sub: ' ' }),
              N('bo', 660, 100, '政府救助', 'policy', { what: '政府向陷入困境的银行注入资本或担保债务。', how: '救助成本转化为政府债务。', counter: '银行规模小或有欧盟层级的救助时压力小。' }, { layers: ['all', 'd1'], w: 130, sub: ' ' }),
              N('sr', 100, 250, '主权风险↑', 'shock', { what: '市场对政府违约或再融资风险的评估上升。', how: '来自债务上升、税收下降、救助负担。', counter: '政府有本币发行权和央行兜底时，违约风险性质不同（欧元区各国放弃了这一点，具体政策细节本课未验证）。' }, { layers: ['all', 'd1', 'd2'], w: 140, sub: ' ' }),
              N('sd', 660, 250, '主权债务↑', 'stock', { what: '政府债务因救助成本和税收下降而增加。', how: '债务增加使主权风险上升。', counter: '财政空间大则影响小。' }, { layers: ['all', 'd1'], w: 150 }),
              N('fd', 215, 400, '融资成本↑ 担保价值↓', 'var', { what: '主权风险上升使银行以主权债为抵押品的融资变贵，担保价值下降。', how: '间接削弱银行。', counter: '央行常设便利可缓冲。' }, { layers: ['all', 'd2'], w: 180 }),
              N('cr', 390, 400, '信贷↓', 'var', { what: '银行权益下降使贷款收缩。', how: '连接金融与实体。', counter: '借款人有替代融资则弱。' }, { layers: ['all', 'd1', 'd2'], w: 110 }),
              N('ou', 660, 400, '产出↓ 税收↓', 'outcome', { what: '信贷收缩使产出和税收下降。', how: '税收下降使政府债务上升。', counter: '自动稳定器与再融资缓冲弱化。' }, { layers: ['all', 'd1', 'd2'], w: 150 })
            ],
            edges: [
              E('d_r19', 'sp', 'be', 'causal', '资产贬值', { what: '银行持有的主权债贬值，直接减少权益。', formula: 'ΔE_b/E_b = −(B_g/E_b)·跌幅', sign: '主权债价格 ↓ → E_b ↓', horizon: '短期–中期', assumption: '主权风险上升使债价下跌；B_g/E_b 越高越脆弱。', counter: '银行持有少量主权债，或有外部担保，则弱。' }, { layers: ['all', 'd2'] }),
              E('d_sr_sp', 'sr', 'sp', 'causal', '债价↓', { what: '主权风险上升使债价下跌。', sign: '风险 ↑ → 债价 ↓', horizon: '即时' }, { layers: ['all', 'd2'] }),
              E('d_fd1', 'sr', 'fd', 'causal', '抵押品更贵', { what: '主权债作抵押的价值下降，银行融资成本上升。', sign: '风险 ↑ → 融资成本 ↑', horizon: '短期', assumption: '银行用主权债作回购抵押品。' }, { layers: ['all', 'd2'] }),
              E('d_fd2', 'fd', 'be', 'causal', '削弱权益', { what: '融资变贵、担保价值下降侵蚀银行盈利与权益。', sign: '→ E_b ↓', horizon: '中期' }, { layers: ['all', 'd2'], labelAt: 0.25 }),
              E('d_r20a', 'be', 'bo', 'causal', '需要救助', { what: '银行困境使政府面临救助压力。', sign: '银行困境 ↑ → 救助需求 ↑', horizon: '中期', assumption: '银行重要，政府不能容忍其无序倒闭。', counter: '若银行小或有 bail-in 规则，则救助需求小。' }, { layers: ['all', 'd1'] }),
              E('d_r20b', 'bo', 'sd', 'causal', '成本入账', { what: '救助成本转化为政府债务。', sign: '救助 ↑ → 债务 ↑', horizon: '中期', example: '救助推高主权风险的具体国家案例（如爱尔兰、希腊）本课未验证，不展开。' }, { layers: ['all', 'd1'] }),
              E('d_sd', 'sd', 'sr', 'feedback', '债务↑→风险↑', { what: '政府债务上升使主权风险上升。', sign: '正反馈：闭合循环', horizon: '中期', assumption: '政府财政空间有限。', counter: '增长强劲或央行兜底时弱。' }, { layers: ['all', 'd1'], labelAt: 0.2 }),
              E('d_cr', 'be', 'cr', 'causal', '放贷↓', { what: '权益下降使银行减少贷款。', sign: 'E_b ↓ → 信贷 ↓', horizon: '中期' }, { layers: ['all', 'd1', 'd2'], labelAt: 0.8 }),
              E('d_ou', 'cr', 'ou', 'causal', '产出↓', { what: '信贷收缩使产出下降，税收随之下降。', sign: '信贷 ↓ → 产出 ↓ → 税收 ↓', horizon: '中期' }, { layers: ['all', 'd1', 'd2'] }),
              E('d_tax', 'ou', 'sd', 'feedback', '税收↓', { what: '税收下降使政府债务上升，进一步抬高主权风险。', sign: '正反馈', horizon: '中期', counter: '自动稳定器与财政规则可部分缓冲。' }, { layers: ['all', 'd1'] })
            ],
            controls: [
              { id: 'ratio', label: '银行持有本国主权债 / 权益 B_g/E_b', min: 0.5, max: 6, step: 0.5, value: 2, digits: 1 },
              { id: 'drop', label: '主权债价格下跌', min: 0, max: 30, step: 1, value: 10, unit: '%', digits: 0 }
            ],
            compute: v => { const dE = -v.ratio * v.drop, thr = 100 / v.ratio, bust = dE <= -100;
              return { readouts: [{ label: bust ? '损失占权益比例（超过 −100% = 权益已耗尽，超出部分由债权人承担）' : '银行权益变动 ΔE_b/E_b', value: dE, unit: '%', digits: 0, tone: bust ? 'bad' : dE < -30 ? 'warn' : '' }, { label: '耗尽权益所需债价跌幅', value: thr, unit: '%', digits: 1 }],
                nodes: { sp: { sub: `−${v.drop}%` }, be: { sub: bust ? '权益耗尽' : `${fmt(dE, 0)}%`, tone: bust ? 'bad' : '' }, sr: { sub: v.drop > 0 ? '上升' : '平稳' }, bo: { sub: bust ? '救助压力极大' : '救助压力', tone: bust ? 'bad' : '' } },
                edges: { d_r19: { width: 1.5 + Math.min(5, Math.abs(dE) / 20), label: `${fmt(dE, 0)}%` } },
                message: `示意：B_g/E_b = ${fmt(v.ratio, 1)}，主权债跌 ${v.drop}%，银行权益变动 ${fmt(dE, 0)}%${bust ? '（权益不能低于 0：这表示损失相当于权益的 ' + fmt(-dE, 0) + '%，权益耗尽，超出部分由债权人承担）' : ''}。比值越高，同样的主权风险冲击对银行越致命。` }; } },
          { type: 'equation', kind: 'behavior', title: '(6) 主权—银行循环（反馈关系，非闭式）', lines: ['E_b = A_b − D_b，  A_b 含主权债 B_g', '主权风险 ↑ → B_g 价格 ↓ → E_b ↓；  E_b ↓ → 救助需求 ↑ → 政府债务 ↑ → 主权风险 ↑'],
            symbols: [{ sym: 'B_g', meaning: '银行持有的主权债', unit: '货币单位' }, { sym: 'E_b', meaning: '银行权益', unit: '货币单位' }],
            note: '这是一个反馈描述，没有闭式解。放大程度取决于 B_g/E_b 与救助概率。恒等式只有 E_b = A_b − D_b；在 D_b 不变、只有 B_g 被重估的记账下，ΔE_b/E_b = −(B_g/E_b)×跌幅 也是记账恒等式（下方滑块用它演示）；主权风险如何传到债价与救助需求是行为假设。' },
          { type: 'callout', tone: 'note', title: '欧元区与削弱循环的制度（定性）', paragraphs: ['欧元区各国放弃了本币与本国央行，其主权债对本国央行不是“可无限支持”的，所以厄运循环在那里尤其突出。削弱它的制度安排包括：银行联盟、央行对主权债的兜底、限制银行持有本国主权债的集中度。这些政策的具体日期、名称与细节本课未验证，页面只作定性描述。'] }
        ] },

      /* ============ 9. regulation ============ */
      { id: 'regulation', title: '道德风险与监管：资本要求、压力测试与自救', lead: '救助会改变事前的行为，监管试图在不引发新崩溃的前提下提高缓冲。这是权衡，不是免费午餐。',
        blocks: [
          { type: 'diagram', title: '隐含担保、道德风险与监管工具', question: '“大而不倒”的预期怎样推高风险承担？资本要求、压力测试和自救规则分别作用于哪一环？', w: 780, h: 540, fontSize: 16,
            nodes: [
              N('tbtf', 120, 90, '隐含政府担保\n(TBTF)', 'var', { what: '机构规模或关联性使政府无法承受其无序倒闭，债权人因而预期会被救助。', how: '债权人不再监督，融资成本偏低。', counter: '显著的 bail-in（自救）规则可削弱这一预期。' }, { w: 170 }),
              N('risk', 400, 90, '风险承担↑', 'var', { what: '被保护者承担过度风险（道德风险）。', how: '收益归己、尾部损失由他人承担。', counter: '强监管和资本要求可部分抵消。' }, { w: 130 }),
              N('loss', 650, 90, '危机损失', 'shock', { what: '过度风险在冲击下兑现为损失。', how: '触发系统性问题。', counter: '风险较低时损失小。' }, { w: 120 }),
              N('resc', 650, 230, '政府救助', 'policy', { what: '用公共资金稳定困境机构。', how: '短期稳定，但强化未来的担保预期。', counter: '不救助的系统性代价可能更大（Lehman 之后的混乱不证明“总该救”）。' }, { w: 120 }),
              N('bailin', 120, 230, '自救规则\nbail-in', 'policy', { what: '规定债权人先承担损失，削弱对政府救助的预期。', how: '降低隐含担保的价值。', counter: '若规则不可信（危机中被推翻），则无效。' }, { w: 150 }),
              N('capreq', 120, 400, '资本要求↑', 'policy', { what: '监管规定最低权益/资产比率。', how: '更高的缓冲吸收更多损失。', counter: '具体 Basel III 比率本课未验证，不引用。' }, { w: 130 }),
              N('resil', 400, 350, '抗风险↑', 'outcome', { what: '损失吸收能力上升，挤兑可能性下降。', how: '权益缓冲更厚。', counter: '缓冲不足以对抗足够大的冲击。' }, { w: 120 }),
              N('cost', 400, 450, '贷款成本↑', 'var', { what: '为满足更高资本要求，银行若缩表则减少信贷，或提高贷款价格。', how: '短期成本取决于银行如何满足要求。', counter: '若通过留存收益或增发满足，则无需缩贷。' }, { w: 130 }),
              N('stress', 650, 400, '压力测试', 'policy', { what: '在假想不利情景下评估银行损失与资本缺口。', how: '披露后降低不确定性。', counter: '测试若宽松则失去可信度。' }, { w: 120 }),
              N('fund', 650, 490, '融资与增发恢复', 'outcome', { what: '债权人和投资者在资本缺口已知后重新愿意提供资金。', how: '恢复融资渠道。', counter: '需要可信的后盾（backstop）。' }, { w: 140 })
            ],
            edges: [
              E('m1', 'tbtf', 'risk', 'causal', '预期被救', { what: '隐含担保使债权人不监督，机构承担更多风险。', sign: '担保 ↑ → 风险承担 ↑ (+)', horizon: '长期', assumption: '债权人预期被救助而不监督。', counter: '自救规则显著时弱。', example: 'FCIC 批评 Bear Stearns 获救而 Lehman 未获救的不一致。' }),
              E('m2', 'risk', 'loss', 'causal', '冲击下兑现', { what: '过度风险在冲击下变成损失。', sign: '风险 ↑ → 损失 ↑' }),
              E('m3', 'loss', 'resc', 'causal', '倒闭压力', { what: '损失造成困境，推动政府救助。', sign: '损失 ↑ → 救助 ↑' }),
              E('m4', 'resc', 'tbtf', 'feedback', '强化预期', { what: '每次救助都强化“大机构会被救”的预期。', sign: '正反馈', horizon: '长期', counter: '一致性的原则性政策（如明确的损失承担顺序）可削弱。' }, { bend: 12 }),
              E('m5', 'bailin', 'tbtf', 'policy', '债权人先担损', { what: '自救规则让债权人先承担损失，削弱隐含担保。', sign: 'bail-in ↑ → 担保 ↓', horizon: '长期', assumption: '规则可信、能执行。' }),
              E('m6', 'capreq', 'resil', 'policy', '更厚缓冲', { what: '更高资本要求提高损失吸收能力。', sign: '资本要求 ↑ → 抗风险 ↑', horizon: '长期' }),
              E('m7', 'capreq', 'cost', 'policy', '若缩表则贷款贵', { what: '若银行以缩减资产来达标，则短期信贷收缩、成本上升。', sign: '双向：长期更稳，短期可能有成本', horizon: '短期成本 / 长期收益', assumption: '要求提高后银行选择缩表。', counter: '通过留存收益或增发满足则无需缩贷。' }),
              E('m8', 'stress', 'fund', 'policy', '披露→恢复', { what: '压力测试披露后降低不确定性，使融资与增发恢复。', sign: '不确定性 ↓ → 融资 ↑', horizon: '短期–中期', assumption: '测试可信并有后盾。', counter: '测试宽松则失去可信度。', example: 'SCAP 于 2009-05-07 公布。' })
            ] },
          { type: 'diagram', title: '资本要求：增发权益还是缩减资产？', question: '同样把资本比率从 4% 提到 8%，增发权益和缩减资产对信贷的影响差多少？', w: 760, h: 340, fontSize: 16,
            nodes: [
              N('req', 120, 150, '资本比率要求 t', 'policy', { what: '监管要求权益/资产不低于 t。', how: '银行有两条路达标：增加权益，或减少资产。', formula: 'E/A ≥ t', counter: '实际的风险加权口径与简单权益/资产比率不同（本课取简单比率）。' }, { w: 150, sub: ' ' }),
              N('shr', 380, 60, '缩减资产', 'var', { what: '权益不变，缩小资产使 E/A 达标。', formula: 'A′ = E/t', how: '以收缩贷款来达标，信贷直接减少。', counter: '过渡期、逐步达标会减小冲击。' }, { sub: ' ' }),
              N('rai', 380, 250, '增发权益（所得全部用于放贷）', 'var', { what: '发行新股并把所得全部留作资产，使 E/A 达标。', formula: 'x = A·(t − r)/(1 − t)', how: '资产与权益同时增加，不减少贷款。', counter: '若市场不愿在危机中增发，则只能缩表。' }, { w: 180, sub: ' ' }),
              N('crd', 640, 60, '信贷供给', 'outcome', { what: '银行能提供的贷款总量。', how: '缩表使它直接下降。', counter: '借款人可转向其他融资渠道。' }, { sub: ' ' }),
              N('saf', 640, 250, '抗风险', 'outcome', { what: '权益占资产的比重，吸收损失的能力。', how: '两条路都使 E/A = t。', formula: 'E/A = t' }, { sub: ' ' })
            ],
            edges: [
              E('r1', 'req', 'shr', 'policy', '路径 1', { what: '以缩减资产达标。', sign: 'A ↓ ⇒ 信贷 ↓', horizon: '短期' }),
              E('r2', 'req', 'rai', 'policy', '路径 2', { what: '以增发权益（或留存收益）达标。', sign: 'E ↑', horizon: '短期–中期' }),
              E('r3', 'shr', 'crd', 'causal', '贷款↓', { what: '缩表直接减少信贷供给。', sign: 'A ↓ → 信贷 ↓' }),
              E('r4', 'shr', 'saf', 'causal', '比率↑', { what: '缩表也提高资本比率，但以信贷收缩为代价。', sign: 'E/A ↑' }, { bend: -10 }),
              E('r5', 'rai', 'saf', 'causal', '比率↑', { what: '增发使资本比率达标，不减少贷款。', sign: 'E/A ↑，信贷不降' })
            ],
            controls: [
              { id: 'r0', label: '当前资本比率 E/A（资产 = 100）', min: 2, max: 10, step: 0.5, value: 4, unit: '%', digits: 1 },
              { id: 't', label: '要求的资本比率 t', min: 4, max: 14, step: 0.5, value: 8, unit: '%', digits: 1 }
            ],
            compute: v => { const A = 100, E0 = A * v.r0 / 100, t = v.t / 100, Ashr = E0 / t, cut = Math.max(0, A - Ashr), x = Math.max(0, (t * A - E0) / (1 - t));
              return { readouts: [{ label: '路径 1：缩表后资产', value: Math.min(A, Ashr), digits: 1 }, { label: '路径 1：信贷减少', value: cut, digits: 1, tone: cut > 20 ? 'bad' : cut > 0 ? 'warn' : 'good' }, { label: '路径 2：需增发权益', value: x, digits: 2 }],
                nodes: { req: { sub: `E/A: ${fmt(v.r0, 1)}% → ${fmt(v.t, 1)}%` }, shr: { sub: `A: 100 → ${fmt(Math.min(A, Ashr), 1)}` }, rai: { sub: `新增 ${fmt(x, 2)}` }, crd: { sub: cut > 0 ? `−${fmt(cut, 1)}` : '不变', tone: cut > 20 ? 'bad' : '' }, saf: { sub: `E/A = ${fmt(Math.max(v.t, v.r0), 1)}%` } },
                edges: { r3: { width: 1.5 + cut / 12 }, r2: { width: 1.5 + x / 3 } },
                message: v.t <= v.r0 ? '已满足要求，无需调整。' : `要从 ${fmt(v.r0, 1)}% 提到 ${fmt(v.t, 1)}%：缩表需减少 ${fmt(cut, 1)} 的资产，或增发约 ${fmt(x, 2)} 的新权益。（假设增发所得全部留作资产；若用于偿债，所需金额不同。）` }; } },
          { type: 'callout', tone: 'note', title: '压力测试与 SCAP', paragraphs: ['压力测试在假想不利情景下估算损失与资本缺口。2009-05-07 公布的 SCAP：19 家银行，10 家需增资，合计约 1850 亿美元，扣除“已有资本行动与 2009Q1 业绩影响”（PDF 行名 Capital Actions and Effects of Q1 2009 Results）约 1100 亿，净缺口约 750 亿；严重不利情景下 2009–10 的损失可达 6000 亿美元（约数；来源：Fed SCAP 结果概览 PDF，新闻稿本身只给出 19 家）。关键在于公布缺口并配合后盾——可信度来自“后面有钱接着”。之后对 SCAP 的评价有争议。'] },
          { type: 'callout', tone: 'counter', title: '边界：监管的局限', paragraphs: ['资本要求、压力测试和自救规则只能降低概率，不能消除危机；规则若不可信，救助预期依然存在。Basel 各阶段的具体比率本课不引用（未验证）。评级机构与激励问题需要行为/制度分析，超出本模型。'] }
        ] },

      /* ============ 10. aftermath ============ */
      { id: 'aftermath', title: '危机之后：复苏一定更慢吗？（有争议）', lead: '“金融危机之后复苏更慢”流传很广，但学界并不一致。本节把两边都摆出来，并避免把两篇不同论文的争议混为一谈。',
        blocks: [
          { type: 'callout', tone: 'note', title: '有争议（contested）', paragraphs: ['下面既有支持“危机后更惨更久”的跨国历史证据，也有“相对于衰退深度，复苏并不总是更慢”的反证。本页不下结论。'] },
          { type: 'diagram', title: '谁在支持、谁在质疑，批评的靶子是哪篇论文', question: 'Herndon–Ash–Pollin 的批评适用于哪一篇 Reinhart–Rogoff 论文？为什么不能拿它来否定“危机后复苏”那篇？', w: 780, h: 480, fontSize: 16,
            nodes: [
              N('rr', 125, 100, 'R&R 2009 危机之后的后果', 'stock', { what: 'Reinhart & Rogoff，“The Aftermath of Financial Crises”，NBER WP 14656（2009）：对严重金融危机后的历史平均值。', how: '平均值：实际房价约 −35%（约 6 年）；股价约 −55%（约 3.5 年）；失业率约 +7 个百分点（4 年以上）；产出下降超过 9%；政府实际债务约 +86%。', counter: '样本小、危机定义由作者选择，平均值来自少数极严重的案例。' }, { w: 230 }),
              N('samp', 125, 250, '样本与定义局限', 'var', { what: '均值来自少数极严重、多为危机国家的案例，“危机”的定义由作者选择。', how: '小样本使平均值对个别案例敏感。', counter: '这是对“代表性”的批评，不等于否定方向。' }, { w: 210 }),
              N('bh', 470, 100, 'Bordo–Haubrich 的反证', 'var', { what: 'Bordo & Haubrich，NBER WP 18194 / Economic Inquiry 2017：美国历史上，深衰退（含金融危机）之后通常有较快复苏。', how: '例外：大萧条（Great Contraction）、1990 年代初衰退，以及作者写作时（2012 年）的“当前”复苏；结论依“危机”的定义与复苏的度量而定。', counter: '需区分：金融危机后的衰退更深，但“相对于深度”的复苏速度历史上并不总是更慢。' }, { w: 240 }),
              N('res', 650, 260, '结论：有争议', 'outcome', { what: '“金融危机后复苏一定更慢”不是被一致接受的结论。', how: '取决于样本（跨国平均 vs 美国历史）和度量（水平 vs 相对于深度的速度）。', counter: '不要因为一篇反证就说原结论错，也不要说它已被证实。' }, { w: 190 }),
              N('debt', 125, 410, 'R&R 2010 债务—增长论文', 'var', { what: '“Growth in a Time of Debt”（2010）：债务/GDP 超过 90% 门槛的增长结论。', how: '这是另一篇论文，讨论另一个问题。', counter: '它的争议不能互相背书或互相否定。' }, { w: 230 }),
              N('hap', 470, 410, 'Herndon–Ash–Pollin 批评', 'var', { what: 'Herndon、Ash、Pollin（PERI WP 322；Cambridge J. Econ. 38(2): 257–279，2014，经 RePEc 核对）：指出债务论文中的编码错误、选择性排除数据与非常规加权。', how: '修正后，债务>90% 国家的平均增长为 2.2%，而非原文的 −0.1%（R&R 对此的回应本课未核实，不引用）。', counter: '这一批评针对“债务—增长”论文，不直接适用于“金融危机后复苏”那篇。' }, { w: 270 })
            ],
            edges: [
              E('a1', 'samp', 'rr', 'causal', '削弱代表性', { what: '样本小、定义由作者选择，使平均值的代表性受到质疑。', sign: '削弱而非推翻', horizon: '—' }),
              E('a2', 'bh', 'rr', 'causal', '深度 vs 速度', { what: '以美国历史为样本，相对于衰退深度，复苏并不总是更慢。', sign: '与“一定更慢”相冲突', horizon: '长期', counter: '不同样本与度量，结论不同。' }),
              E('a3', 'rr', 'res', 'causal', '支持“更惨”', { what: '跨国历史平均显示危机后失业、产出、房价、股价的恶化都很深且持久。', sign: '支持“危机后更惨”' }),
              E('a4', 'bh', 'res', 'causal', '支持“不一定”', { what: '反证说明“更慢”不是普遍规律。', sign: '支持“不一定”' }),
              E('a5', 'hap', 'debt', 'causal', '批评', { what: 'HAP 对债务论文的批评：编码错误、选择性排除、非常规加权。', sign: '修正后平均增长 2.2% 而非 −0.1%' }),
              E('a6', 'hap', 'rr', 'identity', '不适用（无效力）', { what: '这条箭头表示“无关系”：HAP 的批评并不适用于“危机之后”这篇论文，两者的数据与问题不同（不是 HAP 批评了 R&R 2009）。', sign: '无效力传递', counter: '把二者混为一谈会得出错误的“R&R 被推翻”。' }, { dx: 10 })
            ] },
          { type: 'table', title: 'Reinhart–Rogoff 2009 的跨国平均（NBER WP 14656，据摘要确认）', head: ['变量', '严重金融危机后的平均变动', '持续时间'], rows: [
            ['实际房价', '约 −35%', '约 6 年'], ['股价', '约 −55%', '约 3.5 年'], ['失业率', '约 +7 个百分点', '4 年以上'], ['产出', '下降超过 9%', '产出下降期短于失业'], ['政府实际债务', '约 +86%', '主要由税收崩溃驱动，而非救助成本']],
            note: '来源：https://www.nber.org/papers/w14656。均为少数严重案例的平均，样本与危机定义由作者选择。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解：用“90% 债务”论文的错误来否定“危机后复苏”的结论', paragraphs: ['两篇论文关于不同问题、用不同数据。HAP 的批评（编码错误、选择性排除、非常规加权）针对“债务—增长”那篇；“危机后复苏”那篇受到的是样本选择与“深度 vs 速度”的批评（Bordo–Haubrich）。二者不能互相背书，也不能互相否定。'] },
          { type: 'callout', tone: 'note', title: '关系 R24（经验，有争议）：危机 → 产出长期低于趋势', paragraphs: ['可能的机制：信贷破坏、劳动力滞后、不确定性。若危机伴随深度衰退，之后也可能出现更快反弹（Bordo–Haubrich）。Jordà–Schularick–Taylor 关于信贷繁荣与衰退深度的结论本课未验证，不引用。'] }
        ] },

      /* ============ 11. limits ============ */
      { id: 'limits', title: '误解、反例与模型解释不了的事', lead: '把最容易混淆的几点收在一起，并诚实标出模型的边界。',
        blocks: [
          { type: 'table', head: ['常见说法', '更准确的说法'], rows: [
            ['“TARP 花掉 7000 亿美元。”', '授权 7000 亿，后削减至 4750 亿，累计拨付约 4435 亿，生命周期成本约 311 亿（GAO-24-107033，截至 2023-09-30）。授权额 ≠ 拨付额 ≠ 成本。'],
            ['“降低政策利率就能自动降低企业借款成本。”', 'x 上升时抵消（式 4）。'],
            ['“降低杠杆总是更安全。”', '对个体是，对加总不是：同时去杠杆压低价格。'],
            ['“挤兑只发生在银行存款上。”', '2007–09 的主战场是批发/影子银行渠道。'],
            ['“流动性问题 = 偿付能力问题。”', '两者在挤兑中会互相转换，难以彻底区分。'],
            ['“金融危机后复苏一定更慢。”', '有争议；R&R 平均值依赖样本；不可套用“90% 债务”论文的争议。']] },
          { type: 'callout', tone: 'counter', title: '模型解释不了的', paragraphs: ['危机的触发时点（为何 2007–08 而非更早）；信念如何在多重均衡之间跳转（Diamond–Dybvig 型模型不预测时点）；评级机构与激励问题（需要行为/制度分析）；全球联动与美元融资（见 08.3）；政策效果的反事实（无法观察没有 TARP/QE 的世界）。'] },
          { type: 'callout', tone: 'note', title: '本课刻意推迟的内容', paragraphs: ['风险溢价/信贷周期的基本机制与金融加速器 → 02.4；IS-LM 的完整推导 → 02.3；银行货币创造与准备金体系 → 08.1；国债市场与金融抑制 → 08.2；全球美元流动性与央行互换线 → 08.3；财政乘数的实证大小与债务动态 → 02.1、07.2；货币政策的极限（负利率、前瞻指引）→ 07.3；汇率危机与资本流动骤停 → 06.2、06.5；资产定价与泡沫的一般理论 → 05.2。'] },
          linkRow('点击进入（尚未写成的课程会显示占位页）：', [['02.4', '风险溢价、金融加速器'], ['02.3', 'IS-LM'], ['08.1', '银行货币创造'], ['08.2', '国债市场与金融抑制'], ['08.3', '全球美元流动性'], ['02.1', '商品市场与乘数'], ['07.2', '财政与债务动态'], ['07.3', '货币政策的极限'], ['06.2', '全球资本流动'], ['06.5', '汇率制度与三元悖论'], ['05.2', '资产定价'], ['03.1', '劳动力市场'], ['03.2', '菲利普斯曲线'], ['03.3', '预期与供给冲击']])
        ] }
    ],

    quiz: [
      { q: '某银行资产 200，权益 10。资产价值下跌多少百分比使权益恰好归零？（填负数，单位 %）', answer: -5, tol: 0.01, unit: '%', why: 'λ = 200/10 = 20，g* = −1/λ = −5%（损失 10）。由 ΔE = gA，令 E + ΔE = 0。', section: 'leverage', type: '计算' },
      { q: '同一银行（资产 200，权益 10）资产下跌 2%，权益变动百分比是多少？', answer: -40, tol: 0.01, unit: '%', why: '损失 4，权益由 10 降到 6，变动 −40% = g·λ = −2% × 20。', section: 'leverage', type: '计算' },
      { q: '（示意）目标杠杆 λ* = 15。A = 150，E = 10，D = 140。资产损失 3。需要卖出多少资产还债才能回到 15 倍？', answer: 42, tol: 0.01, why: 'A′ = 147，E′ = 7，目标资产 = 15×7 = 105，卖出 147 − 105 = 42，还债后 D = 98，检验 105 − 98 = 7 ✓。也等于 (λ*−1)·L = 14×3。', section: 'spiral', type: '计算' },
      { q: '一家银行主要靠隔夜回购融资，抵押品是复杂的 CDO。为什么它即使“实际没亏”也可能被挤兑？', options: ['因为央行会强制要求它提前还款', '因为债权人无法判断其偿付能力，提高 haircut 或拒绝展期；抵押品价值又取决于别人是否抛售，从而自我实现', '因为证券化一定会使资产价值归零', '因为批发债权人受存款保险保护，所以会有道德风险'], answer: 1, why: '不透明使债权人无法区分好坏机构（R5）；短期批发融资可随时撤离（R6），haircut 上升使可借额下降（R7）；与 Diamond–Dybvig 同属“预期别人撤，自己也撤”的自我实现逻辑。', section: 'runs', type: '情景' },
      { q: '在零下限下，风险溢价 x 由 1 升到 5（r̄ = 4%，b = 1.5，示意）。央行把政策利率保持在 0，产出缺口是多少？（填数值，单位 %）', answer: -1.5, tol: 0.01, unit: '%', why: '缺口 = b·(r̄ − i − x) = 1.5×(4 − 0 − 5) = −1.5。若没有下限，需要 i = r̄ − x = −1% 才能回到 0，而它做不到。', section: 'transmission', type: '计算' },
      { q: 'Diamond–Dybvig 示意：ℓ = 0.8，c₁ = 1，100 位存款人全部在 t=1 取款。最后有多少人拿不到钱？', answer: 20, tol: 0.01, why: '清算全部 100 单位只得 100×0.8 = 80，只够 80 人各得 1，最后 20 人得 0。', section: 'runs', type: '计算' },
      { q: '同一示意参数（ℓ=0.8, R=1.5, c₁=1），25% 的人必须提前取款、无人挤兑时，每位耐心者在 t=2 得到多少？', answer: 1.375, tol: 0.005, why: '清算 25/0.8 = 31.25，剩 68.75，增值 ×1.5 = 103.125，平分给 75 人：1.375 > 1，所以等待最优。', section: 'runs', type: '计算' },
      { q: '最后贷款人（LOLR）与资本注入各自主要解决什么问题？', options: ['LOLR 解决流动性（缺现金但有偿付能力）；资本注入提高权益，解决偿付能力与信贷供给', 'LOLR 提高权益，资本注入提供短期现金', '二者完全等价，没有区别', 'LOLR 解决偿付能力；资本注入只解决流动性'], answer: 0, why: '流动性与偿付能力在挤兑中难以彻底区分，所以二者常同时使用；但它们切断链条的不同环节（R15 vs R16）。', section: 'policy', type: '概念' },
      { q: '监管把资本比率要求从 4% 提高到 8%（资产 100，权益 4）。若银行选择增发权益且所得全部留作资产，需要增发多少？（保留两位小数）', answer: 4.35, tol: 0.02, why: '(4 + x)/(100 + x) = 0.08 ⇒ x = 4/0.92 ≈ 4.35。若改为缩表，则资产需降到 4/0.08 = 50，信贷减少一半。', section: 'regulation', type: '计算' },
      { q: '银行持有本国主权债，B_g/E_b = 3。主权债价格下跌 10%，银行权益变动多少？（填负数，单位 %）', answer: -30, tol: 0.01, unit: '%', why: 'ΔE_b/E_b = −(B_g/E_b)×跌幅 = −3 × 10% = −30%。在负债不变、只有主权债被重估的记账下，这是恒等式；债价为何下跌、银行持有多少是行为与市场结果。这是厄运循环“主权 → 银行”方向的记账部分。', section: 'doom', type: '计算' },
      { q: '看到 3 个月 LIBOR–OIS 利差在 2008-10 中旬升到约 360bp，随后在约三个月内回落到 100bp 以下。最稳妥的解读是？', options: ['利差回落完全由 QE 一项政策造成', '它反映银行间信用/流动性风险溢价的飙升与回落；回落与政策便利、担保、流动性注入相关，但因果归因有争议，而且 LIBOR 作为指标本身有测量争议', '利差回落证明危机已经结束，不会再有反复', '利差是实际产出的直接度量'], answer: 1, why: '数字（约 360–370bp、100bp 以下）取自 Fed/BoE 摘要；归因需要反事实，无法证实单一政策的贡献。', section: 'case', type: '情景' },
      { q: '（读图：上面“政策利率降到近零，风险溢价却飙升”的 FRED 图）读出图上 2008 年底联邦基金利率与 BAA10Y 各自的水平，并与 2007 年中的 BAA10Y 比较。最稳妥的读法是？', options: ['政策利率已近零，但借款人面对的信用溢价大幅上升，说明降息没有把借款成本压下来（与 R14 相容）；该利差只是 x 的粗略代理，不能单凭图识别因果', '利差上升证明降息造成了信用紧缩', '政策利率为 0 说明借款成本也接近 0', 'BAA10Y 就是 02.4 中的风险溢价 x，二者完全相等'], answer: 0, why: '图上 FEDFUNDS 在 2008 年底已在 0.2% 以下，BAA10Y 月均峰值 6.01（2008-12），2007-06 为 1.59（相差约 4.4pp）。它与“降息被 x 上升抵消”相容，但 BAA10Y 还含国债收益率避险下行等成分，时间序列也不能识别因果。', section: 'case', type: '图表解读' },
      { q: '（读图：上面的 FRED 失业率与 GDP 图，读标注的点）从 NBER 衰退的峰值月 2007-12 到失业率峰值，失业率上升了多少个百分点？（填数值）', answer: 5, tol: 0.01, unit: 'pp', why: '10.0 − 5.0 = 5.0 个百分点。注意峰值（2009-10）出现在 NBER 谷底（2009-06）之后：失业率是滞后指标。', section: 'case', type: '图表解读' },
      { q: '为什么不能用“Growth in a Time of Debt”的错误来否定“The Aftermath of Financial Crises”的结论？', options: ['因为后一篇论文从未被任何人批评', '因为两篇论文关于不同问题、用不同数据；HAP 的批评针对前者的编码与加权，而后者受到的是样本选择与“深度 vs 速度”的批评（Bordo–Haubrich）', '因为两篇论文是同一篇', '因为 HAP 已被证明是错的'], answer: 1, why: '两篇不同的论文，批评不能互相转移。危机后复苏的结论是否成立是有争议的，而不是被某一篇批评推翻。', section: 'aftermath', type: '概念' },
      { q: '解释厄运循环的两个方向，并选出一个会削弱它的制度安排。', options: ['银行→主权（救助与税收下降）、主权→银行（持有主权债与融资成本）；银行联盟、央行对主权债的兜底、限制本国主权债集中度', '只有银行→主权一个方向；提高政策利率可削弱它', '主权→银行是恒等式，银行→主权不存在', '二者无关；削弱它只需增加银行杠杆'], answer: 0, why: '两方向形成闭环；制度安排针对切断救助与持债的联系。具体的欧元区政策与日期本课未验证，仅作定性。', section: 'doom', type: '概念' }
    ],
    sources: [
      { label: 'Federal Reserve History: The Great Recession and its aftermath', url: 'https://www.federalreservehistory.org/essays/great-recession-and-its-aftermath', note: '已抓取（访问日期 2026-12-05）：NBER 衰退日期、GDP −4.3%（2013 版本）、失业率；联邦基金仅确认“2008 年底前降至 0–0.25%”' },
      { label: 'Federal Reserve History: Support for Specific Institutions', url: 'https://www.federalreservehistory.org/essays/support-for-specific-institutions', note: '已抓取：Bear Stearns 2008-03-13/14、Lehman 2008-09-15、AIG 2008-09-16、一只“著名货币基金”9-16 无法按 1 美元赎回（页面未点名 Reserve Primary Fund，也无 7.85 亿美元、占比或 SEC 令）' },
      { label: 'SEC LR-21025: Reserve Management Co. / Primary Fund', url: 'https://www.sec.gov/enforcement-litigation/litigation-releases/lr-21025', note: '已抓取：持有 Lehman 发行的证券 7.85 亿美元；2008-09-16 净值跌破 1 美元；该页不给占资产比例' },
      { label: 'SEC: Reserve Fund / money market fund FAQ', url: 'https://www.sec.gov/divisions/investment/guidance/reservefundmmffaq.htm', note: '已抓取：2008-09-22 SEC 发出临时令，允许 Primary Fund 与 U.S. Government Fund 暂停赎回（IC-28386，https://www.sec.gov/rules/ic/2008/ic-28386.pdf：文档标题与日期已确认，正文未能解析，生效日期未核实）' },
      { label: 'Federal Reserve: Bear Stearns, JPMorgan Chase, and Maiden Lane LLC', url: 'https://www.federalreserve.gov/newsevents/reform_bearstearns.htm', note: '已抓取：3-13、3-14、3-16、3-17；13(3)；过渡贷款 129 亿美元，3-17 全额偿还' },
      { label: 'Bernanke, 2009-08-21 speech (Jackson Hole)', url: 'https://www.federalreserve.gov/newsevents/speech/bernanke20090821a.htm', note: '已抓取：Lehman 可用担保品远低于足以担保一笔足够大 Fed 贷款的数额（Fed 对 Lehman 的立场）' },
      { label: 'NBER WP 22410: Ball, The Fed and Lehman Brothers: Introduction and Summary (2016)', url: 'https://www.nber.org/papers/w22410', note: '已抓取摘要：反驳“缺乏法定权限”是 Fed 未救助的原因，并认为 Fed 有权救助' },
      { label: 'NBER WP 14656: Reinhart & Rogoff, The Aftermath of Financial Crises', url: 'https://www.nber.org/papers/w14656', note: '已抓取摘要' },
      { label: 'NBER WP 18194: Bordo & Haubrich', url: 'https://www.nber.org/papers/w18194', note: '摘要经搜索确认' },
      { label: 'NBER WP 15223: Gorton & Metrick, Securitized Banking and the Run on Repo', url: 'https://www.nber.org/papers/w15223', note: '摘要经搜索确认（JFE 2012）' },
      { label: 'Herndon, Ash, Pollin: critique of Reinhart–Rogoff (PERI)', url: 'https://peri.umass.edu/publication/does-high-public-debt-consistently-stifle-economic-growth-a-critique-of-reinhart-and-rogoff/', note: '针对“债务—增长”论文；摘要经搜索确认。期刊信息经 RePEc 核对：https://econpapers.repec.org/RePEc:oup:cambje:v:38:y:2014:i:2:p:257-279.' },
      { label: 'Federal Reserve: SCAP Overview of Results, 2009-05-07 (PDF)', url: 'https://www.federalreserve.gov/newsevents/pressreleases/files/bcreg20090507a1.pdf', note: '1850/1100/750/约 6000 亿美元（599.2）均出自此 PDF；对应新闻稿（bcreg20090507a.htm）只给出 19 家' },
      { label: 'GAO-24-107033: TARP', url: 'https://www.gao.gov/products/gao-24-107033', note: '已抓取：EESA 2008-10 授权 7000 亿；Dodd-Frank 削减至 4750 亿；截至 2023-09-30 累计拨付 443.5bn；生命周期成本 31.1bn' },
      { label: 'FCIC conclusions', url: 'https://fcic.law.stanford.edu/report/conclusions', note: '本机无法打开；“可避免”与对 Bear/Lehman 处理不一致两点经二手来源确认；回购、杠杆等论述未核验，页面不引用' },
      { label: 'BLS Spotlight: The Recession of 2007–2009', url: 'https://www.bls.gov/spotlight/2012/recession', note: '摘要经搜索确认' },
      { label: 'FRED: TEDRATE', url: 'https://fred.stlouisfed.org/series/TEDRATE', note: '仅确认定义与 2022-01-31 停更；不引用峰值' },
      { label: 'Fed Bulletin 2009 (bank profitability), Figure 2: LIBOR–OIS spread', url: 'https://www.federalreserve.gov/pubs/bulletin/2009/articles/bankprofit/dlink/fig02.htm', note: '已抓取：峰值约 360bp（2008 年 10 月中旬），2009 年 1 月第一周降到 100bp 以下；其他来源（St. Louis Fed、BoE）给出 365–370bp，仅为二手确认' },
      { label: 'FRED: UNRATE, FEDFUNDS, DFF, BAA10Y, GDPC1, USREC', url: 'https://fred.stlouisfed.org/series/UNRATE', note: '下载于 2026-12-05（fredgraph.csv）：UNRATE（BLS）、FEDFUNDS/DFF（Board of Governors）、BAA10Y（Moody’s/H.15）、GDPC1（BEA）、USREC（NBER）。系列页：/series/FEDFUNDS、/series/DFF、/series/BAA10Y、/series/GDPC1、/series/USREC。GDPC1 为现行修订版' }
    ],
    related: [{ id: '02.3', why: 'IS-LM 的完整推导' }, { id: '02.4', why: '风险溢价与信用周期' }, { id: '07.3', why: '货币政策的极限' }, { id: '08.3', why: '全球美元流动性' }, { id: '08.1', why: '银行货币创造与准备金' }, { id: '08.2', why: '国债市场与金融抑制' }, { id: '07.2', why: '财政与债务动态' }, { id: '06.2', why: '全球资本流动' }, { id: '06.5', why: '汇率制度与资本骤停' }, { id: '02.1', why: '乘数与财富效应' }, { id: '05.2', why: '资产定价与泡沫' }, { id: '03.1', why: '失业与劳动力市场' }]
  });
})();
