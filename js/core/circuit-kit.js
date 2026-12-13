/* =========================================================
   circuit-kit：全部 6 个电学 3D 实验共用的器材、导线、表盘与绘图工具
   - 3D 器材：底板、干电池组、单刀开关（可点击）、小灯泡（亮度随功率变）、
              定值电阻、滑动变阻器（滑片可拖拽）、电流表/电压表 3D 机身
   - 3D 导线：平滑曲线管 + 可切换的动态电流方向光点
   - 2D 放大表盘：单表盘 / 双表盘（电流表 + 电压表），支持双量程、反偏与超量程打表
   - 2D 数据图像：I-U / I-R 坐标散点折线图
   ========================================================= */
PHYS.circuit = (function () {
  var T = window.THREE;
  var kit = PHYS.three;

  /* ---------- 灯泡规格库（用于串并联换不同规格灯泡） ---------- */
  var BULB_SPECS = [
    { id: 'A', name: '甲 (6Ω)',  r: 6,  color: '#f59e0b' },
    { id: 'B', name: '乙 (10Ω)', r: 10, color: '#3b82f6' },
    { id: 'C', name: '丙 (15Ω)', r: 15, color: '#10b981' },
    { id: 'D', name: '丁 (12Ω)', r: 12, color: '#8b5cf6' }
  ];

  /* ---------- 3D 实验台底板（风格 C · 深空光学精密面包板） ---------- */
  function makeBoard(w, d) {
    return kit.makeOpticalBoard(w, d);
  }

  /* ---------- 接线柱 ---------- */
  function makePost(color) {
    var g = new T.Group();
    var nut = kit.cyl(0.65, 0.72, 0.9, color, { roughness: 0.35, metalness: 0.25 }, 16);
    nut.position.y = 0.45;
    g.add(nut);
    var cap = kit.cyl(0.32, 0.32, 0.4, 0xd4af37, { metalness: 0.7, roughness: 0.3 }, 12);
    cap.position.y = 1.05;
    g.add(cap);
    return g;
  }

  /* ---------- 干电池组（支持动态切换 1/2/3 节） ---------- */
  function makeBattery(cells) {
    var g = new T.Group();
    g.add(kit.makePlinth(15.6, 1.2, 5.6, 0x38bdf8));

    var cellMeshes = [];
    for (var i = 0; i < 3; i++) {
      var cg = new T.Group();
      cg.position.set(-4.5 + i * 4.5, 2.5, 0);
      var body = new T.Mesh(
        new T.CylinderGeometry(1.35, 1.35, 4.1, 20),
        new T.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.4, metalness: 0.2 })
      );
      body.rotation.z = Math.PI / 2;
      body.castShadow = true;
      cg.add(body);
      var gold = new T.Mesh(
        new T.CylinderGeometry(1.37, 1.37, 1.2, 20),
        new T.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45 })
      );
      gold.rotation.z = Math.PI / 2;
      gold.position.x = 1.45;
      cg.add(gold);
      var tip = new T.Mesh(
        new T.CylinderGeometry(0.45, 0.45, 0.45, 14),
        new T.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
      );
      tip.rotation.z = Math.PI / 2;
      tip.position.x = 2.2;
      cg.add(tip);
      g.add(cg);
      cellMeshes.push(cg);
    }

    var pNeg = makePost(0x1e293b); pNeg.position.set(-6.8, 1.2, 0); g.add(pNeg);
    var pPos = makePost(0xdc2626); pPos.position.set(6.8, 1.2, 0); g.add(pPos);

    function setCells(n) {
      cellMeshes.forEach(function (m, idx) { m.visible = idx < n; });
    }
    setCells(cells || 2);

    return {
      group: g,
      setCells: setCells,
      negLocal: new T.Vector3(-6.8, 2.1, 0),
      posLocal: new T.Vector3(6.8, 2.1, 0)
    };
  }

  /* ---------- 单刀开关（可点击闭合/断开） ---------- */
  function makeSwitch() {
    var g = new T.Group();
    g.add(kit.makePlinth(8.2, 1.0, 4.6, 0xf59e0b));

    var pL = makePost(0x1e293b); pL.position.set(-2.8, 1.0, 0); g.add(pL);
    var pR = makePost(0xdc2626); pR.position.set(2.8, 1.0, 0); g.add(pR);

    var clip = kit.box(0.9, 1.4, 1.1, 0xd4af37, { metalness: 0.7, roughness: 0.3 });
    clip.position.set(1.6, 1.7, 0);
    g.add(clip);

    var pivot = new T.Group();
    pivot.position.set(-1.6, 1.6, 0);
    var blade = kit.box(3.5, 0.35, 0.6, 0xeab308, { metalness: 0.75, roughness: 0.25 });
    blade.position.x = 1.75;
    pivot.add(blade);
    var handle = kit.cyl(0.55, 0.55, 1.6, 0x1e293b, { roughness: 0.5 }, 16);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(3.8, 0.3, 0);
    pivot.add(handle);
    g.add(pivot);

    var targetAngle = 0.65;
    var curAngle = 0.65;
    pivot.rotation.z = curAngle;

    return {
      group: g,
      setClosed: function (closed) { targetAngle = closed ? 0.04 : 0.68; },
      tick: function (dt) {
        curAngle += (targetAngle - curAngle) * Math.min(1, dt * 16);
        pivot.rotation.z = curAngle;
      },
      leftLocal: new T.Vector3(-2.8, 1.9, 0),
      rightLocal: new T.Vector3(2.8, 1.9, 0)
    };
  }

  /* ---------- 小灯泡 + 灯座（亮度随功率实时变化） ---------- */
  function makeBulb() {
    var g = new T.Group();
    g.add(kit.makePlinth(6.4, 1.0, 5.4, 0xf59e0b));

    var pL = makePost(0x1e293b); pL.position.set(-2.3, 1.0, 0); g.add(pL);
    var pR = makePost(0xdc2626); pR.position.set(2.3, 1.0, 0); g.add(pR);

    var socket = kit.cyl(1.3, 1.5, 1.8, 0xd4af37, { metalness: 0.65, roughness: 0.35 }, 20);
    socket.position.y = 1.9;
    g.add(socket);

    var glassMat = new T.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xffb300, emissiveIntensity: 0,
      transparent: true, opacity: 0.52, roughness: 0.12
    });
    var glass = new T.Mesh(new T.SphereGeometry(2.1, 24, 20), glassMat);
    glass.position.y = 4.4;
    g.add(glass);

    var filMat = new T.MeshBasicMaterial({ color: 0x64748b });
    var filament = new T.Mesh(new T.TorusGeometry(0.65, 0.12, 8, 16, Math.PI), filMat);
    filament.position.y = 4.1;
    g.add(filament);

    var glow = new T.PointLight(0xffbe42, 0, 26);
    glow.position.y = 4.8;
    g.add(glow);

    function setPower(watts) {
      // 约 0 ~ 1.8 W 映射到亮度 0 ~ 1
      var b = watts <= 0.005 ? 0 : Math.min(1, Math.pow(watts / 1.1, 0.55));
      glassMat.emissiveIntensity = b * 1.9;
      glassMat.opacity = 0.46 + b * 0.42;
      glow.intensity = b * 1.8;
      if (b > 0.02) {
        filMat.color.setRGB(1, 0.75 + 0.25 * b, 0.25 + 0.65 * b);
      } else {
        filMat.color.setHex(0x64748b);
      }
    }

    return {
      group: g,
      setPower: setPower,
      leftLocal: new T.Vector3(-2.3, 1.9, 0),
      rightLocal: new T.Vector3(2.3, 1.9, 0)
    };
  }

  /* ---------- 定值电阻 ---------- */
  function makeResistor(ohms) {
    var g = new T.Group();
    g.add(kit.makePlinth(8.8, 1.0, 5.0, 0x38bdf8));

    var pL = makePost(0x1e293b); pL.position.set(-3.2, 1.0, 0); g.add(pL);
    var pR = makePost(0xdc2626); pR.position.set(3.2, 1.0, 0); g.add(pR);

    var body = new T.Mesh(
      new T.CylinderGeometry(1.15, 1.15, 4.4, 20),
      new T.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.55 })
    );
    body.rotation.z = Math.PI / 2;
    body.position.y = 2.6;
    body.castShadow = true;
    g.add(body);

    [-1.1, -0.35, 0.4, 1.2].forEach(function (bx, i) {
      var band = new T.Mesh(
        new T.CylinderGeometry(1.18, 1.18, 0.28, 20),
        new T.MeshStandardMaterial({ color: [0x2563eb, 0x1e293b, 0xef4444, 0xd4af37][i] })
      );
      band.rotation.z = Math.PI / 2;
      band.position.set(bx, 2.6, 0);
      g.add(band);
    });

    // 两端引线支架
    [-2.4, 2.4].forEach(function (sx) {
      var st = kit.cyl(0.18, 0.18, 1.6, 0x94a3b8, { metalness: 0.7 }, 10);
      st.position.set(sx, 1.8, 0);
      g.add(st);
    });

    var tex = kit.makeCanvasTexture(256, 96);
    var plate = new T.Mesh(new T.PlaneGeometry(4.4, 1.6), new T.MeshBasicMaterial({ map: tex }));
    plate.rotation.x = -Math.PI / 2;
    plate.position.set(0, 1.03, 1.35);
    g.add(plate);

    function setOhms(val) {
      var c = tex.ctx;
      c.fillStyle = '#f8fafc';
      c.fillRect(0, 0, 256, 96);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 4; c.strokeRect(2, 2, 252, 92);
      c.fillStyle = '#1e293b';
      c.font = 'bold 44px sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(typeof val === 'number' ? ('R = ' + val + ' Ω') : String(val), 128, 50);
      tex.needsUpdate = true;
    }
    setOhms(ohms || 10);

    return {
      group: g,
      setOhms: setOhms,
      leftLocal: new T.Vector3(-3.2, 1.9, 0),
      rightLocal: new T.Vector3(3.2, 1.9, 0)
    };
  }

  /* ---------- 滑动变阻器（滑片 P 可直接 3D 拖拽，0~20Ω） ---------- */
  function makeRheostat() {
    var g = new T.Group();
    g.add(kit.makePlinth(16.8, 1.0, 5.8, 0x10b981));

    // 瓷管与绕线
    var coilTex = kit.makeCanvasTexture(256, 64, function (c, w, h) {
      c.fillStyle = '#94a3b8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#475569';
      for (var x = 0; x < w; x += 6) c.fillRect(x, 0, 2, h);
    });
    var coil = new T.Mesh(
      new T.CylinderGeometry(1.5, 1.5, 11.6, 24),
      new T.MeshStandardMaterial({ map: coilTex, roughness: 0.5, metalness: 0.35 })
    );
    coil.rotation.z = Math.PI / 2;
    coil.position.set(0, 2.9, 0);
    coil.castShadow = true;
    g.add(coil);

    // 两端立柱
    [-6.2, 6.2].forEach(function (sx) {
      var st = kit.box(0.8, 4.6, 3.2, 0x64748b, { metalness: 0.4, roughness: 0.45 });
      st.position.set(sx, 3.2, 0);
      g.add(st);
    });

    // 上方金属杆
    var bar = kit.cyl(0.28, 0.28, 13.0, 0xe2e8f0, { metalness: 0.8, roughness: 0.2 }, 12);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 5.2, 0);
    g.add(bar);

    // 四个接线柱（一上一下接入：左下 A + 右上 D）
    var pA = makePost(0x1e293b); pA.position.set(-7.1, 1.0, 1.6); g.add(pA);
    var pB = makePost(0x1e293b); pB.position.set(7.1, 1.0, 1.6); g.add(pB);
    var pC = makePost(0xdc2626); pC.position.set(-6.2, 5.4, 0); g.add(pC);
    var pD = makePost(0xdc2626); pD.position.set(6.2, 5.4, 0); g.add(pD);

    // 滑片 P（可拖拽）
    var slider = new T.Group();
    var knob = kit.box(2.2, 1.5, 3.0, 0x0f172a, { roughness: 0.45 });
    knob.position.y = 5.4;
    slider.add(knob);
    var accent = kit.box(2.3, 0.45, 3.1, 0x2563eb, { roughness: 0.4 });
    accent.position.y = 6.25;
    slider.add(accent);
    var wiper = kit.box(0.5, 1.4, 0.8, 0xeab308, { metalness: 0.7 });
    wiper.position.y = 4.4;
    slider.add(wiper);
    g.add(slider);

    // ratio ∈ [0, 1]：左端(0) = 0Ω，右端(1) = maxOhms
    function setRatio(r) {
      var clamped = Math.max(0, Math.min(1, r));
      slider.position.x = -5.2 + clamped * 10.4;
    }
    setRatio(0.5);

    return {
      group: g,
      slider: slider,
      setRatio: setRatio,
      inLocal: new T.Vector3(-7.1, 1.9, 1.6),  // 左下接线柱 A
      outLocal: new T.Vector3(6.2, 6.3, 0)     // 右上接线柱 D
    };
  }

  /* ---------- 2D 放大模拟表盘绘制器（供 3D 机身贴图 & 右上角放大窗共用） ---------- */
  function drawMeterDial(ctx, x, y, w, h, opts) {
    // opts: { kind: 'A'|'V', range: 0.6|3|15, value: number, reversed: bool, label: string }
    var isA = opts.kind === 'A';
    var maxVal = opts.range;
    var val = opts.value || 0;
    var reversed = !!opts.reversed;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();

    // 表盘背景
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x, y, w, h);

    // 中心与半径
    var cx = x + w * 0.5;
    var cy = y + h * 0.84;
    var r = Math.min(w * 0.42, h * 0.68);
    var startAng = -Math.PI * 0.82; // 左端 0
    var endAng   = -Math.PI * 0.18; // 右端满量程
    var span = endAng - startAng;

    // 淡弧底轨
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = Math.max(2, r * 0.045);
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAng, endAng);
    ctx.stroke();

    // 30 小格（3 大格，每大格 10 小格 — 完全贴合初中实验室 0~0.6/3A 和 0~3/15V 表盘！）
    for (var i = 0; i <= 30; i++) {
      var a = startAng + (i / 30) * span;
      var isMajor = i % 10 === 0;
      var isMid = i % 5 === 0 && !isMajor;
      var inner = r * (isMajor ? 0.78 : (isMid ? 0.84 : 0.89));
      ctx.strokeStyle = isMajor ? '#0f172a' : '#64748b';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();

      if (isMajor) {
        var frac = i / 30;
        var smallMax = isA ? 0.6 : 3;
        var bigMax   = isA ? 3   : 15;
        var smallTxt = isA ? (frac * smallMax).toFixed(1).replace(/\.0$/, '') : String(Math.round(frac * smallMax));
        var bigTxt   = String(Math.round(frac * bigMax));

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // 上排大刻度
        ctx.font = 'bold ' + Math.round(r * 0.16) + 'px sans-serif';
        ctx.fillStyle = maxVal === bigMax ? '#2563eb' : '#94a3b8';
        ctx.fillText(bigTxt, cx + Math.cos(a) * (r * 1.15), cy + Math.sin(a) * (r * 1.15));
        // 下排小刻度
        ctx.font = 'bold ' + Math.round(r * 0.15) + 'px sans-serif';
        ctx.fillStyle = maxVal === smallMax ? '#0f172a' : '#94a3b8';
        ctx.fillText(smallTxt, cx + Math.cos(a) * (r * 0.63), cy + Math.sin(a) * (r * 0.63));
      }
    }

    // 符号 A / V
    ctx.fillStyle = isA ? '#2563eb' : '#7c3aed';
    ctx.font = 'bold ' + Math.round(r * 0.28) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isA ? 'A' : 'V', cx, cy - r * 0.25);

    if (opts.label) {
      ctx.fillStyle = '#64748b';
      ctx.font = 'bold ' + Math.round(r * 0.15) + 'px sans-serif';
      ctx.fillText(opts.label, cx, y + 12);
    }

    // 计算指针角度（支持反偏与超量程打表）
    var overRange = !reversed && val > maxVal * 1.001;
    var norm = reversed ? -Math.min(0.14, Math.max(0.06, Math.abs(val) / maxVal * 0.15))
                        : Math.min(1.08, Math.max(0, val / maxVal));
    var needleAng = startAng + norm * span;

    // 指针
    ctx.strokeStyle = (reversed || overRange) ? '#dc2626' : '#ef4444';
    ctx.lineWidth = Math.max(2, r * 0.032);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(needleAng) * (r * 0.94), cy + Math.sin(needleAng) * (r * 0.94));
    ctx.stroke();

    // 中心轴帽
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4, r * 0.075), 0, Math.PI * 2);
    ctx.fill();

    // 底部三个接线柱示意（- / 小量程 / 大量程）
    var smallLbl = isA ? '0.6' : '3';
    var bigLbl   = isA ? '3'   : '15';
    var py = y + h - 13;
    var xs = [x + w * 0.22, x + w * 0.52, x + w * 0.78];
    var activeIdx = maxVal === (isA ? 0.6 : 3) ? 1 : 2;
    ['−', smallLbl, bigLbl].forEach(function (t, idx) {
      var active = idx === 0 || idx === activeIdx;
      ctx.fillStyle = idx === 0 ? '#1e293b' : (active ? '#dc2626' : '#cbd5e1');
      ctx.beginPath(); ctx.arc(xs[idx], py, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = active ? '#0f172a' : '#94a3b8';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(t, xs[idx] + 8, py + 1);
    });

    // 异常角标（置顶居中，避免与表针中心轴重叠）
    if (reversed || overRange) {
      var warnTxt = reversed ? '⚠ 反偏（正负接反）' : '⚠ 超量程！请换大量程';
      ctx.fillStyle = 'rgba(254, 226, 226, 0.94)';
      ctx.fillRect(x + 6, y + 3, w - 12, 18);
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(warnTxt, cx, y + 12);
    }

    ctx.restore();
  }

  /* ---------- 3D 精密斜坡式教学电表（45° 倾斜表盘朝向镜头 + 金属表框 + 前置阶梯接线柱） ---------- */
  function makeMeter(kind) {
    var isA = kind === 'A';
    var accent = isA ? 0x38bdf8 : 0xa78bfa;
    var g = new T.Group();

    // 底部精密倒角仪座
    g.add(kit.makePlinth(9.4, 0.7, 7.6, accent));

    // 45° 斜坡式机加工外壳（ExtrudeGeometry 侧面梯形挤出）
    var prof = new T.Shape();
    prof.moveTo(-3.0, 0);
    prof.lineTo(3.4, 0);
    prof.lineTo(3.4, 1.35);
    prof.lineTo(1.75, 1.35);
    prof.lineTo(-1.55, 4.65);
    prof.lineTo(-3.0, 4.65);
    prof.closePath();

    var wedgeGeo = new T.ExtrudeGeometry(prof, {
      depth: 8.2,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.16,
      bevelSegments: 3
    });
    wedgeGeo.translate(0, 0, -4.1);
    wedgeGeo.rotateY(-Math.PI / 2); // sx -> +z (前), sy -> +y (上)
    var wedge = new T.Mesh(
      wedgeGeo,
      new T.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.42, roughness: 0.36 })
    );
    wedge.position.y = 0.7;
    wedge.castShadow = true;
    wedge.receiveShadow = true;
    g.add(wedge);

    // 45° 倾斜表盘窗口组（含金属表框 + 高清指针表盘 + 调零旋钮）
    var dialGroup = new T.Group();
    dialGroup.position.set(0, 3.85, 0.25); // 刚好贴在 45° 斜坡正表面外侧
    dialGroup.rotation.x = -Math.PI / 4;
    g.add(dialGroup);

    var bezel = kit.box(7.6, 4.2, 0.16, 0x334155, { metalness: 0.65, roughness: 0.3 });
    bezel.position.z = -0.06;
    dialGroup.add(bezel);
    var bezelEdge = kit.box(7.8, 4.4, 0.08, accent, { metalness: 0.5, roughness: 0.3 });
    bezelEdge.position.z = -0.10;
    dialGroup.add(bezelEdge);

    var tex = kit.makeCanvasTexture(320, 200);
    var face = new T.Mesh(new T.PlaneGeometry(7.1, 3.8), new T.MeshBasicMaterial({ map: tex }));
    face.position.z = 0.04;
    dialGroup.add(face);

    // 表盘下方机械调零小螺钉
    var zeroScrew = kit.cyl(0.28, 0.28, 0.16, 0xd4af37, { metalness: 0.8, roughness: 0.25 }, 14);
    zeroScrew.rotation.x = Math.PI / 2;
    zeroScrew.position.set(0, -1.72, 0.08);
    dialGroup.add(zeroScrew);

    // 前置阶梯台上的丝印量程铭牌 + 三个滚花接线柱
    var lblTex = kit.makeCanvasTexture(256, 48, function (c, w, h) {
      c.fillStyle = '#0f172a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#e2e8f0'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('−', 44, 24);
      c.fillStyle = '#fca5a5';
      c.fillText(isA ? '0.6' : '3', 132, 24);
      c.fillText(isA ? '3' : '15', 214, 24);
    });
    var lblPlate = new T.Mesh(new T.PlaneGeometry(7.4, 1.1), new T.MeshBasicMaterial({ map: lblTex }));
    lblPlate.rotation.x = -Math.PI / 2;
    lblPlate.position.set(0, 2.24, 2.65);
    g.add(lblPlate);

    var pNeg = makePost(0x1e293b); pNeg.position.set(-2.6, 2.22, 2.65); g.add(pNeg);
    var pSm  = makePost(0xdc2626); pSm.position.set(0.2, 2.22, 2.65); g.add(pSm);
    var pBg  = makePost(0xdc2626); pBg.position.set(2.7, 2.22, 2.65); g.add(pBg);

    var curVal = 0, targetVal = 0, curRange = isA ? 0.6 : 3, curRev = false;

    function renderFace() {
      drawMeterDial(tex.ctx, 0, 0, 320, 200, {
        kind: kind, range: curRange, value: curVal, reversed: curRev
      });
      tex.needsUpdate = true;
    }
    renderFace();

    return {
      group: g,
      setReading: function (val, range, reversed) {
        targetVal = val; curRange = range; curRev = !!reversed;
      },
      tick: function (dt) {
        if (Math.abs(targetVal - curVal) > 0.0005 || curVal !== targetVal) {
          curVal += (targetVal - curVal) * Math.min(1, dt * 14);
          if (Math.abs(targetVal - curVal) <= 0.0005) curVal = targetVal;
          renderFace();
        }
      },
      getValue: function () { return curVal; },
      negLocal: new T.Vector3(-2.6, 3.1, 2.65),
      posSmallLocal: new T.Vector3(0.2, 3.1, 2.65),
      posBigLocal: new T.Vector3(2.7, 3.1, 2.65)
    };
  }

  /* ---------- 3D 导线与动态电流方向光点 ---------- */
  function makeWireSystem(scene) {
    var wireGroup = new T.Group();
    scene.add(wireGroup);
    var paths = []; // { curve, beads: [Mesh], speed }

    function clear() {
      while (wireGroup.children.length) {
        var o = wireGroup.children.pop();
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      }
      paths = [];
    }

    function addWire(points, color, currentSign) {
      // currentSign: 1 正向流动，-1 反向流动，0 无流动
      var vecs = points.map(function (p) { return p.isVector3 ? p : new T.Vector3(p[0], p[1], p[2]); });
      var curve = new T.CatmullRomCurve3(vecs);
      var tube = new T.Mesh(
        new T.TubeGeometry(curve, Math.max(18, vecs.length * 10), 0.24, 8, false),
        new T.MeshStandardMaterial({ color: color || 0x1e293b, roughness: 0.5 })
      );
      tube.castShadow = true;
      wireGroup.add(tube);

      var beads = [];
      if (currentSign) {
        var count = Math.max(2, Math.floor(curve.getLength() / 6.5));
        var bGeo = new T.SphereGeometry(0.42, 10, 10);
        var bMat = new T.MeshBasicMaterial({ color: 0xfacc15 });
        for (var i = 0; i < count; i++) {
          var m = new T.Mesh(bGeo, bMat);
          m.visible = false;
          wireGroup.add(m);
          beads.push({ mesh: m, offset: i / count });
        }
      }
      paths.push({ curve: curve, beads: beads, dir: currentSign || 0 });
    }

    var phase = 0;
    function tick(dt, showFlow, speed) {
      var safeDt = Math.max(0, dt || 0);
      phase = ((phase + safeDt * Math.min(0.85, Math.max(0.12, (speed || 0) * 0.55))) % 1 + 1) % 1;
      paths.forEach(function (p) {
        var vis = !!(showFlow && speed > 0.002 && p.dir !== 0);
        p.beads.forEach(function (b) {
          b.mesh.visible = vis;
          if (!vis) return;
          var t = ((b.offset + (p.dir > 0 ? phase : (1 - phase))) % 1 + 1) % 1;
          p.curve.getPointAt(t, b.mesh.position);
        });
      });
    }

    return { clear: clear, addWire: addWire, tick: tick };
  }

  /* ---------- 世界坐标接线柱辅助 ---------- */
  function worldPos(group, local) {
    return local.clone().add(group.position);
  }

  /* ---------- 3D 可点击测点高亮底座（风格 C 激光框垫板） ---------- */
  function makeSpotPad(label, w, d) {
    var g = new T.Group();
    var mat = new T.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.55, metalness: 0.35 });
    var pad = kit.makeRoundedSlab(w || 9.6, 0.28, d || 7.8, 0.7, 0.06, mat);
    g.add(pad);
    return {
      group: g,
      setActive: function (on) { mat.color.setHex(on ? 0x0ea5e9 : 0x1e3a5f); }
    };
  }

  /* ---------- 2D 迷你坐标图像绘制器（欧姆定律 & 伏安法 数据页签用） ---------- */
  function drawXYChart(canvas, pts, opts) {
    var c = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    var pad = { l: 42, r: 16, t: 18, b: 30 };
    var pw = w - pad.l - pad.r, ph = h - pad.t - pad.b;

    c.clearRect(0, 0, w, h);
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

    var maxX = opts.maxX || 5;
    var maxY = opts.maxY || 0.6;

    // 网格
    c.strokeStyle = '#e2e8f0'; c.lineWidth = 1;
    for (var i = 0; i <= 5; i++) {
      var gx = pad.l + (i / 5) * pw;
      var gy = pad.t + (i / 5) * ph;
      c.beginPath(); c.moveTo(gx, pad.t); c.lineTo(gx, pad.t + ph); c.stroke();
      c.beginPath(); c.moveTo(pad.l, gy); c.lineTo(pad.l + pw, gy); c.stroke();
    }

    // 坐标轴
    c.strokeStyle = '#334155'; c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(pad.l, pad.t); c.lineTo(pad.l, pad.t + ph); c.lineTo(pad.l + pw, pad.t + ph);
    c.stroke();

    // 刻度文字
    c.fillStyle = '#64748b'; c.font = '10px sans-serif';
    c.textAlign = 'center';
    for (var ix = 0; ix <= 5; ix++) {
      var vx = (ix / 5) * maxX;
      c.fillText(vx.toFixed(maxX >= 10 ? 0 : 1), pad.l + (ix / 5) * pw, pad.t + ph + 13);
    }
    c.textAlign = 'right';
    for (var iy = 0; iy <= 5; iy++) {
      var vy = (1 - iy / 5) * maxY;
      c.fillText(vy.toFixed(2), pad.l - 5, pad.t + (iy / 5) * ph + 3);
    }

    // 轴标签
    c.fillStyle = '#1e293b'; c.font = 'bold 11px sans-serif';
    c.textAlign = 'left'; c.fillText(opts.yLabel || 'I / A', pad.l + 4, pad.t + 10);
    c.textAlign = 'right'; c.fillText(opts.xLabel || 'U / V', pad.l + pw, pad.t + ph + 26);

    if (!pts.length) {
      c.fillStyle = '#94a3b8'; c.font = '12px sans-serif'; c.textAlign = 'center';
      c.fillText('记录 2 组以上数据即可自动连线作图', pad.l + pw / 2, pad.t + ph / 2);
      return;
    }

    var sorted = pts.slice().sort(function (a, b) { return a.x - b.x; });
    // 连线
    c.strokeStyle = opts.color || '#2563eb'; c.lineWidth = 2;
    c.beginPath();
    sorted.forEach(function (p, idx) {
      var px = pad.l + Math.min(1, p.x / maxX) * pw;
      var py = pad.t + (1 - Math.min(1, p.y / maxY)) * ph;
      if (idx === 0) c.moveTo(px, py); else c.lineTo(px, py);
    });
    c.stroke();

    // 散点
    sorted.forEach(function (p) {
      var px = pad.l + Math.min(1, p.x / maxX) * pw;
      var py = pad.t + (1 - Math.min(1, p.y / maxY)) * ph;
      c.fillStyle = opts.color || '#2563eb';
      c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
    });
  }

  /* ---------- 辅助：使 3D 物体支持单击事件 ---------- */
  function makeClickable(stage, items) {
    var ray = new T.Raycaster(), ptr = new T.Vector2();
    var downPos = null;
    stage.el.addEventListener('pointerdown', function (e) { downPos = { x: e.clientX, y: e.clientY }; });
    stage.el.addEventListener('pointerup', function (e) {
      if (!downPos) return;
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
      var r = stage.el.getBoundingClientRect();
      ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
      ray.setFromCamera(ptr, stage.camera);
      var objs = items.filter(function (it) { return it.obj.visible; }).map(function (it) { return it.obj; });
      var hits = ray.intersectObjects(objs, true);
      if (!hits.length) return;
      var o = hits[0].object;
      while (o) {
        var found = items.find(function (it) { return it.obj === o; });
        if (found) { found.onClick(); return; }
        o = o.parent;
      }
    });
  }

  /* ---------- 按初中物理规范对齐分度值读数 ----------
     电流表：0~0.6 A (分度值 0.02 A → 2位小数偶数) | 0~3 A (分度值 0.1 A → 1位小数)
     电压表：0~3 V   (分度值 0.1 V  → 1位小数)     | 0~15 V(分度值 0.5 V → 1位小数, 0.5的倍数) */
  function meterDiv(kind, range) {
    if (kind === 'A') return range === 0.6 ? 0.02 : 0.1;
    return range === 3 ? 0.1 : 0.5;
  }
  function snapMeter(val, kind, range) {
    var d = meterDiv(kind, range);
    return Math.round((val || 0) / d) * d;
  }
  function formatMeter(val, kind, range) {
    var snapped = snapMeter(val, kind, range);
    var dec = (kind === 'A' && range === 0.6) ? 2 : 1;
    return snapped.toFixed(dec);
  }

  return {
    BULB_SPECS: BULB_SPECS,
    meterDiv: meterDiv,
    snapMeter: snapMeter,
    formatMeter: formatMeter,
    makeBoard: makeBoard,
    makeBattery: makeBattery,
    makeSwitch: makeSwitch,
    makeBulb: makeBulb,
    makeResistor: makeResistor,
    makeRheostat: makeRheostat,
    makeMeter: makeMeter,
    drawMeterDial: drawMeterDial,
    makeWireSystem: makeWireSystem,
    worldPos: worldPos,
    makeSpotPad: makeSpotPad,
    drawXYChart: drawXYChart,
    makeClickable: makeClickable
  };
})();
