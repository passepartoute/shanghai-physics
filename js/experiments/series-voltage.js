/* =========================================================
   3D 互动实验模块：#18 探究串联电路和并联电路中电压的特点（沪科版九年级 14.5）
   ========================================================= */
PHYS.registerExperiment('series-voltage', {
  questions: [
    { q: '串联电路中接了不同规格的甲灯（6 Ω）和丙灯（15 Ω），电源 4.5 V。猜一猜两灯两端电压一样大吗？', a: '不一样大！串联电路按电阻正比分压：U1 ≈ 1.3 V，U2 ≈ 3.2 V，但它们的和正好等于总电压 U = 4.5 V。' },
    { q: '把串联电路中的 L1、L2 换成相同规格（甲 + 甲），两灯电压就相等了（各 2.25 V）。能由此得出“串联各用电器电压一定相等”吗？', a: '不能！那是两灯规格完全相同时的特例。普遍规律是串联总电压等于各部分电压之和：U = U1 + U2。' },
    { q: '【经典踩坑】有同学在测完 U1 后，只拆掉电压表接在 L1 左端的线直接改接到 L2 右端想测 U2，这样做对吗？为什么？', a: '不对！那样会导致电压表正负接线柱接反、指针反偏。必须正确保持电流从“+”进、“−”出。' },
    { q: '切换到【并联】电路，分别测量 L1 两端（U1）、L2 两端（U2）和电源总电压（U），三个示数有什么关系？', a: '三者完全相等：U = U1 = U2！即便换用不同规格的灯泡，各支路两端电压依然相等。' },
    { q: '为什么我们家中所有电灯、电视、空调都是并联而不是串联的？', a: '并联电路中各支路两端电压都等于家庭电源电压 220 V，且各用电器互不影响，一个关了其余仍可正常工作。' },
    { q: '如果两只不同规格的灯泡测得两端电压相等，能断定它们一定是并联吗？', a: '可以判断！因为不同规格（电阻不同）的两灯串联时分压一定不等，只有并联时它们两端电压才相等。（若规格相同则串、并联都可能电压相等。）' }
  ],

  design: {
    hook: {
      title: '串联分压不平分，并联电压全相同？',
      desc: '用 3 节电池（4.5 V）串联甲（6 Ω）与丙（15 Ω）两只灯，让学生先猜电压各是多少（多数猜平分 2.25 V），实测却是 1.29 V 与 3.21 V，相加恰好 4.50 V！'
    },
    ladder: {
      title: '串联测 U1 / U2 / U → 换规格复测 → 并联测 U1 / U2 / U',
      desc: '点击按钮切换电压表并联位置（L1 两端、L2 两端、电源总电压），表格自动把 U1、U2、U 归在同一行，一眼看出加和与相等关系。'
    },
    pit: {
      title: '两灯电压相等就一定是并联吗？',
      desc: '先在串联模式把 L1 和 L2 都设为“甲”，发现 U1 = U2 = 2.25 V，现场拆穿“电压相等必并联”的经典中考陷阱！'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['复习串联电流处处相等，追问：“那串联电压是不是也处处相等呢？”'] },
      { stage: '梯子探究', mins: 26, color: '#2563eb', items: ['串联模式下依次选「测 U1」「测 U2」「测总电压 U」并记录（注意 4.5 V 需用 0~15 V，单灯低于 3 V 可换 0~3 V 读得更准）。', '换不同规格灯泡再测一组串联数据。', '切到并联模式测 U1、U2、U，换规格验证各支路电压始终相等。'] },
      { stage: '归纳排坑', mins: 9, color: '#7c3aed', items: ['对照数据表归纳：串联 U = U1 + U2；并联 U = U1 = U2。', '讨论“规格相同的两灯串联电压也相等”的反例。'] },
      { stage: '随堂练习', mins: 5, color: '#0d9488', items: ['用底栏「边做边问」放大投屏检验掌握情况。'] }
    ]
  },

  pitfalls: [
    { wrong: '串联电路中两个灯泡两端的电压一定相等。', why: '只有在两灯规格（电阻）相同时才相等；普遍规律是总电压等于各用电器两端电压之和 U = U1 + U2。' },
    { wrong: '两盏灯两端电压相等，它们一定是并联的。', why: '不严密！两盏规格相同的灯串联时，它们两端的电压也相等。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;

    var S = {
      mode: 'series',  // 'series' | 'parallel'
      point: 'U1',     // 'U1' | 'U2' | 'U'
      l1: 0,           // 甲 6Ω
      l2: 2,           // 丙 15Ω
      cells: 3,        // 3节 4.5V (或 2节 3.0V)
      range: 15,       // 3 | 15
      closed: true,
      showFlow: false
    };
    var records = [];

    var stage = PHYS.three.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 2, 0), distance: 72, theta: 0.08, phi: 0.92, minDist: 38, maxDist: 130
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(ck.makeBoard(60, 38));

    var battery = ck.makeBattery(S.cells);
    battery.group.position.set(-4, 0, 13);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(16, 0, 13);
    scene.add(sw.group);

    var bulb1 = ck.makeBulb();
    var bulb2 = ck.makeBulb();
    scene.add(bulb1.group, bulb2.group);

    var meter = ck.makeMeter('V');
    meter.group.position.set(0, 0, -13);
    scene.add(meter.group);

    var wires = ck.makeWireSystem(scene);

    var labBat = stage.addLabel('', function () { return new T.Vector3(-4, 4.6, 13); }, 'blue');
    var labSw  = stage.addLabel('', function () { return new T.Vector3(16, 4.2, 13); }, '');
    var labL1  = stage.addLabel('', function () { return bulb1.group.position.clone().add(new T.Vector3(0, 7.5, 0)); }, 'orange');
    var labL2  = stage.addLabel('', function () { return bulb2.group.position.clone().add(new T.Vector3(0, 7.5, 0)); }, 'orange');
    var labMet = stage.addLabel('', function () { return new T.Vector3(0, 6.8, -13); }, 'teal');

    ck.makeClickable(stage, [
      { obj: sw.group,    onClick: function () { S.closed = !S.closed; syncAll(); } },
      { obj: bulb1.group, onClick: function () { S.l1 = (S.l1 + 1) % ck.BULB_SPECS.length; syncAll(); } },
      { obj: bulb2.group, onClick: function () { S.l2 = (S.l2 + 1) % ck.BULB_SPECS.length; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('电压表表盘', '0~15 V');
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('点击右侧按钮切换电压表测 U1 / U2 / 总电压 U；点灯泡换规格；点开关通断');

    function calc() {
      var U = S.cells * 1.5;
      var s1 = ck.BULB_SPECS[S.l1], s2 = ck.BULB_SPECS[S.l2];
      var i1 = 0, i2 = 0, u1 = 0, u2 = 0, vMeter = 0;
      if (S.closed) {
        if (S.mode === 'series') {
          i1 = i2 = U / (s1.r + s2.r);
          u1 = i1 * s1.r;
          u2 = i2 * s2.r;
        } else {
          i1 = U / s1.r;
          i2 = U / s2.r;
          u1 = U;
          u2 = U;
        }
      }
      if (S.point === 'U') vMeter = U;
      else if (S.point === 'U1') vMeter = u1;
      else vMeter = u2;
      var over = vMeter > S.range;
      return { U: U, s1: s1, s2: s2, i1: i1, i2: i2, u1: u1, u2: u2, vMeter: vMeter, over: over, div: S.range === 3 ? 0.1 : 0.5 };
    }

    function layoutAndWire() {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal), sR = ck.worldPos(sw.group, sw.rightLocal);
      var mPos = ck.worldPos(meter.group, S.range === 3 ? meter.posSmallLocal : meter.posBigLocal);
      var mNeg = ck.worldPos(meter.group, meter.negLocal);

      if (S.mode === 'series') {
        bulb1.group.position.set(-13, 0, -1);
        bulb2.group.position.set(13, 0, -1);
      } else {
        bulb1.group.position.set(-11, 0, -3.5);
        bulb2.group.position.set(11, 0, 3.5);
      }

      var l1L = ck.worldPos(bulb1.group, bulb1.leftLocal), l1R = ck.worldPos(bulb1.group, bulb1.rightLocal);
      var l2L = ck.worldPos(bulb2.group, bulb2.leftLocal), l2R = ck.worldPos(bulb2.group, bulb2.rightLocal);

      if (S.mode === 'series') {
        wires.addWire([bPos, [8, 2.2, 13], sL], 0xdc2626, 1);
        wires.addWire([sR, [22, 2.3, 6], [20, 2.3, -1], l2R], 0xdc2626, 1);
        wires.addWire([l2L, [0, 2.3, -1], l1R], 0x10b981, 1);
        wires.addWire([l1L, [-22, 2.3, 4], [-18, 2.3, 13], bNeg], 0x1e293b, 1);
      } else {
        var rBus = new T.Vector3(21, 2.3, 0);
        var lBus = new T.Vector3(-21, 2.3, 0);
        wires.addWire([bPos, [8, 2.2, 13], sL], 0xdc2626, 1);
        wires.addWire([sR, [22, 2.3, 7], rBus], 0xdc2626, 1);
        wires.addWire([rBus, [12, 2.3, -3.5], l1R], 0x2563eb, 1);
        wires.addWire([l1L, [-18, 2.3, -3.5], lBus], 0x334155, 1);
        wires.addWire([rBus, [17, 2.3, 3.5], l2R], 0x10b981, 1);
        wires.addWire([l2L, [-8, 2.3, 3.5], lBus], 0x334155, 1);
        wires.addWire([lBus, [-21, 2.2, 13], bNeg], 0x1e293b, 1);
      }

      // 紫色电压表并联导线
      if (S.point === 'U1') {
        wires.addWire([l1R, [l1R.x + 2, 3.2, -7.5], mPos], 0x7c3aed, 0);
        wires.addWire([l1L, [l1L.x - 2, 3.2, -7.5], mNeg], 0x475569, 0);
      } else if (S.point === 'U2') {
        wires.addWire([l2R, [l2R.x + 2, 3.4, -7.5], mPos], 0x7c3aed, 0);
        wires.addWire([l2L, [l2L.x - 1, 3.4, -7.5], mNeg], 0x475569, 0);
      } else {
        wires.addWire([bPos, [8, 3.5, 4], [5, 3.5, -6], mPos], 0x7c3aed, 0);
        wires.addWire([bNeg, [-16, 3.5, 4], [-7, 3.5, -6], mNeg], 0x475569, 0);
      }
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节</h5>' +
        '<div class="ctrl-row"><span>电路类型</span><div class="seg" id="sv-mode"><button data-v="series">串联电路</button><button data-v="parallel">并联电路</button></div></div>' +
        '<div class="ctrl-row"><span>电压测点</span><div class="seg" id="sv-pt"><button data-v="U1">L1 (U1)</button><button data-v="U2">L2 (U2)</button><button data-v="U">总电压 U</button></div></div>' +
        '<div class="ctrl-row"><span>电源电压</span><div class="seg" id="sv-cells"><button data-v="2">2节 3.0V</button><button data-v="3">3节 4.5V</button></div></div>' +
        '<div class="ctrl-row"><span>量程选择</span><div class="seg" id="sv-range"><button data-v="3">0~3 V</button><button data-v="15">0~15 V</button></div></div>' +
        '<div class="ctrl-row"><span>换灯泡</span><div style="display:flex;gap:6px;"><button class="btn small" id="sv-l1" style="flex:1;"></button><button class="btn small" id="sv-l2" style="flex:1;"></button></div></div>' +
        '<div class="ctrl-row"><span>开关</span><button class="btn small" id="sv-sw"></button></div>' +
        '<label class="toggle" style="margin-top:4px;"><span>显示电流方向动画</span><input type="checkbox" id="sv-flow"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="sv-checks"></div>' +
        '<div class="result-box" id="sv-result"></div>' +
        '<button class="btn primary block" id="sv-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#sv-mode button').forEach(function (b) { b.addEventListener('click', function () { S.mode = b.dataset.v; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#sv-pt button').forEach(function (b) { b.addEventListener('click', function () { S.point = b.dataset.v; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#sv-cells button').forEach(function (b) { b.addEventListener('click', function () { S.cells = +b.dataset.v; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#sv-range button').forEach(function (b) { b.addEventListener('click', function () { S.range = +b.dataset.v; syncAll(); }); });
    ctx.sideLabEl.querySelector('#sv-l1').addEventListener('click', function () { S.l1 = (S.l1 + 1) % ck.BULB_SPECS.length; syncAll(); });
    ctx.sideLabEl.querySelector('#sv-l2').addEventListener('click', function () { S.l2 = (S.l2 + 1) % ck.BULB_SPECS.length; syncAll(); });
    ctx.sideLabEl.querySelector('#sv-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    ctx.sideLabEl.querySelector('#sv-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });

    ctx.sideLabEl.querySelector('#sv-record').addEventListener('click', function () {
      var p = calc();
      if (!S.closed && S.point !== 'U') { ctx.toast('请先闭合开关再测量用电器两端电压'); return; }
      if (p.over) { ctx.toast('超量程！请切换到 0~15 V 量程再记录'); return; }
      var key = S.mode + '|' + S.cells + '|' + p.s1.id + '|' + p.s2.id;
      var row = records.find(function (r) { return r.key === key; });
      if (!row) {
        row = { key: key, mode: S.mode === 'series' ? '串联' : '并联', spec: p.s1.id + '+' + p.s2.id, U1: '—', U2: '—', U: '—' };
        records.push(row);
      }
      var vRec = ck.formatMeter(p.vMeter, 'V', S.range);
      row[S.point] = vRec;
      renderData();
      ctx.toast('已记录 ' + row.mode + ' ' + S.point + ' = ' + vRec + ' V');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r) {
            return '<tr><td>' + r.mode + '</td><td>' + r.spec + '</td><td>' + r.U1 + '</td><td>' + r.U2 + '</td><td>' + r.U + '</td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:18px;">依次测 U1、U2、U 并记录，同规格数据自动合并一行。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">串/并联电压记录表（单位：V）</strong>' +
          (records.length ? '<button class="btn small" id="sv-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>电路</th><th>规格</th><th>U1</th><th>U2</th><th>总 U</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="callout blue" style="margin-top:10px;font-size:12.5px;">' +
          '<strong>规律结论：</strong><br>• 串联电路：U = U<sub>1</sub> + U<sub>2</sub><br>• 并联电路：U = U<sub>1</sub> = U<sub>2</sub>' +
        '</div>';
      var clr = ctx.sideDataEl.querySelector('#sv-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var p = calc();
      battery.setCells(S.cells);
      layoutAndWire();
      sw.setClosed(S.closed);
      bulb1.setPower(S.closed ? p.i1 * p.i1 * p.s1.r : 0);
      bulb2.setPower(S.closed ? p.i2 * p.i2 * p.s2.r : 0);
      meter.setReading(p.vMeter, S.range, false);

      labBat.set('电源 ' + p.U.toFixed(1) + ' V');
      labSw.set('开关：' + (S.closed ? '已闭合' : '断开'));
      labL1.set('L1 ' + p.s1.name);
      labL2.set('L2 ' + p.s2.name);
      labMet.set('电压表（测 ' + (S.point === 'U1' ? 'L1 两端' : (S.point === 'U2' ? 'L2 两端' : '电源总电压')) + '）');

      var vTxt = ck.formatMeter(p.vMeter, 'V', S.range);
      ctx.setReadouts([
        { label: '电路', value: S.mode === 'series' ? '串联' : '并联' },
        { label: S.point, value: p.over ? '超量程!' : vTxt + ' V' }
      ]);
      ctx.setInsetSub('0~' + S.range + ' V');

      ctx.sideLabEl.querySelectorAll('#sv-mode button').forEach(function (b) { b.classList.toggle('active', b.dataset.v === S.mode); });
      ctx.sideLabEl.querySelectorAll('#sv-pt button').forEach(function (b) { b.classList.toggle('active', b.dataset.v === S.point); });
      ctx.sideLabEl.querySelectorAll('#sv-cells button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.cells); });
      ctx.sideLabEl.querySelectorAll('#sv-range button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.range); });
      ctx.sideLabEl.querySelector('#sv-l1').textContent = '换 L1：' + p.s1.id;
      ctx.sideLabEl.querySelector('#sv-l2').textContent = '换 L2：' + p.s2.id;
      var swBtn = ctx.sideLabEl.querySelector('#sv-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);

      var checks = [
        '<div class="check ok">✓ 电压表并联接入 · 正进负出</div>',
        '<div class="check ' + (p.over ? 'bad' : 'ok') + '">' + (p.over ? '✗ 超过 3 V 量程！请换 0~15 V 量程' : '✓ 未超量程，可以记录读数') + '</div>'
      ];
      ctx.sideLabEl.querySelector('#sv-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#sv-result').innerHTML =
        '<div>' + S.point + ' = <b>' + (p.over ? '超量程' : vTxt + ' V') + '</b>（0~' + S.range + ' V，分度值 ' + p.div + ' V）</div>' +
        '<div class="muted" style="font-size:12px;">当前规格：L1 ' + p.s1.name + ' · L2 ' + p.s2.name + '</div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meter.tick(dt);
      wires.tick(dt, S.showFlow && S.closed, p.i1 + p.i2);
      ck.drawMeterDial(insetCtx, 0, 0, insetCanvas.width, insetCanvas.height, {
        kind: 'V', range: S.range, value: meter.getValue(), reversed: false
      });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'series'; S.point = 'U1'; S.l1 = 0; S.l2 = 2; S.cells = 3; S.range = 15; S.closed = true; S.showFlow = false;
        ctx.sideLabEl.querySelector('#sv-flow').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
