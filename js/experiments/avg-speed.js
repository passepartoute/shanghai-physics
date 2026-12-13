/* =========================================================
   3D 互动实验模块：#02 测量物体运动的速度（沪科版八年级 2.4）
   - 3D 斜面轨道 + 可调坡度（演示“坡度应较小以便计时”）+ 金属挡片 + 3D 滚轮小车
   - 对比前半程 v前、全程 v全、后半程 v后（破除“平均速度 = 速度平均值”误区）
   ========================================================= */
PHYS.registerExperiment('avg-speed', {
  questions: [
    { q: '测量斜面小车平均速度的实验原理公式是什么？需要用到哪两种测量工具？', a: '原理公式 v = s / t。需要用刻度尺测路程 s，用停表（秒表）测时间 t。' },
    { q: '实验时斜面的坡度应该调得大一些还是较小一些？试着切换到“较大坡度 24°”对比一下！', a: '坡度应保持较小！因为坡度越小，小车滑下越慢、运动时间越长，越便于准确计时、减小时间测量误差。' },
    { q: '斜面底端放置一块金属片的作用是什么？', a: '挡住小车并使其在撞击瞬间发出清脆声音，便于操作者精准判断终点时刻并停止计时。' },
    { q: '测得全程 s1 = 1.20 m 用时 t1、前半程 s2 = 0.60 m 用时 t2，小车在后半程 s3 的平均速度 v3 怎么算？为什么不能直接把小车放在中点由静止释放去测 t3？', a: 'v3 = (s1 − s2) / (t1 − t2)。如果从中点静止释放，初速度为 0，不是小车经过中点时的真实速度，测出的时间会偏大、v3 偏小！' },
    { q: '比较你测出的 v前、v全、v后 三个平均速度的大小关系，这说明小车沿斜面下滑做什么运动？', a: 'v后 > v全 > v前！说明小车沿斜面下滑的速度越来越大，做变速（加速）直线运动。' },
    { q: '【高频踩坑】如果小车还没松手就提前按下停表，或者过了终点才忘记停表，算出的平均速度会偏大还是偏小？', a: '这两种情况都会导致测得的时间 t 偏大，由 v = s / t 可知，算出的平均速度会偏小。' }
  ],

  design: {
    hook: {
      title: '前半程 0.25 m/s、后半程 0.60 m/s，全程平均速度是相加除以 2 吗？',
      desc: '先放小车测出前半程、全程与后半程数据，算出 v全 = 0.35 m/s ≠ (0.25+0.60)/2 = 0.425 m/s，一举破除“平均速度等于速度的平均值”这一头号错题！'
    },
    ladder: {
      title: '选小坡度 → 测全程 s1, t1 → 移挡片测前半程 s2, t2 → 间接求后半程 v3',
      desc: '点击「▶ 释放小车」实时追踪路程与秒表读数，右上角柱状图同步对比 v前、v全、v后。'
    },
    pit: {
      title: '不能把小车放在中点由静止释放来测后半程！',
      desc: '强调后半程路程 s3 = s1 − s2、时间 t3 = t1 − t2 必须由全程减去前半程间接算出。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['明确实验原理 v = s / t，演示坡度过大 vs 坡度较小对计时的影响。'] },
      { stage: '分段测量（梯子）', mins: 22, color: '#2563eb', items: ['选择「测全程 1.20 m」释放小车并记录 t1、v1。', '选择「测前半程 0.60 m」将金属片移至中点，释放小车并记录 t2、v2。', '由 s3 = s1 − s2、t3 = t1 − t2 算出后半程 v3，对比柱状图发现 v3 > v1 > v2。'] },
      { stage: '破坑辨析', mins: 12, color: '#7c3aed', items: ['对比 v1 与 (v2+v3)/2，破除“速度平均值”误区；辨析提前计时/延迟停表误差。'] },
      { stage: '随堂测验', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '全程的平均速度等于前半程平均速度与后半程平均速度之和除以 2。', why: '错！平均速度必须用总路程除以总时间 v = s总 / t总，绝不能直接把两段速度求算术平均！' },
    { wrong: '为了测后半程平均速度，可以直接把小车放在斜面中点由静止释放。', why: '错！小车通过中点时已有初速度，若从中点静止释放，测得时间偏大、速度偏小。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;

    var S = {
      slopeDeg: 11,      // 11°(推荐小坡度) | 24°(陡坡)
      seg: 'full',       // 'full' (1.20m) | 'half' (0.60m)
      running: false,
      sNow: 0,           // 当前已滑行路程 m (0 ~ 1.20)
      tNow: 0            // 当前计时 s
    };
    var measured = { full: null, half: null };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 6, 0), distance: 62, theta: 0.14, phi: 1.24, minDist: 32, maxDist: 110
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(58, 28));

    // 斜面支撑垫块 + 可旋转斜面轨道组
    var blockSupport = kit.makePlinth(8, 5, 10, 0x38bdf8);
    blockSupport.position.set(-20, 0, 0);
    scene.add(blockSupport);

    var rampPivot = new T.Group();
    rampPivot.position.set(22, 0.8, 0); // 右下角为支点
    scene.add(rampPivot);

    // 轨道长 44 单位代表 1.20 m (1 m = 36 单位)
    var TRACK_LEN = 44;
    var SCALE = 36;
    var trackTex = kit.makeCanvasTexture(1024, 128, function (c, w, h) {
      c.fillStyle = '#334155'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#94a3b8'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14);
      for (var cm = 0; cm <= 120; cm += 10) {
        var px = 30 + (cm / 120) * (w - 60);
        c.strokeStyle = cm === 60 ? '#fbbf24' : '#e2e8f0';
        c.lineWidth = cm === 60 ? 5 : 2;
        c.beginPath(); c.moveTo(px, 16); c.lineTo(px, 46); c.stroke();
        c.fillStyle = cm === 60 ? '#fbbf24' : '#e2e8f0';
        c.font = 'bold 24px sans-serif'; c.textAlign = 'center';
        c.fillText(String(cm), px, 84);
      }
    });
    var track = new T.Mesh(
      new T.BoxGeometry(TRACK_LEN, 1.0, 7.6),
      [
        new T.MeshStandardMaterial({ color: 0x64748b }),
        new T.MeshStandardMaterial({ color: 0x64748b }),
        new T.MeshStandardMaterial({ map: trackTex, roughness: 0.45 }),
        new T.MeshStandardMaterial({ color: 0x334155 }),
        new T.MeshStandardMaterial({ color: 0x94a3b8 }),
        new T.MeshStandardMaterial({ color: 0x94a3b8 })
      ]
    );
    track.position.set(-TRACK_LEN / 2, 0, 0);
    track.castShadow = true; track.receiveShadow = true;
    rampPivot.add(track);

    // 金属挡片（可在全程底端或中点切换）
    var bumper = kit.box(0.5, 4.2, 7.2, 0xd4a448, { metalness: 0.85, roughness: 0.22 });
    rampPivot.add(bumper);

    // 3D 小车
    var cart = new T.Group();
    var carBody = kit.makeRoundedSlab(5.4, 2.0, 4.2, 0.5, 0.14, new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.2 }));
    carBody.position.y = 0.7; cart.add(carBody);
    [[-1.6, 2.2], [1.6, 2.2], [-1.6, -2.2], [1.6, -2.2]].forEach(function (wz) {
      var wh = kit.cyl(0.85, 0.85, 0.5, 0x0f172a, { roughness: 0.6 }, 18);
      wh.rotation.x = Math.PI / 2; wh.position.set(wz[0], 0.85, wz[1]); cart.add(wh);
    });
    rampPivot.add(cart);

    var labCart = stage.addLabel('', function () {
      var wp = new T.Vector3(); cart.getWorldPosition(wp); wp.y += 4.2; return wp;
    }, 'orange');
    var labStop = stage.addLabel('', function () {
      var wp = new T.Vector3(); bumper.getWorldPosition(wp); wp.y += 3.8; return wp;
    }, 'teal');

    var insetCanvas = ctx.useInset('三段平均速度对比', 'v后 > v全 > v前');
    insetCanvas.height = 174;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('先后选择“测全程”和“测前半程”并点击释放小车，观察三段平均速度柱状对比');

    function accel() {
      // 考虑轻度滚动阻力，使计时落在 1.5~3.5 s 方便观察
      return Math.max(0.25, 2.2 * Math.sin(S.slopeDeg * Math.PI / 180));
    }
    function targetDist() { return S.seg === 'full' ? 1.20 : 0.60; }

    function drawSpeedChart() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

      var vFull = measured.full ? (1.20 / measured.full) : 0;
      var vHalf = measured.half ? (0.60 / measured.half) : 0;
      var vBack = (measured.full && measured.half && measured.full > measured.half)
        ? (0.60 / (measured.full - measured.half)) : 0;

      var maxV = Math.max(0.8, vBack * 1.2, vFull * 1.2);
      var bars = [
        { label: 'v前半', val: vHalf, col: '#38bdf8' },
        { label: 'v全程', val: vFull, col: '#2563eb' },
        { label: 'v后半', val: vBack, col: '#ea7a12' }
      ];
      var bot = h - 30, top = 26, maxH = bot - top;
      bars.forEach(function (b, i) {
        var cx = w * (0.22 + i * 0.28);
        var bh = (b.val / maxV) * maxH;
        c.fillStyle = b.val > 0 ? b.col : '#e2e8f0';
        c.fillRect(cx - 18, bot - Math.max(4, bh), 36, Math.max(4, bh));
        c.fillStyle = '#0f172a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
        c.fillText(b.val > 0 ? b.val.toFixed(2) : '待测', cx, bot - Math.max(4, bh) - 6);
        c.fillStyle = '#475569';
        c.fillText(b.label, cx, bot + 14);
      });
      c.strokeStyle = '#94a3b8'; c.beginPath(); c.moveTo(14, bot); c.lineTo(w - 14, bot); c.stroke();
      c.fillStyle = '#64748b'; c.font = '10px sans-serif'; c.textAlign = 'center';
      c.fillText(vBack > 0 ? '✓ 加速运动：v后 > v全 > v前' : '分别测全程与前半程后自动算出 v后', w / 2, 14);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>斜面与分段控制</h5>' +
        '<div class="ctrl-row"><span>测量路段</span><div class="seg" id="as-seg"><button data-s="full">测全程 (1.20m)</button><button data-s="half">测前半程 (0.60m)</button></div></div>' +
        '<div class="ctrl-row"><span>斜面坡度</span><div class="seg" id="as-ang"><button data-a="11">小坡度 11° (推荐)</button><button data-a="24">大坡度 24°</button></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:8px;">' +
          '<button class="btn small primary" id="as-go" style="flex:1;">▶ 释放小车</button>' +
          '<button class="btn small" id="as-rst">↺ 放回起点</button>' +
        '</div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>计时与平均速度（v = s / t）</h5>' +
        '<div class="check-list" id="as-checks"></div>' +
        '<div class="result-box" id="as-res"></div>' +
        '<button class="btn primary block" id="as-rec" style="margin-top:8px;">📝 记录当前数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#as-seg button').forEach(function (b) {
      b.addEventListener('click', function () { S.seg = b.dataset.s; S.running = false; S.sNow = 0; S.tNow = 0; syncAll(); });
    });
    ctx.sideLabEl.querySelectorAll('#as-ang button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.slopeDeg = +b.dataset.a; S.running = false; S.sNow = 0; S.tNow = 0;
        measured.full = null; measured.half = null;
        syncAll();
      });
    });
    ctx.sideLabEl.querySelector('#as-go').addEventListener('click', function () {
      if (S.sNow >= targetDist() - 0.001) { S.sNow = 0; S.tNow = 0; }
      S.running = true;
      syncAll();
    });
    ctx.sideLabEl.querySelector('#as-rst').addEventListener('click', function () { S.running = false; S.sNow = 0; S.tNow = 0; syncAll(); });
    ctx.sideLabEl.querySelector('#as-rec').addEventListener('click', function () {
      if (S.tNow < 0.05) { ctx.toast('请先点击“释放小车”完成一次滑行计时'); return; }
      var s = targetDist();
      var v = s / S.tNow;
      records.push({ seg: S.seg === 'full' ? '全程' : '前半程', s: s.toFixed(2), t: S.tNow.toFixed(2), v: v.toFixed(2) });
      renderData();
      ctx.toast('已记录：' + records[records.length - 1].seg + ' v = ' + v.toFixed(2) + ' m/s');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.seg + '</td><td>' + r.s + '</td><td>' + r.t + '</td><td><b>' + r.v + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">暂无记录，释放小车撞击金属片后点击记录。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">平均速度实验记录表（m / s / m·s⁻¹）</strong>' +
          (records.length ? '<button class="btn small" id="as-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>路段</th><th>s</th><th>t</th><th>v</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#as-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var rad = S.slopeDeg * Math.PI / 180;
      rampPivot.rotation.z = -rad;
      blockSupport.scale.y = Math.max(0.6, (Math.sin(rad) * 40) / 5);

      var startX = -TRACK_LEN + 3.0;
      cart.position.set(startX + S.sNow * SCALE, 0.5, 0);
      bumper.position.set(startX + targetDist() * SCALE + 2.9, 2.2, 0);

      labCart.set('小车 s = ' + S.sNow.toFixed(2) + ' m');
      labStop.set(S.seg === 'full' ? '金属片 (1.20 m)' : '金属片 (中点 0.60 m)');

      var vCur = S.tNow > 0.05 ? (S.sNow / S.tNow) : 0;
      ctx.setReadouts([
        { label: '路程 s', value: S.sNow.toFixed(2) + ' m' },
        { label: '时间 t', value: S.tNow.toFixed(2) + ' s' },
        { label: '平均速度 v', value: vCur.toFixed(2) + ' m/s' }
      ]);

      ctx.sideLabEl.querySelectorAll('#as-seg button').forEach(function (b) { b.classList.toggle('active', b.dataset.s === S.seg); });
      ctx.sideLabEl.querySelectorAll('#as-ang button').forEach(function (b) { b.classList.toggle('active', +b.dataset.a === S.slopeDeg); });

      ctx.sideLabEl.querySelector('#as-checks').innerHTML =
        '<div class="check ' + (S.slopeDeg <= 15 ? 'ok' : 'bad') + '">' + (S.slopeDeg <= 15 ? '✓ 坡度较小，小车较慢，方便准确计时' : '⚠ 坡度过大！小车下滑太快，不易准确计时') + '</div>';

      var vFull = measured.full ? (1.20 / measured.full).toFixed(2) : '待测';
      var vHalf = measured.half ? (0.60 / measured.half).toFixed(2) : '待测';
      var vBack = (measured.full && measured.half) ? (0.60 / (measured.full - measured.half)).toFixed(2) : '待测';
      ctx.sideLabEl.querySelector('#as-res').innerHTML =
        '<div>v前 = <b>' + vHalf + '</b> · v全 = <b>' + vFull + '</b> · v后 = <b>' + vBack + ' m/s</b></div>';
      drawSpeedChart();
    }

    stage.onFrame(function (dt) {
      if (!S.running) return;
      S.tNow += dt;
      var s = 0.5 * accel() * S.tNow * S.tNow;
      var tgt = targetDist();
      if (s >= tgt) {
        S.sNow = tgt;
        S.tNow = Math.sqrt(2 * tgt / accel());
        S.running = false;
        measured[S.seg] = S.tNow;
        ctx.toast('撞击金属片！用时 t = ' + S.tNow.toFixed(2) + ' s，v = ' + (tgt / S.tNow).toFixed(2) + ' m/s');
      } else {
        S.sNow = s;
      }
      syncAll();
    });

    renderData();
    syncAll();

    return {
      reset: function () { S.slopeDeg = 11; S.seg = 'full'; S.running = false; S.sNow = 0; S.tNow = 0; measured.full = null; measured.half = null; syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
