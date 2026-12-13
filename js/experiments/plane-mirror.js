/* =========================================================
   3D 互动实验模块：#06 探究平面镜成像的特点（沪科版八年级 4.2）
   - 深空光学面包板 + 茶色薄玻璃板 + 可拖拽蜡烛 A、对称虚像 A' 与可拖拽蜡烛 B
   - 支持“放光屏检验虚像”与“模拟玻璃板倾斜（导致 B 无法与像重合）”两大中考考点
   ========================================================= */
PHYS.registerExperiment('plane-mirror', {
  questions: [
    { q: '为什么实验要用“透明薄玻璃板”代替不透明的平面镜？用较厚的玻璃板会出现什么问题？', a: '玻璃板既能反光成像又能透光看到玻璃板后的蜡烛 B，便于确定像的位置！用厚玻璃板会出现前后两个反射面成“重影”（两个像）。' },
    { q: '为什么需要准备两支“完全相同”的蜡烛 A 和 B？这里运用了什么物理方法？', a: '为了用蜡烛 B 去与蜡烛 A 的像重合，从而比较像与物的大小关系！这是典型的“等效替代法”。' },
    { q: '把点燃的蜡烛 A 向玻璃板移近（从 18 cm 移到 8 cm），像的大小变大了吗？像离玻璃板的距离怎么变？', a: '像的大小完全不变（永远与物等大）！像离玻璃板的距离也从 18 cm 缩小到 8 cm（像距等于物距）。人感觉“走近镜子像变大”只是视角变大的错觉。' },
    { q: '打开「放光屏检验虚像」，直接低头看光屏上有没有出现蜡烛 A 的像？这说明什么？', a: '光屏上完全没有像！说明平面镜所成的是正立、等大的虚像（不是由实际光线会聚而成）。' },
    { q: '【高频踩坑】打开「⚠️ 模拟玻璃板向后倾斜」，移动桌上的蜡烛 B，为什么无论怎么移都无法与像 A\' 重合？', a: '玻璃板倾斜后，根据对称性所成的像 A\' 会偏离水平桌面（悬在空中或沉在桌下），而蜡烛 B 只能在桌面上移动，所以无法重合！' },
    { q: '若把一张不透明的黑纸紧贴放在玻璃板背面（挡住蜡烛 B 那一侧），从蜡烛 A 一侧还能看到像吗？', a: '依然能清晰看到像！因为平面镜成像是光的反射现象，光线并没有穿过玻璃板，遮挡背面不影响反射成像。' }
  ],

  design: {
    hook: {
      title: '走近镜子时，镜子里的你真的变大了吗？',
      desc: '拖动蜡烛 A 从 22 cm 一路贴近到 6 cm，用等大的蜡烛 B 在背面重合对比，亲眼证实“像的大小一丝未变，变大的只是视角”！'
    },
    ladder: {
      title: '薄玻璃板定位 → 拖蜡烛 B 与像重合（证等大、等距）→ 放光屏证虚像 → 倾斜玻璃板破坑',
      desc: '直接拖动 3D 蜡烛 A 与 B，在对称重合瞬间触发绿色校验提示并自动记录 u、v 数据。'
    },
    pit: {
      title: '厚玻璃板重影、玻璃板未垂直无法重合、人近镜子像变大错觉',
      desc: '通过一键“模拟玻璃板倾斜 15°”让虚像直观翘离桌面，秒懂实验必须垂直放置玻璃板的原因。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['解释为何用薄玻璃板代替平面镜（便于确定像的位置）、用两支相同蜡烛（等效替代法）。'] },
      { stage: '拖拽重合探究', mins: 20, color: '#2563eb', items: ['把蜡烛 A 放在 10、16、22 cm 三处，分别拖动蜡烛 B 直到与半透明虚像 A\' 完全重合，记录每组 u、v。', '观察右上角俯视对称图，总结：等大、等距、连线垂直镜面。'] },
      { stage: '验虚像与倾斜反例', mins: 14, color: '#7c3aed', items: ['打开「放光屏检验虚像」，确认光屏承接不到像 → 虚像。', '打开「模拟玻璃板倾斜」，直观观察像 A\' 悬空脱离桌面，无法与 B 重合。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '人走近平面镜时，人在镜子中所成的像会变大。', why: '错！平面镜所成的像永远与物体等大，走近时感觉变大只是“视角”增大了。' },
    { wrong: '用一块黑纸板挡在玻璃板后面，镜子里的像就会消失。', why: '错！平面镜成像是前面入射光的反射形成的，挡住背面完全不影响看到像。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;

    var S = {
      u: 15,            // 蜡烛 A 距玻璃板距离 (cm, 5~24)
      bDist: 20,        // 蜡烛 B 距玻璃板距离 (cm, 5~24)
      showScreen: false,
      tilted: false
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 5.5, 0), distance: 58, theta: 0.56, phi: 1.15, minDist: 28, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(54, 30));

    // 中央厘米刻度尺（沿 X 轴：-24 ~ 0 ~ +24 cm，1 cm = 1 单位）
    var rulerTex = kit.makeCanvasTexture(1024, 96, function (c, w, h) {
      c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
      for (var cm = -25; cm <= 25; cm++) {
        var px = ((cm + 25) / 50) * w;
        var maj = cm % 5 === 0;
        c.strokeStyle = cm === 0 ? '#ef4444' : (maj ? '#0f172a' : '#64748b');
        c.lineWidth = cm === 0 ? 4 : (maj ? 2.5 : 1);
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, maj ? 40 : 22); c.stroke();
        if (maj) {
          c.fillStyle = cm === 0 ? '#ef4444' : '#0f172a';
          c.font = 'bold 26px sans-serif'; c.textAlign = 'center';
          c.fillText(String(Math.abs(cm)), px, 76);
        }
      }
    });
    var ruler = new T.Mesh(new T.PlaneGeometry(50, 4.4), new T.MeshBasicMaterial({ map: rulerTex }));
    ruler.rotation.x = -Math.PI / 2; ruler.position.y = 0.06; scene.add(ruler);

    // 茶色透明薄玻璃板（绕底部 X=0 轴可倾斜）
    var glassPivot = new T.Group();
    scene.add(glassPivot);
    var glassPane = new T.Mesh(
      new T.BoxGeometry(0.35, 14, 22),
      new T.MeshPhysicalMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.32, roughness: 0.06, metalness: 0.15, side: T.DoubleSide })
    );
    glassPane.position.y = 7.0; glassPivot.add(glassPane);
    var glassFrame = new T.Mesh(new T.BoxGeometry(0.6, 0.8, 22.4), new T.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 }));
    glassFrame.position.y = 0.4; glassPivot.add(glassFrame);

    function makeCandle(lit, ghost) {
      var g = new T.Group();
      var base = kit.cyl(1.4, 1.6, 0.7, 0xd4a448, { transparent: !!ghost, opacity: ghost ? 0.35 : 1, metalness: 0.6 }, 18);
      base.position.y = 0.35; g.add(base);
      var wax = kit.cyl(0.85, 0.85, 6.2, ghost ? 0x93c5fd : 0xfff7ed, { transparent: !!ghost, opacity: ghost ? 0.36 : 1 }, 18);
      wax.position.y = 3.8; g.add(wax);
      if (lit) {
        var fGeo = new T.SphereGeometry(0.6, 14, 14); fGeo.scale(0.8, 2.2, 0.8);
        var fl = new T.Mesh(fGeo, new T.MeshBasicMaterial({ color: ghost ? 0xfde047 : 0xff8c1a, transparent: true, opacity: ghost ? 0.48 : 0.94 }));
        fl.position.y = 8.1; g.add(fl);
        if (!ghost) {
          var pt = new T.PointLight(0xffae42, 1.2, 32); pt.position.y = 8.5; g.add(pt);
        }
      }
      return g;
    }

    var candleA = makeCandle(true, false);
    var candleB = makeCandle(false, false);
    var imageA  = makeCandle(true, true);
    scene.add(candleA, candleB, imageA);

    // 验虚像白色光屏
    var vScreen = kit.box(0.4, 11, 10, 0xf8fafc, { roughness: 0.75 });
    vScreen.position.y = 5.5;
    vScreen.visible = false;
    scene.add(vScreen);

    // 拖拽蜡烛 A 与 B
    stage.draggable(candleA, {
      planeNormal: new T.Vector3(0, 1, 0),
      onMove: function (p) { S.u = Math.max(5, Math.min(24, Math.round(-p.x * 2) / 2)); syncAll(); }
    });
    stage.draggable(candleB, {
      planeNormal: new T.Vector3(0, 1, 0),
      onMove: function (p) { S.bDist = Math.max(5, Math.min(24, Math.round(p.x * 2) / 2)); syncAll(); }
    });

    var labA  = stage.addLabel('', function () { return new T.Vector3(-S.u, 10.6, 0); }, 'orange');
    var labIm = stage.addLabel('', function () { return imageA.position.clone().add(new T.Vector3(0, 10.6, 0)); }, 'blue');
    var labB  = stage.addLabel('', function () { return new T.Vector3(S.bDist, 8.6, 2.5); }, 'teal');

    var insetCanvas = ctx.useInset('俯视对称关系图', 'u = v · 等大');
    insetCanvas.height = 166;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('左右拖动蜡烛 A 改变物距，再拖动蜡烛 B 与半透明虚像 A\' 重合！可测试“放光屏”与“倾斜玻璃板”');

    function isCoincide() { return !S.tilted && Math.abs(S.bDist - S.u) <= 0.45; }

    function drawTopView() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var mx = w / 2, cy = h * 0.52, sc = (w - 40) / 50;

      // 玻璃板线
      c.strokeStyle = '#38bdf8'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(mx, 20); c.lineTo(mx, h - 28); c.stroke();

      var ax = mx - S.u * sc, ix = mx + S.u * sc, bx = mx + S.bDist * sc;
      // 垂直虚连线 AA'
      c.strokeStyle = '#94a3b8'; c.lineWidth = 1.4; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(ax, cy); c.lineTo(ix, cy); c.stroke();
      c.setLineDash([]);

      // 蜡烛 A
      c.fillStyle = '#ea7a12'; c.beginPath(); c.arc(ax, cy, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1e293b'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
      c.fillText('A', ax, cy - 11);
      // 虚像 A'
      c.strokeStyle = '#2563eb'; c.lineWidth = 2; c.setLineDash([2, 2]);
      c.beginPath(); c.arc(ix, cy, 7.5, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#2563eb'; c.fillText("A'", ix, cy - 12);
      // 蜡烛 B
      c.fillStyle = '#0d9488'; c.beginPath(); c.arc(bx, cy + (isCoincide() ? 0 : 12), 5.5, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0d9488'; c.fillText('B', bx, cy + (isCoincide() ? 20 : 28));

      c.fillStyle = isCoincide() ? '#0d9488' : '#475569';
      c.font = 'bold 11.5px sans-serif';
      c.fillText(S.tilted ? '玻璃板倾斜 → 像偏离桌面' : (isCoincide() ? '✓ 完全重合：u = v = ' + S.u.toFixed(1) + ' cm' : 'u=' + S.u.toFixed(1) + 'cm  B=' + S.bDist.toFixed(1) + 'cm'), w / 2, h - 8);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>器材位置与考点演练</h5>' +
        '<div class="ctrl-row"><span>蜡烛 A</span><div class="slider-wrap"><input id="pm-u" type="range" min="5" max="24" step="0.5"><output id="pm-uo"></output></div></div>' +
        '<div class="ctrl-row"><span>蜡烛 B</span><div class="slider-wrap"><input id="pm-b" type="range" min="5" max="24" step="0.5"><output id="pm-bo"></output></div></div>' +
        '<button class="btn small block" id="pm-snap" style="margin:6px 0;">🎯 一键移 B 与像重合</button>' +
        '<label class="toggle"><span>🪧 在像的位置放光屏（检验虚像）</span><input type="checkbox" id="pm-scr"></label>' +
        '<label class="toggle"><span>⚠️ 模拟玻璃板向后倾斜（踩坑）</span><input type="checkbox" id="pm-tilt"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>重合检测与记录</h5>' +
        '<div class="check-list" id="pm-checks"></div>' +
        '<div class="result-box" id="pm-res"></div>' +
        '<button class="btn primary block" id="pm-rec" style="margin-top:8px;">📝 记录这组物距/像距</button>' +
      '</div>';

    var slU = ctx.sideLabEl.querySelector('#pm-u');
    var slB = ctx.sideLabEl.querySelector('#pm-b');
    slU.addEventListener('input', function () { S.u = +slU.value; syncAll(); });
    slB.addEventListener('input', function () { S.bDist = +slB.value; syncAll(); });
    ctx.sideLabEl.querySelector('#pm-snap').addEventListener('click', function () {
      if (S.tilted) { ctx.toast('玻璃板倾斜时像已悬离桌面，桌面上的蜡烛 B 无法与像重合！'); return; }
      S.bDist = S.u; syncAll();
    });
    ctx.sideLabEl.querySelector('#pm-scr').addEventListener('change', function (e) { S.showScreen = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#pm-tilt').addEventListener('change', function (e) { S.tilted = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#pm-rec').addEventListener('click', function () {
      if (!isCoincide()) { ctx.toast('请先移动蜡烛 B 与虚像 A\' 完全重合再记录！'); return; }
      records.push({ u: S.u.toFixed(1), v: S.bDist.toFixed(1), size: '等大' });
      renderData();
      ctx.toast('已记录：u = ' + S.u.toFixed(1) + ' cm，v = ' + S.bDist.toFixed(1) + ' cm');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.u + '</td><td><b>' + r.v + '</b></td><td>' + r.size + '</td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">把蜡烛 A 放到不同距离，拖动 B 与像重合后记录。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">平面镜成像记录表（cm）</strong>' +
          (records.length ? '<button class="btn small" id="pm-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>物距 u</th><th>像距 v</th><th>像物大小</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#pm-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      candleA.position.set(-S.u, 0, 0);
      candleB.position.set(S.bDist, 0, 0);
      candleB.visible = !S.showScreen;
      vScreen.visible = S.showScreen;
      vScreen.position.x = S.u;

      if (S.tilted) {
        glassPivot.rotation.z = -0.26; // 向后（右侧）倾斜 15°
        // 对称虚像明显翘起悬空，远离桌面！
        imageA.position.set(S.u * Math.cos(0.52), S.u * Math.sin(0.52), 0);
        imageA.rotation.z = -0.52;
      } else {
        glassPivot.rotation.z = 0;
        imageA.position.set(S.u, 0, 0);
        imageA.rotation.z = 0;
      }

      labA.set('蜡烛 A (u=' + S.u.toFixed(1) + 'cm)');
      labIm.set(S.tilted ? '虚像 A\'（悬空偏移！）' : '虚像 A\' (v=' + S.u.toFixed(1) + 'cm)');
      labB.set(S.showScreen ? '光屏（无像！）' : '蜡烛 B (' + S.bDist.toFixed(1) + 'cm)');

      ctx.setReadouts([
        { label: '物距 u', value: S.u.toFixed(1) + ' cm' },
        { label: '像距 v', value: S.u.toFixed(1) + ' cm' },
        { label: '状态', value: S.tilted ? '倾斜无法重合' : (isCoincide() ? '✓ 完全重合' : '未重合') }
      ]);

      slU.value = S.u; ctx.sideLabEl.querySelector('#pm-uo').textContent = S.u.toFixed(1) + ' cm';
      slB.value = S.bDist; ctx.sideLabEl.querySelector('#pm-bo').textContent = S.bDist.toFixed(1) + ' cm';

      var checks = [];
      if (S.tilted) checks.push('<div class="check bad">✗ 玻璃板向后倾斜：像偏离桌面，桌上蜡烛 B 永远无法重合！</div>');
      else if (isCoincide()) checks.push('<div class="check ok">✓ 蜡烛 B 与虚像 A\' 完全重合 → 像物等大、像距等于物距！</div>');
      else checks.push('<div class="check info">↔ 请拖动蜡烛 B 使其与半透明虚像 A\' 重合</div>');
      if (S.showScreen) checks.push('<div class="check ok">🪧 光屏上没有任何像 → 证明平面镜成正立、等大的虚像！</div>');
      ctx.sideLabEl.querySelector('#pm-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#pm-res').innerHTML =
        '<div>规律：<b>像与物等大 · u = v = ' + S.u.toFixed(1) + ' cm · 正立虚像</b></div>';
      drawTopView();
    }

    renderData();
    syncAll();

    return {
      reset: function () {
        S.u = 15; S.bDist = 20; S.showScreen = false; S.tilted = false;
        ctx.sideLabEl.querySelector('#pm-scr').checked = false;
        ctx.sideLabEl.querySelector('#pm-tilt').checked = false;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
