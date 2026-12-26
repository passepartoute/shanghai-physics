/* =========================================================
   全局工具箱：🧰 物理公式 & 规律速查箱（PHYS.toolbox.open(tab)）
   5 个高频标签页，支持「遮住公式/数值自测」、交互式单位换算器、
   科学探究方法与 3D 实验直达、上海中考解题四步模板。
   ========================================================= */
window.PHYS = window.PHYS || {};

PHYS.toolbox = (function () {
  var FORMULAS = [
    {
      cat: 'motion', catName: '测量 · 运动 · 力学基础',
      items: [
        { name: '速度公式', expr: 'v = s / t', alt: 's = v t，t = s / v', unit: 'm/s（常用 km/h）', cond: '匀速直线运动或求某段平均速度（必须用总路程 ÷ 总时间）' },
        { name: '密度公式', expr: 'ρ = m / V', alt: 'm = ρ V，V = m / ρ', unit: 'kg/m³（常用 g/cm³）', cond: '密度是物质特性，与 m、V 无关；同态同物质 ρ 恒定' },
        { name: '重力公式', expr: 'G = m g', alt: 'm = G / g', unit: 'N（g ≈ 9.8 N/kg）', cond: '方向永远竖直向下；质量 m 必须用 kg' },
        { name: '同线二力合成', expr: '同向 F = F₁ + F₂；反向 F = |F₁ − F₂|', alt: '平衡态：F合 = 0', unit: 'N', cond: '仅适用于作用在同一直线上的两个力' }
      ]
    },
    {
      cat: 'press', catName: '压强 · 浮力 · 机械与功',
      items: [
        { name: '压强定义式', expr: 'p = F / S', alt: 'F = p S，S = F / p', unit: 'Pa（1 Pa = 1 N/m²）', cond: '固液气通用；S 必须是“实际受力接触面积”且单位换算为 m²' },
        { name: '液体内部压强', expr: 'p = ρ液 g h', alt: '均匀实心柱体对水平面也适用 p = ρ柱 g h', unit: 'Pa', cond: 'h 为从自由液面到该点的竖直深度，与容器形状无关' },
        { name: '阿基米德原理', expr: 'F浮 = G排 = ρ液 g V排', alt: '称重法 F浮 = G − F示；漂浮/悬浮 F浮 = G物', unit: 'N', cond: '浸没时 V排 = V物（与深度无关）；漂浮时 V排 < V物' },
        { name: '柱形容器 Δp液', expr: 'Δp液 = ρ液 g Δh = ΔF浮 / S容', alt: '漂浮/浸入物体不溢出时常用', unit: 'Pa', cond: '上海中考压强浮力综合高频结论，要求容器为直柱形且水未溢出' },
        { name: '杠杆平衡条件', expr: 'F₁ l₁ = F₂ l₂', alt: 'F₁ / F₂ = l₂ / l₁', unit: 'l₁、l₂ 单位统一即可', cond: '力臂必须是支点到“力的作用线”的垂直距离' },
        { name: '机械功与功率', expr: 'W = F s；P = W / t = F v', alt: '提升重物克服重力 W有 = G h', unit: 'W: J；P: W（1 W = 1 J/s）', cond: 'P = F v 中 v 必须用 m/s，且 F 与 v 同向' },
        { name: '机械效率', expr: 'η = (W有 / W总) × 100%', alt: '滑轮组不计绳重摩擦：η = G物 / (G物 + G动)', unit: '无单位（永远 < 100%）', cond: '竖直滑轮组 s = n h，n 为承担动滑轮的绳子股数' }
      ]
    },
    {
      cat: 'heat', catName: '热学与能量',
      items: [
        { name: '比热容吸放热', expr: 'Q = c m Δt', alt: 'c = Q / (m Δt)', unit: 'Q: J；c: J/(kg·℃)', cond: '仅适用于无物态变化的升温/降温；区分“升高了 Δt”与“升高到 t”' },
        { name: '燃料完全燃烧', expr: 'Q放 = m q（气体 Q放 = V q）', alt: 'q = Q放 / m', unit: 'q: J/kg 或 J/m³', cond: '热值 q 是燃料特性，与质量及是否燃尽无关' },
        { name: '热效率公式', expr: 'η = W有 / Q放 或 Q吸 / Q放', alt: 'W有 = η Q放', unit: '无单位（< 100%）', cond: '汽油机一循环：4 冲程 = 曲轴 2 圈 = 对外做功 1 次' }
      ]
    },
    {
      cat: 'elec', catName: '电学与电磁',
      items: [
        { name: '欧姆定律', expr: 'I = U / R', alt: 'U = I R；R = U / I', unit: 'I: A；U: V；R: Ω', cond: '必须满足“同体性、同时性”；仅适用于纯电阻电路' },
        { name: '串联电路规律', expr: 'I = I₁ = I₂；U = U₁ + U₂；R = R₁ + R₂', alt: '分压：U₁/U₂ = R₁/R₂；|ΔU滑/ΔI| = R定', unit: '越串总电阻越大', cond: '电源电压不变时，|ΔU滑/ΔI| = R定 是上海动态电路压轴核心' },
        { name: '并联电路规律', expr: 'U = U₁ = U₂；I = I₁ + I₂；1/R = 1/R₁ + 1/R₂', alt: '两电阻 R = R₁R₂/(R₁+R₂)；分流 I₁/I₂ = R₂/R₁', unit: '越并总电阻越小', cond: '各支路互不影响；某支路电阻变大，干路总电流变小' },
        { name: '电功与电功率', expr: 'W = U I t；P = W / t = U I', alt: '纯电阻：P = I² R = U² / R；W = P t', unit: 'W: J 或 kW·h；P: W 或 kW', cond: 'W = UIt、P = UI 适用一切电路；I²R、U²/R 仅限纯电阻' },
        { name: '焦耳定律', expr: 'Q = I² R t', alt: '纯电阻时 Q = W = U I t = U²t / R', unit: 'J', cond: '对电动机等非纯电阻算发热量必须用 Q = I²Rt' },
        { name: '电磁波波速', expr: 'c = λ f', alt: 'λ = c / f', unit: 'c = 3×10⁸ m/s；λ: m；f: Hz', cond: '真空中所有电磁波波速相同，频率越高波长越短' }
      ]
    }
  ];

  var CONSTANTS = [
    { group: '必背物理常数', name: '真空光速 / 电磁波速 c', val: '3 × 10⁸ m/s', note: '空气中近似取 3 × 10⁸ m/s；1 光年是距离单位' },
    { group: '必背物理常数', name: '15℃ 空气中声速 v声', val: '340 m/s', note: '一般 v固 > v液 > v气；真空中为 0' },
    { group: '必背物理常数', name: '纯水密度 ρ水', val: '1.0 × 10³ kg/m³（1.0 g/cm³）', note: '冰的密度 0.9 × 10³ kg/m³，水结冰体积变大' },
    { group: '必背物理常数', name: '水的比热容 c水', val: '4.2 × 10³ J/(kg·℃)', note: '常见物质中最大，1 kg 水升 1℃ 吸热 4200 J' },
    { group: '必背物理常数', name: '重力常数 g', val: '9.8 N/kg（粗算常取 10 N/kg）', note: '质量 1 kg 的物体在地球表面受重力约 9.8 N' },
    { group: '必背物理常数', name: '1 标准大气压 p₀', val: '1.013 × 10⁵ Pa（760 mmHg）', note: '约能托起 10.3 m 高水柱；此时纯水沸点 100℃' },
    { group: '必背物理常数', name: '家庭电路电压 / 安全电压', val: '220 V / 不高于 36 V', note: '1 节新干电池 1.5 V；1 节铅蓄电池 2 V' },
    { group: '中考高频估测', name: '一个鸡蛋的质量 / 重力', val: '约 50 g / 0.5 N', note: '两只鸡蛋托在手里约 1 N' },
    { group: '中考高频估测', name: '中学生质量 / 身高 / 体积', val: '约 50 kg / 1.65 m / 0.05 m³', note: '人体密度与水接近，V ≈ m / ρ水 = 0.05 m³' },
    { group: '中考高频估测', name: '中学生正常步行速度', val: '约 1.1 ~ 1.2 m/s（约 4 km/h）', note: '骑自行车约 5 m/s（18 km/h）' },
    { group: '中考高频估测', name: '中学生双脚站立对地面压强', val: '约 1.2 × 10⁴ ~ 1.5 × 10⁴ Pa', note: '单脚行走时受力面积减半，压强加倍（约 3 × 10⁴ Pa）' },
    { group: '中考高频估测', name: '物理课本平放桌面压强', val: '约 50 ~ 60 Pa', note: '课本质量约 250~300 g，面积约 0.05 m²' },
    { group: '中考高频估测', name: '家用常见电器功率 / 电流', val: '台灯 10~40 W · 电视 150 W · 空调 1000~1500 W', note: '220 V 下 1000 W 电器电流约 4.5 A；普通节能灯约 0.1 A' },
    { group: '中考高频估测', name: '人正常体温 / 舒适室温', val: '约 37℃ / 23~25℃', note: '洗澡水适宜温度约 40℃；冰水混合物 0℃' }
  ];

  var CONVERSIONS = [
    { id: 'speed', name: '速度', fromUnit: 'm/s', toUnit: 'km/h', factor: 3.6, rule: '1 m/s = 3.6 km/h（m/s → km/h 乘 3.6，反之除以 3.6）', pit: '不要乘成 1000 或 3600！常用：5 m/s = 18 km/h，10 m/s = 36 km/h，20 m/s = 72 km/h。' },
    { id: 'density', name: '密度', fromUnit: 'g/cm³', toUnit: 'kg/m³', factor: 1000, rule: '1 g/cm³ = 1×10³ kg/m³（大单位 g/cm³ 换 kg/m³ 乘 1000）', pit: 'g/cm³ 其实是比 kg/m³ 更大的单位！例如 0.8 g/cm³ = 800 kg/m³。' },
    { id: 'energy', name: '电能', fromUnit: 'kW·h（度）', toUnit: 'J（焦耳）', factor: 3.6e6, rule: '1 kW·h = 3.6×10⁶ J（1000 W × 3600 s）', pit: '算电功套两套单位：W(J)=P(W)·t(s) 或 W(kW·h)=P(kW)·t(h)，千万别混搭！' },
    { id: 'area', name: '面积', fromUnit: 'm²', toUnit: 'cm²', factor: 1e4, rule: '1 m² = 10⁴ cm²；1 cm² = 10⁻⁴ m²', pit: '压强计算最常踩坑！面积进率是长度进率的平方（100² = 10000），不是 100。' },
    { id: 'vol', name: '体积', fromUnit: 'm³', toUnit: 'cm³ (mL)', factor: 1e6, rule: '1 m³ = 10³ dm³(L) = 10⁶ cm³(mL)', pit: '1 L = 1 dm³ = 10⁻³ m³；1 mL = 1 cm³ = 10⁻⁶ m³。浮力计算 V排 必须换算成 m³！' },
    { id: 'length', name: '长度', fromUnit: 'm', toUnit: 'mm', factor: 1000, rule: '1 km = 10³ m；1 m = 10 dm = 100 cm = 10³ mm = 10⁶ μm = 10⁹ nm', pit: '记住每相邻常用台阶：km→m(10³)、m→dm→cm→mm(各10)、mm→μm→nm(各10³)。' }
  ];

  var METHODS = [
    {
      name: '控制变量法', badge: '中考最高频',
      desc: '当物理量受多个因素影响时，每次只改变其中一个因素，其余因素保持完全相同。写实验结论必须先交代前提条件！',
      exps: [
        { id: 'friction', label: '#11 滑动摩擦力' },
        { id: 'liquid-pressure', label: '#12 液体压强' },
        { id: 'buoyancy', label: '#13 浮力大小' },
        { id: 'ohm', label: '#19 欧姆定律' }
      ],
      examTip: '典型问法：“换用更大阻值定值电阻后，应如何调节滑片？”→ 保持定值电阻两端电压不变。'
    },
    {
      name: '转换法', badge: '实验核心思维',
      desc: '将不易直接测量或肉眼看不见的物理量，转化为容易观察和测量的现象或物理量。',
      exps: [
        { id: 'liquid-pressure', label: '#12 U形管液面差→压强' },
        { id: 'friction', label: '#11 匀速拉力→摩擦力' },
        { id: 'solenoid', label: '#22 小磁针偏转→磁场方向' },
        { id: 'induction', label: '#23 电流计偏转→感应电流' }
      ],
      examTip: '典型案例：海绵凹陷程度反映压强、木块被推距离反映动能、U 形管液面高度差反映液体压强。'
    },
    {
      name: '等效替代法', badge: '光学 & 电学',
      desc: '在保证效果完全相同的前提下，用一个容易研究/测量的物体或电阻替代原来的对象。',
      exps: [
        { id: 'plane-mirror', label: '#06 未点燃蜡烛替代虚像' }
      ],
      examTip: '经典案例：① 平面镜成像用等大未点燃蜡烛 B 与像重合；② 串并联等效总电阻；③ 曹冲称象。'
    },
    {
      name: '实验 + 科学推理法（理想实验）', badge: '牛顿第一定律',
      desc: '在真实实验基础上，忽略次要干扰（摩擦/空气），通过合理外推得出理想条件下的物理规律。',
      exps: [],
      examTip: '初中两大必背案例：① 探究阻力对物体运动的影响 → 推出牛顿第一定律；② 真空罩抽气实验 → 推出真空不能传声。'
    },
    {
      name: '物理模型法', badge: '抽象可视化',
      desc: '抓住主要特征忽略次要细节，用理想化的几何线条或结构来描述看不见的物理世界。',
      exps: [
        { id: 'reflection', label: '#05 光线模型' },
        { id: 'solenoid', label: '#22 磁感线模型' }
      ],
      examTip: '必背案例：光线、磁感线、杠杆、电路图、原子核式结构模型（记住：光线和磁感线都不是真实存在的物体）。'
    },
    {
      name: '多次测量的两种目的对比', badge: '极易混淆！',
      desc: '同样是测 3 组以上数据，测量型实验与探究型实验的目的完全不同！',
      exps: [
        { id: 'length-time', label: '#01 测长度（减误差）' },
        { id: 'voltammetry', label: '#20 伏安法测电阻（减误差）' },
        { id: 'lever', label: '#14 杠杆平衡（找普遍规律）' },
        { id: 'series-current', label: '#16 串并联电流（找普遍规律）' }
      ],
      examTip: '区分口诀：求单个固定数值（测长度/密度/定值电阻）→ 多次测量求平均值“减小误差”；找规律（反射/杠杆/串并联/小灯泡）→ “避免偶然性，得出普遍规律”。'
    }
  ];

  function renderFormulas(masked, filterCat) {
    var esc = PHYS.ui.esc;
    var cats = '<div class="pill-row" style="margin-bottom:12px;">' +
      '<button class="chip ' + (filterCat === 'all' ? 'active' : '') + '" data-fcat="all">全部板块</button>' +
      FORMULAS.map(function (g) {
        return '<button class="chip ' + (filterCat === g.cat ? 'active' : '') + '" data-fcat="' + g.cat + '">' + esc(g.catName) + '</button>';
      }).join('') +
      '<button class="btn small ' + (masked ? 'primary' : '') + '" id="tb-mask-formula" style="margin-left:auto;">' +
        (masked ? '👀 揭晓全部公式' : '🙈 遮住公式自测一遍') +
      '</button>' +
    '</div>';

    var body = '';
    FORMULAS.forEach(function (g) {
      if (filterCat !== 'all' && filterCat !== g.cat) return;
      body += '<div class="tb-group-title">' + esc(g.catName) + '</div><div class="tb-formula-grid">';
      g.items.forEach(function (it, idx) {
        body +=
          '<div class="tb-fcard ' + (masked ? 'is-masked' : '') + '" data-fcard="' + g.cat + '-' + idx + '">' +
            '<div class="tb-fhead"><strong>' + esc(it.name) + '</strong><span class="pill">' + esc(it.unit) + '</span></div>' +
            '<div class="tb-fexpr">' +
              '<span class="tb-secret">' + esc(it.expr) + '</span>' +
              '<span class="tb-cover">点击本卡揭晓公式</span>' +
            '</div>' +
            '<div class="tb-falt"><span class="muted">变形/关联：</span><span class="tb-secret">' + esc(it.alt) + '</span></div>' +
            '<div class="tb-fcond">📌 ' + esc(it.cond) + '</div>' +
          '</div>';
      });
      body += '</div>';
    });
    return cats + body;
  }

  function renderConstants(masked) {
    var esc = PHYS.ui.esc;
    var groups = ['必背物理常数', '中考高频估测'];
    var html =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap;">' +
        '<span class="muted" style="font-size:13px;">点击单行可单独揭晓数值，上海中考选择题必拿分板块。</span>' +
        '<button class="btn small ' + (masked ? 'primary' : '') + '" id="tb-mask-const">' +
          (masked ? '👀 揭晓全部数值' : '🙈 遮住数值自测') +
        '</button>' +
      '</div>';

    groups.forEach(function (grp) {
      html += '<div class="tb-group-title">' + grp + '</div>' +
        '<table class="summary-table tb-const-table"><thead><tr><th style="width:240px">物理量 / 常见物体</th><th style="width:230px">标准值 / 合理估测范围</th><th>备考提示</th></tr></thead><tbody>';
      CONSTANTS.filter(function (c) { return c.group === grp; }).forEach(function (c) {
        html +=
          '<tr class="' + (masked ? 'is-masked' : '') + '">' +
            '<td><strong>' + esc(c.name) + '</strong></td>' +
            '<td><span class="tb-secret" style="color:var(--blue);font-weight:700;">' + esc(c.val) + '</span><span class="tb-cover">点击揭晓</span></td>' +
            '<td class="muted">' + esc(c.note) + '</td>' +
          '</tr>';
      });
      html += '</tbody></table>';
    });
    return html;
  }

  function renderConversions() {
    var esc = PHYS.ui.esc;
    var opts = CONVERSIONS.map(function (c, i) {
      return '<option value="' + i + '">' + esc(c.name + '：' + c.fromUnit + ' ↔ ' + c.toUnit) + '</option>';
    }).join('');
    var rows = CONVERSIONS.map(function (c) {
      return '<tr><td><strong>' + esc(c.name) + '</strong></td><td><code>' + esc(c.rule) + '</code></td><td style="color:#b45309;">⚠️ ' + esc(c.pit) + '</td></tr>';
    }).join('');

    return '' +
      '<div class="tb-conv-box">' +
        '<div style="font-weight:700;margin-bottom:8px;">🧮 即时交互换算器（输入数字看换算步骤）</div>' +
        '<div class="tb-conv-row">' +
          '<select id="tb-conv-type">' + opts + '</select>' +
          '<input id="tb-conv-val" type="number" step="any" value="10" style="width:110px;margin:0;" />' +
          '<div class="seg" id="tb-conv-dir">' +
            '<button class="active" data-dir="fwd" id="tb-dir-fwd">m/s → km/h</button>' +
            '<button data-dir="rev" id="tb-dir-rev">km/h → m/s</button>' +
          '</div>' +
        '</div>' +
        '<div class="tb-conv-out" id="tb-conv-out"></div>' +
      '</div>' +
      '<table class="summary-table" style="margin-top:12px;">' +
        '<thead><tr><th style="width:80px">物理量</th><th style="width:320px">必背进率</th><th>上海中考高频失分坑</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table>';
  }

  function renderMethods() {
    var esc = PHYS.ui.esc;
    return '<div class="tb-method-grid">' + METHODS.map(function (m) {
      var expLinks = m.exps.length
        ? '<div class="pill-row" style="margin-top:8px;">' + m.exps.map(function (e) {
            return '<a class="pill teal tb-jump" href="#/exp/' + e.id + '">⚡ ' + esc(e.label) + '</a>';
          }).join('') + '</div>'
        : '';
      return '<div class="tb-mcard">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<strong style="font-size:15px;">' + esc(m.name) + '</strong>' +
          '<span class="pill blue">' + esc(m.badge) + '</span>' +
        '</div>' +
        '<p style="margin:6px 0;font-size:13px;line-height:1.7;color:#334155;">' + esc(m.desc) + '</p>' +
        '<div class="callout" style="font-size:12.5px;padding:7px 10px;">🎯 ' + esc(m.examTip) + '</div>' +
        expLinks +
      '</div>';
    }).join('') + '</div>';
  }

  function renderTemplates() {
    return '' +
      '<div class="tb-tpl-grid">' +
        '<div class="tb-mcard">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>⚡ 动态电路分析四步法（滑片 / 开关变化）</strong><span class="pill purple">上海压轴高频</span></div>' +
          '<ol class="tb-steps">' +
            '<li><strong>去表判串并</strong>：电流表看作导线，电压表看作断路，画简图确认各元件连接方式。</li>' +
            '<li><strong>看表测对象</strong>：电压表“抱住”谁就测谁（避开电源看外电路；若跨电源与某电阻则测剩余电阻）。</li>' +
            '<li><strong>定电阻变化</strong>：滑片移动或开关闭合后，先判变阻器 R滑 怎么变 → 再判总电阻 R总 → 再判总电流 I = U / R总。</li>' +
            '<li><strong>推电压与比值</strong>：定值电阻用 U₁ = I R₁，变阻器用 U₂ = U总 − U₁；牢记串联中 <strong>|ΔU滑 / ΔI| = R定</strong> 恒定！</li>' +
          '</ol>' +
        '</div>' +

        '<div class="tb-mcard">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>🔌 串联电路故障速判表（灯 L 与电阻 R 串联，V 测 L）</strong><span class="pill red">实验 + 选择必考</span></div>' +
          '<table class="summary-table" style="margin-top:8px;font-size:12.5px;">' +
            '<thead><tr><th>现象组合</th><th>故障定位</th><th>原因一句话</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>A 无示数，V 示数 ≈ 电源电压</td><td><strong>L 断路</strong></td><td>V 通过 R 串联接电源，分走几乎全部电压</td></tr>' +
              '<tr><td>A 有较大示数，V 示数 = 0</td><td><strong>L 短路</strong></td><td>L 相当于导线，两端无电压，总电阻变小</td></tr>' +
              '<tr><td>A 无示数，V 示数 = 0</td><td><strong>R 断路（或外部断路）</strong></td><td>整个回路断开，V 无法与电源两极连通</td></tr>' +
              '<tr><td>两灯串联，一灯亮一灯灭</td><td><strong>灭的那盏短路</strong></td><td>串联中只要有一处断路两灯都会灭</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +

        '<div class="tb-mcard">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>🚢 浮力计算四法选型决策树</strong><span class="pill blue">力学综合</span></div>' +
          '<ol class="tb-steps">' +
            '<li><strong>看到弹簧测力计示数</strong> → 优先用<strong>称重法</strong>：F浮 = G − F示。</li>' +
            '<li><strong>已知液体密度 ρ液 与浸入体积 V排</strong> → 用<strong>阿基米德原理</strong>：F浮 = ρ液 g V排。</li>' +
            '<li><strong>看到“漂浮”或“悬浮”关键词</strong> → 秒用<strong>平衡法</strong>：F浮 = G物（轮船、密度计必用）。</li>' +
            '<li><strong>已知上下表面深度差/压力</strong> → 用<strong>压力差法</strong>：F浮 = F向上 − F向下。</li>' +
          '</ol>' +
        '</div>' +

        '<div class="tb-mcard">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>🕯️ 凸透镜成像五大区间速查表</strong><span class="pill orange">八上光学核心</span></div>' +
          '<table class="summary-table" style="margin-top:8px;font-size:12.5px;">' +
            '<thead><tr><th>物距 u</th><th>像距 v</th><th>像的性质</th><th>应用</th></tr></thead>' +
            '<tbody>' +
              '<tr><td>u &gt; 2f</td><td>f &lt; v &lt; 2f</td><td>倒立、缩小、实像</td><td>照相机</td></tr>' +
              '<tr><td>u = 2f</td><td>v = 2f</td><td>倒立、等大、实像</td><td>测焦距 f</td></tr>' +
              '<tr><td>f &lt; u &lt; 2f</td><td>v &gt; 2f</td><td>倒立、放大、实像</td><td>投影仪</td></tr>' +
              '<tr><td>u = f</td><td>平行光</td><td>不成像</td><td>探照灯</td></tr>' +
              '<tr><td>u &lt; f</td><td>像物同侧</td><td>正立、放大、虚像</td><td>放大镜</td></tr>' +
            '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>';
  }

  function open(initialTab) {
    var root = document.getElementById('modal-root');
    var activeTab = initialTab || 'formulas';
    var formulaMasked = false;
    var formulaCat = 'all';
    var constMasked = false;
    var convIdx = 0;
    var convDir = 'fwd';

    var mask = PHYS.ui.h(
      '<div class="modal-mask tb-mask">' +
        '<div class="modal tb-modal" role="dialog" aria-label="物理公式与规律速查箱">' +
          '<div class="tb-header">' +
            '<div>' +
              '<h3 style="margin:0;font-size:18px;">🧰 上海初中物理 · 公式与规律速查箱</h3>' +
              '<div class="muted" style="font-size:12px;margin-top:2px;">支持「遮罩自测」与「单位换算」，做题与做实验随时打开对照</div>' +
            '</div>' +
            '<button class="btn small" data-act="close">✕ 关闭 (Esc)</button>' +
          '</div>' +
          '<div class="tb-tabs" id="tb-tabs">' +
            '<button data-t="formulas">📐 公式与推导链</button>' +
            '<button data-t="constants">🎯 常数与估测</button>' +
            '<button data-t="convert">🔄 单位换算</button>' +
            '<button data-t="methods">🔬 探究方法表</button>' +
            '<button data-t="templates">🧭 解题四步模板</button>' +
          '</div>' +
          '<div class="tb-body" id="tb-body"></div>' +
        '</div>' +
      '</div>'
    );

    function close() {
      document.removeEventListener('keydown', onKey);
      mask.remove();
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);

    var tabsEl = mask.querySelector('#tb-tabs');
    var bodyEl = mask.querySelector('#tb-body');

    function updateConv() {
      var c = CONVERSIONS[convIdx];
      var valEl = bodyEl.querySelector('#tb-conv-val');
      var outEl = bodyEl.querySelector('#tb-conv-out');
      var fwdBtn = bodyEl.querySelector('#tb-dir-fwd');
      var revBtn = bodyEl.querySelector('#tb-dir-rev');
      if (!valEl || !outEl) return;
      fwdBtn.textContent = c.fromUnit + ' → ' + c.toUnit;
      revBtn.textContent = c.toUnit + ' → ' + c.fromUnit;
      fwdBtn.classList.toggle('active', convDir === 'fwd');
      revBtn.classList.toggle('active', convDir === 'rev');
      var v = parseFloat(valEl.value);
      if (isNaN(v)) { outEl.textContent = '请输入有效数字'; return; }
      var res = convDir === 'fwd' ? (v * c.factor) : (v / c.factor);
      var fmt = Math.abs(res) >= 1e5 || (Math.abs(res) > 0 && Math.abs(res) < 1e-3)
        ? res.toExponential(3).replace('e+', ' × 10^').replace('e-', ' × 10^-')
        : Number(res.toPrecision(6)).toString();
      if (convDir === 'fwd') {
        outEl.innerHTML = '<strong>' + v + ' ' + c.fromUnit + '</strong> × ' + c.factor + ' = <strong style="color:var(--blue);font-size:16px;">' + fmt + ' ' + c.toUnit + '</strong>';
      } else {
        outEl.innerHTML = '<strong>' + v + ' ' + c.toUnit + '</strong> ÷ ' + c.factor + ' = <strong style="color:var(--blue);font-size:16px;">' + fmt + ' ' + c.fromUnit + '</strong>';
      }
    }

    function renderTab() {
      tabsEl.querySelectorAll('button').forEach(function (b) {
        b.classList.toggle('active', b.dataset.t === activeTab);
      });
      if (activeTab === 'formulas') bodyEl.innerHTML = renderFormulas(formulaMasked, formulaCat);
      else if (activeTab === 'constants') bodyEl.innerHTML = renderConstants(constMasked);
      else if (activeTab === 'convert') {
        bodyEl.innerHTML = renderConversions();
        var sel = bodyEl.querySelector('#tb-conv-type');
        sel.value = String(convIdx);
        sel.addEventListener('change', function () { convIdx = parseInt(sel.value, 10) || 0; updateConv(); });
        bodyEl.querySelector('#tb-conv-val').addEventListener('input', updateConv);
        bodyEl.querySelector('#tb-conv-dir').addEventListener('click', function (e) {
          var b = e.target.closest('button');
          if (!b) return;
          convDir = b.dataset.dir;
          updateConv();
        });
        updateConv();
      }
      else if (activeTab === 'methods') bodyEl.innerHTML = renderMethods();
      else bodyEl.innerHTML = renderTemplates();
    }

    tabsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      activeTab = b.dataset.t;
      renderTab();
    });

    bodyEl.addEventListener('click', function (e) {
      var catBtn = e.target.closest('[data-fcat]');
      if (catBtn) { formulaCat = catBtn.dataset.fcat; renderTab(); return; }
      if (e.target.id === 'tb-mask-formula') { formulaMasked = !formulaMasked; renderTab(); return; }
      if (e.target.id === 'tb-mask-const') { constMasked = !constMasked; renderTab(); return; }
      var fcard = e.target.closest('.tb-fcard.is-masked');
      if (fcard) { fcard.classList.remove('is-masked'); return; }
      var tr = e.target.closest('.tb-const-table tr.is-masked');
      if (tr) { tr.classList.remove('is-masked'); return; }
      if (e.target.closest('.tb-jump')) { close(); }
    });

    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.dataset.act === 'close') close();
    });

    renderTab();
    root.appendChild(mask);
  }

  return { open: open, FORMULAS: FORMULAS, CONSTANTS: CONSTANTS };
})();
