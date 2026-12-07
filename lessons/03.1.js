/* Lesson 03.1 The labor market. Source of truth: docs/lessons/03.1-knowledge.md (data vintage 2026-12-05). */
(function () {
  const VINT = '数据 vintage：2026-12-05 取自 FRED（BLS/OECD），之后可能被修订';
  const f1 = (x, d) => Atlas.fmt(x, d == null ? 1 : d);

  /* ---------- pure model functions (verified in node against the manuscript) ---------- */
  const uStar = (s, f) => s / (s + f);                          // E3
  const wsps = (z, mu, alpha) => { const rw = 1 / (1 + mu); return { rw, un: (1 + z - rw) / alpha }; }; // E6, E7, F = 1 - alpha*u + z (illustrative)
  const bevV = (u, s, psi, a) => Math.pow(s * (1 - u) / (psi * Math.pow(u, a)), 1 / (1 - a)); // E10 (v = V/L in this toy model)

  /* ---------- helpers for inline links and colour-matched chart labels ---------- */
  const go = id => { location.hash = '#/' + id; };
  const linkRow = (items) => ({ type: 'custom', render: (w, api) => {
    const row = api.h('div', 'links', null, w);
    items.forEach(([id, text]) => { const b = api.h('button', 'link', id + ' ' + text, row); b.type = 'button'; b.onclick = () => go(id); });
  } });
  // The engine paints chart text white (CSS beats the fill attribute). This scoped style gives series end labels their line colour.
  const COLORS = { 'var(--c0)': '#7fb6ee', 'var(--c1)': '#e8b96b', 'var(--c2)': '#5fcfb8', 'var(--c3)': '#ef8a7c', 'var(--c4)': '#b99be6' };
  const colorMatch = (legend) => ({ type: 'custom', render: (w, api) => {
    if (!document.getElementById('l031-style')) {
      const st = document.createElement('style'); st.id = 'l031-style';
      st.textContent = '.l031-cm text.slabel{paint-order:stroke;stroke:#0f141b;stroke-width:3px}' + Object.keys(COLORS).map(k => `.l031-cm text.slabel[fill="${k}"]{fill:${COLORS[k]}}`).join('') + '.l031-cm text.slabel[fill="#f08bd0"]{fill:#f08bd0}.l031-cm text.slabel[fill="#b8c4d4"]{fill:#b8c4d4}';
      document.head.append(st);
    }
    const fig = w.previousElementSibling; if (fig) fig.classList.add('l031-cm');
    if (legend) {
      const row = api.h('div', 'legend', null, w);
      legend.forEach(([name, col, dash]) => { const c = COLORS[col] || col; const sp = api.h('span', 'lg', name + (dash ? '（虚线）' : ''), row); sp.style.borderLeft = '10px solid ' + c; sp.style.paddingLeft = '6px'; });
    }
  } });

  /* ---------- JOLTS data (FRED, thousands/month, SA; 2019-12 and 2020-04) ---------- */
  const J = [
    { t: '2019-12', H: 5951, S: 5771, Q: 3487, LD: 1931, O: 353, V: 6699, U: 5853 },
    { t: '2020-04', H: 4029, S: 11531, Q: 1991, LD: 9170, O: 370, V: 4606, U: 23084 }
  ];
  const wJ = x => Math.min(6, 1 + x / 1800); // capped so the arrow head stays wider than the shaft
  const kfmt = x => x.toLocaleString('en-US') + 'k';

  /* ---------- diagram: overview ---------- */
  const overview = {
    type: 'diagram', title: '劳动力市场全景：流量决定失业，WS–PS 决定中期失业率', w: 760, h: 450,
    question: '一个劳动力市场里，哪些量是存量、哪些是流量？为什么会长期存在失业，它的“中期水平”由什么决定？',
    layers: [{ id: 'flows', label: '视图一：存量、流量与匹配', hint: '就业、失业、空缺是存量；招聘、离职是流量。点击任一方框或箭头。' },
             { id: 'ws', label: '视图二：WS–PS 与自然失业率', hint: '中期（P^e=P）：WS 与 PS 的交点给出 u_n。F(u,z) 的具体形式未知，页面只用示意线性式。' }],
    nodes: [
      { id: 'N', x: 380, y: 60, w: 170, label: '不在劳动力 N', kind: 'stock', layers: ['flows'], goto: 'stocks', info: { what: '劳动年龄人口中既不就业也不在积极找工作的人：退休、学生、照顾家庭、灰心丧气者。', formula: 'N = 劳动年龄人口 − L', pitfall: '失业率下降可能只是失业者退出劳动力（进入 N），而不是找到了工作。' } },
      { id: 'E', x: 110, y: 200, w: 120, label: '就业 E', kind: 'stock', layers: ['flows'], goto: 'stocks', info: { what: '有工作的人（存量，单位：人）。', formula: 'L = E + U', example: '劳动力 L 是就业与失业两个存量之和（恒等式）。' } },
      { id: 'U', x: 380, y: 200, w: 150, label: '失业 U', kind: 'stock', layers: ['flows'], goto: 'stocks', info: { what: '无工作、过去 4 周积极找工作、可随时上岗（或等待被召回）的人。', formula: 'u = U/L = U/(E+U)', pitfall: '“没有工作”不等于“失业”：要有积极找工作的行为。' } },
      { id: 'V', x: 110, y: 370, w: 130, label: '职位空缺 V', kind: 'stock', layers: ['flows'], goto: 'jolts', info: { what: 'JOLTS 口径：月末仍空缺、30 天内可入职且雇主正积极招人的岗位（存量）。', formula: '空缺率 v = V/(E+V)', pitfall: '空缺率的分母是就业加空缺，不是劳动力 L。' } },
      { id: 'Hm', x: 380, y: 370, w: 190, label: '匹配 H = m(U,V)\n紧张度 θ=V/U', kind: 'market', layers: ['flows'], goto: 'matching', info: { what: '失业者与空缺经搜寻—匹配成为招聘（流量）。θ=V/U 越高，求职者越容易找到工作。', formula: 'H = ψ·U^a·V^(1−a)；f = H/U = ψθ^(1−a)', assumption: '柯布–道格拉斯、规模报酬不变是常见假设，不是定理。', counter: '技能或地区错配时，V 与 U 可以同时很高。' } },
      { id: 'u', x: 640, y: 200, w: 140, label: '失业率 u', kind: 'outcome', layers: ['flows', 'ws'], goto: 'stocks', info: { what: '失业者占劳动力的比例。既是流量平衡的结果，也是 WS 曲线的横轴。', formula: 'u = U/L；两态稳态 u* = s/(s+f)', assumption: '短期由总需求与流量决定；中期趋向 u_n（03.2 展开）。' } },
      { id: 'bev', x: 640, y: 370, w: 160, label: 'Beveridge 曲线\n(u, v) 平面', kind: 'outcome', layers: ['flows'], goto: 'matching', info: { what: 'u 与空缺率 v 的负相关轨迹：需求冲击沿曲线移动，匹配效率或离职率变化使曲线移动。', counter: '2021–2023 年两种变化并存，仅凭 u–v 两个变量难以分离。' } },
      { id: 'z', x: 110, y: 90, w: 150, label: '工资设定因素 z', kind: 'shock', layers: ['ws'], goto: 'wage', info: { what: '“其他一切影响工资设定的因素”的打包变量：失业救济、最低工资、就业保护、工会等。', sign: 'z↑ → WS 上移', assumption: '外生。', pitfall: 'z 是理论上的打包变量，页面里的数值都是示意。' } },
      { id: 'WS', x: 380, y: 90, w: 190, label: '工资设定 WS\nW = P^e·F(u,z)', kind: 'var', layers: ['ws'], goto: 'wage', info: { what: '工人（议价或效率工资）要求的名义工资：对预期价格 P^e 的比例，随 u 下降、随 z 上升。', formula: 'W/P^e = F(u,z)，F_u<0，F_z>0', assumption: '示意线性形式 F = 1 − αu + z（α>0），真实形式未知。' } },
      { id: 'mu', x: 110, y: 330, w: 150, label: '加成 μ', kind: 'shock', layers: ['ws'], goto: 'price', info: { what: '价格相对边际成本的加成，由商品市场竞争程度决定。', sign: '竞争减弱 → μ↑', assumption: '外生；Y=N（劳动生产率=1），劳动是唯一投入。' } },
      { id: 'PS', x: 380, y: 330, w: 190, label: '价格设定 PS\nP = (1+μ)W', kind: 'var', layers: ['ws'], goto: 'price', info: { what: '企业对工资成本加成定价；等价地，企业“愿意付”的实际工资是 1/(1+μ)。', formula: 'W/P = 1/(1+μ)', assumption: 'Y=N；补充推广：Y=AN 时 W/P = A/(1+μ)。' } },
      { id: 'un', x: 380, y: 210, w: 190, label: '自然失业率 u_n', kind: 'outcome', layers: ['ws'], goto: 'equilibrium', info: { what: 'P^e=P 时 WS 与 PS 同时成立的失业率。', formula: 'F(u_n, z) = 1/(1+μ)', pitfall: '它不是“最优失业率”，也不是政策目标；它随 z、μ 而变。' } },
      { id: 'rw', x: 640, y: 330, w: 150, label: '均衡实际工资 W/P', kind: 'outcome', layers: ['ws'], goto: 'equilibrium', info: { what: '由 PS 决定的均衡实际工资。', formula: 'W/P = 1/(1+μ)，与 z、α 无关', counter: '若 PS 不是水平线（μ 随产出内生）或生产率 A 变化，结论会变。' } },
      { id: 'ls', x: 640, y: 420, w: 150, label: '劳动份额 s_L', kind: 'outcome', layers: ['ws'], goto: 'labshare', info: { what: '劳动报酬占产出的比例。补充推论，不属于基线模型的核心。', formula: 's_L = (W/P)/A；Y=N 时 = 1/(1+μ)', counter: '真实劳动份额下降也可能来自自动化、资本深化、测量问题。' } }
    ],
    edges: [
      { id: 'e_EU', from: 'E', to: 'U', kind: 'real', label: '离职/裁员 s·E', bend: 22, layers: ['flows'], info: { what: '就业者流入失业的流量。JOLTS 中表现为裁员解雇（以及部分辞职后找工作）。', sign: '裁员↑ → U↑', horizon: '月', counter: '辞职者可能直接去另一份工作，不经过失业。' } },
      { id: 'e_UHm', from: 'U', to: 'Hm', kind: 'real', label: '求职者', layers: ['flows'], info: { what: '失业者是匹配的一方：U 越多，每月匹配数 H 越多（但每人找到的概率下降）。', sign: 'U↑ → H↑', horizon: '月', assumption: '匹配函数对 U 递增。' } },
      { id: 'e_VHm', from: 'V', to: 'Hm', kind: 'real', label: 'θ = V/U', layers: ['flows'], info: { what: '空缺是匹配的另一方：V 越多，H 越多。V/U 就是紧张度 θ。', sign: 'V↑ → H↑', horizon: '月', counter: '错配：V 与 U 同时高，H 仍低。' } },
      { id: 'e_HmE', from: 'Hm', to: 'E', kind: 'real', label: '招聘 H', layers: ['flows'], info: { what: '匹配成功的招聘进入就业；同时也是失业者的流出之一。', sign: 'H↑ → E↑、U↓', horizon: '月', counter: '招聘也包括在职者跳槽，不全来自失业者。' } },
      { id: 'e_UN', from: 'U', to: 'N', kind: 'real', label: '退出', bend: 22, layers: ['flows'], info: { what: '失业者停止找工作，变成不在劳动力。', sign: 'U↓、N↑', counter: '退出使 u 下降但没有人找到工作；这是失业率口径的陷阱。' } },
      { id: 'e_NU', from: 'N', to: 'U', kind: 'real', label: '进入', bend: 22, layers: ['flows'], info: { what: '不在劳动力者开始找工作，成为失业者。', sign: 'N↓、U↑', counter: '经济好转时进入增加，可能使 u 暂时不降反升。' } },
      { id: 'e_Uu', from: 'U', to: 'u', kind: 'identity', label: 'u = U/L', layers: ['flows'], info: { what: '失业率是失业占劳动力 L=E+U 的比例（恒等式）。', formula: 'u = U/(E+U)', sign: 'U↑ → u↑' } },
      { id: 'e_ubev', from: 'u', to: 'bev', kind: 'causal', label: 'u 为横轴', layers: ['flows'], info: { what: '以 u 为横轴、v 为纵轴画出每个月的点就得到 Beveridge 轨迹。', sign: '周期：u↓ 时 v↑（沿曲线）', horizon: '季度', assumption: '匹配效率与离职率不变。' } },
      { id: 'e_Vbev', from: 'V', to: 'bev', kind: 'causal', label: 'v = V/(E+V) 为纵轴', via: [[110, 428], [640, 428]], labelAt: 0.5, layers: ['flows'], info: { what: '空缺率作纵轴。', formula: 'v = V/(E+V)', pitfall: '分母口径影响曲线位置，用 V/L 会得到不同的图。' } },
      { id: 'e_zWS', from: 'z', to: 'WS', kind: 'causal', label: 'z↑：WS 上移', layers: ['ws'], info: { what: '救济更慷慨、议价力量更强，使给定失业率下工人要求的实际工资更高。', sign: '+', horizon: '年', assumption: 'z 外生。', counter: '救济附带强制求职、时限等条件时影响减弱。' } },
      { id: 'e_uWS', from: 'u', to: 'WS', kind: 'causal', label: 'u↑：要求↓', layers: ['ws'], info: { what: '失业率高，工人被替代的威胁更可信、失业更痛，所以要求的实际工资更低（议价）；或企业无需付高工资换努力（效率工资）。', sign: '−', horizon: '季度–年', counter: '长期失业者不进入谈判（局外人），u 对工资的压力会变弱。' } },
      { id: 'e_muPS', from: 'mu', to: 'PS', kind: 'causal', label: 'μ↑：PS 下移', layers: ['ws'], info: { what: '加成上升，同样工资下企业要价更高，所以企业愿意付的实际工资 1/(1+μ) 更低。', sign: 'W/P：−', horizon: '年', assumption: 'μ 对工资外生。', counter: '若 μ 随工资压力内生（成本推动），需另建模。' } },
      { id: 'e_WSun', from: 'WS', to: 'un', kind: 'causal', label: 'WS 成立', layers: ['ws'], info: { what: 'u_n 要求工资设定关系（行为假设）成立：它是均衡条件之一，不是恒等式。', formula: 'W/P = F(u,z)', assumption: 'P^e = P（中期）。' } },
      { id: 'e_PSun', from: 'PS', to: 'un', kind: 'causal', label: 'PS 成立', layers: ['ws'], info: { what: 'u_n 同时要求价格设定关系（行为假设）成立；WS=PS 是均衡条件，不是恒等式。', formula: 'W/P = 1/(1+μ)', assumption: '均衡条件：两条关系同时成立。' } },
      { id: 'e_unu', from: 'un', to: 'u', kind: 'feedback', label: '中期吸引', layers: ['ws'], info: { what: '当 u≠u_n 时，工资与价格的调整使 u 向 u_n 靠拢（动态细节留给 03.2）。', horizon: '中期', assumption: '03.2 的 P^e≠P 与菲利普斯曲线。' } },
      { id: 'e_PSrw', from: 'PS', to: 'rw', kind: 'causal', label: '1/(1+μ)', layers: ['ws'], info: { what: 'PS（行为假设）直接决定均衡实际工资；只有把 P=(1+μ)W 改写成 W/P=1/(1+μ) 这一步是代数恒等变形。', formula: 'W/P = 1/(1+μ)', sign: 'μ↑ → W/P↓；z↑ → 不变', assumption: '基线：水平 PS，A=1。' } },
      { id: 'e_rwls', from: 'rw', to: 'ls', kind: 'identity', label: 's_L = (W/P)/A', layers: ['ws'], info: { what: '劳动份额等于实际工资除以劳动生产率（补充推论）。', formula: 's_L = (W/P)/A', counter: '基线令 A=1；把生产率变化引入需要补充假设。' } }
    ]
  };

  /* ---------- diagram: two-state stock-flow with sliders ---------- */
  const flowDiagram = {
    type: 'diagram', title: '两态流量模型：u* = s/(s+f)', w: 720, h: 300,
    question: '失业率升高，是因为更多人失业（s↑），还是因为失业者出得更慢（f↓）？',
    caption: '示意模型：s、f 为常数、劳动力 L 固定、忽略进出劳动力。数值全部为示意，不是任何国家的估计。',
    controls: [
      { id: 's', label: '每月离职→失业概率 s', min: 0.5, max: 4, step: 0.1, value: 1.5, unit: '%/月', help: '示意值' },
      { id: 'f', label: '每月失业→就业概率 f', min: 8, max: 60, step: 1, value: 25, unit: '%/月', help: '示意值；平均失业持续约 1/f 个月' },
      { id: 'u0', label: '当前失业率 u（起点）', min: 1, max: 15, step: 0.5, value: 4, unit: '%', help: '拖动看 ΔU 的符号：u 低于 u* 时失业上升。' }
    ],
    compute: v => {
      const s = v.s / 100, f = v.f / 100, u0 = v.u0 / 100, us = uStar(s, f);
      const inflow = s * (1 - u0) * 100, outflow = f * u0 * 100, net = inflow - outflow;
      return {
        readouts: [{ label: '稳态失业率 u*', value: us * 100, unit: '%', digits: 2, tone: 'good' }, { label: '当前流入失业 s·E', value: inflow, unit: '% L/月', digits: 2 }, { label: '当前流出失业 f·U', value: outflow, unit: '% L/月', digits: 2 }, { label: '当前 ΔU（下月）', value: net, unit: '% L', digits: 2, tone: net > 0.005 ? 'warn' : '' }, { label: '平均持续 ≈ 1/f', value: 1 / f, unit: ' 个月', digits: 1 }],
        nodes: { E: { sub: `稳态 E = ${f1((1 - us) * 100)}% L` }, U: { sub: `稳态 U = ${f1(us * 100)}% L` }, us: { sub: `s/(s+f) = ${f1(us * 100, 2)}%` } },
        edges: { fin: { width: 1.5 + inflow * 3, label: `流入 ${f1(inflow, 2)}%` }, fout: { width: 1.5 + outflow * 3, label: `流出 ${f1(outflow, 2)}%` } },
        message: net > 0.005 ? '当前 u 低于 u*：流入大于流出，失业会上升，向 u* 靠拢。' : net < -0.005 ? '当前 u 高于 u*：流出大于流入，失业会下降，向 u* 靠拢。' : '当前 u 正好等于 u*：流入=流出，失业存量不变。'
      };
    },
    nodes: [
      { id: 'E', x: 130, y: 120, w: 170, label: '就业 E', sub: '示意', kind: 'stock', info: { what: '就业存量（占劳动力的比例）。', formula: 'E = L − U', assumption: 'L 固定。' } },
      { id: 'U', x: 590, y: 120, w: 170, label: '失业 U', sub: '示意', kind: 'stock', info: { what: '失业存量。变化量等于流入减流出（核算恒等式）。', formula: 'U_{t+1} − U_t = s·E_t − f·U_t' } },
      { id: 'us', x: 360, y: 245, w: 230, label: '稳态失业率 u*', sub: '示意', kind: 'outcome', info: { what: '令 ΔU=0 得到的失业率：流入等于流出时的存量。', formula: 'u* = s/(s+f)', assumption: 's、f 常数；L 固定；忽略劳动力进出。', pitfall: '它是记账稳态，不解释 s、f 为什么是这样。' } }
    ],
    edges: [
      { id: 'fin', from: 'E', to: 'U', kind: 'real', label: '流入 s·E', bend: 28, info: { what: '每月有 s 比例的就业者变成失业者。', sign: 's↑ → u*↑', horizon: '月', assumption: '常数概率。', counter: '衰退时 s 不是常数，会剧升（见 JOLTS 2020-04 案例）。' } },
      { id: 'fout', from: 'U', to: 'E', kind: 'real', label: '流出 f·U', bend: 28, info: { what: '每月有 f 比例的失业者找到工作。', sign: 'f↑ → u*↓；平均持续 ≈ 1/f', horizon: '月', counter: '失业者也可能退出劳动力（流出的另一条路径，本模型忽略）。' } },
      { id: 'e1', from: 'E', to: 'us', kind: 'causal', label: '', info: { what: '稳态（均衡）条件 s·E = f·U，不是恒等式；用 L=E+U 解出 u*。', formula: 's(L−U) = fU ⇒ U/L = s/(s+f)', sign: '—' } },
      { id: 'e2', from: 'U', to: 'us', kind: 'causal', label: '', info: { what: '失业存量与流入流出相等的条件共同决定 u*。', formula: 'ΔU = 0', sign: '—' } }
    ]
  };

  /* ---------- diagram: JOLTS accounting ---------- */
  const joltsDiagram = {
    type: 'diagram', title: 'JOLTS 流量记账：2019-12 对比 2020-04', w: 760, h: 380,
    question: '2020-04 失业激增主要是因为“更多人被裁”，还是因为“更少人辞职”？',
    caption: '美国 JOLTS（BLS，经 FRED：JTSHIL、JTSTSL、JTSQUL、JTSLDL、JTSJOL；失业者 UNEMPLOY），千人/月，季调，月度。其他离职 = 总离职 − 辞职 − 裁员解雇。' + VINT + '。JOLTS 数据每年基准修订。',
    controls: [{ id: 't', label: '时点（0 = 2019-12，1 = 2020-04）', min: 0, max: 1, step: 1, value: 0, help: '切换两个月份，看箭头粗细如何变化。' }],
    compute: v => {
      const d = J[v.t], net = d.H - d.S;
      return {
        readouts: [{ label: '月份', value: d.t, digits: 0 }, { label: '招聘 − 总离职', value: net, unit: 'k', digits: 0, tone: net < 0 ? 'bad' : 'good' }, { label: '裁员占总离职', value: d.LD / d.S * 100, unit: '%', digits: 1 }, { label: 'V/U（紧张度）', value: d.V / d.U, digits: 2 }, { label: '辞职', value: d.Q, unit: 'k', digits: 0 }],
        nodes: { V: { sub: kfmt(d.V) }, U: { sub: kfmt(d.U) }, E: { sub: `Δ = ${net >= 0 ? '+' : ''}${net.toLocaleString('en-US')}k` } },
        edges: { v2h: { width: 3 }, u2h: { width: 3 }, h2e: { width: wJ(d.H), label: kfmt(d.H) }, e2q: { width: wJ(d.Q), label: kfmt(d.Q) }, e2l: { width: wJ(d.LD), label: kfmt(d.LD) }, e2o: { width: wJ(d.O), label: kfmt(d.O) } },
        message: v.t ? '2020-04：裁员解雇 9,170k 占总离职的 80%，而辞职降到 1,991k。冲击主要是雇主发起的裁员；辞职下降反映工人对找工作的信心下降。' : '2019-12：辞职是最大离职项（3,487k），裁员约占三分之一，招聘略大于离职。'
      };
    },
    nodes: [
      { id: 'V', x: 110, y: 60, w: 160, label: '职位空缺 V', sub: '—', kind: 'stock', info: { what: 'JOLTS 空缺：月末仍空缺的岗位（存量）。', formula: '空缺率 v = V/(E+V)', counter: '空缺是存量，不能与流量“招聘”直接相加。' } },
      { id: 'U', x: 110, y: 310, w: 160, label: '失业者 U（CPS）', sub: '—', kind: 'stock', info: { what: 'CPS 家庭调查口径的失业者（存量）。', counter: 'U 来自家庭调查，V 与 H 来自企业调查，调查对象和参考期不同。' } },
      { id: 'H', x: 110, y: 185, w: 150, label: '招聘 H', kind: 'market', info: { what: '当月进入工资单的所有人，含再雇用；不含企业内部晋升调动。', formula: 'H = 失业者找到工作 + 在职者跳槽 + 新进入者', pitfall: '招聘不等于“失业者被聘”。' } },
      { id: 'E', x: 380, y: 185, w: 190, label: 'JOLTS 就业', sub: '—', kind: 'stock', info: { what: '企业工资单上的就业存量。', formula: 'ΔE = H − S', assumption: '仅为 JOLTS 内部记账恒等式。' } },
      { id: 'Q', x: 650, y: 60, w: 150, label: '辞职 Q', kind: 'outcome', info: { what: '员工自愿离职。', sign: '信心高时多；衰退时少', counter: '退休与调往他地归入“其他离职”。' } },
      { id: 'L', x: 650, y: 185, w: 150, label: '裁员解雇 LD', kind: 'outcome', info: { what: '雇主发起的非自愿离职。', sign: '衰退时激增', example: '2020-04：9,170k，是 2019-12（1,931k）的约 4.75 倍。' } },
      { id: 'O', x: 650, y: 310, w: 150, label: '其他离职 O', kind: 'outcome', info: { what: '总离职减去辞职和裁员解雇的余项（含退休、调动、死亡等）。', formula: 'O = S − Q − LD', example: '2019-12：5,771−3,487−1,931 = 353k。' } }
    ],
    edges: [
      { id: 'v2h', from: 'V', to: 'H', kind: 'real', label: '空缺被填', info: { what: '空缺被填上就成为一次招聘。', sign: 'V↑ → H↑（匹配）', counter: '空缺可以长期填不上。' } },
      { id: 'u2h', from: 'U', to: 'H', kind: 'real', label: '失业者被聘', info: { what: '失业者是招聘的来源之一。', counter: '招聘中也有在职者跳槽，不全来自 U。' } },
      { id: 'h2e', from: 'H', to: 'E', kind: 'real', label: '', info: { what: '招聘使就业增加。', formula: 'ΔE = H − S', sign: '+' } },
      { id: 'e2q', from: 'E', to: 'Q', kind: 'real', label: '', info: { what: '就业者自愿辞职。', sign: 'ΔE：−', horizon: '月' } },
      { id: 'e2l', from: 'E', to: 'L', kind: 'real', label: '', info: { what: '雇主裁员。', sign: 'ΔE：−', horizon: '月', example: '2020-04 的主因。' } },
      { id: 'e2o', from: 'E', to: 'O', kind: 'real', label: '', info: { what: '其他离职。', sign: 'ΔE：−', horizon: '月' } }
    ]
  };

  /* ---------- diagram: M1 wage-setting chain ---------- */
  const m1 = {
    type: 'diagram', title: '工资设定链（M1）：失业率如何影响工资', w: 760, h: 350,
    question: '失业率下降时，为什么工资压力上升？这条链有哪些反馈和例外？',
    nodes: [
      { id: 'boom', x: 80, y: 150, w: 120, label: '需求↑\n繁荣', kind: 'shock', info: { what: '劳动需求上升。', sign: '+' } },
      { id: 'u', x: 235, y: 150, w: 120, label: '失业率 u↓', kind: 'var', info: { what: '劳动需求上升使失业率下降。', horizon: '季度' } },
      { id: 'bp', x: 410, y: 65, w: 200, label: '议价力量↑\n失业的代价↓', kind: 'var', info: { what: '议价模型：被替代的威胁变弱。效率工资模型：解雇的惩罚变轻，企业须付更高工资来换努力与留任。', formula: 'u↓ → 失业代价↓', counter: '长期失业者属局外人，不对在职者的谈判施压。' } },
      { id: 'ws', x: 600, y: 150, w: 190, label: 'WS：要求的 W/P^e↑', kind: 'var', info: { what: '沿着 F(u,z) 向左上移动：u 更低，要求的实际工资更高。', formula: 'W = P^e·F(u,z)', assumption: 'F 对称：本模型不描述名义工资向下刚性。' } },
      { id: 'cost', x: 600, y: 290, w: 170, label: 'W↑ → 成本↑', kind: 'var', info: { what: '工资上升抬高企业成本。', sign: '+' } },
      { id: 'P', x: 405, y: 290, w: 150, label: '价格 P↑\n(PS)', kind: 'var', info: { what: '企业按 P=(1+μ)W 提价。', formula: 'P = (1+μ)W', assumption: 'μ 不变。' } },
      { id: 'Pe', x: 215, y: 290, w: 150, label: '预期 P^e↑', kind: 'var', info: { what: '价格上涨使工人上调对价格的预期。', counter: '预期若不调整，工资–价格螺旋不会形成。' } }
    ],
    edges: [
      { id: 'a1', from: 'boom', to: 'u', kind: 'causal', label: '', info: { what: '需求上升使企业多雇人。', sign: '−（u）' } },
      { id: 'a2', from: 'u', to: 'bp', kind: 'causal', label: 'u↓', info: { what: '失业者更容易找到新工作。', sign: '− (u→议价力量)', horizon: '季度–年' } },
      { id: 'a3', from: 'bp', to: 'ws', kind: 'causal', label: '', info: { what: '议价力量上升或效率工资压力使 WS 要求更高的实际工资。', sign: '+' } },
      { id: 'a4', from: 'ws', to: 'cost', kind: 'causal', label: '', info: { what: '名义工资上升。', sign: '+' } },
      { id: 'a5', from: 'cost', to: 'P', kind: 'causal', label: 'PS', info: { what: '成本加成定价使价格跟随。', formula: 'P = (1+μ)W', horizon: '季度' } },
      { id: 'a6', from: 'P', to: 'Pe', kind: 'feedback', label: '', info: { what: '价格上升后 P^e 上调。', horizon: '季度–年', assumption: '03.2：预期形成方式。' } },
      { id: 'a7', from: 'Pe', to: 'ws', kind: 'feedback', label: 'W = P^e·F', via: [[215, 228], [545, 228]], labelAt: 0.55, info: { what: '更高的 P^e 使名义工资同比例上调，工资–价格螺旋可持续。', formula: 'W = P^e·F(u,z)', assumption: '反向：衰退时 u↑，压力减弱。' } }
    ]
  };

  /* ---------- diagram: price-setting with markup slider ---------- */
  const priceDiagram = {
    type: 'diagram', title: '价格设定（PS）：加成 μ 决定企业愿意付的实际工资', w: 720, h: 300,
    question: '竞争加剧（μ↓）后，同样的名义工资对应的价格会怎样变化？均衡实际工资和劳动份额呢？',
    caption: '示意：工资标准化为 1；基线 Y=N（劳动生产率 1）、劳动为唯一投入。',
    controls: [{ id: 'mu', label: '加成 μ', min: 0, max: 0.4, step: 0.01, value: 0.1, digits: 2, help: 'μ=0 为完全竞争。' }],
    compute: v => { const rw = 1 / (1 + v.mu);
      return { readouts: [{ label: 'P/W = 1+μ', value: 1 + v.mu, digits: 2 }, { label: '企业愿付 W/P', value: rw, digits: 3 }, { label: '劳动份额 1/(1+μ)', value: rw * 100, unit: '%', digits: 1 }],
        nodes: { P: { sub: `P = ${f1(1 + v.mu, 2)}` }, rw: { sub: `${f1(rw, 3)}` }, ls: { sub: `${f1(rw * 100)}%` } },
        edges: { w2p: { label: `×${f1(1 + v.mu, 2)}` } },
        message: v.mu === 0 ? '完全竞争（μ=0）：价格等于边际成本，W/P = 1（等于劳动生产率），劳动份额 100%。' : `μ=${f1(v.mu, 2)}：企业在边际成本（W）上加价 ${f1(v.mu * 100, 0)}%，P=${f1(1 + v.mu, 2)}W，企业愿付 W/P=1/(1+μ)=${f1(rw, 3)}，基线劳动份额 ${f1(rw * 100)}%。` }; },
    nodes: [
      { id: 'W', x: 100, y: 150, w: 130, label: '名义工资 W', sub: '=1', kind: 'var', info: { what: '每单位劳动的成本。基线中也是边际成本。', assumption: '劳动是唯一投入，Y=N。' } },
      { id: 'mu', x: 335, y: 50, w: 130, label: '加成 μ', kind: 'policy', info: { what: '价格对边际成本的加成率；竞争越弱，μ 越大。', sign: '竞争↑ → μ↓', example: '反垄断、对外开放降低 μ（方向性例子）。', counter: '若企业面对成本冲击，MC 不只是 W，需扩展（03.3）。' } },
      { id: 'P', x: 335, y: 190, w: 150, label: '价格 P', sub: '—', kind: 'var', info: { what: '企业对成本加成定价的结果。', formula: 'P = (1+μ)W', assumption: 'μ ≥ 0。' } },
      { id: 'rw', x: 535, y: 190, w: 150, label: '企业愿付 W/P', sub: '—', kind: 'outcome', info: { what: 'PS 关系：企业愿意付的实际工资，与失业率无关（水平线）。', formula: 'W/P = 1/(1+μ)', pitfall: '这是企业“愿付”的上限，不是工人“要求”的（后者由 WS 给出）。' } },
      { id: 'ls', x: 535, y: 265, w: 150, label: '劳动份额', sub: '—', kind: 'outcome', info: { what: '基线下，劳动份额等于实际工资（补充推论）。', formula: 's_L = 1/(1+μ)', counter: '真实劳动份额受资本、技术、测量影响，不只是 μ。' } }
    ],
    edges: [
      { id: 'w2p', from: 'W', to: 'P', kind: 'causal', label: '×(1+μ)', info: { what: '成本加成。', formula: 'P = (1+μ)W', sign: '+', horizon: '年' } },
      { id: 'm2p', from: 'mu', to: 'P', kind: 'causal', label: '', info: { what: '加成越高，价格越高。', sign: '+' } },
      { id: 'p2r', from: 'P', to: 'rw', kind: 'identity', label: 'W/P', info: { what: '把价格关系改写成实际工资。', formula: 'W/P = 1/(1+μ)', sign: 'μ↑ → W/P↓' } },
      { id: 'r2l', from: 'rw', to: 'ls', kind: 'identity', label: '', info: { what: '劳动份额 = (W/P)/A，基线 A=1。', formula: 's_L = WN/(PY)' } }
    ]
  };

  /* ---------- diagram: hysteresis / duration feedback (M7, supplementary) ---------- */
  const hyst = {
    type: 'diagram', title: '失业持续时间的反馈（M7；hysteresis 为补充假说）', w: 760, h: 320,
    question: '为什么一次衰退可能留下更高的失业率？这条反馈在什么情况下不成立？',
    caption: 'hysteresis 是补充的经验假说，不是 WS–PS 基线模型的内容；证据有争议。',
    nodes: [
      { id: 'rec', x: 110, y: 80, w: 150, label: '衰退：招聘↓', kind: 'shock', info: { what: '总需求下降使招聘减少。', sign: 'H↓', horizon: '季度' } },
      { id: 'dur', x: 330, y: 80, w: 170, label: '平均失业时间↑', kind: 'var', info: { what: '更多人失业得更久。', counter: '大量临时裁员后迅速召回时，持续时间反而很短（2020-04）。' } },
      { id: 'skill', x: 560, y: 80, w: 170, label: '技能折损、污名', kind: 'var', info: { what: '长期失业使技能折旧，雇主对长期失业者有偏见。', sign: '+', horizon: '年', assumption: 'hysteresis 假说。' } },
      { id: 'match', x: 560, y: 230, w: 170, label: '匹配效率↓', kind: 'var', info: { what: '失业者被聘的概率下降。', sign: '−' } },
      { id: 'bev', x: 330, y: 230, w: 170, label: 'Beveridge 曲线外移', kind: 'outcome', info: { what: '给定空缺，失业率更高。', counter: '外移也可能来自错配等其他原因。' } },
      { id: 'un', x: 110, y: 230, w: 150, label: '自然失业率 u_n↑', kind: 'outcome', info: { what: '持续的高失业抬高中期失业率（hysteresis）。', assumption: '补充假说；基线 u_n 只由 z、μ 决定。', pitfall: '没有一个公认的 hysteresis 幅度，页面不给数值。' } }
    ],
    edges: [
      { id: 'h1', from: 'rec', to: 'dur', kind: 'causal', label: '', info: { what: '招聘少，失业者更难退出。', sign: '+' } },
      { id: 'h2', from: 'dur', to: 'skill', kind: 'causal', label: '', info: { what: '失业越久，技能折损和污名越重。', sign: '+', horizon: '年' } },
      { id: 'h3', from: 'skill', to: 'match', kind: 'causal', label: '', info: { what: '技能和印象变差，匹配效率降低。', sign: '−' } },
      { id: 'h4', from: 'match', to: 'bev', kind: 'causal', label: '', info: { what: '匹配效率下降使曲线外移。', sign: '+（外移）' } },
      { id: 'h5', from: 'bev', to: 'un', kind: 'causal', label: '', info: { what: '曲线外移意味着同样的需求下 u 更高。', sign: '+', horizon: '年' } },
      { id: 'h6', from: 'match', to: 'dur', kind: 'feedback', label: '更难找工作', info: { what: '匹配效率下降使失业持续时间进一步延长，形成自我强化。', sign: '+（正反馈）', counter: '若失业来自短期周转，没有这个反馈。' } }
    ]
  };

  /* ---------- chart: WS–PS ---------- */
  const wsMsg = (v, r, b, dw, du) => {
    const zc = Math.abs(v.z) > 1e-9, mc = Math.abs(v.mu - 0.1) > 1e-9, ac = Math.abs(v.al - 2) > 1e-9;
    const dirw = Math.abs(dw) < 5e-5 ? '不变' : dw < 0 ? '低于基准' : '高于基准';
    const dir = Math.abs(du) < 5e-3 ? 'u_n 与基准几乎相同' : du > 0 ? 'u_n 高于基准' : 'u_n 低于基准';
    const n = (zc ? 1 : 0) + (mc ? 1 : 0) + (ac ? 1 : 0);
    if (n === 0) return '基准情形（z=0，μ=0.10，α=2）。只拖 z：WS 上移；只拖 μ：PS 移动；只拖 α：WS 转动。';
    if (n === 1 && zc) return `只有 z 变动（z↑）：WS 平行上移、PS 不动，${dir}，实际工资${dirw}。这是 z 的特征：u_n 变而 W/P 不变。`;
    if (n === 1 && mc) return `只有 μ 变动（μ${v.mu > 0.1 ? '↑' : '↓'}）：PS ${v.mu > 0.1 ? '下移' : '上移'}、WS 不动，${dir}，实际工资${dirw}。这是 μ 的特征：W/P 与 u_n 反向变动（μ↑ 时 W/P↓、u_n↑）。`;
    if (n === 1 && ac) return `只有 α 变动（WS 斜率${v.al > 2 ? '变陡' : '变平'}）：WS 绕纵轴截距转动，${dir}，实际工资${dirw}（PS 没动）。注意：W/P 不变同样是 z 变动的症状，所以只看 u_n 与 W/P 分不开 α 与 z，要看 WS 是平行上移还是转动。`;
    const names = [zc ? 'z' : '', mc ? 'μ' : '', ac ? 'α' : ''].filter(Boolean).join('、');
    return `${names} 同时偏离基准：${dir}，实际工资${dirw}。多个参数同时变动，u_n 的变化无法归因于单一来源；W/P 只由 μ 决定（PS 水平），所以 W/P ${Math.abs(dw) < 5e-5 ? '不变说明 μ 与基准相同' : '的变化说明 μ 与基准不同'}，但 u_n 的变化是 ${names} 共同作用的结果。`;
  };

  const wsPs = {
    type: 'chart', title: 'WS–PS：自然失业率与均衡实际工资', w: 760, h: 440,
    question: 'z 上升和 μ 上升都会抬高 u_n，实际工资怎样告诉你它们的区别？',
    caption: '示意图：F(u,z)=1−αu+z 是示意线性形式，真实形式和 α 的经验值未知；参数全部为示意。虚线为基准（z=0，μ=0.10，α=2）。',
    x: { label: '失业率 u（%）', min: 0, max: 25, ticks: 5, digits: 0 }, y: { label: '实际工资 W/P', min: 0.6, max: 1.2, ticks: 6, digits: 2 },
    controls: [
      { id: 'z', label: '工资设定因素 z（救济、议价）', min: 0, max: 0.06, step: 0.005, value: 0, digits: 3, help: '示意' },
      { id: 'mu', label: '加成 μ（竞争越弱越大）', min: 0, max: 0.4, step: 0.01, value: 0.1, digits: 2, help: '示意' },
      { id: 'al', label: 'WS 斜率 α', min: 1.5, max: 4, step: 0.1, value: 2, digits: 1, help: '示意；α 越大，WS 越陡' }
    ],
    compute: v => {
      const r = wsps(v.z, v.mu, v.al), b = wsps(0, 0.1, 2);
      const diff = Math.abs(v.z) > 1e-9 || Math.abs(v.mu - 0.1) > 1e-9 || Math.abs(v.al - 2) > 1e-9;
      const WS = (u, z, al) => 1 - al * u / 100 + z;
      const series = [
        { id: 'ws', label: 'WS', color: 'var(--c0)', labelAt: 'start', labelDy: -26, pts: [[0, WS(0, v.z, v.al)], [25, WS(25, v.z, v.al)]], info: { what: '工人要求的实际工资，随 u 下降。', formula: 'W/P = 1 − αu + z（示意）', sign: 'u↑ → 要求↓；z↑ → 曲线上移', assumption: 'P^e=P；F 对称。', counter: '名义工资向下刚性、局外人效应都不在这条线里。' } },
        { id: 'ps', label: 'PS', color: 'var(--c1)', labelAt: 'start', pts: [[0, r.rw], [25, r.rw]], labelDy: -8, info: { what: '企业愿付的实际工资，与 u 无关的水平线。', formula: 'W/P = 1/(1+μ)', sign: 'μ↑ → 线下移', assumption: '基线 Y=N、μ 外生、A=1。', counter: '若 μ 随产出内生，PS 不再水平。' } }
      ];
      if (diff) { series.push({ id: 'ws0', label: 'WS 基准', color: 'var(--c0)', dashed: true, labelAt: 'start', labelDy: 16, pts: [[0, WS(0, 0, 2)], [25, WS(25, 0, 2)]], info: { what: '基准参数下的 WS（z=0，α=2）。' } }, { id: 'ps0', label: 'PS 基准', color: 'var(--c1)', dashed: true, labelAt: 'start', labelDy: 18, pts: [[0, b.rw], [25, b.rw]], info: { what: '基准参数下的 PS（μ=0.10）。' } }); }
      const du = (r.un - b.un) * 100, dw = r.rw - b.rw;
      return {
        series, marks: [{ id: 'eq', x: r.un * 100, y: r.rw, label: `u_n = ${f1(r.un * 100, 2)}%`, dy: r.un * 100 >= 15.9 ? 24 : r.un * 100 < 0.8 ? 42 : -16, info: { what: 'WS 与 PS 的交点：自然失业率。', formula: 'u_n = [1 + z − 1/(1+μ)]/α', assumption: 'P^e=P（中期）。', pitfall: '不是最优失业率，也不是政策目标。' } }],
        readouts: [{ label: '自然失业率 u_n', value: r.un * 100, unit: '%', digits: 2, tone: 'good' }, { label: '均衡实际工资 W/P', value: r.rw, digits: 4 }, { label: '较基准：u_n', value: du, unit: ' pp', digits: 2 }, { label: '较基准：W/P', value: dw, digits: 4 }, { label: '劳动份额（Y=N）', value: r.rw * 100, unit: '%', digits: 1 }],
        message: wsMsg(v, r, b, dw, du)
      };
    }
  };

  /* ---------- chart: toy Beveridge curve + matching ---------- */
  const bevToy = {
    type: 'chart', title: '匹配函数与 Beveridge 曲线（玩具模型）', w: 760, h: 420,
    question: '匹配效率下降或离职率上升时，Beveridge 曲线怎样移动？沿曲线移动又意味着什么？',
    caption: '示意模型：H=ψU^a V^(1−a)，a=0.5，稳态 s(1−u)=H/L。此处 v=V/L（与 JOLTS 的 V/(E+V) 不同）。参数全部为示意；滑块范围已收窄，使 f 在整个范围内不超过 100%（f=s(1−u)/u≤0.97）；q 在 s 低、ψ 高、u 高时仍可能超过 100%。稳态下 f=s(1−u)/u，所以 f 只由 s 与 u 决定；q=ψ²u/[s(1−u)] 随 ψ 增大。若 f 或 q 超过 100%，或点落到图外，读数会标红并给出提示。',
    x: { label: '失业率 u（%）', min: 3, max: 12, ticks: 9, digits: 0 }, y: { label: '空缺率 v（% L）', min: 0, max: 10, ticks: 5, digits: 0 },
    controls: [
      { id: 's', label: '离职率 s', min: 1.5, max: 3, step: 0.1, value: 2, unit: '%/月', help: '示意' },
      { id: 'psi', label: '匹配效率 ψ', min: 0.3, max: 0.6, step: 0.01, value: 0.4, digits: 2, help: '示意' },
      { id: 'u', label: '当前点：失业率 u', min: 3, max: 10, step: 0.5, value: 5, unit: '%' }
    ],
    compute: v => {
      const a = 0.5, s = v.s / 100, pts = [], pts0 = [];
      for (let u = 3; u <= 12.01; u += 0.5) { pts.push([u, bevV(u / 100, s, v.psi, a) * 100]); pts0.push([u, bevV(u / 100, 0.02, 0.4, a) * 100]); }
      const u = v.u / 100, vv = bevV(u, s, v.psi, a), th = vv / u, f = v.psi * Math.pow(th, 1 - a), q = v.psi * Math.pow(th, -a);
      const offChart = vv * 100 > 9.6, bad = f > 1 || q > 1, yShown = Math.min(vv * 100, 9.6);
      const series = [{ id: 'bev', label: 'Beveridge 曲线', color: 'var(--c2)', labelAt: 'end', labelDy: -10, pts, info: { what: '稳态下流入失业 = 匹配流出，给定 s 与 ψ，u 与 v 负相关且凸向原点。', formula: 's(1−u) = ψ u^a v^(1−a)', sign: 'u↑ → v↓', assumption: '规模报酬不变的柯布–道格拉斯匹配；s、ψ 常数。', counter: '空缺率口径不同，曲线形状不同。' } }];
      if (Math.abs(v.s - 2) > 1e-9 || Math.abs(v.psi - 0.4) > 1e-9) series.push({ id: 'bev0', label: '基准曲线', color: 'var(--c2)', dashed: true, labelAt: 'end', labelDy: 20, pts: pts0, info: { what: '基准参数（s=2%，ψ=0.40）下的曲线。' } });
      const notes = [];
      if (f > 1) notes.push(`求职成功率 f=${f1(f * 100, 0)}%/月 超过 100%，超出示意域`);
      if (q > 1) notes.push(`空缺被填率 q=${f1(q * 100, 0)}%/月 超过 100%，超出示意域`);
      if (offChart) notes.push(`当前点 v=${f1(vv * 100, 1)}% 在图的上方之外，已贴上边显示`);
      return { series, marks: [{ id: 'pt', x: v.u, y: yShown, label: `θ = V/U = ${f1(th, 2)}`, dy: 22, info: { what: '曲线上的当前点。沿曲线移动代表周期（总需求）变化。', formula: 'θ = V/U；f = ψθ^(1−a)；q = ψθ^(−a)', assumption: '稳态。' } }],
        readouts: [{ label: '空缺率 v', value: vv * 100, unit: '%', digits: 2 }, { label: '紧张度 θ=V/U', value: th, digits: 2 }, { label: '求职成功率 f = H/U', value: f * 100, unit: '%/月', digits: 1, tone: f > 1 ? 'bad' : '' }, { label: '空缺被填率 q = H/V', value: q * 100, unit: '%/月', digits: 1, tone: q > 1 ? 'bad' : '' }, { label: '核对 s(1−u)/u', value: s * (1 - u) / u * 100, unit: '%/月', digits: 1 }],
        message: notes.length ? '提示：' + notes.join('；') + '。请调回示意范围。' : '左上方（θ 大）：容易找工作、难招人；右下方（θ 小）相反。改 s 或 ψ 是曲线移动，改 u 是沿曲线移动。' };
    }
  };

  /* ---------- chart: real Beveridge path ---------- */
  const bevPath = [[3.6, 4.5, '2020-01'], [14.8, 3.4, '2020-04'], [10.2, 4.5, '2020-07'], [6.1, 6.1, '2021-04'], [5.4, 7.0, '2021-07'], [3.7, 7.5, '2022-03'], [3.6, 6.4, '2022-10'], [3.4, 6.0, '2023-04'], [3.5, 5.3, '2023-07'], [3.9, 5.2, '2023-10'], [3.9, 4.6, '2024-04']];
  const bevReal = {
    type: 'chart', title: '美国 Beveridge 轨迹，2020-01 至 2024-04', w: 760, h: 440,
    question: '疫情期间美国的 (u, v) 轨迹怎样移动？2022-03 之后 v 大降而 u 几乎没变，意味着什么？',
    caption: '编号 1–11 为时间顺序（1 = 2020-01 起点，11 = 2024-04 终点）。美国：失业率 u（UNRATE，CPS）与空缺率 v（JTSJOR，JOLTS，空缺/(就业+空缺)），月度，季调，%。仅连接选取的 11 个月份，不是逐月全部数据。' + VINT + '。u 来自家庭调查、v 来自企业调查；空缺率口径影响曲线位置。',
    x: { label: '失业率 u（%）', min: 3, max: 16, ticks: 6, digits: 0 }, y: { label: '空缺率 v（%）', min: 2, max: 8.5, ticks: 6, digits: 0 },
    series: [{ id: 'path', label: '美国 (u,v) 轨迹', color: 'var(--c2)', labelAt: 'start', labelDy: 70, pts: bevPath.map(p => [p[0], p[1]]), info: { what: '选取月份的 (u,v) 点依时间连线；编号 1–11 是时间顺序，1 = 2020-01（起），11 = 2024-04（终）。', how: '2020-03→04：几乎水平向右（u 暴涨，v 小降）；2020-07→2022-03：向左上（u 降、v 升）；2022-03→2024-04：自上而下（v 7.5%→4.6%，u 3.7%→3.9%）。', counter: '同一时期既可能有需求变化（沿曲线），也可能有匹配效率变化（曲线移动），两者无法仅靠此图分离。' } }],
    marks: [
      { id: 'm1', x: 3.6, y: 4.5, label: '1 2020-01 起', dy: 34, info: { what: '疫情前（轨迹起点，编号 1）：u=3.6%，v=4.5%，V/U=1.21。', example: 'V/U=JTSJOL/UNEMPLOY。' } },
      { id: 'm2', x: 14.8, y: 3.4, label: '2 2020-04', dy: 18, info: { what: '封锁（编号 2）：u=14.8%，v=3.4%，V/U=0.20。', example: '大量临时裁员，见 JOLTS 记账一节。' } },
      { id: 'm2b', x: 10.2, y: 4.5, label: '3 2020-07', dy: -12, info: { what: '编号 3：u=10.2%，v=4.5%。' } },
      { id: 'm3', x: 6.1, y: 6.1, label: '4 2021-04', dy: -12, info: { what: '重新开放（编号 4）：u=6.1%，v=6.1%，V/U=0.96。', counter: '给定 u，v 比疫情前高得多，位于“外上方”。' } },
      { id: 'm3b', x: 5.4, y: 7.0, label: '5 2021-07', dy: -4, info: { what: '编号 5：u=5.4%，v=7.0%。' } },
      { id: 'm4', x: 3.7, y: 7.5, label: '6 2022-03 峰值', dy: -2, info: { what: '空缺率峰值（现行 vintage；编号 6）：u=3.7%，v=7.5%，V/U=2.04，空缺 12,301k。', pitfall: '峰值会随年度基准修订而略变。' } },
      { id: 'm4b', x: 3.6, y: 6.4, label: '7 2022-10', dy: 0, info: { what: '编号 7：u=3.6%，v=6.4%。' } },
      { id: 'm5', x: 3.4, y: 6.0, label: '8 2023-04', dy: 8, info: { what: '编号 8：u=3.4%，v=6.0%，V/U=1.73。u=3.4% 是 2020 年以来的最低值（1969 年及更早也出现过 3.4% 或更低）。' } },
      { id: 'm5b', x: 3.5, y: 5.3, label: '9 2023-07', dy: -4, info: { what: '编号 9：u=3.5%，v=5.3%。' } },
      { id: 'm5c', x: 3.9, y: 5.2, label: '10 2023-10', dy: 10, info: { what: '编号 10：u=3.9%，v=5.2%。' } },
      { id: 'm6', x: 3.9, y: 4.6, label: '11 2024-04 终', dy: 0, info: { what: '轨迹终点（编号 11）：回到接近疫情前的 V/U：u=3.9%，v=4.6%，V/U=1.16。', counter: '摘要层面：Blanchard–Domash–Summers (2022) 的 PIIE 政策简报摘要称，降低通胀需要空缺减少并伴随失业上升（空缺与失业呈逆向关系，即 Beveridge 曲线），并称自然失业率较疫情前上升约 1.3 个百分点。事后至 2024-04，u 只从 3.4%（2023-04）升到 3.9%。这些仅经摘要核对，未读全文；2021–2023 年轨迹的成因本页不下结论。' } }
    ]
  };

  /* ---------- chart: long-term share ---------- */
  const durChart = {
    type: 'chart', title: '失业 27 周以上者占失业者比重（美国）', w: 720, h: 360,
    question: '为什么 2020-04 失业人数暴增，平均失业持续时间反而下降？',
    caption: '美国 CPS：UEMP27OV / UNEMPLOY，%，选取的 6 个月份，季调，线只连接选取点。' + VINT + '。占比为本页由两个系列相除所得。',
    x: { label: '年份', min: 2019.5, max: 2024, ticks: 4, digits: 0 }, y: { label: '占失业者比重（%）', min: 0, max: 50, ticks: 5, digits: 0 },
    series: [{ id: 'lt', label: '27 周以上占比', color: 'var(--c3)', labelAt: 'end', labelDy: 62, pts: [[2019.92, 20.3], [2020.25, 3.9], [2021.25, 41.8], [2022.17, 23.0], [2023.25, 18.7], [2023.92, 20.1]], info: { what: '长期失业者占全部失业者的比例。', how: '2020-04 新失业者大量涌入，稀释长期失业者占比；一年后（2021-04）升到 41.8%。', counter: '持续时间要与流入速度一起读，单看平均值会误导。' } }],
    marks: [
      { id: 'd1', x: 2019.92, y: 20.3, label: '2019-12：20.3%', dy: -10, info: { what: '疫情前：平均 20.7 周，中位 9.1 周，≥27 周 1,188k。' } },
      { id: 'd2', x: 2020.25, y: 3.9, label: '2020-04：3.9%', dy: 22, info: { what: '平均 7.2 周，中位 2.2 周，≥27 周 910k；新鲜流入稀释平均。' } },
      { id: 'd3', x: 2021.25, y: 41.8, label: '2021-04：41.8%', dy: -10, info: { what: '≥27 周 4,079k；该月平均与中位未取。' } },
      { id: 'd4', x: 2022.17, y: 23.0, label: '2022-03：23.0%', dy: -12, info: { what: '平均 24.2 周，中位 8.8 周，≥27 周 1,386k。' } },
      { id: 'd5', x: 2023.25, y: 18.7, label: '2023-04：18.7%', dy: 24, info: { what: '平均 20.9 周，中位 8.7 周，≥27 周 1,076k。' } },
      { id: 'd6', x: 2023.92, y: 20.1, label: '2023-12：20.1%', dy: -14, info: { what: '平均 22.2 周，中位 9.4 周，≥27 周 1,273k。' } }
    ]
  };

  /* ---------- chart: OECD ---------- */
  const O = { US: [[1985, 7.19], [2000, 3.99], [2010, 9.62], [2013, 7.38], [2019, 3.67], [2023, 3.63], [2025, 4.29]], DE: [[1985, 6.19], [2000, 7.76], [2010, 6.97], [2013, 5.23], [2019, 3.14], [2023, 3.06], [2025, 3.82]], JP: [[1985, 2.62], [2000, 4.72], [2010, 5.05], [2013, 4.03], [2019, 2.35], [2023, 2.57], [2025, 2.51]], FR: [[2010, 8.87], [2013, 9.92], [2019, 8.41], [2023, 7.33], [2025, 7.70]], ES: [[2000, 13.92], [2010, 19.86], [2013, 26.09], [2019, 14.11], [2023, 12.18], [2025, 10.51]], GB: [[2000, 5.46], [2010, 7.87], [2013, 7.60], [2019, 3.84], [2023, 4.05], [2025, 4.85]], IT: [[2000, 10.58], [2010, 8.36], [2013, 12.15], [2019, 9.95], [2023, 7.63], [2025, 6.13]] };
  const oecdChart = {
    type: 'chart', title: '七国年均失业率，1985–2025（选取年份）', w: 760, h: 560,
    question: '“欧洲失业率高”是永恒的事实吗？各国的路径一样吗？',
    caption: 'OECD 年均失业率（FRED：LRUNTTTT{US,FR,DE,ES,GB,JP,IT}A156S），%，美国 16 岁以上、其他 15 岁以上。选取 1985/2000/2010/2013/2019/2023/2025 七个年份，线只连接选取点；序列起点晚于该年的国家不画（法国自 2010、西班牙/英国/意大利自 2000）。' + VINT + '。本页未核对各国口径是否完全可比。',
    x: { label: '年份', min: 1985, max: 2025, ticks: 8, digits: 0 }, y: { label: '失业率（%）', min: 0, max: 28, ticks: 7, digits: 0 },
    series: [
      ['US', '美国', 'var(--c0)', -1], ['DE', '德国', 'var(--c1)', 9], ['JP', '日本', 'var(--c2)', 4], ['FR', '法国', 'var(--c3)', -6], ['ES', '西班牙', 'var(--c4)', -3], ['GB', '英国', '#f08bd0', -10, true], ['IT', '意大利', '#b8c4d4', -5, true]
    ].map(a => ({ id: a[0], label: a[1], color: a[2], labelDy: a[3], dashed: !!a[4], pts: O[a[0]], info: { what: a[1] + ' 年均失业率（选取年份）。', counter: '只是失业率水平；不能由此推出原因（冲击还是制度）。' } })),
    marks: [{ id: 'es13', x: 2013, y: 26.09, label: '西班牙 2013：26.09%', dy: -10, info: { what: '该年峰值；2025 年为 10.51%。', counter: '下降原因本页未验证。' } },
            { id: 'us10', x: 2010, y: 9.62, label: '美国 2010：9.62%', dy: -12, info: { what: '金融危机后的高点；2019 年 3.67%。' } }]
  };

  /* ---------- chart: labor share ---------- */
  const lsChart = {
    type: 'chart', title: '美国非农企业部门劳动份额指数（补充）', w: 720, h: 340,
    question: '劳动份额的长期方向是什么？',
    caption: '美国 BLS 非农企业部门劳动份额指数（FRED：PRS85006173），季度，选取的 6 个季度，指数（2017=100，FRED 页面核对；本页只看方向）。' + VINT + '。2020Q2 的上升含产出骤降而劳动报酬降幅较小的机械效应（该指数的分母是非农企业部门产出，不是 GDP）；测量（自雇收入分配、折旧、软件资本化）有争议。补充内容，不属于 WS–PS 基线。',
    x: { label: '年份', min: 1999, max: 2027, ticks: 7, digits: 0 }, y: { label: '劳动份额指数', min: 85, max: 120, ticks: 7, digits: 0 },
    series: [{ id: 'ls', label: '劳动份额指数', color: 'var(--c4)', labelAt: 'start', labelDy: 50, pts: [[2000, 112.8], [2019.25, 100.2], [2020.25, 104.2], [2021.25, 100.3], [2023.25, 96.9], [2026.5, 93.7]], info: { what: '选取季度：2000Q1=112.8；2019Q2=100.2；2020Q2=104.2；2021Q2=100.3；2023Q2=96.9；2026Q3=93.7。', counter: '指数而非份额水平；多因共存：μ 上升、技术与资本深化、全球化、工会衰落，本页不分配贡献。' } }],
    marks: [
      { id: 'l1', x: 2000, y: 112.8, label: '2000Q1：112.8', dy: -12, info: { what: '2000Q1 指数 112.8。' } },
      { id: 'l2', x: 2019.25, y: 100.2, label: '2019Q2：100.2', dy: 46, info: { what: '2019Q2 指数 100.2。' } },
      { id: 'l3', x: 2020.25, y: 104.2, label: '2020Q2：104.2', dy: -12, info: { what: '2020Q2 指数 104.2；产出骤降而报酬降幅较小的机械效应（分母为非农企业部门产出）。', counter: '这主要是机械效应，不代表劳动份额真实回升。' } },
      { id: 'l4', x: 2021.25, y: 100.3, label: '2021Q2：100.3', dy: 24, info: { what: '2021Q2 指数 100.3。' } },
      { id: 'l5', x: 2023.25, y: 96.9, label: '2023Q2：96.9', dy: 44, info: { what: '2023Q2 指数 96.9。' } },
      { id: 'l6', x: 2026.5, y: 93.7, label: '2026Q3：93.7', dy: 40, info: { what: '2026Q3 指数 93.7（本日 vintage）。' } }
    ]
  };

  /* ---------- chart: sampled data for duration? (table below) ---------- */

  /* ---------- lesson ---------- */
  Atlas.register({
    id: '03.1',
    gloss: {
      LD: ['Layoffs and Discharges', '裁员与解雇', 'JOLTS 中雇主主动终止雇佣关系的离职类别（FRED：JTSLDL）。'],
      AN: ['A·N (productivity × employment)', '生产率×就业', '补充推广中的产出：Y = A·N，A 为劳动生产率，N 为就业。'],
      WN: ['W·N', '工资总额', '名义工资 W 乘以就业 N，即总劳动报酬。'],
      PY: ['P·Y', '名义产出', '价格水平 P 乘以实际产出 Y；劳动份额 = WN/(PY)。'],
      MC: ['Marginal Cost', '边际成本', '多生产一单位产品所增加的成本。'],
      LRUNTTTT: ['FRED id prefix: OECD Infra-Annual Labor Statistics, Unemployment Rate Total', 'FRED 系列号前缀：OECD 期内劳动统计失业率（总计）', '后接国家代码与 A156S，如 LRUNTTTTUSA156S。'],
      A156S: ['FRED id suffix for OECD annual series', 'FRED 的 OECD 年度序列号后缀', '本页相关序列均为年度、季节调整（FRED 标注）；后缀前为国家代码。'],
      FR: ['France', '法国', 'ISO 国家代码。'],
      DE: ['Germany', '德国', 'ISO 国家代码。'],
      ES: ['Spain', '西班牙', 'ISO 国家代码。'],
      GB: ['United Kingdom', '英国', 'ISO 国家代码。'],
      JP: ['Japan', '日本', 'ISO 国家代码。'],
      IT: ['Italy', '意大利', 'ISO 国家代码。']
    },
    summary: '劳动力市场有“流量”也有“价格”：存量与流量解释失业率怎么来，WS–PS 解释为什么中期总有一个自然失业率，匹配与 Beveridge 曲线解释招聘为什么需要时间。',
    objectives: [
      '用存量–流量画出就业、失业、不在劳动力，并算出 u、参与率、就业人口比与两态稳态失业率',
      '写出并推导 WS、PS 与自然失业率，解释 z↑ 与 μ↑ 都使 u_n↑ 但实际工资一个不变、一个下降',
      '读懂匹配函数、紧张度 θ 与 Beveridge 曲线，区分沿曲线移动和曲线移动',
      '区分恒等式、行为假设、均衡条件与经验证据，并知道哪些结论有争议'
    ],
    prerequisites: ['01.3'],
    blanchard: 'Blanchard《Macroeconomics》8e 讲授的主题范围：失业率、工资决定（议价、效率工资）、价格决定、自然失业率、工资设定/价格设定关系（章节号和教材符号未核对，本页的符号是示意写法）。',
    sections: [
      { id: 'overview', title: '劳动力市场全景', lead: '先看全图：左边是存量与流量（失业率怎么来），右边是价格与均衡（中期失业率由什么决定）。',
        blocks: [
          { type: 'text', paragraphs: ['劳动力市场不像苹果市场那样“出清”。每个月有大量人被裁、辞职、被聘，失业是流量平衡后的**存量**；而中期失业率由工人“要求”的实际工资（WS）和企业“愿付”的实际工资（PS）的交点决定。点击方框跳到对应章节。'] },
          overview,
          { type: 'callout', tone: 'note', title: '本课的证据边界', paragraphs: ['**核心**：存量–流量记账、WS–PS 与自然失业率、匹配与 Beveridge 曲线。**补充（非基线模型）**：劳动份额、垄断买方视角、hysteresis、生产率推广 W/P=A/(1+μ)。**示意**：F(u,z)=1−αu+z、全部参数与算例。**真实数据**：JOLTS、Beveridge 轨迹、失业持续时间、OECD 失业率、劳动份额指数，均带期间、单位和 vintage。'] }
        ] },
      { id: 'stocks', title: '存量与流量：失业率怎么算、怎么稳', lead: '失业率 u=U/L 是存量之比；存量由每月的流入和流出决定。',
        blocks: [
          flowDiagram,
          { type: 'equation', kind: 'identity', title: '劳动力、失业率与口径', lines: ['L = E + U', 'u = U/L = U/(E+U)', '参与率 = L/人口，就业人口比 = E/人口'], symbols: [{ sym: 'E', meaning: '就业人数（CPS：调查周内有工作）', unit: '人，存量' }, { sym: 'U', meaning: '失业：无工作、过去 4 周积极找工作、可上岗（或等待召回）', unit: '人，存量' }, { sym: 'N', meaning: '不在劳动力：人口 − L（退休、学生、照顾家庭、灰心丧气者）', unit: '人，存量' }], note: '分母是劳动力 L，不是人口；失业者退出劳动力会使 u 下降，但没有人找到工作。' },
          { type: 'equation', kind: 'identity', title: '失业存量的变化', lines: ['U_{t+1} − U_t = s·E_t − f·U_t'], symbols: [{ sym: 's', meaning: '每月就业者变失业的概率', unit: '比例/月' }, { sym: 'f', meaning: '每月失业者变就业的概率', unit: '比例/月' }], note: '存量变化 = 流入 − 流出，是记账恒等式；把流入流出写成 s、f 的概率形式是简化假设。' },
          { type: 'equation', kind: 'equilibrium', title: '两态稳态失业率', lines: ['u* = s / (s + f)'], note: '均衡条件（ΔU=0），不是行为方程。示意模型，假设 s、f 为常数，L 固定，忽略劳动力进出。' },
          { type: 'derivation', title: '从流入=流出推出 u*', assumptions: ['s、f 常数', 'L = E + U 固定', '忽略进入与退出劳动力'], steps: [{ expr: 's·E = f·U', why: 'ΔU = 0：流入 = 流出' }, { expr: 's(L − U) = f·U', why: 'E = L − U' }, { expr: 's·L = (s + f)·U', why: '移项' }, { expr: 'u* = U/L = s/(s + f)', why: '两边除以 (s+f)·L' }], result: '示意算例：s=1.5%，f=25% → u*=0.015/0.265=5.66%；f 降到 15% → 9.09%；s 升到 3%（f=25%）→ 10.71%。平均失业持续时间约 1/f：4 个月（f=25%）→ 6.7 个月（f=15%）。' },
          { type: 'callout', tone: 'counter', title: '这个公式能与不能', paragraphs: ['同样的 u*，可以来自“很多人短暂失业”（s、f 都高），也可以来自“少数人长期失业”（s、f 都低）；只看 u 不知道是哪种。该式只是机械记账，不解释 s、f 为何如此，也忽略了劳动力进出，三态流量模型需要更多数据（本页未取）。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：“失业率低就是好”', paragraphs: ['失业者停止找工作就不再被计入失业，u 因此可能下降而没有人找到工作；所以要同时看 u、参与率和就业人口比。反过来，参与率下降时 u 也可能上升：2020-03 到 2020-04，参与率从 62.6% 降到 60.1%（FRED：CIVPART），而 u 从 4.4% 升到 14.8%，一部分没有工作的人没有在找工作，不被计入失业。'] }
        ] },
      { id: 'jolts', title: '真实数据：JOLTS 流量记账', lead: '用 2019-12 与 2020-04 两个月，看失业激增是裁员驱动还是辞职驱动。',
        blocks: [
          joltsDiagram,
          { type: 'table', title: 'JOLTS 与失业者、空缺（千人/月，季调）', head: ['月份', '招聘', '总离职', '辞职', '裁员解雇', '其他 = 总离职−辞职−裁员', '招聘−离职', '空缺（月末）', '失业者', 'V/U'],
            rows: [['2019-12', '5,951', '5,771', '3,487', '1,931', '353', '+180', '6,699', '5,853', '1.14'], ['2020-04', '4,029', '11,531', '1,991', '9,170', '370', '−7,502', '4,606', '23,084', '0.20']],
            note: '来源：FRED / BLS JOLTS（JTSHIL、JTSTSL、JTSQUL、JTSLDL、JTSJOL），失业者为 UNEMPLOY。核对：3,487+1,931+353=5,771；1,991+9,170+370=11,531。' + VINT + '；JOLTS 样本约 2.1 万家企业，每年基准修订。' },
          { type: 'equation', kind: 'identity', title: 'JOLTS 记账', lines: ['ΔE_JOLTS = H − S，　S = Q + LD + O', '空缺率 v = V/(E+V)'], symbols: [{ sym: 'H', meaning: '招聘（当月进入工资单的人，含再雇用）', unit: '人/月，流量' }, { sym: 'S', meaning: '总离职 = 辞职 Q + 裁员解雇 LD + 其他 O', unit: '人/月，流量' }, { sym: 'V', meaning: '月末仍空缺、30 天内可入职、雇主正积极招人的岗位', unit: '个，存量' }], note: '参考期不同：就业含 12 日的工资期，招聘离职为整月，空缺为月末最后工作日。恒等式在 JOLTS 内部成立。' },
          { type: 'callout', tone: 'pitfall', title: '三套就业数字不是一回事', paragraphs: ['CPS（家庭调查）的就业人数、CES（企业调查）的非农就业，以及 JOLTS 的“招聘 − 离职”，调查对象、样本与参考期都不同，三者的月度变化不会严格相等。所以 JOLTS 的 ΔE = H − S 只是 JOLTS 内部的记账，不能直接当作 CPS 或 CES 的就业变化。本页没有拿 CES 当月数字做对比（未核对）。'] },
          { type: 'callout', tone: 'data', paragraphs: ['2020-04：裁员解雇 9,170k 占总离职约 80%，辞职从 3,487k 降到 1,991k。失业激增主要由裁员驱动；辞职下降反映工人对找工作难度的预期上升。V/U 从 1.14 降到 0.20。'] }
        ] },
      { id: 'wage', title: '工资设定（WS）：为什么工资不出清', lead: '工资不是简单地让供求相等：议价力量和效率工资使工资高于保留工资，并随失业率下降而上升。',
        blocks: [
          m1,
          { type: 'equation', kind: 'behavior', title: '工资设定关系 WS', lines: ['W = P^e · F(u, z)，　F_u < 0，F_z > 0', '示意线性形式：F(u,z) = 1 − αu + z，α > 0'], symbols: [{ sym: 'W', meaning: '名义工资', unit: '元/小时' }, { sym: 'P^e', meaning: '工资设定时预期的价格水平', unit: '价格指数' }, { sym: 'u', meaning: '失业率', unit: '比例' }, { sym: 'z', meaning: '其他影响工资设定的因素：救济、最低工资、就业保护、工会', unit: '无量纲，外生' }], note: '示意：F 的具体形式与 α 的经验值未知，线性式只用于演示。F 对 u 对称，不描述名义工资向下刚性。' },
          { type: 'details', summary: '两种微观解释：议价与效率工资（它们共同预测什么）', blocks: [{ type: 'text', paragraphs: ['**议价**：失业者越多，工人被替代的威胁越可信、失业越痛，议价力量越弱，要求的实际工资越低。', '**效率工资**：企业为了提高努力、留任率而主动付高于保留工资的工资；失业越高，被解雇的代价越大，企业不必付那么高。（Shapiro–Stiglitz (1984) 是此类模型的经典文献，书目已核对。）', '**共同预测**：W/P^e 随 u 递减、随 z 递增，即 WS 的形状。区别在机制，宏观层面难以分辨。'] }, { type: 'callout', tone: 'counter', paragraphs: ['长期失业者是“局外人”，对在职者的谈判不施压，u 上升对工资的压力会变小（hysteresis 讨论）。全球化也可能使部分行业 WS 对本国 u 不敏感。'] }] },
          { type: 'details', summary: 'M1 工资设定链的文字版（含两个方向与反馈）', blocks: [{ type: 'text', paragraphs: ['1. 繁荣 → 劳动需求↑ → u↓。', '2. u↓ → 失业者更易找到新工作 → 工人被替代的威胁↓、失业代价↓ → 议价力量↑；企业为留人、降离职愿付更高工资。', '3. → W/P^e 沿 F 上升。', '4. 反方向：衰退 u↑ → 工资压力↓（但名义工资向下刚性使反应不对称，WS 的 F 无法描述）。', '5. 反馈：W↑ → 成本↑ → 企业提价（PS）→ P↑ → 若 P^e 上调，W 再上调（工资–价格螺旋，03.2 展开）。'] }] }
        ] },
      { id: 'price', title: '价格设定（PS）：企业愿付多少实际工资', lead: '企业对成本加成定价，这决定了它们“愿付”的实际工资，且与失业率无关。',
        blocks: [
          priceDiagram,
          { type: 'equation', kind: 'behavior', title: '价格设定关系 PS', lines: ['P = (1 + μ) W　⇔　W/P = 1/(1 + μ)', '补充推广（Y = A·N）：P = (1+μ)W/A，W/P = A/(1+μ)'], symbols: [{ sym: 'μ', meaning: '加成，由商品市场竞争程度决定', unit: '比率，外生' }, { sym: 'A', meaning: '劳动生产率', unit: '产出/人' }], note: '基线 A=1，Y=N，劳动为唯一投入，边际成本 = W，μ ≥ 0。完全竞争时 μ=0。A≠1 的推广是补充，非基线。' },
          { type: 'details', summary: 'M2 价格设定链（含反方向）', blocks: [{ type: 'text', paragraphs: ['1. 企业对成本（W）加成 μ 定价：P=(1+μ)W。', '2. 竞争↑ → μ↓ → 同样 W 下 P 更低 → 均衡实际工资 1/(1+μ)↑。', '3. 反向：市场集中度↑ → μ↑ → W/P↓。', '例外：原材料等成本冲击使边际成本不只是 W，需要扩展（03.3）。'] }] }
        ] },
      { id: 'equilibrium', title: '自然失业率：WS 与 PS 的交点', lead: '当 P^e=P，工人要求的实际工资等于企业愿付的实际工资，这时的失业率就是自然失业率。',
        blocks: [
          wsPs,
          { type: 'equation', kind: 'equilibrium', title: '自然失业率与均衡实际工资', lines: ['F(u_n, z) = 1/(1 + μ)', '示意线性式：u_n = [1 + z − 1/(1+μ)] / α', '均衡实际工资：W/P = 1/(1+μ)'], note: '仅在 P^e=P（中期）成立。均衡实际工资与 z、α 无关（基线假设：水平 PS、A=1）。' },
          { type: 'derivation', title: '推出 u_n 并做比较静态', assumptions: ['P^e = P', 'F(u,z) = 1 − αu + z（示意）', 'PS：W/P = 1/(1+μ)，水平线'], steps: [{ expr: 'W/P = F(u, z)', why: 'WS，令 P^e = P' }, { expr: 'F(u_n, z) = 1/(1+μ)', why: '与 PS 联立' }, { expr: '1 − α·u_n + z = 1/(1+μ)', why: '代入示意线性式' }, { expr: 'u_n = [1 + z − 1/(1+μ)]/α', why: '解出 u_n' }, { expr: '∂u_n/∂z = 1/α > 0；∂u_n/∂μ = 1/[α(1+μ)²] > 0', why: '比较静态' }], result: 'z↑：u_n↑，W/P 不变。μ↑：u_n↑，W/P↓。两者都抬高 u_n，所以只看失业率无法区分来源，要看实际工资。' },
          { type: 'table', title: '示意算例（α=2；全部为示意）', head: ['情形', 'z', 'μ', '1/(1+μ) = W/P', 'u_n', '劳动份额（Y=N）'],
            rows: [['A 基准', '0', '0.10', '0.9091', '4.55%', '90.9%'], ['B z 上升（救济更慷慨）', '0.02', '0.10', '0.9091（不变）', '5.55%', '90.9%'], ['C μ 上升（竞争减弱）', '0', '0.20', '0.8333（下降）', '8.33%', '83.3%'], ['D μ 下降（竞争加剧）', '0', '0.05', '0.9524（上升）', '2.38%', '95.2%']],
            note: '检验 A：u_n=(1−0.9091)/2=0.04545，WS 在该点：1−2×0.04545=0.9091。示意数字，不是任何国家的估计。' },
          { type: 'details', summary: 'M3–M5：均衡链与比较静态（含 u≠u_n 的情形）', blocks: [{ type: 'text', paragraphs: ['**M3**：P^e=P 时，WS 给出工人要求的实际工资（随 u 降），PS 给出企业愿付的实际工资（水平）。若 u<u_n：要求高于可付，企业提价，实际工资被压回 1/(1+μ)，若预期调整则通胀持续（03.2）。若 u>u_n：反向，通胀下降（03.2）。因此 u_n 是 WS 与 PS 的交点，而不是计划产出或“最优”失业率。', '**M4（z 上升）**：救济↑ → 失业代价↓ → WS 上移 → 给定 u 要求的 W/P↑ → 交点右移（u_n↑）→ 实际工资不变（PS 水平）。福利政策的“成本”体现在更高 u_n，而不是更低工资。', '**M5（μ 上升）**：集中度/监管 → μ↑ → PS 下移 → 均衡 W/P↓ → 沿 WS 右移（u↑）直到 F(u,z)=新 W/P → u_n↑，W/P↓。'] }] },
          { type: 'callout', tone: 'note', title: '术语与桥接：NAIRU 与自然产出', paragraphs: ['文献里常把自然失业率与 NAIRU（non-accelerating inflation rate of unemployment，非加速通胀失业率）并用；两者的区别留到 03.2。有了 u_n，就可以得到自然就业与自然产出：基线 Y=N 下，自然产出 Y_n = L(1 − u_n)（L 为劳动力）。把它接进总需求是 03.4 的内容。'] },
          linkRow([['03.2', '菲利普斯曲线：P^e≠P、NAIRU 与自然失业率的区别'], ['03.3', '预期与供给冲击'], ['03.4', 'IS-LM-PC：把 u_n 与 Y_n 接进总需求']]),
          { type: 'callout', tone: 'counter', title: '这个比较静态的边界', paragraphs: ['若 μ 随失业或产出变化（PS 不水平），或生产率 A 变化而 WS 不随之调整，实际工资结论会变。若失业救济附带强制求职与时限（积极劳动力市场政策），z 对 u_n 的作用减弱。当 P^e≠P 时 u≠u_n，工资与价格向何处走，留给 03.2。'] },
          { type: 'callout', tone: 'pitfall', title: '三个常见误解', paragraphs: ['“救济慷慨 → 实际工资下降”：基线里 z↑ 使 u_n↑，实际工资不变，由 PS 决定；说“工资下降”混淆了名义/实际，或混淆 WS 与 PS。', '“竞争加剧 → 失业增加”：相反，μ↓ → u_n↓，实际工资↑。', '“自然失业率不变/最优”：它是 WS=PS 的结果，随 z、μ 变化，不是福利最优，也不是政策目标；降低 u_n 靠结构政策，总需求政策只能暂时使 u≠u_n。'] },
          { type: 'details', summary: '补充：生产率与劳动份额的最小推论（非基线）', blocks: [{ type: 'text', paragraphs: ['若 Y=AN 且 WS 改为 W=P^e·A·F(u,z)，则均衡 W/P=A/(1+μ)，A 上升使实际工资上升；若 WS 不随 A 调整（工资粘性），短期 u 下降。基线令 A=1，所以本页的比较静态不涉及生产率。'] }] }
        ] },
      { id: 'matching', title: '匹配、紧张度与 Beveridge 曲线', lead: '招聘需要搜寻与匹配：失业和空缺可以同时存在，它们的关系就是 Beveridge 曲线。',
        blocks: [
          bevToy,
          { type: 'equation', kind: 'behavior', title: '匹配函数与紧张度', lines: ['H = m(U, V) = ψ · U^a · V^(1−a)', 'θ = V/U', 'f = H/U = ψ·θ^(1−a)　q = H/V = ψ·θ^(−a)'], symbols: [{ sym: 'ψ', meaning: '匹配效率', unit: '无量纲' }, { sym: 'a', meaning: '失业者的弹性，0<a<1', unit: '无量纲' }, { sym: 'f', meaning: '失业者找到工作的概率', unit: '比例/月' }, { sym: 'q', meaning: '空缺被填上的概率', unit: '比例/月' }], note: '柯布–道格拉斯与规模报酬不变是常见假设，不是定理。θ=V/U 是恒等式（定义）。' },
          { type: 'derivation', title: '为什么 f 只取决于 θ', assumptions: ['规模报酬不变', '柯布–道格拉斯形式'], steps: [{ expr: 'f = H/U = ψ·U^a·V^(1−a)/U', why: '定义' }, { expr: 'f = ψ·(V/U)^(1−a) = ψ·θ^(1−a)', why: 'U^a/U = U^(a−1)，与 V^(1−a) 合并' }, { expr: 'q = H/V = ψ·θ^(−a)', why: '同理' }], result: 'θ↑：求职者更容易找到工作（f↑），企业更难填空缺（q↓）。' },
          { type: 'equation', kind: 'equilibrium', title: 'Beveridge 曲线（稳态）', lines: ['s(1 − u)·L = H(u, v)　⇒　v = [ s(1−u) / (ψ·u^a) ]^(1/(1−a))'], note: '示意玩具模型：给定 s、ψ，u 与 v 负相关且凸向原点；s↑ 或 ψ↓ 使曲线外移。v 的口径（V/(E+V) 还是 V/L）影响曲线形状，用 JOLTS 空缺率时要说明口径。' },
          bevReal,
          colorMatch(),
          { type: 'text', paragraphs: ['**阅读**：2020-03→04 几乎水平向右（u 暴涨，v 小降），是裁员冲击；2020-07→2021 年向上（v 暴涨）而 u 缓降；2022-03→2024-04，v 从 7.5% 降到 4.6%，u 只从 3.7% 到 3.9%，轨迹沿接近“垂直”的上段下移。'] },
          { type: 'callout', tone: 'counter', title: '沿曲线 vs 曲线移动', paragraphs: ['沿曲线移动代表周期（总需求）；曲线移动代表匹配效率或离职率的变化（错配、保险、居家等是候选解释）。2021–2023 年两者可能并存，仅用 u、v 两个变量无法分离，需要与 H/U、θ 等直接测量对照；本页不对成因下结论。'] },
          { type: 'details', summary: 'M6 Beveridge 轨迹与反馈', blocks: [{ type: 'text', paragraphs: ['1. 需求冲击：沿曲线移动；结构冲击：曲线移动。', '2. 反馈：v↑ → 企业招人更难 → 工资提高（WS）→ 部分抵消需求，也可能是通胀来源（03.2）。', '3. 反向：v↓ → 招聘↓ → 失业者更难找工作 → u↑ → 消费↓ → 总需求↓ → v 进一步↓（需求侧反馈，03.4）。'] }] }
        ] },
      { id: 'duration', title: '失业持续时间与 hysteresis（补充）', lead: '失业不只有多少，还有多久：持续时间既受流入速度影响，也可能反过来改变匹配效率。',
        blocks: [
          durChart,
          colorMatch(),
          { type: 'table', title: '美国失业持续时间（CPS，周）', head: ['时间', '平均', '中位', '≥27 周（千人）', '占失业者'], rows: [['2019-12', '20.7', '9.1', '1,188', '20.3%'], ['2020-04', '7.2', '2.2', '910', '3.9%'], ['2021-04', '–', '–', '4,079', '41.8%'], ['2022-03', '24.2', '8.8', '1,386', '23.0%'], ['2023-04', '20.9', '8.7', '1,076', '18.7%'], ['2023-12', '22.2', '9.4', '1,273', '20.1%']], note: '来源：FRED（UEMPMEAN、UEMPMED、UEMP27OV、UNEMPLOY），月度，季调，选取月份。' + VINT + '。“–”：该月平均与中位未取。占比为本页相除。' },
          { type: 'callout', tone: 'data', paragraphs: ['2020-04 失业人数从 2020-02 的约 5.75 百万升到 23.08 百万，平均持续时间却降到 7.2 周（中位 2.2 周）：新失业者（短持续时间）涌入，稀释平均值。一年后 ≥27 周占比升到 41.8%。'] },
          hyst,
          { type: 'details', summary: 'M7 文字版', blocks: [{ type: 'text', paragraphs: ['经济下滑 → 招聘↓ → 平均失业时间↑ → 长期失业者技能折损 → 匹配效率↓ → 曲线外移 → u_n↑（hysteresis，补充假说）。若失业来自短期周转（临时裁员后召回），无此效应。本页不引用 hysteresis 的幅度估计。'] }] }
        ] },
      { id: 'intl', title: '国际比较：美欧失业率并非一成不变', lead: 'WS–PS 把国别差异归于 z（救济、保护、工会）与 μ（产品市场管制），但数据本身先要看清。',
        blocks: [
          oecdChart,
          colorMatch([['美国', 'var(--c0)'], ['德国', 'var(--c1)'], ['日本', 'var(--c2)'], ['法国', 'var(--c3)'], ['西班牙', 'var(--c4)'], ['英国', '#f08bd0', true], ['意大利', '#b8c4d4', true]]),
          { type: 'table', title: '数据表（年均，%）', head: ['年份', '美', '法', '德', '西', '英', '日', '意'], rows: [['1985', '7.19', '–', '6.19', '–', '–', '2.62', '–'], ['2000', '3.99', '–', '7.76', '13.92', '5.46', '4.72', '10.58'], ['2010', '9.62', '8.87', '6.97', '19.86', '7.87', '5.05', '8.36'], ['2013', '7.38', '9.92', '5.23', '26.09', '7.60', '4.03', '12.15'], ['2019', '3.67', '8.41', '3.14', '14.11', '3.84', '2.35', '9.95'], ['2023', '3.63', '7.33', '3.06', '12.18', '4.05', '2.57', '7.63'], ['2025', '4.29', '7.70', '3.82', '10.51', '4.85', '2.51', '6.13']], note: '“–”：该序列在 FRED 起点之前无数据。来源与口径见图注。' },
          { type: 'callout', tone: 'data', title: '从数据能读出什么', paragraphs: ['(1) 2019 年德国（3.14%）低于美国（3.67%），西班牙仍高（14.11%）。(2) 西班牙 2013 年 26.09%，2025 年 10.51%；意大利 12.15% → 6.13%。(3) 欧洲内部差异很大，路径各不相同，所以“欧洲失业率高”不是一个单一的永恒事实。'] },
          { type: 'callout', tone: 'counter', title: '“冲击还是制度”：有争议，页面不下结论', paragraphs: ['理论上，WS–PS 里持久的国别差异应来自 z 与 μ 的差异。文献（摘要层面）：Blanchard–Wolfers (2000，Economic Journal 110(462)) 认为冲击与制度的交互作用才能同时解释欧洲失业的上升与国别差异；也有文献强调制度本身的作用。本页只核对了摘要，未读全文，也没有为数据中的下降给出原因。'] }
        ] },
      { id: 'labshare', title: '补充：劳动份额与垄断买方视角', lead: '以下内容超出基线 WS–PS，属于补充视角，证据都有争议。',
        blocks: [
          lsChart,
          colorMatch(),
          { type: 'equation', kind: 'identity', title: '劳动份额', lines: ['s_L = W·N/(P·Y)', 'Y = A·N 时：s_L = (W/P)/A；PS 下 s_L = 1/(1+μ)'], note: '恒等式加 PS 假设。在 WS–PS 的语言里，μ↑（集中度上升）使 1/(1+μ) 下降。' },
          { type: 'callout', tone: 'counter', title: '劳动份额下降不是只有一个原因', paragraphs: ['高加成的“超级明星企业”份额上升（Autor, Dorn, Katz, Patterson & Van Reenen, 2020, QJE 135(2):645–709）是被提出的主因之一；技术与资本深化、全球化、工会衰落、测量问题也被讨论。这些是假说，本页不分配各因素的贡献。'] },
          { type: 'details', summary: '垄断买方（monopsony）视角：补充，非基线', blocks: [{ type: 'text', paragraphs: ['基线 WS–PS 中，企业在商品市场定价，在劳动市场按 WS 付工资。垄断买方视角把“企业在劳动市场的市场力量”显式化：雇主面对向上倾斜的劳动供给，工资低于边际产品价值，加成取决于劳动供给弹性 ε：W = MRPL·ε/(1+ε)（MRPL 为边际收益产品，ε 为劳动供给弹性；理论上的标准结果）。', '实证方面，Azar, Marinescu & Steinbaum (2022, Journal of Human Resources 57(S):S167–S199) 用在线招聘数据，发现劳动市场集中度与招聘工资负相关。具体弹性估计在不同版本中不同、本页未核对已发表版，所以这里不引用数值，也不把它当作定论；结果对市场定义（职业×通勤区）和仅含有工资的招聘样本敏感。', '与 WS–PS 的关系：集中度同时影响 z（议价）与有效 μ，二者在 WS–PS 里难以区分，这是模型不能直接识别的地方。'] }] }
        ] },
      { id: 'summary', title: '关系总表、误解与模型边界', lead: '把本课每一条有方向的关系放在一起，标出类型、符号、时间尺度与例外。',
        blocks: [
          { type: 'table', title: '关系总表', head: ['关系', '类型', '符号', '时间尺度', '假设与例外'],
            rows: [
              ['R1 E+U → L', '恒等式', '恒等', '即时', 'CPS 定义'],
              ['R2 U/L → u', '恒等式', '恒等', '即时', '失业者变少也可能因退出劳动力'],
              ['R3 u↑ → 议价力量↓ → 要求的 W/P↓', '行为', '−', '季度–年', '议价模型；局内人–局外人使压力变小'],
              ['R4 u↑ → 失业代价↑ → 努力↑ → 企业可付更低效率工资', '行为', '−', '季度–年', '监督不完美；救济慷慨则纪律效果弱（经 z）'],
              ['R5 z↑ → WS 上移 → 给定 u 要求的 W/P↑', '政策/行为', '+', '年', 'z 外生；积极劳动力市场政策使作用减弱'],
              ['R6 μ↑ → PS 下移 → 均衡 W/P↓', '行为', '−', '年', 'μ 对工资外生；内生 μ 需另建模'],
              ['R7 WS、PS 同时成立 → u_n', '均衡', '见 R5–R6', '中期', 'P^e=P；否则 u≠u_n（03.2）'],
              ['R8 z↑ → u_n↑，W/P 不变', '均衡', 'u_n：+；W/P：0', '中期', 'PS 水平；PS 非水平时实际工资会变'],
              ['R9 μ↑ → u_n↑，W/P↓', '均衡', 'u_n：+；W/P：−', '中期', '与 R8 对照，实际工资可区分来源'],
              ['R10 生产率 A↑ → W/P = A/(1+μ)↑（补充）', '均衡', '+', '中长期', '基线 A=1；WS 不调整则短期 u 下降'],
              ['R11 V↑、U↓ → 匹配 H↑', '行为', '+', '月', '错配时 V 与 U 可同时高'],
              ['R12 总需求↑ → v↑、u↓（沿曲线）', '周期', 'v：+；u：−', '季度', '匹配效率不变'],
              ['R13 匹配效率↓ → Beveridge 曲线外移', '行为', '+（u）', '年', '只看 u–v 难以与周期移动区分'],
              ['R14 失业时间↑ → 技能折损 → 找工作难 → 失业时间↑', '反馈', '+', '年', 'hysteresis 假说；短期周转无此效应'],
              ['R15 u↑ → W↓ → 成本↓ → P↓', '反馈', '−', '中期', '03.2 展开'],
              ['R16 μ↑ → 劳动份额↓（= 1/(1+μ)；W/P=A/(1+μ) 时 A 约去）', '恒等式+行为', '−', '长期', '补充；也可来自技术、资本深化、测量']
            ] },
          { type: 'callout', tone: 'pitfall', title: '其他误解', paragraphs: ['“沿 Beveridge 曲线移动 = 结构变化”：错，沿曲线是周期，曲线移动才是结构/匹配变化。', '“失业率下降总导致通胀”：取决于 P^e、u 与 u_n 的关系（03.2）。', '“欧洲高失业来自制度僵硬”：数据路径分化（见国际比较），且文献有争议；本页不下结论。'] },
          { type: 'callout', tone: 'counter', title: '本模型解释不了什么', paragraphs: ['(a) 名义工资向下刚性与不对称调整；(b) 生产率变化与工资的关系（基线 A=1）；(c) F 为何取这种形式；(d) 内生 μ；(e) 劳动力进出与异质工人；(f) 非工资报酬、平台用工、移民；(g) 垄断买方等压低工资的机制；(h) 劳动份额的长期趋势。'] },
          { type: 'callout', tone: 'note', title: '后续课程', paragraphs: ['03.2：P^e≠P 时的动态、失业与通胀；03.3：预期与供给冲击；03.4：把 u_n 接进总需求；04.4：分配与劳动份额。（可点击下方按钮跳转）'] },
          linkRow([['03.2', '菲利普斯曲线'], ['03.3', '预期与供给冲击'], ['03.4', 'IS-LM-PC'], ['04.4', '人口与分配（劳动份额）']])
        ] }
    ],
    quiz: [
      { type: '计算', q: 'CPS：就业 150 百万，失业 6 百万，不在劳动力 94 百万。失业率 u 是多少（%，保留两位）？', answer: 3.85, tol: 0.05, unit: '%', why: 'L=150+6=156，u=6/156=3.85%。分母是劳动力 L，不是人口（250 百万）。参与率=156/250=62.4%，就业人口比=150/250=60.0%。', section: 'stocks' },
      { type: '计算', q: '两态模型：s=2%/月，f=30%/月。稳态失业率是多少（%）？', answer: 6.25, tol: 0.05, unit: '%', why: 'u*=s/(s+f)=0.02/0.32=6.25%。若 f 降到 20%，u*=0.02/0.22=9.09%。', section: 'stocks' },
      { type: '计算', q: '示意：F=1−2u+z，μ=0.25，z=0.05。自然失业率 u_n 是多少（%）？', answer: 12.5, tol: 0.05, unit: '%', why: '1/(1.25)=0.8；u_n=(1+0.05−0.8)/2=0.125=12.5%。检验 WS：1−2×0.125+0.05=0.8，与 PS 相等。均衡实际工资是 0.8。', section: 'equilibrium' },
      { type: '场景', q: '其他不变，政府降低失业救济（z↓）。在基线 WS–PS 里：', options: ['u_n↓，均衡实际工资不变', 'u_n↓，均衡实际工资上升', 'u_n 不变，实际工资下降', 'u_n↑，实际工资下降'], answer: 0, why: 'z 只移动 WS，PS 水平线不动，所以 u_n 下降而实际工资不变。若说“工资下降”是混淆了 WS 与 PS。', section: 'equilibrium' },
      { type: '场景', q: '反垄断使 μ 从 0.25 降到 0.10（z=0.05，α=2）。均衡实际工资和 u_n 如何变化？', options: ['W/P 从 0.8 升到约 0.909；u_n 降到约 7.05%', 'W/P 不变；u_n 降到约 7.05%', 'W/P 从 0.8 降到约 0.909；u_n 升高', 'W/P 升高；u_n 也升高'], answer: 0, why: 'PS 上移：1/1.1=0.9091；u_n=(1+0.05−0.9091)/2=7.05%。交点沿 WS 向左，u_n 下降。', section: 'equilibrium' },
      { type: '概念', q: '观察到自然失业率上升，同时均衡实际工资下降。哪一种变动更符合？', options: ['μ 上升（竞争减弱）', 'z 上升（救济更慷慨）', '生产率不变、z 下降', '两者都无法解释'], answer: 0, why: 'z 上升使 u_n 上升但实际工资不变；μ 上升使 PS 下移，W/P 下降且 u_n 上升。', section: 'equilibrium' },
      { type: '图表', q: '图（Beveridge 轨迹）显示 2022-03 → 2024-04，v 从 7.5% 降到 4.6%，u 从 3.7% 到 3.9%。本页能下的结论是：', options: ['v 大降而 u 几乎没变；成因（沿曲线还是曲线移动）仅凭两个点无法判断', '这证明匹配效率已恢复到疫情前', '这证明自然失业率必然上升了 1.3 个百分点', '这证明总需求没有任何变化'], answer: 0, why: '仅凭 u–v 两个变量无法分离周期与结构变化；摘要层面的警告（降低空缺需要伴随失业上升）与事后至 2024-04 的 u 仅从 3.4% 升到 3.9% 并存，本页不下成因结论。', section: 'matching' },
      { type: '图表', q: '2020-04 失业人数从约 5.75 百万升到 23.08 百万，平均失业持续时间却从约 21 周降到 7.2 周。这矛盾吗？', options: ['不矛盾：新失业者（持续时间短）大量涌入，稀释了平均值', '矛盾：数据一定错了', '不矛盾：因为失业者都立即找到了工作', '矛盾：除非长期失业者全部退出'], answer: 0, why: '持续时间要与流入速度一起读；2020-04 中位数仅 2.2 周，一年后 ≥27 周占比升到 41.8%。', section: 'duration' },
      { type: '概念', q: '效率工资与议价对 WS 的解释有什么共同预测？', options: ['W/P^e 随 u 递减、随 z 递增', '工资一定等于保留工资', '失业率越高工资越高', '二者都认为实际工资由 u 唯一决定而与 z 无关'], answer: 0, why: '议价：失业高则工人力量弱；效率工资：失业高则被解雇代价大，企业不必付高工资。机制不同，但 F 的符号相同。', section: 'wage' },
      { type: '概念', q: '为什么自然失业率不是政策目标？', options: ['它是 WS 与 PS 的交点，由 z、μ 等结构因素决定，不是“最优”', '因为它永远等于 0', '因为总需求政策可以永久降低它', '因为它由央行直接设定'], answer: 0, why: '降低 u_n 需要改变 z 或 μ（结构政策）；总需求政策只能暂时使 u≠u_n，并改变通胀（03.2）。', section: 'equilibrium' },
      { type: '计算', q: 'JOLTS 2019-12：招聘 5,951k，总离职 5,771k，辞职 3,487k，裁员解雇 1,931k。其他离职是多少（千人）？', answer: 353, tol: 0.5, unit: '千人', why: 'O=S−Q−LD=5,771−3,487−1,931=353k；招聘−离职=+180k。2020-04 类似：370k，招聘−离职=−7,502k。', section: 'jolts' },
      { type: '场景', q: '对比两个劳动力市场：A 的 s=3%、f=50%，B 的 s=0.5%、f=8%。稳态失业率与平均持续时间？', options: ['A：5.7%，约 2 个月；B：5.9%，约 12.5 个月，失业率相近但“失业的样子”完全不同', 'A 的失业率远高于 B', 'A 与 B 的平均持续时间相同', 'B 的失业率低于 3%'], answer: 0, why: 'u_A=0.03/0.53=5.66%，1/f=2 个月；u_B=0.005/0.085=5.88%，1/f=12.5 个月。只看失业率看不出是短期周转还是长期失业。', section: 'stocks' }
    ],
    sources: [
      { label: 'FRED：UNRATE、UNEMPLOY、UEMPMEAN、UEMPMED、UEMP27OV（BLS CPS）', url: 'https://fred.stlouisfed.org/series/UNRATE', note: '2026-12-05 取数，当时 vintage；季调月度' },
      { label: 'FRED：JTSJOL、JTSJOR、JTSHIL、JTSTSL、JTSQUL、JTSLDL（BLS JOLTS）', url: 'https://fred.stlouisfed.org/series/JTSJOR', note: '2026-12-05 取数；系列标题已核对；JOLTS 年度基准修订' },
      { label: 'BLS：JOLTS 概览', url: 'https://www.bls.gov/jlt/jltover.htm', note: '样本规模、参考期' },
      { label: 'BLS：JOLTS 定义', url: 'https://www.bls.gov/jlt/jltdef.htm', note: '空缺、招聘、辞职、裁员、离职的定义' },
      { label: 'BLS 手册：JOLTS 率的计算', url: 'https://www.bls.gov/opub/hom/jlt/calculation.htm', note: '空缺率分母 = 就业 + 空缺' },
      { label: 'FRED：LRUNTTTTUSA156S 等（OECD 年均失业率）', url: 'https://fred.stlouisfed.org/series/LRUNTTTTUSA156S', note: '系列标题已核对；各国口径可比性本页未核对' },
      { label: 'FRED：PRS85006173（非农企业部门劳动份额指数）', url: 'https://fred.stlouisfed.org/series/PRS85006173', note: '基期 2017=100（FRED 页面已核对）' },
      { label: 'Blanchard, Domash & Summers (2022), PIIE Policy Brief 22-7', url: 'https://www.piie.com/publications/policy-briefs/bad-news-fed-beveridge-space', note: '仅摘要层面核对，未读全文' },
      { label: 'Blanchard & Wolfers (2000), Economic Journal 110(462)', url: 'https://www.nber.org/papers/w7282', note: '书目已核对；仅读摘要' },
      { label: 'Shapiro & Stiglitz (1984), AER 74(3):433–444', url: 'https://econpapers.repec.org/RePEc:aea:aecrev:v:74:y:1984:i:3:p:433-44', note: '书目已核对' },
      { label: 'Azar, Marinescu & Steinbaum (2022), JHR 57(S):S167–S199', url: 'https://econpapers.repec.org/RePEc:uwp:jhriss:v:57:y:2022:i:s:p:s167-s199', note: '书目已核对；本页不引用具体弹性' },
      { label: 'Autor, Dorn, Katz, Patterson & Van Reenen (2020), QJE 135(2):645–709', url: 'https://researchonline.lse.ac.uk/id/eprint/104480', note: '书目已核对' }
    ],
    related: [{ id: '01.3', why: '失业率、通胀与潜在产出口径' }, { id: '03.2', why: 'P^e≠P 时的动态：菲利普斯曲线' }, { id: '03.3', why: '预期与供给冲击' }, { id: '03.4', why: '把 u_n 与 Y_n 接进总需求' }, { id: '04.4', why: '分配与劳动份额的长期趋势' }]
  });
})();
