/* =========================================================
   3D 互动实验模块：#04 探究水在沸腾前后温度变化的特点（沪科版九年级 12.3）
   - 3D 铁架台 + 石棉网 + 发光闪烁酒精灯 + 透明烧杯（沸腾前气泡上升变小、沸腾时上升变大！）
   - 支持加纸板盖（缩短加热时间）、撤走酒精灯（验证沸腾需持续吸热）、切换高原低气压沸点 96°C
   - 右上角实时绘制温度—时间（T-t）沸腾特征图像
   ========================================================= */
PHYS.registerExperiment('boiling', {
  questions: [
    { q: '组装加热装置时，应该“自下而上”还是“自上而下”安装？为什么要垫石棉网？', a: '必须自下而上安装（先放酒精灯确定外焰高度，再调铁圈和烧杯，最后挂温度计）。石棉网使烧杯底部受热均匀。' },
    { q: '仔细观察 3D 烧杯里的气泡：水沸腾前和沸腾时，气泡上升过程中的体积变化有什么截然不同的特点？', a: '沸腾前：气泡上升过程中越来越小（上面水温低，水蒸气液化）；沸腾时：大量气泡上升过程中越来越大，到水面破裂！' },
    { q: '水沸腾后继续用酒精灯加热，观察温度计和右上角 T–t 图像：水温还会继续升高吗？说明水沸腾有什么特点？', a: '水温保持在沸点（100°C）不再升高！水沸腾的特点是：不断吸热，但温度保持不变。' },
    { q: '现在点击「撤走酒精灯」，观察烧杯里的沸腾现象会怎样？这说明沸腾必须同时满足哪两个条件？', a: '撤灯后水很快停止沸腾！说明沸腾必须同时满足两个条件：① 温度达到沸点；② 能够继续吸热。' },
    { q: '烧杯上方冒出的大量“白气”是水蒸气吗？它是怎么形成的？', a: '不是水蒸气！水蒸气无色透明看不见；“白气”是高温水蒸气遇冷空气液化形成的小水珠。' },
    { q: '把气压切到“高原低气压”，发现水在 96°C 就沸腾了！这说明液体的沸点与气压有什么关系？', a: '气压越低，液体的沸点越低（气压越高沸点越高，高压锅就是利用增大气压提高沸点来更快煮熟食物的）。' }
  ],

  design: {
    hook: {
      title: '沸腾前气泡越升越小，沸腾时气泡越升越大，亲眼看清！',
      desc: '直接点「5× 加速加热」让全班亲眼看见 92°C 时小气泡半路消失、100°C 瞬间气泡越涨越大直冲水面，同步画出经典的“先升后平”T–t 图像。'
    },
    ladder: {
      title: '自下而上装器材 → 观察沸腾前升温与气泡 → 沸腾恒温平台 → 撤灯停沸验证吸热',
      desc: '利用「加纸板盖」与「高原低气压 96°C」开关，一次性把本实验所有中考变形考点讲全。'
    },
    pit: {
      title: '“白气”是液化小水珠不是水蒸气；沸腾时吸热但温度不变',
      desc: '撤走酒精灯演示“温度虽仍在沸点附近，但不再吸热立即停止沸腾”，彻底区分“达到沸点”和“继续吸热”两个必要条件。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['强调自下而上组装器材（外焰加热、石棉网受热均匀、加纸板盖减少散热）。'] },
      { stage: '升温与沸腾观察', mins: 20, color: '#2563eb', items: ['启动 5× 加热，每 0.5 min 自动采点绘制 T-t 图像，对比沸腾前（气泡变小、温度上升）与沸腾时（气泡变大、温度恒定）。'] },
      { stage: '条件验证与拓展', mins: 14, color: '#7c3aed', items: ['点击「撤走酒精灯」验证必须持续吸热；切换「高原低气压」演示 96°C 沸点；辨析“白气”本质。'] },
      { stage: '随堂练习', mins: 6, color: '#0d9488', items: ['用底栏「边做边问」放大投屏提问。'] }
    ]
  },

  pitfalls: [
    { wrong: '水沸腾时继续加大火力加热，水温会升到 100°C 以上。', why: '错！标准大气压下水沸腾时不断吸热但温度保持在 100°C 不变，加大火力只会让沸腾更剧烈（汽化更快）。' },
    { wrong: '烧杯口上方冒出的“白气”是水沸腾产生的水蒸气。', why: '错！水蒸气是无色透明气体肉眼看不见，“白气”是水蒸气遇冷液化形成的小水珠。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var S = {
      heating: true,
      hasLid: true,
      boilPoint: 100,   // 100(标准大气压) | 96(高原低气压)
      speed: 5,         // 1x | 5x 时间加速
      timeMin: 0,       // 已加热时间 (min)
      temp: 88.0        // 初始水温 88°C
    };
    var curvePts = [{ t: 0, temp: 88.0 }];
    var lastSampleMin = 0;

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 14, 0), distance: 56, theta: 0.16, phi: 1.24, minDist: 28, maxDist: 100
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(46, 28));

    // 铁架台 + 石棉网圈
    var stand = mk.makeStand(32);
    stand.position.set(-4, 0, 0);
    scene.add(stand);

    var ring = new T.Mesh(new T.TorusGeometry(4.8, 0.25, 10, 32), new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.75 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(1, 9.6, 0); scene.add(ring);
    var gauze = kit.cyl(4.8, 4.8, 0.22, 0xcbd5e1, { roughness: 0.8 }, 24);
    gauze.position.set(1, 9.8, 0); scene.add(gauze);

    // 酒精灯
    var lampGroup = new T.Group();
    lampGroup.position.set(1, 0, 0);
    var lampBody = kit.cyl(2.4, 3.0, 4.4, 0xe2e8f0, { transparent: true, opacity: 0.65, roughness: 0.15 }, 24);
    lampBody.position.y = 2.2; lampGroup.add(lampBody);
    var lampNeck = kit.cyl(0.9, 1.0, 1.1, 0xd4a448, { metalness: 0.75 }, 16);
    lampNeck.position.y = 4.9; lampGroup.add(lampNeck);
    var flameGeo = new T.SphereGeometry(0.9, 14, 14); flameGeo.scale(0.8, 2.2, 0.8);
    var flame = new T.Mesh(flameGeo, new T.MeshBasicMaterial({ color: 0xff8c1a, transparent: true, opacity: 0.92 }));
    flame.position.y = 6.9; lampGroup.add(flame);
    var flameLight = new T.PointLight(0xff9933, 1.4, 28);
    flameLight.position.y = 7.2; lampGroup.add(flameLight);
    scene.add(lampGroup);

    // 透明烧杯与水
    var beaker = mk.makeBeaker(4.6, 11.2);
    beaker.group.position.set(1, 10.0, 0);
    beaker.setLiquid(7.6, 'water');
    scene.add(beaker.group);

    // 纸板盖
    var lid = kit.cyl(4.9, 4.9, 0.3, 0xd97706, { roughness: 0.75 }, 28);
    lid.position.set(1, 21.3, 0);
    scene.add(lid);

    // 悬挂温度计
    var tTube = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 16, 14), new T.MeshPhysicalMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.5 }));
    tTube.position.set(1, 21.5, 0); scene.add(tTube);
    var tBulb = new T.Mesh(new T.SphereGeometry(0.55, 12, 12), new T.MeshStandardMaterial({ color: 0xef4444 }));
    tBulb.position.set(1, 13.6, 0); scene.add(tBulb);
    var tCol = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 1, 10), new T.MeshBasicMaterial({ color: 0xef4444 }));
    scene.add(tCol);

    // 3D 上升气泡粒子池（沸腾前越升越小，沸腾时越升越大！）
    var bubbles = [];
    var bGeo = new T.SphereGeometry(0.35, 10, 10);
    var bMat = new T.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.75 });
    for (var i = 0; i < 24; i++) {
      var bm = new T.Mesh(bGeo, bMat);
      var ang = Math.random() * Math.PI * 2, rad = Math.random() * 3.2;
      bm.userData = { x: 1 + Math.cos(ang) * rad, z: Math.sin(ang) * rad, h: Math.random(), spd: 0.35 + Math.random() * 0.45 };
      scene.add(bm);
      bubbles.push(bm);
    }

    // 3D “白气”蒸汽团
    var steams = [];
    var stGeo = new T.SphereGeometry(1.1, 12, 12);
    for (var j = 0; j < 10; j++) {
      var sm = new T.Mesh(stGeo, new T.MeshBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.25, depthWrite: false }));
      sm.userData = { x: 1 + (Math.random() - 0.5) * 3, z: (Math.random() - 0.5) * 3, h: Math.random(), spd: 0.28 + Math.random() * 0.2 };
      scene.add(sm);
      steams.push(sm);
    }

    var labTemp = stage.addLabel('', function () { return new T.Vector3(1, 30.2, 0); }, 'orange');
    var labState = stage.addLabel('', function () { return new T.Vector3(1, 15.5, 5.2); }, 'teal');

    var insetCanvas = ctx.useInset('温度–时间 (T–t) 图像', '沸腾平台');
    insetCanvas.width = 230; insetCanvas.height = 178;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('观察气泡在沸腾前（上升变小）与沸腾时（上升变大）的差异；试试撤走酒精灯验证持续吸热');

    function drawTempCurve() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var pad = { l: 34, r: 12, t: 18, b: 26 }, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;

      c.strokeStyle = '#e2e8f0'; c.lineWidth = 1;
      for (var gy = 0; gy <= 4; gy++) {
        var y = pad.t + (gy / 4) * ph;
        c.beginPath(); c.moveTo(pad.l, y); c.lineTo(pad.l + pw, y); c.stroke();
      }
      c.strokeStyle = '#334155'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(pad.l, pad.t); c.lineTo(pad.l, pad.t + ph); c.lineTo(pad.l + pw, pad.t + ph); c.stroke();

      // 沸点参考虚线
      var bpY = pad.t + (1 - (S.boilPoint - 85) / 20) * ph;
      c.strokeStyle = '#ef4444'; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(pad.l, bpY); c.lineTo(pad.l + pw, bpY); c.stroke();
      c.setLineDash([]);

      c.fillStyle = '#64748b'; c.font = '9.5px sans-serif'; c.textAlign = 'right';
      [85, 90, 95, 100, 105].forEach(function (tv) {
        c.fillText(String(tv), pad.l - 4, pad.t + (1 - (tv - 85) / 20) * ph + 3);
      });
      c.textAlign = 'center';
      [0, 2, 4, 6, 8].forEach(function (tm) {
        c.fillText(tm + 'm', pad.l + (tm / 8) * pw, pad.t + ph + 13);
      });

      if (curvePts.length > 1) {
        c.strokeStyle = '#ea7a12'; c.lineWidth = 2.2;
        c.beginPath();
        curvePts.forEach(function (pt, idx) {
          var px = pad.l + Math.min(1, pt.t / 8) * pw;
          var py = pad.t + (1 - Math.max(0, Math.min(1, (pt.temp - 85) / 20))) * ph;
          if (idx === 0) c.moveTo(px, py); else c.lineTo(px, py);
        });
        c.stroke();
      }
      c.fillStyle = '#ea7a12'; c.font = 'bold 10.5px sans-serif'; c.textAlign = 'left';
      c.fillText('T/°C  沸点=' + S.boilPoint + '°C', pad.l + 4, 12);
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>加热与气压控制</h5>' +
        '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
          '<button class="btn small primary" id="bl-heat" style="flex:1;"></button>' +
          '<button class="btn small" id="bl-spd"></button>' +
        '</div>' +
        '<div class="ctrl-row"><span>大气压强</span><div class="seg" id="bl-bp"><button data-bp="100">标准 (100°C)</button><button data-bp="96">高原低气压 (96°C)</button></div></div>' +
        '<label class="toggle" style="margin-top:4px;"><span>加纸板盖（减少热量散失，升温更快）</span><input type="checkbox" id="bl-lid" checked></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>沸腾状态与特征</h5>' +
        '<div class="check-list" id="bl-checks"></div>' +
        '<div class="result-box" id="bl-res"></div>' +
      '</div>';

    ctx.sideLabEl.querySelector('#bl-heat').addEventListener('click', function () { S.heating = !S.heating; syncAll(); });
    ctx.sideLabEl.querySelector('#bl-spd').addEventListener('click', function () { S.speed = S.speed === 5 ? 1 : 5; syncAll(); });
    ctx.sideLabEl.querySelectorAll('#bl-bp button').forEach(function (b) {
      b.addEventListener('click', function () {
        S.boilPoint = +b.dataset.bp;
        if (S.temp > S.boilPoint) S.temp = S.boilPoint;
        syncAll();
      });
    });
    ctx.sideLabEl.querySelector('#bl-lid').addEventListener('change', function (e) { S.hasLid = e.target.checked; syncAll(); });

    function renderData() {
      ctx.setDataCount(curvePts.length);
      var rows = curvePts.map(function (p) {
        return '<tr><td>' + p.t.toFixed(1) + ' min</td><td><b>' + p.temp.toFixed(1) + ' °C</b></td><td>' + (p.temp >= S.boilPoint - 0.1 ? '沸腾（恒温）' : '沸腾前（升温）') + '</td></tr>';
      }).join('');
      ctx.sideDataEl.innerHTML =
        '<strong style="font-size:13px;display:block;margin-bottom:8px;">每隔 0.5 min 自动记录表</strong>' +
        '<table class="data-table"><thead><tr><th>时间 t</th><th>水温 T</th><th>状态</th></tr></thead><tbody>' + rows + '</tbody></table>';
    }

    function syncAll() {
      var boiling = S.heating && S.temp >= S.boilPoint - 0.15;
      flame.visible = S.heating;
      flameLight.intensity = S.heating ? 1.4 : 0;
      lampGroup.position.x = S.heating ? 1 : 12; // 撤走酒精灯移到一旁！
      lid.visible = S.hasLid;

      ctx.sideLabEl.querySelector('#bl-heat').textContent = S.heating ? '🔥 撤走酒精灯（停加热）' : '🔥 放回酒精灯（继续加热）';
      ctx.sideLabEl.querySelector('#bl-spd').textContent = S.speed === 5 ? '⏩ 5× 加速中' : '▶ 1× 原速';
      ctx.sideLabEl.querySelectorAll('#bl-bp button').forEach(function (b) { b.classList.toggle('active', +b.dataset.bp === S.boilPoint); });

      ctx.sideLabEl.querySelector('#bl-checks').innerHTML =
        '<div class="check ' + (boiling ? 'ok' : (S.heating ? 'info' : 'bad')) + '">' +
          (boiling ? '🫧 正在剧烈沸腾！气泡上升变大，吸热但温度不变' : (S.heating ? '🌡 沸腾前升温阶段：气泡上升逐渐变小' : '❄ 已撤走酒精灯：无法继续吸热，立刻停止沸腾！')) + '</div>';
      ctx.sideLabEl.querySelector('#bl-res').innerHTML =
        '<div>时间 t = <b>' + S.timeMin.toFixed(1) + ' min</b> · 水温 T = <b>' + S.temp.toFixed(1) + ' °C</b></div>' +
        '<div>当前气压对应沸点：<b>' + S.boilPoint + ' °C</b></div>';
    }

    stage.onFrame(function (dt, nowSec) {
      var simDtMin = dt * 0.16 * S.speed; // 5x 时约 15 秒升到沸点
      if (S.heating) {
        S.timeMin += simDtMin;
        var rate = S.hasLid ? 3.2 : 2.1; // °C / min
        if (S.temp < S.boilPoint) {
          S.temp = Math.min(S.boilPoint, S.temp + rate * simDtMin);
        }
        if (S.timeMin - lastSampleMin >= 0.5 && curvePts.length < 18) {
          lastSampleMin = Math.floor(S.timeMin * 2) / 2;
          curvePts.push({ t: lastSampleMin, temp: S.temp });
          renderData();
        }
        var fk = 1 + Math.sin(nowSec * 16) * 0.08;
        flame.scale.set(0.8 * fk, 2.2 * (2 - fk * 0.95), 0.8 * fk);
      } else {
        // 撤灯后缓慢降温
        S.temp = Math.max(85, S.temp - 0.6 * dt);
      }

      var boiling = S.heating && S.temp >= S.boilPoint - 0.15;

      // 温度计液柱
      var ch = Math.max(1, ((S.temp - 70) / 40) * 11);
      tCol.scale.set(1, ch, 1);
      tCol.position.set(1, 14.2 + ch / 2, 0);

      // 气泡动画（关键物理细节：沸腾前上升变小，沸腾时上升变大！）
      bubbles.forEach(function (b, idx) {
        var u = b.userData;
        var show = S.heating && (boiling || idx < 8);
        b.visible = show;
        if (!show) return;
        u.h = (u.h + dt * (boiling ? u.spd * 2.2 : u.spd * 0.8)) % 1;
        b.position.set(u.x, 10.6 + u.h * 7.0, u.z);
        var sc = boiling ? (0.45 + u.h * 1.15) : Math.max(0.12, 0.75 - u.h * 0.72);
        b.scale.set(sc, sc, sc);
      });

      // 白气动画
      steams.forEach(function (s) {
        var u = s.userData;
        var show = S.temp > 92;
        s.visible = show;
        if (!show) return;
        u.h = (u.h + dt * u.spd * (boiling ? 1.8 : 0.8)) % 1;
        s.position.set(u.x, 21.5 + u.h * 7.5, u.z);
        var sc = 0.4 + u.h * 1.2;
        s.scale.set(sc, sc, sc);
        s.material.opacity = (1 - u.h) * (boiling ? 0.35 : 0.16);
      });

      labTemp.set('水温：' + S.temp.toFixed(1) + ' °C');
      labState.set(boiling ? '🫧 沸腾中（气泡上升变大）' : (S.heating ? '沸腾前（气泡上升变小）' : '已停火（停止沸腾）'));
      ctx.setReadouts([
        { label: '时间 t', value: S.timeMin.toFixed(1) + ' min' },
        { label: '水温 T', value: S.temp.toFixed(1) + ' °C' },
        { label: '状态', value: boiling ? '🫧 沸腾' : (S.heating ? '升温中' : '停火') }
      ]);
      syncAll();
      drawTempCurve();
    });

    renderData();
    syncAll();

    return {
      reset: function () {
        S.heating = true; S.hasLid = true; S.boilPoint = 100; S.speed = 5; S.timeMin = 0; S.temp = 88.0;
        curvePts = [{ t: 0, temp: 88.0 }]; lastSampleMin = 0;
        ctx.sideLabEl.querySelector('#bl-lid').checked = true;
        renderData(); syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
