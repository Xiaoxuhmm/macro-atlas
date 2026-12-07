/* Lesson 01.2 存量、流量与资产负债表。来源稿：docs/lessons/01.2-knowledge.md。
   页面不引用：S.3.a 其他数量变动子项的经济含义（仅按 Z.1 行标签列示并核对加总）、净值/可支配收入比、赤字/GDP 比、核销的国民账户分类与债务人侧处理、财富效应大小、国外买方的 Q10。Z.1 后续修订只作量化说明，页面基准仍为 2026-03-19 版。 */
Atlas.register({
  gloss: {
    "R1": ["Relationship R1 (lesson 01.2)","关系 R1","本课关系总表 R1：期初存量 + 流量（交易、重估、其他数量变动）→ 期末存量"],
    "R2": ["Relationship R2 (lesson 01.2)","关系 R2","本课关系总表 R2：净储蓄 → 净值"],
    "R3": ["Relationship R3 (lesson 01.2)","关系 R3","本课关系总表 R3：资产价格 ↑ → 持有者净值 ↑（再影响消费，行为）"],
    "R4": ["Relationship R4 (lesson 01.2)","关系 R4","本课关系总表 R4：借款 → 资产 ↑、负债 ↑ → 净值不变（当时）"],
    "R5": ["Relationship R5 (lesson 01.2)","关系 R5","本课关系总表 R5：赤字 → 债务 ↑（+ SFA）"],
    "R6": ["Relationship R6 (lesson 01.2)","关系 R6","本课关系总表 R6：名义 GDP 增长 → 债务/GDP ↓（给定债务）"],
    "R7": ["Relationship R7 (lesson 01.2)","关系 R7","本课关系总表 R7：资产价格 ↑ → 杠杆 ↓"],
    "R8": ["Relationship R8 (lesson 01.2)","关系 R8","本课关系总表 R8：杠杆 ↑ → 净值对价格更敏感"],
    "R9": ["Relationship R9 (lesson 01.2)","关系 R9","本课关系总表 R9：甲的金融资产 ↔ 乙的负债"],
    "R10": ["Relationship R10 (lesson 01.2)","关系 R10","本课关系总表 R10：合并 → 国内金融净值之和 = 0"],
    "R11": ["Relationship R11 (lesson 01.2)","关系 R11","本课关系总表 R11：净借出（净储蓄 + 净资本转移 − 投资）= 金融资产净取得 − 负债净发生"],
    "R12": ["Relationship R12 (lesson 01.2)","关系 R12","本课关系总表 R12：收入 ↑ → 储蓄 ↑ → 财富积累（慢）"],
    "R13": ["Relationship R13 (lesson 01.2)","关系 R13","本课关系总表 R13：资产价格 ↑ → 抵押品 ↑ → 借入 ↑ → 资产需求 ↑ → 价格 ↑"],
    "R14": ["Relationship R14 (lesson 01.2)","关系 R14","本课关系总表 R14：债权人核销 → 债权人资产 ↓"],
    "R15": ["Relationship R15 (lesson 01.2)","关系 R15","本课关系总表 R15：流动性不足 → 净值为正也无法偿付到期负债"],
    "E1": ["Equation E1 (lesson 01.2)","方程 E1","本课方程 E1：存量-流量恒等式"],
    "E2": ["Equation E2 (lesson 01.2)","方程 E2","本课方程 E2：净值恒等式"],
    "E3": ["Equation E3 (lesson 01.2)","方程 E3","本课方程 E3：净值变动分解"],
    "E8": ["Equation E8 (lesson 01.2)","方程 E8","本课方程 E8：合并与一国净值"],
    "E4": ["Equation E4 (lesson 01.2)","方程 E4","本课方程 E4：杠杆放大（近似恒等式）"],
    "E7": ["Equation E7 (lesson 01.2)","方程 E7","本课方程 E7：财富/收入"],
    "E5": ["Equation E5 (lesson 01.2)","方程 E5","本课方程 E5：债务变化分解"],
    "E6": ["Equation E6 (lesson 01.2)","方程 E6","本课方程 E6：债务/GDP 变化"],
    "M1": ["Mechanism M1 (lesson 01.2)","机制 M1","本课机制 M1：家庭储蓄转化为资产（收入 − 消费 = 储蓄，再买资产或还债）"],
    "M2": ["Mechanism M2 (lesson 01.2)","机制 M2","本课机制 M2：估值变化，资产价格变动使存量变化而无交易"],
    "M3": ["Mechanism M3 (lesson 01.2)","机制 M3","本课机制 M3：赤字与债务（含反馈）"],
    "M4": ["Mechanism M4 (lesson 01.2)","机制 M4","本课机制 M4：一个部门的资产是另一部门的负债（含央行）"],
    "M5": ["Mechanism M5 (lesson 01.2)","机制 M5","本课机制 M5：财富 → 收入与抵押能力 → 支出 → 收入 → 储蓄 → 财富的反馈"],
    "M6": ["Mechanism M6 (lesson 01.2)","机制 M6","本课机制 M6：杠杆放大，资产价格变动 d% 使净值变动约 (A/NW)·d%"],
    "YD": ["Disposable income (Y_D)","可支配收入（本课记号 YD）","本课 E7 中同期（年化）可支配收入，用于计算财富/收入比"]
  },
  id: '01.2',
  summary: '存量是时点上的"水位"，流量是一段时间内的"水流"；资产负债表把一个主体在某一时点的全部资产、负债和净值摆在一起。理解"期末 = 期初 + 流量 + 重估 + 其他数量变动"，就能分清赤字与债务、储蓄与财富，以及为什么一方的资产必是另一方的负债。',
  objectives: [
    '区分存量与流量及其单位，并识别"把赤字当债务"之类的混用',
    '写出净值 = 资产 − 负债，并把净值变动分解为储蓄、重估和其他数量变动',
    '读懂一张资产负债表：金融/非金融、总额/净额、杠杆、流动性与偿付能力',
    '解释"甲的金融资产是乙的负债"与合并（consolidation）：国内金融净值之和为零',
    '解释债务变化 ≠ 赤字（存量-流量调整），以及债务/GDP 为什么会因分母而变',
    '用两个有日期、有出处的美国案例做对账：家庭净值（Z.1，2025）与联邦债务 vs 赤字（FY2025）'
  ],
  prerequisites: ['01.1'],
  blanchard: 'Blanchard Macroeconomics (8e) 讲授的国民收入账户与金融体系基础；本课按主题对应，未查阅教材原文，章节号未验证。资产负债表与存量-流量内容主要依据国民账户与美联储 Z.1 框架。',
  sections: [
    /* ---------------------------------------------------------------- 1 */
    { id: 'overview', title: '全景：水位与水流', lead: '先看全局：左边是三种"流量"，它们一起灌进中间的"净值水位"；右边是同一张资产负债表的四个读法——杠杆、合并、债务、流动性。点任何方框或箭头看解释，方框可跳到对应章节；顶部按钮可切换到"反馈回路"视图。',
      blocks: [
        { type: 'text', paragraphs: [
          '**存量**（stock）是某一时点的量，单位是"美元"，如 2025-12-31 的家庭净值；**流量**（flow）是一段时期累计的量，单位是"美元/年"，如 2025 年全年的储蓄。区别不在"东西"，而在量纲：资本是存量、投资是流量；债务是存量、赤字是流量。',
          '三个贯穿全课的恒等式：①期末存量 = 期初存量 + 期间流量；②净值 = 资产 − 负债；③按国民账户口径，一方的金融资产必是另一方的负债（货币黄金等没有对手方负债的金融资产除外）。它们是**会计关系**，不告诉你谁因谁果。'] },
        { type: 'diagram', title: '本课的整体结构', question: '一个主体的净值为什么会变？同一张资产负债表又怎样引出杠杆、合并、债务与流动性这几个问题？',
          w: 760, h: 480, fontSize: 15,
          layers: [
            { id: 'acct', label: '会计恒等式', hint: '会计恒等式视图：虚线是恒等式，实线是行为或资金关系。左列是"变动"（流量），中间是"水平"（存量）。' },
            { id: 'fb', label: '反馈回路（行为）', hint: '反馈回路视图：存量反过来影响流量。这些是行为假设，不是恒等式，大小本课不量化。' }
          ],
          nodes: [
            { id: 'sav', x: 120, y: 60, w: 170, label: '净储蓄 / 净借出', sub: '流量（变动）', kind: 'var', goto: 'stockflow', layers: ['acct', 'fb'], info: { what: '当期收入扣除消费（及折旧）后留下的部分，随后转化为净实物投资或净借出（金融资产净增减负债净增）。', formula: '净借出 = 净储蓄 + 净资本转移 − 净实物投资（无净资本转移时 = 储蓄 − 净实物投资）', sign: '储蓄 ↑ → 净值 ↑（直接渠道）', horizon: '当期', counter: '储蓄很多但资产价格下跌时，净值仍可能下降。' } },
            { id: 'rev', x: 120, y: 160, w: 170, label: '重估（持有损益）', sub: '价格变化（变动）', kind: 'shock', goto: 'stockflow', layers: ['acct', 'fb'], info: { what: '资产价格变化引起的存量变化，没有任何交易发生；只出现在按市价计值的项目上。', sign: '资产价格 ↑ → 持有者净值 ↑', horizon: '即时（对净值）', assumption: '资产按市价计值。', counter: '面值固定的债务（如按揭本金）不随市价重估。' } },
            { id: 'ovc', x: 120, y: 260, w: 170, label: '其他数量变动', sub: '灾害、口径调整等', kind: 'var', goto: 'z1', layers: ['acct'], info: { what: '既不是交易也不是价格变化的存量变动：灾害损失、分类与统计口径调整等。', counter: '统计口径修订造成的序列断点也记在这里，而不是经济流量。' } },
            { id: 'def', x: 650, y: 430, w: 170, label: '财政赤字', sub: '流量', kind: 'var', goto: 'debt', layers: ['acct'], info: { what: '一个财年内政府支出超过收入的部分。', sign: '赤字 ↑ → 债务 ↑', counter: '债务的变化还含存量-流量调整，不等于赤字。' } },
            { id: 'nw', x: 390, y: 190, w: 180, label: '净值 NW', sub: '资产 − 负债（存量水平）', kind: 'stock', goto: 'stockflow', layers: ['acct', 'fb'], info: { what: '资产负债表的平衡项：资产减负债。', formula: 'NW = A − L', horizon: '时点', assumption: '同一估值口径（市价/面值/重置成本）。', pitfall: '净值是平衡项，不是行为方程。' } },
            { id: 'ast', x: 390, y: 60, w: 180, label: '资产 A', sub: '存量：金融 + 非金融', kind: 'stock', goto: 'balance', layers: ['acct'], info: { what: '持有者拥有的、有价值的权利或实物：金融资产（对他人的债权/股权）与非金融资产（住房、设备、土地等）。' } },
            { id: 'lia', x: 390, y: 320, w: 180, label: '负债 L', sub: '存量：对他人的义务', kind: 'stock', goto: 'balance', layers: ['acct'], info: { what: '持有者对他人负有的金融义务：贷款、债券、银行吸收的存款等。', pitfall: '同一份存款，对家庭是资产，对银行是负债。' } },
            { id: 'lev', x: 650, y: 60, w: 170, label: '杠杆 A/NW', sub: '放大价格波动', kind: 'var', goto: 'leverage', layers: ['acct'], info: { what: '总资产相对净值的倍数，也叫权益乘数。', formula: 'ΔNW/NW ≈ (A/NW)·r_A', sign: '杠杆 ↑ → 净值对价格更敏感', assumption: '负债面值固定；净值 > 0。' } },
            { id: 'con', x: 650, y: 190, w: 170, label: '合并', sub: '甲的资产 = 乙的负债', kind: 'outcome', goto: 'balance', layers: ['acct'], info: { what: '抵消主体间相互持有的债权债务，只保留与外部之间的头寸。', formula: 'Σ(金融资产 − 负债) = 0（国内合并）', counter: '对国外有净头寸时，国内金融净值之和 = 对外净金融头寸。' } },
            { id: 'dbt', x: 650, y: 320, w: 170, label: '政府债务 D', sub: '存量', kind: 'stock', goto: 'debt', layers: ['acct'], info: { what: '政府未偿还的债务证券与贷款存量，有总额与公众持有等口径。', formula: 'ΔD = 赤字 + SFA' } },
            { id: 'liq', x: 420, y: 430, w: 190, label: '流动性 vs 偿付能力', sub: '能否按时付现', kind: 'outcome', goto: 'liquidity', layers: ['acct'], info: { what: '偿付能力看净值是否为正；流动性看到期时能否以不折价的方式变成现金。', pitfall: '净值很高的家庭仍可能付不出下个月的账单。' } },
            { id: 'spd', x: 650, y: 190, w: 150, label: '消费与投资支出', sub: '行为', kind: 'var', goto: 'leverage', layers: ['fb'], info: { what: '家庭与企业的消费与投资支出（流量，行为）。', how: '财富增加可能提高支出（财富效应）；支出是别人的收入。', counter: '财富效应的大小是实证问题，本课不量化。' } },
            { id: 'inc', x: 390, y: 60, w: 190, label: '收入（含资产收入）', sub: '流量', kind: 'var', goto: 'stockflow', layers: ['fb'], info: { what: '当期收入：劳动收入加上利息、股息、租金等资产收入。', how: '收入扣除消费后形成储蓄。', counter: '这里的收入是流量；资产价格变化带来的重估不是收入。' } },
            { id: 'col', x: 120, y: 330, w: 170, label: '抵押能力 / 可借入量', sub: '行为与制度', kind: 'var', goto: 'leverage', layers: ['fb'], info: { what: '资产价值越高，可用作抵押的价值越大，可借入的量越多。', assumption: '信贷条件、监管与风险偏好不变。', counter: '监管或风险偏好收紧时，抵押能力不再随价格上升，甚至反向收缩。' } }
          ],
          edges: [
            { id: 'e_sav', from: 'sav', to: 'nw', kind: 'identity', label: 'ΔNW +', labelAt: 0.75, layers: ['acct', 'fb'], info: { what: '净储蓄是净值变动 ΔNW 的一部分（变动量，不是水平）。', sign: '+', horizon: '当期', assumption: '储蓄形成净借出或净实物投资。' } },
            { id: 'e_rev', from: 'rev', to: 'nw', kind: 'identity', label: 'ΔNW ±', layers: ['acct', 'fb'], info: { what: '重估直接加减净值的变动，不经过储蓄。', sign: '价格 ↑ 为 +', counter: '同一价格变动对面值固定的债务无影响。' } },
            { id: 'e_ovc', from: 'ovc', to: 'nw', kind: 'identity', label: 'ΔNW ±', layers: ['acct'], info: { what: '其他数量变动加减净值的变动。', sign: '灾害损失为 −', counter: 'Z.1 S.3.a 的"其他数量变动"各行符号以该表原文为准，见案例一。' } },
            { id: 'e_ast', from: 'ast', to: 'nw', kind: 'identity', label: '+', layers: ['acct'], info: { what: '资产越多，净值水平越高（给定负债）。', sign: '+' } },
            { id: 'e_lia', from: 'lia', to: 'nw', kind: 'identity', label: '−', layers: ['acct'], info: { what: '负债越多，净值水平越低（给定资产）。', sign: '−', counter: '借款当时同增资产，所以借款本身不改变净值。' } },
            { id: 'e_lev', from: 'ast', to: 'lev', kind: 'identity', label: '分子', layers: ['acct'], info: { what: '杠杆 = 资产 ÷ 净值；资产是分子。', formula: 'A / NW', sign: '给定净值，资产 ↑ → 杠杆 ↑', assumption: '"给定净值"是一个比较静态的设定；若负债不变，资产上升同时抬高净值，见 NW → 杠杆那条边。' } },
            { id: 'e_nwlev', from: 'nw', to: 'lev', kind: 'identity', label: '分母', layers: ['acct'], info: { what: '净值是杠杆的分母。', formula: 'A / NW，NW = A − L', sign: '给定负债：资产价格 ↑ → NW 的百分比涨幅大于 A → A/NW ↓（R7）', counter: '负债也按市价计值或可违约时，这一关系变弱；NW ≤ 0 时杠杆无意义。' } },
            { id: 'e_lia_con', from: 'lia', to: 'con', kind: 'identity', label: '对手方', bend: 0, layers: ['acct'], info: { what: '每一项金融负债都是别人的金融资产，合并时抵消。', sign: '恒等', assumption: '双方按同一价值、同一时点记账；按国民账户口径，货币黄金等没有对手方负债的金融资产除外。', counter: '估值口径不一致或居民定义不同，统计上会不等。' } },
            { id: 'e_dbt', from: 'dbt', to: 'lia', kind: 'identity', label: '负债之一', layers: ['acct'], info: { what: '政府债务是政府负债的主要部分，也是持有者（家庭、银行、国外等）的资产。', sign: '+' } },
            { id: 'e_def', from: 'def', to: 'dbt', kind: 'identity', label: '+ 赤字', layers: ['acct'], info: { what: '赤字通过发债融资累积为债务存量。', formula: 'ΔD = 赤字 + SFA', sign: '+', horizon: '财年', counter: '存量-流量调整可正可负，所以债务增量 ≠ 赤字。' } },
            { id: 'e_liq', from: 'lia', to: 'liq', kind: 'causal', label: '到期付现', layers: ['acct'], info: { what: '到期负债需要现金；资产能否及时、不折价地变现决定会不会出现流动性危机。', sign: '短期负债占比 ↑ → 流动性风险 ↑', horizon: '短期', assumption: '资产不能立刻变现；负债期限越短、越需要频繁展期。', counter: '央行流动性支持可以打断这一链条。' } },
            { id: 'e_nwliq', from: 'nw', to: 'liq', kind: 'identity', label: '净值为正 ≠ 能付现', labelAt: 0.62, via: [[270, 300], [270, 430]], layers: ['acct'], info: { what: '净值为正不保证到期付得出现金（不充分）；净值为负也不一定本月付不出，但难以长期持续，除非债权人愿意展期（偿付能力问题）。', pitfall: '"净值为正就能偿付"忽略了变现时间与折价。' } },
            { id: 'e_w_sp', from: 'nw', to: 'spd', kind: 'feedback', label: '财富效应', layers: ['fb'], info: { what: '净值 ↑ → 消费与投资支出 ↑（行为假设，M5）。', sign: '+', horizon: '中期；大小未量化', assumption: '收益已实现或可作抵押时更强。', counter: '未实现收益、无抵押物或预期悲观时较弱。' } },
            { id: 'e_sp_inc', from: 'spd', to: 'inc', kind: 'causal', label: '成为收入', layers: ['fb'], info: { what: '一方的支出是另一方的收入。', sign: '+', assumption: '有闲置产能时主要推高产出；产能紧张时更多推高价格。' } },
            { id: 'e_inc_sav', from: 'inc', to: 'sav', kind: 'causal', label: '储蓄 ↑', layers: ['fb'], info: { what: '收入 ↑ → 储蓄 ↑ → 财富积累（R12，慢）。', sign: '+', horizon: '多期', counter: '消费同比上升则储蓄不变；财富/收入比由积累与估值共同决定。' } },
            { id: 'e_nw_inc', from: 'nw', to: 'inc', kind: 'feedback', label: '资产收入', layers: ['fb'], info: { what: '存量产生利息、股息、租金，成为收入（M5：存量影响流量）。', sign: '+', assumption: '资产有收益率；重估本身不是收入。' } },
            { id: 'e_nw_col', from: 'nw', to: 'col', kind: 'feedback', label: '抵押品 ↑', layers: ['fb'], info: { what: '资产价值 ↑ → 抵押品价值 ↑ → 可借入量 ↑（R13）。', sign: '+', assumption: '信贷条件不变。', counter: '监管或风险偏好收紧时不成立，且反向时放大下跌。' } },
            { id: 'e_inc_rev', from: 'inc', to: 'rev', kind: 'feedback', label: '盈利 → 价格', labelAt: 0.2, layers: ['fb'], info: { what: '收入 ↑ → 企业盈利 ↑ → 资产价格 ↑ → 重估 +（定性，R13 之外的第二条价格渠道）。', sign: '+', horizon: '数月至数年', counter: '价格还取决于折现率与预期；强度本课未量化（05.2）。' } },
            { id: 'e_col_spd', from: 'col', to: 'spd', kind: 'feedback', label: '可借入 → 支出', layers: ['fb'], info: { what: '可借入量 ↑ → 家庭与企业可融资的消费/投资支出 ↑（M5，行为假设）。', sign: '+', assumption: '信贷条件不变且借款人愿意借。', counter: '风险偏好收紧或监管限制时不成立；大小未量化。' } },
            { id: 'e_col_rev', from: 'col', to: 'rev', kind: 'feedback', label: '推高价格', layers: ['fb'], info: { what: '可借入量 ↑ → 对资产的需求 ↑ → 资产价格 ↑ → 重估 +（R13，定性）。', sign: '+', horizon: '数月至数年', counter: '价格与信贷互相放大只是定性描述；强度与持续时间未量化（02.4、02.5）。' } }
          ],
          caption: '概念图，无数据。点击方框可"跳到对应章节"。"会计恒等式"视图：虚线是恒等式，实线是行为或资金关系；左列（流量）是净值的变动 ΔNW 的来源，中间（存量）是净值的水平，二者是同一结果的两种看法，箭头旁的标签不可相加。"反馈回路"视图：财富 → 支出 → 收入 → 储蓄 → 财富（R12、M5），收入 → 盈利 → 价格，以及价格 → 抵押 → 信贷 → 价格（R13）。' },

        { type: 'custom', render: (w, H) => {
          H.h('p', 'muted', '本课有意推迟到别处的主题（点击跳转）：', w);
          const row = H.h('div', 'links', null, w);
          [['01.3', 'GDP 与资本利得'], ['02.4', '风险溢价与信用周期'], ['02.5', '被迫卖出与金融危机'], ['04.1', '资本存量、投资与折旧'], ['05.2', '资产价格为什么变'], ['06.1', '对外净头寸（NIIP）与国际收支'], ['07.2', '债务动态与可持续性（r−g、基本赤字）'], ['08.1', '银行如何创造存款'], ['08.2', '央行持有国债与"政府 + 央行"合并']].forEach(([id, t]) => {
            const b = H.h('button', 'link', id + ' ' + t, row); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; };
          });
        } }
      ] },

    /* ---------------------------------------------------------------- 2 */
    { id: 'stockflow', title: '存量-流量对账：净值为什么会变', lead: '一个存量的变化只能来自三类流量：交易（储蓄的结果）、重估、其他数量变动。拖动滑块，看每一项怎样"灌"进净值。',
      blocks: [
        { type: 'diagram', title: '家庭净值的"浴缸"（示意数字）', question: '同样 30 的储蓄，如果股价、房价和意外损失不同，年末净值会差多少？',
          w: 760, h: 440, fontSize: 15,
          zones: [{ x: 12, y: 0, w: 216, h: 436, label: '流量：期间的变动' }, { x: 566, y: 0, w: 184, h: 436, label: '存量：期末的水平' }],
          nodes: [
            { id: 'sav', x: 120, y: 80, w: 180, label: '净储蓄', sub: '', kind: 'var', info: { what: '当年收入减消费后留下的流量；本例全部形成金融净借出（不新购住房）。', formula: '净借出 = 净储蓄 + 净资本转移 − 净实物投资（本例转移为 0）', sign: '+', example: '储蓄 30：存款 +30，其中 10 用于还贷（存款 −10、按揭 −10）。', counter: '还贷不改变净值：资产与负债同减。' } },
            { id: 'rev', x: 120, y: 220, w: 180, label: '重估', sub: '', kind: 'shock', info: { what: '股票与住房的价格变化，没有交易。', formula: '股票 100×股价变动 + 住房 300×房价变动', sign: '价格 ↑ 为 +', counter: '按揭按面值计，不随房价重估。' } },
            { id: 'ovc', x: 120, y: 360, w: 180, label: '其他数量变动', sub: '', kind: 'var', info: { what: '既非交易也非价格变化：如火灾损失住房。', example: '默认 −3（住房受损）。' } },
            { id: 'nw', x: 400, y: 220, w: 190, label: '期末净值', sub: '', kind: 'stock', info: { what: '期末资产 − 期末负债；期初为 250。', formula: 'NW₁ = NW₀ + 储蓄 + 重估 + 其他数量变动', assumption: '无净资本转移；净值按市价/面值混合口径。' } },
            { id: 'hou', x: 660, y: 60, w: 170, label: '住房', sub: '', kind: 'stock', info: { what: '非金融资产，期初 300；随房价重估并受意外损失影响。', formula: '300 × (1+房价变动) + 其他数量变动' } },
            { id: 'dep', x: 660, y: 160, w: 170, label: '存款', sub: '', kind: 'stock', info: { what: '金融资产，期初 50；储蓄流入，还贷流出。', formula: '50 + 储蓄 − 还贷' } },
            { id: 'stk', x: 660, y: 280, w: 170, label: '股票', sub: '', kind: 'stock', info: { what: '金融资产，期初 100；本例只有价格变化，无买卖。', formula: '100 × (1+股价变动)' } },
            { id: 'mor', x: 660, y: 380, w: 170, label: '按揭贷款', sub: '', kind: 'stock', info: { what: '负债，期初 200；按面值计，随还贷下降。', formula: '200 − 还贷', counter: '房价下跌不会让按揭本金变小。' } }
          ],
          edges: [
            { id: 'e_sav', from: 'sav', to: 'nw', kind: 'identity', label: '', info: { what: '储蓄进入净值（经由存款增加、负债减少）。', sign: '+', horizon: '当期' } },
            { id: 'e_rev', from: 'rev', to: 'nw', kind: 'identity', label: '', info: { what: '重估进入净值，不经过储蓄。', sign: '价格 ↑ 为 +', counter: '重估是"账面"变化；是否变现、是否影响消费属于行为问题。' } },
            { id: 'e_ovc', from: 'ovc', to: 'nw', kind: 'identity', label: '', info: { what: '其他数量变动进入净值。', sign: '损失为 −' } },
            { id: 'e_hou', from: 'hou', to: 'nw', kind: 'identity', label: '', info: { what: '住房是资产，加入净值。', sign: '+' } },
            { id: 'e_dep', from: 'dep', to: 'nw', kind: 'identity', label: '', info: { what: '存款是资产，加入净值。', sign: '+' } },
            { id: 'e_stk', from: 'stk', to: 'nw', kind: 'identity', label: '', info: { what: '股票是资产，加入净值。', sign: '+' } },
            { id: 'e_mor', from: 'mor', to: 'nw', kind: 'identity', label: '', info: { what: '按揭是负债，从净值中扣除。', sign: '−' } }
          ],
          controls: [
            { id: 'S', label: '净储蓄', min: 0, max: 60, step: 1, value: 30, help: '示意；单位：任意货币' },
            { id: 'R', label: '其中用于还贷', min: 0, max: 30, step: 1, value: 10 },
            { id: 'k', label: '股价变动', min: -30, max: 30, step: 1, value: 20, unit: '%' },
            { id: 'h', label: '房价变动', min: -20, max: 10, step: 1, value: -5, unit: '%' },
            { id: 'o', label: '其他数量变动（如火灾）', min: -30, max: 0, step: 1, value: -3 }
          ],
          compute: v => {
            const hou = 300 * (1 + v.h / 100) + v.o, dep = 50 + v.S - v.R, stk = 100 * (1 + v.k / 100), mor = 200 - v.R;
            const nw = hou + dep + stk - mor, rev = 300 * v.h / 100 + 100 * v.k / 100, d = nw - 250, chk = v.S + rev + v.o;
            const w = x => 1.5 + Math.min(9, Math.abs(x) / 8);
            return {
              readouts: [
                { label: '资产负债表算出的 ΔNW', value: d, digits: 1 },
                { label: '储蓄 + 重估 + 其他', value: chk, digits: 1, tone: Math.abs(chk - d) < 1e-9 ? 'good' : 'bad', note: Math.abs(chk - d) < 1e-9 ? '两种算法一致（恒等式）' : '不一致' },
                { label: '储蓄占 ΔNW', value: Math.abs(d) < 1e-9 ? '—' : (v.S / d * 100).toFixed(0) + '%' }
              ],
              nodes: {
                sav: { sub: `${v.S}` }, rev: { sub: `${rev.toFixed(1)}`, tone: rev < 0 ? 'bad' : '' }, ovc: { sub: `${v.o}`, tone: v.o < 0 ? 'bad' : '' },
                nw: { sub: `${nw.toFixed(1)}（期初 250）`, tone: d < 0 ? 'bad' : 'good' },
                hou: { sub: hou.toFixed(1) }, dep: { sub: dep.toFixed(1) }, stk: { sub: stk.toFixed(1) }, mor: { sub: mor.toFixed(1) }
              },
              edges: {
                e_sav: { width: w(v.S), label: `+${v.S}` }, e_rev: { width: w(rev), label: (rev >= 0 ? '+' : '') + rev.toFixed(1) },
                e_ovc: { width: w(v.o), label: String(v.o) }, e_hou: { width: 2.5, label: hou.toFixed(0) },
                e_dep: { width: 2.5, label: dep.toFixed(0) }, e_stk: { width: 2.5, label: stk.toFixed(0) }, e_mor: { width: 2.5, label: '−' + mor.toFixed(0) }
              },
              message: `默认值复现对账：250 + 30 + 5 − 3 = 282。当前：净值变动 ${d.toFixed(1)}，其中储蓄只占其一部分，其余来自重估与其他数量变动。左侧三个箭头是变动量（相加得 ΔNW），右侧四个箭头是期末水平（资产 − 负债 = 期末净值）；二者是同一结果的两种算法，不可相加。还贷（滑块）改变资产与负债的"总额"，不改变净值。`
            };
          },
          caption: '示意数字（非真实数据），来源稿 §6.1。期初：住房 300、存款 50、股票 100、按揭 200，净值 250。左侧（流量）是期间变动，三项相加得 ΔNW = 32；右侧（存量）是期末水平，资产 472 − 负债 190 = 期末净值 282。两组箭头是同一结果的两种算法，不可相加；因此不会得到 314。' },
        { type: 'equation', kind: 'identity', title: 'E1 存量-流量恒等式', lines: ['S_t ≡ S_{t−1} + F_t'], symbols: [{ sym: 'S', meaning: '某资产或负债的存量（时点）', unit: '$' }, { sym: 'F_t', meaning: 't 期净流量（含所有变化）', unit: '$/期' }], note: '按定义，存量是历史流量的累计。适用域：任意存量，要求期间所有变化都被计入某种流量。' },
        { type: 'equation', kind: 'identity', title: 'E2 净值恒等式', lines: ['NW ≡ A − L ≡ (A_NF + A_F) − L'], symbols: [{ sym: 'A_NF / A_F', meaning: '非金融资产 / 金融资产', unit: '$（时点）' }, { sym: 'L', meaning: '负债', unit: '$（时点）' }, { sym: 'NW', meaning: '净值（平衡项）', unit: '$（时点）' }], note: '净值取决于估值口径（市价、面值、重置成本），不是行为方程。' },
        { type: 'equation', kind: 'identity', title: 'E3 净值变动分解', lines: ['ΔNW ≡ 净储蓄 + 净资本转移 + 重估（持有损益） + 其他数量变动'], symbols: [{ sym: '净储蓄', meaning: '储蓄扣折旧；它形成净实物投资或净借出', unit: '$/期' }, { sym: '净资本转移', meaning: '资本性转移的收支净额（如遗产税、投资补助）；家庭部门通常很小，案例一第 31 行为 −5.5（Z.1 标 paid）', unit: '$/期' }, { sym: '重估', meaning: '价格变化引起，无交易', unit: '$/期' }, { sym: '其他数量变动', meaning: '灾害损失、口径调整等', unit: '$/期' }], note: '这是美联储 Z.1 采用的对账思路。耐用消费品在国民收入账户里算消费，但在资产负债表里算资产，其净投资因此要由"其他数量变动"吸收。' },
        { type: 'derivation', title: '从资产负债表推出 E3', assumptions: ['同一估值口径', '净储蓄用统一的核算口径'],
          steps: [
            { expr: 'ΔNW = ΔA_NF + ΔA_F − ΔL', why: '对 NW = A_NF + A_F − L 取变化' },
            { expr: 'Δ(任一项) = 交易 + 重估 + 其他数量变动', why: '由 E1：存量变化只能来自这三类流量' },
            { expr: '非金融资产交易 = 净资本形成；金融资产交易 − 负债交易 = 金融账户净借出', why: '交易的定义' },
            { expr: '资本账户净借出 = 净储蓄 + 净资本转移 − 净资本形成；理论上等于金融账户净借出', why: '二者在理论上相等；实测的差是"统计差异"' }
          ], result: 'ΔNW = 净储蓄 + 净资本转移 + 重估 + 其他数量变动（净储蓄经由实物投资与净借出形成资产）。关键：重估不在储蓄里，也不在国民收入里。' },
        { type: 'details', summary: '机制 M1 与 M2：储蓄如何变成资产，估值如何绕过储蓄', blocks: [
          { type: 'text', paragraphs: [
            '**M1 储蓄 → 资产（家庭）**：①收入 − 消费 = 储蓄（流量，恒等）；②储蓄可用于买金融资产、还债或买实物资产；③净借出 = 净储蓄 + 净资本转移 − 净实物投资（转移为 0 时即储蓄 − 净实物投资），等于金融资产净增 − 负债净增；④由 E1，流量累计进存量。一次性储蓄只给净值一次性的加成，持续储蓄才带来持续积累。反方向：存量产生利息、股息，成为收入，再影响储蓄（M5）。',
            '**M2 估值变化**：①资产价格变化，存量变化，无交易；②持有者净值同量变化（负债不变时）；③记入"重估"，不在储蓄里，也不在 GDP 里（资本利得不是当期产出，01.3 展开）；④面值固定的债务无重估，只有按市价计值的工具才有。反方向（行为）：净值缩水 → 消费与投资下降 → 收入与盈利下降 → 资产价格再下跌；这条财富效应反馈的大小未在此量化。'] }] },
        { type: 'callout', tone: 'pitfall', title: '常见误解：储蓄增加，财富就同比例增加', paragraphs: ['财富变动由储蓄、重估、其他数量变动三部分合成。如下一节 2024、2025 两年的真实数据那样，重估可以远大于储蓄；但那两年都是价格上涨的年份，价格下跌的年份重估为负，高储蓄者的净值也可能下降。'] },
        { type: 'callout', tone: 'identity', paragraphs: ['"资产负债表恒等式解释了因果"是错的：它只说明账怎么平，不说明储蓄是否导致投资，或资产价格为什么变（05.2）。'] }
      ] },

    /* ---------------------------------------------------------------- 3 */
    { id: 'z1', title: '真实案例一：美国家庭净值 2025 年的对账', lead: '用上一节的恒等式核对真实数据：2025 年美国家庭及非营利机构净值增加约 14.5 万亿美元，其中多少来自储蓄，多少来自价格？',
      blocks: [
        { type: 'table', title: '资产负债表水平（期末，十亿美元）', head: ['项目', '2024:Q4', '2025:Q4'], rows: [
          ['总资产', '190,464.4', '205,613.3'], ['　非金融资产', '60,083.1', '61,747.4'], ['　金融资产', '130,381.3', '143,865.9'],
          ['负债', '20,845.2', '21,507.7'], ['净值', '169,619.2', '184,105.6']],
          note: '核对：190,464.4 − 20,845.2 = 169,619.2；205,613.3 − 21,507.7 = 184,105.6；净值增加 14,486.4。主体：家庭与非营利机构（含国内对冲基金、私募基金与个人信托）。来源：Fed Z.1 表 B.101，2026-03-19 发布版。' },
        { type: 'diagram', title: '2025 年家庭及非营利机构净值变动的来源（十亿美元）', question: '2025 年净值增加的 14,486.4 十亿美元中，持有损益占多少，实物投资与净借出占多少？',
          w: 760, h: 420, fontSize: 15,
          nodes: [
            { id: 'n24', x: 105, y: 210, w: 170, label: '2024:Q4 净值', sub: '169,619.2', kind: 'stock', info: { what: '2024 年末家庭与非营利机构净值（水平）。', formula: '资产 190,464.4 − 负债 20,845.2', example: '来源：Z.1 表 B.101。' } },
            { id: 'hg', x: 385, y: 60, w: 210, label: '名义持有损益', sub: '11,809.5', kind: 'shock', info: { what: 'Z.1 S.3.a 第 95 行：资产价格变化的重估。', how: '含非金融资产重估 884.4 与金融资产重估 10,925.2（四舍五入后合计略有出入）。', sign: '2025 年为正', assumption: '按 Z.1 的市价/重置成本口径；是名义数。', counter: '2024 年对应值为 10,792.1；价格下跌的年份此项可为负。' } },
            { id: 'cf', x: 385, y: 170, w: 250, label: '净资本形成 + 净借出', sub: '379.7 + 687.2 ≈ 1,067.0', kind: 'var', info: { what: 'S.3.a 第 32 行（净资本形成）与第 38 行（资本账户净借出）之和：实物投资与净借出，是净储蓄（加上资本转移等项）通过实物与金融渠道形成资产的部分。', how: '作为参照，第 28 行的净储蓄为 1,061.5，两者相差 5.5，等于第 31 行净资本转移（−5.505，Z.1 标为 paid）：净储蓄 1,061.471 − (−5.505) = 1,066.976（第 29 行），而第 38 行 = 第 29 行 − 第 32 行。两项相加的未取整值为 1,066.976（≈ 1,067.0；显示值相加为 1,066.9）。', sign: '+', horizon: '当年', counter: '这里只引用 Z.1 第 96 行对账公式里的这两行，不等同于"储蓄"本身。' } },
            { id: 'ov', x: 385, y: 280, w: 210, label: '其他数量变动合计', sub: '1,609.8（含统计差异 759.4）', kind: 'var', info: { what: 'S.3.a 第 77 行合计。统计差异（第 81 行）就在这一行之内。', how: '第 77 行 = 第 78 行 402.5 + 第 79 行 18.3 + 第 80 行 429.6 + 第 81 行统计差异 759.4 = 1,609.8（第 81 行显示为 −759.4，以 +759.4 计入第 77 行）。统计差异约占第 77 行的 47%（759.4 ÷ 1,609.8），约占净值变动的 5%（759.4 ÷ 14,486.4）。除统计差异外，各子项的经济含义本页不展开。', counter: '统计差异是资本账户净借出（687.2）与金融账户净借出（1,446.7）之差（约 759）：恒等式在实测数据里以统计差异的形式出现。它不是 0.2 的四舍五入余差。' } },
            { id: 'n25', x: 655, y: 210, w: 170, label: '2025:Q4 净值', sub: '184,105.6', kind: 'outcome', info: { what: '2025 年末水平。', formula: '资产 205,613.3 − 负债 21,507.7', example: '变动 +14,486.4；四项相加 14,486.2，差 0.2 为四舍五入。' } }
          ],
          edges: [
            { id: 'z_open', from: 'n24', to: 'n25', kind: 'identity', label: '期初水平', via: [[385, 370]], info: { what: '期末 = 期初 + 全部流量（E1）。' } },
            { id: 'z_hg', from: 'hg', to: 'n25', kind: 'identity', label: '≈ 81.5%', labelAt: 0.72, info: { what: '持有损益占净值变动的比例（自行计算：11,809.5 ÷ 14,486.4）。这是 E3 的会计分量，不是实物流，也不是因果关系。', sign: '+', example: '教学要点：家庭净值的年度变动主要由估值驱动。', counter: '这是对一年、一个部门的分解，不是规律；含非营利机构；数据可能被修订。' } },
            { id: 'z_cf', from: 'cf', to: 'n25', kind: 'identity', label: '≈ 7.4%', info: { what: '净资本形成与净借出之和占净值变动的比例（自行计算：1,067.0 ÷ 14,486.4）。这是 E3 的会计分量，不是资金流的因果。', sign: '+' } },
            { id: 'z_ov', from: 'ov', to: 'n25', kind: 'identity', label: '≈ 11.1%', info: { what: '其他数量变动合计占比（自行计算：1,609.8 ÷ 14,486.4）。这是 E3 的会计分量，不是行为因果；其中含统计差异。', counter: '其中统计差异 759.4 约占该合计的 47%；除统计差异外，子项的经济含义本页不展开。' } }
          ],
          controls: [],
          compute: () => ({ readouts: [{ label: '持有损益占 ΔNW', value: 11809.5 / 14486.4 * 100, unit: '%', digits: 1 }, { label: '净资本形成 + 净借出占 ΔNW', value: 1066.976 / 14486.4 * 100, unit: '%', digits: 1 }, { label: '其他数量变动占 ΔNW', value: 1609.8 / 14486.4 * 100, unit: '%', digits: 1 }, { label: '其中统计差异占第 77 行', value: 759.4 / 1609.8 * 100, unit: '%', digits: 1 }], edges: { z_open: { width: 6 }, z_hg: { width: 15 }, z_cf: { width: 3 }, z_ov: { width: 3.5 } } }),
          caption: '来源：Federal Reserve, Financial Accounts of the United States (Z.1)，2026-03-19 发布，表 B.101 与 S.3.a（家庭与非营利机构，2025 年全年，十亿美元）。基准为 2026-03-19 版，后续修订的量化说明见下方“读法与局限”；净值为名义值，未含社保等未来养老金给付、人力资本与政府未来税负；非金融资产内部估值方法不同（房地产按市价估计，设备等按重置成本）。占比为自行计算。箭头粗细表示相对大小；三条分量箭头都是 E3 的会计恒等式分量，不表示因果、实物流或资金流。' },
        { type: 'table', title: 'S.3.a 对账（十亿美元）', head: ['分项', '2025', '2024'], rows: [
          ['净资本形成（第 32 行）', '379.7', '381.9'], ['净借出，资本账户（第 38 行）', '687.2', '860.6'],
          ['其他数量变动合计（第 77 行）', '1,609.8', '1,504.0'], ['　含：第 78 行（耐用消费品）', '402.5', '344.6'], ['　含：第 79 行（非金融资产）', '18.3', '4.0'], ['　含：第 80 行（其他数量变动）', '429.6', '60.0'], ['　含：第 81 行统计差异（显示为 −759.4 / −1,095.4，以正值计入第 77 行）', '759.4', '1,095.4'], ['名义持有损益（第 95 行）', '11,809.5', '10,792.1'],
          ['净值变动（第 96 行）', '14,486.4', '13,538.5'], ['参考：净储蓄（第 28 行）', '1,061.5', '1,193.2']],
          note: '2025：379.7 + 687.2 + 1,609.8 + 11,809.5 = 14,486.2，与 14,486.4 相差 0.2（四舍五入）；2024：13,538.6 vs 13,538.5。第 77 行的构成：2025 年 402.5 + 18.3 + 429.6 + 759.4 = 1,609.8；2024 年 344.6 + 4.0 + 60.0 + 1,095.4 = 1,504.0。统计差异因此在"其他数量变动合计"之内，不在 0.2 的舍入余差里。来源：Z.1 表 S.3.a，2026-03-19 版。' },
        { type: 'callout', tone: 'data', title: '读法与局限', paragraphs: [
          '这是一个"恒等式在实测数据里长什么样"的例子：四项相加为 14,486.2，与 14,486.4 相差的 0.2 只是四舍五入。统计差异（资本账户净借出 687.2 与金融账户净借出 1,446.7 之差，约 759；S.3.a 第 81 行显示为 −759.4）不在这 0.2 里，而是包含在"其他数量变动合计"1,609.8 之内：402.5 + 18.3 + 429.6 + 759.4 = 1,609.8。它约占该行的 47%，约占净值变动的 5%。',
          '修订：本页基准是 2026-03-19 版。之后 Z.1 已有修订；2026-09-11 版的 CSV 数据包（自行读取）把 2025:Q4 净值改为 182,274.2（本页 184,105.6，下修 1,831.4，约 1.0%），2024:Q4 改为 168,721.5（本页 169,619.2），于是 2025 年净值变动为 13,552.7（本页 14,486.4，低约 6.4%），名义持有损益 10,966.7，约占 81%（本页 81.5%）。"估值主导"的结论不变；本页数字仍按 03-19 版，未据新版重画。',
          '局限：①Z.1 会持续修订，上述新版之后还可能再修订；②"家庭"含非营利机构与部分基金、信托，不等于狭义住户；③重估是名义账面变化，不代表已实现的收益。'] }
      ] },

    /* ---------------------------------------------------------------- 4 */
    { id: 'balance', title: '资产负债表：你的资产是我的负债', lead: '每一项金融资产都对应另一方的负债。合并之后，国内各部门金融净值之和为零；一国的净值来自非金融资产与对外净头寸。',
      blocks: [
        { type: 'diagram', title: '政府发债与"资产-负债"对称（示意）', question: '政府发行国债并花掉，政府、家庭和"国内合并"的金融净值各变多少？',
          w: 760, h: 420, fontSize: 15,
          nodes: [
            { id: 'gov', x: 125, y: 100, w: 190, label: '政府', sub: '', kind: 'actor', info: { what: '发债方：国债是它的负债；把筹到的钱花在不形成资产的支出（如转移支付）上，则金融净值下降。', formula: 'ΔNFW_政府 = −u·B', sign: '花得越多，净值降得越多', counter: '若筹到的钱买入等值资产（u = 0），政府净值不变。' } },
            { id: 'hh', x: 440, y: 100, w: 190, label: '国内家庭（买方）', sub: '', kind: 'actor', info: { what: '用存款购买国债，同时收到政府的转移支付。', formula: 'ΔNFW_家庭 = +u·B', example: '买债：存款 −B、国债 +B，净值不变；收转移 +uB，净值 +uB。', counter: '这里假设买方是本国居民；国外买方的情形不在本图讨论。' } },
            { id: 'row', x: 670, y: 100, w: 150, label: '国外', sub: '本图无交易', kind: 'actor', info: { what: '所有非居民的合计。', how: '本例所有交易发生在国内，所以对外净头寸不变。', counter: '一旦有跨境交易（出口、外国人持有国内资产的净变动），国内部门金融净值之和就不再为零，而等于对外净头寸的变化。' } },
            { id: 'con', x: 260, y: 300, w: 270, label: '国内合并', sub: '', kind: 'outcome', info: { what: '把国内各部门的金融资产与负债加总、抵消。', formula: 'Σ(金融资产 − 负债) = 0', assumption: '每笔合约双方同值、同时点记账。', example: '政府 −uB + 家庭 +uB = 0；但总额 B（国债）同时出现在两边。' } },
            { id: 'nat', x: 590, y: 300, w: 230, label: '国家净值', sub: '非金融资产 + 对外净头寸', kind: 'stock', info: { what: '国内金融净值合并为零，所以一国净值 = 全国非金融资产 + 对外净金融头寸。', formula: 'NW_国 = A_NF(全国) + NIIP', counter: '"国内所有人的金融资产之和是国家财富"是误解；对外头寸见 06.1。' } }
          ],
          edges: [
            { id: 'b_buy', from: 'hh', to: 'gov', kind: 'money', label: '', bend: 18, info: { what: '家庭用存款购买国债：资金流向政府，政府给出债券（资产-负债同时产生）。', sign: '规模 B', assumption: '以面值计。' } },
            { id: 'b_tr', from: 'gov', to: 'hh', kind: 'money', label: '', bend: 18, info: { what: '政府把筹到的款项中的 u 比例以转移支付形式付给家庭。', sign: '规模 u·B', counter: '若改为购买资产或国内采购，对净值的含义不同。' } },
            { id: 'b_g', from: 'gov', to: 'con', kind: 'identity', label: '', info: { what: '政府金融净值进入合并加总。', sign: '−uB' } },
            { id: 'b_h', from: 'hh', to: 'con', kind: 'identity', label: '', info: { what: '家庭金融净值进入合并加总。', sign: '+uB' } },
            { id: 'b_n', from: 'con', to: 'nat', kind: 'identity', label: '= 0', info: { what: '合并后国内金融净值为 0，国家净值只剩非金融资产和对外净头寸。', sign: '0', assumption: '无跨境交易。' } },
            { id: 'b_r', from: 'row', to: 'nat', kind: 'identity', label: '+ NIIP', info: { what: '对外净金融头寸是国家净值的另一部分；它是存量，经常账户是流量（见 06.1）。', sign: '本例不变' } }
          ],
          controls: [
            { id: 'B', label: '国债发行规模 B', min: 0, max: 200, step: 5, value: 100, help: '示意；任意货币单位' },
            { id: 'u', label: '不形成资产的支出占比 u', min: 0, max: 100, step: 5, value: 100, unit: '%', help: '100%：全部作转移支付；0%：全部用于购买等值资产' }
          ],
          compute: v => {
            const B = v.B, uB = B * v.u / 100;
            return {
              readouts: [
                { label: '政府金融净值变动', value: -uB, tone: uB > 0 ? 'bad' : '' }, { label: '家庭金融净值变动', value: uB, tone: uB > 0 ? 'good' : '' },
                { label: '国内合并变动', value: -uB + uB, tone: 'good', note: '恒为 0' }, { label: '国债总额（两边同时出现）', value: B }],
              nodes: { gov: { sub: `负债 +${B}；净值 ${(-uB).toFixed(0)}`, tone: uB > 0 ? 'bad' : '' }, hh: { sub: `净值 +${uB.toFixed(0)}`, tone: uB > 0 ? 'good' : '' }, con: { sub: `Σ = ${(-uB + uB).toFixed(0)}` } },
              edges: { b_buy: { width: 1.5 + B / 25, label: `买债 ${B}` }, b_tr: { width: 1.5 + uB / 25, label: `转移 ${uB.toFixed(0)}`, active: uB > 0 }, b_g: { label: `−${uB.toFixed(0)}` }, b_h: { label: `+${uB.toFixed(0)}` } },
              message: '即使国内合并净值恒为 0，总额（国债规模）可以很大：合并抵消的是净额，不是总额。国债既是政府的负债，也是持有者的资产——政府债务主要是国内持有者的资产，对外债务只是被国外持有的那部分；它仍涉及税负与利息在不同人之间的分配。'
            };
          },
          caption: '示意数字。假设：买方是本国居民，以存款支付；转移支付的受益者是本国家庭；政府其余款项买入等值资产。国外买方与跨境情形在 06.1 讨论。' },
        { type: 'equation', kind: 'identity', title: 'E8 合并与一国净值', lines: ['国内合并：Σ_i (FA_i − FL_i) ≡ 0', '一国净值：NW_国 ≡ A_NF(全国) + NIIP'], symbols: [{ sym: 'FA_i / FL_i', meaning: '部门 i 的金融资产 / 金融负债', unit: '$' }, { sym: 'NIIP', meaning: '对外净金融头寸 = 对外金融资产 − 对外金融负债', unit: '$（存量）' }], note: '假设每笔金融合约双方同值记账。把国外当作一个部门时，各部门金融净值之和仍为零。例外：货币黄金等没有对手方负债的金融资产（按国民账户口径）。' },
        { type: 'table', title: '总额 vs 净额（示意，来源稿 §6.3）', head: ['部门', '现金/准备金', '存款', '贷款（资产）', '贷款（负债）', '存款（负债）', '净金融头寸变动'], rows: [
          ['家庭', '−100', '+100', '', '', '', '0'], ['银行', '+100 −80 = +20', '', '+80', '', '+100', '0（20+80−100）'], ['企业', '+80', '', '', '+80', '', '0'], ['合计', '0', '+100', '+80', '+80', '+100', '0']],
          note: '家庭把 100 现金存入银行，银行把其中 80 贷给企业。部门间新增的债权债务（存款 100 + 贷款 80）共 180，各部门净头寸合计仍为 0。现金是央行的负债，央行未列入本表，因为三个部门合计持有的现金没有变（只是在家庭、银行、企业之间转手；家庭与企业持有的减少 20，银行金库增加 20），所以现金一列合计为 0。贷款如何"创造"存款是 08.1 的问题，本表不回答。' },
        { type: 'details', summary: '机制 M4：一个部门的资产是另一个部门的负债（含央行）', blocks: [
          { type: 'text', paragraphs: [
            '①政府发债 B：政府负债 +B，购买者资产 +B。②买方付款时，买方资产结构变化（存款 → 国债），净值不变。③政府把款项花在不形成资产的支出上，政府净值 −B，收款人净值 +B；国内合并净金融值不变。④若买方是中央银行，央行资产增加，在"政府 + 央行"的合并口径下相互抵消（08.2 展开）。',
            '**例外**：货币黄金等没有对手方负债的金融资产不适用"一方的资产是另一方的负债"；估值口径不一致（市价 vs 面值）、居民定义不同、计价时点差，会使统计上两边不等。国外买方的情形需要区分付款来源与跨境转移，本课不展开。'] }] },
        { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: [
          '"总额等于净额"：存款与贷款使各部门的总头寸大幅扩大，而净头寸合计为零。',
          '"资产越多越好"：要看净额与杠杆。总资产高但负债更高，净值可以为负。',
          '"政府债务就是外债"：总债务包含国内持有，政府债务是私人部门资产；对外债务只是国外持有的部分；但国内持有不等于没有分配问题，税负与利息仍要在国内不同人之间分担。'] }
      ] },

    /* ---------------------------------------------------------------- 5 */
    { id: 'leverage', title: '杠杆：同一次价格变动，净值被放大几倍', lead: '负债面值固定时，资产价格的百分比变化会被"资产 ÷ 净值"这一倍数放大地传到净值。',
      blocks: [
        { type: 'diagram', title: '杠杆放大器', question: '资产价格下跌 10%，A=1000、L=800 与 L=0 的主体，净值各跌多少？',
          w: 760, h: 330, fontSize: 15,
          nodes: [
            { id: 'p', x: 110, y: 165, w: 160, label: '资产价格变动', sub: '', kind: 'shock', info: { what: '资产整体的百分比价格变化（全部收益来自价格）。', sign: '涨为 +', assumption: '没有利息、股息；不考虑交易。' } },
            { id: 'a', x: 360, y: 60, w: 200, label: '资产 A', sub: '', kind: 'stock', info: { what: '总资产，按市价计值。', formula: 'ΔA = A·r_A' } },
            { id: 'l', x: 360, y: 270, w: 200, label: '负债 L', sub: '', kind: 'stock', info: { what: '负债，按面值固定。', assumption: '负债成本忽略；负债面值不随资产价格变。', counter: '若负债也按市价计值或可违约，放大作用减弱。' } },
            { id: 'nw', x: 620, y: 165, w: 200, label: '净值变动 %', sub: '', kind: 'outcome', info: { what: '净值的百分比变化。', formula: 'ΔNW/NW ≈ (A/NW)·r_A', sign: '与价格同号，被放大 A/NW 倍', assumption: 'NW > 0；资产收益全部来自价格。', counter: 'NW ≤ 0 时百分比无意义。' } }
          ],
          edges: [
            { id: 'p_a', from: 'p', to: 'a', kind: 'causal', label: '× A', bend: 0, info: { what: '价格变动 × 资产规模 = 资产的绝对变动。', sign: '+' } },
            { id: 'a_nw', from: 'a', to: 'nw', kind: 'identity', label: '同额', info: { what: '负债面值不变，资产的绝对变动全部落到净值。', sign: '+', assumption: '负债固定。' } },
            { id: 'l_nw', from: 'l', to: 'nw', kind: 'identity', label: '不变', info: { what: '面值固定的负债不随价格变化，因此对净值的绝对变动没有贡献，但它决定了分母 NW 有多小。', sign: '0（绝对变动）；L ↑ → NW ↓ → 放大 ↑' } }
          ],
          controls: [
            { id: 'A', label: '总资产 A', min: 600, max: 1500, step: 50, value: 1000 },
            { id: 'L', label: '负债 L', min: 0, max: 900, step: 50, value: 800 },
            { id: 'd', label: '资产价格变动', min: -30, max: 30, step: 1, value: -10, unit: '%' }
          ],
          compute: v => {
            const nw = v.A - v.L, ok = nw > 0, dA = v.A * v.d / 100, pct = ok ? dA / nw * 100 : NaN;
            return {
              readouts: [{ label: '净值 NW', value: nw }, { label: '杠杆 A/NW', value: ok ? v.A / nw : '—', digits: 2 }, { label: '资产变动', value: dA }, { label: '净值变动 %', value: ok ? pct : '净值 ≤ 0', unit: ok ? '%' : '', digits: 1, tone: ok && pct < 0 ? 'bad' : 'good' }],
              nodes: { p: { sub: `${v.d}%` }, a: { sub: `${v.A} → ${(v.A + dA).toFixed(0)}` }, l: { sub: `${v.L}（不变）` }, nw: { sub: ok ? `${nw} → ${(nw + dA).toFixed(0)}（${pct.toFixed(1)}%）` : '无意义', tone: ok && pct < 0 ? 'bad' : '' } },
              edges: { p_a: { label: `${v.d}%` }, a_nw: { width: 1.5 + Math.abs(dA) / 20, label: (dA >= 0 ? '+' : '') + dA.toFixed(0) } },
              message: ok ? `杠杆 ${(v.A / nw).toFixed(2)} 倍：价格变动 ${v.d}% 被放大为净值变动 ${pct.toFixed(1)}%。默认值：5 × (−10%) = −50%。` : '负债不小于资产：资不抵债，百分比失去意义。'
            };
          },
          caption: '示意数字。恒等式部分；"被迫卖出 → 价格再下跌"是行为假设，不是会计关系（见 02.5）。' },
        { type: 'chart', title: '杠杆倍数与净值变动', question: '同样的价格变动，在无负债（1 倍）和你选择的杠杆下，净值变化分别是多少？',
          w: 720, h: 380, x: { min: -20, max: 20, label: '资产价格变动 %', digits: 0, ticks: 8 }, y: { min: -200, max: 200, label: '净值变动 %', digits: 0, ticks: 8 },
          controls: [{ id: 'lev', label: '杠杆 A/NW', min: 1.5, max: 8, step: 0.5, value: 5, digits: 1 }, { id: 'd', label: '价格变动', min: -20, max: 20, step: 1, value: -10, unit: '%' }],
          compute: v => {
            const line = k => { const p = []; for (let x = -20; x <= 20; x += 1) p.push([x, k * x]); return p; };
            return {
              series: [
                { id: 'l1', label: '无负债（1 倍）', pts: line(1), labelAt: 'end', labelDy: 16, info: { what: '没有负债：净值与资产同比例变动。', formula: 'ΔNW/NW = r_A' } },
                { id: 'lv', label: `${v.lev} 倍杠杆`, pts: line(v.lev), labelAt: 'end', labelDy: -12, info: { what: '杠杆倍数越大，斜率越陡。', formula: 'ΔNW/NW = (A/NW)·r_A', assumption: '负债面值固定，净值 > 0。', counter: '净值跌到 −100% 以下意味着净值为负，此后百分比无意义。' } }],
              marks: [{ id: 'now', label: `${v.d}% → ${(v.lev * v.d).toFixed(0)}%`, x: v.d, dy: v.d > 0 ? 24 : -9, y: Math.max(-200, Math.min(200, v.lev * v.d)), info: { what: '当前价格变动下的净值变动。', formula: `${v.lev} × ${v.d}%` } }],
              hlines: [{ y: -100, label: '净值归零' }],
              readouts: [{ label: '净值变动', value: v.lev * v.d, unit: '%', digits: 1 }] };
          } },
        { type: 'table', title: '家庭浴缸例子里的杠杆（示意，来源稿 §6.1）', head: ['时点', '总资产 A', '净值 NW', '杠杆 A/NW'], rows: [['期初', '450', '250', '1.80'], ['期末', '472', '282', '1.67']],
          note: '期末杠杆下降，是因为净值（分母）涨得比资产（分子）快。同一价格冲击的对比：若期初股票与住房合计 400 的价格下跌 10%（−40），净值 −40 ÷ 250 = −16%；同样的资产若无负债（NW = 450），净值只变 −40 ÷ 450 ≈ −8.9%。杠杆 1.8 把下跌放大约 1.8 倍（16 ÷ 8.9）。' },
        { type: 'equation', kind: 'identity', title: 'E4 杠杆放大（近似恒等式）', lines: ['ΔNW ≡ A·r_A − L·r_L', 'ΔNW/NW ≈ (A/NW)·r_A   （L 面值固定时）'], symbols: [{ sym: 'A, L, NW', meaning: '总资产、负债、净值', unit: '$（时点）' }, { sym: 'r_A', meaning: '资产收益率（含价格变动）', unit: '%/期' }, { sym: 'r_L', meaning: '负债成本', unit: '%/期' }], note: '域：资产收益全由价格变化给出；NW > 0。当 r_A < r_L 时杠杆放大亏损。' },
        { type: 'equation', kind: 'definition', title: 'E7 财富/收入', lines: ['w ≡ NW / YD'], symbols: [{ sym: 'YD', meaning: '同期（年化）可支配收入', unit: '$/年' }, { sym: 'w', meaning: '财富相当于几年的可支配收入', unit: '年' }], note: '净值是存量、收入是流量，所以比率量纲是"年"。本课不引用某国具体比值。' },
        { type: 'details', summary: '机制 M5 与 M6：财富-收入反馈、杠杆放大（含行为假设）', blocks: [
          { type: 'text', paragraphs: [
            '**M5**：财富 → 资产收入与抵押能力（行为）→ 消费/投资 → 收入 → 储蓄 → 财富。存量影响流量，流量更新存量。财富对消费的影响有多大，是实证问题，本课不给数字。',
            '**M6**：资产价格下降 d% → 资产下降 A·d → 净值同额下降，净值百分比下降 (A/NW)·d → 若融资条件迫使卖出，则价格进一步下降（反馈，02.5）。"被迫卖出"是行为假设，不是恒等式。',
            '**价格-抵押-信贷反馈（R13，定性）**：资产价格 ↑ → 抵押品价值 ↑ → 可借入量 ↑ → 资产需求 ↑ → 价格 ↑；监管或风险偏好收紧时反向放大。杠杆与价格的恒等关系（R7）：给定负债，价格 ↑ 使杠杆 ↓，价格 ↓ 使杠杆 ↑，如房价下跌时按揭成数（LTV）上升。'] }] }
      ] },

    /* ---------------------------------------------------------------- 6 */
    { id: 'debt', title: '债务与赤字：存量不等于流量', lead: '赤字是一年的流量；债务是累计的存量。债务的变化等于赤字加上存量-流量调整；债务/GDP 还受分母——名义 GDP——的影响。',
      blocks: [
        { type: 'diagram', title: '债务、赤字与债务/GDP', question: '赤字为 8、存量-流量调整为 +2、名义 GDP 增长 4% 时，债务/GDP 从 100% 变成多少？',
          w: 760, h: 420, fontSize: 15,
          nodes: [
            { id: 'def', x: 110, y: 80, w: 170, label: '赤字', sub: '', kind: 'var', info: { what: '一年内支出 − 收入（含利息），流量。', sign: '+ → 债务 ↑', counter: '赤字为负（盈余）时债务可下降。' } },
            { id: 'sfa', x: 110, y: 220, w: 170, label: '存量-流量调整 SFA', sub: '', kind: 'var', info: { what: '债务变化中不能由赤字解释的部分，可正可负。', how: '例如现金余额变动、金融资产净购买、折溢价摊销、债务口径差异等。', sign: '可正可负', assumption: '口径须一致（总债务 vs 公众持有，财年 vs 日历年）。', counter: '口径不同则 SFA 不同。' } },
            { id: 'D', x: 380, y: 130, w: 190, label: '债务 D', sub: '', kind: 'stock', info: { what: '年末债务存量。', formula: 'D_t = D_{t−1} + 赤字_t + SFA_t', horizon: '财年' } },
            { id: 'Y', x: 380, y: 330, w: 190, label: '名义 GDP Y', sub: '', kind: 'var', info: { what: '一年产出的货币价值，流量；本课只把它当作分母（核算方法见 01.3）。', sign: 'Y ↑ → 债务/GDP ↓（给定 D）', counter: '这里的名义 GDP 增长未区分实际增长与通胀。' } },
            { id: 'b', x: 650, y: 230, w: 170, label: '债务/GDP b', sub: '', kind: 'outcome', info: { what: '存量除以流量，量纲是"年"，习惯用 % 表示。', formula: 'b = D / Y', counter: 'b 上升不一定因为赤字大：也可能因为分母增长慢。' } }
          ],
          edges: [
            { id: 'd_D', from: 'def', to: 'D', kind: 'identity', label: '', info: { what: '赤字通过发债融资累积为债务。', sign: '+', horizon: '财年' } },
            { id: 's_D', from: 'sfa', to: 'D', kind: 'identity', label: '', info: { what: 'SFA 直接加到债务上。', sign: '±' } },
            { id: 'D_b', from: 'D', to: 'b', kind: 'identity', label: '分子', info: { what: '债务是分子。', sign: '+' } },
            { id: 'Y_b', from: 'Y', to: 'b', kind: 'identity', label: '分母', info: { what: '名义 GDP 是分母。', sign: '−', counter: '分母增长可以让比率下降，即使债务绝对额上升。' } },
            { id: 'D_def', from: 'D', to: 'def', kind: 'feedback', label: '利息 → 赤字', bend: 30, info: { what: '债务存量产生利息支出，抬高下一期赤字。', sign: '+', horizon: '多年', assumption: '利息随债务增加。', counter: '利率很低时这一反馈较弱。可持续性分析见 07.2。' } }
          ],
          controls: [
            { id: 'D0', label: '期初债务 D₀（GDP₀ = 100）', min: 40, max: 250, step: 5, value: 100 },
            { id: 'def', label: '赤字', min: -5, max: 15, step: 0.5, value: 8 },
            { id: 'sfa', label: 'SFA', min: -5, max: 8, step: 0.5, value: 2 },
            { id: 'g', label: '名义 GDP 增速', min: -2, max: 10, step: 0.5, value: 4, unit: '%' }
          ],
          compute: v => {
            const dD = v.def + v.sfa, D1 = v.D0 + dD, b0 = v.D0;
            const P = x => x < 0 ? `(−${Math.abs(x).toFixed(Number.isInteger(x) ? 0 : 2)})` : `${Number.isInteger(x) ? x : x.toFixed(2)}`, SG = x => (x >= 0 ? '+' : '−') + Math.abs(x);
            const g = v.g / 100, Y = 100 * (1 + g), bb1 = D1 / Y * 100, db = bb1 - b0;
            return {
              readouts: [{ label: 'D₁', value: D1, digits: 1 }, { label: 'Y₁', value: Y, digits: 1 }, { label: 'b₀ → b₁', value: `${b0.toFixed(1)}% → ${bb1.toFixed(1)}%` }, { label: 'Δb', value: db, unit: ' pp', digits: 2, tone: db > 0 ? 'warn' : 'good' }],
              nodes: { D: { sub: `${v.D0} → ${D1.toFixed(1)}` }, Y: { sub: `100 → ${Y.toFixed(1)}` }, b: { sub: `${b0.toFixed(1)}% → ${bb1.toFixed(1)}%`, tone: db > 0 ? 'bad' : 'good' }, def: { sub: v.def.toFixed(1).replace('-', '−') }, sfa: { sub: v.sfa.toFixed(1).replace('-', '−') } },
              edges: { d_D: { width: 1.5 + Math.max(0, v.def) * 0.7, label: SG(v.def) }, s_D: { width: 1.5 + Math.abs(v.sfa) * 0.7, label: SG(v.sfa) } },
              message: `D₁ = ${v.D0} + ${P(v.def)} + ${P(v.sfa)} = ${D1.toFixed(1)}。比率变化 = ΔD/Y₁ − b₀·g/(1+g) = ${P(dD / Y * 100)} − ${P(b0 * g / (1 + g))} = ${P(db)} 个百分点。赤字为 0 且 SFA 为 0 时，比率只因分母上升而下降（默认 b₀=100：96.2%）。`
            };
          },
          caption: '示意数字，来源稿 §6.2：D₀=100、GDP₀=100、赤字 8、SFA +2、增速 4% → D₁=110、Y₁=104、b₁≈105.8%。这是会计层面的一年分解；债务可持续性与 r−g 见 07.2。' },
        { type: 'chart', title: '一年后的债务/GDP 取决于什么', question: '增长越高，债务/GDP 越低；赤字为 0 时，比率仍然随增长变化吗？',
          w: 720, h: 380, x: { min: -2, max: 10, label: '名义 GDP 增速 %', digits: 0, ticks: 6 }, y: { min: 70, max: 130, label: '一年后债务/GDP %', digits: 0, ticks: 6 },
          controls: [{ id: 'D0', label: '期初债务/GDP', min: 60, max: 120, step: 5, value: 100, unit: '%' }, { id: 'tot', label: '赤字 + SFA', min: -5, max: 15, step: 1, value: 10 }],
          compute: v => {
            const f = (tot, g) => (v.D0 + tot) / (1 + g / 100);
            const mk = tot => { const p = []; for (let g = -2; g <= 10.001; g += 0.5) p.push([g, f(tot, g)]); return p; };
            return {
              series: [{ id: 'with', label: '有赤字+SFA', pts: mk(v.tot), labelAt: 'start', labelDy: -10, info: { what: '给定期初比率与"赤字+SFA"，一年后债务/GDP 随增速下降。', formula: '(b₀ + (赤字+SFA)) / (1+g)', assumption: '赤字与 SFA 以期初 GDP 的百分比计；一期。', counter: '多年后赤字、增速、利率相互影响（07.2）。' } },
                { id: 'zero', label: '赤字+SFA = 0', pts: mk(0), labelAt: 'end', labelDy: 18, dashed: true, info: { what: '没有赤字与调整，比率仍因分母而变。', formula: 'b₀ / (1+g)', sign: 'g > 0 时比率下降' } }],
              hlines: [{ y: v.D0, label: '期初比率' }],
              marks: [{ id: 'cur', label: `g=4%: ${f(v.tot, 4).toFixed(1)}%`, x: 4, y: f(v.tot, 4), info: { what: '增速 4% 时的结果。', example: '默认 100 + 10 → 110/1.04 ≈ 105.8%。' } }],
              readouts: [{ label: 'g = 4% 时', value: f(v.tot, 4), unit: '%', digits: 1 }] };
          }, caption: '示意数字。公式：一年后 b₁ = (b₀ + 赤字 + SFA) ÷ (1 + g)。假设：一期；赤字与 SFA 以期初 GDP 的百分比计；期初 GDP = 100。实线随滑块变动，虚线是赤字与 SFA 都为 0 的对照：此时比率仍只因分母而变。' },
        { type: 'equation', kind: 'identity', title: 'E5 债务变化分解', lines: ['D_t − D_{t−1} ≡ 赤字_t + SFA_t'], symbols: [{ sym: 'D', meaning: '债务存量', unit: '$' }, { sym: '赤字', meaning: '支出（含利息）− 收入', unit: '$/年' }, { sym: 'SFA', meaning: '存量-流量调整，可正可负', unit: '$/年' }], note: '推导：由 E1 把债务视为存量，赤字之外的所有变化归入 SFA。口径不同（总债务 vs 公众持有、财年 vs 日历年），SFA 也不同。' },
        { type: 'equation', kind: 'identity', title: 'E6 债务/GDP 变化', lines: ['b_t − b_{t−1} ≡ (D_t − D_{t−1}) / Y_t − b_{t−1}·g_t / (1+g_t)'], symbols: [{ sym: 'b', meaning: 'D / Y', unit: '无量纲（年）' }, { sym: 'g', meaning: '名义 GDP 增速', unit: '%' }], note: '这个式子由 b = D/Y 的定义直接推出，是恒等式，不是预测。r−g 形式的动态分析在 07.2。' },
        { type: 'derivation', title: '推出 E6', assumptions: ['b = D/Y；Y_t = Y_{t−1}(1+g_t)'],
          steps: [
            { expr: 'b_t − b_{t−1} = D_t/Y_t − D_{t−1}/Y_{t−1}', why: '定义' },
            { expr: '= (D_t − D_{t−1})/Y_t + D_{t−1}/Y_t − D_{t−1}/Y_{t−1}', why: '加减 D_{t−1}/Y_t' },
            { expr: '= ΔD/Y_t − b_{t−1}(1 − Y_{t−1}/Y_t)', why: '提出 D_{t−1}/Y_{t−1}' },
            { expr: '1 − Y_{t−1}/Y_t = g_t/(1+g_t)', why: '由增速定义' }], result: 'b_t − b_{t−1} = ΔD/Y_t − b_{t−1}·g_t/(1+g_t)。数值核对：10/104 − 1×0.04/1.04 = 0.0577。' },
        { type: 'details', summary: '机制 M3：赤字与债务（含反馈）', blocks: [{ type: 'text', paragraphs: [
          '①支出超过收入形成赤字（流量）；②赤字由发债融资，债务存量增加（E5）；③新债由国内私人部门、央行或国外持有，对应持有者的金融资产增加（M4）；④债务存量产生利息，抬高下一期赤字（正反馈，07.2）；⑤存量-流量调整来自现金余额变动、金融资产净购买、折溢价摊销、口径（总额含政府内部持有，公众持有不含）等。',
          '反方向：债务比率升高可能抬高利率风险溢价，但这一效应的大小因国家与时期而异，本课不量化（07.2）。'] }] },
        { type: 'diagram', title: '真实案例二：美国联邦债务 vs 赤字，FY2025（十亿美元）', question: 'FY2025 联邦赤字为 1,775.4，债务增加多少？',
          w: 760, h: 330, fontSize: 15,
          nodes: [
            { id: 'def', x: 110, y: 90, w: 180, label: '赤字', sub: '1,775.4', kind: 'var', info: { what: 'FY2025（2024-10-01 至 2025-09-30）净支出 7,010.0 − 净收入 5,234.6（自行计算）。', example: '与财政部公布的约 1.775 万亿一致。', counter: '预算口径；与其他机构口径可能略有差异；数据可能被修订。' } },
            { id: 'pub', x: 400, y: 90, w: 220, label: '公众持有债务增加', sub: 'Δ 1,970.5', kind: 'var', info: { what: '期末 30,277.8 − 期初 28,307.3（9 月 30 日余额）。', assumption: '面值口径。', counter: '与赤字相差约 195.1（1,970.5 − 1,775.4）：本课称之为存量-流量调整（一种口径）；其构成未核实，页面不作解释。' } },
            { id: 'int', x: 400, y: 250, w: 220, label: '政府内部持有增加', sub: 'Δ 202.4', kind: 'var', info: { what: '政府内部持有（如信托基金持有）期末 7,359.8 − 期初 7,157.4。', how: '这部分同时是政府另一部分的资产，合并后抵消。' } },
            { id: 'tot', x: 665, y: 170, w: 170, label: '总债务增加', sub: 'Δ 2,172.9', kind: 'outcome', info: { what: '总公共债务期末 37,637.6 − 期初 35,464.7。', formula: '1,970.5 + 202.4 = 2,172.9', example: '比赤字多 397.5。', counter: '该差额的构成未核实。' } }
          ],
          edges: [
            { id: 'r_gap', from: 'def', to: 'pub', kind: 'identity', label: '差 ≈ 195.1', info: { what: '公众持有债务增加比赤字多约 195.1（1,970.5 − 1,775.4）。', sign: '+（SFA 可正可负）', counter: '差额不说明数据有误；构成（现金余额、信用项目融资等）本课未逐项核实，故不下结论。' } },
            { id: 'r_pt', from: 'pub', to: 'tot', kind: 'identity', label: '+1,970.5', info: { what: '总债务 = 公众持有 + 政府内部持有。' } },
            { id: 'r_it', from: 'int', to: 'tot', kind: 'identity', label: '+202.4', info: { what: '内部持有的增加也计入总债务。', counter: '总额含政府对自己的负债，公众持有口径才是对外部的债务。' } }
          ],
          controls: [],
          compute: () => ({ readouts: [{ label: '赤字', value: 1775.357, digits: 1 }, { label: '公众持有债务增加', value: 1970.454, digits: 1 }, { label: '差额（债务增加 − 赤字）', value: 1970.454 - 1775.357, digits: 1, tone: 'warn' }, { label: '总债务增加', value: 2172.880, digits: 1 }], edges: { r_gap: { width: 2.5 }, r_pt: { width: 6 }, r_it: { width: 2.5 } } }),
          caption: '来源：U.S. Treasury Fiscal Data，Debt to the Penny（总债务、公众持有、政府内部持有）；Monthly Treasury Statement（收入、支出），均于 2026-12-05 通过 API 读取；赤字为自行计算（净支出 − 净收入）。单位：十亿美元，面值。局限：数值可能被修订；赤字与债务口径不同，差额构成未核实；本页不引用赤字/GDP 比例。' },
        { type: 'table', title: '联邦债务与赤字（十亿美元）', head: ['', 'FY2024', 'FY2025'], rows: [
          ['净收入', '4,918.1', '5,234.6'], ['净支出', '6,734.9', '7,010.0'], ['赤字（自行计算）', '1,816.8', '1,775.4'],
          ['公众持有债务（9/30）', '28,307.3', '30,277.8'], ['政府内部持有（9/30）', '7,157.4', '7,359.8'], ['总公共债务（9/30）', '35,464.7', '37,637.6']],
          note: '来源：Treasury Fiscal Data（API），读取日 2026-12-05。公众持有债务增加 1,970.5 − 赤字 1,775.4 = 195.1。FY2024 期初（2023-09-29）公众持有债务 26,330.1，增加 1,977.2，赤字 1,816.8。美国联邦财年为 10 月 1 日至次年 9 月 30 日。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解', paragraphs: ['"赤字就是债务"：赤字是流量，债务是存量，且增量不相等（上表与上图）。', '"债务/GDP 上升一定是赤字太大"：比率还受名义 GDP 增长的影响（E6）。', '总赤字含利息支出；基本赤字（primary deficit）不含利息支出，二者之差就是净利息支出。可持续性分析用基本赤字，07.2 展开。', '赤字为负（盈余）时债务也不一定下降：若 SFA 为正且大于盈余，债务仍会上升（E5；用上面的滑块把赤字调为负、SFA 调高即可看到）。'] }
      ] },

    /* ---------------------------------------------------------------- 7 */
    { id: 'liquidity', title: '流动性与偿付能力：净值为正，还是付不出钱', lead: '偿付能力看净值，流动性看现金。一个净值很高、但主要是房子的家庭，下月要还一笔到期贷款时可能面临折价变现。',
      blocks: [
        { type: 'diagram', title: '净值为正，现金不够', question: '到期负债超过现金时，需要以多大的折价卖出住房才能凑够？同样的资产和负债，偿付能力与流动性为什么可以给出相反的答案？',
          w: 760, h: 360, fontSize: 15,
          nodes: [
            { id: 'cash', x: 110, y: 100, w: 170, label: '流动资产', sub: '', kind: 'stock', info: { what: '现金、活期存款等可立即支付的资产。', sign: '+ → 付得出；也计入净值', formula: 'NW = 流动资产 + 住房 − 负债总额' } },
            { id: 'ill', x: 110, y: 270, w: 170, label: '非流动资产（住房）', sub: '', kind: 'stock', info: { what: '价值高但变现慢、可能折价的资产；同样计入净值。', counter: '折价幅度取决于市场状况，这里用滑块表示。' } },
            { id: 'Lt', x: 400, y: 40, w: 190, label: '负债总额 L', sub: '', kind: 'stock', info: { what: '全部负债（含远期才到期的），按面值计。', formula: 'NW = A − L', counter: '本期到期额只是 L 的一部分。' } },
            { id: 'due', x: 400, y: 200, w: 190, label: '本期到期负债', sub: '', kind: 'var', info: { what: '本期必须付现的金额，是 L 中期限最近的一部分。', how: '期限（maturity）越短，需要的展期越频繁；短借长投（期限错配）会放大这一压力。', assumption: '本例只考虑到期付现，不考虑展期。', counter: '能顺利展期（再融资）或获得流动性支持时，缺口可被打断。' } },
            { id: 'sol', x: 670, y: 90, w: 150, label: '偿付能力', sub: '', kind: 'outcome', info: { what: '净值是否为正：总资产 − 全部负债（资产负债表口径，不含未来收入）。', formula: 'NW = 流动资产 + 住房 − L > 0', counter: '净值为正不保证本月付得出现金；净值为负也不一定本月付不出，但难以长期持续，除非债权人愿意展期。' } },
            { id: 'liq', x: 670, y: 270, w: 150, label: '流动性', sub: '', kind: 'outcome', info: { what: '到期时能否变出足够的现金。', formula: '流动资产 + 折价后出售所得 ≥ 到期额', counter: '偿付能力与流动性是两个不同的问题：净值为正既不保证付得出现金，也不是付得出现金的必要条件。' } }
          ],
          edges: [
            { id: 'c_l', from: 'cash', to: 'due', kind: 'money', label: '直接支付', info: { what: '先用现金支付到期负债。' } },
            { id: 'i_l', from: 'ill', to: 'due', kind: 'money', label: '折价出售', info: { what: '现金不够时卖房；折价越大，需要卖出的面值越大。', sign: '折价 ↑ → 需卖出更多', horizon: '短期' } },
            { id: 'c_s', from: 'cash', to: 'sol', kind: 'identity', label: '+', info: { what: '流动资产是总资产的一部分，加入净值。', sign: '+' } },
            { id: 'i_s', from: 'ill', to: 'sol', kind: 'identity', label: '+', via: [[330, 140]], info: { what: '住房是总资产的一部分，按市值加入净值（不论变现是否容易）。', sign: '+', counter: '折价变现的损失只在真的卖出时发生，不改变这里的账面净值。' } },
            { id: 'L_s', from: 'Lt', to: 'sol', kind: 'identity', label: '−', info: { what: '负债总额从净值中扣除；偿付能力看的是全部负债，不只本期到期额。', sign: '−' } },
            { id: 'd_q', from: 'due', to: 'liq', kind: 'identity', label: '要求 ↑', info: { what: '到期额越大，需要的现金越多：这是流动性定义里的要求，不是行为反应。', sign: '+' } }
          ],
          controls: [
            { id: 'cash', label: '流动资产', min: 0, max: 100, step: 5, value: 20 },
            { id: 'ill', label: '住房（非流动）', min: 100, max: 500, step: 20, value: 300 },
            { id: 'L', label: '负债总额', min: 50, max: 400, step: 10, value: 200 },
            { id: 'due', label: '本期到期额', min: 0, max: 150, step: 5, value: 60 },
            { id: 'disc', label: '住房变现折价', min: 0, max: 60, step: 5, value: 20, unit: '%' }
          ],
          compute: v => {
            const nw = v.cash + v.ill - v.L, need = Math.max(0, v.due - v.cash), sale = need / (1 - v.disc / 100), ok = sale <= v.ill, solvent = nw > 0;
            return {
              readouts: [{ label: '净值', value: nw, tone: solvent ? 'good' : 'bad' }, { label: '现金缺口', value: need, tone: need > 0 ? 'warn' : 'good' }, { label: '需卖出住房面值', value: sale, digits: 1 }, { label: '能否付清', value: ok ? '能（但可能亏损）' : '不能', tone: ok ? 'good' : 'bad' }],
              nodes: { cash: { sub: `${v.cash}` }, ill: { sub: `${v.ill}；折价后 ${(v.ill * (1 - v.disc / 100)).toFixed(0)}` }, Lt: { sub: `${v.L}` }, due: { sub: `${v.due}` }, sol: { sub: solvent ? `净值 ${nw} > 0` : `净值 ${nw} ≤ 0`, tone: solvent ? 'good' : 'bad' }, liq: { sub: ok ? (need > 0 ? `需折价卖房 ${sale.toFixed(0)}` : '现金充足') : '付不出', tone: ok ? (need > 0 ? '' : 'good') : 'bad' } },
              edges: { c_l: { width: 1.5 + Math.min(v.cash, v.due) / 12, label: `${Math.min(v.cash, v.due)}` }, i_l: { width: 1.5 + Math.min(sale / 12, 9), label: need > 0 ? (sale > v.ill ? `卖出 ${v.ill}（超过持有，凑不够）` : `卖出 ${sale.toFixed(0)}`) : '', active: need > 0 } },
              message: solvent && !ok ? '净值为正，但付不出：这是流动性危机，不是资不抵债。' : (!solvent ? '净值不为正：偿付能力出了问题，流动性再好也只是延缓。' : '付得出，但折价使你损失了 ' + (sale - need).toFixed(0) + '。')
            };
          },
          caption: '示意数字。简化：本期只有一笔到期额，不考虑展期、再融资或央行流动性支持；折价是假设值。流动资产、住房、负债总额三项共同决定净值（偿付能力）；本期到期额、现金与折价共同决定能否付清（流动性）。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解：净值为正就能偿付', paragraphs: ['净值为正不保证到期付得出现金（不充分）：房子价值再高，也不能立即付账单。反过来，净值为负也不一定本月付不出——有现金就能付——但负债长期大于资产难以持续，除非债权人愿意持续展期；这是偿付能力问题。偿付能力与流动性是两个不同的问题。'] },
        { type: 'callout', tone: 'note', title: '期限（maturity）', paragraphs: ['期限是债权债务到期的时间。短期负债必须频繁展期（再融资）；若资产期限长、变现慢，而负债期限短（短借长投，即期限错配），一旦展期失败，净值为正的主体也可能被迫折价卖出资产。期限错配是流动性风险的主要来源之一，金融危机中的展期失败见 02.5。'] },
        { type: 'callout', tone: 'note', title: '核销（write-off）', paragraphs: ['债权人把无法收回的债权从资产中注销：债权人资产下降，净值减少。这笔损失在国民账户中如何分类取决于具体情形与记账惯例，本课不展开；债务人侧的记账同样不展开。因此"核销让债务消失、没有人受损"是不准确的——至少债权人受损。'] }
      ] },

    /* ---------------------------------------------------------------- 8 */
    { id: 'summary', title: '关系总表、边界与误区', lead: '把本课的 15 条关系放在一张表里，并标出它们是恒等式、行为还是反馈。',
      blocks: [
        { type: 'table', title: '15 条关系', head: ['#', '关系', '类型', '符号', '例外或边界'], rows: [
          ['R1', '期初存量 + 流量（交易、重估、其他数量变动）→ 期末存量', '恒等式', '+', '统计口径修订造成的断点，由"其他数量变动"吸收'],
          ['R2', '净储蓄 → 净值', '恒等式', '+', '储蓄增加时若资产价格下跌，净值仍可能下降'],
          ['R3', '资产价格 ↑ → 持有者净值 ↑（再影响消费，行为）', '恒等式（会计）；下游为行为', '+', '面值固定的债务无影响；未实现收益或无抵押物时财富效应弱，大小未量化'],
          ['R4', '借款 → 资产 ↑、负债 ↑ → 净值不变（当时）', '恒等式', '0', '若借款用于消费，净值下降'],
          ['R5', '赤字 → 债务 ↑（+ SFA）', '恒等式 + SFA', '+', 'SFA 可正可负；口径不同结果不同'],
          ['R6', '名义 GDP 增长 → 债务/GDP ↓（给定债务）', '恒等式（比率）', '−', '赤字更大或利率高于增长时比率可上升（07.2）'],
          ['R7', '资产价格 ↑ → 杠杆 ↓', '恒等式（给定负债）', '反号', '负债也按市价计值或可违约时变弱'],
          ['R8', '杠杆 ↑ → 净值对价格更敏感', '恒等式（近似）', '+', '当 r_A < r_L 时放大亏损；负债成本随资产变则减弱'],
          ['R9', '甲的金融资产 ↔ 乙的负债', '恒等式', '恒等', '货币黄金等无对手方负债的金融资产除外；估值口径、居民定义或计价时点不同时统计上不等'],
          ['R10', '合并 → 国内金融净值之和 = 0', '恒等式', '0', '有对外净头寸时之和等于该头寸'],
          ['R11', '净借出（净储蓄 + 净资本转移 − 投资）= 金融资产净取得 − 负债净发生', '恒等式', '+', '实测有统计差异（见案例一）'],
          ['R12', '收入 ↑ → 储蓄 ↑ → 财富积累（慢）', '行为', '+', '消费同比上升则储蓄不变；财富/收入比由积累与估值共同决定（总览图"反馈回路"视图）'],
          ['R13', '资产价格 ↑ → 抵押品 ↑ → 借入 ↑ → 资产需求 ↑ → 价格 ↑', '反馈（行为）', '+', '监管或风险偏好收紧则反向放大；定性，未量化（02.4/02.5；总览图"反馈回路"视图）'],
          ['R14', '债权人核销 → 债权人资产 ↓', '恒等式', '−', '国民账户中的分类与债务人侧处理依赖记账，本课不展开'],
          ['R15', '流动性不足 → 净值为正也无法偿付到期负债', '行为/恒等式混合', '—', '央行流动性支持可打断']],
          note: '反馈方向：资产价格 → 净值 →（行为）消费 → 收入 → 企业盈利 → 资产价格；收入 → 储蓄 → 财富 → 资产收入 → 收入；资产价格 → 抵押 → 信贷 → 资产价格；赤字 → 债务 → 利息 → 赤字（07.2）。前三条见总览图"反馈回路"视图。' },
        { type: 'table', title: '本课的恒等式与行为边界', head: ['类别', '例子', '性质'], rows: [
          ['恒等式', 'E1 存量-流量；E2 净值；E3 净值分解；E4 杠杆；E5 债务；E6 债务/GDP；E8 合并', '永远成立（在给定口径下）'],
          ['定义', 'E7 财富/收入', '没有因果含义'],
          ['行为假设', '财富效应、被迫卖出、价格-信贷反馈', '需要前提，可能被数据否定']] },
        { type: 'callout', tone: 'counter', title: '这个框架解释不了什么', paragraphs: ['资产价格为什么变（05.2）；债务可持续性与利率（07.2）；银行存款如何被创造（08.1）；估值口径本身的争议（市价 vs 账面，隐性负债如养老金承诺）；统计差异从何而来；财富对消费的影响有多大。'] },
        { type: 'callout', tone: 'pitfall', title: '更多常见误区', paragraphs: ['"资产价格上涨是 GDP"：资本利得是重估，不是产出（01.3）。', '"国内所有人的金融资产之和是国家财富"：合并后国内金融净值为零，国家净值 = 非金融资产 + 对外净头寸。'] }
      ] }
  ],
  quiz: [
    { q: '下列哪一组都是存量？', options: ['2025 年家庭净储蓄；FY2025 联邦赤字', '2025 年末家庭净值；FY2025 联邦赤字', '2025 年末家庭净值；联邦公众持有债务', '联邦公众持有债务；2025 年家庭净储蓄'], answer: 2, why: '存量是时点量：年末净值、年末债务余额。净储蓄与赤字是一段时期的流量。', section: 'overview', type: '概念' },
    { q: '示意：资产 800（其中非金融 500、金融 300），负债 350。金融净值是多少？', answer: -50, tol: 0.01, why: '金融净值 = 金融资产 − 负债 = 300 − 350 = −50；净值 = 800 − 350 = 450 为正。金融净值为负不代表净值为负。', section: 'balance', type: '计算' },
    { q: '示意：期初净值 250；净储蓄 30；重估 +5；灾害损失 −3；净资本转移 0。期末净值是多少？', answer: 282, tol: 0.01, why: '250 + 30 + 5 − 3 = 282（E3）。', section: 'stockflow', type: '计算' },
    { q: '某家庭借款 100 买房。借款当天净值如何变化？', options: ['不变', '增加 100', '减少 100'], answer: 0, why: '资产 +100，负债 +100，净值不变（R4）。之后房价变动才通过重估改变净值：房价跌 5%，净值减少 5，因为负债按面值不变。', section: 'stockflow', type: '场景' },
    { q: 'A = 1000，L = 800，NW = 200。资产价格下跌 10%，净值变动百分之几？', answer: -50, tol: 0.01, unit: '%', why: '资产下降 100，净值由 200 降为 100，即 −50%。杠杆 A/NW = 5，5 × (−10%) = −50%（E4）。', section: 'leverage', type: '计算' },
    { q: '示意：D₀ = 200，Y₀ = 100，赤字 6，SFA +1，名义 GDP 增长 3%。一年后债务/GDP 是多少（%）？', answer: 201, tol: 0.5, unit: '%', why: 'D₁ = 200 + 6 + 1 = 207；Y₁ = 103；207/103 ≈ 200.97%，期初为 200%（E5、E6）。', section: 'debt', type: '计算' },
    { q: '2025 年美国家庭及非营利机构净值增加 14,486.4 十亿美元，其中名义持有损益 11,809.5 十亿美元。持有损益约占百分之几？', answer: 81.5, tol: 0.2, unit: '%', why: '11,809.5 ÷ 14,486.4 ≈ 81.5%。说明该年净值的变动主要由估值而非当期储蓄驱动；注意口径含非营利机构，数据可能被修订。', section: 'z1', type: '图表解读' },
    { q: 'FY2025 联邦赤字约 1,775.4 十亿美元，公众持有债务增加约 1,970.5 十亿美元。差额怎样理解？', options: ['数据有误，二者应该相等', '政府在偷偷多发债', '这是存量-流量调整：债务变化不只来自赤字，具体构成需另查'], answer: 2, why: '债务变化 = 赤字 + SFA，SFA 可正可负；差额本身不说明数据有误。本课未核实其构成，故不下结论。', section: 'debt', type: '图表解读' },
    { q: '为什么封闭经济中国内各部门的金融净值之和为零？', options: ['因为政府预算总是平衡', '因为每一项金融资产都对应另一方的金融负债', '因为各部门储蓄相等'], answer: 1, why: '每份合约双方各记一项，合并后相互抵消（E8）。对外有净头寸时，国内金融净值之和等于对外净金融头寸；按国民账户口径，货币黄金等没有对手方负债的金融资产是例外。', section: 'balance', type: '概念' },
    { q: '假设政府发行 100 国债，买方是本国居民，用存款支付，政府把 100 全部用于转移支付。国内合并的金融净值变化是多少？', answer: 0, tol: 0.001, why: '政府净值 −100；买债时居民净值不变，随后收到转移 +100；合并 −100 + 100 = 0。结果取决于款项用途：若政府用 100 买入等值资产，则政府净值也不变。本题只讨论本国买方。', section: 'balance', type: '场景' },
    { q: '为什么银行存款对家庭是资产，对银行是负债？', options: ['同一份合约双方各记一项：持有的债权是资产，对应的义务是负债', '这是会计上的任意规定', '因为银行比家庭有钱'], answer: 0, why: 'R9：同一合约的两面。银行是否"创造"了货币是 08.1 的内容，本课恒等式不回答。', section: 'balance', type: '概念' },
    { q: '一家庭净值很高，但主要是房产，下月要还一笔到期贷款。最可能出现什么问题？', options: ['资不抵债', '净值立刻变为负', '流动性不足，可能需要折价变现'], answer: 2, why: '净值为正但资产变现慢，是流动性问题，不是偿付能力问题（R15）。若负债期限短、资产期限长（期限错配），展期失败时这一问题更突出。', section: 'liquidity', type: '场景' }
  ],
  sources: [
    { label: 'Federal Reserve, Z.1 表 B.101（家庭与非营利机构资产负债表）', url: 'https://www.federalreserve.gov/releases/z1/20260319/html/b101.htm', note: '2026-03-19 发布版；读取日 2026-12-05' },
    { label: 'Federal Reserve, Z.1 表 B.101.e', url: 'https://www.federalreserve.gov/releases/z1/20260319/html/b101e.htm', note: '与 B.101 一致' },
    { label: 'Federal Reserve, Z.1 表 S.3.a（综合宏观账户，家庭）', url: 'https://www.federalreserve.gov/releases/z1/20260319/html/s3a.htm', note: '净值变动对账与统计差异；第 78–81 行只按 Z.1 行标签列示并核对加总，不解释经济含义' },
    { label: 'U.S. Treasury Fiscal Data, Debt to the Penny', url: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/debt_to_penny', note: '总债务、公众持有、政府内部持有；读取日 2026-12-05' },
    { label: 'U.S. Treasury Fiscal Data, Monthly Treasury Statement 表 4（收入）', url: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_4?filter=record_date:eq:2025-09-30&page%5Bsize%5D=300', note: '行 "Total -- Receipts"，字段 current_fytd_net_rcpt_amt：FY2025 5,234,616,386,315.43；读取日 2026-12-05' },
    { label: 'U.S. Treasury Fiscal Data, Monthly Treasury Statement 表 5（支出）', url: 'https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v1/accounting/mts/mts_table_5?filter=record_date:eq:2025-09-30&page%5Bsize%5D=300', note: '行 "Total Outlays"，字段 current_fytd_net_outly_amt：FY2025 7,009,973,667,049.30；同表 "Total Surplus (+) or Deficit (-)" 为 −1,775,357,280,733.87；赤字为自行计算并与之一致' },
    { label: 'Federal Reserve, Z.1 CSV 数据包（2026-09-11 发布版）', url: 'https://www.federalreserve.gov/releases/z1/20260911/z1_csv_files.zip', note: '仅用于"后续修订"的量化说明（家庭净值与 S.3.a 对应序列）；读取日 2026-12-05；未逐页核对该版 HTML 表' }
  ],
  related: [
    { id: '01.1', why: '部门划分与部门余额恒等式' }, { id: '01.3', why: 'GDP 是流量，如何核算' }, { id: '05.2', why: '资产价格为什么变' },
    { id: '07.2', why: '债务动态与可持续性（r−g）' }, { id: '08.1', why: '银行如何创造存款' }, { id: '02.4', why: '风险溢价与信用周期' },
    { id: '02.5', why: '被迫卖出、展期失败与金融危机' }, { id: '06.1', why: '对外净头寸（NIIP）与国际收支' }, { id: '08.2', why: '央行持有国债与"政府 + 央行"合并' }, { id: '04.1', why: '资本存量、投资与折旧' }
  ]
});
