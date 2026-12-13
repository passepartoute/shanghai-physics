/* =========================================================
   3D 互动实验模块：#22 探究导体在磁场中运动时产生感应电流的条件（沪科版九年级 18.2）
   - 双模式：🧲 导体棒切割磁感线（左右切割 / 上下顺行 / 静止 / 磁极对调 / 开关通断）
             ⚡ 手摇发电机模式（线圈在磁场中持续转动，产生方向周期性变化的交变电流 AC！）
   - 配套 3D 45° 斜坡中零位灵敏电流计 G + 右上角放大表盘实时左右摆动
   ========================================================= */
PHYS.registerExperiment('induction', {
  questions: [
    { q: '导体棒 ab 在磁场中产生感应电流必须同时满足哪三个条件？缺一不可！', a: '① 闭合电路；② 部分导体在磁场中；③ 做切割磁感线运动！' },
    { q: '保持开关闭合，先点击「↕ 上下顺着磁感线运动」，再点击「↔ 左右切割磁感线」，灵敏电流计指针分别有什么表现？', a: '上下运动顺着竖直磁感线，没有切割，指针不动（无电流）；左右水平运动切割磁感线，指针明显偏转（产生感应电流）！' },
    { q: '把开关断开，再让导体棒左右快速切割磁感线，灵敏电流计指针偏转吗？此时导体棒两端还有感应电压吗？', a: '指针不偏转（没有感应电流），因为电路未闭合；但导体棒两端依然存在感应电压！' },
    { q: '分别改变“导体棒运动方向（向左 vs 向右）”或“对调蹄形磁铁 N/S 极”，灵敏电流计指针的偏转方向怎么变？说明什么？', a: '只要改变运动方向或磁场方向其中之一，指针偏转方向就反向！说明感应电流的方向与导体切割磁感线方向和磁场方向有关。' },
    { q: '如果同时把运动方向和磁场方向都反向，感应电流方向会变吗？', a: '不变！（负负得正，同时改变两个方向，感应电流方向保持不变。）' },
    { q: '切换到【⚡ 手摇发电机（交流电）】，观察灵敏电流计指针为何不停左右摆动？发电机实现什么能量转化？', a: '线圈每转半圈切割磁感线方向就反向一次，所以产生方向周期性变化的交变电流（交流电）。发电机把机械能转化为电能（法拉第电磁感应原理）。' }
  ],

  design: {
    hook: {
      title: '没有电池，只靠一根铜棒在磁铁里一划，电流表竟然动了！',
      desc: '直接点「↔ 左右切割」让全班看见没有电源的闭合回路里指针左右大幅摆动，再立刻点「↕ 上下运动」指针瞬间归零，引出“切割磁感线”的核心奥秘！'
    },
    ladder: {
      title: '验证电路闭合 → 对比左右切割 vs 上下顺行 → 改变方向/磁极探电流方向 → 升华手摇发电机',
      desc: '逐项切换动作与磁极，边做边记录表格，最后切到「⚡ 手摇发电机」看机械能连续转化为交流电。'
    },
    pit: {
      title: '混淆电动机（通电受力，有电源）与发电机（电磁感应，无电源有电流计）',
      desc: '强调本实验电路中**没有电源**，只接灵敏电流计 G，是“磁生电”（机械能→电能），与电动机的“电生磁受力”完全相反。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['从“电能生磁（奥斯特），那磁能不能生电（法拉第）？”引出电磁感应实验。'] },
      { stage: '产生条件探究', mins: 18, color: '#2563eb', items: ['依次测试：静止、上下顺磁感线、左右切割、斜向切割、断开开关切割，逐条记录指针是否偏转，归纳三大条件。'] },
      { stage: '电流方向与发电机', mins: 16, color: '#7c3aed', items: ['对比向左切割 vs 向右切割、N 在上 vs S 在上，归纳感应电流方向的两个决定因素。', '切到「⚡ 手摇发电机」观察交流电指针周期左右摆动与小灯泡闪烁发光。'] },
      { stage: '易错对比与练习', mins: 6, color: '#0d9488', items: ['对比电动机 vs 发电机（有无电源、能量转化），用底栏「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '只要闭合电路的一部分导体在磁场中运动，就一定能产生感应电流。', why: '漏了关键词！必须做“切割磁感线”运动；如果顺着磁感线上下运动，不切割就不会产生感应电流。' },
    { wrong: '发电机和电动机原理一样，都是利用通电导体在磁场中受力运动。', why: '正好相反！电动机是通电导体在磁场中受力（电能→机械能）；发电机是电磁感应（机械能→电能）。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var ck = PHYS.circuit;

    var S = {
      mode: 'rod',       // 'rod' (切割磁感线) | 'gen' (手摇发电机)
      motion: 'cut',     // 'idle' | 'cut' (左右往复切割) | 'vert' (上下顺磁感线) | 'diag' (斜向切割)
      closed: true,
      magnetFlip: false, // false: N在上(红) S在下(蓝); true: S在上 N在下
      speed: 1.0,        // 0.5 ~ 2.0
      showField: true
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 5.5, 0), distance: 56, theta: 0.16, phi: 1.12, minDist: 28, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(54, 32));

    // 左侧：3D 蹄形磁铁（可翻转 N/S 极）
    var magGroup = new T.Group();
    magGroup.position.set(-10, 0, -2);
    magGroup.add(kit.makePlinth(18, 1.0, 14, 0x38bdf8));

    var horse = new T.Group();
    horse.position.set(0, 7.6, 0);
    var armTopMat = new T.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.25 });
    var armBotMat = new T.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.25 });
    var armTop = new T.Mesh(new T.BoxGeometry(11.5, 2.2, 5.8), armTopMat); armTop.position.set(1.2, 4.4, 0); armTop.castShadow = true; horse.add(armTop);
    var armBot = new T.Mesh(new T.BoxGeometry(11.5, 2.2, 5.8), armBotMat); armBot.position.set(1.2, -4.4, 0); armBot.castShadow = true; horse.add(armBot);
    var backTop = new T.Mesh(new T.BoxGeometry(2.6, 5.5, 5.8), armTopMat); backTop.position.set(-4.5, 2.75, 0); horse.add(backTop);
    var backBot = new T.Mesh(new T.BoxGeometry(2.6, 5.5, 5.8), armBotMat); backBot.position.set(-4.5, -2.75, 0); horse.add(backBot);
    magGroup.add(horse);

    // 磁极间竖直绿色磁感线
    var fieldLines = new T.Group();
    for (var fx = -2; fx <= 5.5; fx += 2.5) {
      for (var fz = -1.6; fz <= 1.6; fz += 3.2) {
        var fl = kit.cyl(0.08, 0.08, 6.6, 0x10b981, { transparent: true, opacity: 0.65 }, 8);
        fl.position.set(fx, 7.6, fz);
        fieldLines.add(fl);
      }
    }
    magGroup.add(fieldLines);

    // 铜导体棒 ab（模式 1）
    var rodGroup = new T.Group();
    rodGroup.position.set(2, 7.6, 0);
    var rodCopper = kit.cyl(0.45, 0.45, 9.6, 0xd97706, { metalness: 0.85, roughness: 0.22 }, 16);
    rodCopper.rotation.x = Math.PI / 2;
    rodGroup.add(rodCopper);
    magGroup.add(rodGroup);

    // 手摇发电机旋转铜线圈（模式 2）
    var genCoil = new T.Group();
    genCoil.position.set(2, 7.6, 0);
    genCoil.visible = false;
    var c1 = kit.box(5.6, 0.35, 0.35, 0xd97706, { metalness: 0.85 }); c1.position.z = 2.6; genCoil.add(c1);
    var c2 = kit.box(5.6, 0.35, 0.35, 0xd97706, { metalness: 0.85 }); c2.position.z = -2.6; genCoil.add(c2);
    var c3 = kit.box(0.35, 0.35, 5.6, 0xd97706, { metalness: 0.85 }); c3.position.x = 2.8; genCoil.add(c3);
    var c4 = kit.box(0.35, 0.35, 5.6, 0xd97706, { metalness: 0.85 }); c4.position.x = -2.8; genCoil.add(c4);
    var shaft = kit.cyl(0.25, 0.25, 9.5, 0x94a3b8, { metalness: 0.8 }, 12);
    shaft.rotation.z = Math.PI / 2; genCoil.add(shaft);
    magGroup.add(genCoil);

    scene.add(magGroup);

    // 右侧：开关 + 3D 45° 斜坡中零位灵敏电流计 G
    var sw = ck.makeSwitch();
    sw.group.position.set(6, 0, 9.5);
    scene.add(sw.group);

    // 3D 斜坡式灵敏电流计机身（复用 45° 斜坡几何）
    var galvGroup = new T.Group();
    galvGroup.position.set(14, 0, -4);
    galvGroup.add(kit.makePlinth(9.4, 0.7, 7.6, 0x10b981));
    var gProf = new T.Shape();
    gProf.moveTo(-3.0, 0); gProf.lineTo(3.4, 0); gProf.lineTo(3.4, 1.35);
    gProf.lineTo(1.75, 1.35); gProf.lineTo(-1.55, 4.65); gProf.lineTo(-3.0, 4.65); gProf.closePath();
    var gGeo = new T.ExtrudeGeometry(gProf, { depth: 8.2, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.16, bevelSegments: 3 });
    gGeo.translate(0, 0, -4.1); gGeo.rotateY(-Math.PI / 2);
    var gBody = new T.Mesh(gGeo, new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.42, roughness: 0.36 }));
    gBody.position.y = 0.7; gBody.castShadow = true; galvGroup.add(gBody);
    var galvTex = kit.makeCanvasTexture(320, 200);
    var gFace = new T.Mesh(new T.PlaneGeometry(7.1, 3.8), new T.MeshBasicMaterial({ map: galvTex }));
    gFace.position.set(0, 3.85, 0.28); gFace.rotation.x = -Math.PI / 4; galvGroup.add(gFace);
    scene.add(galvGroup);

    // 连接导线
    var wires = ck.makeWireSystem(scene);
    wires.addWire([[-8, 7.6, 2.8], [-2, 3.0, 8], [3.2, 1.9, 9.5]], 0xdc2626, 0);
    wires.addWire([[8.8, 1.9, 9.5], [16, 2.6, 5], [16.4, 2.4, -1.3]], 0x2563eb, 0);
    wires.addWire([[11.6, 2.4, -1.3], [4, 3.0, -7], [-8, 7.6, -6.8]], 0x1e293b, 0);

    var labPole = stage.addLabel('', function () { return new T.Vector3(-9, 14.2, -2); }, 'orange');
    var labRod  = stage.addLabel('', function () { return new T.Vector3(-8, 4.0, 4.5); }, 'blue');
    var labGalv = stage.addLabel('灵敏电流计 G', function () { return new T.Vector3(14, 6.8, -4); }, 'teal');

    ck.makeClickable(stage, [
      { obj: sw.group, onClick: function () { S.closed = !S.closed; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('灵敏电流计 G（中零位）', '左右偏转');
    insetCanvas.height = 172;
    var insetCtx = insetCanvas.getContext('2d');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="in-mode">' +
        '<button class="active" data-m="rod">🧲 导体棒切割磁感线</button>' +
        '<button data-m="gen">⚡ 手摇发电机（交流电）</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { S.mode = b.dataset.m; buildControls(); syncAll(); });
    });

    function drawGalvDial(c, w, h, defl) {
      // defl ∈ [-1, +1]（中零位）
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var cx = w / 2, cy = h * 0.84, r = Math.min(w * 0.42, h * 0.68);
      var startA = -Math.PI * 0.82, endA = -Math.PI * 0.18, span = endA - startA;

      c.strokeStyle = '#e2e8f0'; c.lineWidth = Math.max(2, r * 0.045);
      c.beginPath(); c.arc(cx, cy, r, startA, endA); c.stroke();

      for (var i = -6; i <= 6; i++) {
        var frac = (i + 6) / 12;
        var a = startA + frac * span;
        var maj = i % 2 === 0;
        c.strokeStyle = i === 0 ? '#0d9488' : (maj ? '#0f172a' : '#64748b');
        c.lineWidth = i === 0 ? 2.5 : (maj ? 2 : 1);
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * (r * (maj ? 0.78 : 0.86)), cy + Math.sin(a) * (r * (maj ? 0.78 : 0.86)));
        c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        c.stroke();
        if (maj) {
          c.fillStyle = i === 0 ? '#0d9488' : '#334155';
          c.font = 'bold ' + Math.round(r * 0.16) + 'px sans-serif';
          c.textAlign = 'center'; c.textBaseline = 'middle';
          c.fillText(String(Math.abs(i / 2)), cx + Math.cos(a) * (r * 0.62), cy + Math.sin(a) * (r * 0.62));
        }
      }
      c.fillStyle = '#0d9488'; c.font = 'bold ' + Math.round(r * 0.30) + 'px sans-serif'; c.textAlign = 'center';
      c.fillText('G', cx, cy - r * 0.25);

      var clamped = Math.max(-1, Math.min(1, defl));
      var na = -Math.PI / 2 + clamped * (span / 2);
      c.strokeStyle = Math.abs(clamped) > 0.04 ? '#ef4444' : '#334155';
      c.lineWidth = Math.max(2, r * 0.032);
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * r * 0.92, cy + Math.sin(na) * r * 0.92); c.stroke();
      c.fillStyle = '#1e293b'; c.beginPath(); c.arc(cx, cy, Math.max(4, r * 0.075), 0, Math.PI * 2); c.fill();

      c.fillStyle = Math.abs(clamped) > 0.04 ? '#dc2626' : '#64748b';
      c.font = 'bold 11px sans-serif';
      c.fillText(Math.abs(clamped) > 0.04 ? (clamped > 0 ? '→ 指针右偏（有感应电流！）' : '← 指针左偏（电流反向！）') : '0 · 无感应电流', cx, h - 10);
    }

    function buildControls() {
      if (S.mode === 'rod') {
        ctx.setHint('切换导体棒的运动方式（左右切割 vs 上下顺磁感线）与开关/磁极，观察灵敏电流计 G 偏转');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>导体运动与磁场控制</h5>' +
            '<div class="ctrl-row"><span>运动方式</span><div class="seg" id="in-mot"><button data-m="cut">↔ 左右切割</button><button data-m="vert">↕ 上下顺行</button><button data-m="diag">↗ 斜向切割</button><button data-m="idle">⏸ 静止</button></div></div>' +
            '<div class="ctrl-row"><span>切割速度</span><div class="slider-wrap"><input id="in-spd" type="range" min="0.5" max="2" step="0.25"><output id="in-spdo"></output></div></div>' +
            '<div style="display:flex;gap:6px;margin:6px 0;">' +
              '<button class="btn small primary" id="in-sw" style="flex:1;"></button>' +
              '<button class="btn small" id="in-flip" style="flex:1;">🔁 对调 N/S 极</button>' +
            '</div>' +
            '<label class="toggle"><span>显示绿色磁感线（N → S）</span><input type="checkbox" id="in-fld" checked></label>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>电磁感应条件检验</h5>' +
            '<div class="check-list" id="in-checks"></div>' +
            '<div class="result-box" id="in-res"></div>' +
            '<button class="btn primary block" id="in-rec" style="margin-top:8px;">📝 记录当前现象</button>' +
          '</div>';
        ctx.sideLabEl.querySelectorAll('#in-mot button').forEach(function (b) { b.addEventListener('click', function () { S.motion = b.dataset.m; syncAll(); }); });
        ctx.sideLabEl.querySelector('#in-spd').addEventListener('input', function (e) { S.speed = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#in-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
        ctx.sideLabEl.querySelector('#in-flip').addEventListener('click', function () { S.magnetFlip = !S.magnetFlip; syncAll(); });
        ctx.sideLabEl.querySelector('#in-fld').addEventListener('change', function (e) { S.showField = e.target.checked; syncAll(); });
        ctx.sideLabEl.querySelector('#in-rec').addEventListener('click', function () {
          var mMap = { cut: '左右切割', vert: '上下顺行', diag: '斜向切割', idle: '静止' };
          var hasI = S.closed && (S.motion === 'cut' || S.motion === 'diag');
          records.push({ sw: S.closed ? '闭合' : '断开', mot: mMap[S.motion], mag: S.magnetFlip ? 'S上N下' : 'N上S下', res: hasI ? '✓ 偏转(有电流)' : '✗ 不偏转' });
          renderData();
          ctx.toast('已记录现象：' + records[records.length - 1].res);
        });
      } else {
        ctx.setHint('手摇发电机模式：线圈在磁场中持续转动，每转半圈切割方向反转一次 → 产生交变电流（AC）');
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>手摇发电机转速控制</h5>' +
            '<div class="ctrl-row"><span>摇动转速</span><div class="slider-wrap"><input id="in-spd" type="range" min="0.5" max="2.5" step="0.25"><output id="in-spdo"></output></div></div>' +
            '<div style="display:flex;gap:6px;margin:6px 0;">' +
              '<button class="btn small primary" id="in-sw" style="flex:1;"></button>' +
              '<button class="btn small" id="in-flip" style="flex:1;">🔁 对调 N/S 极</button>' +
            '</div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>发电机原理与能量转化</h5>' +
            '<div class="check-list" id="in-checks"></div>' +
            '<div class="result-box" id="in-res"></div>' +
          '</div>';
        ctx.sideLabEl.querySelector('#in-spd').addEventListener('input', function (e) { S.speed = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#in-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
        ctx.sideLabEl.querySelector('#in-flip').addEventListener('click', function () { S.magnetFlip = !S.magnetFlip; syncAll(); });
      }
    }

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.sw + '</td><td>' + r.mot + '</td><td><b>' + r.res + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">测试不同运动方向与开关状态后点击记录。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">电磁感应实验记录表</strong>' +
          (records.length ? '<button class="btn small" id="in-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>开关</th><th>导体运动</th><th>电流计 G</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#in-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      rodGroup.visible = S.mode === 'rod';
      genCoil.visible  = S.mode === 'gen';
      fieldLines.visible = S.showField;
      sw.setClosed(S.closed);

      // 磁铁颜色对调
      armTopMat.color.setHex(S.magnetFlip ? 0x2563eb : 0xef4444);
      armBotMat.color.setHex(S.magnetFlip ? 0xef4444 : 0x2563eb);

      labPole.set(S.magnetFlip ? '蹄形磁铁：S 极在上 · N 极在下' : '蹄形磁铁：N 极在上 · S 极在下');
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mode); });

      var swBtn = ctx.sideLabEl.querySelector('#in-sw');
      swBtn.textContent = S.closed ? '🟢 电路已闭合' : '⚪ 电路已断开';
      swBtn.classList.toggle('primary', S.closed);
      ctx.sideLabEl.querySelector('#in-spd').value = S.speed;
      ctx.sideLabEl.querySelector('#in-spdo').textContent = S.speed.toFixed(2) + '×';

      if (S.mode === 'rod') {
        ctx.sideLabEl.querySelectorAll('#in-mot button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.motion); });
        var cuts = S.motion === 'cut' || S.motion === 'diag';
        var hasI = S.closed && cuts;
        ctx.sideLabEl.querySelector('#in-checks').innerHTML =
          '<div class="check ' + (S.closed ? 'ok' : 'bad') + '">' + (S.closed ? '✓ 条件1：闭合电路' : '✗ 电路已断开 → 无感应电流') + '</div>' +
          '<div class="check ' + (cuts ? 'ok' : 'bad') + '">' + (cuts ? '✓ 条件2：导体棒正在切割竖直磁感线' : (S.motion === 'vert' ? '✗ 上下顺着磁感线运动，未切割 → 无感应电流' : '○ 导体棒静止 → 无感应电流')) + '</div>';
        ctx.sideLabEl.querySelector('#in-res').innerHTML =
          '<div>结果：<b>' + (hasI ? '⚡ 产生感应电流（指针随切割方向左右偏转）' : '无感应电流（指针指 0）') + '</b></div>';
      } else {
        ctx.sideLabEl.querySelector('#in-checks').innerHTML =
          '<div class="check ' + (S.closed ? 'ok' : 'bad') + '">' + (S.closed ? '✓ 线圈持续切割磁感线 → 产生交变电流 (AC)' : '✗ 开关断开 → 无法输出电流') + '</div>';
        ctx.sideLabEl.querySelector('#in-res').innerHTML =
          '<div>原理：<b>法拉第电磁感应</b> · 能量转化：<b>机械能 → 电能</b></div>';
      }
    }

    var tAnim = 0, curDefl = 0;
    stage.onFrame(function (dt) {
      sw.tick(dt);
      tAnim += dt * S.speed * 2.4;
      var polSign = S.magnetFlip ? -1 : 1;
      var targetDefl = 0;

      if (S.mode === 'rod') {
        if (S.motion === 'cut') {
          rodGroup.position.set(2 + Math.sin(tAnim) * 3.4, 7.6, 0);
          if (S.closed) targetDefl = Math.cos(tAnim) * 0.55 * S.speed * polSign;
        } else if (S.motion === 'vert') {
          rodGroup.position.set(2, 7.6 + Math.sin(tAnim) * 2.0, 0);
          targetDefl = 0;
        } else if (S.motion === 'diag') {
          rodGroup.position.set(2 + Math.sin(tAnim) * 2.6, 7.6 + Math.sin(tAnim) * 1.6, 0);
          if (S.closed) targetDefl = Math.cos(tAnim) * 0.42 * S.speed * polSign;
        } else {
          rodGroup.position.set(2, 7.6, 0);
          targetDefl = 0;
        }
        labRod.set('导体棒 ab (' + (S.motion === 'cut' ? '左右切割' : (S.motion === 'vert' ? '上下顺行' : (S.motion === 'diag' ? '斜向切割' : '静止'))) + ')');
      } else {
        genCoil.rotation.x = tAnim;
        if (S.closed) targetDefl = Math.sin(tAnim) * 0.65 * Math.min(1.5, S.speed) * polSign;
        labRod.set('手摇发电机线圈（交变电流）');
      }

      curDefl += (targetDefl - curDefl) * Math.min(1, dt * 14);
      drawGalvDial(galvTex.ctx, 320, 200, curDefl);
      galvTex.needsUpdate = true;
      drawGalvDial(insetCtx, insetCanvas.width, insetCanvas.height, curDefl);

      ctx.setReadouts([
        { label: '电路', value: S.closed ? '闭合' : '断开' },
        { label: '感应电流', value: Math.abs(curDefl) > 0.05 ? (curDefl > 0 ? '正向 →' : '← 反向') : '0 (无)' }
      ]);
    });

    buildControls();
    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'rod'; S.motion = 'cut'; S.closed = true; S.magnetFlip = false; S.speed = 1.0; S.showField = true;
        buildControls(); syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
