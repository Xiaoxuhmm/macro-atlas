window.MACRO_LESSONS = [
  {
    "id": "01.1",
    "title": "国民经济核算与部门关系",
    "en": "National accounts",
    "graph": [
      "生产",
      "收入",
      "最终支出",
      "部门余额",
      "经常账户"
    ],
    "equation": "GDP=C+I+G+X−M；CA=S−I",
    "explanation": "国内生产的增加值同时形成收入和最终支出；私人和政府净借贷与国外净借贷相抵。",
    "counter": "进口的扣除是为了消除外国生产的重复计入，并非进口必然损害GDP。",
    "example": "2020年美国转移支付与消费受限共同推高居民储蓄。",
    "source": "https://fred.stlouisfed.org/series/PSAVERT",
    "question": "政府发放补贴本身是否直接创造GDP？",
    "answer": "否，转移支付不是当期生产。",
    "model": {
      "a": {
        "label": "政府赤字/GDP",
        "value": 6,
        "min": -5,
        "max": 15
      },
      "b": {
        "label": "经常账户/GDP",
        "value": -3,
        "min": -10,
        "max": 10
      },
      "result": "私人净盈余/GDP",
      "formula": "a+b"
    }
  },
  {
    "id": "01.2",
    "title": "存量、流量与资产负债表",
    "en": "Stocks and flows",
    "graph": [
      "收入",
      "储蓄",
      "净资产",
      "估值变化"
    ],
    "equation": "W₁=W₀+S+其他资产变化",
    "explanation": "债务是时点存量，赤字是期间流量；资产负债表还受重估、核销等影响。",
    "counter": "股票升值可以增加持有人财富，却不是当期GDP。",
    "example": "美联储金融账户分别记录交易、存量与其他变化。",
    "source": "https://www.federalreserve.gov/releases/z1/",
    "question": "债务存量是否必然等于历年财政赤字之和？",
    "answer": "否，还有其他存量流量调整。",
    "model": {
      "a": {
        "label": "期初财富",
        "value": 100,
        "min": 0,
        "max": 200
      },
      "b": {
        "label": "净储蓄（无重估）",
        "value": 10,
        "min": -50,
        "max": 50
      },
      "result": "期末财富",
      "formula": "a+b"
    }
  },
  {
    "id": "01.3",
    "title": "GDP、通胀、失业与潜在产出",
    "en": "Measurement",
    "graph": [
      "名义GDP",
      "价格指数",
      "实际GDP",
      "产出缺口"
    ],
    "equation": "实际GDP=名义GDP/价格指数×100（固定基期简化）",
    "explanation": "价格与数量需要分离；失业率以劳动力人口为分母；潜在产出不可直接观察。",
    "counter": "失业率下降可能是劳动力退出，而非就业改善。",
    "example": "BEA公布实际与名义GDP，采用链式数量指数。",
    "source": "https://www.bea.gov/data/gdp/gross-domestic-product",
    "question": "名义GDP增加是否证明实际生产增加？",
    "answer": "否，可能只是价格上涨。",
    "model": {
      "a": {
        "label": "名义GDP",
        "value": 110,
        "min": 50,
        "max": 200
      },
      "b": {
        "label": "价格指数",
        "value": 105,
        "min": 50,
        "max": 200
      },
      "result": "实际GDP（基期单位）",
      "formula": "100*a/b"
    }
  },
  {
    "id": "02.1",
    "title": "商品市场与财政乘数",
    "en": "Goods market",
    "graph": [
      "政府采购",
      "收入",
      "消费",
      "总需求"
    ],
    "equation": "ΔY=ΔG/(1−c)",
    "explanation": "固定价格、闲置产能、封闭经济且无比例税时，新增支出经收入消费反馈放大。",
    "counter": "充分就业、进口泄漏或货币紧缩可能削弱实际乘数。",
    "example": "疫情期间美国财政支持与供给约束同时存在。",
    "source": "https://www.bea.gov/data/consumer-spending/main",
    "question": "边际消费倾向越高，简单模型乘数如何变化？",
    "answer": "越高，但真实乘数依赖经济状态。",
    "model": {
      "a": {
        "label": "政府支出增量",
        "value": 10,
        "min": -20,
        "max": 20
      },
      "b": {
        "label": "边际消费倾向",
        "value": 0.6,
        "min": 0,
        "max": 0.9
      },
      "result": "产出增量",
      "formula": "a/(1-b)"
    }
  },
  {
    "id": "02.2",
    "title": "货币市场与政策利率",
    "en": "Money and rates",
    "graph": [
      "央行政策",
      "短端利率",
      "实际利率",
      "支出"
    ],
    "equation": "r≈i−πᵉ",
    "explanation": "央行通过政策工具影响短端融资成本；预期通胀决定实际利率。",
    "counter": "名义降息若伴随预期通胀更大幅下降，实际利率可能上升。",
    "example": "美联储政策目标与实际联邦基金利率可分别观察。",
    "source": "https://fred.stlouisfed.org/series/FEDFUNDS",
    "question": "名义利率5%，预期通胀3%，近似实际利率？",
    "answer": "2%。",
    "model": {
      "a": {
        "label": "名义利率%",
        "value": 5,
        "min": -2,
        "max": 12
      },
      "b": {
        "label": "预期通胀%",
        "value": 3,
        "min": -3,
        "max": 10
      },
      "result": "实际利率%",
      "formula": "a-b"
    }
  },
  {
    "id": "02.3",
    "title": "IS–LM模型",
    "en": "IS–LM",
    "graph": [
      "政策利率",
      "投资",
      "总需求",
      "均衡产出"
    ],
    "equation": "Y=100+1.5G−2.5(r−3)（教学模型）",
    "explanation": "IS体现商品市场均衡；现代简化LM可用央行设定利率表示。",
    "counter": "财政刺激会受到央行反应和价格调整影响。",
    "example": "2008年金融危机后美国同时实施财政和货币刺激。",
    "source": "https://www.federalreserve.gov/monetarypolicy.htm",
    "question": "固定实际利率时，简化模型财政扩张使IS如何移动？",
    "answer": "向右。",
    "model": {
      "a": {
        "label": "政府支出变化",
        "value": 0,
        "min": -10,
        "max": 10
      },
      "b": {
        "label": "实际利率%",
        "value": 3,
        "min": 0,
        "max": 8
      },
      "result": "产出指数",
      "formula": "100+1.5*a-2.5*(b-3)"
    }
  },
  {
    "id": "02.4",
    "title": "风险溢价与信贷周期",
    "en": "Credit spreads",
    "graph": [
      "政策利率",
      "风险溢价",
      "借款成本",
      "投资"
    ],
    "equation": "借款利率=基准利率+信用利差",
    "explanation": "抵押品、违约风险与金融中介资本会影响信用供给。",
    "counter": "央行降息不保证高风险企业融资成本下降。",
    "example": "2008年美国高收益债利差急剧扩大。",
    "source": "https://fred.stlouisfed.org/series/BAMLH0A0HYM2",
    "question": "基准下降1个百分点而利差上升3个百分点，借款利率变化？",
    "answer": "上升2个百分点。",
    "model": {
      "a": {
        "label": "基准利率%",
        "value": 4,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "信用利差%",
        "value": 3,
        "min": 0,
        "max": 15
      },
      "result": "借款利率%",
      "formula": "a+b"
    }
  },
  {
    "id": "02.5",
    "title": "金融危机的传导机制",
    "en": "Financial crises",
    "graph": [
      "资产损失",
      "资本减少",
      "信贷收缩",
      "产出下降"
    ],
    "equation": "权益=资产−负债",
    "explanation": "杠杆使资产损失放大为权益损失；融资压力可能触发出售资产反馈。",
    "counter": "资本充足、稳定融资和有效政策支持可以阻断反馈。",
    "example": "2008年全球金融危机揭示资产价格与银行资本的联动。",
    "source": "https://www.federalreservehistory.org/essays/great-recession-and-its-aftermath",
    "question": "资产100、负债95，资产跌5后权益多少？",
    "answer": "零，忽略其他变化。",
    "model": {
      "a": {
        "label": "资产",
        "value": 100,
        "min": 80,
        "max": 120
      },
      "b": {
        "label": "负债",
        "value": 95,
        "min": 50,
        "max": 110
      },
      "result": "权益",
      "formula": "a-b"
    }
  },
  {
    "id": "03.1",
    "title": "劳动力市场与工资",
    "en": "Labor market",
    "graph": [
      "劳动力",
      "就业",
      "失业",
      "工资压力"
    ],
    "equation": "u=(L−N)/L×100",
    "explanation": "工资受议价、劳动市场紧张度和制度影响；价格加成也影响均衡实际工资。",
    "counter": "劳动参与率下降可使失业率降低。",
    "example": "BLS同时发布就业、失业率和参与率。",
    "source": "https://www.bls.gov/cps/",
    "question": "失业率分母是什么？",
    "answer": "劳动力人口，而非总人口。",
    "model": {
      "a": {
        "label": "劳动力",
        "value": 100,
        "min": 50,
        "max": 150
      },
      "b": {
        "label": "就业比例%",
        "value": 95,
        "min": 70,
        "max": 100
      },
      "result": "失业人数",
      "formula": "a*(1-b/100)"
    }
  },
  {
    "id": "03.2",
    "title": "菲利普斯曲线",
    "en": "Phillips curve",
    "graph": [
      "预期通胀",
      "产出缺口",
      "通胀"
    ],
    "equation": "π=πᵉ+κx（无供给冲击）",
    "explanation": "短期价格与工资调整使需求压力影响通胀，预期变化会移动曲线。",
    "counter": "供给冲击可以造成高失业与高通胀并存。",
    "example": "1970年代滞胀显示简单固定菲利普斯曲线的局限。",
    "source": "https://www.federalreservehistory.org/essays/great-inflation",
    "question": "长期是否存在固定可利用的通胀失业权衡？",
    "answer": "通常不能假定存在。",
    "model": {
      "a": {
        "label": "预期通胀%",
        "value": 2,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "产出缺口%",
        "value": 0,
        "min": -8,
        "max": 8
      },
      "result": "通胀%（κ=0.4）",
      "formula": "a+0.4*b"
    }
  },
  {
    "id": "03.3",
    "title": "通胀预期与供给冲击",
    "en": "Supply shocks",
    "graph": [
      "能源成本",
      "生产成本",
      "价格",
      "实际收入"
    ],
    "equation": "π=πᵉ+κx+s",
    "explanation": "成本冲击改变通胀，即使需求没有上升；预期可能放大持续性。",
    "counter": "成本下降或需求收缩可以抵消通胀压力。",
    "example": "1973年石油冲击推动进口国成本上升。",
    "source": "https://www.federalreservehistory.org/essays/oil-shock-of-1973-74",
    "question": "供给冲击是否必然意味着需求过热？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "基准通胀%",
        "value": 2,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "供给冲击（百分点）",
        "value": 2,
        "min": -5,
        "max": 8
      },
      "result": "通胀%（缺口为零）",
      "formula": "a+b"
    }
  },
  {
    "id": "03.4",
    "title": "IS–LM–PC综合模型",
    "en": "IS–LM–PC",
    "graph": [
      "政策利率",
      "需求缺口",
      "通胀",
      "政策反馈"
    ],
    "equation": "x=−2(r−r*)；π=πᵉ+0.4x",
    "explanation": "需求影响产出缺口，缺口影响通胀，央行反应再影响需求。",
    "counter": "供给冲击或自然利率变化使固定参数失效。",
    "example": "2022年美国紧缩周期可用于观察政策与通胀的时滞。",
    "source": "https://fred.stlouisfed.org/series/FEDFUNDS",
    "question": "实际利率高于自然利率时，简化模型缺口方向？",
    "answer": "负向。",
    "model": {
      "a": {
        "label": "实际利率%",
        "value": 4,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "自然利率%",
        "value": 2,
        "min": 0,
        "max": 6
      },
      "result": "产出缺口%",
      "formula": "-2*(a-b)"
    }
  },
  {
    "id": "04.1",
    "title": "储蓄与资本积累",
    "en": "Capital accumulation",
    "graph": [
      "储蓄",
      "投资",
      "折旧",
      "资本存量"
    ],
    "equation": "K₁=(1−δ)K₀+I",
    "explanation": "投资增加资本存量，但需要扣除折旧；储蓄投资关系是事后核算。",
    "counter": "投资不足以抵消折旧时资本存量下降。",
    "example": "BEA固定资产账户记录资本存量与折旧。",
    "source": "https://www.bea.gov/data/investment-fixed-assets",
    "question": "投资为正是否保证资本存量增加？",
    "answer": "否，投资可能低于折旧。",
    "model": {
      "a": {
        "label": "期初资本",
        "value": 100,
        "min": 0,
        "max": 200
      },
      "b": {
        "label": "总投资",
        "value": 10,
        "min": 0,
        "max": 50
      },
      "result": "期末资本（折旧5%）",
      "formula": "0.95*a+b"
    }
  },
  {
    "id": "04.2",
    "title": "Solow增长模型",
    "en": "Solow model",
    "graph": [
      "储蓄率",
      "资本深化",
      "边际回报",
      "稳态"
    ],
    "equation": "k*=[s/(δ+n+g)]^(1/(1−α))",
    "explanation": "在Cobb–Douglas生产函数下，储蓄率提高稳态资本水平，长期人均增长依靠技术进步。",
    "counter": "资本回报非递减或内生技术机制会改变结论。",
    "example": "战后追赶增长与资本深化是检验增长模型的案例。",
    "source": "https://www.rug.nl/ggdc/productivity/pwt/",
    "question": "提高储蓄率是否永久提高Solow模型稳态人均增长率？",
    "answer": "否，给定技术增速时主要提高水平。",
    "model": {
      "a": {
        "label": "储蓄率",
        "value": 0.2,
        "min": 0.05,
        "max": 0.5
      },
      "b": {
        "label": "折旧+人口+技术增速",
        "value": 0.08,
        "min": 0.02,
        "max": 0.2
      },
      "result": "稳态有效劳动资本（α=0.33）",
      "formula": "Math.pow(a/b,1/0.67)"
    }
  },
  {
    "id": "04.3",
    "title": "技术与全要素生产率",
    "en": "TFP",
    "graph": [
      "资本",
      "劳动",
      "技术",
      "产出"
    ],
    "equation": "gY≈αgK+(1−α)gL+gA",
    "explanation": "增长核算把投入贡献与残差分开；TFP残差也包含测量误差与利用率。",
    "counter": "资本开支增长不等于TFP增长。",
    "example": "BLS多要素生产率数据可用于检验生产率变化。",
    "source": "https://www.bls.gov/productivity/",
    "question": "TFP残差能否直接视为纯技术进步？",
    "answer": "不能。",
    "model": {
      "a": {
        "label": "产出增速%",
        "value": 4,
        "min": -5,
        "max": 10
      },
      "b": {
        "label": "资本增速%",
        "value": 6,
        "min": -5,
        "max": 20
      },
      "result": "TFP增速%（劳动增速1%，α=0.33）",
      "formula": "a-0.33*b-0.67"
    }
  },
  {
    "id": "04.4",
    "title": "人口、生产率与收入分配",
    "en": "Population and distribution",
    "graph": [
      "人口",
      "劳动参与",
      "劳动生产率",
      "人均产出"
    ],
    "equation": "Y/P=(Y/N)×(N/P)",
    "explanation": "人均产出取决于每位就业者产出及就业人口占比；分配还取决于要素价格与制度。",
    "counter": "人均GDP提高不保证中位居民收入同步增长。",
    "example": "日本人口老龄化适合研究劳动投入与人均产出。",
    "source": "https://data.worldbank.org/indicator/SP.POP.65UP.TO.ZS",
    "question": "劳动生产率增加能否抵消就业占比下降？",
    "answer": "可能，取决于相对变化。",
    "model": {
      "a": {
        "label": "每位就业者产出",
        "value": 100,
        "min": 50,
        "max": 200
      },
      "b": {
        "label": "就业人口占比%",
        "value": 55,
        "min": 20,
        "max": 80
      },
      "result": "人均产出",
      "formula": "a*b/100"
    }
  },
  {
    "id": "05.1",
    "title": "预期与收益率曲线",
    "en": "Yield curve",
    "graph": [
      "政策预期",
      "未来短端利率",
      "期限溢价",
      "长端利率"
    ],
    "equation": "yₙ≈平均预期短端利率+期限溢价",
    "explanation": "长期收益率包含预期短端路径和持有久期风险的补偿。",
    "counter": "降息预期增强时，期限溢价上升仍可推高长端收益率。",
    "example": "纽约联储ACM模型估计美国国债期限溢价。",
    "source": "https://www.newyorkfed.org/research/data_indicators/term-premia-tabs",
    "question": "长端收益率是否由当前政策利率唯一决定？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "平均预期短端%",
        "value": 3,
        "min": 0,
        "max": 8
      },
      "b": {
        "label": "期限溢价%",
        "value": 1,
        "min": -2,
        "max": 5
      },
      "result": "长期收益率%",
      "formula": "a+b"
    }
  },
  {
    "id": "05.2",
    "title": "资产定价与风险溢价",
    "en": "Asset pricing",
    "graph": [
      "现金流预期",
      "折现率",
      "现值"
    ],
    "equation": "PV=CF/(r−g)（永续增长，r>g）",
    "explanation": "资产价格取决于未来现金流与风险调整折现率。",
    "counter": "利率上升时，现金流预期改善可能使资产价格上升。",
    "example": "2022年长久期资产估值调整可用于观察折现率变化。",
    "source": "https://fred.stlouisfed.org/series/DGS10",
    "question": "增长永续模型要求什么条件？",
    "answer": "折现率大于增长率。",
    "model": {
      "a": {
        "label": "下一期现金流",
        "value": 5,
        "min": 1,
        "max": 20
      },
      "b": {
        "label": "折现率%",
        "value": 8,
        "min": 3,
        "max": 20
      },
      "result": "现值（增长率2%）",
      "formula": "a/((b-2)/100)"
    }
  },
  {
    "id": "05.3",
    "title": "跨期消费与投资",
    "en": "Intertemporal decisions",
    "graph": [
      "预期收入",
      "实际利率",
      "消费储蓄",
      "投资"
    ],
    "equation": "PV=CF/(1+r)",
    "explanation": "跨期决策权衡当期与未来资源；投资比较预期回报和资本成本。",
    "counter": "流动性受限家庭不一定按永久收入假说平滑消费。",
    "example": "美国居民消费与可支配收入数据可用来比较冲击反应。",
    "source": "https://www.bea.gov/data/income-saving/personal-income",
    "question": "未来收入相同，折现率提高如何影响其现值？",
    "answer": "降低。",
    "model": {
      "a": {
        "label": "未来收入",
        "value": 100,
        "min": 0,
        "max": 200
      },
      "b": {
        "label": "实际利率%",
        "value": 5,
        "min": -2,
        "max": 20
      },
      "result": "现值",
      "formula": "a/(1+b/100)"
    }
  },
  {
    "id": "05.4",
    "title": "预期如何改变政策效果",
    "en": "Expectations and policy",
    "graph": [
      "政策承诺",
      "预期通胀",
      "实际利率",
      "需求"
    ],
    "equation": "r≈i−πᵉ",
    "explanation": "可信政策可在执行前改变预期和金融条件；预期并非总是理性或一致。",
    "counter": "政策承诺不可信时，市场可能不调整预期。",
    "example": "美联储前瞻指引是预期渠道的实例。",
    "source": "https://www.federalreserve.gov/monetarypolicy.htm",
    "question": "固定名义利率，预期通胀下降，实际利率如何变化？",
    "answer": "上升。",
    "model": {
      "a": {
        "label": "政策利率%",
        "value": 2,
        "min": 0,
        "max": 8
      },
      "b": {
        "label": "预期通胀%",
        "value": 2,
        "min": -3,
        "max": 8
      },
      "result": "实际利率%",
      "formula": "a-b"
    }
  },
  {
    "id": "06.1",
    "title": "国际收支与经常账户",
    "en": "Balance of payments",
    "graph": [
      "贸易余额",
      "初次收入",
      "经常转移",
      "经常账户"
    ],
    "equation": "CA=NX+净初次收入+净经常转移",
    "explanation": "经常账户记录跨境货物服务及收入；国际收支复式记录对应金融交易。",
    "counter": "贸易顺差国仍可能因净收入流出而经常账户逆差。",
    "example": "美国BEA国际交易账户包含各组成项。",
    "source": "https://www.bea.gov/data/intl-trade-investment/international-transactions",
    "question": "贸易余额等于经常账户吗？",
    "answer": "不一定。",
    "model": {
      "a": {
        "label": "净出口",
        "value": 10,
        "min": -30,
        "max": 30
      },
      "b": {
        "label": "净收入及转移",
        "value": -3,
        "min": -20,
        "max": 20
      },
      "result": "经常账户",
      "formula": "a+b"
    }
  },
  {
    "id": "06.2",
    "title": "储蓄投资与全球资本流动",
    "en": "Capital flows",
    "graph": [
      "国民储蓄",
      "国内投资",
      "经常账户",
      "净对外融资"
    ],
    "equation": "CA=S−I",
    "explanation": "净资本流动与储蓄投资缺口相联系，但总跨境头寸可远大于净流量。",
    "counter": "经常账户平衡不表示没有大规模跨境金融活动。",
    "example": "IMF全球外部部门报告分析储蓄投资失衡。",
    "source": "https://www.imf.org/en/Publications/ESR",
    "question": "经常账户顺差是否指定了对外资产类别？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "储蓄/GDP%",
        "value": 30,
        "min": 0,
        "max": 60
      },
      "b": {
        "label": "投资/GDP%",
        "value": 25,
        "min": 0,
        "max": 60
      },
      "result": "经常账户/GDP%",
      "formula": "a-b"
    }
  },
  {
    "id": "06.3",
    "title": "汇率与利率平价",
    "en": "Exchange rates and parity",
    "graph": [
      "国内利率",
      "国外利率",
      "汇率预期",
      "资本配置"
    ],
    "equation": "预期本币贬值率≈i−i*（无风险溢价）",
    "explanation": "未套保利率平价是预期回报条件；套保平价涉及远期价格。",
    "counter": "风险溢价和套息交易可使实际汇率偏离简单预期。",
    "example": "BIS外汇市场统计提供跨境外汇交易背景。",
    "source": "https://www.bis.org/statistics/rpfx22.htm",
    "question": "高利率是否保证本币持续升值？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "本国利率%",
        "value": 5,
        "min": 0,
        "max": 15
      },
      "b": {
        "label": "外国利率%",
        "value": 2,
        "min": 0,
        "max": 15
      },
      "result": "预期本币贬值率%",
      "formula": "a-b"
    }
  },
  {
    "id": "06.4",
    "title": "开放经济中的政策传导",
    "en": "Open economy policy",
    "graph": [
      "财政支出",
      "收入",
      "进口",
      "汇率"
    ],
    "equation": "乘数=1/(1−c+m)（固定汇率价格等简化）",
    "explanation": "进口倾向减少国内需求反馈；资本流动和汇率制度影响政策效果。",
    "counter": "汇率贬值与出口改善可能抵消进口泄漏。",
    "example": "小型开放经济的进口依赖可用世界银行贸易数据观察。",
    "source": "https://data.worldbank.org/indicator/NE.IMP.GNFS.ZS",
    "question": "其他条件相同，进口倾向提高对简单乘数有何影响？",
    "answer": "降低。",
    "model": {
      "a": {
        "label": "边际消费倾向",
        "value": 0.6,
        "min": 0,
        "max": 0.9
      },
      "b": {
        "label": "边际进口倾向",
        "value": 0.2,
        "min": 0,
        "max": 0.8
      },
      "result": "财政乘数",
      "formula": "1/(1-a+b)"
    }
  },
  {
    "id": "06.5",
    "title": "汇率制度与不可能三角",
    "en": "Exchange regimes",
    "graph": [
      "固定汇率",
      "资本自由流动",
      "货币自主"
    ],
    "equation": "固定汇率＋资本自由流动限制独立货币政策",
    "explanation": "在可信固定汇率和高度资本流动下，国内利率受国外利率约束。",
    "counter": "资本管制、风险溢价或汇率波动允许有限自主性。",
    "example": "香港联系汇率制度是实际案例。",
    "source": "https://www.hkma.gov.hk/eng/key-functions/money/linked-exchange-rate-system/",
    "question": "三项目标能否长期完全同时实现？",
    "answer": "不能。",
    "model": {
      "a": {
        "label": "国外利率%",
        "value": 4,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "风险溢价%",
        "value": 0,
        "min": -2,
        "max": 5
      },
      "result": "固定汇率下示意国内利率%",
      "formula": "a+b"
    }
  },
  {
    "id": "07.1",
    "title": "政策规则与可信度",
    "en": "Policy rules",
    "graph": [
      "通胀缺口",
      "产出缺口",
      "政策利率",
      "预期"
    ],
    "equation": "i=2+π+0.5(π−2)+0.5x（示意Taylor规则）",
    "explanation": "规则提供可预测反应，可信度影响预期；央行不必机械遵循规则。",
    "counter": "金融危机和零利率下限可能要求偏离规则。",
    "example": "美联储货币政策报告讨论政策规则。",
    "source": "https://www.federalreserve.gov/monetarypolicy/mpr_default.htm",
    "question": "规则是否等于央行必须使用固定公式？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "通胀%",
        "value": 2,
        "min": 0,
        "max": 10
      },
      "b": {
        "label": "产出缺口%",
        "value": 0,
        "min": -8,
        "max": 8
      },
      "result": "示意政策利率%",
      "formula": "2+a+0.5*(a-2)+0.5*b"
    }
  },
  {
    "id": "07.2",
    "title": "财政赤字与债务动态",
    "en": "Debt dynamics",
    "graph": [
      "初级赤字",
      "利息",
      "增长",
      "债务率"
    ],
    "equation": "Δd≈(r−g)d+p",
    "explanation": "债务率受利率增长差和初级赤字影响；名义与实际口径必须一致。",
    "counter": "债务率高不自动意味着立即违约；币种、期限和制度重要。",
    "example": "IMF财政监测报告比较各国债务动态。",
    "source": "https://www.imf.org/en/Publications/FM",
    "question": "r低于g时是否可保证任何赤字规模都可持续？",
    "answer": "否。",
    "model": {
      "a": {
        "label": "实际利率减增长率（百分点）",
        "value": 2,
        "min": -5,
        "max": 8
      },
      "b": {
        "label": "初级赤字/GDP%",
        "value": 3,
        "min": -5,
        "max": 10
      },
      "result": "债务率变化百分点（初始100%）",
      "formula": "a+b"
    }
  },
  {
    "id": "07.3",
    "title": "货币政策与政策边界",
    "en": "Monetary limits",
    "graph": [
      "降息",
      "实际利率",
      "需求",
      "通胀预期"
    ],
    "equation": "r≈i−πᵉ",
    "explanation": "有效利率下限、信用阻塞与预期失锚会限制常规政策；QE影响期限与风险溢价。",
    "counter": "扩张央行资产负债表并不机械产生同比例消费通胀。",
    "example": "日本长期低利率与资产购买提供政策边界案例。",
    "source": "https://www.boj.or.jp/en/mopo/index.htm",
    "question": "零名义利率是否保证实际利率很低？",
    "answer": "否，通缩预期可推高实际利率。",
    "model": {
      "a": {
        "label": "名义利率%",
        "value": 0,
        "min": -1,
        "max": 5
      },
      "b": {
        "label": "预期通胀%",
        "value": -1,
        "min": -5,
        "max": 5
      },
      "result": "实际利率%",
      "formula": "a-b"
    }
  },
  {
    "id": "08.1",
    "title": "银行资产负债表与货币创造",
    "en": "Bank money",
    "graph": [
      "贷款",
      "存款",
      "支付清算",
      "资本约束"
    ],
    "equation": "新增贷款=新增存款（初始放款时）",
    "explanation": "银行放款同时创造资产与负债，后续受资本、流动性、风险及贷款需求约束。",
    "counter": "贷款偿还可消灭存款；银行不能无限放贷。",
    "example": "英格兰银行2014年现代经济中的货币创造文章。",
    "source": "https://www.bankofengland.co.uk/quarterly-bulletin/2014/q1/money-creation-in-the-modern-economy",
    "question": "银行是否必须先获得等额新增居民存款才能放贷？",
    "answer": "不必，但必须满足资金和审慎约束。",
    "model": {
      "a": {
        "label": "新增贷款",
        "value": 100,
        "min": 0,
        "max": 200
      },
      "b": {
        "label": "偿还本金",
        "value": 20,
        "min": 0,
        "max": 200
      },
      "result": "净存款变化（简化封闭银行系统）",
      "formula": "a-b"
    }
  },
  {
    "id": "08.2",
    "title": "国债市场、期限溢价与金融压制",
    "en": "Financial repression",
    "graph": [
      "财政融资",
      "债券需求",
      "期限溢价",
      "实际回报"
    ],
    "equation": "实际回报≈名义收益率−通胀率",
    "explanation": "监管配置要求、利率约束或通胀可降低政府实际融资负担；并非所有负实际利率都是金融压制。",
    "counter": "市场预期政策可能要求更高期限溢价，削弱压制效果。",
    "example": "二战后美国国债收益率约束与1951年财政部美联储协议。",
    "source": "https://www.federalreservehistory.org/essays/treasury-fed-accord",
    "question": "负实际利率能否单独证明存在金融压制政策？",
    "answer": "不能。",
    "model": {
      "a": {
        "label": "名义国债收益率%",
        "value": 4,
        "min": 0,
        "max": 12
      },
      "b": {
        "label": "通胀率%",
        "value": 5,
        "min": -2,
        "max": 15
      },
      "result": "实际回报%",
      "formula": "a-b"
    }
  },
  {
    "id": "08.3",
    "title": "全球美元流动性与金融周期",
    "en": "Dollar liquidity",
    "graph": [
      "美元融资",
      "汇率",
      "偿债压力",
      "去杠杆"
    ],
    "equation": "本币债务价值=美元债务×本币/美元汇率",
    "explanation": "美元融资与资产负债表币种错配可放大美元升值冲击。",
    "counter": "拥有美元收入或充分套保的借款人受到的冲击较小。",
    "example": "BIS全球流动性指标追踪美元信用。",
    "source": "https://www.bis.org/statistics/gli.htm",
    "question": "美元升值对有完全美元收入对冲的企业影响是否相同？",
    "answer": "不一定，净敞口更重要。",
    "model": {
      "a": {
        "label": "美元债务",
        "value": 100,
        "min": 0,
        "max": 200
      },
      "b": {
        "label": "本币/美元汇率",
        "value": 7,
        "min": 1,
        "max": 15
      },
      "result": "本币债务价值",
      "formula": "a*b"
    }
  },
  {
    "id": "08.4",
    "title": "AI、产业政策与全球资本稀缺",
    "en": "Capital scarcity",
    "graph": [
      "资本开支",
      "融资需求",
      "资本回报",
      "生产率"
    ],
    "equation": "经济利润≈投入资本×(ROIC−WACC)",
    "explanation": "资本供给弹性有限时新增投资可能推高融资成本；长期效果取决于生产率与回报。",
    "counter": "全球储蓄增加、技术降本或高回报可以缓解资本稀缺。",
    "example": "美国BEA固定资产与BLS生产率数据可用于持续检验AI投资假说。",
    "source": "https://www.bea.gov/data/investment-fixed-assets",
    "question": "资本开支增加是否证明投资创造经济价值？",
    "answer": "否，须检验风险调整后的增量回报。",
    "model": {
      "a": {
        "label": "ROIC%",
        "value": 8,
        "min": -5,
        "max": 25
      },
      "b": {
        "label": "WACC%",
        "value": 9,
        "min": 0,
        "max": 20
      },
      "result": "回报与资本成本差（百分点）",
      "formula": "a-b"
    }
  }
];
