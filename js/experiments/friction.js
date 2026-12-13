/* =========================================================
   3D 互动实验模块：#11 探究影响滑动摩擦力大小的因素（沪科版八年级 6.5）
   ========================================================= */
PHYS.registerExperiment('friction', {
  questions: [
    { q: '为什么实验时必须沿水平方向“匀速直线”拉动木块？此时依据什么原理得出 f = F拉？', a: '依据二力平衡条件！只有木块做匀速直线运动时，水平方向的滑动摩擦力 f 与拉力 F拉 才是一对平衡力，大小相等。' },
    { q: '试着把“拉动方式”切换为“加速拉动”，此时测力计示数变大了，能说滑动摩擦力变大了吗？', a: '不能！滑动摩擦力 f 依然不变，只是加速时 F拉 > f，测力计读出的不是摩擦力大小。' },
    { q: '保持接触面为“光滑木板”不变，依次放上 0、1、2、3 个砝码，观察测力计示数：滑动摩擦力与压力有什么关系？', a: '接触面粗糙程度相同时，压力越大，滑动摩擦力越大。' },
    { q: '保持压力不变，把接触面依次换成“木板 → 棉布 → 毛巾”，滑动摩擦力怎么变？', a: '压力相同时，接触面越粗糙，滑动摩擦力越大。' },
    { q: '【经典踩坑】把木块从“平放”改成“侧放”（接触面积减小一半），猜猜滑动摩擦力会减半吗？动手验证！', a: '完全不变！滑动摩擦力大小只与压力和接触面粗糙程度有关，与接触面积大小和运动速度无关。' },
    { q: '实际操作中很难保持手拉测力计严格匀速，如果改用“固定测力计、水平拉动下方长木板”，有什么好处？', a: '拉动长木板时不需要匀速！木块相对地面始终静止（受力平衡），测力计示数稳定，读数更准确方便。' }
  ],

  design: {
    hook: {
      title: '木块平放改侧放，接触面积少一半，摩擦力也会少一半吗？',
      desc: '先在木板上平放匀速拉出 f = 0.50 N，再当场点「侧放」让木块立起来，测力计示数依然稳稳停在 0.50 N，用事实击碎“面积越大摩擦力越大”的顽固直觉。'
    },
    ladder: {
      title: '控粗糙度变压力 → 控压力变粗糙度 → 控压控粗变面积',
      desc: '通过控制变量法三组对照实验（加砝码、换木板/棉布/毛巾、平放/侧放），把全部数据记录到表格中对比归纳。'
    },
    pit: {
      title: '加速拉动时测力计示数变大 ≠ 摩擦力变大',
      desc: '打开「加速拉动」并显示 3D 力的示意图：红色摩擦力箭头长度不变，蓝色拉力箭头明显变长，学生立刻看懂 F拉 > f。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['结合推重箱子和防滑鞋底提出猜想：滑动摩擦力可能与压力、粗糙程度、接触面积有关。'] },
      { stage: '控制变量探究', mins: 24, color: '#2563eb', items: ['先明确为什么必须“水平匀速拉动”（二力平衡 f = F拉）。', '第一组：木板不变，依次加 0/1/2/3 个砝码记录。', '第二组：压力不变，依次换木板、棉布、毛巾记录。', '第三组：切换「平放 / 侧放」，验证与接触面积无关。'] },
      { stage: '排坑与改进装置', mins: 10, color: '#7c3aed', items: ['切换「加速拉动」观察 3D 力矢量差；讨论“拉木板、定测力计”的中考改进实验。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['使用底栏「边做边问」放大投屏抽查。'] }
    ]
  },

  pitfalls: [
    { wrong: '物体与地面接触面积越大，滑动摩擦力越大。', why: '错！在压力和接触面粗糙程度不变时，滑动摩擦力与接触面积大小无关。' },
    { wrong: '拉木块拉得越快，滑动摩擦力越大。', why: '滑动摩擦力大小与运动速度无关；加速拉动时测力计示数变大是因为 F拉 > f，而非 f 变大。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var SURFACES = [
      { id: 'wood',   name: '光滑木板', mu: 0.25, color: 0xe3c396 },
      { id: 'cloth',  name: '棉布表面', mu: 0.45, color: 0x93c5fd },
      { id: 'towel',  name: '粗糙毛巾', mu: 0.68, color: 0xfca5a5 }
    ];

    var S = {
      surfIdx: 0,
      weights: 0,       // 0~3 个 1.0 N 砝码（木块自身 2.0 N）
      sideways: false,  // 平放 vs 侧放
      motion: 'uniform',// 'uniform' | 'accel'
      pulling: true,
      showArrows: true
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 4.5, 0), distance: 60, theta: 0.16, phi: 1.18, minDist: 32, maxDist: 110
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(66, 30));

    // 长木板
    var plankMat = new T.MeshStandardMaterial({ color: SURFACES[0].color, roughness: 0.78 });
    var plank = new T.Mesh(new T.BoxGeometry(54, 1.4, 14), plankMat);
    plank.position.set(0, 0.7, 0);
    plank.receiveShadow = true;
    scene.add(plank);

    // 滑行组（木块 + 砝码 + 水平弹簧测力计）
    var rig = new T.Group();
    scene.add(rig);

    var block = kit.box(8.4, 3.4, 5.2, 0xd97706, { roughness: 0.65 });
    rig.add(block);

    var wMeshes = [];
    for (var i = 0; i < 3; i++) {
      var wm = mk.makeWeight(1.15, 1.6, 0x475569);
      wm.position.set(-2.2 + i * 2.2, 0, 0);
      rig.add(wm);
      wMeshes.push(wm);
    }

    // 水平放置的 3D 弹簧测力计
    var hScale = mk.makeSpringScale();
    hScale.group.rotation.z = Math.PI / 2;
    hScale.group.scale.set(0.85, 0.85, 0.85);
    rig.add(hScale.group);

    // 拉绳
    var cord = kit.cyl(0.1, 0.1, 4.5, 0x334155, {}, 8);
    cord.rotation.z = Math.PI / 2;
    rig.add(cord);

    // 3D 力的示意图箭头
    var arrPull = mk.makeForceArrow(0x2563eb);
    var arrFric = mk.makeForceArrow(0xef4444);
    scene.add(arrPull.group, arrFric.group);

    var labBlock = stage.addLabel('', function () { return new T.Vector3(rig.position.x, 9.6, 0); }, 'orange');
    var labPull  = stage.addLabel('', function () { return new T.Vector3(rig.position.x + 12, 6.2, 0); }, 'blue');
    var labFric  = stage.addLabel('', function () { return new T.Vector3(rig.position.x - 8, 5.2, 0); }, '');

    var insetCanvas = ctx.useInset('测力计放大', '0~5 N');
    insetCanvas.height = 196;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('切换接触面、增减砝码或切换平放/侧放，观察 3D 力箭头与测力计示数变化');

    function calc() {
      var surf = SURFACES[S.surfIdx];
      var N = 2.0 + S.weights * 1.0; // 总压力 (N)
      var f = N * surf.mu;
      var Fpull = S.pulling ? (S.motion === 'uniform' ? f : f + 0.9) : 0;
      return { surf: surf, N: N, f: f, Fpull: Fpull };
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>控制变量调节</h5>' +
        '<div class="ctrl-row"><span>接触面</span><div class="seg" id="fr-surf">' +
          SURFACES.map(function (s, i) { return '<button data-i="' + i + '">' + s.name.slice(0, 2) + '</button>'; }).join('') +
        '</div></div>' +
        '<div class="ctrl-row"><span>砝码数</span><div class="seg" id="fr-w"><button data-w="0">0个</button><button data-w="1">1个</button><button data-w="2">2个</button><button data-w="3">3个</button></div></div>' +
        '<div class="ctrl-row"><span>木块放法</span><div class="seg" id="fr-side"><button data-s="0">平放 (大面积)</button><button data-s="1">侧放 (小面积)</button></div></div>' +
        '<div class="ctrl-row"><span>拉动方式</span><div class="seg" id="fr-mot"><button data-m="uniform">水平匀速</button><button data-m="accel">加速拉动</button></div></div>' +
        '<div style="display:flex;gap:6px;margin-top:6px;">' +
          '<button class="btn small primary" id="fr-go" style="flex:1;"></button>' +
        '</div>' +
        '<label class="toggle" style="margin-top:4px;"><span>显示 3D 受力箭头（F拉 与 f）</span><input type="checkbox" id="fr-arr" checked></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>二力平衡检查与读数</h5>' +
        '<div class="check-list" id="fr-checks"></div>' +
        '<div class="result-box" id="fr-res"></div>' +
        '<button class="btn primary block" id="fr-rec" style="margin-top:8px;">📝 记录这组数据</button>' +
      '</div>';

    ctx.sideLabEl.querySelectorAll('#fr-surf button').forEach(function (b) { b.addEventListener('click', function () { S.surfIdx = +b.dataset.i; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#fr-w button').forEach(function (b) { b.addEventListener('click', function () { S.weights = +b.dataset.w; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#fr-side button').forEach(function (b) { b.addEventListener('click', function () { S.sideways = b.dataset.s === '1'; syncAll(); }); });
    ctx.sideLabEl.querySelectorAll('#fr-mot button').forEach(function (b) { b.addEventListener('click', function () { S.motion = b.dataset.m; syncAll(); }); });
    ctx.sideLabEl.querySelector('#fr-go').addEventListener('click', function () { S.pulling = !S.pulling; syncAll(); });
    ctx.sideLabEl.querySelector('#fr-arr').addEventListener('change', function (e) { S.showArrows = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#fr-rec').addEventListener('click', function () {
      var p = calc();
      if (!S.pulling) { ctx.toast('请先开始拉动木块再记录'); return; }
      if (S.motion !== 'uniform') { ctx.toast('加速拉动时 F拉 ≠ f，请切回“水平匀速”再记录！'); return; }
      records.push({ surf: p.surf.name.slice(0, 2), n: p.N.toFixed(1), area: S.sideways ? '侧放' : '平放', f: p.f.toFixed(2) });
      renderData();
      ctx.toast('已记录：' + p.surf.name + ' · F压=' + p.N.toFixed(1) + 'N → f=' + p.f.toFixed(2) + 'N');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.surf + '</td><td>' + r.n + '</td><td>' + r.area + '</td><td><b>' + r.f + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">记录不同压力、接触面和放法下的摩擦力，对照得出规律。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">滑动摩擦力实验记录表（单位：N）</strong>' +
          (records.length ? '<button class="btn small" id="fr-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>表面</th><th>压力</th><th>放法</th><th>f / N</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#fr-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var rigX = -10, curF = 0.5;
    function syncAll() {
      var p = calc();
      plankMat.color.setHex(p.surf.color);

      var bh = S.sideways ? 5.2 : 3.4;
      block.rotation.x = S.sideways ? Math.PI / 2 : 0;
      block.position.set(0, 1.4 + bh / 2, 0);

      wMeshes.forEach(function (w, i) {
        w.visible = i < S.weights;
        w.position.y = 1.4 + bh;
      });
      cord.position.set(6.4, 1.4 + bh * 0.45, 0);
      hScale.group.position.set(16.2, 1.4 + bh * 0.45, 0);

      labBlock.set('木块 + ' + S.weights + '砝码 (F压=' + p.N.toFixed(1) + 'N)');
      labPull.set(S.pulling ? ('F拉 = ' + p.Fpull.toFixed(2) + ' N') : '静止');
      labFric.set(S.pulling ? ('f = ' + p.f.toFixed(2) + ' N') : '');
      labFric.show(S.pulling && S.showArrows);
      labPull.show(S.pulling && S.showArrows);

      ctx.setReadouts([
        { label: '压力 F压', value: p.N.toFixed(1) + ' N' },
        { label: '测力计 F拉', value: p.Fpull.toFixed(2) + ' N' },
        { label: '摩擦力 f', value: p.f.toFixed(2) + ' N' }
      ]);

      ctx.sideLabEl.querySelectorAll('#fr-surf button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.surfIdx); });
      ctx.sideLabEl.querySelectorAll('#fr-w button').forEach(function (b) { b.classList.toggle('active', +b.dataset.w === S.weights); });
      ctx.sideLabEl.querySelectorAll('#fr-side button').forEach(function (b) { b.classList.toggle('active', (b.dataset.s === '1') === S.sideways); });
      ctx.sideLabEl.querySelectorAll('#fr-mot button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.motion); });
      var goBtn = ctx.sideLabEl.querySelector('#fr-go');
      goBtn.textContent = S.pulling ? '⏸ 暂停拉动' : '▶ 开始拉动';

      var checks = [
        '<div class="check ' + (S.pulling && S.motion === 'uniform' ? 'ok' : 'bad') + '">' +
          (S.pulling ? (S.motion === 'uniform' ? '✓ 水平匀速直线运动，二力平衡：f = F拉' : '✗ 加速拉动！F拉 > f，此时测力计示数大于摩擦力') : '○ 未拉动木块') + '</div>',
        '<div class="check info">表面：' + p.surf.name + ' · 放法：' + (S.sideways ? '侧放（接触面积减半，f 不变）' : '平放') + '</div>'
      ];
      ctx.sideLabEl.querySelector('#fr-checks').innerHTML = checks.join('');
      ctx.sideLabEl.querySelector('#fr-res').innerHTML =
        '<div>测力计示数 F拉 = <b>' + p.Fpull.toFixed(2) + ' N</b> · 滑动摩擦力 f = <b>' + p.f.toFixed(2) + ' N</b></div>';
    }

    stage.onFrame(function (dt) {
      var p = calc();
      if (S.pulling) {
        var speed = S.motion === 'uniform' ? 4.5 : 8.5;
        rigX += dt * speed;
        if (rigX > 6) rigX = -18;
      }
      rig.position.x = rigX;
      curF += (p.Fpull - curF) * Math.min(1, dt * 10);
      hScale.setForce(curF);

      var yMid = 1.4 + (S.sideways ? 2.6 : 1.7);
      if (S.showArrows && S.pulling) {
        arrPull.setVector(new T.Vector3(rigX + 4.3, yMid + 1.2, 0), new T.Vector3(1, 0, 0), 2.5 + p.Fpull * 2.2);
        arrFric.setVector(new T.Vector3(rigX - 4.3, 1.6, 0), new T.Vector3(-1, 0, 0), 2.5 + p.f * 2.2);
      } else {
        arrPull.group.visible = false;
        arrFric.group.visible = false;
      }
      mk.drawSpringScaleInset(insetCtx, insetCanvas.width, insetCanvas.height, curF, { maxN: 5, note: '分度值 0.2 N' });
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.surfIdx = 0; S.weights = 0; S.sideways = false; S.motion = 'uniform'; S.pulling = true; S.showArrows = true; rigX = -12;
        ctx.sideLabEl.querySelector('#fr-arr').checked = true;
        syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
