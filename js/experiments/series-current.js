/* =========================================================
   3D 互动实验模块：#16 探究串联电路和并联电路中电流的特点（沪科版九年级 14.4）
   - 串联 / 并联切换，A / B / C 三个测点可直接在 3D 台面点击切换
   - L1 / L2 灯泡可分别更换甲/乙/丙/丁规格，当场打破“灯越亮电流越大”的直觉
   - 实时 2D 放大电流表表盘 + 试触 + 规范校验 + 数据对比表
   ========================================================= */
PHYS.registerExperiment('series-current', {
  questions: [
    { q: '两个不同规格的灯（L1 甲、L2 丙）串联，电流从电源正极出来依次流过 C、B、A 三点。哪一点的电流最大？', a: '三点电流完全相等（IA = IB = IC）！虽然 L2 丙比 L1 甲亮得多，但串联电路中各处电流处处相等。' },
    { q: '既然串联电路电流处处相等，为什么 L2 丙明显比 L1 甲亮？', a: '灯泡亮度取决于实际电功率 P = I²R。电流相同时，电阻较大的 L2 丙实际功率更大，所以更亮，与离电源远近无关。' },
    { q: '为什么实验中必须换用“不同规格”的小灯泡重复测量？如果一直用两个相同灯泡，容易得出什么错误结论？', a: '避免实验结论的偶然性！在并联电路中若只用相同灯泡，会错误得出“各支路电流一定相等”的结论。' },
    { q: '切换到【并联】电路，分别测量 L1 支路（A点）、L2 支路（B点）和干路（C点）电流，三个数据有什么关系？', a: '干路电流等于各支路电流之和：IC = IA + IB（例如 0.50 A + 0.20 A = 0.70 A）。' },
    { q: '在并联电路测干路 C 点（甲 + 丙，总电流 0.70 A）时，如果还用 0~0.6 A 量程会怎样？该怎么办？', a: '会超过 0.6 A 量程发生打表！应立即断开开关，改接 0~3 A 大量程重新测量。' },
    { q: '有同学说“并联电路中两条支路电流一定相等”，请用本实验台的一组数据反驳他。', a: '在并联模式下选用甲（6 Ω）和丙（15 Ω）两只不同规格灯泡：IA = 0.50 A，IB = 0.20 A，显然不相等；只有两灯规格相同时支路电流才相等。' }
  ],

  design: {
    hook: {
      title: '离电源近的灯更亮？一亮一暗电流一样吗？',
      desc: '开局直接接好串联电路（L1 甲 6Ω、L2 丙 15Ω），闭合开关发现 L2 亮、L1 暗。追问学生：“亮的那一侧电流更大吗？”制造强烈认知冲突。'
    },
    ladder: {
      title: 'A、B、C 三点逐个测 → 换规格再测 → 切并联再测',
      desc: '先在串联电路依次点 A、B、C 三处测出 IA = IB = IC；再切到并联电路测两条支路与干路，数据表自动并排呈现对比关系。'
    },
    pit: {
      title: '并联支路电流一定相等？',
      desc: '故意先演示“甲 + 甲”并联（两支路都是 0.50 A）让学生误以为支路电流总相等，再把 L2 换成丙（0.20 A），当场破坑！'
    },
    timeline: [
      { stage: '钩子引入', mins: 6, color: '#ea7a12', items: ['<span class="say">师问：</span>闭合串联电路开关，为什么两只灯亮度不一样？电流经过灯泡后变小了吗？', '<span class="expect">生答：</span>大部分学生猜“经过灯泡电流被消耗变小了”。'] },
      { stage: '梯子探究', mins: 26, color: '#2563eb', items: ['点击 3D 台面上的「测 A 点」「测 B 点」「测 C 点」，分别闭合开关读数并点「记录这组数据」。', '更换灯泡规格再测一组串联数据，验证 IA = IB = IC。', '切到【并联】模式，依次测 A（L1支路）、B（L2支路）、C（干路），注意干路电流超过 0.6 A 时切换 0~3 A 量程。'] },
      { stage: '归纳与破坑', mins: 8, color: '#7c3aed', items: ['打开「数据」页签对比多组记录，总结串联 I = I1 = I2、并联 I = I1 + I2。', '强调换不同规格灯泡多次实验的科学意义。'] },
      { stage: '随堂巩固', mins: 5, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问，学生易错说法直接记入错题集。'] }
    ]
  },

  pitfalls: [
    { wrong: '串联电路中，电流从正极出发经过第一个灯会“用掉一部分”，所以后面的灯电流变小。', why: '错误！电流是电荷的定向移动，串联电路只有一条路径，各处电流处处相等（IA = IB = IC）。' },
    { wrong: '并联电路中，各条支路的电流一定相等。', why: '只有当各支路用电器规格完全相同时电流才相等；规格不同时支路电流不等，但总满足 I干 = I1 + I2。' },
    { wrong: '只要用两只相同的灯泡做一次实验就能得出普遍规律。', why: '一次实验且规格相同具有偶然性，必须换用不同规格的灯泡进行多次实验。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;
    var esc = PHYS.ui.esc;

    var S = {
      mode: 'series',   // 'series' | 'parallel'
      point: 'A',       // 'A' | 'B' | 'C'
      l1: 0,            // 甲 6Ω
      l2: 2,            // 丙 15Ω
      range: 0.6,       // 0.6 | 3
      closed: true,
      trialTouch: false,
      showFlow: false
    };
    var U = 3.0; // 2 节干电池 3.0 V
    var records = [];

    var stage = PHYS.three.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 2, 0), distance: 72, theta: 0.08, phi: 0.92, minDist: 38, maxDist: 130
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(ck.makeBoard(60, 38));

    var battery = ck.makeBattery(2);
    battery.group.position.set(-4, 0, 13.5);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(16, 0, 13.5);
    scene.add(sw.group);

    var bulb1 = ck.makeBulb();
    var bulb2 = ck.makeBulb();
    scene.add(bulb1.group);
    scene.add(bulb2.group);

    var meter = ck.makeMeter('A');
    scene.add(meter.group);

    // 三个可点击测点垫板
    var padA = ck.makeSpotPad('A', 9.2, 7.2);
    var padB = ck.makeSpotPad('B', 9.2, 7.2);
    var padC = ck.makeSpotPad('C', 9.2, 7.2);
    scene.add(padA.group, padB.group, padC.group);

    var wires = ck.makeWireSystem(scene);

    // 3D 标注
    var labL1 = stage.addLabel('', function () { return bulb1.group.position.clone().add(new T.Vector3(0, 7.5, 0)); }, 'orange');
    var labL2 = stage.addLabel('', function () { return bulb2.group.position.clone().add(new T.Vector3(0, 7.5, 0)); }, 'orange');
    var labA  = stage.addLabel('测 A 点', function () { return padA.group.position.clone().add(new T.Vector3(0, S.point === 'A' ? 7.0 : 1.4, 0)); }, 'blue');
    var labB  = stage.addLabel('测 B 点', function () { return padB.group.position.clone().add(new T.Vector3(0, S.point === 'B' ? 7.0 : 1.4, 0)); }, 'blue');
    var labC  = stage.addLabel('测 C 点', function () { return padC.group.position.clone().add(new T.Vector3(0, S.point === 'C' ? 7.0 : 1.4, 0)); }, 'blue');
    var labSw = stage.addLabel('', function () { return new T.Vector3(16, 4.2, 13.5); }, '');

    ck.makeClickable(stage, [
      { obj: sw.group,    onClick: function () { S.closed = !S.closed; syncAll(); } },
      { obj: bulb1.group, onClick: function () { S.l1 = (S.l1 + 1) % ck.BULB_SPECS.length; syncAll(); } },
      { obj: bulb2.group, onClick: function () { S.l2 = (S.l2 + 1) % ck.BULB_SPECS.length; syncAll(); } },
      { obj: padA.group,  onClick: function () { S.point = 'A'; syncAll(); } },
      { obj: padB.group,  onClick: function () { S.point = 'B'; syncAll(); } },
      { obj: padC.group,  onClick: function () { S.point = 'C'; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('电流表表盘', '0~0.6 A');
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('点开关：闭合/断开；点蓝色测点框改测 A/B/C 点；点灯泡换规格；拖空白处转视角');

    function calc() {
      var s1 = ck.BULB_SPECS[S.l1], s2 = ck.BULB_SPECS[S.l2];
      var on = S.closed || S.trialTouch;
      var i1 = 0, i2 = 0, iTot = 0, iMeter = 0;
      if (on) {
        if (S.mode === 'series') {
          iTot = U / (s1.r + s2.r);
          i1 = i2 = iTot;
          iMeter = iTot;
        } else {
          i1 = U / s1.r;
          i2 = U / s2.r;
          iTot = i1 + i2;
          iMeter = S.point === 'A' ? i1 : (S.point === 'B' ? i2 : iTot);
        }
      }
      var over = on && iMeter > S.range;
      return {
        s1: s1, s2: s2, on: on, i1: i1, i2: i2, iTot: iTot, iMeter: iMeter,
        over: over, div: S.range === 0.6 ? 0.02 : 0.1
      };
    }

    function layoutAndWire() {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal);
      var sR = ck.worldPos(sw.group, sw.rightLocal);

      if (S.mode === 'series') {
        bulb1.group.position.set(-12, 0, -2);
        bulb2.group.position.set(12, 0, -2);
        padA.group.position.set(-22, 0, -11); // L1 左侧
        padB.group.position.set(0, 0, -11);   // L1 与 L2 之间
        padC.group.position.set(22, 0, -11);  // L2 右侧

        var activePad = S.point === 'A' ? padA : (S.point === 'B' ? padB : padC);
        meter.group.position.copy(activePad.group.position);

        var mPos = ck.worldPos(meter.group, S.range === 0.6 ? meter.posSmallLocal : meter.posBigLocal);
        var mNeg = ck.worldPos(meter.group, meter.negLocal);
        var l1L = ck.worldPos(bulb1.group, bulb1.leftLocal), l1R = ck.worldPos(bulb1.group, bulb1.rightLocal);
        var l2L = ck.worldPos(bulb2.group, bulb2.leftLocal), l2R = ck.worldPos(bulb2.group, bulb2.rightLocal);

        // 电源正 → 开关左
        wires.addWire([bPos, [8, 2.2, 13.5], sL], 0xdc2626, 1);

        // 开关右 → (C点) → L2右
        if (S.point === 'C') {
          wires.addWire([sR, [24, 2.4, 8], [24, 2.4, -3], mPos], 0xdc2626, 1);
          wires.addWire([mNeg, [17, 2.4, -6], l2R], 0x2563eb, 1);
        } else {
          wires.addWire([sR, [22, 2.4, 6], [20, 2.4, -2], l2R], 0xdc2626, 1);
        }

        // L2左 → (B点) → L1右
        if (S.point === 'B') {
          wires.addWire([l2L, [6, 2.4, -6], mPos], 0x2563eb, 1);
          wires.addWire([mNeg, [-6, 2.4, -6], l1R], 0x10b981, 1);
        } else {
          wires.addWire([l2L, [0, 2.4, -2], l1R], 0x10b981, 1);
        }

        // L1左 → (A点) → 电源负
        if (S.point === 'A') {
          wires.addWire([l1L, [-17, 2.4, -6], mPos], 0x2563eb, 1);
          wires.addWire([mNeg, [-26, 2.4, 2], [-22, 2.4, 13.5], bNeg], 0x1e293b, 1);
        } else {
          wires.addWire([l1L, [-22, 2.4, 3], [-18, 2.4, 13.5], bNeg], 0x1e293b, 1);
        }
      } else {
        // 并联布局：L1 在上支路，L2 在中支路，C 在右侧干路
        bulb1.group.position.set(-4, 0, -12);
        bulb2.group.position.set(-4, 0, 1);
        padA.group.position.set(10, 0, -12);  // L1 支路
        padB.group.position.set(10, 0, 1);    // L2 支路
        padC.group.position.set(22, 0, -5.5); // 总干路

        var activePadP = S.point === 'A' ? padA : (S.point === 'B' ? padB : padC);
        meter.group.position.copy(activePadP.group.position);

        var mPosP = ck.worldPos(meter.group, S.range === 0.6 ? meter.posSmallLocal : meter.posBigLocal);
        var mNegP = ck.worldPos(meter.group, meter.negLocal);
        var b1L = ck.worldPos(bulb1.group, bulb1.leftLocal), b1R = ck.worldPos(bulb1.group, bulb1.rightLocal);
        var b2L = ck.worldPos(bulb2.group, bulb2.leftLocal), b2R = ck.worldPos(bulb2.group, bulb2.rightLocal);

        var rightBus = new T.Vector3(17.5, 2.2, -5.5);
        var leftBus  = new T.Vector3(-18, 2.2, -5.5);

        // 电源正 → 开关左
        wires.addWire([bPos, [8, 2.2, 13.5], sL], 0xdc2626, 1);

        // 开关右 → (C 干路) → 右分流点
        if (S.point === 'C') {
          wires.addWire([sR, [25, 2.4, 7], mPosP], 0xdc2626, 1);
          wires.addWire([mNegP, rightBus], 0xdc2626, 1);
        } else {
          wires.addWire([sR, [21, 2.4, 5], rightBus], 0xdc2626, 1);
        }

        // 上支路 (L1 & A点)
        if (S.point === 'A') {
          wires.addWire([rightBus, [16, 2.4, -10], mPosP], 0x2563eb, 1);
          wires.addWire([mNegP, [3, 2.4, -12], b1R], 0x2563eb, 1);
        } else {
          wires.addWire([rightBus, [12, 2.4, -12], b1R], 0x2563eb, 1);
        }
        wires.addWire([b1L, [-14, 2.4, -12], leftBus], 0x334155, 1);

        // 下支路 (L2 & B点)
        if (S.point === 'B') {
          wires.addWire([rightBus, [16, 2.4, 1], mPosP], 0x10b981, 1);
          wires.addWire([mNegP, [3, 2.4, 1], b2R], 0x10b981, 1);
        } else {
          wires.addWire([rightBus, [12, 2.4, 1], b2R], 0x10b981, 1);
        }
        wires.addWire([b2L, [-14, 2.4, 1], leftBus], 0x334155, 1);

        // 左汇合点 → 电源负
        wires.addWire([leftBus, [-18, 2.2, 13.5], bNeg], 0x1e293b, 1);
      }
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节</h5>' +
        '<div class="ctrl-row"><span>电路类型</span><div class="seg" id="sc-mode"><button data-v="series">串联电路</button><button data-v="parallel">并联电路</button></div></div>' +
        '<div class="ctrl-row"><span>测点位置</span><div class="seg" id="sc-pt"><button data-v="A">A 点</button><button data-v="B">B 点</button><button data-v="C">C 点</button></div></div>' +
        '<div class="ctrl-row"><span>电表量程</span><div class="seg" id="sc-range"><button data-v="0.6">0~0.6 A</button><button data-v="3">0~3 A</button></div></div>' +
        '<div class="ctrl-row"><span>换灯泡</span><div style="display:flex;gap:6px;"><button class="btn small" id="sc-l1" style="flex:1;"></button><button class="btn small" id="sc-l2" style="flex:1;"></button></div></div>' +
        '<div class="ctrl-row"><span>开关</span><div style="display:flex;gap:6px;"><button class="btn small" id="sc-sw" style="flex:1;"></button><button class="btn small" id="sc-touch">按住试触</button></div></div>' +
        '<label class="toggle" style="margin-top:4px;"><span>显示电流方向动画</span><input type="checkbox" id="sc-flow"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="sc-checks"></div>' +
        '<div class="result-box" id="sc-result"></div>' +
        '<button class="btn primary block" id="sc-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#sc-mode button').forEach(function (b) {
      b.addEventListener('click', function () { S.mode = b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#sc-pt button').forEach(function (b) {
      b.addEventListener('click', function () { S.point = b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#sc-range button').forEach(function (b) {
      b.addEventListener('click', function () { S.range = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelector('#sc-l1').addEventListener('click', function () { S.l1 = (S.l1 + 1) % ck.BULB_SPECS.length; syncAll(); });
    ctx.sideLabEl.querySelector('#sc-l2').addEventListener('click', function () { S.l2 = (S.l2 + 1) % ck.BULB_SPECS.length; syncAll(); });
    ctx.sideLabEl.querySelector('#sc-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    var btnTouch = ctx.sideLabEl.querySelector('#sc-touch');
    btnTouch.addEventListener('pointerdown', function () { S.trialTouch = true; syncAll(); });
    function endTouch() { if (S.trialTouch) { S.trialTouch = false; syncAll(); } }
    btnTouch.addEventListener('pointerup', endTouch);
    btnTouch.addEventListener('pointerleave', endTouch);
    ctx.sideLabEl.querySelector('#sc-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });

    ctx.sideLabEl.querySelector('#sc-record').addEventListener('click', function () {
      var p = calc();
      if (!p.on) { ctx.toast('请先闭合开关再记录'); return; }
      if (p.over) { ctx.toast('当前超量程，请切换到 0~3 A 量程后再记录'); return; }
      var key = S.mode + '|' + p.s1.id + '|' + p.s2.id;
      var row = records.find(function (r) { return r.key === key; });
      if (!row) {
        row = { key: key, mode: S.mode === 'series' ? '串联' : '并联', spec: p.s1.id + ' + ' + p.s2.id, A: '—', B: '—', C: '—' };
        records.push(row);
      }
      var iRec = ck.formatMeter(p.iMeter, 'A', S.range);
      row[S.point] = iRec;
      renderData();
      ctx.toast('已记录 ' + row.mode + ' ' + S.point + ' 点：I' + S.point + ' = ' + iRec + ' A');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r) {
            return '<tr><td>' + r.mode + '</td><td>' + r.spec + '</td><td>' + r.A + '</td><td>' + r.B + '</td><td>' + r.C + '</td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:18px;">依次测 A、B、C 三点并记录，会自动合并到同一行方便对比。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">串/并联电流记录表（单位：A）</strong>' +
          (records.length ? '<button class="btn small" id="sc-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>电路</th><th>规格</th><th>IA</th><th>IB</th><th>IC</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="callout blue" style="margin-top:10px;font-size:12.5px;">' +
          '<strong>规律结论：</strong><br>• 串联电路：I<sub>A</sub> = I<sub>B</sub> = I<sub>C</sub><br>• 并联电路：I<sub>C(干路)</sub> = I<sub>A(L1)</sub> + I<sub>B(L2)</sub>' +
        '</div>';
      var clr = ctx.sideDataEl.querySelector('#sc-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var p = calc();
      layoutAndWire();
      sw.setClosed(p.on);
      bulb1.setPower(p.on ? p.i1 * p.i1 * p.s1.r : 0);
      bulb2.setPower(p.on ? p.i2 * p.i2 * p.s2.r : 0);
      meter.setReading(p.on ? p.iMeter : 0, S.range, false);
      padA.setActive(S.point === 'A');
      padB.setActive(S.point === 'B');
      padC.setActive(S.point === 'C');

      labL1.set('L1 ' + p.s1.name);
      labL2.set('L2 ' + p.s2.name);
      labSw.set('开关：' + (p.on ? '已闭合' : '断开'));
      labA.set(S.mode === 'series' ? '测 A 点' : 'A点 (L1支路)');
      labB.set(S.mode === 'series' ? '测 B 点' : 'B点 (L2支路)');
      labC.set(S.mode === 'series' ? '测 C 点' : 'C点 (干路)');

      var iTxt = ck.formatMeter(p.on ? p.iMeter : 0, 'A', S.range);
      ctx.setReadouts([
        { label: '电路', value: S.mode === 'series' ? '串联' : '并联' },
        { label: '电流 I' + S.point, value: p.over ? '超量程!' : (iTxt + ' A') }
      ]);
      ctx.setInsetSub('0~' + S.range + ' A');

      ctx.sideLabEl.querySelectorAll('#sc-mode button').forEach(function (b) { b.classList.toggle('active', b.dataset.v === S.mode); });
      ctx.sideLabEl.querySelectorAll('#sc-pt button').forEach(function (b) { b.classList.toggle('active', b.dataset.v === S.point); });
      ctx.sideLabEl.querySelectorAll('#sc-range button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.range); });
      ctx.sideLabEl.querySelector('#sc-l1').textContent = '换 L1：' + p.s1.id;
      ctx.sideLabEl.querySelector('#sc-l2').textContent = '换 L2：' + p.s2.id;
      var swBtn = ctx.sideLabEl.querySelector('#sc-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);

      var checks = [
        '<div class="check ' + (p.on ? 'ok' : 'info') + '">' + (p.on ? '✓ 开关已闭合' : '○ 开关已断开') + '</div>',
        '<div class="check ok">✓ 电流表串联接入 · 正进负出</div>',
        '<div class="check ' + (p.over ? 'bad' : 'ok') + '">' + (p.over ? '✗ 超过 0.6 A 量程！请改换 0~3 A 量程' : '✓ 不超量程，可以读数记录') + '</div>'
      ];
      ctx.sideLabEl.querySelector('#sc-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#sc-result').innerHTML =
        '<div>I<sub>' + S.point + '</sub> = <b>' + (p.over ? '超量程' : (iTxt + ' A')) + '</b>（0~' + S.range + ' A，分度值 ' + p.div + ' A）</div>' +
        '<div class="muted" style="font-size:12px;">当前规格：L1 ' + p.s1.name + ' · L2 ' + p.s2.name + '</div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meter.tick(dt);
      wires.tick(dt, S.showFlow && p.on, p.iTot);
      ck.drawMeterDial(insetCtx, 0, 0, insetCanvas.width, insetCanvas.height, {
        kind: 'A', range: S.range, value: meter.getValue(), reversed: false
      });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'series'; S.point = 'A'; S.l1 = 0; S.l2 = 2; S.range = 0.6; S.closed = true; S.showFlow = false;
        ctx.sideLabEl.querySelector('#sc-flow').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
