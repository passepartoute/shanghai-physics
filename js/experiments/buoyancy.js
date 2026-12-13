/* =========================================================
   3D 互动实验模块：#13 探究浮力大小与哪些因素有关（沪科版八年级 9.1–9.2）
   三大 3D 互动场景一键切换：
   1. 实验台（称重法 F浮 = G - F拉，可直接上下拖拽金属块，换清水/盐水/酒精）
   2. 生活情境：轮船装货（装卸集装箱，实时看吃水深度、排开水量、F浮=G 与超载下沉）
   3. 生活情境：潜水艇（控制压载水舱注水/排水，看“浮力不变、靠改变自重实现浮沉”）
   ========================================================= */
PHYS.registerExperiment('buoyancy', {
  questions: [
    { q: '实验台用“称重法”测浮力的公式是什么？金属块在空气中重 4.0 N，完全浸没在清水中测力计示数为 3.0 N，浮力多大？', a: '公式 F浮 = G − F拉。所以 F浮 = 4.0 N − 3.0 N = 1.0 N。' },
    { q: '慢慢向下拖动金属块，在它“刚接触水面 → 一半浸入 → 刚好完全浸没”的过程中，测力计示数和浮力怎样变化？', a: '随着浸入液体中的体积 V排 增大，测力计示数逐渐变小，说明浮力 F浮 逐渐增大。' },
    { q: '【最高频踩坑】金属块完全浸没后再继续向下拖到更深处（未碰杯底），猜猜浮力会继续变大吗？动手验证！', a: '完全不变！物体浸没后，排开液体的体积 V排 不再变化，浮力大小与浸没深度无关！' },
    { q: '保持金属块完全浸没，把烧杯里的“清水”分别换成“盐水”和“酒精”，浮力还一样吗？说明什么？', a: '不一样！盐水中浮力变大（1.2 N），酒精中浮力变小（0.8 N）。说明 V排 相同时，液体密度越大，浮力越大（F浮 = ρ液 g V排）。' },
    { q: '切换到【🚢 轮船装货】，每多装一箱 40 吨货物，轮船吃水深度变深了，浮力怎么变？排开水的质量怎么变？', a: '轮船始终漂浮，F浮 = G总！每多装 40 吨货，重力增加 40 吨对应重，浮力也同步增大，排开的水恰好也多 40 吨，因此吃水变深。' },
    { q: '切换到【⚓ 潜水艇】，潜水艇完全浸没在海水中靠什么实现上浮和下潜？浸没过程中它受到的浮力变不变？', a: '浸没后排开海水的体积 V排 不变，所以浮力 F浮 恒定不变！潜水艇是通过向水舱注水或排水来改变自身重力 G 实现浮沉的。' }
  ],

  design: {
    hook: {
      title: '几万吨钢铁巨轮为什么能浮在海面？装货后浮力变不变？',
      desc: '直接切到「🚢 轮船装货」情境连点几下“装一箱货”，看轮船吃水加深、F浮与G箭头同步增长，再用「实验台」做严格的称重法控制变量探究。'
    },
    ladder: {
      title: '称重法测浮力 → 变 V排 → 浸没变深度 → 换液体密度 → 迁移轮船与潜艇',
      desc: '先在 3D 实验台亲手拖动金属块跨越水面并深入杯底，把数据记成表得出 F浮 = ρ液 g V排，再无缝切进轮船和潜水艇情境讲透浮沉条件。'
    },
    pit: {
      title: '“越深浮力越大”和“漂浮时浮力大于重力”两大顽固误区',
      desc: '用实验台浸没后继续下拖打破“越深浮力越大”；用轮船装货的 F浮 与 G 实时等长矢量打破“漂浮说明 F浮 > G”。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['先演示「🚢 轮船装货」：钢铁密度比水大得多，轮船为什么能漂着？装货会怎样？'] },
      { stage: '实验台称重法探究', mins: 20, color: '#2563eb', items: ['拖动 3D 金属块分别停在空气中、浸入 1/2、刚好浸没、深水处，记录每组 F拉 与 F浮 = G − F拉。', '浸没后换用清水、盐水、酒精，总结阿基米德原理 F浮 = ρ液 g V排。'] },
      { stage: '生活情境迁移', mins: 14, color: '#7c3aed', items: ['切到「🚢 轮船装货」体验漂浮（F浮 = G）直到装超载下沉（G > F浮max）。', '切到「⚓ 潜水艇」对比“改变 G 实现浮沉”与轮船“靠空心增大 V排”的不同原理。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '物体浸在液体中越深，受到的浮力就越大。', why: '只看表面现象！未完全浸没前变深确实使 V排 增大从而浮力增大；一旦完全浸没，V排 不再变化，浮力与深度无关！' },
    { wrong: '轮船漂浮在水面上，说明轮船受到的浮力大于重力。', why: '错！漂浮是静止平衡状态，二力平衡必然满足 F浮 = G；只有上浮过程中才 F浮 > G。' },
    { wrong: '潜水艇下潜是因为浸入水中浮力变小了。', why: '浸没后 V排 不变、浮力不变；潜水艇是通过水舱注水增大自身重力 G，使 G > F浮 才下潜的。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var S = {
      scene: 'lab',     // 'lab' | 'ship' | 'sub'
      // 实验台状态
      depthRatio: 0.5,  // 0(空气中) ~ 1(刚好浸没) ~ 1.75(深水区)
      liquid: 'water',  // 'water' | 'salt' | 'alcohol'
      showArrows: true,
      // 轮船状态
      boxes: 1,         // 0 ~ 12 箱（每箱 40 吨，空船 180 吨，满载 10 箱 = 580 吨）
      // 潜水艇状态
      ballast: 50       // 0 ~ 100% 注水量（50% 时悬浮）
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 19.0, 0), distance: 78, theta: 0.16, phi: 1.24, minDist: 30, maxDist: 125
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    // ==================== 场景 1：实验台（称重法） ====================
    var labGroup = new T.Group();
    scene.add(labGroup);
    labGroup.add(mk.makeTable(48, 28));

    var stand = mk.makeStand(42);
    stand.position.set(-4, 0, 0);
    labGroup.add(stand);

    var beaker = mk.makeBeaker(6.4, 15.0);
    beaker.group.position.set(2, 0, 0);
    labGroup.add(beaker.group);

    // 弹簧测力计 + 可上下拖拽的 4 段彩色金属块（总高 6.4 单位，带顶部吊环紧扣挂钩）
    var labRig = new T.Group();
    labGroup.add(labRig);
    var labScale = mk.makeSpringScale();
    labScale.group.position.set(2, 26.5, 0);
    labRig.add(labScale.group);

    var blockGroup = new T.Group();
    var ringColors = [0x475569, 0x64748b, 0x475569, 0x64748b];
    for (var i = 0; i < 4; i++) {
      var seg = kit.cyl(2.1, 2.1, 1.55, ringColors[i], { metalness: 0.6, roughness: 0.35 }, 24);
      seg.position.y = -0.8 - i * 1.6;
      blockGroup.add(seg);
    }
    // 金属块顶部提环（直接扣在测力计挂钩底端）
    var blockLoop = new T.Mesh(
      new T.TorusGeometry(0.55, 0.14, 10, 18),
      new T.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.25 })
    );
    blockLoop.position.y = 0.35;
    blockGroup.add(blockLoop);
    labRig.add(blockGroup);

    var labArrG = mk.makeForceArrow(0xea7a12);
    var labArrF = mk.makeForceArrow(0x0d9488);
    labGroup.add(labArrG.group, labArrF.group);

    // 拖拽金属块改变浸入深度（水深 9.4，空气中底部明显高于水面！）
    stage.draggable(blockGroup, {
      enabled: function () { return S.scene === 'lab'; },
      planeNormal: new T.Vector3(0, 0, 1),
      onMove: function (p) {
        // topY = 18.6 时 depthRatio=0 (空气中, 底部 y=12.2 > 水面 9.8);
        // topY = 10.6 时刚好浸没 (depthRatio=1.0); topY = 6.9 时深水 (1.5)
        var r = (18.6 - p.y) / 8.0;
        S.depthRatio = Math.max(0, Math.min(1.5, Math.round(r * 20) / 20));
        syncAll();
      }
    });

    // ==================== 场景 2：轮船装货 ====================
    var shipGroup = new T.Group();
    shipGroup.visible = false;
    scene.add(shipGroup);

    // 透明海景水槽
    var seaW = 42, seaH = 20, seaD = 18;
    var seaGlass = new T.Mesh(
      new T.BoxGeometry(seaW, seaH, seaD),
      new T.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false })
    );
    seaGlass.position.y = seaH / 2;
    shipGroup.add(seaGlass);
    var seaWater = new T.Mesh(
      new T.BoxGeometry(seaW - 0.4, 14, seaD - 0.4),
      new T.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.36, depthWrite: false })
    );
    seaWater.position.y = 7.0;
    shipGroup.add(seaWater);
    var seaSurf = new T.Mesh(
      new T.PlaneGeometry(seaW - 0.4, seaD - 0.4),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: T.DoubleSide })
    );
    seaSurf.rotation.x = -Math.PI / 2; seaSurf.position.y = 14.02;
    shipGroup.add(seaSurf);

    // 3D 货轮模型
    var hullGroup = new T.Group();
    shipGroup.add(hullGroup);
    var hullBot = kit.box(22, 2.2, 8.2, 0xdc2626, { roughness: 0.5 }); // 红色吃水线以下船底
    hullBot.position.y = 1.1; hullGroup.add(hullBot);
    var hullTop = kit.box(23.6, 2.4, 8.6, 0x1e3a8a, { roughness: 0.45 }); // 深蓝干舷
    hullTop.position.y = 3.4; hullGroup.add(hullTop);
    var deck = kit.box(23.8, 0.35, 8.8, 0x94a3b8, { roughness: 0.6 });
    deck.position.y = 4.75; hullGroup.add(deck);
    var bridge = kit.box(4.2, 4.6, 6.8, 0xf8fafc, { roughness: 0.4 }); // 舰桥
    bridge.position.set(8.6, 7.2, 0); hullGroup.add(bridge);
    var funnel = kit.cyl(0.85, 1.0, 2.6, 0xea7a12, { roughness: 0.5 }, 16);
    funnel.position.set(9.2, 10.6, 0); hullGroup.add(funnel);

    // 12 个彩色集装箱
    var boxColors = [0xef4444, 0x2563eb, 0x10b981, 0xf59e0b, 0x8b5cf6, 0x06b6d4];
    var containerMeshes = [];
    for (var bi = 0; bi < 12; bi++) {
      var col = bi % 3;
      var layer = Math.floor(bi / 6);
      var row = Math.floor((bi % 6) / 3);
      var cm = kit.box(4.6, 2.0, 3.2, boxColors[bi % boxColors.length], { roughness: 0.5 });
      cm.position.set(-7.6 + col * 5.0, 5.95 + layer * 2.15, row === 0 ? -1.85 : 1.85);
      hullGroup.add(cm);
      containerMeshes.push(cm);
    }

    var shipArrF = mk.makeForceArrow(0x0d9488);
    var shipArrG = mk.makeForceArrow(0xea7a12);
    shipGroup.add(shipArrF.group, shipArrG.group);

    // ==================== 场景 3：潜水艇 ====================
    var subGroup = new T.Group();
    subGroup.visible = false;
    scene.add(subGroup);

    var subGlass = new T.Mesh(
      new T.BoxGeometry(40, 22, 16),
      new T.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false })
    );
    subGlass.position.y = 11; subGroup.add(subGlass);
    var subWater = new T.Mesh(
      new T.BoxGeometry(39.6, 18.5, 15.6),
      new T.MeshStandardMaterial({ color: 0x0369a1, transparent: true, opacity: 0.34, depthWrite: false })
    );
    subWater.position.y = 9.25; subGroup.add(subWater);

    var subCraft = new T.Group();
    subGroup.add(subCraft);
    var subBody = new T.Mesh(
      new T.CylinderGeometry(2.6, 2.6, 14, 24),
      new T.MeshStandardMaterial({ color: 0x334155, transparent: true, opacity: 0.65, roughness: 0.35 })
    );
    subBody.rotation.z = Math.PI / 2;
    subCraft.add(subBody);
    var subNose = new T.Mesh(new T.SphereGeometry(2.6, 20, 16), new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
    subNose.position.x = -7; subCraft.add(subNose);
    var subTail = new T.Mesh(new T.ConeGeometry(2.6, 4.5, 20), new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }));
    subTail.rotation.z = -Math.PI / 2; subTail.position.x = 9.2; subCraft.add(subTail);
    var conning = kit.box(3.4, 3.0, 1.8, 0xf59e0b, { roughness: 0.4 });
    conning.position.set(-2.5, 3.6, 0); subCraft.add(conning);
    // 内部可视压载水舱
    var ballastWater = new T.Mesh(
      new T.BoxGeometry(10, 3.6, 3.6),
      new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 })
    );
    subCraft.add(ballastWater);

    var subArrF = mk.makeForceArrow(0x0d9488);
    var subArrG = mk.makeForceArrow(0xea7a12);
    subGroup.add(subArrF.group, subArrG.group);

    // 3D 标签（错开测力计表盘与金属块本体，不遮挡刻度）
    var labMain = stage.addLabel('', function () {
      if (S.scene === 'lab') return new T.Vector3(10.5, 9.5, 0);
      if (S.scene === 'ship') return new T.Vector3(-12, curShipY + 7.5, 0);
      return new T.Vector3(-10, curSubY + 5.0, 0);
    }, 'teal');
    var labSec = stage.addLabel('', function () {
      if (S.scene === 'lab') return new T.Vector3(9.8, labScale.group.position.y + 3.5, 0);
      if (S.scene === 'ship') return new T.Vector3(12, curShipY + 2.0, 0);
      return new T.Vector3(11, curSubY + 2.0, 0);
    }, 'orange');

    var insetCanvas = ctx.useInset('测力计读数放大', '0~5 N');
    insetCanvas.height = 190;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="buo-scene">' +
        '<button class="active" data-s="lab">🔬 实验台（称重法）</button>' +
        '<button data-s="ship">🚢 轮船装货</button>' +
        '<button data-s="sub">⚓ 潜水艇</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.scene = b.dataset.s;
        insetCanvas.parentElement.classList.toggle('hidden', S.scene !== 'lab');
        buildControls();
        syncAll();
      });
    });

    function calcLab() {
      var liq = mk.LIQUIDS[S.liquid];
      var G = 4.0;          // 金属块重 4.0 N，体积 V = 100 cm³，高 6.4 单位
      // 几何精确对齐：depthRatio=0 时底部在 y=12.2 (明显高于水面 9.8); depthRatio=0.25 刚触水面; depthRatio=1.0 刚好完全浸没; depthRatio=1.5 深水处
      var topY = 18.6 - S.depthRatio * 8.0;
      var blockBotY = topY - 6.4;
      // 根据实际浸入深度迭代求水面高度（水面从 9.8 随排开液体上升至 11.0）
      var frac = Math.max(0, Math.min(1, (9.8 - blockBotY) / 5.2));
      var waterSurfY = 9.8 + frac * 1.2;
      frac = Math.max(0, Math.min(1, (waterSurfY - blockBotY) / 6.4));
      waterSurfY = 9.8 + frac * 1.2;
      var vDis = 100 * frac;
      var Fbuo = liq.rho * 1.0 * frac;
      var Fpull = G - Fbuo;
      var status = frac <= 0.001 ? '在空气中（未浸入）' : (frac < 0.995 ? ('部分浸入 ' + Math.round(frac * 100) + '%') : (S.depthRatio > 1.1 ? '完全浸没 · 深水区（浮力不变！）' : '刚好完全浸没'));
      return { liq: liq, G: G, topY: topY, waterSurfY: waterSurfY, frac: frac, vDis: vDis, Fbuo: Fbuo, Fpull: Fpull, status: status };
    }

    function calcShip() {
      var mTotal = 180 + S.boxes * 40; // 吨
      var maxFloat = 580;              // 满载 10 箱 = 580 吨
      var sinking = mTotal > maxFloat;
      var G_MN = mTotal * 0.01;        // 10^6 N (g=10)
      var F_MN = Math.min(mTotal, maxFloat) * 0.01;
      var draftM = sinking ? 2.8 : (0.9 + (mTotal - 180) / 400 * 1.5); // 吃水深度 m
      var freeboard = Math.max(0, 2.6 - draftM);
      var stateTxt = sinking ? '⚠ 超载下沉（G > F浮max）' : (S.boxes === 10 ? '✓ 满载漂浮（F浮 = G）' : '✓ 安全漂浮（F浮 = G）');
      return { mTotal: mTotal, sinking: sinking, G_MN: G_MN, F_MN: F_MN, draftM: draftM, freeboard: freeboard, dispTons: Math.min(mTotal, maxFloat), stateTxt: stateTxt };
    }

    function calcSub() {
      // 潜艇满排浮力恒定 2000 吨力；空艇 1600 吨，满水舱 +800 吨 -> 1600 ~ 2400 吨
      var F_t = 2000;
      var G_t = 1600 + (S.ballast / 100) * 800;
      var state = Math.abs(G_t - F_t) < 25 ? '悬浮（G = F浮）' : (G_t > F_t ? '下潜（G > F浮）' : '上浮（G < F浮）');
      var targetY = Math.abs(G_t - F_t) < 25 ? 10.5 : (G_t > F_t ? 4.2 : 16.5);
      return { F_t: F_t, G_t: G_t, state: state, targetY: targetY };
    }

    function buildControls() {
      if (S.scene === 'lab') {
        ctx.setHint('上下拖动 3D 金属块改变浸入深度（观察浸没前后浮力变化）；可切换清水 / 盐水 / 酒精');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>称重法实验调节</h5>' +
            '<div class="ctrl-row"><span>液体种类</span><div class="seg" id="buo-liq"><button data-l="water">清水(1.0)</button><button data-l="salt">盐水(1.2)</button><button data-l="alcohol">酒精(0.8)</button></div></div>' +
            '<div class="ctrl-row"><span>浸入深度</span><div class="slider-wrap"><input id="buo-dep" type="range" min="0" max="1.5" step="0.05"><output id="buo-dep-out"></output></div></div>' +
            '<div style="display:flex;gap:6px;margin:6px 0;">' +
              '<button class="btn small" data-pos="0" style="flex:1;">空气中</button>' +
              '<button class="btn small" data-pos="0.6" style="flex:1;">半浸</button>' +
              '<button class="btn small" data-pos="1" style="flex:1;">刚浸没</button>' +
              '<button class="btn small" data-pos="1.45" style="flex:1;">深水处</button>' +
            '</div>' +
            '<label class="toggle"><span>显示 3D 浮力/重力矢量</span><input type="checkbox" id="buo-arr" checked></label>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>称重法计算（F浮 = G − F拉）</h5>' +
            '<div class="check-list" id="buo-checks"></div>' +
            '<div class="result-box" id="buo-res"></div>' +
            '<button class="btn primary block" id="buo-rec" style="margin-top:8px;">📝 记录这组数据</button>' +
          '</div>';
        ctx.sideLabEl.querySelectorAll('#buo-liq button').forEach(function (b) { b.addEventListener('click', function () { S.liquid = b.dataset.l; syncAll(); }); });
        ctx.sideLabEl.querySelector('#buo-dep').addEventListener('input', function (e) { S.depthRatio = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelectorAll('[data-pos]').forEach(function (b) { b.addEventListener('click', function () { S.depthRatio = +b.dataset.pos; syncAll(); }); });
        ctx.sideLabEl.querySelector('#buo-arr').addEventListener('change', function (e) { S.showArrows = e.target.checked; syncAll(); });
        ctx.sideLabEl.querySelector('#buo-rec').addEventListener('click', function () {
          var p = calcLab();
          records.push({ liq: p.liq.name, st: p.frac === 0 ? '空气中' : (p.frac < 1 ? Math.round(p.frac * 100) + '%' : (S.depthRatio > 1.1 ? '深水浸没' : '刚浸没')), fPull: p.Fpull.toFixed(2), fBuo: p.Fbuo.toFixed(2) });
          renderData();
          ctx.toast('已记录：' + p.liq.name + ' · F浮 = ' + p.Fbuo.toFixed(2) + ' N');
        });
      } else if (S.scene === 'ship') {
        ctx.setHint('生活情境：轮船装货 —— 增减集装箱观察吃水深度、排开水量和 F浮 = G 的动态平衡');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>生活情境：轮船装货</h5>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
              '<button class="btn small primary" id="sh-add">+ 装一箱货 (40吨)</button>' +
              '<button class="btn small" id="sh-sub">− 卸一箱货</button>' +
              '<button class="btn small" id="sh-full">装到满载 (10箱)</button>' +
              '<button class="btn small" id="sh-zero">空船重新开始</button>' +
            '</div>' +
            '<div class="ctrl-row"><span>集装箱</span><div class="slider-wrap"><input id="sh-sl" type="range" min="0" max="12" step="1"><output id="sh-out"></output></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>实时物理遥测</h5>' +
            '<div class="check-list" id="buo-checks"></div>' +
            '<div class="result-box" id="buo-res"></div>' +
          '</div>';
        ctx.sideLabEl.querySelector('#sh-add').addEventListener('click', function () { if (S.boxes < 12) { S.boxes++; syncAll(); } });
        ctx.sideLabEl.querySelector('#sh-sub').addEventListener('click', function () { if (S.boxes > 0) { S.boxes--; syncAll(); } });
        ctx.sideLabEl.querySelector('#sh-full').addEventListener('click', function () { S.boxes = 10; syncAll(); });
        ctx.sideLabEl.querySelector('#sh-zero').addEventListener('click', function () { S.boxes = 0; syncAll(); });
        ctx.sideLabEl.querySelector('#sh-sl').addEventListener('input', function (e) { S.boxes = +e.target.value; syncAll(); });
      } else {
        ctx.setHint('生活情境：潜水艇 —— 浸没后 V排 与 F浮 恒定不变，靠水舱注水/排水改变重力 G 实现浮沉');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>生活情境：潜水艇水舱控制</h5>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
              '<button class="btn small" id="sub-up" style="flex:1;">⬆ 排水上浮</button>' +
              '<button class="btn small primary" id="sub-mid" style="flex:1;">⏸ 悬浮</button>' +
              '<button class="btn small" id="sub-dn" style="flex:1;">⬇ 注水下潜</button>' +
            '</div>' +
            '<div class="ctrl-row"><span>注水量</span><div class="slider-wrap"><input id="sub-sl" type="range" min="0" max="100" step="5"><output id="sub-out"></output></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>受力分析（浮力不变，重力改变）</h5>' +
            '<div class="check-list" id="buo-checks"></div>' +
            '<div class="result-box" id="buo-res"></div>' +
          '</div>';
        ctx.sideLabEl.querySelector('#sub-up').addEventListener('click', function () { S.ballast = 15; syncAll(); });
        ctx.sideLabEl.querySelector('#sub-mid').addEventListener('click', function () { S.ballast = 50; syncAll(); });
        ctx.sideLabEl.querySelector('#sub-dn').addEventListener('click', function () { S.ballast = 85; syncAll(); });
        ctx.sideLabEl.querySelector('#sub-sl').addEventListener('input', function (e) { S.ballast = +e.target.value; syncAll(); });
      }
    }

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.liq + '</td><td>' + r.st + '</td><td>' + r.fPull + '</td><td><b>' + r.fBuo + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">在实验台记录空气中、半浸、刚浸没、深水及盐水/酒精下的浮力数据。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">浮力探究记录表（G = 4.0 N）</strong>' +
          (records.length ? '<button class="btn small" id="buo-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>液体</th><th>状态</th><th>F拉/N</th><th>F浮/N</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="callout blue" style="margin-top:10px;font-size:12.5px;">阿基米德原理：<strong>F<sub>浮</sub> = G<sub>排</sub> = ρ<sub>液</sub> g V<sub>排</sub></strong></div>';
      var clr = ctx.sideDataEl.querySelector('#buo-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var curF = 3.5, curShipY = 12.2, curSubY = 10.5;
    function syncAll() {
      labGroup.visible  = S.scene === 'lab';
      shipGroup.visible = S.scene === 'ship';
      subGroup.visible  = S.scene === 'sub';
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.s === S.scene); });

      if (S.scene === 'lab') {
        var p = calcLab();
        beaker.setLiquid(p.waterSurfY - 0.4, S.liquid);
        blockGroup.position.set(2, p.topY, 0);
        // 反向精算测力计外壳高度，使挂钩底端正好扣住金属块顶部提环，同时铁架台横杆精准穿过测力计顶部吊环！
        var hookOffset = 9.25 + (Math.max(0, Math.min(5.6, p.Fpull)) / 5) * 7.6 * 0.42;
        labScale.group.position.set(2, p.topY + 0.55 + hookOffset, 0);
        stand.setArmY(labScale.group.position.y + labScale.ringOffsetY);

        labMain.set('F浮 = ' + p.Fbuo.toFixed(2) + ' N (' + p.liq.name + ')');
        labSec.set('测力计示数 F拉 = ' + p.Fpull.toFixed(2) + ' N');

        ctx.setReadouts([
          { label: '重力 G', value: '4.00 N' },
          { label: '示数 F拉', value: p.Fpull.toFixed(2) + ' N' },
          { label: '浮力 F浮', value: p.Fbuo.toFixed(2) + ' N' }
        ]);
        ctx.sideLabEl.querySelectorAll('#buo-liq button').forEach(function (b) { b.classList.toggle('active', b.dataset.l === S.liquid); });
        ctx.sideLabEl.querySelector('#buo-dep').value = S.depthRatio;
        ctx.sideLabEl.querySelector('#buo-dep-out').textContent = Math.round(p.frac * 100) + '%';
        ctx.sideLabEl.querySelector('#buo-checks').innerHTML =
          '<div class="check ' + (S.depthRatio > 1.1 ? 'ok' : 'info') + '">' + p.status + '</div>' +
          '<div class="check ok">排开液体体积 V排 = ' + Math.round(p.vDis) + ' cm³</div>';
        ctx.sideLabEl.querySelector('#buo-res').innerHTML =
          '<div>F浮 = G − F拉 = 4.00 − ' + p.Fpull.toFixed(2) + ' = <b>' + p.Fbuo.toFixed(2) + ' N</b></div>' +
          '<div>液体：' + p.liq.name + ' (ρ = ' + p.liq.rho.toFixed(1) + ' g/cm³)</div>';
      } else if (S.scene === 'ship') {
        var sp = calcShip();
        containerMeshes.forEach(function (c, i) { c.visible = i < S.boxes; });
        labMain.set('浮力 F浮 = ' + sp.F_MN.toFixed(2) + '×10⁶ N');
        labSec.set('重力 G = ' + sp.G_MN.toFixed(2) + '×10⁶ N');
        ctx.setReadouts([
          { label: '总质量', value: sp.mTotal + ' 吨' },
          { label: '吃水深度', value: sp.draftM.toFixed(2) + ' m' },
          { label: '浮力 F浮', value: sp.F_MN.toFixed(2) + ' MN' }
        ]);
        ctx.sideLabEl.querySelector('#sh-sl').value = S.boxes;
        ctx.sideLabEl.querySelector('#sh-out').textContent = S.boxes + ' 箱';
        ctx.sideLabEl.querySelector('#buo-checks').innerHTML =
          '<div class="check ' + (sp.sinking ? 'bad' : 'ok') + '">' + sp.stateTxt + '</div>';
        ctx.sideLabEl.querySelector('#buo-res').innerHTML =
          '<div>总质量 m = <b>' + sp.mTotal + ' 吨</b> · 排开的水 = <b>' + sp.dispTons + ' 吨</b></div>' +
          '<div>吃水深度 = <b>' + sp.draftM.toFixed(2) + ' m</b> · 甲板离水面 = ' + sp.freeboard.toFixed(2) + ' m</div>' +
          '<div>F浮 = <b>' + sp.F_MN.toFixed(2) + '×10⁶ N</b> · G = <b>' + sp.G_MN.toFixed(2) + '×10⁶ N</b></div>';
      } else {
        var sb = calcSub();
        ballastWater.scale.y = Math.max(0.05, S.ballast / 100);
        ballastWater.position.y = -1.8 + (S.ballast / 100) * 1.8;
        labMain.set('浮力 F浮 = ' + sb.F_t + ' 吨力（恒定）');
        labSec.set('重力 G = ' + Math.round(sb.G_t) + ' 吨力');
        ctx.setReadouts([
          { label: '浮力 F浮', value: sb.F_t + ' t·g' },
          { label: '自重 G', value: Math.round(sb.G_t) + ' t·g' },
          { label: '状态', value: sb.state.slice(0, 2) }
        ]);
        ctx.sideLabEl.querySelector('#sub-sl').value = S.ballast;
        ctx.sideLabEl.querySelector('#sub-out').textContent = S.ballast + '%';
        ctx.sideLabEl.querySelector('#sub-up').classList.toggle('primary', sb.G_t < sb.F_t - 25);
        ctx.sideLabEl.querySelector('#sub-mid').classList.toggle('primary', Math.abs(sb.G_t - sb.F_t) <= 25);
        ctx.sideLabEl.querySelector('#sub-dn').classList.toggle('primary', sb.G_t > sb.F_t + 25);
        ctx.sideLabEl.querySelector('#buo-checks').innerHTML =
          '<div class="check ' + (sb.state.indexOf('悬浮') >= 0 ? 'ok' : 'info') + '">当前状态：' + sb.state + '</div>';
        ctx.sideLabEl.querySelector('#buo-res').innerHTML =
          '<div>浸没时 V排 不变 → <b>F浮 始终为 ' + sb.F_t + ' 吨力</b></div>' +
          '<div>水舱注水 ' + S.ballast + '% → 潜艇总重 G = <b>' + Math.round(sb.G_t) + ' 吨力</b></div>';
      }
    }

    stage.onFrame(function (dt) {
      if (S.scene === 'lab') {
        var p = calcLab();
        curF += (p.Fpull - curF) * Math.min(1, dt * 10);
        labScale.setForce(curF);
        var hookOffset = 9.25 + (Math.max(0, Math.min(5.6, curF)) / 5) * 7.6 * 0.42;
        labScale.group.position.set(2, p.topY + 0.55 + hookOffset, 0);
        stand.setArmY(labScale.group.position.y + labScale.ringOffsetY);
        if (S.showArrows) {
          var midY = blockGroup.position.y - 3.2;
          labArrG.setVector(new T.Vector3(2, midY, 2.6), new T.Vector3(0, -1, 0), 5.5);
          labArrF.setVector(new T.Vector3(2, midY, 2.6), new T.Vector3(0, 1, 0), p.Fbuo * 4.2);
        } else {
          labArrG.group.visible = false; labArrF.group.visible = false;
        }
        mk.drawSpringScaleInset(insetCtx, insetCanvas.width, insetCanvas.height, curF, { maxN: 5, note: 'F浮=' + p.Fbuo.toFixed(2) + 'N' });
      } else if (S.scene === 'ship') {
        var sp = calcShip();
        var targetShipY = sp.sinking ? 1.5 : (13.6 - sp.draftM * 1.45);
        curShipY += (targetShipY - curShipY) * Math.min(1, dt * 4);
        hullGroup.position.y = curShipY;
        hullGroup.rotation.z = sp.sinking ? 0.14 : Math.sin(performance.now() * 0.0018) * 0.018;
        shipArrF.setVector(new T.Vector3(-4, curShipY + 3, 5.2), new T.Vector3(0, 1, 0), 2.5 + sp.F_MN * 1.2);
        shipArrG.setVector(new T.Vector3(4, curShipY + 6, 5.2), new T.Vector3(0, -1, 0), 2.5 + sp.G_MN * 1.2);
      } else {
        var sb = calcSub();
        curSubY += (sb.targetY - curSubY) * Math.min(1, dt * 2.5);
        subCraft.position.y = curSubY;
        subArrF.setVector(new T.Vector3(-4, curSubY, 3.6), new T.Vector3(0, 1, 0), 6.0);
        subArrG.setVector(new T.Vector3(4, curSubY + 2, 3.6), new T.Vector3(0, -1, 0), 6.0 * (sb.G_t / sb.F_t));
      }
    });

    buildControls();
    renderData();
    syncAll();

    return {
      reset: function () {
        S.scene = 'lab'; S.depthRatio = 0.5; S.liquid = 'water'; S.boxes = 1; S.ballast = 50; S.showArrows = true;
        insetCanvas.parentElement.classList.remove('hidden');
        buildControls(); syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
