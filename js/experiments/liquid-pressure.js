/* =========================================================
   3D 互动实验模块：#12 探究液体压强与哪些因素有关（沪科版八年级 8.2）
   - 3D 透明水槽 + 可上下拖拽的橡皮膜探头 + 4 方向旋转 + 3D U 形管压强计
   - 右上角 U 形管液面高度差 Δh 放大窗 + p = ρgh 实时计算
   ========================================================= */
PHYS.registerExperiment('liquid-pressure', {
  questions: [
    { q: '实验前轻压压强计的橡皮膜，如果 U 形管两侧液面几乎不动，说明装置出了什么问题？怎么检查？', a: '说明橡皮管漏气或接口松动！必须重新套紧橡皮管或检查橡皮膜是否破损，确保气密性良好。' },
    { q: '本实验用“U 形管两侧液面高度差 Δh”来反映液体内部压强的大小，这运用了什么物理研究方法？', a: '转换法！（把肉眼看不见的液体内部压强转换为清晰可见的 U 形管液面高度差 Δh。）' },
    { q: '把探头浸在清水中，从深度 5 cm 逐步下移到 10 cm、15 cm、20 cm，U 形管高度差怎样变化？说明什么？', a: '深度越深，U 形管液面高度差 Δh 越大，说明同种液体内部压强随深度的增加而增大。' },
    { q: '保持探头在 12 cm 深度不动，依次将橡皮膜转向“朝下、朝上、朝左、朝右”，U 形管液面高度差变化吗？', a: '完全不变！说明同种液体在同一深度处，向各个方向的压强都相等。' },
    { q: '保持深度 12 cm 不变，把液体从“清水”依次换成“酒精”和“盐水”，高度差怎样变化？说明什么？', a: '酒精中 Δh 变小，盐水中 Δh 变大。说明在深度相同时，液体密度越大，液体压强越大（p = ρgh）。' },
    { q: '【高频踩坑】水坝为什么总是修成“上窄下宽”？公式 p = ρgh 里的 h 是离水底的高度还是离水面的竖直深度？', a: '液体压强随深度增加而增大，水底压强最大所以坝底必须修宽厚。h 永远指该点到自由液面的竖直距离（深度），不是离容器底的高度！' }
  ],

  design: {
    hook: {
      title: '同一深度把探头转 360°，压强会变吗？',
      desc: '先把探头停在 12 cm 深处，问学生：“把橡皮膜从朝上转成朝下，水压在上面会不会比下面顶上来更大？”当堂连点四个方向按钮，U 形管纹丝不动，惊艳全场。'
    },
    ladder: {
      title: '同液变深度 → 同深变方向 → 同深换液体（水/盐水/酒精）',
      desc: '直接上下拖动 3D 探头改变深度 h，控制变量依次验证深度、方向、液体密度三个因素，并由数据表推导 p = ρgh。'
    },
    pit: {
      title: '压强计不是连通器！深度 h 是到液面的竖直距离',
      desc: '重点澄清两个高频考点：① 压强计左端封闭，不是连通器；② 深度 h 是到自由液面的距离，与容器形状、液体总重力无关。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['展示深海潜水服与三峡大坝截面图，引出液体内部压强的探究。', '介绍 U 形管压强计与转换法。'] },
      { stage: '控制变量探究', mins: 25, color: '#2563eb', items: ['拖动 3D 探头在清水中分别测 5、10、15、20 cm 深度并记录。', '固定 12 cm 深度，依次点「朝下 / 朝上 / 朝左 / 朝右」验证同深各向压强相等。', '固定 12 cm 深度，切换「清水 / 盐水 / 酒精」验证与液体密度有关。'] },
      { stage: '公式归纳与排坑', mins: 10, color: '#7c3aed', items: ['写出 p = ρgh，强调 h 是到液面的深度，与容器底面积、液体多少无关。'] },
      { stage: '随堂测验', mins: 5, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: 'U 形管压强计是利用连通器原理工作的。', why: '错！U 形管一端与橡皮膜封闭相连，不是“上端都开口”，因此不是连通器。' },
    { wrong: '容器越粗、装的水越多，同样深度处的液体压强就越大。', why: '错！液体压强 p = ρgh 只与液体密度 ρ 和深度 h 有关，与容器形状、粗细及液体总量无关。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var S = {
      liquid: 'water',  // 'water' | 'salt' | 'alcohol'
      depth: 10,        // 0 ~ 20 cm
      dir: 'down'       // 'down' | 'up' | 'left' | 'right'
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 14.5, 0), distance: 68, theta: 0.14, phi: 1.24, minDist: 34, maxDist: 115
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(54, 30));

    // 左侧：透明玻璃水槽（液面高度 y = 20，底部 y = 0.6，1 单位 ≈ 1 cm）
    var tankW = 18, tankH = 23, tankD = 14;
    var tankGroup = new T.Group();
    tankGroup.position.set(-10, 0, 0);
    var glassMat = new T.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.22, side: T.DoubleSide, depthWrite: false });
    var tWall = new T.Mesh(new T.BoxGeometry(tankW, tankH, tankD), glassMat);
    tWall.position.y = tankH / 2 + 0.2;
    tankGroup.add(tWall);

    var liqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.36, depthWrite: false });
    var liqBox = new T.Mesh(new T.BoxGeometry(tankW - 0.5, 20.5, tankD - 0.5), liqMat);
    liqBox.position.y = 10.6;
    tankGroup.add(liqBox);
    var surfMesh = new T.Mesh(
      new T.PlaneGeometry(tankW - 0.5, tankD - 0.5),
      new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, side: T.DoubleSide })
    );
    surfMesh.rotation.x = -Math.PI / 2;
    surfMesh.position.y = 20.85;
    tankGroup.add(surfMesh);
    scene.add(tankGroup);

    // 可上下拖拽的 3D 压强探头
    var probeGroup = new T.Group();
    probeGroup.position.set(-10, 10.8, 0);
    var rod = kit.cyl(0.28, 0.28, 22, 0x64748b, { metalness: 0.65 }, 12);
    rod.position.y = 11;
    probeGroup.add(rod);

    var headPivot = new T.Group();
    var cup = kit.cyl(1.9, 1.9, 1.1, 0x94a3b8, { metalness: 0.6, roughness: 0.3 }, 24);
    headPivot.add(cup);
    var membrane = kit.cyl(1.75, 1.75, 0.2, 0xef4444, { roughness: 0.65 }, 24);
    membrane.position.y = -0.56;
    headPivot.add(membrane);
    probeGroup.add(headPivot);
    scene.add(probeGroup);

    // 右侧：3D U 形管压强计底座与红液柱
    var uGroup = new T.Group();
    uGroup.position.set(14, 0, 0);
    var uBase = kit.box(11, 1.2, 7, 0x334155, { roughness: 0.6 });
    uBase.position.y = 0.6; uGroup.add(uBase);
    var uBoard = kit.box(9.4, 22, 0.8, 0xf8fafc, { roughness: 0.5 });
    uBoard.position.set(0, 12.2, -0.8); uGroup.add(uBoard);

    var colL = kit.cyl(0.42, 0.42, 1, 0xef4444, { roughness: 0.3 }, 14);
    var colR = kit.cyl(0.42, 0.42, 1, 0xef4444, { roughness: 0.3 }, 14);
    var colBot = kit.box(4.6, 0.85, 0.85, 0xef4444, { roughness: 0.3 });
    colBot.position.set(0, 2.2, 0);
    uGroup.add(colL, colR, colBot);
    scene.add(uGroup);

    // 连接探头与 U 形管的软管
    var hoseMesh = null;
    function updateHose() {
      if (hoseMesh) { scene.remove(hoseMesh); hoseMesh.geometry.dispose(); }
      var topProbe = new T.Vector3(-10, probeGroup.position.y + 21.5, 0);
      var curve = new T.CatmullRomCurve3([
        topProbe,
        new T.Vector3(-2, Math.max(28, topProbe.y + 3), 0),
        new T.Vector3(8, 25, 0),
        new T.Vector3(11.7, 22, 0)
      ]);
      hoseMesh = new T.Mesh(new T.TubeGeometry(curve, 24, 0.24, 8, false), new T.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
      scene.add(hoseMesh);
    }

    // 3D 拖拽探头上下移动
    stage.draggable(probeGroup, {
      planeNormal: new T.Vector3(0, 0, 1),
      onMove: function (p) {
        var d = Math.max(0, Math.min(20, Math.round((20.85 - p.y) * 2) / 2));
        S.depth = d;
        syncAll();
      }
    });

    var labProbe = stage.addLabel('', function () { return new T.Vector3(-10, probeGroup.position.y - 2.6, 4.5); }, 'orange');
    var labTank  = stage.addLabel('', function () { return new T.Vector3(-10, 24.0, 0); }, 'blue');
    var labU     = stage.addLabel('', function () { return new T.Vector3(14, 1.0, 5.2); }, 'teal');

    var insetCanvas = ctx.useInset('U 形管液面高度差放大', '');
    insetCanvas.height = 186;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('直接上下拖动水槽中的 3D 探头改变深度 h；点击方向按钮验证同深度各向压强相等');

    function calc() {
      var liq = mk.LIQUIDS[S.liquid];
      var g = 9.8;
      var pPa = liq.rho * 1000 * g * (S.depth / 100); // Pa
      var deltaCm = S.depth * liq.rho;                // U 形管液面高度差（红水密度 1.0 g/cm³）
      return { liq: liq, pPa: pPa, deltaCm: deltaCm };
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>控制变量调节</h5>' +
        '<div class="ctrl-row"><span>液体种类</span><div class="seg" id="lp-liq"><button data-l="water">清水 (1.0)</button><button data-l="salt">盐水 (1.2)</button><button data-l="alcohol">酒精 (0.8)</button></div></div>' +
        '<div class="ctrl-row"><span>深度 h</span><div class="slider-wrap"><input id="lp-h" type="range" min="0" max="20" step="0.5"><output id="lp-h-out"></output></div></div>' +
        '<div class="ctrl-row"><span>探头朝向</span><div class="seg" id="lp-dir"><button data-d="down">朝下</button><button data-d="up">朝上</button><button data-d="left">朝左</button><button data-d="right">朝右</button></div></div>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>压强读数与公式</h5>' +
        '<div class="check-list" id="lp-checks"></div>' +
        '<div class="result-box" id="lp-res"></div>' +
        '<button class="btn primary block" id="lp-rec" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#lp-liq button').forEach(function (b) { b.addEventListener('click', function () { S.liquid = b.dataset.l; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#lp-dir button').forEach(function (b) { b.addEventListener('click', function () { S.dir = b.dataset.d; syncAll(); }); });
    var slH = ctx.sideLabEl.querySelector('#lp-h');
    slH.addEventListener('input', function () { S.depth = +slH.value; syncAll(); });

    var dirNames = { down: '朝下', up: '朝上', left: '朝左', right: '朝右' };
    ctx.sideLabEl.querySelector('#lp-rec').addEventListener('click', function () {
      var p = calc();
      records.push({ liq: p.liq.name, h: S.depth.toFixed(1), dir: dirNames[S.dir], dh: p.deltaCm.toFixed(1), pa: Math.round(p.pPa) });
      renderData();
      ctx.toast('已记录：' + p.liq.name + ' h=' + S.depth.toFixed(1) + 'cm → Δh=' + p.deltaCm.toFixed(1) + 'cm');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.liq + '</td><td>' + r.h + '</td><td>' + r.dir + '</td><td><b>' + r.dh + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">记录不同深度、方向、液体下的数据，对比归纳规律。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">液体压强实验记录表（单位：cm）</strong>' +
          (records.length ? '<button class="btn small" id="lp-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>液体</th><th>深度 h</th><th>朝向</th><th>Δh</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#lp-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var curDh = 10;
    function syncAll() {
      var p = calc();
      liqMat.color.setHex(p.liq.color);
      liqMat.opacity = p.liq.opacity;
      surfMesh.material.color.setHex(p.liq.color);

      probeGroup.position.y = 20.85 - S.depth;
      if (S.dir === 'down')  headPivot.rotation.set(0, 0, 0);
      if (S.dir === 'up')    headPivot.rotation.set(0, 0, Math.PI);
      if (S.dir === 'left')  headPivot.rotation.set(0, 0, -Math.PI / 2);
      if (S.dir === 'right') headPivot.rotation.set(0, 0, Math.PI / 2);
      updateHose();

      labProbe.set('深度 h = ' + S.depth.toFixed(1) + ' cm (' + dirNames[S.dir] + ')');
      labTank.set(p.liq.name + ' (ρ=' + p.liq.rho.toFixed(1) + ' g/cm³)');
      labU.set('U 形管 Δh = ' + p.deltaCm.toFixed(1) + ' cm');

      ctx.setReadouts([
        { label: '深度 h', value: S.depth.toFixed(1) + ' cm' },
        { label: '高度差 Δh', value: p.deltaCm.toFixed(1) + ' cm' },
        { label: '压强 p', value: Math.round(p.pPa) + ' Pa' }
      ]);

      ctx.sideLabEl.querySelectorAll('#lp-liq button').forEach(function (b) { b.classList.toggle('active', b.dataset.l === S.liquid); });
      ctx.sideLabEl.querySelectorAll('#lp-dir button').forEach(function (b) { b.classList.toggle('active', b.dataset.d === S.dir); });
      slH.value = S.depth;
      ctx.sideLabEl.querySelector('#lp-h-out').textContent = S.depth.toFixed(1) + ' cm';

      ctx.sideLabEl.querySelector('#lp-checks').innerHTML =
        '<div class="check ok">✓ 转换法：液面高度差 Δh 越大，液体压强越大</div>' +
        '<div class="check info">当前方向：' + dirNames[S.dir] + '（改变方向，同深度 Δh 不变）</div>';
      ctx.sideLabEl.querySelector('#lp-res').innerHTML =
        '<div>p = ρgh = <b>' + Math.round(p.pPa) + ' Pa</b></div>' +
        '<div>U 形管高度差 Δh = <b>' + p.deltaCm.toFixed(1) + ' cm</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      curDh += (p.deltaCm - curDh) * Math.min(1, dt * 10);
      var hL = Math.max(1.2, 10.5 - curDh * 0.34);
      var hR = Math.min(19.5, 10.5 + curDh * 0.34);
      colL.scale.set(1, hL, 1); colL.position.set(-2.3, 2.2 + hL / 2, 0);
      colR.scale.set(1, hR, 1); colR.position.set(2.3, 2.2 + hR / 2, 0);
      mk.drawUTubeInset(insetCtx, insetCanvas.width, insetCanvas.height, curDh, p.liq.name);
    });

    renderData();
    syncAll();

    return {
      reset: function () { S.liquid = 'water'; S.depth = 10; S.dir = 'down'; syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
