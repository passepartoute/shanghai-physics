/* =========================================================
   3D 互动实验模块：#20 用电流表和电压表测量电阻（伏安法测电阻 · 沪科版九年级 15.3）
   - 支持「测未知定值电阻 Rx」与「测小灯泡电阻（电阻随温度升高而增大）」双模式
   - 内置中考必考「电路故障模拟」：正常 / 待测电阻断路 / 待测电阻短路
   - 3D 拖拽滑片 P + 双放大表盘 + 自动计算 R=U/I 与平均值 / 非线性 I-U 曲线
   ========================================================= */
PHYS.registerExperiment('voltammetry', {
  questions: [
    { q: '“伏安法”测电阻的实验原理公式是什么？需要直接测量哪两个物理量？', a: '原理公式 R = U / I。用电压表直接测待测电阻两端的电压 U，用电流表测通过它的电流 I。' },
    { q: '测量未知定值电阻 Rx 时，为什么要移动滑片多次测量，并把算出的电阻求平均值？', a: '定值电阻阻值恒定，多次测量求平均值可以有效减小偶然误差。' },
    { q: '切换到【测小灯泡电阻】，从低电压到高电压测 4 组数据并观察算出的 R，为什么 R 越来越大？能不能求平均值？', a: '电压增大时灯丝发热、温度升高，灯丝电阻随温度升高而增大！因此不同亮度下小灯泡电阻本来就不同，绝对不能求平均值。' },
    { q: '【中考高频故障 1】在侧栏打开“待测电阻断路”，观察电流表、电压表和小灯泡各有什么现象？', a: '电流表示数为 0（电路断路），小灯泡不亮，但电压表串联接入电路，示数几乎等于电源电压（4.5 V）！' },
    { q: '【中考高频故障 2】切到“待测电阻短路”，观察电流表和电压表示数发生什么变化？', a: '电压表被导线短接，示数变为 0；电路总电阻变小，电流表示数明显变大！' },
    { q: '如果滑动变阻器不小心“同上”或“同下”接入电路，移动滑片时两表示数会怎样？', a: '“同上”接入电阻恒为 0，“同下”接入电阻恒为最大 20 Ω；无论怎么移动滑片，电流表和电压表示数都不会变化。' }
  ],

  design: {
    hook: {
      title: '定值电阻求平均，小灯泡为什么绝对不许求平均？',
      desc: '先让学生测未知定值电阻 Rx（3 组算出都是 12.0 Ω），再切到“小灯泡”模式从 0.8 V 调到 3.5 V，发现灯丝电阻从 6.9 Ω 一路飙到 9.7 Ω，对比图像一眼看懂区别！'
    },
    ladder: {
      title: '测定值电阻求均值 → 测小灯泡看弯曲 I-U 线 → 模拟断路/短路故障',
      desc: '一步步从标准伏安法过渡到非线性灯丝特性，最后用故障模拟器把中考电路故障题变成肉眼可见的 3D 现象。'
    },
    pit: {
      title: '待测元件断路时，电压表反而接近电源电压 4.5 V！',
      desc: '学生最难理解“都断路了电压表怎么还有 4.5 V 示数”。切到「待测元件断路」模式，结合 3D 电路指明电压表直接连向电源正负极，瞬间秒懂。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['拿出贴着“Rx = ?”的未知电阻：没有欧姆表，怎样用电流表和电压表测出它的阻值？'] },
      { stage: '测未知定值电阻', mins: 15, color: '#2563eb', items: ['拖动 3D 滑片 P 测 3~4 组 U、I 数据并记录，在「数据」页签看 R = U/I 与平均值 12.0 Ω。'] },
      { stage: '测小灯泡电阻', mins: 13, color: '#7c3aed', items: ['切到顶部「💡 测小灯泡电阻」，从暗到亮测 4 组数据，看 I-U 曲线向下弯曲，理解“温度越高电阻越大，不能求平均值”。'] },
      { stage: '故障排查实战', mins: 12, color: '#0d9488', items: ['依次演示「待测元件断路」「待测元件短路」，总结“无流有压是断路，有流无压是短路”口诀。'] }
    ]
  },

  pitfalls: [
    { wrong: '测小灯泡电阻时，为了减小误差也要把不同电压下算出的电阻求平均值。', why: '错！小灯泡灯丝电阻随温度升高而增大，不同电压下对应不同温度的真实阻值，求平均值没有物理意义。' },
    { wrong: '电路中待测电阻断路了，所以并联在它两端的电压表示数也应该是 0。', why: '正好相反！待测电阻断路后，电压表通过变阻器、电流表直接接在电源两端，示数几乎等于电源电压。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;

    var U_BAT = 4.5;
    var RP_MAX = 30;
    var RX_TRUE = 12; // 未知定值电阻真实阻值 12 Ω

    var S = {
      specimen: 'resistor', // 'resistor' | 'bulb'
      fault: 'none',        // 'none' | 'open' | 'short'
      rpRatio: 0.4,
      closed: true,
      showFlow: true
    };
    var recRx = [];
    var recBulb = [];

    var stage = PHYS.three.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 2.5, 0), distance: 74, theta: 0.08, phi: 0.92, minDist: 40, maxDist: 135
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(ck.makeBoard(64, 40));

    var battery = ck.makeBattery(3);
    battery.group.position.set(-14, 0, 14);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(6, 0, 14);
    scene.add(sw.group);

    var rheo = ck.makeRheostat();
    rheo.group.position.set(16, 0, -2);
    scene.add(rheo.group);

    var resObj = ck.makeResistor('Rx = ?');
    resObj.group.position.set(-14, 0, -2);
    scene.add(resObj.group);

    var bulbObj = ck.makeBulb();
    bulbObj.group.position.set(-14, 0, -2);
    bulbObj.group.visible = false;
    scene.add(bulbObj.group);

    var meterA = ck.makeMeter('A');
    meterA.group.position.set(-22, 0, -13);
    scene.add(meterA.group);

    var meterV = ck.makeMeter('V');
    meterV.group.position.set(-2, 0, -13);
    scene.add(meterV.group);

    var wires = ck.makeWireSystem(scene);

    stage.addLabel('电源 4.5 V', function () { return new T.Vector3(-14, 4.6, 14); }, 'blue');
    var labSw   = stage.addLabel('', function () { return new T.Vector3(6, 4.2, 14); }, '');
    var labSpec = stage.addLabel('', function () { return new T.Vector3(-14, S.specimen === 'bulb' ? 7.6 : 5.2, -2); }, 'orange');
    var labRheo = stage.addLabel('', function () { return new T.Vector3(16, 8.2, -2); }, 'teal');
    stage.addLabel('电流表 A', function () { return new T.Vector3(-22, 6.8, -13); }, 'blue');
    stage.addLabel('电压表 V', function () { return new T.Vector3(-2, 6.8, -13); }, 'teal');

    stage.draggable(rheo.slider, {
      planeNormal: new T.Vector3(0, 1, 0),
      onMove: function (p) {
        var localX = p.x - rheo.group.position.x;
        S.rpRatio = Math.max(0, Math.min(1, (localX + 5.2) / 10.4));
        syncAll();
      }
    });
    ck.makeClickable(stage, [
      { obj: sw.group, onClick: function () { S.closed = !S.closed; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('电流表 + 电压表', '伏安法双表盘');
    insetCanvas.parentElement.style.width = '296px';
    insetCanvas.width = 320;
    insetCanvas.height = 148;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.setHint('左右拖动 3D 滑片 P 改变电压和电流；上方可切换测未知电阻 Rx 或小灯泡；右侧可演练断路/短路故障');
    ctx.scenesEl.innerHTML =
      '<div class="seg" id="va-spec">' +
        '<button class="active" data-s="resistor">🧱 测未知定值电阻 Rx</button>' +
        '<button data-s="bulb">💡 测小灯泡电阻（非线性）</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { S.specimen = b.dataset.s; syncAll(); renderData(); });
    });

    // 数值求解小灯泡温度依赖电阻 R(U) = 4.5 + 2.8 * sqrt(U)
    function solveBulb(Rp) {
      var u = 2.0;
      for (var k = 0; k < 18; k++) {
        var r = 4.5 + 2.8 * Math.sqrt(Math.max(0.01, u));
        u = U_BAT * r / (r + Rp);
      }
      var rFinal = 4.5 + 2.8 * Math.sqrt(Math.max(0.01, u));
      return { u: u, r: rFinal, i: u / rFinal };
    }

    function calc() {
      var Rp = S.rpRatio * RP_MAX;
      var I = 0, U = 0, Rnow = null;
      if (S.closed) {
        if (S.fault === 'open') {
          I = 0; U = U_BAT; Rnow = null;
        } else if (S.fault === 'short') {
          var effRp = Math.max(2.0, Rp); // 防止除零
          I = U_BAT / effRp; U = 0; Rnow = 0;
        } else if (S.specimen === 'resistor') {
          I = U_BAT / (RX_TRUE + Rp);
          U = I * RX_TRUE;
          Rnow = RX_TRUE;
        } else {
          var b = solveBulb(Rp);
          I = b.i; U = b.u; Rnow = b.r;
        }
      }
      var aRange = I > 0.6 ? 3 : 0.6;
      var vRange = U > 3.0 ? 15 : 3;
      return { Rp: Rp, I: I, U: U, Rnow: Rnow, aRange: aRange, vRange: vRange };
    }

    function rebuildWires(aRange, vRange) {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal), sR = ck.worldPos(sw.group, sw.rightLocal);
      var rhIn = ck.worldPos(rheo.group, rheo.inLocal), rhOut = ck.worldPos(rheo.group, rheo.outLocal);
      var specG = S.specimen === 'resistor' ? resObj : bulbObj;
      var rL = ck.worldPos(specG.group, specG.leftLocal), rR = ck.worldPos(specG.group, specG.rightLocal);
      var aPos = ck.worldPos(meterA.group, aRange === 0.6 ? meterA.posSmallLocal : meterA.posBigLocal);
      var aNeg = ck.worldPos(meterA.group, meterA.negLocal);
      var vPos = ck.worldPos(meterV.group, vRange === 3 ? meterV.posSmallLocal : meterV.posBigLocal);
      var vNeg = ck.worldPos(meterV.group, meterV.negLocal);

      wires.addWire([bPos, [-3, 2.2, 14], sL], 0xdc2626, 1);
      wires.addWire([sR, [10, 2.4, 9], rhIn], 0xdc2626, 1);
      wires.addWire([rhOut, [20, 4.5, -6], [2, 3.2, -2], rR], 0x2563eb, 1);
      wires.addWire([rL, [-20, 2.6, -5], aPos], 0x10b981, 1);
      wires.addWire([aNeg, [-27, 2.4, 2], [-25, 2.4, 14], bNeg], 0x1e293b, 1);
      wires.addWire([rR, [-6, 3.4, -6], vPos], 0x7c3aed, 0);
      wires.addWire([rL, [-14, 3.4, -7], vNeg], 0x475569, 0);

      // 短路模拟导线
      if (S.fault === 'short') {
        wires.addWire([rR, [-14, 3.8, 2.5], rL], 0xef4444, 1);
      }
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节与故障模拟</h5>' +
        '<div class="ctrl-row"><span>滑片 P</span><div class="slider-wrap"><input id="va-rp" type="range" min="0" max="30" step="0.5"><output id="va-rp-out"></output></div></div>' +
        '<div class="ctrl-row"><span>电路状态</span><div class="seg" id="va-fault"><button data-f="none">正常</button><button data-f="open">断路</button><button data-f="short">短路</button></div></div>' +
        '<div class="ctrl-row"><span>开关</span><button class="btn small" id="va-sw"></button></div>' +
        '<label class="toggle" style="margin-top:4px;"><span>显示电流方向动画</span><input type="checkbox" id="va-flow" checked></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与计算（R = U / I）</h5>' +
        '<div class="check-list" id="va-checks"></div>' +
        '<div class="result-box" id="va-result"></div>' +
        '<button class="btn primary block" id="va-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    var slRp = ctx.sideLabEl.querySelector('#va-rp');
    var outRp = ctx.sideLabEl.querySelector('#va-rp-out');
    slRp.addEventListener('input', function () { S.rpRatio = (+slRp.value) / RP_MAX; syncAll(); });
    ctx.sideLabEl.querySelectorAll('#va-fault button').forEach(function (b) {
      b.addEventListener('click', function () { S.fault = b.dataset.f; syncAll(); });
    });
    ctx.sideLabEl.querySelector('#va-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    ctx.sideLabEl.querySelector('#va-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });

    ctx.sideLabEl.querySelector('#va-record').addEventListener('click', function () {
      var p = calc();
      if (!S.closed || S.fault !== 'none') { ctx.toast('请在电路正常且开关闭合状态下记录测量数据'); return; }
      var uStr = ck.formatMeter(p.U, 'V', p.vRange);
      var iStr = ck.formatMeter(p.I, 'A', p.aRange);
      var uNum = +uStr, iNum = +iStr;
      var item = { u: uNum, i: iNum, uStr: uStr, iStr: iStr, r: iNum > 0 ? +(uNum / iNum).toFixed(1) : 0 };
      if (S.specimen === 'resistor') recRx.push(item); else recBulb.push(item);
      renderData();
      ctx.toast('已记录：U = ' + uStr + ' V，I = ' + iStr + ' A → R = ' + item.r + ' Ω');
    });

    function renderData() {
      var list = S.specimen === 'resistor' ? recRx : recBulb;
      ctx.setDataCount(recRx.length + recBulb.length);
      var rows = list.length
        ? list.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + (r.uStr || r.u.toFixed(1)) + '</td><td>' + (r.iStr || r.i.toFixed(2)) + '</td><td><b>' + r.r.toFixed(1) + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:14px;">拖动滑片在不同电压下记录 3~4 组数据。</td></tr>';

      var avgHtml = '';
      if (S.specimen === 'resistor' && list.length) {
        var avg = list.reduce(function (s, d) { return s + d.r; }, 0) / list.length;
        avgHtml = '<div class="callout blue" style="margin-top:8px;font-size:12.5px;">✓ 定值电阻平均值：<strong>R<sub>x</sub> = ' + avg.toFixed(1) + ' Ω</strong>（多次测量求平均以减小误差）</div>';
      } else if (S.specimen === 'bulb' && list.length) {
        avgHtml = '<div class="callout" style="margin-top:8px;font-size:12.5px;">⚠️ <strong>注意：</strong>小灯泡电阻随温度升高而增大，<strong>不能求平均值</strong>！</div>';
      }

      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<strong style="font-size:13px;">' + (S.specimen === 'resistor' ? '定值电阻 Rx 测量表' : '小灯泡电阻测量表') + '</strong>' +
          (list.length ? '<button class="btn small" id="va-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>U / V</th><th>I / A</th><th>R = U/I (Ω)</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        avgHtml +
        '<div class="panel-sec" style="margin-top:10px;padding:8px;">' +
          '<h5 style="margin-bottom:4px;">📈 实时 I–U 图像' + (S.specimen === 'bulb' ? '（弯曲=电阻变化）' : '（直线=阻值恒定）') + '</h5>' +
          '<canvas id="va-chart" width="290" height="160" style="width:100%;display:block;"></canvas>' +
        '</div>';

      var clr = ctx.sideDataEl.querySelector('#va-clr');
      if (clr) clr.addEventListener('click', function () {
        if (S.specimen === 'resistor') recRx = []; else recBulb = [];
        renderData();
      });

      ck.drawXYChart(ctx.sideDataEl.querySelector('#va-chart'), list.map(function (d) { return { x: d.u, y: d.i }; }), {
        maxX: 4.5, maxY: 0.5, xLabel: 'U / V', yLabel: 'I / A', color: S.specimen === 'resistor' ? '#2563eb' : '#ea7a12'
      });
    }

    function syncAll() {
      var p = calc();
      resObj.group.visible = S.specimen === 'resistor';
      bulbObj.group.visible = S.specimen === 'bulb';
      bulbObj.setPower((S.closed && S.fault === 'none' && S.specimen === 'bulb') ? p.U * p.I : 0);
      rheo.setRatio(S.rpRatio);
      sw.setClosed(S.closed);
      meterA.setReading(p.I, p.aRange, false);
      meterV.setReading(p.U, p.vRange, false);
      rebuildWires(p.aRange, p.vRange);

      labSw.set('开关：' + (S.closed ? '已闭合' : '断开'));
      labSpec.set(S.specimen === 'resistor' ? '未知定值电阻 Rx' : '小灯泡 L（灯丝发热）');
      labRheo.set('滑片 P：Rp = ' + p.Rp.toFixed(1) + ' Ω');

      var uTxt = ck.formatMeter(p.U, 'V', p.vRange);
      var iTxt = ck.formatMeter(p.I, 'A', p.aRange);
      ctx.setReadouts([
        { label: '电压 U', value: uTxt + ' V' },
        { label: '电流 I', value: iTxt + ' A' },
        { label: '测得 R', value: (p.I > 0.005 && S.fault === 'none') ? (p.U / p.I).toFixed(1) + ' Ω' : '—' }
      ]);
      ctx.setInsetSub('0~' + p.aRange + 'A · 0~' + p.vRange + 'V');

      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.s === S.specimen); });
      ctx.sideLabEl.querySelectorAll('#va-fault button').forEach(function (b) { b.classList.toggle('active', b.dataset.f === S.fault); });
      slRp.value = p.Rp.toFixed(1);
      outRp.textContent = p.Rp.toFixed(1) + ' Ω';
      var swBtn = ctx.sideLabEl.querySelector('#va-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);

      var checks = [];
      if (S.fault === 'open') {
        checks.push('<div class="check bad">⚡ 故障：待测元件断路 → I = 0，U ≈ 电源电压 4.5 V！</div>');
      } else if (S.fault === 'short') {
        checks.push('<div class="check bad">⚡ 故障：待测元件短路 → U = 0，I 明显变大！</div>');
      } else {
        checks.push('<div class="check ok">✓ 电路正常，伏安法接线正确</div>');
        if (S.specimen === 'bulb') {
          checks.push('<div class="check info">🔥 电压越高灯越亮，灯丝温度升高导致电阻增大</div>');
        }
      }
      ctx.sideLabEl.querySelector('#va-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#va-result').innerHTML =
        '<div>U = <b>' + uTxt + ' V</b> · I = <b>' + iTxt + ' A</b></div>' +
        '<div>R = U / I = <b>' + (p.I > 0.005 && S.fault === 'none' ? (p.U / p.I).toFixed(1) + ' Ω' : (S.fault === 'open' ? '无穷大（断路）' : (S.fault === 'short' ? '0 Ω（短路）' : '—'))) + '</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meterA.tick(dt);
      meterV.tick(dt);
      wires.tick(dt, S.showFlow && S.closed && S.fault !== 'open', p.I);
      ck.drawMeterDial(insetCtx, 0, 0, 160, 148, { kind: 'A', range: p.aRange, value: meterA.getValue(), label: '电流表' });
      ck.drawMeterDial(insetCtx, 160, 0, 160, 148, { kind: 'V', range: p.vRange, value: meterV.getValue(), label: '电压表' });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.specimen = 'resistor'; S.fault = 'none'; S.rpRatio = 0.4; S.closed = true; S.showFlow = true;
        ctx.sideLabEl.querySelector('#va-flow').checked = true;
        syncAll(); renderData();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
