/* =========================================================
   3D 互动实验模块：#08 用天平测量物体的质量（沪科版八年级 5.2）
   ========================================================= */
PHYS.registerExperiment('balance', {
  questions: [
    { q: '调节天平横梁平衡前，必须先做哪两步？若指针偏向分度盘左侧，平衡螺母应向哪边调？', a: '先将天平放在水平台上，再把游码拨到标尺左端的“0”刻度线处。指针偏左说明左侧偏重，应向右调平衡螺母（口诀：左偏右调、右偏左调）。' },
    { q: '称量物体时，物体和砝码应该按什么顺序放？为什么说“左物右码”？', a: '左盘放物体、右盘放砝码（用镊子按由大到小顺序加减砝码）。因为游码向右移动相当于在右盘加小砝码，所以 m物 = m砝 + m游。' },
    { q: '如果称量过程中不小心把物体放右盘、砝码放左盘（左码右物），而且移动了游码才平衡，真实质量该怎么算？', a: '此时 m砝 = m物 + m游，所以 m物 = m砝 − m游（如果直接把砝码加游码，结果会偏大）。' },
    { q: '读取游码示数时，应该看游码的左端对齐的刻度，还是右端对齐的刻度？', a: '必须读游码左侧边缘对齐的刻度线！因为游码归零时，正是它的左侧边缘与“0”刻度线对齐。' },
    { q: '【高频踩坑】加减砝码后指针只偏了一点点，能不能旋转平衡螺母让天平重新平衡？', a: '绝对不能！开始称量后严禁再碰平衡螺母，只能通过加减最小砝码和移动游码来使横梁恢复平衡。' },
    { q: '如果某只砝码生锈了（质量变大），或者磨损了（质量变小），测出的物体质量分别会偏大还是偏小？', a: '砝码生锈质量变大 → 只需更少标称值即可平衡 → 测量结果偏小；砝码磨损质量变小 → 需多加砝码或右移游码 → 测量结果偏大。' }
  ],

  design: {
    hook: {
      title: '放反了“左码右物”，这组读数还能救回来吗？',
      desc: '先在 3D 天平上演示一次“游码未归零就调平”和“左码右物”的错误操作，让学生算出误差到底差了多少克，再顺理成章建立规范步骤。'
    },
    ladder: {
      title: '放平归零 → 调螺母平衡 → 左物右码加减砝码 → 拨游码读数',
      desc: '提供 3 种不同质量的未知物体（铁块 73.6 g / 石块 42.4 g / 木块 28.2 g），逐步按“先大后小”添减砝码并拖动游码，右侧放大窗同步盯紧分度盘指针和游码左端刻度。'
    },
    pit: {
      title: '游码看左边还是右边？称量时能不能动平衡螺母？',
      desc: '右上角游码放大图用红线标出左侧边缘；并特意把“平衡螺母”放在校平阶段，演示称量中误调平衡螺母会立刻触发红色纠错警告。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['展示铁块、石块、木块：生活中怎么精确测出几十克物体的质量？引出托盘天平。'] },
      { stage: '校平与称量（梯子）', mins: 25, color: '#2563eb', items: ['先检查游码归零，调节平衡螺母使指针指在分度盘中央。', '放上待测铁块，按 50g→20g→10g→5g 由大到小试加砝码，再用滑块微调游码使横梁水平，记录 m = m砝 + m游。', '换测石块和木块，强化“先大后小、读游码左端”。'] },
      { stage: '排坑辨析', mins: 10, color: '#7c3aed', items: ['打开「模拟左码右物」开关，直观推导 m物 = m砝 − m游；辨析砝码磨损与生锈对结果的影响。'] },
      { stage: '随堂练习', mins: 5, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '称量物体时如果横梁不平衡，可以顺手再拧一下平衡螺母调平。', why: '绝对禁止！平衡螺母只能在放物体前的调平阶段使用，称量过程中只能靠加减砝码和移动游码调平。' },
    { wrong: '游码读数看的是游码最右端对准的刻度。', why: '错！游码在 0 刻度时是左端与 0 对齐，所以始终读取游码左侧边缘对准的刻度值。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var OBJECTS = [
      { id: 'iron',  name: '铁块 (未知)', mass: 73.6, color: 0x475569, size: [4.2, 3.6, 4.2] },
      { id: 'stone', name: '石块 (未知)', mass: 42.4, color: 0x94a3b8, size: [3.8, 3.0, 3.4] },
      { id: 'wood',  name: '木块 (未知)', mass: 28.2, color: 0xd97706, size: [4.4, 2.8, 4.0] }
    ];
    var WEIGHT_DEFS = [
      { g: 50, r: 1.5, h: 2.6 },
      { g: 20, r: 1.25, h: 2.1 },
      { g: 20, r: 1.25, h: 2.1 },
      { g: 10, r: 1.05, h: 1.7 },
      { g: 5,  r: 0.88, h: 1.4 }
    ];

    var S = {
      objIdx: 0,
      placedObj: true,
      swapped: false,    // 左码右物反例
      nutOffset: -1.6,   // 初始未调平偏移（需要调到 0）
      weightsOn: [true, true, false, false, false], // 默认放 50g + 20g = 70g
      rider: 3.6
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 9.5, 0), distance: 56, theta: 0.14, phi: 1.24, minDist: 30, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(54, 30));

    // 天平底座与立柱
    var base = kit.box(24, 2.2, 11, 0x334155, { metalness: 0.35, roughness: 0.55 });
    base.position.y = 1.1;
    scene.add(base);
    var pillar = kit.cyl(1.1, 1.5, 13.5, 0x64748b, { metalness: 0.55, roughness: 0.35 }, 20);
    pillar.position.y = 8.9;
    scene.add(pillar);

    // 分度盘
    var dialPlate = kit.box(5.4, 3.6, 0.5, 0xf8fafc, { roughness: 0.5 });
    dialPlate.position.set(0, 6.2, 1.7);
    scene.add(dialPlate);

    // 摇摆横梁组
    var beamPivot = new T.Group();
    beamPivot.position.set(0, 15.6, 0);
    scene.add(beamPivot);

    var beam = kit.box(32, 1.1, 1.4, 0xcbd5e1, { metalness: 0.65, roughness: 0.3 });
    beamPivot.add(beam);

    // 平衡螺母（左右两端）
    var nutL = kit.cyl(0.9, 0.9, 1.0, 0xd4af37, { metalness: 0.7 }, 16);
    nutL.rotation.z = Math.PI / 2; nutL.position.x = -16.8; beamPivot.add(nutL);
    var nutR = kit.cyl(0.9, 0.9, 1.0, 0xd4af37, { metalness: 0.7 }, 16);
    nutR.rotation.z = Math.PI / 2; nutR.position.x = 16.8; beamPivot.add(nutR);

    // 向下指向分度盘的指针
    var needle = kit.cyl(0.14, 0.06, 9.2, 0xef4444, { roughness: 0.4 }, 10);
    needle.position.set(0, -4.6, 1.1);
    beamPivot.add(needle);

    // 横梁游码
    var riderMesh = kit.box(1.1, 1.2, 1.9, 0x2563eb, { roughness: 0.4 });
    riderMesh.position.set(0, 0.7, 0);
    beamPivot.add(riderMesh);

    // 左右托盘（挂在横梁两端，保持水平）
    function makePanGroup() {
      var pg = new T.Group();
      var rod = kit.cyl(0.24, 0.24, 6.4, 0x94a3b8, { metalness: 0.7 }, 12);
      rod.position.y = -3.2;
      pg.add(rod);
      var plate = kit.cyl(5.4, 4.6, 0.65, 0xe2e8f0, { metalness: 0.55, roughness: 0.35 }, 28);
      plate.position.y = -6.4;
      pg.add(plate);
      var content = new T.Group();
      content.position.y = -6.05;
      pg.add(content);
      return { group: pg, content: content };
    }
    var leftPan = makePanGroup();
    leftPan.group.position.set(-14.5, 0, 0);
    beamPivot.add(leftPan.group);

    var rightPan = makePanGroup();
    rightPan.group.position.set(14.5, 0, 0);
    beamPivot.add(rightPan.group);

    // 待测物体 Mesh
    var objMesh = kit.box(4, 3.4, 4, 0x475569, { roughness: 0.55 });
    // 砝码组
    var weightMeshes = WEIGHT_DEFS.map(function (w, idx) {
      var m = mk.makeWeight(w.r, w.h, 0xd4af37);
      var angle = (idx / WEIGHT_DEFS.length) * Math.PI * 2;
      m.position.set(Math.cos(angle) * 2.1, 0, Math.sin(angle) * 2.1);
      return m;
    });

    var labL = stage.addLabel('', function () { return new T.Vector3(-14.5, 13.5, 0); }, 'orange');
    var labR = stage.addLabel('', function () { return new T.Vector3(14.5, 13.5, 0); }, 'blue');

    var insetCanvas = ctx.useInset('分度盘指针 + 游码放大', '');
    insetCanvas.height = 176;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('先调平衡螺母使指针指中央，再加减砝码并拖动游码；拖动空白处可旋转 3D 视角');

    function calc() {
      var obj = OBJECTS[S.objIdx];
      var wSum = WEIGHT_DEFS.reduce(function (s, w, i) { return s + (S.weightsOn[i] ? w.g : 0); }, 0);
      var objMass = S.placedObj ? obj.mass : 0;
      var leftMass  = S.swapped ? wSum : objMass;
      var rightMass = (S.swapped ? objMass : wSum) + S.rider + S.nutOffset;
      var diff = rightMass - leftMass; // >0 右偏重，横梁向右倾
      var targetTilt = Math.max(-0.22, Math.min(0.22, diff * 0.018));
      var balanced = Math.abs(diff) <= 0.15;
      var zeroOk = Math.abs(S.nutOffset) <= 0.05;
      return { obj: obj, wSum: wSum, leftMass: leftMass, rightMass: rightMass, diff: diff, targetTilt: targetTilt, balanced: balanced, zeroOk: zeroOk };
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>1. 待测物体与校平</h5>' +
        '<div class="ctrl-row"><span>待测物体</span><div class="seg" id="bal-obj">' +
          OBJECTS.map(function (o, i) { return '<button data-i="' + i + '">' + o.name.slice(0, 2) + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="ctrl-row"><span>平衡螺母</span><div class="slider-wrap"><input id="bal-nut" type="range" min="-3" max="3" step="0.2"><output id="bal-nut-out"></output></div></div>' +
        '<label class="toggle"><span>放置待测物体（校平时可先拿走）</span><input type="checkbox" id="bal-put" checked></label>' +
        '<label class="toggle"><span>⚠️ 模拟“左码右物”放反</span><input type="checkbox" id="bal-swap"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>2. 砝码与游码（左物右码）</h5>' +
        '<div class="pill-row" id="bal-weights" style="margin-bottom:8px;">' +
          WEIGHT_DEFS.map(function (w, i) {
            return '<button class="chip" data-w="' + i + '">' + w.g + 'g</button>';
          }).join('') +
        '</div>' +
        '<div class="ctrl-row"><span>游码(g)</span><div class="slider-wrap"><input id="bal-rider" type="range" min="0" max="5" step="0.2"><output id="bal-rider-out"></output></div></div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>检查与读数</h5>' +
        '<div class="check-list" id="bal-checks"></div>' +
        '<div class="result-box" id="bal-result"></div>' +
        '<button class="btn primary block" id="bal-record" style="margin-top:8px;">📝 记录测量结果</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#bal-obj button').forEach(function (b) {
      b.addEventListener('click', function () { S.objIdx = +b.dataset.i; syncAll(); });
    });
    var slNut = ctx.sideLabEl.querySelector('#bal-nut');
    var outNut = ctx.sideLabEl.querySelector('#bal-nut-out');
    slNut.addEventListener('input', function () {
      if (S.placedObj) ctx.toast('⚠️ 提示：规范操作中，放上物体后不能再调平衡螺母！');
      S.nutOffset = +slNut.value;
      syncAll();
    });
    ctx.sideLabEl.querySelector('#bal-put').addEventListener('change', function (e) { S.placedObj = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#bal-swap').addEventListener('change', function (e) { S.swapped = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelectorAll('#bal-weights button').forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.w;
        S.weightsOn[i] = !S.weightsOn[i];
        syncAll();
      });
    });

    var slRider = ctx.sideLabEl.querySelector('#bal-rider');
    var outRider = ctx.sideLabEl.querySelector('#bal-rider-out');
    slRider.addEventListener('input', function () { S.rider = +slRider.value; syncAll(); });

    ctx.sideLabEl.querySelector('#bal-record').addEventListener('click', function () {
      var p = calc();
      if (!S.placedObj) { ctx.toast('请先放上待测物体'); return; }
      if (!p.balanced) { ctx.toast('横梁还没平衡，请继续加减砝码或移动游码'); return; }
      var readM = S.swapped ? (p.wSum - S.rider) : (p.wSum + S.rider);
      records.push({ name: p.obj.name.slice(0, 2), w: p.wSum, r: S.rider.toFixed(1), m: readM.toFixed(1), swap: S.swapped });
      renderData();
      ctx.toast('已记录：' + p.obj.name.slice(0, 2) + ' = ' + readM.toFixed(1) + ' g');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.name + (r.swap ? '(反)' : '') + '</td><td>' + r.w + '</td><td>' + r.r + '</td><td><b>' + r.m + ' g</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">调平并平衡后点击“记录测量结果”。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">天平测质量记录表（单位：g）</strong>' +
          (records.length ? '<button class="btn small" id="bal-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>物体</th><th>砝码</th><th>游码</th><th>质量 m</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#bal-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var p = calc();

      // 重置左右盘中物体和砝码归属
      leftPan.content.clear();
      rightPan.content.clear();

      var objPan = S.swapped ? rightPan.content : leftPan.content;
      var wPan   = S.swapped ? leftPan.content  : rightPan.content;

      if (S.placedObj) {
        objMesh.material.color.setHex(p.obj.color);
        objMesh.scale.set(p.obj.size[0] / 4, p.obj.size[1] / 3.4, p.obj.size[2] / 4);
        objMesh.position.set(0, p.obj.size[1] / 2, 0);
        objPan.add(objMesh);
      }
      WEIGHT_DEFS.forEach(function (w, i) {
        if (S.weightsOn[i]) wPan.add(weightMeshes[i]);
      });

      // 游码在横梁右半部分的位置
      riderMesh.position.x = 1.5 + (S.rider / 5) * 10.5;
      nutR.position.x = 16.6 + S.nutOffset * 0.25;

      labL.set(S.swapped ? ('左盘：砝码 ' + p.wSum + 'g') : ('左盘：' + (S.placedObj ? p.obj.name.slice(0, 2) : '空')));
      labR.set(S.swapped ? ('右盘：' + (S.placedObj ? p.obj.name.slice(0, 2) : '空')) : ('右盘：砝码 ' + p.wSum + 'g'));

      ctx.setReadouts([
        { label: '砝码总和', value: p.wSum + ' g' },
        { label: '游码', value: S.rider.toFixed(1) + ' g' },
        { label: '状态', value: p.balanced ? '✓ 已平衡' : (p.diff > 0 ? '右偏重' : '左偏重') }
      ]);

      ctx.sideLabEl.querySelectorAll('#bal-obj button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.objIdx); });
      ctx.sideLabEl.querySelectorAll('#bal-weights button').forEach(function (b) { b.classList.toggle('active', S.weightsOn[+b.dataset.w]); });
      slNut.value = S.nutOffset.toFixed(1); outNut.textContent = S.nutOffset === 0 ? '已校平' : (S.nutOffset > 0 ? '偏右' : '偏左');
      slRider.value = S.rider.toFixed(1); outRider.textContent = S.rider.toFixed(1) + ' g';

      var checks = [
        '<div class="check ' + (p.zeroOk ? 'ok' : 'bad') + '">' + (p.zeroOk ? '✓ 平衡螺母已校平' : '⚠ 平衡螺母未校平（请把平衡螺母调至 0）') + '</div>',
        '<div class="check ' + (S.swapped ? 'bad' : 'ok') + '">' + (S.swapped ? '⚠ 左码右物放反！真实质量 = 砝码 − 游码' : '✓ 左物右码规范放置') + '</div>',
        '<div class="check ' + (p.balanced ? 'ok' : 'info') + '">' + (p.balanced ? '✓ 指针指分度盘中央，横梁平衡！' : (p.diff > 0 ? '↔ 右侧偏重，减少砝码或左移游码' : '↔ 左侧偏重，增加砝码或右移游码')) + '</div>'
      ];
      ctx.sideLabEl.querySelector('#bal-checks').innerHTML = checks.join('');
      var calcM = S.swapped ? (p.wSum - S.rider) : (p.wSum + S.rider);
      ctx.sideLabEl.querySelector('#bal-result').innerHTML =
        '<div>' + (S.swapped ? '修正公式 m = m砝 − m游 = ' : '读数公式 m = m砝 + m游 = ') + '<b>' + calcM.toFixed(1) + ' g</b></div>';
    }

    var curTilt = 0;
    stage.onFrame(function (dt) {
      var p = calc();
      curTilt += (p.targetTilt - curTilt) * Math.min(1, dt * 8);
      beamPivot.rotation.z = -curTilt;
      leftPan.group.rotation.z = curTilt;
      rightPan.group.rotation.z = curTilt;
      mk.drawBalanceInset(insetCtx, insetCanvas.width, insetCanvas.height, curTilt, S.rider);
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.objIdx = 0; S.placedObj = true; S.swapped = false; S.nutOffset = 0;
        S.weightsOn = [true, true, false, false, false]; S.rider = 3.6;
        ctx.sideLabEl.querySelector('#bal-put').checked = true;
        ctx.sideLabEl.querySelector('#bal-swap').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
