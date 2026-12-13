/* =========================================================
   3D 互动实验模块：#17 用电压表测量电压（沪科版九年级 14.5）
   ========================================================= */
PHYS.registerExperiment('voltmeter', {
  questions: [
    { q: '电压表必须与被测用电器串联还是并联？为什么它可以直接接在电源两极，而电流表不行？', a: '必须并联。电压表内阻极大（相当于断路），直接接在电源两极不会短路，测出的正是电源电压。' },
    { q: '切换测量对象为「直接测电源」，此时把开关断开，电压表还有示数吗？为什么？', a: '依然有示数（等于电源电压）！因为电压表直接并联在电源两极，不受该支路开关控制。' },
    { q: '把电源调到 3 节干电池（4.5 V），如果继续使用 0~3 V 量程会发生什么？应该怎样选择量程？', a: '会超过 3 V 量程打表！应改接 0~15 V 量程；测量未知电压时同样要遵循“先大量程试触”的原则。' },
    { q: '对比电压表的 0~3 V 和 0~15 V 两个量程，分度值各是多少？两排刻度之间是什么倍数关系？', a: '0~3 V 量程分度值是 0.1 V；0~15 V 量程分度值是 0.5 V。大量程读数是小量程的 5 倍。' },
    { q: '如果一不小心把电压表的“+”“−”接线柱接反了，指针会怎样偏转？', a: '指针会向左反偏，必须保证电流从“+”接线柱流入，从“−”接线柱流出。' },
    { q: '1 节新干电池电压约 1.5 V，2 节串联约 3.0 V，家庭照明电路电压是多少？安全电压呢？', a: '我国居民家庭电路电压是 220 V，对人体的安全电压通常不高于 36 V。' }
  ],

  design: {
    hook: {
      title: '电流表直连电源会烧表，电压表直连电源会烧吗？',
      desc: '先让学生对比电流表与电压表外观，再切到「直接测电源」情境：不仅不烧表，还能准确读出 1.5 V / 3.0 V / 4.5 V 电源电压，立刻建立“电压表内阻极大”的直觉。'
    },
    ladder: {
      title: '认量程与分度值 → 并联接入 → 试触选量程 → 测灯泡与测电源对比',
      desc: '依次体验 1/2/3 节电池的电压变化、0~3 V 与 0~15 V 量程切换，以及开关通断时“测灯泡”与“测电源”的差异。'
    },
    pit: {
      title: '开关断开时电压表示数到底是不是 0？',
      desc: '很多学生背成“断开开关电压表一定为 0”。现场演示“测灯泡两端（断开为 0）”vs“测电源两端（断开仍为 3.0 V）”，彻底破除死记硬背。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['类比水压形成水流，引出电压是形成电流的原因，单位伏特（V）。', '对比电压表 Ⓥ 与电流表 Ⓐ 的异同。'] },
      { stage: '梯子实操', mins: 22, color: '#2563eb', items: ['先将电压表并联在灯泡两端，分别用 1 节、2 节、3 节电池测电压并记录。', '演示 4.5 V 时从 0~3 V 切换到 0~15 V 量程，读准分度值 0.1 V 与 0.5 V。'] },
      { stage: '破坑辨析', mins: 12, color: '#7c3aed', items: ['切到「直接测电源」并断开开关，观察电压表依然指示电源电压。', '打开「正负接反」演示反偏现象。'] },
      { stage: '随堂测验', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏检验读数与接法规范。'] }
    ]
  },

  pitfalls: [
    { wrong: '电压表绝对不能直接接在电源两极上，否则会烧坏。', why: '那是电流表的禁忌！电压表内阻极大，可以直接接在电源两极测量电源电压（注意量程不能超过即可）。' },
    { wrong: '只要开关断开，电路中任何位置的电压表示数都一定为 0。', why: '错！如果电压表直接接在电源两端，开关断开时它仍测电源电压。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var ck = PHYS.circuit;
    var esc = PHYS.ui.esc;

    var S = {
      cells: 2,          // 1/2/3 节
      target: 'bulb',    // 'bulb' | 'battery'
      range: 3,          // 3 | 15
      closed: true,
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
    bulb.group.position.set(-4, 0, -9.5);
    scene.add(bulb.group);

    var meter = ck.makeMeter('V');
    meter.group.position.set(14, 0, -4.5);
    scene.add(meter.group);

    var wires = ck.makeWireSystem(scene);

    var labBat  = stage.addLabel('', function () { return new T.Vector3(0, 4.6, 10.5); }, 'blue');
    var labSw   = stage.addLabel('', function () { return new T.Vector3(-16, 4.2, 1.5); }, '');
    var labBulb = stage.addLabel('小灯泡 L (10Ω)', function () { return new T.Vector3(-4, 7.6, -9.5); }, 'orange');
    var labMet  = stage.addLabel('电压表 V', function () { return new T.Vector3(14, 6.8, -4.5); }, 'teal');

    ck.makeClickable(stage, [
      { obj: sw.group, onClick: function () { S.closed = !S.closed; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('电压表表盘', '0~3 V');
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('电压表并联在被测元件两端；点击 3D 开关可闭合/断开；拖动空白处旋转视角');

    function calc() {
      var U = S.cells * 1.5;
      var I = S.closed ? U / 10 : 0;
      var V = S.target === 'battery' ? U : (S.closed ? U : 0);
      var over = !S.reversed && V > S.range;
      var lowPrec = !S.reversed && S.range === 15 && V > 0 && V <= 3;
      return { U: U, I: I, V: V, over: over, lowPrec: lowPrec, div: S.range === 3 ? 0.1 : 0.5 };
    }

    function rebuildWires() {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal);
      var sR = ck.worldPos(sw.group, sw.rightLocal);
      var lL = ck.worldPos(bulb.group, bulb.leftLocal);
      var lR = ck.worldPos(bulb.group, bulb.rightLocal);
      var mPos = ck.worldPos(meter.group, S.range === 3 ? meter.posSmallLocal : meter.posBigLocal);
      var mNeg = ck.worldPos(meter.group, meter.negLocal);

      // 主串联回路
      wires.addWire([bPos, [10, 2.2, 10.5], [4, 2.3, -9.5], lR], 0xdc2626, 1);
      wires.addWire([lL, [-14, 2.3, -9.5], [-13, 2.3, -3.5], sR], 0x334155, 1);
      wires.addWire([sL, [-19, 2.2, 8.5], [-12, 2.2, 10.5], bNeg], 0x1e293b, 1);

      // 电压表并联支线（无明显电流光点）
      var vIn = S.reversed ? mNeg : mPos;
      var vOut = S.reversed ? mPos : mNeg;
      if (S.target === 'bulb') {
        wires.addWire([lR, [4, 3.0, -5], [vIn.x, 3.0, -0.5], vIn], 0x7c3aed, 0);
        wires.addWire([lL, [-4, 3.4, -3], [6, 3.4, 2], vOut], 0x0f172a, 0);
      } else {
        wires.addWire([bPos, [14, 3.0, 9.5], vIn], 0x7c3aed, 0);
        wires.addWire([bNeg, [-6, 3.2, 5.5], [9, 3.2, 4.5], vOut], 0x0f172a, 0);
      }
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材调节</h5>' +
        '<div class="ctrl-row"><span>测量对象</span><div class="seg" id="vm-tgt"><button data-v="bulb">并联测灯泡</button><button data-v="battery">直接测电源</button></div></div>' +
        '<div class="ctrl-row"><span>电源节数</span><div class="seg" id="vm-cells"><button data-v="1">1节 1.5V</button><button data-v="2">2节 3V</button><button data-v="3">3节 4.5V</button></div></div>' +
        '<div class="ctrl-row"><span>量程选择</span><div class="seg" id="vm-range"><button data-v="3">0~3 V</button><button data-v="15">0~15 V</button></div></div>' +
        '<div class="ctrl-row"><span>开关状态</span><button class="btn small" id="vm-sw"></button></div>' +
        '<label class="toggle" style="margin-top:6px;"><span>显示主回路电流方向</span><input type="checkbox" id="vm-flow" checked></label>' +
        '<label class="toggle"><span>⚠️ 模拟正负接线柱接反（反偏）</span><input type="checkbox" id="vm-rev"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="vm-checks"></div>' +
        '<div class="result-box" id="vm-result"></div>' +
        '<button class="btn primary block" id="vm-record" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#vm-tgt button').forEach(function (b) {
      b.addEventListener('click', function () { S.target = b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#vm-cells button').forEach(function (b) {
      b.addEventListener('click', function () { S.cells = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#vm-range button').forEach(function (b) {
      b.addEventListener('click', function () { S.range = +b.dataset.v; syncAll(); });
    });
    ctx.sideLabEl.querySelector('#vm-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    ctx.sideLabEl.querySelector('#vm-flow').addEventListener('change', function (e) { S.showFlow = e.target.checked; });
    ctx.sideLabEl.querySelector('#vm-rev').addEventListener('change', function (e) { S.reversed = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#vm-record').addEventListener('click', function () {
      var p = calc();
      if (S.reversed || p.over) { ctx.toast('当前反偏或超量程，请先调整正确再记录'); return; }
      records.push({ tgt: S.target === 'bulb' ? '灯泡两端' : '电源两极', sw: S.closed ? '闭合' : '断开', range: '0~' + S.range + ' V', v: ck.formatMeter(p.V, 'V', S.range) });
      renderData();
      ctx.toast('已记录第 ' + records.length + ' 组电压读数');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.tgt + '</td><td>' + r.sw + '</td><td>' + r.range + '</td><td><b>' + r.v + ' V</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:18px;">暂无记录，调好量程后点击“记录这组数据”。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">电压测量记录表</strong>' +
          (records.length ? '<button class="btn small" id="vm-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>对象</th><th>开关</th><th>量程</th><th>电压 U</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#vm-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var p = calc();
      battery.setCells(S.cells);
      sw.setClosed(S.closed);
      bulb.setPower(S.closed ? p.I * p.I * 10 : 0);
      meter.setReading(p.V, S.range, S.reversed && p.V > 0);
      rebuildWires();

      labBat.set('电源 ' + p.U.toFixed(1) + ' V');
      labSw.set('开关：' + (S.closed ? '已闭合' : '断开'));

      var vTxt = ck.formatMeter(p.V, 'V', S.range);
      ctx.setReadouts([
        { label: '对象', value: S.target === 'bulb' ? '灯泡两端' : '电源两极' },
        { label: '电压 U', value: p.over ? '超量程!' : (S.reversed && p.V > 0 ? '反偏!' : vTxt + ' V') }
      ]);
      ctx.setInsetSub('0~' + S.range + ' V');

      ctx.sideLabEl.querySelectorAll('#vm-tgt button').forEach(function (b) { b.classList.toggle('active', b.dataset.v === S.target); });
      ctx.sideLabEl.querySelectorAll('#vm-cells button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.cells); });
      ctx.sideLabEl.querySelectorAll('#vm-range button').forEach(function (b) { b.classList.toggle('active', +b.dataset.v === S.range); });
      var swBtn = ctx.sideLabEl.querySelector('#vm-sw');
      swBtn.textContent = S.closed ? '🟢 已闭合' : '⚪ 已断开';
      swBtn.classList.toggle('primary', S.closed);

      var checks = [
        '<div class="check ok">✓ 电压表并联接入' + (S.target === 'battery' ? '（可直接测电源）' : '（灯泡两端）') + '</div>',
        '<div class="check ' + (S.reversed ? 'bad' : 'ok') + '">' + (S.reversed ? '✗ 正负接线柱接反（指针向左反偏）' : '✓ 正进负出接线正确') + '</div>',
        '<div class="check ' + (p.over ? 'bad' : (p.lowPrec ? 'info' : 'ok')) + '">' +
          (p.over ? '✗ 超过 3 V 量程！请换 0~15 V 量程' : (p.lowPrec ? '💡 不超过 3 V，改用 0~3 V 量程分度值更精细' : '✓ 未超量程')) + '</div>'
      ];
      ctx.sideLabEl.querySelector('#vm-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#vm-result').innerHTML =
        '<div>当前示数：<b>' + (!S.reversed && !p.over ? vTxt + ' V' : '无法正常读数') + '</b></div>' +
        '<div>量程 0~' + S.range + ' V，分度值 <b>' + p.div + ' V</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      sw.tick(dt);
      meter.tick(dt);
      wires.tick(dt, S.showFlow && S.closed, p.I);
      ck.drawMeterDial(insetCtx, 0, 0, insetCanvas.width, insetCanvas.height, {
        kind: 'V', range: S.range, value: meter.getValue(), reversed: S.reversed && p.V > 0
      });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.cells = 2; S.target = 'bulb'; S.range = 3; S.closed = true; S.reversed = false; S.showFlow = true;
        ctx.sideLabEl.querySelector('#vm-flow').checked = true;
        ctx.sideLabEl.querySelector('#vm-rev').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
