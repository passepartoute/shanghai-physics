/* =========================================================
   3D 互动实验模块：#21 探究通电螺线管外部磁场的方向（沪科版九年级 17.2）
   - 深空光学面包板 + 3D 真实螺旋铜线圈螺线管 + 8 枚可同步偏转的 3D 小磁针
   - 支持开关通断、调换电源正负极（观察所有小磁针 180° 翻转）、显示发光 3D 磁感线
   ========================================================= */
PHYS.registerExperiment('solenoid', {
  questions: [
    { q: '闭合开关后，观察螺线管周围 8 枚小磁针的指向以及磁感线分布，通电螺线管外部的磁场与什么磁体的磁场相似？', a: '与条形磁体的磁场非常相似！两端分别相当于条形磁体的 N 极和 S 极。' },
    { q: '为什么实验中要在螺线管周围放置小磁针（或撒铁屑）？小磁针静止时哪一极的指向规定为该点的磁场方向？', a: '磁场看不见摸不着，用小磁针的偏转来显示磁场存在与方向（转换法）。物理学规定小磁针静止时北极（N 极，红色端）所指的方向为该点磁场方向。' },
    { q: '点击「🔁 调换电源正负极」改变电流方向，观察所有小磁针的偏转和螺线管 N/S 极的变化，说明什么？', a: '所有小磁针全部翻转 180°，螺线管的 N、S 极也对调！说明通电螺线管的极性（外部磁场方向）与电流方向有关。' },
    { q: '怎样用“安培定则（右手螺旋定则）”判断通电螺线管的 N 极？', a: '用右手握住螺线管，让弯曲的四指指向螺线管中电流的方向，那么大拇指所指的那一端就是通电螺线管的 N 极！' },
    { q: '在螺线管外部，磁感线是从哪个极出发回到哪个极的？在螺线管内部呢？', a: '在外部，磁感线从 N 极出发回到 S 极；在内部，磁感线从 S 极指向 N 极，形成闭合曲线。' },
    { q: '如果在螺线管中插入一根铁芯（制成电磁铁），或者增大电流、增加线圈匝数，磁场强弱会怎么变化？', a: '磁场会明显增强！通电螺线管的磁性强弱与电流大小、线圈匝数以及有无铁芯有关。' }
  ],

  design: {
    hook: {
      title: '没有永磁铁，通电的一瞬间 8 枚小磁针同时齐刷刷转向！',
      desc: '先在断开状态让学生看小磁针杂乱/朝地磁北极指向，闭合开关一瞬间 8 枚小磁针齐刷刷排成闭合弧线，再点“调换电源正负极”全场 180° 瞬间反转，视觉震撼极强！'
    },
    ladder: {
      title: '观察 8 枚小磁针指向 → 对比条形磁体磁感线 → 调换正负极看极性反转 → 掌握安培定则',
      desc: '结合 3D 发光磁感线和右上角 2D 安培定则示意图，帮学生彻底突破“绕线方向 + 右手握拳判断 N 极”这一空间想象难点。'
    },
    pit: {
      title: '用左手握拳、小磁针 N 极指向看反、以为磁感线真实存在',
      desc: '反复强调必须用**右手**，且磁感线是为了形象描述磁场而人为假想的曲线，不是真实存在的物质。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['回顾奥斯特实验：一根直导线周围磁场很弱，把导线绕成螺线管会怎样？'] },
      { stage: '磁场分布探究', mins: 18, color: '#2563eb', items: ['闭合开关观察 8 枚小磁针红端（N 极）指向，打开「显示 3D 磁感线」对比条形磁体磁场。', '记录左端/右端磁极。'] },
      { stage: '调换电流与安培定则', mins: 16, color: '#7c3aed', items: ['点击「🔁 调换电源正负极」观察 8 枚小磁针瞬间 180° 翻转并记录。', '对照右上角示意图全班伸出右手共同演练安培定则（四指沿电流、拇指指 N 极）。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '磁感线是磁场中真实存在的线条。', why: '错！磁场是真实存在的特殊物质，但磁感线是为了形象描述磁场而引入的模型（假想曲线），并不真实存在。' },
    { wrong: '通电螺线管内部的小磁针 N 极也是从 N 极指向 S 极。', why: '错！外部磁感线 N→S，但内部磁感线是 S→N，所以放在螺线管内部的小磁针 N 极指向螺线管的 N 极。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var ck = PHYS.circuit;

    var S = {
      closed: true,
      reversed: false, // false: 右端 N 极, 左端 S 极; true: 左端 N 极, 右端 S 极
      showField: true
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 3.5, 0), distance: 56, theta: 0.14, phi: 0.94, minDist: 28, maxDist: 105
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(54, 34));

    // 中央通电螺线管（绝缘管 + 真实 3D 铜螺旋线圈）
    var solGroup = new T.Group();
    solGroup.position.set(0, 0, -3);
    solGroup.add(kit.makePlinth(20, 1.0, 9.6, 0x38bdf8));

    var coreTube = kit.cyl(2.6, 2.6, 16, 0xe2e8f0, { transparent: true, opacity: 0.55, roughness: 0.3 }, 28);
    coreTube.rotation.z = Math.PI / 2; coreTube.position.y = 4.6; solGroup.add(coreTube);

    // 生成真实 3D 螺旋铜线（10 匝）
    var helixPts = [];
    var turns = 10, steps = 160;
    for (var i = 0; i <= steps; i++) {
      var u = i / steps;
      var ang = u * turns * Math.PI * 2;
      helixPts.push(new T.Vector3(-7.4 + u * 14.8, 4.6 + Math.sin(ang) * 2.85, Math.cos(ang) * 2.85));
    }
    var coilCurve = new T.CatmullRomCurve3(helixPts);
    var coilMesh = new T.Mesh(
      new T.TubeGeometry(coilCurve, 220, 0.28, 8, false),
      new T.MeshStandardMaterial({ color: 0xd97706, metalness: 0.82, roughness: 0.24 })
    );
    coilMesh.castShadow = true;
    solGroup.add(coilMesh);
    scene.add(solGroup);

    // 电池与开关
    var battery = ck.makeBattery(2);
    battery.group.position.set(-9, 0, 11.5);
    scene.add(battery.group);

    var sw = ck.makeSwitch();
    sw.group.position.set(11, 0, 11.5);
    scene.add(sw.group);

    var wires = ck.makeWireSystem(scene);

    // 8 枚 3D 小磁针（红端 N 极 + 蓝端 S 极）
    var COMPASS_POS = [
      { x: -16, z: -3 }, { x: 16, z: -3 },
      { x: 0, z: -13 },  { x: 0, z: 5.2 },
      { x: -11, z: -12 }, { x: 11, z: -12 },
      { x: -11, z: 5.0 }, { x: 11, z: 5.0 }
    ];
    var compasses = COMPASS_POS.map(function (pos) {
      var g = new T.Group();
      g.position.set(pos.x, 0, pos.z);
      var dial = kit.cyl(2.1, 2.2, 0.5, 0xf8fafc, { roughness: 0.4 }, 24);
      dial.position.y = 0.25; g.add(dial);
      var rim = new T.Mesh(new T.TorusGeometry(2.15, 0.14, 8, 24), new T.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 }));
      rim.rotation.x = Math.PI / 2; rim.position.y = 0.5; g.add(rim);

      var needlePivot = new T.Group();
      needlePivot.position.y = 0.78;
      // 红半针 (+X 方向为 N 极)
      var redCone = new T.Mesh(new T.ConeGeometry(0.42, 1.65, 8), new T.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.35 }));
      redCone.rotation.z = -Math.PI / 2; redCone.position.x = 0.82; needlePivot.add(redCone);
      // 蓝半针 (-X 方向为 S 极)
      var blueCone = new T.Mesh(new T.ConeGeometry(0.42, 1.65, 8), new T.MeshStandardMaterial({ color: 0x3b82f6 }));
      blueCone.rotation.z = Math.PI / 2; blueCone.position.x = -0.82; needlePivot.add(blueCone);
      g.add(needlePivot);
      scene.add(g);
      return { x: pos.x, z: pos.z, pivot: needlePivot, curAngle: 0 };
    });

    // 发光 3D 外部磁感线环
    var fieldGroup = new T.Group();
    [-1, 1].forEach(function (side) {
      [7.2, 11.4].forEach(function (amp) {
        var pts = [];
        for (var k = 0; k <= 32; k++) {
          var t = k / 32;
          var ang = t * Math.PI;
          pts.push(new T.Vector3(Math.cos(ang) * 11.5, 4.6, -3 + side * Math.sin(ang) * amp));
        }
        var curve = new T.CatmullRomCurve3(pts);
        var line = new T.Mesh(
          new T.TubeGeometry(curve, 36, 0.11, 6, false),
          new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55 })
        );
        fieldGroup.add(line);
      });
    });
    scene.add(fieldGroup);

    var labL = stage.addLabel('', function () { return new T.Vector3(-10.5, 8.2, -3); }, 'orange');
    var labR = stage.addLabel('', function () { return new T.Vector3(10.5, 8.2, -3); }, 'blue');
    var labSw = stage.addLabel('', function () { return new T.Vector3(11, 4.2, 11.5); }, '');

    ck.makeClickable(stage, [
      { obj: sw.group, onClick: function () { S.closed = !S.closed; syncAll(); } }
    ]);

    var insetCanvas = ctx.useInset('安培定则与磁极图', '右手螺旋');
    insetCanvas.height = 172;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('点击开关或「调换电源正负极」，观察周围 8 枚小磁针红端（N 极）同步 180° 偏转');

    // 计算点 (x, z) 处的偶极子磁场水平方向角（N 极方向）
    function fieldAngleAt(x, z) {
      if (!S.closed) return Math.PI / 2; // 断电时统一指向地磁北(-Z)
      var dir = S.reversed ? -1 : 1;     // +1: 右端N(+7.5), 左端S(-7.5); -1: 左端N, 右端S
      var nx = dir * 7.5, sx = -dir * 7.5, cz = -3;
      var dxN = x - nx, dzN = z - cz, rN = Math.pow(dxN * dxN + dzN * dzN + 4, 1.5);
      var dxS = x - sx, dzS = z - cz, rS = Math.pow(dxS * dxS + dzS * dzS + 4, 1.5);
      var bx = dxN / rN - dxS / rS;
      var bz = dzN / rN - dzS / rS;
      return Math.atan2(-bz, bx);
    }

    function rebuildWires() {
      wires.clear();
      var bPos = ck.worldPos(battery.group, battery.posLocal);
      var bNeg = ck.worldPos(battery.group, battery.negLocal);
      var sL = ck.worldPos(sw.group, sw.leftLocal), sR = ck.worldPos(sw.group, sw.rightLocal);
      var coilL = new T.Vector3(-7.4, 2.2, -0.2);
      var coilR = new T.Vector3(7.4, 2.2, -0.2);

      var sign = S.reversed ? -1 : 1;
      wires.addWire([bPos, [2, 2.2, 11.5], sL], 0xdc2626, sign);
      if (!S.reversed) {
        wires.addWire([sR, [18, 2.4, 6], [10, 2.4, 1], coilR], 0xdc2626, 1);
        wires.addWire([coilL, [-18, 2.4, 3], [-19, 2.4, 11.5], bNeg], 0x1e293b, 1);
      } else {
        wires.addWire([sR, [18, 2.4, 8], [-4, 2.6, 5], coilL], 0xdc2626, 1);
        wires.addWire([coilR, [15, 2.4, 2], [-18, 2.4, 8], bNeg], 0x1e293b, 1);
      }
    }

    function drawAmpereInset() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var cx = w / 2, cy = h * 0.50;

      // 螺线管示意框
      c.fillStyle = '#f1f5f9'; c.strokeStyle = '#64748b'; c.lineWidth = 2;
      c.fillRect(cx - 50, cy - 20, 100, 40); c.strokeRect(cx - 50, cy - 20, 100, 40);
      // 绕线与正面电流箭头
      c.strokeStyle = '#d97706'; c.lineWidth = 2.4;
      for (var k = -36; k <= 36; k += 18) {
        c.beginPath(); c.moveTo(cx + k, cy - 22); c.lineTo(cx + k + 8, cy + 22); c.stroke();
      }

      if (S.closed) {
        var leftPol = S.reversed ? 'N' : 'S';
        var rightPol = S.reversed ? 'S' : 'N';
        c.fillStyle = leftPol === 'N' ? '#ef4444' : '#2563eb';
        c.font = 'bold 20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(leftPol, cx - 68, cy);
        c.fillStyle = rightPol === 'N' ? '#ef4444' : '#2563eb';
        c.fillText(rightPol, cx + 68, cy);

        // 外部磁感线上下两弧
        c.strokeStyle = '#0ea5e9'; c.lineWidth = 1.5; c.setLineDash([4, 3]);
        c.beginPath(); c.ellipse(cx, cy, 74, 48, 0, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);

        c.fillStyle = '#0f172a'; c.font = 'bold 11px sans-serif';
        c.fillText('右手四指沿正面电流' + (S.reversed ? '向上' : '向下') + ' → 拇指指' + (S.reversed ? '左(N)' : '右(N)'), cx, h - 10);
      } else {
        c.fillStyle = '#64748b'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
        c.fillText('开关断开 · 无电流磁场', cx, h - 12);
      }
      c.fillStyle = '#2563eb'; c.font = 'bold 10.5px sans-serif'; c.textAlign = 'center';
      c.fillText('红端 = 小磁针 N 极（外部 N → S）', cx, 14);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>电流与磁场控制</h5>' +
        '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
          '<button class="btn small primary" id="so-sw" style="flex:1;"></button>' +
          '<button class="btn small" id="so-rev" style="flex:1;">🔁 调换电源正负极</button>' +
        '</div>' +
        '<label class="toggle"><span>显示 3D 外部磁感线（N → S）</span><input type="checkbox" id="so-fld" checked></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>安培定则判定</h5>' +
        '<div class="check-list" id="so-checks"></div>' +
        '<div class="result-box" id="so-res"></div>' +
        '<button class="btn primary block" id="so-rec" style="margin-top:8px;">📝 记录当前磁极</button>' +
      '</div>';

    ctx.sideLabEl.querySelector('#so-sw').addEventListener('click', function () { S.closed = !S.closed; syncAll(); });
    ctx.sideLabEl.querySelector('#so-rev').addEventListener('click', function () { S.reversed = !S.reversed; syncAll(); });
    ctx.sideLabEl.querySelector('#so-fld').addEventListener('change', function (e) { S.showField = e.target.checked; syncAll(); });
    ctx.sideLabEl.querySelector('#so-rec').addEventListener('click', function () {
      if (!S.closed) { ctx.toast('请先闭合开关通电后再记录磁极'); return; }
      records.push({ cur: S.reversed ? '反向(左进右出)' : '正向(右进左出)', left: S.reversed ? 'N 极' : 'S 极', right: S.reversed ? 'S 极' : 'N 极' });
      renderData();
      ctx.toast('已记录当前电流方向与螺线管极性');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.cur + '</td><td><b>' + r.left + '</b></td><td><b>' + r.right + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">分别记录正接与反接电源时的左、右端磁极。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">螺线管极性记录表</strong>' +
          (records.length ? '<button class="btn small" id="so-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>电流方向</th><th>左端</th><th>右端</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#so-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      sw.setClosed(S.closed);
      fieldGroup.visible = S.closed && S.showField;
      rebuildWires();

      labSw.set('开关：' + (S.closed ? '已闭合' : '断开'));
      labL.set(S.closed ? ('左端：' + (S.reversed ? 'N 极 (红)' : 'S 极 (蓝)')) : '左端：无磁性');
      labR.set(S.closed ? ('右端：' + (S.reversed ? 'S 极 (蓝)' : 'N 极 (红)')) : '右端：无磁性');

      ctx.setReadouts([
        { label: '左端', value: S.closed ? (S.reversed ? 'N 极' : 'S 极') : '无磁' },
        { label: '右端', value: S.closed ? (S.reversed ? 'S 极' : 'N 极') : '无磁' }
      ]);

      var swBtn = ctx.sideLabEl.querySelector('#so-sw');
      swBtn.textContent = S.closed ? '🟢 开关已闭合' : '⚪ 开关已断开';
      swBtn.classList.toggle('primary', S.closed);

      ctx.sideLabEl.querySelector('#so-checks').innerHTML =
        '<div class="check ' + (S.closed ? 'ok' : 'info') + '">' +
          (S.closed ? '✓ 已通电：8 枚小磁针红端（N 极）沿外部磁感线 N → S 排列' : '○ 已断电：磁场消失，小磁针恢复地磁指向') + '</div>';
      ctx.sideLabEl.querySelector('#so-res').innerHTML =
        '<div>极性：<b>' + (S.closed ? (S.reversed ? '左端 N 极 · 右端 S 极' : '左端 S 极 · 右端 N 极') : '未通电') + '</b></div>' +
        '<div>结论：通电螺线管外部磁场与<b>条形磁体</b>相似，极性与<b>电流方向</b>有关。</div>';
      drawAmpereInset();
    }

    stage.onFrame(function (dt) {
      sw.tick(dt);
      wires.tick(dt, S.closed, 0.35);
      compasses.forEach(function (cp) {
        var target = fieldAngleAt(cp.x, cp.z);
        var diff = target - cp.curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        cp.curAngle += diff * Math.min(1, dt * 8);
        cp.pivot.rotation.y = cp.curAngle;
      });
    });

    renderData();
    syncAll();

    return {
      reset: function () { S.closed = true; S.reversed = false; S.showField = true; ctx.sideLabEl.querySelector('#so-fld').checked = true; syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
