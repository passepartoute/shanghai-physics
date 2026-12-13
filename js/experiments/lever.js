/* =========================================================
   3D 互动实验模块：#14 探究杠杆的平衡条件（沪科版八年级 10.1）
   - 3D 刻度杠杆（左右各 5 格，每格 5 cm）与实时力矩倾斜动画
   - 两种平衡模式：「两侧挂钩码」与「右侧弹簧测力计斜拉（0°/30°/45°/60°）」
   - 斜拉模式下在 3D 中实时画出垂直力臂 l2 垂线段，直观展示“斜拉时力臂变短、拉力变大”！
   ========================================================= */
PHYS.registerExperiment('lever', {
  questions: [
    { q: '实验前为什么要把杠杆调节在“水平位置”平衡？如果杠杆左端下沉，平衡螺母应向哪边调？', a: '在水平位置平衡时，杠杆自身重力过支点不产生力矩，且钩码重力竖直向下，力臂恰好与杠杆重合，可以直接从杠杆刻度读出力臂长度！左端下沉说明左偏重，平衡螺母应向右调。' },
    { q: '左侧第 3 格（15 cm）挂 2 个钩码（1.0 N），右侧第 2 格（10 cm）要挂几个钩码才能水平平衡？', a: '由 F1·l1 = F2·l2 得 1.0 N × 15 cm = F2 × 10 cm → F2 = 1.5 N，即挂 3 个钩码！' },
    { q: '为什么实验要改变钩码数量和位置多做几次？只做一次就得出“动力+动力臂 = 阻力+阻力臂”错在哪？', a: '一方面避免偶然性以得出普遍规律；另一方面不同物理量（力和长度）根本不能相加，必须满足乘积相等：F1·l1 = F2·l2。' },
    { q: '【中考高频踩坑】切到顶部【📏 测力计斜拉模式】，把右侧弹簧测力计从竖直向下（0°）倾斜到 60° 拉动并保持杠杆水平，拉力示数变大还是变小？为什么？', a: '拉力明显变大（60° 时变为原来的 2 倍）！因为斜拉后，从支点 O 到力的作用线的垂直距离（力臂 l2 = L·cosθ）变短了，而左端 F1·l1 不变，故所需拉力 F2 必然增大。' },
    { q: '杠杆平衡时，把左、右两端的钩码同时向外移动 1 格，杠杆还会继续平衡吗？哪端会下沉？', a: '除非原钩码数相等，否则不再平衡！两侧力矩分别增加 ΔM1 = F1·Δl 和 ΔM2 = F2·Δl，钩码较多（力较大）的那一端增量更大，会下沉。' },
    { q: '生活中的撬棒、钓鱼竿、天平分别属于省力杠杆、费力杠杆还是等臂杠杆？', a: '撬棒是省力杠杆（l1 > l2）；钓鱼竿是费力杠杆（l1 < l2，省距离）；托盘天平是等臂杠杆（l1 = l2）。' }
  ],

  design: {
    hook: {
      title: '斜着拉弹簧测力计，为什么明明拉在同一个点，力却翻倍了？',
      desc: '切到「测力计斜拉」模式，拖动角度滑块从 0° 转到 60°，3D 舞台里红色力臂虚线肉眼可见地缩成原来一半，弹簧测力计示数直接翻倍，彻底攻克“力臂不是支点到作用点的距离”这一难点！'
    },
    ladder: {
      title: '双侧挂钩码找 F1l1 = F2l2 → 多次换位置验证 → 斜拉测力计理解真正力臂',
      desc: '先在双侧钩码模式调出 3~4 组平衡记录，计算 F1·l1 与 F2·l2 归纳杠杆平衡条件，再升级到斜拉测力计。'
    },
    pit: {
      title: '把“支点到力的作用点的长度”误当成力臂',
      desc: '在斜拉模式中同步高亮“支点到作用点的杠杆长 L”与“真正垂线段力臂 l2 = L cosθ”，一眼看出两者区别。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['从翘翘板引入：体重小的孩子怎么翘起大人？引出杠杆五要素与力臂定义。'] },
      { stage: '钩码平衡探究', mins: 20, color: '#2563eb', items: ['说明为何在水平位置调平（便于直接读力臂）。', '改变左侧与右侧的位置和钩码数，调出至少 3 组水平平衡并记录，比较 F1·l1 与 F2·l2。'] },
      { stage: '斜拉破坑（亮点）', mins: 14, color: '#7c3aed', items: ['切到「📏 测力计斜拉」，把角度从 0° 依次调到 30°、45°、60°，观察 3D 红色力臂垂线缩短与 F2 翻倍。'] },
      { stage: '分类与练习', mins: 6, color: '#0d9488', items: ['区分省力/费力/等臂杠杆，用底栏「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '力臂就是从支点到力的作用点之间的杠杆长度。', why: '大错特错！力臂是支点到“力的作用线”的垂直距离，只有当力与杠杆垂直时才恰好等于杠杆长度。' },
    { wrong: '只要杠杆处于静止状态就一定是水平平衡。', why: '杠杆在倾斜位置静止或匀速转动都属于平衡状态；实验要求在“水平位置”平衡只是为了方便直接从杠杆上读取力臂。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var S = {
      mode: 'weights', // 'weights' | 'oblique'
      lPos: 3,         // 左侧格数 1~5 (每格 5 cm)
      lCnt: 2,         // 左侧钩码数 1~6 (每个 0.5 N)
      rPos: 2,         // 右侧格数 1~5
      rCnt: 3,         // 右侧钩码数 1~6
      angleDeg: 0      // 斜拉角度 0°(竖直) ~ 60°
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 12, 0), distance: 60, theta: 0.08, phi: 1.32, minDist: 32, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(54, 28));

    // 中央支点支架（风格 C 倒角仪座 + 黄铜锁紧套）
    scene.add(kit.makePlinth(14.6, 1.4, 9.6, 0x38bdf8));
    var baseCollar = kit.cyl(1.1, 1.25, 1.2, 0xd4a448, { metalness: 0.8, roughness: 0.24 }, 18);
    baseCollar.position.y = 2.0; scene.add(baseCollar);
    var post = kit.cyl(0.6, 0.75, 16, 0x64748b, { metalness: 0.65 }, 18);
    post.position.y = 9.4; scene.add(post);
    var pivotPin = kit.cyl(0.45, 0.45, 2.8, 0xd4af37, { metalness: 0.75 }, 16);
    pivotPin.rotation.x = Math.PI / 2;
    pivotPin.position.set(0, 17.2, 0);
    scene.add(pivotPin);

    // 杠杆横梁（总长 44，每格 3.8 单位代表 5 cm）
    var UNIT = 3.8;
    var beamGroup = new T.Group();
    beamGroup.position.set(0, 17.2, 0);
    scene.add(beamGroup);

    var beamTex = kit.makeCanvasTexture(1024, 96, function (c, w, h) {
      c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4);
      var mid = w / 2;
      c.fillStyle = '#ef4444'; c.fillRect(mid - 3, 0, 6, h);
      for (var k = -5; k <= 5; k++) {
        var px = mid + k * (w * 0.086);
        c.strokeStyle = k === 0 ? '#ef4444' : '#1e293b';
        c.lineWidth = 4;
        c.beginPath(); c.moveTo(px, 0); c.lineTo(px, h * 0.45); c.stroke();
        c.fillStyle = k === 0 ? '#ef4444' : '#334155';
        c.font = 'bold 28px sans-serif'; c.textAlign = 'center';
        c.fillText(k === 0 ? 'O' : String(Math.abs(k)), px, h * 0.8);
      }
    });
    var beamMesh = new T.Mesh(
      new T.BoxGeometry(44, 1.5, 1.2),
      [
        new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
        new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
        new T.MeshStandardMaterial({ color: 0xe2e8f0 }),
        new T.MeshStandardMaterial({ color: 0xe2e8f0 }),
        new T.MeshStandardMaterial({ map: beamTex }),
        new T.MeshStandardMaterial({ map: beamTex })
      ]
    );
    beamMesh.castShadow = true;
    beamGroup.add(beamMesh);

    // 左侧钩码串 + 右侧钩码串（挂载到 beamGroup，但保持竖直）
    function makeHookStack(color) {
      var g = new T.Group();
      var list = [];
      for (var i = 0; i < 6; i++) {
        var wm = mk.makeWeight(1.05, 1.35, color);
        wm.position.y = -1.8 - i * 1.45;
        g.add(wm);
        list.push(wm);
      }
      return { group: g, list: list };
    }
    var leftStack  = makeHookStack(0xea7a12);
    var rightStack = makeHookStack(0x2563eb);
    beamGroup.add(leftStack.group, rightStack.group);

    // 斜拉模式：右侧拉力箭头 + 力的作用线 + 红色垂线段力臂 l2
    var pullArrow = mk.makeForceArrow(0x2563eb);
    scene.add(pullArrow.group);
    var armGroup = new T.Group();
    scene.add(armGroup);

    var labL = stage.addLabel('', function () { return new T.Vector3(-S.lPos * UNIT, 19.6, 0); }, 'orange');
    var labR = stage.addLabel('', function () { return new T.Vector3(S.rPos * UNIT, 19.6, 0); }, 'blue');
    var labArm = stage.addLabel('', function () { return new T.Vector3(S.rPos * UNIT * 0.5, 14.2, 0); }, 'teal');

    var insetCanvas = ctx.useInset('力矩对比（F1l1 vs F2l2）', '');
    insetCanvas.height = 175;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="lev-mode">' +
        '<button class="active" data-m="weights">⚖️ 双侧挂钩码</button>' +
        '<button data-m="oblique">📏 测力计斜拉（看力臂缩短）</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { S.mode = b.dataset.m; buildControls(); syncAll(); });
    });

    function calc() {
      var F1 = S.lCnt * 0.5;
      var l1 = S.lPos * 5; // cm
      var M1 = F1 * l1;
      var L2 = S.rPos * 5; // 支点到作用点距离 cm
      if (S.mode === 'weights') {
        var F2 = S.rCnt * 0.5;
        var l2 = L2;
        var M2 = F2 * l2;
        var diff = M2 - M1;
        var balanced = Math.abs(diff) < 0.01;
        var targetTilt = balanced ? 0 : Math.max(-0.26, Math.min(0.26, diff * 0.015));
        return { F1: F1, l1: l1, M1: M1, F2: F2, l2: l2, M2: M2, L2: L2, balanced: balanced, targetTilt: targetTilt };
      } else {
        var rad = S.angleDeg * Math.PI / 180;
        var l2o = L2 * Math.cos(rad);
        var F2o = M1 / Math.max(0.5, l2o);
        return { F1: F1, l1: l1, M1: M1, F2: F2o, l2: l2o, M2: M1, L2: L2, rad: rad, balanced: true, targetTilt: 0 };
      }
    }

    function rebuildArmLines(p) {
      while (armGroup.children.length) {
        var o = armGroup.children.pop();
        o.geometry.dispose(); o.material.dispose();
      }
      if (S.mode !== 'oblique') { pullArrow.group.visible = false; labArm.show(false); return; }

      var O = new T.Vector3(0, 17.2, 0.9);
      var A = new T.Vector3(S.rPos * UNIT, 17.2, 0.9);
      var dir = new T.Vector3(Math.sin(p.rad), -Math.cos(p.rad), 0).normalize();
      pullArrow.setVector(A, dir, Math.min(13, 3.5 + p.F2 * 2.2));

      // 力的作用线（双向虚线延长）
      var lineMat = new T.LineDashedMaterial({ color: 0x2563eb, dashSize: 0.7, gapSize: 0.5 });
      var actGeo = new T.BufferGeometry().setFromPoints([
        A.clone().addScaledVector(dir, -10),
        A.clone().addScaledVector(dir, 14)
      ]);
      var actLine = new T.Line(actGeo, lineMat);
      actLine.computeLineDistances();
      armGroup.add(actLine);

      // 从支点 O 向作用线作垂线：垂足 H = A + ((O - A)·dir) * dir
      var t = O.clone().sub(A).dot(dir);
      var H = A.clone().addScaledVector(dir, t);
      var armGeo = new T.BufferGeometry().setFromPoints([O, H]);
      var armLine = new T.Line(armGeo, new T.LineBasicMaterial({ color: 0xef4444 }));
      armGroup.add(armLine);

      // 垂足红点
      var dot = new T.Mesh(new T.SphereGeometry(0.35, 12, 12), new T.MeshBasicMaterial({ color: 0xef4444 }));
      dot.position.copy(H);
      armGroup.add(dot);

      labArm.show(true);
      labArm.set('真实力臂 l2 = ' + p.l2.toFixed(1) + ' cm');
    }

    function drawMomentInset(p) {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

      var maxM = Math.max(40, p.M1, p.M2) * 1.15;
      var barW = 46, bot = h - 36, top = 30, maxH = bot - top;

      // 左力矩柱
      var h1 = (p.M1 / maxM) * maxH;
      c.fillStyle = '#ea7a12';
      c.fillRect(w * 0.28 - barW / 2, bot - h1, barW, h1);
      c.fillStyle = '#1e293b'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillText(p.M1.toFixed(1), w * 0.28, bot - h1 - 6);
      c.fillText('F1·l1', w * 0.28, bot + 14);

      // 右力矩柱
      var h2 = (p.M2 / maxM) * maxH;
      c.fillStyle = '#2563eb';
      c.fillRect(w * 0.72 - barW / 2, bot - h2, barW, h2);
      c.fillStyle = '#1e293b';
      c.fillText(p.M2.toFixed(1), w * 0.72, bot - h2 - 6);
      c.fillText('F2·l2', w * 0.72, bot + 14);

      // 底线
      c.strokeStyle = '#94a3b8'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(16, bot); c.lineTo(w - 16, bot); c.stroke();

      c.fillStyle = p.balanced ? '#0d9488' : '#dc2626';
      c.font = 'bold 11.5px sans-serif';
      c.fillText(p.balanced ? '✓ F1·l1 = F2·l2（水平平衡）' : (p.M2 > p.M1 ? '右侧力矩偏大 → 右沉' : '左侧力矩偏大 → 左沉'), w / 2, 16);
      c.fillStyle = '#64748b'; c.font = '10px sans-serif';
      c.fillText('单位：N·cm', w / 2, h - 6);
    }

    function buildControls() {
      if (S.mode === 'weights') {
        ctx.setHint('调节左右钩码数与格数使杠杆水平平衡；拖动空白处可旋转 3D 视角');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>左侧动力（橙色钩码，0.5 N/个）</h5>' +
            '<div class="ctrl-row"><span>左侧格数</span><div class="slider-wrap"><input id="lv-lp" type="range" min="1" max="5" step="1"><output id="lv-lp-o"></output></div></div>' +
            '<div class="ctrl-row"><span>左钩码数</span><div class="slider-wrap"><input id="lv-lc" type="range" min="1" max="6" step="1"><output id="lv-lc-o"></output></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>右侧阻力（蓝色钩码，0.5 N/个）</h5>' +
            '<div class="ctrl-row"><span>右侧格数</span><div class="slider-wrap"><input id="lv-rp" type="range" min="1" max="5" step="1"><output id="lv-rp-o"></output></div></div>' +
            '<div class="ctrl-row"><span>右钩码数</span><div class="slider-wrap"><input id="lv-rc" type="range" min="1" max="6" step="1"><output id="lv-rc-o"></output></div></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>平衡检验与记录</h5>' +
            '<div class="result-box" id="lv-res"></div>' +
            '<button class="btn primary block" id="lv-rec" style="margin-top:8px;">📝 记录这组平衡数据</button>' +
          '</div>';
        ctx.sideLabEl.querySelector('#lv-lp').addEventListener('input', function (e) { S.lPos = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#lv-lc').addEventListener('input', function (e) { S.lCnt = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#lv-rp').addEventListener('input', function (e) { S.rPos = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#lv-rc').addEventListener('input', function (e) { S.rCnt = +e.target.value; syncAll(); });
      } else {
        ctx.setHint('拖动拉角滑块观察 3D 红色力臂垂线段 l2 缩短，体会“斜拉时力臂变短、拉力增大”');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>右侧弹簧测力计斜拉实验</h5>' +
            '<div class="ctrl-row"><span>左格/钩码</span><div style="font-size:12.5px;font-weight:700;">第 ' + S.lPos + ' 格 (' + (S.lPos * 5) + 'cm) · ' + S.lCnt + '个 (' + (S.lCnt * 0.5).toFixed(1) + 'N)</div></div>' +
            '<div class="ctrl-row"><span>右侧拉点</span><div class="slider-wrap"><input id="lv-rp" type="range" min="1" max="5" step="1"><output id="lv-rp-o"></output></div></div>' +
            '<div class="ctrl-row"><span>倾斜角度</span><div class="slider-wrap"><input id="lv-ang" type="range" min="0" max="60" step="5"><output id="lv-ang-o"></output></div></div>' +
            '<div style="display:flex;gap:6px;margin-top:6px;">' +
              '<button class="btn small" data-ang="0" style="flex:1;">0° 竖直</button>' +
              '<button class="btn small" data-ang="30" style="flex:1;">30°</button>' +
              '<button class="btn small" data-ang="45" style="flex:1;">45°</button>' +
              '<button class="btn small" data-ang="60" style="flex:1;">60° (翻倍)</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>力臂与拉力变化</h5>' +
            '<div class="result-box" id="lv-res"></div>' +
            '<button class="btn primary block" id="lv-rec" style="margin-top:8px;">📝 记录这组数据</button>' +
          '</div>';
        ctx.sideLabEl.querySelector('#lv-rp').addEventListener('input', function (e) { S.rPos = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#lv-ang').addEventListener('input', function (e) { S.angleDeg = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelectorAll('[data-ang]').forEach(function (b) {
          b.addEventListener('click', function () { S.angleDeg = +b.dataset.ang; syncAll(); });
        });
      }
      ctx.sideLabEl.querySelector('#lv-rec').addEventListener('click', function () {
        var p = calc();
        if (!p.balanced) { ctx.toast('杠杆尚未水平平衡，请调平后再记录！'); return; }
        records.push({ f1: p.F1.toFixed(1), l1: p.l1.toFixed(0), f2: p.F2.toFixed(2), l2: p.l2.toFixed(1) });
        renderData();
        ctx.toast('已记录平衡数据：F1·l1 = F2·l2 = ' + p.M1.toFixed(1) + ' N·cm');
      });
    }

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.f1 + '</td><td>' + r.l1 + '</td><td>' + r.f2 + '</td><td>' + r.l2 + '</td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">调出水平平衡后点击记录，验证 F1·l1 = F2·l2。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">杠杆平衡记录表（N / cm）</strong>' +
          (records.length ? '<button class="btn small" id="lv-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>F1</th><th>l1</th><th>F2</th><th>l2</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#lv-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var curTilt = 0;
    function syncAll() {
      var p = calc();
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mode); });

      leftStack.group.position.set(-S.lPos * UNIT, 0, 0);
      leftStack.list.forEach(function (w, i) { w.visible = i < S.lCnt; });

      rightStack.group.visible = S.mode === 'weights';
      rightStack.group.position.set(S.rPos * UNIT, 0, 0);
      rightStack.list.forEach(function (w, i) { w.visible = i < S.rCnt; });

      rebuildArmLines(p);
      drawMomentInset(p);

      labL.set('F1=' + p.F1.toFixed(1) + 'N, l1=' + p.l1 + 'cm');
      labR.set(S.mode === 'weights' ? ('F2=' + p.F2.toFixed(1) + 'N, l2=' + p.l2 + 'cm') : ('斜拉 ' + S.angleDeg + '° · F2=' + p.F2.toFixed(2) + 'N'));

      ctx.setReadouts([
        { label: '左力矩 F1l1', value: p.M1.toFixed(1) },
        { label: '右力矩 F2l2', value: p.M2.toFixed(1) },
        { label: '右拉力 F2', value: p.F2.toFixed(2) + ' N' }
      ]);

      if (S.mode === 'weights') {
        ctx.sideLabEl.querySelector('#lv-lp').value = S.lPos; ctx.sideLabEl.querySelector('#lv-lp-o').textContent = S.lPos + '格(' + p.l1 + 'cm)';
        ctx.sideLabEl.querySelector('#lv-lc').value = S.lCnt; ctx.sideLabEl.querySelector('#lv-lc-o').textContent = S.lCnt + '个(' + p.F1.toFixed(1) + 'N)';
        ctx.sideLabEl.querySelector('#lv-rp').value = S.rPos; ctx.sideLabEl.querySelector('#lv-rp-o').textContent = S.rPos + '格(' + p.l2 + 'cm)';
        ctx.sideLabEl.querySelector('#lv-rc').value = S.rCnt; ctx.sideLabEl.querySelector('#lv-rc-o').textContent = S.rCnt + '个(' + p.F2.toFixed(1) + 'N)';
        ctx.sideLabEl.querySelector('#lv-res').innerHTML =
          '<div>F1·l1 = <b>' + p.M1.toFixed(1) + '</b> N·cm · F2·l2 = <b>' + p.M2.toFixed(1) + '</b> N·cm</div>' +
          '<div>状态：<b>' + (p.balanced ? '✓ 水平平衡（F1l1 = F2l2）' : (p.M2 > p.M1 ? '右侧下沉' : '左侧下沉')) + '</b></div>';
      } else {
        ctx.sideLabEl.querySelector('#lv-rp').value = S.rPos; ctx.sideLabEl.querySelector('#lv-rp-o').textContent = S.rPos + '格(' + p.L2 + 'cm)';
        ctx.sideLabEl.querySelector('#lv-ang').value = S.angleDeg; ctx.sideLabEl.querySelector('#lv-ang-o').textContent = S.angleDeg + '°';
        ctx.sideLabEl.querySelector('#lv-res').innerHTML =
          '<div>作用点距 O = ' + p.L2 + ' cm，但真实垂距力臂 l2 = <b>' + p.l2.toFixed(1) + ' cm</b></div>' +
          '<div>保持水平所需拉力 F2 = <b>' + p.F2.toFixed(2) + ' N</b>（竖直时仅需 ' + (p.M1 / p.L2).toFixed(2) + ' N）</div>';
      }
    }

    stage.onFrame(function (dt) {
      var p = calc();
      curTilt += (p.targetTilt - curTilt) * Math.min(1, dt * 8);
      beamGroup.rotation.z = -curTilt;
      leftStack.group.rotation.z = curTilt;
      rightStack.group.rotation.z = curTilt;
    });

    buildControls();
    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'weights'; S.lPos = 3; S.lCnt = 2; S.rPos = 2; S.rCnt = 3; S.angleDeg = 0;
        buildControls(); syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
