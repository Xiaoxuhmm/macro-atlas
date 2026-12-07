/* Lesson 03.2 — The Phillips curve. Source of truth: docs/lessons/03.2-knowledge.md */
(function () {
/* 跳转到其它课程的按钮（正文里提到“留给某课”处使用） */
const LESSON_TITLES = { '02.2': '货币与政策利率', '03.1': '劳动力市场', '03.3': '预期与供给冲击', '03.4': 'IS-LM-PC 模型', '07.1': '规则与可信度', '07.3': '货币政策的局限' };
const jump = (prefix, ids) => ({ type: 'custom', render(w, K) {
  const row = K.h('div', 'links', null, w);
  K.h('span', 'muted small', prefix, row);
  ids.forEach(id => { const b = K.h('button', 'link', `→ ${id} ${LESSON_TITLES[id]}`, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
} });

/* 图 3 的标签避让：给每条曲线 / 标注点挑一个不压线、不互相重叠的位置（几何与 atlas.js 的 chart 一致）。 */
const PLACE3 = (() => {
  const W = 760, H = 440, ML = 62, MR = 22, MT = 20, MB = 52, U0 = 2, U1 = 10, V0 = -4, V1 = 12;
  const X = u => ML + (u - U0) / (U1 - U0) * (W - ML - MR), Y = v => H - MB - (v - V0) / (V1 - V0) * (H - MT - MB);
  const tw = s => { let w = 0; for (const ch of String(s)) w += /[⺀-鿿＀-￯　-〿]/.test(ch) ? 13 : 7.4; return w + 10; };
  const hit = (r, polys) => polys.some(pl => { for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; if (x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2) return true; } } return false; });
  const ov = (a, b) => !(a.x + a.w + 6 <= b.x || b.x + b.w + 6 <= a.x || a.y + a.h + 4 <= b.y || b.y + b.h + 4 <= a.y);
  const dist = (r, pl) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2; let d = 1e9; pl.forEach(p => { d = Math.min(d, Math.hypot(p[0] - cx, p[1] - cy)); }); return d; };
  const inside = r => r.x >= ML + 2 && r.x + r.w <= W - MR - 2 && r.y >= MT + 2 && r.y + r.h <= H - MB - 2;
  const rect = (px, anchor, base, label) => { const w = tw(label); return { x: anchor === 'end' ? px - w : px, y: base - 12, w, h: 16 }; };
  return function place(curves, marks, vx) {
    const polys = curves.map(c => c.pts.map(p => [X(p[0]), Y(p[1])])), placed = [{ x: X(vx) + 2, y: MT + 2, w: 36, h: 18 }];
    let bad = 0;
    marks.forEach(m => placed.push({ x: X(m.x) - 9, y: Y(m.y) - 9, w: 18, h: 18 }));
    const pick = (cands, own) => { let best = null; for (const c of cands) { const dens = polys.map(pl => pl.filter((p, i) => i % 3 === 0 || i === pl.length - 1)); const mine = own == null ? 0 : (dens.every((pl, k) => k === own || dist(c.r, pl) > dist(c.r, dens[own]) + 4) ? 0 : 4); const sc = (inside(c.r) ? 0 : 10) + (hit(c.r, polys) ? 3 : 0) + mine + placed.filter(p => ov(c.r, p)).length * 3; if (!best || sc < best.sc) best = Object.assign({ sc }, c); if (sc === 0) break; } if (best.sc > 0) bad++; placed.push(best.r); return best; };
    const so = curves.map((c, ci) => { const cands = [];
      [-9, 15, -13, 19, -18, 24, -24, 30, -30, 36, -38, 44, -46, 52, -56, 62].forEach(dy => ['end', 'start'].forEach(at => { const lp = at === 'start' ? c.pts[0] : c.pts[c.pts.length - 1], px = Math.min(W - MR - 4, Math.max(ML + 4, X(lp[0]) + (at === 'end' ? -6 : 6))); cands.push({ dy, at, r: rect(px, at, Y(lp[1]) + dy, c.label) }); }));
      const b = pick(cands, ci); return { dy: b.dy, at: b.at }; });
    const mo = marks.map(m => { const right = X(m.x) < W * 0.65, px = X(m.x) + (right ? 11 : -11);
      return pick([-14, 22, -20, 28, -28, 36, -36, 44, -46, 54, -58, 66].map(dy => ({ dy, r: rect(px, right ? 'start' : 'end', Y(m.y) + dy, m.label) }))).dy; });
    return { marks: mo, series: so, bad };
  };
})();

Atlas.register({
  id: '03.2',
  gloss: {
      E1: ['Equation E1', '式 E1', '工资设定：W = P^e·F(u, z)。'],
      E2: ['Equation E2', '式 E2', '价格设定：P = (1+μ)W。'],
      E3: ['Step E3', '推导步骤 E3', '两边除以 P^e（精确），推导菲利普斯曲线的一步。'],
      E4: ['Equation E4', '式 E4', '均衡条件：自然失业率 u_n 的决定。'],
      E5: ['Equation E5', '式 E5', '预期增强的菲利普斯曲线：π − π^e = −α(u − u_n)。'],
      E6: ['Equation E6', '式 E6', '三种预期假设：E6a 锚定，E6b 部分后顾，E6c 加速论。'],
      E6a: ['Assumption E6a', '假设 E6a', '锚定预期：π^e = π̄。'],
      E6b: ['Assumption E6b', '假设 E6b', '部分后顾：π^e = θπ_{t−1} + (1−θ)π̄。'],
      E6c: ['Assumption E6c', '假设 E6c', '加速论（θ=1）：π^e = π_{t−1}。'],
      E7: ['Equation E7', '式 E7', '奥肯定律与产出缺口形式的菲利普斯曲线。'],
      E8: ['Derivation E8', '推导 E8', '加速论下的牺牲比率。'],
      E9: ['Equation E9', '式 E9', '带供给冲击 ε 的菲利普斯曲线。'],
      E10: ['Relation E10', '关系 E10', '原始菲利普斯曲线（工资增长率与失业率的历史关系，非结构方程）。'],
      SR: ['Sacrifice Ratio', '牺牲比率', '使通胀永久下降 1 个百分点所累计损失的产出，本课记作 SR = 1/(αγ)。'],
      PC: ['Phillips Curve', '菲利普斯曲线', '通胀（或其与预期之差）与失业（或产出缺口）之间的关系。'],
      'P/P': ['P/P^e (price ratio)', '价格比 P/P^e', '实际价格水平与预期价格水平之比；减 1 即通胀意外的精确形式。']
    },
  summary: '把“工资设定 + 价格设定”两个行为方程合成菲利普斯曲线 π − π^e = −α(u − u_n)，再看预期怎样决定它的移动：1970s 为什么“菜单”失灵，反通胀要付多大代价（牺牲比率），奥肯定律怎样把失业缺口换成产出缺口，以及 2019–2024 的平坦曲线与反弹。',
  objectives: [
    '从工资设定与价格设定两个行为方程推出 π − π^e = −α(u − u_n) + ε，并指出每一步的假设与近似',
    '区分锚定 / 部分后顾 / 加速论（π^e = π_{t−1}）三种预期形式，预测 u 压在 u_n 之下时各自的通胀路径',
    '解释 1970s“通胀–失业菜单”为何失效（预期上移 + 供给冲击），并读懂 1961–85 的 (u, π) 数据',
    '用 u − u_n = −γ(Y − Y_n)/Y_n 把曲线改写成产出缺口形式，并计算牺牲比率 SR = 1/(αγ)',
    '读懂 2019–2024 的平坦曲线与 2021–23 反弹，说出相互竞争的解释，并知道哪些结论本课不下断言'
  ],
  prerequisites: ['01.3', '03.1'],
  blanchard: 'Blanchard《Macroeconomics》8e 中讲授的菲利普斯曲线主题范围（本课未查阅原文，章节号未核实，只按主题对应；符号 π, π^e, u_n, α, μ, z 沿用该风格，推导步骤是按标准教材做法自行写出）',
  sections: [
    /* ============ 1. overview ============ */
    { id: 'map', title: '整体地图：两个行为方程如何长成一条曲线', lead: '菲利普斯曲线说的是：失业低于自然失业率时，通胀会高于预期通胀。它不是一条独立的自然律，而是工资设定与价格设定的合成；而“预期”决定这条曲线会不会被推着移动。',
      blocks: [
        { type: 'text', paragraphs: [
          '先看整体图：左边是供给侧结构（工资设定 + 价格设定 → 自然失业率 u_n 与曲线本身），中间是曲线与预期、供给冲击，右边是本课用它做的事（反通胀代价、历史与近期数据、通缩）。点击任何方框或箭头读解释；方框可跳到对应章节。',
          '本课刻意不展开：预期怎样形成与去锚定、供给冲击的完整分析 → 03.3；与 IS-LM 合成并做政策分析 → 03.4；u_n 的劳动力市场微观基础 → 03.1（本课只引用 u_n = (μ+z)/α）；规则与可信度 → 07.1。'] },
        jump('刻意不展开的内容，点击跳转：', ['03.3', '03.4', '03.1', '07.1']),
        { type: 'diagram', title: '本课系统总览', question: '失业、预期、供给冲击与产出缺口各通过哪条边影响通胀？反通胀的“代价”来自图中哪里？',
          w: 780, h: 530, fontSize: 15,
          zones: [{ x: 8, y: 20, w: 262, h: 495, label: '结构与需求侧缺口' }, { x: 290, y: 20, w: 260, h: 495, label: '曲线、预期、冲击与政策' }, { x: 570, y: 20, w: 202, h: 495, label: '应用与数据' }],
          nodes: [
            { id: 'wp', x: 140, y: 85, w: 200, label: '工资设定 + 价格设定', kind: 'var', goto: 'derive', info: { what: '两个行为方程：工人按预期价格要求名义工资，且失业越高越弱势；企业在工资之上加成定价。', formula: 'W = P^e(1−αu+z)；P = (1+μ)W', assumption: '线性化；无生产率增长；μ、z 外生。', counter: '合同长期固定、内部人–外部人使工资对失业不敏感时，α 会很小。' } },
            { id: 'un', x: 140, y: 195, w: 200, label: '自然失业率 u_n', sub: '(μ+z)/α', kind: 'var', goto: 'derive', info: { what: '令 π = π^e 得到的失业率：工资设定者与价格设定者的要求相容之处。', formula: 'u_n = (μ+z)/α', sign: 'μ↑ 或 z↑ → u_n↑；α↑ → u_n↓', assumption: '模型内的定义；现实中不可观测，须估计，并会修订。', pitfall: 'u_n 不是“零失业”，也不是福利最优失业率。' } },
            { id: 'ugap', x: 140, y: 305, w: 200, label: '失业缺口 u − u_n', kind: 'var', info: { what: '实际失业率与自然失业率之差。为正表示劳动力市场偏松。', formula: 'u − u_n', counter: 'u_n 本身不可观测，缺口的符号有时都有争议。' } },
            { id: 'exp', x: 420, y: 85, w: 200, label: '预期通胀 π^e', kind: 'var', goto: 'shape', info: { what: '工资合同签订时对本期通胀的预期。本课把它当作“简单规则”：锚定、部分后顾或 π_{t−1}。', formula: 'π^e = θπ_{t−1} + (1−θ)π̄', assumption: 'θ 是示意参数，不是估计值。', counter: '预期怎样形成与何时去锚定属于 03.3。' } },
            { id: 'pc', x: 420, y: 215, w: 210, label: '菲利普斯曲线', sub: 'π−π^e = −α(u−u_n)+ε', kind: 'outcome', goto: 'shape', info: { what: '通胀对预期的偏离与失业缺口的负相关关系，外加供给冲击。', formula: 'π − π^e = −α(u − u_n) + ε', assumption: '温和通胀范围、线性近似。', counter: '高通胀、近零或负通胀处斜率可能不同。' } },
            { id: 'sup', x: 420, y: 345, w: 200, label: '供给冲击 ε', kind: 'shock', goto: 'shape', info: { what: '非需求渠道推高价格的力量：能源价格、进口价格、利润率等；可并入 μ 或 z。', formula: 'ε_t', example: '1973、1979 油价；2021–22 能源与供应链。', counter: '若预期锚定，冲击的持续性较小。' } },
            { id: 'ygap', x: 140, y: 415, w: 220, label: '产出缺口 (Y−Y_n)/Y_n', kind: 'var', goto: 'okun', info: { what: '实际产出偏离自然产出的比例。Y_n 也不可观测。', formula: '(Y − Y_n)/Y_n', counter: '劳动力参与或生产率变动时，与失业缺口的关系会漂移。' } },
            { id: 'dis', x: 676, y: 100, w: 170, label: '反通胀与牺牲比率', sub: 'SR = 1/(αγ)', kind: 'outcome', goto: 'disinf', info: { what: '使通胀永久下降 1 个百分点所累计损失的产出。', formula: 'SR = 1/(αγ)', assumption: '线性、预期完全后顾、无供给冲击、无滞后性。', counter: '预期若可信地迅速下调，实际 SR 更低；有滞后性则更高。' } },
            { id: 'hist', x: 676, y: 220, w: 170, label: '历史数据：1961–85 与 2019–24', kind: 'outcome', goto: 'history', info: { what: '1970s“菜单”失灵与 1980–83 反通胀；2019 的平坦曲线与 2021–23 的反弹。', counter: '年份少、定义与 vintage 不同，不足以识别结构斜率。' } },
            { id: 'defl', x: 676, y: 340, w: 170, label: '通缩与非线性', kind: 'outcome', goto: 'defl', info: { what: '低或负通胀处，名义工资下行刚性使曲线可能变平；π<0 还会抬高实际利率。', assumption: '名义刚性与零下界；是模型假设与争论，不是定论。', counter: '工资可降则曲线不变平。' } },
            { id: 'pol', x: 450, y: 462, w: 180, label: '紧缩性货币政策', kind: 'policy', info: { what: '央行提高政策利率使总需求下降，产出低于自然产出。本课不建模利率到需求的环节，只把它当作“让产出缺口变负”的外部推力。', formula: '政策利率↑ → Y↓ → Y − Y_n < 0', horizon: '1–3 年', assumption: '货币政策有实际效应（IS-LM → 03.4）。', counter: '财政同步扩张可抵消；预期可信地下调时，需要的缺口更小。', example: '1980–83 紧缩。' } },
            { id: 'vu', x: 676, y: 462, w: 170, label: '空缺–失业比 V/U', kind: 'var', goto: 'recent', info: { what: '职位空缺数除以失业人数，另一种度量劳动力市场松紧的指标，可取代 u 进入曲线。', formula: 'V/U = 空缺 / 失业人数', sign: 'V/U↑（偏紧）→ 工资与通胀压力↑', horizon: '数季至年', assumption: '关系的形状（线性或非线性）有争论，本课不采纳阈值。', counter: 'JOLTS 月度数据噪声大且被多次修订。', example: '2022-03 V/U = 2.04，u 仅 3.7%（§7）。' } }
          ],
          edges: [
            { id: 'wp_un', from: 'wp', to: 'un', kind: 'causal', label: 'μ+z ÷ α', info: { what: '工资压力 z 与加成 μ 共同决定自然失业率。', sign: 'μ↑、z↑ → u_n↑', horizon: '中期', assumption: '线性近似。', counter: 'z 与 μ 难区分，常被当作“供给冲击”。' } },
            { id: 'wp_pc', from: 'wp', to: 'pc', kind: 'causal', label: '合成', labelAt: 0.6, info: { what: '把工资方程代入价格方程，减去 u_n 的定义，就是曲线本身。', formula: 'π − π^e = (μ+z) − αu', assumption: '一阶近似；预期与当期通胀以同一基价衡量。', pitfall: '它是行为方程的合成，不是恒等式。' } },
            { id: 'un_ugap', from: 'un', to: 'ugap', kind: 'identity', label: '', info: { what: 'u_n 是缺口的参照点：缺口 = u − u_n（定义）。', formula: 'u − u_n', counter: '参照点不可观测，需估计。' } },
            { id: 'ugap_pc', from: 'ugap', to: 'pc', kind: 'causal', label: '−α', info: { what: '失业缺口为正（偏松）→ 通胀低于预期；为负（偏紧）→ 高于预期。', sign: '负：u↑ → π−π^e↓', horizon: '数季', assumption: 'α>0；线性。', counter: '平坦曲线下效应小；有文献提出紧时变陡（见 §7，不下阈值结论）。', example: '1960s 末 u<4% 通胀升高。' } },
            { id: 'exp_pc', from: 'exp', to: 'pc', kind: 'causal', label: '+1', bend: 14, info: { what: '预期通胀进入曲线，系数为 1：工资设定者要的是实际工资。', sign: '正，系数 1', horizon: '合同期', assumption: '无货币幻觉；无合同滞后。', counter: '预期锚定时，对“近期通胀”的系数实际小于 1。' } },
            { id: 'pc_exp', from: 'pc', to: 'exp', kind: 'feedback', label: '滞后', bend: 14, info: { what: '本期通胀 π 通过后顾预期进入下一期 π^e：加速论螺旋的反馈环。', sign: '正', horizon: '一期以上', assumption: 'θ>0（后顾）；θ=1 即加速论。', counter: '预期锚定则该链被切断。', example: '1970s 去锚定。' } },
            { id: 'sup_pc', from: 'sup', to: 'pc', kind: 'causal', label: '+ε', info: { what: '供给冲击直接推高 π−π^e，而失业不必变化。', sign: '正', horizon: '数季', example: '1973、1979 油价冲击。', counter: '冲击若被锚定的预期吸收则持续性小。' } },
            { id: 'ygap_ugap', from: 'ygap', to: 'ugap', kind: 'causal', label: '奥肯 −γ', info: { what: '产出缺口为正时失业缺口为负：奥肯定律的缺口形式。', formula: 'u − u_n = −γ(Y−Y_n)/Y_n', sign: '负', horizon: '同期', assumption: '经验规律；γ 随时期/国家变化，本课取值仅示意。', counter: '参与率、生产率变动时关系漂移；动态形式与缺口形式不等价。' } },
            { id: 'pc_dis', from: 'pc', to: 'dis', kind: 'policy', label: '代价', info: { what: '要让通胀下降，必须承受持续的失业缺口；累计代价 = 牺牲比率 × 降幅。', formula: 'Σ(u−u_n) = Δ/α', sign: '缺口 ↑ → π ↓', horizon: '1–3 年以上', assumption: '加速论预期；紧缩政策有实际效应（IS-LM → 03.4）。', counter: '可信度高、预期快速下调时代价小；失业滞后性使代价更大。', example: '1980–83。' } },
            { id: 'pc_hist', from: 'pc', to: 'hist', kind: 'causal', label: '检验', info: { what: '用 FRED 数据读曲线：1970s 短期曲线上移；2019 平坦；2021–23 反弹。', assumption: '现行 vintage；年份少。', counter: '不同时期失灵的原因不同，结论应是“斜率与预期时变”。' } },
            { id: 'pc_defl', from: 'pc', to: 'defl', kind: 'causal', label: '近零?', info: { what: '低通胀或通缩区域里，曲线是否变平、是否出现实际利率反馈。', assumption: '名义工资下行刚性；零下界。', counter: '细节在 02.2 / 07.3，本课只给机制。' } },
            { id: 'pol_ygap', from: 'pol', to: 'ygap', kind: 'policy', label: 'R12 紧缩', info: { what: '紧缩使产出低于自然产出：产出缺口变负，再经奥肯（R7）变成失业缺口为正，经曲线（R8）压低通胀。这条边是“沿曲线移动”的来源：政策只通过 u 起作用。', sign: '紧缩 → 产出缺口↓', horizon: '1–3 年', assumption: '货币政策有实际效应（03.4 展开）。', counter: '财政同步扩张抵消；预期去锚定时，曲线本身也会移动。', example: '1980–83。' } },
            { id: 'vu_pc', from: 'vu', to: 'pc', kind: 'causal', label: 'R14 V/U', labelAt: 0.72, info: { what: '用 V/U 度量松紧：V/U 越高，工资与通胀压力越大。它与失业缺口是同一类“松紧”变量的两种度量。', sign: '正：V/U↑ → π − π^e↑', horizon: '数季至年', assumption: '用 V/U 替换曲线中的 u − u_n；形状有争论。', counter: '关系可能非线性（文献提出，阈值未核实，本课不采纳）；反向的反馈（通胀影响空缺）本课不展开。' } }
          ] },
        { type: 'details', summary: '展开：关系总表（R1–R14，方向、符号、期限、例外）', blocks: [
          { type: 'table', title: '本课的 14 条有向关系', head: ['#', '从 → 到', '类型', '符号 / 期限', '假设与例外'], rows: [
            ['R1', '失业 u↑ → 工资压力 ↓', '行为（工资设定）', '− ；当期至数季', 'W = P^e F(u,z)，F 对 u 递减。例外：长期合同、内部人–外部人使工资对失业不敏感。例：2009 年后失业高企，工资增速下降但很慢。'],
            ['R2', '预期价格 P^e↑ → 名义工资 W↑', '行为', '+（系数 1）；合同期', '无货币幻觉。例外：货币幻觉或合同滞后使系数<1。例：1970s COLA 条款。'],
            ['R3', '名义工资 W↑ → 价格 P↑', '行为（价格设定）', '+ ；当期', '加成不变。例外：需求弱时压缩利润率，传导减弱。'],
            ['R4', '加成 μ↑ 或压力 z↑ → π−π^e↑，同时 u_n↑', '行为 / 均衡', '+ ；中期', '线性近似。例外：z 与 μ 难区分，常被当作“供给冲击”。例：1970s 油价冲击。'],
            ['R5', '预期 π^e↑ → π↑', '行为', '+（系数 1）；当期', '同 R2。例外：预期锚定时，对近期通胀的系数实际<1。'],
            ['R6', '上期通胀 π_{t−1} → π^e_t', '行为（预期形成）', '+ ；一期', '后顾预期。例外：锚定则无此链。例：1970s 去锚定。'],
            ['R7', '产出缺口↑ → 失业↓（奥肯）', '经验', '− ；同期', 'γ 取值仅示意：缺口形式取约 0.5（经验法则“失业缺口 1 点 ≈ 产出缺口 2 点”，未逐项验证）；动态形式（失业变化 vs 产出增长偏离）的系数是另一个量，不要混用。例外：参与率、生产率变动使关系漂移。'],
            ['R8', '失业低于 u_n → π−π^e↑ → π↑', '行为（合成 PC）', '− （u 对 π）；数季', 'α>0。例外：平坦曲线下效应小；有文献提出非线性（阈值本课不下结论）。例：1960s 末、2021–22。'],
            ['R9', 'π↑ → π^e↑（下一期）→ π↑', '反馈（预期螺旋）', '+ ；多期', '加速论。例外：锚定预期切断此链。例：1970s。'],
            ['R10', '产出缺口为负 → π↓（反通胀）', '行为', '+（缺口对 π）；多年', '需持续的 u>u_n。例外：预期快速下调（可信度）使 SR 变小。例：1980–83。'],
            ['R11', 'π↓ 至负 → 名义工资下行刚性 → 曲线变平', '行为假设', '— ；—', '名义刚性。例外：工资可降则不变平。实证细节本课未核实。'],
            ['R12', '紧缩政策 → 产出缺口↓ → u↑ → π↓', '政策（经 R7/R8）', '− ；1–3 年', '货币政策有实际效应（IS-LM → 03.4）。例外：财政同步扩张抵消。例：1980–83。'],
            ['R13', '供给冲击 ε↑ → π↑，u 不必变', '行为', '+ ；数季', '冲击直接进入曲线。例外：被锚定的预期吸收则持续性小。例：1973、1979；2021–22。'],
            ['R14', '职位空缺/失业比 V/U↑ → 工资/通胀↑', '行为 / 经验', '+ ；数季至年', '用 V/U 取代 u 度量松紧。例外：关系可能非线性（文献提出过，阈值未核实，本课不采纳）。例：2022-03 V/U=2.04。']
          ] }] },
        { type: 'details', summary: '展开：概念清单（定义、类型、恒等式 / 行为）', blocks: [
          { type: 'table', title: '本课术语', head: ['术语', '英文', '定义', '类型'], rows: [
            ['通胀率 π', 'inflation rate', 'π_t = P_t/P_{t−1} − 1 ≈ ln P_t − ln P_{t−1}；%/年', '比率；定义（恒等式）'],
            ['预期通胀 π^e', 'expected inflation', '在 t−1 期（或合同签订时）对 t 期通胀的预期；不可观测', '比率；行为（形成方式是假设）'],
            ['失业率 u', 'unemployment rate', '失业者 / 劳动力', '比率；定义'],
            ['自然失业率 u_n', 'natural rate of unemployment', 'π = π^e 时的失业率，由 μ、z、α 决定；不可观测、随时间变', '均衡条件'],
            ['加成 μ', 'markup', 'P = (1+μ)W', '比率；行为（价格设定）'],
            ['工资压力 z', 'wage-pressure variable', '失业保险、最低工资、谈判力等使工资高于市场出清的因素的综合', '指数；行为（外生）'],
            ['斜率 α', 'slope', '失业高 1 个百分点，使 π−π^e 低 α 个百分点', '无量纲；行为参数'],
            ['菲利普斯曲线', 'Phillips curve', '通胀（或工资变化）与失业/松紧度的关系', '行为 + 均衡的合成'],
            ['加速论形式', 'accelerationist PC', 'π^e = π_{t−1} 时：π_t − π_{t−1} = −α(u_t − u_n)', '行为（预期假设）'],
            ['锚定预期', 'anchored expectations', 'π^e ≈ 目标/长期值，对近期通胀不敏感', '行为'],
            ['奥肯定律', "Okun's law", '失业缺口与产出缺口的经验负相关', '经验规律'],
            ['产出缺口', 'output gap', '(Y − Y_n)/Y_n；Y_n 不可观测', '定义（但 Y_n 需估计）'],
            ['牺牲比率', 'sacrifice ratio', '使通胀永久下降 1 点所累计损失的产出（%GDP·年）或超额失业（百分点·年）', '事后统计量'],
            ['供给冲击', 'supply shock, ε', '能源、进口价格、利润率等非需求推力', '外生冲击'],
            ['空缺–失业比', 'vacancies/unemployed, V/U', '职位空缺数 / 失业人数，松紧度代理', '定义'],
            ['通缩 / 反通胀', 'deflation / disinflation', '通缩：π<0；反通胀：π 下降但仍>0', '定义'],
            ['名义工资下行刚性', 'downward nominal wage rigidity', '企业难以削减名义工资，使曲线在低/负通胀处变平', '行为假设'],
            ['NAIRU', 'non-accelerating-inflation rate of unemployment', '以“通胀不加速”定义；加速论下与 u_n 数值相同，但概念来源不同', '均衡概念；不可观测']
          ] }] }
      ] },

    /* ============ 2. derive ============ */
    { id: 'derive', title: '推导：工资设定 + 价格设定 → 菲利普斯曲线', lead: '曲线的每一个符号都来自两个行为方程。拖动滑块，看 μ、z、α 如何同时决定 u_n 与曲线的位置。',
      blocks: [
        { type: 'diagram', title: '从两个行为方程到曲线（三个视图）', question: '为什么 μ 或 z 上升，会同时抬高自然失业率 u_n，并让同样的失业率对应更高的通胀意外？',
          w: 780, h: 480, fontSize: 15,
          layers: [{ id: 'wage', label: '1 工资设定', hint: '工资设定：工人按预期价格要求名义工资，失业越高越弱势。' }, { id: 'price', label: '2 价格设定', hint: '价格设定：企业在工资之上加成。' }, { id: 'syn', label: '3 合成与反馈', hint: '合成：曲线、u_n 与预期反馈。' }],
          defaultLayer: 'wage',
          controls: [
            { id: 'a', label: '斜率 α', min: 1, max: 2, step: 0.1, value: 1.2, digits: 1, help: '滑块只取 α 1–2、μ 与 z 0–5%，使 u_n 落在 0–10% 的合理范围（α 很小或 μ、z 很大时 u_n 会高到不合理）。' },
            { id: 'mu', label: '加成 μ', min: 0, max: 5, step: 0.5, value: 3, unit: '%', digits: 1 },
            { id: 'z', label: '工资压力 z', min: 0, max: 5, step: 0.5, value: 3, unit: '%', digits: 1 },
            { id: 'u', label: '失业率 u', min: 2, max: 10, step: 0.5, value: 4, unit: '%', digits: 1 },
            { id: 'pe', label: '预期通胀 π^e', min: 0, max: 6, step: 0.5, value: 2, unit: '%', digits: 1 }
          ],
          nodes: [
            { id: 'u', x: 100, y: 60, w: 150, label: '失业率 u', sub: '', kind: 'var', layers: ['wage', 'syn'], info: { what: '失业者 / 劳动力。工资设定中的“松紧”变量。', formula: 'u', counter: '用 V/U 等度量松紧时，u 只是代理之一。' } },
            { id: 'z', x: 100, y: 150, w: 150, label: '工资压力 z', sub: '', kind: 'var', layers: ['wage', 'syn'], info: { what: '失业保险、最低工资、谈判力等使工资高于出清水平的因素的综合。', formula: 'z', assumption: '外生。', counter: '与 μ 难区分，常被当作“供给冲击”。' } },
            { id: 'mu', x: 100, y: 240, w: 150, label: '加成 μ', sub: '', kind: 'var', layers: ['price', 'syn'], info: { what: '价格相对工资（单位劳动成本）的加成。', formula: 'P = (1+μ)W', assumption: '固定加成；生产率标准化为 1。', counter: '需求弱时加成可压缩。' } },
            { id: 'pe', x: 100, y: 395, w: 150, label: '预期价格 P^e', sub: '', kind: 'var', layers: ['wage', 'price', 'syn'], info: { what: '工资合同签订时预期的本期价格水平（合成后以通胀 π^e 表示）。', formula: 'P^e', assumption: '工资设定者想要目标实际工资，故按预期价格定名义工资。', counter: '货币幻觉或合同滞后时一一对应失效。' } },
            { id: 'W', x: 340, y: 170, w: 190, label: '名义工资 W', sub: 'W = P^e(1−αu+z)', kind: 'var', layers: ['wage', 'price'], info: { what: '工资设定方程的结果：预期价格水平 × 实际工资目标。', formula: 'W = P^e·F(u,z)，F = 1 − αu + z', assumption: '线性化；仅在 u 不远离 u_n 时是近似。', counter: 'F 的形状本身是假设。' } },
            { id: 'P', x: 340, y: 330, w: 190, label: '价格水平 P', sub: 'P = (1+μ)W', kind: 'var', layers: ['price'], info: { what: '价格设定方程的结果：工资之上的固定加成。', formula: 'P = (1+μ)W', assumption: '劳动是唯一可变投入。', counter: '若有生产率增长，应以单位劳动成本表示。' } },
            { id: 'gap', x: 650, y: 250, w: 170, label: '通胀意外 π − π^e', sub: '', kind: 'outcome', layers: ['price', 'syn'], info: { what: '通胀对预期的偏离（ex post 减 ex ante）。', formula: 'π − π^e = (μ+z) − αu', sign: 'u↑ → ↓；μ↑、z↑ → ↑', assumption: '一阶近似；预期与当期通胀以同一基价衡量。', pitfall: '不是通胀本身，而是它与预期的差。' } },
            { id: 'un', x: 340, y: 330, w: 190, label: '自然失业率 u_n', sub: '', kind: 'var', layers: ['syn'], info: { what: '令 π = π^e：价格设定者与工资设定者的要求相容处。', formula: 'u_n = (μ+z)/α', sign: 'μ↑、z↑ → u_n↑；α↑ → u_n↓', counter: '不可观测；估计会修订。' } },
            { id: 'pi', x: 700, y: 395, w: 150, label: '通胀 π', sub: '', kind: 'outcome', layers: ['syn'], info: { what: '本期通胀 = 预期通胀 + 通胀意外 + 冲击。', formula: 'π = π^e − α(u − u_n) + ε', assumption: '温和通胀范围。' } },
            { id: 'eps', x: 700, y: 150, w: 150, label: '供给冲击 ε', sub: '', kind: 'shock', layers: ['syn'], info: { what: '并入 μ 或 z 的变动，或进口价格变动，直接推高通胀。', formula: 'ε_t', counter: '完整分析在 03.3。' } }
          ],
          edges: [
            { id: 'u_W', from: 'u', to: 'W', kind: 'causal', label: '−αu', layers: ['wage'], info: { what: '失业越高，工人讨价还价地位越弱，要求的实际工资越低。', sign: '负', horizon: '当期至数季', assumption: 'F 对 u 递减。', counter: '内部人–外部人使失业对工资的约束变弱。' } },
            { id: 'z_W', from: 'z', to: 'W', kind: 'causal', label: '+z', layers: ['wage'], info: { what: '工资压力越大，要求的实际工资越高。', sign: '正', counter: '压力的来源（保险、最低工资）各不相同。' } },
            { id: 'pe_W', from: 'pe', to: 'W', kind: 'causal', label: '×P^e（系数 1）', layers: ['wage'], info: { what: '工人要的是实际工资，所以名义工资随预期价格一一对应。', sign: '正，系数 1', horizon: '合同期', assumption: '无货币幻觉。', counter: '合同滞后使系数<1；例：1970s COLA 条款近似使它为 1。' } },
            { id: 'W_P', from: 'W', to: 'P', kind: 'causal', label: '×(1+μ)', layers: ['price'], info: { what: '企业按成本加成定价：工资上升传导到价格。', sign: '正', horizon: '当期', assumption: '加成不变。', counter: '加成可变（需求弱时压缩利润率）则传导减弱。' } },
            { id: 'mu_P', from: 'mu', to: 'P', kind: 'causal', label: '+μ', layers: ['price'], info: { what: '加成越高，同一工资下价格越高。', sign: '正', counter: '竞争加强会压低 μ。' } },
            { id: 'P_gap', from: 'P', to: 'gap', kind: 'causal', label: 'P/P^e −1', layers: ['price'], info: { what: '价格水平与预期价格水平之比减 1，就是通胀意外的精确形式；取一阶近似后得 π−π^e = (μ+z)−αu。', formula: '精确：P/P^e = (1+μ)(1−αu+z)；近似：≈ 1 + μ + z − αu', assumption: 'μ、αu、z 较小，忽略二阶项 μ(z−αu)。', counter: '参数大时近似误差变大（见读数“近似误差”）。' } },
            { id: 'pe_gap', from: 'pe', to: 'gap', kind: 'identity', label: '÷P^e', labelAt: 0.5, via: [[300, 440], [650, 420]], layers: ['price'], info: { what: '预期价格水平是比值 P/P^e 的分母：通胀意外 = 实际价格相对预期价格的偏离。', formula: 'P/P^e = (1+π)/(1+π^e) ≈ 1 + (π − π^e)', assumption: '以同一基价 P_{t−1} 衡量。', counter: '这是定义性的比率换算（恒等式），不是行为关系；一阶近似才得到“差”。' } },
            { id: 'u_gap', from: 'u', to: 'gap', kind: 'causal', label: '−α', layers: ['syn'], via: [[330, 60], [650, 200]], info: { what: '失业越高，通胀意外越小。', formula: '−αu', sign: '负', horizon: '数季', assumption: 'α>0。', counter: '平坦曲线下 α 小。' } },
            { id: 'z_un', from: 'z', to: 'un', kind: 'causal', label: '+z', layers: ['syn'], info: { what: '工资压力上升抬高自然失业率。', sign: '正', counter: '难与 μ 区分。' } },
            { id: 'mu_un', from: 'mu', to: 'un', kind: 'causal', label: '+μ', layers: ['syn'], info: { what: '加成上升抬高自然失业率。', sign: '正', counter: '竞争加强则反向。' } },
            { id: 'un_gap', from: 'un', to: 'gap', kind: 'causal', label: '+αu_n', layers: ['syn'], info: { what: '以 u_n 为参照：(μ+z) = αu_n，故 π−π^e = −α(u−u_n)。u_n 越高，同样的失业率对应越大的通胀意外。', formula: 'π − π^e = −α(u − u_n)', sign: '正', assumption: '均衡条件 u_n = (μ+z)/α。' } },
            { id: 'gap_pi', from: 'gap', to: 'pi', kind: 'causal', label: '+', layers: ['syn'], info: { what: '通胀 = 预期通胀 + 意外。', formula: 'π = π^e + (π − π^e)', sign: '正', counter: '这是定义性的加总，因果在前面的边。' } },
            { id: 'pe_pi', from: 'pe', to: 'pi', kind: 'causal', label: '+1', layers: ['syn'], info: { what: '预期通胀直接抬高通胀，系数 1。', sign: '正，系数 1', assumption: '同 R2。', counter: '预期锚定时，对近期通胀的反应小于 1。' } },
            { id: 'eps_pi', from: 'eps', to: 'pi', kind: 'causal', label: '+ε', via: [[762, 200], [762, 350]], layers: ['syn'], info: { what: '供给冲击直接进入曲线。', sign: '正', example: '1973、1979 油价；2021–22 能源。', counter: '被锚定预期吸收则持续性小。' } },
            { id: 'pi_pe', from: 'pi', to: 'pe', kind: 'feedback', label: '后顾预期：π_{t−1}→π^e', layers: ['syn'], via: [[700, 455], [100, 455]], info: { what: '本期通胀被下期工资设定者当作预期：加速论反馈环。', sign: '正', horizon: '一期以上', assumption: 'π^e = π_{t−1}（θ=1）。', counter: '锚定预期切断这条边。' } }
          ],
          compute: v => {
            const un = (v.mu + v.z) / v.a, gap = v.mu + v.z - v.a * v.u;
            const exact = ((1 + v.mu / 100) * (1 - v.a * v.u / 100 + v.z / 100) - 1) * 100;
            const pi = v.pe + gap;
            return {
              readouts: [{ label: '自然失业率 u_n = (μ+z)/α', value: un, unit: '%', digits: 2 }, { label: '通胀意外 π−π^e（线性式）', value: gap, unit: ' 点', digits: 2, tone: gap > 0 ? 'warn' : 'good' }, { label: '精确 P/P^e − 1', value: exact, unit: '%', digits: 3 }, { label: '近似误差', value: gap - exact, unit: ' 点', digits: 3 }, { label: '通胀 π', value: pi, unit: '%', digits: 2 }],
              nodes: { u: { sub: `u = ${v.u.toFixed(1)}%` }, z: { sub: `z = ${v.z.toFixed(1)}%` }, mu: { sub: `μ = ${v.mu.toFixed(1)}%` }, pe: { sub: `π^e = ${v.pe.toFixed(1)}%` }, un: { sub: `${un.toFixed(2)}%`, tone: v.u < un ? 'warn' : 'good' }, gap: { sub: `${gap.toFixed(2)} 点` }, pi: { sub: `${pi.toFixed(2)}%` }, eps: { sub: 'ε' } },
              edges: { u_W: { width: 1.5 + v.a * 1.2 }, u_gap: { width: 1.5 + v.a * 1.2 } },
              message: v.u < un ? `u = ${v.u.toFixed(1)}% 低于 u_n = ${un.toFixed(2)}%：通胀高于预期 ${gap.toFixed(2)} 点。` : (v.u > un ? `u 高于 u_n：通胀低于预期 ${(-gap).toFixed(2)} 点。` : 'u = u_n：π = π^e，这就是均衡点。')
            };
          } },
        { type: 'equation', kind: 'behavior', title: 'E1 工资设定', lines: ['W = P^e · F(u, z)，F(u,z) = 1 − αu + z'], symbols: [{ sym: 'W', meaning: '名义工资', unit: '货币单位' }, { sym: 'P^e', meaning: '预期价格水平', unit: '指数' }, { sym: 'u', meaning: '失业率（小数）', unit: '无量纲' }, { sym: 'z', meaning: '工资压力变量', unit: '无量纲' }, { sym: 'α', meaning: '工资对失业的敏感度', unit: '无量纲' }], note: '工人要目标实际工资，故按预期价格设名义工资（R2）；失业越高，地位越弱（R1）。线性形式仅在 u 离 u_n 不远时是近似；F 的形状本身是假设。' },
        { type: 'equation', kind: 'behavior', title: 'E2 价格设定', lines: ['P = (1 + μ) W'], symbols: [{ sym: 'μ', meaning: '加成率', unit: '无量纲' }], note: '假设劳动是唯一可变投入且劳动生产率标准化为 1；有生产率增长时，W 应换成单位劳动成本。' },
        { type: 'derivation', title: 'E3–E5：从 E1、E2 推出菲利普斯曲线', assumptions: ['线性化；μ、αu、z 较小', '预期与当期通胀以同一基价 P_{t−1} 衡量', '无生产率增长', 'μ、z 外生'],
          steps: [
            { expr: 'P = (1+μ)P^e(1 − αu + z)', why: '把 E1 代入 E2（精确）' },
            { expr: 'P/P^e = (1+μ)(1 − αu + z)', why: '两边除以 P^e（精确，E3）' },
            { expr: '(1+μ)(1 − αu + z) ≈ 1 + μ + z − αu', why: '一阶近似：忽略二阶项 μ(z − αu)' },
            { expr: 'P/P^e = (1+π)/(1+π^e) ≈ 1 + (π − π^e)', why: '同一基价 P_{t−1}' },
            { expr: 'π = π^e + (μ + z) − αu', why: '合并（行为方程的合成）' },
            { expr: '令 π = π^e：0 = (μ + z) − αu_n  ⇒  u_n = (μ + z)/α', why: '均衡条件（E4）' },
            { expr: 'π − π^e = −α(u − u_n)  (+ ε)', why: '用 (μ+z) = αu_n 替换（E5）' }
          ], result: '自然失业率由 μ、z、α 决定；曲线是围绕 u_n 的负斜率关系，斜率 α，位置由 π^e 决定。' },
        { type: 'equation', kind: 'equilibrium', title: 'E4 自然失业率', lines: ['u_n = (μ + z)/α'], note: '模型内的定义；现实中 u_n 不可观测，须估计并会修订。与 NAIRU 在加速论下数值相同，但前者来自工资/价格设定结构，后者以“通胀不加速”定义。' },
        { type: 'equation', kind: 'behavior', title: 'E5 预期增强的菲利普斯曲线', lines: ['π_t − π^e_t = −α(u_t − u_n) + ε_t'], symbols: [{ sym: 'π − π^e', meaning: '通胀意外（ex post 与 ex ante 之差）', unit: '百分点' }, { sym: 'u − u_n', meaning: '失业缺口', unit: '百分点' }, { sym: 'ε', meaning: '供给冲击（E9）', unit: '百分点' }], note: '行为方程在 u_n 定义之后的重写。仅在温和通胀范围成立；高通胀、近零通胀或通缩处斜率可能不同。' },
        { type: 'callout', tone: 'note', title: '因果链 M1：工资–价格设定 → 曲线', paragraphs: ['u 低 → 工人谈判地位强（R1）→ 要求更高名义工资 W → 企业按 (1+μ) 加成定价（R3）→ P↑ → π > π^e（E5）。反向：u 高 → W 增长慢 → π < π^e。均衡点 u = u_n，π = π^e。'] },
        { type: 'callout', tone: 'identity', title: '区分四类东西', paragraphs: ['**恒等式 / 定义**：π = P_t/P_{t−1} − 1；u − u_n；P/P^e 的比率换算。**行为假设**：E1、E2。**均衡条件**：π = π^e 给出 u_n。**经验证据**：斜率 α 多大，要看数据（§4–§7），本课任何 α 数值都是示意或粗算。'] }
      ] },

    /* ============ 3. shape ============ */
    { id: 'shape', title: '曲线的形状与移动：预期的三种形式', lead: '先记住读图规则：**只有失业率 u（需求、货币财政政策）使点沿同一条曲线移动；预期 π^e、供给冲击 ε、加成 μ 与工资压力 z 使整条曲线上下平移（u_n 也随 μ、z 移动），斜率 α 使曲线转动。**同一个失业缺口，在不同的预期假设下后果完全不同：锚定时只抬高通胀水平，后顾（加速论）时抬高通胀的变化率。',
      blocks: [
        { type: 'chart', title: '短期菲利普斯曲线：点沿线移动，还是线在移动', question: '失业压在 u_n 之下一年后，下一年的曲线在哪里？θ 取 0 / 0.5 / 1 时有何不同？哪些滑块让黄点沿线滑动，哪些让线动？',
          w: 760, h: 440,
          x: { min: 2, max: 10, label: '失业率 u (%)', digits: 0, ticks: 8 }, y: { min: -4, max: 12, label: '通胀 π (%/年)', digits: 0, ticks: 8 },
          controls: [
            { id: 'u', label: '当前失业率 u（只让点沿线移动）', min: 3, max: 9, step: 0.5, value: 4, unit: '%', digits: 1 },
            { id: 'a', label: '斜率 α（线绕 u_n 处的点转动）', min: 0.2, max: 1, step: 0.1, value: 0.5, digits: 1 },
            { id: 'un', label: '自然失业率 u_n（线左右平移，等价于上下）', min: 3, max: 8, step: 0.5, value: 5, unit: '%', digits: 1 },
            { id: 'th', label: '后顾程度 θ（0 锚定 · 0.5 部分 · 1 加速论）', min: 0, max: 1, step: 0.5, value: 1, digits: 1 },
            { id: 'pp', label: '上期通胀 π_{t−1}（线上下平移）', min: 0, max: 6, step: 0.5, value: 3, unit: '%', digits: 1 },
            { id: 'pb', label: '锚 π̄（目标/长期值）', min: 0, max: 4, step: 0.5, value: 2, unit: '%', digits: 1 },
            { id: 'eps', label: '供给冲击 ε（线上下平移）', min: -2, max: 3, step: 0.5, value: 0, unit: ' 点', digits: 1 }
          ],
          compute: v => {
            const pe = v.th * v.pp + (1 - v.th) * v.pb, pi = pe - v.a * (v.u - v.un) + v.eps;
            const peN = v.th * pi + (1 - v.th) * v.pb, piN = peN - v.a * (v.u - v.un) + v.eps;
            const mk = f => { const p = []; for (let u = 2; u <= 10.001; u += 0.25) { const y = f(u); if (y >= -4 && y <= 12) p.push([u, y]); } return p.length >= 2 ? p : [[2, Math.max(-4, Math.min(12, f(2)))], [10, Math.max(-4, Math.min(12, f(10)))]]; };
            const mode = v.th === 0 ? '锚定' : (v.th === 1 ? '加速论 π^e = π_{t−1}' : '部分后顾');
            const F = { now: u => pe - v.a * (u - v.un) + v.eps, next: u => peN - v.a * (u - v.un) + v.eps, anch: u => v.pb - v.a * (u - v.un) };
            const defs = [
              { id: 'now', short: '本期', one: '本期·蓝实线', color: 'var(--c0)', dashed: false, info: { what: `本期短期曲线（${mode}）：π^e = ${pe.toFixed(2)}%。蓝色实线。`, formula: 'π = π^e − α(u − u_n) + ε', assumption: 'π^e = θπ_{t−1} + (1−θ)π̄；θ 为示意参数。', counter: 'α、θ 的现实取值随时期变化。' } },
              { id: 'next', short: '下一期', one: '下一期·紫虚线', color: 'var(--c4)', dashed: true, info: { what: '若 u 保持不变，下一年的短期曲线（紫色虚线）：π^e 已由本期 π 更新，曲线整体上移（θ>0）。', formula: 'π^e_{t+1} = θπ_t + (1−θ)π̄', assumption: '假设 ε 持续。', counter: 'θ=0 时它与本期曲线重合：锚定下曲线不移动。' } },
              { id: 'anch', short: '锚定', one: '锚定·红虚线', color: 'var(--c3)', dashed: true, info: { what: '预期固定在锚 π̄、无冲击时的曲线（红色虚线）：u = u_n 时 π = π̄。', formula: 'π = π̄ − α(u − u_n)', assumption: '预期完全锚定（θ=0）。', counter: '这是参照线，不是预测。' } }
            ];
            const curves = [];
            defs.forEach(d => { const f = F[d.id], m = curves.find(c => Math.abs(F[c.id](2) - f(2)) < 1e-9 && Math.abs(F[c.id](10) - f(10)) < 1e-9); if (m) m.merged.push(d); else curves.push(Object.assign({ merged: [] }, d, { fn: f })); });
            curves.forEach(c => { c.pts = mk(c.fn); c.label = c.merged.length ? [c.short, ...c.merged.map(m => m.short)].join('=') + '（重合）' : c.one; });
            const cy = y => Math.max(-3.7, Math.min(11.7, y));
            const marks = [
              { id: 'natural', label: `u=u_n：π=${(pe + v.eps).toFixed(1)}`, x: v.un, y: cy(pe + v.eps), info: { what: '曲线与垂直的 u_n 交点：此处 π − π^e = ε。', formula: 'π = π^e + ε', counter: 'u_n 不可观测。' } },
              { id: 'cur', label: `现在 (${v.u.toFixed(1)}, ${pi.toFixed(2)})`, x: v.u, y: cy(pi), info: { what: '当前失业率对应的通胀：点在“本期曲线”上，只有 u 变才沿线移动。', formula: 'π = π^e − α(u − u_n) + ε', example: 'α=0.5、u_n=5、π^e=3、u=4 → π=3.5（测验 1）。' } }
            ];
            const pl = PLACE3(curves, marks, v.un);
            const series = curves.map((c, i) => ({ id: c.id, label: c.label, dashed: c.dashed, color: c.color, labelAt: pl.series[i].at, labelDy: pl.series[i].dy, pts: c.pts, info: c.merged.length ? Object.assign({}, c.info, { what: c.info.what + ' 本图中与「' + c.merged.map(m => m.one).join('」「') + '」重合，只画一条。' }) : c.info }));
            marks.forEach((m, i) => { m.dy = pl.marks[i]; });
            return {
              series, marks, _bad: pl.bad,
              vlines: [{ x: v.un, label: 'u_n' }],
              readouts: [{ label: '预期 π^e', value: pe, unit: '%', digits: 2 }, { label: '本期通胀 π', value: pi, unit: '%', digits: 2 }, { label: '下一期 π（u 不变）', value: piN, unit: '%', digits: 2, tone: piN > pi + 1e-9 ? 'warn' : '' }, { label: '失业缺口 u − u_n', value: v.u - v.un, unit: ' 点', digits: 1 }],
              message: (v.th === 0 ? '锚定（θ=0）：本期曲线与下一期曲线重合——曲线不移动，u 变只让点沿线滑动。' : '') + (v.u < v.un ? (v.th === 1 ? `加速论：u 持续低于 u_n，通胀每年上升 α·(u_n−u) = ${(v.a * (v.un - v.u)).toFixed(2)} 点，不会停；下一期曲线在本期曲线上方（预期上调 → 曲线上移）。` : (v.th === 0 ? `u 低于 u_n 只把通胀抬高到 π̄ + α(u_n−u) + ε = ${piN.toFixed(2)}%，之后不再上升。` : `部分后顾：通胀逐年上升但收敛到有限水平，不是无限加速；曲线每年上移一点。`)) : '失业不低于 u_n：本图中没有加速压力。')
            };
          },
          caption: '图例：蓝色实线 = 本期曲线；紫色虚线 = 下一期曲线（u 不变，π^e 已按本期 π 更新）；红色虚线 = 锚定基准（π^e 固定在锚 π̄）；竖虚线 = u_n；黄点 = 当前 (u, π)。若两条线重合，图中只画一条，并在线旁写出「A = B（重合）」。线被画出图框的部分被裁掉，可能出现在 ε、α 取极值时。' },
        { type: 'table', title: '读图规则：什么让点沿线动，什么让线动', head: ['变化的量', '在图上发生什么', '方向', '例'], rows: [
          ['失业率 u（来自需求变动与货币、财政政策；经奥肯，见 §6）', '**点沿同一条曲线移动**，曲线本身不动', 'u↓ → 沿线向左上，π↑；u↑ → 沿线向右下，π↓', '1960s 末 u 压到 u_n 之下；1980–83 紧缩使 u 升高'],
          ['预期通胀 π^e（π_{t−1}、π̄、θ 变）', '**整条曲线平行上移或下移**，量 = π^e 的变化（系数 1）', 'π^e↑ → 线上移', '加速论：去年 π 高 → 今年线更高'],
          ['供给冲击 ε', '整条曲线平行上移，u_n 处的位置随之抬高', 'ε↑ → 线上移（u 可以不变）', '1973、1979 油价'],
          ['加成 μ 或工资压力 z', '曲线平行上移 Δ(μ+z)，等价于 u_n 右移 Δ(μ+z)/α（曲线总是过 (u_n, π^e)）', 'μ↑、z↑ → 线上移、u_n↑', '失业保险或谈判力变化'],
          ['斜率 α', '**转动**：在 u_n 保持不变的情形下，曲线绕 (u_n, π^e+ε) 转动、u_n 处不动（若 μ+z 固定而只改 α，则 u_n=(μ+z)/α 也会移动，此时支点变成 u=0 处的截距）', 'α↑ → 更陡；α↓ → 更平', '2010s 的平坦曲线']
        ], note: '判别口诀：看同一个 u 对应的 π 有没有变。u 与 π 沿着一条线同时变 → 沿线移动；同一个 u，π 却不同了 → 曲线动了（π^e、ε、μ/z、α 之一）。联系：持续的 u<u_n 会通过 π→π^e（θ>0）在下一期把整条线推上去，所以“沿线移动”是短期，“线的移动”是它的后果。' },
        { type: 'equation', kind: 'behavior', title: 'E6 三种预期假设', lines: ['E6a 锚定：π^e = π̄  ⇒  π = π̄ − α(u − u_n)', 'E6b 部分后顾：π^e = θπ_{t−1} + (1−θ)π̄  ⇒  π = θπ_{t−1} + (1−θ)π̄ − α(u − u_n)', 'E6c 加速论（θ=1）：π^e = π_{t−1}  ⇒  π_t − π_{t−1} = −α(u_t − u_n)'], note: 'θ 是“去锚定程度”的简化参数，θ=0.5 为示意，非估计值。E6c 在 1970s 约略近似成立，但并非恒真；预期怎样形成留给 03.3。u 压在 u_n 之下：锚定下只抬高通胀水平，加速论下抬高通胀变化率。' },
        { type: 'equation', kind: 'behavior', title: 'E9 带供给冲击的形式', lines: ['π_t − π^e_t = −α(u_t − u_n) + ε_t'], note: 'ε_t 可并入 μ 或 z 的变动，或进口价格变动；上图的 ε 滑块把曲线整体上移而 u 不变（R13）。完整分析在 03.3。' },
        { type: 'table', title: '数值例（示意：α=0.5，u_n=5%，π̄=2%）', head: ['情形', '设定', '结果（对账）'], rows: [
          ['锚定 E6a', 'u = 4%：π = 2 − 0.5×(4−5)', 'π = 2.5%，u 不变则保持 2.5%，不加速'],
          ['加速论 E6c', 'π_0 = 2%，u = 4% 持续', 'π_1 = 2.5；π_2 = 3.0；π_3 = 3.5；每年 +0.5 点'],
          ['部分锚定 θ=0.5（示意）', 'π̄ = 2，π_{t−1} = 4，u = u_n', 'π^e = 0.5×4 + 0.5×2 = 3，故 π = 3；下一期 π^e = 2.5，通胀向 π̄ 衰减']
        ], note: '全部为示意数值，不是估计值。' },
        jump('预期怎样形成、何时去锚定，留给：', ['03.3']),
        { type: 'callout', tone: 'pitfall', paragraphs: ['**水平与变化率混用**：锚定下 u<u_n 抬高通胀的“水平”，加速论下 u<u_n 抬高通胀的“变化率”（E6a vs E6c）。**“曲线是永久菜单”**：错；预期调整后长期无此取舍，但短期取舍存在，且预期锚定时更久。'] },
        { type: 'callout', tone: 'counter', title: '反例', paragraphs: ['1960s 末美国 u<4% 通胀升高（顺曲线）；2019 年 u≈3.7% 而通胀≈2%（逆“陡曲线”）。同一曲线在不同年代的斜率与预期并不一样。'] }
      ] },

    /* ============ 4. history ============ */
    { id: 'history', title: '1970s：“菜单”为什么失灵', lead: '原始曲线是工资变化与失业的统计关系；把它读成可点的“菜单”，忽略了预期。把 u 压在 u_n 之下，曲线就被一层层推高。',
      blocks: [
        { type: 'text', paragraphs: [
          '**原始曲线（E10，历史关系，不是结构方程）**：Phillips (1958, Economica 25(100):283–299) 研究英国 1861–1957 年的货币工资变化率与失业率：曲线用 1861–1913 年的数据拟合（凸向原点的近似双曲线），再拿 1913 年之后的时期（1913–48、1948–57）对照。注意被解释的是**工资增长** g_w，不是价格通胀；价格通胀需再加“工资增长减生产率增长”：π ≈ g_w − g_A。',
          '**“菜单”**：Samuelson 与 Solow（1960 年 5 月，AER 50(2):177–194，“Analytical Aspects of Anti-Inflation Policy”）的 π–u 相关，常被后人读作政策可选的“菜单”（该文语气相当谨慎，“菜单”主要是后来者的读法）。**Friedman–Phelps 的批评**（Friedman 1968 年 3 月，AER 58(1):1–17，“The Role of Monetary Policy”；Phelps 1967，Economica 34(135):254–281，“Phillips Curves, Expectations of Inflation and Optimal Unemployment over Time”）：若政策持续把 u 压在 u_n 之下，工资设定者上调 π^e，短期曲线上移，换来的只有加速的通胀，没有永久更低的失业。'] },
        { type: 'chart', title: '短期曲线一层层上移（示意，θ=1）', question: '同一个 u=4%，为什么 π 每年都更高？加上供给冲击后“同样失业率、更高通胀”看起来是怎样的？',
          w: 760, h: 440,
          x: { min: 2, max: 10, label: '失业率 u (%)', digits: 0, ticks: 8 }, y: { min: 1, max: 11, label: '通胀 π (%/年)', digits: 0, ticks: 5 },
          controls: [
            { id: 'a', label: '斜率 α', min: 0.3, max: 0.8, step: 0.1, value: 0.5, digits: 1 },
            { id: 'un', label: '自然失业率 u_n', min: 4, max: 7, step: 0.5, value: 5, unit: '%', digits: 1 },
            { id: 'uT', label: '政策目标失业率 u', min: 3.5, max: 5, step: 0.5, value: 4, unit: '%', digits: 1 },
            { id: 'eps', label: '第 4 年供给冲击 ε', min: 0, max: 4, step: 0.5, value: 0, unit: ' 点', digits: 1 }
          ],
          compute: v => {
            const series = [], marks = []; let prev = 2;
            const dys = [24, 0, 0, -14];
            for (let t = 1; t <= 4; t++) {
              const e = t === 4 ? v.eps : 0, pe = prev, pi = pe - v.a * (v.uT - v.un) + e;
              const pts = []; for (let u = 2; u <= 10.001; u += 0.5) pts.push([u, pe - v.a * (u - v.un) + e]);
              series.push({ id: 'pc' + t, label: '', pts, color: `var(--c${t % 5})`, info: { what: `第 ${t} 年的短期曲线：π^e = π_{t−1} = ${pe.toFixed(2)}%${e ? `，并含供给冲击 ε = ${e}` : ''}。`, formula: 'π = π_{t−1} − α(u − u_n) + ε', assumption: '加速论（θ=1）；示意。', counter: '真实的预期不会如此机械。' } });
              marks.push({ id: 'm' + t, label: (t === 1 || t === 4) ? `t=${t}: ${pi.toFixed(2)}%` : '', x: v.uT, y: pi, dy: dys[t - 1], info: { what: `第 ${t} 年的 (u, π)：u 被压在 ${v.uT}%，通胀 ${pi.toFixed(2)}%。`, formula: 'π_t = π_{t−1} + α(u_n − u) + ε_t', example: '示意：从 π_0 = 2% 出发，u=4%、α=0.5 时依次 2.5、3.0、3.5、4.0。', counter: '若预期锚定，这条路径会停在 t=1 的水平。' } });
              prev = pi;
            }
            return { series, marks, vlines: [{ x: v.un, label: 'u_n' }],
              readouts: [{ label: 'π_1', value: marks[0].y, unit: '%', digits: 2 }, { label: 'π_3', value: marks[2].y, unit: '%', digits: 2 }, { label: 'π_4', value: marks[3].y, unit: '%', digits: 2, tone: v.eps > 0 ? 'bad' : 'warn' }],
              message: v.eps > 0 ? `第 4 年加上冲击：同样 u=${v.uT}%，通胀被抬高 ${v.eps} 点——“曲线瓦解”的错觉。冲击也可能抬高 u_n（滞胀），此图只画了垂直上移。` : '同一个失业率，每年落在更高的曲线上：沿短期曲线上行的“收益”被预期一层层吃掉。' };
          } },
        { type: 'chart', title: '真实数据：美国 1961–85 年的 (u, π)', question: '1969 与 1975 的点能用同一条曲线解释吗？1979→1983 沿着怎样的路径回落？',
          w: 760, h: 460,
          x: { min: 3, max: 10, label: '失业率 u：全年 12 个月平均 (%)', digits: 0, ticks: 7 }, y: { min: 0, max: 14, label: '通胀：CPI-U 12 月对上年 12 月 (%)', digits: 0, ticks: 7 },
          series: [
            { id: 'A', label: '', color: 'var(--c0)', pts: [[6.69, 0.67], [4.51, 1.92], [3.79, 3.36], [3.56, 4.71], [3.49, 5.90]], info: { what: '1961→1965→1966→1968→1969（仅手稿核实的年份，折线只是顺序连接，不是年份间插值）。', counter: '1961→69 近似“菜单”，但 u 长期低于当时的 u_n 且通胀逐年上行，符合加速论预测。' } },
            { id: 'B', label: '', color: 'var(--c1)', pts: [[4.98, 5.57], [4.86, 8.94], [5.64, 12.10], [8.47, 7.13]], info: { what: '1970→1973→1974→1975。同样的失业率对应远高于 1960s 的通胀；1975 年失业高通胀也高。', counter: '原因：π^e 上升 + 油价冲击 ε，不是单一原因。' } },
            { id: 'C', label: '', color: 'var(--c2)', pts: [[5.85, 13.25], [7.175, 12.35], [7.62, 8.91], [9.71, 3.83], [9.60, 3.79], [7.51, 4.04], [7.19, 3.79]], info: { what: '1979→1980→1981→1982→1983→1984→1985。1979–83 通胀由 13.25% 降到 3.79%，失业升至 9.7%。', counter: '头条 CPI 含能源与（当时的）住房自有成本计量；油价回落有助降通胀，不能全部归因于失业缺口。' } },
            { id: 'R69', label: '过 1969 的示意曲线', color: 'var(--c4)', dashed: true, labelAt: 'end', labelDy: 16, pts: [[3, 5.9 - 0.5 * (3 - 3.49)], [10, 5.9 - 0.5 * (10 - 3.49)]], info: { what: '示意参考短期曲线（不是估计）：斜率取 −0.5（§3 的示意 α），过 1969 点 (3.49, 5.90)。若 1975 也在这条曲线上，u=8.47% 时通胀应约为 5.90 − 0.5×(8.47−3.49) = 3.41%。', formula: 'π = 5.90 − 0.5(u − 3.49)', assumption: '示意：α=0.5、预期固定在 1969 的水平；不是对当年曲线的估计。', counter: '换 α 在 0.2–1.0：1975 处应为 4.90–0.92%，仍远低于实际 7.13%。' } },
            { id: 'R75', label: '过 1975 的示意曲线', color: 'var(--c3)', dashed: true, labelAt: 'end', labelDy: -16, pts: [[3, 7.13 - 0.5 * (3 - 8.47)], [10, 7.13 - 0.5 * (10 - 8.47)]], info: { what: '同样斜率 −0.5、过 1975 点 (8.47, 7.13) 的示意曲线。它与「过 1969」的曲线平行，上方多出 7.13 − 3.41 = 3.72 点：这就是 1969→1975 曲线上移的量级（示意）。', formula: 'π = 7.13 − 0.5(u − 8.47)', assumption: '示意；上移的原因是 π^e 上调与油价冲击 ε，本图无法分开。', counter: '过 1969 与 1975 两点的直线斜率为 +0.25（(7.13−5.90)/(8.47−3.49)），与负斜率的曲线矛盾：这两点不可能在同一条曲线上。' } }
          ],
          marks: [
            { id: 'y61', label: '1961', x: 6.69, y: 0.67, dy: -10, info: { what: '1961：u = 6.69%，π = 0.67%。', counter: '单个年份不能识别斜率。' } },
            { id: 'y69', label: '1969', x: 3.49, y: 5.90, dy: -12, info: { what: '1969：u = 3.49%，π = 5.90%。', example: '测验 7 的比较点之一。' } },
            { id: 'y74', label: '1974', x: 5.64, y: 12.10, dy: -10, info: { what: '1974：u = 5.64%，π = 12.10%。', counter: '油价冲击 + 预期上移。' } },
            { id: 'y75', label: '1975', x: 8.47, y: 7.13, dy: -10, info: { what: '1975：u = 8.47%，π = 7.13%。', example: '比 1969 失业高得多、通胀也更高。' } },
            { id: 'y79', label: '1979', x: 5.85, y: 13.25, dy: -10, info: { what: '1979：u = 5.85%，π = 13.25%。', counter: '1979 起为反通胀的起点。' } },
            { id: 'y83', label: '1982–83', x: 9.71, y: 3.83, dy: -12, info: { what: '1982：u = 9.71%，π = 3.83%；1983：u = 9.60%，π = 3.79%。', example: '1980–83 累计超额失业 9.474 失业百分点·年（见 §5）。' } }
          ],
          caption: '来源：FRED UNRATE（月度，季调）与 CPIAUCSL（CPI-U 全项，季调，1982–84=100）；访问日 2026-12-05，现行 vintage（含季调修订，与当年发布值不同）。u 为全年 12 个月平均，π 为 12 月对上年 12 月的变化（口径不同）。仅画手稿核实的 16 个年份；相邻点间的折线不是插值。三段颜色：蓝 1961–69、橙 1970–75、绿 1979–85。紫色与红色虚线是**示意参考曲线**（斜率 −0.5，分别过 1969 与 1975 两点），不是估计：用来判断两点是否在同一条曲线上（相距 3.72 点 = 曲线上移）。局限：头条 CPI 含能源；年份少，不足以识别斜率；预期、汇率未控制。' },
        { type: 'table', title: '图中数据（FRED，现行 vintage）', note: '1980 的 u 年均原值恰为 7.175（半值），两位小数有舍入歧义，故写三位；同理 1975 的 u 年均原值恰为 8.475，页面其他处按两位小数写作 8.47，不影响结论。', head: ['年', 'u 年均 %', 'CPI Dec–Dec %'], rows: [['1961', '6.69', '0.67'], ['1965', '4.51', '1.92'], ['1966', '3.79', '3.36'], ['1968', '3.56', '4.71'], ['1969', '3.49', '5.90'], ['1970', '4.98', '5.57'], ['1973', '4.86', '8.94'], ['1974', '5.64', '12.10'], ['1975', '8.47', '7.13'], ['1979', '5.85', '13.25'], ['1980', '7.175', '12.35'], ['1981', '7.62', '8.91'], ['1982', '9.71', '3.83'], ['1983', '9.60', '3.79'], ['1984', '7.51', '4.04'], ['1985', '7.19', '3.79']] },
        { type: 'callout', tone: 'data', paragraphs: ['**读法**：(1) 1961→1969：u 从 6.69 降到 3.49，π 从 0.7% 升到 5.9%，近似“菜单”；但通胀逐年上行，符合加速论。(2) 1974：u=5.64、π=12.1；1975：u=8.47、π=7.1；1979–80：u≈6–7、π≈12–13——同样失业率对应的通胀远高于 1960s，短期曲线上移。(3) 1969 (3.49, 5.9) 与 1975 (8.47, 7.1)：失业高得多而通胀更高，不能用同一条曲线解释：图中过 1969 的示意曲线（斜率 −0.5）在 u=8.47 处只有 3.41%，实际 7.13%，高出 3.72 点——这是**曲线上移**，不是沿线移动（沿线移动只能让 u 升高时 π 降低）。α 取 0.2–1.0 时差距为 2.2–6.2 点，符号不变（示意算术）。'] },
        { type: 'callout', tone: 'note', title: '因果链 M2：加速论螺旋（反馈，R9）', paragraphs: ['u < u_n → π_t > π_{t−1}（E6c）→ 下一期 π^e 更高 → 工资诉求更高 → π_{t+1} 更高 → 若仍 u < u_n 则继续。反方向：u > u_n → π 逐期下降（反通胀），直到 π 与 π^e 重合且 u 回到 u_n。**断点**：预期锚定使该链变弱；央行紧缩使 u 回到 u_n 切断它。'] },
        { type: 'callout', tone: 'note', title: '因果链 M3：1970s 菜单失灵', paragraphs: ['把 u 压在 u_n 之下，起初 π 沿短期曲线上升；但 π^e 随之上调，短期曲线上移，同样的 u 对应更高的 π（Friedman–Phelps）。再加 1973、1979 油价冲击（ε↑，u_n 也可能上升），出现滞胀（stagflation）：π 高且 u 高，曲线看似“瓦解”。**这是预期与冲击叠加，不是曲线消失。**'] }
      ] },

    /* ============ 5. disinflation ============ */
    { id: 'disinf', title: '反通胀与牺牲比率', lead: '通胀是“预期的惯性”：要把它降下来，必须承受一段时间的失业缺口。这笔账可以用牺牲比率算出来。',
      blocks: [
        { type: 'derivation', title: 'E8 牺牲比率（加速论下）', assumptions: ['线性；预期完全后顾（θ=1）', '无供给冲击', '缺口不改变 u_n（无滞后性）'],
          steps: [
            { expr: 'Δπ_t = −α(u_t − u_n)', why: 'E6c：每年通胀的变化' },
            { expr: 'Σ_t (u_t − u_n) = Δ/α', why: '通胀降 Δ 点所需累计超额失业（失业百分点·年）' },
            { expr: 'Σ_t (Y_n − Y)/Y_n = (1/γ)·Δ/α', why: '用奥肯 u − u_n = −γ(Y−Y_n)/Y_n 换成产出（%GDP·年）' },
            { expr: 'SR_output = (1/γ)(1/α) = 1/(αγ) = 1/κ', why: '除以通胀降幅 Δ' }
          ], result: '牺牲比率 = 1/(αγ)：曲线越平（α 小）、奥肯系数越小，反通胀越贵。若预期可信地快速下调，实际 SR 更低；若失业有滞后性，则更高。' },
        { type: 'chart', title: '反通胀路径模拟：可信度（θ）如何改变代价', question: '把通胀从 6% 降到 2%，要多少年的失业缺口？θ 变小（预期更快下调）后牺牲比率怎么变？',
          w: 760, h: 440,
          x: { min: 0, max: 10, label: '年', digits: 0, ticks: 10 }, y: { min: -4, max: 12, label: '通胀 π (%/年)', digits: 0, ticks: 8 },
          controls: [
            { id: 'a', label: '斜率 α', min: 0.2, max: 1.2, step: 0.1, value: 0.5, digits: 1 },
            { id: 'g', label: '持续的失业缺口 u − u_n', min: 0.5, max: 3, step: 0.5, value: 2, unit: ' 点', digits: 1 },
            { id: 'ga', label: '奥肯系数 γ（示意）', min: 0.3, max: 0.8, step: 0.1, value: 0.5, digits: 1 },
            { id: 'p0', label: '起始通胀 π_0', min: 5, max: 12, step: 1, value: 6, unit: '%', digits: 0 },
            { id: 'tg', label: '目标通胀（也是锚）', min: 0, max: 4, step: 1, value: 2, unit: '%', digits: 0 },
            { id: 'th', label: '后顾程度 θ（1 = 加速论）', min: 0.2, max: 1, step: 0.2, value: 1, digits: 1 }
          ],
          compute: v => {
            const sim = th => { const path = [[0, v.p0]]; let prev = v.p0, yrs = 0, stopped = false, reached = false;
              for (let t = 1; t <= 10; t++) { let gap = 0; if (!stopped && prev > v.tg + 1e-9) { gap = v.g; yrs++; } else stopped = true;
                const pi = th * prev + (1 - th) * v.tg - v.a * gap; path.push([t, pi]); prev = pi; if (gap && prev <= v.tg + 1e-9) { stopped = true; reached = true; } }
              const endPi = path[yrs][1], unemp = yrs * v.g, out = unemp / v.ga, tgtDrop = v.p0 - v.tg, minPi = Math.min(...path.map(p => p[1]));
              return { path, yrs, reached, endPi, drop: v.p0 - endPi, unemp, out, minPi, sr: tgtDrop > 1e-9 ? out / tgtDrop : NaN }; };
            const s1 = sim(1), sT = sim(v.th), series = [{ id: 'acc', label: 'θ=1 加速论', color: 'var(--c0)', labelAt: 'start', labelDy: -10, pts: s1.path, info: { what: '预期完全后顾：每年只下降 α×缺口。', formula: 'π_t = π_{t−1} − α(u−u_n)', assumption: '缺口持续到 π 降到目标；之后 u=u_n。', counter: '真实预期不会如此机械。' } }];
            if (v.th < 1) series.push({ id: 'usr', label: `θ=${v.th.toFixed(1)}`, color: 'var(--c1)', labelAt: 'end', labelDy: 22, pts: sT.path, info: { what: '预期部分锚定于目标：π^e = θπ_{t−1} + (1−θ)·目标。', formula: 'π_t = θπ_{t−1} + (1−θ)π̄ − α(u−u_n)', assumption: 'θ 为示意参数；缺口在 π 首次降到目标时停止，之后向目标收敛。', counter: 'θ→0（完全可信）时无需缺口，理论极限，现实不会。', pitfall: '为什么会下穿目标：θ<1 时 π^e 已被锚（目标）拉低，缺口还在继续压低通胀，最后一年的降幅超过所需；缺口停止后 π = θπ_{t−1} + (1−θ)·目标，从下方向目标回升。这是本模拟规则（缺口持续到 π 首次 ≤ 目标）的产物，不是对现实的预测。' } });
            const f = x => isFinite(x) ? x : NaN, endY = sT.path[sT.yrs][1], under = sT.minPi < v.tg - 0.05;
            return { series, hlines: [{ y: v.tg, label: '目标' }], marks: [{ id: 'cost', label: `累计损失 ${sT.out.toFixed(1)} %GDP·年（γ=${v.ga.toFixed(1)}）`, x: sT.yrs, y: endY, dy: endY < v.tg - 0.05 ? 26 : -14, info: { what: '缺口停止的年份（通胀首次降到目标或以下）与累计产出损失。', formula: '累计超额失业 ÷ γ', assumption: 'γ 为示意参数。', counter: '理论牺牲比率 1/(αγ) 假设恰好降到目标、无超调。' } }],
              readouts: [{ label: `缺口持续年数（θ=${v.th.toFixed(1)}）`, value: sT.yrs, unit: ' 年', digits: 0, note: sT.reached ? '' : '10 年内未降到目标：缺口太小或起点太高' }, { label: '累计超额失业', value: sT.unemp, unit: ' 点·年', digits: 1 }, { label: '累计产出损失', value: sT.out, unit: ' %GDP·年', digits: 1 }, { label: '模拟牺牲比率', value: f(sT.sr), digits: 2, note: '产出损失 ÷ 目标降幅（π_0 − 目标）；不含超调部分的“多降”' + (sT.reached ? '' : '；未达目标，此比值仅是部分结果') }, { label: '路径最低通胀', value: sT.minPi, unit: '%', digits: 2, tone: under ? 'warn' : '', note: under ? '低于目标：超调' : '' }, { label: '理论 1/(αγ)（θ=1，恰好到目标）', value: 1 / (v.a * v.ga), digits: 2 }],
              message: (v.th === 1 ? `加速论：π 每年 −${(v.a * v.g).toFixed(2)} 点；${s1.yrs} 年降 ${s1.drop.toFixed(1)} 点；累计 ${s1.unemp.toFixed(1)} 失业百分点·年，即 ${s1.out.toFixed(1)} %GDP·年。` : '预期更快下调：同样的缺口下降得更快，需要的年数与累计代价更小。') + (under ? ` 通胀会下穿目标至 ${sT.minPi.toFixed(2)}%：缺口持续到 π 首次 ≤ 目标，最后一年降幅可能超过所需${v.th < 1 ? '（θ<1 时锚已把 π^e 拉低）' : '（按整年取缺口）'}；缺口结束后 π 向目标回升。` : '') + (sT.reached ? '' : ' 10 年内未降到目标。')
            };
          } },
        { type: 'table', title: '数值例对账（示意：α=0.5，u_n=5%，γ=0.5）', head: ['步骤', '计算', '结果'], rows: [
          ['目标', 'π_0 = 6%，降到 2%，Δ = 4', ''],
          ['需要的累计超额失业', 'Δ/α = 4/0.5', '8 失业百分点·年（例：u=7% 持续 4 年，缺口 2×4）'],
          ['通胀逐年路径', 'Δπ = −0.5×2 = −1.0 / 年', '6 → 5 → 4 → 3 → 2'],
          ['累计产出损失', '8/γ = 8/0.5', '16 %GDP·年'],
          ['牺牲比率', '16/4 = 1/(αγ) = 1/0.25', 'SR = 4（κ = αγ = 0.25）']
        ], note: '全部示意；γ=0.5 不是权威估计。' },
        { type: 'chart', title: '真实案例：1979→1983 的反通胀（粗算）', question: '1980–83 累计超额失业与通胀降幅的比值是多少？它能当作结构参数吗？',
          w: 760, h: 380,
          x: { min: 1979, max: 1983, label: '年', digits: 0, ticks: 4 }, y: { min: 0, max: 15, label: '百分比 (%)；累计线单位为失业百分点·年', digits: 0, ticks: 5 },
          series: [
            { id: 'cpi', label: 'CPI Dec–Dec 通胀', color: 'var(--c0)', labelAt: 'start', labelDy: -10, pts: [[1979, 13.25], [1980, 12.35], [1981, 8.91], [1982, 3.83], [1983, 3.79]], info: { what: 'CPI-U（季调）12 月对上年 12 月变化。', counter: '油价回落、住房成本计量等也影响头条 CPI。' } },
            { id: 'u', label: 'u 年均', color: 'var(--c1)', labelAt: 'end', labelDy: -10, pts: [[1979, 5.85], [1980, 7.175], [1981, 7.617], [1982, 9.708], [1983, 9.6]], info: { what: 'UNRATE 全年 12 个月平均（1980 为 7.175，1981 为 7.617，1982 为 9.708）。', counter: '与 CBO NROU（回溯估计）相比才得到超额失业。' } },
            { id: 'nrou', label: 'CBO NROU（四季均值）', color: 'var(--c3)', dashed: true, labelAt: 'end', labelDy: 24, pts: [[1979, 6.230], [1980, 6.210], [1981, 6.175], [1982, 6.139], [1983, 6.102]], info: { what: 'FRED NROU（CBO 非周期性失业率）当年四个季度值的平均（6.23 → 6.10）：1979 为 6.230，1980 为 6.210，1981 为 6.175，1982 为 6.139，1983 为 6.102。', counter: 'NROU 是现行 CBO 回溯估计，不是当年政策者使用的 u_n；缓慢下降是估计方法的结果。' } },
            { id: 'cum', label: '累计超额失业（点·年）', color: 'var(--c2)', labelAt: 'start', labelDy: -30, pts: [[1979, 0], [1980, 0.965], [1981, 2.407], [1982, 5.976], [1983, 9.474]], info: { what: '从 1980 年起逐年累加 u − NROU：0.965、2.407、5.976、9.474（失业百分点·年）。它在 1983 年末约等于同期通胀降幅 9.468 点，故比值约 1.0。', formula: 'Σ(u − NROU)，1980–83', assumption: '1979 的 u − NROU = −0.380（失业低于 NROU）不计入累计。', counter: '累计面积是粗算：u_n 用 NROU 回溯估计，且未控制供给冲击消退与汇率。' } }
          ],
          caption: '来源：FRED UNRATE、CPIAUCSL、NROU（CBO 非周期性失业率，季度，回溯估计）；访问日 2026-12-05，现行 vintage。NROU 线是 FRED 原始季度值的年度四季均值（直接取自 CSV），不是由结果反推；绿线（累计超额失业）按下表的 u − NROU 逐年累加，其单位是失业百分点·年，与左轴 % 不同，只用于对照高度（终点约 9.5）。' },
        { type: 'table', title: '1980–83 粗算（FRED，现行 vintage）', head: ['年', 'u 年均 %', 'u − NROU（点）', 'CPI Dec–Dec %'], rows: [['1979', '5.850', '−0.380（失业低于 NROU，不计入累计）', '13.25'], ['1980', '7.175', '0.965', '12.35'], ['1981', '7.617', '1.442', '8.91'], ['1982', '9.708', '3.569', '3.83'], ['1983', '9.600', '3.498', '3.79'], ['合计 / 降幅', '', '9.474 失业百分点·年（1980–83）', '降幅 9.468 点（显示值 13.25 − 3.79 = 9.46，差在四舍五入）']], note: 'NROU 为 FRED 季度值的四季均值（1979 6.230、1980 6.210、1981 6.175、1982 6.139、1983 6.102）；u − NROU 用未舍入值计算后显示三位。' },
        { type: 'callout', tone: 'data', title: '读法与局限', paragraphs: ['9.474 / 9.468 ≈ **1.0 失业百分点·年 / 通胀点**；按 E8（Σ(u−u_n)=Δ/α）隐含 **α ≈ 1.0——只是粗算，不是结构估计**：其中混有供给冲击消退（1981 后油价回落）、预期变化、美元汇率等。若再取示意 γ=0.5，则 SR_output ≈ 2 %GDP·年 / 通胀点；这**不是**对 Volcker 反通胀成本的权威估计。',
          '局限：(a) 头条 CPI 含能源与（当时的）住房自有成本计量，把全部降幅归因于失业缺口会高估需求紧缩效应；(b) NROU 是回溯估计，当时政策者对 u_n 的看法不同；(c) Dec–Dec 与年均口径不同；(d) 预期、汇率未控制；(e) CPIAUCSL 经季调修订。'] },
        { type: 'callout', tone: 'note', title: '因果链 M4：紧缩反通胀（反向）', paragraphs: ['央行提高利率 → 总需求↓ → Y < Y_n（R12）→ u > u_n（R7）→ π↓（R10）→ 预期下调（若可信）→ 曲线下移。代价：累计产出损失 = SR × 通胀降幅。**文献提示**：Ball (1994) 的结论（国别样本 65 个 OECD 反通胀期）是反通胀越快、工资越灵活，牺牲比率越小；本课不引用他对美国的具体数值（未核实）。'] },
        jump('紧缩政策怎样通过利率影响产出（IS-LM 与曲线合成），留给：', ['03.4'])
      ] },

    /* ============ 6. okun ============ */
    { id: 'okun', title: '奥肯定律：把失业缺口改写成产出缺口', lead: '政策语言更常说“产出缺口”。把奥肯定律代入曲线，斜率就从 α 变成 κ = αγ。',
      blocks: [
        { type: 'chart', title: '失业缺口、通胀意外与产出缺口', question: '产出缺口为 −2%（衰退）时，失业缺口和通胀意外各是多少？κ 越小曲线越平意味着什么？',
          w: 740, h: 420,
          x: { min: -6, max: 6, label: '产出缺口 (Y − Y_n)/Y_n (%)', digits: 0, ticks: 6 }, y: { min: -8, max: 8, label: '百分点', digits: 0, ticks: 8 },
          controls: [
            { id: 'a', label: '斜率 α', min: 0.2, max: 1.5, step: 0.1, value: 0.5, digits: 1 },
            { id: 'ga', label: '奥肯系数 γ（示意）', min: 0.2, max: 0.8, step: 0.1, value: 0.5, digits: 1 },
            { id: 'x', label: '当前产出缺口', min: -4, max: 4, step: 0.5, value: -2, unit: '%', digits: 1 }
          ],
          compute: v => { const k = v.a * v.ga, ug = -v.ga * v.x, pg = k * v.x;
            return {
              series: [
                { id: 'ug', label: 'u − u_n = −γ·缺口', color: 'var(--c1)', labelAt: 'start', labelDy: -10, pts: [[-6, 6 * v.ga], [6, -6 * v.ga]], info: { what: '奥肯定律的缺口形式（经验规律）：产出缺口为正，失业缺口为负。', formula: 'u − u_n = −γ(Y−Y_n)/Y_n', assumption: 'γ 随时期/国家变化，此处取约 0.5 仅示意（经验法则“失业 1 点 ≈ 产出 2 点”，未逐项验证）。', counter: '动态形式（失业变化 vs 产出增长偏离）的系数是另一个量，与缺口形式的 γ 不等价，不要混用。' } },
                { id: 'pg', label: 'π − π^e = κ·缺口', color: 'var(--c0)', labelAt: 'start', labelDy: 20, pts: [[-6, -6 * k], [6, 6 * k]], info: { what: '把奥肯式代入 E5：产出缺口形式的曲线，斜率 κ = αγ。', formula: 'π − π^e = αγ(Y−Y_n)/Y_n = κ(Y−Y_n)/Y_n', assumption: 'E5 与奥肯同时成立；Y_n 不可观测。', counter: 'κ 小则“平坦曲线”：同样需求缺口只带来较小通胀变动，但反通胀的 SR 很大。' } }
              ],
              marks: [{ id: 'mu', label: `u缺口 ${ug.toFixed(2)}`, x: v.x, y: ug, dy: v.x >= 0 ? 20 : -10, info: { what: '当前产出缺口对应的失业缺口。', formula: '−γ·缺口' } }, { id: 'mp', label: `π意外 ${pg.toFixed(2)}`, x: v.x, y: pg, dy: v.x >= 0 ? -10 : 20, info: { what: '当前产出缺口对应的通胀意外。', formula: 'κ·缺口' } }],
              vlines: [{ x: 0, label: '' }],
              readouts: [{ label: '失业缺口 u − u_n', value: ug, unit: ' 点', digits: 2 }, { label: '通胀意外 π − π^e', value: pg, unit: ' 点', digits: 2 }, { label: 'κ = αγ', value: k, digits: 2 }, { label: '牺牲比率 1/κ', value: 1 / k, digits: 2 }],
              message: '产出缺口负 → 失业缺口正 → 通胀意外负：一条链，三个量。'
            }; } },
        { type: 'equation', kind: 'behavior', title: 'E7 奥肯定律与产出缺口形式', lines: ['缺口形式（经验规律）：u − u_n = −γ (Y − Y_n)/Y_n，γ > 0', '代入 E5：π − π^e = αγ (Y − Y_n)/Y_n ≡ κ (Y − Y_n)/Y_n，κ = αγ'], symbols: [{ sym: 'γ', meaning: '失业缺口 / 产出缺口（示意）', unit: '无量纲' }, { sym: 'κ', meaning: '产出缺口形式的斜率', unit: '无量纲' }], note: '(i) Y_n 是自然产出（对应 u_n 的产出），也不可观测；(ii) γ 的数值随时期/国家变化，本课取约 0.5（经验法则“失业缺口 1 点 ≈ 产出缺口 2 点”），仅作示意，具体估计未逐项核实；(iii) Blanchard 的奥肯定律更常以“失业变化 vs 产出增长偏离”的动态形式给出，其系数与缺口形式的 γ 是两个不同的量，二者不等价、不能互换使用，本课不给动态形式的数值。' },
        { type: 'callout', tone: 'note', title: '因果链 M5：需求冲击 → 通胀', paragraphs: ['需求冲击 → Y−Y_n → 经 κ 影响 π−π^e（E7）。κ 小则曲线平：同样的需求缺口只带来较小的通胀变动，但也意味着反通胀的牺牲比率 1/κ 很大。'] },
        { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['劳动力参与率或生产率变动时，奥肯关系会漂移（“无就业复苏”时期）。Y_n 与 u_n 一样不可观测，缺口估计会事后修订。'] }
      ] },

    /* ============ 7. recent ============ */
    { id: 'recent', title: '2019–2024：平坦曲线与 2021–23 的反弹', lead: '1960s 的陡曲线与 2019 的“失业 3.7%、通胀 2%”形成对照；2021–22 通胀飙升，随后在失业几乎不变时大幅回落。这是三种读法并存的现场。',
      blocks: [
        { type: 'chart', title: '真实数据：美国 2019–2024 年的 (u, π)', question: '2019 年失业 3.68%、通胀 2.32%；2022–23 失业仍在 3.6–3.7%，通胀的路径如何？',
          w: 740, h: 420,
          x: { min: 3, max: 9, label: '失业率 u：全年平均 (%)', digits: 0, ticks: 6 }, y: { min: 0, max: 9, label: '通胀：CPI Dec–Dec (%)', digits: 0, ticks: 9 },
          series: [{ id: 'p', label: '', color: 'var(--c0)', pts: [[3.68, 2.32], [8.10, 1.32], [5.35, 7.17], [3.65, 6.40], [3.625, 3.32], [4.025, 2.87]], info: { what: '2019→2020→2021→2022→2023→2024 的年度路径。', counter: '年份只有 6 个，不足以识别斜率；供给冲击、政策影响同时存在。' } }],
          marks: [
            { id: 'a19', label: '2019', x: 3.68, y: 2.32, dy: 18, info: { what: '2019：u = 3.68%，CPI Dec–Dec = 2.32%。', counter: '与 1960s 对照曲线更平（Blanchard 2016 的结论：斜率自 1980s 起下降、预期更锚定）。' } },
            { id: 'a20', label: '2020', x: 8.10, y: 1.32, dy: -10, info: { what: '2020：u = 8.10%，π = 1.32%。', counter: '疫情冲击，不是常规的需求缺口。' } },
            { id: 'a21', label: '2021', x: 5.35, y: 7.17, dy: -10, info: { what: '2021：u = 5.35%，π = 7.17%。' } },
            { id: 'a22', label: '2022', x: 3.65, y: 6.40, dy: -12, info: { what: '2022：u = 3.65%，π = 6.40%。' } },
            { id: 'a23', label: '2023', x: 3.625, y: 3.32, dy: -12, info: { what: '2023：u = 3.625%（年均原值恰为半值，写三位），π = 3.32%。', example: '失业几乎不动而通胀大降（见 §7 讨论）。' } },
            { id: 'a24', label: '2024', x: 4.025, y: 2.87, dy: 20, info: { what: '2024：u = 4.025%（年均原值恰为半值，写三位），π = 2.87%。' } }
          ],
          caption: '来源：FRED UNRATE、CPIAUCSL；访问日 2026-12-05，现行 vintage（未与 BLS 当期发布逐月核对）。u 为年均，π 为 12 月对上年 12 月的变化（SA 指数）。局限：口径不同；年份少；通胀同时受能源、供应链与政策影响。' },
        { type: 'table', title: '空缺–失业比 V/U（月度，现行 vintage）', head: ['月份', '空缺（千）', '失业人数（千）', 'V/U', 'u %'], rows: [
          ['2019-12', '6,699', '5,853', '1.14', '3.6'], ['2021-06', '10,319', '9,481', '1.09', '5.9'], ['2022-03', '12,301', '6,033', '2.04', '3.7'], ['2023-06', '9,180', '5,985', '1.53', '3.6'], ['2023-12', '8,520', '6,329', '1.35', '3.8'], ['2024-12', '7,295', '6,920', '1.05', '4.1']
        ], note: '来源：FRED JTSJOL（JOLTS 职位空缺，千人）与 UNEMPLOY（失业人数，千人），V/U = JTSJOL / UNEMPLOY（同月）；UNRATE；访问日 2026-12-05。JOLTS 始于 2000 年并被多次修订；月度点值易受抽样噪声影响；现行 vintage 与当时实时数据不同。' },
        { type: 'chart', title: '松紧度（V/U）与核心 PCE 同比：三个月份', question: '2022-03 → 2023-12：V/U 从 2.04 降到 1.35，u 只从 3.7 到 3.8，核心 PCE 同比从 5.56% 降到 3.23%。这能用 u 解释吗？',
          w: 700, h: 380,
          x: { min: 0.8, max: 2.3, label: 'V/U（空缺 ÷ 失业人数）', digits: 1, ticks: 5 }, y: { min: 2, max: 6.5, label: '核心 PCE 同比 (%)', digits: 0, ticks: 4 },
          series: [{ id: 'l', label: '', color: 'var(--c0)', pts: [[2.04, 5.56], [1.35, 3.23], [1.05, 2.90]], info: { what: '三个月份的顺序连线，不是拟合的曲线。', counter: '三个点不足以识别斜率或非线性。' } }],
          marks: [
            { id: 'm1', label: '2022-03 (u 3.7)', x: 2.04, y: 5.56, dy: -10, info: { what: '2022-03：V/U = 2.04，u = 3.7%，核心 PCE 同比 5.56%。', counter: '同月 CPI 同比超 8%；头条 9.1% 的说法未核实，本课不采用。' } },
            { id: 'm2', label: '2023-12 (u 3.8)', x: 1.35, y: 3.23, dy: -10, info: { what: '2023-12：V/U = 1.35，u = 3.8%，核心 PCE 同比 3.23%。', example: 'u 几乎不变而通胀大降，与“空缺下降、失业不升”的 Beveridge 路径相符。' } },
            { id: 'm3', label: '2024-12 (u 4.1)', x: 1.05, y: 2.90, dy: -10, info: { what: '2024-12：V/U = 1.05，u = 4.1%，核心 PCE 同比 2.90%。' } }
          ],
          caption: '来源：FRED JTSJOL、UNEMPLOY、UNRATE、PCEPILFE（核心 PCE 价格指数，同比为指数 12 个月变化 %）；访问日 2026-12-05，现行 vintage。同期其他核心 PCE 同比：2022-06 为 5.30%（该月 V/U 本课未列）。局限：JOLTS 修订；点值噪声；通胀同时受供给冲击消退影响；仅三个点。' },
        { type: 'callout', tone: 'data', title: '读法', paragraphs: ['(1) 2018–19 失业降到 3.7–3.9% 而通胀在 2% 附近：与 1960s 对比曲线显著更平——Blanchard (2016, AER P&P 106(5):31–34) 的结论是美国曲线仍存在、预期更锚定、斜率下降始于 1980s 而非危机期。(2) 2022-03 V/U = 2.04，失业率仅 3.7%，CPI 同比超 8%（SA 指数 2022-06 同比 8.98%）。(3) 2022-03 → 2023-12：V/U 2.04 → 1.35，u 3.7 → 3.8，核心 PCE 同比 5.56 → 3.23：**失业几乎不动而通胀大降**。'] },
        { type: 'text', paragraphs: [
          '**三种并存的读法（M7，不互斥，能否区分尚有争论）**：(i) 线性小斜率：需求与供给冲击叠加，工资–价格滞后传导，预期上调；(ii) 非线性：Benigno 与 Eggertsson（NBER WP 31197, 2023）提出“倒 L 形”曲线，以 V/U 度量松紧度，低于某阈值平坦、高于阈值陡峭，并称美国数据对非线性有统计显著且量化重要的支持（**阈值数值本课未核实，不采纳**）；(iii) Bernanke 与 Blanchard（NBER WP 31417, 2023；发表于 AEJ: Macroeconomics 17(3), 2025）以 V/U 作松紧度，在一个估计的“价格–工资–预期”动态模型里，认为这轮通胀的大部分来自“给定工资下的价格冲击”（shocks to prices given wages），而不是劳动力市场过热；劳动力市场偏紧到目前为止不是主因，但对工资与通胀的影响更持久（AEJ: Macroeconomics 摘要层面的概括；**具体分解比例本课未核实**）。']},
        jump('预期怎样去锚定、供给冲击的完整分析，留给：', ['03.3']),
        { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['**“曲线崩溃了 / 死了”**：1970s 与 2010s 的“失灵”原因不同（预期上移 + 供给冲击；斜率变平 + 预期锚定），2021–23 又被部分争论为“回来了”。结论应是：斜率与预期是时变的。**“用头条通胀判断曲线”**：能源/食品波动遮盖松紧度；核心或中位数通胀各有测量问题。**“零代价反通胀”**：2022–23 通胀大降而 u 几乎未升，但需区分是供给冲击消退还是曲线非线性，本课不下结论。'] }
      ] },

    /* ============ 8. defl ============ */
    { id: 'defl', title: '通缩场景：为什么曲线在近零处可能变平', lead: '需求骤降时，线性曲线预测通胀持续低于预期；若 π^e 已近零，通胀就会变负。这时名义工资下行刚性与零下界让问题复杂起来。',
      blocks: [
        { type: 'chart', title: '名义工资下行刚性使曲线在负通胀处变平（示意）', question: '失业缺口很大时，线性曲线预测的通胀与“有刚性”的曲线差多少？',
          w: 740, h: 400,
          x: { min: -2, max: 8, label: '失业缺口 u − u_n (点)', digits: 0, ticks: 5 }, y: { min: -5, max: 4, label: '通胀 π (%/年)', digits: 0, ticks: 9 },
          controls: [
            { id: 'pe', label: '预期通胀 π^e', min: 0, max: 3, step: 0.5, value: 1, unit: '%', digits: 1 },
            { id: 'a', label: '斜率 α', min: 0.2, max: 1.2, step: 0.1, value: 0.5, digits: 1 },
            { id: 'r', label: '刚性程度（π<0 区斜率压缩，示意）', min: 0, max: 0.9, step: 0.1, value: 0.7, digits: 1 }
          ],
          compute: v => { const lin = x => v.pe - v.a * x, rig = x => { const l = lin(x); return l >= 0 ? l : l * (1 - v.r); };
            const mk = f => { const p = []; for (let x = -2; x <= 8.001; x += 0.25) p.push([x, f(x)]); return p; };
            return { series: [
                { id: 'lin', label: '线性曲线', dashed: true, color: 'var(--c3)', labelAt: 'end', labelDy: 18, pts: mk(lin), info: { what: 'E5：π = π^e − α(u − u_n)。', counter: '在负通胀区可能高估通胀的下降。' } },
                { id: 'rig', label: '有下行刚性（示意）', color: 'var(--c0)', labelAt: 'start', labelDy: -10, pts: mk(rig), info: { what: '示意：通胀为负的部分，斜率被压缩。', assumption: '名义工资下行刚性是行为假设，压缩系数是我们随意设的，不是估计。', counter: '若工资可降，则不会变平。' } }],
              hlines: [{ y: 0, label: 'π = 0' }],
              marks: [{ id: 'k', label: `缺口 6：差 ${(rig(6) - lin(6)).toFixed(2)}`, x: 6, y: rig(6), dy: -30, info: { what: '失业缺口 6 点处两条曲线的差。', formula: 'π_lin − π_rig' } }],
              readouts: [{ label: '线性：π（缺口 6）', value: lin(6), unit: '%', digits: 2 }, { label: '有刚性：π（缺口 6）', value: rig(6), unit: '%', digits: 2 }],
              message: '纯示意：形状取决于假设，本课没有这条曲线的实证估计。' }; } },
        { type: 'callout', tone: 'note', title: '因果链 M6：通缩场景', paragraphs: ['需求骤降 → u 大幅 > u_n → E5 预测 π 持续低于 π^e。若 π^e 已接近零，π 可能为负；负通胀在名义利率受零下界约束时抬高实际利率 → 需求进一步下降（反馈，细节 02.2 / 07.3）。名义工资下行刚性使曲线在低通胀处变平（R11）：失业很高时通胀不会像线性模型预测那样大幅下降。实证细节本课未核实，不下结论。'] },
        jump('零下界与实际利率反馈的细节，留给：', ['02.2', '07.3']),
        { type: 'callout', tone: 'counter', title: '边界', paragraphs: ['若工资可降，则 R11 不成立、曲线不变平。名义刚性是否成立、在哪些国家与时期成立，需要实证；本课只给机制。'] }
      ] },

    /* ============ 9. pitfalls ============ */
    { id: 'pitfalls', title: '误区、反例与模型解释不了的事', lead: '把这一节当作“边界清单”：它告诉你哪里不要用曲线作过强的断言。',
      blocks: [
        { type: 'callout', tone: 'pitfall', title: '误区 1–4', paragraphs: ['**1. “曲线是通胀–失业的永久菜单”**：错；长期（预期调整后）无此取舍，短期取舍存在，锚定时更久。**2. “曲线崩溃了”**：1970s 与 2010s 原因不同；斜率与预期时变。**3. 混淆 u_n 与“零失业”或“最优失业”**：u_n 是 π=π^e 时的失业率，含摩擦与结构性失业，也不是福利最优。**4. 混淆 u_n 与 NAIRU 的估计**：加速论下数值同，但估计方法不同，两者都不可观测，估计区间宽。'] },
        { type: 'callout', tone: 'pitfall', title: '误区 5–7', paragraphs: ['**5. 把 π 的水平与变化混用**：锚定下 u<u_n 抬高水平，加速论下抬高变化率（E6a vs E6c）。**6. 工资曲线与价格曲线**：Phillips 原文是工资；价格曲线需要生产率与加成假设（E10）。**7. 用头条通胀判断曲线**：能源/食品波动遮盖松紧度；核心或中位数通胀各有测量问题。'] },
        { type: 'callout', tone: 'counter', title: '反例', paragraphs: ['1960s 末美国 u<4% 通胀升高（顺曲线）；2019 年 u≈3.7% 而通胀≈2%（逆“陡曲线”）；2022–23 通胀大降而 u 几乎未升（“零代价反通胀”尚需区分是供给冲击消退还是曲线非线性）。'] },
        { type: 'table', title: '模型解释不了的事', head: ['问题', '为什么这里不能回答', '去哪里'], rows: [
          ['预期如何形成、何时去锚定', '本课把 π^e 当作简单规则', '03.3'],
          ['非线性的结构性来源（名义刚性、V/U 阈值）及其稳定性', '文献有主张，阈值与稳健性本课未核实', '03.3 / 文献'],
          ['u_n 为何随时间变化（人口、匹配效率、政策）', '本课只引用 u_n = (μ+z)/α', '03.1'],
          ['滞后性（hysteresis）', '假设缺口不改变 u_n；若有滞后性，SR 更高', '03.1 / 03.3'],
          ['2009–2015 年失业高而通胀降得有限；全球化是否使国内松紧度不再决定国内通胀', '有争议，本课未核实，不下结论', '文献'],
          ['政策反应与完整总需求–总供给系统', '本课只到“给定产出缺口，通胀怎样变”', '03.4']
        ] },
        jump('以上各项的去处：', ['03.1', '03.3', '03.4', '07.1', '07.3'])
      ] }
  ],
  quiz: [
    { q: '一般情形（预期给定）：α=0.5，u_n=5%，π^e=3%，u=4%。求 π（%）。', answer: 3.5, tol: 0.01, unit: '%', why: 'E5：π = π^e − α(u−u_n) = 3 − 0.5×(4−5) = 3.5。', section: 'shape', type: '计算' },
    { q: '加速论，π_{t−1}=2%，α=0.5，u_n=5%，u 连续 3 年为 4%。第 3 年的 π（%）？', answer: 3.5, tol: 0.01, unit: '%', why: 'E6c：每年 +α(u_n−u)=0.5，依次 2.5、3.0、3.5。', section: 'shape', type: '计算' },
    { q: '牺牲比率：α=0.4，γ=0.5（示意）。通胀要降 3 点，累计产出损失是多少 %GDP·年？', answer: 15, tol: 0.1, unit: '%GDP·年', why: 'E8：累计超额失业 3/0.4=7.5 失业百分点·年；产出 7.5/0.5=15；SR=1/(0.4×0.5)=5（15/3）。', section: 'disinf', type: '计算' },
    { q: '自然失业率：μ=0.03，z=0.03，α=1.2（示意）。u_n 是多少（%）？', answer: 5, tol: 0.01, unit: '%', why: 'E4：u_n=(0.03+0.03)/1.2=0.05。若 z 升到 0.06，则 0.09/1.2=7.5%：μ、z↑使 u_n↑。', section: 'derive', type: '计算' },
    { q: '央行决定把 u 压到 u_n 之下 1 个百分点并保持。加速论与锚定下的通胀路径有何不同？', options: ['两者都是通胀一次性上升后保持不变', '加速论下通胀每年上升 α 点并持续加速；锚定下上升到 π̄+α 后停止', '锚定下通胀每年加速；加速论下一次性上升', '两者通胀都不变，只有失业变化'], answer: 1, why: 'E6c vs E6a：加速论抬高变化率；锚定只抬高水平。', section: 'shape', type: '情景' },
    { q: '1979 年后央行要把通胀从 12% 降到 4%，预期完全后顾，α=1。需要的累计超额失业是多少（失业百分点·年）？', answer: 8, tol: 0.01, unit: '失业百分点·年', why: 'E8：Δ/α = 8/1 = 8。若预期可信地迅速下调，所需缺口小得多，牺牲比率可低很多（理论极限为零，现实不会）。', section: 'disinf', type: '情景/计算' },
    { q: '读图（§4 数据）：1969 年 (u, π) = (3.49, 5.9)，1975 年 = (8.47, 7.1)。怎样解释？', options: ['同一条短期曲线，沿曲线向上移动', '1975 失业高得多而通胀更高，不能用同一条曲线解释：短期曲线上移（π^e 上升 + 供给冲击）', '数据错误', '曲线斜率变成正的'], answer: 1, why: 'M3：预期上调与油价冲击使曲线整体上移。', section: 'history', type: '图表阅读' },
    { q: '读表（§7）：2022-03 与 2023-12 的 u 几乎相同（3.7、3.8），核心 PCE 同比由 5.56% 降到 3.23%。单靠 u−u_n 的线性小斜率曲线能解释吗？', options: ['能：线性小斜率曲线本来就预测通胀对失业几乎不敏感，所以这一降幅已被它解释', '不能；替代解释：(a) 供给冲击消退（ε↓）；(b) 松紧度（V/U 2.04→1.35）下降而 u 变化小，可能是非线性曲线', '能，因为 α 很大', '不能；唯一的解释是预期完全去锚定'], answer: 1, why: '单靠 u−u_n 不能；两种替代并非互斥，能否区分尚有争论（§7）。', section: 'recent', type: '图表阅读' },
    { q: 'Friedman–Phelps 批评的核心是什么？', options: ['曲线斜率是正的', '把 π 与 u 的关系视为稳定菜单忽略了预期：持续使 u<u_n，工资设定者上调 π^e，曲线上移，只有 π 加速而无永久更低的失业', 'u_n 等于零', '奥肯系数不稳定'], answer: 1, why: 'M3。', section: 'history', type: '概念' },
    { q: '为什么通缩使曲线变得复杂？', options: ['因为 α 变成负的', '名义工资下行刚性使低/负通胀处曲线变平；且 π<0 在零下界下抬高实际利率，形成反馈', '因为 u_n 不存在', '因为通缩时价格设定方程不成立'], answer: 1, why: 'M6、R11；实证细节本课未核实。', section: 'defl', type: '概念' },
    { q: '判断：“u_n 就是 NAIRU 的另一个名字，因此可以直接观测。”', options: ['对', '错：加速论下数值相同，但定义来源不同，且都不可观测，只能估计'], answer: 1, why: '§1 与 §9。', section: 'pitfalls', type: '概念' },
    { q: '把曲线改写成产出缺口形式后，斜率是 κ。κ 与牺牲比率的关系是？', options: ['SR = κ', 'SR = 1/κ（κ=αγ）', 'SR = κ²', '二者无关'], answer: 1, why: 'E8：SR_output = 1/(αγ) = 1/κ。κ 小（曲线平）则反通胀更贵。', section: 'okun', type: '概念' }
  ],
  sources: [
    { label: 'FRED UNRATE（失业率，月度，季调）', url: 'https://fred.stlouisfed.org/series/UNRATE', note: '本课所有失业率；访问 2026-12-05，现行 vintage' },
    { label: 'FRED CPIAUCSL（CPI-U 全项，季调）', url: 'https://fred.stlouisfed.org/series/CPIAUCSL', note: 'Dec–Dec 通胀由本课据 CSV 计算；季调修订' },
    { label: 'FRED PCEPILFE（核心 PCE 价格指数）', url: 'https://fred.stlouisfed.org/series/PCEPILFE', note: '同比为指数 12 个月变化' },
    { label: 'FRED NROU（CBO 非周期性失业率，季度）', url: 'https://fred.stlouisfed.org/series/NROU', note: '回溯的现行 CBO 估计，不是当年政策者所用；本课用 1979–83 的四季均值（直接取自 FRED CSV）' },
    { label: 'FRED JTSJOL（JOLTS 职位空缺，千人）', url: 'https://fred.stlouisfed.org/series/JTSJOL', note: '原始统计来源为 BLS；V/U = JTSJOL / UNEMPLOY' },
    { label: 'FRED UNEMPLOY（失业人数，千人）', url: 'https://fred.stlouisfed.org/series/UNEMPLOY', note: '月度，季调' },
    { label: 'Blanchard (2016), The Phillips Curve: Back to the ’60s?, American Economic Review (Papers & Proceedings) 106(5):31–34', url: 'https://www.aeaweb.org/articles?id=10.1257/aer.p20161003', note: 'DOI 10.1257/aer.p20161003（Crossref 与 AEA 页面核对 2026-12-05）' },
    { label: 'Bernanke & Blanchard (2025), What Caused the US Pandemic-Era Inflation?, American Economic Journal: Macroeconomics 17(3):1–35', url: 'https://www.aeaweb.org/articles?id=10.1257/mac.20230195', note: 'DOI 10.1257/mac.20230195（Crossref 与 AEA 页面核对 2026-12-05）；仅采用摘要层面的结论，分解比例未核实。工作论文版：NBER WP 31417，https://www.nber.org/papers/w31417' },
    { label: 'Benigno & Eggertsson (2023), It’s Baaack…, NBER WP 31197', url: 'https://www.nber.org/papers/w31197', note: '仅采用“倒 L 形非线性曲线”这一摘要层面的主张；阈值未核实' },
    { label: 'Phillips (1958), The Relation between Unemployment and the Rate of Change of Money Wage Rates in the United Kingdom, 1861–1957, Economica 25(100):283–299', url: 'https://doi.org/10.2307/2550759', note: 'DOI 10.2307/2550759（Crossref 核对作者、标题、卷期，2026-12-05；页码末端 299 取自 EconPapers 书目）；拟合期 1861–1913 来自二手文献检索，原文数据细节未逐条核对' },
    { label: 'Samuelson & Solow (1960), Analytical Aspects of Anti-Inflation Policy, American Economic Review 50(2):177–194', url: 'https://www.jstor.org/stable/1815021', note: 'JSTOR 稳定链接 1815021；该文无 DOI。JSTOR 对自动访问返回验证页，书目（题目、作者、1960 年 5 月、50(2)、177–194）由检索结果核对，本课未读原文' },
    { label: 'Friedman (1968), The Role of Monetary Policy, American Economic Review 58(1):1–17', url: 'https://www.aeaweb.org/aer/top20/58.1.1-17.pdf', note: 'AEA 托管的原文 PDF，首页确认 Volume LVIII, March 1968, Number 1（2026-12-05）' },
    { label: 'Phelps (1967), Phillips Curves, Expectations of Inflation and Optimal Unemployment over Time, Economica 34(135):254–281', url: 'https://doi.org/10.2307/2552025', note: 'DOI 10.2307/2552025（Crossref 核对作者、标题、卷期、起始页，2026-12-05；末页 281 取自检索书目）' },
    { label: 'Ball (1994), What Determines the Sacrifice Ratio?, NBER WP 4306 / Mankiw (ed.) Monetary Policy', url: 'https://www.nber.org/papers/w4306', note: '部分核实：书目与定性结论；本课不引用对美国的具体数值' }
  ],
  related: [{ id: '03.1', why: 'u_n = (μ+z)/α 的微观基础' }, { id: '03.3', why: '预期怎样形成与去锚定、供给冲击' }, { id: '03.4', why: '与 IS-LM 合成，做政策分析' }, { id: '07.1', why: '规则与可信度' }, { id: '07.3', why: '零下界与货币政策局限' }]
});
})();
