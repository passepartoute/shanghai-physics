/* =========================================================
   3D 互动实验模块：#05 探究光的反射定律（沪科版八年级 4.1）
   - 深空光学面包板 + 平面镜 + 可绕法线折转的 3D 量角器硬纸板 E/F + 发光激光束
   - 支持调节入射角(0°~75°)、折转纸板 F 验证三线共面、切换光路可逆
   ========================================================= */
PHYS.registerExperiment('reflection', {
  questions: [
    { q: '实验时为什么要把硬纸板垂直立在平面镜上，并选用表面较粗糙的白纸板？', a: '粗糙表面能发生漫反射，使各个方向的同学都能在纸板上清楚看到光路；纸板必须垂直于镜面才能同时承接入射光线、法线和反射光线。' },
    { q: '改变入射角分别为 20°、40°、60°，观察反射角的大小：反射角与入射角有什么关系？能说“入射角等于反射角”吗？', a: '反射角始终等于入射角（∠r = ∠i）。注意因果关系，规范表述只能说“反射角等于入射角”，不能倒过来说！' },
    { q: '当入射角调为 0°（激光垂直射向平面镜）时，反射光线往哪走？此时反射角是多少度？', a: '反射光线沿原路垂直返回！此时入射光线、反射光线与法线三线重合，入射角 = 反射角 = 0°（不是 90°！）。' },
    { q: '【核心演示】把右半纸板 F 向后折转 45°，纸板 F 上还能看到反射光线吗？反射光线真的消失了吗？这说明什么？', a: '纸板 F 上看不到反射光线了，但反射光线依然真实存在（只是不在折转后的 F 平面上）！说明反射光线、入射光线和法线在同一平面内（三线共面）。' },
    { q: '点击打开「🔁 反向入射（光路可逆）」，让激光沿着原来的反射光线 BO 射向 O 点，新反射光线会沿哪条路径射出？', a: '会严格沿着原来的入射光线 OA 射出！这证明在反射现象中，光路是可逆的。' },
    { q: '为什么我们要改变入射角多次测量，而不是只测一组（如 45°）就下结论？', a: '避免单次实验的偶然性，寻找普遍规律。' }
  ],

  design: {
    hook: {
      title: '把右半纸板向后一折，反射光“凭空消失”了？',
      desc: '在深空光学台上射出耀眼红激光，顺手拉动「折转纸板 F」滑块，3D 激光束悬在空中脱离纸板 F，学生瞬间明白“不是反射光没了，是纸板离开了三线所在的平面”！'
    },
    ladder: {
      title: '垂直放纸板 → 多次改入射角测 ∠r = ∠i → 折转纸板 F 证共面 → 反向入射证可逆',
      desc: '4 步层层递进，覆盖光的反射定律全部考点（三线共面、法线居中、两角相等、光路可逆）。'
    },
    pit: {
      title: '垂直入射时入射角是 0° 还是 90°？“入射角等于反射角”错在哪？',
      desc: '直接把入射角拖到 0° 验证三线重合，重点纠正“入射角是光线与法线的夹角，不是与镜面的夹角”以及因果表述顺序。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['明确入射点 O、法线 ON、入射角 i（与法线夹角）和反射角 r 的定义。'] },
      { stage: '测两角关系', mins: 16, color: '#2563eb', items: ['拖动入射角滑块依次测 20°、35°、50°、65° 并点击记录，对比发现 ∠r 恒等于 ∠i；验证 0° 垂直入射。'] },
      { stage: '折纸板证共面 & 光路可逆', mins: 16, color: '#7c3aed', items: ['拖动「折转纸板 F」滑块，旋转 3D 视角观察光束悬空脱离纸板 F，印证三线共面。', '打开「🔁 反向入射」验证光路可逆。'] },
      { stage: '易错点与练习', mins: 8, color: '#0d9488', items: ['强调“反射角等于入射角”因果顺序，用「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '把入射光线与平面镜镜面的夹角当成入射角。', why: '错！入射角和反射角永远是光线与“法线（垂直于镜面）”的夹角。' },
    { wrong: '光的反射定律可以表述为“入射角等于反射角”。', why: '因果倒置！先有入射后有反射，必须表述为“反射角等于入射角”。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;

    var S = {
      angle: 40,       // 入射角 0 ~ 75°
      foldDeg: 0,      // 右半纸板 F 向后折转角 0 ~ 75°
      reverse: false   // 光路可逆：从右侧沿原反射光线反向入射
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 35, target: new T.Vector3(0, 9.5, 0), distance: 52, theta: 0.22, phi: 1.24, minDist: 26, maxDist: 95
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(kit.makeOpticalBoard(50, 28));

    // 水平平面镜（放于底座正中）
    var mirrorBase = kit.makePlinth(26, 0.8, 12, 0x38bdf8);
    scene.add(mirrorBase);
    var mirrorSurface = new T.Mesh(
      new T.PlaneGeometry(24, 10),
      new T.MeshStandardMaterial({ color: 0xbae6fd, metalness: 0.92, roughness: 0.06 })
    );
    mirrorSurface.rotation.x = -Math.PI / 2;
    mirrorSurface.position.y = 0.83;
    scene.add(mirrorSurface);

    // 左半纸板 E（固定）与右半纸板 F（可绕法线 y 轴向后折转）
    function makeHalfCardTex(isRight) {
      return kit.makeCanvasTexture(512, 512, function (c, w, h) {
        c.fillStyle = '#f8fafc'; c.fillRect(0, 0, w, h);
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6);
        var ox = isRight ? 0 : w, oy = h;
        var rad = w * 0.86;
        c.strokeStyle = '#94a3b8'; c.lineWidth = 2;
        c.beginPath(); c.arc(ox, oy, rad, isRight ? -Math.PI / 2 : Math.PI, isRight ? 0 : -Math.PI / 2); c.stroke();
        for (var deg = 0; deg <= 80; deg += 10) {
          var a = -Math.PI / 2 + (isRight ? 1 : -1) * (deg * Math.PI / 180);
          c.strokeStyle = deg % 30 === 0 ? '#1e293b' : '#94a3b8';
          c.lineWidth = deg % 30 === 0 ? 3 : 1.5;
          c.beginPath();
          c.moveTo(ox + Math.cos(a) * rad * 0.88, oy + Math.sin(a) * rad * 0.88);
          c.lineTo(ox + Math.cos(a) * rad, oy + Math.sin(a) * rad);
          c.stroke();
          if (deg > 0 && deg <= 70) {
            c.fillStyle = '#334155'; c.font = 'bold 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(deg + '°', ox + Math.cos(a) * rad * 0.76, oy + Math.sin(a) * rad * 0.76);
          }
        }
        c.fillStyle = isRight ? '#2563eb' : '#ea7a12';
        c.font = 'bold 42px sans-serif'; c.textAlign = 'center';
        c.fillText(isRight ? '纸板 F' : '纸板 E', w * 0.5, 58);
      });
    }

    var cardE = new T.Mesh(new T.BoxGeometry(14, 15, 0.35), [
      new T.MeshStandardMaterial({ color: 0xcbd5e1 }), new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
      new T.MeshStandardMaterial({ color: 0xcbd5e1 }), new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
      new T.MeshStandardMaterial({ map: makeHalfCardTex(false), roughness: 0.7 }),
      new T.MeshStandardMaterial({ color: 0x94a3b8 })
    ]);
    cardE.position.set(-7, 8.3, 0);
    scene.add(cardE);

    var cardFPivot = new T.Group();
    cardFPivot.position.set(0, 0.8, 0);
    scene.add(cardFPivot);
    var cardF = new T.Mesh(new T.BoxGeometry(14, 15, 0.35), [
      new T.MeshStandardMaterial({ color: 0xcbd5e1 }), new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
      new T.MeshStandardMaterial({ color: 0xcbd5e1 }), new T.MeshStandardMaterial({ color: 0xcbd5e1 }),
      new T.MeshStandardMaterial({ map: makeHalfCardTex(true), roughness: 0.7 }),
      new T.MeshStandardMaterial({ color: 0x94a3b8 })
    ]);
    cardF.position.set(7, 7.5, 0);
    cardFPivot.add(cardF);

    // 法线 ON（绿色虚线）
    var normGeo = new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0.85, 0.25), new T.Vector3(0, 16.5, 0.25)]);
    var normLine = new T.Line(normGeo, new T.LineDashedMaterial({ color: 0x10b981, dashSize: 0.6, gapSize: 0.45 }));
    normLine.computeLineDistances();
    scene.add(normLine);

    // 3D 发光激光束（入射光 & 反射光）与激光笔
    var rayInMesh = kit.cyl(0.16, 0.16, 1, 0xff2a2a, { emissive: 0xff2a2a, emissiveIntensity: 1.6 }, 12);
    var rayOutMesh = kit.cyl(0.16, 0.16, 1, 0x38bdf8, { emissive: 0x38bdf8, emissiveIntensity: 1.6 }, 12);
    scene.add(rayInMesh, rayOutMesh);

    var laserGun = kit.cyl(0.55, 0.55, 3.2, 0x334155, { metalness: 0.75, roughness: 0.25 }, 16);
    scene.add(laserGun);

    var labNorm = stage.addLabel('法线 ON', function () { return new T.Vector3(0, 17.5, 0); }, 'teal');
    var labIn   = stage.addLabel('', function () { return new T.Vector3(S.reverse ? 9 : -9, 13.5, 0); }, 'orange');
    var labOut  = stage.addLabel('', function () { return new T.Vector3(S.reverse ? -9 : 9, 13.5, 0); }, 'blue');

    var insetCanvas = ctx.useInset('角度关系图（∠r = ∠i）', '');
    insetCanvas.height = 170;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('拖动“入射角”和“折转纸板 F”滑块，旋转 3D 视角观察反射光线脱离纸板 F 的现象');

    function placeRay(mesh, p1, p2) {
      var dir = p2.clone().sub(p1);
      var len = dir.length();
      mesh.position.copy(p1).addScaledVector(dir, 0.5);
      mesh.scale.set(1, len, 1);
      mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    }

    function drawAngleInset() {
      var c = insetCtx, w = insetCanvas.width, h = insetCanvas.height;
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);
      var ox = w / 2, oy = h - 30, r = 96;

      // 镜面底线
      c.strokeStyle = '#334155'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(16, oy); c.lineTo(w - 16, oy); c.stroke();
      // 法线
      c.strokeStyle = '#10b981'; c.lineWidth = 1.5; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox, oy - r - 14); c.stroke();
      c.setLineDash([]);

      var rad = S.angle * Math.PI / 180;
      var lx = ox - Math.sin(rad) * r, ly = oy - Math.cos(rad) * r;
      var rx = ox + Math.sin(rad) * r, ry = oy - Math.cos(rad) * r;

      c.strokeStyle = S.reverse ? '#2563eb' : '#ef4444'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(lx, ly); c.lineTo(ox, oy); c.stroke();

      c.strokeStyle = S.reverse ? '#ef4444' : '#2563eb'; c.lineWidth = 2.4;
      if (S.foldDeg > 5 && !S.reverse) c.setLineDash([4, 4]);
      c.beginPath(); c.moveTo(ox, oy); c.lineTo(rx, ry); c.stroke();
      c.setLineDash([]);

      c.fillStyle = '#0f172a'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
      c.fillText('入射角 ∠i = ' + S.angle + '°  |  反射角 ∠r = ' + S.angle + '°', w / 2, h - 10);
      if (S.foldDeg > 5) {
        c.fillStyle = '#dc2626'; c.font = 'bold 11px sans-serif';
        c.fillText('纸板 F 折转 ' + S.foldDeg + '°（板上看不到反射光）', w / 2, 16);
      }
    }

    ctx.sideLabEl.innerHTML =
      '<div class="panel-sec">' +
        '<h5>光路与纸板控制</h5>' +
        '<div class="ctrl-row"><span>入射角 i</span><div class="slider-wrap"><input id="rf-ang" type="range" min="0" max="75" step="5"><output id="rf-ang-o"></output></div></div>' +
        '<div class="ctrl-row"><span>折转纸板F</span><div class="slider-wrap"><input id="rf-fold" type="range" min="0" max="75" step="5"><output id="rf-fold-o"></output></div></div>' +
        '<div style="display:flex;gap:6px;margin:6px 0;">' +
          '<button class="btn small" id="rf-0" style="flex:1;">0° 垂直入射</button>' +
          '<button class="btn small" id="rf-f45" style="flex:1;">折转 F 45°</button>' +
          '<button class="btn small" id="rf-flat" style="flex:1;">展平纸板</button>' +
        '</div>' +
        '<label class="toggle" style="margin-top:4px;"><span>🔁 沿原反射光反向入射（验证光路可逆）</span><input type="checkbox" id="rf-rev"></label>' +
      '</div>' +
      '<div class="panel-sec">' +
        '<h5>实验现象与规律</h5>' +
        '<div class="check-list" id="rf-checks"></div>' +
        '<div class="result-box" id="rf-res"></div>' +
        '<button class="btn primary block" id="rf-rec" style="margin-top:8px;">📝 记录这组角度数据</button>' +
      '</div>';

    var slAng = ctx.sideLabEl.querySelector('#rf-ang');
    var slFold = ctx.sideLabEl.querySelector('#rf-fold');
    slAng.addEventListener('input', function () { S.angle = +slAng.value; syncAll(); });
    slFold.addEventListener('input', function () { S.foldDeg = +slFold.value; syncAll(); });
    ctx.sideLabEl.querySelector('#rf-0').addEventListener('click', function () { S.angle = 0; S.foldDeg = 0; syncAll(); });
    ctx.sideLabEl.querySelector('#rf-f45').addEventListener('click', function () { S.foldDeg = 45; syncAll(); });
    ctx.sideLabEl.querySelector('#rf-flat').addEventListener('click', function () { S.foldDeg = 0; syncAll(); });
    ctx.sideLabEl.querySelector('#rf-rev').addEventListener('change', function (e) { S.reverse = e.target.checked; syncAll(); });

    ctx.sideLabEl.querySelector('#rf-rec').addEventListener('click', function () {
      if (S.foldDeg > 0) { ctx.toast('请先展平纸板 F（0°）再测量反射角'); return; }
      records.push({ i: S.angle, r: S.angle, coplanar: '是' });
      renderData();
      ctx.toast('已记录：∠i = ' + S.angle + '°，∠r = ' + S.angle + '°');
    });

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.i + '°</td><td><b>' + r.r + '°</b></td><td>' + r.coplanar + '</td></tr>';
          }).join('')
        : '<tr><td colspan="4" class="muted" style="padding:16px;">改变入射角多测几组数据，验证 ∠r = ∠i。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">光的反射实验记录表</strong>' +
          (records.length ? '<button class="btn small" id="rf-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>入射角 i</th><th>反射角 r</th><th>是否共面</th></tr></thead><tbody>' + rows + '</tbody></table>';
      var clr = ctx.sideDataEl.querySelector('#rf-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    function syncAll() {
      var rad = S.angle * Math.PI / 180;
      var L = 14.5;
      var O = new T.Vector3(0, 0.88, 0.28);
      var pLeft  = new T.Vector3(-Math.sin(rad) * L, 0.88 + Math.cos(rad) * L, 0.28);
      var pRight = new T.Vector3( Math.sin(rad) * L, 0.88 + Math.cos(rad) * L, 0.28);

      var pSrc = S.reverse ? pRight : pLeft;
      var pDst = S.reverse ? pLeft : pRight;
      placeRay(rayInMesh, pSrc, O);
      placeRay(rayOutMesh, O, pDst);

      // 激光笔指向 O
      var dirToO = O.clone().sub(pSrc).normalize();
      laserGun.position.copy(pSrc).addScaledVector(dirToO, -1.2);
      laserGun.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dirToO);

      cardFPivot.rotation.y = S.foldDeg * Math.PI / 180;

      labIn.set('入射光线 (∠i=' + S.angle + '°)');
      labOut.set('反射光线 (∠r=' + S.angle + '°)');
      ctx.setReadouts([
        { label: '入射角 i', value: S.angle + '°' },
        { label: '反射角 r', value: S.angle + '°' },
        { label: '折转角', value: S.foldDeg + '°' }
      ]);

      slAng.value = S.angle; ctx.sideLabEl.querySelector('#rf-ang-o').textContent = S.angle + '°';
      slFold.value = S.foldDeg; ctx.sideLabEl.querySelector('#rf-fold-o').textContent = S.foldDeg + '°';

      ctx.sideLabEl.querySelector('#rf-checks').innerHTML =
        '<div class="check ' + (S.foldDeg === 0 ? 'ok' : 'bad') + '">' +
          (S.foldDeg === 0 ? '✓ 纸板 E、F 共面，纸板 F 上清晰呈现反射光线' : '⚠ 纸板 F 已折转 ' + S.foldDeg + '°，反射光悬在原平面，纸板 F 上看不到！') + '</div>' +
        (S.reverse ? '<div class="check ok">🔁 反向入射沿原路返回 → 证明光路可逆！</div>' : '');
      ctx.sideLabEl.querySelector('#rf-res').innerHTML =
        '<div>结论：<b>反射角 = 入射角 = ' + S.angle + '°</b> · 三线共面、法线居中</div>';
      drawAngleInset();
    }

    renderData();
    syncAll();

    return {
      reset: function () { S.angle = 40; S.foldDeg = 0; S.reverse = false; ctx.sideLabEl.querySelector('#rf-rev').checked = false; syncAll(); },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
