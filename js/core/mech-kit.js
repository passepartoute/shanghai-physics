/* =========================================================
   mech-kit：全部 7 个力学 3D 实验共用的器材与 2D 放大刻度窗
   - 3D 器材：实验桌、铁架台、3D 弹簧测力计（弹簧随拉力真实伸长）、
              3D 透明烧杯/水槽（液面高度动态变化）、3D 力的箭头、钩码
   - 2D 放大窗：弹簧测力计刻度放大、量筒凹液面放大、天平分度盘+游码放大、U形管压强计放大
   ========================================================= */
PHYS.mech = (function () {
  var T = window.THREE;
  var kit = PHYS.three;

  var LIQUIDS = {
    water:   { id: 'water',   name: '清水', rho: 1.0, color: 0x38bdf8, hex: '#38bdf8', opacity: 0.38 },
    salt:    { id: 'salt',    name: '盐水', rho: 1.2, color: 0x14b8a6, hex: '#14b8a6', opacity: 0.44 },
    alcohol: { id: 'alcohol', name: '酒精', rho: 0.8, color: 0xa5f3fc, hex: '#67e8f9', opacity: 0.30 }
  };

  /* ---------- 实验台桌面（风格 C · 深空光学精密面包板） ---------- */
  function makeTable(w, d) {
    return kit.makeOpticalBoard(w || 64, d || 38);
  }

  /* ---------- 铁架台（倒角钛灰底座 + 黄铜锁紧套 + 可上下滑动横杆夹） ---------- */
  function makeStand(height) {
    var h = height || 36;
    var g = new T.Group();
    g.add(kit.makePlinth(12.6, 1.2, 9.6, 0x38bdf8));
    var collar = kit.cyl(0.95, 1.05, 1.2, 0xd4a448, { metalness: 0.78, roughness: 0.24 }, 18);
    collar.position.set(-4, 1.8, 0);
    g.add(collar);
    var rod = kit.cyl(0.45, 0.45, h, 0xdbe3ed, { metalness: 0.85, roughness: 0.2 }, 18);
    rod.position.set(-4, h / 2 + 1.2, 0);
    g.add(rod);
    var clamp = kit.makeRoundedSlab(2.4, 2.0, 2.4, 0.35, 0.12, new T.MeshStandardMaterial({ color: 0x263244, metalness: 0.55, roughness: 0.32 }));
    clamp.position.set(-4, h - 2.2, 0);
    g.add(clamp);
    // 横杆从立柱(-4)伸出至 +7.5，保证穿过测力计顶部吊环并带黄铜端帽
    var arm = kit.cyl(0.32, 0.32, 11.6, 0xdbe3ed, { metalness: 0.85, roughness: 0.2 }, 14);
    arm.rotation.z = Math.PI / 2;
    arm.position.set(1.8, h - 1.2, 0);
    g.add(arm);
    var endCap = kit.cyl(0.46, 0.46, 0.5, 0xd4a448, { metalness: 0.8, roughness: 0.24 }, 14);
    endCap.rotation.z = Math.PI / 2;
    endCap.position.set(7.6, h - 1.2, 0);
    g.add(endCap);

    g.setArmY = function (worldY) {
      var y = Math.max(4, Math.min(h + 0.2, worldY - g.position.y));
      clamp.position.y = y - 1.0;
      arm.position.y = y;
      endCap.position.y = y;
    };
    return g;
  }

  /* ---------- 3D 弹簧测力计（量程 0~5 N，顶部吊环正套横杆，下拉杆不脱壳） ---------- */
  function makeSpringScale() {
    var g = new T.Group();
    // 顶部吊环（圆孔沿 X 轴方向，正好套在铁架台横杆上！）
    var ring = new T.Mesh(
      new T.TorusGeometry(0.85, 0.19, 12, 24),
      new T.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.82, roughness: 0.22 })
    );
    ring.rotation.y = Math.PI / 2;
    ring.position.y = 6.35;
    g.add(ring);

    // 外壳
    var body = kit.box(2.8, 11.2, 1.5, 0xf8fafc, { roughness: 0.4 });
    body.position.y = 0;
    g.add(body);
    var topCap = kit.box(3.0, 0.9, 1.7, 0x2563eb, { roughness: 0.4 });
    topCap.position.y = 5.4;
    g.add(topCap);
    var botCap = kit.box(3.0, 0.7, 1.7, 0x334155, { roughness: 0.4 });
    botCap.position.y = -5.4;
    g.add(botCap);

    // 正面刻度贴图
    var tex = kit.makeCanvasTexture(96, 360, function (c, w, h) {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4);
      c.fillStyle = '#2563eb'; c.font = 'bold 20px sans-serif'; c.textAlign = 'center';
      c.fillText('N', w / 2, 24);
      for (var i = 0; i <= 25; i++) {
        var py = 44 + (i / 25) * (h - 68);
        var maj = i % 5 === 0;
        c.strokeStyle = maj ? '#0f172a' : '#64748b';
        c.lineWidth = maj ? 2.5 : 1.2;
        c.beginPath();
        c.moveTo(w * 0.52, py);
        c.lineTo(w * (maj ? 0.86 : 0.72), py);
        c.stroke();
        if (maj) {
          c.fillStyle = '#0f172a'; c.font = 'bold 18px sans-serif'; c.textAlign = 'right';
          c.fillText(String(i / 5), w * 0.44, py + 6);
        }
      }
    });
    var face = new T.Mesh(new T.PlaneGeometry(2.5, 9.8), new T.MeshBasicMaterial({ map: tex }));
    face.position.set(0, 0, 0.78);
    g.add(face);

    // 红色指针
    var pointer = kit.box(2.6, 0.24, 0.35, 0xef4444, { roughness: 0.4 });
    pointer.position.set(0, 3.6, 0.85);
    g.add(pointer);

    // 下拉杆（足够长，大拉力时顶部仍牢牢缩在测力计外壳内，不断层！）+ 挂钩
    var rodGroup = new T.Group();
    var rod = kit.cyl(0.20, 0.20, 9.0, 0xcbd5e1, { metalness: 0.8, roughness: 0.22 }, 14);
    rod.position.y = 0.2;
    rodGroup.add(rod);
    var hook = new T.Mesh(
      new T.TorusGeometry(0.65, 0.16, 10, 20, Math.PI * 1.45),
      new T.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.82, roughness: 0.22 })
    );
    hook.rotation.z = Math.PI * 0.85;
    hook.position.set(0, -4.85, 0);
    rodGroup.add(hook);
    rodGroup.position.y = -3.8;
    g.add(rodGroup);

    function setForce(N) {
      var clamped = Math.max(-0.4, Math.min(5.6, N));
      var ext = (clamped / 5) * 7.6; // 0~5N 对应 7.6 单位伸长
      pointer.position.y = 3.7 - ext;
      rodGroup.position.y = -3.8 - ext * 0.42;
    }
    setForce(0);

    return {
      group: g,
      ringOffsetY: 6.35,
      setForce: setForce,
      getHookBottomY: function (N) {
        var clamped = Math.max(-0.4, Math.min(5.6, N));
        return g.position.y - 9.25 - (clamped / 5) * 7.6 * 0.42;
      }
    };
  }

  /* ---------- 3D 力的示意图箭头（长度动态变化） ---------- */
  function makeForceArrow(color) {
    var g = new T.Group();
    var mat = new T.MeshStandardMaterial({ color: color, roughness: 0.35, metalness: 0.15 });
    var shaft = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 1, 12), mat);
    shaft.position.y = 0.5;
    g.add(shaft);
    var head = new T.Mesh(new T.ConeGeometry(0.62, 1.5, 14), mat);
    head.position.y = 1.75;
    g.add(head);

    function setVector(origin, dirVec, length) {
      if (length < 0.2) { g.visible = false; return; }
      g.visible = true;
      g.position.copy(origin);
      var d = dirVec.clone().normalize();
      g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
      var shaftLen = Math.max(0.2, length - 1.5);
      shaft.scale.set(1, shaftLen, 1);
      shaft.position.y = shaftLen / 2;
      head.position.y = shaftLen + 0.75;
    }

    return { group: g, setVector: setVector };
  }

  /* ---------- 3D 透明圆柱烧杯（液面高度与液体颜色可实时变） ---------- */
  function makeBeaker(radius, height) {
    var r = radius || 5.2, h = height || 13;
    var g = new T.Group();
    var glassMat = new T.MeshPhysicalMaterial({
      color: 0xe0f2fe, transparent: true, opacity: 0.26, roughness: 0.08, side: T.DoubleSide, depthWrite: false
    });
    var wall = new T.Mesh(new T.CylinderGeometry(r, r, h, 32, 1, true), glassMat);
    wall.position.y = h / 2;
    g.add(wall);
    var bottom = new T.Mesh(new T.CylinderGeometry(r, r, 0.4, 32), new T.MeshStandardMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.55 }));
    bottom.position.y = 0.2;
    g.add(bottom);
    var rim = new T.Mesh(new T.TorusGeometry(r, 0.16, 10, 36), new T.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.2 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = h;
    g.add(rim);

    var liqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42, roughness: 0.15, depthWrite: false });
    var liq = new T.Mesh(new T.CylinderGeometry(r - 0.22, r - 0.22, 1, 32), liqMat);
    g.add(liq);
    var surface = new T.Mesh(
      new T.CircleGeometry(r - 0.22, 32),
      new T.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, side: T.DoubleSide })
    );
    surface.rotation.x = -Math.PI / 2;
    g.add(surface);

    function setLiquid(levelY, liqKey) {
      var info = LIQUIDS[liqKey] || LIQUIDS.water;
      var lh = Math.max(0.2, Math.min(h - 0.6, levelY));
      liq.scale.set(1, lh, 1);
      liq.position.y = 0.4 + lh / 2;
      surface.position.y = 0.4 + lh;
      liqMat.color.setHex(info.color);
      liqMat.opacity = info.opacity;
      surface.material.color.setHex(info.color);
    }
    setLiquid(h * 0.6, 'water');

    return { group: g, setLiquid: setLiquid, radius: r, height: h };
  }

  /* ---------- 3D 砝码 / 钩码 ---------- */
  function makeWeight(radius, height, color) {
    var g = new T.Group();
    var body = kit.cyl(radius || 1.2, radius || 1.2, height || 1.8, color || 0xd4af37, { metalness: 0.65, roughness: 0.3 }, 20);
    body.position.y = (height || 1.8) / 2;
    g.add(body);
    var knob = kit.cyl((radius || 1.2) * 0.42, (radius || 1.2) * 0.35, 0.55, color || 0xd4af37, { metalness: 0.65, roughness: 0.3 }, 14);
    knob.position.y = (height || 1.8) + 0.27;
    g.add(knob);
    return g;
  }

  /* ---------- 2D 放大窗 1：弹簧测力计读数放大（0~5 N，分度值 0.2 N） ---------- */
  function drawSpringScaleInset(c, w, h, forceN, opts) {
    opts = opts || {};
    var maxN = opts.maxN || 5;
    var over = forceN > maxN + 0.001;
    c.save();
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

    var top = over ? 26 : 16, bot = h - 18;
    var span = bot - top;
    var cx = w * 0.52;

    // 标尺底板
    c.fillStyle = '#f8fafc';
    c.strokeStyle = '#cbd5e1';
    c.lineWidth = 1.5;
    c.fillRect(cx - 38, top - 6, 76, span + 12);
    c.strokeRect(cx - 38, top - 6, 76, span + 12);

    // 25 小格（每小格 0.2 N）
    for (var i = 0; i <= 25; i++) {
      var py = top + (i / 25) * span;
      var maj = i % 5 === 0;
      c.strokeStyle = maj ? '#0f172a' : '#64748b';
      c.lineWidth = maj ? 2 : 1;
      c.beginPath();
      c.moveTo(cx + 2, py);
      c.lineTo(cx + (maj ? 28 : 16), py);
      c.stroke();
      if (maj) {
        c.fillStyle = '#0f172a';
        c.font = 'bold 12px sans-serif';
        c.textAlign = 'right';
        c.textBaseline = 'middle';
        c.fillText((i / 5).toFixed(0), cx - 6, py);
      }
    }

    // 指针
    var shown = Math.max(-0.3, Math.min(maxN + 0.3, forceN));
    var ptrY = top + (shown / maxN) * span;
    c.strokeStyle = '#ef4444';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(cx - 36, ptrY);
    c.lineTo(cx + 34, ptrY);
    c.stroke();
    c.fillStyle = '#ef4444';
    c.beginPath();
    c.moveTo(cx - 38, ptrY); c.lineTo(cx - 28, ptrY - 5); c.lineTo(cx - 28, ptrY + 5); c.closePath(); c.fill();

    // 右侧大字读数
    c.fillStyle = over ? '#dc2626' : '#2563eb';
    c.font = 'bold 14px sans-serif';
    c.textAlign = 'right';
    c.fillText(over ? '超量程!' : (forceN.toFixed(1) + ' N'), w - 8, h - 10);

    if (over) {
      c.fillStyle = 'rgba(254,226,226,0.95)'; c.fillRect(6, 3, w - 12, 18);
      c.fillStyle = '#dc2626'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
      c.fillText('⚠ 超过 5.0 N 最大量程！', w / 2, 12);
    } else if (opts.note) {
      c.fillStyle = '#64748b'; c.font = 'bold 10.5px sans-serif'; c.textAlign = 'left';
      c.fillText(opts.note, 8, h - 10);
    }
    c.restore();
  }

  /* ---------- 2D 放大窗 2：量筒凹液面读数放大 ---------- */
  function drawCylinderInset(c, w, h, volMl, maxMl, opts) {
    opts = opts || {};
    var maxV = maxMl || 100;
    c.save();
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

    var lx = 44, rw = 96, top = 16, bot = h - 24, span = bot - top;
    // 量筒外壁
    c.strokeStyle = '#64748b'; c.lineWidth = 2;
    c.strokeRect(lx, top, rw, span);

    // 液体填充 + 凹液面
    var frac = Math.max(0, Math.min(1, volMl / maxV));
    var liqY = bot - frac * span;
    c.fillStyle = opts.color || 'rgba(56,189,248,0.38)';
    c.beginPath();
    c.moveTo(lx + 1, liqY - 5);
    c.quadraticCurveTo(lx + rw / 2, liqY + 4, lx + rw - 1, liqY - 5);
    c.lineTo(lx + rw - 1, bot - 1);
    c.lineTo(lx + 1, bot - 1);
    c.closePath();
    c.fill();

    // 凹液面最低处水平虚线（标准视线）
    c.strokeStyle = '#ef4444'; c.lineWidth = 1.4; c.setLineDash([4, 3]);
    c.beginPath(); c.moveTo(lx - 14, liqY); c.lineTo(lx + rw + 24, liqY); c.stroke();
    c.setLineDash([]);

    // 刻度线（每 2 mL 一格，每 10 mL 长线）
    for (var v = 0; v <= maxV; v += 2) {
      var py = bot - (v / maxV) * span;
      var maj = v % 10 === 0;
      if (!maj && maxV > 60 && v % 5 !== 0) continue;
      c.strokeStyle = maj ? '#0f172a' : '#94a3b8';
      c.lineWidth = maj ? 1.6 : 1;
      c.beginPath();
      c.moveTo(lx + rw - (maj ? 22 : 12), py);
      c.lineTo(lx + rw, py);
      c.stroke();
      if (maj && v > 0 && v < maxV) {
        c.fillStyle = '#334155'; c.font = 'bold 10px sans-serif'; c.textAlign = 'right'; c.textBaseline = 'middle';
        c.fillText(String(v), lx + rw - 25, py);
      }
    }

    // 右侧视线图标与读数
    c.fillStyle = '#0f172a'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left';
    c.fillText('👁 平视', lx + rw + 6, liqY + 3);
    c.fillStyle = '#2563eb'; c.font = 'bold 13px sans-serif'; c.textAlign = 'center';
    c.fillText('V = ' + volMl.toFixed(1) + ' mL (cm³)', w / 2, h - 8);
    c.restore();
  }

  /* ---------- 2D 放大窗 3：U 形管压强计液面高度差放大 ---------- */
  function drawUTubeInset(c, w, h, deltaCm, liquidName) {
    c.save();
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

    var midY = h * 0.52;
    var scalePx = 3.2; // 1 cm 对应 3.2 px
    var halfPx = Math.min(h * 0.34, (deltaCm / 2) * scalePx);
    var lx = w * 0.34, rx = w * 0.66, tubeW = 14, botY = h - 28;

    // 背景标尺
    c.strokeStyle = '#e2e8f0'; c.lineWidth = 1;
    for (var dy = -48; dy <= 48; dy += 8) {
      c.beginPath(); c.moveTo(lx + 12, midY + dy); c.lineTo(rx - 12, midY + dy); c.stroke();
    }

    // U形管内红水
    var leftTop = midY + halfPx;
    var rightTop = midY - halfPx;
    c.strokeStyle = '#ef4444'; c.lineWidth = tubeW - 4; c.lineCap = 'butt'; c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(lx, leftTop); c.lineTo(lx, botY); c.lineTo(rx, botY); c.lineTo(rx, rightTop);
    c.stroke();

    // U形管玻璃外框
    c.strokeStyle = '#475569'; c.lineWidth = 2;
    c.strokeRect(lx - tubeW / 2, 16, tubeW, botY - 16 + tubeW / 2);
    c.strokeRect(rx - tubeW / 2, 16, tubeW, botY - 16 + tubeW / 2);

    // 高度差双箭头标注
    if (deltaCm > 0.2) {
      c.strokeStyle = '#2563eb'; c.lineWidth = 1.5; c.setLineDash([3, 2]);
      c.beginPath();
      c.moveTo(lx, leftTop); c.lineTo(rx + 26, leftTop);
      c.moveTo(rx, rightTop); c.lineTo(rx + 26, rightTop);
      c.stroke();
      c.setLineDash([]);
      c.beginPath(); c.moveTo(rx + 20, rightTop); c.lineTo(rx + 20, leftTop); c.stroke();
    }

    c.fillStyle = '#2563eb'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
    c.fillText('液面高度差 Δh = ' + deltaCm.toFixed(1) + ' cm', w / 2, h - 8);
    if (liquidName) {
      c.fillStyle = '#64748b'; c.font = 'bold 10.5px sans-serif';
      c.fillText('当前液体：' + liquidName, w / 2, 12);
    }
    c.restore();
  }

  /* ---------- 2D 放大窗 4：天平分度盘指针 + 游码标尺放大 ---------- */
  function drawBalanceInset(c, w, h, tiltRad, riderG) {
    c.save();
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);

    // 上半部分：分度盘指针
    var cx = w / 2, cy = 78, r = 52;
    c.strokeStyle = '#cbd5e1'; c.lineWidth = 2;
    c.beginPath(); c.arc(cx, cy, r, -Math.PI * 0.78, -Math.PI * 0.22); c.stroke();
    for (var i = -4; i <= 4; i++) {
      var a = -Math.PI / 2 + i * 0.15;
      c.strokeStyle = i === 0 ? '#0d9488' : '#64748b';
      c.lineWidth = i === 0 ? 2.5 : 1.2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
      c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      c.stroke();
    }
    var pAng = -Math.PI / 2 + Math.max(-0.55, Math.min(0.55, tiltRad * 2.4));
    var balanced = Math.abs(tiltRad) < 0.015;
    c.strokeStyle = balanced ? '#0d9488' : '#ef4444';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(cx, cy); c.lineTo(cx + Math.cos(pAng) * (r - 4), cy + Math.sin(pAng) * (r - 4));
    c.stroke();
    c.fillStyle = '#1e293b'; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
    c.fillStyle = balanced ? '#0d9488' : '#ea7a12';
    c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
    c.fillText(balanced ? '✓ 指针指中央（已平衡）' : (tiltRad > 0 ? '指针偏右（右侧偏重）' : '指针偏左（左侧偏重）'), cx, 16);

    // 下半部分：游码标尺（0~5 g，分度值 0.2 g，强调读左端！）
    var rx = 18, rw = w - 36, ry = 104;
    c.fillStyle = '#f8fafc'; c.fillRect(rx, ry, rw, 26);
    c.strokeStyle = '#94a3b8'; c.lineWidth = 1.2; c.strokeRect(rx, ry, rw, 26);
    for (var j = 0; j <= 25; j++) {
      var px = rx + (j / 25) * rw;
      var maj = j % 5 === 0;
      c.strokeStyle = maj ? '#0f172a' : '#94a3b8';
      c.lineWidth = maj ? 1.5 : 1;
      c.beginPath(); c.moveTo(px, ry); c.lineTo(px, ry + (maj ? 12 : 7)); c.stroke();
      if (maj) {
        c.fillStyle = '#334155'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center';
        c.fillText(String(j / 5), px, ry + 22);
      }
    }
    var riderX = rx + (Math.max(0, Math.min(5, riderG)) / 5) * rw;
    c.fillStyle = 'rgba(37,99,235,0.82)';
    c.fillRect(riderX, ry - 7, 12, 13);
    c.strokeStyle = '#ef4444'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(riderX, ry - 9); c.lineTo(riderX, ry + 14); c.stroke();

    c.fillStyle = '#2563eb'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
    c.fillText('游码（读左侧）：' + riderG.toFixed(1) + ' g', w / 2, h - 8);
    c.restore();
  }

  return {
    LIQUIDS: LIQUIDS,
    makeTable: makeTable,
    makeStand: makeStand,
    makeSpringScale: makeSpringScale,
    makeForceArrow: makeForceArrow,
    makeBeaker: makeBeaker,
    makeWeight: makeWeight,
    drawSpringScaleInset: drawSpringScaleInset,
    drawCylinderInset: drawCylinderInset,
    drawUTubeInset: drawUTubeInset,
    drawBalanceInset: drawBalanceInset
  };
})();
