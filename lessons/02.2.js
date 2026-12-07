/* Lesson 02.2 Money and policy rates. Source of truth: docs/lessons/02.2-knowledge.md */
(function () {
Atlas.register({
  gloss: {
    "R1": ["Relationship R1 (lesson 02.2)","关系 R1","本课关系总表 R1：名义收入 → 货币需求"],
    "R2": ["Relationship R2 (lesson 02.2)","关系 R2","本课关系总表 R2：名义利率 → 货币需求"],
    "R3": ["Relationship R3 (lesson 02.2)","关系 R3","本课关系总表 R3：MS = MD → 均衡 i"],
    "R4": ["Relationship R4 (lesson 02.2)","关系 R4","本课关系总表 R4：债券价格 ↔ i"],
    "R5": ["Relationship R5 (lesson 02.2)","关系 R5","本课关系总表 R5：货币市场均衡 ⇔ 债券市场均衡"],
    "R6": ["Relationship R6 (lesson 02.2)","关系 R6","本课关系总表 R6：公开市场操作 → 准备金 → H"],
    "R7": ["Relationship R7 (lesson 02.2)","关系 R7","本课关系总表 R7：存款 D ↔ 准备金 R（θ）"],
    "R8": ["Relationship R8 (lesson 02.2)","关系 R8","本课关系总表 R8：H^s = H^d → i（教材）"],
    "R9": ["Relationship R9 (lesson 02.2)","关系 R9","本课关系总表 R9：IORB → 隔夜利率（地板）"],
    "R10": ["Relationship R10 (lesson 02.2)","关系 R10","本课关系总表 R10：政策利率目标 → 货币量内生"],
    "R11": ["Relationship R11 (lesson 02.2)","关系 R11","本课关系总表 R11：π^e → 实际利率"],
    "R12": ["Relationship R12 (lesson 02.2)","关系 R12","本课关系总表 R12：i≈0 → 增加 M 不改变 i"],
    "R13": ["Relationship R13 (lesson 02.2)","关系 R13","本课关系总表 R13：政策利率 → 其他利率（传导）"],
    "R14": ["Relationship R14 (lesson 02.2)","关系 R14","本课关系总表 R14：实际利率 → 支出 → 产出"],
    "R15": ["Relationship R15 (lesson 02.2)","关系 R15","本课关系总表 R15：产出 → $Y → MD → i（最后一步即 R3′）"],
    "E1": ["Equation E1 (lesson 02.2)","方程 E1","本课方程 E1：货币需求"],
    "E3": ["Equation E3 (lesson 02.2)","方程 E3","本课方程 E3：货币市场均衡"],
    "E2": ["Equation E2 (lesson 02.2)","方程 E2","本课方程 E2：债券价格与利率"],
    "E9": ["Equation E9 (lesson 02.2)","方程 E9","本课方程 E9：价格的利率弹性（数值）"],
    "E4": ["Equation E4 (lesson 02.2)","方程 E4","本课方程 E4：货币与债券市场均衡等价"],
    "E6": ["Equation E6 (lesson 02.2)","方程 E6","本课方程 E6：央行资产负债表（简化）"],
    "E7": ["Equation E7 (lesson 02.2)","方程 E7","本课方程 E7：央行货币需求（教材式简化）"],
    "E8": ["Equation E8 (lesson 02.2)","方程 E8","本课方程 E8：充裕准备金体制下的隔夜利率（制度性描述）"],
    "E5": ["Equation E5 (lesson 02.2)","方程 E5","本课方程 E5：Fisher 关系"],
    "M1": ["Mechanism M1 (lesson 02.2)","机制 M1","本课机制 M1：央行增加货币 → 利率下降（教材版）"],
    "M2": ["Mechanism M2 (lesson 02.2)","机制 M2","本课机制 M2：收入上升推动利率上升（货币供给固定）"],
    "M3": ["Mechanism M3 (lesson 02.2)","机制 M3","本课机制 M3：现代机制（充裕准备金体制）"],
    "M4": ["Mechanism M4 (lesson 02.2)","机制 M4","本课机制 M4：走廊、地板与教材三种体制的比较（本课知识稿）"],
    "M5": ["Mechanism M5 (lesson 02.2)","机制 M5","本课机制 M5：流动性陷阱"],
    "M6": ["Mechanism M6 (lesson 02.2)","机制 M6","本课机制 M6：实际利率的作用"],
    "CU": ["Currency held by the public","公众持有的通货（本课记号 CU）","基础货币 H = CU + R 的一部分"],
    "ON": ["Overnight","隔夜（ON RRP 中的 ON）","期限为一个营业日的交易"],
    "M1/M2": ["Monetary aggregates M1 and M2","货币总量 M1 与 M2","统计口径不同的货币量定义；此处不是本课的机制 M1、M2"]
  },
  id: '02.2',
  summary: '先学教材里的“央行定货币量 → 货币市场出清 → 利率”，再看现代央行为什么改为“定政策利率、量内生”；最后用名义/实际利率与零利率下限给这套逻辑划边界。',
  objectives: [
    '写出 MD = $Y·L(i)，解释 L(i) 为什么随 i 下降、MD 为什么随名义收入上升，并求货币市场均衡利率',
    '用 P = 100/(1+i) 在债券价格与利率之间互换，并说明“货币市场出清 ⇔ 债券市场出清”',
    '区分通货、准备金、存款、央行货币 H，并推演公开市场操作怎样改变它们',
    '说明教材的“央行设定货币量”与现代“央行设定准备金利率/政策利率、量内生”的差别（本课标注为超出教材的补充）',
    '区分名义/实际利率与事前/事后，解释零利率下限与流动性陷阱的含义和限制'
  ],
  prerequisites: ['01.2', '02.1'],
  blanchard: 'Blanchard 8e 讲授的主题范围：货币需求、货币市场均衡、债券与利率、央行货币需求与公开市场操作（未核对原文，章节号未验证；本页的 c、θ 等符号是否与教材一致未核对）。现代央行（IORB 准备金余额利息率、floor system）部分不属于教材原框架，是本课的扩展。',
  sections: [
    /* ============ 1 overview ============ */
    { id: 'overview', title: '全课地图：货币、债券、央行与利率', lead: '一句话：人们在“无息的货币”和“有息的债券”之间选择，利率是让这个选择出清的价格；央行通过控制货币（教材）或直接定价格（现代）来影响它。',
      blocks: [
        { type: 'text', paragraphs: ['下图把本课 15 条关系（R1–R15，加上 R3 的反方向 R3′）放进三个视图：**教材货币市场**、**现代政策利率（超出教材）**、**实际利率与下限**。点任意方框或箭头看它的符号、前提和反例；方框可跳到对应章节。',
          '读图规则：实线是行为/政策关系，虚线是恒等式；每条边的标签里的 R 编号对应第 8 节的关系总表。$Y → MD → i → r → 支出 → 产出 → $Y 连成一个闭环，闭环跨越“教材”视图（Y→MD→i，R1、R3′）与“实际利率”视图（i→r、R14、R15）。'] },
        { type: 'diagram', title: '本课系统总览', question: '一个冲击（央行买债、收入上升、预期通胀上升、利率到零）会沿着哪些关系传到利率和支出？',
          w: 800, h: 540,
          layers: [
            { id: 'text', label: '教材：货币市场', hint: '教材视图：央行控制 H → 货币供给 → 与货币需求共同决定 i。' },
            { id: 'modern', label: '现代：政策利率（超出教材）', hint: '现代视图：央行直接设定政策利率与 IORB，准备金量内生。' },
            { id: 'real', label: '实际利率与下限', hint: '支出看实际利率 r；i 到下限时增加货币不再压低 i。' }
          ],
          nodes: [
            { id: 'Y', x: 100, y: 90, w: 130, label: '名义收入 $Y', kind: 'var', layers: ['text', 'real'], goto: 'demand', info: { what: '名义 GDP（P×Y），本课作为交易量的代理；年率流量。', formula: '$Y = P × Y', pitfall: '收入是流量，货币是存量；不要把“货币需求”读成“收入”。' } },
            { id: 'Md', x: 330, y: 90, w: 130, label: '货币需求 MD', kind: 'var', layers: ['text', 'real'], goto: 'demand', info: { what: '人们愿意持有的无息货币存量。', formula: 'MD = $Y·L(i)，L′(i)<0', assumption: '货币无息、债券有息；支付技术不变。', counter: '货币本身付息时，机会成本是 i − i_m；i≈0 时 L 曲线变平。' } },
            { id: 'Ms', x: 560, y: 90, w: 130, label: '货币供给 MS', kind: 'policy', layers: ['text'], goto: 'demand', info: { what: '教材设定：由央行通过 H 控制的外生名义货币量。', formula: 'MS = H / [c + θ(1−c)]（固定 c、θ）', counter: '现代央行钉住利率时，MS 被动内生（R10）。' } },
            { id: 'i', x: 330, y: 230, w: 130, label: '名义利率 i', sub: '现代视图：EFFR', kind: 'market', layers: ['text', 'modern', 'real'], goto: 'demand', info: { what: '债券的一年持有收益率，也是持币的机会成本；货币市场均衡时决定。现代视图里指隔夜政策利率（美国：EFFR，有效联邦基金利率，即银行间无担保隔夜拆借的有效利率）。', formula: 'i = (100 − P_B)/P_B', assumption: '一年期无违约贴现债。' } },
            { id: 'Pb', x: 100, y: 230, w: 130, label: '债券价格 P_B', kind: 'var', layers: ['text'], goto: 'bond', info: { what: '一年期贴现债今天的价格，到期收 100。', formula: 'P_B = 100/(1+i)', counter: '有违约风险时价格还含风险溢价（02.4）；长期债对 i 更敏感（05.1）。' } },
            { id: 'H', x: 560, y: 230, w: 130, label: '央行货币 H', kind: 'stock', layers: ['text'], goto: 'cb', info: { what: '央行货币（基础货币）：公众持有的通货 + 银行在央行的准备金。', formula: 'H = CU + R', assumption: 'Blanchard 口径简化；各国定义细节略异。' } },
            { id: 'CU', x: 730, y: 160, w: 100, label: '通货 CU', kind: 'stock', layers: ['text'], goto: 'cb', info: { what: '公众持有的央行通货，H 的另一部分。', formula: 'CU = c·M', assumption: 'c 固定（教材简化）。', counter: 'c 实际会随支付习惯与银行危机变化；美国的通货需求另有国外持有等因素，本课不展开。' } },
            { id: 'R', x: 560, y: 370, w: 130, label: '准备金 R', kind: 'stock', layers: ['text', 'modern'], goto: 'cb', info: { what: '银行在央行的结算账户余额；央行负债，银行资产。', formula: 'R = θ·D（教材固定比例设定）', counter: '美国 2020-03 起法定准备金率为 0，此式不适用于美国（FEDS Note 2020-07-01）。' } },
            { id: 'D', x: 340, y: 370, w: 130, label: '存款 D', kind: 'stock', layers: ['text'], goto: 'cb', info: { what: '公众的可开支票存款，银行负债。', formula: 'D = (1−c)·MD' } },
            { id: 'OMO', x: 725, y: 290, w: 120, label: '公开市场操作', kind: 'policy', layers: ['text'], goto: 'cb', info: { what: '央行买卖债券，直接改变准备金。', how: '央行买债、付出准备金；卖债则回收。' } },
            { id: 'tgt', x: 330, y: 50, w: 150, label: '目标区间', sub: 'FOMC 联邦公开市场委员会', kind: 'policy', layers: ['modern'], goto: 'modern', info: { what: 'FOMC（联邦公开市场委员会，Federal Open Market Committee）公布的联邦基金利率目标区间，例如 2023 年下半年的 5.25–5.50%。', assumption: '准备金充裕。', counter: '这是现代制度，不是教材原有框架。区间本身不是利率，实现靠 IORB 与 ON RRP 等工具。' } },
            { id: 'iorb', x: 200, y: 140, w: 120, label: 'IORB', sub: '准备金余额利息率', kind: 'policy', layers: ['modern'], goto: 'modern', info: { what: 'IORB（Interest on Reserve Balances，准备金余额利息率）：央行对银行存放在央行的准备金余额支付的利率，2021-07 起使用这个名称（更早为 IOR/IOER）。', assumption: '银行有权获得；FHLB、货币基金等不能获得。', example: '2022–23 每次加息，IORB 都设为目标上限 − 0.10（见第 5 节表）。' } },
            { id: 'onrrp', x: 460, y: 140, w: 140, label: 'ON RRP 利率', sub: '隔夜逆回购', kind: 'policy', layers: ['modern'], goto: 'modern', info: { what: 'ON RRP（Overnight Reverse Repurchase Agreement facility，隔夜逆回购）：央行向合格对手方（如货币基金）吸收隔夜现金并按设定利率付息的常设工具；本课只把它当作对不能获得 IORB 的机构的补充地板（FEDS Note 2020-07-01）。', counter: '对手方资格的细节本课未核对。' } },
            { id: 'Mend', x: 600, y: 300, w: 150, label: '货币量 MS', sub: '内生（被动）', kind: 'outcome', layers: ['modern'], info: { what: '现代央行钉住政策利率后，货币量与准备金是需求决定的结果，不是央行每日选择的工具。', counter: '这是对美联储日常操作的简化描述；银行体系的贷款与存款如何在其中形成，推迟到 08.1。' } },
            { id: 'oth', x: 330, y: 470, w: 130, label: '贷款利率、\n长期利率', kind: 'outcome', layers: ['modern'], info: { what: '政策利率变化传到贷款、存款、长期债券利率的“传导”结果。', counter: '传导不完全、有时滞；风险溢价和预期路径另有作用。本课只占位，不建模。' } },
            { id: 'pe', x: 100, y: 230, w: 130, label: '预期通胀 π^e', kind: 'shock', layers: ['real'], info: { what: '事前对未来一年通胀的预期；不可观察，只能靠调查或市场隐含推测。', counter: '不同度量可差几个百分点。' } },
            { id: 'r', x: 100, y: 380, w: 130, label: '实际利率 r', kind: 'var', layers: ['real'], goto: 'fisher', info: { what: '以商品衡量的收益率。', formula: '1+r = (1+i)/(1+π^e)，近似 r ≈ i − π^e', assumption: '给定 π^e 的定义；事前 r 用预期，事后 r 用实际通胀。' } },
            { id: 'sp', x: 560, y: 230, w: 130, label: '投资/消费\n→ 产出', kind: 'outcome', layers: ['real'], goto: 'fisher', info: { what: '支出对实际利率的反应，决定产出（02.3 展开）。', counter: '受信贷条件、预期影响。' } },
            { id: 'zlb', x: 620, y: 90, w: 120, label: '零利率下限', kind: 'shock', layers: ['real'], goto: 'zlb', info: { what: '名义利率难以显著低于零，因为现金名义收益为 0（减存储成本）。', counter: '下限不严格为 0：ECB 2014 曾把存款便利利率降到 −0.10%（ECB 新闻稿已核对，见第 7 节）。' } }
          ],
          edges: [
            { id: 'r1', from: 'Y', to: 'Md', kind: 'causal', label: 'R1 +', layers: ['text', 'real'], info: { what: '名义收入越高，交易需求越大，货币需求按比例上升（L 不变时弹性为 1）。', sign: '正向', horizon: '即时到季度', assumption: '交易需求与名义交易额成比例；L 不变。', counter: '支付技术变化使 L 移动；弹性可不等于 1。', example: '名义 GDP 上升 10%，模型内 MD 同比例上升。' } },
            { id: 'r2', from: 'i', to: 'Md', kind: 'causal', label: 'R2 −', via: [[372, 160]], layers: ['text', 'real'], info: { what: 'i 越高，持有无息货币放弃的收益越大，货币需求下降。', sign: '负向', horizon: '即时', assumption: '货币无息、债券有息且可替代。', counter: '货币付息时机会成本是 i − i_m；i 在下限附近曲线变平。' } },
            { id: 'r3b', from: 'Md', to: 'i', kind: 'causal', label: 'R3′ MD↑ i↑', via: [[300, 160]], layers: ['text', 'real'], info: { what: '货币市场出清的另一半：MS 固定时，MD 增加（收入上升或 L 右移）使 MD > MS，公众想卖债券换货币，债券价格下降（R5→R4），i 上升，直到 MD 回落到 MS。这条边把“收入↑ → i↑”画出来，并与 R2 一起构成“i 调整到让 MD = MS”的负反馈。', sign: 'MD↑（给定 MS）⇒ i↑', formula: '均衡：MS = $Y·L(i) ⇒ i 随 $Y 上升', horizon: '即时（价格调整）', assumption: 'MS 固定、不钉住 i；只有货币和债券两种资产。', counter: '央行钉住 i 时这条边被切断：MS 内生增加，i 不动（R10）。准备金充裕时，隔夜利率由 IORB 附近决定，不随 MD 变动。', example: '示意：$Y 20000→22000，MS 固定 3000，i 5%→5.682%（例 1）。' } },
            { id: 'r3', from: 'Ms', to: 'i', kind: 'causal', label: 'R3 MS↑ i↓', layers: ['text'], info: { what: '货币市场均衡 MS = MD：MS 增加时，只有 i 下降才能让人们愿意多持币。', sign: 'MS↑ ⇒ i↓', horizon: '即时（价格调整）', assumption: 'MS 外生；债券价格瞬时调整；只有两种资产。', counter: '央行钉住 i 时因果方向翻转（R10）。', example: '示意：MS 3000→3400，i 5%→4%。' } },
            { id: 'r4', from: 'i', to: 'Pb', kind: 'identity', label: 'R4 恒等', via: [[215, 214]], layers: ['text'], info: { what: '债券价格与收益率是同一件事的两种说法，严格反向。', formula: 'P_B = 100/(1+i)', sign: '严格负向', horizon: '即时', assumption: '一年期，面值 100，无违约。', counter: '有违约风险时收益率含风险溢价（02.4）。', example: 'P=95.24 ⇔ i=5%。' } },
            { id: 'r4b', from: 'Pb', to: 'i', kind: 'identity', label: 'P_B↓ ⇔ i↑', via: [[215, 247]], layers: ['text'], info: { what: 'R4 反过来读：债券价格下降就是 i 上升。这是 R5（Walras）回到 i 的一步：MD 超额 ⇒ 债券超额供给 ⇒ P_B↓ ⇒ i↑，与 R3′ 是同一个机制的两种写法。', formula: 'i = (100 − P_B)/P_B', sign: 'P_B↓ ⇒ i↑', horizon: '即时', assumption: '一年期无违约贴现债。' } },
            { id: 'r5', from: 'Md', to: 'Pb', kind: 'identity', label: 'R5 Walras', via: [[215, 160]], layers: ['text'], info: { what: '只有货币和债券两种资产、财富固定时，货币超额需求恰好等于债券超额供给：一个市场出清，另一个也出清。两个方向：MD > MS（想多持币）⇔ 债券超额供给，P_B↓、i↑；MD < MS ⇔ 债券超额需求，P_B↑、i↓。', formula: '(MS−MD) + (B^d−B^s) = 0', horizon: '即时', assumption: '两种资产；财富 = M + B 固定。', counter: '多种资产时只剩“资产总和”约束，风险资产价格不再只由 i 决定。', example: '想多持币 ⇔ 想卖债券，债券价格下降，再经 R4 读成 i 上升。' } },
            { id: 'r6a', from: 'OMO', to: 'R', kind: 'policy', label: 'R6 买债', dx: 14, dy: 14, layers: ['text'], info: { what: '央行买债付出准备金，卖债回收准备金。', formula: 'ΔSecurities = ΔR（对手方在银行体系时）', sign: '买债 ⇒ R↑；卖债 ⇒ R↓', horizon: '当日结算', assumption: '对手方通过银行体系结算。', counter: '对手方为非银行时先形成存款再形成准备金；单个银行不能改变准备金总量。' } },
            { id: 'r6b', from: 'R', to: 'H', kind: 'identity', label: 'R6 +R', layers: ['text'], info: { what: 'H 的定义：准备金增加，H 同量增加（通货不变时）。', formula: 'H = CU + R', horizon: '即时', assumption: '通货 CU 不变。' } },
            { id: 'r6c', from: 'CU', to: 'H', kind: 'identity', label: 'H=CU+R', layers: ['text'], info: { what: 'H 的另一部分是公众持有的通货 CU。', formula: 'H = CU + R', horizon: '即时', assumption: '会计恒等式，不含行为假设。', counter: '央行资产负债表还有 ON RRP、TGA（财政部在美联储的账户）等负债项，见第 4 节 E6。' } },
            { id: 'r7', from: 'D', to: 'R', kind: 'causal', label: 'R7 θ', layers: ['text'], info: { what: '存款需要一定比例的准备金支撑：θ = R/D。', formula: 'R = θ·D', sign: 'θ↑ ⇒ 对 H 的需求↑', horizon: '即时', assumption: '存在法定或自愿的准备金比例，θ 固定。', counter: '美国 2020-03 起法定准备金率为 0；此时 H 的需求主要由流动性监管与支付需要决定（08.1 深入）。' } },
            { id: 'r8', from: 'H', to: 'i', kind: 'causal', label: 'R8 H↑ i↓', layers: ['text'], info: { what: '教材：H^s = H^d 决定 i；增加 H 使 i 下降。', sign: 'H↑ ⇒ i↓', horizon: '即时', assumption: '稀缺准备金体制，准备金需求处在陡峭段；c、θ 固定。', counter: '充裕准备金体制中准备金曲线平坦，H 增加几乎不改变隔夜利率（长期利率仍可经 QE 等渠道受影响，07.3）。' } },
            { id: 'hms', from: 'H', to: 'Ms', kind: 'causal', label: '乘数 1/[c+θ(1−c)]', layers: ['text'], info: { what: '固定 c、θ 时，货币供给是 H 的固定倍数。', formula: 'MS = H / [c + θ(1−c)]', assumption: 'c、θ 固定；准备金需求只与存款成比例。', counter: '现代美国法定 θ = 0 且 H 增加首先体现为准备金，不一定使 M 同比例增加（08.1）。' } },
            { id: 'r9t', from: 'tgt', to: 'iorb', kind: 'policy', label: '联动设定', layers: ['modern'], info: { what: '目标区间公布后，IORB 被设定在区间内、略低于上限；2022–23 每次都是上限 − 0.10。', sign: '目标区间上移 ⇒ IORB 上移', horizon: '同日', assumption: '本课只记录实践，未核对由哪个机构、按什么规则设定。', counter: '“IORB = 上限 − 0.10”只在 2021-07 以来表内日期核对过，不能外推。' } },
            { id: 'r9o', from: 'tgt', to: 'onrrp', kind: 'policy', label: '联动设定', layers: ['modern'], info: { what: '目标区间公布后，ON RRP 利率也被设定。FEDS Note 2020-07-01 写道，美联储把 ON RRP 利率设在目标区间的下沿。', sign: '目标区间上移 ⇒ ON RRP 利率上移', horizon: '同日', assumption: '依 FEDS Note 2020-07-01 的描述。', counter: '本课未核对 2022–23 各次的具体 ON RRP 利率，故不列数字。' } },
            { id: 'r9', from: 'iorb', to: 'i', kind: 'policy', label: 'R9 IORB↑ i↑', dx: -22, layers: ['modern'], info: { what: '银行不愿以显著低于 IORB 的价格借出准备金，IORB 因而成为隔夜利率的近似“地板”。', sign: '正向', horizon: '即时', assumption: '准备金充裕；银行同质。', counter: '不是严格地板：FHLB、货币基金不能获得 IORB，EFFR 可低于 IORB（2023-12 月均低约 7bp；2008-12 后低约 11–17bp，案例 B）。', example: '2022–23 每次加息 IORB 同步上调。' } },
            { id: 'r9b', from: 'onrrp', to: 'i', kind: 'policy', label: 'ON RRP 补充地板', dx: 22, layers: ['modern'], info: { what: '不能获得 IORB 的机构可以把现金放在 ON RRP 上赚取该利率，因此也不愿以更低的利率放款；它是对非银行的补充地板。', sign: '正向', horizon: '即时', assumption: '这些机构有 ON RRP 的使用资格。', counter: '本课不量化 ON RRP 到 EFFR 的传导强度；ON RRP 余额在 2021–2023 变动很大（第 5 节表）。' } },
            { id: 'r8f', from: 'R', to: 'i', kind: 'causal', label: 'R8′ 平坦段 ≈ 0', layers: ['modern'], info: { what: '充裕准备金下，准备金需求曲线在“平坦段”：准备金量变动对隔夜利率几乎没有影响；只有降到陡峭段才会推高利率。', sign: '≈ 0（平坦段）；陡峭段为负（R↓ ⇒ i↑）', horizon: '即时', assumption: '准备金确实充裕。', counter: '平坦段的位置不可观察，会随银行需求、监管而移动；示意图见第 5 节。' } },
            { id: 'r10', from: 'i', to: 'Mend', kind: 'policy', label: 'R10 量内生', layers: ['modern'], info: { what: '央行钉住政策利率 i*，并愿意在该利率上满足需求：准备金与货币量是结果而不是工具。因果方向与教材（MS → i）相反。', sign: 'i* 给定 ⇒ MS/准备金内生', horizon: '即时到日', assumption: '央行承诺钉住 i*。', counter: '钉住有限制：ZLB；若 i* 与均衡不一致而央行不供货币，则无法维持。' } },
            { id: 'r13', from: 'i', to: 'oth', kind: 'causal', label: 'R13 传导 +', layers: ['modern'], info: { what: '隔夜利率变化通过套利、银行定价和预期传到其他利率。', sign: '正向；传导幅度未验证', horizon: '日（隔夜货币市场）到月/年（贷款、长期利率）', assumption: '套利；银行定价；预期。', counter: '利差可变（风险溢价上升时贷款利率不跟随下降，02.4）；长期利率主要由预期路径决定（05.1）。本课未验证具体传导幅度。' } },
            { id: 'r11', from: 'pe', to: 'r', kind: 'identity', label: 'R11 π^e↑ r↓', layers: ['real'], info: { what: 'Fisher 关系：i 给定时，预期通胀越高，实际利率越低。', formula: 'r ≈ i − π^e', sign: '负向', horizon: '即时', assumption: '近似式；π^e 外生。', counter: 'π^e 不可观察，不同度量可差几个点。', example: '2022-06：EFFR 1.21% 对 CPI 同比约 9%（自算），事后 r ≈ −7.8%。' } },
            { id: 'ir', from: 'i', to: 'r', kind: 'identity', label: 'r = i − π^e', layers: ['real'], info: { what: '名义利率是实际利率的一部分来源：央行设的是 i，支出看的是 r。', formula: '1+i = (1+r)(1+π^e)' } },
            { id: 'r12', from: 'zlb', to: 'Md', kind: 'causal', label: 'R12 变平', layers: ['real'], info: { what: 'i 接近下限时货币与债券几乎无差别，公众愿意吸收任何货币量：增加 MS 不再压低 i。', sign: '0（MS 对 i 的效应消失）', horizon: '持续', assumption: '货币与债券在 i≈0 附近几乎完全替代；ZLB。', counter: '央行仍可用前瞻指引、QE（07.3）；实际利率可因 π^e↑ 下降；存款利率可略为负。' } },
            { id: 'r14', from: 'r', to: 'sp', kind: 'causal', label: 'R14 r↑ 支出↓', layers: ['real'], info: { what: '实际利率越高，投资和耐用品消费越少，产出越低（本课仅占位，02.3 展开）。', sign: '负向', horizon: '数个季度（未量化）', counter: '受信贷条件、预期影响。' } },
            { id: 'r15', from: 'sp', to: 'Y', kind: 'feedback', label: 'R15 产出↑ → $Y↑', via: [[560, 135], [100, 135]], labelAt: 0.3, layers: ['real'], info: { what: '反馈：产出上升使名义收入上升（R15），使货币需求上升（R1），推高 i（R3′，LM 方向），再经 r = i − π^e（i→r）抑制支出（R14），闭环：$Y → MD → i → r → 支出 → 产出 → $Y。', sign: '正向', horizon: '即时（货币市场），与 R14 构成闭环', assumption: 'MS 固定。', counter: '央行钉住 i 时此反馈被切断（i 不上升，MS 内生扩张）。' } }
          ],
          caption: '节点颜色表示类型，边的虚线表示恒等式。图是因果与会计关系的地图，不是数据。' },
        { type: 'details', summary: '术语速查：FOMC、目标区间、EFFR、IORB、ON RRP、TGA', blocks: [
          { type: 'table', head: ['缩写', '中文 / 全称', '一句话'],
            rows: [
              ['FOMC', '联邦公开市场委员会（Federal Open Market Committee）', '美联储内决定联邦基金利率目标区间的委员会。'],
              ['目标区间', '联邦基金利率目标区间（target range）', '例如 2023-07-27 起 5.25–5.50%；区间不是成交利率，实现靠 IORB、ON RRP 等工具。'],
              ['EFFR', '有效联邦基金利率（Effective Federal Funds Rate）', '银行间无担保隔夜拆借的有效利率；本课把它当作美国的隔夜政策利率。'],
              ['IORB', '准备金余额利息率（Interest on Reserve Balances）', '央行对银行存放在央行的准备金余额支付的利率；2021-07 起用此名，更早为 IOR/IOER。'],
              ['ON RRP', '隔夜逆回购（Overnight Reverse Repurchase Agreement facility）', '央行向合格对手方（如货币基金）吸收隔夜现金并付息的常设工具；其利率是对不能获得 IORB 的机构的补充地板。'],
              ['TGA', '财政部一般账户（Treasury General Account）', '美国财政部在美联储的存款账户，是美联储的负债；它增加时，银行的准备金相应减少。']
            ], note: '后三个缩写也出现在第 4、5 节的资产负债表与数据表里。定义依据：FEDS Note 2020-07-01 与本课第 5 节；TGA 的定义为通行说法，本课未单独核对来源。' }
        ] },
        { type: 'callout', tone: 'note', paragraphs: ['**本课的两个“版本”**：教材版（第 2–4 节）假设央行控制货币量，足以说清 i 的机会成本逻辑；现代版（第 5 节，超出教材）是央行直接设定利率。读的时候始终问：这是**恒等式、行为假设、均衡条件**，还是**经验证据**？'] }
      ] },

    /* ============ 2 demand + market ============ */
    { id: 'demand', title: '货币需求与货币市场均衡', lead: '货币无息但能直接付款；债券有息但不能直接付款。收入越高越需要货币，利率越高越不愿持有货币——两者共同给出货币需求。',
      blocks: [
        { type: 'text', paragraphs: ['先拖滑块：均衡利率是 MS 竖线与 MD 曲线的交点。再打开“央行钉住利率”，看因果方向如何翻转：不是货币量定利率，而是利率定货币量。'] },
        { type: 'chart', title: '货币市场：MS = MD', question: 'MS 增加、名义收入上升、货币需求曲线移动，各会使均衡利率怎样变化？央行钉住利率时呢？',
          w: 760, h: 440,
          x: { min: 0, max: 6000, label: '名义货币量 M（示意单位：亿元）', digits: 0, ticks: 6 }, y: { min: 0, max: 12.5, label: '名义利率 i（%）', digits: 0, ticks: 5 },
          controls: [
            { id: 'Ms', label: '货币供给 MS（央行设定）', min: 2000, max: 4500, step: 100, value: 3000, digits: 0 },
            { id: 'Y', label: '名义收入 $Y', min: 16000, max: 24000, step: 500, value: 20000, digits: 0 },
            { id: 'a', label: 'L(i) 截距 a（支付技术/偏好）', min: 0.2, max: 0.3, step: 0.01, value: 0.25, digits: 2, help: 'L(i) = a − 2i；a 变大＝同样利率下想持更多货币。' },
            { id: 'peg', label: '央行钉住利率？（0=否，1=是）', min: 0, max: 1, step: 1, value: 0, digits: 0 },
            { id: 'tgt', label: '钉住的目标利率 i*', min: 1, max: 10, step: 0.5, value: 5, digits: 1, unit: '%' }
          ],
          compute: v => {
            const r = moneyMarket(v);
            const pts = [];
            for (let i = 12.5; i >= 0; i -= 0.25) { const M = v.Y * (v.a - 2 * i / 100); if (M >= 0 && M <= 6000) pts.push([M, i]); }
            const series = [{ id: 'md', label: 'MD = $Y·L(i)', pts, labelAt: 'end', labelDy: -10, info: { what: '货币需求曲线：给定 $Y 与 L，每个利率对应一个愿意持有的货币量。向右下倾斜。', formula: 'MD = $Y·(a − 2i)', sign: 'i↑ ⇒ MD↓；$Y↑ 或 a↑ ⇒ 曲线右移', assumption: '示意用线性 L(i)，域 0 ≤ i < a/2（a=0.25 时 i<12.5%）。', counter: '真实的 L(i) 形状不稳定（货币需求函数的经验不稳定性），i≈0 附近变平（第 7 节）。' } }];
            if (v.peg) series.push({ id: 'peg', label: '央行钉住 i*', pts: [[0, v.tgt], [6000, v.tgt]], color: 'var(--c1)', labelAt: 'start', labelDy: -8, info: { what: '央行承诺在 i* 上满足任何货币需求，供给曲线变成水平线，货币量由需求决定。', formula: 'MS 内生 = $Y·L(i*)', assumption: '央行愿意并能够在 i* 上供给；i* 不低于下限。', counter: '这是现代央行的日常做法，教材的外生 MS 则是简化（R10）。' } });
            series.push({ id: 'ms', label: v.peg ? 'MS（不再外生）' : 'MS（央行设定）', dashed: !!v.peg, pts: [[v.Ms, 0], [v.Ms, 12.5]], color: 'var(--c3)', labelAt: 'end', labelDy: 16, info: { what: '教材设定：央行用公开市场操作把货币量定在 MS，不随 i 变化，因此是竖线。钉住利率时它只是被放弃的外生设定，虚线显示。', assumption: 'MS 外生；c、θ 固定。', counter: '现代央行通常定利率而非货币量。' } });
            const ok = r.i >= 0 && r.i <= 12.5;
            return { series,
              marks: ok ? [{ id: 'eq', label: `均衡 i = ${r.i.toFixed(2)}%`, x: r.M, y: r.i, dy: -12, info: { what: '货币市场出清点。', formula: `i = (a − M/$Y)/2 = ${r.i.toFixed(3)}%`, example: '基准（MS=3000，$Y=20000，a=0.25）：i = 5%。', counter: '债券市场同时出清（Walras，第 3 节）。' } }] : [],
              readouts: [{ label: '均衡 i', value: r.i, digits: 2, unit: '%' }, { label: '货币量 M', value: r.M, digits: 0 }, { label: '债券价格 P_B = 100/(1+i)', value: 100 / (1 + r.i / 100), digits: 2 }, { label: '较基准 i（5%）', value: r.i - 5, digits: 2, unit: ' 个百分点' }],
              message: r.msg };
          } },
        { type: 'equation', kind: 'behavior', title: 'E1 货币需求', lines: ['MD = $Y · L(i)，L′(i) < 0'],
          symbols: [{ sym: 'MD', meaning: '名义货币需求（存量）', unit: '本币' }, { sym: '$Y', meaning: '名义收入（年率流量，交易量代理）', unit: '本币/年' }, { sym: 'L(i)', meaning: '单位名义收入需要持有的货币，随 i 下降', unit: '无量纲' }, { sym: 'i', meaning: '一年期名义利率＝持币机会成本', unit: '%/年' }],
          note: '行为假设，不是恒等式。适用域：货币无息、只有一种有息债券、支付技术不变、i 不太接近 0。货币本身付息时应把 i 换成 i − i_m。实际形式：MD/P = Y·L(i)（本课固定 P，故 $Y 变化 ≡ Y 变化）。交易需求 ∝ $Y 是 Baumol–Tobin 式直觉，此处不推导。' },
        { type: 'equation', kind: 'equilibrium', title: 'E3 货币市场均衡', lines: ['MS = MD = $Y · L(i)'],
          symbols: [{ sym: 'MS', meaning: '外生名义货币供给（教材设定：由央行通过 H 控制）', unit: '本币' }],
          note: '均衡条件：L 单调下降，故给定 MS 时 i 的解唯一。在 (Y, i) 平面上，MS 固定时 $Y↑ ⇒ i↑（右上倾斜），这就是 LM 方向的关系，02.3 展开。' },
        { type: 'derivation', title: '例 1 [示意]：求均衡利率并做比较静态', assumptions: ['$Y = 20,000；L(i) = 0.25 − 2i（i 用小数）；MS = 3,000；域 0 ≤ i < 12.5%', '这是示意数字，不是实证数据'],
          steps: [
            { expr: '3000 = 20000·(0.25 − 2i) ⇒ 0.15 = 0.25 − 2i ⇒ i = 5%', why: '基准均衡' },
            { expr: 'MS = 3400：L = 0.17 ⇒ 2i = 0.08 ⇒ i = 4%', why: '央行增发 400。检验：20000·(0.25−0.08) = 3400 ✓' },
            { expr: '$Y = 22000，MS = 3000：L = 0.13636 ⇒ i = 5.682%', why: '收入上升，曲线右移。检验：22000·(0.25−0.11364) = 3000 ✓' },
            { expr: 'P_B：5% → 95.238；4% → 96.154；5.682% → 94.62', why: '方向：MS↑ → i↓ → P_B↑；$Y↑ → i↑ → P_B↓' }
          ], result: '结论：MS↑ ⇒ i↓；$Y↑ ⇒ i↑。注意线性 L 仅为示意，i ≥ 12.5% 时 L<0 无意义。' },
        { type: 'details', summary: '机制链 M1 / M2（教材版，稀缺准备金体制）', blocks: [
          { type: 'text', paragraphs: [
            '**M1 央行增加货币 → i↓**：① 央行买债，准备金 R↑、H↑（R6）；② 固定 c、θ 下 MS↑（E7）；③ 公众持币超过 $Y·L(i)，想买债券；④ 债券需求↑ → P_B↑ → i↓（E2）；⑤ i↓ → 机会成本↓ → MD↑，直到 MD = MS；⑥ 下游（02.3）：i↓ → 投资↑ → Y↑ → $Y↑ → MD↑ → i 部分回升（R15 反馈）。反向：央行卖债，MS↓，P_B↓，i↑。',
            '**M2 收入推动 → i↑（MS 固定）**：① $Y↑，MD 曲线右移（R1）；② MD > MS，公众卖债换货币，P_B↓、i↑；③ i↑ 使 MD 回落，直到 MD = MS。反馈：i↑ → 投资↓ → Y↓。例外：央行钉住 i 时 MS 内生增加，i 不动。',
            '**例外**：ZLB；准备金充裕时，增加 H 几乎不改变**隔夜利率**，因为银行没有意愿以低于 IORB 的利率借出准备金（第 5 节）；QE 仍可能经期限溢价等渠道影响长期利率，本课不展开（07.3）。'] }] },
        { type: 'callout', tone: 'pitfall', title: '常见误解：货币需求 ≠ 财富，也 ≠ 收入', paragraphs: ['MD 是在“货币”与“债券”之间的资产配置，与交易需求（收入）有关。货币是存量，收入是流量，货币也不等于财富。'] }
      ] },

    /* ============ 3 bond ============ */
    { id: 'bond', title: '债券价格与利率；货币与债券市场的等价', lead: '债券价格和利率是同一件事的两面。价格定义在这里是恒等式，不是因果。',
      blocks: [
        { type: 'chart', title: '一年期贴现债：P = 100/(1+i)', question: '利率上升 1 个百分点，债券价格下跌多少？为什么曲线是弯的（把 Δi 拉到 +10 试试：切线还准吗）？',
          w: 760, h: 420,
          x: { min: 0, max: 30, label: '名义利率 i（%）', digits: 0, ticks: 6 }, y: { min: 70, max: 100, label: '债券价格 P_B（面值 100）', digits: 0, ticks: 6 },
          controls: [
            { id: 'i0', label: '起点利率 i₀', min: 2, max: 20, step: 0.5, value: 5, digits: 1, unit: '%' },
            { id: 'di', label: '利率变化 Δi', min: -5, max: 10, step: 0.5, value: 1, digits: 1, unit: ' 个百分点', help: '把 Δi 拉大，看切线与曲线分开。' }
          ],
          compute: v => {
            const b = bondMove(v.i0, v.di);
            const pts = [], tan = [];
            for (let i = 0; i <= 30; i += 0.5) pts.push([i, 100 / (1 + i / 100)]);
            const slope = -100 / Math.pow(1 + v.i0 / 100, 2) / 100;
            [0, 30].forEach(i => tan.push([i, b.p0 + slope * (i - v.i0)]));
            return { series: [
              { id: 'P', label: 'P = 100/(1+i)', pts, labelAt: 'end', labelDy: -10, info: { what: '一年期贴现债的价格与收益率关系：严格递减、向原点凸。', formula: 'P_B = 100/(1+i)', sign: '严格负向', assumption: '无违约、到期一次还本、一年期。', counter: '长期债的曲线更陡（久期更大，05.1）；有违约风险时 i 含风险溢价。' } },
              { id: 'sec', label: '', pts: [[v.i0, b.p0], [b.i1, b.p1]], color: 'var(--c3)', info: { title: '割线（起点与终点的连线）', what: '起点与终点的连线：它的斜率才是这次变动的“平均”价格敏感度。', counter: '割线斜率介于起点与终点的切线斜率之间；Δi 越大，它与起点切线的差别越明显。' } },
              { id: 'tan', label: '线性近似', pts: tan, dashed: true, color: 'var(--c1)', labelAt: 'start', labelDy: -8, info: { what: '起点处的切线：用 dP ≈ −P·Δi/(1+i) 估计价格变化。', formula: 'dP/di = −100/(1+i)² = −P/(1+i)', counter: '曲线是凸的，切线总是低估上涨、高估下跌幅度的绝对值（对大变动尤其明显）。' } }],
              marks: [{ id: 'a', label: b.p0.toFixed(2), x: v.i0, y: b.p0, dy: -14, info: { what: '起点。', formula: 'P = 100/(1+i₀)' } }, { id: 'b', label: b.p1.toFixed(2), x: b.i1, y: b.p1, dy: 22, info: { what: '利率变化之后。', formula: 'P = 100/(1+i₁)' } }],
              readouts: [{ label: '起点价格', value: b.p0, digits: 3 }, { label: '新价格', value: b.p1, digits: 3 }, { label: '价格变化', value: b.dp, digits: 3, tone: b.dp < 0 ? 'bad' : 'good' }, { label: '百分比变化', value: b.pct, digits: 2, unit: '%' }, { label: '切线估计 −Δi/(1+i)', value: b.approx, digits: 2, unit: '%', note: '与上面的百分比变化之差 = 曲线的弯曲' }],
              message: '虚线是起点切线；另一条短线是连接起点与终点的割线（点它看说明）。Δi 小时两者几乎重合；Δi 越大，切线越高估下跌、低估上涨，这就是曲线向原点凸的含义。' };
          } },
        { type: 'equation', kind: 'identity', title: 'E2 债券价格与利率', lines: ['P_B = $100/(1+i)', 'i = ($100 − P_B)/P_B'],
          symbols: [{ sym: 'P_B', meaning: '债券今日价格', unit: '本币' }, { sym: '$100', meaning: '一年后到期面值', unit: '本币' }, { sym: 'i', meaning: '一年名义收益率', unit: '小数/年' }],
          note: '恒等式：持有一年的收益率 (100 − P_B)/P_B 本身就是 i 的定义。适用域：一年期贴现债；长期债 P = Σ C/(1+i)^t + F/(1+i)^T，敏感度更大（05.1）。' },
        { type: 'derivation', title: 'E9 价格的利率弹性（数值）', assumptions: ['一年期贴现债'],
          steps: [
            { expr: 'dP_B/di = −100/(1+i)² = −P_B/(1+i)', why: '对 E2 求导' },
            { expr: 'i = 5%：P = 95.238；i = 4%：P = 96.154', why: '直接代入' },
            { expr: 'ΔP = +0.916（+0.96%）；|ΔP/P| ≈ Δi/(1+i) = 1/1.05 ≈ 0.95%', why: '近似与精确相差很小（小变动）' }
          ], result: '利率每上升 1 个百分点，一年期债价格约下跌 0.9%。' },
        { type: 'text', paragraphs: ['**为什么货币市场出清就够了？**只有货币和债券两种资产、财富固定时，二者的超额需求互为相反数（Walras 型含义，R5）。因此“货币想多持”就等于“债券想卖”，债券价格因此下跌、i 上升，直到两个市场同时出清。'] },
        { type: 'equation', kind: 'equilibrium', title: 'E4 货币与债券市场均衡等价', lines: ['(MS − MD) + (B^d − B^s) = 0'],
          symbols: [{ sym: 'W', meaning: '公众金融财富 = MD + B^d = MS + B^s（预算约束）', unit: '本币' }],
          note: '预算约束（恒等式）加均衡条件。推导：W = MD + B^d，总供给 = MS + B^s，两式相减。假设：只有两种资产、财富固定。多种资产时只剩一个总约束，风险资产价格不再只由 i 决定。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解：债券价格下降是因为违约风险上升', paragraphs: ['在本课的无违约模型里，P_B 只因 i 变化而变；现实中价格还受风险溢价影响（02.4）。'] }
      ] },

    /* ============ 4 central bank ============ */
    { id: 'cb', title: '央行货币、准备金与公开市场操作', lead: '央行的负债是通货和准备金，两者之和是央行货币 H。公开市场操作买卖债券，直接改变准备金。',
      blocks: [
        { type: 'text', paragraphs: ['下图是 Blanchard 式的简化：公众按固定比例 c 持有通货，银行按固定比例 θ 持有准备金。**这是稀缺准备金体制下的教学简化**，不描述现代美国；拖动 c、θ 和 OMO 规模，看 H、M 如何变化。数字均为示意。'] },
        { type: 'diagram', title: '央行货币与公开市场操作 [示意]', question: '央行买入债券 ΔB，H、准备金和货币量各增加多少？c 与 θ 越大，同样的 H 能支撑的货币越多还是越少？',
          w: 760, h: 300,
          nodes: [
            { id: 'cb', x: 380, y: 60, w: 190, label: '中央银行', sub: '资产：证券 = H', kind: 'actor', info: { what: '资产是持有的证券（本课简化），负债是通货 CU 与准备金 R，二者之和为 H。', formula: 'Securities = H = CU + R', assumption: '忽略 ON RRP、TGA、资本等其他项。', counter: '现代美联储还有 ON RRP（隔夜逆回购，见第 1 节术语速查）、TGA（财政部在美联储的账户）等其他负债，所以“准备金 = 总资产 − 通货 − …”（见第 5 节）。' } },
            { id: 'pub', x: 130, y: 220, w: 190, label: '公众', sub: 'CU，D', kind: 'actor', info: { what: '持有通货 CU = c·M 和存款 D = (1−c)·M。', formula: 'CU = c·M；D = (1−c)·M', assumption: 'c 固定。' } },
            { id: 'bank', x: 630, y: 220, w: 190, label: '银行体系', sub: 'R，D', kind: 'actor', info: { what: '资产是准备金，负债是存款；按 θ 持有准备金。它同时是本图公开市场操作的对手方：卖出债券、收到准备金（买债时）；买入债券、付出准备金（卖债时）。', formula: 'R = θ·D', assumption: 'θ 固定；对手方通过银行体系结算；本课忽略银行的贷款与其他资产（08.1）。', counter: '对手方为非银行时，先形成存款，再形成准备金。' } }
          ],
          edges: [
            { id: 'cu', from: 'cb', to: 'pub', kind: 'money', label: '通货 CU', info: { what: '央行发行的通货，被公众持有。', formula: 'CU = c·M', example: '示意：M=3000、c=0.2 时 CU=600。' } },
            { id: 'rs', from: 'cb', to: 'bank', kind: 'money', label: '准备金 R', via: [[610, 110]], info: { what: '央行向银行体系提供的准备金。', formula: 'R = θ(1−c)·M', example: '示意：θ=0.1，D=2400 时 R=240。' } },
            { id: 'dp', from: 'pub', to: 'bank', kind: 'money', label: '存款 D', labelAt: 0.2, info: { what: '公众把非通货部分存入银行。', formula: 'D = (1−c)·M' } },
            { id: 'omo', from: 'bank', to: 'cb', kind: 'policy', label: '买债 +ΔB', via: [[470, 175]], info: { what: '央行买债：银行体系把证券交给央行，央行付出准备金，证券 +ΔB，准备金 +ΔB。箭头方向就是证券的流向（银行 → 央行）；ΔB<0 时本箭头变淡，改看“卖债”那条。', formula: 'ΔSecurities = ΔR = ΔH', sign: '买债 ⇒ H↑', horizon: '当日结算', assumption: '通货不变时增量全部是准备金；之后 c、θ 固定则 M 同比例扩张。', counter: '现代美国 θ=0，H 增加首先体现为准备金，不一定引起 M 同比例增加（08.1）。' } },
            { id: 'omoS', from: 'cb', to: 'bank', kind: 'policy', label: '卖债 −ΔB', via: [[540, 150]], info: { what: '央行卖债：央行把证券交给银行体系，收回准备金，证券 −ΔB，准备金 −ΔB。箭头方向就是证券的流向（央行 → 银行），与买债相反；ΔB>0 时本箭头变淡。', formula: 'ΔSecurities = ΔR = ΔH < 0', sign: '卖债 ⇒ H↓、R↓', horizon: '当日结算', assumption: '对手方通过银行体系结算；c、θ 固定则 M 同比例收缩。', counter: '单个银行可以靠同业拆借补准备金，但总量只能由央行改变。' } }
          ],
          controls: [
            { id: 'c', label: '通货比例 c = CU/M', min: 0.1, max: 0.4, step: 0.05, value: 0.2, digits: 2 },
            { id: 'th', label: '准备金率 θ = R/D', min: 0.02, max: 0.3, step: 0.01, value: 0.1, digits: 2 },
            { id: 'dB', label: 'OMO：央行买债 ΔB（负数＝卖）', min: -200, max: 400, step: 4, value: 84, digits: 0 }
          ],
          compute: v => {
            const o = cbMoney(v);
            return { readouts: [{ label: '初始 H（M=3000）', value: o.H0, digits: 1 }, { label: '乘数 1/[c+θ(1−c)]', value: o.mult, digits: 2 }, { label: '新 H', value: o.H1, digits: 1 }, { label: '新货币量 M', value: o.M1, digits: 1, note: `变化 ${o.dM >= 0 ? '+' : ''}${o.dM.toFixed(1)}` }, { label: 'CU / D / R', value: `${o.CU.toFixed(0)} / ${o.D.toFixed(0)} / ${o.R.toFixed(0)}` }],
              nodes: { cb: { sub: `证券 = H = ${o.H1.toFixed(0)}` }, pub: { sub: `CU=${o.CU.toFixed(0)}，D=${o.D.toFixed(0)}` }, bank: { sub: `R=${o.R.toFixed(0)}，D=${o.D.toFixed(0)}` } },
              edges: { cu: { width: Math.min(5, 1.5 + o.CU / 400), label: `CU ${o.CU.toFixed(0)}` }, rs: { width: Math.min(5, 1.5 + o.R / 200), label: `R ${o.R.toFixed(0)}` }, dp: { width: Math.min(5, 1.5 + o.D / 600), label: `D ${o.D.toFixed(0)}` },
                omo: v.dB >= 0 ? { width: Math.min(4, 1.5 + v.dB / 160), label: `买债 +${v.dB}` } : { active: false, label: '' },
                omoS: v.dB < 0 ? { width: Math.min(4, 1.5 + Math.abs(v.dB) / 160), label: `卖债 ${v.dB}` } : { active: false, label: '' } },
              message: '示意：固定 c、θ 的稀缺准备金式教材简化。美国 2020-03 起法定准备金率为 0，此式不适用于现代美国。' };
          } },
        { type: 'equation', kind: 'identity', title: 'E6 央行资产负债表（简化）', lines: ['证券 + 贷款/回购 + 其他资产 ≡ CU + R + ON RRP + TGA + 其他负债 + 资本', '教材口径：证券 = H = CU + R'],
          note: '会计恒等式。公开市场操作买入 ΔSec 的证券时，若对手方在银行体系，ΔSec = ΔR（通货与其他项不变）。美联储实际上还有 ON RRP（隔夜逆回购）与 TGA（财政部一般账户）等其他负债，所以不能把总资产变化直接读成准备金变化。' },
        { type: 'equation', kind: 'behavior', title: 'E7 央行货币需求（教材式简化）', lines: ['CU = c·MD；D = (1−c)·MD；R = θ·D', 'H^d = [c + θ(1−c)] · $Y · L(i)'],
          symbols: [{ sym: 'c', meaning: '公众通货比例 CU/M（符号是否与教材一致未核对）', unit: '无量纲' }, { sym: 'θ', meaning: '准备金率 R/D（符号是否与教材一致未核对）', unit: '无量纲' }],
          note: '行为假设加恒等式分解。H^s = H^d；c、θ 固定时 H 与 M 成固定比例，乘数 1/[c+θ(1−c)]。域：稀缺准备金且有准备金率。准备金需求在这里只与存款成比例，不依赖 i 与 IORB。' },
        { type: 'derivation', title: '例 2 [示意]：H 与 M 的固定比例', assumptions: ['c = 0.2，θ = 0.1，M = 3000', '教材式简化，示意数字'],
          steps: [
            { expr: 'CU = 0.2×3000 = 600；D = 2400；R = 0.1×2400 = 240；H = 840', why: '分解' },
            { expr: 'H/M = 0.28 = 0.2 + 0.1×0.8 ✓；乘数 1/0.28 = 3.57', why: '固定比例' },
            { expr: '央行买债 +84 ⇒ H = 924 ⇒ M = 924/0.28 = 3300（+300）', why: '用固定乘数；与第 2 节例 1 的 M 变化量不同，是另一个示意' }
          ], result: '这只是固定比例的简化；现代美国 θ=0，H 增加首先是准备金，不一定使 M 同比例增加（08.1 深入）。' },
        { type: 'callout', tone: 'pitfall', title: '常见误解：“准备金是银行能放贷出去的钱”', paragraphs: ['准备金只在银行之间、以及与央行之间结算；整体银行体系不能把准备金“贷给”公众。个别银行可以在同业市场借出准备金，但总量不变。存款创造与放贷见 08.1。'] }
      ] },

    /* ============ 5 modern ============ */
    { id: 'modern', title: '超出教材：现代央行如何定利率', lead: '本节属于“超出教材的现代补充”，不是教材原有框架。核心变化：央行不再微调准备金量，而是用行政设定的利率（IORB、ON RRP）托住隔夜利率。',
      blocks: [
        { type: 'callout', tone: 'note', title: '超出教材 · beyond the textbook', paragraphs: ['教材的 MS 外生是简化。现代美联储在“充裕准备金”体制下用 IORB（准备金余额利息率）和 ON RRP（隔夜逆回购利率，对非银行的补充地板）控制隔夜利率；目标区间由 FOMC（联邦公开市场委员会）公布，隔夜利率以 EFFR（有效联邦基金利率）衡量；货币与准备金量内生（R10、M3）。缩写见第 1 节“术语速查”。下面的图是**示意曲线**，用来看“量”与“行政利率”各自的作用，不是对美国数据的拟合。'] },
        { type: 'chart', title: '准备金市场：陡峭段与平坦段 [示意]', question: '同样把准备金增加一些，在陡峭段和平坦段对隔夜利率的影响有何不同？上调 IORB 又会怎样？',
          w: 760, h: 440,
          x: { min: 0, max: 100, label: '准备金量（示意单位，非美元）', digits: 0, ticks: 5 }, y: { min: 2.5, max: 7.5, label: '隔夜利率（%，示意）', digits: 1, ticks: 5 },
          controls: [
            { id: 'R', label: '准备金供给量（示意）', min: 5, max: 95, step: 1, value: 70, digits: 0 },
            { id: 'iorb', label: 'IORB（央行设定）', min: 3.5, max: 6, step: 0.25, value: 4.5, digits: 2, unit: '%' }
          ],
          compute: v => {
            const f = floorSystem(v);
            const pts = []; for (let R = 0; R <= 100; R += 1) pts.push([R, floorRate(R, v.iorb)]);
            return { series: [
              { id: 'dem', label: '准备金需求（示意）', pts, labelAt: 'start', labelDy: -10, info: { what: '银行对准备金的需求：量少时借款利率远高于 IORB（陡峭段），量足时贴近 IORB 附近（平坦段）。', formula: '示意：利率 = (IORB − s) + (上限 − IORB + s)·exp(−R/15)', assumption: '示意函数，s = 0.07、上限 = IORB + 0.8、ON RRP = IORB − 0.4 均为放大的示意间距，不是美国实际利差。', counter: '真实曲线的形状与位置随银行、期限、监管需求而变；本课不拟合。' } },
              { id: 'sup', label: '准备金供给', pts: [[v.R, 2.5], [v.R, 7.5]], color: 'var(--c1)', labelAt: 'end', labelDy: 16, info: { what: '央行决定的准备金量（竖线）。', how: '现代央行不把它当日常调节变量，只通过 OMO/QT 维持“充裕”。', counter: '准备金量的变化还受 ON RRP、财政部账户等影响；本课不分解各自贡献。' } }],
              hlines: [{ y: v.iorb, label: 'IORB' }, { y: v.iorb - 0.4, label: 'ON RRP（示意）' }, { y: v.iorb + 0.8, label: '上限（示意）' }],
              bands: [{ x0: 0, x1: FLAT_R, label: '陡峭段（稀缺）' }],
              marks: [{ id: 'eq', label: `隔夜利率 ${f.rate.toFixed(2)}%`, x: v.R, y: f.rate, dy: v.R < 25 ? 24 : -14, info: { what: '准备金供给与需求的交点：隔夜拆借的均衡利率（示意）。', formula: `${f.rate.toFixed(3)}%；与 IORB 相差 ${(f.rate - v.iorb) * 100 >= 0 ? '+' : ''}${((f.rate - v.iorb) * 100).toFixed(0)}bp`, counter: '现实中 EFFR 与 IORB 的价差随时期变化，其决定因素本课列为未解释项。' } }],
              readouts: [{ label: '隔夜利率（示意）', value: f.rate, digits: 2, unit: '%' }, { label: '相对 IORB', value: (f.rate - v.iorb) * 100, digits: 0, unit: ' bp' }, { label: '所处区间', value: f.zone, tone: f.zone === '平坦段（充裕）' ? 'good' : 'warn' }, { label: '再增 10 单位的利率变化', value: (floorRate(v.R + 10, v.iorb) - f.rate) * 100, digits: 1, unit: ' bp' }],
              message: f.zone === '平坦段（充裕）' ? '平坦段：改变准备金量几乎不动利率；要动利率，调 IORB。' : '陡峭段：准备金量直接影响利率——这是教材（稀缺准备金体制）的情形。' };
          } },
        { type: 'equation', kind: 'equilibrium', title: 'E8 充裕准备金体制下的隔夜利率（制度性描述）', lines: ['EFFR ≈ IORB − s；充裕区间内 s 小且通常为正，稀缺时 s 可为负'],
          symbols: [{ sym: 'EFFR', meaning: '有效联邦基金利率（银行间无担保隔夜拆借的有效利率）', unit: '%/年' }, { sym: 'IORB', meaning: '准备金余额利息率（美联储自 2021-07 的名称；更早为 IOR/IOER）', unit: '%/年' }, { sym: 's', meaning: 'EFFR 低于 IORB 的价差', unit: '百分点' }],
          note: '行为/均衡的制度性描述。依据：银行不愿以显著低于 IORB 的利率借出准备金（美联储 FEDS Note 2020-07-01）；但 FHLB（联邦住房贷款银行）与货币基金不能获得 IOR，所以该文写道 IOR 本身无法为所有隔夜利率设定牢固地板，ON RRP（隔夜逆回购，对非银行的补充工具）补充之。域：准备金充裕时 s 小且通常为正；准备金降到需求曲线陡峭段（稀缺）时，EFFR 会上移，s 可为负（EFFR 高于 IORB）。数字证据：2023-12 月均 s 约 7bp（案例 A）；2008-12-17 至 2009-01-05 日值约 11–17bp（案例 B）。s 为何随时期变化，本课不解释。' },
        { type: 'table', title: '体制比较（概念，不含具体国家数字）', head: ['', '走廊 (corridor)', '地板 (floor)', '教材（稀缺准备金）'],
          rows: [
            ['准备金量', '较少，银行日间有借有贷', '大量', '少，需求陡峭'],
            ['谁决定利率', '央行微调准备金量，使市场利率贴近目标', '央行调整准备金利率（IORB），而非量', '央行设定货币量/H'],
            ['政策利率位置', '在存款便利利率（下限）与借贷便利利率（上限）之间', '≈ 存款便利利率（或略高于地板）', '由 MS = MD 内生决定'],
            ['MS 与量', '量是工具', '量内生、非日常工具', '量外生']
          ], note: '来源：本课知识稿 M4；概念比较，地板与走廊各国实施细节不同。ECB 当前框架与英国央行体制本课未验证，未写入。' },
        { type: 'callout', tone: 'counter', title: '“IORB 是严格的地板”？不是', paragraphs: ['2023-12 月均 EFFR 5.33%、IORB 5.40%，EFFR 低于 IORB 约 7bp，仍在目标区间内（月均口径，与期末政策利率不可严格比较）。更强的例子是 2008-12 之后（案例 B）：IOR 0.25%，EFFR 日值只有 0.08–0.14%。因此 IORB 是主要工具与近似地板，而不是精确等式。EFFR 与 IORB 价差随时间变化的原因，本课不作结论。'] },
        { type: 'text', paragraphs: ['**M3 现代机制（充裕准备金）**：① FOMC（联邦公开市场委员会）决定目标区间；② 同时设定 IORB 与 ON RRP 利率；③ 银行不愿低于 IORB 借出，非银行靠 ON RRP 兜底，隔夜利率被托在区间内附近（近似，不是严格的；案例 B）（R9、E8）；④ 隔夜利率变化通过套利、银行定价与预期传到其他利率（R13，02.4/05.1）；⑤ 准备金量在平坦段，不是日常调节变量；⑥ 货币量内生（R10）。反向：IORB 下调则隔夜利率下行。'] },

        { type: 'text', paragraphs: ['**真实案例 A：美联储 2022–2023 加息周期**'] },
        { type: 'chart', title: '案例 A：政策利率路径（目标区间上限、IORB）与 EFFR 月均', question: '政策利率是被 IORB 一步步抬上去的吗？IORB 与目标上限之间的差有没有变化？',
          w: 760, h: 440,
          x: { min: 2021.9, max: 2024.1, label: '日期（年-月）', fmt: ymFmt, ticks: 5 }, y: { min: -0.5, max: 6.5, label: '利率（%）', digits: 0, ticks: 7 },
          compute: () => ({ series: policyPath(), marks: effrMarks(),
            message: '阶梯线按 FRED 记录的生效日绘制（目标上限与 IORB 两个序列的变动日完全一致）；上限始终比 IORB 高 0.10 个百分点，图上几乎重叠。EFFR 是月均（含月内变动），不宜与阶梯线精确比较。' }),
          caption: '来源：FRED DFEDTARU（目标区间上限）、IORB；FRED FEDFUNDS（EFFR 月均，2022-01 至 2023-12 共 24 个月），访问日 2026-12-05。加息前 IORB 0.15%、上限 0.25%。' },
        { type: 'table', title: '加息节点（FRED 记录的生效日）', head: ['生效日（FRED 记录，两个序列一致）', '目标区间上限 %', 'IORB %'],
          rows: [['2022-03-17', '0.50', '0.40'], ['2022-05-05', '1.00', '0.90'], ['2022-06-16', '1.75', '1.65'], ['2022-07-28', '2.50', '2.40'], ['2022-09-22', '3.25', '3.15'], ['2022-11-03', '4.00', '3.90'], ['2022-12-15', '4.50', '4.40'], ['2023-02-02', '4.75', '4.65'], ['2023-03-23', '5.00', '4.90'], ['2023-05-04', '5.25', '5.15'], ['2023-07-27', '5.50', '5.40']],
          note: '观察：表内每一行 IORB = 上限 − 0.10，随每次调整一并上调；累计加息 5.25 个百分点（上限从 0.25 到 5.50，由上表差得）。EFFR 月均：2021-12 0.08；2022-06 1.21；2022-12 4.10；2023-07 5.12；2023-12 5.33。' },
        { type: 'table', title: '同期的“量”：总资产、准备金、ON RRP（周/日数据，口径不同）', head: ['指标', '日期', '数值'],
          rows: [['总资产 WALCL（周三水平）', '2022-03-02', '8.90 万亿美元'], ['', '2022-04-13（所查日期中最高）', '8.97 万亿美元'], ['', '2023-12-27', '7.71 万亿美元'], ['准备金余额 WRESBAL（周均）', '2021-12-08（查询范围内最高）', '4.28 万亿美元'], ['', '2022-12-28 当周', '3.02 万亿美元'], ['', '2023-12-27 当周', '3.45 万亿美元'], ['ON RRP 余额 RRPONTSYD（日）', '2021-12-31', '1,904.6 十亿美元'], ['', '2022-12-30（所取样本期内最高）', '2,553.7 十亿美元']],
          note: '与 EFFR 同期对照：准备金量在加息期间大幅变动，而 EFFR 仍随 IORB 上移——与“充裕准备金体制下利率主要由行政设定利率决定”一致，但这不是干净的检验。准备金的下降是缩表、ON RRP 增加还是财政部账户变化造成，本课未分解，不能一概归因于缩表。数据来源 FRED WALCL、WRESBAL、RRPONTSYD。' },
        { type: 'callout', tone: 'data', title: '案例 A 的限制', paragraphs: ['① 准备金下降的原因未分解；② EFFR 与 IORB 的价差随时期而变；③ 传导至抵押贷款等其他利率，本课未验证；④ EFFR 取月均，受月内加息日影响。'] },

        { type: 'text', paragraphs: ['**真实案例 B：2008 年 10–12 月，准备金激增与零附近的利率（IORB 不是严格地板）**'] },
        { type: 'chart', title: '案例 B（上）：2008 年秋的准备金余额', question: '准备金在三个半月里增加了多少倍？Reg D 修订生效和 0–¼% 目标分别落在哪两个日期？',
          w: 760, h: 400,
          x: { min: 2008.65, max: 2009.05, label: '日期（2008 月/日 – 2009）', fmt: mdFmt, ticks: 8 }, y: { min: 0, max: 1000, label: '准备金余额（十亿美元，周均）', digits: 0, ticks: 5 },
          compute: () => ({ series: [{ id: 'res', label: 'WRESBAL 848', pts: [[dec(2008, 9, 10), 9.02], [dec(2008, 10, 1), 167.055], [dec(2008, 11, 5), 493.611], [dec(2008, 12, 31), 847.821]], labelAt: 'end', labelDy: -16, info: { what: '准备金余额（周均）：2008-09-10 约 9.0 十亿，2008-12-31 约 847.8 十亿，增加近百倍。图上只有这四个周度取样点，线段是连线。', formula: '847.821 / 9.020 ≈ 94', counter: '2008 年扩表包含多种流动性工具与贷款，不全是 OMO；准备金增长与危机中的风险偏好、需求下降混在一起，不是干净的自然实验。' } }],
            marks: [{ id: 'm1', label: '9.0', x: dec(2008, 9, 10), y: 9.02, dy: -24, info: { what: '2008-09-10 当周准备金：9,020 百万美元。' } }, { id: 'm2', label: '167', x: dec(2008, 10, 1), y: 167.055, dy: -24, info: { what: '2008-10-01 当周：167,055 百万美元。' } }, { id: 'm3', label: '494', x: dec(2008, 11, 5), y: 493.611, dy: -24, info: { what: '2008-11-05 当周：493,611 百万美元。' } }],
            vlines: [{ x: dec(2008, 10, 9), label: '10-09 Reg D 修订生效' }, { x: dec(2008, 12, 16), label: '12-16 目标 0–¼%' }] }),
          caption: '来源：FRED WRESBAL（周均，百万美元，已换算成十亿美元），访问日 2026-12-05。总资产 WALCL 同期：2008-09-03 905.3 十亿美元 → 2008-12-31 2,239.5 十亿美元。横轴刻度由小数年换算，日期是近似位置。' },
        { type: 'chart', title: '案例 B（下）：同期的利率——EFFR、IOR 与联邦基金目标', question: '准备金暴增之后，隔夜利率停在哪里？IOR 起了地板的作用吗？',
          w: 760, h: 420,
          x: { min: 2008.65, max: 2009.05, label: '日期（2008 月/日 – 2009）', fmt: mdFmt, ticks: 8 }, y: { min: -0.25, max: 3.25, label: '利率（%）', digits: 1, ticks: 7 },
          compute: () => ({ series: [
            { id: 'tgt', label: '目标上限', pts: stepPts([[9, 10, 2.0], [10, 8, 1.5], [10, 29, 1.0], [12, 16, 0.25]], 2008, 9, 10, 2009, 1, 5), color: 'var(--c3)', labelAt: 'start', labelDy: 18, info: { what: '联邦基金目标：2008-10-08 降到 1.50%，10-29 降到 1.00%，12-16 起为 0–¼% 区间，这里画上限（FRED DFEDTAR、DFEDTARU）。下限 0% 即图中的零线。', counter: '12-16 之后目标上限与 IOR 同为 0.25%，两条线重合；11-06 至 12-15 的 1.00% 也重合。' } },
            { id: 'ior', label: 'IOR 0.25%', pts: stepPts([[10, 9, 0.75], [10, 23, 1.15], [10, 29, 0.65], [11, 6, 1.00], [12, 16, 0.25]], 2008, 10, 9, 2009, 1, 5), color: 'var(--c1)', dashed: true, labelAt: 'end', labelDy: -8, info: { what: '超额准备金利率 IOER（FRED IOER），虚线。FRED 序列自 2008-10-09 起有记录；2008-12-16 起设为 0.25%（美联储新闻稿已核对）。', counter: '10-09 至 12-15 之间的几次调整（0.75、1.15、0.65、1.00）本课未逐次核对新闻稿，只照 FRED 绘出。' } },
            { id: 'effr', label: 'EFFR 日值', pts: DFF08.map(r => [dec(r[0], r[1], r[2]), r[3]]), labelAt: 'end', labelDy: 28, info: { what: '有效联邦基金利率日值（FRED DFF，周末取前值）。2008-12-17 至 2009-01-05 为 0.08–0.14%，比 IOR 低约 11–17bp；2008-11-06 至 12-15 为 0.11–0.62%，远低于当时 1.00% 的 IOR 与目标。', counter: 'IOR 在这段时间不是有效地板；EFFR 低于 IOR 的具体原因本课未针对 2008 年单独核实（见下文）。' } }],
            vlines: [{ x: dec(2008, 10, 9), label: '10-09' }, { x: dec(2008, 12, 16), label: '12-16 目标 0–¼%' }],
            message: '12-16 之后：IOR 0.25%，EFFR 日值 0.08–0.14%，低约 11–17bp——利率停在零附近靠的是 0–¼% 的目标，而不是 IOR 托底。' }),
          caption: '来源：FRED DFF（EFFR 日值）、IOER、DFEDTAR（2008 年单一目标）、DFEDTARU/DFEDTARL（2008-12-16 起），访问日 2026-12-05。横轴刻度由小数年换算，日期是近似位置。' },
        { type: 'table', title: '2008 年的政策节点与数据', head: ['日期', '事件'],
          rows: [['2008-10-06 新闻稿', '《紧急经济稳定法》把付息权生效日提前到 2008-10-01；Regulation D 的修订及其他变化于 2008-10-09 生效（新闻稿没有写首个付息日）。要求准备金利率 = 平均目标利率 − 10bp；超额准备金利率 = 最低目标利率 − 75bp。'], ['2008-12-16', 'FOMC 把联邦基金目标降至 0–¼%，董事会设定要求准备金利率与超额准备金利率均为 ¼%。'], ['FRED 日度数据（本课重新下载）', '2008-12-17 至 2009-01-05：EFFR 日值 0.08–0.14%，IOR 0.25%，EFFR 低约 11–17bp。2008-11-06 至 12-15：IOER 与目标上限均为 1.00%，EFFR 日值 0.11–0.62%。']],
          note: '来源：federalreserve.gov monetary20081006a、monetary20081216b；FRED DFF、IOER、DFEDTAR*。' },
        { type: 'text', paragraphs: ['**怎么读**：① 准备金从约 9.0 增至 847.8（十亿美元，约 94 倍）；② 12-16 起目标是 0–¼%，利率停在零附近，首先是这个目标设定与零下限（现金名义收益为 0）；③ IOR 在这里不是有效地板：EFFR 在 10-23 之后一直低于 IOR（12-17 之后低约 11–17bp；11-06 到 12-15 之间 IOR 与目标同为 1.00%，EFFR 为 0.11–0.62%）。在此之前的 10-09 至 10-22 里，有 9 个日历日 EFFR 反而高于 0.75% 的 IOR（FRED 周末、假日取前值；实际营业日 6 个；见下图），所以教材式“增加 M 使 i 下降”在这里撞上的是零下限，而不是 IORB；④ 一个已知的原因：FEDS Note 2020-07-01 指出 FHLB 与货币基金这两类货币市场的主要参与者不能获得 IOR，因此“the IOR rate by itself is unable to set a firm floor under the constellation of overnight money market rates”。该文没有专门分析 2008 年，用于本案例是类比，未单独核实。本案例因此是“IORB 不是严格地板”的例证。',
          '**限制**：时间顺序不是因果证明；2008 年的扩表含多种贷款与流动性工具；危机中的风险偏好与需求变化混在其中。'] }
      ] },

    /* ============ 6 fisher ============ */
    { id: 'fisher', title: '名义利率与实际利率', lead: '央行设定的是名义利率，支出决策看的是实际利率。区分事前与事后很重要。',
      blocks: [
        { type: 'chart', title: 'Fisher 关系：近似与精确 [示意]', question: '给定名义利率 i，预期通胀怎样改变实际利率？近似式在什么时候失真？',
          w: 760, h: 420,
          x: { min: 0, max: 12, label: '预期通胀 π^e（%）', digits: 0, ticks: 6 }, y: { min: -10, max: 10, label: '实际利率 r（%）', digits: 0, ticks: 5 },
          controls: [{ id: 'i', label: '名义利率 i', min: 0, max: 10, step: 0.25, value: 5.25, digits: 2, unit: '%' }, { id: 'pe', label: '预期通胀 π^e', min: 0, max: 12, step: 0.25, value: 3, digits: 2, unit: '%' }],
          compute: v => {
            const f = fisher(v.i, v.pe), ap = [], ex = [];
            for (let p = 0; p <= 12; p += 0.5) { const q = fisher(v.i, p); ap.push([p, q.approx]); ex.push([p, q.exact]); }
            return { series: [{ id: 'ap', label: '近似 r ≈ i − π^e', pts: ap, dashed: true, labelAt: 'start', labelDy: 20, info: { what: '近似式：直线。', formula: 'r ≈ i − π^e', counter: 'i、π^e 大时误差不可忽略。' } }, { id: 'ex', label: '精确 (1+i)/(1+π^e)−1', pts: ex, color: 'var(--c1)', labelAt: 'end', labelDy: 14, info: { what: '精确式：由 1+i = (1+r)(1+π^e) 解出。', formula: '1+r = (1+i)/(1+π^e)', assumption: '给定 π^e。' } }],
              marks: [{ id: 'now', label: `π^e=${v.pe.toFixed(2)}% → r=${f.exact.toFixed(2)}%`, x: v.pe, y: f.exact, dy: -14, info: { what: '当前参数下的精确实际利率。', formula: `(1+${v.i / 100})/(1+${v.pe / 100}) − 1` } }],
              readouts: [{ label: '近似 r', value: f.approx, digits: 3, unit: '%' }, { label: '精确 r', value: f.exact, digits: 3, unit: '%' }, { label: '误差（近似 − 精确）', value: f.approx - f.exact, digits: 3, unit: ' 个百分点' }],
              message: '基准示例 [示意]：i=5.25%，π^e=3%：近似 2.25%，精确 2.184%；π^e=9%：近似 −3.75%，精确 −3.44%。' };
          } },
        { type: 'equation', kind: 'identity', title: 'E5 Fisher 关系', lines: ['1 + i = (1 + r)(1 + π^e)', 'r ≈ i − π^e'],
          symbols: [{ sym: 'r', meaning: '实际利率', unit: '%/年' }, { sym: 'π^e', meaning: '事前预期通胀（用实际通胀 π 代替则得事后实际利率）', unit: '%/年' }],
          note: '恒等式（给定 π^e 的定义）。推导：投 1 单位商品、今日价值 P_t 的货币，一年后得 P_t(1+i)，一年后商品价格 P_t(1+π^e)，商品数量 (1+i)/(1+π^e) = 1+r。事前 r 用预期，决策相关；事后 r 用实际通胀，评价用。π^e 不可观察。' },
        { type: 'chart', title: '案例 A（续）：名义利率、通胀与事后实际利率', question: '2022 年名义利率大幅上升，事后实际利率何时转正？',
          w: 760, h: 420,
          x: { min: 2021.9, max: 2024.1, label: '日期（年-月）', fmt: ymFmt, ticks: 5 }, y: { min: -9, max: 10, label: '%', digits: 0, ticks: 5 },
          compute: () => ({ series: [
            { id: 'effr', label: 'EFFR 月均', pts: EFFR_M.map(r => [dec(r[0], r[1], 15), r[2]]), labelAt: 'end', labelDy: -10, info: { what: '联邦基金有效利率月均（FRED FEDFUNDS），2022-01 至 2023-12 逐月。', counter: '月均受月内加息日影响。' } },
            { id: 'cpi', label: 'CPI 同比（自算）', pts: CPI_M.map(r => [dec(r[0], r[1], 15), r[2]]), color: 'var(--c3)', labelAt: 'start', labelDy: -10, info: { what: '用 FRED CPIAUCSL（季调指数，1982–84=100）自行计算的同比，逐月；不是官方公布的未季调同比，二者可相差约 0.1。', counter: '后顾通胀，不是预期通胀。' } },
            { id: 'rr', label: '事后 r = EFFR − CPI 同比', pts: EFFR_M.map((r, k) => [dec(r[0], r[1], 15), r[2] - CPI_M[k][2]]), color: 'var(--c1)', labelAt: 'end', labelDy: 18, info: { what: '事后实际利率（百分点）：每月的 EFFR 月均减自算 CPI 同比。2023-05 首次为正（+0.93）。', counter: '用后顾通胀代替预期通胀；π^e 不可观察。' } }],
            marks: [{ id: 'r1m', label: '2022-06：−7.77', x: dec(2022, 6, 15), y: 1.21 - 8.98, dy: 22, info: { what: '2022-06：EFFR 1.21 − CPI 同比 8.98 = −7.77 个百分点。' } }, { id: 'r2m', label: '2022-12：−2.30', x: dec(2022, 12, 15), y: 4.10 - 6.40, dy: 22, info: { what: '2022-12：4.10 − 6.40 = −2.30 个百分点。' } }, { id: 'r3m', label: '2023-05：+0.93（首次转正）', x: dec(2023, 5, 15), y: 5.06 - 4.13, dy: 24, info: { what: '2023-05：5.06 − 4.13 = +0.93 个百分点，逐月数据里事后 r 第一次为正（2023-03、04 分别为 −0.27、−0.12）。' } }],
            message: '逐月数据（24 个点）。EFFR 与 CPI 两线的交点落在 2023-04 与 05 之间，月内的位置只是两点连线的产物，不是读数。' }),
          caption: '来源：FRED FEDFUNDS、CPIAUCSL，访问日 2026-12-05。CPI 同比为本课自算（季调指数），非官方公布值；事后 r 为两者之差。' },
        { type: 'table', title: '事后实际利率 = EFFR 月均 − CPI 同比（自算）', head: ['月份', 'EFFR %', 'CPI 同比 %（自算）', '事后 r（百分点）'],
          rows: [['2022-06', '1.21', '8.98', '−7.77'], ['2022-12', '4.10', '6.40', '−2.30'], ['2023-04', '4.83', '4.95', '−0.12'], ['2023-05', '5.06', '4.13', '+0.93'], ['2023-12', '5.33', '3.32', '+2.01']],
          note: '结论：2022 年加息很快，但事后实际利率在 2023-04 之前一直为负，2023-05 起转正。用的是后顾通胀，不等于事前实际利率；π^e 不可观察。' },
        { type: 'derivation', title: '例 3 [示意]：近似误差', assumptions: ['示意数字'],
          steps: [{ expr: 'i = 5.25%，π^e = 3%：近似 2.25%；精确 1.0525/1.03 − 1 = 2.184%', why: '小通胀时误差小' }, { expr: 'π^e = 9%：近似 −3.75%；精确 1.0525/1.09 − 1 = −3.44%', why: '误差随 i、π^e 变大' }], result: '误差随利率与通胀变大而变大。' },
        { type: 'text', paragraphs: ['**M6 实际利率的作用**：① 央行设定名义 i；② 支出决策看 r = i − π^e；③ π^e↑ 而 i 不变 ⇒ r↓ ⇒ 支出↑，可能使 π 进一步上升（03.3 展开）；④ ZLB 下通胀预期下降使 r 上升，加重衰退（02.5）。'] },
        { type: 'callout', tone: 'pitfall', title: '常见误解：“名义利率下降 = 货币宽松”', paragraphs: ['要看 r = i − π^e 和 π^e。2022 年名义利率虽然在升，事后 r 仍为负（上表）。'] }
      ] },

    /* ============ 7 ZLB ============ */
    { id: 'zlb', title: '零利率下限与流动性陷阱', lead: '名义利率到零附近后，再增加货币不再压低利率：货币需求曲线变平。',
      blocks: [
        { type: 'chart', title: '货币市场的下限：MD 在 i≈0 附近变平 [示意]', question: '当 MS 超过某一点，增加货币还能降低 i 吗？此时实际利率能下降吗？',
          w: 760, h: 440,
          x: { min: 2000, max: 7000, label: '名义货币量 M（示意单位）', digits: 0, ticks: 5 }, y: { min: -0.5, max: 8, label: '名义利率 i（%）', digits: 1, ticks: 5 },
          controls: [
            { id: 'Ms', label: '货币供给 MS', min: 2500, max: 6500, step: 100, value: 3000, digits: 0 },
            { id: 'lb', label: '有效下限（示意）', min: -0.5, max: 1, step: 0.25, value: 0, digits: 2, unit: '%', help: '经验上下限不严格为 0：存储与运输成本允许小幅为负，具体位置不确定。' },
            { id: 'pe', label: '预期通胀 π^e', min: 0, max: 5, step: 0.25, value: 1, digits: 2, unit: '%' }
          ],
          compute: v => {
            const z = zlb(v);
            const pts = [];
            for (let i = 8; i >= v.lb; i -= 0.25) { const M = 20000 * (0.25 - 2 * i / 100); if (M >= 2000 && M <= 7000) pts.push([M, i]); }
            pts.push([z.Mlb, v.lb], [7000, v.lb]);
            return { series: [{ id: 'md', label: 'MD（i 到下限后变平）', pts, labelAt: 'start', labelDy: -10, info: { what: '货币需求：下限之上向右下倾斜，到下限后水平。', formula: 'MD = 20000·(0.25 − 2i)，i ≥ 下限', assumption: '示意：$Y = 20000 固定；货币与债券在下限处几乎完全替代。', counter: '这只限制“靠增加货币压低短期名义利率”这一条路；前瞻指引、QE、财政仍可作用。' } },
              { id: 'ms', label: 'MS', pts: [[v.Ms, -0.5], [v.Ms, 8]], color: 'var(--c1)', labelAt: 'start', labelDy: -8, info: { what: '货币供给竖线：央行把货币量定在 MS。', how: '拖动滑块：MS 越过下限处的货币量后，均衡 i 就停在下限不再下降。', assumption: '教材设定的外生 MS。', counter: '现代央行通常定利率，不定货币量。' } }],
              marks: [{ id: 'eq', label: `i=${z.i.toFixed(2)}%, r≈${(z.i - v.pe).toFixed(2)}%`, x: v.Ms, y: z.i, dy: z.atZ ? 24 : -12, info: { what: '均衡。在平段时，MS 再大也不改变 i。', formula: z.atZ ? 'i = 下限' : 'i = (0.25 − MS/20000)/2' } }],
              hlines: [{ y: v.lb, label: '下限（示意）' }],
              readouts: [{ label: '均衡 i', value: z.i, digits: 2, unit: '%' }, { label: '下限处的货币量', value: z.Mlb, digits: 0 }, { label: '近似实际利率 i − π^e', value: z.i - v.pe, digits: 2, unit: '%' }, { label: '精确实际利率', value: fisher(z.i, v.pe).exact, digits: 2, unit: '%' }, { label: '状态', value: z.atZ ? '流动性陷阱区' : '正常区', tone: z.atZ ? 'warn' : 'good' }],
              message: z.atZ ? 'MS 已超过下限处的货币量：再增加货币 i 不变。要降低 r，只剩提高 π^e 或其他工具（前瞻指引、QE、财政，07.3）。' : '' };
          } },
        { type: 'text', paragraphs: ['**M5 流动性陷阱**：① 名义利率接近 0，持有现金（名义收益 0）与持有债券几乎无差别（R12）；② L(i) 在 i≈0 附近变平，公众愿意吸收任何增加的货币；③ 增加 MS 不再降低 i；④ π^e 不变则 r = i − π^e 无法再通过降 i 下降，需要其他工具（预期管理、QE、财政，07.3）。',
          '**注意**：流动性陷阱不等于“货币政策完全无效”，只是“增加货币量压低短期名义利率”这条路失效。'] },
        { type: 'table', title: '下限不严格为 0：两个数据点', head: ['事件', '数值', '验证状态'],
          rows: [['美联储 2008-12-16', '目标区间 0–¼%；准备金利率均为 ¼%', '已读美联储新闻稿 monetary20081216b'], ['ECB 2014-06-11 起', '存款便利利率 −0.10%', '已核对 ECB 新闻稿 2014-06-05 全文（2014-06-11 生效）']],
          note: '负利率的实际下限在经验上不确定；ECB 的其他政策利率（该新闻稿页未给出新数值）和后续框架变化本课未验证，未写入。' },
        { type: 'callout', tone: 'counter', title: '反例与边界', paragraphs: ['① 下限不严格为 0；② 央行可压低长期利率/风险溢价（QE、前瞻指引）；③ π^e↑ 使 r↓；④ 现代央行本来就定利率而非货币量，“MS 到下限后失效”是教材框架里的叙述。'] }
      ] },

    /* ============ 8 summary ============ */
    { id: 'summary', title: '总表：15 条关系、恒等式与误解', lead: '把全课压缩成可复习的表。每条关系都注明类型与最重要的例外。',
      blocks: [
        { type: 'table', title: '关系总表 R1–R15', head: ['#', '关系', '类型', '符号', '最重要的例外'],
          rows: [
            ['R1', '名义收入 → 货币需求', '行为', '+', '支付技术变化使 L 移动'],
            ['R2', '名义利率 → 货币需求', '行为', '−', '货币付息；i≈0 变平'],
            ['R3', 'MS = MD → 均衡 i', '均衡', 'MS↑ i↓；$Y↑ i↑', '央行钉住 i 时方向翻转'],
            ['R4', '债券价格 ↔ i', '恒等式', '严格 −', '违约风险、长期债'],
            ['R5', '货币市场均衡 ⇔ 债券市场均衡', '均衡/预算约束', '—', '多种资产时不再等价'],
            ['R6', '公开市场操作 → 准备金 → H', '政策/恒等式', '买债 R↑', '非银行对手方；单家银行不能改总量'],
            ['R7', '存款 D ↔ 准备金 R（θ）', '行为/制度', 'θ↑ H^d↑', '美国 2020-03 起法定率为 0'],
            ['R8', 'H^s = H^d → i（教材）', '均衡', 'H↑ i↓', '充裕准备金体制失效'],
            ['R9', 'IORB → 隔夜利率（地板）', '政策/行为', '+', '不是严格地板（EFFR 可低于 IORB）'],
            ['R10', '政策利率目标 → 货币量内生', '政策/反馈', 'i* 给定 M 内生', 'ZLB；i* 与均衡不一致'],
            ['R11', 'π^e → 实际利率', '恒等式（Fisher）', '−', 'π^e 不可观察'],
            ['R12', 'i≈0 → 增加 M 不改变 i', '行为（极限）', '0', 'QE、前瞻指引；略负利率'],
            ['R13', '政策利率 → 其他利率（传导）', '行为', '+', '利差可变；本课未验证幅度'],
            ['R14', '实际利率 → 支出 → 产出', '行为（占位）', '−', '信贷条件、预期'],
            ['R15', '产出 → $Y → MD → i（最后一步即 R3′）', '反馈', '+', '钉住 i 时被切断']
          ] },
        { type: 'table', title: '四类陈述', head: ['类别', '本课的例子'],
          rows: [['恒等式', 'P_B = 100/(1+i)；H = CU + R；Fisher；资产负债表'], ['行为假设', 'MD = $Y·L(i)；R = θ·D；c 固定'], ['均衡条件', 'MS = MD；H^s = H^d；Walras'], ['经验证据', '2022–23 加息路径；2008 年准备金；EFFR 与 CPI 月度数据']] },
        { type: 'details', summary: '十个常见误解与反例', blocks: [
          { type: 'text', paragraphs: [
            '1. **“央行决定货币量，所以决定利率”**：教材的外生 MS 是简化；现代央行直接设定短期利率，货币量内生。2022 年加息同时准备金与总资产都在下降，但利率是由 IORB 设定。',
            '2. **“准备金是银行能放贷出去的钱”**：见第 4 节。',
            '3. **“货币需求就是财富持有”**：M 是资产配置，不等于财富或收入。',
            '4. **“名义利率下降 = 货币宽松”**：要看 r = i − π^e。',
            '5. **“债券价格下降是因为违约风险上升”**：无违约模型里 P_B 只因 i 变化。',
            '6. **“政策利率变化 = 所有利率同步变化”**：传导有时滞、不完全；长期利率取决于预期路径（05.1）；贷款利率含风险溢价（02.4）。',
            '7. **“流动性陷阱 = 货币政策完全无效”**：只是增加货币无效。',
            '8. **“floor 与 corridor 一样”**：corridor 靠量微调；floor 靠准备金利率，量大。',
            '9. **“IORB 是严格的地板”**：EFFR 可低于 IORB（2023-12 月均约 7bp；2008-12 之后约 11–17bp）；ON RRP 是对非银行的补充地板。',
            '10. **“准备金下降一定推高利率”**：在平坦段不推高（2022–2023 的数据与此一致，但不是干净检验），只有进入陡峭段才会。'] }] },
        { type: 'table', title: '本课刻意推迟的内容', head: ['内容', '去哪里学'],
          rows: [['银行如何创造存款、货币乘数的完整讨论', '08.1'], ['IS 与 LM 合成、财政—货币政策组合', '02.3'], ['借贷利率与政策利率之间的风险溢价、信贷渠道', '02.4'], ['期限结构、预期与长期利率', '05.1'], ['预期通胀如何形成、泰勒规则、可信度', '03.3、07.1、05.4'], ['量化宽松的机制/效果、负利率的深入、政策极限', '07.3'], ['财政—央行关系', '07.2、08.2'], ['汇率与利率平价', '06.3'], ['金融危机', '02.5']] },
        { type: 'callout', tone: 'counter', title: '本模型解释不了的', paragraphs: ['① EFFR 与 IORB 的价差为何随时间变化；② 银行与非银行的分割；③ 不同货币定义（M1/M2）与货币乘数的不稳定；④ 货币需求函数的经验不稳定性（L(i) 的移动）；⑤ 债券以外资产（股票、信贷）的作用；⑥ 通胀预期如何形成。这些分别推迟到 08.1、02.4、03.3、05.x、07.x。'] }
      ] }
  ],
  quiz: [
    { type: '计算', q: '$Y = 20,000，L(i) = 0.25 − 2i。央行把 MS 从 3,000 增至 3,400，均衡 i 变成多少（%）？', answer: 4, tol: 0.01, unit: '%', why: 'L = 3400/20000 = 0.17，2i = 0.08，i = 4%（原来 MS=3000 时 i=5%）。', section: 'demand' },
    { type: '计算', q: '一年期贴现债面值 100，i 由 5% 升到 6%，价格下跌多少？', answer: 0.898, tol: 0.01, why: 'P = 100/1.05 = 95.238，100/1.06 = 94.340，下跌 0.898（约 −0.94%）。', section: 'bond' },
    { type: '计算', q: 'i = 7.5%，π^e = 4%，精确实际利率是多少（%）？', answer: 3.365, tol: 0.01, unit: '%', why: '1.075/1.04 − 1 = 3.365%；近似式 7.5−4 = 3.5%。', section: 'fisher' },
    { type: '情景', q: '名义 GDP 上升 10%，MS 与 L(·) 不变，且央行不钉住利率。均衡 i 和债券价格如何变？', options: ['i 上升，债券价格下降', 'i 下降，债券价格上升', 'i 不变，债券价格不变', 'i 上升，债券价格上升'], answer: 0, why: 'MD 曲线右移，MD > MS，公众卖债换货币，P_B↓、i↑。若央行钉住 i，则 MS 内生上升，i 不变。', section: 'demand' },
    { type: '情景', q: '央行买入债券，在教材（稀缺准备金）体制与现代充裕准备金体制下对隔夜利率的影响，哪种说法对？', options: ['前者使 i 下降；后者几乎无影响，隔夜利率主要由 IORB/ON RRP 决定', '两种体制下都使 i 下降相同幅度', '前者几乎无影响，后者使 i 下降', '两种体制下都不影响 i'], answer: 0, why: '陡峭段量影响利率；平坦段改变量几乎不动利率（R8/E8）。', section: 'modern' },
    { type: '图表解读', q: '案例 A 的加息表里，IORB 与目标区间上限的差一直是 0.10。这说明什么？', options: ['美联储把 IORB 放在上限略下方，随每次调整同步变动：用行政利率而不是量来设定', 'IORB 严格等于 EFFR', '准备金量没有变化', '加息只影响 IORB，不影响目标区间'], answer: 0, why: '这是 floor 体系用行政利率设定的体现。EFFR 实际略低于 IORB（2023-12 月均约 7bp），说明不是严格地板。', section: 'modern' },
    { type: '概念', q: 'P_B = 100/(1+i)、MD = $Y·L(i)、MS = MD，依次分别属于哪一类？', options: ['恒等式、行为方程、均衡条件', '行为方程、恒等式、均衡条件', '均衡条件、恒等式、行为方程', '三者都是恒等式'], answer: 0, why: '债券价格是收益率的定义；货币需求是对行为的假设；MS=MD 是出清条件。', section: 'bond' },
    { type: '概念', q: '为什么在 i≈0 附近增加货币无法进一步降低 i？', options: ['持币与持债券的名义收益几乎相同，公众愿意吸收任何货币量，MD 曲线变平；但这只堵住“用货币量压 i”的路径', '央行不能再买债', '货币需求为零', '债券价格不再随 i 变化'], answer: 0, why: '这是流动性陷阱的含义；前瞻指引、QE 等仍可作用。', section: 'zlb' },
    { type: '情景', q: '2022-06，EFFR 月均约 1.21%，自算 CPI 同比约 8.98%。事后实际利率约为多少（百分点）？', answer: -7.77, tol: 0.1, unit: '百分点', why: '1.21 − 8.98 = −7.77。局限：用后顾通胀代替预期通胀，π^e 不可观察；利率对需求的传导有时滞。', section: 'fisher' },
    { type: '概念', q: '“货币市场均衡等价于债券市场均衡”的前提是什么？', options: ['只有货币和债券两种资产，财富固定', '债券是长期债', '央行钉住利率', '债券有违约风险'], answer: 0, why: '两资产、财富固定：货币超额需求 = 债券超额供给（E4）。多种资产时不再成立为单一条件。', section: 'bond' },
    { type: '反例', q: '下列哪一项最能说明教材“MS 外生”仍有教学价值，同时又不适合描述当前美联储？', options: ['当前美联储设定利率，量内生；但 MS = MD 的逻辑仍揭示了机会成本和收入如何影响货币需求', '货币量从不变化', '央行不能影响利率', 'MD 与收入无关'], answer: 0, why: 'R10：央行钉住 i*，MS 内生；教材逻辑在稀缺准备金体制下近似成立，并解释 i 的机会成本与 $Y 的作用。', section: 'demand' },
    { type: '计算', q: '例 2：c=0.2，θ=0.1，央行买债使 H 增加 84，M 增加多少？', answer: 300, tol: 1, why: '乘数 1/0.28 = 3.57；ΔM = 84/0.28 = 300。教材式固定比例简化。', section: 'cb' }
  ],
  sources: [
    { label: 'FRED DFEDTARU：联邦基金目标区间上限', url: 'https://fred.stlouisfed.org/data/DFEDTARU.txt', note: '访问 2026-12-05；仅用 2022–2023 的路径' },
    { label: 'FRED IORB：准备金余额利息率', url: 'https://fred.stlouisfed.org/data/IORB.txt', note: '访问 2026-12-05；仅用 2022–2023' },
    { label: 'FRED FEDFUNDS：EFFR 月均', url: 'https://fred.stlouisfed.org/series/FEDFUNDS', note: '月均，含月内变动' },
    { label: 'FRED CPIAUCSL：CPI（季调，1982–84=100）', url: 'https://fred.stlouisfed.org/series/CPIAUCSL', note: '同比为本课自算，非官方未季调同比' },
    { label: 'FRED WRESBAL：准备金余额（周均）', url: 'https://fred.stlouisfed.org/data/WRESBAL.txt', note: '百万美元；与 WALCL 口径不同' },
    { label: 'FRED WALCL：美联储总资产（周三水平）', url: 'https://fred.stlouisfed.org/data/WALCL.txt', note: '百万美元' },
    { label: 'FRED RRPONTSYD：ON RRP 隔夜余额', url: 'https://fred.stlouisfed.org/series/RRPONTSYD', note: '十亿美元' },
    { label: 'Fed 新闻稿 2008-10-06（准备金付息）', url: 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20081006a.htm', note: '已读；10-09 是 Regulation D 修订生效日，新闻稿未写首个付息日' },
    { label: 'Fed 新闻稿 2008-12-16（0–¼%）', url: 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20081216b.htm', note: '已读' },
    { label: 'FEDS Note 2020-07-01：Implementing Monetary Policy in an Ample-Reserves Regime: The Basics', url: 'https://www.federalreserve.gov/econres/notes/feds-notes/implementing-monetary-policy-in-an-ample-reserves-regime-the-basics-note-1-of-3-20200701.html', note: '已重新抓取：法定准备金率 2020-03 为 0；IOR 为主要工具、ON RRP 为补充工具；FHLB 与货币基金不能获得 IOR；该文未专门讨论 2008 年' },
    { label: 'ECB 新闻稿 2014-06-05', url: 'https://www.ecb.europa.eu/press/pr/date/2014/html/pr140605_3.en.html', note: '已核对全文：存款便利利率 −0.10%，2014-06-11 生效；该页未给出其他利率的新数值，本课不写' },
    { label: 'FRED DFF、IOER、DFEDTAR、DFEDTARU、DFEDTARL：2008 年的 EFFR 日值、超额准备金利率与目标', url: 'https://fred.stlouisfed.org/series/DFF', note: '访问 2026-12-05；案例 B 下图；IOER 的各次调整本课未逐次核对新闻稿' }
  ],
  related: [{ id: '02.3', why: 'IS-LM：把本课的货币市场与商品市场合起来' }, { id: '02.4', why: '风险溢价与传导' }, { id: '05.1', why: '长期利率与收益率曲线' }, { id: '07.3', why: 'ZLB 之后的工具与限制' }, { id: '08.1', why: '银行如何创造存款' }, { id: '03.3', why: '预期通胀如何形成（本课把 π^e 当外生）' }, { id: '07.1', why: '规则与可信度（泰勒规则）' }, { id: '05.4', why: '预期与政策' }, { id: '02.5', why: '金融危机（ZLB 与流动性陷阱的背景）' }, { id: '07.2', why: '财政与债务动态（财政—央行关系）' }, { id: '08.2', why: '国债市场与金融抑制（财政—央行关系）' }, { id: '06.3', why: '汇率与平价条件（国际：利率平价）' }]
});

/* ---------- compute helpers (pure; hoisted function declarations) ---------- */
function moneyMarket(v) {
  const Y = v.Y, a = v.a;
  if (v.peg) { const i = v.tgt, M = Y * (a - 2 * i / 100); return { i, M, msg: `央行钉住 i* = ${i.toFixed(1)}%：货币量 ${M.toFixed(0)} 由需求决定（内生），不是央行外生选择。` }; }
  const i = (a - v.Ms / Y) / 2 * 100;
  let msg = '';
  if (i < 0) msg = '超出线性示意的有效域（i<0）：此处应进入下限情形（第 7 节）。';
  else if (i > 12.5) msg = '超出图的范围。';
  return { i, M: v.Ms, msg };
}
function bondMove(i0, di) {
  const i1 = Math.max(0, i0 + di), p0 = 100 / (1 + i0 / 100), p1 = 100 / (1 + i1 / 100);
  return { i1, p0, p1, dp: p1 - p0, pct: (p1 / p0 - 1) * 100, approx: -(i1 - i0) / (1 + i0 / 100) };
}
function cbMoney(v) {
  const k = v.c + v.th * (1 - v.c), M0 = 3000, H0 = k * M0, H1 = H0 + v.dB, M1 = H1 / k;
  const CU = v.c * M1, D = (1 - v.c) * M1, R = v.th * D;
  return { H0, H1, M1, dM: M1 - M0, mult: 1 / k, CU, D, R };
}
function floorRate(R, iorb) { const s = 0.07, ceil = iorb + 0.8; return (iorb - s) + (ceil - iorb + s) * Math.exp(-R / 15); }
var FLAT_R = 15 * Math.log(0.87 / 0.12); // R beyond which the illustrative curve is within 12bp of its floor
function floorSystem(v) {
  const rate = floorRate(v.R, v.iorb), excess = rate - (v.iorb - 0.07);
  return { rate, zone: excess < 0.12 ? '平坦段（充裕）' : '陡峭段（稀缺）' };
}
function fisher(i, pe) { return { approx: i - pe, exact: ((1 + i / 100) / (1 + pe / 100) - 1) * 100 }; }
function zlb(v) {
  const Mlb = 20000 * (0.25 - 2 * v.lb / 100), iStar = (0.25 - v.Ms / 20000) / 2 * 100, atZ = iStar <= v.lb;
  return { Mlb, i: atZ ? v.lb : iStar, atZ };
}
var EFFR_M = [[2022,1,0.08],[2022,2,0.08],[2022,3,0.20],[2022,4,0.33],[2022,5,0.77],[2022,6,1.21],[2022,7,1.68],[2022,8,2.33],[2022,9,2.56],[2022,10,3.08],[2022,11,3.78],[2022,12,4.10],[2023,1,4.33],[2023,2,4.57],[2023,3,4.65],[2023,4,4.83],[2023,5,5.06],[2023,6,5.08],[2023,7,5.12],[2023,8,5.33],[2023,9,5.33],[2023,10,5.33],[2023,11,5.33],[2023,12,5.33]];
var CPI_M = [[2022,1,7.56],[2022,2,7.94],[2022,3,8.57],[2022,4,8.23],[2022,5,8.54],[2022,6,8.98],[2022,7,8.46],[2022,8,8.22],[2022,9,8.19],[2022,10,7.76],[2022,11,7.12],[2022,12,6.40],[2023,1,6.33],[2023,2,5.96],[2023,3,4.92],[2023,4,4.95],[2023,5,4.13],[2023,6,3.07],[2023,7,3.29],[2023,8,3.72],[2023,9,3.69],[2023,10,3.25],[2023,11,3.13],[2023,12,3.32]];
var DFF08 = [[2008,9,10,2.12],[2008,9,11,2.00],[2008,9,12,2.10],[2008,9,13,2.10],[2008,9,14,2.10],[2008,9,15,2.64],[2008,9,16,1.98],[2008,9,17,2.80],[2008,9,18,2.16],[2008,9,19,1.48],[2008,9,20,1.48],[2008,9,21,1.48],[2008,9,22,1.51],[2008,9,23,1.46],[2008,9,24,1.19],[2008,9,25,1.23],[2008,9,26,1.08],[2008,9,27,1.08],[2008,9,28,1.08],[2008,9,29,1.56],[2008,9,30,2.03],[2008,10,1,1.15],[2008,10,2,0.67],[2008,10,3,1.10],[2008,10,4,1.10],[2008,10,5,1.10],[2008,10,6,1.96],[2008,10,7,2.97],[2008,10,8,2.24],[2008,10,9,1.40],[2008,10,10,0.79],[2008,10,11,0.79],[2008,10,12,0.79],[2008,10,13,0.79],[2008,10,14,1.10],[2008,10,15,1.04],[2008,10,16,0.83],[2008,10,17,0.60],[2008,10,18,0.60],[2008,10,19,0.60],[2008,10,20,0.70],[2008,10,21,0.67],[2008,10,22,0.81],[2008,10,23,0.93],[2008,10,24,0.95],[2008,10,25,0.95],[2008,10,26,0.95],[2008,10,27,0.92],[2008,10,28,0.67],[2008,10,29,0.36],[2008,10,30,0.30],[2008,10,31,0.22],[2008,11,1,0.22],[2008,11,2,0.22],[2008,11,3,0.23],[2008,11,4,0.23],[2008,11,5,0.23],[2008,11,6,0.23],[2008,11,7,0.27],[2008,11,8,0.27],[2008,11,9,0.27],[2008,11,10,0.29],[2008,11,11,0.29],[2008,11,12,0.35],[2008,11,13,0.35],[2008,11,14,0.34],[2008,11,15,0.34],[2008,11,16,0.34],[2008,11,17,0.37],[2008,11,18,0.38],[2008,11,19,0.38],[2008,11,20,0.49],[2008,11,21,0.57],[2008,11,22,0.57],[2008,11,23,0.57],[2008,11,24,0.62],[2008,11,25,0.59],[2008,11,26,0.53],[2008,11,27,0.53],[2008,11,28,0.52],[2008,11,29,0.52],[2008,11,30,0.52],[2008,12,1,0.52],[2008,12,2,0.47],[2008,12,3,0.36],[2008,12,4,0.20],[2008,12,5,0.12],[2008,12,6,0.12],[2008,12,7,0.12],[2008,12,8,0.12],[2008,12,9,0.13],[2008,12,10,0.11],[2008,12,11,0.14],[2008,12,12,0.15],[2008,12,13,0.15],[2008,12,14,0.15],[2008,12,15,0.18],[2008,12,16,0.17],[2008,12,17,0.12],[2008,12,18,0.11],[2008,12,19,0.11],[2008,12,20,0.11],[2008,12,21,0.11],[2008,12,22,0.11],[2008,12,23,0.11],[2008,12,24,0.11],[2008,12,25,0.11],[2008,12,26,0.09],[2008,12,27,0.09],[2008,12,28,0.09],[2008,12,29,0.10],[2008,12,30,0.09],[2008,12,31,0.14],[2009,1,1,0.14],[2009,1,2,0.08],[2009,1,3,0.08],[2009,1,4,0.08],[2009,1,5,0.11]];
function dateOf(v) { const y = Math.floor(v + 1e-9); return new Date(Date.UTC(y, 0, 1) + (v - y) * 365.25 * 86400000 + 43200000); }
function ymFmt(v) { const d = dateOf(v); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); }
function mdFmt(v) { const d = dateOf(v); return (d.getUTCMonth() + 1) + '/' + d.getUTCDate(); }
function stepPts(ch, y0, m0, d0, y1, m1, d1) { // [[m,d,val],...] within y0 (Sep-Dec 2008) -> step polyline to the end date
  const out = []; let prev = null;
  ch.forEach(c => { const x = dec(y0, c[0], c[1]); if (prev !== null) out.push([x, prev]); out.push([x, c[2]]); prev = c[2]; });
  out.push([dec(y1, m1, d1), prev]); return out;
}
function dec(y, m, d) { return y + ((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) / 365.25; }
function policyPath() {
  const ch = [[2022, 3, 17, 0.50, 0.40], [2022, 5, 5, 1.00, 0.90], [2022, 6, 16, 1.75, 1.65], [2022, 7, 28, 2.50, 2.40], [2022, 9, 22, 3.25, 3.15], [2022, 11, 3, 4.00, 3.90], [2022, 12, 15, 4.50, 4.40], [2023, 2, 2, 4.75, 4.65], [2023, 3, 23, 5.00, 4.90], [2023, 5, 4, 5.25, 5.15], [2023, 7, 27, 5.50, 5.40]];
  const up = [[2021.9, 0.25]], io = [[2021.9, 0.15]];
  ch.forEach(c => { const x = dec(c[0], c[1], c[2]); up.push([x, up[up.length - 1][1]], [x, c[3]]); io.push([x, io[io.length - 1][1]], [x, c[4]]); });
  up.push([2024.1, 5.50]); io.push([2024.1, 5.40]);
  const effr = { id: 'effr', label: 'EFFR 月均', pts: EFFR_M.map(r => [dec(r[0], r[1], 15), r[2]]), color: 'var(--c2)', labelAt: 'end', labelDy: 20, info: { what: '联邦基金有效利率月均（FRED FEDFUNDS），2022-01 至 2023-12 逐月。', counter: '月均受月内加息日影响，不宜与阶梯线精确比较；2023-12 月均 5.33%，比 IORB 5.40% 低约 7bp。' } };
  return [
    { id: 'upper', label: '目标区间上限', pts: up, labelAt: 'end', labelDy: -10, info: { what: '联邦基金目标区间上限，由 FOMC 决定（FRED DFEDTARU）；变动日与 IORB 序列完全一致。', counter: '阶梯线按生效日画，是政策设定，不是成交利率。' } },
    { id: 'iorb', label: 'IORB', pts: io, color: 'var(--c1)', labelAt: 'start', labelDy: 20, info: { what: '准备金余额利息率。表内每次调整都等于上限 − 0.10。', formula: 'IORB = 上限 − 0.10（表内日期）', counter: '这一规则仅在表列日期内核对过，不能外推。' } }, effr];
}
function effrMarks() {
  const m = [['2022-06 1.21', 2022, 6, 1.21, 24], ['2022-12 4.10', 2022, 12, 4.10, 24], ['2023-07 5.12', 2023, 7, 5.12, 28]];
  return m.map((r, k) => ({ id: 'e' + k, label: r[0], x: dec(r[1], r[2], 15), y: r[3], dy: r[4], info: { what: `EFFR 月均 ${r[3].toFixed(2)}%（${r[1]}-${String(r[2]).padStart(2, '0')}，FRED FEDFUNDS）。`, counter: '月均受月内加息日影响，不宜精确比较。' } }));
}
})();
