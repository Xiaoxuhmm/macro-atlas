/* FORMAT EXEMPLAR (small, but every block type used once). Real lessons are much deeper than this.
   Load while developing:  index.html?script=docs/example-lesson.js#/01.1  — or  node tools/qa.js 01.1 --script docs/example-lesson.js */
Atlas.register({
  id: '01.1',
  summary: '示例课：用部门余额恒等式演示图、参数、推导和测验的写法。',
  objectives: ['写出部门余额恒等式并说明每一项的符号', '判断恒等式与因果关系的区别'],
  prerequisites: [],
  blanchard: '示例（非真实教材映射）',
  sections: [
    { id: 'balances', title: '三个部门的净借贷必须相抵', lead: '一国对外净借出，等于国内私人部门和政府净借出之和。',
      blocks: [
        { type: 'text', paragraphs: ['先看图：箭头方向表示**资金净借出**的方向。拖动滑块，看数字如何被恒等式强制联动。'] },
        { type: 'diagram', title: '部门余额图', question: '政府赤字扩大时，私人部门和国外部门的净借贷必须怎样变化？',
          w: 720, h: 300,
          nodes: [
            { id: 'priv', x: 120, y: 150, w: 150, label: '私人部门', sub: '', kind: 'actor', info: { what: '居民与企业合并。净借出 = 储蓄 − 投资。', formula: 'S − I', example: '居民多存钱、企业少投资，则私人部门净借出为正。', pitfall: '企业投资为正并不意味着“净借入”，要看它同时有多少内部储蓄。' } },
            { id: 'gov', x: 360, y: 60, w: 150, label: '政府', sub: '', kind: 'actor', info: { what: '一般政府。净借出 = 税收 − 支出。', formula: 'T − G', example: '赤字时 T−G<0，政府是净借入方。' } },
            { id: 'row', x: 600, y: 150, w: 150, label: '国外', sub: '', kind: 'actor', info: { what: '其余世界。本国经常账户盈余 = 对国外净借出。', formula: 'CA = X − M + 净要素收入与转移', counter: '“国外”不是一个国家，是所有非居民的合计。' } }
          ],
          edges: [
            { id: 'p2g', from: 'priv', to: 'gov', kind: 'money', label: '购买国债等', bend: -25, info: { what: '私人部门把储蓄借给政府，形成政府债务。', sign: '赤字越大，该箭头越粗。', assumption: '只讲余额：具体是购买国债还是通过银行间接融资，由金融结构决定。', counter: '如果政府赤字由国外投资者融资，则该箭头会转为国外→政府。' } },
            { id: 'p2r', from: 'priv', to: 'row', kind: 'money', label: '对外净借出', bend: 30, info: { what: '经常账户盈余的另一面：本国居民净增持国外资产。', sign: '= S−I−(G−T)', counter: '经常账户盈余不等于“更健康”，要看资金投向与期限。' } },
            { id: 'g2r', from: 'gov', to: 'row', kind: 'identity', label: '', info: { what: '占位边，演示 identity 样式。', counter: '真实课程不要放没有意义的边。' } }
          ],
          controls: [
            { id: 's', label: '私人储蓄/GDP', min: 10, max: 35, step: 0.5, value: 22, unit: '%' },
            { id: 'i', label: '私人投资/GDP', min: 10, max: 35, step: 0.5, value: 20, unit: '%' },
            { id: 'd', label: '政府赤字/GDP', min: -4, max: 12, step: 0.5, value: 4, unit: '%' }
          ],
          compute: v => { const ca = v.s - v.i - v.d; return {
            readouts: [{ label: '私人净借出 S−I', value: v.s - v.i, unit: '% GDP' }, { label: '政府净借出 T−G', value: -v.d, unit: '% GDP', tone: v.d > 0 ? 'warn' : '' }, { label: '经常账户 CA', value: ca, unit: '% GDP', tone: ca < 0 ? 'bad' : 'good' }],
            nodes: { priv: { sub: `S−I = ${(v.s - v.i).toFixed(1)}%` }, gov: { sub: `T−G = ${(-v.d).toFixed(1)}%` }, row: { sub: `CA = ${ca.toFixed(1)}%` } },
            edges: { p2g: { width: 1.5 + Math.max(0, v.d) * 0.5, label: `借给政府 ${v.d.toFixed(1)}%` }, p2r: { width: 1.5 + Math.abs(ca) * 0.5, label: ca >= 0 ? `净借给国外 ${ca.toFixed(1)}%` : `向国外净借入 ${(-ca).toFixed(1)}%` }, g2r: { active: false } },
            message: ca < 0 ? '经常账户赤字：国内总支出大于总收入，差额由国外融资。这是恒等式，不说明谁是原因。' : '' }; } },
        { type: 'equation', kind: 'identity', title: '部门余额恒等式', lines: ['(S − I) + (T − G) ≡ CA'], symbols: [{ sym: 'S', meaning: '私人储蓄', unit: '% GDP' }, { sym: 'I', meaning: '私人投资', unit: '% GDP' }, { sym: 'T−G', meaning: '政府净余额', unit: '% GDP' }, { sym: 'CA', meaning: '经常账户余额', unit: '% GDP' }], note: '这是核算恒等式，不是行为方程。' },
        { type: 'derivation', title: '从支出恒等式得到部门余额', assumptions: ['封闭或开放均可；这里为简化，净要素收入与转移并入 X−M'],
          steps: [{ expr: 'Y ≡ C + I + G + (X − M)', why: '支出法 GDP' }, { expr: 'Y − T − C ≡ S', why: '私人储蓄 = 可支配收入 − 消费' }, { expr: 'S ≡ Y − T − C ⇒ Y − C ≡ S + T', why: '移项' }, { expr: 'S + T ≡ I + G + (X − M)', why: '代入第一行' }, { expr: '(S − I) + (T − G) ≡ X − M', why: '整理' }], result: '净借贷之和等于净出口（含要素收入则为 CA）。' },
        { type: 'callout', tone: 'identity', paragraphs: ['该式对任何经济体、任何时刻成立。不能由它推出“政府赤字导致贸易赤字”——这需要行为假设。'] }
      ] },
    { id: 'multiplier', title: '支出乘数如何随边际消费倾向变化', lead: '一个行为模型（不是恒等式）：需要前提。',
      blocks: [
        { type: 'chart', title: '乘数曲线', question: '边际消费倾向 c 从 0.5 升到 0.9，乘数变化多大？', w: 720, h: 380,
          x: { min: 0, max: 0.95, label: '边际消费倾向 c', digits: 1, ticks: 5 }, y: { min: 0, max: 12, label: '乘数 1/(1−c(1−t))', digits: 0 },
          controls: [{ id: 't', label: '税率 t', min: 0, max: 0.5, step: 0.05, value: 0.2, digits: 2 }, { id: 'c', label: '当前 c', min: 0.3, max: 0.9, step: 0.05, value: 0.7, digits: 2 }],
          compute: v => { const m = c => 1 / (1 - c * (1 - v.t)); const pts = []; for (let c = 0; c <= 0.9501; c += 0.01) pts.push([c, m(c)]);
            return { series: [{ id: 'mult', label: '乘数', pts, labelAt: 'start', labelDy: -10, info: { what: '简单凯恩斯交叉模型中，自主支出变动一单位引起的均衡产出变动。', formula: '1/(1−c(1−t))', assumption: '价格固定、有闲置产能、利率不变、无进口。', counter: '充分就业或央行加息抵消时，乘数显著更小。' } }],
              marks: [{ id: 'now', label: `c=${v.c.toFixed(2)} → ${m(v.c).toFixed(2)}`, x: v.c, y: m(v.c), info: { what: '当前参数下的乘数。', formula: `1/(1−${v.c}×${(1 - v.t).toFixed(2)})`, example: '政府购买增加10，则均衡产出增加约 10×乘数。' } }],
              readouts: [{ label: '乘数', value: m(v.c), digits: 2 }] }; } },
        { type: 'table', title: '三类关系', head: ['类别', '例子', '性质'], rows: [['核算恒等式', '(S−I)+(T−G)≡CA', '永远成立'], ['行为方程', 'C = c0 + c1(Y−T)', '有假设，可被证伪'], ['均衡条件', 'Y = Z', '依赖模型']] },
        { type: 'details', summary: '展开：为什么乘数可以小于 1/(1−c)？', blocks: [{ type: 'text', text: '税收随收入上升（t>0）、进口随收入上升、利率反应都会削弱乘数。' }] }
      ] }
  ],
  quiz: [
    { q: '若 S/GDP=20%，I/GDP=22%，政府赤字 3%，则 CA/GDP 为多少？', answer: -5, tol: 0.01, unit: '%', why: 'CA = (S−I)+(T−G) = −2 −3 = −5。', section: 'balances', type: '计算' },
    { q: '下列哪项是恒等式？', options: ['C = c0 + c1(Y−T)', '(S−I)+(T−G) = CA', 'ΔY = ΔG/(1−c)'], answer: 1, why: '前者是行为方程，后者是带假设的模型结果。', section: 'balances', type: '概念' }
  ],
  sources: [{ label: 'BEA National Income and Product Accounts', url: 'https://www.bea.gov/data/gdp/gross-domestic-product', note: '示例链接' }],
  related: [{ id: '01.2', why: '存量与流量' }]
});
