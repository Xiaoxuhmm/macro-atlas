/* Lesson 02.1 — Goods market and the multiplier. Source of truth: docs/lessons/02.1-knowledge.md
   All numbers in the model sections are ILLUSTRATIVE (示意). Only the Blanchard–Leigh numbers are empirical. */
(function () {
  const f = (x, d = 1) => (Number.isFinite(x) ? (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d) : '—');
  const BASE = { c0: 200, c1: 0.6, I: 150, G: 250, T: 250 };
  const Astar = p => p.c0 + p.I + p.G - p.c1 * p.T;
  const Ystar = p => Astar(p) / (1 - p.c1);
  const niceMax = (y, floor) => Math.max(floor, Math.ceil(y / 200) * 200);
  // axes only move in a few big steps (not on every slider tick), so dragging does not make the picture jump
  const AXES = [2000, 3000, 4000, 6000, 8000];
  const axMax = y => AXES.find(a => a >= y * 1.2) || 10000;

  /* ---------- Chart: consumption function ---------- */
  const consChart = {
    type: 'chart', title: '消费函数 C = c0 + c1(Y−T)：截距、斜率与「平均」倾向', w: 680, h: 480,
    question: '边际消费倾向 c1（斜率）和平均消费倾向 C/Y_D（原点连线的斜率）为什么不是一回事？',
    x: { min: 0, max: 2000, label: '可支配收入 Y_D = Y − T', digits: 0, ticks: 4 }, y: { min: 0, max: 2000, label: '消费 C（示意单位）', digits: 0, ticks: 4 },
    controls: [
      { id: 'c0', label: '自主消费 c0', min: 0, max: 300, step: 10, value: 200 },
      { id: 'c1', label: '边际消费倾向 c1', min: 0.3, max: 0.8, step: 0.05, value: 0.6, digits: 2 },
      { id: 'yd', label: '当前 Y_D', min: 400, max: 1600, step: 25, value: 875 }],
    compute: v => {
      const C = v.c0 + v.c1 * v.yd, apc = C / v.yd, S = v.yd - C;
      return {
        series: [
          { id: 'cf', label: 'C = c0 + c1·Y_D', labelAt: 'end', labelDy: 18, pts: [[0, v.c0], [2000, v.c0 + v.c1 * 2000]], info: { what: '消费函数：居民按当期可支配收入决定消费。截距 c0 是 Y_D 为零时仍会发生的消费（财富、信贷、预期的综合反映），斜率 c1 是每多 1 单位可支配收入多消费多少。', formula: 'C = c0 + c1(Y − T)', assumption: '线性；只看当期收入；c0、c1 在本课是常数。', counter: '前瞻消费者对暂时性收入变化反应弱，c1 会更小（05.3）；流动性约束者 c1 更大。' } },
          { id: 'd45', label: 'C = Y_D（全部花掉）', labelAt: 'start', labelDy: -10, pts: [[0, 0], [2000, 2000]], dashed: true, info: { what: '参照线：消费恰好等于可支配收入，即储蓄为零。曲线在此线之下的部分就是储蓄 S = Y_D − C。', formula: 'S = Y_D − C = −c0 + (1−c1)·Y_D', example: 'Y_D 很低时曲线在 45° 线之上，居民动用积累的财富或借债（负储蓄）。', pitfall: '45° 线只是核算参照，不是模型的行为假设。' } }],
        marks: [{ id: 'now', label: `C=${f(C, 0)}，S=${f(S, 0)}`, x: v.yd, y: C, dy: -12, info: { what: '当前可支配收入对应的消费点。从原点连到该点的斜率是平均消费倾向 C/Y_D；曲线自身的斜率才是边际倾向 c1。', formula: `C/Y_D = ${f(apc, 3)}；c1 = ${f(v.c1, 2)}`, how: 'c0>0 时 C/Y_D = c0/Y_D + c1 > c1，且随收入上升而下降趋近 c1。', example: '默认 Y_D=875：C=725，平均倾向 0.829，而边际倾向 0.6。' } }],
        readouts: [{ label: '边际倾向 c1', value: v.c1, digits: 2 }, { label: '平均倾向 C/Y_D', value: apc, digits: 3, tone: v.c0 > 0 ? 'warn' : '' }, { label: '储蓄 S = Y_D − C', value: S, digits: 0 }],
        message: v.c0 > 0 ? '平均倾向 > 边际倾向，原因是截距 c0 > 0。把 c0 拉到 0，两者重合。' : 'c0 = 0 时消费函数过原点，平均倾向恒等于 c1。'
      };
    }
  };

  /* ---------- Chart: Keynesian cross ---------- */
  const crossChart = {
    type: 'chart', title: '凯恩斯交叉：Z 线与 45° 线的交点就是均衡产出', w: 700, h: 560,
    question: '自主支出（c0、I、G、T）和斜率 c1 变动时，均衡点移动多少？移动是否等于「冲击 × 乘数」？',
    x: { min: 0, max: 2000, label: '产出 / 收入 Y', digits: 0, ticks: 5 }, y: { min: 0, max: 2000, label: '对本国产品的需求 Z', digits: 0, ticks: 5 },
    controls: [
      { id: 'c0', label: '自主消费 c0', min: 100, max: 300, step: 10, value: 200 },
      { id: 'c1', label: '边际消费倾向 c1', min: 0.3, max: 0.8, step: 0.05, value: 0.6, digits: 2 },
      { id: 'I', label: '投资 Ī（外生）', min: 50, max: 350, step: 10, value: 150 },
      { id: 'G', label: '政府购买 G', min: 100, max: 450, step: 10, value: 400, help: '基准 G=250。默认 400 即 ΔG=+150，让两条线和台阶看得清；例 B 取 290（ΔG=+40）。' },
      { id: 'T', label: '定额净税收 T', min: 0, max: 300, step: 10, value: 250 },
      { id: 'n', label: '阶梯轮数（Y(t)=Z(t−1)）', min: 0, max: 10, step: 1, value: 4, help: '从基准均衡出发，逐轮沿 Z 线与 45° 线走台阶；0 = 不显示。' }],
    compute: v => {
      const A = Astar(v), Y = Ystar(v), A0 = Astar(BASE), Y0 = Ystar(BASE), al = 1 / (1 - v.c1);
      const xm = axMax(Math.max(Y, Y0)); crossChart.x.max = xm; crossChart.y.max = xm;
      const same = Math.abs(Y - Y0) < 1e-9 && Math.abs(v.c1 - BASE.c1) < 1e-9 && Math.abs(A - A0) < 1e-9;
      const C = v.c0 + v.c1 * (Y - v.T), Spriv = Y - v.T - C, pub = v.T - v.G;
      const series = [
        { id: 'z', label: same ? 'Z = A + c1·Y（基准）' : 'Z（当前）', labelAt: 'start', labelDy: -10, pts: [[0, A], [xm, A + v.c1 * xm]], info: { what: '对本国产品的需求线：纵截距是自主支出 A，斜率是 c1（收入每增加 1，需求增加 c1）。因为 c1<1，它比 45° 线平。', formula: 'Z = (c0 + Ī + G − c1T) + c1·Y', sign: 'A 的各项（c0、Ī、G）上升使整条线平行上移；T 上升使它下移 c1·ΔT；c1 上升使它变陡。', assumption: '价格固定、有闲置产能、利率外生、定额税、闭经济。', counter: '若 c1≥1（或内生投资使总斜率≥1），Z 线不再比 45° 线平，交点不稳定或不存在。' } },
        { id: 'd45', label: 'Y = Z（45°）', labelAt: 'end', labelDy: 16, pts: [[0, 0], [xm, xm]], dashed: true, info: { what: '均衡条件的图形：生产 Y 等于需求 Z 的所有点。它不是行为关系，只是「生产恰好等于需求」的轨迹。', formula: 'Y = Z', how: 'Z 线在它之上（Z>Y）：存货被动下降，企业增产；Z 线在它之下：存货被动积累，企业减产。', counter: '横纵轴比例不同时它在屏幕上不是严格 45°，这里只是示意。' } }];
      if (!same) series.push({ id: 'z0', label: '基准 Z', labelAt: 'end', labelDy: (A + v.c1 * xm) > (A0 + BASE.c1 * xm) ? 32 : -10, pts: [[0, A0], [xm, A0 + BASE.c1 * xm]], color: 'var(--muted, #8a93a6)', dashed: true, info: { what: '基准参数（c0=200，c1=0.6，Ī=150，G=250，T=250）下的需求线，用来对照移动了多少。', example: '基准均衡 Y*=1125（例 A）。' } });
      let yN = Y0;
      if (v.n > 0 && !same) {
        const pts = [[Y0, Y0]];
        for (let k = 0; k < v.n; k++) { const z = A + v.c1 * yN; pts.push([yN, z], [z, z]); yN = z; }
        series.push({ id: 'stair', label: '', pts, info: { title: `逐轮阶梯（${v.n} 轮）`, what: '逐轮调整的路径：从旧均衡 Y0 出发，本期需求 Z 由新 Z 线读出；下期产出等于它（横向走到 45° 线）；再读需求……每一级台阶是一轮。台阶逐级变短，收敛到新均衡。', formula: 'Y(t) = Z(t−1) = A + c1·Y(t−1)', sign: '台阶长度每轮乘以 c1；累计趋近 Y*。', horizon: '「轮」是示意性的生产滞后，不是真实月份。', assumption: 'Y(t)=Z(t−1)；价格固定、有闲置产能；0<c1<1。', counter: 'c1 越接近 1，台阶越长、收敛越慢；c1≥1 时台阶放大、不收敛。' } });
      }
      const marks = [{ id: 'eq', label: `Y*=${f(Y, 0)}`, x: Y, y: Y, dy: same ? -12 : (Y > Y0 ? -12 : 22), info: { what: '当前参数下的均衡：生产等于需求，没有非计划存货变动。', formula: `Y* = A/(1−c1) = ${f(A, 0)}/${f(1 - v.c1, 2)} = ${f(Y, 1)}`, how: '代回检验：C = c0 + c1(Y*−T)，Z = C + Ī + G = Y*。', counter: '若 Y* 超过潜在产出，模型的需求约束前提不成立（03.4）。' } }];
      if (!same) marks.push({ id: 'eq0', label: `基准 ${f(Y0, 0)}`, x: Y0, y: Y0, dy: Y > Y0 ? 22 : -12, info: { what: '基准均衡点，用来和当前均衡比较。', formula: 'Y0* = 450/0.4 = 1125', example: '自主支出 A0 = 200+150+250−0.6×250 = 450。' } });
      return {
        series, marks,
        readouts: [{ label: '自主支出 A', value: A, digits: 0 }, { label: '乘数 1/(1−c1)', value: al, digits: 2 }, { label: '均衡产出 Y*', value: Y, digits: 1 }, { label: '较基准 ΔY', value: Y - Y0, digits: 1, tone: Math.abs(Y - Y0) > 1e-9 ? 'warn' : '' }, { label: '消费 C', value: C, digits: 1 }, { label: '私人储蓄 S', value: Spriv, digits: 1, note: `公共储蓄 T−G = ${f(pub, 0)}；S + (T−G) = ${f(Spriv + pub, 1)} = Ī` }].concat(v.n > 0 && !same ? [{ label: `阶梯第 ${v.n} 轮后的 Y`, value: yN, digits: 1, note: `距新均衡还差 ${f(Y - yN, 1)}` }] : []),
        message: (same ? '这是基准均衡（例 A）：灰色虚线与当前线重合。把 G 滑块拉离 250，看 Z 线平行上移、交点沿 45° 线移动，并看阶梯如何一轮轮走向新均衡。' : `A 变动 ${f(A - A0, 1)}，均衡产出变动 ${f(Y - Y0, 1)}。${Math.abs(v.c1 - BASE.c1) < 1e-9 ? `检验：${f(A - A0, 1)} × ${f(al, 2)} = ${f((A - A0) * al, 1)}。` : '注意：c1 也变了，乘数与 A 同时变化，不能用基准乘数直接乘。'}`) + (xm > 2000 ? ` 坐标轴已放大到 0–${xm}（只在必要时才放大，避免拖动时画面跳动）。` : '')
      };
    }
  };

  /* ---------- Chart: round-by-round dynamics ---------- */
  const dynChart = {
    type: 'chart', title: '逐轮调整：Y(t) = Z(t−1)，累计增量趋近 ΔG/(1−c1)', w: 700, h: 420,
    question: '一次永久性的 ΔG 之后，每一轮新增多少？累计多快逼近乘数解？c1 越大收敛越快还是越慢？',
    x: { min: 0, max: 12, label: '轮次 t（ΔY(0)=ΔG）', digits: 0, ticks: 6 }, y: { min: 0, max: 100, label: '产出增量（示意单位）', digits: 0, ticks: 5 },
    controls: [
      { id: 'c1', label: '边际消费倾向 c1', min: 0.2, max: 0.9, step: 0.05, value: 0.6, digits: 2 },
      { id: 'dG', label: '一次性永久增加 ΔG', min: 10, max: 100, step: 10, value: 40 }],
    compute: v => {
      const cum = [], inc = [];
      for (let t = 0; t <= 12; t++) { cum.push([t, v.dG * (1 - Math.pow(v.c1, t + 1)) / (1 - v.c1)]); inc.push([t, v.dG * Math.pow(v.c1, t)]); }
      const lim = v.dG / (1 - v.c1); dynChart.y.max = niceMax(lim * 1.15, 100);
      const gap = lim - cum[4][1];
      return {
        series: [
          { id: 'cum', label: '累计 ΔY(t)', labelAt: 'end', labelDy: 18, pts: cum, info: { what: '到第 t 轮为止累计的产出增量。每一轮的新产出等于上一轮的需求。', formula: 'ΔY(t) = ΔG(1 − c1^(t+1))/(1 − c1)', sign: '单调上升并趋近 ΔG/(1−c1)。', horizon: '模型中的「一轮」是示意性的生产滞后，不能当成实际的月或季度（时长未验证）。', assumption: 'Y(t) = Z(t−1)，价格固定，有闲置产能，c1<1；G 在 t=−1 上调，所以 ΔY(0) = ΔG（若 G 在 t=0 上调，则整条曲线右移一期）。', counter: 'c1≥1 时累计增量发散。' } },
          { id: 'inc', label: '本轮新增 ΔG·c1^t', labelAt: 'start', labelDy: -10, pts: inc, info: { what: '每一轮新增的产出，是几何级数的各项：第 0 轮是 ΔG 本身，之后每轮乘以 c1。', formula: 'ΔY(t) − ΔY(t−1) = ΔG · c1^t', how: '第 t 轮新增收入中有 c1 花在本国产品上，成为下一轮的订单。', pitfall: '新增在每轮递减，但累计在每轮递增，别把两条线混淆。' } }],
        hlines: [{ y: lim, label: `终值 ΔG/(1−c1) = ${f(lim, 1)}` }],
        readouts: [{ label: '终值 ΔY*', value: lim, digits: 1 }, { label: '第 4 轮累计', value: cum[4][1], digits: 1, note: `${f(100 * cum[4][1] / lim, 1)}% 的终值` }, { label: '尚差', value: gap, digits: 1 }, { label: '收敛速度', value: v.c1, digits: 2, note: '每轮剩余缺口乘以 c1' }],
        message: `每轮新增 = 上一轮的 ${f(v.c1, 2)} 倍；c1 越接近 1，数轮后仍离终值很远，收敛越慢。`
      };
    }
  };

  /* ---------- Chart: policy multipliers vs c1 ---------- */
  const polChart = {
    type: 'chart', title: '三种财政政策的乘数随 c1 变化（定额税，闭经济）', w: 700, h: 420,
    question: '同样 1 单位的财政动作，为什么政府购买 > 减税 > 平衡预算？差距由什么决定？',
    x: { min: 0.1, max: 0.9, label: '边际消费倾向 c1', digits: 1, ticks: 8 }, y: { min: 0, max: 10, label: '对 Y 的效果 ΔY / 1 单位政策', digits: 0, ticks: 5 },
    controls: [{ id: 'c1', label: '当前 c1', min: 0.3, max: 0.9, step: 0.05, value: 0.6, digits: 2 }],
    compute: v => {
      const g = [], t = [], b = [];
      for (let c = 0.1; c <= 0.9001; c += 0.01) { g.push([c, 1 / (1 - c)]); t.push([c, c / (1 - c)]); b.push([c, 1]); }
      const a = 1 / (1 - v.c1);
      return {
        series: [
          { id: 'g', label: '增加 G：1/(1−c1)', labelAt: 'start', labelDy: -10, pts: g, info: { what: '政府购买本身就是对产品的需求，首轮全额进入 Z，之后经收入诱发消费放大。', formula: 'ΔY/ΔG = 1/(1−c1)', sign: '正，且 c1 越大越大。', assumption: '基准假设全部成立；不含挤出。', counter: '产能满负荷、央行加息抵消时远小于此（§9）。' } },
          { id: 't', label: '减税：c1/(1−c1)', labelAt: 'start', labelDy: -10, pts: t, info: { what: '减税先增加可支配收入，其中只有 c1 被花掉，其余 (1−c1) 首轮就被储蓄，所以首轮需求增量只有 c1·ΔT。', formula: 'ΔY/(−ΔT) = c1/(1−c1)', how: '= c1 × 支出乘数；比 G 乘数恰好少 1。', counter: '若居民视减税为暂时或预期未来加税（李嘉图等价），c1 实质更小（05.3）。' } },
          { id: 'b', label: '平衡预算 ΔG=ΔT：1', labelAt: 'end', labelDy: -10, pts: b, dashed: true, info: { what: '定额税下，G 与定额税 T 同时等量增加：支出乘数减去税收乘数，恒等于 1。', formula: '1/(1−c1) − c1/(1−c1) = 1', how: '与 c1 无关：税收乘数 −c1/(1−c1) 恰好抵掉了 G 乘数 1/(1−c1) 里除了「政府直接购买的那 1」之外的全部放大部分，只剩 G 本身的首轮需求。', counter: '前提是定额税（lump-sum）。若同时存在比例税 t1，等量增加 G 与定额税时乘数是 (1−c1)/(1−c1(1−t1)) < 1；进口、挤出存在时也不再等于 1。' } }],
        marks: [{ id: 'mg', label: `G：${f(a, 2)}`, x: v.c1, y: a, dy: -12, info: { what: '当前 c1 下政府购买乘数。', formula: `1/(1−${f(v.c1, 2)}) = ${f(a, 2)}`, example: 'c1=0.6：ΔG=40，ΔY=100（例 B）。' } }, { id: 'mt', label: `减税：${f(v.c1 * a, 2)}`, x: v.c1, y: v.c1 * a, dy: -14, info: { what: '当前 c1 下减税乘数（取绝对值）。', formula: `${f(v.c1, 2)}/(1−${f(v.c1, 2)}) = ${f(v.c1 * a, 2)}`, example: 'c1=0.6：ΔT=−40，ΔY=60（例 C）。' } }],
        readouts: [{ label: 'G 乘数', value: a, digits: 2 }, { label: '减税乘数', value: v.c1 * a, digits: 2 }, { label: '平衡预算乘数', value: a - v.c1 * a, digits: 2, tone: 'good' }],
        message: `G 乘数 − 减税乘数 = ${f(a - v.c1 * a, 2)}：这 1 就是「政府自己买」比「把钱留给居民」多出来的首轮需求。`
      };
    }
  };

  /* ---------- Chart: S–I and the paradox of saving ---------- */
  const siChart = {
    type: 'chart', title: '储蓄 = 投资：恒等式、均衡条件与节约悖论', w: 700, h: 500,
    question: '想多储蓄（c0 下降）后，均衡的储蓄水平会怎样？产出偏离均衡时，非计划存货和 S−I 缺口是什么关系？',
    x: { min: 0, max: 2000, label: '产出 / 收入 Y', digits: 0, ticks: 5 }, y: { min: -400, max: 700, label: '储蓄与投资（示意单位）', digits: 0, ticks: 5 },
    controls: [
      { id: 'c0', label: '自主消费 c0', min: 50, max: 300, step: 10, value: 150, help: '默认 150 < 基准 200：居民「想多存钱」（例 C，节约悖论 a）。' },
      { id: 'I', label: '投资 Ī（外生）', min: 50, max: 300, step: 10, value: 150 },
      { id: 'Y', label: '实际产出 Y', min: 200, max: 1700, step: 25, value: 1300 }],
    compute: v => {
      const p = { c0: v.c0, c1: BASE.c1, I: v.I, G: BASE.G, T: BASE.T }, p0 = { c0: BASE.c0, c1: BASE.c1, I: v.I, G: BASE.G, T: BASE.T };
      const S = Y => Y - p.c0 - p.c1 * (Y - p.T) - p.G;      // planned S_private + (T-G) = Y - C - G
      const S0 = Y => Y - p0.c0 - p0.c1 * (Y - p0.T) - p0.G;
      const Y1 = Ystar(p), Y0 = Ystar(p0), same = Math.abs(Y1 - Y0) < 1e-9;
      const Z = p.c0 + p.c1 * (v.Y - p.T) + p.I + p.G, inv = v.Y - Z, gap = S(v.Y) - v.I;
      const series = [
        { id: 's', label: same ? '计划储蓄 S+(T−G)（基准）' : '计划储蓄（当前）', labelAt: 'end', labelDy: 18, pts: [[0, S(0)], [2000, S(2000)]], info: { what: '计划的国民储蓄 = 私人储蓄 + 公共储蓄，随收入上升。斜率是 1−c1：多赚 1 单位收入，有 (1−c1) 不被花掉。', formula: 'S_私 + (T−G) = Y − C − G = −c0 + c1T − G + (1−c1)Y', sign: 'c0 下降使整条线上移（想多储蓄）。', assumption: '定额税，G、T 不随 Y 变；闭经济。', counter: '若投资随收入上升（加速器），Y 下降会压低 I，均衡储蓄随之下降。若 t1>0，全国储蓄 S_私+(T−G) 仍等于 Ī，但 Y 下降使 T−G 减少，私人储蓄 = Ī − (T−G) 反而上升（构成变，总量不变）。' } },
        { id: 'i', label: '计划投资 Ī', labelAt: 'start', labelDy: -10, pts: [[0, v.I], [2000, v.I]], info: { what: '投资在本课是外生常数，不随收入变化。它画成水平线，是「需求决定产出」模型中储蓄被迫去适应的目标。', formula: 'I = Ī', assumption: 'I 与利率、销量都无关（这是强简化，02.3、02.4 放松）。', counter: '现实中 I 对销量和利率敏感；那时储蓄意愿上升可能同时压低 I。' } }];
      if (!same) series.push({ id: 's0', label: '基准储蓄线', labelAt: 'start', labelDy: 18, pts: [[0, S0(0)], [2000, S0(2000)]], dashed: true, color: 'var(--muted, #8a93a6)', info: { what: 'c0=200（基准）时的计划储蓄线，用来对照 c0 下降后线上移了多少。', example: '基准均衡 Y*=1125，此处储蓄 = 投资 = 150。' } });
      const marks = [{ id: 'e1', label: `均衡 Y*=${f(Y1, 0)}`, x: Y1, y: v.I, dy: same ? -12 : 38, info: { what: '计划储蓄等于计划投资的点，与 Z=Y 的点是同一个点（E8 的事前形式）。', formula: `Y* = ${f(Y1, 1)}；S+(T−G) = Ī = ${f(v.I, 0)}`, how: '两条曲线相交，却是在不同的收入水平：c0 下降使交点沿水平的 I 线向左移，储蓄水平不变，产出变小。' } }];
      if (!same) marks.push({ id: 'e0', label: `基准 ${f(Y0, 0)}`, x: Y0, y: v.I, dy: -12, info: { what: '基准均衡点（c0=200）。与当前均衡在同一高度——节约悖论：均衡储蓄没变，变的是产出。', formula: `Y0* = (200+${v.I}+250−150)/0.4 = ${f(Y0, 1)}` } });
      return {
        series, marks, vlines: [{ x: v.Y, label: `实际 Y=${f(v.Y, 0)}` }],
        readouts: [{ label: '当前均衡 Y*', value: Y1, digits: 1 }, { label: '均衡处 S+(T−G)', value: v.I, digits: 0, tone: 'good', note: '= Ī，不随 c0 变' }, { label: '实际 Y 下的需求 Z', value: Z, digits: 1 }, { label: '非计划存货 Y − Z', value: inv, digits: 1, tone: Math.abs(inv) > 0.05 ? 'warn' : '', note: Math.abs(inv) <= 0.05 ? 'Y=Z：均衡，无非计划存货变动' : (inv > 0 ? 'Y>Z：存货被动积累（企业会减产）' : 'Y<Z：存货被动耗减（企业会增产）') }, { label: '计划 S+(T−G) − Ī', value: gap, digits: 1, note: '恒等于 Y − Z' }],
        message: `在实际产出 Y=${f(v.Y, 0)} 处：计划储蓄 − 计划投资 = ${f(gap, 1)} = Y − Z = ${f(inv, 1)}。事后投资（含非计划存货）= ${f(v.I + inv, 1)} = 储蓄，恒等式始终成立；只有当缺口为 0 时才是均衡。`
      };
    }
  };

  /* ---------- Chart: tax and imports variants ---------- */
  const extChart = {
    type: 'chart', title: '比例税与进口：Z 线变平，乘数变小', w: 700, h: 560,
    question: '加入比例税 t1 和进口 m1 后，Z 线的斜率变成多少？乘数和均衡产出各变多少，赤字如何变？',
    x: { min: 0, max: 2000, label: '产出 / 收入 Y', digits: 0, ticks: 5 }, y: { min: 0, max: 2000, label: '对本国产品的需求 Z', digits: 0, ticks: 5 },
    controls: [
      { id: 'c1', label: '边际消费倾向 c1', min: 0.4, max: 0.8, step: 0.05, value: 0.6, digits: 2 },
      { id: 't0', label: '定额税 t0', min: 0, max: 300, step: 10, value: 0, help: '默认 t0=0、t1=0.25 对应例 E；例 F 取 t0=250、t1=0、m1=0.2、X=100。' },
      { id: 't1', label: '比例税率 t1', min: 0, max: 0.4, step: 0.05, value: 0.25, digits: 2 },
      { id: 'm1', label: '边际进口倾向 m1', min: 0, max: 0.4, step: 0.05, value: 0, digits: 2 },
      { id: 'X', label: '出口 X（外生）', min: 0, max: 200, step: 10, value: 0 }],
    compute: v => {
      const c0 = BASE.c0, I = BASE.I, G = BASE.G;
      const Ai = c0 - v.c1 * v.t0 + I + G + v.X, sl = v.c1 * (1 - v.t1) - v.m1, den = 1 - sl, Y = Ai / den, al = 1 / den;
      const A0 = Astar(BASE), Y0 = Ystar(BASE);
      const xm = axMax(Math.max(Y, Y0)); extChart.x.max = xm; extChart.y.max = xm;
      const T = v.t0 + v.t1 * Y, IM = v.m1 * Y, NX = v.X - IM, C = c0 + v.c1 * (Y - T);
      const same = Math.abs(Y - Y0) < 1e-9 && Math.abs(sl - BASE.c1) < 1e-9;
      const dY = 40 * al, dT = v.t1 * dY, dDef = 40 - dT;
      const dR = -40 * al, dR0 = -40 / (1 - (v.c1 - v.m1)), neg = n => (n < 0 ? `(${f(n, 3)})` : f(n, 3));
      const series = [
        { id: 'z', label: 'Z（当前）', labelAt: 'start', labelDy: -10, pts: [[0, Ai], [xm, Ai + sl * xm]], info: { what: '含比例税和进口的需求线，斜率 = 回流到本国需求的份额 c1(1−t1) − m1。比基准更平，所以乘数更小。', formula: 'Z = [c0 − c1t0 + Ī + G + X] + [c1(1−t1) − m1]·Y', sign: 't1 上升、m1 上升都使斜率下降。', assumption: '进口品以本国产品计价，实际汇率固定=1，忽略外国反馈；T 的定额部分 t0 不随收入变化。', counter: '若进口主要是出口所需的中间品，X 也会随 Y 变，本课不建模（06.4）。' } },
        { id: 'd45', label: 'Y = Z（45°）', labelAt: 'end', labelDy: 16, pts: [[0, 0], [xm, xm]], dashed: true, info: { what: '均衡条件 Y=Z 的图形，与前图相同；两条线交点即均衡。', formula: 'Y = Z', counter: '斜率越接近 0，漏出越大，交点越靠近纵截距。' } }];
      if (!same) series.push({ id: 'z0', label: '基准 Z', labelAt: 'end', labelDy: (Ai + sl * xm) > (A0 + BASE.c1 * xm) ? 32 : -10, pts: [[0, A0], [xm, A0 + BASE.c1 * xm]], dashed: true, color: 'var(--muted, #8a93a6)', info: { what: '基准（定额税 T=250、无进口）的需求线，斜率 0.6，均衡 1125。' } });
      const marks = [{ id: 'eq', label: `Y*=${f(Y, 1)}`, x: Y, y: Y, dy: same ? -12 : (Y > Y0 ? -12 : 22), info: { what: '当前均衡产出。', formula: `Y* = ${f(Ai, 1)}/${f(den, 3)} = ${f(Y, 1)}`, how: '检验：Y=Z；国民储蓄恒等式：闭经济 I = S_私 + (T−G)，开放时 I + NX = S_私 + (T−G)。' } }];
      if (!same) marks.push({ id: 'eq0', label: `基准 ${f(Y0, 0)}`, x: Y0, y: Y0, dy: Y > Y0 ? 22 : -12, info: { what: '基准均衡点（例 A）。', formula: 'Y0* = 450/0.4 = 1125' } });
      return {
        series, marks,
        readouts: [{ label: '乘数 1/(1−c1(1−t1)+m1)', value: al, digits: 3, tone: al < 2.5 ? 'warn' : '' }, { label: '均衡产出 Y*', value: Y, digits: 1 }, { label: '税收 T', value: T, digits: 1 }, { label: '进口 IM', value: IM, digits: 1 }, { label: '净出口 NX', value: NX, digits: 1 }, { label: 'ΔG=40 的 ΔY', value: dY, digits: 1 }, { label: 'ΔG=40 的赤字增量', value: dDef, digits: 1, note: `税收自回收 ${f(dT, 1)}` }, { label: '衰退冲击 ΔA=−40 的 ΔY', value: dR, digits: 1, tone: 'warn', note: `同样的 c1、m1 但 t1=0：${f(dR0, 1)}；稳定器少跌 ${f(dR - dR0, 1)}` }, { label: '衰退中税收自动少收', value: -v.t1 * dR, digits: 1, note: '= t1 × |ΔY|，缓冲居民收入' }],
        message: `回流份额 c1(1−t1)−m1 = ${f(sl, 3)}。留存份额越小，每一轮丢掉的需求越多：乘数 = 1/(1−${neg(sl)}) = ${f(al, 3)}。C = ${f(C, 1)}。${sl < 0 ? '注意：回流份额为负，意味着 m1 大于税后消费 c1(1−t1)，Z 线向下倾斜；这里 m1 按总收入计、而画图只在消费里扣，是示意的局限。乘数 1/(1−k) 在数学上仍有定义（介于 0.5 与 1），模型并未失效。' : ''}`
      };
    }
  };

  /* ---------- Chart: Blanchard-Leigh arithmetic ---------- */
  const blChart = {
    type: 'chart', title: 'Blanchard–Leigh：回归系数如何读成「隐含乘数」', w: 700, h: 420,
    question: '回归系数 1.095 本身是不是乘数？它与「预测者当时假定的乘数」相加之后，才得到什么？',
    x: { min: 0, max: 1.4, label: '回归系数 |β|（论文中符号为负，此处取绝对值）', digits: 1, ticks: 7 }, y: { min: 0, max: 2.4, label: '推断的真实乘数 ≈ 系数 + 预测者假定乘数', digits: 1, ticks: 6 },
    controls: [{ id: 'ma', label: '预测者假定的乘数 m_a', min: 0, max: 1, step: 0.1, value: 0.5, digits: 1, help: '论文认为危机前预测者假定的乘数平均约 0.5（作者称之为 a reasonable case）。' }],
    bands: [{ x0: 0.7, x1: 1.0, label: '早期样本 0.7–1.0' }, { x0: 0.3, x1: 0.5, label: '较晚样本 0.3–0.5' }],
    compute: v => {
      const pts = []; for (let b = 0; b <= 1.4001; b += 0.05) pts.push([b, b + v.ma]);
      const m = 1.095 + v.ma;
      return {
        series: [{ id: 'imp', label: '推断乘数 = 系数 + m_a', labelAt: 'start', labelDy: -10, pts, info: { what: '若预测者在做预测时隐含乘数 m_a，真实乘数 m，则预测误差对计划紧缩的回归系数大致等于 m − m_a。反过来，m ≈ 系数 + m_a。这是一个推断，不是论文报告的点估计。', formula: 'm ≈ β + m_a', assumption: '预测误差只来自乘数低估；忽略金融压力、预测者其他误判、数据修订。', counter: '遗漏变量（银行—主权风险等）会使 β 同时包含非乘数因素，故不能当作因果识别。' } }],
        vlines: [{ x: 1.095, label: '基准 |β| 1.095' }],
        marks: [{ id: 'impl', label: `m_a=${f(v.ma, 1)} → ${f(m, 3)}`, x: 1.095, y: m, dy: 24, info: { what: '把基准系数 |β| = 1.095 与假定的 m_a 相加得到的推断乘数。m_a=0.5 时为 1.595，约 1.6。这是本页自己的算术推断：论文没有报告这个数，只说预测隐含乘数「低估约 1」、早期实际乘数「明显高于 1」。', formula: `1.095 + ${f(v.ma, 1)} = ${f(m, 3)}`, counter: '同一系数换一个 m_a，结论就变；这说明「隐含乘数」依赖对预测者的假设。' } }],
        readouts: [{ label: '系数 |β|（26 个欧洲经济体）', value: 1.095, digits: 3, note: '论文：β = −1.095，t = −4.294' }, { label: '推断乘数 β + m_a', value: m, digits: 3, tone: 'warn', note: '推断，非论文点估计' }],
        message: '带状区是论文报告的不同样本下的系数范围（|β|）：早期样本 0.7–1.0，较晚样本 0.3–0.5（显著性下降）。稳健性检验的系数约 0.8–1.3，见下表。'
      };
    }
  };


  /* ---------- Chart: US demand components in the 2007–09 recession (FRED, nominal) ---------- */
  // FRED series (BEA NIPA Table 1.1.5), billions of current dollars, SAAR, quarterly 2007Q4..2010Q4; downloaded 2026-12-05 (current vintage).
  const US = {"GDP":[14715.058,14706.538,14865.701,14898.999,14608.209,14430.902,14381.236,14448.882,14651.249,14764.61,14980.193,15141.607,15309.474],"PCEC":[9937.14,10004.445,10129.869,10159.078,9906.942,9814.969,9805.502,9939.406,10004.996,10101.822,10208.145,10300.754,10430.304],"GPDI":[2642.56,2563.701,2540.595,2498.242,2307.915,2014.878,1863.65,1841.416,1998.71,2038.161,2148.795,2236.495,2238.44],"GCE":[2865.057,2909.64,2971.642,3029.032,3021.826,3022.047,3070.452,3092.058,3120.796,3133.819,3165.768,3158.301,3164.317],"NETEXP":[-729.699,-771.248,-776.404,-787.354,-628.474,-420.992,-358.368,-423.998,-473.254,-509.192,-542.514,-553.943,-523.586]};
  const usChart = {
    type: 'chart', title: '美国 2007Q4 以来需求各项的变化（名义，十亿美元，年率）', w: 700, h: 460,
    question: '衰退里 GDP 的哪一个组成部分掉得最多、哪些在抵消？（只描述数据，不是乘数估计）',
    x: { min: 2007.75, max: 2011.6, label: '季度（刻度为该年第 1 季度）', ticks: 3, fmt: v => `${Math.floor(v + 1e-6)}Q${Math.round((v + 1e-6 - Math.floor(v + 1e-6)) * 4) + 1}` }, y: { min: -900, max: 700, label: '较 2007Q4 的变化（十亿美元，年率）', digits: 0, ticks: 8 },
    bands: [{ x0: 2007.75, x1: 2009.25, label: 'NBER 衰退（2007-12 至 2009-06）' }],
    series: [
      ['GDP', 'GDP', 'end', -9, '国内生产总值（FRED：GDP）。支出法下等于四项之和。', 'GDP = C + I + G + NX（E1）；各项变化相加等于 GDP 变化。'],
      ['PCEC', '消费 C', 'end', 9, '个人消费支出（FRED：PCEC）。', '2007Q4→2009Q2 下降 131.6，是 GDP 降幅的一小部分，但此后回升最大。'],
      ['GCE', '政府 G', 'end', -8, '政府消费支出与总投资（FRED：GCE）。', '2007Q4→2009Q2 上升 205.4，抵消了一部分私人需求的下降。'],
      ['NETEXP', '净出口 NX', 'end', 14, '净出口（FRED：NETEXP）；负值 = 贸易逆差。', '2007Q4→2009Q2 上升 371.3（逆差缩小）。本页没有取进出口分项，不对原因下结论。'],
      ['GPDI', '投资 I', 'end', 12, '私人国内总投资（FRED：GPDI），含存货变动。', '2007Q4→2009Q2 下降 778.9，是 GDP 降幅（333.8）的 2.3 倍：衰退里最不稳定的一项。']
    ].map(([k, label, at, dy, what, example]) => ({ id: k, label, labelAt: 'start', labelDy: 4, pts: US[k].map((val, i) => [2007.75 + i * 0.25, val - US[k][0]]).reverse(),
      info: { what, example, assumption: '名义值、季节调整年率、BEA 当前修订版本；每一季度的值减去 2007Q4 的值。', counter: '名义值含价格变动；这是描述性数据，不是乘数估计——同一时期还有金融危机、货币政策和价格变化。' } })),
    marks: [{ id: 'trough', label: '投资 −778.9', x: 2009.25, y: US.GPDI[6] - US.GPDI[0], dy: 22, info: { what: '2009Q2（衰退低点所在季度）：投资比 2007Q4 低 778.9 十亿美元（年率），GDP 低 333.8。', formula: '1863.650 − 2642.560 = −778.910；14381.236 − 14715.058 = −333.822', example: '各项变化：C −131.6，I −778.9，G +205.4，NX +371.3，合计 −333.8。', counter: '名义数据；起点 2007Q4 与终点 2009Q2 是按 NBER 衰退日期选的，换一个起止季度，数字会不同。' } }],
    caption: '来源：BEA NIPA 表 1.1.5，经 FRED 下载（序列 GDP、PCEC、GPDI、GCE、NETEXP；衰退日期来自 FRED USREC / NBER），访问 2026-12-05。名义、季节调整年率、十亿美元；BEA 会修订，这是下载当天的当前版本。'
  };

  /* ---------- Diagram: overview ---------- */
  const E = (id, from, to, kind, label, info, extra) => Object.assign({ id, from, to, kind, label, info }, extra || {});
  const overview = {
    type: 'diagram', title: '本课系统总图：需求决定产出，产出再决定需求', w: 820, h: 430,
    question: '一次自主支出的变动，如何经由「需求 → 产出 → 收入 → 消费」的闭环放大？哪些环节会让它变小、失效？（点方框可跳到对应章节）',
    nodes: [
      { id: 'pol', x: 100, y: 70, w: 150, label: '财政政策\nG、T', kind: 'policy', goto: 'policy', info: { what: '政府购买 G 与净税收 T：两个能直接改变自主支出的政策变量。', how: 'G 一对一进入 Z；T 先改变可支配收入，再经 c1 变成消费。', example: 'ΔG=40 → ΔY=100；ΔT=−40 → ΔY=60（示意）。', counter: '政府购买受产能与融资约束；转移支付计在 T 内，不计入 G。' } },
      { id: 'a', x: 330, y: 70, w: 150, label: '自主支出 A\nc0+Ī+G−c1T', kind: 'var', goto: 'cross', info: { what: '不依赖当期产出的那部分需求。它是 Z 线的纵截距，冲击的起点。', formula: 'A = c0 + Ī + G − c1T', how: '消费者信心（c0）、投资意愿（Ī）、政策（G、T）的变动都先变成 A 的变动。', counter: 'Ī 与 c0 在现实中同时反映利率、信贷与预期（02.3、02.4），本课当外生。' } },
      { id: 'z', x: 560, y: 70, w: 150, label: '需求 Z', kind: 'market', goto: 'parts', info: { what: '对本国产品的总需求：Z = C + Ī + G（闭经济）。企业看到的是订单。', formula: 'Z = C + I + G', counter: '开放时要减去进口：Z = C + I + G + X − IM（§7）。' } },
      { id: 'y', x: 560, y: 210, w: 150, label: '产出 = 收入 Y', kind: 'outcome', goto: 'cross', info: { what: '企业按订单增产；生产出的东西同时就是家庭的收入。产出、收入、生产三者在模型中是同一个量。', formula: 'Y = Z（均衡）', counter: '若产能已满，Y 无法随 Z 增加，价格会替代数量调整（03.2、03.4）。' } },
      { id: 'c', x: 330, y: 210, w: 150, label: '消费 C', kind: 'var', goto: 'parts', info: { what: '家庭对当期可支配收入的反应：C = c0 + c1(Y−T)。', formula: 'C = c0 + c1(Y − T)', how: '这是闭环里唯一的反馈支路，增益为 c1。', counter: '前瞻消费者（05.3）对暂时收入反应更弱。' } },
      { id: 'loop', x: 100, y: 210, w: 150, label: '乘数\n1/(1−c1)', kind: 'outcome', goto: 'dynamics', info: { what: '把闭环的无限轮回流加总：1 + c1 + c1² + … 的结果。', formula: 'α = 1/(1−c1)', how: '用代数（均衡）与逐轮（动态）两种叙述得到同一数字。', counter: '漏出越大、反馈增益越小，乘数越小。' } },
      { id: 'leak', x: 330, y: 340, w: 150, label: '漏出\n储蓄、税、进口', kind: 'var', goto: 'ext', info: { what: '收入增加中没有回流到本国需求的部分：储蓄 (1−c1)、比例税 c1t1、进口 m1。', formula: '乘数 = 1/(1−c1(1−t1)+m1)', how: '每多一种漏出，闭环每圈的回流份额就下降一截。', example: 'c1=0.6、m1=0.2 时乘数从 2.5 降到 1.67。' } },
      { id: 'si', x: 560, y: 340, w: 150, label: '储蓄 = 投资\n恒等式 / 均衡', kind: 'outcome', goto: 'saving', info: { what: '事后恒等式：I 恒等于私人加公共储蓄；事前均衡条件：计划储蓄等于计划投资。节约悖论就在这里发生。', formula: 'I ≡ S_私 + (T−G)', counter: '恒等式不说明因果；本课里是投资（需求）决定产出，产出再调整到储蓄等于投资。' } },
      { id: 'inv', x: 725, y: 140, w: 120, label: '非计划存货', kind: 'stock', goto: 'cross', info: { what: '产出与需求不一致时企业被动积累或消耗的存货，是调整信号。', how: 'Y>Z 积累，下期减产；Y<Z 耗尽，下期增产。', counter: '企业若误判需求，调整可能过冲或滞后。' } },
      { id: 'ev', x: 100, y: 340, w: 150, label: '实证与失效条件', kind: 'var', goto: 'evidence', info: { what: '乘数的大小不是常数：随状态、货币政策、开放度、债务而变。', how: '见 Blanchard–Leigh 的欧洲案例与文献摘要层面的读法。', counter: '多数条件是文献摘要层面的总结，具体数字有争议。' } }],
    edges: [
      E('p_a', 'pol', 'a', 'policy', 'ΔG, ΔT', { what: '财政动作进入自主支出。', how: 'G 一对一，T 以 −c1 的系数。', sign: 'G↑ 则 A↑；T↑ 则 A↓', example: 'ΔG=+40 使 A 增加 40。' }),
      E('a_z', 'a', 'z', 'causal', '平移 Z 线', { what: '自主支出变动使需求线整体平移。', sign: '+，一对一', counter: '如果价格立刻上升而数量不变，则没有「平移后的产出」可言。' }),
      E('z_y', 'z', 'y', 'real', '企业增产', { what: '订单增加后企业增产，产出追随需求。', horizon: '逐期：Y(t) = Z(t−1)', assumption: '价格固定，有闲置产能。', counter: '产能满负荷时无法增产。' }),
      E('y_c', 'y', 'c', 'money', '工资与利润', { what: '产出就是收入：企业付出工资利润，变成家庭可支配收入的基础。', formula: 'Y_D = Y − T', sign: '+', counter: '收入分配不同，c1 不同（低收入群体 c1 更高）。' }),
      E('c_z', 'c', 'z', 'feedback', '回流 c1', { what: '消费支出成为新的需求，回到 Z。这条反馈让初始冲击一轮又一轮放大。', formula: '增益 c1<1，几何级数收敛', sign: '正反馈，但收敛', counter: 'c1≥1（或含内生 I 使总增益≥1）则不收敛，模型失稳。' }, { bend: -22 }),
      E('c_loop', 'c', 'loop', 'identity', '加总各轮', { what: '把无穷多轮回流加总得到乘数。', formula: '1 + c1 + c1² + … = 1/(1−c1)', counter: '加总是数学恒等，不说明现实中经历几轮或多久。' }),
      E('y_inv', 'y', 'inv', 'causal', 'Y≠Z', { what: '产出不等于需求时，差额变成存货。', sign: 'Y>Z → 存货↑', horizon: '1–2 期', counter: '均衡时为 0。' }, { bend: 14 }),
      E('inv_z', 'inv', 'y', 'feedback', '调整产量', { what: '存货信号引导企业调整下期产量 Y：存货被动积累则减产，耗尽则增产，使 Y 回到 Z。', sign: '负反馈（稳定器）', assumption: '斜率 c1<1。', counter: '存货不改变需求 Z，只改变下期产量 Y；企业若按错误信号行动，可能过冲。' }, { bend: 14 }),
      E('c_leak', 'c', 'leak', 'money', '(1−c1)、t1、m1', { what: '收入的一部分在回到需求前被拿走。', how: '储蓄、税收、进口各占一份。', counter: '国民储蓄 S_私+(T−G) 在均衡时等于 Ī（见储蓄—投资一节；M2 的存货调整是另一回事）；税收若被用于支出则回到 G。' }, { dx: -14 }),
      E('leak_loop', 'leak', 'loop', 'causal', '削弱', { what: '漏出越多，每一圈留下的需求越少，乘数越小。', sign: '−', example: '比例税 t1=0.25 时乘数 1.82（例 E）。' }, { labelAt: 0.4 }),
      E('y_si', 'y', 'si', 'identity', 'I ≡ S', { what: '从 Y ≡ C+I+G 移项得到：投资等于私人与公共储蓄之和。', formula: 'I = (Y−T−C) + (T−G)', counter: '恒等式不是因果；均衡条件才是动态收敛的目标。' }),
      E('ev_loop', 'ev', 'loop', 'causal', '检验大小', { what: '实证文献检验乘数到底有多大、何时失效。', sign: '依状态而定', counter: '这条箭头表示「用数据检验」，不是因果；识别困难，估计范围宽。' })],
    caption: '示意系统图。绿色方框的点击可跳转到本课对应章节；实线箭头是因果或资金流，虚线是恒等式，红色是反馈。'
  };

  /* ---------- Diagram: flow loop with leakages ---------- */
  const loopDiagram = {
    type: 'diagram', title: '乘数环：支出 → 收入 → 消费，累计结果与三类漏出（终值）', w: 840, h: 410,
    question: '一单位自主支出冲击进入环路后，最终累计产出多少？漏出各拿走多少？为什么「流回的份额」决定乘数？',
    controls: [
      { id: 'c1', label: '边际消费倾向 c1', min: 0.3, max: 0.9, step: 0.05, value: 0.6, digits: 2 },
      { id: 't1', label: '比例税率 t1', min: 0, max: 0.4, step: 0.05, value: 0, digits: 2 },
      { id: 'm1', label: '边际进口倾向 m1', min: 0, max: 0.3, step: 0.05, value: 0, digits: 2 },
      { id: 'dA', label: '自主支出冲击 ΔA', min: 10, max: 100, step: 10, value: 40 }],
    nodes: [
      { id: 'g', x: 85, y: 90, w: 120, label: '冲击 ΔA', kind: 'shock', info: { what: '一次永久性的自主支出增加（如 ΔG 或 c0 上升），进入环路的起点。', formula: 'ΔA', example: '默认 ΔA=40，对应例 B。', counter: '若冲击来自减税，则 ΔA = −c1ΔT，起点更小。' } },
      { id: 'z', x: 300, y: 90, w: 150, label: '需求 Z', kind: 'market', info: { what: '企业面对的订单总量：冲击加上从消费回流的需求。', formula: 'ΔZ = ΔA + 回流', counter: '回流的是对本国产品的需求，进口部分流出。' } },
      { id: 'y', x: 520, y: 90, w: 150, label: '产出 = 收入 ΔY', kind: 'outcome', info: { what: '产出增加等于收入增加（均衡时，累计结果）。', formula: 'ΔY = ΔA/(1−k)', how: 'k 是每一圈回流份额：c1(1−t1) − m1。', counter: '这是累计终值；现实中到达终值需数轮。' } },
      { id: 'tax', x: 725, y: 190, w: 150, label: '税收 ΔT', kind: 'var', info: { what: '随收入上升的税，离开家庭的收入流。', formula: 'ΔT = t1·ΔY', sign: '+', counter: '税收若同时被用于增加支出，则不是真正漏出（那是 ΔG）。' } },
      { id: 'yd', x: 520, y: 290, w: 150, label: '可支配收入 ΔY_D', kind: 'var', info: { what: '税后收入，家庭实际可花或可存的部分。', formula: 'ΔY_D = (1−t1)ΔY', counter: '转移支付也在 T 里，经济下滑时 T 减少，ΔY_D 下降较少（自动稳定器）。' } },
      { id: 'sav', x: 745, y: 290, w: 140, label: '储蓄 ΔS', kind: 'var', info: { what: '没有花掉的可支配收入，是第一类漏出。', formula: 'ΔS = (1−c1)(1−t1)ΔY', how: '均衡时全国储蓄（私人加公共）等于投资，见储蓄—投资一节。', counter: '储蓄存入银行后可被借出用于投资，但本课 I 外生，不在图内。' } },
      { id: 'c', x: 300, y: 290, w: 150, label: '消费 ΔC', kind: 'var', info: { what: '家庭按边际消费倾向把可支配收入的增量花掉。', formula: 'ΔC = c1·ΔY_D', counter: '前瞻消费者对暂时冲击的 c1 更小。' } },
      { id: 'imp', x: 85, y: 290, w: 120, label: '进口 ΔIM', kind: 'var', info: { what: '收入增加后流向外国产品的部分，是第三类漏出（对本国产品的需求不再增加）。', formula: 'ΔIM = m1·ΔY', assumption: '实际汇率固定=1，进口以本国产品计价。', counter: '忽略他国收入上升后回头增加本国出口的反馈（06.4）。' } }],
    edges: [
      E('g_z', 'g', 'z', 'policy', 'ΔA', { what: '冲击首轮直接进入需求。', sign: '+，一对一', example: 'G 增加 40，则 Z 首轮增加 40。' }),
      E('z_y', 'z', 'y', 'real', '增产', { what: '企业按订单增产，累计 ΔY 等于累计 ΔZ（均衡）。', assumption: '价格固定，有闲置产能。', counter: '产能满负荷时 ΔY 为 0。' }),
      E('y_tax', 'y', 'tax', 'money', '税 t1', { what: '收入增加的一部分以比例税的形式被政府拿走。', formula: 't1·ΔY', sign: '漏出 1', counter: 't1=0（定额税）时这条边宽度为 0。' }),
      E('y_yd', 'y', 'yd', 'money', '税后', { what: '扣除税后留给家庭的收入。', formula: '(1−t1)ΔY', sign: '+' }),
      E('yd_sav', 'yd', 'sav', 'money', '存下', { what: '可支配收入增量中不消费的部分。', formula: '(1−c1)ΔY_D', sign: '漏出 2', counter: '储蓄的去向（投资、购买资产）不在本课展开。' }),
      E('yd_c', 'yd', 'c', 'causal', 'c1', { what: '消费函数的斜率：可支配收入增加 1，消费增加 c1。', formula: 'ΔC = c1·ΔY_D', sign: '+，c1<1', counter: '暂时性收入变动的 c1 可能小于永久性。' }),
      E('c_imp', 'c', 'imp', 'money', '进口 m1', { what: '消费支出中买外国产品的部分，直接流出本国需求。', formula: 'm1·ΔY（本课用 Y 的比例）', sign: '漏出 3', assumption: '图中画在消费环节只是为了直观；严格地说 IM 同样含在 I、G 中。', counter: '外国收入上升会通过出口回流本国，本课忽略。' }),
      E('c_z', 'c', 'z', 'feedback', '回流 k', { what: '消费中流回对本国产品的需求，扣掉进口。这一圈的回流份额是乘数的关键。', formula: 'k = c1(1−t1) − m1', sign: '正反馈，0≤k<1 时收敛', counter: 'k≥1 时不收敛。k<0（m1 大于税后消费 c1(1−t1)）时 1/(1−k) 在数学上仍有定义（介于 0.5 与 1），只是图里把进口画在消费环节会得到负的回流宽度：这是示意的局限，不是模型失效。' }, { bend: -18 })],
    compute: v => {
      const k = v.c1 * (1 - v.t1) - v.m1, mult = 1 / (1 - k), dY = v.dA * mult;
      const tax = v.t1 * dY, yd = (1 - v.t1) * dY, sav = (1 - v.c1) * yd, cons = v.c1 * yd, imp = v.m1 * dY, ret = cons - imp;
      const w = x => 1.5 + 9 * Math.max(0, x) / Math.max(dY, 1);
      return {
        readouts: [{ label: '每圈回流份额 k', value: k, digits: 3 }, { label: '乘数 1/(1−k)', value: mult, digits: 3, tone: 'good' }, { label: '累计 ΔY', value: dY, digits: 1 }, { label: '检验 ΔA + k·ΔY', value: v.dA + k * dY, digits: 1, note: '应等于累计 ΔY' }],
        nodes: { g: { sub: `首轮 ${f(v.dA, 0)}` }, z: { sub: `累计 ΔZ = ${f(dY, 1)}` }, y: { sub: `累计 ${f(dY, 1)}`, tone: 'good' }, tax: { sub: `${f(tax, 1)}` }, yd: { sub: `${f(yd, 1)}` }, sav: { sub: `${f(sav, 1)}` }, c: { sub: `${f(cons, 1)}` }, imp: { sub: `${f(imp, 1)}` } },
        edges: { g_z: { width: w(v.dA), label: `ΔA ${f(v.dA, 0)}` }, z_y: { width: w(dY), label: `增产 ${f(dY, 0)}` }, y_tax: { width: w(tax), label: `税 ${f(tax, 1)}`, active: v.t1 > 0 }, y_yd: { width: w(yd), label: `税后 ${f(yd, 0)}` }, yd_sav: { width: w(sav), label: `存 ${f(sav, 1)}` }, yd_c: { width: w(cons), label: `c1 → ${f(cons, 0)}` }, c_imp: { width: w(imp), label: `进口 ${f(imp, 1)}`, active: v.m1 > 0 }, c_z: { width: w(ret), label: `回流 ${f(ret, 1)}` } },
        message: k < 0 ? '回流份额 k 为负：m1 超过税后消费 c1(1−t1)。乘数 1/(1−k) 仍有定义（介于 0.5 与 1），但图中把进口画在消费环节，会出现负的「回流」，只是示意的局限；降低 m1 可回到常规画法。' : `累计 ΔY = ${f(dY, 1)} = ΔA ${f(v.dA, 0)} + 回流 ${f(ret, 1)}；税 ${f(tax, 1)}、储蓄 ${f(sav, 1)}、进口 ${f(imp, 1)} 是三类漏出。k 越小，环路越短、乘数越小。`
      };
    },
    caption: '图中所有数字都是均衡终值（所有轮次加总），不是某一轮的数。逐轮的数字见上一张「逐轮调整」图，以及凯恩斯交叉图里的阶梯。进口按 m1·ΔY 计，画在消费环节只是为了直观显示「流回本国需求的份额」。'
  };

  const GO = [['02.2', '放松「利率外生」'], ['02.3', '放松「I 为常数」：I 随利率变，乘数被利率反应削弱'], ['02.4', '放松「无信贷约束、c0 与 Ī 外生」'], ['02.5', '放松「无风险溢价变化」'], ['03.1', '闲置产能的另一面是失业'], ['03.2', '放松「价格固定」'], ['03.3', '供给瓶颈（需求增加无法转为实际产出）'], ['03.4', '价格、产出缺口与利率一起决定'], ['04.1', '长期里储蓄促进增长（节约悖论的另一面）'], ['05.3', '放松「消费只看当期收入」；李嘉图等价'], ['06.3', '放松「实际汇率固定」'], ['06.4', '进口漏出与外国反馈'], ['07.2', '赤字与债务的代价']];

  Atlas.register({
    gloss: {
    "R1": ["Relationship R1 (lesson 02.1)","关系 R1","本课关系总表 R1：Y → Z（经 C）"],
    "R2": ["Relationship R2 (lesson 02.1)","关系 R2","本课关系总表 R2：T → C"],
    "R3": ["Relationship R3 (lesson 02.1)","关系 R3","本课关系总表 R3：G → Z"],
    "R4": ["Relationship R4 (lesson 02.1)","关系 R4","本课关系总表 R4：Z → Y（生产响应）"],
    "R5": ["Relationship R5 (lesson 02.1)","关系 R5","本课关系总表 R5：Y → Z → Y（乘数环）"],
    "R6": ["Relationship R6 (lesson 02.1)","关系 R6","本课关系总表 R6：G↑ → Y↑"],
    "R7": ["Relationship R7 (lesson 02.1)","关系 R7","本课关系总表 R7：T↓ → Y↑"],
    "R8": ["Relationship R8 (lesson 02.1)","关系 R8","本课关系总表 R8：c0↓ → Y↓"],
    "R9": ["Relationship R9 (lesson 02.1)","关系 R9","本课关系总表 R9：Y → T（比例税）"],
    "R10": ["Relationship R10 (lesson 02.1)","关系 R10","本课关系总表 R10：Y → IM"],
    "R11": ["Relationship R11 (lesson 02.1)","关系 R11","本课关系总表 R11：IM → Z（净漏出）"],
    "R12": ["Relationship R12 (lesson 02.1)","关系 R12","本课关系总表 R12：储蓄 ↔ 投资（事后）"],
    "R13": ["Relationship R13 (lesson 02.1)","关系 R13","本课关系总表 R13：非计划存货 → 下期 Y"],
    "R14": ["Relationship R14 (lesson 02.1)","关系 R14","本课关系总表 R14：利率 → I（本课切断）"],
    "R15": ["Relationship R15 (lesson 02.1)","关系 R15","本课关系总表 R15：产出缺口 → 价格（本课切断）"],
    "E1": ["Equation E1 (lesson 02.1)","方程 E1","本课方程 E1：支出法国民收入恒等式"],
    "E2": ["Equation E2 (lesson 02.1)","方程 E2","本课方程 E2：对本国产品的需求"],
    "E3": ["Equation E3 (lesson 02.1)","方程 E3","本课方程 E3：消费函数与储蓄函数"],
    "E4": ["Equation E4 (lesson 02.1)","方程 E4","本课方程 E4：均衡条件"],
    "E5": ["Equation E5 (lesson 02.1)","方程 E5","本课方程 E5：从均衡条件解出 Y*"],
    "E6": ["Equation E6 (lesson 02.1)","方程 E6","本课方程 E6：乘数（对 A 的各分量求导）"],
    "E7": ["Equation E7 (lesson 02.1)","方程 E7","本课方程 E7：动态调整（行为假设）"],
    "E8": ["Equation E8 (lesson 02.1)","方程 E8","本课方程 E8：从支出恒等式得到储蓄—投资（闭经济）"],
    "E9": ["Equation E9 (lesson 02.1)","方程 E9","本课方程 E9：比例税"],
    "E10": ["Equation E10 (lesson 02.1)","方程 E10","本课方程 E10：进口漏出"],
    "M1": ["Mechanism M1 (lesson 02.1)","机制 M1","本课机制 M1：需求冲击与乘数（正反馈环）"],
    "M2": ["Mechanism M2 (lesson 02.1)","机制 M2","本课机制 M2：非计划存货调整（稳定机制）"],
    "M3": ["Mechanism M3 (lesson 02.1)","机制 M3","本课机制 M3：财政政策"],
    "M4": ["Mechanism M4 (lesson 02.1)","机制 M4","本课机制 M4：节约悖论"],
    "M5": ["Mechanism M5 (lesson 02.1)","机制 M5","本课机制 M5：开放经济漏出（进口使乘数下降）"],
    "M6": ["Mechanism M6 (lesson 02.1)","机制 M6","本课机制 M6：自动稳定器"],
    "IM": ["Imports","进口（本课记号 IM）","本国居民购买的外国商品与服务；开放经济下对本国产品的需求 Z = C + I + G + X − IM"],
    "A0": ["Baseline autonomous spending A0","基准自主支出（本课记号 A0）","滑块未变动时的自主支出，用于与调整后的值比较"],
    "Y0": ["Baseline equilibrium output Y0","基准均衡产出（本课记号 Y0）","滑块未变动时的均衡产出，逐轮调整从它出发"],
    "III": ["Section III (Roman numeral)","第 III 节（罗马数字 3）","引用论文的章节编号，不是缩写"]
    },
    id: '02.1',
    summary: '短期里「需求决定产出」：把对本国产品的需求、消费函数和均衡条件放在一起，推出乘数，并检验它在税、进口、储蓄偏好变化和真实数据（美国需求构成、欧洲紧缩时的预测误差）面前还剩多少。',
    objectives: [
      '区分 GDP 的支出构成与「对本国产品的需求」Z，并说出 G、T、转移支付的口径差别',
      '写出 C = c0 + c1(Y−T)，区分 c0、边际消费倾向 c1 和平均消费倾向',
      '用代数与 Z–45° 图求均衡 Y = Z，推出 1/(1−c1)、−c1/(1−c1)、平衡预算乘数 1',
      '解释逐轮动态 Y(t) = Z(t−1)，以及它与代数解是同一均衡的两种叙述',
      '区分「储蓄 = 投资」的事后恒等式与事前均衡条件，并限定节约悖论',
      '算出比例税、进口漏出下的新乘数，说出自动稳定器的作用与代价',
      '读懂美国需求各项的真实量级，以及 2007–09 年衰退里各项如何分担冲击（名义数据，不是乘数证据）',
      '列出全部假设及它们在哪一课被放松，说出乘数何时失效，读懂 Blanchard–Leigh 的欧洲证据'],
    prerequisites: ['01.1', '01.3'],
    blanchard: 'Blanchard《Macroeconomics》第 8 版讲授的主题范围：商品市场（据出版社目录为第 3 章；节号、节标题未验证，此处不写）',
    sections: [
      /* ===================== 1 overview ===================== */
      { id: 'overview', title: '一张图看懂：需求、产出与乘数闭环', lead: '短期里，企业按订单生产；产出就是收入；收入又变成下一轮的订单。这个闭环让每一次需求冲击被放大，同时被储蓄、税和进口漏掉一部分。',
        blocks: [
          { type: 'text', paragraphs: ['先看总图。**实线**是因果或资金流，**虚线**是核算恒等式，**红色回路**是反馈。每个方框和箭头点开都有自己的解释，方框可以跳到后面的章节。', '本课所有数字（c1=0.6、G=250 等）都是**示意**参数，目的是把代数和图对齐；只有第 2 节的美国支出构成数据与最后一节的 Blanchard–Leigh 数字是经验数据。'] },
          overview,
          { type: 'table', title: '读这一课的四个层次（先分清再往下走）', head: ['层次', '本课里的例子', '成立条件', '能否被数据反驳'], rows: [
            ['核算恒等式', 'Y ≡ C+I+G+NX；Z ≡ C+I+G；I ≡ S_私+(T−G)（事后）', '任何时候都成立', '不能（它是定义）'],
            ['行为假设', 'C = c0+c1(Y−T)；I 外生；T = t0+t1Y；IM = m1Y；Y(t) = Z(t−1)', '只在假设成立时', '可以（c1 可估计）'],
            ['均衡条件', 'Y = Z（计划需求 = 产出）；计划储蓄 = 计划投资', '调整完成后', '依赖模型'],
            ['经验证据', '美国支出构成（FRED/BEA）；Blanchard–Leigh 系数 1.095；乘数文献范围', '具体样本与识别方法', '本身是估计，有争议']],
            note: '这张表是后面所有方程的「标签」。每个方程块的色标就是这四类之一。' },
          { type: 'table', title: '方程索引 E1–E10', head: ['编号', '内容', '类别', '所在章节'], rows: [
            ['E1', 'Y ≡ C+I+G+NX', '恒等式', '2 构成'], ['E2', 'Z ≡ C+I+G（开放：+X−IM）', '定义', '2 构成'], ['E3', 'C = c0+c1(Y−T)', '行为假设', '2 构成'],
            ['E4', 'Y = Z', '均衡条件', '3 凯恩斯交叉'], ['E5', 'Y* = [1/(1−c1)](c0+Ī+G−c1T)', '推导结果', '3 凯恩斯交叉'], ['E6', '乘数与税收乘数、平衡预算乘数', '推导结果', '3、5'],
            ['E7', 'Y(t) = Z(t−1) 与 ΔY(t) 公式', '行为假设+推导', '4 动态'], ['E8', 'I = S_私+(T−G)', '恒等式 / 均衡条件', '6 储蓄—投资'], ['E9', '比例税下的 Y* 与乘数', '行为假设+推导', '7 扩展'], ['E10', '进口下的 Y* 与乘数', '行为假设+推导', '7 扩展']] }
        ] },

      /* ===================== 2 parts ===================== */
      { id: 'parts', title: '需求的构成与消费函数', lead: '企业面对的是对「本国产品」的需求 Z。它由消费、投资、政府购买组成，而其中消费随当期收入变动，这是整个乘数故事的唯一内生环节。',
        blocks: [
          { type: 'text', paragraphs: ['国内生产总值的支出法恒等式总成立（E1）。「需求 Z」则是为分析而下的定义（E2）：闭经济里 Z 就是 C+I+G。**在均衡之外，Y 和 Z 可以不相等**，差额进入存货。', '行为的核心是消费函数（E3）：家庭按当期可支配收入 Y_D = Y − T 决定消费。除此之外，本课把投资 Ī 和政府购买 G 当成外生常数，把利率、价格都当成不变。'] },
          { type: 'equation', kind: 'identity', title: 'E1  支出法国民收入恒等式', lines: ['Y ≡ C + I + G + NX'], symbols: [{ sym: 'Y', meaning: '实际 GDP = 产出 = 收入（本课三者同一）', unit: '流量，年率' }, { sym: 'C', meaning: '消费（含购买的进口品）', unit: '流量' }, { sym: 'I', meaning: '私人固定资本形成 + 存货变动（含非计划存货）', unit: '流量' }, { sym: 'G', meaning: '政府购买（不含转移支付与利息）', unit: '流量' }, { sym: 'NX', meaning: '净出口 = X − IM，闭经济为 0', unit: '流量' }], note: '事后核算恒等式，任何时候成立；不描述因果。' },
          { type: 'equation', kind: 'definition', title: 'E2  对本国产品的需求', lines: ['Z ≡ C + I + G           （闭经济）', 'Z ≡ C + I + G + X − IM   （开放）'], symbols: [{ sym: 'Z', meaning: '对本国生产的产品的总需求', unit: '流量' }, { sym: 'IM', meaning: '进口，以本国产品计价单位', unit: '流量' }], note: '开放时 C、I、G 中买外国货的部分要扣掉，才是「对本国产品」的需求。' },
          { type: 'equation', kind: 'behavior', title: 'E3  消费函数与储蓄函数', lines: ['C = c0 + c1·(Y − T)       c0 ≥ 0，0 < c1 < 1', 'S ≡ Y − T − C = −c0 + (1 − c1)·(Y − T)'], symbols: [{ sym: 'c0', meaning: '自主消费：可支配收入为零时的消费（财富、信贷、预期的综合）', unit: '与 C 同' }, { sym: 'c1', meaning: '边际消费倾向', unit: '无量纲' }, { sym: 'Y−T', meaning: '可支配收入 Y_D', unit: '流量' }, { sym: 'S', meaning: '私人储蓄（由恒等式导出）', unit: '流量' }], note: '假设：线性、只依赖当期可支配收入、c0 与 c1 为常数；不区分暂时与永久收入变化。' },
          consChart,
          { type: 'callout', tone: 'pitfall', title: '常见误解：G 与转移支付、c1 与平均倾向', paragraphs: ['政府购买 G 是对产品的购买，**直接**计入 Z；转移支付在净税收 T 里，要先变成家庭收入，再经 c1 才进入需求，所以首轮就有 (1−c1) 被存下。', '边际消费倾向 c1 是曲线的斜率；平均消费倾向 C/Y_D 是原点连线的斜率。c0>0 时后者大于前者，不能互换。'] },
          { type: 'text', paragraphs: ['**真实数据：美国的 Z 由什么组成？** 下面用 BEA 国民收入与产品账户（NIPA）表 1.1.5，经 FRED 下载（2026-12-05）。全部是**名义**美元（含价格变动）、季节调整、**年率**，单位十亿美元；BEA 会修订，数字是下载当天的当前版本。'] },
          { type: 'table', title: '表 A：美国 GDP 的支出构成，2024 年（四个季度年率的平均；名义）', head: ['项目（FRED 序列）', '十亿美元', '占 GDP'], rows: [
            ['个人消费支出 C（PCEC）', '19822.5', '67.5%'], ['私人国内总投资 I（GPDI，含存货变动）', '5306.1', '18.1%'], ['政府消费支出与总投资 G（GCE）', '5133.9', '17.5%'], ['净出口 NX（NETEXP）', '−881.5', '−3.0%'], ['合计 = GDP（GDP）', '29381.0', '100%']],
            note: '核对：2025Q4 的 21268.873 + 5596.325 + 5409.276 − 811.952 = 31462.522，GDP 为 31462.523（差 0.001，四舍五入）。各项占比四舍五入后相加为 100.1%。C 含购买的进口品；G 含政府投资，不含转移支付。2025Q4 之后 FRED 还有更新的季度，此处不用，以便与下表同一修订版本。来源：FRED（BEA NIPA 表 1.1.5），访问 2026-12-05。' },
          usChart,
          { type: 'table', title: '表 B：2007Q4 → 2009Q2 各项的变化（名义，十亿美元，年率）', head: ['项目', '2007Q4', '2009Q2', '变化'], rows: [
            ['GDP', '14715.1', '14381.2', '−333.8'], ['消费 C', '9937.1', '9805.5', '−131.6'], ['投资 I', '2642.6', '1863.7', '−778.9'], ['政府 G', '2865.1', '3070.5', '+205.4'], ['净出口 NX', '−729.7', '−358.4', '+371.3']],
            note: '核对：−131.6 − 778.9 + 205.4 + 371.3 = −333.8。起止季度对应 NBER 衰退（2007 年 12 月高点至 2009 年 6 月低点，FRED USREC）。来源同上。' },
          { type: 'callout', tone: 'data', title: '这些数据说明什么，不说明什么', paragraphs: ['说明：需求各项的量级不同（2024 年 C 约占三分之二），变动幅度也不同——在这次衰退里，投资掉得最多（−778.9，是 GDP 降幅 −333.8 的 2.3 倍），消费小幅下降，政府与净出口为正，部分抵消。对应本课的模型：冲击往往先落在自主支出（Ī、c0）上，再被乘数放大或被漏出缓冲。', '不说明：乘数的大小。这是名义值，含价格变动；同一时期有金融危机、货币政策与财政政策同时变化，也没有区分进口与出口。不能把「GDP 变动 ÷ 某一项变动」当成乘数。'] },
          { type: 'details', summary: '展开：本课用到的 22 个概念（词汇表）', blocks: [
            { type: 'table', head: ['术语', 'English', '定义', '类型', '性质'], rows: [
              ['国内生产总值', 'GDP, Y', '一定时期内生产的最终产品与服务的市场价值；本课用实际 GDP，产出 = 收入 = 生产', '流量', '恒等式'],
              ['消费', 'Consumption, C', '居民对产品与服务的购买支出', '流量', '定义；行为由消费函数给出'],
              ['投资', 'Investment, I', '私人固定资本形成加存货变动；不含购买金融资产；本课当常数 Ī', '流量', '定义；「外生」是行为假设'],
              ['政府购买', 'Government spending, G', '政府对产品与服务的购买；不含转移支付与利息', '流量', '定义；本课为政策变量'],
              ['净税收', 'Taxes net of transfers, T', '税收减对居民的转移支付；先设定额，后扩展为 t0+t1Y', '流量', '政策'],
              ['可支配收入', 'Disposable income, Y_D', 'Y − T，家庭可花或可存的收入', '流量', '恒等式'],
              ['对本国产品的需求', 'Demand for domestic goods, Z', '闭：C+I+G；开：C+I+G+X−IM', '流量', '定义'],
              ['净出口', 'Net exports, NX', 'X − IM', '流量', '恒等式'],
              ['自主消费', 'Autonomous consumption, c0', '消费函数截距', '流量', '行为参数'],
              ['边际消费倾向', 'MPC, c1', '可支配收入每增 1 的消费增量；0<c1<1', '比率', '行为参数'],
              ['平均消费倾向', 'APC, C/Y_D', 'c0>0 时大于 c1', '比率', '恒等式'],
              ['储蓄', 'Saving', '私人 S=Y−T−C；公共 T−G；国民 = 两者之和', '流量', '恒等式'],
              ['自主支出', 'Autonomous spending, A', 'c0+Ī+G−c1T，不依赖 Y 的部分', '流量', '由代入得到'],
              ['均衡产出', 'Equilibrium output, Y*', '使 Y=Z 的产出', '流量', '均衡条件'],
              ['乘数', 'Multiplier, α', '自主支出单位变动引起的均衡产出变动；基准 1/(1−c1)', '比率', '由行为假设+均衡推出'],
              ['边际进口倾向', 'Marginal propensity to import, m1', '收入每增 1 的进口增量', '比率', '行为参数'],
              ['比例税率', 'Tax rate, t1', 'T=t0+t1Y 的边际税率', '比率', '政策'],
              ['非计划存货变动', 'Unintended inventory change', '产出与需求不符时被动积累或消耗的存货', '流量', '恒等式（信号）'],
              ['自动稳定器', 'Automatic stabilizer', '税收和转移随 Y 自动变化，缓冲需求冲击；表现为 t1>0 使乘数变小', '—', '机制'],
              ['平衡预算乘数', 'Balanced-budget multiplier', 'ΔG=ΔT 时的 ΔY/ΔG；定额税（lump-sum）下为 1', '比率', '推出'],
              ['节约悖论', 'Paradox of saving', '居民想多储蓄（c0 或 c1 下降）使产出下降，均衡时全国储蓄 S_私+(T−G) 仍 = Ī；仅在需求约束、I 外生、定额税、短期下成立', '—', '推出（有限定）'],
              ['漏出', 'Leakage', '收入增加中不回流到本国产品需求的部分：储蓄、税、进口', '—', '机制']] }] }
        ] },

      /* ===================== 3 cross ===================== */
      { id: 'cross', title: '均衡产出：凯恩斯交叉与代数解', lead: '企业生产多少取决于订单；订单取决于收入；收入就是产出。均衡点是产出恰好等于需求的那个 Y。',
        blocks: [
          { type: 'text', paragraphs: ['先用图看：Z 线的纵截距是自主支出 A，斜率是 c1（<1，所以比 45° 线平）。两条线交点即 Y = Z。**拖动 c0、I、G、T**，Z 线平行移动；**拖动 c1**，Z 线转动。读数里对照「冲击 × 乘数 = 均衡产出的变动」。'] },
          crossChart,
          { type: 'equation', kind: 'equilibrium', title: 'E4  均衡条件', lines: ['Y = Z'], note: '生产等于计划需求，没有非计划存货变动。这不是恒等式：Y 与 Z 在均衡外可以不同。' },
          { type: 'derivation', title: 'E5  从均衡条件解出 Y*', assumptions: ['闭经济；Ī、G 外生；T 定额；价格固定、有闲置产能；0<c1<1'],
            steps: [
              { expr: 'Y = C + Ī + G', why: 'E4 与 E2' },
              { expr: 'Y = c0 + c1(Y − T) + Ī + G', why: '代入消费函数 E3' },
              { expr: 'Y − c1·Y = c0 − c1·T + Ī + G', why: '把含 Y 的项移到左边' },
              { expr: '(1 − c1)·Y = A，其中 A = c0 + Ī + G − c1·T', why: '提取 Y，右边定义为自主支出 A' },
              { expr: 'Y* = [1/(1 − c1)] · A = α · A', why: '两边同除 (1−c1)，α = 1/(1−c1) 就是乘数' }],
            result: '均衡产出等于自主支出乘以乘数。有效域：0<c1<1，Y*>0，且 Y* 不超过潜在产出（否则需求约束假设失效）。' },
          { type: 'equation', kind: 'result', title: 'E6  乘数（对 A 的各分量求导）', lines: ['∂Y*/∂G = ∂Y*/∂Ī = ∂Y*/∂c0 = 1 / (1 − c1)', '∂Y*/∂T = − c1 / (1 − c1)', '1/(1 − c1) = 1 + c1 + c1² + …   （c1<1 时收敛）', '平衡预算（定额税 T，lump-sum）：ΔG=ΔT=Δ → ΔY = Δ·[1/(1−c1) − c1/(1−c1)] = Δ'], symbols: [{ sym: 'α', meaning: '支出乘数 1/(1−c1)', unit: '比率' }, { sym: '−c1/(1−c1)', meaning: '税收乘数（符号为负：T↑则 Y↓）', unit: '比率' }], note: '几何级数写法是下一节逐轮故事的来源：每一项是一轮回流。' },
          { type: 'table', title: '数值例 A 与 D（示意；c0=200，c1=0.6，Ī=150，G=250，T=250）', head: ['步骤', '计算', '结果'], rows: [
            ['自主支出', '200 + 150 + 250 − 0.6×250', 'A = 450'], ['乘数', '1/(1−0.6)', 'α = 2.5'], ['均衡产出', '450 × 2.5', 'Y* = 1125'],
            ['检验：可支配收入、消费', 'Y_D = 1125−250 = 875；C = 200 + 0.6×875', 'C = 725'], ['检验：需求', 'Z = 725 + 150 + 250', 'Z = 1125 = Y ✓'],
            ['私人 / 公共储蓄', '1125−250−725；250−250', '150；0，合计 150 = Ī ✓'],
            ['例 D：目标产出 1200', 'ΔG = (1−c1)(Y^T−Y*) = 0.4×75', 'ΔG = 30 → Y = 1125 + 2.5×30 = 1200 ✓']] },
          { type: 'details', summary: '展开：为什么交点是稳定的？（M2 非计划存货调整）', blocks: [
            { type: 'text', paragraphs: ['若 Y 在均衡右侧：Z<Y，卖不掉的产品变成**非计划存货**，企业下期减产，Y 向交点收缩；若 Y 在左侧：Z>Y，存货被动耗尽，企业增产。收敛的条件是 Z 线的斜率 c1<1：每一次调整只修正部分缺口，缺口会越缩越小。', '若 c1≥1，则 Z 线不比 45° 线平；调整放大缺口而非缩小，交点不稳定或不存在。内生投资（如随收入上升）会提高 Z 线的总斜率，是这种风险的来源。'] }] },
          { type: 'callout', tone: 'counter', title: '反例与边界：产能约束', paragraphs: ['Y* 超过潜在产出时，企业无法增产。额外需求只会抬高价格，或者让央行加息、挤出私人需求；此时「ΔY = 乘数 × ΔA」不成立（价格与通胀见 03.2；价格、产出缺口与政策利率一起决定见 03.4；闲置产能的另一面是失业，见 03.1）。'] }
        ] },

      /* ===================== 4 dynamics ===================== */
      { id: 'dynamics', title: '乘数的两种叙述：逐轮故事与闭环', lead: '代数解告诉你终点；逐轮故事告诉你路径。它们是同一个均衡的两个角度，但「轮」只是示意，不是现实中的月份。',
        blocks: [
          { type: 'text', paragraphs: ['设企业按上一期的需求安排本期产量：Y(t) = Z(t−1)（一个关于生产滞后的**行为假设**，是示意性的设定，不是校准）。把消费函数代入，得到一阶差分方程，每轮的偏差缩小为上一轮的 c1 倍。'] },
          { type: 'equation', kind: 'behavior', title: 'E7  动态调整（行为假设）', lines: ['Y(t) = Z(t−1) = A + c1·Y(t−1)', 'Y(t) − Y* = c1^t · (Y(0) − Y*)', 'ΔY(t) = ΔG · (1 − c1^(t+1)) / (1 − c1)       （G 在 t = −1 一次性永久上调 ΔG，从旧均衡出发）'], symbols: [{ sym: 't', meaning: '轮次，由生产响应的滞后决定', unit: '示意，不可当作校准' }, { sym: 'c1^t', meaning: '第 t 轮后剩余缺口占初始缺口的比例', unit: '无量纲' }], note: '收敛条件 |c1|<1。时间下标约定：因为 Y(t) = Z(t−1)，要让第 0 轮产出增量 ΔY(0) 等于 ΔG，必须让 G 在 t = −1 就上调（ΔZ(−1) = ΔG）；若改为 G 在 t = 0 上调，则所有轮次整体后移一期，第一次产出变动出现在 t = 1，数字序列不变。' },
          { type: 'derivation', title: '累计增量公式', assumptions: ['从旧均衡出发；ΔG 在 t = −1 一次性永久上调（使 ΔZ(−1) = ΔG），故首轮 t=0 的增量 ΔY(0) = ΔG；其他不变'],
            steps: [{ expr: 'ΔY(t) = ΔG + c1·ΔY(t−1)', why: '本轮产出 = 新增需求 ΔG + 上一轮新增收入中流回需求的部分' }, { expr: 'ΔY(t) = ΔG·(1 + c1 + c1² + … + c1^t)', why: '递归展开' }, { expr: '1 + c1 + … + c1^t = (1 − c1^(t+1))/(1 − c1)', why: '有限几何级数' }, { expr: 'ΔY(t) → ΔG/(1 − c1)    （t→∞，c1<1）', why: '与均衡解 E6 一致' }],
            result: '例 B（c1=0.6，ΔG=40）：累计 40、64、78.4、87.04、92.22，趋近 100。每轮新增 40、24、14.4、8.64、…（公比 0.6）。' },
          dynChart,
          loopDiagram,
          { type: 'callout', tone: 'counter', title: '边界与误解：乘数不是瞬时的，也不是免费的', paragraphs: ['「轮」是逻辑步骤，实际到达终点需要多久，本课没有可验证的数字；财政政策自身还有实施时滞（未量化）。', '乘数大不等于政府「免费」增加产出：它依赖闲置产能、价格固定、利率不变；赤字与债务代价在 07.2。', '反方向同样成立：A 下降则收缩螺旋，使用同一乘数。'] },
          { type: 'details', summary: '展开：M1 乘数反馈环的因果链', blocks: [{ type: 'text', paragraphs: ['1. 自主支出 A 增加（G↑、c0↑ 或 Ī↑）→ Z↑。', '2. 企业发现订单增加或存货下降，增产（需要有闲置产能、价格固定）→ Y↑。', '3. Y↑ 即家庭收入↑ → Y_D↑ → C↑（系数 c1）→ Z↑。', '4. 回到第 2 步；每圈增量乘以 c1<1，几何级数收敛到 ΔA/(1−c1)。', '反向：A 下降引发收缩螺旋。c1 接近 1 时反馈慢而大；漏出大时快而小。'] }] }
        ] },

      /* ===================== 5 policy ===================== */
      { id: 'policy', title: '财政政策：增加支出、减税与平衡预算', lead: '同样 1 单位的预算变动，对产出的效果取决于它第一轮是否全部进入需求。',
        blocks: [
          polChart,
          { type: 'text', paragraphs: ['**增加 G**：首轮就是需求的一部分（作用 1），然后收入带动消费。**减税**：家庭先收到钱，只有 c1 被花掉，余下 (1−c1) 首轮漏出，所以乘数少 1。**平衡预算**：同时等量增加 G 和定额税 T（lump-sum，不随收入变），G 乘数减去税收乘数恒为 1：税收乘数抵掉了 G 乘数里除「政府直接购买的那 1」之外的全部放大部分。', '**政策目标**：若要把产出从 Y* 推到目标 Y^T，需要 ΔG = (1−c1)(Y^T − Y*)；这里 (1−c1) 恰好是乘数的倒数。'] },
          { type: 'table', title: '数值例 B 与 C（示意；基准 Y*=1125）', head: ['政策', '计算', '新均衡 Y*', '核对'], rows: [
            ['B：ΔG = +40', 'ΔY = 40×2.5 = 100', '1225', 'Y_D=975；C=785；Z=785+150+290=1225 ✓；公共储蓄 −40，私人 190，合计 150 ✓'],
            ['C：ΔT = −40（减税）', 'ΔY = 0.6×40/0.4 = 60', '1185', 'Y_D=975；C=785；Z=785+150+250=1185 ✓'],
            ['平衡预算（定额税）ΔG=ΔT=+40', '100 − 60 = 40', '1165', '乘数 1']],
            note: '减税 60 / G 100 = 0.6 = c1：减税乘数是支出乘数的 c1 倍。' },
          { type: 'callout', tone: 'identity', title: '恒等式 ≠ 因果：赤字与储蓄', paragraphs: ['G↑ 使公共储蓄 T−G 下降（赤字扩大），但同时产出上升，私人储蓄 Y−T−C 也上升。例 B 中公共储蓄 −40、私人储蓄 190，合计仍 = Ī = 150：赤字扩大与私人储蓄上升同时发生，是恒等式在起作用，而不是「赤字创造了储蓄」。'] },
          { type: 'details', summary: '展开：M3 财政政策的因果链与反例', blocks: [{ type: 'text', paragraphs: ['G↑（购买产品）→ Z↑（首轮 1）→ Y↑ → C↑。T↓ → Y_D↑ → C 只增 c1 倍 → 乘数更小。定额税下赤字上升与 ΔG 一对一。紧缩（G↓ 或 T↑）则通过同一乘数缩小产出。', '例外：产能满负荷、央行加息抵消、前瞻消费者视减税为暂时（李嘉图等价，05.3）、高债务国风险溢价上升（07.2）、开放经济中的进口漏出（§7）。'] }] }
        ] },

      /* ===================== 6 saving ===================== */
      { id: 'saving', title: '储蓄 = 投资：恒等式、均衡条件与节约悖论', lead: '「储蓄等于投资」有两种读法：事后永远成立的恒等式，和事前决定均衡的条件。节约悖论正好发生在两者之间。',
        blocks: [
          { type: 'derivation', title: 'E8  从支出恒等式得到储蓄—投资（闭经济）', assumptions: ['闭经济；I 含非计划存货'],
            steps: [{ expr: 'I ≡ Y − C − G', why: 'E1 移项' }, { expr: 'I ≡ (Y − T − C) + (T − G)', why: '加减 T' }, { expr: 'I ≡ S_私 + S_公', why: '私人储蓄 = 可支配收入 − 消费；公共储蓄 = T − G' }, { expr: '开放：I + NX ≡ S_私 + (T − G)', why: '把净出口放回左边；国民储蓄 = I + NX' }],
            result: '作为事后恒等式总成立；作为事前条件「计划投资 = 计划储蓄」等价于 Y = Z。' },
          { type: 'equation', kind: 'identity', title: 'E8  两种读法', lines: ['事后（恒等式）：I ≡ S_私 + (T − G)    I 含非计划存货', '事前（均衡条件）：计划 Ī = 计划 S_私 + (T − G)  ⇔  Y = Z', '偏离均衡时：Y − Z = 计划储蓄 − 计划投资 = 非计划存货变动'], note: '恒等式告诉你会计上必须平；均衡条件告诉你产出会往哪里调整。' },
          siChart,
          { type: 'text', paragraphs: ['**读图**：计划储蓄线随收入上升，计划投资 Ī 是水平线。交点是均衡。**把实际产出滑块拉到均衡右侧**：计划储蓄 > 计划投资，缺口等于 Y − Z，也就是企业被迫积累的非计划存货；事后含存货的投资恰好等于储蓄，恒等式没被违反。', '**节约悖论**：把 c0 滑块从 200 往下拉，储蓄线上移，均衡点沿水平的 I 线向左移：均衡储蓄**不变**（仍 = Ī），变的是产出。想多存钱，结果只是收入少了。'] },
          { type: 'table', title: '数值例 C：节约悖论（示意；其他条件同基准）', head: ['情形', '变化', '新 Y*', '消费 C', '私人储蓄', '核对'], rows: [
            ['基准', '—', '1125', '725', '150', '= Ī'],
            ['(a) c0：200 → 150', 'A = 150+150+250−150 = 400', '1000（ΔY = −125）', '600', '150（不变）', 'Z = 600+150+250 = 1000 ✓'],
            ['(b) c1：0.6 → 0.5（c0=200）', 'A = 475', '950（ΔY = −175）', '550', '150（不变）', 'Z = 550+150+250 = 950 ✓']] },
          { type: 'callout', tone: 'counter', title: '限定：节约悖论什么时候成立、什么时候不成立', paragraphs: ['成立需要：需求约束（价格固定、有闲置产能）、利率不变（I 不随储蓄上升而增加）、短期。', '若 I 对收入敏感（I = b0 + b1·Y，加速器，本课未建模），Y 下降会压低 I，均衡储蓄**下降**；若 t1>0，全国储蓄仍等于 Ī，但 Y 下降使 T−G 减少，私人储蓄 = Ī − (T−G) 反而上升：总量不变，构成改变。', '长期来看，储蓄积累资本，促进增长（04.1）；利率下降也会刺激投资（02.3）；产能约束下（03.4）结论不同。节约悖论不说明「储蓄有害」。'] },
          { type: 'callout', tone: 'pitfall', title: '常见误解：「储蓄等于投资，所以储蓄决定投资」', paragraphs: ['恒等式不说明因果方向。本课模型里，投资（需求）决定产出，产出调整到使储蓄等于投资；储蓄增加只会使产出下降，不会自动带来更多投资。长期（04.1）因果方向可以倒转。'] },
          { type: 'details', summary: '展开：M2、M4 因果链', blocks: [{ type: 'text', paragraphs: ['M4：居民想多储蓄（c0↓ 或 c1↓）→ 首轮 C↓ → Z↓ → Y↓ → Y_D↓ → C 再↓（乘数放大）。均衡处 S_私 + (T−G) = Ī；I 外生、T−G 定额时 S_私 不变。', 'M2：Y>Z → 存货非计划积累 → 企业减产；Y<Z → 存货耗尽 → 增产。条件 c1<1。'] }] }
        ] },

      /* ===================== 7 ext ===================== */
      { id: 'ext', title: '扩展：比例税（自动稳定器）与进口漏出', lead: '每多一种「收入增加但需求不增加」的漏出，Z 线就更平，乘数就更小。',
        blocks: [
          { type: 'derivation', title: 'E9  比例税', assumptions: ['T = t0 + t1·Y，0≤t1<1；其余同基准（行为/政策假设）'],
            steps: [{ expr: 'Y = c0 + c1(Y − t0 − t1Y) + Ī + G', why: '代入 T' }, { expr: 'Y·[1 − c1(1 − t1)] = c0 − c1t0 + Ī + G', why: '整理，Y 的系数变成 1−c1(1−t1)' }, { expr: 'Y* = [c0 − c1t0 + Ī + G] / [1 − c1(1 − t1)]', why: '解出' }, { expr: 'α_t = 1 / [1 − c1(1 − t1)] < 1/(1 − c1)   （t1>0）', why: '每增 1 单位收入，税拿走 t1，只剩 (1−t1) 进入可支配收入' }, { expr: 'Δ赤字 = ΔG − t1·ΔY = ΔG·[1 − t1·α_t]', why: 'ΔG 引起的赤字增量被税基扩大部分回收' }],
            result: '例 E：t1=0.25，t0=0 → α_t=1/0.55=1.818，Y*=600/0.55≈1090.9；ΔG=+40 时 ΔY=72.7，ΔT=18.2，赤字只增 21.8。' },
          { type: 'derivation', title: 'E10  进口漏出', assumptions: ['IM = m1·Y；X 外生；实际汇率固定=1；T 定额；忽略外国反馈；进口品以本国产品计价'],
            steps: [{ expr: 'Y = c0 + c1(Y − T) + Ī + G + X − m1·Y', why: 'E2 开放形式，代入 E3 与 IM' }, { expr: 'Y·[1 − c1 + m1] = c0 − c1T + Ī + G + X', why: '整理' }, { expr: 'Y* = [c0 − c1T + Ī + G + X] / [1 − c1 + m1]', why: '解出' }, { expr: 'α_open = 1/(1 − c1 + m1)；含比例税：α = 1/[1 − c1(1 − t1) + m1]', why: '两种漏出叠加' }, { expr: '1 − α⁻¹ = c1(1 − t1) − m1', why: '回流份额的读法：每圈留在本国需求里的比例' }],
            result: '例 F：c1=0.6，m1=0.2，X=100，T=250 → α=1.667，Y*=550/0.6≈916.7，IM=183.3，NX=−83.3；再叠加 t1=0.25 → 回流份额 0.45−0.20=0.25，乘数 1/0.75=1.333。' },
          extChart,
          { type: 'table', title: '数值例 E、F 与乘数比较（示意）', head: ['情形', '回流份额', '乘数', '均衡产出', '核对'], rows: [
            ['基准：无税率、无进口', '0.6', '2.5', '1125', '例 A'],
            ['E：t1=0.25，t0=0', '0.45', '1.818', '1090.9', 'T=272.7；Y_D=818.2；C=690.9；Z=690.9+150+250 ✓'],
            ['F：m1=0.2，X=100，T=250', '0.40', '1.667', '916.7', 'C=600；Z=600+150+250+100−183.3 ✓'],
            ['F+：再加 t1=0.25', '0.25', '1.333', '—', '1/(1−0.45+0.2) = 1/0.75']] },
          { type: 'callout', tone: 'note', title: 'M6 自动稳定器：双向，也有代价', paragraphs: ['衰退时：Y↓ → T↓（t1）→ Y_D 下降较少 → C 下降较少，冲击被缓冲；代价是衰退里赤字自动扩大。繁荣时税收自动增加，抑制过热。', '衰退方向的例子（c1=0.6，m1=0，示意）：A 下降 40，t1=0 时 ΔY = −40×2.5 = −100；t1=0.25 时 ΔY = −40×1.818 = −72.7，同时税收自动少收 0.25×72.7 = 18.2。上面的扩展图读数「衰退冲击 ΔA=−40」可以拖动 t1 亲自看。', '紧缩的反面：同一乘数缩小产出，同时税基缩小，赤字下降不及预期：ΔG(1 − t1α_t) < ΔG。'] },
          { type: 'callout', tone: 'counter', title: 'M5 与局限：开放经济漏出', paragraphs: ['Y↑ → IM↑ → 一部分需求流向外国产品，不再成为本国收入的下一轮，乘数下降。外需 X↑ 与本国 G↑ 的乘数相同：1/(1−c1+m1)。', '局限：m1 用的是进口占总收入比，实际上进口同样含在 C、I、G 中；汇率变动、关税、供应链会使进口偏离规则；本国进口是他国出口，他国收入上升会回头增加本国 X（外国反馈，本课忽略，06.4）。'] }
        ] },

      /* ===================== 8 evidence ===================== */
      { id: 'evidence', title: '真实数据：乘数到底多大？', lead: '模型里的乘数是 1/(1−c1)。现实里没有单一的乘数：它依赖识别方法、时期和政策环境。',
        blocks: [
          { type: 'text', paragraphs: ['本节只用一份经核对原文的数据（Blanchard 与 Leigh 2013），其余文献仅在**摘要层面**转述；摘要层面的数字和结论未读全文，请当作线索，不是定论。'] },
          { type: 'table', title: 'Blanchard–Leigh（2013）：已核对的数据', head: ['项目', '内容'], rows: [
            ['来源', 'O. Blanchard, D. Leigh, “Growth Forecast Errors and Fiscal Multipliers”, IMF Working Paper WP/13/1（2013 年 1 月）；NBER WP 18779；AER Papers & Proceedings 103(3), 2013, 117–120'],
            ['样本', '26 个欧洲经济体（27 个欧盟成员国加冰岛、挪威、瑞士，因缺 4 国 2010 年 4 月预测而去除），以 IMF 2010 年春季 WEO 预测为基准'],
            ['因变量', '2010–11 年实际 GDP 增长相对于该预测的误差（百分点）'],
            ['自变量', '该预测中 2010–11 年计划财政紧缩：结构性财政余额变化占潜在 GDP 的百分比（正数 = 紧缩）'],
            ['基准结果', '论文中 β = −1.095（t = −4.294），样本数 26。负号的意思是：计划紧缩越大，增长越低于预测。本页其余地方取绝对值 |β| = 1.095：计划紧缩每多 1 个百分点 GDP，产出比预测低约 1 个百分点'],
            ['其他样本', '较早的预测样本，系数通常在 0.7–1.0；较晚的预测样本，系数通常在 0.3–0.5，且显著性下降（论文说这「可能部分反映」预测者的学习，也「可能部分反映」乘数变小；不是定论）'],
            ['稳健性检验', '剔除 IMF 项目国、剔除德国与希腊、稳健回归、分位数回归、Cook 距离法：|β| 约在 0.8–1.3 之间（0.776–1.279，逐项见下表）。论文自己的概括：「多数接近 1，且通常高于 0.7」'],
            ['论文对乘数的表述', '预测隐含的乘数「平均低估约 1」；实际乘数在危机早期「明显高于 1」（substantially above 1）。论文没有给出一个单一的实际乘数点估计'],
            ['论文的假定', '危机前预测者隐含的乘数平均约 0.5（论文称之为 a reasonable case：IMF 对 21 个发达经济体 1970–2007 与 15 个发达经济体 1979–2009 的估计均值约 0.5）'],
            ['本页的推断（不是论文点估计）', '系数 ≈ 真实乘数 − 预测者假定乘数，故 |β| + m_a = 1.095 + 0.5 = 1.595 ≈ 1.6（若直接用论文概括的「低估约 1」，则约 1.5）。这是本页自己的算术推断，论文没有报告这个数，也没有把它写成点估计']],
            note: '来源：https://www.nber.org/papers/w18779 ；IMF 页面 https://www.imf.org/en/publications/wp/issues/2016/12/31/growth-forecast-errors-and-fiscal-multipliers-40200 。访问日期 2026-12-05。注意：WEO 预测与结构性余额都会被修订。' },
          { type: 'table', title: 'Blanchard–Leigh：基准与稳健性检验（论文 Table 1 与第 III 节；已对照 NBER 全文）', head: ['样本 / 方法', '|β|（论文中为负）', 't 统计量（论文中为负）', '样本数 N'], rows: [
            ['基准：26 个欧洲经济体', '1.095', '4.294', '26'],
            ['剔除德国与希腊（两个最大的紧缩计划）', '0.776', '2.249', '24'],
            ['剔除 5 个 IMF 项目国（希腊、冰岛、爱尔兰、葡萄牙、罗马尼亚）', '0.812', '2.890', '21'],
            ['剔除 4 个新兴经济体（保加利亚、匈牙利、波兰、罗马尼亚）', '0.992', '3.568', '22'],
            ['稳健回归（robust regression）', '1.279', '6.989', '26'],
            ['分位数回归（quantile regression）', '1.088', '4.533', '26'],
            ['Cook 距离法（剔除 Cook 距离 > 4/N 的观测）', '0.921', '4.244', '21']],
            note: '来源：NBER WP 18779 全文（访问 2026-12-05）。论文中所有 β 与 t 均为负号，这里为便于比较取绝对值。样本数取自论文 Table 1。论文自己的概括：「多数接近 1，且通常高于 0.7」。' },
          blChart,
          { type: 'callout', tone: 'data', title: '这个数意味着什么，不意味着什么', paragraphs: ['意味着：计划紧缩更多的国家，2010–11 年增长比 IMF 当时的预测低得更多。论文自己的结论是：预测隐含的乘数「平均低估约 1」，实际乘数在危机早期「明显高于 1」。若再采用论文的假定（预测者约 0.5），本页的算术推断是约 1.6（1.095 + 0.5；直接按「低估约 1」则约 1.5）。这是推断，论文并没有报告这个点估计。', '不意味着：它是乘数的因果识别估计。这是预测误差回归，不是外生财政冲击的识别：紧缩计划可能与金融压力、银行—主权风险相关，预测者在其他变量上的误差、数据修订也进入误差项。稳健性检验（剔除 IMF 项目国、剔除德国与希腊、稳健回归、分位数回归、Cook 距离法）得到的 |β| 约在 0.8–1.3 之间；论文自己的概括是「多数接近 1，且通常高于 0.7」。'] },
          { type: 'table', title: '文献范围（仅摘要层面，原文未读；标注以保证你知道证据强度）', head: ['研究', '摘要层面的结论', '读时要注意'], rows: [
            ['Ramey (2019), JEP 33(2): 89–114；NBER WP 25531', '平均支出乘数大多在 0.6–1；税收乘数 −2 到 −3；某些情形下可落在此范围之外', '税收乘数符号与归一化口径需读原文；「某些情形」的具体清单未核'],
            ['Auerbach & Gorodnichenko (2012), AEJ: Policy 4(2)', '衰退期的支出乘数显著大于扩张期（状态依赖）', '具体数值未核；状态依赖是否稳健有争议，更新证据未检索'],
            ['Ilzetzki, Mendoza & Végh (2013), JME 60(2)', '44 国季度数据，政府消费冲击的产出效应：发达国家大于发展中国家；固定（预先设定）汇率下较大，浮动汇率下为零；开放经济小于封闭经济；高债务国为负（NBER 版与发表版摘要措辞一致：negative）', '仅读摘要；「负」的识别方式和样本细节需读原文'],
            ['Nakamura & Steinsson (2014), AER 104(3)', '用美国各州军事采购，估计开放经济「相对」乘数约 1.5', '相对乘数 ≠ 国家乘数：差分掉了货币与税收政策反应'],
            ['Chodorow-Reich (2019), AEJ: Policy 11(2)', '基于 ARRA 的横截面（区域）乘数，偏好点估计约 1.8', '区域乘数；推到全国需要理论条件；原文受限，数字仅为摘要层面']],
            note: '本页不引用：IMF 2012 年 10 月 WEO 专栏的乘数区间、CBO 对 ARRA 的乘数、Hall (2009) 的具体数值、ECB 对 B–L 的回应——这些均未能核实原文。' },
          { type: 'callout', tone: 'note', title: '保守的读法', paragraphs: ['没有单一的乘数。平均值大多低于 2（Ramey 摘要：常在 0.6–1）；在衰退、零利率下限、货币政策不抵消、固定汇率、封闭经济等条件下可能更大，可超过 1；在高债务、浮动汇率、开放度高、接近产能约束时较小。「衰退乘数更大」是有证据但存在争议的说法。'] }
        ] },

      /* ===================== 9 limits ===================== */
      { id: 'limits', title: '假设清单、失效条件与模型解释不了的事', lead: '乘数是「推出来的」，所以每一条假设都对应一种让它变小或失效的现实。',
        blocks: [
          { type: 'table', title: '假设清单：作用与放松于哪一课', head: ['假设', '作用', '放松于'], rows: [
            ['价格固定，总供给完全弹性', '需求决定产出，Y 能随 Z 变动', '03.2、03.4'],
            ['有闲置产能（Y < 潜在产出）', '增产可行', '03.1（闲置 = 失业）、03.4'],
            ['利率外生 / 不影响 I', 'I 为常数，乘数最大', '02.2、02.3（IS-LM）'],
            ['消费只取决于当期可支配收入', '线性函数，无前瞻', '05.3'],
            ['定额税（基准）', '简化', '本课 E9'],
            ['闭经济（基准）', '简化', '本课 E10；06.4'],
            ['实际汇率固定、忽略外国反馈', 'E10 成立', '06.3、06.4'],
            ['无信贷约束、无风险溢价变化', 'c0、I 不变', '02.4、02.5'],
            ['生产滞后一期（动态）', 'E7 成立', '本课的示意设定'],
            ['无政府债务约束', 'G 无限可扩', '07.2']] },
          { type: 'table', title: '乘数何时失效或不同', head: ['条件', '为什么乘数变小或失效', '在哪一课展开'], rows: [
            ['1 产能约束 / 充分就业', 'Y 不能再增，需求溢出为价格上升', '03.2、03.4'],
            ['2 央行抵消（加息）', '利率上升使 I 下降（挤出）；零利率下限时央行不抵消，乘数较大', '02.3、03.4'],
            ['3 前瞻消费者、李嘉图等价', '对暂时减税或赤字融资的支出，C 几乎不动', '05.3'],
            ['4 高政府债务 / 主权风险溢价', '财政扩张抬高风险溢价，抵消效果', '02.4、07.2'],
            ['5 开放经济', '进口漏出；浮动汇率与资本流动下汇率升值挤出净出口', '06.4'],
            ['6 财政实施时滞', '支出落地慢，政策时滞（未量化）', '—'],
            ['7 流动性约束、低收入群体 c1 高', '向他们转移的乘数较大（理论推断，量级未验证）', '—'],
            ['8 供给瓶颈', '需求增加无法转为实际产出（理论推断）', '03.3']] },
          { type: 'table', title: '常见误区与反例', head: ['误区 / 反例', '正确的读法'], rows: [
            ['乘数是常数 2.5', '2.5 是示意参数；乘数由 c1、t1、m1 与货币反应共同决定'],
            ['乘数总是大于 1', '含税与进口时可小于 1（例 F 为 1.67、F+ 为 1.33，漏出更大则可低于 1）；Ramey 摘要范围也在 1 以下'],
            ['乘数意味着政府免费增加产出', '依赖闲置产能、价格固定、利率不变；债务代价在 07.2'],
            ['「储蓄 = 投资」说明储蓄决定投资', '恒等式，不说明因果；本课里投资决定产出，产出调整到使储蓄等于投资；长期（04.1）因果可倒转'],
            ['节约悖论说明储蓄有害', '仅在需求约束、利率固定、短期'],
            ['G 与转移支付相同', '转移计在 T 内，经 c1 才进入需求，首轮漏出 (1−c1)'],
            ['乘数是瞬时的', '动态故事显示需要数轮；实际时长未验证']] },
          { type: 'custom', render: (w, H) => {
            H.h('h4', null, '后续课程去向（点击跳转到那一课）', w);
            const box = H.h('div', 'links', null, w);
            GO.forEach(([id, why]) => { const t = (window.ATLAS_CURRICULUM || []).find(c => c.id === id); const b = H.h('button', null, id + ' ' + (t ? t.title : '') + ' — ' + why, box); b.type = 'button'; b.onclick = () => { location.hash = '#/' + id; }; });
          } },
          { type: 'callout', tone: 'note', title: '本模型解释不了的事', paragraphs: ['价格与通胀、利率与金融条件、预期、供给冲击、长期增长、汇率与资本流动、债务可持续性、银行与信贷约束，以及分配（不同收入群体的 c1 不同）。这些是后续课程的主题，本课先把「需求决定产出」讲透。'] }
        ] },

      /* ===================== 10 map ===================== */
      { id: 'map', title: '关系与机制总表（R1–R15，M1–M6）', lead: '把本课用到的每一条有方向的关系列在一起，标出它的类型、符号和反例，方便你回头检索。',
        blocks: [
          { type: 'table', title: '关系表', head: ['#', '从 → 到', '类型', '符号', '假设 / 例外'], rows: [
            ['R1', 'Y → Z（经 C）', '行为', '+，斜率 c1<1', '当期收入决定消费；前瞻消费者反应弱（05.3）；流动性约束者 c1 更高'],
            ['R2', 'T → C', '行为', '−，系数 −c1', '定额税；李嘉图等价时 C 不动（05.3）'],
            ['R3', 'G → Z', '定义（恒等式）', '+，一对一', 'G 挤出私人需求时净效应 <1'],
            ['R4', 'Z → Y（生产响应）', '均衡 / 调整', '+', '价格固定、有闲置产能；产能满时转为价格调整（03.2、03.4）'],
            ['R5', 'Y → Z → Y（乘数环）', '反馈', '正反馈，增益 c1<1 收敛', 'c1≥1 或内生 I 使总增益≥1 则不收敛'],
            ['R6', 'G↑ → Y↑', '政策', '+，ΔG/(1−c1)', '见 §9 失效条件'],
            ['R7', 'T↓ → Y↑', '政策', '+，c1ΔT/(1−c1)，小于 G 乘数', '首轮有 (1−c1) 被储蓄'],
            ['R8', 'c0↓ → Y↓', '行为冲击', '+', '长期储蓄促增长（04.1）；利率下降刺激 I（02.3）'],
            ['R9', 'Y → T（比例税）', '政策规则 / 反馈', '+，t1', '自动稳定器'],
            ['R10', 'Y → IM', '行为', '+，m1', '汇率、供应链、关税使进口偏离此规则'],
            ['R11', 'IM → Z（净漏出）', '恒等式', '−', '若进口品是出口的中间品，X 同时受影响（本课不建模）'],
            ['R12', '储蓄 ↔ 投资（事后）', '恒等式', 'I = S_私+(T−G)', '开放：I+NX = S_私+(T−G)'],
            ['R13', '非计划存货 → 下期 Y', '反馈 / 调整', 'Z<Y 则存货积累、下期减产', '企业可能误判需求'],
            ['R14', '利率 → I（本课切断）', '行为（02.3 处理）', '−', '本课 r 外生、I 常数：乘数大的主要隐含前提'],
            ['R15', '产出缺口 → 价格（本课切断）', '行为（03.2、03.4 处理）', '缺口为正则价格上升', '本课价格固定']] },
          { type: 'table', title: '机制索引', head: ['编号', '机制', '核心环节', '所在章节'], rows: [
            ['M1', '需求冲击与乘数（正反馈环）', 'A↑ → Z↑ → Y↑ → Y_D↑ → C↑ → Z↑', '4 动态'],
            ['M2', '非计划存货调整（稳定机制）', 'Y>Z → 存货↑ → 减产', '3、6'],
            ['M3', '财政政策', 'G↑ 首轮全额；T↓ 首轮漏出 (1−c1)', '5 政策'],
            ['M4', '节约悖论', 'c0↓ → C↓ → Y↓；均衡储蓄不变', '6 储蓄'],
            ['M5', '开放经济漏出', 'Y↑ → IM↑ → 乘数↓', '7 扩展'],
            ['M6', '自动稳定器', 'Y↓ → T↓ → C 降得少', '7 扩展']] }
        ] }
    ],
    quiz: [
      { type: '计算', q: '设 c0=100，c1=0.75，Ī=200，G=300，T=300（示意）。求均衡产出 Y*。', answer: 1500, tol: 0.5, section: 'cross', why: 'A = 100+200+300−0.75×300 = 375；乘数 1/0.25 = 4；Y* = 1500。检验：Y_D=1200，C=1000，Z=1500；私人储蓄 200 = Ī。' },
      { type: '计算', q: '接上题：G 增加 50（定额税不变）。均衡产出增加多少？', answer: 200, tol: 0.5, section: 'policy', why: 'ΔY = 4×50 = 200，Y=1700；C = 100+0.75×1400 = 1150；赤字 50；私人储蓄 250，250−50=200=Ī ✓。' },
      { type: '计算', q: '接 1：若用减税而不是增支实现同样的 ΔY=200，需要把 T 减少多少（填正数）？', answer: 66.67, tol: 0.1, section: 'policy', why: '减税乘数 c1/(1−c1) = 3，ΔT = 200/3 = 66.67。减税比等额支出乘数小 1，需要的政策规模更大。' },
      { type: '情景', q: '企业悲观，Ī 下降 60（c1=0.6）。均衡产出变化多少？', answer: -150, tol: 0.5, section: 'cross', why: 'ΔY = 60×(−1)×2.5 = −150。政府要完全抵消只需 ΔG=+60，因为 G 与 I 的乘数相同。' },
      { type: '计算（比例税）', q: 'c1=0.8，t1=0.25，m1=0。乘数是多少？', answer: 2.5, tol: 0.01, section: 'ext', why: '1/(1−0.8×0.75) = 1/0.4 = 2.5；无税时为 5，自动稳定器使乘数减半。' },
      { type: '计算（开放）', q: 'c1=0.7，t1=0。若 m1 升至 0.5，乘数是多少？', answer: 1.25, tol: 0.01, section: 'ext', why: '1/(1−0.7+0.5) = 1/0.8 = 1.25；m1=0.3 时为 1.667。漏出越大乘数越小。' },
      { type: '概念', q: '「事后 I ≡ S 恒成立，所以居民多储蓄必然带来更多投资。」下列哪个判断正确？', options: ['正确：储蓄是投资的资金来源，所以必然增加', '错误：这是恒等式，不说明因果；本模型中 I 外生，多储蓄使 Y 下降，使均衡储蓄回到 I；若 I 对 Y 敏感，储蓄甚至会下降', '正确，因为事前均衡也要求储蓄等于投资', '错误，因为恒等式在开放经济里不成立'], answer: 1, section: 'saving', why: 'E8 作为事后恒等式总成立，不说明谁决定谁。均衡要求 S_私+(T−G) = Ī；T、G、Ī 不变则 S_私 = Ī 不变，Y 下降是使储蓄被拉回的方式。若 I = b0+b1Y，则均衡储蓄会随 Y 下降；若 t1>0，全国储蓄仍 = Ī，但私人储蓄上升、公共储蓄下降，构成会变。' },
      { type: '图表读法', q: '在 Z–45° 图上，若当前产出在交点右侧，会发生什么？', options: ['Z>Y，存货被动下降，企业增产', 'Z<Y，非计划存货积累，企业减产，Y 向交点收敛（因为 c1<1）', 'Z=Y，经济已均衡', 'Z<Y，企业提高价格'], answer: 1, section: 'cross', why: '交点右侧 Z 线在 45° 线之下，需求小于产出，卖不掉的部分变成存货；下期减产。收敛因为斜率 c1<1，每步只修正部分缺口。' },
      { type: '计算', q: '基准下私人储蓄是 150（= Ī）。若居民 c0 由 200 降到 150（其他不变，I 外生，定额税），新均衡的私人储蓄是多少？', answer: 150, tol: 0.5, section: 'saving', why: '新 Y* = (150+150+250−150)/0.4 = 1000；C = 150+0.6×750 = 600；S = 1000−250−600 = 150，不变。产出下降 125，这就是节约悖论。' },
      { type: '实证解释', q: 'Blanchard–Leigh 的回归系数 1.095 意味着什么？', options: ['它就是 26 个欧洲国家 2010–11 年财政乘数的因果估计', '计划紧缩更多的国家，2010–11 增长比预测低得更多；论文据此认为预测隐含的乘数偏低、实际乘数在危机早期明显高于 1。若再取预测者假定约 0.5，本页推断约 1.6（不是论文的点估计）；而且它是预测误差回归，不是外生冲击识别', '紧缩对增长没有影响', '所有国家的乘数都等于 1.095'], answer: 1, section: 'evidence', why: '系数≈真实乘数 − 预测者假定乘数；因此 1.095（论文中符号为负）不是乘数本身。论文只说预测隐含乘数「低估约 1」、实际乘数「明显高于 1」，没有给出点估计；约 1.6 是本页推断（1.095 + 0.5）。样本里计划紧缩与金融压力等可能相关，故不是因果识别。' },
      { type: '图表读法', q: '表 B（美国，2007Q4→2009Q2，名义）：GDP 下降 333.8，投资 GPDI 下降 778.9。投资降幅是 GDP 降幅的多少倍？（保留一位小数）', answer: 2.3, tol: 0.06, section: 'parts', why: '778.9 / 333.8 = 2.33。投资跌得比 GDP 还多，是因为消费小幅下降（−131.6），政府购买（+205.4）与净出口（+371.3）为正，部分抵消。这是名义描述性数据，不是乘数估计。' },
      { type: '情景', q: '经济已处在潜在产出，政府购买增加 100，乘数 2.5。「预期 ΔY = 250」对吗？', options: ['对，乘数是常数', '对，只要 c1 不变', '不对：需求约束假设失效，增加的需求主要抬高价格或被央行加息挤出，实际产出受产能限制', '不对，因为乘数应该是 1'], answer: 2, section: 'limits', why: '乘数的前提是价格固定、有闲置产能、利率不变。产能满负荷时三者之一不成立（03.2、03.4、02.3）。' }
    ],
    sources: [
      { label: 'Blanchard & Leigh (2013), Growth Forecast Errors and Fiscal Multipliers — NBER WP 18779', url: 'https://www.nber.org/papers/w18779', note: '已读 NBER PDF 正文（系数、样本）。访问 2026-12-05' },
      { label: 'Blanchard & Leigh — IMF Working Paper WP/13/1', url: 'https://www.imf.org/en/publications/wp/issues/2016/12/31/growth-forecast-errors-and-fiscal-multipliers-40200', note: 'IMF 页面。访问 2026-12-05' },
      { label: 'Ramey (2019), Ten Years After the Financial Crisis: What Have We Learned from the Renaissance in Fiscal Research? — NBER WP 25531', url: 'https://www.nber.org/papers/w25531', note: '仅摘要层面；JEP 33(2): 89–114' },
      { label: 'Auerbach & Gorodnichenko (2012) — NBER WP 16311', url: 'https://www.nber.org/papers/w16311', note: '仅摘要层面；AEJ: Policy 4(2): 1–27' },
      { label: 'Ilzetzki, Mendoza & Végh (2013) — NBER WP 16479', url: 'https://www.nber.org/papers/W16479', note: '仅摘要层面；JME 60(2): 239–254' },
      { label: 'Nakamura & Steinsson (2014) — NBER WP 17391', url: 'https://www.nber.org/papers/W17391', note: '仅摘要层面；AER 104(3): 753–792' },
      { label: 'Chodorow-Reich (2019) — NBER WP 23577', url: 'https://www.nber.org/papers/w23577', note: '仅摘要层面；AEJ: Policy 11(2): 1–34' },
      { label: 'FRED（BEA NIPA 表 1.1.5）：GDP', url: 'https://fred.stlouisfed.org/series/GDP', note: '名义、季调年率、十亿美元；下载 2026-12-05（当前修订版）' },
      { label: 'FRED：PCEC 个人消费支出', url: 'https://fred.stlouisfed.org/series/PCEC', note: '同上' },
      { label: 'FRED：GPDI 私人国内总投资', url: 'https://fred.stlouisfed.org/series/GPDI', note: '同上' },
      { label: 'FRED：GCE 政府消费支出与总投资', url: 'https://fred.stlouisfed.org/series/GCE', note: '同上' },
      { label: 'FRED：NETEXP 净出口', url: 'https://fred.stlouisfed.org/series/NETEXP', note: '同上' },
      { label: 'FRED：USREC（NBER 衰退指示）', url: 'https://fred.stlouisfed.org/series/USREC', note: '仅用于衰退起止日期；下载 2026-12-05' },
      { label: 'Pearson：Blanchard, Macroeconomics Global Edition（第 8 版）目录', url: 'https://www.pearson.com/en-gb/subject-catalog/p/macroeconomics-global-edition/P200000003748', note: '仅用于主题范围；节号未验证' }
    ],
    related: [
      { id: '01.1', why: '支出法 GDP：本课的 E1' },
      { id: '02.2', why: '把利率放进来：放松「利率外生」' },
      { id: '02.3', why: 'IS-LM：放松「利率外生、I 常数」' },
      { id: '02.4', why: '风险溢价与信用周期：放松「无信贷约束、c0 与 Ī 外生」' },
      { id: '03.1', why: '劳动力市场：闲置产能的另一面是失业' },
      { id: '03.2', why: '菲利普斯曲线：放松「价格固定」' },
      { id: '03.4', why: 'IS-LM-PC：价格、产出缺口与利率一起决定' },
      { id: '04.1', why: '储蓄与资本：储蓄在长期里促进增长，节约悖论的另一面' },
      { id: '05.3', why: '跨期消费与投资：放松「消费只看当期收入」、李嘉图等价' },
      { id: '06.4', why: '开放经济政策：进口漏出与外国反馈' },
      { id: '07.2', why: '财政与债务动态：赤字与债务的代价' }
    ]
  });
})();
