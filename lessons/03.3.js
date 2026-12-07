/* Lesson 03.3 — Expectations and supply shocks. Source of truth: docs/lessons/03.3-knowledge.md */
(function () {
const LESSON_TITLES = { '03.1': '劳动力市场', '03.2': '菲利普斯曲线', '03.4': 'IS-LM-PC 模型', '05.1': '收益率曲线', '05.4': '预期与政策', '07.1': '规则与可信度', '07.3': '货币政策的局限' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });
const T62A = [["1972","5.60","3.41","3.56","100","7.24","+3.83","4.43","—"],["1973","4.86","8.94","3.87","102","6.25","−2.69","8.73","—"],["1974","5.64","12.10","10.37","247","8.24","−3.86","10.50","—"],["1975","8.47","7.13","11.16","243","5.87","−1.26","5.82","—"],["1976","7.70","5.04","12.65","261","7.39","+2.36","5.04","—"],["1977","7.05","6.68","14.30","277","7.27","+0.59","5.54","—"],["1978","6.07","8.99","14.85","267","8.73","−0.25","7.93","6.87"],["1979","5.85","13.25","22.40","362","7.54","−5.71","11.19","9.47"],["1980","7.175","12.35","37.38","533","8.69","−3.66","13.36","9.33"],["1981","7.62","8.91","36.67","474","7.15","−1.76","16.38","7.21"],["1982","9.71","3.83","33.64","409","4.84","+1.02","12.26","4.54"],["1983","9.60","3.79","30.39","358","4.00","+0.21","9.09","3.16"]];
const T62B = [["2019","3.68","2.32","1.54","56.98","100","3.20","+0.88","2.16","2.61"],["2020","8.10","1.32","1.51","39.23","68","5.49","+4.17","0.38","2.67"],["2021","5.35","7.17","5.08","67.99","113","6.36","−0.82","0.08","4.17"],["2022","3.65","6.40","5.07","94.79","145","5.46","−0.95","1.68","5.02"],["2023","3.625","3.32","3.23","77.64","114","4.43","+1.11","5.02","3.82"],["2024","4.025","2.87","2.90","76.55","109","4.04","+1.17","5.14","2.90"],["2025","4.264","2.65","2.87","65.46","91","3.82","+1.16","4.21","4.83"]];
const T63A = [["2019-03","2.5","1.62","1.82","1.91","2.01","1.69"],["2019-06","2.7","1.66","1.55","1.70","1.85","1.64"],["2019-09","2.8","1.63","1.39","1.59","1.78","1.56"],["2019-12","2.3","1.54","1.62","1.72","1.81","1.71"],["2020-03","2.2","1.53","0.67","0.99","1.30","1.27"],["2020-06","3.0","0.97","1.01","1.27","1.53","1.23"],["2020-09","2.6","1.48","1.53","1.66","1.78","1.35"],["2020-12","2.5","1.51","1.87","1.92","1.97","1.42"],["2021-03","3.1","2.13","2.50","2.28","2.05","1.50"],["2021-06","4.2","3.78","2.46","2.34","2.22","1.60"],["2021-09","4.6","3.93","2.50","2.34","2.19","1.64"],["2021-12","4.8","5.08","2.75","2.46","2.17","1.76"],["2022-03","5.4","5.56","3.41","2.85","2.28","1.95"],["2022-06","5.3","5.30","2.89","2.62","2.34","2.40"],["2022-09","4.7","5.64","2.45","2.38","2.31","2.37"],["2022-12","4.3","5.07","2.32","2.26","2.20","2.22"],["2023-03","3.6","4.86","2.38","2.30","2.23","2.26"],["2023-06","3.3","4.44","2.14","2.20","2.26","1.75"],["2023-09","3.2","3.74","2.25","2.34","2.43","2.22"],["2023-12","3.1","3.23","2.13","2.18","2.24","2.28"],["2024-03","2.9","3.15","2.38","2.31","2.24","2.22"],["2024-06","3.0","2.78","2.21","2.26","2.30","2.37"],["2024-09","2.7","2.84","1.97","2.11","2.25","2.12"],["2024-12","2.8","2.90","2.36","2.30","2.24","2.32"],["2025-03","5.0","2.56","2.53","2.33","2.14","2.30"],["2025-06","5.0","2.83","2.33","2.30","2.27","2.35"],["2025-09","4.7","2.82","2.43","2.37","2.32","2.30"],["2025-12","4.2","2.87","2.28","2.24","2.21","2.35"],["2026-03","3.8","3.11","2.56","2.34","2.12","2.19"],["2026-06","4.6","3.04","2.37","2.29","2.22","2.47"],["2026-09","4.6","3.14","2.36","2.35","2.34","2.58"]];
const T8286 = [["1982-01","8.26","6.20","5.1"],["1982-12","3.83","4.86","3.7"],["1983-12","3.79","5.09","3.5"],["1984-12","4.04","5.03","3.3"],["1985-12","3.79","4.37","3.5"],["1986-12","1.19","3.48","3.0"]];

const num = s => parseFloat(String(s).replace('−', '-').replace('+', ''));
const ym = s => { const p = s.split('-').map(Number); return p[0] + (p[1] - 1) / 12; };
const YF = v => String(Math.round(v));
/* 图表标签避让：把一组“右端标签”按像素位置排开（几何与 atlas.js 的 chart 一致：M={l:62,r:22,t:20,b:52}）。返回 {id: labelDy}。 */
const spread = (items, H, y0, y1, gap) => {
  gap = gap || 17; const top = 20 + 14, bot = H - 52 - 6;
  const Y = v => H - 52 - (Math.min(Math.max(v, y0), y1) - y0) / (y1 - y0) * (H - 72);
  const arr = items.map(it => ({ id: it.id, y0: Y(it.v), y: Y(it.v) + (it.pref || 0) })).sort((a, b) => a.y - b.y);
  arr.forEach((a, i) => { if (a.y < top) a.y = top; if (i && a.y < arr[i - 1].y + gap) a.y = arr[i - 1].y + gap; });
  for (let i = arr.length - 1; i >= 0; i--) { const lim = i === arr.length - 1 ? bot : arr[i + 1].y - gap; if (arr[i].y > lim) arr[i].y = lim; }
  const out = {}; arr.forEach(a => { out[a.id] = a.y - a.y0; }); return out;
};

const D86 = spread([{ id: 'cpi', v: num(T8286[5][1]), pref: 14 }, { id: 'e10', v: num(T8286[5][2]), pref: -16 }, { id: 'mich', v: num(T8286[5][3]), pref: 16 }], 400, 0, 9, 19);

Atlas.register({
  id: '03.3',
  gloss: {
      SR: ['Sacrifice ratio', '牺牲比率', '使通胀永久下降 1 个百分点所累计损失的产出。03.2 中 SR = 1/(αγ)；本课推广为 SR(θ) = θ/(αγ)。'],
      MICH: ['University of Michigan: Inflation Expectation (FRED series MICH)', 'Michigan 通胀预期（FRED 序列 MICH）', 'Michigan 家庭对未来 12 个月价格变化的预期，中位数，月度，未季调。'],
      T5YIE: ['5-Year Breakeven Inflation Rate (FRED T5YIE)', '5 年盈亏平衡通胀率', '5 年名义国债收益率减 5 年 TIPS 收益率（DGS5 − DFII5），日度。'],
      T10YIE: ['10-Year Breakeven Inflation Rate (FRED T10YIE)', '10 年盈亏平衡通胀率', '10 年名义国债收益率减 10 年 TIPS 收益率，日度。'],
      T5YIFR: ['5-Year, 5-Year Forward Inflation Expectation Rate (FRED T5YIFR)', '5 年后 5 年远期通胀预期率', '从 5 年后开始的 5 年期平均预期通胀（含溢价），由 5 年与 10 年收益率导出，日度。'],
      '5y5y': ['5-year, 5-year forward inflation expectation rate', '5 年后 5 年远期通胀预期率', '从 5 年后开始的 5 年期平均预期通胀；含风险溢价，不是 5 年后的点预测。'],
      EXPINF10YR: ['10-Year Expected Inflation (Cleveland Fed, FRED EXPINF10YR)', 'Cleveland Fed 10 年预期通胀', 'Cleveland Fed 模型估计的 10 年预期通胀，月度；是模型输出，不是调查值。'],
      EXPINF1YR: ['1-Year Expected Inflation (Cleveland Fed, FRED EXPINF1YR)', 'Cleveland Fed 1 年预期通胀', 'Cleveland Fed 模型估计的 1 年预期通胀，月度。'],
      BEI: ['Breakeven inflation rate', '盈亏平衡通胀率', '同期限名义国债收益率减通胀保值国债（TIPS）收益率；含通胀风险溢价与流动性溢价，不等于纯预期。'],
      IRP: ['Inflation risk premium', '通胀风险溢价', '投资者持有名义债为承担通胀不确定性而要求的补偿；不可直接观测。'],
      LP: ['Liquidity premium (TIPS)', '（TIPS）流动性溢价', 'TIPS 相对名义债较低流动性所需的额外收益，使 BEI 偏低；不可直接观测。'],
      TIPS: ['Treasury Inflation-Protected Securities', '通胀保值国债', '本金随 CPI 调整的美国国债；其收益率扣除通胀补偿后近似实际利率。'],
      DGS5: ['Market Yield on U.S. Treasury Securities at 5-Year Constant Maturity (FRED DGS5)', '5 年期美国国债固定期限收益率', '名义国债收益率，日度。'],
      DFII5: ['Market Yield on U.S. Treasury Securities at 5-Year Constant Maturity, Inflation-Indexed (FRED DFII5)', '5 年期通胀保值国债固定期限收益率', 'TIPS 收益率，日度。'],
      AHE: ['Average hourly earnings', '平均小时工资', '本课指 FRED AHETPI（私营生产和非监督雇员）；不是总劳动成本，有构成效应。'],
      AHETPI: ['Average Hourly Earnings of Production and Nonsupervisory Employees, Total Private (FRED AHETPI)', '私营生产与非监督雇员平均小时工资', '美元/小时，季调，BLS 来源。'],
      CES0500000008: ['BLS series ID CES0500000008', 'BLS 序列编号 CES0500000008', 'FRED AHETPI 对应的 BLS 来源序列编号。'],
      WTISPLC: ['Spot Crude Oil Price: West Texas Intermediate (WTI) (FRED WTISPLC)', 'WTI 现货原油价格（拼接序列）', '拼接序列（St. Louis Fed）：1946-01 至 2013-07 用 OILPRICE，2013-08 起用 MCOILWTICO；月度，未季调。'],
      OILPRICE: ['Spot Oil Price: West Texas Intermediate (DISCONTINUED) (FRED OILPRICE)', 'WTI 现货油价（已停更，来源 Dow Jones/WSJ）', 'WTISPLC 在 2013-07 以前使用的序列；1982 年前的数值为公告价。'],
      MCOILWTICO: ['Crude Oil Prices: West Texas Intermediate (WTI) - Cushing, Oklahoma (FRED MCOILWTICO)', 'WTI 原油价格（Cushing，来源 EIA）', 'WTISPLC 自 2013-08 起使用的序列。'],
      WTI: ['West Texas Intermediate', '西得克萨斯中质原油', '美国原油价格基准之一。'],
      OAPEC: ['Organization of Arab Petroleum Exporting Countries', '阿拉伯石油输出国组织', '1973-10-19 起实施石油禁运（据 Fed History）。'],
      JEEA: ['Journal of the European Economic Association', '欧洲经济学会杂志', 'Blanchard–Riggi 论文后来发表的期刊（据 NBER 页面）。'],
      VAR: ['Vector autoregression', '向量自回归', '同时描述多个时间序列相互动态关系的统计模型；Blanchard–Riggi 用其脉冲响应来匹配模型。'],
      'λ': ['λ (two meanings in this lesson)', 'λ（本课两处含义）', '第 2 节：误差修正速度（每期弥补上期预测误差的比例）；第 7 节：央行损失函数中失业缺口的相对权重。以所在节为准。'],
      'θ': ['θ (backward-looking weight)', 'θ（后顾权重）', '预期对上一期通胀的权重，θ∈[0,1]；示意参数，不是估计值，也不是可信度的结构模型。']
    }
,
  summary: '03.2 把预期当作“简单规则”。这一课打开这个黑箱：预期有哪三种形成方式、怎样被度量（以及度量的陷阱）；再把供给冲击（油价）放进菲利普斯曲线，推出为什么同样的冲击在不同预期体制下后果完全不同（工资–价格螺旋乘数），最后看央行在供给冲击下为何面临真正的两难，并对比 1973–83 与 2021–25 两段美国数据。',
  objectives: [
    '区分适应性（后顾）、锚定与理性（前瞻）三种预期形成方式，并写成可计算的规则',
    '读懂 Bernanke 对“锚定”的操作性定义，并用盈亏平衡、5y5y 与调查数据做描述性检验，知道每种度量含什么、不能推出什么',
    '从加成定价推出油价冲击等价于有效加成率上升，说清实际工资诉求缺口的三种闭合方式',
    '推导并数值验证工资–价格螺旋乘数 π* = π̄ + g/(1−θ)，用模拟器比较不同预期体制下的同一冲击',
    '用二次损失函数推出央行面对供给冲击的最优失业缺口，解释“神圣巧合”为何失效，以及反通胀成本为何随预期体制缩放',
    '对比 1973–83 与 2019–25 的美国数据，区分文献已证实的内容与本课不下断言的内容'
  ],
  prerequisites: ['01.3', '02.2', '03.1', '03.2'],
  blanchard: 'Blanchard《Macroeconomics》8e 讲授的 Phillips 曲线、预期、供给冲击（油价）与政策权衡一类主题（本课未查阅原文，章节号未核实，故不写章节号；本课新增的推导是按标准教材做法自行写出，损失函数与 θ 参数化是标准建模手法或示意，不归给 Blanchard）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：供给冲击、预期与央行的反馈系统', lead: '一次油价冲击先抬高成本和价格、压低实际工资；工人想把实际工资要回来，于是出现一个“诉求缺口”。这个缺口会不会变成持续的通胀，取决于预期怎样形成、央行怎样反应——这就是本课的全部内容。供给冲击使通胀与失业同向上升的组合叫“滞胀”（stagflation），见第 4 节。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看图：顶部的按钮在两个视图间切换。“传导链”视图看冲击如何一步步变成缺口与通胀；“反馈”视图看通胀如何回头改变预期、工资与成本，形成螺旋或去锚定。点击任何方框或箭头读解释；方框可跳到对应章节。',
          '本课沿用 03.2 的记号：π 通胀、π^e 预期通胀、π̄ 目标（或锚）、u_n 自然失业率、α 工资对失业的敏感度、μ 加成率、z 工资压力。新增：c_o 单位产出的进口投入（油）成本，g 实际工资诉求缺口，θ 预期对过去通胀的权重（示意参数），x=u−u_n 失业缺口。（03.4 把工资对失业的敏感度记作 α_w，与本课的 α 同指一件事的不同记号，此处不改。）',
          '刻意不展开（本课只把它们当作已知）：u 与 u_n 的偏离是如何由 IS-LM 推出来的、完整的 IS-LM-PC 动态 → 03.4；泰勒规则与可信度的博弈论基础 → 07.1；期限结构与期限溢价 → 05.1、05.4；零下限与非常规政策 → 07.3；油价经汇率传导的开放经济部分 → 06 组；油价对潜在产出的完整效应 → 03.4（定性）、04.3（生产率）。'] },
        jump('刻意不展开的内容，点击跳转：', ['03.4', '07.1', '05.1', '05.4', '07.3']),
        { type: 'diagram', title: '本课系统总览', question: '供给冲击到通胀有几条路？通胀怎样回头放大自己？央行的两种手段（压低失业缺口 x 与恢复锚定）各作用在图中哪里？',
          w: 900, h: 480, fontSize: 15,
          layers: [
            { id: 'chain', label: '传导链：冲击 → 价格 → 缺口', hint: '传导链视图：油价冲击进入成本与价格，压低实际工资，造成诉求缺口 g；缺口推高通胀，央行通过失业缺口 x 让缺口闭合。' },
            { id: 'fb', label: '反馈：预期 · 螺旋 · 去锚定', hint: '反馈视图：通胀抬高预期，预期抬高工资，工资抬高成本与价格（螺旋）；持续偏离还会使长期预期去锚定，央行可信的反通胀则能恢复锚定。θ 是简化代理，不是估计值。' }
          ],
          nodes: [
            { id: 'oil', x: 95, y: 90, w: 150, label: '供给冲击', sub: '油价 · 加成率 · 生产率', kind: 'shock', layers: ['chain'], goto: 'supply', info: { what: '不经过总需求或失业缺口、直接改变成本或可行实际工资的外生冲击。本课主线是进口投入（油）价格；加成率 μ、工资压力 z、生产率 A 的变动同类。', formula: 'p_o ↑ ⇒ c_o ↑', example: '1973–74：Fed History 记载油价由每桶约 2.90 美元升到 1974 年 1 月的 11.65 美元。', counter: '若油价上涨是全球需求拉动的，则不是供给冲击——判据是传导渠道（不经 u），不是冲击发生在哪个部门。' } },
            { id: 'cost', x: 300, y: 90, w: 170, label: '单位成本与价格 P', kind: 'var', layers: ['chain', 'fb'], goto: 'supply', info: { what: '企业在单位成本（工资成本 + 进口投入成本）之上加成定价。油价或工资上升都推高 P。', formula: 'P = (1+μ)(W/A + c_o)', assumption: '成本加成、μ 暂时固定；A 标准化为 1 时回到 03.2 的价格设定加上 c_o。', counter: '企业压缩加成（μ↓）时传导弱；c_o 占比很小时传导也小。' } },
            { id: 'pi', x: 520, y: 90, w: 140, label: '通胀 π', kind: 'outcome', layers: ['chain', 'fb'], goto: 'supply', info: { what: '价格水平的变化率。线性近似下，通胀与预期之差等于诉求缺口。', formula: 'π − π^e ≈ g = (μ_eff + z) − αu', assumption: '线性化；各项都较小。', counter: '头条通胀含能源的直接项，不能全部归因于缺口。' } },
            { id: 'anch', x: 735, y: 90, w: 140, label: '长期预期 / 锚', sub: 'θ：去锚定程度', kind: 'var', layers: ['fb'], goto: 'measure', info: { what: '工资与价格设定者对远期通胀的信念，以及它对新到数据的敏感度。Bernanke（2007）：“锚定”指相对不受新到数据影响。本课用 θ 作简化代理：θ 越大越去锚定。', formula: 'π^e = θπ_{t−1} + (1−θ)π̄', assumption: 'θ 是示意参数，不是估计值；实际中随可信度变化。', counter: '长期预期不可观测，只能用调查、市场价差或模型代理，三者各有偏差。' } },
            { id: 'un', x: 95, y: 240, w: 150, label: '有效自然失业率', sub: 'u_n,eff = (μ_eff+z)/α', kind: 'var', layers: ['chain'], goto: 'supply', info: { what: '模型内：冲击后“工资要求与价格设定相容”的失业率。μ_eff 上升则 u_n,eff 上升。', formula: 'u_n,eff = (μ_eff + z)/α', sign: 'μ_eff ↑ → u_n,eff ↑', assumption: '线性；u_n 不可观测，估计滞后且会修订。', counter: '短期冲击在数据上难与 u_n 变化区分；不要把 u_n 当作可观测量。' } },
            { id: 'rw', x: 300, y: 240, w: 170, label: '可行实际工资 W/P', sub: '= 1/(1+μ_eff)', kind: 'var', layers: ['chain'], goto: 'supply', info: { what: '价格设定者在当前成本结构下允许的实际工资。油价使 μ_eff 上升，可行实际工资下降。', formula: 'W/P = 1/(1+μ_eff)，(1+μ_eff) ≡ (1+μ)(1+c_o/W)', sign: 'μ_eff ↑ → W/P ↓', assumption: '恒等式（在上述成本结构下）。', counter: '若进口价格被汇率变化抵消，则 c_o 变动更小（06 组）。' } },
            { id: 'gap', x: 520, y: 240, w: 170, label: '诉求缺口 g', sub: '目标实际工资 − 可行', kind: 'var', layers: ['chain'], goto: 'supply', info: { what: '工资设定者想要的实际工资与价格设定者允许的实际工资之差。冲击前恰好相容（u=u_n）时，冲击后 g>0。', formula: 'g = (μ_eff + z) − αu', sign: '可行实际工资 ↓ → g ↑；u ↑ → g ↓', horizon: '数季', assumption: '03.2 的工资与价格设定方程（线性化）。', counter: '若工人接受较低实际工资（z↓、指数化消失），缺口自行闭合。' } },
            { id: 'x', x: 520, y: 390, w: 150, label: '失业缺口 x', sub: 'x = u − u_n', kind: 'var', layers: ['chain'], goto: 'tradeoff', info: { what: '实际失业率与自然失业率之差。央行能让它偏离零，但只在模型内；怎样偏离（IS-LM）→ 03.4。', formula: 'x = u − u_n', counter: 'u_n 不可观测，x 的符号有时都有争议。' } },
            { id: 'cb', x: 735, y: 390, w: 140, label: '央行政策', kind: 'policy', layers: ['chain', 'fb'], goto: 'tradeoff', info: { what: '央行选择让 u 偏离 u_n 多少（紧缩 x>0），并通过行动与沟通影响可信度。本课把 x 当作政策变量，不推 IS-LM。', counter: '行动本身会改变可信度，所以 θ 并不独立于政策（可信度的博弈论基础 → 07.1）。' } },
            { id: 'pie', x: 735, y: 240, w: 140, label: '短期预期 π^e', kind: 'var', layers: ['fb'], goto: 'expect', info: { what: '工资与价格设定时对本期通胀的预期。不可观测；调查（如 MICH）、市场价差与模型只是它的代理。', formula: 'π^e_t = θπ_{t−1} + (1−θ)π̄', counter: 'π^e 不是“通胀预测”：前者是设定者实际使用的变量，后者是预测者的输出。' } },
            { id: 'wage', x: 300, y: 390, w: 170, label: '名义工资设定 W', kind: 'actor', layers: ['fb'], goto: 'spiral', info: { what: '工资设定者按预期价格和预期生产率谈目标实际工资，因此预期通胀上升会一比一抬高名义工资。', formula: 'W = P^e · A^e · F(u, z)，F = 1 − αu + z', assumption: '无货币幻觉；指数化（COLA）时更强。', counter: '三年期合同使名义工资对预期的反应滞后。' } }
          ],
          edges: [
            { id: 'e_oil_cost', from: 'oil', to: 'cost', kind: 'causal', label: '+', layers: ['chain'], info: { what: '进口投入成本上升，按成本加成推高价格。首轮效应是价格水平的一次性上移。', sign: '+', horizon: '数月', assumption: 'P = (1+μ)(W + c_o)，W 暂不变。', counter: '企业压缩加成或 c_o 占比小，则传导弱。', example: '数值例见下一节：c_o/W 由 0.05 升到 0.10，价格水平一次性 +4.76%（示意）。' } },
            { id: 'e_oil_un', from: 'oil', to: 'un', kind: 'causal', label: '经 μ_eff +', layers: ['chain'], info: { what: '油价上升使有效加成率 μ_eff 上升，从而 u_n,eff 上升。这与 03.2 中的供给冲击项 ε 是同一件事。', sign: '+', horizon: '中期', assumption: '线性；μ_eff 的定义见下一节。', counter: 'u_n 不可观测，数据上与短期冲击难分。' } },
            { id: 'e_cost_rw', from: 'cost', to: 'rw', kind: 'identity', label: '−', layers: ['chain'], info: { what: '在固定名义工资下，价格上升就是实际工资下降。', formula: 'W/P = 1/(1+μ_eff)', sign: '−（恒等式）', horizon: '同期', counter: '注意：价格 +4.76% 对应实际工资 −4.55%，而不是 −4.76%（分母是新价格）。' } },
            { id: 'e_rw_gap', from: 'rw', to: 'gap', kind: 'causal', label: '−', layers: ['chain'], info: { what: '可行实际工资低于工人的目标时，出现缺口。', sign: '可行实际工资 ↓ → g ↑', horizon: '数季', assumption: '目标实际工资 F(u,z) 在冲击前后不变。', counter: '若工人接受较低实际工资（z↓，指数化消失），缺口自行闭合。' } },
            { id: 'e_cost_pi', from: 'cost', to: 'pi', kind: 'causal', label: '直接项 +', layers: ['chain'], info: { what: '成本推高价格，使头条通胀在冲击期上升（能源的直接项）。', sign: '+', horizon: '数月', assumption: '一次性；之后是否持续取决于缺口与预期。', counter: '油价回落时，同一渠道使头条通胀下降，且不是央行政策的功劳。' } },
            { id: 'e_gap_pi', from: 'gap', to: 'pi', kind: 'causal', label: 'π−π^e = g', layers: ['chain'], info: { what: '诉求缺口通过工资设定与价格设定的冲突，使通胀高于预期。', formula: 'π − π^e ≈ g', sign: '+', horizon: '数季', assumption: '03.2 的预期增强菲利普斯曲线，线性近似。', counter: '缺口为负（负向供给冲击消退）时，通胀低于预期。' } },
            { id: 'e_x_gap', from: 'x', to: 'gap', kind: 'policy', label: 'u↑ → g↓', layers: ['chain'], info: { what: '失业升高削弱工人谈判地位，使目标实际工资下降，缺口收窄。', formula: 'g = (μ_eff + z) − αu', sign: '−', horizon: '1–3 年', assumption: '模型内央行能选择 u；怎样实现 → 03.4。', counter: '供给冲击消退同时起作用时，政策效果难以识别（1979–83）。' } },
            { id: 'e_cb_x', from: 'cb', to: 'x', kind: 'policy', label: '紧缩', layers: ['chain'], info: { what: '紧缩使 u 高于 u_n。代价是产出损失。', sign: '紧缩 → x ↑', horizon: '1–3 年', assumption: '货币政策有实际效应（02.3）。', counter: '政策利率与 u 之间的传导不是本课内容，这里只把 x 当作可选变量。' } },
            { id: 'e_un_x', from: 'un', to: 'x', kind: 'identity', label: 'u_n↑ → x↓', layers: ['chain'], info: { what: 'x 的定义是 u−u_n：u_n 上升而 u 不变时，缺口数值下降。', formula: 'x = u − u_n,eff', sign: '−（定义）', counter: '要闭合新缺口，u 必须升到新的 u_n,eff 之上。' } },
            { id: 'e_pi_pie', from: 'pi', to: 'pie', kind: 'feedback', label: 'θ', layers: ['fb'], info: { what: '过去的通胀被带进下一期的预期，权重是 θ。θ=0 完全锚定，θ=1 是 03.2 的加速论。', formula: 'π^e_t = θπ_{t−1} + (1−θ)π̄', sign: '+', horizon: '一期', assumption: '预期形成是规则，不是模型内生结果。', counter: '锚定良好时 θ≈0。' } },
            { id: 'e_pie_wage', from: 'pie', to: 'wage', kind: 'causal', label: '+1', layers: ['fb'], info: { what: '无货币幻觉时，预期价格每高 1%，目标名义工资高 1%。', formula: 'W = P^e A^e F(u,z)', sign: '+（系数 1）', horizon: '合同期', counter: '长期合同使名义工资对预期滞后。' } },
            { id: 'e_wage_cost', from: 'wage', to: 'cost', kind: 'causal', label: '+', layers: ['fb'], bend: -22, info: { what: '工资是单位成本的一部分；加成不变时，工资上涨一比一推高价格。', formula: 'P = (1+μ)(W/A + c_o)', sign: '+', horizon: '当期', counter: '企业压缩加成则传导弱。' } },
            { id: 'e_cost_pi2', from: 'cost', to: 'pi', kind: 'causal', label: '+', layers: ['fb'], info: { what: '价格水平上升即通胀；这条边与工资–价格螺旋的回路合在一起。', sign: '+', horizon: '当期' } },
            { id: 'e_pi_anch', from: 'pi', to: 'anch', kind: 'feedback', label: '去锚定', layers: ['fb'], info: { what: '通胀长期高于目标，公众开始质疑目标，长期预期上修（去锚定），同样冲击的后果变大。', sign: '+', horizon: '数年', assumption: '可信度内生、非线性；θ 不是常数。', counter: '若央行快速而清晰地紧缩，可恢复锚定。', example: '70 年代末：Fed History 写道，公众已预期货币政策带有通胀倾向。' } },
            { id: 'e_anch_pie', from: 'anch', to: 'pie', kind: 'causal', label: '锚的权重 1−θ', layers: ['fb'], info: { what: '长期预期构成短期预期中的“锚”部分：权重 1−θ 拉向 π̄。', formula: '(1−θ)π̄', sign: '锚越稳，π^e 越不随 π_{t−1} 摆动', counter: '锚的位置本身（公众认为的 π̄）也可能漂移。' } },
            { id: 'e_cb_anch', from: 'cb', to: 'anch', kind: 'policy', label: '可信 → θ↓', layers: ['fb'], via: [[860, 390], [860, 90]], info: { what: '央行连续可信地把通胀带回目标，长期预期回落，θ 下降，之后的反通胀更便宜。', sign: '−', horizon: '数年；下降比上升慢', assumption: '可信度取决于过往记录，成本不是免费的。', counter: '1982–86 年 Cleveland Fed 的 10 年预期长期高于已实现通胀，说明恢复很慢（见第 3 节与第 8 节）。' } }
          ] },
        { type: 'details', summary: '展开：本课的有向关系表（符号、期限、假设与例外）', blocks: [
          { type: 'table', title: '关键有向关系', head: ['#', '从 → 到', '类型', '符号 / 期限', '假设与例外'], rows: [
            ['1', '油价 ↑ → 单位成本、价格 P ↑', '行为（价格设定）', '+ ／ 数月', 'P=(1+μ)(W+c_o)，W 暂不变；加成压缩或 c_o 占比小则弱'],
            ['2', '油价 ↑ → μ_eff ↑ → 可行实际工资 ↓', '恒等（该成本结构下）', '− ／ 同期', '汇率抵消或可替代时更小'],
            ['3', '缺口 g>0 → π−π^e ↑', '行为／均衡', '+ ／ 数季', '工人接受较低实际工资则缺口自行闭合'],
            ['4', 'μ_eff ↑ → u_n,eff ↑', '均衡条件', '+ ／ 中期', '线性；u_n 不可观测'],
            ['5', 'π_{t−1} → π^e_t（权重 θ）', '行为（预期形成）', '+ ／ 一期', '锚定良好时 θ≈0'],
            ['6', 'π^e ↑ → 名义工资 W ↑', '行为', '+ ／ 合同期', '指数化时更强，长合同滞后'],
            ['7', 'W ↑ → P ↑', '行为', '+ ／ 当期', '加成压缩则弱'],
            ['8', 'π ↑ → π^e ↑ → π ↑（螺旋）', '反馈', '+ ／ 多期', 'θ 小则收敛，乘数 1/(1−θ) 有限'],
            ['9', '持续高通胀 → 可信度↓ → θ↑（去锚定）', '反馈', '+ ／ 数年', '非线性；快速清晰的紧缩可恢复锚定'],
            ['10', '央行紧缩 u>u_n → π ↓', '政策', '− ／ 1–3 年', '供给冲击消退同时起作用，难识别'],
            ['11', '可信度 ↑ → θ ↓ → 牺牲比率 SR ↓', '行为（可信度）', '− ／ 取决于记录', '不是免费的（Volcker 的代价很高，见 03.2）'],
            ['12', '供给冲击 ε ↑ → π ↑，u 不降（或升）', '行为', '+(π)、0/+(u) ／ 数季', '正向供给冲击反向；向下价格与工资有刚性'],
            ['13', '供给冲击 → 央行不能同时稳定 π 与 u', '政策权衡', '— ／ 数季', '二次损失函数、π^e 给定；预期可信地反应则权衡缓和但不消失'],
            ['14', '通胀 ↑ → 实际利率 i−π^e ↓（i 不变）→ 需求 ↑', '反馈（02.2 + 02.3）', '+ ／ 数季', '央行按泰勒原则（i 升得更多）则相反（07.1）'],
            ['15', '长期 π^e ↑ → 名义长期利率 ↑（Fisher）', '行为', '+ ／ 即时', '期限溢价与风险溢价同时变'],
            ['16', '生产率 A 低于预期 A^e → π−π^e ↑', '行为', '+ ／ 数季', '被完整预期到则无惊喜效应']
          ] }
        ] }
      ] },

    /* ============ 2. expectations ============ */
    { id: 'expect', title: '预期怎样形成：后顾、锚定与前瞻', lead: '预期通胀 π^e 是工资和价格设定者实际使用的变量，不可观测，只能用“规则”近似。三种常见规则对同一次通胀冲击的反应截然不同。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看图：外生地给定一段通胀路径（示意：2% 的目标，第 1 期起冲击使通胀升到你选的水平，持续若干期后回落），看三条预期规则各自怎样反应。拖动 θ 与 λ，观察“有锚”的混合规则和“无锚”的误差修正规则何时重合、何时分叉。',
          '注意这里的通胀路径是**外生的**——这是一个“规则怎样读数据”的演示，不是均衡模型；工资–价格的反馈见第 5 节。'] },
        { type: 'chart', title: '三种预期规则读同一段通胀', question: '冲击结束、通胀回到 2% 以后，哪种规则的预期立刻回到 2%？哪种规则的预期仍带着记忆？',
          w: 760, h: 440,
          x: { min: 0, max: 10, label: '期 t', digits: 0, ticks: 10 }, y: { min: 0, max: 8, label: '通胀 / 预期通胀 (%)', digits: 0, ticks: 8 },
          controls: [
            { id: 'th', label: '混合规则的后顾权重 θ', min: 0, max: 1, step: 0.1, value: 0.5, digits: 1 },
            { id: 'lam', label: '误差修正速度 λ（本节：预期调整速度）', min: 0.1, max: 1, step: 0.1, value: 0.5, digits: 1 },
            { id: 'sz', label: '冲击期的通胀水平（示意）', min: 3, max: 8, step: 1, value: 6, unit: '%', digits: 0 },
            { id: 'dur', label: '冲击持续期数', min: 1, max: 6, step: 1, value: 3, digits: 0 }
          ],
          compute: v => {
            const T = 10, pibar = 2, pi = [], a = [], b = [];
            for (let t = 0; t <= T; t++) pi.push(t >= 1 && t <= v.dur ? v.sz : pibar);
            a.push(pibar); b.push(pibar);
            for (let t = 1; t <= T; t++) { a.push(v.th * pi[t - 1] + (1 - v.th) * pibar); b.push(b[t - 1] + v.lam * (pi[t - 1] - b[t - 1])); }
            const P = arr => arr.map((y, t) => [t, y]);
            const dys = spread([{ id: 'pi', v: pi[T], pref: -50 }, { id: 'mix', v: a[T], pref: 24 }, { id: 'ec', v: b[T], pref: -28 }], 440, 0, 8, 20);
            return {
              series: [
                { id: 'pi', label: '实际通胀 π', color: 'var(--c3)', labelAt: 'end', labelDy: dys.pi, pts: P(pi), info: { what: '外生给定的示意通胀路径：第 1 期起升到所选水平，持续所选期数，然后回到 2%。', counter: '真实通胀路径本身依赖预期（见第 5、6 节的螺旋），这里为了单独看规则而外生化。' } },
                { id: 'mix', label: `(a) 有锚 θ=${v.th.toFixed(1)}`, color: 'var(--c0)', labelAt: 'end', labelDy: dys.mix, pts: P(a), info: { what: '预期 = θ × 上期通胀 + (1−θ) × 锚 π̄。', formula: 'π^e_t = θπ_{t−1} + (1−θ)π̄', assumption: 'θ∈[0,1]；θ=0 完全锚定，θ=1 是加速论 π^e=π_{t−1}。', counter: '规则不是内生结果：政策体制变了，θ 也会变。' } },
                { id: 'ec', label: `(b) 误差修正 λ=${v.lam.toFixed(1)}`, color: 'var(--c1)', labelAt: 'end', labelDy: dys.ec, pts: P(b), info: { what: '每期把预期向上期通胀修正一个比例 λ 的误差。等价于对过去通胀的几何衰减加权平均。', formula: 'π^e_t = π^e_{t−1} + λ(π_{t−1} − π^e_{t−1})', assumption: '没有固定的锚：预期是过去通胀的加权平均，会“漂走”。', counter: 'λ=1 时 π^e_t=π_{t−1}，即加速论。' } }
              ],
              hlines: [{ y: pibar }],
              readouts: [
                { label: '冲击当期的“通胀意外” π_1 − π^e_1', value: pi[1] - a[1], unit: ' 点', digits: 1, note: '三种规则在第 1 期预期都是 2%，意外相同' },
                { label: '第 2 期预期：(a) / (b)', value: `${a[2].toFixed(2)} / ${b[2].toFixed(2)}`, note: 'θ = λ 且之前预期在 2% 时两者相同' },
                { label: '冲击结束一期后预期：(a) / (b)', value: `${a[Math.min(T, v.dur + 1)].toFixed(2)} / ${b[Math.min(T, v.dur + 1)].toFixed(2)}` },
                { label: '第 10 期预期：(a) / (b)', value: `${a[T].toFixed(2)} / ${b[T].toFixed(2)}`, note: '(a) 被锚拉回 2%；(b) 仍衰减在途' }
              ],
              message: v.th === v.lam ? 'θ = λ：只要冲击前预期在锚上，两条规则在冲击进行期间一致；冲击结束后，(a) 因为用的是上期通胀而立刻回到锚，(b) 却保留记忆——差别来自“有没有锚”。' : '拖动使 θ = λ，观察两条规则的相同与分叉。' };
          } },
        { type: 'equation', kind: 'behavior', title: '适应性（后顾）预期的两种形式', lines: ['(a) π^e_t = θπ_{t−1} + (1−θ)π̄，  θ ∈ [0,1]', '(b) π^e_t = π^e_{t−1} + λ(π_{t−1} − π^e_{t−1})，  λ ∈ (0,1]'], symbols: [{ sym: 'π^e_t', meaning: 't 期设定工资、价格时对 t 期通胀的预期', unit: '%/年' }, { sym: 'π_{t−1}', meaning: '上一期实际通胀', unit: '%/年' }, { sym: 'π̄', meaning: '目标（锚）', unit: '%/年' }, { sym: 'θ', meaning: '对上期通胀的权重（示意参数）', unit: '无量纲' }, { sym: 'λ', meaning: '误差修正速度：每期弥补上期预测误差的比例（本节含义；第 7 节中 λ 另指损失函数权重）', unit: '无量纲' }], note: '二者都是规则（行为假设），不是模型推出的结果。(a) 有固定的锚，(b) 没有。λ=1 或 θ=1 即 03.2 的加速论。' },
        { type: 'derivation', title: '误差修正式的展开：为什么是“过去通胀的几何加权平均”', assumptions: ['λ ∈ (0,1]；从无限远的过去开始（或初值影响已衰减）'],
          steps: [
            { expr: 'π^e_t = π^e_{t−1} + λ(π_{t−1} − π^e_{t−1}) = λπ_{t−1} + (1−λ)π^e_{t−1}', why: '合并同类项' },
            { expr: 'π^e_{t−1} = λπ_{t−2} + (1−λ)π^e_{t−2}', why: '同一公式向前一期' },
            { expr: 'π^e_t = λπ_{t−1} + (1−λ)λπ_{t−2} + (1−λ)²π^e_{t−2}', why: '代入' },
            { expr: 'π^e_t = λ Σ_{k≥0} (1−λ)^k π_{t−1−k}', why: '继续代入；权重 λ(1−λ)^k 几何衰减' },
            { expr: 'λ Σ_{k≥0} (1−λ)^k = λ/(1−(1−λ)) = 1', why: '权重和为 1，所以是加权平均' }
          ], result: '数值（示意）：π^e_{t−1}=2，π_{t−1}=4，λ=0.5 ⇒ π^e_t = 2 + 0.5×2 = 3；与 (a) 在 θ=0.5、π̄=2、π_{t−1}=4 时的 0.5×4 + 0.5×2 = 3 相同。差别：(a) 有锚、会被拉回，(b) 无锚、预期随过去通胀“漂走”。' },
        { type: 'table', title: '三种预期体制对照', head: ['体制', '规则', '遇到一次性冲击', '主要局限'], rows: [
          ['锚定', 'π^e = π̄（θ=0）', '只有价格水平一次性上移，随后回到目标', '锚本身需要可信度；锚的位置也可能漂移'],
          ['适应性（后顾）', 'θ∈(0,1) 或误差修正 λ', '冲击被带入未来预期，按 θ 或 λ 的速度衰减', '规则会随政策体制而变；机械地忽略已知信息'],
          ['加速论', 'π^e = π_{t−1}（θ=1 或 λ=1）', '一次性冲击被永久写进通胀水平，只有靠失业缺口才能拉回', '极端情形，不是 1970s 的已验证估计'],
          ['理性（前瞻）', 'π^e_t = E[π_t | I_{t−1}]，E 用模型本身计算', '被预期到的政策不产生意外；可信的公告可使预期立即下调', '需要公众知道模型与政策规则；对去锚定与学习处理不好']
        ] },
        { type: 'equation', kind: 'behavior', title: '理性（前瞻）预期（Muth 1961）', lines: ['π^e_t = E[π_t | I_{t−1}]', '预测误差 π_t − π^e_t = ε_t：均值为 0，且与 I_{t−1} 中任何变量不相关'], symbols: [{ sym: 'E[·|I]', meaning: '以信息集 I 和正确模型计算的数学期望', unit: '' }, { sym: 'I_{t−1}', meaning: 't−1 期末公众可得的全部信息', unit: '' }, { sym: 'ε_t', meaning: '冲击（意外）项', unit: '%' }], note: '可检验的含义是“正交性”：预测误差不能被已有信息预测。' },
        { type: 'derivation', title: '理性预期下，只有“意外”起作用', assumptions: ['菲利普斯曲线 π_t = π^e_t − αx_t + ε_t', '公众知道政策会使 E[x_t] = 0 且 E[ε_t] = 0，并相信央行把通胀稳定在 π̄（这是对政策规则的假设）'],
          steps: [
            { expr: 'E[π_t] = π^e_t − αE[x_t] + E[ε_t] = π^e_t', why: '取期望；两个假设使后两项为 0' },
            { expr: 'π^e_t = E[π_t | I_{t−1}] = π̄', why: '理性预期与“央行把期望通胀稳定在 π̄”两个前提' },
            { expr: 'π_t − π̄ = ε_t − α x_t^{意外}', why: 'x_t 中的**意外**部分才使通胀偏离；被预期到的政策不影响 π−π^e' }
          ], result: '推论：(i) 被预期到的政策对 π−π^e 没有影响；(ii) 若一次可信的公告使 π^e 立即降到目标，反通胀不需要缺口（理论极限，牺牲比率 SR=0，见第 7 节 θ=0）；(iii) 这是理想情形——现实中的调查数据并不满足理性预期的条件。' },
        { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['(1) 预期**形成方式**是假设，不是观测：本课所有 θ、λ 都是示意参数。(2) 家庭调查预期不满足理性预期的条件：Cleveland Fed 的比较（Verbrugge–Zaman，2021）发现，在 1 年期 CPI 预测上，Michigan 家庭调查的精度最差——但这不等于它对工资诉求无关（本课没有这方面的证据）。(3) 理性预期对“去锚定”和“学习”的处理有局限：它假定公众已经知道正确的模型与政策规则。'] }
      ] },

    /* ============ 3. measuring expectations ============ */
    { id: 'measure', title: '怎样度量预期，以及“锚定”到底指什么', lead: '预期不可观测，只有三类代理：调查（家庭、专业预测者、企业）、市场价差（盈亏平衡、5y5y）和模型（Cleveland Fed）。每一种量的是不同的东西，含不同的偏差——先学会读，再谈“锚定”。',
      blocks: [
        { type: 'chart', title: '真实数据：2019–2026 季末月的预期与通胀', question: '2019-12 → 2022-03：短期（1 年）预期、核心通胀与长期（5y5y）预期各变了多少？2020-03 市场盈亏平衡骤降时，调查预期动了吗？',
          w: 780, h: 460,
          x: { min: 2019, max: 2027, label: '年（季末月：3/6/9/12 月）', digits: 0, ticks: 8, fmt: YF }, y: { min: 0, max: 6, label: '%', digits: 0, ticks: 6 },
          controls: [{ id: 'view', label: '视图（0 = 调查·核心通胀·长期；1 = 市场盈亏平衡 vs 调查）', min: 0, max: 1, step: 1, value: 0, digits: 0 }],
          compute: v => {
            const col = (i, k) => T63A.map(r => [ym(r[0]), num(r[i])]);
            const S = (id, label, i, color, extra) => Object.assign({ id, label, color, pts: col(i) }, extra);
            const row = m => T63A.find(r => r[0] === m);
            const a = row('2019-12'), b = row('2022-03');
            const dM = num(b[1]) - num(a[1]), dP = num(b[2]) - num(a[2]), dF = num(b[5]) - num(a[5]), dC = num(b[6]) - num(a[6]);
            const mkS = (x, y, label, id, info, dy) => ({ id, label, x, y, dy: dy, info });
            const lastv = i => num(T63A[T63A.length - 1][i]);
            const d0 = spread([{ id: 'mich', v: lastv(1), pref: -10 }, { id: 'pce', v: lastv(2), pref: -10 }, { id: 'f55', v: lastv(5), pref: 44 }, { id: 'e10', v: lastv(6), pref: 16 }], 460, 0, 6, 24);
            const d1 = spread([{ id: 't5', v: lastv(3), pref: -36 }, { id: 't10', v: lastv(4), pref: -16 }, { id: 'f55', v: lastv(5), pref: 24 }, { id: 'mich', v: lastv(1), pref: -10 }], 460, 0, 6, 20);
            if (v.view < 0.5) return {
              series: [
                S('mich', 'MICH：家庭 1 年', 1, 'var(--c3)', { labelAt: 'end', labelDy: d0.mich, info: { what: 'Michigan 家庭对未来 12 个月价格变化的预期，中位数，%，月度，未季调（FRED：Median expected price change next 12 months, Surveys of Consumers）。', counter: '家庭预期不是工资设定者使用的 π^e；本课不评论问卷方法，也不判断 2025 年起上跳的原因。', pitfall: 'Cleveland Fed 的评论发现它对 1 年期 CPI 的预测精度最差。' } }),
                S('pce', '核心 PCE 同比', 2, 'var(--c1)', { labelAt: 'end', labelDy: d0.pce, info: { what: '核心 PCE 价格指数（PCEPILFE）12 个月变化，%。', counter: '同比是滞后一年的平均，不等于当期通胀。' } }),
                S('f55', '5y5y 远期（市场）', 5, 'var(--c0)', { labelAt: 'end', labelDy: d0.f55, info: { what: 'FRED T5YIFR：5 年后起 5 年期的平均预期通胀，由 5 年与 10 年名义和 TIPS 收益率导出。表中是月内日均。', counter: '含通胀风险溢价与流动性溢价，不是纯预期；也不是“5 年后的点预测”。' } }),
                S('e10', 'Cleveland 10 年（模型）', 6, 'var(--c2)', { labelAt: 'end', labelDy: d0.e10, info: { what: 'EXPINF10YR：Cleveland Fed 用国债收益率、通胀数据、通胀互换与调查预期估计的 10 年预期通胀，月度。', counter: '是模型输出，同时估计风险溢价；FRED 注释的期限措辞与标题不一致，本课不复述注释措辞。' } })
              ],
              vlines: [{ x: ym('2019-12') }, { x: ym('2022-03') }],
              marks: [mkS(ym('2022-03'), 5.4, '2022-03：MICH 5.4', 'mk_m', { what: '2022-03：MICH 5.4（2019-12 为 2.3，+3.1）。' }, -12), mkS(ym('2022-03'), 2.28, '5y5y 2.28', 'mk_f', { what: '2022-03：5y5y 2.28（2019-12 为 1.81，+0.47）。', counter: '两个端点的差，不是统计估计。' }, 22)],
              readouts: [{ label: 'MICH 变化', value: `${num(a[1]).toFixed(1)} → ${num(b[1]).toFixed(1)}`, note: `+${dM.toFixed(1)} 点` }, { label: '核心 PCE 同比变化', value: `${num(a[2]).toFixed(2)} → ${num(b[2]).toFixed(2)}`, note: `+${dP.toFixed(2)} 点` }, { label: '5y5y 变化', value: `${num(a[5]).toFixed(2)} → ${num(b[5]).toFixed(2)}`, note: `+${dF.toFixed(2)} 点；S = ${(dF / dP).toFixed(3)}` }, { label: 'Cleveland 10 年变化', value: `${num(a[6]).toFixed(2)} → ${num(b[6]).toFixed(2)}`, note: `+${dC.toFixed(2)} 点；S = ${(dC / dP).toFixed(3)}` }],
              message: '短期预期随通胀显著上调（1 年预期不应被锚定）；长期代理只小幅上修。这符合“相对不敏感”，但只是两个端点的描述（见下面的灵敏度比）。'
            };
            return {
              series: [
                S('t5', 'T5YIE 5 年盈亏平衡', 3, 'var(--c1)', { labelAt: 'end', labelDy: d1.t5, info: { what: '5 年名义国债收益率减 5 年 TIPS 收益率（FRED：T5YIE = DGS5 − DFII5），月内日均，%。', formula: 'BEI = y^nom − y^TIPS', counter: '含通胀风险溢价与流动性溢价，不是纯预期。' } }),
                S('t10', 'T10YIE 10 年盈亏平衡', 4, 'var(--c2)', { labelAt: 'end', labelDy: d1.t10, info: { what: '10 年盈亏平衡通胀率，构造同上，月内日均，%。', counter: '同上。' } }),
                S('f55', '5y5y 远期', 5, 'var(--c0)', { labelAt: 'end', labelDy: d1.f55, info: { what: 'T5YIFR，由 5 年与 10 年收益率导出的远期。', counter: '含溢价。' } }),
                S('mich', 'MICH：家庭 1 年', 1, 'var(--c3)', { dashed: true, labelAt: 'end', labelDy: d1.mich, info: { what: 'Michigan 家庭 1 年预期中位数（调查）。', counter: '与市场价差口径不同，不能直接比较水平。' } })
              ],
              marks: [mkS(ym('2020-03'), 0.67, '2020-03：T5YIE 0.67', 'mk_t', { what: '2020-03 月均：T5YIE 0.67、T10YIE 0.99，对比 2019-12 的 1.62、1.72；同月 MICH 2.2、核心 PCE 同比 1.53 几乎不变。', counter: '本课只陈述“盈亏平衡与调查预期可以分道扬镳”这一事实；原因（流动性、需求崩溃预期等）本课未验证。' }, 24)],
              vlines: [{ x: ym('2020-03') }],
              readouts: [{ label: '2019-12 → 2020-03：T5YIE', value: `${num(T63A.find(r => r[0] === '2019-12')[3]).toFixed(2)} → ${num(T63A.find(r => r[0] === '2020-03')[3]).toFixed(2)}` }, { label: '同期 MICH', value: `${num(T63A.find(r => r[0] === '2019-12')[1]).toFixed(1)} → ${num(T63A.find(r => r[0] === '2020-03')[1]).toFixed(1)}` }],
              message: '市场盈亏平衡在 2020-03 骤降，同月调查预期与核心通胀几乎没变：BEI 的变化不能直接读成“预期变化”。'
            };
          },
          caption: '来源：FRED MICH（月度，未季调）、PCEPILFE（12 个月变化）、T5YIE / T10YIE / T5YIFR（日度，未季调，此处为月内日均）、EXPINF10YR（Cleveland Fed，月度）；访问日 2026-12-06，现行 vintage，日度数据有修订条款。仅画季末月（3/6/9/12），不是完整月度序列；折线只是顺序连接。完整数值见下方“展开”。局限：BEI 含溢价；MICH 为中位数，口径与方法本课不评论。' },
        { type: 'text', paragraphs: [
          '三类代理量的不是同一件事：**调查**（Michigan 家庭、专业预测者、企业）回答的是被访者的口头预期，是中位数或均值，口径各异；**市场**（盈亏平衡、5y5y）是价格，含风险与流动性溢价；**模型**（Cleveland Fed）用前两者和通胀数据估计，同时估计溢价。“预期通胀”也不是“通胀预测”：前者是工资和价格设定者实际使用的变量，后者是预测者的输出。'] },
        { type: 'equation', kind: 'definition', title: '盈亏平衡通胀率与 5y5y 远期', lines: ['BEI_n = y^nom_n − y^TIPS_n', 'BEI_n = 预期平均通胀 + IRP − LP', '(1 + b10)^10 = (1 + b5)^5 (1 + f)^5  ⇒  f = [(1+b10)^10 / (1+b5)^5]^(1/5) − 1 ≈ 2·b10 − b5'], symbols: [{ sym: 'y^nom_n', meaning: 'n 年期名义国债收益率', unit: '%/年' }, { sym: 'y^TIPS_n', meaning: 'n 年期通胀保值国债（TIPS）收益率', unit: '%/年' }, { sym: 'BEI_n', meaning: 'n 年期盈亏平衡通胀率（FRED：T5YIE = DGS5 − DFII5）', unit: '%/年' }, { sym: 'IRP', meaning: '通胀风险溢价（不可观测）：为承担通胀不确定性要求的补偿', unit: '百分点' }, { sym: 'LP', meaning: 'TIPS 流动性溢价（不可观测）：TIPS 流动性较差所需的额外收益，使 BEI 偏低', unit: '百分点' }, { sym: 'b5, b10, f', meaning: '5 年与 10 年盈亏平衡（小数）；5 年后起 5 年的远期（5y5y，FRED：T5YIFR）', unit: '小数' }], note: '第一行是定义（恒等式）；第二行是**概念式**，溢价不可观测；第三行的 ≈ 在小数下成立。' },
        { type: 'derivation', title: '5y5y 的复利推导与近似', assumptions: ['b5、b10 为年化复利率（小数）', '忽略复利与连续复利的细小差异'],
          steps: [
            { expr: '持有 10 年 = 先 5 年再 5 年：(1+b10)^10 = (1+b5)^5 (1+f)^5', why: '无套利下两种 10 年安排的累计增长相同，f 是 5 年后起的 5 年年化率' },
            { expr: '(1+f)^5 = (1+b10)^10 / (1+b5)^5', why: '移项' },
            { expr: 'f = [(1+b10)^10 / (1+b5)^5]^(1/5) − 1', why: '开 5 次方（精确式）' },
            { expr: '10·ln(1+b10) = 5·ln(1+b5) + 5·ln(1+f)  ⇒  f ≈ 2·b10 − b5', why: 'ln(1+x) ≈ x（小数）；两边除以 5' }
          ], result: '数值核对（月均）：2022-03，b5=3.41、b10=2.85：精确 2.293，近似 2×2.85−3.41=2.29，FRED T5YIFR 月均 2.28（取整与日均差异）；2020-03，b5=0.67、b10=0.99：精确 1.311，近似 1.31，FRED 1.30。日度核对 2022-03-08：DGS5=1.80，DFII5=−1.63 ⇒ T5YIE=3.43；b10=2.90，精确 f=2.373，FRED 2.37。' },
        { type: 'diagram', title: '盈亏平衡的构成与 5y5y（拆分为示意）', question: '把 5 年名义与 TIPS 收益率输入后，BEI 与 5y5y 是多少？“预期 + 风险溢价 − 流动性溢价”的拆分里，哪些量是可观测的？',
          w: 760, h: 400, fontSize: 15,
          nodes: [
            { id: 'yn', x: 100, y: 90, w: 170, label: '名义国债收益率', sub: '5 年', kind: 'var', info: { what: '5 年期固定期限名义国债收益率（FRED：DGS5）。', formula: 'y^nom_5', counter: '本身含实际利率、预期通胀和各种溢价。' } },
            { id: 'yt', x: 100, y: 230, w: 170, label: 'TIPS 收益率', sub: '5 年', kind: 'var', info: { what: '5 年期通胀保值国债固定期限收益率（FRED：DFII5）。', formula: 'y^TIPS_5', counter: 'TIPS 流动性较差，其收益率含流动性溢价。' } },
            { id: 'bei', x: 340, y: 160, w: 170, label: '5 年盈亏平衡 BEI₅', sub: '= 差值', kind: 'outcome', info: { what: '二者之差；FRED 的 T5YIE 已逐日核对与 DGS5−DFII5 吻合。', formula: 'BEI_5 = y^nom_5 − y^TIPS_5', counter: '是价格，不是调查；不能直接读成预期。' } },
            { id: 'epi', x: 610, y: 70, w: 190, label: '预期平均通胀', sub: '不可观测', kind: 'var', info: { what: '概念式中想要的量：未来 5 年平均预期通胀。不可观测。', counter: '调查、市场价差和模型都只是它的代理。' } },
            { id: 'irp', x: 610, y: 160, w: 190, label: '通胀风险溢价 IRP', sub: '不可观测 · 示意取值', kind: 'var', info: { what: '投资者持有名义债为承担通胀不确定性要求的补偿，推高 BEI。', sign: '+', counter: '大小不可观测；滑块只是示意，不是估计。' } },
            { id: 'lp', x: 610, y: 250, w: 190, label: 'TIPS 流动性溢价 LP', sub: '不可观测 · 示意取值', kind: 'var', info: { what: 'TIPS 相对名义债较低流动性所需的额外收益，使 TIPS 收益率偏高、BEI 偏低。', sign: '−', counter: '2020-03 的 BEI 骤降是否与它有关，本课未验证。' } },
            { id: 'b10', x: 100, y: 345, w: 170, label: '10 年盈亏平衡 BEI₁₀', kind: 'outcome', info: { what: '10 年期盈亏平衡（FRED：T10YIE），构造同 5 年。', counter: '同样含溢价。' } },
            { id: 'f55', x: 390, y: 345, w: 190, label: '5y5y 远期', sub: '', kind: 'outcome', info: { what: '5 年后起 5 年的平均预期通胀（含溢价），由 BEI₅ 与 BEI₁₀ 的复利关系导出。', formula: 'f = [(1+b10)^10/(1+b5)^5]^(1/5) − 1 ≈ 2·b10 − b5', counter: '是远期，不是 5 年后的点预测；常被当作“长期锚定”的市场指标，但含溢价。' } }
          ],
          edges: [
            { id: 'a1', from: 'yn', to: 'bei', kind: 'identity', label: '+', info: { what: '名义收益率越高，BEI 越高。', sign: '+（定义）', counter: '名义收益率的升高也可能来自实际利率。' } },
            { id: 'a2', from: 'yt', to: 'bei', kind: 'identity', label: '−', info: { what: 'TIPS 收益率越高，BEI 越低。', sign: '−（定义）', counter: '同上。' } },
            { id: 'a3', from: 'epi', to: 'bei', kind: 'causal', label: '+', info: { what: '概念式的第一项：预期平均通胀。', sign: '+', assumption: '概念式，三项都不可单独观测。' } },
            { id: 'a4', from: 'irp', to: 'bei', kind: 'causal', label: '+', info: { what: '通胀风险溢价抬高 BEI。', sign: '+', counter: '溢价可正可负，随不确定性变化。' } },
            { id: 'a5', from: 'lp', to: 'bei', kind: 'causal', label: '−', info: { what: '流动性溢价压低 BEI。', sign: '−', counter: '危机期间该项可能变大。' } },
            { id: 'a6', from: 'bei', to: 'f55', kind: 'identity', label: '用 BEI₅', info: { what: '5y5y 由 BEI₅ 与 BEI₁₀ 的复利关系导出。', formula: 'f ≈ 2·b10 − b5', counter: '近似式在小数下成立。' } },
            { id: 'a7', from: 'b10', to: 'f55', kind: 'identity', label: '用 BEI₁₀', info: { what: '10 年盈亏平衡进入 5y5y。', formula: 'f ≈ 2·b10 − b5', counter: '近似式在小数下成立。' } }
          ],
          controls: [
            { id: 'yn', label: '5 年名义收益率', min: 0, max: 6, step: 0.01, value: 3.91, unit: '%', digits: 2 },
            { id: 'yt', label: '5 年 TIPS 收益率', min: -2, max: 4, step: 0.01, value: 1.75, unit: '%', digits: 2 },
            { id: 'b10', label: '10 年盈亏平衡', min: 0, max: 4, step: 0.01, value: 2.21, unit: '%', digits: 2 },
            { id: 'irp', label: '示意：通胀风险溢价', min: -0.5, max: 1, step: 0.05, value: 0.2, unit: ' 点', digits: 2 },
            { id: 'lp', label: '示意：流动性溢价', min: 0, max: 1, step: 0.05, value: 0.1, unit: ' 点', digits: 2 }
          ],
          compute: v => { const b5 = v.yn - v.yt, ex = (Math.pow(Math.pow(1 + v.b10 / 100, 10) / Math.pow(1 + b5 / 100, 5), 0.2) - 1) * 100, ap = 2 * v.b10 - b5, imp = b5 - v.irp + v.lp; return {
            readouts: [{ label: 'BEI₅ = y^nom − y^TIPS', value: b5, unit: '%', digits: 2 }, { label: '5y5y 精确', value: ex, unit: '%', digits: 3 }, { label: '5y5y 近似 2·b10 − b5', value: ap, unit: '%', digits: 2 }, { label: '示意：BEI₅ − IRP + LP（“预期”）', value: imp, unit: '%', digits: 2, tone: 'warn', note: '拆分是示意：IRP 与 LP 不可观测' }],
            nodes: { yn: { sub: `5 年：${v.yn.toFixed(2)}%` }, yt: { sub: `5 年：${v.yt.toFixed(2)}%` }, bei: { sub: `= ${b5.toFixed(2)}%` }, b10: { sub: `${v.b10.toFixed(2)}%` }, f55: { sub: `精确 ${ex.toFixed(2)}%` }, epi: { sub: `示意 ${imp.toFixed(2)}%` } },
            edges: {},
            message: (b5 < 0 || b5 > 5 ? '提示：BEI₅ 为 ' + b5.toFixed(2) + '%，超出现实范围（负值或过高），仅作代数演示；此时近似式 2·b10−b5 与精确式差距变大。' : (v.yn === 3.91 && v.yt === 1.75 && v.b10 === 2.21 ? '默认值与 FRED 2023-06-15 一致：T5YIE 2.16、5y5y 2.26（10 年盈亏平衡 2.21 取自测验题的设定）；溢价滑块仅作示意。' : '你已改动默认值（默认值对应 FRED 2023-06-15：T5YIE 2.16、5y5y 2.26）；溢价滑块仅作示意，读数是按所设数值算出的代数结果。')) }; },
          caption: '默认输入与 FRED 2023-06-15 的 5 年名义/TIPS 收益率和 T5YIE 一致；IRP、LP 滑块是示意，不是估计。' },
        { type: 'equation', kind: 'definition', title: '锚定的操作性度量（描述性灵敏度比）', lines: ['“锚定” = 对新到数据相对不敏感（Bernanke 2007）', 'S = Δ(长期预期) / Δ(同期实际通胀)，在一个冲击窗口内计算'], symbols: [{ sym: 'S', meaning: '描述性灵敏度比（本课记号）', unit: '无量纲' }, { sym: 'Δ(长期预期)', meaning: '窗口内长期预期代理（5y5y 或 Cleveland 10 年）的变化', unit: '百分点' }, { sym: 'Δ(实际通胀)', meaning: '窗口内核心 PCE 同比的变化', unit: '百分点' }], note: 'Bernanke（2007-07-10）：“I use the term ‘anchored’ to mean relatively insensitive to incoming data.” 锚定是程度，不是开关：长期预期总有一定反应，反应大小可变，并取决于货币政策当前与过去的运行（后半句来自检索摘要，非逐字）。' },
        { type: 'table', title: '数值：2019-12 → 2022-03（FRED，现行 vintage）', head: ['量', '2019-12', '2022-03', '变化', 'S'], rows: [['核心 PCE 同比（%）', '1.54', '5.56', '+4.02', '—'], ['5y5y（T5YIFR，月均 %）', '1.81', '2.28', '+0.47', '0.117'], ['Cleveland 10 年（EXPINF10YR，%）', '1.71', '1.95', '+0.24', '0.06'], ['Michigan 1 年（MICH，%）', '2.3', '5.4', '+3.1', '—（短期预期本就不该被锚定）']], note: '解读：长期预期仅小幅上修，符合“锚定尚好但不完全”；但这不是统计估计（两个端点，无控制变量），5y5y 含风险溢价，也不能推出“锚定一定持续”。' },
        { type: 'callout', tone: 'pitfall', title: '读预期数据的四个陷阱', paragraphs: [
          '(1) BEI ≠ 预期通胀：它含 IRP 与 LP，2020-03 的例子显示 BEI 可与调查预期、实际通胀脱节。(2) 5y5y 是**远期**，不是 5 年后的点预测，且含风险溢价；2019 年均 1.88 → 2023–25 年均约 2.25–2.31 的小幅抬高，不能解读为“预期被锚定在 2%”。(3) MICH 是家庭价格预期，不是工资设定中的 π^e；Cleveland Fed 的比较里，家庭调查的 1 年期预测精度最差。(4) 锚定 ≠ 通胀不会升：它指长期预期对短期消息不敏感，短期通胀仍可上升（2021–22 年核心 PCE 达 5%+）。',
          'FOMC 的《长期目标与货币政策策略声明》（2012 年 1 月 24 日通过，2026 年 1 月 27 日再确认）写道：长期通胀预期“well anchored at 2 percent”有助于价格稳定、缓和长期利率，并增强委员会在重大扰动下促进最大就业的能力；其 2% 是 PCE 价格指数的年变化率。不同版本措辞的差异本课未逐条比较。'] },
        { type: 'chart', title: '真实数据：1982–86 年长期预期滞后于已实现通胀', question: '通胀降到 3.8% 之后，模型估计的 10 年预期花了多久才降下来？这对“去锚定的反馈”说明什么？',
          w: 760, h: 400,
          x: { min: 1982, max: 1987, label: '年（所选月份：1982-01，及 1982–86 各年 12 月）', digits: 0, ticks: 5, fmt: YF }, y: { min: 0, max: 9, label: '%', digits: 0, ticks: 9 },
          series: [
            { id: 'cpi', label: 'CPI 同比', color: 'var(--c3)', labelAt: 'end', labelDy: D86.cpi, pts: T8286.map(r => [ym(r[0]), num(r[1])]), info: { what: 'CPI（FRED CPIAUCSL，季调）12 个月变化，%。', counter: '头条 CPI，含能源。' } },
            { id: 'e10', label: 'Cleveland 10 年预期（模型）', color: 'var(--c0)', labelAt: 'end', labelDy: D86.e10, pts: T8286.map(r => [ym(r[0]), num(r[2])]), info: { what: 'EXPINF10YR，起于 1982-01，月度。模型估计的 10 年预期通胀，含风险溢价调整。', counter: '不是调查值；1982 年模型的可靠性未验证；序列无法看到 1979–81 的预期。' } },
            { id: 'mich', label: 'MICH 家庭 1 年', color: 'var(--c1)', labelAt: 'end', labelDy: D86.mich, pts: T8286.map(r => [ym(r[0]), num(r[3])]), info: { what: 'Michigan 家庭 1 年预期中位数，%。', counter: '1 年期，不是长期预期。' } }
          ],
          caption: '来源：FRED CPIAUCSL、EXPINF10YR（Cleveland Fed，起于 1982-01）、MICH；访问日 2026-12-06，现行 vintage。只画 1982-01 与 1982–86 各年 12 月共 6 个月份，折线是顺序连接不是插值。读法：实际 CPI 同比 1982-12 的 3.83% 之后，10 年预期仍在 4.4–5.1% 直到 1986-12 才降到 3.48%；2022 年均 2.20、2024 年均 2.26，远低于 1980s。局限：模型结果含溢价调整；这不证明家庭“不相信”央行。' },
        { type: 'details', summary: '展开：完整数据表（表中为季末月；日度序列取月内日均）', blocks: [
          { type: 'table', title: '表 3a：季末月预期与通胀（%）', head: ['月', 'MICH', '核心 PCE 同比', 'T5YIE', 'T10YIE', 'T5YIFR（5y5y）', 'EXPINF10YR'], rows: T63A, note: '来源：FRED，访问日 2026-12-06，现行 vintage（日度数据有修订条款）。T5YIE=DGS5−DFII5（2019-06-21 起为美国财政部直接提供的收益率）；表 3a 的 2025-03 起 MICH 上跳（5.0，对比 2024-12 的 2.8），原因本课未验证，不作解释。年均（MICH，2019–2025）：2.61、2.67、4.17、5.02、3.82、2.90、4.83；T5YIFR：1.88、1.66、2.18、2.26、2.31、2.29、2.25；EXPINF10YR：1.73、1.36、1.59、2.20、2.18、2.26、2.34。' },
          { type: 'table', title: '表 3b：1982–86 所选月份', head: ['月', 'CPI 同比 %', 'EXPINF10YR %', 'MICH %'], rows: T8286 }
        ] },
        { type: 'details', summary: '展开：事前实际政策利率取决于预期代理（Fisher：r ≈ i − π^e）', blocks: [
          { type: 'table', title: '联邦基金利率年均减预期代理（点）', head: ['年', 'FEDFUNDS − MICH', 'FEDFUNDS − Cleveland 1 年'], rows: [['1979', '+1.73', '—'], ['1980', '+4.02', '—'], ['1981', '+9.17', '—'], ['1982', '+7.72', '+6.45'], ['2021', '−4.09', '−1.96'], ['2022', '−3.33', '−1.57'], ['2023', '+1.21', '+2.48'], ['2024', '+2.24', '+2.66']], note: '来源：FRED FEDFUNDS（年均）、MICH、EXPINF1YR（Cleveland Fed，起于 1982）。不同预期代理给出不同数字：事前实际利率本身是一个估计。1982 年之前没有 Cleveland 序列，因此以“—”表示。' }
        ] }
      ] },

    /* ============ 4. supply shocks ============ */
    { id: 'supply', title: '供给冲击：油价为什么等价于加成率上升', lead: '供给冲击不通过总需求或失业缺口，直接改变成本或可行实际工资。把油作为进口投入放进加成定价，就得到“有效加成率”——于是 03.2 里的 ε 有了具体来源。它的可观察特征是**滞胀**（stagflation）：通胀上升与失业上升（或产出疲软）同时出现——不利供给冲击把 π 与 u 推向同一方向，而需求冲击使二者反向。',
      blocks: [
        { type: 'text', paragraphs: ['先看图：拖动油价倍数与油成本占比，看价格水平、实际工资与“诉求缺口”怎样同时被改变。注意价格上涨 4.76% 并不对应实际工资下降 4.76%。'] },
        { type: 'diagram', title: '油价倍增的数值传导（示意）', question: '油价翻倍时，价格水平一次性涨多少？实际工资降多少？为什么两个百分数不相等？',
          w: 760, h: 380, fontSize: 15,
          nodes: [
            { id: 'po', x: 100, y: 100, w: 150, label: '油价 p_o', kind: 'shock', info: { what: '进口投入（油）的价格，外生。', counter: '若油价是需求拉动的，则不是供给冲击。' } },
            { id: 'co', x: 330, y: 100, w: 190, label: '油成本 / 工资成本', sub: 'c_o/W', kind: 'var', info: { what: '单位产出的油成本与工资成本之比。c_o = m·p_o（m：单位产出的油耗）。', formula: 'c_o = m·p_o', assumption: '示意：初始占比与倍数是例子，不是对任何经济的估计。', counter: '本课没有任何“油在经济中占比”的数据，示意占比不得与现实对标。' } },
            { id: 'meff', x: 580, y: 100, w: 190, label: '有效加成因子 1+μ_eff', sub: '= (1+μ)(1+c_o/W)', kind: 'var', info: { what: '把油成本并入后的有效加成。', formula: '(1+μ_eff) ≡ (1+μ)(1+c_o/W)', sign: 'c_o/W ↑ → μ_eff ↑', assumption: 'μ 固定；成本结构 P=(1+μ)(W+c_o)。', counter: '企业若压缩 μ，则 μ_eff 上升更少。' } },
            { id: 'P', x: 580, y: 250, w: 190, label: '价格水平 P', kind: 'outcome', info: { what: '工资固定时，P 与 (1+μ_eff) 成比例。', formula: 'P_新 / P_旧 = (1+c_o,新/W)/(1+c_o,旧/W)', counter: '这是价格水平的一次性上移；是否变成持续的通胀取决于预期与缺口（第 5 节）。' } },
            { id: 'rw', x: 330, y: 250, w: 190, label: '实际工资 W/P', kind: 'var', info: { what: '价格上升而名义工资不变，实际工资下降；分母是新价格。', formula: 'W/P ∝ 1/(1+μ_eff)', sign: '−', counter: '百分数不相等：价格 +4.76% 对应 1/1.0476 − 1 = −4.55%。' } },
            { id: 'gap', x: 100, y: 250, w: 150, label: '诉求缺口 g', kind: 'var', info: { what: '若冲击前目标实际工资恰等于可行实际工资，冲击后缺口约等于 μ_eff 因子的相对上升（线性近似）。', formula: 'g ≈ Δ(1+μ_eff)/(1+μ_eff)', counter: '线性近似；精确比为 (1+μ_eff,新)/(1+μ_eff,旧) − 1。示意数值很大，缺口是水平量，不等于每年的通胀加速。' } }
          ],
          edges: [
            { id: 'b1', from: 'po', to: 'co', kind: 'causal', label: '×倍数', info: { what: '油价上升直接抬高 c_o。', sign: '+', counter: '其他条件不变（W、m 不变）。' } },
            { id: 'b2', from: 'co', to: 'meff', kind: 'identity', label: '+', info: { what: '定义式：油成本并入有效加成。', sign: '+（定义）', counter: '线性近似下 μ_eff ≈ μ + c_o/W。' } },
            { id: 'b3', from: 'meff', to: 'P', kind: 'causal', label: '+', info: { what: '工资固定，价格与有效加成因子同比例变化。', sign: '+', horizon: '数月', counter: '加成压缩时传导弱。' } },
            { id: 'b4', from: 'P', to: 'rw', kind: 'identity', label: '−', info: { what: '名义工资不变时，价格上升就是实际工资下降。', sign: '−（恒等式）', horizon: '同期', counter: '工资若随价格上调，缺口自行缩小——这正是工资–价格螺旋的起点（第 5 节）。' } },
            { id: 'b5', from: 'rw', to: 'gap', kind: 'causal', label: '−', info: { what: '可行实际工资低于工人目标，出现缺口。', sign: '−', horizon: '数季', assumption: '目标实际工资不变。', counter: '工人接受较低实际工资则缺口闭合。' } }
          ],
          controls: [
            { id: 'mult', label: '油价倍数', min: 1, max: 3, step: 0.1, value: 2, unit: '×', digits: 1 },
            { id: 'sh', label: '冲击前 c_o/W（示意）', min: 0.02, max: 0.1, step: 0.01, value: 0.05, digits: 2 }
          ],
          compute: v => { const c1 = v.sh * v.mult, r = (1 + c1) / (1 + v.sh), jump = (r - 1) * 100, rw = (1 / r - 1) * 100; return {
            readouts: [{ label: '价格水平一次性变化', value: jump, unit: '%', digits: 2 }, { label: '实际工资变化 1/(1+Δ) − 1', value: rw, unit: '%', digits: 2, tone: 'warn', note: '不等于 −价格涨幅' }, { label: '诉求缺口 g（线性近似）', value: jump, unit: ' 点', digits: 1 }, { label: 'c_o/W 变化', value: `${v.sh.toFixed(2)} → ${c1.toFixed(2)}` }],
            nodes: { co: { sub: `c_o/W = ${c1.toFixed(2)}` }, meff: { sub: `因子 ×${r.toFixed(4)}` }, P: { sub: `${jump >= 0 ? '+' : ''}${jump.toFixed(2)}%` }, rw: { sub: `${rw.toFixed(2)}%` }, gap: { tone: jump > 0 ? 'warn' : '' } },
            edges: { b3: { width: 1.5 + Math.abs(jump) * 0.3 }, b4: { width: 1.5 + Math.abs(rw) * 0.3 } },
            message: v.mult === 2 && v.sh === 0.05 ? '默认值：c_o/W 由 0.05 升到 0.10，价格 ×1.10/1.05 = 1.0476（+4.76%，等于 c_o 增量 0.05 除以新旧成本总额 1.05）；实际工资 1/1.0476 = 0.9545（−4.55%）。' : '' }; },
          caption: '示意：全部数值是 illustrative，油成本占比不是任何真实经济的估计（本课没有油占比数据）。' },
        { type: 'equation', kind: 'behavior', title: '有供给冲击的价格设定与工资设定', lines: ['价格设定：P_t = (1+μ)(W_t/A_t + c_{o,t})', '工资设定：W_t = P^e_t · A^e_t · F(u_t, z)，  F = 1 − αu + z'], symbols: [{ sym: 'W_t, P_t', meaning: '名义工资、价格水平', unit: '指数' }, { sym: 'A, A^e', meaning: '劳动生产率（水平）与预期水平；A 标准化为 1 时回到 03.2', unit: '指数' }, { sym: 'c_o', meaning: '单位产出的进口投入（油）成本 = m·p_o', unit: '美元/单位产出' }, { sym: 'μ, z, α, u', meaning: '加成率、工资压力、对失业的敏感度、失业率', unit: '小数' }], note: '工资设定者按**预期**价格与**预期**生产率谈目标实际工资；若生产率增长被完整预期到（A=A^e），则无“惊喜”。' },
        { type: 'derivation', title: '从两条行为方程到带供给冲击的通胀方程', assumptions: ['μ 固定；c_o 外生', '线性化：μ、αu、z、c_o/W、(A^e−A)/A 都较小', '继承 03.2 的全部线性化局限'],
          steps: [
            { expr: 'P_t = (1+μ)(W_t/A_t)(1 + c_o A_t/W_t)', why: '把 W/A 提出来' },
            { expr: 'P_t/P^e_t = (1+μ)·(A^e_t/A_t)·F(u_t,z)·(1 + c_o A_t/W_t)', why: '代入 W_t = P^e A^e F' },
            { expr: '令 A_t = A^e_t = 1，(1+μ_eff) ≡ (1+μ)(1 + c_o/W)', why: '定义有效加成率；它不是行为假设而是定义' },
            { expr: 'π_t − π^e_t ≈ (μ_eff + z) − αu_t + (A^e_t − A_t)/A_t', why: '取对数并一阶展开；P_t/P^e_t ≈ 1 + π_t − π^e_t；μ_eff ≈ μ + c_o/W' },
            { expr: 'u_n,eff = (μ_eff + z)/α，  π − π^e = −α(u − u_n,eff) + (A^e − A)/A', why: '令 π=π^e 且无生产率意外，得有效自然失业率' }
          ], result: '三点：(i) 油价 ↑ ⇒ c_o/W ↑ ⇒ μ_eff ↑ ⇒ u_n,eff ↑（与 03.2 的 ε 同一件事）；(ii) 生产率“低于预期”（A<A^e）给通胀正推力，被完整预期到则无；(iii) 这是 03.2 的直接推广，所有线性化局限继承。域：c_o 外生、生产率是水平而非增长率、不含汇率与油价对总需求/潜在产出的效应（→03.4）。' },
        { type: 'table', title: '数值核对（示意：c_o/W 由 0.05 升到 0.10）', head: ['量', '计算', '结果'], rows: [
          ['价格水平（工资固定）', '(1+0.10)/(1+0.05) = 1.0476', '一次性 +4.76%'],
          ['对账', 'c_o 增量 / (W + c_o) = 0.05/1.05', '4.76%，一致'],
          ['实际工资', '1/1.0476 − 1', '−4.55%（不是 −4.76%：分母是新价格）'],
          ['诉求缺口', '冲击前目标 = 可行实际工资；冲击后 ≈ μ_eff 因子的相对上升', '≈ 4.8 点（线性近似；精确比为 1.0476 − 1）']
        ] },
        { type: 'text', paragraphs: ['缺口一旦出现，必须有人让步。下面用一组示意参数（α=0.5，μ₀=1.25%，z=1.25%，故 u_n,0 = (0.0125+0.0125)/0.5 = 5%）看三种闭合方式：央行紧缩把 u 抬到新的 u_n；工人接受较低实际工资（z 下降）；或者谁也不让步，通胀在后顾预期下每年加速。'] },
        { type: 'diagram', title: '同一个缺口，三种处置（示意）', question: '加成率上升 Δμ 后，谁来吸收？失业上升多少？实际工资降多少？还是通胀加速多少？',
          w: 780, h: 380, fontSize: 15,
          nodes: [
            { id: 'sh', x: 110, y: 190, w: 160, label: '加成率冲击 Δμ', sub: '对应 μ_eff↑', kind: 'shock', info: { what: '有效加成率上升 Δμ（对应油价冲击，第 4 节上半部）。', formula: 'μ₀ → μ₁ = μ₀ + Δμ', counter: '示意参数：μ₀=1.25%，z=1.25%，u 冲击前恰为 u_n,0。' } },
            { id: 'g', x: 330, y: 190, w: 170, label: '缺口 g > 0', sub: '', kind: 'var', info: { what: '工资设定者要求与价格设定者允许之差。', formula: 'g = (μ₁ + z) − αu；线性近似 ≈ Δμ', assumption: '冲击前 u=u_n,0。', counter: '精确缺口 F(1+μ₁) − 1 略小于线性值（示意例：0.0097 对 0.0100）。' } },
            { id: 'a', x: 635, y: 70, w: 260, label: '(a) 央行紧缩：u 升至新 u_n', sub: '', kind: 'policy', info: { what: '央行让 u 升高到 u_n,1，使缺口闭合；代价是失业与产出损失。', formula: 'u_n,1 = (μ₁ + z)/α；Δu = Δμ/α', example: '价格水平已因冲击上移、u 又被抬高：这是“滞胀”的一种形态（π 高、u 高）。', counter: '供给冲击消退同时起作用时，政策效果难与之区分。' } },
            { id: 'b', x: 635, y: 190, w: 260, label: '(b) 工人让步：实际工资下降', sub: '', kind: 'actor', info: { what: '指数化消失或谈判力下降使 z 下降 Δμ，u_n 不变（仍为 5%）；实际工资下降。', formula: 'z → z − Δμ；实际工资变化 = (1+μ₀)/(1+μ₁) − 1', counter: '本课不判断 2021–23 的工人是否让步了。' } },
            { id: 'c', x: 635, y: 310, w: 260, label: '(c) 迁就：u 保持，通胀加速', sub: '', kind: 'outcome', info: { what: 'u 保持在 u_n,0；后顾预期（θ=1）下缺口持续，通胀每年加速 g。', formula: 'π_t = π_{t−1} + g（θ=1，见第 5 节）', counter: '极端情形；θ<1 时是水平上移而非加速。' } }
          ],
          edges: [
            { id: 'c1', from: 'sh', to: 'g', kind: 'causal', label: '+', info: { what: '加成率上升使可行实际工资下降，缺口产生。', sign: '+', counter: '工资压力 z 同时下降则抵消。' } },
            { id: 'c2', from: 'g', to: 'a', kind: 'policy', label: 'u ↑', info: { what: '把 u 抬到新 u_n 的缺口为 0。', formula: 'g = 0.035 − 0.5×0.07 = 0（Δμ=1%）', counter: '需要的 u 上升幅度 Δμ/α：α 越小越痛。' } },
            { id: 'c3', from: 'g', to: 'b', kind: 'real', label: 'z ↓', info: { what: '工人降低目标实际工资，缺口闭合。', formula: 'μ₁ + z′ = 2.5% ⇒ u_n = 5%', counter: '实际工资下降是代价的另一种形态。' } },
            { id: 'c4', from: 'g', to: 'c', kind: 'feedback', label: 'g 持续', info: { what: '缺口不闭合，则 π−π^e 持续为正；θ=1 时每年加速。', sign: '+', counter: '实际中央行与工人的行为会在某处终止这一过程。' } }
          ],
          controls: [
            { id: 'dm', label: '加成率冲击 Δμ', min: 0.5, max: 3, step: 0.5, value: 1, unit: ' 点', digits: 1 },
            { id: 'al', label: '敏感度 α', min: 0.3, max: 1, step: 0.1, value: 0.5, digits: 1 }
          ],
          compute: v => { const mu0 = 0.0125, z = 0.0125, dm = v.dm / 100, mu1 = mu0 + dm, u0 = (mu0 + z) / v.al, u1 = (mu1 + z) / v.al, F = 1 - v.al * u0 + z, gx = F * (1 + mu1) - 1, gl = (mu1 + z) - v.al * u0, rw = ((1 + mu0) / (1 + mu1) - 1) * 100; return {
            readouts: [{ label: 'u_n：冲击前 → 新', value: `${(u0 * 100).toFixed(1)}% → ${(u1 * 100).toFixed(1)}%` }, { label: '缺口 g：线性 / 精确', value: `${(gl * 100).toFixed(2)} / ${(gx * 100).toFixed(2)} 点` }, { label: '(a) 失业需升 Δu = Δμ/α', value: (dm / v.al) * 100, unit: ' 点', digits: 1 }, { label: '(b) 实际工资变化', value: rw, unit: '%', digits: 2 }, { label: '(c) 每年通胀加速（θ=1）', value: gl * 100, unit: ' 点/年', digits: 2 }],
            nodes: { g: { sub: `≈ ${(gl * 100).toFixed(2)} 点` }, a: { sub: `u: ${(u0 * 100).toFixed(1)}% → ${(u1 * 100).toFixed(1)}%` }, b: { sub: `W/P ${rw.toFixed(2)}%` }, c: { sub: `+${(gl * 100).toFixed(2)} 点/年` } },
            edges: { c2: { width: 1.5 + dm / v.al * 100 * 1.2 }, c3: { width: 1.5 + Math.abs(rw) * 1.5 }, c4: { width: 1.5 + gl * 100 * 1.2 } },
            message: (u1 > 0.12 ? '提示：新的 u_n 为 ' + (u1 * 100).toFixed(1) + '%，远超示意情形的量级，仅作代数演示（小 α 与大 Δμ 的组合）。 ' : '') + '这是供给冲击的核心权衡：同一冲击要由失业、实际工资、通胀三者之一（或其组合）吸收。' }; },
          caption: '示意：α=0.5，Δμ=1 点时 u_n 由 5% 升到 7%（Δu=2 点）；(b) 实际工资约下降 1 个百分点（精确 −0.98%）；(c) 每年加速 1.0 点。精确缺口 0.9875×1.0225−1=0.0097，线性值 0.0100，差在线性化。' },
        { type: 'callout', tone: 'note', title: '滞胀（stagflation）：供给冲击的指纹，需求冲击的反面', paragraphs: ['**定义**：通胀上升与失业上升（或产出疲软）同时出现。这是**描述性术语**，不是模型恒等式，也没有统一的数值门槛。', '**为什么是供给冲击的指纹**：不利供给冲击使 ε↑（有效加成率上升），既推高 π，又抬高有效的 u_n（上图 (a)：u_n 5%→7%），所以 π 与 u 同向上升。需求冲击则沿同一条曲线移动，π 与 u 反向：扩张性需求（如减税）使 u↓、π↑；紧缩性需求使 u↑、π↓。这也是第 7 节“神圣巧合失效”的可观察形态。','**数据（表 8a，年度，FRED）**：1973→1974，u 年均 4.86%→5.64%，CPI 同比（12 月对 12 月）8.94%→12.10%，二者同升；1975 年 u 升到 8.47%，而 CPI 同比已回落到 7.13%——高失业与较高通胀并存，但通胀不再上升，说明“滞胀”只是对一个阶段的描述。','**反例**：2021–22 年（表 8b）u 年均由 5.35% 降到 3.65%，而 CPI 同比为 7.17%、6.40%——通胀高但失业下降，不适合贴“滞胀”标签；本课不据此判断该段的成因。反过来，高通胀加高失业也不一定全来自供给冲击（需求紧缩与预期因素可叠加）。'] },
        { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['(1) 正向供给冲击（油价大跌）：μ_eff↓，π−π^e↓，央行可“迁就”而不付代价；但对称性不成立，向下的价格与工资有刚性（03.2）。(2) 若油价上涨是全球需求拉动的，则不属于供给冲击。(3) 生产率下滑若被预期到，则没有“惊喜”。(4) 预期锚定加工人接受较低实际工资时，冲击只是一次性的价格水平上移（θ=0）。(5) 油在经济中的占比、替代与贸易条件效应本课没有数据，也不推导（→03.4、04.3、06 组）。'] }
      ] },

    /* ============ 5. wage-price spiral ============ */
    { id: 'spiral', title: '工资–价格螺旋：同一个缺口，三种预期体制，三种结局', lead: '缺口 g 一旦持续，通胀会偏离目标多少，只取决于预期对过去通胀的权重 θ：θ=0 时是水平上移，θ 介于 0 与 1 时放大 1/(1−θ) 倍后收敛，θ=1 时无上限地加速。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看图：通胀 → 预期 → 名义工资 → 成本与价格 → 通胀，是一个正反馈回路。回路能否放大，由 θ 决定；顶部切换到“三个断点”视图，看锚定、央行与工人让步各自剪断回路的哪里。',
          '**用词须说明**：本节“螺旋”指**机制**（价格↑ → 因预期或指数化名义工资↑ → 价格↑ 的正反馈）。IMF WP/22/221 在**实证**意义上另有定义：至少 4 个连续季度中的 3 个季度出现消费价格加速且名义工资上升。二者不是一回事；名义工资上升本身也不是螺旋。'] },
        { type: 'diagram', title: '螺旋回路与三个断点', question: '回路为什么会放大？剪断它有哪三种办法，各自付什么代价？θ 越接近 1，稳态通胀怎样变化？',
          w: 780, h: 420, fontSize: 15,
          layers: [
            { id: 'loop', label: '回路', hint: '回路视图：通胀 → 预期 → 工资 → 成本与价格 → 通胀。乘数 1/(1−θ) 在读数里。' },
            { id: 'break', label: '三个断点', hint: '断点视图：(1) 锚定；(2) 央行使 u>u_n；(3) 工人接受较低实际工资。每个断点作用在回路的一个环节。' }
          ],
          nodes: [
            { id: 'pi', x: 120, y: 210, w: 150, label: '通胀 π', sub: '', kind: 'outcome', layers: ['loop', 'break'], info: { what: '价格水平的变化率；上一期通胀是下一期预期的原料。', formula: 'π_t = π^e_t + g', assumption: '缺口 g 持续不变。', counter: '线性化；g 在现实中不是常数。' } },
            { id: 'pie', x: 390, y: 70, w: 170, label: '预期 π^e', kind: 'var', layers: ['loop', 'break'], info: { what: '按 π^e_t = θπ_{t−1} + (1−θ)π̄ 形成。', formula: 'π^e_t = θπ_{t−1} + (1−θ)π̄', assumption: 'θ 是示意参数。', counter: '真实的预期形成时变且非线性（θ 随可信度而变）。' } },
            { id: 'wage', x: 650, y: 210, w: 160, label: '名义工资 W', kind: 'actor', layers: ['loop', 'break'], info: { what: '工资设定者把预期价格一比一计入目标名义工资。', formula: 'W = P^e A^e F(u,z)', counter: '合同期长（三年合同）则滞后；指数化（COLA）则 θ→1。' } },
            { id: 'cost', x: 390, y: 350, w: 170, label: '单位成本与价格', kind: 'var', layers: ['loop', 'break'], info: { what: '加成不变时，名义工资上涨一比一推高价格。', formula: 'P = (1+μ)(W/A + c_o)', counter: '企业压缩加成则传导弱。' } },
            { id: 'bk1', x: 120, y: 70, w: 170, label: '断点 1：锚定', sub: 'θ → 0', kind: 'policy', layers: ['break'], info: { what: '长期预期对短期通胀不敏感：下期预期主要由锚 π̄ 决定。', formula: 'θ = 0 ⇒ π* = π̄ + g', counter: '锚定靠可信度，不能凭空设定；可信度的博弈论基础 → 07.1。' } },
            { id: 'bk2', x: 120, y: 350, w: 170, label: '断点 2：u > u_n', sub: '央行紧缩', kind: 'policy', layers: ['break'], info: { what: '央行使失业高于 u_n，缺口 g=(μ_eff+z)−αu 变小乃至为零。', formula: 'u = u_n,eff ⇒ g = 0', counter: '有产出与就业代价（见第 7 节）。' } },
            { id: 'bk3', x: 650, y: 350, w: 200, label: '断点 3：实际工资让步', sub: 'z ↓ 或去指数化', kind: 'actor', layers: ['break'], info: { what: '指数化消失、谈判力下降使 z 下降，目标实际工资下降，缺口闭合。', formula: 'z ↓ ⇒ g ↓', counter: '实际工资下降是代价的另一种形态。' } }
          ],
          edges: [
            { id: 's1', from: 'pi', to: 'pie', kind: 'feedback', label: 'θ', layers: ['loop', 'break'], info: { what: '上期通胀以权重 θ 进入本期预期。', formula: 'π^e_t = θπ_{t−1} + (1−θ)π̄', sign: '+', horizon: '一期', counter: 'θ=0 时这条边被剪断。' } },
            { id: 's2', from: 'pie', to: 'wage', kind: 'causal', label: '+1', layers: ['loop', 'break'], info: { what: '预期价格每高 1%，目标名义工资高 1%。', sign: '+（系数 1）', horizon: '合同期', assumption: '无货币幻觉。', counter: '长合同滞后。' } },
            { id: 's3', from: 'wage', to: 'cost', kind: 'causal', label: '+', layers: ['loop', 'break'], info: { what: '工资进入单位成本。', sign: '+', horizon: '当期', counter: '加成压缩则弱。' } },
            { id: 's4', from: 'cost', to: 'pi', kind: 'causal', label: '+', layers: ['loop', 'break'], info: { what: '成本推高价格，即通胀；缺口 g 持续时通胀高于预期。', sign: '+', horizon: '当期', counter: '缺口为负时方向相反。' } },
            { id: 'k1', from: 'bk1', to: 'pie', kind: 'policy', label: '权重 1−θ→1', layers: ['break'], info: { what: '锚定使预期主要由 π̄ 决定，剪断 π→π^e 的环节。', sign: '−（对回路）', counter: '快速而清晰的紧缩可恢复锚定；上升快、下降慢。' } },
            { id: 'k2', from: 'bk2', to: 'pi', kind: 'policy', label: 'g → 0', layers: ['break'], info: { what: '失业缺口使 π−π^e 回到 0，通胀不再被推高。', sign: '−', horizon: '1–3 年', counter: '1980–83：累计约 9.5 失业点·年（见第 8 节），且混有油价回落。' } },
            { id: 'k3', from: 'bk3', to: 'wage', kind: 'real', label: '目标↓', layers: ['break'], info: { what: '目标实际工资下降，工资不再追着价格走。', sign: '−', horizon: '数季', counter: '本课不判断 2021–23 的工人是否让步。' } }
          ],
          controls: [
            { id: 'th', label: '预期的后顾权重 θ', min: 0, max: 1, step: 0.05, value: 0.5, digits: 2 },
            { id: 'g', label: '持续的诉求缺口 g（示意）', min: 0.2, max: 2, step: 0.1, value: 1, unit: ' 点', digits: 1 }
          ],
          compute: v => { const pb = 2, mult = v.th < 1 ? 1 / (1 - v.th) : Infinity, st = v.th < 1 ? pb + v.g * mult : NaN; return {
            readouts: [{ label: '螺旋乘数 1/(1−θ)', value: v.th < 1 ? mult : '无上限', digits: 2, tone: mult > 5 ? 'bad' : mult > 2 ? 'warn' : '' }, { label: '稳态通胀 π* = π̄ + g/(1−θ)（π̄=2）', value: v.th < 1 ? `${st.toFixed(2)}%` : '无稳态：每年 +' + v.g.toFixed(1), tone: v.th >= 1 ? 'bad' : '' }],
            nodes: { pi: { sub: v.th < 1 ? `稳态 ${st.toFixed(1)}%` : `每年 +${v.g.toFixed(1)}`, tone: v.th >= 1 ? 'bad' : v.th > 0.7 ? 'warn' : '' } },
            edges: { s1: { width: 1.5 + v.th * 5 }, s2: { width: 3 }, s3: { width: 3 }, s4: { width: 3 } },
            message: v.th >= 1 ? 'θ=1：加速论，π_t = π_{t−1} + g，没有稳态。' : 'θ 越接近 1，回路放大越强；θ<1 时一阶差分方程稳定，收敛速度为 θ^t。' }; } },
        { type: 'equation', kind: 'equilibrium', title: '螺旋乘数（稳态）', lines: ['π_t = θπ_{t−1} + (1−θ)π̄ + g', 'π* = π̄ + g / (1 − θ)，  θ < 1'], symbols: [{ sym: 'g', meaning: '持续的诉求缺口 g = (μ_eff+z)−αu（常数）', unit: '百分点/年' }, { sym: 'π*', meaning: '稳态通胀（π_t = π_{t−1}）', unit: '%/年' }, { sym: '1/(1−θ)', meaning: '螺旋乘数', unit: '无量纲' }], note: 'θ=1 时无稳态，π_t = π_{t−1} + g（03.2 的加速论）。稳定条件 θ<1；收敛速度 θ^t。假设：g 固定（等于央行不反应）、θ 常数（实际中 θ 随信誉而变，是非线性的反馈）、不含需求侧对 g 的反作用。' },
        { type: 'derivation', title: '推导稳态与路径', assumptions: ['预期规则 π^e_t = θπ_{t−1} + (1−θ)π̄', '菲利普斯曲线 π_t = π^e_t + g（g 常数）'],
          steps: [
            { expr: 'π_t = θπ_{t−1} + (1−θ)π̄ + g', why: '代入预期规则' },
            { expr: '稳态 π_t = π_{t−1} = π*：π* = θπ* + (1−θ)π̄ + g', why: '令两期相等（需 θ<1）' },
            { expr: '(1−θ)π* = (1−θ)π̄ + g', why: '移项' },
            { expr: 'π* = π̄ + g/(1−θ)', why: '除以 (1−θ)' },
            { expr: '偏离 d_t ≡ π_t − π* 满足 d_t = θ d_{t−1}', why: '两式相减；故 |θ|<1 时 d_t = θ^t d_0 → 0' }
          ], result: '数值（示意，g=1.0，π̄=2，π_0=2）：θ=0：π=3.0 永远（π*=2+1/1=3）；θ=0.5：3.0, 3.5, 3.75, 3.875, 3.9375, … → 4.0（π*=2+1/0.5=4，第 12 期 3.9995）；θ=0.75：3.0, 3.75, 4.3125, 4.734, 5.051, … → 6.0；θ=1：3, 4, 5, 6, …，每年 +1.0，无上限。' },
        { type: 'chart', title: '同一个缺口 g 的通胀路径', question: 'g = 1 点持续存在时，θ = 0、0.5、0.75、1 的通胀路径各是怎样的？你选的 θ 落在哪里？',
          w: 760, h: 420,
          x: { min: 0, max: 12, label: '期 t', digits: 0, ticks: 12 }, y: { min: 0, max: 12, label: '通胀 π (%/年)', digits: 0, ticks: 6 },
          controls: [
            { id: 'g', label: '持续缺口 g', min: 0.2, max: 2, step: 0.1, value: 1, unit: ' 点', digits: 1 },
            { id: 'th', label: '你选的 θ', min: 0, max: 1, step: 0.05, value: 0.9, digits: 2 }
          ],
          compute: v => { const path = th => { const p = [[0, 2]]; let pr = 2; for (let t = 1; t <= 12; t++) { pr = th * pr + (1 - th) * 2 + v.g; p.push([t, pr]); } return p; };
            const fixed = [[0, 'var(--c0)', 'θ=0 锚定'], [0.5, 'var(--c2)', 'θ=0.5'], [0.75, 'var(--c1)', 'θ=0.75'], [1, 'var(--c3)', 'θ=1 加速论']];
            const ds = spread(fixed.map(f => ({ id: 'th' + f[0], v: path(f[0])[12][1] })).concat([{ id: 'mine', v: path(v.th)[12][1] }]), 420, 0, 12);
            const series = fixed.map(f => ({ id: 'th' + f[0], label: f[2], color: f[1], labelAt: 'end', labelDy: ds['th' + f[0]], pts: path(f[0]), info: { what: `预期规则 θ=${f[0]} 下的通胀路径（π_0 = π̄ = 2）。`, formula: f[0] < 1 ? `π* = 2 + g/(1−${f[0]}) = ${(2 + v.g / (1 - f[0])).toFixed(2)}` : 'π_t = π_{t−1} + g：无稳态', assumption: 'g 常数、央行不反应、线性。', counter: 'θ 在现实中随可信度变化，不是常数。' } }));
            series.push({ id: 'mine', label: `你选的 θ=${v.th.toFixed(2)}`, color: 'var(--c4)', dashed: true, labelAt: 'end', labelDy: ds.mine, pts: path(v.th), info: { what: '你选的 θ 的路径。', formula: v.th < 1 ? `π* = ${(2 + v.g / (1 - v.th)).toFixed(2)}` : '无稳态', counter: 'θ 接近 1 时收敛极慢，十几期内看起来像发散。' } });
            return { series, hlines: [{ y: 2 }], readouts: [{ label: '你选的 θ 的稳态', value: v.th < 1 ? `${(2 + v.g / (1 - v.th)).toFixed(2)}%` : '无稳态' }, { label: '第 12 期（你选的 θ）', value: path(v.th)[12][1], unit: '%', digits: 2 }], message: series.some(q => q.pts.some(r => r[1] > 12)) ? '提示：部分曲线超出纵轴 12% 而被截断（轴被裁剪）；读数是真值。' : '' }; },
          caption: '示意：π̄=2%，π_0=2%，g 常数。曲线按 π_t = θπ_{t−1} + (1−θ)π̄ + g 递推。不是对 1970s 的拟合：θ=1 与 1970s 的对应没有证据。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解：这不是“螺旋一定发生”', paragraphs: ['(1) “工资–价格螺旋” ≠ “工资上涨”：机制意义要求价格与工资的相互推动；IMF WP/22/221 的实证定义要求至少 4 个连续季度中 3 个季度价格加速且名义工资上升，并发现在这个定义下，历史上只有少数此类事件之后出现了**持续**的工资与价格加速。(2) 本课**不**对 2021–23 年美国是否出现“螺旋”作任何结论，也不给出各文献的数值分解。(3) 乘数只是模型内的代数结果：θ 与 g 都是示意，g 持续不变等于央行与工人都不反应；真实中至少有三个断点（锚定、央行、工人让步）会终止它。'] }
      ] },

    /* ============ 6. simulator ============ */
    { id: 'sim', title: '模拟器：预期体制 × 供给冲击', lead: '把同一次供给冲击放进三种预期体制，看水平、持续性与累计代价怎样不同；再让央行施加一个失业缺口，看代价与收益。',
      blocks: [
        { type: 'text', paragraphs: ['模型：π_t = π^e_t − αx_t + ε_t，π^e_t = θπ_{t−1} + (1−θ)π̄，π̄=2，π_0=2；冲击 ε 在第 1 到第 D 期出现，之后为 0。央行从第 2 期起维持失业缺口 x（x=0 即中性，u=u_n）。灰色虚线是三个参照体制（θ=0、0.5、1），蓝色实线是你选的 θ。把持续期调到 12，ε 就成为永久冲击，稳态与第 5 节的 π* 一致（g=ε−αx）。'] },
        { type: 'chart', title: '一次供给冲击，三种预期体制', question: '一次性冲击（持续期 1）在 θ=0、0.5、1 下分别留下多少累计超额通胀？央行加失业缺口后能挽回多少？',
          w: 780, h: 440,
          x: { min: 0, max: 12, label: '期 t', digits: 0, ticks: 12 }, y: { min: 0, max: 12, label: '通胀 π (%/年)', digits: 0, ticks: 6 },
          controls: [
            { id: 'th', label: '你选的 θ', min: 0, max: 1, step: 0.05, value: 0.5, digits: 2 },
            { id: 'eps', label: '冲击大小 ε', min: 0, max: 4, step: 0.5, value: 2, unit: ' 点', digits: 1 },
            { id: 'D', label: '冲击持续期数 D（12 = 永久）', min: 1, max: 12, step: 1, value: 1, digits: 0 },
            { id: 'x', label: '央行失业缺口 x（第 2 期起）', min: 0, max: 3, step: 0.5, value: 0, unit: ' 点', digits: 1 },
            { id: 'al', label: '敏感度 α', min: 0.3, max: 1, step: 0.1, value: 0.5, digits: 1 }
          ],
          compute: v => { const T = 12, pb = 2;
            const sim = th => { const p = [[0, pb]]; let pr = pb; for (let t = 1; t <= T; t++) { const e = t <= v.D ? v.eps : 0, xx = t >= 2 ? v.x : 0; pr = th * pr + (1 - th) * pb - v.al * xx + e; p.push([t, pr]); } return p; };
            const cum = p => p.slice(1).reduce((a, q) => a + (q[1] - pb), 0);
            const mineP = sim(v.th), ds = spread([0, 0.5, 1].map(th => ({ id: 'ref' + th, v: sim(th)[T][1] })).concat([{ id: 'mine', v: mineP[T][1] }]), 440, 0, 12);
            const same = r => Math.abs(v.th - r) < 1e-9;
            const refs = [[0, 'θ=0'], [0.5, 'θ=0.5'], [1, 'θ=1']].map(r => ({ id: 'ref' + r[0], label: same(r[0]) ? `${r[1]}（= 你选的）` : r[1], color: 'var(--muted, #8a93a6)', dashed: true, labelAt: 'end', labelDy: ds['ref' + r[0]], pts: sim(r[0]), info: { what: `参照体制 ${r[1]}（同样的 ε、D、x）。`, formula: 'π_t = θπ_{t−1} + (1−θ)π̄ − αx + ε', counter: '参数是示意；θ=1 是极端情形，不是 1970s 的拟合。' } }));
            const mine = sim(v.th), peak = Math.max(...mine.map(q => q[1])), cm = cum(mine), cr = [0, 0.5, 1].map(th => cum(sim(th)));
            const xsum = v.x * (T - 1);
            return { series: refs.concat([{ id: 'mine', label: [0, 0.5, 1].some(same) ? '' : `你选的 θ=${v.th.toFixed(2)}`, color: 'var(--c0)', labelAt: 'end', labelDy: ds.mine, pts: mine, info: { what: '你选的 θ 下的通胀路径。', formula: 'π_t = θπ_{t−1} + (1−θ)·2 − αx_t + ε_t', assumption: 'x_t 在第 2 期起恒为所选值；央行不改变 θ（实际中会）。', counter: '央行行动可能改变可信度（θ），这里没有建模。' } }]), hlines: [{ y: pb }],
              readouts: [{ label: '峰值通胀', value: peak, unit: '%', digits: 2 }, { label: `累计超额通胀 Σ(π−2)，t=1..12（你的 θ）`, value: cm, unit: ' 点·期', digits: 2 }, { label: '参照 θ=0 / 0.5 / 1 的累计超额（t=1..12）', value: cr.map(c => c.toFixed(2)).join(' / ') }, { label: '央行累计失业缺口（t=2..12）', value: xsum, unit: ' 点·期', digits: 1 }, { label: v.D >= 12 && v.th < 1 ? '永久冲击的稳态 π* = π̄ + (ε−αx)/(1−θ)' : '终期（t=12）通胀', value: v.D >= 12 && v.th < 1 ? 2 + (v.eps - v.al * v.x) / (1 - v.th) : mine[12][1], unit: '%', digits: 2 }],
              message: (() => { const all = refs.map(r => r.pts).concat([mine]), clip = all.some(pp => pp.some(q => q[1] < 0 || q[1] > 12)); const base = v.th === 1 && v.D === 1 && v.x === 0 && v.eps !== 0 ? 'θ=1：一次性冲击被永久写进通胀水平（通胀停在 ' + Atlas.fmt(pb + v.eps, 1) + '%，不再回头）；要把通胀拉回，必须付出失业缺口的代价（第 7 节）。' : ''; return (clip ? '提示：部分曲线超出纵轴 0–12% 的范围而被截断（轴被裁剪）；读数与稳态仍是真值。' : '') + (clip && base ? ' ' : '') + base; })() }; },
          caption: '示意：π̄=2，π_0=2，α 默认 0.5。累计超额通胀对 t=1..12 求和；下表是只对 t=1..6 求和的对账版本。θ、ε、x 都是示意参数。' },
        { type: 'table', title: '数值核对：一次性冲击（ε₁ = +2，x = 0，π̄ = 2）', head: ['期 t', 'θ=0（锚定）', 'θ=0.5', 'θ=1（加速论）'], rows: [['0', '2', '2', '2'], ['1', '4.0', '4.0', '4.0'], ['2', '2.0', '3.0', '4.0'], ['3', '2.0', '2.5', '4.0'], ['4', '2.0', '2.25', '4.0'], ['5', '2.0', '2.125', '4.0'], ['6', '2.0', '2.0625', '4.0'], ['累计超额通胀 Σ(π−2)，t=1..6', '2.0', '3.9375', '12.0']], note: 'θ=0 时冲击是价格水平的一次性跳升（随后回落）；θ=0.5 时超额以 θ=0.5 的速度衰减；θ=1 时一次性冲击被永久写进通胀，要恢复须付第 7 节的成本：偏离 4−2=2 点，Σx=2/0.5=4 失业点·年，产出 4/0.5=8 %GDP·年，SR=8/2=4（与 03.2 的 SR=1/(αγ)=4 一致，γ=0.5）。θ=1 同时意味着 u=u_n 且 π^e=π_{t−1}，是模型的极端结论。' }
      ] },

    /* ============ 7. tradeoff ============ */
    { id: 'tradeoff', title: '央行的两难：神圣巧合为什么失效', lead: '需求冲击下，稳定通胀与稳定失业缺口可以同时做到；供给冲击下不行——要压低通胀就必须付出失业缺口。权衡点由央行对失业的相对关注 λ、曲线斜率 α 与预期体制 θ 决定。',
      blocks: [
        { type: 'text', paragraphs: ['先看图：切换冲击类型。需求冲击使失业缺口 x 偏离零，通胀沿曲线跟着偏离；央行把 x 拉回零，同时压住了通胀。供给冲击 ε 直接推高通胀而不经过 x；要压低通胀，只能选择 x≠0。', '下面用二次损失函数把这个权衡算出来。**这是标准建模手法，不是 Blanchard 原文**；λ 是央行对失业缺口的相对权重（本节含义）。'] },
        { type: 'diagram', title: '神圣巧合（divine coincidence）：需求冲击 vs 供给冲击', question: '央行能否用一个工具同时让通胀偏离与失业缺口为零？为什么需求冲击可以，供给冲击不行？',
          w: 800, h: 490, fontSize: 15,
          nodes: [
            { id: 'sup', x: 110, y: 90, w: 170, label: '供给冲击 ε', kind: 'shock', info: { what: '直接进入通胀方程、与失业缺口无关的冲击。', formula: 'π = π^e − αx + ε', counter: '预期若可信地反应，权衡缓和但不消失。' } },
            { id: 'dem', x: 110, y: 310, w: 170, label: '需求冲击', sub: '使 u 偏离 u_n', kind: 'shock', info: { what: '使失业缺口 x 偏离零的冲击（例如需求过热 x<0）。通胀沿同一条曲线偏离。', counter: '这里把需求冲击抽象成 x 的外生偏离；其来源（IS-LM）→ 03.4。' } },
            { id: 'x', x: 360, y: 310, w: 170, label: '失业缺口 x', sub: 'x = u − u_n', kind: 'var', info: { what: '实际失业与自然失业之差；央行的政策变量。', formula: 'x = u − u_n', counter: 'u_n 不可观测。' } },
            { id: 'pi', x: 560, y: 190, w: 170, label: '通胀偏离 π − π̄', kind: 'outcome', info: { what: '通胀偏离目标。', formula: 'π − π̄ = (π^e − π̄) + ε − αx', counter: '本节取 π^e 本期给定（动态效应见第 5、6 节）。' } },
            { id: 'cb', x: 360, y: 440, w: 170, label: '央行：选 x', kind: 'policy', info: { what: '最小化损失：L = (π−π̄)² + λx²。', formula: 'min_x (π−π̄)² + λx²', assumption: '标准建模手法；央行能精确选择 x。', counter: '二次损失函数是否忠实反映央行偏好，本课不判断。' } },
            { id: 'L', x: 700, y: 310, w: 150, label: '损失 L', kind: 'outcome', info: { what: '通胀偏离的平方加 λ 倍失业缺口的平方。', formula: 'L = (π−π̄)² + λx²', counter: 'λ 越大，央行越不愿让失业缺口扩大。' } }
          ],
          edges: [
            { id: 'd1', from: 'sup', to: 'pi', kind: 'causal', label: '+ε', info: { what: '供给冲击直接抬高通胀偏离，不经过 x。', sign: '+', horizon: '数季', counter: '正向供给冲击（油价大跌）反向。' } },
            { id: 'd2', from: 'dem', to: 'x', kind: 'causal', label: '偏离', info: { what: '需求冲击把 x 推离零。', sign: '±', counter: '需求冲击的来源在 03.4。' } },
            { id: 'd3', from: 'x', to: 'pi', kind: 'causal', label: '−α', info: { what: '失业缺口为正压低通胀，为负推高通胀（菲利普斯曲线）。', formula: '−αx', sign: '−', horizon: '数季', counter: '曲线在低通胀或高通胀处斜率可能不同（03.2）。' } },
            { id: 'd4', from: 'cb', to: 'x', kind: 'policy', label: '选择', info: { what: '央行通过政策利率（本课不建模）改变 x。', sign: '紧缩 → x ↑', counter: '传导与时滞→03.4。' } },
            { id: 'd5', from: 'pi', to: 'L', kind: 'causal', label: '平方', info: { what: '通胀偏离进入损失。', formula: '(π−π̄)²', sign: '+', counter: '对称二次损失假设正负偏离同样坏。' } },
            { id: 'd6', from: 'x', to: 'L', kind: 'causal', label: 'λ·平方', info: { what: '失业缺口进入损失，权重 λ。', formula: 'λx²', sign: '+', counter: 'λ 由央行偏好决定，不可观测。' } }
          ],
          controls: [
            { id: 'type', label: '冲击类型（0 = 需求，1 = 供给）', min: 0, max: 1, step: 1, value: 1, digits: 0 },
            { id: 'a', label: '冲击大小', min: 0.5, max: 3, step: 0.5, value: 2, digits: 1 },
            { id: 'lam', label: '失业缺口权重 λ（本节含义）', min: 0.1, max: 4, step: 0.05, value: 0.25, digits: 2 }
          ],
          compute: v => { const al = 0.5; if (v.type < 0.5) return {
            readouts: [{ label: '不干预：x，π−π̄', value: `x = −${v.a.toFixed(1)}，π−π̄ = +${(al * v.a).toFixed(2)}`, tone: 'warn' }, { label: '央行把 x 拉回 0 后：π−π̄', value: 0, digits: 1, tone: 'good' }, { label: '损失 L', value: 0, digits: 1, tone: 'good' }],
            nodes: { x: { sub: 'x → 0' }, pi: { sub: '→ 0', tone: 'good' } }, edges: { d1: { active: false }, d2: { width: 4 }, d3: { width: 3 }, d4: { width: 4 } },
            message: '需求冲击：稳定 x 同时稳定通胀——神圣巧合成立（在这个模型里，π^e=π̄，无供给冲击）。' };
            const xs = al * v.a / (v.lam + al * al), pp = v.lam * v.a / (v.lam + al * al), L = pp * pp + v.lam * xs * xs, Lno = v.a * v.a, Lfull = v.lam * Math.pow(v.a / al, 2); return {
            readouts: [{ label: '最优失业缺口 x* = αa/(λ+α²)', value: xs, unit: ' 点', digits: 2 }, { label: '剩余通胀偏离 π−π̄ = λa/(λ+α²)', value: pp, unit: ' 点', digits: 2 }, { label: '最优 L / 不干预 / 完全抵消', value: `${L.toFixed(2)} / ${Lno.toFixed(2)} / ${Lfull.toFixed(2)}`, tone: 'good' }],
            nodes: { x: { sub: `x* = ${xs.toFixed(2)}` }, pi: { sub: `剩 ${pp.toFixed(2)}`, tone: 'warn' } }, edges: { d2: { active: false }, d1: { width: 4 }, d3: { width: 1.5 + xs * 2 } },
            message: '供给冲击：压低通胀必须付出 x>0。最优点在“不干预”与“完全抵消”之间，且严格优于二者。' }; },
          caption: '示意：α 固定为 0.5。a ≡ π^e − π̄ + ε 是不干预时的通胀偏离。需求冲击情形假定 π^e = π̄、无供给冲击。' },
        { type: 'equation', kind: 'behavior', title: '央行的静态权衡（标准建模手法）', lines: ['L = (π − π̄)² + λx²', 'π = π^e − αx + ε，  a ≡ π^e − π̄ + ε', 'x* = αa / (λ + α²)，  π − π̄ = λa / (λ + α²)'], symbols: [{ sym: 'L', meaning: '央行损失函数', unit: '点²' }, { sym: 'λ', meaning: '损失函数中失业缺口的相对权重（本节含义；第 2 节中 λ 是误差修正速度）', unit: '无量纲' }, { sym: 'x', meaning: '失业缺口 u − u_n', unit: '百分点' }, { sym: 'a', meaning: '不干预时的通胀偏离', unit: '百分点' }], note: '标准建模手法，非 Blanchard 原文。域：静态、π^e 本期给定、线性、二次损失、央行能精确选择 x。动态（今天的 x 影响明天的 π^e，因为 θ>0）会让央行有额外理由抑制今天的通胀偏离，本课不推导；若 π^e 对政策反应（理性预期），同样权衡下所需 x 更小。' },
        { type: 'derivation', title: '推导最优失业缺口', assumptions: ['央行选 x 最小化 L，π^e 与 ε 给定', 'λ > 0'],
          steps: [
            { expr: 'dL/dx = 2(π−π̄)(−α) + 2λx = 0', why: '一阶条件，用 dπ/dx = −α' },
            { expr: 'x = α(π−π̄)/λ', why: '解出 x' },
            { expr: 'π − π̄ = a − αx = a − α²(π−π̄)/λ', why: '把 x 代回约束' },
            { expr: '(π−π̄)(1 + α²/λ) = a  ⇒  π − π̄ = λa/(λ+α²)', why: '合并同类项' },
            { expr: 'x* = α(π−π̄)/λ = αa/(λ+α²)', why: '回代' }
          ], result: '极限：λ→0（只关心通胀）：x*→a/α，π−π̄→0；λ→∞：x*→0，π−π̄→a。最优损失 L* = λa²/(λ+α²)。' },
        { type: 'chart', title: '(x, π−π̄) 平面：曲线、等损失椭圆与最优点', question: '最优点为什么落在曲线与等损失线的切点？λ 变大时最优点向哪里移动？',
          w: 780, h: 460,
          x: { min: 0, max: 10, label: '失业缺口 x（百分点）', digits: 0, ticks: 10 }, y: { min: -2, max: 4, label: '通胀偏离 π − π̄（百分点）', digits: 0, ticks: 6 },
          controls: [
            { id: 'a', label: '不干预时的通胀偏离 a', min: 0.5, max: 3, step: 0.5, value: 2, digits: 1 },
            { id: 'al', label: '斜率 α', min: 0.3, max: 1, step: 0.1, value: 0.5, digits: 1 },
            { id: 'lam', label: '失业缺口权重 λ', min: 0.05, max: 4, step: 0.05, value: 0.25, digits: 2 }
          ],
          compute: v => { const xs = v.al * v.a / (v.lam + v.al * v.al), pp = v.lam * v.a / (v.lam + v.al * v.al), Ls = v.lam * v.a * v.a / (v.lam + v.al * v.al), Lno = v.a * v.a;
            const ell = L => { const p = []; for (let k = 0; k <= 120; k++) { const f = k / 120 * 2 * Math.PI; p.push([Math.sqrt(L / v.lam) * Math.sin(f), Math.sqrt(L) * Math.cos(f)]); } return p; };
            return { series: [
              { id: 'pc', label: '曲线 π−π̄ = a − αx', color: 'var(--c0)', pts: [[0, v.a], [Math.min(10, (v.a + 2) / v.al), v.a - v.al * Math.min(10, (v.a + 2) / v.al)]], labelAt: 'end', labelDy: -8, info: { what: '给定 π^e 与 ε 时，央行可选的 (x, π−π̄) 组合。', formula: 'π − π̄ = a − αx', counter: '只在 π^e 给定的静态框架里成立。' } },
              { id: 'opt', label: '', color: 'var(--c1)', pts: ell(Ls), info: { what: '通过最优点、与曲线相切的等损失椭圆：椭圆内部损失更小，但不可行。', formula: '(π−π̄)² + λx² = L*', counter: 'λ 越大，椭圆在 x 方向越“扁”。' } },
              { id: 'no', label: '', color: 'var(--c3)', dashed: true, pts: ell(Lno), info: { what: '通过“不干预”点 (0, a) 的等损失椭圆，L=a²。最优椭圆在它里面，说明干预严格有益。', counter: '这是模型内的比较，不含干预的其他代价。' } }
            ], marks: [
              { id: 'm0', label: '不干预 (0, a)', x: 0, y: v.a, dy: -14, info: { what: 'x=0：通胀偏离 a，L=a²。', formula: `L = ${Lno.toFixed(2)}` } },
              { id: 'ms', label: `最优 x*=${xs.toFixed(2)}`, x: xs, y: pp, dy: 26, info: { what: '曲线与等损失椭圆的切点。', formula: 'x* = αa/(λ+α²)，π−π̄ = λa/(λ+α²)', counter: '二次损失假设。' } },
              { id: 'mf', label: '完全抵消 (a/α, 0)', x: v.a / v.al, y: 0, dy: -12, info: { what: '把通胀偏离压到 0 所需的 x = a/α，L=λ(a/α)²。', formula: `L = ${(v.lam * Math.pow(v.a / v.al, 2)).toFixed(2)}` } }
            ], readouts: [{ label: 'x*', value: xs, unit: ' 点', digits: 2 }, { label: '剩余 π−π̄', value: pp, unit: ' 点', digits: 2 }, { label: 'L*（最优）', value: Ls, digits: 2 }, { label: 'L（不干预）', value: Lno, digits: 2 }, { label: 'L（完全抵消）', value: v.lam * Math.pow(v.a / v.al, 2), digits: 2 }] }; },
          caption: '示意：参数均为 illustrative。蓝色直线是曲线 π−π̄ = a − αx（x 轴只画 x≥0，紧缩方向）；黄色椭圆是通过最优点的等损失线 (π−π̄)² + λx² = L*，红色虚线椭圆通过“不干预”点（L=a²）；点击曲线查看各自含义。' },
        { type: 'table', title: '数值核对（α=0.5，a=2）', head: ['λ', 'x*（失业缺口，点）', 'π−π̄', 'L=(π−π̄)²+λx²'], rows: [['0.0625', '3.2', '0.4', '0.16 + 0.64 = 0.80'], ['0.25', '2.0', '1.0', '1.0 + 1.0 = 2.0'], ['1', '0.8', '1.6', '2.56 + 0.64 = 3.20'], ['4', '0.235', '1.882', '3.543 + 0.222 = 3.765（计算值 3.7647）']], note: '对账（λ=0.25）：不干预 x=0 ⇒ L=2²=4；完全抵消 x=a/α=4 ⇒ L=0.25×16=4；最优 L=2.0，严格更优。一致性：a−αx = 2−0.5×2 = 1.0。' },
        { type: 'text', paragraphs: ['**两难的两个选项**：紧缩（x*>0）使通胀偏离下降，代价是 u>u_n 与产出损失；迁就（x=0）使通胀偏离保持为 a，且 θ>0 时下一期预期上调，之后更难。Bernanke（2004，经 Fed History 转述）：货币政策无法同时抵消油价上涨的衰退效应与通胀效应；Fed History 对 70 年代的描述是，当时政策圈普遍认为成本推动型通胀超出货币政策范围。这是当时的看法，后来被修正：成本推动的首轮效应不受央行控制，但二轮效应与持续性取决于预期体制与政策。', '**反方向**：若冲击来自预期上移（π^e↑）而非 ε，则在本课的静态模型里与 ε 等价（都进 a，对 x*、L* 的作用相同）；区别在动态上：π^e 的上移经 θ 延续到以后各期（见下面 θ 的作用）。'] },
        { type: 'chart', title: '反通胀成本随预期体制缩放：牺牲比率 SR(θ)', question: '把通胀降 Δ 点，用一年到目标，θ 从 1 降到 0.5，累计失业缺口与牺牲比率各减少多少？',
          w: 760, h: 400,
          x: { min: 0, max: 1, label: '预期的后顾权重 θ', digits: 1, ticks: 5 }, y: { min: 0, max: 12, label: 'SR（%GDP·年 / 点）', digits: 0, ticks: 6 },
          controls: [
            { id: 'D', label: '需要降低的通胀 Δ', min: 1, max: 8, step: 1, value: 4, unit: ' 点', digits: 0 },
            { id: 'al', label: '斜率 α', min: 0.3, max: 1, step: 0.1, value: 0.5, digits: 1 },
            { id: 'ga', label: '奥肯系数 γ（示意）', min: 0.3, max: 0.8, step: 0.1, value: 0.5, digits: 1 },
            { id: 'th', label: '你选的 θ', min: 0, max: 1, step: 0.1, value: 0.5, digits: 1 }
          ],
          compute: v => { const f = th => th / (v.al * v.ga), pts = []; for (let k = 0; k <= 20; k++) pts.push([k / 20, f(k / 20)]); const sx = v.th * v.D / v.al;
            return { series: [{ id: 'sr', label: 'SR(θ) = θ/(αγ)', color: 'var(--c0)', pts, labelAt: 'end', labelDy: 18, info: { what: '一年内把通胀降到目标的牺牲比率，随 θ 线性缩放。', formula: 'SR(θ) = θ/(αγ)', assumption: 'd_t = θd_{t−1} − αx_t；θ 与政策无关；γ 为奥肯系数。', counter: 'θ=0 时 SR=0 是理论极限，现实中不会为零；若可信度由政策行动本身建立，θ 内生，成本不是免费的。' } }],
              marks: [{ id: 'now', label: `θ=${v.th.toFixed(1)}：SR=${f(v.th).toFixed(2)}，Σx=${sx.toFixed(1)}`, x: v.th, y: f(v.th), dy: -14, info: { what: '你选的 θ 对应的牺牲比率。', formula: `${v.th.toFixed(1)}/(${v.al.toFixed(1)}×${v.ga.toFixed(1)})` } }],
              readouts: [{ label: '累计超额失业 Σx = θΔ/α', value: sx, unit: ' 失业点·年', digits: 2 }, { label: '累计产出损失 = Σx/γ', value: sx / v.ga, unit: ' %GDP·年', digits: 2 }, { label: 'SR', value: f(v.th), digits: 2 }, { label: 'θ=1 的 SR = 1/(αγ)（03.2）', value: f(1), digits: 2 }] }; },
          caption: '示意：Δ=4，α=0.5，γ=0.5 时，θ=1：Σx=8，产出 16，SR=4；θ=0.5：Σx=4，产出 8，SR=2；θ=0：全为 0（这是模型的端点，不是现实：它假设公众立即完全相信目标，现实中成本不会为 0，见下面的反例）。' },
        { type: 'derivation', title: '反通胀成本随 θ 缩放', assumptions: ['预期规则 π^e_t = θπ_{t−1} + (1−θ)π̄', '央行一年内把通胀带回目标（cold turkey）', '奥肯：累计产出损失 = Σx/γ（03.2）'],
          steps: [
            { expr: 'π_t − π̄ = θ(π_{t−1} − π̄) − αx_t，即 d_t = θd_{t−1} − αx_t', why: '令 d_t ≡ π_t − π̄，d_0 = Δ' },
            { expr: 'd_1 = 0 ⇒ θΔ − αx_1 = 0 ⇒ x_1 = θΔ/α', why: '一年内到目标' },
            { expr: 'Σx = θΔ/α，产出损失 = θΔ/(αγ)，SR(θ) = θ/(αγ)', why: '除以降幅 Δ' },
            { expr: '一般 T 期：d_T = θ^T Δ − αΣ_{t=1..T} θ^{T−t} x_t', why: '权重 θ^{T−t}：t=T（最晚）为 1，t=1（最早）为 θ^{T−1}。θ<1 时越晚施加的缺口权重越大，所以按 Σx 算，同一终点下后置更省（全放在第 T 期：Σx = θ^TΔ/α；全放在第 1 期：θΔ/α）；θ=1 时权重全为 1，前后置相同（Σx = Δ/α）。但推迟会让超额通胀累积更久，本课的 SR 不计这一项' }
          ], result: '数值（示意，Δ=4，α=0.5，γ=0.5）：θ=1：Σx=8，产出损失 16，SR=4（与 03.2 完全一致）；θ=0.5：4，8，2；θ=0：0，0，0。示意（Δ=4，α=0.5，θ=0.5，T=2）：全放在第 1 期 Σx=4，全放在第 2 期 Σx=2。本图与读数的 SR(θ)=θ/(αγ) 是“一年内到达”（T=1）的情形，不是对 T 的最小化。Ball 的“越快越便宜”是实证结论，不能由这里的 Σx 推出。域：θ 被当作与政策无关的常数是简化；θ=0 对应“公众立即相信目标”，现实中成本不会为 0。' },
        { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['(1) 若冲击来自 π^e 上移而非 ε：静态模型里 a ≡ π^e − π̄ + ε，π^e 上移与 ε 对 x*、L* 完全等价（都进 a）；区别在动态——π^e 的上移经 θ 带入以后各期，持续更久，θ 越高越贵，而一次性的 ε 不持续。(2) 损失函数是标准建模手法；是否见于 Blanchard 8e 未验证；二次对称损失不一定反映央行真实偏好。(3) 静态框架忽略了今天的 x 通过 θ 影响明天的 π^e；动态下的最优路径本课不推（→03.4、07.1）。(4) 若 π^e 对政策可信地反应，权衡缓和但不消失。(6) **局限（Lucas 批判）**：本课把 θ 当作与政策无关的常数；按 Lucas 批判，政策规则一变，预期规则可能随之改变，θ 就不是固定参数（本课不展开，不引用文献）。(5) Ball（1993 年 NBER WP 4306，后收入 1994 年书章；仅核实到摘要层面）：反通胀越快、工资越灵活，牺牲比率越小；本课不引用对美国的具体数值。'] }
      ] },

    /* ============ 8. history ============ */
    { id: 'history', title: '两次供给冲击：1973–83 与 2019–25 的美国', lead: '两段里实际油价都上涨约 2 到 2.4 倍，但通胀峰值、实际工资、政策利率与预期的表现很不一样。数据只能显示“结果不同”；为什么不同，是文献里并列的解释线索，本课不下定论。',
      blocks: [
        { type: 'text', paragraphs: ['先看图：把两段按“冲击起点年”对齐（1973 与 2021 为 0），用顶部滑块切换通胀、失业、实际工资近似、政策利率、家庭预期与实际油价。实际油价指数两段的基期不同（1972=100 与 2019=100），**只能比较各自的倍数，不能比较绝对数**。'] },
        { type: 'chart', title: '真实数据：两段供给冲击的并列比较', question: '同样是实际油价约 2 倍的冲击，通胀峰值、实际工资（AHE−CPI）与政策利率在两段里各有何不同？',
          w: 780, h: 460,
          x: { min: -2, max: 10, label: '距冲击起点年（0 = 1973 / 2021）', digits: 0, ticks: 12 }, y: { label: '%（视图 2 为百分点，视图 5 为指数，基期=100）', digits: 0, ticks: 6 },
          controls: [{ id: 'v', label: '视图（0 通胀；1 失业；2 AHE−CPI；3 政策利率；4 MICH；5 实际油价指数）', min: 0, max: 5, step: 1, value: 0, digits: 0 }],
          compute: v => {
            const k = Math.round(v.v), cfg = [['CPI Dec–Dec %', 2, 2], ['失业率（年均 %）', 1, 1], ['AHE−CPI（点）', 6, 7], ['FEDFUNDS 年均 %', 7, 8], ['MICH 年均 %', 8, 9], ['实际油价指数（各自基期=100）', 4, 5]][k];
            const A = T62A.filter(r => r[cfg[1]] !== '—').map(r => [+r[0] - 1973, num(r[cfg[1]])]), B = T62B.filter(r => r[cfg[2]] !== '—').map(r => [+r[0] - 2021, num(r[cfg[2]])]);
            const pk = arr => arr.reduce((m, p) => (p[1] > m[1] ? p : m), arr[0]);
            return { series: [
              { id: 'a', label: '1972–83', color: 'var(--c3)', labelAt: 'end', labelDy: -10, pts: A, info: { what: `1972–1983 年的 ${cfg[0]}（FRED，现行 vintage）。`, counter: 'FRED OILPRICE 页注明 1982 年前的数值是公告价（posted price），不是市场出清价；因此 1973–82 的油价与倍数只作量级与方向。' } },
              { id: 'b', label: '2019–25', color: 'var(--c0)', labelAt: 'end', labelDy: 18, pts: B, info: { what: `2019–2025 年的 ${cfg[0]}（FRED，现行 vintage）。`, counter: '2020 年的疫情冲击与 1973–75 衰退不可比；财政与金融环境完全不同。' } }
            ], vlines: [{ x: 0, label: '冲击起点年' }],
              readouts: [{ label: '当前视图', value: cfg[0] }, { label: '1972–83 峰值（年度）', value: `${pk(A)[1].toFixed(2)} ${['%', '%', '点', '%', '%', '（指数）'][k]}（${1973 + pk(A)[0]}）` }, { label: '2019–25 峰值（年度）', value: `${pk(B)[1].toFixed(2)} ${['%', '%', '点', '%', '%', '（指数）'][k]}（${2021 + pk(B)[0]}）` }],
              message: k === 5 ? '倍数比较：1973→1974 约 ×2.4；1978→1980 约 ×2.0；2020→2022 约 ×2.1（见下文）。' : k === 2 ? 'AHE−CPI 是近似的实际工资变化：AHE 是生产和非监督雇员平均小时工资，不是总劳动成本，且有构成效应。' : '' };
          },
          caption: '来源：FRED UNRATE、CPIAUCSL（12 月对上年 12 月）、AHETPI（12 月对上年 12 月）、FEDFUNDS（年均）、MICH（年均，1978-01 起）、WTISPLC ÷ CPIAUCSL（实际油价指数，年均）；访问日 2026-12-06，现行 vintage（含修订）。1972–83 与 2019–25 两条折线，横轴按冲击起点年对齐（1973、2021 为 0）。局限：AHE 不是总薪酬；两段的需求政策、财政、金融与疫情情形完全不同；图不能识别因果。' },
        { type: 'details', summary: '展开：表 8a、8b 完整数据（FRED，访问日 2026-12-06，现行 vintage）', blocks: [
          { type: 'table', title: '表 8a：1972–1983', head: ['年', 'u（年均 %）', 'CPI Dec–Dec %', '油价（年均 $/桶）', '实际油价指数（1972=100）', 'AHE Dec–Dec %', 'AHE−CPI（点）', 'FEDFUNDS 年均 %', 'MICH 年均 %'], rows: T62A, note: 'u：UNRATE 年内 12 个月平均；CPI：CPIAUCSL，12 月对上年 12 月；油价：WTISPLC（St. Louis Fed 拼接序列：1946-01 至 2013-07 用 OILPRICE，2013-08 起用 MCOILWTICO），12 月均值之年平均；实际油价指数 = 年均 WTI ÷ 年均 CPIAUCSL，再以 1972 年 = 100；AHE：AHETPI，12 月对上年 12 月（生产和非监督雇员，私营，美元/小时，季调）；FEDFUNDS：年均；MICH：年均，1978-01 起（Michigan 家庭 12 个月通胀预期中位数）。1980 年 u 原值恰为 7.175。1982 年前的油价为公告价（posted price，见 FRED OILPRICE 页说明），不是市场出清价。' },
          { type: 'table', title: '表 8b：2019–2025', head: ['年', 'u（年均 %）', 'CPI Dec–Dec %', '核心 PCE Dec–Dec %', '油价（年均 $/桶）', '实际油价指数（2019=100）', 'AHE Dec–Dec %', 'AHE−CPI（点）', 'FEDFUNDS 年均 %', 'MICH 年均 %'], rows: T62B, note: '口径同表 8a；实际油价指数基期为 2019=100，与表 8a **不得比较绝对数**，只比较倍数。2020 年 AHE 上升含构成效应（低薪岗位失业使均值上升）的可能性本课未逐项验证，不作定量结论。2023 年 u 原值 3.625，2024 年 4.025。' }
        ] },
        { type: 'table', title: '各段月度极值（FRED，月度序列）', head: ['量', '1970s–80s 段', '2019–2026 段', '说明'], rows: [
          ['CPI 同比（SA 指数 12 个月变化）最高', '14.59%（1980-03；1973–84 窗口）', '8.98%（2022-06；2019–2026 窗口）', '页面只用 FRED 自算值；Fed History 图注写“接近 15%”，与此一致，不同页面的 CPI 峰值口径可能不同'],
          ['WTI 月度最高（美元/桶）', '39.50（1980-04）', '114.84（2022-06）', '名义值；1982 年前为公告价（FRED OILPRICE 页）'],
          ['联邦基金有效利率（FEDFUNDS，月均）最高', '19.10%（1981-06）', '5.33%（2023-08；2019–2026 窗口）', 'FEDFUNDS 是联邦基金有效利率的月度平均；日度或公告口径的最高值可能不同，本课只用 FRED 月度值'],
          ['失业率（UNRATE）最高', '10.8%（1982-11）', '14.8%（2020-04）', '2020 年为疫情冲击，不可比']
        ] },
        { type: 'text', paragraphs: [
          '**逐条可对表核验的读法**：',
          '(1) **实际油价倍数**：1973→1974 实际油价（1972 美元）3.64→8.79，×2.41；1978→1980 9.52→18.97，×1.99；2020→2022（2019 美元）38.74→82.81，×2.14。三次**幅度**同量级（2–2.4 倍）；倍数由未取整序列计算，表中指数是取整值。这只是实际油价倍数，不含“油在经济中占比”（本课没有这一数据，不作比较）。',
          '(2) **结果差异**：CPI 同比峰值 14.59%（1980-03）对 8.98%（2022-06）。1979–83 年 FEDFUNDS 年均 11.19→13.36→16.38→12.26→9.09（高位持续）；2022–24 年为 1.68→5.02→5.14。失业：1975 年均 8.47（1973–75 衰退期），2022 年 3.65。',
          '(3) **实际工资（近似）**：1973–75 年 AHE−CPI 为 −2.69、−3.86、−1.26；1979–81 为 −5.71、−3.66、−1.76；2021–22 为 −0.82、−0.95，随后转正（2023：+1.11，2024：+1.17）。实际工资的下降幅度在 1970s 更大（以此近似指标）——这与“缺口 g 的闭合方式”相联系（第 4 节），但表**不能识别**因果。',
          '(4) **预期**：MICH（家庭 1 年）1979 年均 9.47，1980-01 单月 10.4；2022 年均 5.02，2022-03/04 月度最高 5.4。Michigan 家庭预期的预测精度在 Cleveland Fed 的比较中最差（第 3 节）。',
          '(5) **局限**：1982 年前油价为公告价（FRED OILPRICE 页，2026-12-06 读取），不是市场出清价；AHE 不是总薪酬；同期需求政策不同（Fed History 把 Great Inflation 归于货币增长过快所驱动，本课不引原话）；财政、金融与疫情情形完全不同。**不能用此表推出“1970s 的成因就是预期”**。'] },
        { type: 'table', title: '已核实的事实（Fed History，访问日 2026-12-06）', head: ['事件', '内容', '出处'], rows: [
          ['1973–74 油价冲击', '1973-10-19 OAPEC 禁运；油价“nearly quadrupled”，由每桶 2.90 美元到 1974 年 1 月的 11.65 美元；1974 年 3 月禁运官方解除，价格保持高位', 'Fed History，Oil Shock of 1973–74'],
          ['当时政策圈的看法', '政策圈广泛认为成本推动型通胀超出货币政策范围；Bernanke（2004）：货币政策不能同时抵消油价上涨的衰退和通胀效应', '同上'],
          ['70 年代末的预期', '“By the late 1970s, the public had come to expect an inflationary bias to monetary policy”；油价冲击导致的通胀“largely beyond the control of monetary policy”而失业则“was not”', 'Fed History，The Great Inflation'],
          ['Volcker 反通胀', 'Volcker 8 月上任时通胀 >11%，失业“a shade under 6 percent”；1979-10-06 FOMC 转向以银行准备金量为操作重点；衰退 1981-07 至 1982-11，失业“peaked at nearly 11 percent”，衰退结束时通胀“back under 5 percent”', 'Fed History，The Great Inflation；Volcker’s Announcement of Anti-Inflation Measures']
        ], note: '这两页没有使用“wage-price spiral”一词，也没有说预期“unanchored”。' },
        { type: 'callout', tone: 'data', title: '为什么同类冲击后果不同：文献里并列的解释线索（仅核实到摘要）', paragraphs: [
          '**这些文献不是互相一致的结论，不应写成已定论。**',
          'Blanchard–Galí（2007，NBER w13368）：检验 2000s 油价上涨效应较弱的四类解释——冲击环境有利（其他不利冲击较少）、油在生产中份额下降、劳动市场更灵活、货币政策更好；结论“all four have played an important role”，且同样大小的油价变动其效应随时间显著变化。',
          'Blanchard–Riggi（2009，NBER w15467；NBER 页面标注后发表于 JEEA 2013）：构建含进口油的新凯恩斯模型，匹配 VAR 脉冲响应，识别两个结构变化——“vanishing wage indexation”与“an improvement in the credibility of monetary policy”；二者相对重要性取决于预期的建模方式。',
          'Gagliardone–Gertler（2023，NBER w31263）：油价冲击加**宽松**货币政策解释了 2021 年中以来通胀飙升的大部分，即使考虑需求冲击与劳动力紧张冲击；油与劳动力的低替代弹性放大了效应。',
          'Bernanke–Blanchard（2023，NBER w31417，摘要层面）：大部分来自“shocks to prices given wages”，劳动力市场偏紧到目前为止不是主因，但影响更持久。Benigno–Eggertsson（NBER w31197）则强调非线性。',
          'IMF WP/22/221：在其螺旋定义下，历史上只有少数此类事件之后出现持续的工资与价格加速。本课**不**对 2021–23 年美国是否出现工资–价格螺旋作结论。'] },
        { type: 'table', title: '反通胀的代价对照：1980–83 与 2023–24', head: ['区间', 'u − NROU（点）', '累计', '通胀降幅（CPI Dec–Dec）'], rows: [
          ['1980–83', '0.965、1.442、3.569、3.498', '+9.474 失业点·年', '1979 的 13.25 → 1983 的 3.79，降幅 9.468 点'],
          ['2023–24', '−0.807、−0.395（NROU 年均 4.432、4.420）', '−1.20 失业点·年（失业低于 CBO 估计的自然率）', '2022 的 6.40 → 2024 的 2.87（约 3.5 点）']
        ], note: '来源：FRED UNRATE、NROU（CBO 非周期性失业率，回溯估计，四季均值/年均）、CPIAUCSL；访问日 2026-12-06。1980–83 的 9.474/9.468 与 03.2 一致。**这不是 SR 的估计**：2022–24 的通胀下降混有供给冲击消退（油价年均 94.79→76.55 美元/桶，实际指数 145→109）；NROU 是回溯估计、会修订；03.2 已指出隐含 α≈1.0 的粗算含混杂。可用的结论只有：同样大小的通胀降幅，2022–24 没有出现 1980–83 那样的失业代价，但不能据此推断因果——供给冲击消退、预期锚定、菲利普斯曲线非线性并存。' },
        { type: 'callout', tone: 'counter', title: '两段对比能证明什么，不能证明什么', paragraphs: ['能：结果（峰值通胀、实际工资下降幅度、利率高位的持续、反通胀的失业代价）在两段里确实不同。不能：这张表不能证明 1970s 的预期“更差”或 θ 更高——还需要预期数据、指数化程度与政策反应，而这些本课没有对等的数据。Blanchard–Riggi 的结论是文献层面的，不是这张表的结论。',
          '另外：事前实际政策利率取决于预期代理——FEDFUNDS 年均减 MICH 年均，2021 为 −4.09，2022 为 −3.33，2023 为 +1.21；用 Cleveland 1 年预期则为 −1.96、−1.57、+2.48（第 3 节）。不同代理给出不同数字，说明“实际利率”本身是估计。'] }
      ] },

    /* ============ 9. pitfalls ============ */
    { id: 'pitfalls', title: '误区、反例与模型解释不了的事', lead: '这一课的结论大多是“在什么条件下成立”。先把容易误读的几处摆出来。',
      blocks: [
        { type: 'table', title: '常见误区', head: ['误区', '为什么错', '去哪看'], rows: [
          ['“供给冲击导致通胀，所以央行无能为力”', '头条通胀的首轮效应不受央行控制，但二轮效应与持续性取决于预期体制与政策。Fed History 记载的“成本推动超出货币政策范围”是当时的看法，后来被修正。', '第 5、7 节'],
          ['“预期锚定 = 通胀不会升”', '锚定指长期预期对短期消息不敏感；短期通胀仍可上升（2021–22 年核心 PCE 5%+，5y5y 小幅上修）。', '第 3 节'],
          ['“BEI = 预期通胀”', 'BEI 含通胀风险溢价与流动性溢价；2020-03 的例子显示 BEI 可与调查预期脱节。', '第 3 节'],
          ['“家庭调查预期就是工资设定的 π^e”', '不一定。Michigan 是家庭价格预期，工资谈判者或企业用什么，本课没有证据；Cleveland 的比较里家庭预测精度最差。', '第 2、3 节'],
          ['“工资–价格螺旋 = 工资上涨”', 'IMF 定义要求价格加速且工资上升，并强调名义工资上升本身不是螺旋。', '第 5 节'],
          ['“θ=1 是 1970s 的事实”', 'θ 是示意；真实预期形成是时变且非线性的。', '第 5、6 节'],
          ['“2022–24 无失业代价的反通胀证明 SR 变小了 / 曲线平了”', '不一定：供给冲击消退、非线性曲线、预期锚定、劳动力供给恢复均可解释，识别困难。', '第 8 节'],
          ['“u_n 在供给冲击后不变”', '模型内 u_n,eff = (μ_eff+z)/α 上升；但 u_n 不可观测，数据上与短期冲击难分。', '第 4 节']
        ] },
        { type: 'callout', tone: 'counter', title: '反例与例外', paragraphs: ['(1) 正向供给冲击（油价大跌）：μ_eff↓，央行可“迁就”而不付代价；但向下价格与工资有刚性，对称性不成立。(2) 若油价是**需求**驱动的（全球需求↑），则不属于供给冲击。(3) 生产率冲击可能是预期到的趋势变化，则无“惊喜”。(4) 预期锚定加工人接受较低实际工资时，冲击只是一次性的价格水平上移（θ=0）。'] },
        { type: 'table', title: '模型解释不了的事', head: ['问题', '为什么这里不能回答', '去哪里'], rows: [
          ['预期如何内生形成、θ 为何改变', '本课的 θ、λ 都是规则与示意参数', '07.1'],
          ['油价冲击对总需求与潜在产出的效应', '本课只推价格与通胀一侧', '03.4（定性）、04.3（生产率）'],
          ['供给冲击与需求冲击在 2021–23 的相对份额', '文献结论不一致（第 8 节）', '03.4'],
          ['加成可变的价格–利润动态、微观基础', '本课取 μ 固定', '—'],
          ['汇率与全球供应链', '本课把油价当外生的进口投入成本', '06 组'],
          ['为什么 2023 年后 MICH 与市场/核心通胀走势不同；2025-03 起 MICH 上跳的原因', '本课未验证，不作解释', '—'],
          ['财政政策', '本课不含', '03.4、07.2'],
          ['期限溢价与收益率曲线、零下限与非常规政策', '本课只用盈亏平衡与 5y5y 的定义', '05.1、05.4、07.3']
        ] },
        jump('相关课程：', ['03.4', '07.1', '05.4', '07.3'])
      ] }
  ],
  quiz: [
    { q: '某日 5 年期名义国债收益率 3.91%，5 年期 TIPS 收益率 1.75%，10 年期盈亏平衡通胀率 2.21%。5y5y 的近似值（2·b10 − b5）是多少（%）？', answer: 2.26, tol: 0.01, unit: '%', why: 'BEI₅ = 3.91 − 1.75 = 2.16；5y5y ≈ 2×2.21 − 2.16 = 2.26。精确式 [(1.0221)^10/(1.0216)^5]^0.2 − 1 = 2.263%。这些都是含溢价的市场量，不是纯预期。', section: 'measure', type: '计算' },
    { q: '误差修正预期：λ=0.5，π^e_{t−1}=2，π_{t−1}=6，下一期 π_t=5。则 π^e_{t+1} 是多少（%）？', answer: 4.5, tol: 0.01, unit: '%', why: 'π^e_t = 2 + 0.5×(6−2) = 4；π^e_{t+1} = 4 + 0.5×(5−4) = 4.5。', section: 'expect', type: '计算' },
    { q: '油成本占工资成本的比例 c_o/W 由 0.04 升到 0.08（示意）。实际工资的变化是多少（%）？', answer: -3.7, tol: 0.05, unit: '%', why: '价格水平 ×(1.08/1.04) = 1.03846，+3.846%；实际工资 1/1.03846 − 1 = −3.70%：不等于 −3.846%（分母是新价格）。', section: 'supply', type: '计算' },
    { q: '持续缺口 g=0.8，π̄=2，θ=0.9。稳态通胀是多少（%）？', answer: 10, tol: 0.01, unit: '%', why: 'π* = π̄ + g/(1−θ) = 2 + 0.8/0.1 = 10。θ=0.6 时是 2 + 0.8/0.4 = 4.0：θ 越接近 1，放大越剧烈。', section: 'spiral', type: '计算' },
    { q: '央行权衡：α=0.5，a=2，λ=1。最优损失 L 是多少？', answer: 3.2, tol: 0.01, why: 'x* = 0.5×2/(1+0.25) = 0.8；π−π̄ = 1×2/1.25 = 1.6；L = 1.6² + 1×0.8² = 2.56 + 0.64 = 3.20；不干预 L=a²=4，所以更优。', section: 'tradeoff', type: '计算' },
    { q: '反通胀成本：Δ=3，α=0.5，γ=0.5，θ=0.4，一年内到目标。牺牲比率 SR 是多少（%GDP·年/点）？', answer: 1.6, tol: 0.01, unit: '%GDP·年/点', why: 'Σx = θΔ/α = 0.4×3/0.5 = 2.4；产出损失 2.4/0.5 = 4.8；SR = 4.8/3 = 1.6 = θ/(αγ) = 0.4/0.25。', section: 'tradeoff', type: '计算' },
    { q: '模拟器的设定 θ=0.5，ε₁=2（仅第 1 期）、x=0、π̄=2。t=1..4 的累计超额通胀 Σ(π−2) 是多少？', answer: 3.75, tol: 0.01, why: '路径：4.0、3.0、2.5、2.25；超额 2+1+0.5+0.25 = 3.75。', section: 'sim', type: '情景/计算' },
    { q: '某国同时出现通胀上升与失业上升。与“需求冲击”相比，哪项最能说明这是供给冲击型的组合（滞胀）？', options: ['需求冲击也总使 π 与 u 同时上升', '通胀上升本身就说明是供给冲击', '需求冲击沿同一条曲线移动，π 与 u 反向（扩张：π↑u↓；紧缩：π↓u↑）；π 与 u 同向上升更像 ε↑ 与 u_n 上升的供给冲击', '滞胀是模型恒等式，只要 π 与 u 同升就一定是供给冲击'], answer: 2, why: '需求冲击下 π−π^e 与失业缺口反向（菲利普斯曲线沿线移动）；供给冲击使 ε↑、有效 u_n↑，π 与 u 同升。但“滞胀”是描述性术语：需求紧缩与预期因素可叠加，所以同升只是线索，不是证明。', section: 'supply', type: '情景' },
    { q: 'A 国：全球油价翻倍；B 国：政府大幅减税，u 降到 u_n 之下 1 点。央行在哪种情形下面临“稳定通胀 vs 稳定失业缺口”的真两难？', options: ['B 国：需求冲击使通胀与失业缺口反向偏离，必须取舍', '两者都面临真两难', '两者都没有两难，因为央行有两个工具', 'A 国：供给冲击 ε 与 x 无关，要压低通胀必须付出 x≠0'], answer: 3, why: '需求冲击下 π−π^e 与失业缺口沿同一条曲线偏离，把 x 拉回零同时稳定通胀（神圣巧合）；供给冲击 ε≠0 与 x 无关，神圣巧合失效。', section: 'tradeoff', type: '情景' },
    { q: '读第 8 节的表（8a/8b 与各段月度极值表）：1980 年与 2022 年相比，哪种说法有数据支持？', options: ['实际油价倍数在 1980 年大得多，所以通胀更高', '实际油价倍数同量级（约 2.0 与 2.1），但 CPI 同比峰值 14.59%（1980-03）对 8.98%（2022-06），1979–81 的 AHE−CPI（−5.71、−3.66、−1.76）也比 2021–22（−0.82、−0.95）更负', '这张表证明 1970s 的预期去锚定了', '1979 年与 2021 年的 AHE−CPI 相同'], answer: 1, why: '表只显示结果不同；能否归因于预期、指数化或政策，需要额外证据（见第 8 节局限）。', section: 'history', type: '图表阅读' },
    { q: '读表 3a：2019-12 → 2022-03，MICH、核心 PCE 同比与 5y5y 各变化 +3.1、+4.02、+0.47。据此关于“锚定”最恰当的说法是？', options: ['5y5y 上升了 0.47，证明去锚定已发生', '5y5y 等于 2.28%，说明市场预期 5 年后通胀是 2.28%', 'MICH 上升 3.1 说明长期预期没有锚定', '长期预期（5y5y）仅小幅上修，符合 Bernanke 的“相对不敏感”，但只是两个端点的描述，且 5y5y 含风险溢价，不能推出未来仍锚定'], answer: 3, why: 'S = 0.47/4.02 = 0.117；5y5y 是 5 年后起 5 年的平均预期（远期），含 IRP 与 LP；MICH 是 1 年期，本就不应被锚定。', section: 'measure', type: '图表阅读' },
    { q: '读 1982–86 的表：1983-12 CPI 同比 3.79%，Cleveland 10 年预期 5.09%。这说明什么？', options: ['家庭已经完全相信央行', '模型估计错误', '长期预期（按模型估计）滞后于已实现通胀的下降，与“去锚定上升快、恢复慢”一致；但它含溢价且是模型估计，不能直接说家庭“不相信”央行', 'CPI 的统计有误'], answer: 2, why: '1982–86 年 10 年预期长期在 4.4–5.1%，1986-12 才降到 3.48%；局限：模型结果，含溢价调整。', section: 'measure', type: '图表阅读' },
    { q: '为什么说“实际工资诉求缺口”是供给冲击的核心？有哪三种解决方式？', options: ['冲击使名义工资下降；闭合方式：减税', '冲击使可行实际工资下降而目标不变；闭合方式：(a) 央行使 u 升到新的 u_n，(b) 工人接受较低实际工资，(c) 迁就并让通胀加速', '冲击使 u_n 下降；闭合方式：不需要', '缺口只在需求冲击下出现'], answer: 1, why: '可行实际工资 1/(1+μ_eff) 下降，而目标 F(u,z) 不变，g>0；三种处置要由失业、实际工资、通胀之一吸收。', section: 'supply', type: '概念' },
    { q: '判断：“5y5y 为 2.3% 说明市场预期 5 年后通胀是 2.3%。”', options: ['对', '错：它是 5 年后起 5 年的平均预期（远期），含通胀风险溢价与流动性溢价，且是市场价格而非调查'], answer: 1, why: '见盈亏平衡与 5y5y 的定义和概念式分解。', section: 'measure', type: '概念' },
    { q: 'Bernanke 对“锚定”的定义是什么？为什么说它是“程度”而非“开关”？', options: ['预期恰好等于 2%', '预期永不变化', '预期等于上一期通胀', '对新到数据相对不敏感；长期预期总有一定反应，反应大小可变'], answer: 3, why: 'Bernanke（2007）：“anchored” = “relatively insensitive to incoming data”；本课把 S=Δ长期预期/Δ通胀当作描述性度量，而且是两个端点的比较。', section: 'measure', type: '概念' },
    { q: '关于工资–价格螺旋，哪项表述与本课一致？', options: ['名义工资上涨就是螺旋', '2021–23 年美国已被证明出现工资–价格螺旋', '“螺旋”在机制上是预期或指数化使价格与名义工资相互推动的正反馈；IMF 的实证定义另有要求（≥3/4 季度价格加速且名义工资上升）；本课对 2021–23 年美国是否出现螺旋不下结论', 'θ=1 已被证明对应 1970s'], answer: 2, why: '见第 5 节：两种定义不同；乘数是模型内代数结果，θ、g 示意。', section: 'spiral', type: '概念' }
  ],
  sources: [
    { label: 'FRED UNRATE（失业率，月度，季调）', url: 'https://fred.stlouisfed.org/series/UNRATE', note: '表 8a/8b 的 u；访问 2026-12-06，现行 vintage' },
    { label: 'FRED CPIAUCSL（CPI-U 全项，月度，季调，1982–84=100）', url: 'https://fred.stlouisfed.org/series/CPIAUCSL', note: 'Dec–Dec 通胀与实际油价由本课据 CSV 计算；季调修订' },
    { label: 'FRED PCEPILFE（核心 PCE 价格指数）', url: 'https://fred.stlouisfed.org/series/PCEPILFE', note: '同比 = 12 个月变化' },
    { label: 'FRED NROU（CBO 非周期性失业率，季度）', url: 'https://fred.stlouisfed.org/series/NROU', note: '回溯的现行 CBO 估计，不是当年政策者所用' },
    { label: 'FRED FEDFUNDS（联邦基金有效利率，月度）', url: 'https://fred.stlouisfed.org/series/FEDFUNDS', note: '月度值为月均；表中年均为 12 个月平均' },
    { label: 'FRED MICH（Michigan 家庭 12 个月通胀预期中位数，月度，未季调）', url: 'https://fred.stlouisfed.org/series/MICH', note: 'FRED 注释：Median expected price change next 12 months, Surveys of Consumers；1978-01 起；问卷原文与方法本课未验证；最新观测 2026-10：4.7' },
    { label: 'FRED T5YIE / T10YIE（5 年 / 10 年盈亏平衡通胀率，日度，未季调）', url: 'https://fred.stlouisfed.org/series/T5YIE', note: 'T5YIE = DGS5 − DFII5（约 6,000 个交易日逐日核对吻合）；2019-06-21 起为美国财政部直接提供的收益率；有修订条款' },
    { label: 'FRED T5YIFR（5 年后 5 年远期通胀预期率，日度）', url: 'https://fred.stlouisfed.org/series/T5YIFR', note: '与复利公式逐日核对在 0.02 内吻合' },
    { label: 'FRED EXPINF10YR / EXPINF1YR（Cleveland Fed 预期通胀，月度）', url: 'https://fred.stlouisfed.org/series/EXPINF10YR', note: 'Cleveland Fed 模型（国债收益率、通胀数据、通胀互换与调查预期）；FRED 注释的期限措辞与标题不一致，本课不复述；EXPINF1YR 为 1 年期姊妹序列' },
    { label: 'FRED WTISPLC（WTI 现货原油价格，月度，未季调）', url: 'https://fred.stlouisfed.org/series/WTISPLC', note: 'St. Louis Fed 拼接序列：1946-01 至 2013-07 用 OILPRICE，2013-08 起用 MCOILWTICO；FRED OILPRICE 页：1982 年前的数值为公告价（posted price），2026-12-06 读取' },
    { label: 'FRED AHETPI（生产和非监督雇员平均小时工资，私营，季调）', url: 'https://fred.stlouisfed.org/series/AHETPI', note: 'BLS 来源码 CES0500000008；AHE 不是总劳动成本，有构成效应' },
    { label: 'Federal Reserve History: Oil Shock of 1973–74', url: 'https://www.federalreservehistory.org/essays/oil-shock-of-1973-74', note: '访问 2026-12-06；1973-10-19 禁运，油价每桶 2.90 → 11.65 美元（1974-01）' },
    { label: 'Federal Reserve History: The Great Inflation', url: 'https://www.federalreservehistory.org/essays/great-inflation', note: '访问 2026-12-06；本课只用所列引文' },
    { label: 'Federal Reserve History: Volcker’s Announcement of Anti-Inflation Measures', url: 'https://www.federalreservehistory.org/essays/anti-inflation-measures', note: '访问 2026-12-06；页面所写的联邦基金利率峰值与 FRED 月度最高值的口径差未核对，本课只引 FRED 值' },
    { label: 'FOMC: Statement on Longer-Run Goals and Monetary Policy Strategy', url: 'https://www.federalreserve.gov/monetarypolicy/files/FOMC_LongerRunGoals.pdf', note: '2012-01-24 通过，2026-01-27 再确认；不同版本措辞差异未逐条比较' },
    { label: 'Bernanke (2007-07-10), Inflation Expectations and Inflation Forecasting', url: 'https://www.federalreserve.gov/newsevents/speech/bernanke20070710a.htm', note: '锚定定义句经页面确认；其余转述为检索摘要' },
    { label: 'Blanchard & Galí (2007), The Macroeconomic Effects of Oil Shocks: Why Are the 2000s So Different from the 1970s?, NBER WP 13368', url: 'https://www.nber.org/papers/w13368', note: '摘要层面；正文未读' },
    { label: 'Blanchard & Riggi (2009), Why Are the 2000s So Different from the 1970s? A Structural Interpretation of Changes in the Macroeconomic Effects of Oil Prices, NBER WP 15467', url: 'https://www.nber.org/papers/w15467', note: '摘要层面；NBER 页面标注后发表于 JEEA 2013（卷期未核对）' },
    { label: 'Gagliardone & Gertler (2023), Oil Prices, Monetary Policy and Inflation Surges, NBER WP 31263', url: 'https://www.nber.org/papers/w31263', note: '摘要层面；正文未读' },
    { label: 'Bernanke & Blanchard (2023), What Caused the US Pandemic-Era Inflation?, NBER WP 31417', url: 'https://www.nber.org/papers/w31417', note: '摘要层面；分解比例未核实' },
    { label: 'Benigno & Eggertsson (2023), It’s Baaack…, NBER WP 31197', url: 'https://www.nber.org/papers/w31197', note: '仅采用“非线性”这一摘要层面的主张' },
    { label: 'Alvarez, Bluedorn, Hansen, Huang, Pugacheva & Sollaci (2022), Wage-Price Spirals: What is the Historical Evidence?, IMF WP/22/221', url: 'https://www.imf.org/en/publications/wp/issues/2022/11/11/wage-price-spirals-what-is-the-historical-evidence-525073', note: '2022-11-11；螺旋的实证定义与 Summary findings 已核实' },
    { label: 'Verbrugge & Zaman (2021), Cleveland Fed Economic Commentary 2021-19（2021-10-18）', url: 'https://www.clevelandfed.org/publications/economic-commentary/2021/ec-202119-whose-inflation-expectations-best-predict-inflation', note: '1 年期 CPI 预测精度：专业预测者与企业最高，Cleveland Fed 市场模型居中，Michigan 家庭最差（审阅者 2026-12-06 读取）' },
    { label: 'Muth (1961), Rational Expectations and the Theory of Price Movements, Econometrica 29(3):315ff', url: 'https://doi.org/10.2307/1909635', note: 'Crossref 核实书目；末页未核实，故只写起始页' },
    { label: 'Ball (1993 NBER WP 4306；1994 书章), What Determines the Sacrifice Ratio?', url: 'https://www.nber.org/papers/w4306', note: '部分核实：书目与摘要层面的定性结论；本课不引用具体数值' }
  ],
  related: [{ id: '03.2', why: '预期增强的菲利普斯曲线与牺牲比率' }, { id: '03.4', why: 'IS-LM-PC 联立与政策路径' }, { id: '07.1', why: '规则、可信度与时间不一致' }, { id: '05.4', why: '预期与政策（收益率曲线侧）' }, { id: '07.3', why: '零下限与货币政策局限' }]
});
})();
