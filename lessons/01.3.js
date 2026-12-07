/* Lesson 01.3 — GDP、通胀、失业与潜在产出. Source of truth: docs/lessons/01.3-knowledge.md */
Atlas.register((function () {
  const f = (x, d) => Atlas.fmt(x, d == null ? 1 : d);
  const sgn = (x, d) => (x > 0 ? '+' : '') + f(x, d);

  /* ---------- compute helpers (pure; verified numerically in node) ---------- */
  // 6.B: base 苹果 500@1.00, 笔记本 5@100
  const BASE = { pa0: 1.0, qa0: 500, pn0: 100, qn0: 5 };
  function indexes(v) {
    const { pa0, qa0, pn0, qn0 } = BASE;
    const p1 = [v.pa1, v.pn1], q1 = [v.qa1, v.qn1], p0 = [pa0, pn0], q0 = [qa0, qn0];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    const N0 = dot(p0, q0), N1 = dot(p1, q1);
    const Lp = dot(p1, q0) / N0, Pp = N1 / dot(p0, q1);
    const Lq = dot(p0, q1) / N0, Pq = N1 / dot(p1, q0);
    const Fp = Math.sqrt(Lp * Pp), Fq = Math.sqrt(Lq * Pq);
    return { N0, N1, nominal: N1 / N0, Lp, Pp, Lq, Pq, Fp, Fq };
  }
  function growth(v) { // E2, E4
    const pi = (1 + v.gN / 100) / (1 + v.gR / 100) - 1, approx = (v.gN - v.gR) / 100;
    const ann = Math.pow(1 + v.q / 100, 4) - 1;
    return { pi, approx, err: approx - pi, ann };
  }
  function labor(v) { // E6, 6.A; N=260,E=150,U=6,MA=1,D=.4,PTER=4 (illustrative, millions)
    const N = 260, MA = 1.0, D = 0.4, PTER = 4.0;
    const f2 = Math.min(v.f, 6 - v.x);
    const E = 150 + f2 - v.e, U = 6 - f2 - v.x, L = E + U;
    return { N, E, U, L, MA, D, PTER, f2, lfpr: L / N, epop: E / N, u3: U / L, u4: (U + D) / (L + D), u5: (U + MA) / (L + MA), u6: (U + MA + PTER) / (L + MA), nilf: N - L };
  }
  function okunDiff(v) { return -v.beta * (v.g - v.gstar); } // E7 differenced form (illustrative β, g*)
  const Y23 = 23033.250, YP23 = 22678.157;
  function cycle(v) { // 示意: 从 2023Q4 当前版本缺口出发
    const gap0 = Y23 / YP23 - 1;
    const gap1 = (Y23 * (1 + v.s / 100)) / (YP23 * (1 + v.rev / 100)) - 1;
    return { gap0, gap1, du: -v.beta * v.s };
  }

  /* ---------- data (manuscript §6.E / §6.F; FRED current vintage, accessed 2026-12-05) ---------- */
  const INF = { // SA, Dec/Dec (GDP deflator: Q4/Q4), % ; computed from manuscript level table
    cpi: [7.17, 6.40, 3.32], core: [5.49, 5.69, 3.92], pce: [6.04, 5.61, 2.86], cpce: [5.08, 5.07, 3.23], defl: [6.21, 6.55, 2.80]
  };
  const GAP = [-1.54, 2.08, 0.85, 1.57], UR = [6.7, 3.9, 3.5, 3.8];
  const QLAB = ['2020Q4', '2021Q4', '2022Q4', '2023Q4'];

  const infPts = k => [[2021, INF[k][0]], [2022, INF[k][1]], [2023, INF[k][2]]];

  /* ====================================================================== */
  return {
    gloss: {
    "R1": ["Relationship R1 (lesson 01.3)","关系 R1","本课关系总表 R1：名义 GDP ← 价格水平 × 实际产出"],
    "R2": ["Relationship R2 (lesson 01.3)","关系 R2","本课关系总表 R2：名义增长 → 实际增长 + 通胀"],
    "R3": ["Relationship R3 (lesson 01.3)","关系 R3","本课关系总表 R3：权重/范围不同 → 通胀读数不同"],
    "R4": ["Relationship R4 (lesson 01.3)","关系 R4","本课关系总表 R4：相对价格变化 + 固定权重 → 替代偏差（上偏）"],
    "R5": ["Relationship R5 (lesson 01.3)","关系 R5","本课关系总表 R5：产出下降 → 失业上升（Okun）"],
    "R6": ["Relationship R6 (lesson 01.3)","关系 R6","本课关系总表 R6：失业上升 → 产出下降（反向）"],
    "R7": ["Relationship R7 (lesson 01.3)","关系 R7","本课关系总表 R7：产出缺口 → 通胀"],
    "R8": ["Relationship R8 (lesson 01.3)","关系 R8","本课关系总表 R8：通胀 → 实际收入 / 实际利率 / 再分配"],
    "R9": ["Relationship R9 (lesson 01.3)","关系 R9","本课关系总表 R9：退出劳动力 → U-3 下降（不增加就业）"],
    "R10": ["Relationship R10 (lesson 01.3)","关系 R10","本课关系总表 R10：估计的潜在产出 → 产出缺口读数"],
    "R11": ["Relationship R11 (lesson 01.3)","关系 R11","本课关系总表 R11：潜在产出 ← 劳动力、资本、生产率"],
    "E1": ["Equation E1 (lesson 01.3)","方程 E1","本课方程 E1：名义 GDP 与平减指数"],
    "E2": ["Equation E2 (lesson 01.3)","方程 E2","本课方程 E2：增长分解：从 E1 推出名义增长 ≈ 实际增长 + 通胀"],
    "E4": ["Equation E4 (lesson 01.3)","方程 E4","本课方程 E4：增长率换算"],
    "E3": ["Equation E3 (lesson 01.3)","方程 E3","本课方程 E3：指数公式（构造）"],
    "E5": ["Equation E5 (lesson 01.3)","方程 E5","本课方程 E5：通胀"],
    "E6": ["Equation E6 (lesson 01.3)","方程 E6","本课方程 E6：劳动力恒等式（BLS 定义）"],
    "E7": ["Equation E7 (lesson 01.3)","方程 E7","本课方程 E7：Okun 定律（经验，两个版本）"],
    "E8": ["Equation E8 (lesson 01.3)","方程 E8","本课方程 E8：产出缺口（给定 Y*）"],
    "E9": ["Equation E9 (lesson 01.3)","方程 E9","本课方程 E9：人均与 PPP"],
    "M1": ["Mechanism M1 (lesson 01.3)","机制 M1","本课机制 M1：名义 GDP = 价格水平 × 实际产出（名义增长 ≠ 实际增长）"],
    "M2": ["Mechanism M2 (lesson 01.3)","机制 M2","本课机制 M2：度量选择链，选指数 → 权重 → 公式 → 读数差异"],
    "M3": ["Mechanism M3 (lesson 01.3)","机制 M3","本课机制 M3：失业测度链与反馈"],
    "M4": ["Mechanism M4 (lesson 01.3)","机制 M4","本课机制 M4：周期链，总需求下降 → 产出低于潜在 → 失业上升"],
    "M5": ["Mechanism M5 (lesson 01.3)","机制 M5","本课机制 M5：缺口估计链，估计 Y* → 缺口 → 新数据到达 → Y* 修订"],
    "MA": ["Marginally attached","边缘依附者（本课记号 MA）","不在劳动力中，想工作、可工作、过去 12 个月找过工作但近 4 周没找的人（BLS 定义）"],
    "PTER": ["Part time for economic reasons","经济原因兼职者（本课记号 PTER）","想做且可做全职、但因经济原因只能兼职的就业者（BLS 定义）"]
    },
    id: '01.3',
    summary: '把一个国家的“产出、物价、就业”变成可以计算、可以比较的数字，并看清每个数字的定义、偏差和不可观测的部分。',
    objectives: [
      '用平减指数把名义 GDP 增长拆成“数量 + 价格”，说明链式（Fisher）实际 GDP 为什么不能分项相加',
      '算出并比较 CPI、PCE 价格指数、GDP 平减指数，解释同一年读数为什么不同',
      '按 BLS 定义算劳动力、就业、LFPR、EPOP、U-3…U-6，并指出“失业率下降”可能只是退出劳动力',
      '说明潜在产出与产出缺口是估计量，会读 Okun 定律在 2021–2023 年美国的表现（含与简单版相反的年份）',
      '区分恒等式、经验规律与示意数字，知道 GDP 与 PPP 人均 GDP 不衡量什么'
    ],
    prerequisites: ['01.1', '01.2'],
    blanchard: 'Blanchard 8e 讲授的主题范围：GDP 与价格指数、通胀、失业与劳动力、Okun 定律与产出缺口（本课未查阅教材原文，章节号：未验证，故不标注）',
    sections: [
      /* ---------------------------------------------------------------- 1 */
      { id: 'overview', title: '总览：一个国家的“体温计”如何读', lead: '四组数字——产出、物价、就业、潜在产出——靠几条恒等式和几条经验规律连在一起。先看全局，再逐段展开。',
        blocks: [
          { type: 'text', paragraphs: [
            '本课的主线：**名义 GDP = 价格 × 数量**（恒等式）→ 用平减指数拆开；**通胀**取决于你选哪个价格指数；**失业率**取决于谁算“在找工作”；**潜在产出**不是测出来的而是估出来的，所以**产出缺口**也是估出来的。最后 Okun 定律把产出和失业联系起来——但它是经验规律，不是恒等式。',
            '先看图：点方框看定义，点箭头看这条关系的符号、适用条件和反例；方框上的“跳到对应章节”会带你去下面的详细部分。**虚线=核算恒等式，实线=行为/度量关系。**'] },
          { type: 'diagram', title: '本课系统总览', question: '名义 GDP、通胀度量、失业率、潜在产出和产出缺口，各自靠什么连在一起？哪些连接是恒等式，哪些只是经验规律？',
            w: 760, h: 410, fontSize: 15,
            nodes: [
              { id: 'real', x: 90, y: 70, w: 140, label: '实际 GDP', sub: '数量', kind: 'var', goto: 'gdp', info: { what: '按链式（Fisher）价格权重衡量的产出数量；BEA 以链式美元表达。', how: '= 名义 GDP ÷ 平减指数 × 100。', formula: 'Y^R = 100·Y^N / P', pitfall: '链式美元在非参考年份不可分项相加。' } },
              { id: 'nom', x: 330, y: 70, w: 140, label: '名义 GDP', sub: '价格×数量', kind: 'var', goto: 'gdp', info: { what: '一段时期内生产的最终产品与服务，按当期价格计算的市场价值（flow）。', formula: 'Y^N = P·Y^R / 100', example: '2022Q4：26774.1bn（当前修订版，年化季调）。', pitfall: '名义 GDP 上升可能全是价格上升。' } },
              { id: 'defl', x: 520, y: 70, w: 140, label: 'GDP 平减指数', sub: '国内产出价格', kind: 'var', goto: 'inflation', info: { what: '名义 GDP 与实际 GDP 之比 ×100，覆盖国内生产的所有最终产品的价格。', formula: 'P = 100·Y^N / Y^R', counter: '含出口价格、不含进口价格，因此与 CPI 可能差很多。' } },
              { id: 'infl', x: 670, y: 200, w: 150, label: '通胀 π', sub: '依赖所选指数', kind: 'outcome', goto: 'inflation', info: { what: '所选价格指数的增长率；说“通胀”必须说明用哪个指数、同比还是年化、是否季调。', formula: 'π_t = P_t/P_{t−1} − 1', pitfall: '通胀下降（disinflation）不是价格下降（deflation）。' } },
              { id: 'cpi', x: 680, y: 70, w: 130, label: 'CPI / PCE', sub: '消费者价格', kind: 'var', goto: 'inflation', info: { what: 'CPI-U 度量城市消费者自付购买一篮子商品服务的价格；PCE 价格指数度量个人消费支出（BEA：个人部门及其代表的支出）的价格。', how: 'BEA FAQ 555 归纳的差别有四类：公式效应、权重效应、范围效应、其他效应。', counter: '相对价格变动小时，两者很接近。' } },
              { id: 'pot', x: 100, y: 200, w: 150, label: '潜在产出 Y*', sub: '估计量', kind: 'stock', goto: 'okun', info: { what: '经济“可持续的最大产出”；不可观测，由模型估计，不同机构给出不同估计。', pitfall: '不是物理上限：实际产出可以高于它（正缺口）。', counter: '新数据到达后历史估计会被改写。' } },
              { id: 'gap', x: 290, y: 200, w: 150, label: '产出缺口', sub: '(Y−Y*)/Y*', kind: 'var', goto: 'okun', info: { what: '实际产出与潜在产出的相对差，常以潜在 GDP 的百分比表示。', formula: 'gap = (Y − Y*)/Y*', example: '2023Q4：+1.57%（当前版本 CBO 潜在 GDP）。', assumption: '给定 Y* 才是恒等式；Y* 本身是估计。' } },
              { id: 'lab', x: 100, y: 330, w: 150, label: '劳动力 L=E+U', sub: 'BLS 调查分类', kind: 'stock', goto: 'labor', info: { what: '就业者与失业者之和；不含不在找工作的人。', formula: 'L = E + U', pitfall: '“不在劳动力中”的人不计入失业。' } },
              { id: 'u', x: 290, y: 330, w: 150, label: '失业率 U-3', sub: 'U / L', kind: 'outcome', goto: 'labor', info: { what: '官方失业率：失业者占劳动力的比例。', formula: 'u = U/L = 1 − EPOP/LFPR', counter: '失业者退出劳动力会使 u 下降而就业不变。' } },
              { id: 'lim', x: 480, y: 330, w: 170, label: '人均·PPP·局限', sub: 'GDP 不衡量什么', kind: 'outcome', goto: 'limits', info: { what: '人均 GDP 与 PPP 换算把 GDP 变成可跨人口、跨国比较的数字，但仍不是福利。', formula: 'g_{Y/N} ≈ g_Y − g_N', pitfall: 'GDP 不含分配、闲暇、环境耗减等。' } }
            ],
            edges: [
              { id: 'r2n', from: 'real', to: 'nom', kind: 'identity', label: '×P', info: { what: '实际产出乘以价格水平（÷100）等于名义 GDP。', formula: 'Y^N = P·Y^R/100', sign: '正：数量↑ → 名义↑', horizon: '瞬时', assumption: '平减指数按定义取二者之比。', counter: '这是定义，不是行为；链式美元不可加。' } },
              { id: 'd2n', from: 'defl', to: 'nom', kind: 'identity', label: '×Y', info: { what: '价格水平上升会抬高名义 GDP，即使数量不变。', formula: 'P = 100·Y^N/Y^R', sign: '正', horizon: '瞬时', counter: '价格升而数量不变时，名义 GDP 上升但“真实产出”不变。' } },
              { id: 'd2i', from: 'defl', to: 'infl', kind: 'identity', label: 'Δ%', info: { what: '平减指数的增长率是通胀的一种度量（国内产出价格）。', formula: 'π^D = P_t/P_{t−1} − 1', example: '2022Q4/Q4：6.55%（当前版本）。', counter: '同一年 CPI 为 6.40%、PCE 为 5.61%。' } },
              { id: 'c2i', from: 'cpi', to: 'infl', kind: 'identity', label: 'Δ%', info: { what: '消费者价格指数的增长率是通胀的另一种度量。', formula: 'π = P_t/P_{t−1} − 1（P=CPI 或 PCEPI）', example: '2021：CPI 7.17% vs PCE 6.04%（12 月/12 月，季调）。', assumption: '选择指数即选择问题：消费者自付 vs 个人消费总支出。' } },
              { id: 'r2g', from: 'real', to: 'gap', kind: 'identity', label: 'Y', info: { what: '实际 GDP 是缺口的分子（Y）。', formula: 'gap = (Y − Y*)/Y*', sign: '正：Y↑ → 缺口↑', horizon: '瞬时', assumption: '给定 Y* 才成立。' } },
              { id: 'p2g', from: 'pot', to: 'gap', kind: 'identity', label: 'Y*', info: { what: '潜在产出是缺口的分母和基准；Y* 上修会使缺口变负。', formula: 'gap = (Y − Y*)/Y*', sign: '负：Y*↑ → 缺口↓', horizon: '修订期', counter: '终点问题：最新观测的 Y* 估计最不可靠。' } },
              { id: 'g2i', from: 'gap', to: 'infl', kind: 'causal', label: '菲利普斯（03.x）', info: { what: '预告：缺口为正时通胀压力上升（03.2 完整处理）。', sign: '缺口>0 → 通胀压力↑', horizon: '数季–年', assumption: '预期锚定、供给结构不变。', counter: '2021–22 供给冲击下缺口小而通胀高。' } },
              { id: 'g2u', from: 'gap', to: 'u', kind: 'causal', label: 'Okun', info: { what: '产出缺口与失业率偏离自然率之间的负向经验关系。', formula: 'u − u* = −γ·(Y−Y*)/Y*', sign: '负：缺口↑ → 失业↓', horizon: '季度–年', assumption: '劳动需求跟随产出；劳动囤积、生产率、参与率变化都会削弱它。', counter: '2022：增速低于潜在增速而 12 月失业率仍降 0.4pp。' } },
              { id: 'l2u', from: 'lab', to: 'u', kind: 'identity', label: '分母', info: { what: '劳动力是失业率的分母；失业者退出劳动力使分母与分子同时变小。', formula: 'u = U/L', sign: '取决于分子分母谁变得更多', counter: '新进入者找不到工作：L↑ 且 U↑。' } },
              { id: 'n2l', from: 'nom', to: 'lim', kind: 'identity', label: '', info: { what: '把总量除以人口，或用 PPP 价格比换算到共同货币，才能跨时间、跨国比较。', formula: 'g_{Y/N} ≈ g_Y − g_N', assumption: 'PPP 篮子可比、不含分配。', counter: 'PPP 不是汇率决定理论（06.3）。' } }
            ],
            caption: '虚线=核算恒等式；实线=行为/度量关系。数据均为美国 FRED 当前修订版（访问 2026-12-05），见后文来源。' },
          { type: 'details', summary: '展开：本课的关系总表（R1–R11）——每条关系的类型、符号、例外', blocks: [
            { type: 'table', head: ['#', '关系', '类型', '符号 / 时间尺度', '前提', '例外 / 反例'], rows: [
              ['R1', '名义 GDP ← 价格水平 × 实际产出', '恒等式', '+/+，瞬时', '平减指数定义为二者之比', '链式美元不可加；2022Q4：26774.1 / 22272.5 ×100 = 120.211'],
              ['R2', '名义增长 → 实际增长 + 通胀', '恒等式（近似）', '+，瞬时', '精确：(1+g_N)=(1+g_R)(1+π)', '高通胀时近似误差大；2021Q4→2022Q4：7.86% = 1.23% + 6.55%（乘积）'],
              ['R3', '权重/范围不同 → 通胀读数不同', '度量', '±，瞬时', '三种指数权重、范围不同', '相对价格变动小时三者接近；2022：CPI 6.40% / PCE 5.61% / 平减 6.55%'],
              ['R4', '相对价格变化 + 固定权重 → 替代偏差（上偏）', '行为/度量', '+，数年累积', '消费者会替代；权重固定', '链式或几何均值可缓解，但链漂移可引入新偏差'],
              ['R5', '产出下降 → 失业上升（Okun）', '行为（经验）', '增长↓→Δu↑，季度–年', '劳动需求跟随产出', '2022：增速低于潜在而失业率降 0.4pp；劳动囤积、生产率、参与率变化'],
              ['R6', '失业上升 → 产出下降（反向）', '反馈', '失业↑→收入↓→消费↓→产出↓，季度', '消费与收入联动；乘数（02.1）', '财政/福利转移可截断（定性）'],
              ['R7', '产出缺口 → 通胀', '行为（菲利普斯）', '缺口>0→通胀压力↑，数季–年', '预期锚定、供给结构不变（03.2）', '2021–22 供给冲击下缺口小而通胀高；本课仅预告'],
              ['R8', '通胀 → 实际收入 / 实际利率 / 再分配', '行为', '非预期通胀→债务人受益，跨期', '名义合同固定', '合同指数化；展开见 05.x'],
              ['R9', '退出劳动力 → U-3 下降（不增加就业）', '恒等式', '−，瞬时', '失业者停止找工作', '反向：新进入者没找到工作 → U-3 上升而就业上升'],
              ['R10', '估计的潜在产出 → 产出缺口读数', '恒等式（给定估计）', 'Y*上修→缺口变负，修订期', 'Y* 由模型估计，随新数据重估', '终点问题'],
              ['R11', '潜在产出 ← 劳动力、资本、生产率', '行为/增长核算', '+，长期', '生产函数设定（04.x）', '疫情后潜在供给是否受损有分歧']
            ] }
          ] }
        ] },

      /* ---------------------------------------------------------------- 2 */
      { id: 'gdp', title: '名义、实际与平减指数：把增长拆成“数量 + 价格”', lead: '名义 GDP 增长了 7.9%，经济真的多生产了 7.9% 吗？不一定——要先把价格因素拆掉。',
        blocks: [
          { type: 'text', paragraphs: ['**名义 GDP**按当期价格计价，**实际 GDP**按不变价格/链式指数衡量数量，**GDP 平减指数**是二者之比。下图让你自己拖动名义增速与实际增速，看价格因素如何被“挤”出来；再拖动季度环比，看年化如何放大数字。'] },
          { type: 'diagram', title: '名义增长 = 实际增长 × 价格变动（E2、E4）', question: '给定名义和实际增速，隐含的平减指数通胀是多少？“g_N − g_R”这个近似在什么时候误差变大？',
            w: 760, h: 380,
            nodes: [
              { id: 'gN', x: 130, y: 70, w: 190, label: '名义 GDP 增速', sub: '+0.00%', kind: 'var', info: { what: '名义 GDP 同比（或 Q4/Q4）增长率。', formula: 'g_N = Y^N_t/Y^N_{t−1} − 1', example: '2021Q4→2022Q4：7.86%（当前版本）。' } },
              { id: 'gR', x: 130, y: 200, w: 190, label: '实际 GDP 增速', sub: '+0.00%', kind: 'var', info: { what: '链式实际 GDP 的增长率，即数量变动。', formula: 'g_R = Y^R_t/Y^R_{t−1} − 1', example: '同期：1.23%。', pitfall: '实际增速是链式指数的变化，不是分项增速之和。' } },
              { id: 'pi', x: 410, y: 135, w: 220, label: '平减指数通胀 π', sub: '+0.00%', kind: 'outcome', info: { what: '由名义与实际增速反推出的价格变动。', formula: '(1+g_N) = (1+g_R)(1+π)', example: '1.0786 = 1.0123 × 1.0655', assumption: '恒等式，不需要行为假设。' } },
              { id: 'ap', x: 660, y: 135, w: 170, label: '近似 g_N − g_R', sub: '+0.00%', kind: 'var', info: { what: '线性近似；增速较小时与精确值很接近。', formula: 'g_N ≈ g_R + π', horizon: '瞬时', counter: '高通胀时近似误差约 g_R·π 量级；取对数则精确可加。' } },
              { id: 'q', x: 130, y: 320, w: 190, label: '季度环比 q', sub: '+0.000%', kind: 'var', info: { what: '本季度与上季度相比的变化率（未年化）。', formula: 'q = X_t/X_{t−1} − 1', example: '2022Q1 实际 GDP 环比 −0.254%（当前版本）。' } },
              { id: 'ann', x: 410, y: 320, w: 220, label: '年化增速', sub: '+0.000%', kind: 'var', info: { what: '把单季度速度复利外推到一年。', formula: 'g_ann = (1+q)^4 − 1', example: 'q = 0.5% → 2.015%。', pitfall: '年化放大噪声；单季度年化数不能当趋势。' } }
            ],
            edges: [
              { id: 'n2p', from: 'gN', to: 'pi', kind: 'identity', label: '名义', info: { what: '名义增速越高，在实际增速不变时隐含通胀越高。', formula: '1+π = (1+g_N)/(1+g_R)', sign: '正', horizon: '瞬时' } },
              { id: 'r2p', from: 'gR', to: 'pi', kind: 'identity', label: '实际', info: { what: '实际增速越高，在名义增速不变时隐含通胀越低（名义增长更多是数量）。', formula: '1+π = (1+g_N)/(1+g_R)', sign: '负', horizon: '瞬时', counter: '这是“拆分”，不是说实际增长导致通胀下降。' } },
              { id: 'p2a', from: 'pi', to: 'ap', kind: 'identity', label: '近似', info: { what: '精确值与线性近似之间的对照。', how: '误差 = (g_N − g_R) − π，见读数。', formula: 'g_N − g_R ≈ π', assumption: '增速较小。' } },
              { id: 'q2a', from: 'q', to: 'ann', kind: 'identity', label: '(1+q)⁴', info: { what: '季度速度连乘四次得到年化速度。', formula: '(1+q)^4 − 1', sign: '正，凸：q 越大放大越多', horizon: '一年外推', assumption: '假设速度持续四个季度。', counter: '真实季度增速波动大，年化数不代表趋势。' } }
            ],
            controls: [
              { id: 'gN', label: '名义 GDP 增速 g_N', min: 0, max: 15, step: 0.01, value: 7.86, unit: '%', digits: 2 },
              { id: 'gR', label: '实际 GDP 增速 g_R', min: -5, max: 10, step: 0.01, value: 1.23, unit: '%', digits: 2 },
              { id: 'q', label: '季度环比 q', min: -2, max: 3, step: 0.005, value: 0.5, unit: '%', digits: 3 }
            ],
            compute: v => { const r = growth(v); return {
              readouts: [{ label: '精确通胀 π', value: r.pi * 100, unit: '%', digits: 2 }, { label: '近似 g_N−g_R', value: r.approx * 100, unit: '%', digits: 2 }, { label: '近似误差', value: r.err * 100, unit: ' pp', digits: 2, tone: Math.abs(r.err) * 100 > 0.3 ? 'warn' : '' }, { label: '年化增速', value: r.ann * 100, unit: '%', digits: 3 }],
              nodes: { gN: { sub: `${sgn(v.gN, 2)}%` }, gR: { sub: `${sgn(v.gR, 2)}%` }, pi: { sub: `${sgn(r.pi * 100, 2)}%`, tone: r.pi > 0.05 ? 'warn' : '' }, ap: { sub: `${sgn(r.approx * 100, 2)}%` }, q: { sub: `${sgn(v.q, 3)}%` }, ann: { sub: `${sgn(r.ann * 100, 3)}%` } },
              edges: { n2p: { width: 1.5 + Math.max(0, v.gN) * 0.25 }, r2p: { width: 1.5 + Math.max(0, v.gR) * 0.25 } },
              message: (Math.abs(v.gN - 7.86) < 1e-9 && Math.abs(v.gR - 1.23) < 1e-9) ? '默认值是 2021Q4→2022Q4 的美国数据（当前修订版）：名义 7.86%，实际 1.23%，隐含平减 6.55%；近似给 6.63%，误差约 0.08pp。' : `当前滑块（不再是美国 2022 年数据）：名义 ${f(v.gN, 2)}%，实际 ${f(v.gR, 2)}%，精确隐含通胀 ${f(r.pi * 100, 2)}%；近似给 ${f(r.approx * 100, 2)}%，误差 ${f(r.err * 100, 2)}pp。` }; },
            caption: '默认值来自 FRED GDP、GDPC1、GDPDEF（季调年化率，Q4/Q4，当前修订版，访问 2026-12-05）。滑块范围之外的组合只是算术，不代表数据。' },
          { type: 'equation', kind: 'identity', title: 'E1 名义 GDP 与平减指数', lines: ['Y^N_t = P_t · Y^R_t / 100', 'P_t = 100 · Y^N_t / Y^R_t'],
            symbols: [{ sym: 'Y^N', meaning: '名义 GDP（当期价格）', unit: '本币/期，flow' }, { sym: 'Y^R', meaning: '实际 GDP（链式数量，参考年价格）', unit: '参考年美元/期' }, { sym: 'P', meaning: 'GDP 平减指数（参考年=100）', unit: '指数' }],
            note: '定义式。FRED 参考年 2017：P₂₀₁₇=100 且 Y^N₂₀₁₇=Y^R₂₀₁₇。GDP 与 GDPC1 都是季调年化率；注意 BEA 的参考年可能改变（页面未核验当前参考年）。' },
          { type: 'derivation', title: 'E2 增长分解：从 E1 推出名义增长 ≈ 实际增长 + 通胀', assumptions: ['恒等式，无行为假设', '增速较小时线性近似才好'],
            steps: [
              { expr: 'Y^N_t/Y^N_{t−1} = (Y^R_t/Y^R_{t−1}) · (P_t/P_{t−1})', why: '对 E1 取相邻两期之比' },
              { expr: '1 + g_N = (1 + g_R)(1 + π)', why: '把比值写成增长率' },
              { expr: 'g_N = g_R + π + g_R·π', why: '展开' },
              { expr: 'ln(1+g_N) = ln(1+g_R) + ln(1+π)', why: '取对数得到精确可加形式' },
              { expr: 'g_N ≈ g_R + π', why: 'g_R·π 很小时忽略交叉项（g≈6% 时误差量级约 0.4pp）' }],
            result: '例：2021Q4→2022Q4，1.0123 × 1.0655 = 1.0786；名义 7.86% ≠ 1.23% + 6.55% = 7.78%（差在交叉项）。' },
          { type: 'table', title: '真实数据对账（FRED 当前修订版；季调年化率）', head: ['时点', '名义 GDP (bn$)', '实际 GDP (2017 bn$)', '平减指数 = 名义/实际×100'],
            rows: [['2021Q4', '24823.190', '22001.640', '112.824'], ['2022Q4', '26774.117', '22272.546', '120.211'], ['2022Q1 vs 2021Q4（环比）', '—', '21945.682 vs 22001.640', '实际环比 −0.254%，年化约 −1.01%']],
            note: '来源 FRED GDP、GDPC1、GDPDEF，访问 2026-12-05。这是当前修订版；首发值不同。年化 −1.01% 是 (1−0.00254)^4−1，说明单季度年化数噪声大。' },
          { type: 'equation', kind: 'identity', title: 'E4 增长率换算', lines: ['同比  g = X_t / X_{t−4q} − 1', '环比  q = X_t / X_{t−1} − 1', '年化  g_ann = (1+q)^4 − 1（季度）；(1+m)^12 − 1（月度）', '对数近似  g ≈ ln(X_t / X_{t−1})'],
            note: '例：q=0.5% → 2.015%。有效域：小增速；年化放大噪声，单季度年化数不可当趋势。' },
          { type: 'callout', tone: 'identity', title: '链式美元：数量指数可靠，分项相加不成立', paragraphs: ['BEA 以链式（Fisher）数量指数构造实际 GDP；链式美元在非参考年份**不可加**，分项之和不等于总量（BEA 术语表，已核验）。这就是下一节要讲的指数公式带来的代价。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：名义 GDP 增长 = 经济增长', paragraphs: ['价格上升而数量不变时，名义 GDP 也会上升，但“真实产出”没变（M1 反方向）。判断增长要看实际 GDP。'] }
        ] },

      /* ---------------------------------------------------------------- 3 */
      { id: 'index', title: '价格指数怎么造：Laspeyres、Paasche 与 Fisher', lead: '同样两种商品，用基期还是当期的权重，算出的“实际增长”和“通胀”会不同（本例的 Laspeyres 与 Paasche 数量增长相差 0.71pp）。链式 Fisher 指数取二者的几何平均。',
        blocks: [
          { type: 'text', paragraphs: ['下面是一个**示意（illustrative）**的两商品经济：基期 苹果 500 个 @1.00，笔记本 5 台 @100；默认当期 苹果 550 @1.20，笔记本 6 @90（笔记本变便宜、数量大增）。拖动四个滑块改变当期价格与数量，看四个指数如何被权重选择改变，以及乘积如何始终回到名义增长。'] },
          { type: 'diagram', title: '指数公式工作台（示意数据）', question: '用基期权重、当期权重和几何平均，同一组数据算出的“实际增长”和“通胀”分别是多少？为什么基年权重会高估实际增长？',
            w: 760, h: 420,
            nodes: [
              { id: 'Lq', x: 110, y: 80, w: 190, label: 'Laspeyres 数量', sub: '+00.00%', kind: 'var', info: { what: '用基期价格给当期数量估价：固定基年的实际增长。', formula: 'L_Q = Σp0·q1 / Σp0·q0', assumption: '基期价格仍是合适权重。', counter: '基期以后相对价格变化大时高估增长（笔记本变便宜、数量大增，但仍按旧高价计）。' } },
              { id: 'Pq', x: 110, y: 260, w: 190, label: 'Paasche 数量', sub: '+00.00%', kind: 'var', info: { what: '用当期价格给两期数量估价。', formula: 'P_Q = Σp1·q1 / Σp1·q0', assumption: '当期价格作权重。', counter: '与 Laspeyres 方向相反：倾向低估增长。' } },
              { id: 'Fq', x: 320, y: 170, w: 170, label: 'Fisher 数量', sub: '+00.00%', kind: 'outcome', info: { what: 'Laspeyres 与 Paasche 数量的几何平均；链式实际 GDP 的构造块。', formula: 'F_Q = √(L_Q · P_Q)', assumption: '使用相邻两期权重。', example: '默认：√(1.15 × 1.142857) = 1.14644 → 14.64%。' } },
              { id: 'Lp', x: 650, y: 80, w: 190, label: 'Laspeyres 价格', sub: '+00.00%', kind: 'var', info: { what: '用基期数量给两期价格估价：固定篮子的价格变动。', formula: 'L_P = Σp1·q0 / Σp0·q0', example: '默认：1050/1000 = +5.00%。', counter: '固定篮子不允许替代，倾向高估生活成本变化（替代偏差）。' } },
              { id: 'Pp', x: 650, y: 260, w: 190, label: 'Paasche 价格', sub: '+00.00%', kind: 'var', info: { what: '用当期数量给两期价格估价。若实际量取固定基年 Laspeyres 数量，它就是“名义 ÷ 实际”的隐含平减指数变化；BEA 链式下，名义 ÷ 链式实际给出的更接近 Fisher 价格。', formula: 'P_P = Σp1·q1 / Σp0·q1', example: '默认：1200/1150 = +4.348%。', counter: '倾向低估价格上涨。' } },
              { id: 'Fp', x: 510, y: 170, w: 170, label: 'Fisher 价格', sub: '+00.00%', kind: 'outcome', info: { what: 'Laspeyres 与 Paasche 价格的几何平均。', formula: 'F_P = √(L_P · P_P)', example: '默认：√(1.05 × 1.043478) = 1.04674 → +4.67%。' } },
              { id: 'nom', x: 415, y: 350, w: 250, label: '名义增长 = F_Q × F_P − 1', sub: '+00.00%', kind: 'stock', info: { what: '总支出的增长，由 Fisher 数量与 Fisher 价格相乘精确得到。', formula: 'F_Q·F_P = Σp1q1 / Σp0q0', example: '默认：1200/1000 → +20.00%；1.14644 × 1.04674 = 1.2000。', assumption: '恒等式，Fisher 对称使这一对账精确成立。' } }
            ],
            edges: [
              { id: 'l2f', from: 'Lq', to: 'Fq', kind: 'identity', label: '√(L·P)', info: { what: 'Laspeyres 数量是几何平均的一个因子。', formula: 'F_Q = √(L_Q·P_Q)', sign: '正', horizon: '瞬时' } },
              { id: 'p2f', from: 'Pq', to: 'Fq', kind: 'identity', label: '√(L·P)', info: { what: 'Paasche 数量是几何平均的另一个因子。', formula: 'F_Q = √(L_Q·P_Q)', sign: '正', horizon: '瞬时', counter: '两者差越大，选择权重越重要。' } },
              { id: 'l2fp', from: 'Lp', to: 'Fp', kind: 'identity', label: '√(L·P)', info: { what: 'Laspeyres 价格进入 Fisher 价格。', formula: 'F_P = √(L_P·P_P)', sign: '正', horizon: '瞬时' } },
              { id: 'p2fp', from: 'Pp', to: 'Fp', kind: 'identity', label: '√(L·P)', info: { what: 'Paasche 价格进入 Fisher 价格。固定基年数量下 P_P 是隐含平减指数；链式下隐含价格指数更接近 Fisher 价格。', formula: 'F_P = √(L_P·P_P)', sign: '正', horizon: '瞬时' } },
              { id: 'fq2n', from: 'Fq', to: 'nom', kind: 'identity', label: '×', info: { what: '数量因子：实际增长。', formula: '(1+名义) = F_Q·F_P', sign: '正', horizon: '瞬时' } },
              { id: 'fp2n', from: 'Fp', to: 'nom', kind: 'identity', label: '×', info: { what: '价格因子：通胀。', formula: '(1+名义) = F_Q·F_P', sign: '正', horizon: '瞬时', counter: '这是对账关系，不说明因果。' } }
            ],
            controls: [
              { id: 'pa1', label: '当期苹果价格（基期 1.00）', min: 0.8, max: 1.6, step: 0.05, value: 1.2, digits: 2 },
              { id: 'qa1', label: '当期苹果数量（基期 500）', min: 400, max: 700, step: 10, value: 550 },
              { id: 'pn1', label: '当期笔记本价格（基期 100）', min: 60, max: 130, step: 5, value: 90 },
              { id: 'qn1', label: '当期笔记本数量（基期 5）', min: 3, max: 10, step: 1, value: 6 }
            ],
            compute: v => { const r = indexes(v); const pc = x => `${sgn((x - 1) * 100, 2)}%`; return {
              readouts: [{ label: '名义增长', value: (r.nominal - 1) * 100, unit: '%', digits: 2 }, { label: 'Fisher 数量（实际增长）', value: (r.Fq - 1) * 100, unit: '%', digits: 2, tone: 'good' }, { label: 'Fisher 价格（通胀）', value: (r.Fp - 1) * 100, unit: '%', digits: 2, tone: 'good' }, { label: 'Laspeyres 数量 − Fisher 数量', value: (r.Lq - r.Fq) * 100, unit: ' pp', digits: 2, tone: (r.Lq - r.Fq) * 100 > 0.2 ? 'warn' : '' }, { label: '对账 F_Q×F_P−名义', value: (r.Fq * r.Fp - r.nominal) * 1e6, unit: '（×10⁻⁶）', digits: 3 }],
              nodes: { Lq: { sub: pc(r.Lq) }, Pq: { sub: pc(r.Pq) }, Fq: { sub: pc(r.Fq) }, Lp: { sub: pc(r.Lp) }, Pp: { sub: pc(r.Pp) }, Fp: { sub: pc(r.Fp) }, nom: { sub: pc(r.nominal) } },
              message: r.Lq > r.Fq + 1e-9 ? `固定基年数量比 Fisher 高 ${f((r.Lq - r.Fq) * 100, 2)}pp：数量增加较多的商品相对价格下降了，旧（较高的）价格权重使它们被过度加权。` : (r.Lq < r.Fq - 1e-9 ? `固定基年数量比 Fisher 低 ${f((r.Fq - r.Lq) * 100, 2)}pp：数量增加较多的商品相对价格上升了，旧权重反而低估实际增长。` : '相对价格与数量变动无系统关系（或没有变动）：三种指数几乎一致。') }; },
            caption: '全部数字为示意（illustrative），不是真实数据。' },
          { type: 'derivation', title: '6.B 对账：从两商品数据到 Fisher 数量 14.64% 与价格 4.67%', assumptions: ['示意数据：基期 苹果 500@1.00，笔记本 5@100；当期 苹果 550@1.20，笔记本 6@90'],
            steps: [
              { expr: '名义：基期 500+500 = 1000；当期 660+540 = 1200 → +20.00%', why: '总支出之比' },
              { expr: 'L_Q：以基期价格，当期 550+600 = 1150 → +15.00%', why: '基年指数的实际增长' },
              { expr: 'P_Q：以当期价格，基期数量值 500×1.2+5×90 = 1050；1200/1050 − 1 = +14.286%', why: '当期权重' },
              { expr: 'F_Q = √(1.15 × 1.142857) = √1.314286 = 1.14644 → +14.64%', why: '几何平均' },
              { expr: 'L_P = 1050/1000 = +5.00%；P_P = 1200/1150 = +4.348%；F_P = √(1.05×1.043478) = 1.04674 → +4.67%', why: '价格侧同理。（若实际量取固定基年 Laspeyres 数量，P_P 即隐含平减指数变化；BEA 链式下 名义 ÷ 链式实际 对应 Fisher 价格，见下一行对账）' },
              { expr: 'F_Q × F_P = 1.14644 × 1.04674 = 1.2000；亦 1.15×1.043478 = 1.2、1.142857×1.05 = 1.2', why: '对账成立：数量因子 × 价格因子 = 名义增长' }],
            result: '要点：固定基年数量（15.00%）高估实际增长；通胀读数也依赖权重（4.35%–5.00%）。' },
          { type: 'equation', kind: 'identity', title: 'E3 指数公式（构造）', lines: ['L_P = Σp₁q₀ / Σp₀q₀        P_P = Σp₁q₁ / Σp₀q₁', 'L_Q = Σp₀q₁ / Σp₀q₀        P_Q = Σp₁q₁ / Σp₁q₀', 'F = √(L · P)（价格与数量各一）；F_P · F_Q = Σp₁q₁ / Σp₀q₀'],
            symbols: [{ sym: 'p₀,q₀', meaning: '基期价格、数量' }, { sym: 'p₁,q₁', meaning: '当期价格、数量' }, { sym: 'L, P, F', meaning: 'Laspeyres, Paasche, Fisher' }],
            note: '链式：把每对相邻期的 F 连乘。Laspeyres 数量在远离基年时倾向高估增长（旧权重过时），Paasche 反之，Fisher 居中并对称。BEA 的链式数量指数百分比变化与链式美元一致；链式美元在非参考年份不可加。' },
          { type: 'callout', tone: 'counter', title: '“基年越新越好”？', paragraphs: ['固定基年会产生旧权重偏差；链式法缓解，但并非免费——存在“链漂移”（chain drift，BLS 研究文献的概念，仅经搜索摘要核验）。链式美元不可加也是代价之一。'] }
        ] },

      /* ---------------------------------------------------------------- 4 */
      { id: 'inflation', title: '通胀：CPI、PCE 与平减指数是三个不同的问题', lead: '“通胀是多少”没有唯一答案：你得先说你问的是消费者自付、个人消费总支出，还是国内产出的价格。',
        blocks: [
          { type: 'text', paragraphs: ['通胀 = 所选价格指数的增长率（E5）。三种常用指数回答不同问题：', '**CPI-U**（BLS）：城市消费者**自付**购买一篮子商品服务的价格。**PCE 价格指数**（BEA）：个人消费支出的价格，范围是“个人部门及其代表的支出”（spending by and on behalf of the personal sector），而 CPI 度量家庭自付支出；Fisher 公式。**GDP 平减指数**：**国内生产**的所有最终产品的价格，含出口价格、不含进口价格。BEA FAQ 555 归纳 CPI 与 PCE 的差别有四类：公式效应、权重效应、范围效应与其他效应。两种指数各自的权重数据来源，本页所引来源未给出，不下结论。'] },
          { type: 'chart', title: '2021–2023 年美国五种通胀读数', question: '2021–2023 年，五种价格指数的通胀读数一样吗？哪一年差距最大？（线条左端标出 2021 年读数，圆点标出每年五条线的极差，单位 pp。）', w: 720, h: 480,
            x: { min: 2020.1, max: 2023.2, label: '年份（12 月/12 月；平减指数为 Q4/Q4）', ticks: 5, fmt: v => (Math.abs(v - Math.round(v)) < 1e-6 ? String(Math.round(v)) : '') },
            y: { min: 0, max: 8, label: '通胀率（%）', digits: 0, ticks: 8 },
            series: [
              { id: 'cpi', label: 'CPI-U 7.17', pts: infPts('cpi').reverse(), labelAt: 'end', labelDy: 4, info: { what: 'CPI-U（季调）12 月对 12 月变化：7.17%、6.40%、3.32%。', formula: 'CPIAUCSL，1982–84=100', assumption: '自行用季调水平值计算；BLS 官方发布的同比通常用未季调值，数字可能不同（未核验）。', example: '2020-12=262.045 → 2021-12=280.845。', counter: '住房占比大：2025-12 的 shelter 相对重要性 35.625（BLS）。' } },
              { id: 'core', label: '核心 CPI 5.49', pts: infPts('core').reverse(), labelAt: 'end', labelDy: 4, info: { what: '剔除食品和能源的 CPI-U：5.49%、5.69%、3.92%。', formula: 'CPILFESL', example: '2022 年核心 CPI（5.69%）比核心 PCE（5.07%）高 0.62pp。', counter: '2022 年核心 CPI 仍在上升（5.69%）而总 CPI 已下降。' } },
              { id: 'pce', label: 'PCE 6.04', pts: infPts('pce').reverse(), labelAt: 'end', labelDy: 8, info: { what: 'PCE 价格指数（BEA：个人部门及其代表的支出，Fisher）：6.04%、5.61%、2.86%。', formula: 'PCEPI，2017=100', assumption: '随 BEA 年度更新修订；本表为 2026 当前版本。', counter: '每年都低于 CPI，但差距随年份而变（1.13pp、0.79pp、0.46pp）。' } },
              { id: 'cpce', label: '核心 PCE 5.08', pts: infPts('cpce').reverse(), labelAt: 'end', labelDy: 8, info: { what: '剔除食品和能源的 PCE 价格指数：5.08%、5.07%、3.23%。', formula: 'PCEPILFE', example: '2022 年与 2021 年几乎相同（5.07% vs 5.08%）。' } },
              { id: 'defl', label: 'GDP 平减 6.21', pts: infPts('defl').reverse(), dashed: true, labelAt: 'end', labelDy: -6, info: { what: 'GDP 平减指数 Q4/Q4：6.21%、6.55%、2.80%。', formula: 'GDPDEF = 名义/实际×100', assumption: '范围是国内产出（含出口价格、不含进口价格）；口径为 Q4/Q4，与 12 月/12 月不完全可比。', counter: '2022 年三个总指数中平减最高、PCE 最低（五条线中最低的是核心 PCE 5.07%）；解释只能定性，未逐项核验。' } }
            ],
            marks: [{ id: 'sp21', x: 2021, y: 7.7, label: '极差 2.09', dy: -9, info: { what: '2021 年五条线的极差：最高 CPI-U 7.17%，最低核心 PCE 5.08%，差 2.09pp。', formula: '7.17 − 5.08 = 2.09', example: '同年 CPI 与 PCE 差 1.13pp。', counter: '极差只看最高与最低，不说明哪个指数“对”。' } },
              { id: 'sp22', x: 2022, y: 7.7, label: '极差 1.48', dy: -9, info: { what: '2022 年极差：最高平减 6.55%，最低核心 PCE 5.07%，差 1.48pp。', formula: '6.55 − 5.07 = 1.48', example: '同年 CPI 与 PCE 差 0.79pp。' } },
              { id: 'sp23', x: 2023, y: 7.7, label: '极差 1.12', dy: -9, info: { what: '2023 年极差：最高核心 CPI 3.92%，最低平减 2.80%，差 1.12pp。', formula: '3.92 − 2.80 = 1.12', example: '同年 CPI 与 PCE 差 0.46pp。' } }],
            caption: '来源：FRED CPIAUCSL、CPILFESL、PCEPI、PCEPILFE、GDPDEF；季调，12 月/12 月（平减指数 Q4/Q4）；FRED 当前修订版，访问 2026-12-05（CPIAUCSL 更新 2026-11-10；PCE/GDPDEF 更新 2026-11-25）。数字由 FRED 水平值自行计算，不是 BLS/BEA 官方发布的同比；PCE 随 BEA 年度更新修订。线条颜色与左端标签一一对应；虚线为 GDP 平减。' },
          { type: 'custom', render: (w, H) => { const L = [['CPI-U', 'var(--c0)', '7.17 / 6.40 / 3.32'], ['核心 CPI', 'var(--c1)', '5.49 / 5.69 / 3.92'], ['PCE', 'var(--c2)', '6.04 / 5.61 / 2.86'], ['核心 PCE', 'var(--c3)', '5.08 / 5.07 / 3.23'], ['GDP 平减（虚线）', 'var(--c4)', '6.21 / 6.55 / 2.80']];
            const box = H.h('div', 'legend', null, w); box.setAttribute('aria-label', '图例：2021 / 2022 / 2023 年读数（%）');
            L.forEach((r, i) => { const sp = H.h('span', 'lg', null, box); const sw = document.createElement('span'); sw.style.cssText = `display:inline-block;width:22px;height:0;border-top:3px ${i === 4 ? 'dashed' : 'solid'} ${r[1]};margin-right:6px;vertical-align:middle`; sp.append(sw); sp.append(document.createTextNode(`${r[0]}：${r[2]}`)); });
            H.h('p', 'muted small', '图例按图中线条颜色排列；括号内三个数依次为 2021 / 2022 / 2023 年的通胀率（%）。', w); } },
          { type: 'table', title: '水平值与增长率（FRED 当前修订版，季调；自行计算）', head: ['指数', '2020-12', '2021-12', '2022-12', '2023-12', '2021', '2022', '2023'],
            rows: [
              ['CPI-U（1982–84=100）', '262.045', '280.845', '298.832', '308.741', '7.17%', '6.40%', '3.32%'],
              ['核心 CPI', '270.341', '285.180', '301.394', '313.195', '5.49%', '5.69%', '3.92%'],
              ['PCEPI（2017=100）', '105.699', '112.088', '118.372', '121.760', '6.04%', '5.61%', '2.86%'],
              ['核心 PCE', '105.896', '111.280', '116.923', '120.694', '5.08%', '5.07%', '3.23%'],
              ['GDP 平减（Q4，2017=100）', '106.230', '112.824', '120.211', '123.579', '6.21%', '6.55%', '2.80%']],
            note: '2020-12→2023-12 累计：CPI +17.82%，核心 CPI +15.85%，PCEPI +15.20%，核心 PCE +13.97%，GDP 平减 +16.33%。' },
          { type: 'callout', tone: 'data', title: '怎么读这张图', paragraphs: [
            '(i) 五条线同向，但同一年差别可达 1pp 以上：2021 年 CPI 7.17% vs PCE 6.04%（差 1.13pp），五条线最大差（CPI 对核心 PCE）2.09pp；2022 年平减 6.55% 高于 PCE 5.61%（差 0.94pp）。差距最大的是 2021 年（极差 2.09 / 1.48 / 1.12pp）。',
            '(ii) 平减指数 2022 年最高，直观原因是它含出口价格、不含进口价格，而能源/大宗商品价格对国内生产者与消费者的影响不同——这一解释是**定性**的，没有逐项核验。',
            '(iii) 价格**水平**三年累计上升：总指数约 15–18%（核心 PCE 为 +14.0%）。2023 年通胀回落到 3.3%，是 **disinflation（通胀率下降）**，不是 deflation（价格下降）。',
            '(iv) 口径提醒：12 月/12 月与 Q4/Q4 的月份口径不同，平减与 CPI 并非完全可比。',
            '(v) 实际收入与实际工资：实际工资 = 名义工资 ÷ 价格指数，选 CPI 还是 PCE 会改变“实际工资涨了多少”的读数。工资怎么设定见 03.1，通胀预期见 03.3，实际利率见 05.3。'] },
          { type: 'equation', kind: 'identity', title: 'E5 通胀', lines: ['π_t = P_t / P_{t−1} − 1', '月度环比 m 年化：(1+m)^12 − 1'],
            symbols: [{ sym: 'P', meaning: '所选价格指数（CPI、PCEPI、GDPDEF……）' }, { sym: 'π', meaning: '通胀率', unit: '%/期' }],
            note: '说“通胀”必须说明：哪个指数、同比还是环比/年化、是否季调、12 月/12 月还是 Q4/Q4。' },
          { type: 'table', title: '三种指数：衡量什么、从哪来', head: ['指数', '回答的问题', '范围', '权重来源 / 公式', '可核验的细节'],
            rows: [
              ['CPI-U（BLS）', '城市消费者自付的生活成本', '消费者自付购买（BEA 称 out-of-pocket spending by households）', '权重数据来源：本页未核验', '住房：2025-12 shelter 相对重要性 35.625，其中 OER 26.204、租金 7.840（BLS）'],
              ['PCE 价格指数（BEA）', '个人消费总支出的价格', '个人部门及其代表的支出（BEA FAQ 555；医院、养老院服务是范围差异的例子之一）', 'Fisher 公式（BEA）；权重数据来源：本页未核验', 'PCE 中住房占比：未验证，本页不给数字'],
              ['GDP 平减指数', '国内生产的所有最终产品的价格', '含出口价格，不含进口价格', '名义 GDP ÷ 实际 GDP ×100（隐含）', '范围与消费者无关：投资品、政府购买也在其中']],
            note: '来源：BEA FAQ 555（四类差异：公式、权重、范围、其他效应）；BLS CPI 事实表（OER 与租金，权重 2025-12）。' },
          { type: 'details', summary: '展开：度量偏差与通胀的后果（R4、R8、M2）', blocks: [
            { type: 'text', paragraphs: [
              '**替代偏差（substitution bias）**：固定权重指数不能反映消费者转向相对变便宜的商品，使指数上偏；**质量/新产品偏差**：价格变化里混入质量提升，或新品没有及时纳入。**链式/Fisher 方法**用相邻年份权重来缓解，但可能引入链漂移。历史上曾有专门委员会评估 CPI 偏差并推动方法改革（具体偏差数字本页不引用，未验证）。',
              '**M2 度量选择链**：选指数 → 权重（家庭自付 vs 国民账户 vs 国内产出）→ 公式 → 读数差异（住房、医疗、进口/出口价格）。反向：偏差评估推动统计方法改革。',
              '**R8 通胀的后果**：非预期通胀使名义合同的债务人受益、债权人受损（再分配）；合同指数化可以抵消。更完整的实际利率与再分配分析见 05.x。通胀对产出缺口的反应（R7）见 03.x，本课只预告：2021–22 供给冲击下缺口小而通胀高，说明二者并非一一对应。'] }] },
          { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['“通胀 = 物价上涨”：通胀是价格水平的**增速**；通胀下降 ≠ 价格下降（例：2023 通胀 3.3% 低于 2022 的 6.4%，价格水平仍高于 2020 年约 18%）。', '“CPI 是通胀的唯一正确答案”：三者回答不同问题。'] }
        ] },

      /* ---------------------------------------------------------------- 5 */
      { id: 'labor', title: '失业与劳动力：谁算“失业”，U-3 为什么会骗人', lead: '失业率 = 失业 ÷ 劳动力。分母和分子都由“有没有在找工作”决定，所以失业者退出劳动力会让失业率下降而就业丝毫没有增加。',
        blocks: [
          { type: 'text', paragraphs: ['按 BLS 的 CPS 调查定义：**就业（E）**=参考周内至少有 1 小时有薪或自营工作，或暂时缺勤（家庭企业无薪工作 ≥15 小时也算）；**失业（U）**=未就业、可工作，且过去 4 周内有具体求职活动，或被临时解雇并预期召回；**劳动力 L = E + U**；其余的人在**劳动力之外**。就业和失业都是**存量**（调查参考周的人数）。',
            '下图用**示意（illustrative）**的数字：N=260 百万，E=150，U=6，边缘依附者 MA=1.0（其中丧志 D=0.4），经济原因兼职 PTER=4.0（已含于 E）。拖动滑块，看 U-3 可以怎样“骗人”。'] },
          { type: 'diagram', title: '劳动力存量分类图与 U-3…U-6（示意数据，百万人）', question: '失业率下降一定意味着更多人找到了工作吗？在什么情形下 U-3 下降而就业不变？',
            w: 760, h: 520,
            nodes: [
              { id: 'N', x: 380, y: 45, w: 250, label: '平民非机构人口 N', sub: '260.0', kind: 'stock', info: { what: '16 岁及以上、不在军队或机构（监狱、养老院等）者；人口分母。', formula: 'N = L + 非劳动力', horizon: '存量，调查参考周' } },
              { id: 'L', x: 200, y: 140, w: 210, label: '劳动力 L = E+U', sub: '156.0', kind: 'stock', info: { what: '就业者加失业者：正在工作的人，加上没有工作但在找工作的人。', formula: 'L = E + U；LFPR = L/N', example: '默认：156/260 = 60.00%。' } },
              { id: 'NL', x: 560, y: 140, w: 210, label: '非劳动力', sub: '104.0', kind: 'stock', info: { what: 'N 中既不就业也不算失业的人（学生、退休、照料家庭、丧志者等）。', formula: 'NILF = N − L', pitfall: '“没有工作”不等于“失业”：要求近 4 周有求职活动。' } },
              { id: 'E', x: 110, y: 250, w: 170, label: '就业 E', sub: '150.0', kind: 'stock', info: { what: '参考周内有工作的人（含暂时缺勤）。', formula: 'EPOP = E/N', example: '默认：150/260 = 57.69%。' } },
              { id: 'U', x: 300, y: 250, w: 170, label: '失业 U', sub: '6.0', kind: 'stock', info: { what: '未就业、可工作、近 4 周有求职活动（或被临时解雇预期召回）的人。', formula: 'u = U/L = 1 − E/L', pitfall: '停止找工作的失业者立刻不再被计入。' } },
              { id: 'MA', x: 560, y: 250, w: 190, label: '边缘依附者 MA', sub: '1.0', kind: 'stock', info: { what: '不在劳动力中，想工作、过去 12 个月找过工作但近 4 周没找，且可工作的人。', formula: 'MA ⊂ 非劳动力', how: '被计入 U-5 与 U-6 的分母和分子。' } },
              { id: 'D', x: 650, y: 360, w: 150, label: '丧志工人 D', sub: '0.4', kind: 'stock', info: { what: '边缘依附者中因认为找不到工作而没找的人。', formula: 'U-4 = (U+D)/(L+D)', pitfall: '丧志者不在 U-3 中，只出现在 U-4、U-5、U-6。' } },
              { id: 'PT', x: 110, y: 470, w: 190, label: '经济原因兼职 PTER', sub: '4.0（含于 E）', kind: 'stock', info: { what: '想全职但只能兼职（经济原因）的就业者。', how: '已计入 E；U-6 的分子再加一次。', pitfall: '他们是“就业”，却没有得到想要的工时。' } },
              { id: 'u3', x: 230, y: 370, w: 150, label: 'U-3 官方失业率', sub: '3.85%', kind: 'outcome', info: { what: '失业者占劳动力的比例，官方头条失业率。', formula: 'U-3 = U/L', example: '默认：6/156 = 3.846%。', counter: '不反映退出劳动力、丧志者和非自愿兼职。' } },
              { id: 'u6', x: 430, y: 470, w: 170, label: 'U-6 最广口径', sub: '7.01%', kind: 'outcome', info: { what: '把边缘依附者和经济原因兼职也计入的失业不足率。', formula: 'U-6 = (U+MA+PTER)/(L+MA)', example: '默认：11/157 = 7.006%。', pitfall: 'U-6 不是“真实失业率”，只是“更广”的另一个概念。' } }
            ],
            edges: [
              { id: 'n2l', from: 'N', to: 'L', kind: 'identity', label: 'LFPR', info: { what: '人口中进入劳动力的比例是劳动参与率。', formula: 'LFPR = L/N', sign: '正', horizon: '存量比率', counter: '参与率下降会让 u 看起来改善。' } },
              { id: 'n2nl', from: 'N', to: 'NL', kind: 'identity', label: '其余', info: { what: '人口减去劳动力即非劳动力。', formula: 'NILF = N − L', sign: '负：L↑ → NILF↓', horizon: '存量', counter: '非劳动力里仍有想工作的人（边缘依附者）。' } },
              { id: 'l2e', from: 'L', to: 'E', kind: 'identity', label: '有工作', info: { what: '劳动力中有工作的部分。', formula: 'E = L − U', sign: '正', horizon: '存量', counter: '就业者包含兼职与自营。' } },
              { id: 'l2u', from: 'L', to: 'U', kind: 'identity', label: '在找工作', info: { what: '劳动力中没有工作但在找的部分。', formula: 'U = L − E', sign: '正', horizon: '存量', counter: '劳动力扩大而没人找到工作，U 上升而 E 不变。' } },
              { id: 'nl2ma', from: 'NL', to: 'MA', kind: 'identity', label: '其中想工作', info: { what: '非劳动力里想工作、近一年找过但近 4 周没找的人。', how: '“被计入广口径”的门槛由 BLS 定义。', sign: '边界模糊的灰色地带', horizon: '12 个月回看', counter: '多数非劳动力（退休、学生）不是边缘依附者。' } },
              { id: 'ma2d', from: 'MA', to: 'D', kind: 'identity', label: '其中丧志', info: { what: '边缘依附者的子集：认为找不到工作而没找。', formula: 'D ⊂ MA', sign: '子集关系', horizon: '12 个月回看', counter: '边缘依附者还可能因为照料、上学、健康等原因没找。' } },
              { id: 'e2pt', from: 'E', to: 'PT', kind: 'identity', label: '其中非自愿', info: { what: '就业者中因经济原因只能兼职的子集。', formula: 'PTER ⊂ E', sign: '子集关系', horizon: '参考周', counter: '自愿兼职者不计入。' } },
              { id: 'u2u3', from: 'U', to: 'u3', kind: 'identity', label: '÷ L', info: { what: '失业人数是 U-3 的分子。', formula: 'U-3 = U/L', sign: '正：U↑ → U-3↑', horizon: '存量比率', counter: '分子下降可能是找到工作，也可能是停止找工作；后者 U-3 同样下降而就业不变。' } },
              { id: 'u2u6', from: 'U', to: 'u6', kind: 'identity', label: '+', info: { what: '失业者也进入 U-6 的分子。', formula: 'U-6 = (U+MA+PTER)/(L+MA)', sign: '正', horizon: '存量比率' } },
              { id: 'ma2u6', from: 'MA', to: 'u6', kind: 'identity', label: '+MA', info: { what: '边缘依附者同时加入 U-6 的分子与分母。', formula: '(U+MA+PTER)/(L+MA)', sign: '正', horizon: '存量比率', pitfall: '边缘依附者增加会抬高 U-6 而不动 U-3。' } },
              { id: 'pt2u6', from: 'PT', to: 'u6', kind: 'identity', label: '+PTER', info: { what: '非自愿兼职者加入 U-6 的分子（分母已含他们）。', formula: '(U+MA+PTER)/(L+MA)', sign: '正', horizon: '存量比率' } }
            ],
            controls: [
              { id: 'x', label: '失业者停止找工作（退出劳动力）', min: 0, max: 5, step: 0.1, value: 1, unit: ' 百万', digits: 1 },
              { id: 'f', label: '失业者找到工作', min: 0, max: 5, step: 0.1, value: 0, unit: ' 百万', digits: 1 },
              { id: 'e', label: '就业者退出劳动力', min: 0, max: 5, step: 0.1, value: 0, unit: ' 百万', digits: 1 }
            ],
            compute: v => { const r = labor(v); const p = x => f(x * 100, 2) + '%'; return {
              readouts: [{ label: 'U-3', value: r.u3 * 100, unit: '%', digits: 3 }, { label: 'LFPR', value: r.lfpr * 100, unit: '%', digits: 2 }, { label: 'EPOP', value: r.epop * 100, unit: '%', digits: 2 }, { label: 'U-4', value: r.u4 * 100, unit: '%', digits: 3 }, { label: 'U-5', value: r.u5 * 100, unit: '%', digits: 3 }, { label: 'U-6', value: r.u6 * 100, unit: '%', digits: 3 }, { label: '就业 E（百万）', value: r.E, digits: 1 }, { label: '恒等校验 1−EPOP/LFPR', value: (1 - r.epop / r.lfpr) * 100, unit: '%', digits: 3 }],
              nodes: { L: { sub: f(r.L, 1) }, NL: { sub: f(r.nilf, 1) }, E: { sub: f(r.E, 1) }, U: { sub: f(r.U, 1) }, u3: { sub: p(r.u3), tone: r.E <= 150 && r.u3 < 6 / 156 - 1e-9 ? 'warn' : '' }, u6: { sub: p(r.u6) } },
              message: (() => { const dE = r.E - 150, dU = (r.u3 - 6 / 156) * 100, dL = (r.lfpr - 156 / 260) * 100, dP = (r.epop - 150 / 260) * 100;
                if (Math.abs(dE) < 1e-9 && Math.abs(dU) < 1e-9 && Math.abs(dL) < 1e-9) return '拖动滑块：每次改变的是某一类人的存量人数（一次性，不是流量速率）。';
                const head = `E ${sgn(dE, 1)} 百万，LFPR ${sgn(dL, 2)}pp，EPOP ${sgn(dP, 2)}pp，U-3 ${sgn(dU, 2)}pp。`;
                const fEff = Math.min(v.f, 6 - v.x);
                const why = dU < -1e-9 ? (fEff > 1e-9 ? (v.e > 1e-9 ? '找到工作使分子变小，U-3 下降；就业者退出使分母变小，部分抵消；净就业 E 为 ' + sgn(dE, 1) + ' 百万。' : '就业增加带动 U-3 下降（“好的”下降）。' + (v.x > 1e-9 ? '失业者退出也在压低分子与分母。' : '')) : (dE < -1e-9 ? 'U-3 下降而就业反而减少：下降来自失业者退出劳动力，不是找到工作（R9）。' : 'U-3 下降而就业没有增加：下降来自失业者退出劳动力（R9）。')) : (dU > 1e-9 ? '就业者退出：分子不变、分母变小，U-3 上升。' : '三项变动相互抵消，U-3 不变。');
                return head + why + (v.f > 6 - v.x + 1e-9 ? `（“找到工作”滑块受限：失业者只剩 ${f(6 - v.x, 1)} 百万。）` : ''); })() }; },
            caption: '全部数字为示意（illustrative），不是真实数据。本图只画存量（某一时点各类人数）；滑块是一次性的存量变化，不是流量速率——劳动市场的进出流量与失业持续时间见 03.1。简化：退出者不计入边缘依附者，MA、D、PTER 固定；真实世界中退出者可能增加 MA，从而抬高 U-5/U-6。' },
          { type: 'equation', kind: 'identity', title: 'E6 劳动力恒等式（BLS 定义）', lines: ['L = E + U；LFPR = L/N；EPOP = E/N', 'u = U/L = 1 − E/L = 1 − EPOP/LFPR', 'U-4 = (U+D)/(L+D)；U-5 = (U+MA)/(L+MA)；U-6 = (U+MA+PTER)/(L+MA)'],
            symbols: [{ sym: 'N', meaning: '平民非机构人口', unit: '人，stock' }, { sym: 'E, U', meaning: '就业、失业', unit: '人，stock' }, { sym: 'MA, D', meaning: '边缘依附者、其中丧志者', unit: '人，stock' }, { sym: 'PTER', meaning: '经济原因兼职（已含于 E）', unit: '人，stock' }],
            note: '恒等式推导：E/L = (E/N)/(L/N)。数据来源：BLS CPS 定义与 Employment Situation 表 A-15。' },
          { type: 'derivation', title: '6.A 全指标对账（示意数字）', assumptions: ['N=260，E=150，U=6，MA=1.0（含 D=0.4），PTER=4.0（含于 E）；单位：百万'],
            steps: [
              { expr: 'L = E+U = 156；LFPR = 156/260 = 60.00%；EPOP = 150/260 = 57.69%', why: '定义' },
              { expr: 'U-3 = 6/156 = 3.846%；U-4 = 6.4/156.4 = 4.092%；U-5 = 7/157 = 4.459%；U-6 = 11/157 = 7.006%', why: '逐层加入丧志者、边缘依附者、非自愿兼职' },
              { expr: '检验：1 − 57.69/60.00 = 3.846% ✓', why: '恒等式 u = 1 − EPOP/LFPR' },
              { expr: '冲击：1 百万失业者停止找工作 → U=5，L=155；U-3 = 5/155 = 3.226%（降），LFPR = 155/260 = 59.62%（降），EPOP = 57.69%（不变）', why: 'U-3 下降而就业没有增加（R9）' },
              { expr: '对照：若是 1 百万就业者退出 → E=149，U=6，L=155；U-3 = 6/155 = 3.871%（升），EPOP = 57.31%', why: '分子分母同时变，结果方向相反' }],
            result: '结论：U-3 的变化需要和 LFPR、EPOP 一起读。' },
          { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['“失业率下降就是好事”：可由退出劳动力引起；应同时看 LFPR、EPOP、U-6。', '“U-6 才是真实失业率”：U-6 含兼职意愿等，概念不同，不是“更对”，是“更广”。'] },
          { type: 'details', summary: '展开：M3 失业测度链与反馈', blocks: [{ type: 'text', paragraphs: ['**本课未展开的三点**（概念预告，本页不给数字）：①流量——每月有人找到工作、被解雇、进出劳动力，存量变化是这些流量的净结果；②失业持续时间——同样的失业率，短期失业与长期失业的含义不同；③迟滞（hysteresis）——长期衰退可能使自然失业率上升的想法。三者都在 03.1/03.2 讨论。',
              '调查（CPS）分类 → 就业/失业/非劳动力 → 比率。反馈：劳动市场疲弱 → 丧志者退出 → U-3 低估疲弱程度 → 用 U-6、EPOP（以及职位空缺，03.1）补充。自然失业率只作占位：与稳定通胀（及预期）相容的失业率，不可观测，03.1/03.2 完整处理。'] }] }
        ] },

      /* ---------------------------------------------------------------- 6 */
      { id: 'okun', title: '潜在产出、产出缺口与 Okun 定律', lead: '潜在产出不是测出来的而是估出来的；Okun 定律是经验规律，不是恒等式。2022 年美国就是一个“简单版不灵”的年份。',
        blocks: [
          { type: 'text', paragraphs: ['**潜在产出**（Y*）：经济“可持续的最大产出”（CBO 表述：maximum sustainable output）。它**不可观测**，由模型估计，不同机构不同，且随新数据重估。**产出缺口**=(Y−Y*)/Y*。**Okun 定律**把产出与失业连起来：产出增长低于门槛时失业上升。',
            '下面的因果链图含五条机制：M4 周期链、M5 缺口估计链（Y* 修订）、R5/R6 的双向反馈、R7 预告、R11 潜在产出来源。滑块是**示意**：从 2023Q4 的缺口出发，看额外增长与 Y* 修订如何改变缺口，以及 Okun 系数如何把增长偏离翻译成 Δu。'] },
          { type: 'diagram', title: '产出—失业—缺口因果链（M4、M5）', question: '需求变化如何传到失业？为什么说“缺口读数”依赖一个看不见的 Y*？反方向（失业→需求）有什么反馈？',
            w: 760, h: 420,
            nodes: [
              { id: 'ad', x: 90, y: 70, w: 140, label: '总需求', sub: '↑/↓', kind: 'shock', info: { what: '全社会对最终产品的支出意愿；本图的外生冲击。', horizon: '季度', counter: '需求下降并不必然使产出等量下降，价格和供给也会反应（03.x）。' } },
              { id: 'y', x: 270, y: 70, w: 150, label: '实际产出 Y', sub: 'g−g* = 0.0pp', kind: 'var', info: { what: '实际 GDP；增长率与门槛增长率 g* 之差是 Okun 差分版的输入。', formula: 'g − g*', assumption: 'g* 是使失业率不变的门槛增长率（≈ 潜在增长，估计量）。' } },
              { id: 'gap', x: 460, y: 70, w: 160, label: '产出缺口', sub: '+1.57%', kind: 'var', info: { what: '实际与潜在产出的相对差；此处从 2023Q4 当前版本 +1.57% 出发做示意调整。', formula: 'gap = (Y − Y*)/Y*', assumption: '给定 Y* 才是恒等式。', pitfall: '缺口为正且失业率 3.5% 并不“证明”经济过热——要看通胀与工资（03.x）。' } },
              { id: 'infl', x: 660, y: 70, w: 150, label: '通胀压力', sub: '03.x 预告', kind: 'outcome', info: { what: '缺口为正时的通胀压力（菲利普斯关系）。', sign: '缺口>0 → 压力↑', horizon: '数季–年', counter: '2021–22 供给冲击下缺口小而通胀高。' } },
              { id: 'hire', x: 270, y: 210, w: 150, label: '雇佣与工时', sub: '少雇/裁员', kind: 'var', info: { what: '企业根据产出调整雇佣与工时；劳动囤积使调整滞后、幅度小。', how: '常伴工时与参与率变化，所以系数小于“1 比 1”。', counter: '生产率变动可使产出变而雇佣不变。' } },
              { id: 'u', x: 270, y: 340, w: 150, label: '失业变化 Δu', sub: '0.0pp', kind: 'outcome', info: { what: 'Okun 差分版给出的失业率变化。', formula: 'Δu = −β(g − g*)', assumption: 'β 与 g* 为示意值；美国现代系数本稿未能核验。', counter: '2022：增速低于潜在而 12 月失业率仍降 0.4pp。' } },
              { id: 'inc', x: 90, y: 340, w: 140, label: '收入与消费', sub: '反馈', kind: 'var', info: { what: '失业上升使收入减少、消费下降（R6 反馈）。', sign: '失业↑ → 消费↓', horizon: '季度', assumption: '消费与收入联动；乘数见 02.1。', counter: '财政/福利转移可以截断这条反馈（定性）。' } },
              { id: 'ystar', x: 460, y: 210, w: 160, label: '潜在产出 Y*', sub: '估计量', kind: 'stock', info: { what: '可持续的最大产出；由模型估计，非观测。', pitfall: '历史估计会随新数据被改写。', counter: '疫情后潜在供给是否受损存在分歧（未核验）。' } },
              { id: 'sup', x: 660, y: 210, w: 150, label: '劳动·资本·生产率', sub: 'K、L、A', kind: 'var', info: { what: '潜在产出的长期来源（增长核算）。', formula: '见 04.x 生产函数', horizon: '长期', assumption: '生产函数设定，本课不展开估计方法细节。' } },
              { id: 'rev', x: 660, y: 340, w: 150, label: 'Y* 修订', sub: '+0.0%', kind: 'shock', info: { what: '新数据到达后潜在产出估计被重估。', horizon: '修订期', counter: '终点问题：最新观测的估计最不稳定。' } }
            ],
            edges: [
              { id: 'ad2y', from: 'ad', to: 'y', kind: 'causal', label: '+', info: { what: '总需求上升使产出上升（短期，价格较黏时）。', sign: '正', horizon: '季度', assumption: '有闲置产能、价格较黏。', counter: '充分就业时主要推高价格。' } },
              { id: 'y2g', from: 'y', to: 'gap', kind: 'identity', label: 'Y', info: { what: '产出增加使缺口上升。', formula: 'gap = (Y−Y*)/Y*', sign: '正', horizon: '瞬时' } },
              { id: 'g2inf', from: 'gap', to: 'infl', kind: 'causal', label: 'R7', info: { what: '预告：缺口→通胀压力，03.2 完整处理。', sign: '正', horizon: '数季–年', assumption: '预期锚定、供给结构不变。', counter: '供给冲击下失效。' } },
              { id: 'ys2g', from: 'ystar', to: 'gap', kind: 'identity', label: '−', info: { what: 'Y* 上修使缺口变小或变负（R10）。', formula: 'gap = (Y−Y*)/Y*', sign: '负', horizon: '修订期', counter: '缺口历史也跟着变。' } },
              { id: 'sup2ys', from: 'sup', to: 'ystar', kind: 'causal', label: '估计', info: { what: '劳动力、资本、生产率的增长决定潜在供给（R11）。', sign: '正', horizon: '长期', assumption: '生产函数设定（04.x）。', counter: '疫情冲击后是否受损有分歧。' } },
              { id: 'rev2ys', from: 'rev', to: 'ystar', kind: 'causal', label: '重估', info: { what: '新数据 → 重新估计 Y*（M5）。', sign: '±', horizon: '修订期', assumption: '估计方法对新数据敏感。', counter: '实时估计与事后估计差别可能很大（幅度未验证）。' } },
              { id: 'y2h', from: 'y', to: 'hire', kind: 'causal', label: '需求派生', info: { what: '产出下降 → 企业少雇、裁员或缩短工时（M4 第 3 步）。', sign: '正', horizon: '季度', assumption: '劳动需求跟随产出。', counter: '劳动囤积使雇佣调整滞后。' } },
              { id: 'h2u', from: 'hire', to: 'u', kind: 'causal', label: 'Okun −β', info: { what: '雇佣减少使失业上升；系数 β 刻画“多大程度”。', formula: 'Δu = −β(g−g*)', sign: '负：增长↑ → Δu↓', horizon: '季度–年', assumption: '经验关系；β>0。', counter: '参与率下降使失业上升幅度小于雇佣下降。' } },
              { id: 'u2i', from: 'u', to: 'inc', kind: 'feedback', label: 'R6', info: { what: '失业上升 → 收入与消费下降。', sign: '失业↑ → 消费↓', horizon: '季度', assumption: '消费与收入联动。', counter: '转移支付可截断。' } },
              { id: 'i2ad', from: 'inc', to: 'ad', kind: 'feedback', label: '→ 总需求', info: { what: '消费下降使总需求进一步下降（乘数，02.1）。', sign: '正', horizon: '季度', assumption: '价格较黏。', counter: '政策对冲可打断。' } }
            ],
            controls: [
              { id: 's', label: '实际增长超出门槛的部分 g−g*（示意）', min: -4, max: 4, step: 0.1, value: 0, unit: ' pp', digits: 1 },
              { id: 'beta', label: 'Okun 系数 β（示意）', min: 0.2, max: 1, step: 0.05, value: 0.5, digits: 2 },
              { id: 'rev', label: 'Y* 修订', min: -3, max: 3, step: 0.1, value: 0, unit: '%', digits: 1 }
            ],
            compute: v => { const r = cycle(v); return {
              readouts: [{ label: '起点缺口（2023Q4 当前版本）', value: r.gap0 * 100, unit: '%', digits: 2 }, { label: '调整后缺口（示意）', value: r.gap1 * 100, unit: '%', digits: 2, tone: r.gap1 < 0 ? 'warn' : '' }, { label: 'Okun 预测 Δu', value: r.du, unit: ' pp', digits: 2 }],
              nodes: { y: { sub: `g−g* = ${sgn(v.s, 1)}pp` }, gap: { sub: `${sgn(r.gap1 * 100, 2)}%`, tone: r.gap1 < 0 ? 'warn' : '' }, u: { sub: `Δu = ${sgn(r.du, 2)}pp`, tone: r.du > 0 ? 'bad' : (r.du < 0 ? 'good' : '') }, rev: { sub: `${sgn(v.rev, 1)}%` }, ad: { sub: v.s > 0 ? '↑' : (v.s < 0 ? '↓' : '—') } },
              edges: { h2u: { width: 1.5 + Math.abs(v.beta * v.s) * 0.8 }, u2i: { width: r.du > 0 ? 2 + r.du * 1.2 : 2 }, i2ad: { width: r.du > 0 ? 2 + r.du * 1.2 : 2 } },
              message: (() => { const parts = [];
                if (Math.abs(v.rev) > 1e-9 && Math.abs(v.s) < 1e-9) parts.push(v.rev > 0 ? 'Y* 上修：实际产出一个字没变，缺口却变小——缺口是估计量（R10）。' : 'Y* 下修：实际产出没变，缺口却变大——缺口是估计量（R10）。');
                else if (Math.abs(v.rev) > 1e-9) parts.push(`Y* 修订 ${sgn(v.rev, 1)}%，缺口变为 ${sgn(r.gap1 * 100, 2)}%（R10）。`);
                if (Math.abs(v.s) > 1e-9) parts.push(`g−g* = ${sgn(v.s, 1)}pp，按 β = ${f(v.beta, 2)} 预测 Δu = ${sgn(r.du, 2)}pp（${v.s < 0 ? '增长低于门槛，失业上升，红色反馈边加粗（R6）' : '增长高于门槛，失业下降'}）。`);
                else if (Math.abs(v.beta - 0.5) > 1e-9) parts.push(`β = ${f(v.beta, 2)}：只有 g−g* 不为 0 时才影响 Δu（目前 Δu = 0）。`);
                parts.push('起点为 2023Q4：Y=23033.250，Y*=22678.157（2017 美元 bn，当前版本）。其余为示意。');
                return parts.join(''); })() }; },
            caption: '起点数值来自 FRED GDPC1 与 GDPPOT（CBO，更新 2026-02-27）；滑块调整为示意。红色反馈边（R6、→总需求）始终显示；Δu>0（增长低于门槛）时加粗，表示失业上升的反馈在起作用。' },
          { type: 'chart', title: '缺口与失业率：2020Q4–2023Q4（实际数据）', question: '2020Q4 到 2023Q4，产出缺口与 12 月失业率的水平各是多少？（两者的逐年变化量见下表与下一张图，哪一年不符合简单版 Okun 在那里读。）', w: 760, h: 420,
            x: { min: -0.25, max: 3.25, label: '时点（Q4；失业率取 12 月）', ticks: 3, fmt: v => (Math.abs(v - Math.round(v)) < 1e-6 && v > -0.1 && v < 3.1 ? QLAB[Math.round(v)] : '') },
            y: { min: -2, max: 8, label: '%', digits: 0, ticks: 5 },
            series: [
              { id: 'gap', label: '产出缺口 (Y−Y*)/Y*', pts: GAP.map((g, i) => [i, g]), labelDy: -10, labelAt: 'end', info: { what: 'GDPC1 与 CBO 潜在 GDP（GDPPOT）的相对差：−1.54%、+2.08%、+0.85%、+1.57%。', formula: 'gap = Y/Y* − 1', assumption: '使用 2026 年的 CBO 当前版本；当时的实时估计不同。', counter: '缺口为正且失业率 3.5% 并不“证明”过热。' } },
              { id: 'ur', label: '失业率（12 月，%）', pts: UR.map((g, i) => [i, g]), labelDy: -10, info: { what: 'UNRATE 12 月值：6.7、3.9、3.5、3.8。', formula: 'U/L', example: '12 月变化：−2.8pp、−0.4pp、+0.3pp。', counter: '12 月单月读数含抽样误差（量级本页未核验）。' } }
            ],
            hlines: [{ y: 0, label: '缺口 = 0' }],
            caption: '来源：FRED GDPC1（BEA）、GDPPOT（CBO；更新 2026-02-27；Budget and Economic Outlook 发布版本）、UNRATE（BLS，更新 2026-12-04）。当前修订版；GDP 已多次修订，GDPPOT 历史值会被后续基线改写。' },
          { type: 'chart', title: 'Okun 缺口版 vs 实际：2022 年方向相反', question: '若 Δu ≈ −γ·Δgap，2021、2022、2023 年的“预测”与实际失业率变化各差多少？哪几年方向相反？', w: 760, h: 440,
            x: { min: -2, max: 4.5, label: '产出缺口变化 Δgap（pp，Q4→Q4）', digits: 0, ticks: 6 }, y: { min: -3.5, max: 1.5, label: '12 月失业率变化 Δu（pp）', digits: 1, ticks: 5 },
            controls: [{ id: 'g', label: 'Okun 系数 γ（示意，非估计值）', min: 0.1, max: 1, step: 0.05, value: 0.5, digits: 2 }],
            compute: v => { const pts = []; for (let x = -2; x <= 4.5001; x += 0.5) pts.push([x, -v.g * x]);
              const yrs = [{ id: 'y21', y: 2021, dg: 3.61, du: -2.8 }, { id: 'y22', y: 2022, dg: -1.23, du: -0.4 }, { id: 'y23', y: 2023, dg: 0.72, du: 0.3 }];
              const info = { y21: '复苏、回归就业、职位空缺反弹；失业降幅超过预测。', y22: '增速低于潜在，失业率仍降 0.4pp，方向与预测相反；具体原因本稿未核验。', y23: '缺口小幅扩大而 12 月失业率上升 0.3pp，方向与预测相反；单月噪声与参与率、生产率变动都可能起作用（未逐项核验）。' };
              return { series: [{ id: 'pred', label: 'Δu = −γ·Δgap（示意）', pts, dashed: true, labelAt: 'end', labelDy: -24, info: { what: 'Okun 缺口版的变化形式：缺口扩大 1pp，失业率下降 γ pp。', formula: 'Δu ≈ −γ·Δgap', assumption: 'γ 为示意值；本稿未取得美国现代系数。', counter: '不是恒等式也不是结构方程，是缩约形式经验关系。' } }],
                marks: yrs.map(y => ({ id: y.id, x: y.dg, y: y.du, label: `${y.y}：预测 ${sgn(-v.g * y.dg, 1)}，实际 ${sgn(y.du, 1)}`, dy: y.id === 'y23' ? -14 : (y.id === 'y22' ? 22 : -10), info: { what: `${y.y}：Δgap=${sgn(y.dg, 2)}pp，12 月失业率变化 ${sgn(y.du, 1)}pp；γ=${f(v.g, 2)} 时预测 ${sgn(-v.g * y.dg, 2)}pp。`, example: info[y.id], counter: '单年读数噪声大，不是对 Okun 定律的检验。' } })),
                readouts: yrs.map(y => ({ label: `${y.y} 预测 − 实际`, value: -v.g * y.dg - y.du, unit: ' pp', digits: 2, tone: Math.sign(-v.g * y.dg) !== Math.sign(y.du) ? 'bad' : '' })),
                message: '红色读数=预测与实际方向相反。只有 2021 年（大幅冲击年）方向一致；2022、2023 与简单版相反。' }; },
            caption: '数据：Δgap 来自 GDPC1 与 GDPPOT（Q4/Q4，当前版本）：按未四舍五入的缺口相减得 +3.61、−1.23、+0.72pp（2021 年若用已四舍五入的 +2.08 与 −1.54 相减会得 3.62）；Δu 来自 UNRATE 12 月值。γ 为示意，不是估计。2022–23 的“预测 vs 实际”是示意性对比，不是对 Okun 定律的统计检验。' },
          { type: 'table', title: '6.F 数据表（FRED 当前修订版）', head: ['时点', '实际 GDP (2017 bn$)', 'CBO 潜在', '缺口', 'Δ缺口 (pp)', '名义 GDP', '失业率（12 月，%）', 'Δu (pp)'],
            rows: [['2020Q4', '20791.917', '21116.617', '−1.54%', '—', '22087.160', '6.7', '—'], ['2021Q4', '22001.640', '21554.021', '+2.08%', '+3.61', '24823.190', '3.9', '−2.8'], ['2022Q4', '22272.546', '22084.803', '+0.85%', '−1.23', '26774.117', '3.5', '−0.4'], ['2023Q4', '23033.250', '22678.157', '+1.57%', '+0.72', '28464.306', '3.8', '+0.3']],
            note: 'Q4/Q4 实际 GDP 增速：2021 5.82%；2022 1.23%；2023 3.42%；CBO 潜在增速：2.07%、2.46%、2.69%。12 月失业率变化：−2.8pp、−0.4pp、+0.3pp。Δ缺口按未四舍五入的值计算。' },
          { type: 'chart', title: 'Okun 差分版工作台（6.D，示意系数）', question: '给定门槛增长率 g* 与系数 β，实际增长 g 多高时失业率下降？增长低于门槛时失业率升多少？', w: 720, h: 380,
            x: { min: -4, max: 8, label: '实际 GDP 增长 g（%）', digits: 0, ticks: 6 }, y: { min: -4, max: 3, label: 'Δu（pp）', digits: 1, ticks: 7 },
            controls: [{ id: 'beta', label: 'β（示意）', min: 0.2, max: 0.8, step: 0.05, value: 0.5, digits: 2 }, { id: 'gstar', label: '门槛增长率 g*（示意）', min: 1, max: 4, step: 0.1, value: 2.5, unit: '%', digits: 1 }, { id: 'g', label: '当前 g', min: -3, max: 7, step: 0.1, value: 1, unit: '%', digits: 1 }],
            compute: v => { const pts = [[-4, okunDiff({ ...v, g: -4 })], [8, okunDiff({ ...v, g: 8 })]]; const du = okunDiff(v);
              return { series: [{ id: 'okd', label: 'Δu = −β(g − g*)', pts, labelAt: 'end', labelDy: 18, info: { what: 'Okun 差分（增长）版：增长超过门槛则失业下降，低于则上升。', formula: 'Δu_t = −β(g_t − g*)', assumption: 'β>0；g* 是使失业率不变的门槛增长率（≈潜在增长，估计量）；两者此处均为示意值。', counter: '系数随国家、时期而变；教材常见的具体系数本页未验证，不引用。' } }],
                marks: [{ id: 'now', label: `g=${f(v.g, 1)}% → Δu=${sgn(du, 2)}pp`, x: v.g, y: du, dy: v.g < 0 ? 26 : -9, info: { what: '当前参数下的失业率变化。', formula: `−${f(v.beta, 2)} × (${f(v.g, 1)} − ${f(v.gstar, 1)})`, example: 'β=0.5、g*=2.5%：g=1% → +0.75pp；g=5% → −1.25pp。', counter: '示意数值，不是估计。' } }],
                hlines: [{ y: 0, label: 'Δu = 0' }], vlines: [{ x: v.gstar, label: 'g*' }],
                readouts: [{ label: 'Δu', value: du, unit: ' pp', digits: 2, tone: du > 0 ? 'bad' : 'good' }] }; },
            caption: '全部数字为示意（illustrative）。E7 是行为/经验关系，不是恒等式。' },
          { type: 'equation', kind: 'behavior', title: 'E7 Okun 定律（经验，两个版本）', lines: ['差分（增长）版：Δu_t = −β (g_t − g*)', '缺口版：u_t − u*_t = −γ · (Y_t − Y*_t)/Y*_t'],
            symbols: [{ sym: 'g, g*', meaning: '实际 GDP 增长率；使失业率不变的门槛增长率（≈潜在增长，估计）', unit: '%' }, { sym: 'β, γ', meaning: '经验系数（>0）', unit: '无量纲' }, { sym: 'u*', meaning: '自然失业率（不可观测，03.1/03.2）', unit: '%' }],
            note: '不是恒等式，也不是结构方程：它是 Y→u 的缩约形式经验关系。启发式理由：产出由劳动、资本、生产率决定，若劳动投入变化转为失业变化，则 Δu 与 g−g* 负相关；系数因劳动囤积、工时、参与率变动而随时期与国家而变。Ball–Leigh–Loungani（2013）据摘要：美国自 1948 年、20 个发达经济体自 1980 年以来，该关系在多数国家较强且相当稳定（fairly stable），系数因国家而异（仅据摘要；具体系数未取得）。教材常见的具体系数与 Okun 原论文系数本页均未验证，不引用。' },
          { type: 'equation', kind: 'identity', title: 'E8 产出缺口（给定 Y*）', lines: ['gap = (Y − Y*) / Y*', '例：2023Q4：23033.250 / 22678.157 − 1 = +1.57%'],
            symbols: [{ sym: 'Y', meaning: '实际 GDP（FRED GDPC1）', unit: '2017 bn$' }, { sym: 'Y*', meaning: '潜在 GDP（FRED GDPPOT，CBO）', unit: '2017 bn$' }],
            note: '给定 Y* 才是恒等式；Y* 本身是估计量（本页不描述 CBO 估计方法细节）。' },
          { type: 'callout', tone: 'counter', title: '2022 年：简单 Okun 失灵的一年', paragraphs: ['2022 年实际 GDP Q4/Q4 增长 1.23%，低于 CBO 潜在增速 2.46%，缺口从 +2.08% 收窄到 +0.85%；简单版预测失业率上升，12 月失业率却下降 0.4pp。2023 年缺口小幅扩大而失业率上升 0.3pp，也与简单版相反。',
            '读法：(a) 缺口依赖潜在产出估计（本表用 2026 年 CBO 版本）；(b) 12 月单月失业率有抽样误差（量级未核验）；(c) 参与率与生产率变动；(d) 2022 年上半年净出口/存货的影响（未核验）。**为何增长低于潜在而失业率仍低，是本模型无法解释的**（原因细节未核验，不下结论）。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['“Okun 定律是自然规律”：它是经验规律，系数随时期与国家而变，2022–23 美国与简单版并不吻合。', '“潜在产出 = 最大可能产出”：不是物理上限，是“可持续、不引起通胀加速”的产出，产出可以高于它（正缺口）。'] },
          { type: 'details', summary: '展开：M4 与 M5 因果链的文字版', blocks: [{ type: 'text', paragraphs: [
            '**M4 周期链**：总需求下降 → 产出低于潜在 → 企业少雇/裁员 → 失业上升（常伴工时与参与率下降，系数小于“1 比 1”）。反馈：失业上升 → 收入与消费下降 → 总需求进一步下降（乘数，02.1）。反向：需求上升 → 缺口收窄 → 失业下降 → 工资与价格压力（03.x）。',
            '**M5 缺口估计链**：估计趋势/生产函数 → Y* → gap = Y − Y* → 新数据到达 → Y* 修订 → 缺口的历史也改变。含义：政策判断依赖不可观测量，实时误差大。'] }] }
        ] },

      /* ---------------------------------------------------------------- 7 */
      { id: 'limits', title: '人均、PPP 与 GDP 不衡量什么', lead: '把 GDP 变成可比较的数，需要先弄清它数什么、不数什么，再除以人口、换算价格；每一步都带来新的局限。',
        blocks: [
          { type: 'text', paragraphs: [
            '本节三步：①**GDP 计入什么、不计入什么**（最终 vs 中间产品、毛额 vs 净额、估算与不计入的活动）；②**人均化**（除以人口）；③**PPP 换算**（用同一篮子的价格比，而不是市场汇率）。GDP 的三种核算角度、GDP 与 GNP 的区别在 01.1；PPP 与汇率决定的理论在 06.3。',
            '先看第一张图：BEA 教材式的“小麦—面粉—面包”例子（售价 $1、$3、$7，BEA NIPA 入门手册的原例）。拖动售价，看“各环节销售额之和”如何比 GDP 多算，而“增加值之和”恒等于最终产品价格。折旧占比是**示意**数字。'] },
          { type: 'diagram', title: 'GDP 计入什么、不计入什么', question: '为什么不能把每个环节的销售额都加起来？折旧、自有住房、无偿照料/志愿工作与非法活动各自在 GDP 的哪一边？',
            w: 760, h: 420, fontSize: 15,
            nodes: [
              { id: 'wheat', x: 90, y: 65, w: 140, label: '小麦（中间投入）', sub: '售价 1.0 / 增值 1.0', kind: 'var', info: { what: '农民卖给磨坊的小麦：被后续环节用作投入，是中间产品。', how: '自己的增加值 = 售价 − 所用投入 = 1.0 − 0。', example: 'BEA 入门手册原例：小麦 $1、面粉 $3、面包 $7。', pitfall: '把它的销售额再加一次，就是重复计算。' } },
              { id: 'flour', x: 275, y: 65, w: 140, label: '面粉（中间投入）', sub: '售价 3.0 / 增值 2.0', kind: 'var', info: { what: '磨坊卖给烘焙店的面粉，价格含 $1 的小麦和 $2 自己创造的增加值。', how: '增加值 = 售价 − 小麦投入。', formula: '增加值 = 3 − 1 = 2', pitfall: '面粉销售额里的 $1 小麦已经在小麦那一行算过。' } },
              { id: 'bread', x: 470, y: 65, w: 150, label: '面包（最终产品）', sub: '售价 7.0 / 增值 4.0', kind: 'outcome', info: { what: '卖给消费者、不再用于后续生产的最终产品；它的售价就是 GDP 里计入的数。', how: '价格 $7 = 面粉 $3（中间投入）+ 增加值 $4。', formula: '最终产品价值 = 各环节增加值之和 = 1 + 2 + 4 = 7', assumption: '例子里没有进口、库存、折旧。' } },
              { id: 'gdp', x: 400, y: 205, w: 210, label: 'GDP（毛额）', sub: '$7.0 = 增加值之和', kind: 'outcome', info: { what: '一段时期内国内生产的最终产品与服务的市场价值；“毛”表示未扣除固定资本消耗（折旧）。', formula: 'GDP = Σ 最终产品价值 = Σ 各环节增加值', assumption: '市场价格估值；个别项目为估算（如自有住房）。', counter: '不是福利指标：不含分配、无偿劳动等（见右侧节点）。' } },
              { id: 'cfc', x: 130, y: 345, w: 190, label: '固定资本消耗 CFC', sub: '$0.7（示意）', kind: 'var', info: { what: 'BEA 把经济折旧叫作 consumption of fixed capital：为抵补现有固定资产的物理损耗、正常过时和意外损坏而需要“预留”的量。', how: '本图用占 GDP 的一个示意百分比，不是真实数据。', formula: 'NDP = GDP − CFC', counter: '灾难性损失不记入 CFC（BEA Handbook 脚注）。' } },
              { id: 'ndp', x: 400, y: 345, w: 210, label: '国内净产出 NDP', sub: '$6.3（示意）', kind: 'outcome', info: { what: '从 GDP 减去 CFC：排除了替换现有固定资产所需投资后的当期产出。', how: 'BEA 手册：它表示可用于消费或增加国民财富的产出。', formula: 'NDP = GDP − CFC', example: '示意：GDP 7.0，CFC 10% → NDP 6.3。', pitfall: '“毛”与“净”的区别是 gross vs net，与“名义 vs 实际”无关。' } },
              { id: 'imp', x: 660, y: 80, w: 170, label: '自有住房估算租金', sub: '估算后计入', kind: 'market', info: { what: '住在自己房子里的居民没有付租金，BEA 估算一笔“自己租给自己”的服务价值并计入。', how: '目的是使自有与租住在账户中可比。', formula: '估算租金 ≈ 同类住房市场租金（BEA 方法细节本页未核验）', example: 'BEA Handbook：这是最大的一项 NIPA 估算（imputation），使 GDP 不因房子是自有还是租来的而改变。', counter: '估算不是市场交易，质量取决于模型。' } },
              { id: 'nm', x: 650, y: 165, w: 190, label: '无偿照料、志愿工作', sub: '不计入', kind: 'var', info: { what: '照料自己孩子、无偿志愿工作等非市场活动。', how: 'BEA 入门手册：照料自己的孩子、无偿志愿工作不计入，因为缺少数据来准确衡量其价值。BEA Handbook 第 2 章另给出功能性理由：家务、自己动手（DIY）项目、照料家人等家庭活动不计入，部分是因为这类活动本质上自成一体、对经济其余部分影响有限，也因为计入会影响账户用于景气循环分析等长期分析目的的有用性。', example: 'BEA Handbook 第 2 章：家务、自己动手项目、照料家人不计入。', counter: '这不等于“没有价值”，只是不在 GDP 的生产范围内。' } },
              { id: 'ill', x: 650, y: 250, w: 190, label: '非法活动', sub: '美国账户不计入', kind: 'var', info: { what: '赌博、毒品等非法活动。', how: 'BEA Handbook：原则上应属生产，但美国账户不计入，因为这类活动本质上是在公众视野之外进行的、难以测量。', counter: '合法但未申报的“地下经济”如何估计：本页未核验。' } },
              { id: 'dist', x: 650, y: 335, w: 190, label: '分配、闲暇、环境耗减', sub: 'GDP 不反映', kind: 'var', info: { what: 'GDP 是总量：同样的总量可对应很不同的收入分配。', how: '闲暇与自然资源耗减是否、如何纳入替代指标：本页未核验。', pitfall: 'GDP 增长 ≠ 福利增长（误解 1）。' } }
            ],
            edges: [
              { id: 'w2f', from: 'wheat', to: 'flour', kind: 'real', label: '投入', info: { what: '小麦作为投入进入面粉生产。', sign: '正：投入成本 ↑ → 面粉售价下限 ↑', horizon: '生产过程内', assumption: '示意：售价由滑块给定。', counter: '价格不一定等于成本加成。' } },
              { id: 'f2b', from: 'flour', to: 'bread', kind: 'real', label: '投入', info: { what: '面粉作为投入进入面包生产。', sign: '正', horizon: '生产过程内', counter: '最终产品只有面包；面粉若被家庭直接购买则是最终品，语境不同分类不同。' } },
              { id: 'w2g', from: 'wheat', to: 'gdp', kind: 'identity', label: '不再加', info: { what: '小麦的销售额不直接计入 GDP，它的增加值通过各环节增加值之和体现在最终产品价格里。', formula: '增加值 = 售价 − 投入', counter: '若某环节的产品直接卖给最终消费者，它就是最终品。' } },
              { id: 'f2g', from: 'flour', to: 'gdp', kind: 'identity', label: '不再加', info: { what: '面粉销售额里 $1 小麦与 $2 增加值：增加值部分已含于面包价格。', formula: '2 = 3 − 1', counter: '同上。' } },
              { id: 'b2g', from: 'bread', to: 'gdp', kind: 'identity', label: '计入', info: { what: '最终产品的售价计入 GDP。', formula: 'GDP ∋ 7；亦 = 1 + 2 + 4', sign: '正：最终需求 ↑ → GDP ↑', horizon: '瞬时', assumption: '这是支出法与生产（增加值）法在本例的对账。' } },
              { id: 'g2n', from: 'gdp', to: 'ndp', kind: 'identity', label: '− CFC', info: { what: 'GDP 减去固定资本消耗得到 NDP。', formula: 'NDP = GDP − CFC', sign: '负：CFC ↑ → NDP ↓', horizon: '瞬时', counter: 'CFC 本身是估计量，依赖折旧率假设。' } },
              { id: 'c2n', from: 'cfc', to: 'ndp', kind: 'identity', label: '扣除', info: { what: 'CFC 是从 GDP 中扣掉的部分。', formula: 'NDP = GDP − CFC', sign: '负', horizon: '瞬时', assumption: '本图 CFC 占 GDP 的比例为示意。' } },
              { id: 'i2g', from: 'imp', to: 'gdp', kind: 'identity', label: '估算计入', labelAt: 0.6, info: { what: '估算租金作为居住服务的产出计入。', formula: 'GDP 含：估算的住房服务价值', sign: '正', horizon: '每期', assumption: '估算方法由 BEA 给定（本页未核验细节）。', counter: '其他自给自足活动（如自产食物）是否估算：未核验。' } },
              { id: 'n2g', from: 'nm', to: 'gdp', kind: 'identity', label: '不计入', info: { what: '这些活动不进入 GDP。', formula: '—', counter: '若改为雇人做同样的事，会计入 GDP——GDP 随“市场化”而增加，却不一定代表福利增加。', assumption: '两份 BEA 文件的理由不同：入门手册——缺少数据；Handbook 第 2 章——对家庭活动另有“自成一体、影响有限、保持账户对景气分析的有用性”的功能性理由。' } },
              { id: 'l2g', from: 'ill', to: 'gdp', kind: 'identity', label: '不计入', info: { what: '非法活动不计入美国 GDP。', formula: '—', counter: '各国是否纳入不同；未核验具体国家做法。', assumption: 'BEA Handbook：理论上应属生产，实务上因测量困难而排除。' } },
              { id: 'd2g', from: 'dist', to: 'gdp', kind: 'identity', label: '不反映', info: { what: 'GDP 只汇总总量，不告诉你谁得到它。', formula: '—', counter: '人均 GDP 仍是平均数，不含分配。', horizon: '—' } }
            ],
            controls: [
              { id: 'pw', label: '小麦售价（$）', min: 0.5, max: 3, step: 0.5, value: 1, digits: 1 },
              { id: 'pf', label: '面粉售价（$）', min: 1, max: 6, step: 0.5, value: 3, digits: 1 },
              { id: 'pb', label: '面包售价（$）', min: 3, max: 12, step: 0.5, value: 7, digits: 1 },
              { id: 'c', label: '折旧占 GDP 的比例 CFC/GDP（示意）', min: 0, max: 30, step: 1, value: 10, unit: '%', digits: 0 }
            ],
            compute: v => { const pw = v.pw, pf = Math.max(v.pf, pw), pb = Math.max(v.pb, pf); const cf = pb * v.c / 100;
              const clamped = pf !== v.pf || pb !== v.pb;
              return { readouts: [{ label: 'GDP（最终产品）', value: pb, unit: ' $', digits: 2, tone: 'good' }, { label: '增加值之和', value: pw + (pf - pw) + (pb - pf), unit: ' $', digits: 2 }, { label: '各环节销售额之和', value: pw + pf + pb, unit: ' $', digits: 2, tone: 'warn' }, { label: '重复计算部分', value: pw + pf, unit: ' $', digits: 2, tone: 'bad' }, { label: 'NDP = GDP − CFC（示意）', value: pb - cf, unit: ' $', digits: 2 }],
                nodes: { wheat: { sub: `售价 ${f(pw, 1)} / 增值 ${f(pw, 1)}` }, flour: { sub: `售价 ${f(pf, 1)} / 增值 ${f(pf - pw, 1)}` }, bread: { sub: `售价 ${f(pb, 1)} / 增值 ${f(pb - pf, 1)}` }, gdp: { sub: `$${f(pb, 1)} = 增加值之和` }, cfc: { sub: `$${f(cf, 2)}（示意）` }, ndp: { sub: `$${f(pb - cf, 2)}（示意）` } },
                message: `若把三个环节的销售额都加起来得 $${f(pw + pf + pb, 1)}，比 GDP（$${f(pb, 1)}）多算了 $${f(pw + pf, 1)}；各环节增加值之和恰好等于最终产品价格。` + (clamped ? '（面粉、面包售价被限制为不低于上一环节的售价，使增加值不为负。）' : '') + (Math.abs(v.pw - 1) < 1e-9 && Math.abs(v.pf - 3) < 1e-9 && Math.abs(v.pb - 7) < 1e-9 ? ' 这是 BEA 手册原例：销售额之和 $11 vs 最终产品 $7。' : ' （当前价格不是 BEA 手册原例 $1/$3/$7。）') }; },
            caption: '小麦 $1、面粉 $3、面包 $7 与“重复计算”结论来自 BEA《Measuring the Economy: A Primer on GDP and the NIPAs》；GDP 为毛额、NDP = GDP − CFC、自有住房估算与“非法活动不计入”来自 BEA NIPA Handbook 第 2 章；“无偿照料、志愿工作不计入”及其“缺少数据”的理由来自该入门手册，家务/DIY/照料家人的功能性理由来自 Handbook 第 2 章（访问 2026-12-05）。折旧占比为示意。节点颜色是引擎的类别色（灰色“变量”类含 CFC 与三个“不计入”节点，节点副标题写明“不计入”；青色=估算计入），不表示好坏。' },
          { type: 'table', title: '计入与否一览（以 BEA 文字为准；未核验处已标明）', head: ['项目', 'GDP 里怎么处理', '依据 / 状态'],
            rows: [
              ['最终产品与服务', '计入（市场价值）', 'BEA：GDP 是美国生产的最终产品与服务的价值（BEA “What to know” 页）'],
              ['中间产品', '不计入销售额，只计各环节增加值', 'BEA 入门手册：排除中间产品使产出总量不重复；例子见上图'],
              ['折旧（CFC）', 'GDP 是毛额，不扣；NDP = GDP − CFC', 'BEA 入门手册 / Handbook 第 2 章'],
              ['自有住房的居住服务', '估算租金后计入', 'BEA Handbook 第 2 章：最大的一项估算'],
              ['无偿照料自己的孩子、志愿工作；家务、DIY、照料家人', '不计入', 'BEA 入门手册：缺少可准确衡量其价值的数据；BEA Handbook 第 2 章（家务、DIY、照料家人）：自成一体、影响有限，且计入会削弱账户对景气循环分析等用途的有用性'],
              ['非法活动', '美国账户不计入', 'BEA Handbook 第 2 章'],
              ['合法但未申报的“地下经济”', '如何估计：未核验', '本页不给结论'],
              ['收入分配、闲暇、环境耗减', 'GDP 本身不反映', '分配：由总量的定义决定；闲暇与耗减的替代指标：未核验']],
            note: '时间：访问 2026-12-05。已打开并核对 BEA NIPA 入门手册（nipa_primer.pdf）与 NIPA Handbook 第 2 章（chapter-02.pdf）的文字；详见页尾来源。' },
          { type: 'text', paragraphs: ['第二步：人均化。把 GDP 的增长拆成“总量增长 − 人口增长”。拖动两个增速，看 30 年后人均 GDP 与总量的差距。（示意，不是预测或某国数据。）'] },
          { type: 'chart', title: '人均 GDP 增长 = 总量增长 − 人口增长（E9，示意）', question: 'GDP 每年增长 g_Y、人口每年增长 g_N 时，人均 GDP 每年增长多少？30 年后总量、人口、人均各是起点的几倍？', w: 720, h: 400,
            x: { min: 0, max: 30, label: '年（起点 = 100）', digits: 0, ticks: 6 }, y: { label: '指数（起点 = 100）', digits: 0, ticks: 6 },
            controls: [{ id: 'gy', label: 'GDP 年增长 g_Y（示意）', min: 0, max: 6, step: 0.1, value: 3, unit: '%', digits: 1 }, { id: 'gn', label: '人口年增长 g_N（示意）', min: -1, max: 3, step: 0.1, value: 1, unit: '%', digits: 1 }],
            compute: v => { const mk = g => { const out = []; for (let t = 0; t <= 30; t += 1) out.push([t, 100 * Math.pow(1 + g, t)]); return out; };
              const gpc = (1 + v.gy / 100) / (1 + v.gn / 100) - 1, ap = (v.gy - v.gn) / 100;
              return { series: [
                { id: 'Y', label: 'GDP 总量', pts: mk(v.gy / 100), labelAt: 'end', labelDy: -8, info: { what: '总量按 g_Y 复利增长（示意）。', formula: 'Y_t = 100·(1+g_Y)^t', assumption: '增速恒定。', counter: '真实增速波动，且 GDP 要先分名义与实际。' } },
                { id: 'N', label: '人口', pts: mk(v.gn / 100), labelAt: 'end', labelDy: 16, info: { what: '人口按 g_N 复利增长（示意）。', formula: 'N_t = 100·(1+g_N)^t', counter: '人口结构变化（年龄）会使人均与“人均工作年龄人口产出”不同（04.4）。' } },
                { id: 'pc', label: '人均 GDP', pts: mk(gpc), labelAt: 'end', labelDy: -8, dashed: true, info: { what: '总量除以人口。', formula: 'g_{Y/N} = (1+g_Y)/(1+g_N) − 1 ≈ g_Y − g_N', example: 'g_Y=3%，g_N=1% → 1.0198…−1 = 1.98%，近似给 2%。', counter: '增速为各自的小数时近似很好；高增速时偏差变大。' } }],
                readouts: [{ label: '精确人均增速', value: gpc * 100, unit: '%', digits: 3 }, { label: '近似 g_Y − g_N', value: ap * 100, unit: '%', digits: 3 }, { label: '近似误差', value: (ap - gpc) * 100, unit: ' pp', digits: 3 }, { label: '30 年后人均 ÷ 起点', value: Math.pow(1 + gpc, 30), unit: ' 倍', digits: 2 }, { label: '30 年后总量 ÷ 起点', value: Math.pow(1 + v.gy / 100, 30), unit: ' 倍', digits: 2 }],
                message: gpc < 0 ? '人口增长快于总量增长：总量在涨，人均却在下降。' : '人均增长约等于总量增长减人口增长；人口增长越快，同样的总量增长落到每个人头上越少。' }; },
            caption: '全部数字为示意（illustrative），按固定增速复利外推；不是预测，也不是任何国家的数据。' },
          { type: 'text', paragraphs: ['第三步：跨国比较。用市场汇率把别国人均 GDP 折成甲币，会受汇率波动与“非贸易品便宜”的影响；PPP 则问“同一篮子商品服务在两国各花多少钱”。下图用两个虚构国家说明换算逻辑。'] },
          { type: 'diagram', title: 'PPP 换算：同一篮子的价格比（两个虚构国家，示意）', question: '用市场汇率与用 PPP 把乙国人均 GDP 换成甲币，结果为什么不同？什么时候乙国“看起来更穷”？',
            w: 760, h: 400, fontSize: 15,
            nodes: [
              { id: 'a', x: 120, y: 70, w: 200, label: '甲国人均 GDP', sub: '60,000 甲币（示意）', kind: 'var', info: { what: '参照国（甲币，相当于“美元”的角色）。', how: '本图所有数字为示意。' } },
              { id: 'b', x: 120, y: 190, w: 200, label: '乙国人均 GDP（本币）', sub: '300,000 乙币（示意）', kind: 'var', info: { what: '乙国按本币计的人均 GDP。', formula: '= 名义 GDP ÷ 人口', counter: '本币数字本身无法与甲国直接比较。' } },
              { id: 'xr', x: 400, y: 70, w: 190, label: '市场汇率', sub: '10 乙币 / 甲币', kind: 'var', info: { what: '外汇市场上每 1 甲币换多少乙币。', how: '受资本流动、预期、利率差等影响（06.x）。', counter: '汇率波动会改变折算结果，而乙国的实际生活没有改变。' } },
              { id: 'bsk', x: 120, y: 320, w: 220, label: '同一篮子在乙国的价格', sub: '400 乙币（甲国：100 甲币）', kind: 'var', info: { what: '同一篮子商品服务：在甲国花 100 甲币，在乙国花 400 乙币。', how: '真实 PPP 来自国际比较计划（ICP）大量产品的价格调查；此处只用一个篮子示意。', counter: '篮子可比性、质量差异、非贸易品（理发）价格都会影响结果。' } },
              { id: 'ppp', x: 400, y: 320, w: 190, label: 'PPP 因子', sub: '4.00 乙币 / 甲币', kind: 'var', info: { what: '购买力平价换算因子：同一篮子的价格比。', formula: 'PPP = 乙币篮子价格 ÷ 甲币篮子价格 = 400/100', assumption: '篮子相同、可比。', counter: 'PPP 不是汇率决定理论（06.3）；不意味着汇率会向 PPP 靠拢。' } },
              { id: 'bm', x: 650, y: 100, w: 210, label: '乙国（市场汇率换算）', sub: '30,000 甲币', kind: 'outcome', info: { what: '把乙币人均 GDP 按市场汇率折成甲币。', formula: '300,000 ÷ 10', example: '乙国 = 甲国的 50%。', counter: '反映的是“在国际市场上能买到多少甲国商品”，不是国内生活水平。' } },
              { id: 'bp', x: 650, y: 290, w: 210, label: '乙国（PPP 换算）', sub: '75,000 甲币', kind: 'outcome', info: { what: '把乙币人均 GDP 按 PPP 折成甲币：用同一篮子的价格比，而不是汇率。', formula: '300,000 ÷ 4', example: '乙国 = 甲国的 125%（示意）。', pitfall: 'PPP 人均 GDP 仍是平均数，不含分配、质量或闲暇。' } }
            ],
            edges: [
              { id: 'b2bm', from: 'b', to: 'bm', kind: 'identity', label: '÷ 汇率', info: { what: '按市场汇率折算：除以汇率。', formula: '300,000 / 10', sign: '负：汇率（乙币/甲币）↑ → 折成甲币的数 ↓', horizon: '瞬时', counter: '汇率一日一变，PPP 不变。' } },
              { id: 'x2bm', from: 'xr', to: 'bm', kind: 'identity', label: '汇率', info: { what: '汇率是折算的除数。', formula: '300,000 / 汇率', sign: '负', horizon: '瞬时', assumption: '市场汇率反映的是可贸易品与资本流动。' } },
              { id: 'k2p', from: 'bsk', to: 'ppp', kind: 'identity', label: '价格比', info: { what: '两国同一篮子价格相除得到 PPP 因子。', formula: '400/100', sign: '正：乙国篮子越贵，PPP 越高', horizon: '调查期', assumption: '篮子可比。', counter: '质量不可比的商品难以配对。' } },
              { id: 'p2bp', from: 'ppp', to: 'bp', kind: 'identity', label: '÷ PPP', info: { what: '按 PPP 折算：除以 PPP 因子。', formula: '300,000 / 4', sign: '负：PPP ↑ → 折算值 ↓', horizon: '瞬时', counter: '不同年份的 ICP 轮次口径会有变动（方法细节未核验）。' } },
              { id: 'b2bp', from: 'b', to: 'bp', kind: 'identity', label: '本币量', info: { what: '乙国本币人均 GDP 是被折算的量。', formula: '300,000 / PPP', sign: '正', horizon: '瞬时' } }
            ],
            controls: [
              { id: 'xr', label: '市场汇率（乙币 / 甲币，示意）', min: 4, max: 16, step: 0.5, value: 10, digits: 1 },
              { id: 'pb', label: '乙国同一篮子的价格（乙币，示意）', min: 200, max: 1200, step: 50, value: 400, digits: 0 }
            ],
            compute: v => { const ppp = v.pb / 100, bm = 300000 / v.xr, bp = 300000 / ppp;
              return { readouts: [{ label: 'PPP 因子（乙币/甲币）', value: ppp, digits: 2 }, { label: '乙国 市场汇率换算 ÷ 甲国', value: bm / 60000 * 100, unit: '%', digits: 0 }, { label: '乙国 PPP 换算 ÷ 甲国', value: bp / 60000 * 100, unit: '%', digits: 0, tone: 'good' }],
                nodes: { xr: { sub: `${f(v.xr, 1)} 乙币 / 甲币` }, bsk: { sub: `${f(v.pb, 0)} 乙币（甲国：100 甲币）` }, ppp: { sub: `${f(ppp, 2)} 乙币 / 甲币` }, bm: { sub: `${f(bm, 0)} 甲币` }, bp: { sub: `${f(bp, 0)} 甲币` } },
                message: ppp < v.xr ? '乙国同一篮子的价格（按汇率折算后）比甲国便宜：PPP 换算后，乙国人均 GDP 看起来比按汇率换算时更高。' : (ppp > v.xr ? '乙国同一篮子比甲国更贵：PPP 换算后乙国反而比按汇率时更低。' : '汇率恰等于 PPP：两种换算结果一致。') }; },
            caption: '两国、数字与篮子均为虚构的示意（illustrative）。PPP 的实际编制：世界银行管理的国际比较计划（ICP）在联合国统计委员会主持下进行，目标之一是用 PPP 把 GDP 的数量与人均量换成共同货币（World Bank ICP 页面，访问 2026-12-05）；ICP 的具体方法与轮次本页未核验。' },
          { type: 'equation', kind: 'identity', title: 'E9 人均与 PPP', lines: ['(1 + g_{Y/N}) = (1 + g_Y)/(1 + g_N)；近似 g_{Y/N} ≈ g_Y − g_N', 'Y^{PPP}_i = Y_i^{local} / PPP_i；PPP_i = 同一篮子在国家 i 的本币价格 / 美国价格'],
            symbols: [{ sym: 'N', meaning: '人口', unit: '人' }, { sym: 'PPP_i', meaning: '购买力平价换算因子', unit: '本币/美元' }],
            note: '假设/局限：篮子可比性、非贸易品价格、质量差异；PPP 不是汇率决定理论（06.3）。PPP 的 ICP/World Bank 方法细节本页未核验。' },
          { type: 'table', title: '十个常见误解与反例', head: ['误解', '更准确的说法'],
            rows: [
              ['GDP 增长 = 福利增长', 'GDP 不含无偿照料等非市场活动（BEA 入门手册）、不含分配信息；闲暇与资源耗减是否纳入：本页未核验。见上面“计入与否一览”。'],
              ['通胀 = 物价上涨', '通胀是价格水平的增速；通胀下降≠价格下降。2023 年通胀 3.3% 低于 2022 的 6.4%，价格水平仍高于 2020 年约 18%（CPI）。'],
              ['CPI 是通胀的唯一正确答案', '三者回答不同问题：消费者自付 / 个人消费总支出 / 国内产出价格。'],
              ['失业率下降就是好事', '可由退出劳动力引起；同时看 LFPR、EPOP、U-6。'],
              ['U-6 才是真实失业率', '概念不同、更广，不是“更对”。'],
              ['Okun 定律是自然规律', '经验规律，系数随时期/国家而变；2022–23 美国与简单版不吻合。'],
              ['潜在产出 = 最大可能产出', '“可持续、不引起通胀加速”的产出；产出可高于它。'],
              ['实际 GDP 是各分项相加', '链式美元在非参考年份不可加（BEA）。'],
              ['PPP 人均 GDP 衡量生活水平', 'PPP 依赖可比篮子；不含分配；“不适合金融/贸易比较”是常见说法，本页未核验。'],
              ['基年越新越好', '固定基年带来旧权重偏差；链式缓解但不免费（链漂移）。']] },
          { type: 'callout', tone: 'counter', title: '本课模型无法解释的', paragraphs: ['为何 2022–23 增长低于潜在增速而失业率仍低；GDP 与福利之间的缺口；潜在产出的实时可测量性；自然失业率的精确值（03.x）。'] }
        ] }
    ],
    quiz: [
      { q: '名义 GDP 从 1000 涨到 1200，平减指数从 100 涨到 104.35，实际 GDP 增长约多少（%）？', answer: 15.0, tol: 0.1, unit: '%', why: '(1+g_N)=(1+g_R)(1+π)：1200/1000 = 1.2；1.2/1.0435 = 1.1500，实际增长约 +15.0%。', section: 'gdp', type: '计算' },
      { q: '季度实际 GDP 环比 +0.6%，年化约多少（%）？', answer: 2.42, tol: 0.02, unit: '%', why: '(1.006)^4 − 1 = 2.42%。年化会放大噪声，单季度年化数不应当作趋势。', section: 'gdp', type: '计算' },
      { q: 'N=200，E=120，U=8（百万）。U-3 是多少（%）？', answer: 6.25, tol: 0.01, unit: '%', why: 'L = 128，LFPR = 64%，EPOP = 60%，U-3 = 8/128 = 6.25%。分母是劳动力，不是人口。', section: 'labor', type: '计算' },
      { q: '在 6.A 的示意经济（N=260，E=150，U=6，百万）中，若 1 百万**就业者**退出劳动力，U-3 变为多少（%）？', answer: 3.871, tol: 0.01, unit: '%', why: 'E=149，U=6，L=155，U-3 = 6/155 = 3.871%（比 3.846% 更高），EPOP 降为 57.31%。分子不变、分母变小。', section: 'labor', type: '计算' },
      { q: '某国 CPI 通胀 6%、GDP 平减指数通胀 4%。下列哪个解释最合理？', options: ['平减指数一定算错了', '进口能源价格上涨：它在消费者篮子（CPI）里，但不在国内产出的价格（平减）里', '两者必须相等，差异说明数据错误', '实际 GDP 下降了'], answer: 1, why: '三种指数范围不同：平减指数含出口价格、不含进口价格；CPI 覆盖消费者购买的进口品。权重（如住房）差别也可以造成差距。', section: 'inflation', type: '情景' },
      { q: '为什么实际 GDP 用链式 Fisher 指数，而不是固定基年 Laspeyres？', options: ['Fisher 让分项之和永远等于总量', 'Fisher 用相邻两年权重的几何平均，减少旧权重造成的偏差；代价是链式美元在非参考年份不可加', '固定基年永远更精确', 'Fisher 只用当期价格'], answer: 1, why: '6.B 中固定基年数量增长 15.00% 高于 Fisher 的 14.64%。链式法缓解权重偏差，但分项不可加（并可能出现链漂移）。', section: 'index', type: '概念' },
      { q: '看产出缺口与失业率图/表：2022 年缺口从 +2.08% 变为 +0.85%（收窄），12 月失业率如何变化？这对简单版 Okun 意味着什么？', options: ['失业率上升约 0.6pp，与预测一致', '失业率下降 0.4pp，方向与简单版相反', '失业率不变', '失业率上升 0.3pp'], answer: 1, why: '12 月失业率 3.9→3.5，下降 0.4pp。缺口收窄（增速低于潜在）本应对应失业上升，所以简单版方向预测反了；原因本稿未核验。', section: 'okun', type: '图表读数' },
      { q: '为什么说“产出缺口”不可观测？', options: ['因为实际 GDP 无法统计', '因为 Y* 不是被测量，而是由模型估计的趋势/生产函数结果，随新数据修订，不同机构不同', '因为缺口恒为零', '因为 Okun 定律是恒等式'], answer: 1, why: '实际产出可统计，但潜在产出是估计量；Y* 上修使同一实际 GDP 对应更小的缺口。', section: 'okun', type: '概念' },
      { q: '丧志工人（discouraged workers）出现在下列哪些指标中？', options: ['只在 U-3', 'U-4 及更广口径（U-4、U-5、U-6），不在 U-3', '只在 EPOP', '所有失业率口径'], answer: 1, why: '丧志者属边缘依附者的一部分，不在劳动力中，因而不在 U-3；U-4 加入丧志者，U-5 加入全部边缘依附者，U-6 还加经济原因兼职。', section: 'labor', type: '概念' },
      { q: '政策制定者看到 U-3 = 3.5%，但 LFPR 低于疫情前。应当补充看什么？', options: ['只需要看 U-3', 'EPOP、U-6、职位空缺等，以避免“退出效应”扭曲对劳动市场松紧的判断', '看名义 GDP', '看平减指数'], answer: 1, why: 'U-3 下降可来自退出劳动力（R9）；EPOP 与 U-6 暴露这一点，职位空缺在 03.1 展开。', section: 'labor', type: '情景' },
      { q: '用 6.B 的示意数据，Fisher 价格指数增速是多少（%）？', answer: 4.67, tol: 0.02, unit: '%', why: '√(1.05 × 1.043478) = √1.095652 = 1.04674，即 +4.67%。Laspeyres 5.00%，Paasche 4.348%。', section: 'index', type: '计算' },
      { q: '示意 Okun 差分版：β=0.5，g*=2.5%，实际增长 g=1%，Δu 为多少（pp）？', answer: 0.75, tol: 0.01, unit: 'pp', why: 'Δu = −0.5 × (1 − 2.5) = +0.75pp。β 与 g* 为示意值，不是估计。', section: 'okun', type: '计算' },
      { q: '2023 年美国 CPI 通胀（3.3%）低于 2022 年（6.4%）。这意味着？', options: ['价格水平比 2022 年低', '价格水平仍在上升，只是上升得更慢（disinflation，而非 deflation）', '通胀已经消失', '实际 GDP 下降'], answer: 1, why: '通胀是价格水平的增速。2020-12→2023-12 CPI 累计上升约 17.8%。', section: 'inflation', type: '图表读数' }
    ],
    sources: [
      { label: 'BLS CPS Definitions（就业、失业、LFPR、EPOP、边缘依附、U-1…U-6）', url: 'https://www.bls.gov/cps/definitions.htm', note: '已核验；访问 2026-12-05' },
      { label: 'BLS Employment Situation Table A-15（U-3 / U-6）', url: 'https://www.bls.gov/news.release/empsit.t15.htm', note: '已核验' },
      { label: 'FRED CPIAUCSL（CPI-U，季调）', url: 'https://fred.stlouisfed.org/data/CPIAUCSL.txt', note: '当前修订版；更新 2026-11-10' },
      { label: 'FRED CPILFESL（核心 CPI）', url: 'https://fred.stlouisfed.org/data/CPILFESL.txt', note: '当前修订版' },
      { label: 'FRED PCEPI', url: 'https://fred.stlouisfed.org/data/PCEPI.txt', note: '当前修订版；更新 2026-11-25；随 BEA 年度更新修订' },
      { label: 'FRED PCEPILFE（核心 PCE）', url: 'https://fred.stlouisfed.org/data/PCEPILFE.txt', note: '当前修订版' },
      { label: 'FRED GDPDEF（GDP 平减指数）', url: 'https://fred.stlouisfed.org/data/GDPDEF.txt', note: '2017=100；当前修订版' },
      { label: 'FRED GDP / GDPC1（名义与实际 GDP）', url: 'https://fred.stlouisfed.org/data/GDPC1.txt', note: '季调年化率；GDP: https://fred.stlouisfed.org/data/GDP.txt' },
      { label: 'FRED GDPPOT（CBO 潜在 GDP）', url: 'https://fred.stlouisfed.org/data/GDPPOT.txt', note: '更新 2026-02-27；历史值随后续基线改写' },
      { label: 'FRED UNRATE / U6RATE', url: 'https://fred.stlouisfed.org/data/UNRATE.txt', note: 'BLS；更新 2026-12-04；U6RATE: https://fred.stlouisfed.org/data/U6RATE.txt' },
      { label: 'BEA FAQ 555：CPI 与 PCE 价格指数的差异（公式、权重、范围）', url: 'https://www.bea.gov/help/faq/555', note: '已打开核验：四类差异为公式、权重、范围、其他效应；该页未给权重数据来源，也未专门讨论医疗代付；访问 2026-12-05' },
      { label: 'BEA Glossary：chained-dollar estimates', url: 'https://www.bea.gov/help/glossary/chained-dollar-estimates', note: '已核验：chained dollars 在非参考年份不可加' },
      { label: 'BLS CPI factsheet：owners’ equivalent rent and rent（权重 2025-12）', url: 'https://www.bls.gov/cpi/factsheets/owners-equivalent-rent-and-rent.htm', note: '已核验' },
      { label: 'BEA, Measuring the Economy: A Primer on GDP and the NIPAs', url: 'https://www.bea.gov/sites/default/files/methodologies/nipa_primer.pdf', note: '已核验（本地提取文本）：中间产品排除与小麦/面粉/面包例、毛额与 CFC、NDP、自有住房估算、无偿照料/志愿/非法活动不计入' },
      { label: 'BEA NIPA Handbook Chapter 2: Fundamental Concepts', url: 'https://www.bea.gov/resources/methodologies/nipa-handbook/pdf/chapter-02.pdf', note: '已核验（本地提取文本）：估算（自有住房）、非法活动、CFC、灾难处理脚注' },
      { label: 'BEA, What to know about GDP', url: 'https://www.bea.gov/resources/learning-center/what-to-know-gdp', note: '已核验：GDP 定义为最终产品与服务的价值' },
      { label: 'World Bank, International Comparison Program (ICP)', url: 'https://www.worldbank.org/en/programs/icp', note: '已核验：ICP 由世界银行在联合国统计委员会主持下管理；目标之一是用 PPP 换算 GDP 的数量与人均量；方法细节未核验' },
      { label: 'Ball, Leigh, Loungani, “Okun’s Law: Fit at 50?”（IMF WP/13/10）', url: 'https://www.imf.org/en/publications/wp/issues/2016/12/31/okun-s-law-fit-at-50-40236', note: '仅摘要核验；系数未取得' },
      { label: 'Cage et al., Chain drift in the chained CPI 1999–2017（BLS MLR 2021）', url: 'https://www.bls.gov/opub/mlr/2021/article/pdf/cage-et-al-chain-drift-in-the-chained-consumer-price-index-1999-2017.pdf', note: '仅搜索摘要；只用于“链漂移”概念名称' }
    ],
    related: [{ id: '03.3', why: '通胀预期与供给冲击（R7、R8 的后续）' }, { id: '05.3', why: '实际利率与跨期（R8 的展开）' }, { id: '02.1', why: '乘数与失业—需求反馈（R6）' }, { id: '04.4', why: '人口与人均产出、分配' }, { id: '06.3', why: 'PPP 与汇率' }, { id: '01.1', why: '三种核算角度与 GDP 构成' }, { id: '01.2', why: '存量与流量' }, { id: '03.1', why: '劳动力市场与自然失业率' }, { id: '03.2', why: '菲利普斯曲线（缺口→通胀）' }, { id: '04.1', why: '潜在产出的增长来源' }]
  };
})());
