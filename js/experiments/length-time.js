/* =========================================================
   3D 互动实验模块：#01 用刻度尺测量长度，用表测量时间（沪科版八年级 2.2）
   - 双模式：📏 刻度尺测长度（分度值 1mm/1cm、磨损零刻度、视线偏斜误差、估读到下一位）
             ⏱️ 机械停表读数（实时计时 + 3D 金属停表 + 大小盘放大读数，专攻“小盘过半读30~60s”）
   ========================================================= */
PHYS.registerExperiment('length-time', {
  questions: [
    { q: '使用刻度尺测量长度时，为什么要把刻度尺的刻度线紧贴被测物体？视线应该怎样看刻度线？', a: '紧贴可减小视线倾斜带来的视差误差；读数时视线必须正对（垂直于）刻度线，偏左或偏右斜看都会造成读数不准。' },
    { q: '用分度值为 1 mm（0.1 cm）的刻度尺测得木块长度正好对齐 3.2 cm 刻度线，应该记作 3.2 cm 还是 3.20 cm？为什么？', a: '必须记作 3.20 cm！长度测量要求估读到分度值的下一位，末尾的“0”代表估读值，不能省略。' },
    { q: '如果刻度尺的“0”刻度线磨损了，把物体左端对齐 2.00 cm 处、右端对齐 5.25 cm 处，物体长度是多少？', a: '长度 L = 5.25 cm − 2.00 cm = 3.25 cm（用末端刻度减去起始刻度）。' },
    { q: '对比分度值 1 mm 和分度值 1 cm 两把刻度尺测同一个物体，哪一把精确度更高？多次测量求平均值能消除误差吗？', a: '分度值 1 mm 的更精确。多次测量求平均值可以“减小”误差，但误差永远不能“消除”（错误可以避免）。' },
    { q: '切换到【⏱️ 机械停表读数】，小表盘每格代表多少分钟？怎样判断大表盘该读 0~30 s 还是 30~60 s？', a: '常见机械停表小盘每大格 1 min、半格 0.5 min。若小盘指针未过半格，大盘读 0~30 s；若小盘指针已过半格，大盘读 30~60 s！' },
    { q: '小表盘指针在 1 和 2 之间且已超过 1.5 的半格线，大表盘指针指在 7.5 / 37.5 刻度处，总时间是多少秒？', a: '1 min + 37.5 s = 97.5 s！因为小盘已过半格，大盘必须读 37.5 s 而不是 7.5 s。' }
  ],

  design: {
    hook: {
      title: '3.2 cm 和 3.20 cm，在物理上差在哪里？',
      desc: '用同一块金属块切换 1 cm 与 1 mm 刻度尺，再故意把视角斜偏 20° 演示“斜看读偏”，让学生一眼看懂估读位与视差的物理意义。'
    },
    ladder: {
      title: '认量程分度值 → 零刻度/非零刻度测长度 → 估读规范 → 机械停表大小盘联动读数',
      desc: '先在刻度尺模式下完成 3 种物体的规范估读与非零起点减法，再切到机械停表通过“随机考一题”实战演练小盘过半判定。'
    },
    pit: {
      title: '忘写估读 0、起点没对齐 0 忘减起点、停表小盘过半读错 30 秒',
      desc: '界面内置“磨损零刻度（从 2.00 cm 起量）”和“停表随机出题”功能，专治三大高频丢分点。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['展示两把不同分度值刻度尺测同一支铅笔，引出“精确度”与“估读到分度值下一位”。'] },
      { stage: '刻度尺规范实操', mins: 18, color: '#2563eb', items: ['测量铅笔、金属块、橡皮，分别体验 1 mm 与 1 cm 分度值及从 2.00 cm 起量。', '演示视线偏左/偏右造成的视差误差。'] },
      { stage: '机械停表读数闯关', mins: 15, color: '#7c3aed', items: ['切到「⏱️ 机械停表读数」，运行计时并点击「🎲 随机出题」，重点练习小盘过半读 30~60 s。'] },
      { stage: '归纳与练习', mins: 7, color: '#0d9488', items: ['区分误差与错误，用底栏「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '物体末端正好对齐 4 cm 刻度线，用毫米刻度尺测量记作 4 cm 就可以。', why: '错！毫米刻度尺分度值为 0.1 cm，必须估读到分度值下一位，应记作 4.00 cm。' },
    { wrong: '读机械停表时不管小盘指针位置，大盘一律读 0~30 s。', why: '错！必须先看小盘指针是否超过两个整分钟之间的半格线：过半读 30~60 s，未过半读 0~30 s。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;

    var OBJS = [
      { name: '金属块', len: 3.25, color: 0xd4a448, h: 2.2, d: 3.2 },
      { name: '铅笔',   len: 6.45, color: 0xef4444, h: 1.1, d: 1.1 },
      { name: '橡皮',   len: 2.80, color: 0xe2e8f0, h: 1.6, d: 2.8 }
    ];

    var S = {
      mode: 'ruler',   // 'ruler' | 'watch'
      objIdx: 0,
      divMm: true,     // true: 1mm(0.1cm), false: 1cm
      startCm: 0,      // 0 或 2 (模拟零刻度磨损)
      eyeBias: 0,      // -1(偏左) | 0(正视) | 1(偏右)
      // 停表状态
      elapsed: 97.5,   // 秒（初始 1分37.5秒，正好演示小盘过半！）
      running: false
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 3.5, 0), distance: 46, theta: 0.12, phi: 0.96, minDist: 24, maxDist: 90
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(48, 28));

    // ---------- 场景 1：3D 刻度尺与待测物体 ----------
    var rulerGroup = new T.Group();
    scene.add(rulerGroup);

    // 刻度尺本体（0~10 cm，每 1 cm 对应 3.6 单位，总长 38 单位）
    var UNIT = 3.6;
    var rulerTex = kit.makeCanvasTexture(1024, 160);
    function redrawRulerTex() {
      var c = rulerTex.ctx, w = 1024, h = 160;
      c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
      for (var mm = 0; mm <= 100; mm++) {
        if (!S.divMm && mm % 10 !== 0) continue;
        var px = 42 + (mm / 100) * (w - 84);
        var maj = mm % 10 === 0, mid = mm % 5 === 0 && !maj;
        c.strokeStyle = maj ? '#0f172a' : '#475569';
        c.lineWidth = maj ? 3 : 1.5;
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, maj ? 62 : (mid ? 44 : 28)); c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center';
          c.fillText(String(mm / 10), px, 108);
        }
      }
      c.fillStyle = '#2563eb'; c.font = 'bold 24px sans-serif'; c.textAlign = 'right';
      c.fillText('cm', w - 16, 142);
      rulerTex.needsUpdate = true;
    }

    var rulerMesh = new T.Mesh(
      new T.BoxGeometry(39, 0.8, 5.2),
      [
        new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
        new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
        new T.MeshStandardMaterial({ map: rulerTex, roughness: 0.35 }),
        new T.MeshStandardMaterial({ color: 0x64748b }),
        new T.MeshStandardMaterial({ color: 0x94a3b8 }),
        new T.MeshStandardMaterial({ color: 0x94a3b8 })
      ]
    );
    rulerMesh.position.set(0, 0.4, 2.8);
    rulerMesh.castShadow = true; rulerMesh.receiveShadow = true;
    rulerGroup.add(rulerMesh);

    var objMesh = kit.box(12, 2.2, 3.2, 0xd4a448, { metalness: 0.45, roughness: 0.38 });
    rulerGroup.add(objMesh);

    // ---------- 场景 2：3D 机械停表 ----------
    var watchGroup = new T.Group();
    watchGroup.visible = false;
    scene.add(watchGroup);
    watchGroup.add(kit.makePlinth(16, 1.0, 16, 0x38bdf8));

    var watchCase = kit.cyl(6.2, 6.4, 2.2, 0xdbe3ed, { metalness: 0.85, roughness: 0.2 }, 40);
    watchCase.position.y = 2.1; watchGroup.add(watchCase);
    var crown = kit.cyl(0.95, 0.95, 2.0, 0xd4a448, { metalness: 0.85, roughness: 0.22 }, 18);
    crown.rotation.x = Math.PI / 2; crown.position.set(0, 2.2, -7.0); watchGroup.add(crown);
    var watchTex = kit.makeCanvasTexture(360, 360);
    var watchFace = new T.Mesh(new T.CircleGeometry(5.6, 40), new T.MeshBasicMaterial({ map: watchTex }));
    watchFace.rotation.x = -Math.PI / 2; watchFace.position.y = 3.24; watchGroup.add(watchFace);

    var labMain = stage.addLabel('', function () {
      return S.mode === 'ruler' ? new T.Vector3(objMesh.position.x, 4.2, -1.6) : new T.Vector3(0, 5.2, 0);
    }, 'orange');

    var insetCanvas = ctx.useInset('刻度放大读数', '估读到下一位');
    insetCanvas.height = 186;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="lt-mode">' +
        '<button class="active" data-m="ruler">📏 刻度尺测长度</button>' +
        '<button data-m="watch">⏱️ 机械停表读数</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.mode = b.dataset.m;
        S.running = false;
        buildControls();
        syncAll();
      });
    });

    function drawRulerInset() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var obj = OBJS[S.objIdx];
      var endCm = S.startCm + obj.len;
      var shownCm = endCm + S.eyeBias * 0.14; // 斜看造成视差偏差

      // 局部放大 [endCm - 1.2, endCm + 1.2]
      var minC = Math.floor(endCm) - 1;
      var maxC = minC + 3;
      var padL = 16, spanW = w - 32;
      function xOf(cm) { return padL + ((cm - minC) / (maxC - minC)) * spanW; }

      // 待测物体右端
      var rightX = xOf(endCm);
      c.fillStyle = '#' + obj.color.toString(16).padStart(6, '0');
      c.fillRect(0, 34, rightX, 42);
      c.strokeStyle = '#334155'; c.lineWidth = 1.5;
      c.strokeRect(-2, 34, rightX + 2, 42);

      // 刻度尺局部
      c.fillStyle = '#f8fafc'; c.fillRect(0, 76, w, 58);
      c.strokeStyle = '#94a3b8'; c.beginPath(); c.moveTo(0, 76); c.lineTo(w, 76); c.stroke();
      for (var mm = minC * 10; mm <= maxC * 10; mm++) {
        if (!S.divMm && mm % 10 !== 0) continue;
        var cm = mm / 10;
        var px = xOf(cm);
        var maj = mm % 10 === 0, mid = mm % 5 === 0 && !maj;
        c.strokeStyle = maj ? '#0f172a' : '#64748b';
        c.lineWidth = maj ? 2 : 1;
        c.beginPath(); c.moveTo(px, 76); c.lineTo(px, 76 + (maj ? 26 : (mid ? 18 : 12))); c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
          c.fillText(String(cm), px, 120);
        }
      }

      // 视线红虚线
      var eyeX = rightX + S.eyeBias * 28;
      var readX = xOf(shownCm);
      c.strokeStyle = S.eyeBias === 0 ? '#0d9488' : '#dc2626';
      c.lineWidth = 1.8; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(eyeX, 12); c.lineTo(readX, 108); c.stroke();
      c.setLineDash([]);
      c.fillStyle = S.eyeBias === 0 ? '#0d9488' : '#dc2626';
      c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillText(S.eyeBias === 0 ? '👁 正视 (准确)' : (S.eyeBias < 0 ? '👁 偏左斜看(偏大)' : '👁 偏右斜看(偏小)'), w / 2, 22);

      var valStr = S.divMm ? (shownCm - S.startCm).toFixed(2) : (shownCm - S.startCm).toFixed(1);
      c.fillStyle = '#2563eb'; c.font = 'bold 12.5px sans-serif';
      c.fillText('末端 ' + (S.divMm ? shownCm.toFixed(2) : shownCm.toFixed(1)) + ' − 起点 ' + S.startCm.toFixed(S.divMm ? 2 : 1) + ' = ' + valStr + ' cm', w / 2, h - 12);
    }

    function drawStopwatch(c, w, h, secTotal) {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.43;

      // 大盘外圈（0~30 / 30~60 s）
      c.strokeStyle = '#334155'; c.lineWidth = 2.5;
      c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke();

      for (var i = 0; i < 60; i++) {
        var a = -Math.PI / 2 + (i / 60) * Math.PI * 2;
        var maj = i % 2 === 0; // 每 1 秒长刻度，每 0.5 秒短刻度（一圈 30 s）
        var big = i % 10 === 0;
        var inR = r * (big ? 0.80 : (maj ? 0.86 : 0.91));
        c.strokeStyle = big ? '#0f172a' : '#64748b';
        c.lineWidth = big ? 2 : 1;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * inR, cy + Math.sin(a) * inR);
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        c.stroke();
        if (big) {
          var sLow = i / 2;
          var sHigh = sLow + 30;
          c.fillStyle = '#0f172a'; c.font = 'bold ' + Math.round(r * 0.13) + 'px sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(sLow === 0 ? '30/60' : (sLow + '/' + sHigh), cx + Math.cos(a) * (r * 0.67), cy + Math.sin(a) * (r * 0.67));
        }
      }

      // 小分盘（0~15 min）
      var sy = cy - r * 0.30, sr = r * 0.27;
      c.fillStyle = '#f8fafc'; c.beginPath(); c.arc(cx, sy, sr, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#64748b'; c.lineWidth = 1.5; c.stroke();
      for (var m = 0; m < 30; m++) {
        var ma = -Math.PI / 2 + (m / 30) * Math.PI * 2;
        var mMaj = m % 2 === 0;
        c.strokeStyle = mMaj ? '#0f172a' : '#ef4444';
        c.lineWidth = mMaj ? 1.5 : 1;
        c.beginPath();
        c.moveTo(cx + Math.cos(ma) * sr * (mMaj ? 0.72 : 0.80), sy + Math.sin(ma) * sr * (mMaj ? 0.72 : 0.80));
        c.lineTo(cx + Math.cos(ma) * sr, sy + Math.sin(ma) * sr);
        c.stroke();
      }
      var mins = (secTotal / 60) % 15;
      var mAng = -Math.PI / 2 + (mins / 15) * Math.PI * 2;
      c.strokeStyle = '#2563eb'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(cx, sy); c.lineTo(cx + Math.cos(mAng) * sr * 0.78, sy + Math.sin(mAng) * sr * 0.78); c.stroke();

      // 大盘秒针（一圈 30 s）
      var sec30 = secTotal % 30;
      var sAng = -Math.PI / 2 + (sec30 / 30) * Math.PI * 2;
      c.strokeStyle = '#ef4444'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(sAng) * r * 0.88, cy + Math.sin(sAng) * r * 0.88); c.stroke();
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
    }

    function buildControls() {
      if (S.mode === 'ruler') {
        ctx.setHint('切换待测物体、刻度尺分度值、起点位置和视线角度，练习“估读到分度值下一位”');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>刻度尺测量调节</h5>' +
            '<div class="ctrl-row"><span>待测物体</span><div class="seg" id="lt-obj">' +
              OBJS.map(function (o, i) { return '<button data-i="' + i + '">' + o.name + '</button>'; }).join('') +
            '</div></div>' +
            '<div class="ctrl-row"><span>分度值</span><div class="seg" id="lt-div"><button data-d="1">1 mm (精确)</button><button data-d="0">1 cm (粗略)</button></div></div>' +
            '<div class="ctrl-row"><span>起始刻度</span><div class="seg" id="lt-st"><button data-s="0">从 0 起量</button><button data-s="2">磨损(从 2 起)</button></div></div>' +
            '<div class="ctrl-row"><span>视线角度</span><div class="seg" id="lt-eye"><button data-e="-1">偏左斜看</button><button data-e="0">正视刻度</button><button data-e="1">偏右斜看</button></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>读数规范检验</h5>' +
            '<div class="check-list" id="lt-checks"></div>' +
            '<div class="result-box" id="lt-res"></div>' +
            '<button class="btn primary block" id="lt-rec" style="margin-top:8px;">📝 记录测量结果</button>' +
          '</div>';
        ctx.sideLabEl.querySelectorAll('#lt-obj button').forEach(function (b) { b.addEventListener('click', function () { S.objIdx = +b.dataset.i; syncAll(); }); });
        ctx.sideLabEl.querySelectorAll('#lt-div button').forEach(function (b) { b.addEventListener('click', function () { S.divMm = b.dataset.d === '1'; syncAll(); }); });
        ctx.sideLabEl.querySelectorAll('#lt-st button').forEach(function (b) { b.addEventListener('click', function () { S.startCm = +b.dataset.s; syncAll(); }); });
        ctx.sideLabEl.querySelectorAll('#lt-eye button').forEach(function (b) { b.addEventListener('click', function () { S.eyeBias = +b.dataset.e; syncAll(); }); });
        ctx.sideLabEl.querySelector('#lt-rec').addEventListener('click', function () {
          if (S.eyeBias !== 0) { ctx.toast('视线倾斜会产生视差，请先切到“正视刻度”再记录！'); return; }
          var o = OBJS[S.objIdx];
          records.push({ kind: o.name, div: S.divMm ? '1 mm' : '1 cm', val: (S.divMm ? o.len.toFixed(2) : o.len.toFixed(1)) + ' cm' });
          renderData();
          ctx.toast('已记录长度：' + records[records.length - 1].val);
        });
      } else {
        ctx.setHint('点击开始/暂停体验机械停表计时，或点“随机出题”练习判断小盘是否过半');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>机械停表操作</h5>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
              '<button class="btn small primary" id="wt-go" style="flex:1;"></button>' +
              '<button class="btn small" id="wt-rst">复位归零</button>' +
              '<button class="btn small" id="wt-rnd">🎲 随机出题</button>' +
            '</div>' +
            '<div class="ctrl-row"><span>手动调秒</span><div class="slider-wrap"><input id="wt-sl" type="range" min="0" max="240" step="0.5"><output id="wt-o"></output></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>大小盘读数拆解</h5>' +
            '<div class="result-box" id="lt-res"></div>' +
            '<button class="btn primary block" id="lt-rec" style="margin-top:8px;">📝 记录当前时间</button>' +
          '</div>';
        ctx.sideLabEl.querySelector('#wt-go').addEventListener('click', function () { S.running = !S.running; syncAll(); });
        ctx.sideLabEl.querySelector('#wt-rst').addEventListener('click', function () { S.running = false; S.elapsed = 0; syncAll(); });
        ctx.sideLabEl.querySelector('#wt-rnd').addEventListener('click', function () {
          S.running = false;
          S.elapsed = Math.floor(Math.random() * 4) * 60 + Math.round(Math.random() * 119) * 0.5;
          syncAll();
        });
        ctx.sideLabEl.querySelector('#wt-sl').addEventListener('input', function (e) { S.running = false; S.elapsed = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#lt-rec').addEventListener('click', function () {
          records.push({ kind: '停表读数', div: '0.5 s', val: S.elapsed.toFixed(1) + ' s' });
          renderData();
          ctx.toast('已记录时间：' + S.elapsed.toFixed(1) + ' s');
        });
      }
    }

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.kind + '</td><td>' + r.div + '</td><td><b>' + r.val + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">暂无记录，测量后点“记录”按钮保存。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">长度与时间记录表</strong>' +
          (records.length ? '<button class="btn small" id="lt-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>对象</th><th>分度值</th><th>读数</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#lt-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      rulerGroup.visible = S.mode === 'ruler';
      watchGroup.visible = S.mode === 'watch';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mode); });

      if (S.mode === 'ruler') {
        redrawRulerTex();
        var o = OBJS[S.objIdx];
        var lenW = o.len * UNIT;
        var leftX = -5 * UNIT + S.startCm * UNIT;
        objMesh.material.color.setHex(o.color);
        objMesh.scale.set(lenW / 12, o.h / 2.2, o.d / 3.2);
        objMesh.position.set(leftX + lenW / 2, o.h / 2, -1.6);

        var shownLen = o.len + S.eyeBias * 0.14;
        var str = S.divMm ? shownLen.toFixed(2) : shownLen.toFixed(1);
        labMain.set(o.name + '：' + str + ' cm');
        ctx.setReadouts([
          { label: '分度值', value: S.divMm ? '1 mm' : '1 cm' },
          { label: '读数 L', value: str + ' cm' }
        ]);
        ctx.setInsetSub(S.divMm ? '分度值 1 mm' : '分度值 1 cm');

        ctx.sideLabEl.querySelectorAll('#lt-obj button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.objIdx); });
        ctx.sideLabEl.querySelectorAll('#lt-div button').forEach(function (b) { b.classList.toggle('active', (b.dataset.d === '1') === S.divMm); });
        ctx.sideLabEl.querySelectorAll('#lt-st button').forEach(function (b) { b.classList.toggle('active', +b.dataset.s === S.startCm); });
        ctx.sideLabEl.querySelectorAll('#lt-eye button').forEach(function (b) { b.classList.toggle('active', +b.dataset.e === S.eyeBias); });

        ctx.sideLabEl.querySelector('#lt-checks').innerHTML =
          '<div class="check ' + (S.eyeBias === 0 ? 'ok' : 'bad') + '">' + (S.eyeBias === 0 ? '✓ 视线与刻度线垂直（无视差）' : '✗ 斜看导致视差误差！请切回正视刻度') + '</div>' +
          '<div class="check ok">✓ 估读到分度值下一位：' + (S.divMm ? '小数点后 2 位 (cm)' : '小数点后 1 位 (cm)') + '</div>';
        ctx.sideLabEl.querySelector('#lt-res').innerHTML =
          '<div>当前读数：<b>' + str + ' cm</b>' + (S.startCm ? '（由末端减去起点 ' + S.startCm.toFixed(S.divMm ? 2 : 1) + ' cm 得）' : '') + '</div>';
        drawRulerInset();
      } else {
        var m = Math.floor(S.elapsed / 60);
        var sRem = S.elapsed - m * 60;
        var overHalf = sRem >= 30;
        labMain.set('停表：' + m + ' min ' + sRem.toFixed(1) + ' s = ' + S.elapsed.toFixed(1) + ' s');
        ctx.setReadouts([
          { label: '分针', value: m + ' min' },
          { label: '秒针', value: sRem.toFixed(1) + ' s' },
          { label: '总计', value: S.elapsed.toFixed(1) + ' s' }
        ]);
        ctx.setInsetSub('机械停表放大');

        ctx.sideLabEl.querySelector('#wt-go').textContent = S.running ? '⏸ 暂停' : '▶ 开始计时';
        ctx.sideLabEl.querySelector('#wt-sl').value = S.elapsed;
        ctx.sideLabEl.querySelector('#wt-o').textContent = S.elapsed.toFixed(1) + ' s';
        ctx.sideLabEl.querySelector('#lt-res').innerHTML =
          '<div>小盘：<b>' + m + ' min</b>（指针' + (overHalf ? '<b style="color:var(--red)">已过半格 → 大盘读 30~60 s</b>' : '未过半格 → 大盘读 0~30 s') + '）</div>' +
          '<div>大盘：<b>' + sRem.toFixed(1) + ' s</b> · 总时间 t = <b>' + S.elapsed.toFixed(1) + ' s</b></div>';
      }
    }

    stage.onFrame(function (dt) {
      if (S.mode === 'watch') {
        if (S.running) { S.elapsed = (S.elapsed + dt) % 900; syncAll(); }
        drawStopwatch(watchTex.ctx, 360, 360, S.elapsed);
        watchTex.needsUpdate = true;
        drawStopwatch(insetCtx, insetCanvas.width, insetCanvas.height, S.elapsed);
      }
    });

    buildControls();
    renderData();
    syncAll();

    return {
      reset: function () { S.mode = 'ruler'; S.objIdx = 0; S.divMm = true; S.startCm = 0; S.eyeBias = 0; S.running = false; S.elapsed = 97.5; buildControls(); syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
