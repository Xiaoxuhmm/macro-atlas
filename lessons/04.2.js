/* Lesson 04.2 — The Solow model. Source of truth: docs/lessons/04.2-knowledge.md */
(function () {
const LESSON_TITLES = { '04.1': '储蓄与资本', '04.3': '技术与全要素生产率', '04.4': '人口与分配', '05.3': '跨期消费与投资', '06.2': '全球资本流动' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* ---------- 模型的数学（离散时间，N 与 A 固定；CD 生产函数 f(k)=k^α） ---------- */
const kS = (s, d, a) => Math.pow(s / d, 1 / (1 - a));
const yS = (s, d, a) => Math.pow(s / d, a / (1 - a));
const cS = (s, d, a) => (1 - s) * yS(s, d, a);
const kG = (d, a) => Math.pow(a / d, 1 / (1 - a));
function sim(k0, s, d, a, T) { const o = []; let k = k0; for (let t = 0; t <= T; t++) { const y = Math.pow(k, a); o.push({ t, k, y, c: (1 - s) * y }); k = k + s * y - d * k; } return o; }
const f1 = (x, n) => x.toFixed(n == null ? 1 : n);

/* ---------- 储蓄率变动路径图（用在“转移动态”与“动态无效率”两处） ---------- */
function pathChart(o) {
  return { type: 'chart', title: o.title, question: o.question, w: 760, h: 440, caption: '示意模型（离散时间，无技术进步、无人口增长，CD 技术）。两条水平虚线分别是旧、新稳态的 c*（读数见上方“长期 c*”）；起点是旧稳态。不对应任何真实国家。',
    x: { min: 0, max: 80, label: '时间 t（年；t=0 时 s 永久改变）', digits: 0, ticks: 8 }, y: { min: 0, label: '人均产出 y、人均消费 c（示意单位）', digits: 1, ticks: 6 },
    controls: [
      { id: 's0', label: '旧储蓄率 s（起点为其稳态）', min: 0.05, max: 0.85, step: 0.01, value: o.s0, digits: 2 },
      { id: 's1', label: '新储蓄率 s（t=0 起永久）', min: 0.05, max: 0.85, step: 0.01, value: o.s1, digits: 2 },
      { id: 'd', label: '折旧率 δ', min: 0.05, max: 0.15, step: 0.01, value: 0.10, digits: 2 },
      { id: 'a', label: '资本份额 α', min: 0.2, max: 0.7, step: 0.05, value: 0.5, digits: 2 }
    ],
    compute: v => {
      const k0 = kS(v.s0, v.d, v.a), P = sim(k0, v.s1, v.d, v.a, 80), cOld = cS(v.s0, v.d, v.a), cNew = cS(v.s1, v.d, v.a), yOld = yS(v.s0, v.d, v.a), yNew = yS(v.s1, v.d, v.a);
      /* 容差比较：长期 c*（解析式，非 80 年窗口）的大小关系 cmp：1 新>旧，0 相等，-1 新<旧 */
      const cmp = Math.abs(cNew - cOld) <= 1e-9 * Math.max(cOld, cNew) ? 0 : (cNew > cOld ? 1 : -1), same = Math.abs(v.s1 - v.s0) < 1e-9, s0AtG = Math.abs(v.s0 - v.a) < 1e-9, s0AboveG = v.s0 > v.a + 1e-9;
      const c0 = P[0].c, up = c0 < cOld - 1e-9 * cOld, cross = same ? null : (up ? (cmp > 0 ? P.find(p => p.t > 0 && p.c > cOld * (1 + 1e-9)) : null) : (cmp < 0 ? P.find(p => p.t > 0 && p.c < cOld * (1 - 1e-9)) : null));
      const g1 = P[1].y / P[0].y - 1, minC = Math.min(...P.map(p => p.c)), allAbove = P.every(p => p.c >= cOld - 1e-9 * cOld);
      const marks = [{ id: 'c0', label: `t=0：c=${f1(c0, 2)}`, x: 0, y: c0, dy: c0 > cOld ? -12 : 20, info: { what: `s 改变的当期：k 与 y 尚未变化（y=${f1(P[0].y, 3)}），消费 c=(1−s_新)·y=${f1(c0, 3)}，旧稳态为 ${f1(cOld, 3)}。`, formula: 'c₀ = (1−s_新)·y_旧', sign: same ? 's 未变' : c0 < cOld ? '提高 s：当期消费立即下降' : '降低 s：当期消费立即上升', assumption: '储蓄率在 t=0 一次性、永久改变；y 由已有资本决定，当期不变。', counter: 'k 的积累需要时间，因此 y 不能当期同步上升——这就是“牺牲”的来源。' } }];
      if (cross) marks.push({ id: 'cross', label: up ? `t=${cross.t} 追平` : `t=${cross.t} 跌破`, x: cross.t, y: cross.c, dy: -14, info: { what: `c 第一次与旧稳态水平 ${f1(cOld, 3)} 交叉的年份（离散模拟）：t=${cross.t}，c=${f1(cross.c, 4)}。`, formula: 'min{t>0 : c_t > c_旧}', assumption: '同左；α、δ 与 f 不变。', example: '手稿示意：α=.5, δ=.1, s 由 .20→.30 时 t=7 首次超过 1.6（1.6094）。', counter: '若新 s 已超过黄金律 s_g=α，则可能永不追平——多存并非总是更好。' } });
      return { series: [
        { id: 'y', label: 'y_t 人均产出', color: 'var(--c0)', labelAt: 'end', labelDy: -8, pts: P.map(p => [p.t, p.y]), info: { what: '人均产出路径 y_t=k_t^α，k_t 由 k_{t+1}=(1−δ)k_t+s_新·f(k_t) 迭代。', formula: 'y_t = k_t^α', horizon: '转移期数十年；半衰期 ≈ ln2/((1−α)δ)', assumption: '示意模型：无技术进步、无人口增长、封闭经济。', counter: '长期增长率回到 0：s 只改变水平。' } },
        { id: 'c', label: 'c_t 人均消费', color: 'var(--c1)', labelAt: 'end', labelDy: 18, pts: P.map(p => [p.t, p.c]), info: { what: '人均消费路径 c_t=(1−s_新)·y_t。', formula: 'c_t = (1−s_新)·y_t', sign: '提高 s：先降后升（若 s_新<s_g）', assumption: '同上。', counter: '这是稳态之间的比较与转移路径，不含贴现（贴现 → 05.3）。' } }
      ], hlines: [{ y: cOld }, { y: cNew }], marks,
        readouts: [{ label: '当期消费变化', value: (c0 / cOld - 1) * 100, unit: '%', digits: 1, tone: c0 < cOld ? 'warn' : 'good' }, { label: '与旧 c* 交叉的年份', value: cross ? 't = ' + cross.t : (!up && cmp >= 0 ? '无交叉：全程不低于旧 c*' : up && cmp > 0 ? '未在 80 年内' : up ? '无（c* 不高于旧值）' : '80 年内未跌破（长期 c* 更低）'), tone: cross ? (up ? 'good' : 'bad') : (!up && cmp >= 0 ? 'good' : 'bad') }, { label: '长期 c*（新/旧）', value: `${f1(cNew, 2)} / ${f1(cOld, 2)}` }, { label: 'y 第 1 年增长率', value: g1 * 100, unit: '%', digits: 2 }, { label: '长期人均增长率', value: '0 %', tone: 'good' }, { label: '黄金律 s_g = α', value: v.a, digits: 2 }],
        message: same ? 's 未变，路径水平不动。' : v.s1 > v.s0 ? (cmp > 0 ? (cross ? `提高 s：当期 c 下降 ${f1((1 - c0 / cOld) * 100, 1)}%，t=${cross.t} 追平，长期 c* 更高；转移期内 y 增长，长期增长率回到 0。` : '提高 s：长期 c* 更高，但 80 年内尚未追平。') : cmp === 0 ? `提高 s：当期 c 下降 ${f1((1 - c0 / cOld) * 100, 1)}%，长期 c* 与旧值相同（新旧 s 关于黄金律 s_g=α 对称，仅 α=0.5 时为 s0+s1=1）：先牺牲、最终只回到原水平，白白损失一段消费。` : '新 s 已越过黄金律 s_g=α 过远：长期 c* 反而低于旧水平——当期牺牲，长期也没有补偿（动态无效率区域）。')
          : (cmp > 0 ? (allAbove ? `降低 s：当期 c 立即上升，之后缓慢回落，但渐近的新 c*=${f1(cNew, 3)} 仍高于旧 c*=${f1(cOld, 3)}，整条（无限）路径都高于旧 c*——旧 s 在黄金律之上，这是“人人受益”的帕累托改进。` : '降低 s：长期 c* 更高，但转移期内 c 曾低于旧 c*，并非每期都受益。')
          : cmp === 0 ? `降低 s：当期 c 立即上升，之后回落到与旧值相同的长期 c*=${f1(cNew, 3)}：没有任何一期低于旧水平，但长期 c* 不变（新旧 s 关于黄金律对称，仅 α=0.5 时为 s0+s1=1）；改善只发生在转移期，长期并无收益。`
          : `降低 s：短期 c 上升，但长期 c* 低于旧水平（${f1(cNew, 3)} < ${f1(cOld, 3)}）${cross ? `，t=${cross.t} 年后 c 跌破旧 c*` : '，c 会在 80 年之后跌破旧 c*'}；${s0AboveG ? `旧 s=${f1(v.s0, 2)} 虽高于黄金律 s_g=α=${f1(v.a, 2)}，但降到 ${f1(v.s1, 2)} 过头` : s0AtG ? `旧 s 恰在黄金律 s_g=α=${f1(v.a, 2)}，任何降低都使长期 c* 下降` : `旧 s=${f1(v.s0, 2)} 不高于黄金律 s_g=α=${f1(v.a, 2)}`}，是用未来换现在的权衡，不是帕累托改进。`) };
    } };
}

Atlas.register({
  id: '04.2',
  gloss: {
    CRS: ['Constant returns to scale', '规模报酬不变', '所有投入同比例扩大 λ 倍，产出也恰好扩大 λ 倍：F(λK,λN)=λF(K,N)。'],
    CD: ['Cobb–Douglas', '柯布–道格拉斯', '生产函数形式 F=K^α N^(1−α)（0<α<1）；α 是资本的产出弹性。'],
    MPK: ['Marginal product of capital', '资本边际产出', '多增加一单位资本多得到的产出，本课记作 f′(k)。'],
    PWT: ['Penn World Table', '宾州世界表', '跨国、跨年份可比的国民账户数据库；本课用 11.0 版，经 FRED 取得（Feenstra–Inklaar–Timmer 2015 为其引用文献）。'],
    WDI: ['World Development Indicators', '世界发展指标', '世界银行发布的跨国发展与宏观数据库。'],
    CAGR: ['Compound annual growth rate', '复合年均增长率', '把期初到期末的总变化折算成每年恒定增速。'],
    MRW: ['Mankiw–Romer–Weil (1992)', '曼昆–罗默–韦尔（1992）', 'Mankiw、Romer、Weil 1992 年检验（增广）索洛模型的论文简称。'],
    TFP: ['Total factor productivity', '全要素生产率', '产出中不能由资本、劳动投入解释的部分；本课不用，留给 04.3。'],
    USD: ['U.S. dollar', '美元', '序列单位中的美元。'],
    'K/Y': ['Capital–output ratio', '资本产出比', '资本存量与产出之比；本课稳态中等于 s/δ。'],
    AK: ['AK production function', 'AK 型生产函数', 'Y=AK：资本无边际报酬递减，增长可持续（内生增长前引）。'],
    SS: ['Steady state', '稳态', '人均资本不再变化（Δk=0）的状态。'],
    DE: ['Germany (series suffix)', '德国（序列后缀）', 'FRED/PWT 序列名中的国家代码。'],
    JP: ['Japan (series suffix)', '日本（序列后缀）', 'FRED/PWT 序列名中的国家代码。'],
    US: ['United States', '美国', '国家代码。'],
    DEU: ['Germany (ISO 3166 alpha-3)', '德国（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    JPN: ['Japan (ISO 3166 alpha-3)', '日本（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    USA: ['United States (ISO 3166 alpha-3)', '美国（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    KOR: ['Korea, Rep. (ISO 3166 alpha-3)', '韩国（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    NGA: ['Nigeria (ISO 3166 alpha-3)', '尼日利亚（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    ARG: ['Argentina (ISO 3166 alpha-3)', '阿根廷（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    CHN: ['China (ISO 3166 alpha-3)', '中国（ISO 三字母代码）', 'WDI/FRED 序列后缀。'],
    JPE: ['Journal of Political Economy', '《政治经济学杂志》', '芝加哥大学出版社出版的经济学期刊。'],
    REStud: ['Review of Economic Studies', '《经济研究评论》', '经济学期刊（Abel 等 1989 发表于此）。'],
    RGDPNA: ['FRED series-ID prefix: real GDP at constant national prices (PWT)', 'FRED 序列号前缀：不变国内价实际 GDP（PWT）', '后接国家代码；本课用于德、日、美序列。'],
    RKNANP: ['FRED series-ID prefix: capital stock at constant national prices (PWT)', 'FRED 序列号前缀：不变国内价资本存量（PWT）', '后接国家代码；本课用于德、日、美序列。'],
    A666NRUG: ['FRED series-ID suffix of PWT series', 'FRED 中 PWT 序列号的后缀', '本课不解读其各字符；FRED 页面标明这些序列为年度、不季调。'],
    RGDPNADEA666NRUG: ['FRED: real GDP at constant national prices, Germany (PWT 11.0)', 'FRED 序列：德国不变国内价实际 GDP（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    RGDPNAJPA666NRUG: ['FRED: real GDP at constant national prices, Japan (PWT 11.0)', 'FRED 序列：日本不变国内价实际 GDP（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    RGDPNAUSA666NRUG: ['FRED: real GDP at constant national prices, United States (PWT 11.0)', 'FRED 序列：美国不变国内价实际 GDP（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    RKNANPDEA666NRUG: ['FRED: capital stock at constant national prices, Germany (PWT 11.0)', 'FRED 序列：德国不变国内价资本存量（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    RKNANPJPA666NRUG: ['FRED: capital stock at constant national prices, Japan (PWT 11.0)', 'FRED 序列：日本不变国内价资本存量（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    RKNANPUSA666NRUG: ['FRED: capital stock at constant national prices, United States (PWT 11.0)', 'FRED 序列：美国不变国内价资本存量（PWT 11.0）', '单位：百万 2021 美元，年度。'],
    NYGDPPCAPKD: ['World Bank WDI code prefix: GDP per capita, constant prices', '世界银行 WDI 指标前缀：不变价人均 GDP', '后接 ISO 三字母国家代码；FRED 序列名为 Constant GDP per capita。'],
    NYGDPPCAPKDDEU: ['FRED: constant GDP per capita, DEU (World Bank WDI)', 'FRED 序列：德国不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDJPN: ['FRED: constant GDP per capita, JPN (World Bank WDI)', 'FRED 序列：日本不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDUSA: ['FRED: constant GDP per capita, USA (World Bank WDI)', 'FRED 序列：美国不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDKOR: ['FRED: constant GDP per capita, KOR (World Bank WDI)', 'FRED 序列：韩国不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDNGA: ['FRED: constant GDP per capita, NGA (World Bank WDI)', 'FRED 序列：尼日利亚不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDARG: ['FRED: constant GDP per capita, ARG (World Bank WDI)', 'FRED 序列：阿根廷不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。'],
    NYGDPPCAPKDCHN: ['FRED: constant GDP per capita, CHN (World Bank WDI)', 'FRED 序列：中国不变价人均 GDP（世界银行 WDI）', '本课只用其相对美国的比值，单位基期未验证。']
  },
  summary: '索洛模型 = 人均生产函数 + 资本积累方程 + “储蓄占产出固定比例”的行为假设。本课推出 Δk = s·f(k) − δk，用图找稳态，做储蓄率与折旧率的比较静态，推导黄金律与动态无效率，算收敛速度与资本被毁后的恢复路径，并读懂条件收敛的数据与模型的边界：它预言长期人均增长率为零，这不是现实。',
  objectives: [
    '把生产函数、资本积累方程与常数储蓄率组合成 Δk = s·f(k) − δk，并区分其中的恒等式、行为假设与均衡条件',
    '用 s·f(k) 与 δk 两条线确定稳态，说明存在、唯一、稳定各自来自哪个假设',
    '做比较静态：s↑、δ↑ 对 k*、y*、c* 的方向与大小，并说清“s 只改变水平，不改变长期增长率”',
    '推导黄金律 f′(k_g)=δ 与 Cobb–Douglas 下 s_g=α，解释动态无效率为何意味着“少储蓄是帕累托改进”',
    '推导收敛速度 λ=(1−α)δ 与半衰期，模拟储蓄率上升与资本被毁后的路径；读懂条件收敛数据，并知道模型解释不了什么'
  ],
  prerequisites: ['01.1', '01.2', '02.1', '04.1'],
  blanchard: 'Blanchard《Macroeconomics》8e 中讲授的索洛模型/资本积累与增长主题范围（本课未查阅原文，章节号未核实，只按主题对应；记号 k, y, s, δ, α, f 为本课统一使用，推导步骤为按标准教材做法自行写出，并非原文转录）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：一个会自己停下来的积累过程', lead: '索洛模型回答：没有技术进步时，资本会积累到哪里停下？答案由储蓄率与折旧率共同决定；停下的点叫稳态。模型的关键是一个负反馈：资本越多，需要“补折旧”的投资越多，而新增产出的边际贡献递减。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看整体图：中间一圈是资本积累的反馈环（k → y → 投资 → Δk → k），右侧的折旧是把它拉回的力量。点击方框或箭头看解释；带“跳到对应章节”的方框指向本课各部分。',
          '符号：k=K/N 是**每个工人的资本**（存量），y=Y/N 是每个工人的产出（流量），s 是储蓄率，δ 是折旧率，α 是资本份额。本课 N 与技术 A 都固定，所以稳态里 Δk=0 就意味着人均产出不再增长。'] },
        jump('刻意推迟的内容（点击跳转）：', ['04.1', '04.3', '04.4', '05.3', '06.2']),
        { type: 'diagram', title: '本课系统总览', question: '储蓄率 s 与折旧率 δ 各经哪条边影响 Δk？哪条边构成使 k 停下来的负反馈？技术 A 在哪里，为什么本课把它固定？',
          w: 780, h: 520, fontSize: 15,
          zones: [{ x: 8, y: 20, w: 150, h: 480, label: '本课的结论' }, { x: 175, y: 20, w: 598, h: 480, label: '积累反馈环（模型内部）' }],
          nodes: [
            { id: 's', x: 265, y: 80, w: 120, label: '储蓄率 s', sub: '外生常数', kind: 'policy', goto: 'build', info: { what: '储蓄占产出的比例 S/Y。索洛模型的核心行为假设：s 外生且恒定。', formula: 'S = sY，0<s<1', assumption: '没有利率、财富、预期对 s 的影响。', counter: '现实中 s 随收入、利率、预期与制度变化（跨期选择 → 05.3）。', pitfall: 'S≡I 是核算恒等式；“I = sY”才是行为/金融假设。' } },
            { id: 'inv', x: 460, y: 80, w: 130, label: '人均投资', sub: 's·f(k)', kind: 'var', goto: 'build', info: { what: '每个工人每期新造的资本（总投资）。封闭经济中等于人均储蓄。', formula: 'i = s·f(k)', assumption: '全部储蓄转化为投资，投资立即成为资本，无调整成本。', counter: '有调整成本、资本部分闲置时，投资与资本的转化会延迟。' } },
            { id: 'dk', x: 655, y: 80, w: 120, label: '净投资 Δk', sub: 's·f(k)−δk', kind: 'var', goto: 'build', info: { what: '人均资本的变化量 = 总投资 − 折旧。', formula: 'Δk = s·f(k) − δk（恒等式 + 行为假设）', sign: '>0 时 k 上升，<0 时 k 下降，=0 即稳态。', horizon: '逐期累积，数年到数十年。', assumption: 'N 固定。' } },
            { id: 'y', x: 265, y: 215, w: 120, label: '人均产出', sub: 'y = f(k)', kind: 'var', info: { what: '每个工人的产出，由人均资本通过生产函数决定（A、N 固定）。', formula: 'y = f(k)，f′>0，f″<0', assumption: '规模报酬不变，才能写成人均形式。', counter: '资本与技术互补时递减较慢（04.3）。' } },
            { id: 'k', x: 460, y: 215, w: 110, label: '人均资本 k', sub: '存量', kind: 'stock', info: { what: '每个工人使用的资本存量，是积累方程的状态变量。', formula: 'k = K/N；k_{t+1} = k_t + Δk_t', assumption: '资本是同质的物质资本；不含人力资本。', counter: '含人力资本的“广义资本”会改变 α 的取值与收敛速度（见数据一节）。' } },
            { id: 'dep', x: 655, y: 215, w: 130, label: '折旧 δk', sub: '维持 k 的必要投资', kind: 'var', info: { what: '每期损耗的人均资本；也是“让 k 保持不变所需的投资”。', formula: 'δk', assumption: 'δ 为常数比例；对应国民账户里的固定资本消耗（总额与净额之别见 01.1）。', counter: '设备与建筑的折旧率不同，资本构成变化时 δ 会变。' } },
            { id: 'delta', x: 655, y: 345, w: 120, label: '折旧率 δ', sub: '外生', kind: 'policy', info: { what: '每期资本损耗的比例。', formula: '0 ≤ δ ≤ 1', assumption: '外生常数。', counter: '“重置带来新技术”会使有效折旧与技术进步交织（04.3）。' } },
            { id: 'A', x: 460, y: 345, w: 120, label: '技术 A', sub: '本课固定', kind: 'shock', goto: 'limits', info: { what: '把生产函数整体抬高的外生因素。本课假设不变。', formula: 'y = f(k, A)（04.3 引入）', assumption: '技术不变，所以稳态人均增长率为 0。', counter: '现实中发达国家人均产出持续增长，所以模型必须加入技术进步（04.3）。' } },
            { id: 'ss', x: 90, y: 80, w: 130, label: '稳态 k*', sub: 'Δk = 0', kind: 'outcome', goto: 'ss', info: { what: 'Δk=0 的人均资本水平：投资恰好抵消折旧。', formula: 's·f(k*) = δ·k*', assumption: 'f 凹、f(0)=0 与 Inada 型条件保证存在、唯一、稳定。', counter: '稳态是均衡，不是最优，也不是恒等式。' } },
            { id: 'c', x: 265, y: 345, w: 130, label: '人均消费', sub: '(1−s)·f(k)', kind: 'var', goto: 'golden', info: { what: '每个工人把产出中不储蓄的部分用于消费。', formula: 'c = (1−s)·y；稳态 c* = f(k*) − δk*', sign: 's↑ 当期使 c↓（y 尚未变）；长期若 s<s_g 则 c*↑。', counter: '最大化稳态消费只是规范性基准，不是最优增长路径。' } },
            { id: 'gold', x: 265, y: 460, w: 140, label: '黄金律 k_g', sub: 'f′(k_g)=δ', kind: 'outcome', goto: 'golden', info: { what: '使稳态人均消费最大的资本水平。', formula: 'f′(k_g)=δ；CD 下 s_g=α', assumption: '只比较稳态，忽略转移期与贴现。', counter: '考虑贴现的最优（修正黄金律）在 05.3，k 低于 k_g。' } },
            { id: 'trans', x: 90, y: 215, w: 130, label: '转移动态', sub: '离稳态越远增长越快', kind: 'outcome', goto: 'trans', info: { what: '从 k₀≠k* 趋向 k* 的路径；收敛速度 λ=(1−α)δ。', formula: 'k−k* ∝ e^{−λt}（线性化/连续时间近似）', horizon: '半衰期 ln2/λ，示意参数下 14–42 年。', counter: '线性化只在稳态附近准确。' } },
            { id: 'conv', x: 90, y: 345, w: 130, label: '条件收敛', sub: '趋向各自稳态', kind: 'outcome', goto: 'data', info: { what: '控制稳态决定因素（s、δ、技术等）之后，离自己稳态越远增长越快。', formula: '(1/T)·ln(y_T/y_0) = a − β·ln y_0 + ψX + ε，β>0', assumption: '各国共享技术与偏好形式；仅 s、δ 等不同。', counter: '无条件收敛（穷国普遍追赶）在全样本中不成立。' } }
          ],
          edges: [
            { id: 's2inv', from: 's', to: 'inv', kind: 'causal', label: '× y', info: { what: '投资 = s × 产出：行为假设把“储蓄多少”固定成比例。', formula: 'i = s·y', sign: 's↑ → 投资↑', horizon: '当期', assumption: '外生常数储蓄率；全部储蓄变成投资。', counter: '开放经济下国内投资可以不等于国内储蓄（06.2）。' } },
            { id: 'y2inv', from: 'y', to: 'inv', kind: 'causal', label: '收入', labelAt: 0.5, info: { what: '产出越高，按固定比例储蓄的量越大。', sign: '+', horizon: '当期', assumption: '同上。', counter: '低收入阶段 s 往往更低（门槛/贫困陷阱类说法，本课不展开）。' } },
            { id: 'inv2dk', from: 'inv', to: 'dk', kind: 'identity', label: '+', info: { what: '总投资加到资本里；净投资 = 总投资 − 折旧。', formula: 'ΔK = I − δK 的人均形式', sign: '+', horizon: '当期', assumption: '投资立即成为资本。', counter: '建设周期长的投资需要时间，才形成可用资本。' } },
            { id: 'dk2k', from: 'dk', to: 'k', kind: 'identity', label: '累积', info: { what: '资本存量 = 上期存量 + 净投资。', formula: 'k_{t+1} = k_t + Δk_t', sign: '+', horizon: '逐期累积，数年到数十年。', assumption: '核算/积累恒等式。', pitfall: '存量（k）与流量（Δk）不可混用（01.2）。' } },
            { id: 'k2y', from: 'k', to: 'y', kind: 'causal', label: '+ 递减', info: { what: '资本越多产出越多，但每多一单位资本的增益递减。', formula: 'y=f(k)；f′>0，f″<0', sign: '+，递减', horizon: '即时（给定 N、A）', assumption: '其他投入不变；规模报酬不变。', counter: '资本与技术互补时递减较慢（04.3）；AK 型无递减（内生增长前引）。' } },
            { id: 'k2dep', from: 'k', to: 'dep', kind: 'causal', label: '× δ', info: { what: '资本越多，每期要补的折旧越多（线性）。', formula: '折旧 = δ·k', sign: '+', horizon: '当期', assumption: 'δ 为常数比例。', counter: '折旧率随资本构成变化。' } },
            { id: 'dep2dk', from: 'dep', to: 'dk', kind: 'feedback', label: '−', info: { what: '折旧从总投资中扣除，是把 k 拉回稳态的力量。k 越大，这个扣减越大，而新增投资因 f 凹增长更慢，于是 Δk 递减：负反馈。', formula: 'Δk = s·f(k) − δk', sign: '−', horizon: '多年', assumption: 'f 凹、折旧线性。', counter: 'f 非凹（门槛、外部性）时可能出现多重稳态与贫困陷阱。' } },
            { id: 'delta2dep', from: 'delta', to: 'dep', kind: 'causal', label: '× k', info: { what: '折旧率越高，同样的 k 需要补更多投资。', formula: '折旧 = δ·k', sign: '+', horizon: '当期', assumption: '外生。', counter: 'δ 上升同时带来新技术时，结论改变。' } },
            { id: 'A2y', from: 'A', to: 'y', kind: 'causal', label: '+（04.3）', labelAt: 0.5, info: { what: '技术进步把整条 f(k) 抬高；本课把 A 固定，因此这条边在本课中“关闭”。', formula: 'y = f(k, A)', sign: '+', horizon: '长期', assumption: '本课 A 不变。', counter: '正是这条边的缺席，使本课模型预言长期人均增长为零。' } },
            { id: 'dk2ss', from: 'dk', to: 'ss', kind: 'causal', label: 'Δk = 0', labelAt: 0.5, via: [[655, 40], [90, 40]], info: { what: '令净投资为零，解出的 k 即稳态 k*。', formula: 's·f(k*) = δ·k*', sign: '均衡条件', horizon: '长期', assumption: 'f 凹等保证唯一且稳定。', counter: '稳态是 Δk=0 的均衡，不是任何时点都成立的恒等式。' } },
            { id: 'y2c', from: 'y', to: 'c', kind: 'causal', label: '× (1−s)', labelAt: 0.3, info: { what: '产出中不储蓄的部分用于消费。', formula: 'c = (1−s)·y', sign: '+ ；s 越大系数越小', horizon: '当期', assumption: '封闭、无政府：Y=C+I。', counter: '有政府与对外部门时 Y=C+I+G+NX。' } },
            { id: 'c2gold', from: 'c', to: 'gold', kind: 'causal', label: '最大化 c*', info: { what: '在所有可能的稳态里，选使 c* 最大的那个，就是黄金律。', formula: 'max_k  f(k) − δk ⇒ f′(k_g)=δ', sign: '倒 U：s<s_g 时 c*↑，s>s_g 时 c*↓', assumption: '只比较稳态。', counter: '规范性基准，不是“实际最优增长路径”。' } },
            { id: 'k2trans', from: 'k', to: 'trans', kind: 'feedback', label: '越远越快', via: [[460, 305], [200, 305]], labelAt: 0.8, info: { what: 'k 偏离稳态越远，净投资占 k 的比例越大；因此增长率随缺口缩小而递减。', formula: 'd ln y/dt = α(s·k^{α−1} − δ)（CD）', sign: '− 反馈', horizon: '数十年', assumption: '同一稳态的国家。', counter: '穷国稳态本身低，不一定追赶。' } },
            { id: 'trans2conv', from: 'trans', to: 'conv', kind: 'causal', label: '各国稳态不同', info: { what: '各国 s、δ、技术不同，趋向的是各自的稳态；因此只有“控制稳态决定因素后”才有追赶。', sign: '预测', horizon: '数十年', assumption: '共享技术与偏好形式。', counter: '无条件收敛在全样本中不成立（数据一节）。' } }
          ],
          caption: '图例：蓝=存量，黄=外生参数，红=冲击，绿=本课结论；虚线=恒等式，红色箭头=反馈。本课不展开：增长事实与生产函数细节（04.1）、技术进步（04.3）、人口与分配（04.4）、跨期最优储蓄（05.3）、资本流动（06.2）。' },
        { type: 'table', title: '本课里四种不同性质的陈述', head: ['性质', '本课例子', '是否可被数据“证伪”'], rows: [
          ['核算恒等式', 'Y ≡ C + I；S ≡ Y − C；K_{t+1} ≡ (1−δ)K_t + I_t', '永远成立（定义），不检验'],
          ['行为/技术假设', 'S = sY（常数储蓄率）；y = f(k)，f′>0，f″<0，规模报酬不变', '可以；是模型的结构性赌注'],
          ['均衡条件', 'Δk = 0 ⇒ s·f(k*) = δ·k*；稳态 K/Y = s/δ', '依赖模型；稳态不是任何时刻的恒等式'],
          ['经验证据', '条件收敛；PWT 的 K/Y；人均 GDP 相对美国的比值', '描述性，不是对模型的“干净检验”']] }
      ] },

    /* ============ 2. build ============ */
    { id: 'build', title: '搭建模型：生产函数、积累方程、储蓄假设', lead: '三块积木：①资本越多产出越多但递减；②储蓄的一个固定比例变成新资本；③旧资本每期损耗一个固定比例。合起来得到一条差分方程。',
      blocks: [
        { type: 'chart', title: '积木一：人均生产函数 f(k) 与边际产出递减', question: '每个工人多拿到一单位资本，多产出多少？k 越大，这个增益怎样变化？α 越大，递减得快还是慢？',
          w: 740, h: 400,
          x: { min: 0, max: 10, label: '人均资本 k（示意单位）', digits: 0, ticks: 5 }, y: { min: 0, max: 5, label: '人均产出 y = k^α（示意）', digits: 0, ticks: 5 },
          controls: [{ id: 'a', label: '资本份额 α', min: 0.2, max: 0.8, step: 0.05, value: 0.5, digits: 2 }, { id: 'k', label: '当前 k', min: 0.5, max: 9, step: 0.5, value: 4, digits: 1 }],
          compute: v => { const f = k => Math.pow(k, v.a), fp = k => v.a * Math.pow(k, v.a - 1), pts = [], tg = [];
            for (let k = 0; k <= 10.001; k += 0.1) pts.push([k, f(k)]);
            [0, 10].forEach(x => tg.push([x, f(v.k) + fp(v.k) * (x - v.k)]));
            return { series: [
              { id: 'f', label: 'y = f(k)', color: 'var(--c0)', labelAt: 'end', labelDy: 20, pts, info: { what: '人均生产函数：由规模报酬不变从 Y=F(K,N) 得到 f(k)≡F(k,1)；Cobb–Douglas 下 f(k)=k^α。', formula: 'f(k)=k^α，0<α<1', sign: 'f′>0（单调增），f″<0（凹）', assumption: '规模报酬不变；A、N 固定；示意参数。', counter: '这是技术假设，不是恒等式；有固定成本或外部性时 f 可能不凹。' } },
              { id: 'tan', label: '切线 = 边际产出', color: 'var(--c1)', dashed: true, labelAt: 'end', labelDy: -10, pts: tg, info: { what: '在当前 k 处的切线，斜率就是资本的边际产出 MPK=f′(k)。', formula: 'f′(k) = α·k^{α−1}', sign: 'k↑ 时斜率↓', assumption: '同上。', counter: 'α 越大，边际产出下降得越慢（接近线性），收敛也越慢（见转移动态）。' } }
            ], marks: [{ id: 'now', label: `k=${v.k}`, x: v.k, y: f(v.k), dy: 22, info: { what: `当前点：y=${f1(f(v.k), 3)}，边际产出 f′(k)=${f1(fp(v.k), 3)}，平均产出 f(k)/k=${f1(f(v.k) / v.k, 3)}。`, formula: `f′=α·k^{α−1}=${f1(fp(v.k), 3)}`, example: '示意数值，不对应任何国家。', counter: '平均产出恒大于边际产出（f 凹且 f(0)=0），这一不等式是稳态唯一性的关键。' } }],
              readouts: [{ label: '边际产出 f′(k)', value: fp(v.k), digits: 3 }, { label: '平均产出 f(k)/k', value: f(v.k) / v.k, digits: 3 }, { label: '弹性 k·f′/f', value: v.a, digits: 2, note: 'CD 下恒等于 α' }] }; },
          caption: '示意：Cobb–Douglas f(k)=k^α，不是对任何国家的估计。α 既是 f 对 k 的弹性，在完全竞争下也等于资本收入份额（份额与分配 → 04.4）。' },
        { type: 'equation', kind: 'identity', title: '积木零：核算恒等式（封闭、无政府）', lines: ['Y_t ≡ C_t + I_t', 'S_t ≡ Y_t − C_t   ⇒   S_t ≡ I_t', 'K_{t+1} ≡ (1−δ)·K_t + I_t'],
          symbols: [{ sym: 'Y, C, I, S', meaning: '产出、消费、投资、储蓄', unit: '流量（实际）' }, { sym: 'K', meaning: '资本存量', unit: '存量（实际）' }, { sym: 'δ', meaning: '折旧率，0≤δ≤1', unit: '比率/期' }],
          note: 'S≡I 在封闭、无政府时由定义得出，不是行为结论；谁决定谁（储蓄决定投资，还是投资决定储蓄）是行为/均衡问题（01.1）。' },
        { type: 'equation', kind: 'behavior', title: '积木一：生产函数（技术假设）', lines: ['Y = F(K, N)，F(λK, λN) = λ·F(K, N)', 'F_K > 0，F_KK < 0，F_N > 0，F(0, N) = 0', 'Cobb–Douglas：F = K^α · N^(1−α)，0 < α < 1'],
          symbols: [{ sym: 'F', meaning: '总量生产函数', unit: '—' }, { sym: 'N', meaning: '劳动（工人数），本课为常数', unit: '存量' }, { sym: 'α', meaning: '资本的产出弹性（完全竞争下=资本收入份额）', unit: '无量纲' }],
          note: '规模报酬不变（CRS）与 f″<0 是模型的结构性赌注，不是恒等式。' },
        { type: 'derivation', title: '人均形式：y = f(k)', assumptions: ['规模报酬不变（CRS）', 'N 为常数（或直接用人均）'],
          steps: [{ expr: 'F(λK, λN) = λF(K, N)', why: 'CRS 的定义' }, { expr: '取 λ = 1/N：  Y/N = F(K/N, 1)', why: '把两种投入同时除以 N' }, { expr: 'y ≡ Y/N，k ≡ K/N，f(k) ≡ F(k, 1)  ⇒  y = f(k)', why: '定义人均变量与人均生产函数' }, { expr: 'f(0)=0，f′>0，f″<0；Inada 型：f′(0)=∞，f′(∞)=0', why: '由 F_K>0、F_KK<0 继承；Inada 型条件保证稳态存在' }, { expr: 'CD：f(k) = k^α', why: 'F=K^αN^{1−α} 除以 N 得 (K/N)^α' }], result: '只要规模报酬不变，国家大小不重要，重要的是每个工人拿到多少资本。' },
        { type: 'equation', kind: 'behavior', title: '积木二：储蓄行为（索洛的核心假设）', lines: ['S = s·Y，0 < s < 1，s 为常数', '结合 S ≡ I：  I = s·Y'],
          symbols: [{ sym: 's', meaning: '储蓄率 S/Y', unit: '比率' }], note: '投资被动地等于固定比例的产出，没有利率渠道。短期（02.3 的 IS-LM）投资由需求与利率决定，是另一种时间尺度的简化。' },
        { type: 'derivation', title: '人均资本动态：Δk = s·f(k) − δk', assumptions: ['N 为常数', '全部储蓄转化为投资且立即成为资本', '无技术进步'],
          steps: [{ expr: 'K_{t+1} = (1−δ)K_t + I_t', why: '积累恒等式' }, { expr: 'I_t = S_t = s·Y_t', why: '常数储蓄率 + 封闭经济 S≡I' }, { expr: 'k_{t+1} = (1−δ)k_t + s·f(k_t)', why: '两边除以 N（N 常数），Y/N=f(k)' }, { expr: 'Δk_t ≡ k_{t+1} − k_t = s·f(k_t) − δ·k_t', why: '两边减 k_t' }],
          result: 's·f(k) 是人均投资；δk 是“必要投资”（让 k 保持不变所需的投资）。连续时间对应：dk/dt = s·f(k) − δk。' },
        { type: 'callout', tone: 'pitfall', title: '恒等式与行为假设别混', paragraphs: ['S ≡ I 是核算恒等式；“固定比例 s 的产出被储蓄并全部变成投资”是**行为/金融假设**。模型的结论（积累、稳态）都依赖后者。短期 I 由需求决定、S 被动调整；长期（价格已调整、产出总在生产函数上）则由 S 决定 I。方向相反，因为时间尺度不同，并不矛盾。'] }
      ] },

    /* ============ 3. steady state ============ */
    { id: 'ss', title: '稳态：投资线与折旧线相交的地方', lead: '画两条线：s·f(k)（投资，弯曲）与 δk（必要投资，直线）。投资线在上，k 增加；在下，k 减少；交点就是稳态 k*。',
      blocks: [
        { type: 'chart', title: '索洛图：s·f(k) 与 δk', question: 'k₀ 在 k* 左边或右边时 k 往哪里走？s 上升或 δ 上升时哪条线动、k* 往哪动？s=α 时 k* 与黄金律 k_g 有什么关系？',
          w: 780, h: 460,
          x: { min: 0, label: '人均资本 k（示意单位）', digits: 0, ticks: 7 }, y: { min: 0, label: '人均投资 / 折旧 / 产出（示意单位）', digits: 1, ticks: 6 },
          controls: [
            { id: 's', label: '储蓄率 s', min: 0.05, max: 0.7, step: 0.01, value: 0.2, digits: 2 },
            { id: 'd', label: '折旧率 δ', min: 0.05, max: 0.15, step: 0.01, value: 0.1, digits: 2 },
            { id: 'a', label: '资本份额 α', min: 0.2, max: 0.7, step: 0.05, value: 0.5, digits: 2 },
            { id: 'k0', label: '起点 k₀', min: 0.5, max: 30, step: 0.5, value: 1, digits: 1 }
          ],
          compute: v => { const ks = kS(v.s, v.d, v.a), kg = kG(v.d, v.a), xm = Math.max(1.6 * ks, 1.2 * v.k0, 5, Math.min(1.25 * kg, 2.2 * ks)), showG = kg <= xm * 0.97, f = k => Math.pow(k, v.a), pts = (fn) => { const o = []; for (let i = 0; i <= 120; i++) { const k = xm * i / 120; o.push([k, fn(k)]); } return o; };
            const yst = f(ks), cst = yst - v.d * ks, near = showG && Math.abs(ks - kg) < 0.04 * xm;
            const dir = v.k0 < ks - 1e-9 ? '在 k* 左侧：s·f(k)>δk，Δk>0，k 增加（向右）。' : v.k0 > ks + 1e-9 ? '在 k* 右侧：s·f(k)<δk，Δk<0，k 减少（向左）。' : '正好在稳态，Δk=0。';
            return { series: [
              { id: 'f', label: 'f(k) 产出', color: 'var(--c4)', dashed: true, labelAt: 'end', labelDy: -8, pts: pts(f), info: { what: '人均产出 f(k)=k^α，供参照：稳态时 f(k*) 分成投资 δk* 与消费 c*。', formula: 'f(k) = k^α', assumption: '示意 CD 技术。', counter: 'f(k*)−δk* 的竖直距离就是稳态人均消费 c*。' } },
              { id: 'inv', label: 's·f(k) 投资', color: 'var(--c0)', labelAt: 'end', labelDy: 20, pts: pts(k => v.s * f(k)), info: { what: '人均总投资 = 人均储蓄。s 上升时整条线按比例上移。', formula: 'i = s·f(k)', sign: '随 k 递增，但递减地增（凹）', horizon: '当期', assumption: '常数储蓄率；全部储蓄转化为投资。', counter: 'f 非凹时（门槛、外部性）线形可能 S 形，出现多个交点。' } },
              { id: 'dep', label: 'δk 折旧', color: 'var(--c3)', labelAt: 'end', labelDy: -8, pts: pts(k => v.d * k), info: { what: '维持 k 不变所需的人均投资（必要投资）。δ 上升时这条直线变陡。', formula: 'δ·k', sign: '随 k 线性递增', horizon: '当期', assumption: 'δ 为常数比例。', counter: '折旧率随资本构成变化时不是一条过原点的直线。' } }
            ], marks: [
              { id: 'ss', label: `k*=${f1(ks, 2)}`, x: ks, y: v.d * ks, dy: near ? 24 : 20, info: { what: `稳态：s·f(k*)=δk*。此处 y*=${f1(yst, 3)}，c*=${f1(cst, 3)}，K/Y=${f1(ks / yst, 2)}（=s/δ）。`, formula: 'k* = (s/δ)^{1/(1−α)}（CD）', sign: '稳定：k 在两侧都被拉向 k*', assumption: 'f 凹、f(0)=0、Inada 型条件。', counter: '另有平凡稳态 k=0（不稳定）；稳态≠最优。' } },
              ...(showG ? [{ id: 'gold', label: `k_g=${f1(kg, 2)}`, x: kg, y: f(kg), dy: -14, info: { what: `黄金律资本：f′(k_g)=δ，此处 f 的切线斜率恰好等于折旧线斜率，f(k)−δk（稳态消费）最大。k_g=${f1(kg, 2)}。`, formula: 'f′(k_g)=δ；CD：k_g=(α/δ)^{1/(1−α)}', sign: 's<α 时 k*<k_g；s>α 时 k*>k_g', assumption: '只比较稳态。', counter: 's=α 时 k*=k_g，两个点在 k 方向上重合。' } }] : []),
              { id: 'k0', label: 'k₀', x: v.k0, y: v.s * f(v.k0), dy: -14, info: { what: `起点 k₀=${v.k0}：投资 ${f1(v.s * f(v.k0), 3)}，折旧 ${f1(v.d * v.k0, 3)}，Δk=${f1(v.s * f(v.k0) - v.d * v.k0, 3)}。`, formula: 'Δk = s·f(k₀) − δk₀', sign: '投资线在上则 k↑，在下则 k↓', horizon: '逐期', assumption: '同上。', example: '手稿示意：α=.5, δ=.1, s=.2, k₀=1 ⇒ k₁=1.1，k₂≈1.1998。' } }
            ], bands: [{ x0: 0, x1: ks, label: 'k<k*：k 向右（增加）' }, { x0: ks, x1: xm, label: 'k>k*：k 向左（减少）' }], vlines: near ? [{ x: ks, label: 'k* ≈ k_g' }] : [{ x: ks, label: 'k*' }],
              readouts: [{ label: '稳态 k*', value: ks, digits: 2 }, { label: '稳态 y*', value: yst, digits: 2 }, { label: '稳态 c*', value: cst, digits: 2 }, { label: 'K/Y = s/δ', value: ks / yst, digits: 2 }, { label: '黄金律 s_g = α', value: v.a, digits: 2, tone: v.s > v.a ? 'bad' : 'good' }, { label: '黄金律 k_g', value: kg, digits: 2, note: showG ? '' : '超出图的横轴范围' }, { label: '当前 s 相对 s_g', value: v.s > v.a + 1e-9 ? 's>s_g（动态无效率）' : v.s < v.a - 1e-9 ? 's<s_g（动态有效）' : 's=s_g', tone: v.s > v.a + 1e-9 ? 'bad' : '' }],
              message: dir + ' 拖动 s：投资线上下移动，k* 改变；拖动 δ：折旧线转动。' }; },
          caption: '示意模型（离散时间，α=0.5, δ=0.1, N 与 A 固定）。x 轴随参数自动伸缩。图中不含任何实际国家数据；k、y 的单位是示意单位。' },
        { type: 'derivation', title: '稳态存在、唯一、稳定', assumptions: ['f(0)=0，f′>0，f″<0（凹）', 'Inada 型条件：f′(0)=∞，f′(∞)=0', '0<s<1，0<δ≤1'],
          steps: [
            { expr: 'Δk = 0  ⇔  s·f(k*) = δ·k*  ⇔  φ(k*) ≡ s·f(k*)/k* = δ', why: '均衡条件：净投资为零（k>0 时可除以 k）' },
            { expr: '(f/k)′ = (k·f′ − f)/k² < 0', why: 'f 凹且 f(0)=0 ⇒ f(k)>k·f′(k)，所以平均产出 f/k 严格递减' },
            { expr: 'φ(0⁺) = ∞，φ(∞) = 0，φ 严格递减', why: 'Inada 型条件给出两端极限；严格递减 ⇒ 恰好一次穿过水平线 δ' },
            { expr: 'k<k* ⇒ φ(k)>δ ⇒ s·f(k)>δk ⇒ Δk>0；k>k* ⇒ Δk<0', why: '稳定性：两侧都被拉向 k*' },
            { expr: '映射 k ↦ (1−δ)k + s·f(k) 单调递增（导数 1−δ+s·f′>0）', why: '离散路径单调、不会越过 k*，没有振荡' }
          ], result: '稳态存在、唯一（除平凡点 k=0）、全局稳定，来自：f 凹、f(0)=0、Inada 型条件，加上线性折旧。' },
        { type: 'equation', kind: 'equilibrium', title: '稳态：Cobb–Douglas 下的闭式解', lines: ['s·k*^α = δ·k*  ⇒  k* = (s/δ)^{1/(1−α)}', 'y* = (s/δ)^{α/(1−α)}      c* = (1−s)·y*', 'K/Y = k*/y* = s/δ'],
          symbols: [{ sym: 'k*, y*, c*', meaning: '稳态人均资本、产出、消费', unit: '示意单位' }, { sym: 'K/Y', meaning: '资本产出比（稳态）', unit: '倍（年）' }],
          note: 'K/Y=s/δ 对一般 f 也成立：由 s·f(k*)=δk* 直接得 k*/f(k*)=s/δ。稳态是均衡，不是恒等式。' },
        { type: 'table', title: '示意：α=0.5, δ=0.10 下不同 s 的稳态（全部由公式算出）', head: ['s', 'k*', 'y*', 'c*', 'δk*（=s·y*）', 'K/Y=s/δ'], rows: [['0.1', '1.000', '1.000', '0.900', '0.100', '1'], ['0.2', '4.000', '2.000', '1.600', '0.400', '2'], ['0.3', '9.000', '3.000', '2.100', '0.900', '3'], ['0.4', '16.000', '4.000', '2.400', '1.600', '4'], ['0.5（黄金律）', '25.000', '5.000', '2.500（最大）', '2.500', '5'], ['0.6', '36.000', '6.000', '2.400', '3.600', '6'], ['0.7', '49.000', '7.000', '2.100', '4.900', '7'], ['0.8', '64.000', '8.000', '1.600', '6.400', '8']], note: '示意数字，非对任何国家的估计。净投资检验：每行 s·y* = δ·k*。' },
        { type: 'table', title: '示意：更接近常用取值（α=1/3, δ=0.05）', head: ['s', 'k*', 'y*', 'c*', 'K/Y'], rows: [['0.20', '8.000', '2.000', '1.600', '4.0'], ['0.25', '11.180', '2.236', '1.677', '5.0'], ['0.30', '14.697', '2.449', '1.715', '6.0'], ['1/3（黄金律）', '17.213', '2.582', '1.721（最大）', '6.67'], ['0.40', '22.627', '2.828', '1.697', '8.0']], note: '示意：α=1/3 对应“资本份额”，份额的含义在 04.4 讨论；这些数字不是对某国的估计。' },
        { type: 'callout', tone: 'note', title: '因果链 M1：稳态的形成（负反馈，两个方向）', paragraphs: ['k 低 → f′ 高、产出相对资本高 → 投资 s·f(k) 超过折旧 δk → 净投资>0 → k↑ → 但 s·f(k)/k 递减，净盈余收窄 → 当 s·f(k)=δk 时停止。**反方向**：k 高 → δk>s·f(k) → 净投资<0（资本折旧快于补充）→ k↓。**断点**：f 在某区间非凹（门槛、外部性）时可能多重稳态与贫困陷阱；Inada 条件失效（如 AK 型）时稳态可能不存在，增长持续为正。'] },
        { type: 'callout', tone: 'pitfall', title: '稳态不是“最好的状态”', paragraphs: ['稳态只是 Δk=0 的均衡。它是否“好”需要福利准则：下面“黄金律”一节会看到，稳态可能储蓄过多，以致消费可以不降反升地减少储蓄。'] }
      ] },

    /* ============ 4. comparative statics ============ */
    { id: 'comp', title: '比较静态：储蓄率与折旧率改变什么', lead: '把 s 提高，投资线整体上移，k*、y* 升高；把 δ 提高，折旧线变陡，k*、y*、c* 下降。关键结论：s 只改变水平，不改变长期增长率。',
      blocks: [
        { type: 'diagram', title: '比较静态图：s、δ、α 如何传到稳态', question: 's 上升对稳态消费 c* 有两个方向相反的作用（产出↑、消费份额↓），哪个占优？由什么判断？α 越大，s 对 y* 的影响越大还是越小？',
          w: 780, h: 420, fontSize: 15,
          nodes: [
            { id: 's', x: 100, y: 80, w: 130, label: '储蓄率 s', sub: '', kind: 'policy', info: { what: '外生储蓄率。', formula: 's', assumption: '外生常数。', counter: '“s 为什么不同”（制度、偏好、人口结构）不在本课。' } },
            { id: 'd', x: 100, y: 330, w: 130, label: '折旧率 δ', sub: '', kind: 'policy', info: { what: '外生折旧率。', formula: 'δ', assumption: '外生常数。', counter: '资本构成改变时 δ 也会变。' } },
            { id: 'k', x: 310, y: 200, w: 140, label: '稳态 k*', sub: '', kind: 'stock', info: { what: '稳态人均资本。', formula: 'k* = (s/δ)^{1/(1−α)}', sign: 's↑ → k*↑；δ↑ → k*↓', horizon: '稳态比较，需数十年才大体到达', assumption: '其他参数不变。', counter: 's 上升若伴随投资质量下降，则不成立。' } },
            { id: 'y', x: 540, y: 80, w: 140, label: '稳态 y*', sub: '', kind: 'outcome', info: { what: '稳态人均产出。', formula: 'y* = f(k*) = (s/δ)^{α/(1−α)}', sign: '同方向', assumption: 'CD 技术。', counter: '长期增长率仍为 0；这只是水平。' } },
            { id: 'ky', x: 540, y: 345, w: 140, label: '资本产出比', sub: '', kind: 'var', info: { what: '稳态 K/Y。', formula: 'K/Y = s/δ（与 α 无关）', sign: 's↑ → ↑；δ↑ → ↓', assumption: '无人口增长与技术进步（加入后 s/(δ+n+g)，04.3/04.4）。', counter: '纯索洛不能解释 K/Y 的长期上升（数据一节）。' } },
            { id: 'c', x: 540, y: 200, w: 140, label: '稳态 c*', sub: '', kind: 'outcome', info: { what: '稳态人均消费。', formula: 'c* = f(k*) − δk* = (1−s)·y*', sign: 'f′(k*)>δ（k*<k_g）时 s↑ 使 c*↑；否则↓', assumption: 'f 凹。', counter: 's>s_g 时多存反而消费更少。' } }
          ],
          edges: [
            { id: 's2k', from: 's', to: 'k', kind: 'causal', label: '+', info: { what: 's 上升使投资线上移，在原 k 处 s·f(k)>δk，净投资为正，k 上升到新的交点。', formula: 'dk*/ds = f(k*) / (δ − s·f′(k*)) > 0', sign: '+', horizon: '稳态比较', assumption: 'f 凹（分母>0：s·f′(k*)<s·f(k*)/k*=δ）。', counter: '若 s 上升伴随效率下降，净效果可能为负。' } },
            { id: 'd2k', from: 'd', to: 'k', kind: 'causal', label: '−', info: { what: 'δ 上升使折旧线变陡，同样的 k 需要更多投资来维持，交点左移。', formula: 'dk*/dδ = −k* / (δ − s·f′(k*)) < 0', sign: '−', horizon: '稳态比较', assumption: 's 不变。', counter: '重置同时引入新技术时不同。' } },
            { id: 'k2y', from: 'k', to: 'y', kind: 'causal', label: '+ 递减', info: { what: '稳态 y*=f(k*)。', formula: 'dy*/ds = f′(k*)·dk*/ds', sign: '+', assumption: '同上。', counter: '弹性 d ln y*/d ln s = α/(1−α)：α=1/3 → 0.5，α=1/2 → 1。' } },
            { id: 'k2ky', from: 'k', to: 'ky', kind: 'identity', label: '÷ y', info: { what: '稳态资本产出比等于 k*/y*。', formula: 'K/Y = k*/f(k*) = s/δ', sign: '+', assumption: '稳态。', counter: '稳态的 K/Y 与 α 无关，但达到稳态的速度依赖 α。' } },
            { id: 'y2c', from: 'y', to: 'c', kind: 'causal', label: '(1−s)', info: { what: '产出里扣掉储蓄份额就是消费。', formula: 'c* = (1−s)·y*', sign: '+（y*↑），但系数随 s↑ 变小', assumption: '封闭、无政府。', counter: '这是 s 对 c* 的“直接”负作用，与间接的正作用（y*↑）竞争。' } },
            { id: 'k2c', from: 'k', to: 'c', kind: 'causal', label: '− δk*', info: { what: '更大的 k* 要付更多折旧，从产出里扣走。', formula: 'c* = f(k*) − δk*；dc*/dk* = f′(k*) − δ', sign: 'k*<k_g 时 +，k*>k_g 时 −', assumption: 'f 凹。', counter: '正负号翻转的点就是黄金律 k_g。' } },
            { id: 's2c', from: 's', to: 'c', kind: 'causal', label: '倒 U', via: [[310, 30], [715, 30], [715, 200]], labelAt: 0.3, info: { what: '净效果：dc*/ds = (f′(k*) − δ)·dk*/ds，符号由 f′(k*)−δ 决定；s<s_g 时为正，s>s_g 时为负。', formula: 'dc*/ds = (f′(k*) − δ)·dk*/ds', sign: '倒 U', assumption: '稳态比较，不含转移期。', counter: '当期消费在 s 提高的那一刻必然下降（y 尚未变）。' } }
          ],
          controls: [
            { id: 's', label: '储蓄率 s', min: 0.05, max: 0.85, step: 0.01, value: 0.2, digits: 2 },
            { id: 'd', label: '折旧率 δ', min: 0.05, max: 0.15, step: 0.01, value: 0.1, digits: 2 },
            { id: 'a', label: '资本份额 α', min: 0.2, max: 0.7, step: 0.05, value: 0.5, digits: 2 }
          ],
          compute: v => { const ks = kS(v.s, v.d, v.a), ys = yS(v.s, v.d, v.a), cs = cS(v.s, v.d, v.a), fp = v.a * Math.pow(ks, v.a - 1), dfp = fp - v.d, eff = dfp > 1e-9 * v.d, tie = Math.abs(dfp) <= 1e-9 * v.d, ineff = !eff && !tie, sg = v.a, dk = Math.pow(ks, v.a) / (v.d - v.s * fp);
            return { readouts: [{ label: 'k*', value: ks, digits: 2 }, { label: 'y*', value: ys, digits: 2 }, { label: 'c*', value: cs, digits: 2, tone: ineff ? 'bad' : 'good' }, { label: 'K/Y = s/δ', value: v.s / v.d, digits: 2 }, { label: 'f′(k*) vs δ', value: `${f1(fp, 3)} ${fp > v.d + 1e-9 ? '>' : fp < v.d - 1e-9 ? '<' : '='} ${f1(v.d, 3)}` }, { label: 'dk*/ds', value: dk, digits: 1 }, { label: 'y* 对 s 的弹性 α/(1−α)', value: v.a / (1 - v.a), digits: 2 }],
              nodes: { s: { sub: `s = ${f1(v.s, 2)}` }, d: { sub: `δ = ${f1(v.d, 2)}` }, k: { sub: `k* = ${f1(ks, 2)}` }, y: { sub: `y* = ${f1(ys, 2)}` }, ky: { sub: `K/Y = ${f1(v.s / v.d, 2)}` }, c: { sub: `c* = ${f1(cs, 2)}`, tone: ineff ? 'bad' : 'good' } },
              edges: { s2k: { width: 1.5 + Math.min(6, Math.log(1 + dk) * 0.7), label: `+ ${f1(dk, 1)}` }, k2c: { width: Math.min(7, 1.5 + Math.abs(dfp) * 25), label: eff ? `+ (${f1(dfp, 3)})` : tie ? '0（顶点）' : `− (${f1(-dfp, 3)})` }, s2c: { label: v.s < sg - 1e-9 ? '倒U：上升段' : v.s > sg + 1e-9 ? '倒U：下降段' : '倒U：顶点' } },
              message: eff ? `f′(k*)=${f1(fp, 3)} > δ=${f1(v.d, 2)}：k*<k_g，再多存一点会使稳态消费上升。` : tie ? `f′(k*)=δ=${f1(v.d, 2)}：k*=k_g，恰在黄金律（s=α），c* 最大；多存或少存都使稳态消费下降。` : `f′(k*)=${f1(fp, 3)} < δ=${f1(v.d, 2)}：k*>k_g（动态无效率），多存反而使稳态消费下降。` }; } },
        { type: 'derivation', title: '储蓄率的比较静态', assumptions: ['f 凹，f(0)=0', '其他参数不变；比较两个稳态（不含转移期）'],
          steps: [
            { expr: 's·f(k*) = δ·k*', why: '稳态条件' },
            { expr: 'f(k*)·ds + s·f′(k*)·dk* = δ·dk*', why: '两边全微分' },
            { expr: 'dk*/ds = f(k*) / (δ − s·f′(k*))', why: '整理' },
            { expr: '分母 δ − s·f′(k*) > 0', why: 's·f′(k*) < s·f(k*)/k* = δ：因为 f 凹、f(0)=0 ⇒ f′(k)<f(k)/k' },
            { expr: 'dk*/ds > 0，dy*/ds = f′(k*)·dk*/ds > 0', why: '符号' },
            { expr: 'CD：d ln y*/d ln s = α/(1−α)', why: '由 y*=(s/δ)^{α/(1−α)}' }
          ], result: '数值检验（示意）：α=.5, δ=.1, s=.2 ⇒ f(4)=2，分母 0.1−0.2×0.25=0.05，dk*/ds=2/0.05=40。' },
        { type: 'table', title: 's 提高 10%（0.20→0.22）：y* 变化取决于 α', head: ['α', '弹性 α/(1−α)', 'y* 变化'], rows: [['1/3', '0.5', '+4.88%（1.1^0.5=1.0488）'], ['1/2', '1', '+10.0%（1.1^1=1.10）']], note: '示意算术。α 小则“多存”的产出回报弱，因为资本边际产出下降得快。' },
        { type: 'callout', tone: 'note', title: '因果链 M2：储蓄率上升（比较静态 + 转移，含反方向）', paragraphs: ['s↑ → 在原 k 处 s·f(k)>δk（投资线上移）→ 净投资>0 → k↑ → y↑；但**当期** c=(1−s)y 立即下降（y 尚未变）→ k 积累使 y 逐渐上升 → 若 s<s_g，c 在若干年后超过旧水平 → 长期 c* 上升。**反方向**：k↑ 使 f′(k)↓（每单位新资本多生产的产出下降），并使 δk↑ 抵消，所以 s 提高的收益递减。**断点**：s 若已超过 s_g，则长期也下降。'] },
        { type: 'callout', tone: 'example', title: '示意：折旧率上升（α=.5, s=.2）', paragraphs: ['δ 从 0.10 升到 0.15：k*=(0.2/0.15)²=1.7778（−55.6%），y*=1.3333（−33.3%），c*=0.8×1.3333=1.0667（旧 1.6，−33.3%）。折旧更快 ⇒ 同样的储蓄只能维持更少的资本。'] },
        { type: 'callout', tone: 'pitfall', title: '常见误解：“储蓄率高 ⇒ 永久更高增长率”', paragraphs: ['索洛模型的预言是**水平效应**：转移期内 y 增长暂时更高，长期人均增长率回到 0，只有技术进步才改变长期增长率（04.3）。内生增长模型可以使 s 影响增长率，但那是不同的模型；本课不能由此推出。'] }
      ] },

    /* ============ 5. golden rule ============ */
    { id: 'golden', title: '黄金律与动态无效率：多存一定更好吗', lead: '稳态消费 c*=(1−s)y* 随 s 先升后降。使稳态消费最大的储蓄率是黄金律 s_g；超过它，减少储蓄可以让所有时期的消费都不降。',
      blocks: [
        { type: 'chart', title: '稳态消费随储蓄率的倒 U 形', question: 's 从 0 增加到 1，稳态消费怎样变化？最大点在哪里？（α=0.5 时）s=0.2 与 s=0.8 的 c* 为什么相同，哪个更好？',
          w: 760, h: 420,
          x: { min: 0, max: 1, label: '储蓄率 s', digits: 1, ticks: 10 }, y: { min: 0, label: '稳态人均消费 c*(s)（示意单位）', digits: 1, ticks: 6 },
          controls: [{ id: 'd', label: '折旧率 δ', min: 0.05, max: 0.15, step: 0.01, value: 0.1, digits: 2 }, { id: 'a', label: '资本份额 α', min: 0.2, max: 0.7, step: 0.05, value: 0.5, digits: 2 }, { id: 's', label: '当前 s', min: 0.05, max: 0.95, step: 0.01, value: 0.2, digits: 2 }],
          compute: v => { const pts = []; for (let s = 0; s <= 1.0001; s += 0.01) pts.push([s, cS(Math.max(s, 1e-9), v.d, v.a)]);
            const cmax = cS(v.a, v.d, v.a), cn = cS(v.s, v.d, v.a), gT = Math.abs(v.s - v.a) < 1e-9, gUp = v.s < v.a - 1e-9, gDn = v.s > v.a + 1e-9;
            return { series: [{ id: 'c', label: 'c*(s)', color: 'var(--c1)', labelAt: 'end', labelDy: -34, pts, info: { what: '稳态消费 c*(s) = (1−s)·(s/δ)^{α/(1−α)}：s 提高一方面增大 y*，另一方面减小消费份额 (1−s)。', formula: 'c*(s) = (1−s)(s/δ)^{α/(1−α)}', sign: '倒 U：s<α 上升，s>α 下降', horizon: '稳态比较', assumption: 'CD、封闭、无政府。', counter: '只比较稳态，忽略转移期与贴现。' } }],
              marks: [{ id: 'g', label: `黄金律 s_g=α=${f1(v.a, 2)}`, x: v.a, y: cmax, dy: -12, info: { what: `使 c* 最大的储蓄率：CD 下 s_g=α；此时 c*=${f1(cmax, 3)}。直观：总储蓄恰等于资本总报酬（f′(k)·k=α·y），即把资本收入全部再投资。`, formula: 's_g = α；k_g = (α/δ)^{1/(1−α)}', sign: '顶点', assumption: '竞争条件下 α 即资本收入份额；这里只用其作为产出弹性。', counter: '规范性基准：考虑贴现的最优储蓄低于 s_g（05.3）。' } },
                { id: 'n', label: `当前 s=${f1(v.s, 2)}`, x: v.s, y: cn, dy: gUp ? 24 : -12, info: { what: `当前 s 下的稳态消费 c*=${f1(cn, 3)}，相当于最大值的 ${f1(cn / cmax * 100, 0)}%。`, formula: 'c*(s)', sign: gT ? '恰在顶点（黄金律）：多存或少存都使 c* 下降' : gUp ? '位于上升段：多存使 c* 上升' : '位于下降段：多存使 c* 下降', assumption: '同上。', counter: '同一 c* 水平可以在顶点两侧各出现一次（α=0.5 时如 s=0.2 与 0.8；其他 α 下两点位置不同），但右侧的 k*、y* 要高得多，资本被浪费。' } }],
              bands: [{ x0: v.a, x1: 1 }],
              readouts: [{ label: 'c* 最大值（s_g=α）', value: cmax, digits: 3 }, { label: '当前 c*', value: cn, digits: 3 }, { label: '当前相对最大值', value: cn / cmax * 100, unit: '%', digits: 1, tone: gDn ? 'bad' : '' }, { label: 'k_g = (α/δ)^{1/(1−α)}', value: kG(v.d, v.a), digits: 2 }],
              message: gDn ? `s=${f1(v.s, 2)} 超过 s_g=${f1(v.a, 2)}：把 s 降到 α，c 立即上升且此后不低于现在，没有任何一代受损。` : gT ? `s=${f1(v.s, 2)} 恰在黄金律 s_g=${f1(v.a, 2)}：c* 最大，多存或少存都使长期 c* 下降。` : `s=${f1(v.s, 2)} 低于 s_g：提高 s 是“用当期消费换未来消费”的权衡，不是帕累托改进。` }; },
          caption: '示意（CD，封闭、无政府）；右侧阴影区是 s>s_g 的动态无效率区域；α=0.5, δ=0.1 时 s=0.5 取得最大 c*=2.5（与上一节表格一致）。对称性（仅 α=0.5 时成立）：s=0.2 与 s=0.8 的 c* 都是 1.6，但后者 k*=64，前者 k*=4。' },
        { type: 'derivation', title: '黄金律：f′(k_g) = δ，CD 下 s_g = α', assumptions: ['稳态消费 c* = f(k*) − δk*（稳态 Y=C+I 且 I=δk*）', 'f 凹'],
          steps: [
            { expr: 'c*(s) = f(k*(s)) − δ·k*(s)', why: '稳态消费' },
            { expr: 'dc*/ds = (f′(k*) − δ)·dk*/ds', why: '链式法则' },
            { expr: 'dk*/ds > 0  ⇒  符号(dc*/ds) = 符号(f′(k*) − δ)', why: '见上一节的比较静态' },
            { expr: 'f′(k_g) = δ  ⇒  c* 最大', why: 'f″<0：f′ 随 k 递减，故 k*<k_g 时 f′>δ，k*>k_g 时 f′<δ；二阶条件成立' },
            { expr: 'CD：α·k_g^{α−1} = δ  ⇒  k_g = (α/δ)^{1/(1−α)}', why: '代入 f′=α·k^{α−1}' },
            { expr: 'k*(s) = (s/δ)^{1/(1−α)} = k_g  ⇒  s_g = α', why: '比较两个表达式' }
          ], result: '数值：α=.5, δ=.1：k_g=25，f′(25)=0.5×25^{−0.5}=0.1=δ ✓；α=1/3, δ=.05：s_g=1/3，k_g=(6.667)^{1.5}=17.21。' },
        { type: 'callout', tone: 'note', title: '因果链 M3：黄金律是两种力量的权衡', paragraphs: ['稳态 c*=f(k*)−δk*。k*↑ → 产出 f(k*) 增加（+）；但要为更大的 k* 付更多折旧 δk*（−）。边际上看 f′(k*) 与 δ 谁大：k*<k_g 时前者大，加资本值得；k*>k_g 时后者大——增加的资本所产出的东西，还抵不上它被折旧掉的价值。'] },
        pathChart({ title: '动态无效率：把储蓄率从 0.7 降到 0.5', question: '起点 s=0.7 高于黄金律 s_g=0.5。降到 0.5 之后，c 的整条路径是否都高于旧稳态 c*=2.1？这对“少储蓄是帕累托改进”意味着什么？', s0: 0.7, s1: 0.5 }),
        { type: 'derivation', title: '动态无效率：为什么降低 s 对所有世代都有利', assumptions: ['s>s_g，即 k*>k_g，f′(k*)<δ', '模型内：无不确定性、无政府；s 降到 s_g'],
          steps: [
            { expr: 't=0：c₀ = (1−s_g)·y_旧 > (1−s_旧)·y_旧 = c*_旧', why: '降低 s 的当期 k 尚未变，y 不变，c 立即上升' },
            { expr: 't>0：k 缓慢下降到 k_g，y 随之下降，c_t 单调从高位降向 c*(s_g)', why: 'k 的调整需要时间' },
            { expr: 'c*(s_g) > c*(s_旧)', why: 's_g 使稳态消费最大，而 s_旧 ≠ s_g' },
            { expr: '所有 t：c_t ≥ c*(s_g) > c*(s_旧)', why: 'c 从上方单调逼近新稳态' }
          ], result: '示意（α=.5, δ=.1, s: 0.7→0.5）：c 由 2.1 升到 3.5（+66.7%），随后 3.4496、3.2724、3.0968、2.8566、2.6275、2.5457，趋向 2.5。整条路径 c ≥ 2.5 > 2.1，对所有世代都是改进。若 s<s_g，提高 s 则是“当期换未来”的权衡，不是帕累托改进。' },
        { type: 'callout', tone: 'data', title: '经验判断（仅摘要层面）', paragraphs: ['Abel、Mankiw、Summers、Zeckhauser（1989，Review of Economic Studies 56(1):1–19）提出用“资本的现金流与投资”比较的动态效率检验；NBER 工作论文摘要的结论是美国及其他主要 OECD 经济被判为动态有效，即没有储蓄过度。本课只核实到摘要层面，方法细节未核；含不确定性时判据会变，本课也未展开。'] },
        { type: 'callout', tone: 'counter', title: '边界：黄金律不是“最优增长路径”', paragraphs: ['黄金律最大化的是**稳态**消费，忽略转移期与时间偏好。考虑贴现后的最优（修正黄金律）使 f′(k)=δ+ρ，k 低于 k_g——本课不推导，只指出方向，推导在 05.3。'] }
      ] },

    /* ============ 6. transition ============ */
    { id: 'trans', title: '转移动态：离稳态越远增长越快', lead: '偏离稳态后，k 以大约 λ=(1−α)δ 的速度向稳态收敛。储蓄率上升与资本被毁都是“偏离稳态”的例子，路径形状相同：缺口越大，增长越快；缺口越小，增长越慢。',
      blocks: [
        pathChart({ title: '储蓄率上升：消费先降后升，长期增长率不变', question: 's 由 0.20 永久提高到 0.30，当期消费下降多少？多少年后追平旧水平？长期人均增长率变了吗？', s0: 0.2, s1: 0.3 }),
        { type: 'table', title: '示意：s 0.20→0.30 的路径（α=.5, δ=.1；起点旧稳态 k=4）', head: ['t', 'k', 'y', 'c=0.7y'], rows: [['0', '4.0000', '2.0000', '1.4000（旧 c*=1.6，当期 −12.5%）'], ['1', '4.2000', '2.0494', '1.4346'], ['2', '4.3948', '2.0964', '1.4675'], ['5', '4.9464', '2.2241', '1.5568'], ['7', '—', '—', '1.6094（首次超过 1.6）'], ['10', '5.7523', '2.3984', '1.6789'], ['20', '6.9637', '2.6389', '1.8472'], ['40', '8.2384', '2.8703', '2.0092'], ['80', '8.9001', '2.9833', '2.0883']], note: '新稳态 k*=9, y*=3, c*=2.1。y 增长率 t=0→1：2.0494/2−1 = 2.47%，以后递减 → 0。是否值得牺牲取决于贴现（模型里没有，05.3）。' },
        { type: 'derivation', title: '收敛速度 λ = (1−α)δ（线性化）', assumptions: ['在稳态附近一阶展开（近似）', 'CD：f 在 k* 处的弹性 ε=α'],
          steps: [
            { expr: 'g(k) ≡ s·f(k) − δk，g(k*) = 0，Δk = g(k)', why: '定义' },
            { expr: 'Δk ≈ g′(k*)·(k − k*)，g′(k*) = s·f′(k*) − δ', why: '一阶展开' },
            { expr: 's = δ·k*/f(k*)  ⇒  s·f′(k*) = δ·[k*·f′(k*)/f(k*)] = δ·ε', why: '用稳态条件消去 s；ε 是 f 的弹性' },
            { expr: 'g′(k*) = −(1−ε)·δ；CD：λ = (1−α)·δ', why: '合并' },
            { expr: '(k_{t+1} − k*) ≈ (1−λ)(k_t − k*)；连续时间 k−k* ∝ e^{−λt}', why: '差分/微分形式' },
            { expr: '半衰期 T½ = ln2/λ；90% 缺口消除 ≈ ln10/λ', why: '解 e^{−λT}=1/2，e^{−λT}=0.1' },
            { expr: '精确闭式（CD、连续时间）：x = k^{1−α} ⇒ dx/dt=(1−α)(s−δx) ⇒ x(t)=s/δ+(x₀−s/δ)e^{−(1−α)δt}', why: '换元后线性；α=.5 时 x=y，故 y(t)=y*+(y₀−y*)e^{−0.05t}' }
          ], result: '结论：α 越大（递减越慢）收敛越慢；δ 越大收敛越快。增长率：d ln y/dt = α(s·k^{α−1} − δ)，k 越小增长越快。' },
        { type: 'table', title: '示意：收敛速度与半衰期', head: ['α', 'δ', 'λ=(1−α)δ', '半衰期 ln2/λ', '90% 缺口消除 ln10/λ'], rows: [['0.5', '0.10', '0.0500', '13.9 年', '46.1 年'], ['1/3', '0.05', '0.0333', '20.8 年', '69.1 年'], ['2/3', '0.05', '0.0167', '41.6 年', '138.2 年']], note: '示意；半衰期不是“到达稳态的时间”：缺口减半只是第一步，90% 要约 3.3 个半衰期。离散模拟（α=.5, δ=.1）y 缺口减半在 t=14，90% 缩小在 t=46，与连续闭式 13.86、46.05 一致到 1 年内；k 缺口（非 y）减半在 t=16，因 k 与 y 非线性相关。' },
        { type: 'text', paragraphs: ['再看冲击的方向相反的例子：把资本一次性毁掉一部分。模型的预测是：只要 s、δ、f 没变，同一个稳态仍在原处，k 会沿同一条单调路径回升；毁得越多，初期增长越快。'] },
        { type: 'diagram', title: '资本被毁后的恢复机制（含两个方向）', question: '资本被毁后，哪条边使净投资上升？若同时丢失技术或制度，图的哪一部分不再成立？',
          w: 780, h: 440, fontSize: 15,
          nodes: [
            { id: 'war', x: 100, y: 100, w: 140, label: '资本被毁 ϑ', kind: 'shock', info: { what: 't=0 时一次性摧毁比例 ϑ 的资本。', formula: 'k₀ = (1−ϑ)·k*', assumption: '起点为稳态；只毁资本，不毁技术、制度、人力资本、劳动力。', counter: '战争通常同时破坏这些，所以模型给出的是“理想化上限”。' } },
            { id: 'k', x: 310, y: 100, w: 140, label: '人均资本 k', kind: 'stock', info: { what: '受损后的资本存量。', formula: 'k₀ = (1−ϑ)k*', sign: 'ϑ↑ → k₀↓', assumption: '同左。', counter: '资本被毁比例的实际数据本课未验证，不用于页面事实。' } },
            { id: 'y', x: 520, y: 100, w: 140, label: '产出 y', kind: 'var', info: { what: '产出下降，但降幅小于资本降幅（α<1）。', formula: 'y₀/y* = (1−ϑ)^α', sign: '+', assumption: 'CD。', example: 'ϑ=50%、α=0.5：y 降到 70.7%，只降 29.3%。' } },
            { id: 'mpk', x: 310, y: 230, w: 140, label: '资本边际产出', kind: 'var', info: { what: '资本变稀缺，每单位资本的产出更高。', formula: 'f′(k) = α·k^{α−1}', sign: 'k↓ → f′↑', assumption: 'f 凹。', counter: '开放经济下资本流入会更快拉平 f′（06.2）；本课封闭。' } },
            { id: 'ni', x: 310, y: 350, w: 150, label: '净投资 s·f(k)−δk', kind: 'var', info: { what: '资本少时，投资（按产出比例）远大于折旧（按资本比例），净投资为正。', formula: 'Δk = s·f(k) − δk', sign: 'k↓ → 净投资↑', horizon: '十余年至数十年', assumption: 's 不变（战后重建若伴随高储蓄率，恢复更快）。', counter: '储蓄率若因危机下降，则恢复变慢。' } },
            { id: 'g', x: 520, y: 350, w: 140, label: '增长率', kind: 'outcome', info: { what: '产出增长率：k 越低增长越快，k 回升后递减。', formula: 'd ln y/dt = α(s·k^{α−1} − δ)', sign: '− 随 k', assumption: 'CD。', counter: '模型预测形状，不预测具体数值。' } },
            { id: 'inst', x: 620, y: 230, w: 150, label: '技术/制度受损', kind: 'shock', info: { what: '若同时失去技术、制度或人力资本，稳态本身下降。', formula: 'k*↓（A↓ 或 s↓）', sign: '−', assumption: '不在本课的单一冲击内。', counter: '此时长期差距永久存在，不会完全恢复。' } },
            { id: 'ss', x: 100, y: 350, w: 140, label: '稳态 k*', kind: 'outcome', info: { what: '同一稳态（若 s、δ、f 未变）。', formula: 's·f(k*) = δk*', assumption: '参数不变。', counter: '若 inst 为真，则稳态下移。' } }
          ],
          edges: [
            { id: 'w2k', from: 'war', to: 'k', kind: 'causal', label: '− ϑ', info: { what: '直接摧毁资本，使 k 一次性下降到 (1−ϑ)k*。', formula: 'k₀ = (1−ϑ)k*', sign: '−', horizon: '即时', assumption: '一次性冲击。', counter: '持续性破坏需另行建模。' } },
            { id: 'k2y', from: 'k', to: 'y', kind: 'causal', label: '+ 递减', info: { what: '资本减少，产出减少，但降幅较小。', formula: 'y = k^α', sign: '+', horizon: '即时', assumption: 'N、A 不变。', counter: '劳动力若同时受损，则产出降幅更大。' } },
            { id: 'k2mpk', from: 'k', to: 'mpk', kind: 'causal', label: '− 稀缺', info: { what: '资本稀缺，边际产出升高。', formula: 'f′(k)=α·k^{α−1}', sign: '−', horizon: '即时', assumption: 'f 凹。', counter: '边际产出高只是潜力，是否变成投资取决于 s 与金融体系。' } },
            { id: 'mpk2ni', from: 'mpk', to: 'ni', kind: 'causal', label: '+', info: { what: '资本稀缺使“投资占存量比例”远高于折旧占存量比例：s·f(k)/k − δ 变大。', formula: 's·f(k)/k − δ > 0', sign: '+', horizon: '十余年至数十年', assumption: '常数 s；储蓄全部转化为投资。', counter: '金融体系受损时，储蓄不能转为投资。' } },
            { id: 'ni2k', from: 'ni', to: 'k', kind: 'feedback', label: '+ 恢复', via: [[410, 350], [410, 150]], labelAt: 0.5, info: { what: '净投资补充资本，k 回升：负反馈（偏离→回拉）。', formula: 'k_{t+1} = k_t + Δk_t', sign: '+', horizon: '半衰期 ln2/λ', assumption: '稳态参数未变。', counter: '回升中缺口缩小，净投资递减，因此恢复由快到慢。' } },
            { id: 'ni2g', from: 'ni', to: 'g', kind: 'causal', label: '+', labelAt: 0.8, info: { what: '净投资大 ⇒ k 增长快 ⇒ 产出增长快。', formula: 'g_y = α·Δk/k', sign: '+', assumption: 'CD。', counter: '总量增速还含人口与技术（04.3/04.4），不能把战后数据全归于此机制。' } },
            { id: 'inst2ss', from: 'inst', to: 'ss', kind: 'causal', label: '稳态下移', via: [[620, 410], [100, 410]], labelAt: 0.5, info: { what: '技术/制度受损降低稳态，恢复只到新稳态。', formula: 'k*↓', sign: '−', assumption: '这些变量在本课外生。', counter: '本课不模拟，仅提示这一模型边界。' } },
            { id: 'ss2ni', from: 'ss', to: 'ni', kind: 'causal', label: '缺口大小', info: { what: '稳态与当前 k 的距离决定净投资的大小。', formula: 'Δk ≈ −λ(k − k*)', sign: '+（缺口越大净投资越大）', horizon: '稳态附近近似', assumption: '线性化。', counter: '远离稳态时线性近似偏差较大。' } }
          ] },
        { type: 'chart', title: '资本被毁：k 与 y 相对稳态的恢复', question: '毁掉一半资本，产出降多少？第 1 年增长率多高？y 缺口减半要几年？α 越大，恢复越慢吗？',
          w: 760, h: 420,
          x: { min: 0, max: 80, label: '时间 t（年；t=0 资本被毁）', digits: 0, ticks: 8 }, y: { min: 0, max: 105, label: '占稳态值的百分比 (%)', digits: 0, ticks: 7 },
          controls: [
            { id: 'th', label: '资本被毁比例 ϑ', min: 0.05, max: 0.8, step: 0.05, value: 0.5, digits: 2 },
            { id: 'd', label: '折旧率 δ', min: 0.05, max: 0.15, step: 0.01, value: 0.1, digits: 2 },
            { id: 'a', label: '资本份额 α', min: 0.2, max: 0.7, step: 0.05, value: 0.5, digits: 2 }
          ],
          compute: v => { v = Object.assign({ s: 0.2 }, v); const ks = kS(v.s, v.d, v.a), ysv = yS(v.s, v.d, v.a), P = sim((1 - v.th) * ks, v.s, v.d, v.a, 80), lam = (1 - v.a) * v.d, g0 = P[1].y / P[0].y - 1;
            const half = P.find(p => (ysv - p.y) <= (ysv - P[0].y) / 2), q90 = P.find(p => (ysv - p.y) <= (ysv - P[0].y) / 10);
            return { series: [
              { id: 'k', label: 'k/k*', color: 'var(--c3)', labelAt: 'end', labelDy: 18, pts: P.map(p => [p.t, p.k / ks * 100]), info: { what: '人均资本占稳态值的百分比；t=0 时为 (1−ϑ)×100。', formula: 'k_t / k*', sign: '单调上升，趋近 100', horizon: '半衰期量级：ln2/((1−α)δ)', assumption: 's、δ、f 不变；只毁资本。', counter: '若技术/制度同时受损，稳态本身下降，曲线终点不到 100。' } },
              { id: 'y', label: 'y/y*', color: 'var(--c0)', labelAt: 'end', labelDy: -10, pts: P.map(p => [p.t, p.y / ysv * 100]), info: { what: '人均产出占稳态值的百分比；t=0 时为 (1−ϑ)^α×100。', formula: 'y_t / y* = (k_t/k*)^α', sign: '单调上升', assumption: '同上。', counter: '产出降幅小于资本降幅（α<1）；ϑ=50%、α=.5 时 y 只降 29.3%。' } }
            ], hlines: [{ y: 100 }],
              marks: [{ id: 'half', label: half ? `y 缺口减半 t=${half.t}` : '', x: half ? half.t : 0, y: half ? half.y / ysv * 100 : 0, dy: 22, info: { what: half ? `y 的缺口（y*−y）缩小到初始的一半的年份：t=${half.t}（离散模拟）；连续线性化近似 ln2/λ=${f1(Math.LN2 / lam, 1)} 年。` : '80 年内未减半。', formula: 'T½ ≈ ln2/((1−α)δ)', assumption: 'CD；线性化是近似。', counter: '半衰期不是到达稳态的时间。' } }].filter(m => m.label),
              readouts: [{ label: 'y 一次性下降', value: (1 - Math.pow(1 - v.th, v.a)) * 100, unit: '%', digits: 1 }, { label: '第 1 年产出增长率', value: g0 * 100, unit: '%', digits: 2 }, { label: 'λ = (1−α)δ', value: lam, digits: 4 }, { label: '半衰期 ln2/λ（连续）', value: Math.LN2 / lam, unit: ' 年', digits: 1 }, { label: 'y 缺口 90% 消除', value: q90 ? 't = ' + q90.t : '未在 80 年内' }],
              message: '虚线水平线=稳态 100%。同一稳态、同样参数下，被毁越多，第 1 年增长越快；增长率随缺口缩小递减。该曲线只表示“只毁资本”的理想化情形。' }; },
          caption: '示意模型（离散时间，无技术进步、无人口增长）。横轴按“占稳态百分比”标准化后，路径与 s 无关（令 x=k/k*，则 x_{t+1}=(1−δ)x_t+δ·x_t^α，s 被稳态条件消去），所以没有 s 滑块。默认 α=.5, δ=.1, s=.2, ϑ=50%：第 1 年 y 增长 ≈2.05%，y 降为稳态的 70.7%。' },
        { type: 'table', title: '示意：毁掉 50% 资本后的恢复（α=.5, δ=.1, s=.2；起点稳态 k*=4）', head: ['t', 'k', 'y', 'c=0.8y', 'y 增长率'], rows: [['0', '2.0000', '1.4142', '1.1314', '2.05%'], ['1', '2.0828', '1.4432', '1.1546', '1.91%'], ['5', '2.3891', '1.5457', '1.2365', '1.46%'], ['10', '2.7154', '1.6479', '1.3183', '1.06%'], ['20', '3.1995', '1.7887', '1.4310', '0.59%'], ['40', '3.7022', '1.9241', '1.5393', '0.20%'], ['60', '3.8918', '1.9728', '1.5782', '0.07%']], note: '示意数字。资本降一半而产出只降 29.3%，因 α<1。' },
        { type: 'callout', tone: 'counter', title: '不要把它读成“模型解释了战后德国与日本的奇迹”', paragraphs: ['此例的模型增长率（约 2%/年，随后递减）**慢于**战后德、日在 1950–73 年观察到的总量增速（数据一节：德 6.0%、日 9.0% 的 CAGR）。原因包括：现实里还有技术追赶（04.3）、劳动力与人口增长（04.4）、高储蓄率；以及本例参数与实际的差距。模型预测的是**形状**——增长率随缺口缩小而递减——不是具体数值。战争对资本的实际破坏比例、拆迁与轰炸损失等数据，本课未核实，不作为事实使用。'] },
        { type: 'callout', tone: 'data', title: '一篇相关的文献（只作类比）', paragraphs: ['Davis & Weinstein (2002)，Bones, Bombs, and Break Points: The Geography of Economic Activity，American Economic Review 92(5):1269–1289。NBER 工作论文摘要称：日本城市人口数据显示，大的暂时性冲击对城市规模没有长期影响。研究对象是**城市人口分布**，不是资本存量，不能直接当作对索洛模型的检验。'] }
      ] },

    /* ============ 7. data / empirical ============ */
    { id: 'data', title: '数据：资本产出比、追赶与条件收敛', lead: '真实数据能看到什么、不能看到什么？德、日、美的 K/Y 与总量增速、人均 GDP 相对美国的比值——它们与索洛模型的定性预测相容，但都不是对模型的干净检验。',
      blocks: [
        { type: 'text', paragraphs: ['下面四个图/表都是描述性数据。读法的纪律：先看口径与单位，再看形状，最后才谈解释；本课不把任何一条曲线“归因”给索洛模型。'] },
        { type: 'chart', title: '真实数据：德国、日本、美国的资本产出比 K/Y（1950–2023）', question: '纯索洛模型预测稳态 K/Y=s/δ 不变。三国的 K/Y 在 1950–2023 年怎样变化？哪一国大致“稳”，哪一国持续上升？',
          w: 780, h: 440,
          x: { min: 1950, max: 2023, label: '年份（1950–2020 每 5 年，加 2023）', digits: 0, ticks: 7, fmt: v => String(Math.round(v)) }, y: { min: 2, max: 6, label: 'K/Y（同国同年：资本存量 ÷ 实际 GDP）', digits: 1, ticks: 4 },
          series: [
            { id: 'de', label: '德国', color: 'var(--c0)', labelAt: 'end', labelDy: -10, pts: [[1950, 2.67], [1955, 2.49], [1960, 2.66], [1965, 3.01], [1970, 3.26], [1975, 3.66], [1980, 3.69], [1985, 3.89], [1990, 3.74], [1995, 3.85], [2000, 3.91], [2005, 4.07], [2010, 4.08], [2015, 3.99], [2020, 4.16], [2023, 4.12]], info: { what: '德国（PWT 序列）K/Y：1950 年 2.67，1955 年 2.49，1960 年 2.66，之后上升到 4 左右。', formula: 'RKNANPDEA666NRUG / RGDPNADEA666NRUG', assumption: '同国同年同一“国内不变价”体系，国内比值有意义。', counter: '序列在两德统一前后的地理范围未核实，不能称“西德”；1950 年资本初值是 PWT 估计，可靠性未核实。' } },
            { id: 'jp', label: '日本', color: 'var(--c1)', labelAt: 'end', labelDy: -10, pts: [[1950, 3.07], [1955, 2.57], [1960, 2.39], [1965, 2.61], [1970, 2.83], [1975, 3.71], [1980, 4.09], [1985, 4.17], [1990, 4.22], [1995, 4.79], [2000, 5.23], [2005, 5.31], [2010, 5.51], [2015, 5.36], [2020, 5.63], [2023, 5.43]], info: { what: '日本 K/Y：1950 年 3.07，1960 年降到 2.39，之后持续上升到 5.4–5.6。', formula: 'RKNANPJPA666NRUG / RGDPNAJPA666NRUG', assumption: '同上。', counter: '纯索洛稳态 K/Y=s/δ 不变，不能解释这一持续上升；加入人口增长 n 与技术增长 g 后 K/Y=s/(δ+n+g)，增长放缓会使 K/Y 上升，但这只是推测，本课未检验。' } },
            { id: 'us', label: '美国', color: 'var(--c2)', labelAt: 'end', labelDy: 18, pts: [[1950, 3.94], [1955, 3.70], [1960, 3.81], [1965, 3.57], [1970, 3.61], [1975, 3.75], [1980, 3.69], [1985, 3.62], [1990, 3.56], [1995, 3.52], [2000, 3.34], [2005, 3.38], [2010, 3.53], [2015, 3.40], [2020, 3.44], [2023, 3.24]], info: { what: '美国 K/Y 在 3.2–3.9 之间徘徊。', formula: 'RKNANPUSA666NRUG / RGDPNAUSA666NRUG', assumption: '同上。', counter: '与“稳态 K/Y 近似恒定”相容，但不是证明；n、g、s 也在变。' } }
          ],
          caption: '来源：Penn World Table 11.0（Feenstra, Inklaar & Timmer 2015，AER 105(10):3150–3182），经 FRED 取得；访问 2026-12-06。K/Y = RKNANP.../RGDPNA...（同年），单位 Millions of 2021 U.S. Dollars（constant national prices，年度，不季调），FRED 页面更新日 2026-02-04（德、日页面已核对，美国序列同系列）。样本 1950–2023，不含 1945–49，因此看不到毁坏本身。同一国家内 K 与 Y 用同一国内不变价，国内比值可比；跨国水平不可比，只比较形状。PWT 版本修订会改变数值。' },
        { type: 'chart', title: '真实数据：总量实际 GDP 指数（1950=100）', question: '1950 年代德、日的总量增速与美国相比如何？此后三国的增速怎样变化？为什么这不能算作对索洛模型的检验？',
          w: 780, h: 440,
          x: { min: 1950, max: 2023, label: '年份', digits: 0, ticks: 7, fmt: v => String(Math.round(v)) }, y: { min: 0, max: 2000, label: '实际 GDP 指数（1950 = 100）', digits: 0, ticks: 5 },
          series: [
            { id: 'de', label: '德国', color: 'var(--c0)', labelAt: 'end', labelDy: 26, pts: [[1950, 100], [1955, 157.8], [1960, 220.6], [1965, 280.2], [1970, 339.8], [1975, 383.0], [1980, 452.0], [1985, 483.7], [1990, 569.0], [1995, 629.1], [2000, 694.5], [2005, 715.0], [2010, 758.4], [2015, 824.3], [2020, 848.2], [2023, 889.0]], info: { what: '德国总量实际 GDP 指数：2023 年 889.0。CAGR：1950–60 年 8.24%，1960–70 年 4.41%，1950–73 年 6.01%，1990–2023 年 1.36%。', formula: 'RGDPNADEA666NRUG(t)/RGDPNADEA666NRUG(1950)×100', assumption: '总量，非人均；含人口与技术进步。', counter: '起点 1950 已非“毁坏”当年，不是对索洛模型的干净检验。' } },
            { id: 'jp', label: '日本', color: 'var(--c1)', labelAt: 'end', labelDy: -10, pts: [[1950, 100], [1955, 146.8], [1960, 223.5], [1965, 347.0], [1970, 587.1], [1975, 733.1], [1980, 908.5], [1985, 1113.1], [1990, 1411.8], [1995, 1522.8], [2000, 1603.8], [2005, 1701.2], [2010, 1697.1], [2015, 1788.1], [2020, 1759.9], [2023, 1852.8]], info: { what: '日本总量实际 GDP 指数：2023 年 1852.8。CAGR：1950–60 年 8.37%，1960–70 年 10.14%，1950–73 年 8.96%，1990–2023 年 0.83%。', formula: 'RGDPNAJPA666NRUG(t)/RGDPNAJPA666NRUG(1950)×100', assumption: '总量，非人均。', counter: '1990 年后增速降低的原因（人口老龄化等）本课不归因。' } },
            { id: 'us', label: '美国', color: 'var(--c2)', labelAt: 'end', labelDy: -16, pts: [[1950, 100], [1955, 125.4], [1960, 142.3], [1965, 182.1], [1970, 216.2], [1975, 246.5], [1980, 295.1], [1985, 347.2], [1990, 408.9], [1995, 464.1], [2000, 573.3], [2005, 650.2], [2010, 682.8], [2015, 764.5], [2020, 824.2], [2023, 922.0]], info: { what: '美国总量实际 GDP 指数：2023 年 922.0。CAGR：1950–60 年 3.59%，1960–70 年 4.27%，1950–73 年 4.03%，1990–2023 年 2.49%。', formula: 'RGDPNAUSA666NRUG(t)/RGDPNAUSA666NRUG(1950)×100', assumption: '总量，非人均。', counter: '美国 GDP 增速含人口增长，不等同人均增长。' } }
          ],
          caption: '来源：同上（PWT 11.0 经 FRED，RGDPNA...666NRUG，Millions of 2021 U.S. Dollars，访问 2026-12-06）；指数=当年/1950 年×100，总量非人均。1950 年原始值：德 573,505.06，日 298,069.41，美 2,709,030.5（百万 2021 美元）；2023 年：德 5,098,745，日 5,522,683.5，美 24,977,152。CAGR 为总量复合年均增速。' },
        { type: 'table', title: '图中数据（PWT 11.0 经 FRED；K/Y 与 GDP 指数）', head: ['年', 'K/Y 德', 'K/Y 日', 'K/Y 美', 'GDP 指数 德', '日', '美'], rows: [['1950', '2.67', '3.07', '3.94', '100.0', '100.0', '100.0'], ['1955', '2.49', '2.57', '3.70', '157.8', '146.8', '125.4'], ['1960', '2.66', '2.39', '3.81', '220.6', '223.5', '142.3'], ['1965', '3.01', '2.61', '3.57', '280.2', '347.0', '182.1'], ['1970', '3.26', '2.83', '3.61', '339.8', '587.1', '216.2'], ['1975', '3.66', '3.71', '3.75', '383.0', '733.1', '246.5'], ['1980', '3.69', '4.09', '3.69', '452.0', '908.5', '295.1'], ['1985', '3.89', '4.17', '3.62', '483.7', '1113.1', '347.2'], ['1990', '3.74', '4.22', '3.56', '569.0', '1411.8', '408.9'], ['1995', '3.85', '4.79', '3.52', '629.1', '1522.8', '464.1'], ['2000', '3.91', '5.23', '3.34', '694.5', '1603.8', '573.3'], ['2005', '4.07', '5.31', '3.38', '715.0', '1701.2', '650.2'], ['2010', '4.08', '5.51', '3.53', '758.4', '1697.1', '682.8'], ['2015', '3.99', '5.36', '3.40', '824.3', '1788.1', '764.5'], ['2020', '4.16', '5.63', '3.44', '848.2', '1759.9', '824.2'], ['2023', '4.12', '5.43', '3.24', '889.0', '1852.8', '922.0']], note: '来源与口径同图；K/Y=RKNANP.../RGDPNA...（同年）。资本存量序列 RKNANP{DE,JP,US}A666NRUG（德国页面已核对，日、美同系列未单独核对）。' },
        { type: 'callout', tone: 'data', title: '读法与限制', paragraphs: [
          '(1) 1950 年代德、日总量增速远高于美国，此后降低：与“起点低/缺口大 → 增长快，缺口缩小 → 增速下降”定性一致；但这是**总量**增速，含人口与技术进步，起点也不是毁坏的当年，**不是对索洛模型的干净检验**，更不能说模型“解释了”德日战后增长。',
          '(2) K/Y：德、日 1950–60 先降后升（日本 3.07→2.39→5.4–5.6）。纯索洛稳态 K/Y=s/δ 不变，**不能解释 K/Y 的持续上升**；加入 n、g 的 s/(δ+n+g) 可能给出定性解读，但本课未检验。美国 K/Y 在 3.2–3.9 间徘徊，与“稳态 K/Y 近似恒定”相容，但不是证明。',
          '(3) 其他限制：PWT 版本修订（PWT 10→11 数值不同）；PWT 不含 1945–49；本课没有 PWT 人口/就业序列，所以没有“人均”数据。'] },
        { type: 'chart', title: '真实数据：人均 GDP 相对美国（%）——条件收敛的粗略图示', question: '哪些国家相对美国在追赶？哪些在后退？这能否说“穷国追赶富国”普遍成立？日本在 1990 后为何停在 60% 左右？',
          w: 780, h: 460,
          x: { min: 1960, max: 2024, label: '年份', digits: 0, ticks: 8, fmt: v => String(Math.round(v)) }, y: { min: 0, max: 100, label: '人均 GDP ÷ 美国（美国 = 100，%）', digits: 0, ticks: 5 },
          hlines: [{ y: 100, label: '美国 = 100' }],
          series: [
            { id: 'de', label: '德国', color: 'var(--c0)', labelAt: 'end', labelDy: -8, pts: [[1960, 66.4], [1970, 71.6], [1980, 77.2], [1990, 75.9], [2000, 72.2], [2010, 72.9], [2020, 71.2], [2024, 65.9]], info: { what: '德国人均 GDP 相对美国：1960 年 66.4%，1980 年 77.2%，2024 年 65.9%。', formula: 'NYGDPPCAPKDDEU / NYGDPPCAPKDUSA × 100', assumption: '同一基期口径下的比值。', counter: '基期、汇率/PPP 口径均未核实；WDI 会修订。' } },
            { id: 'jp', label: '日本', color: 'var(--c1)', labelAt: 'end', labelDy: -12, pts: [[1960, 34.1], [1970, 56.7], [1980, 63.1], [1990, 73.7], [2000, 65.4], [2010, 63.1], [2020, 59.4], [2024, 56.8]], info: { what: '日本：1960 年 34.1% → 1990 年 73.7%（快速追赶），其后回落到 2024 年 56.8%。', formula: 'NYGDPPCAPKDJPN / NYGDPPCAPKDUSA × 100', assumption: '同上。', counter: '追赶止于低于美国的水平，符合“趋向自己的稳态”的读法，但也可能反映人口老龄化与停滞等因素；本课不归因。' } },
            { id: 'kr', label: '韩国', color: 'var(--c2)', labelAt: 'end', labelDy: 20, pts: [[1960, 5.5], [1970, 7.9], [1980, 13.3], [1990, 24.7], [2000, 36.5], [2010, 50.4], [2020, 55.8], [2024, 55.4]], info: { what: '韩国：1960 年 5.5% → 2024 年 55.4%，持续追赶。', formula: 'NYGDPPCAPKDKOR / NYGDPPCAPKDUSA × 100', assumption: '同上。', counter: '国家选择具有选择性（挑了典型案例，不是随机样本）。' } },
            { id: 'cn', label: '中国', color: 'var(--c3)', labelAt: 'end', labelDy: -8, pts: [[1960, 1.3], [1970, 1.1], [1980, 1.4], [1990, 2.3], [2000, 4.6], [2010, 10.9], [2020, 17.8], [2024, 19.6]], info: { what: '中国：1960 年 1.3% → 2024 年 19.6%；1960–80 年几乎没有追赶，其后快速上升。', formula: 'NYGDPPCAPKDCHN / NYGDPPCAPKDUSA × 100', assumption: '同上。', counter: '本课不解释追赶发生的时间与原因（制度、政策超出本课）。' } },
            { id: 'ar', label: '阿根廷', color: 'var(--c4)', labelAt: 'end', labelDy: 18, pts: [[1960, 38.9], [1970, 36.6], [1980, 33.1], [1990, 20.7], [2000, 21.9], [2010, 25.3], [2020, 19.1], [2024, 19.1]], info: { what: '阿根廷：1960 年 38.9% → 2024 年 19.1%，相对美国下降。', formula: 'NYGDPPCAPKDARG / NYGDPPCAPKDUSA × 100', assumption: '同上。', counter: '“无条件收敛”不成立的例证之一；原因需制度/政策分析，本课不下结论。' } },
            { id: 'ng', label: '尼日利亚', color: 'var(--c1)', dashed: true, labelAt: 'end', labelDy: -8, pts: [[1960, 7.7], [1970, 7.2], [1980, 7.0], [1990, 4.0], [2000, 2.9], [2010, 4.4], [2020, 3.7], [2024, 3.5]], info: { what: '尼日利亚：1960 年 7.7% → 2024 年 3.5%，相对美国下降。', formula: 'NYGDPPCAPKDNGA / NYGDPPCAPKDUSA × 100', assumption: '同上。', counter: '穷国不普遍追赶：条件收敛的核心就是“要控制 s、制度、技术等”。' } }
          ],
          caption: '来源：World Bank WDI，经 FRED 序列 NYGDPPCAPKD{DEU, JPN, USA, KOR, NGA, ARG, CHN}（Constant GDP per capita，年度，不季调；FRED 更新日 2026-07-07，日本页面核对），访问 2026-12-06。图中是该国÷美国×100 的比值（只用比值）。限制：FRED 页面写单位为 2010 美元，但数值水平更像 2015 基期——基期不一致未验证；汇率/PPP 口径未验证；WDI 会修订；国家是**选择性**挑选的典型案例，不是随机样本；该图不检验 λ 或模型，只给直觉。' },
        { type: 'table', title: '图中数据：人均 GDP ÷ 美国 ×100（%）', head: ['年', '德', '日', '美', '韩', '阿根廷', '尼日利亚', '中国'], rows: [['1960', '66.4', '34.1', '100', '5.5', '38.9', '7.7', '1.3'], ['1970', '71.6', '56.7', '100', '7.9', '36.6', '7.2', '1.1'], ['1980', '77.2', '63.1', '100', '13.3', '33.1', '7.0', '1.4'], ['1990', '75.9', '73.7', '100', '24.7', '20.7', '4.0', '2.3'], ['2000', '72.2', '65.4', '100', '36.5', '21.9', '2.9', '4.6'], ['2010', '72.9', '63.1', '100', '50.4', '25.3', '4.4', '10.9'], ['2020', '71.2', '59.4', '100', '55.8', '19.1', '3.7', '17.8'], ['2024', '65.9', '56.8', '100', '55.4', '19.1', '3.5', '19.6']], note: '来源同图。比值由 FRED CSV 计算；水平值的基期问题见图注。' },
        { type: 'chart', title: '条件收敛的逻辑（示意，不是数据）：各自趋向自己的稳态', question: '两个穷国起点相同（k=1），为什么只有一个会追上富国？曲线的斜率（增长速度）与它到自己稳态的距离是什么关系？',
          w: 760, h: 420,
          x: { min: 0, max: 100, label: '时间 t（年；示意）', digits: 0, ticks: 5 }, y: { min: 0, label: '人均产出 y（示意单位；上限随 α 自动缩放）', digits: 1, ticks: 5 },
          controls: [{ id: 'sb', label: '穷国 B 的储蓄率（≤ 富国 0.30）', min: 0.05, max: 0.3, step: 0.01, value: 0.15, digits: 2 }, { id: 'a', label: '资本份额 α', min: 0.3, max: 0.7, step: 0.05, value: 0.5, digits: 2 }],
          compute: v => { const d = 0.1, sR = 0.3, R = sim(kS(sR, d, v.a), sR, d, v.a, 100), A = sim(1, sR, d, v.a, 100), Bp = sim(1, v.sb, d, v.a, 100), yR = yS(sR, d, v.a), yB = yS(v.sb, d, v.a);
            return { series: [
              { id: 'R', label: '富国（稳态）', color: 'var(--c0)', labelAt: 'end', labelDy: -8, pts: R.map(p => [p.t, p.y]), info: { what: '示意：s=0.30、δ=0.10 的国家，起点已在自己的稳态，人均产出不再增长。', formula: 'y* = (s/δ)^{α/(1−α)}', assumption: '无技术进步（本课），所以稳态不增长。', counter: '现实中富国持续增长，需要技术进步（04.3）。' } },
              { id: 'A', label: '穷国 A（同稳态）', color: 'var(--c2)', labelAt: 'end', labelDy: 18, pts: A.map(p => [p.t, p.y]), info: { what: '示意：参数与富国相同，但起点 k=1（资本很少）。增长快，缺口缩小后放缓，最终追上富国。', formula: 'd ln y/dt = α(s·k^{α−1} − δ)', sign: '离稳态越远增长越快', assumption: '同一稳态：同 s、δ、技术。', counter: '这是“条件”满足时的追赶；若 s 或技术不同，就不是这样。' } },
              { id: 'B', label: v.sb < sR - 1e-9 ? '穷国 B（稳态更低）' : '穷国 B（同稳态，与 A 重合）', color: 'var(--c3)', labelAt: 'end', labelDy: v.sb < sR - 1e-9 ? 18 : 40, pts: Bp.map(p => [p.t, p.y]), info: { what: `示意：储蓄率 ${f1(v.sb, 2)}，稳态 y*=${f1(yB, 2)}。${v.sb < sR - 1e-9 ? '它趋向自己的稳态，不会追上富国' : '它的稳态与富国相同，最终会追上富国'}（富国 y*=${f1(yR, 2)}）。`, formula: 'y*_B = (s_B/δ)^{α/(1−α)}', sign: '趋向各自稳态', assumption: '各国共享 δ、技术与 α；仅 s 不同。', counter: '稳态差异的原因（制度、政治、地理）在本课外生。' } }
            ], readouts: [{ label: '富国 y*', value: yR, digits: 2 }, { label: '穷国 B 的 y*', value: yB, digits: 2 }, { label: '穷国 A 的 y*', value: yR, digits: 2 }],
              message: v.sb < sR - 1e-9 ? '穷国 B 趋向更低的稳态：相对富国“不追赶”，但仍然在“离自己稳态越远增长越快”意义上收敛。' : '储蓄率与富国相同时，B 的路径与 A 重合。' }; },
          caption: '示意模型（δ=0.1，富国 s=0.3；穷国 B 的 s 限定在 0.05–0.30，即稳态不高于富国；起点：富国在其稳态，穷国 k=1；离散时间；无技术进步），不对应任何真实国家。' },
        { type: 'equation', kind: 'definition', title: '条件收敛的检验形式（经验回归，不是结构方程）', lines: ['(1/T)·ln(y_{iT}/y_{i0}) = a − β·ln y_{i0} + ψ·X_i + ε_i'],
          symbols: [{ sym: 'β', meaning: '收敛系数', unit: '无量纲' }, { sym: 'X_i', meaning: '稳态决定因素控制变量（储蓄率、人口增长、技术、人力资本等）', unit: '—' }, { sym: 'ε_i', meaning: '误差', unit: '—' }],
          note: 'β>0 且显著 ⇒ 条件收敛；缺省 X_i 时若 β≈0 或为负，则无无条件收敛。该回归系数本身不是 λ 的结构估计，需要通过模型映射。' },
        { type: 'table', title: '文献中的经验评估（仅列已核实的内容）', head: ['文献', '核实到的层面', '要点'], rows: [
          ['Solow (1956) QJE 70(1):65–94；Swan (1956) Economic Record 32(2):334–361', '书目（Crossref；Solow 末页 94 未核）', '独立提出，常称 Solow–Swan 模型'],
          ['Mankiw, Romer & Weil (1992) QJE 107(2):407–437', '书目已核实；NBER 工作论文摘要', '增广索洛模型（加入人力资本）“解释了约 80% 的跨国人均收入差异”；控制人口增长与资本积累后，国家收敛速度与模型大体一致'],
          ['Barro & Sala-i-Martin (1992) JPE 100(2):223–251', '书目已核实；摘要层面', '美国各州存在明显收敛；与新古典模型定量一致需要递减报酬“很缓慢”地出现'],
          ['Abel, Mankiw, Summers & Zeckhauser (1989) REStud 56(1):1–19', '书目已核实；摘要层面', '动态效率检验：美国与其他主要 OECD 经济被判为动态有效']], note: '不上页的内容（未核实）：教科书版索洛（无人力资本）的解释份额、隐含资本份额、具体收敛速度（常见说法“约每年 2%”也未核实）；Hall–Jones、Klenow–Rodríguez-Clare 等关于跨国收入差异大部分来自生产率的文献，留给 04.3。' },
        { type: 'callout', tone: 'note', title: '综合判断（模型内的归纳）', paragraphs: ['索洛模型对**定性**预测——高储蓄与高资本对应高收入、低人口增长对应高收入、条件收敛——的经验支持较好；对**定量**预测（尤其 α=1/3 的版本）与对“持续的人均增长”无能为力。MRW 的论点之一是：α 取较大值（含人力资本的广义资本）才与较慢的经验收敛速度大体一致；这里只用到其摘要层面的结论。'] }
      ] },

    /* ============ 8. limits ============ */
    { id: 'limits', title: '模型的边界：它预言长期人均增长为零', lead: '稳态中 Δk=0，人均产出不再增长；而发达国家的人均产出一个多世纪来持续增长。这不是数据的问题，是模型的预测与现实之间的缺口，需要外生的技术进步来填补（04.3）。',
      blocks: [
        { type: 'callout', tone: 'note', title: '因果链 M6：为什么需要 04.3', paragraphs: ['稳态 Δk=0 ⇒ y 不再增长。若只靠资本积累，f′ 递减会使增长止步；因此持续增长必须有外生提高 f 的因素（技术进步 A）。04.3 加入 y=f(k, A)，稳态人均增长率等于技术增长率 g_A。本课“长期增长为零”是**模型的预测，不是事实**。'] },
        { type: 'callout', tone: 'note', title: '因果链 M5：条件收敛', paragraphs: ['国家 i 的 s_i、δ_i、技术水平不同 ⇒ 各自的 k*_i 不同；每国以 λ_i 趋向自己的 k*_i。穷国若 s 低、δ 高或技术低，稳态本来就低，不会追上富国；只有控制稳态决定因素之后，“离自己稳态越远增长越快”才是模型预测。'] },
        { type: 'table', title: '常见误解与反例', head: ['误解', '为什么错', '依据'], rows: [
          ['“储蓄越多越好”', 's>s_g 时 c* 反而下降；反过来“储蓄对增长没用”也错：s<s_g 时提高 s 使 y*、c* 都升高', '黄金律一节'],
          ['“高储蓄率 ⇒ 永久更高增长率”', '只有水平效应；转移期增长暂时更高，长期回到 0', '比较静态一节'],
          ['“稳态就是最优”', '稳态只是 Δk=0 的均衡；黄金律只最大化稳态消费，不含贴现', '黄金律一节；05.3'],
          ['“资本被毁就永久落后”/“穷国一定追上”', '关键是稳态：若只毁资本，模型预测完全恢复；若毁了制度/技术，稳态本身下降；穷国稳态若低则不追赶', '转移动态与数据两节'],
          ['“S=I 恒等式说明储蓄决定投资”', '恒等式不是因果；本课的“全部储蓄变投资”是行为/金融假设；短期投资由需求决定，长期储蓄决定投资', '搭建一节；01.1/02.1'],
          ['“收敛 = 穷国增长快于富国”', '无条件收敛在全样本中不成立（尼日利亚、阿根廷相对美国比值下降）', '数据一节'],
          ['把 α 当“资本重要性”的唯一度量', 'α 是资本的产出弹性，在竞争假设下才等于资本收入份额；垄断利润、劳动议价使份额≠弹性', '04.4']] },
        { type: 'details', summary: '展开：模型的边界与反例（定性说明，未展开文献）', blocks: [
          { type: 'text', paragraphs: [
            '(i) f 不凹时（如存在固定成本或外部性），可以有多个稳态与“贫困陷阱”；本课只作定性说明，未核实具体文献。',
            '(ii) Inada 条件失效时（如 AK 型技术：Y=AK），稳态可能不存在，增长率持续为正——内生增长，04.3 前引。',
            '(iii) 开放经济下资本可流动，k 趋向全球的 f′（06.2）；本课封闭，储蓄 = 投资。',
            '(iv) 若 s 随财富/收入变化（05.3），动态改变。',
            '(v) 常见数值错误：把半衰期当“到稳态的时间”；把 λ 与年增长率混用；用 α=1/3 的 λ=3.3% 去对比经验约 2%——二者差距是模型/测度问题，不能因此说“模型被证伪”（且该 2% 数值本课未核实）。'] }] },
        { type: 'callout', tone: 'counter', title: '模型解释不了的', paragraphs: ['(1) 长期持续的人均增长 → 04.3；(2) 为什么国家间 s、δ、技术不同（制度、政治、地理，超出本课）；(3) 增长率的短期波动与周期（02、03 系列）；(4) PWT 中 K/Y 的长期上升（日本 3.07→5.43）：只能由 n、g 或 s 的变化给出定性解释，**本课未检验**；(5) 20 世纪后期许多国家增长停滞或下滑（如尼日利亚、阿根廷）：需要制度与政策分析；(6) 技术扩散的速度。'] },
        jump('下一步与推迟内容（点击跳转）：', ['04.1', '04.3', '04.4', '05.3', '06.2'])
      ] }
  ],
  quiz: [
    { q: 'α=0.5，δ=0.1，s=0.3。稳态人均消费 c*？', answer: 2.1, tol: 0.01, why: 'k*=(0.3/0.1)²=9；y*=√9=3；c*=(1−0.3)×3=2.1。', section: 'ss', type: '计算' },
    { q: 'α=1/3，δ=0.05，s=0.2。稳态资本产出比 K/Y？', answer: 4, tol: 0.01, why: 'k*=(0.2/0.05)^{1.5}=8，y*=8^{1/3}=2，K/Y=8/2=4=s/δ。一般地稳态 K/Y=s/δ。', section: 'ss', type: '计算' },
    { q: 'α=0.5，δ=0.1，s=0.2，k₀=1。一年后 k₁ 与两年后 k₂？请填 k₂（保留 4 位小数）。', answer: 1.1998, tol: 0.001, why: 'k₁=1+0.2×1−0.1×1=1.1；k₂=1.1+0.2×√1.1−0.11=1.1+0.2098−0.11≈1.1998。', section: 'build', type: '计算' },
    { q: 'δ=0.05，α=1/3。黄金律资本 k_g（保留两位小数）？', answer: 17.21, tol: 0.02, why: 's_g=α=1/3；k_g=(α/δ)^{1/(1−α)}=(6.667)^{1.5}≈17.21。检验 f′(k_g)=(1/3)×17.21^{−2/3}≈0.05=δ。', section: 'golden', type: '计算' },
    { q: 'α=1/3，s 从 0.20 提高 10% 到 0.22。稳态 y* 变化约多少（%）？', answer: 4.88, tol: 0.05, unit: '%', why: 'y*∝s^{α/(1−α)}=s^{0.5}：1.1^{0.5}=1.0488。α=1/2 时为 1.1，即 +10%。', section: 'comp', type: '计算' },
    { q: 'α=0.5，δ=0.1。收敛速度 λ 与半衰期（年，保留一位小数）？请填半衰期。', answer: 13.9, tol: 0.1, unit: '年', why: 'λ=(1−α)δ=0.05；T½=ln2/0.05=13.86≈13.9 年；90% 缺口消除约 ln10/0.05≈46 年。', section: 'trans', type: '计算' },
    { q: '稳态国家的资本被毁 50%（α=0.5, δ=0.1, s=0.2）。以下哪项正确？', options: ['产出下降 50%，第 1 年增长为零', '产出下降约 29%（降到稳态的 70.7%），第 1 年增长约 2.05%，增长率随后递减', '产出下降约 29%，之后永久停在新水平', '产出不变，因为 α<1'], answer: 1, why: 'y₀/y*=(0.5)^{0.5}=0.707；k: 2→2.0828 使 y 增长约 2.05%，缺口缩小后增长递减；只要参数与稳态不变，路径回到原稳态。若同时丢失技术/制度，稳态降低。', section: 'trans', type: '场景' },
    { q: 'α=0.5，δ=0.1：s 由 0.2 永久提高到 0.3。以下哪项正确？', options: ['当期消费上升，长期增长率上升', '当期消费下降约 12.5%，约 7 年后追平，长期 c*=2.1，长期人均增长率仍为 0', '当期消费不变，长期 c* 不变', '当期消费下降，长期永远低于旧水平'], answer: 1, why: 'c₀=0.7×2=1.4（旧 1.6）；t=7 首次超过 1.6（1.6094）；长期 c*=2.1；只有水平效应。', section: 'trans', type: '场景' },
    { q: '在 s·f(k) 与 δk 图上，k 在 k* 左侧时，哪条线在上？k 向哪边移动？s 上升时哪条线动？', options: ['δk 在上，k 减少；折旧线移动', 's·f(k) 在上，k 增加；投资线上移，折旧线不动', 's·f(k) 在上，k 增加；折旧线下移', '两线重合，k 不变'], answer: 1, why: 'k<k*：φ(k)>δ ⇒ s·f(k)>δk ⇒ Δk>0；s 只改变投资线，δ 才改变折旧线。', section: 'ss', type: '图表阅读' },
    { q: '读数据一节：日本人均 GDP 相对美国 1960→1990 由 34.1% 升到 73.7%，其后回落到 56.8%；尼日利亚 7.7%→3.5%。能据此说“索洛模型被证实/被证伪”吗？', options: ['可以，日本证实了模型', '可以，尼日利亚证伪了模型', '不能：这些是描述性对比；尼日利亚说明无条件收敛不成立，需控制稳态决定因素（条件收敛）；日本的回落可能有其他原因，本课不归因', '不能，因为数据不可靠，完全无意义'], answer: 2, why: '条件收敛预测的是“离自己的稳态越远增长越快”，不是“穷国都追赶”；这些数据不构成对模型的干净检验。', section: 'data', type: '图表阅读' },
    { q: '为什么在 s>s_g 时降低储蓄是“帕累托改进”？', options: ['因为降低 s 会提高长期增长率', '降低 s 使当期 c 立即上升，k 随后缓慢下降，整条路径 c 都不低于新稳态值，而新稳态值高于旧稳态值，所以没有任何一代受损', '因为 s_g 总是等于 1/2', '因为折旧率下降'], answer: 1, why: '示意：s=0.7→0.5，c 由 2.1→3.5，渐降到 2.5，整条路径 ≥2.5>2.1。仅限模型内（无不确定性、无政府）。', section: 'golden', type: '概念' },
    { q: '为什么索洛模型需要技术进步才能解释长期人均增长？', options: ['因为 s 在变', '稳态 Δk=0，k*、y* 不变；边际产出递减使“仅靠资本积累”不能持续增长；长期增长率必须来自外生提高 f 的因素（技术）', '因为 δ 会降到零', '因为 N 在增长（这就是技术）'], answer: 1, why: '04.3 把技术加入 y=f(k, A)，稳态人均增长率等于技术增长率。', section: 'limits', type: '概念' },
    { q: '判断：“条件收敛意味着穷国一定增长得更快。”', options: ['对', '错：条件收敛是“控制稳态决定因素后，离自己稳态越远增长越快”；穷国若稳态更低（s 低、技术低等），不会追赶'], answer: 1, why: '数据一节：尼日利亚、阿根廷相对美国比值下降，无条件收敛不成立。', section: 'data', type: '概念' },
    { q: 'δ 由 0.10 升到 0.15（α=0.5, s=0.2）。稳态 y* 变为原来的多少倍？', answer: 0.6667, tol: 0.005, why: 'y*=s/δ（α=.5）：2→1.3333，即 2/3；k* 由 4 降到 1.7778，c* 由 1.6 降到 1.0667。', section: 'comp', type: '计算' }
  ],
  sources: [
    { label: 'FRED RGDPNADEA666NRUG（德国实际 GDP，PWT 11.0）', url: 'https://fred.stlouisfed.org/series/RGDPNADEA666NRUG', note: 'Millions of 2021 U.S. Dollars；页面与 CSV 核对于 2026-12-06；页面更新日 2026-02-04' },
    { label: 'FRED RGDPNAJPA666NRUG（日本实际 GDP，PWT 11.0）', url: 'https://fred.stlouisfed.org/series/RGDPNAJPA666NRUG', note: '页面与 CSV 核对；同上' },
    { label: 'FRED RGDPNAUSA666NRUG（美国实际 GDP，PWT 11.0）', url: 'https://fred.stlouisfed.org/series/RGDPNAUSA666NRUG', note: '部分核实：CSV 已下载（1950–2023），页面未单独核对' },
    { label: 'FRED RKNANPDEA666NRUG（德国资本存量，PWT 11.0）', url: 'https://fred.stlouisfed.org/series/RKNANPDEA666NRUG', note: '页面与 CSV 核对；德国序列统一前后的地理范围未验证' },
    { label: 'FRED RKNANPJPA666NRUG、RKNANPUSA666NRUG（日本、美国资本存量）', url: 'https://fred.stlouisfed.org/series/RKNANPJPA666NRUG', note: '部分核实：CSV 已下载，页面未单独核对；PWT 初始（1950）资本值的可靠性未核实' },
    { label: 'FRED NYGDPPCAPKDJPN 等（World Bank WDI 不变价人均 GDP；DEU、USA、KOR、NGA、ARG、CHN 同系列）', url: 'https://fred.stlouisfed.org/series/NYGDPPCAPKDJPN', note: '部分核实：JPN 页面核对（单位写 2010 美元，更新 2026-07-07），其余 CSV；单位基期与数值水平不一致，只使用相对美国的比值；汇率/PPP 口径未验证' },
    { label: 'Feenstra, Inklaar & Timmer (2015), The Next Generation of the Penn World Table, American Economic Review 105(10):3150–3182', url: 'https://doi.org/10.1257/aer.20130954', note: 'Crossref 核实（2026-12-06）' },
    { label: 'Solow (1956), A Contribution to the Theory of Economic Growth, Quarterly Journal of Economics 70(1):65–94', url: 'https://doi.org/10.2307/1884513', note: 'Crossref 核实卷期与起始页 65；末页 94 未核' },
    { label: 'Swan (1956), Economic Growth and Capital Accumulation, Economic Record 32(2):334–361', url: 'https://doi.org/10.1111/j.1475-4932.1956.tb00434.x', note: 'Crossref 核实' },
    { label: 'Abel, Mankiw, Summers & Zeckhauser (1989), Assessing Dynamic Efficiency, Review of Economic Studies 56(1):1–19', url: 'https://doi.org/10.2307/2297746', note: '书目 Crossref 核实；结论仅摘要层面（NBER w2097）；方法细节未核。' },
    { label: 'Mankiw, Romer & Weil (1992), A Contribution to the Empirics of Economic Growth, Quarterly Journal of Economics 107(2):407–437', url: 'https://doi.org/10.2307/2118477', note: '书目核实；“约 80%”来自 NBER 工作论文 w3541 摘要，QJE 正文数值未核' },
    { label: 'Barro & Sala-i-Martin (1992), Convergence, Journal of Political Economy 100(2):223–251', url: 'https://doi.org/10.1086/261816', note: '书目 Crossref 核实；结论仅摘要层面；“约 2%/年”数值未核，未使用' },
    { label: 'Davis & Weinstein (2002), Bones, Bombs, and Break Points: The Geography of Economic Activity, American Economic Review 92(5):1269–1289', url: 'https://doi.org/10.1257/000282802762024502', note: '书目核实；结论仅摘要层面（NBER w8517）；研究对象为城市人口，只作类比' }
  ],
  related: [{ id: '04.1', why: '增长事实、生产函数与资本积累的一般讨论' }, { id: '04.3', why: '技术进步：为什么长期人均增长不为零' }, { id: '04.4', why: '人口增长与要素份额' }, { id: '05.3', why: '跨期选择与修正黄金律' }, { id: '06.2', why: '开放经济下储蓄≠投资' }]
});
})();
