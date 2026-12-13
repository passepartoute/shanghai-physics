/* =========================================================
   3D 互动实验模块：#15 用电流表测量电流（沪科版九年级 第14章 14.4）
   ========================================================= */
PHYS.registerExperiment('ammeter', {
  questions: [
    { q: '电流表应该串联还是并联在被测电路中？为什么不能直接把电流表接在电源两极？', a: '必须串联。因为电流表内阻极小（相当于导线），直接接在电源两极会造成电源短路，烧坏电流表和电源。' },
    { q: '试着打开“正负接线柱接反”，闭合开关观察指针会怎样偏转？有什么危害？', a: '指针会向左反偏，不仅无法读数，还容易打弯指针、损坏电流表。必须让电流从“+”接线柱流入，从“−”接线柱流出。' },
    { q: '在不知道被测电流大小时，应该先选哪个量程？怎样进行“试触”？', a: '先选大量程（0~3 A），快速轻触闭合开关并立即断开，观察指针偏转：若小于 0.6 A，改用小量程（0~0.6 A）以提高精确度。' },
    { q: '把电源调到 3 节（4.5 V）、换上甲灯（6 Ω），如果还用 0~0.6 A 量程，会出现什么现象？', a: '此时电流约 0.75 A 超过 0.6 A，指针迅速偏转超过最大刻度（打表/超量程），必须立即断开开关改换 0~3 A 量程。' },
    { q: '对比 0~0.6 A 和 0~3 A 两个量程，它们的分度值分别是多少？同一个指针位置两排刻度相差几倍？', a: '0~0.6 A 量程分度值是 0.02 A；0~3 A 量程分度值是 0.1 A。大量程读数正好是小量程读数的 5 倍。' },
    { q: '用 2 节电池（3.0 V）和丙灯（15 Ω）测得的电流是 0.20 A，为什么优先用 0~0.6 A 量程而不是 0~3 A 量程？', a: '0.20 A 在 0~3 A 量程上只偏转了 2 小格，估读误差大；改用 0~0.6 A 量程偏转 10 小格，分度值更小，测量更精确。' }
  ],

  design: {
    hook: {
      title: '同一根指针，为什么读出两个相差 5 倍的数？',
      desc: '先投屏放大电流表表盘，故意让同学读数，往往有人读 0.24 A、有人读 1.2 A！顺势引出“看清接线柱确定量程与分度值”这一核心规则。'
    },
    ladder: {
      title: '调零 → 串联 → 正进负出 → 试触选量程 → 读数',
      desc: '通过五步操作规范逐项打勾校验：先在断开状态下确认接线，再用“按住试触”选合适量程，最后闭合稳定读数并记录多组规格。'
    },
    pit: {
      title: '故意制造“反偏”和“超量程”两个现场事故',
      desc: '真实实验室不敢随便让学生接反或超量程烧表，3D 模拟正好让学生当场切换“接反接线柱”和“4.5 V + 6 Ω 小量程”，亲眼看到反偏和打表报警，记忆深刻。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['展示放大的双量程表盘，对比同一指针位置上下两排读数（5 倍关系）。', '明确电流表符号 Ⓐ 及单位 A、mA。'] },
      { stage: '规范实操（梯子）', mins: 22, color: '#2563eb', items: ['点开「显示电流方向」，观察电流从正极出发经开关、灯泡、电流表正接线柱流入、负接线柱流回负极。', '练习「按住试触」与切换 0~0.6 A / 0~3 A 量程，更换甲/乙/丙灯泡并记录 3 组读数。'] },
      { stage: '排坑演示', mins: 12, color: '#7c3aed', items: ['演示“正负接线柱接反”→ 指针向左反偏。', '演示“4.5 V + 甲灯用 0~0.6 A”→ 超量程警告，强化“先大后小试触”口诀。'] },
      { stage: '随堂测验', mins: 6, color: '#0d9488', items: ['打开底栏「边做边问」放大投屏，抽查分度值与试触原则。'] }
    ]
  },

  pitfalls: [
    { wrong: '读电流表示数时，不管接哪个接线柱都直接看上面那排 0~3 A 的刻度。', why: '错！必须先看接线柱：接“−”和“0.6”看下排（分度值 0.02 A）；接“−”和“3”看上排（分度值 0.1 A）。' },
    { wrong: '测量前为了图省事，直接接 0~0.6 A 量程闭合开关。', why: '未知电流大小时应先用大量程试触，防止电流过大烧坏电流表。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;
    var esc = PHYS.ui.esc;

    var S = {
      cells: 2,          // 1/2/3 节 (1.5 / 3.0 / 4.5 V)
      bulbIdx: 1,        // 0:甲6Ω, 1:乙10Ω, 2:丙15Ω
      range: 0.6,        // 0.6 | 3
      closed: false,
      trialTouch: false,
      reversed: false,
      showFlow: true
    };
    var records = [];

    var stage = PHYS.three.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 2.5, 1), distance: 66, theta: 0.12, phi: 0.96, minDist: 34, maxDist: 120
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(ck.makeBoard(54, 34));

    var battery = ck.makeBattery(S.cells);
    battery.group.position.set(0, 0, 10.5);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(-16, 0, 1.5);
    scene.add(sw.group);

    var bulb = ck.makeBulb();
    bulb.group.position.set(-6, 0, -9.5);
    scene.add(bulb.group);

    var meter = ck.makeMeter('A');
    meter.group.position.set(13, 0, -7.5);
    scene.add(meter.group);

    var wires = ck.makeWireSystem(scene);

    var labBat  = stage.addLabel('', function () { return new T.Vector3(0, 4.6, 10.5); }, 'blue');
    var labSw   = stage.addLabel('', function () { return new T.Vector3(-16, 4.2, 1.5); }, '');
    var labBulb = stage.addLabel('', function () { return new T.Vector3(-6, 7.6, -9.5); }, 'orange');
    var labMet  = stage.addLabel('电流表 A', function () { return new T.Vector3(13, 6.8, -7.5); }, 'teal');

    ck.makeClickable(stage, [
      { obj: sw.group, onClick: function () { S.closed = !S.closed; syncAll(); } },
      { obj: bulb.group, onClick: function () { S.bulbIdx = (S.bulbIdx + 1) % 3; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('电流表表盘', '0~0.6 A');
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('点击 3D 开关可闭合/断开；点击 3D 灯泡可换规格；拖动空白处旋转视角');

    function calc() {
      var U = S.cells * 1.5;
      var spec = ck.BULB_SPECS[S.bulbIdx];
      var on = S.closed || S.trialTouch;
      var I = on ? U / spec.r : 0;
      var over = on && !S.reversed && I > S.range;
      var lowPrec = on && !S.reversed && S.range === 3 && I < 0.6 && I > 0;
      return { U: U, spec: spec, on: on, I: I, over: over, lowPrec: lowPrec, div: S.range === 0.6 ? 0.02 : 0.1 };
    }

    function rebuildWires() {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal);
      var sR = ck.worldPos(sw.group, sw.rightLocal);
      var lL = ck.worldPos(bulb.group, bulb.leftLocal);
      var lR = ck.worldPos(bulb.group, bulb.rightLocal);
      var mPos = ck.worldPos(meter.group, S.range === 0.6 ? meter.posSmallLocal : meter.posBigLocal);
      var mNeg = ck.worldPos(meter.group, meter.negLocal);

      var mIn = S.reversed ? mNeg : mPos;
      var mOut = S.reversed ? mPos : mNeg;

      // 电源正极 → 电流表进线
      wires.addWire([bPos, [14, 2.2, 10.5], [mIn.x, 2.5, 4], mIn], 0xdc2626, 1);
      // 电流表出线 → 灯泡右
      wires.addWire([mOut, [6, 2.6, -2], [3, 2.4, -9.5], lR], 0x2563eb, 1);
      // 灯泡左 → 开关右
      wires.addWire([lL, [-14, 2.3, -9.5], [-13, 2.3, -3.5], sR], 0x334155, 1);
      // 开关左 → 电源负极
      wires.addWire([sL, [-19, 2.2, 8.5], [-12, 2.2, 10.5], bNeg], 0x1e293b, 1);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节</h5>' +
        '<div class="ctrl-row"><span>电源节数</span><div class="seg" id="am-cells"><button data-v="1">1节 1.5V</button><button data-v="2">2节 3V</button><button data-v="3">3节 4.5V</button></div></div>' +
        '<div class="ctrl-row"><span>小灯泡</span><div class="seg" id="am-bulb"><button data-v="0">甲 6Ω</button><button data-v="1">乙 10Ω</button><button data-v="2">丙 15Ω</button></div></div>' +
        '<div class="ctrl-row"><span>量程选择</span><div class="seg" id="am-range"><button data-v="0.6">0~0.6 A</button><button data-v="3">0~3 A</button></div></div>' +
        '<div class="ctrl-row"><span>开关操作</span><div style="display:flex;gap:6px;"><button class="btn small" id="am-sw" style="flex:1;"></button><button class="btn small" id="am-touch">按住试触</button></div></div>' +
        '<label class="toggle" style="margin-top:6px;"><span>显示电流方向（正极 → 负极）</span><input type="checkbox" id="am-flow" checked></label>' +
        '<label class="toggle"><span>⚠️ 模拟正负接线柱接反（反偏）</span><input type="checkbox" id="am-rev"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="am-checks"></div>' +
        '<div class="result-box" id="am-result"></div>' +
        '<button class="btn primary block" id="am-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#am-cells button').forEach(function (b) {
      b.addEventListener('click', function () { S.cells = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#am-bulb button').forEach(function (b) {
      b.addEventListener('click', function () { S.bulbIdx = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#am-range button').forEach(function (b) {
      b.addEventListener('click', function () { S.range = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelector('#am-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });

    var btnTouch = ctx.sideLabEl.querySelector('#am-touch');
    btnTouch.addEventListener('pointerdown', function () { S.trialTouch = true; syncAll(); });
    function endTouch() { if (S.trialTouch) { S.trialTouch = false; syncAll(); } }
    btnTouch.addEventListener('pointerup', endTouch);
    btnTouch.addEventListener('pointerleave', endTouch);

    ctx.sideLabEl.querySelector('#am-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });
    ctx.sideLabEl.querySelector('#am-rev').addEventListener('change', function (e) { S.reversed = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#am-record').addEventListener('click', function () {
      var p = calc();
      if (!p.on) { ctx.toast('请先闭合开关再记录读数'); return; }
      if (S.reversed || p.over) { ctx.toast('当前接法异常（反偏或超量程），请先纠正再记录'); return; }
      records.push({ u: p.U.toFixed(1), bulb: p.spec.name, range: '0~' + S.range + ' A', i: ck.formatMeter(p.I, 'A', S.range) });
      renderData();
      ctx.toast('已记录第 ' + records.length + ' 组读数');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.u + ' V</td><td>' + esc(r.bulb) + '</td><td>' + r.range + '</td><td><b>' + r.i + ' A</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:18px;">暂无记录，闭合开关并在正常量程下点“记录这组数据”。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">电流测量记录表</strong>' +
          (records.length ? '<button class="btn small" id="am-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>电源</th><th>灯泡</th><th>量程</th><th>电流 I</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#am-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var p = calc();
      battery.setCells(S.cells);
      sw.setClosed(p.on);
      bulb.setPower(p.on ? p.I * p.I * p.spec.r : 0);
      meter.setReading(p.on ? p.I : 0, S.range, S.reversed && p.on);
      rebuildWires();

      labBat.set('电源 ' + p.U.toFixed(1) + ' V');
      labSw.set('开关：' + (p.on ? '已闭合' : '断开'));
      labBulb.set('小灯泡 ' + p.spec.name);

      var iTxt = ck.formatMeter(p.on ? p.I : 0, 'A', S.range);
      ctx.setReadouts([
        { label: '电源 U', value: p.U.toFixed(1) + ' V' },
        { label: '电流 I', value: (p.on && !S.reversed && !p.over) ? (iTxt + ' A') : (p.over ? '超量程!' : (S.reversed && p.on ? '反偏!' : ck.formatMeter(0, 'A', S.range) + ' A')) }
      ]);
      ctx.setInsetSub('0~' + S.range + ' A');

      ctx.sideLabEl.querySelectorAll('#am-cells button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.cells); });
      ctx.sideLabEl.querySelectorAll('#am-bulb button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.bulbIdx); });
      ctx.sideLabEl.querySelectorAll('#am-range button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.range); });
      var swBtn = ctx.sideLabEl.querySelector('#am-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);

      var checks = [
        '<div class="check ' + (p.on ? 'ok' : 'info') + '">' + (p.on ? '✓ 开关已闭合' : '○ 开关断开（可点开关或“按住试触”）') + '</div>',
        '<div class="check ' + (S.reversed ? 'bad' : 'ok') + '">' + (S.reversed ? '✗ 正负接线柱接反（指针向左反偏）' : '✓ 正进负出接线正确') + '</div>',
        '<div class="check ' + (p.over ? 'bad' : (p.lowPrec ? 'info' : 'ok')) + '">' +
          (p.over ? '✗ 超过 0.6 A 量程！请换 0~3 A 量程' : (p.lowPrec ? '💡 小于 0.6 A，改用 0~0.6 A 量程读数更精确' : '✓ 未超量程')) + '</div>'
      ];
      ctx.sideLabEl.querySelector('#am-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#am-result').innerHTML =
        '<div>当前示数：<b>' + (p.on && !S.reversed && !p.over ? iTxt + ' A' : '无法正常读数') + '</b></div>' +
        '<div>量程 0~' + S.range + ' A，分度值 <b>' + p.div + ' A</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meter.tick(dt);
      wires.tick(dt, S.showFlow && p.on, p.I);
      ck.drawMeterDial(insetCtx, 0, 0, insetCanvas.width, insetCanvas.height, {
        kind: 'A', range: S.range, value: meter.getValue(), reversed: S.reversed && p.on
      });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.cells = 2; S.bulbIdx = 1; S.range = 0.6; S.closed = false; S.reversed = false; S.showFlow = true;
        ctx.sideLabEl.querySelector('#am-flow').checked = true;
        ctx.sideLabEl.querySelector('#am-rev').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
