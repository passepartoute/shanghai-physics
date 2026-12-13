/* =========================================================
   3D 互动实验模块：#19 探究电流与电压、电阻的关系（欧姆定律 · 沪科版九年级 15.2）
   - 两个探究模式一键切换：控 R 探 I-U / 控 U=2.0V 探 I-R
   - 3D 滑动变阻器滑片 P 直接拖拽调节 + 双放大模拟表盘（电流表 + 电压表）
   - 数据页签实时绘制 I-U 直线 / I-R 反比例曲线
   ========================================================= */
PHYS.registerExperiment('ohm', {
  questions: [
    { q: '连接电路时，开关应处于什么状态？滑动变阻器的滑片 P 应放在阻值最大还是最小处？', a: '开关应断开；滑片 P 应移到阻值最大处（本实验台最右端），目的是保护电路。' },
    { q: '在【探究 I 与 U 关系】时，保持定值电阻 R = 10 Ω 不变，滑动变阻器除了保护电路外，最核心的作用是什么？', a: '改变定值电阻两端的电压 U（从而获得多组 U、I 数据，归纳普遍规律）。' },
    { q: '为什么不能用“小灯泡”代替“定值电阻”来探究电流与电压的关系？', a: '因为小灯泡灯丝的电阻会随温度升高而显著增大，无法控制电阻 R 保持不变。' },
    { q: '切到【探究 I 与 R 关系】，把 5 Ω 电阻换成 10 Ω 后闭合开关，电压表示数变大了还是变小了？滑片 P 应往哪边移？', a: '串联分压，换大电阻后电压表示数变大了！应将滑片 P 向阻值更大的一侧（向右）移动，分走多余电压，使电压表示数恢复到 2.0 V。' },
    { q: '在【探究 I 与 R 关系】中，滑动变阻器的核心作用发生了什么变化？', a: '控制定值电阻两端的电压 U 保持不变（如始终保持 U = 2.0 V）。' },
    { q: '能否把结论说成“电阻一定时，电压与电流成正比”或“电压一定时，电阻与电流成反比”？为什么？', a: '绝对不能！电压是形成电流的原因，电阻是导体本身的属性，因果不能倒置。正确表述：电阻一定时，导体中的电流与导体两端的电压成正比；电压一定时，电流与电阻成反比。' }
  ],

  design: {
    hook: {
      title: '换了大电阻，为什么电压表反而“蹭”地变大了？',
      desc: '在“控 U = 2.0 V”模式下，把 5 Ω 换为 10 Ω 电阻后，学生亲眼看到电压表飙升到 2.6 V！趁机追问“怎么调滑片才能把电压压回 2.0 V”，直击中考最高频实验题。'
    },
    ladder: {
      title: '先控 R 测 4 组画 I-U 直线 → 再控 U=2.0V 换 4 个电阻画 I-R 曲线',
      desc: '利用「数据」页签自带的实时坐标系，边记录边看到点自动落成过原点的直线和反比例曲线，直观印证 I = U / R。'
    },
    pit: {
      title: '“换大调大”口诀与因果不能倒置',
      desc: '重点突破两个失分点：① 换大电阻，滑片必须向大阻值端移（换大调大）；② 只能说“电流与电压成正比”，不能说“电压与电流成正比”。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['由“怎样改变灯泡亮度（加电池 / 接变阻器）”引出电流与电压、电阻的关系，明确控制变量法。'] },
      { stage: '探究 I 与 U（控 R）', mins: 14, color: '#2563eb', items: ['固定 R = 10 Ω，拖动 3D 滑片 P 分别调出 U = 1.5 V、2.0 V、2.5 V、3.0 V 并点击记录。', '切到「数据」页签观察 I-U 过原点直线，得出：电阻一定时，I 与 U 成正比。'] },
      { stage: '探究 I 与 R（控 U）', mins: 16, color: '#7c3aed', items: ['切到「探究 I 与 R（控 U=2.0V）」，依次换用 5 Ω、10 Ω、15 Ω、20 Ω，每次先看电压变化再拖滑片调回 2.0 V 并记录。', '观察数据表 U×I = 常数与 I-R 反比例曲线，强调“换大调大”。'] },
      { stage: '归纳与易错辨析', mins: 10, color: '#0d9488', items: ['总结欧姆定律 I = U / R，辨析“不能说电压与电流成正比”“不能用小灯泡替代定值电阻”。'] }
    ]
  },

  pitfalls: [
    { wrong: '电阻一定时，导体两端的电压与通过导体的电流成正比。', why: '因果倒置！电压是原因、电流是结果，必须说“通过导体的电流与导体两端的电压成正比”。' },
    { wrong: '探究 I 与 R 关系时，把 5 Ω 换成 10 Ω 电阻后直接读电流表示数就行，不用管滑动变阻器。', why: '换大电阻后其分压变大，违背了控制电压不变的要求！必须调节滑片向阻值增大方向移动，使电压表示数恢复到定值。' },
    { wrong: '由公式 R = U / I 可知，导体的电阻与电压成正比、与电流成反比。', why: '错！电阻是导体本身的性质，只与材料、长度、横截面积和温度有关，与 U、I 无关。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;
    var esc = PHYS.ui.esc;

    var U_BAT = 4.5; // 3 节干电池 4.5 V
    var RP_MAX = 50; // 实验室标准 0~50 Ω 滑动变阻器（20 Ω 控压 2.0 V 需 25 Ω，余量充足）
    var TARGET_U = 2.0;

    var S = {
      mode: 'iu',       // 'iu' (控R探I-U) | 'ir' (控U探I-R)
      R: 10,            // 5 | 10 | 15 | 20
      rpRatio: 0.2,     // 滑片位置 0~1 -> Rp = 0~50 Ω (默认 10 Ω)
      closed: true,
      showFlow: true
    };
    var recordsIU = [];
    var recordsIR = [];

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

    var resistor = ck.makeResistor(S.R);
    resistor.group.position.set(-14, 0, -2);
    scene.add(resistor.group);

    var meterA = ck.makeMeter('A');
    meterA.group.position.set(-22, 0, -13);
    scene.add(meterA.group);

    var meterV = ck.makeMeter('V');
    meterV.group.position.set(-2, 0, -13);
    scene.add(meterV.group);

    var wires = ck.makeWireSystem(scene);

    // 3D 标签
    var labBat  = stage.addLabel('电源 4.5 V', function () { return new T.Vector3(-14, 4.6, 14); }, 'blue');
    var labSw   = stage.addLabel('', function () { return new T.Vector3(6, 4.2, 14); }, '');
    var labRes  = stage.addLabel('', function () { return new T.Vector3(-14, 5.2, -2); }, 'orange');
    var labRheo = stage.addLabel('', function () { return new T.Vector3(16, 8.2, -2); }, 'teal');
    stage.addLabel('电流表 A', function () { return new T.Vector3(-22, 6.8, -13); }, 'blue');
    stage.addLabel('电压表 V', function () { return new T.Vector3(-2, 6.8, -13); }, 'teal');

    // 滑片 3D 拖拽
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

    // 双放大表盘（电流表 + 电压表并排）
    var insetCanvas = ctx.useInset('电流表 + 电压表', '0~0.6A / 0~3V');
    insetCanvas.parentElement.style.width = '296px';
    insetCanvas.width = 320;
    insetCanvas.height = 148;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.setHint('左右拖动 3D 滑动变阻器滑片 P 调节电阻；点开关通断；数据页签自动绘制 I-U / I-R 图像');
    ctx.scenesEl.innerHTML =
      '<div class="seg" id="ohm-modes">' +
        '<button class="active" data-m="iu">📈 探究 I 与 U（控 R 不变）</button>' +
        '<button data-m="ir">📉 探究 I 与 R（控 U=2.0V）</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { S.mode = b.dataset.m; syncAll(); renderData(); });
    });

    function calc() {
      var Rp = S.rpRatio * RP_MAX;
      var I = S.closed ? U_BAT / (S.R + Rp) : 0;
      var UR = S.closed ? I * S.R : 0;
      var aRange = I > 0.6 ? 3 : 0.6;
      var vRange = UR > 3.0 ? 15 : 3;
      var uDiff = UR - TARGET_U;
      var uMatched = S.closed && Math.abs(uDiff) <= 0.06;
      return { Rp: Rp, I: I, UR: UR, aRange: aRange, vRange: vRange, uDiff: uDiff, uMatched: uMatched };
    }

    var lastARange = 0.6, lastVRange = 3;
    function rebuildWires(aRange, vRange) {
      lastARange = aRange; lastVRange = vRange;
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal), sR = ck.worldPos(sw.group, sw.rightLocal);
      var rhIn = ck.worldPos(rheo.group, rheo.inLocal), rhOut = ck.worldPos(rheo.group, rheo.outLocal);
      var rL = ck.worldPos(resistor.group, resistor.leftLocal), rR = ck.worldPos(resistor.group, resistor.rightLocal);
      var aPos = ck.worldPos(meterA.group, aRange === 0.6 ? meterA.posSmallLocal : meterA.posBigLocal);
      var aNeg = ck.worldPos(meterA.group, meterA.negLocal);
      var vPos = ck.worldPos(meterV.group, vRange === 3 ? meterV.posSmallLocal : meterV.posBigLocal);
      var vNeg = ck.worldPos(meterV.group, meterV.negLocal);

      // 主串联：电源正 → 开关 → 变阻器(一上一下) → 定值电阻 → 电流表 → 电源负
      wires.addWire([bPos, [-3, 2.2, 14], sL], 0xdc2626, 1);
      wires.addWire([sR, [10, 2.4, 9], rhIn], 0xdc2626, 1);
      wires.addWire([rhOut, [20, 4.5, -6], [2, 3.2, -2], rR], 0x2563eb, 1);
      wires.addWire([rL, [-20, 2.6, -5], aPos], 0x10b981, 1);
      wires.addWire([aNeg, [-27, 2.4, 2], [-25, 2.4, 14], bNeg], 0x1e293b, 1);

      // 电压表并联在定值电阻 R 两端（随量程自动切换 3 / 15 接线柱）
      wires.addWire([rR, [-6, 3.4, -6], vPos], 0x7c3aed, 0);
      wires.addWire([rL, [-14, 3.4, -7], vNeg], 0x475569, 0);
    }
    rebuildWires(0.6, 3);

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节 <button class="btn small" id="ohm-auto-u" title="把电压表精确调到 2.0V">🎯 调至 2.0V</button></h5>' +
        '<div class="ctrl-row"><span>定值电阻</span><div class="seg" id="ohm-r"><button data-r="5">5Ω</button><button data-r="10">10Ω</button><button data-r="15">15Ω</button><button data-r="20">20Ω</button></div></div>' +
        '<div class="ctrl-row"><span>滑片 P</span><div class="slider-wrap"><input id="ohm-rp" type="range" min="0" max="50" step="0.5"><output id="ohm-rp-out"></output></div></div>' +
        '<div class="ctrl-row"><span>开关</span><button class="btn small" id="ohm-sw"></button></div>' +
        '<label class="toggle" style="margin-top:4px;"><span>显示电流方向动画</span><input type="checkbox" id="ohm-flow" checked></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>控制变量检查与读数</h5>' +
        '<div class="check-list" id="ohm-checks"></div>' +
        '<div class="result-box" id="ohm-result"></div>' +
        '<button class="btn primary block" id="ohm-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    var slRp = ctx.sideLabEl.querySelector('#ohm-rp');
    var outRp = ctx.sideLabEl.querySelector('#ohm-rp-out');
    slRp.addEventListener('input', function () { S.rpRatio = (+slRp.value) / RP_MAX; syncAll(); });

    ctx.sideLabEl.querySelectorAll('#ohm-r button').forEach(function (b) {
      b.addEventListener('click', function () { S.R = +b.dataset.r; syncAll(); });
    });
    ctx.sideLabEl.querySelector('#ohm-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    ctx.sideLabEl.querySelector('#ohm-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });

    ctx.sideLabEl.querySelector('#ohm-auto-u').addEventListener('click', function () {
      // 目标 UR = 2.0 V => Rp = R * (U_BAT - 2.0) / 2.0 = 1.25 * R
      var needRp = S.R * (U_BAT - TARGET_U) / TARGET_U;
      if (needRp > RP_MAX) {
        S.rpRatio = 1;
        ctx.toast('R = ' + S.R + ' Ω 需变阻器 ' + needRp.toFixed(1) + ' Ω，已拉至最大 20 Ω（U ≈ ' + (U_BAT * S.R / (S.R + RP_MAX)).toFixed(2) + ' V）');
      } else {
        S.rpRatio = needRp / RP_MAX;
        ctx.toast('已调节滑片 Rp = ' + needRp.toFixed(1) + ' Ω，电压表 U = 2.00 V');
      }
      syncAll();
    });

    ctx.sideLabEl.querySelector('#ohm-record').addEventListener('click', function () {
      var p = calc();
      if (!S.closed) { ctx.toast('请先闭合开关再记录'); return; }
      var uRead = +ck.formatMeter(p.UR, 'V', p.vRange);
      var iRead = +ck.formatMeter(p.I, 'A', p.aRange);
      if (S.mode === 'iu') {
        recordsIU.push({ r: S.R, u: uRead, i: iRead, uStr: ck.formatMeter(p.UR, 'V', p.vRange), iStr: ck.formatMeter(p.I, 'A', p.aRange) });
      } else {
        recordsIR.push({ r: S.R, u: uRead, i: iRead, uStr: ck.formatMeter(p.UR, 'V', p.vRange), iStr: ck.formatMeter(p.I, 'A', p.aRange) });
      }
      renderData();
      ctx.toast('已记录并更新图像（点顶部「数据」查看 I-U / I-R 图像）');
    });

    function renderData() {
      var list = S.mode === 'iu' ? recordsIU : recordsIR;
      ctx.setDataCount(recordsIU.length + recordsIR.length);
      var rows = list.length
        ? list.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.r + '</td><td>' + (r.uStr || r.u.toFixed(1)) + '</td><td><b>' + (r.iStr || r.i.toFixed(2)) + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:14px;">在「实验台」调好参数并记录 3~4 组数据，下方会自动画出实验图像。</td></tr>';

      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
          '<strong style="font-size:13px;">' + (S.mode === 'iu' ? 'I-U 实验数据（控 R 不变）' : 'I-R 实验数据（控 U 不变）') + '</strong>' +
          (list.length ? '<button class="btn small" id="ohm-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>R / Ω</th><th>U / V</th><th>I / A</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="panel-sec" style="margin-top:10px;padding:8px;">' +
          '<h5 style="margin-bottom:4px;">' + (S.mode === 'iu' ? '📈 实时 I–U 图像' : '📉 实时 I–R 图像') + '</h5>' +
          '<canvas id="ohm-chart" width="290" height="175" style="width:100%;display:block;border-radius:6px;"></canvas>' +
        '</div>';

      var clr = ctx.sideDataEl.querySelector('#ohm-clr');
      if (clr) clr.addEventListener('click', function () {
        if (S.mode === 'iu') recordsIU = []; else recordsIR = [];
        renderData();
      });

      var chart = ctx.sideDataEl.querySelector('#ohm-chart');
      if (S.mode === 'iu') {
        ck.drawXYChart(chart, recordsIU.map(function (d) { return { x: d.u, y: d.i }; }), {
          maxX: 4.5, maxY: 0.6, xLabel: 'U / V', yLabel: 'I / A', color: '#2563eb'
        });
      } else {
        ck.drawXYChart(chart, recordsIR.map(function (d) { return { x: d.r, y: d.i }; }), {
          maxX: 25, maxY: 0.5, xLabel: 'R / Ω', yLabel: 'I / A', color: '#7c3aed'
        });
      }
    }

    function syncAll() {
      var p = calc();
      resistor.setOhms(S.R);
      rheo.setRatio(S.rpRatio);
      sw.setClosed(S.closed);
      meterA.setReading(p.I, p.aRange, false);
      meterV.setReading(p.UR, p.vRange, false);
      if (p.aRange !== lastARange || p.vRange !== lastVRange) {
        rebuildWires(p.aRange, p.vRange);
      }

      labSw.set('开关：' + (S.closed ? '已闭合' : '断开'));
      labRes.set('定值电阻 R = ' + S.R + ' Ω');
      labRheo.set('滑片 P：Rp = ' + p.Rp.toFixed(1) + ' Ω');

      var uTxt = ck.formatMeter(p.UR, 'V', p.vRange);
      var iTxt = ck.formatMeter(p.I, 'A', p.aRange);
      ctx.setReadouts([
        { label: '电阻 R', value: S.R + ' Ω' },
        { label: '电压 U', value: uTxt + ' V' },
        { label: '电流 I', value: iTxt + ' A' }
      ]);
      ctx.setInsetSub('0~' + p.aRange + 'A · 0~' + p.vRange + 'V');

      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mode); });
      ctx.sideLabEl.querySelectorAll('#ohm-r button').forEach(function (b) { b.classList.toggle('active', +b.dataset.r === S.R); });
      slRp.value = p.Rp.toFixed(1);
      outRp.textContent = p.Rp.toFixed(1) + ' Ω';
      var swBtn = ctx.sideLabEl.querySelector('#ohm-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);
      ctx.sideLabEl.querySelector('#ohm-auto-u').style.display = S.mode === 'ir' ? '' : 'none';

      var checks = [];
      if (S.mode === 'iu') {
        checks.push('<div class="check ok">✓ 保持定值电阻 R = ' + S.R + ' Ω 不变</div>');
        checks.push('<div class="check info">↔ 拖动滑片 P 改变电压 U，多测几组数据</div>');
      } else {
        if (!S.closed) {
          checks.push('<div class="check info">○ 请先闭合开关再调节电压至 2.0 V</div>');
        } else if (p.uMatched) {
          checks.push('<div class="check ok">✓ 电压表已精确控在 U = 2.0 V，可以记录！</div>');
        } else if (p.uDiff > 0) {
          checks.push('<div class="check bad">⚠ 电压偏大（' + uTxt + ' V &gt; 2.0 V），把滑片向右移增大 Rp！</div>');
        } else {
          checks.push('<div class="check bad">⚠ 电压偏小（' + uTxt + ' V &lt; 2.0 V），把滑片向左移减小 Rp！</div>');
        }
      }
      ctx.sideLabEl.querySelector('#ohm-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#ohm-result').innerHTML =
        '<div>U = <b>' + uTxt + ' V</b> · I = <b>' + iTxt + ' A</b></div>' +
        '<div>变阻器接入 Rp = ' + p.Rp.toFixed(1) + ' Ω · U / I = <b>' + (p.I > 0.001 ? (p.UR / p.I).toFixed(1) + ' Ω' : '—') + '</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meterA.tick(dt);
      meterV.tick(dt);
      wires.tick(dt, S.showFlow && S.closed, p.I);
      ck.drawMeterDial(insetCtx, 0, 0, 160, 148, { kind: 'A', range: p.aRange, value: meterA.getValue(), label: '电流表' });
      ck.drawMeterDial(insetCtx, 160, 0, 160, 148, { kind: 'V', range: p.vRange, value: meterV.getValue(), label: '电压表' });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'iu'; S.R = 10; S.rpRatio = 0.2; S.closed = true; S.showFlow = true;
        ctx.sideLabEl.querySelector('#ohm-flow').checked = true;
        syncAll(); renderData();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
