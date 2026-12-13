/* =========================================================
   3D 互动实验模块：#09 测量固体和液体的密度（沪科版八年级 5.3）
   - 双模式：测固体密度（排水法） / 测液体密度（差值法）
   - 3D 电子秤/天平 + 3D 透明量筒（浸入固体/倒入液体液面真实上升）
   - 右上角量筒凹液面放大窗（视线平视刻度线）+ 误差分析踩坑提示
   ========================================================= */
PHYS.registerExperiment('density', {
  questions: [
    { q: '测量不规则小石块的密度需要哪些器材？实验原理公式是什么？', a: '天平（测质量 m）和量筒（排水法测体积 V = V2 − V1），原理公式 ρ = m / V。' },
    { q: '量筒读数时，视线应该怎样看？如果俯视凹液面，读出的体积会偏大还是偏小？', a: '视线应与凹液面的最低处相平。俯视读数偏大（口诀：俯大仰小），仰视读数偏小。' },
    { q: '【高频误差 1】测固体密度时，如果先用量筒排水法测体积，再拿出来用天平测质量，测出的密度会偏大还是偏小？', a: '偏大！因为固体从水中拿出时表面沾有水，导致测得的质量 m 偏大，由 ρ = m/V 可知密度偏大。必须先测质量再测体积！' },
    { q: '切换到【测液体密度】，为什么推荐步骤是“先测烧杯+液体总质量 m1 → 倒出一部分进量筒测体积 V → 再测剩余总质量 m2”？', a: '这样做求出的质量 m = m1 − m2 正好是倒入量筒那部分液体的真实质量，彻底消除了烧杯内壁残留液体带来的误差！' },
    { q: '如果测液体密度时先测空烧杯质量，倒液体后再把烧杯里的液体全部倒入量筒测体积，结果会偏大还是偏小？', a: '偏大！因为烧杯壁会残留一部分液体，导致倒入量筒测得的体积 V 偏小，由 ρ = m/V 得密度偏大。' },
    { q: '把 100 g 铁块切成大小不等的两块，它们的密度会发生变化吗？为什么？', a: '不变！密度是物质本身的特性，与物体的质量、体积大小无关（同种物质同状态密度相同）。' }
  ],

  design: {
    hook: {
      title: '外观差不多的金属块，不靠秤能分清谁是铝、铁、铜吗？',
      desc: '先出示体积相近但质量悬殊的铝块、铁块、铜块，引出用 m/V 比值（密度）鉴别物质的方法。'
    },
    ladder: {
      title: '测固体（先称质量→再排水测体积）→ 测液体（差值法消残液误差）',
      desc: '借助 3D 量筒液面上升动画和右上角凹液面放大镜，逐组测量不同金属和液体，记录并查密度表鉴别物质。'
    },
    pit: {
      title: '顺序颠倒引起的“沾水误差”和“烧杯残液误差”',
      desc: '在界面上专门提供误差分析开关，让学生对比“先测体积再测质量”和“差值法”对 ρ = m/V 分子、分母的真实影响。'
    },
    timeline: [
      { stage: '钩子引入', mins: 5, color: '#ea7a12', items: ['拿出 3 块待鉴别金属块，提出任务：用天平与量筒测出它们的密度并判断材料。'] },
      { stage: '测固体密度', mins: 16, color: '#2563eb', items: ['依次选择铝块、铁块、铜块、石块，先记质量 m，再点击「浸入量筒」读取 V1 与 V2，记录并计算 ρ = m/(V2−V1)。', '强调量筒平视凹液面最低处。'] },
      { stage: '测液体密度', mins: 14, color: '#7c3aed', items: ['切换顶部「🥛 测液体密度」，演示差值法：m1（总质量）→ 倒入量筒读 V → m2（剩余质量），计算 ρ = (m1−m2)/V。'] },
      { stage: '误差辨析与练习', mins: 10, color: '#0d9488', items: ['对比沾水与烧杯壁残留液体导致的偏大/偏小规律，并用「边做边问」巩固。'] }
    ]
  },

  pitfalls: [
    { wrong: '测石块密度时，先排水法测体积再擦干测质量结果一样准。', why: '石块表面易残留水分导致质量 m 偏大，从而测得密度偏大；正确顺序永远是先测质量、再测体积。' },
    { wrong: '密度单位换算：1 g/cm³ = 100 kg/m³。', why: '错！1 g/cm³ = 1.0 × 10³ kg/m³ = 1000 kg/m³。' }
  ],

  mount: function (ctx) {
    var T = window.THREE;
    var kit = PHYS.three;
    var mk = PHYS.mech;

    var SOLIDS = [
      { id: 'al',    name: '铝块', m: 54.0,  v: 20.0, color: 0xcbd5e1 },
      { id: 'iron',  name: '铁块', m: 158.0, v: 20.0, color: 0x475569 },
      { id: 'cu',    name: '铜块', m: 178.0, v: 20.0, color: 0xd97706 },
      { id: 'stone', name: '石块', m: 65.0,  v: 25.0, color: 0x94a3b8 }
    ];
    var LIQ_SAMPLES = [
      { id: 'salt',    name: '盐水',   rho: 1.15, color: 'rgba(20,184,166,0.42)', hex: 0x14b8a6 },
      { id: 'water',   name: '清水',   rho: 1.00, color: 'rgba(56,189,248,0.40)', hex: 0x38bdf8 },
      { id: 'oil',     name: '植物油', rho: 0.90, color: 'rgba(245,158,11,0.42)', hex: 0xf59e0b },
      { id: 'alcohol', name: '酒精',   rho: 0.80, color: 'rgba(103,232,249,0.34)', hex: 0x67e8f9 }
    ];

    var S = {
      mode: 'solid',   // 'solid' | 'liquid'
      solidIdx: 0,
      v1: 40,          // 量筒初始水量 mL
      submerged: false,
      liqIdx: 0,
      pourVol: 40,     // 倒入量筒的液体体积 mL
      poured: true
    };
    var records = [];

    var stage = kit.createStage(ctx.stageEl, {
      fov: 36, target: new T.Vector3(0, 8.5, 0), distance: 56, theta: 0.16, phi: 1.18, minDist: 30, maxDist: 100
    });
    stage.addDefaultLights();
    var scene = stage.scene;

    scene.add(mk.makeTable(54, 30));

    // 左侧：3D 电子天平平台
    var scaleGroup = new T.Group();
    scaleGroup.position.set(-12, 0, 0);
    var scaleBody = kit.box(13, 2.2, 11, 0xf8fafc, { roughness: 0.45 });
    scaleBody.position.y = 1.1; scaleGroup.add(scaleBody);
    var scalePan = kit.cyl(4.6, 4.6, 0.45, 0xcbd5e1, { metalness: 0.65, roughness: 0.3 }, 28);
    scalePan.position.y = 2.42; scaleGroup.add(scalePan);
    var lcdTex = kit.makeCanvasTexture(256, 72);
    var lcd = new T.Mesh(new T.PlaneGeometry(7.2, 2.0), new T.MeshBasicMaterial({ map: lcdTex }));
    lcd.rotation.x = -Math.PI * 0.35;
    lcd.position.set(0, 1.9, 5.1);
    scaleGroup.add(lcd);
    scene.add(scaleGroup);

    // 烧杯（液体模式放天平上）
    var cup = mk.makeBeaker(3.3, 8.5);
    cup.group.position.set(-12, 2.65, 0);
    scene.add(cup.group);

    // 固体样品（在天平上或浸入量筒中）
    var solidMesh = kit.box(3.4, 3.4, 3.4, 0xcbd5e1, { metalness: 0.45, roughness: 0.4 });
    scene.add(solidMesh);

    // 右侧：3D 量筒（0~100 mL）
    var cylGroup = new T.Group();
    cylGroup.position.set(11, 0, 0);
    var cylBase = kit.cyl(4.6, 5.0, 0.8, 0x94a3b8, { roughness: 0.4 }, 28);
    cylBase.position.y = 0.4; cylGroup.add(cylBase);
    var cylWall = new T.Mesh(
      new T.CylinderGeometry(3.2, 3.2, 20, 32, 1, true),
      new T.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.25, side: T.DoubleSide, depthWrite: false })
    );
    cylWall.position.y = 10.8; cylGroup.add(cylWall);
    var cylRim = new T.Mesh(new T.TorusGeometry(3.2, 0.14, 10, 32), new T.MeshStandardMaterial({ color: 0x94a3b8 }));
    cylRim.rotation.x = Math.PI / 2; cylRim.position.y = 20.8; cylGroup.add(cylRim);

    var cylLiqMat = new T.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45, depthWrite: false });
    var cylLiq = new T.Mesh(new T.CylinderGeometry(3.0, 3.0, 1, 32), cylLiqMat);
    cylGroup.add(cylLiq);
    var cylSurf = new T.Mesh(new T.CircleGeometry(3.0, 32), new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65, side: T.DoubleSide }));
    cylSurf.rotation.x = -Math.PI / 2;
    cylGroup.add(cylSurf);
    scene.add(cylGroup);

    var labLeft  = stage.addLabel('', function () { return new T.Vector3(-12, 12.2, 0); }, 'blue');
    var labRight = stage.addLabel('', function () { return new T.Vector3(11, 22.5, 0); }, 'teal');

    var insetCanvas = ctx.useInset('量筒凹液面放大', '平视读数');
    insetCanvas.height = 176;
    var insetCtx = insetCanvas.getContext('2d');
    ctx.setHint('顶部切换“测固体密度 / 测液体密度”；拖动空白处可旋转 3D 视角');

    ctx.scenesEl.innerHTML =
      '<div class="seg" id="den-mode">' +
        '<button class="active" data-m="solid">🪨 测固体密度（排水法）</button>' +
        '<button data-m="liquid">🥛 测液体密度（差值法）</button>' +
      '</div>';
    ctx.scenesEl.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { S.mode = b.dataset.m; buildControls(); syncAll(); });
    });

    function drawLcd(text) {
      var c = lcdTex.ctx;
      c.fillStyle = '#0f172a'; c.fillRect(0, 0, 256, 72);
      c.fillStyle = '#34d399'; c.font = 'bold 40px monospace';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, 128, 38);
      lcdTex.needsUpdate = true;
    }

    function calc() {
      if (S.mode === 'solid') {
        var sol = SOLIDS[S.solidIdx];
        var volNow = S.submerged ? (S.v1 + sol.v) : S.v1;
        var rho = sol.m / sol.v;
        return { sol: sol, mShown: S.submerged ? 0 : sol.m, volNow: volNow, rho: rho };
      } else {
        var liq = LIQ_SAMPLES[S.liqIdx];
        var mCup = 32.0;
        var initVol = 70;
        var m1 = mCup + initVol * liq.rho;
        var m2 = mCup + (initVol - (S.poured ? S.pourVol : 0)) * liq.rho;
        var mLiq = S.poured ? S.pourVol * liq.rho : 0;
        return { liq: liq, m1: m1, m2: m2, mShown: m2, mLiq: mLiq, volNow: S.poured ? S.pourVol : 0, rho: liq.rho };
      }
    }

    function buildControls() {
      if (S.mode === 'solid') {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>测固体密度（排水法）</h5>' +
            '<div class="ctrl-row"><span>选择固体</span><div class="seg" id="den-sol">' +
              SOLIDS.map(function (s, i) { return '<button data-i="' + i + '">' + s.name + '</button>'; }).join('') +
            '</div></div>' +
            '<div class="ctrl-row"><span>初水量V1</span><div class="slider-wrap"><input id="den-v1" type="range" min="30" max="60" step="5"><output id="den-v1-out"></output></div></div>' +
            '<div class="ctrl-row"><span>操作步骤</span><button class="btn small primary" id="den-sub" style="width:100%;"></button></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>计算与记录（ρ = m / V）</h5>' +
            '<div class="result-box" id="den-res"></div>' +
            '<button class="btn primary block" id="den-rec" style="margin-top:8px;">📝 记录这组密度数据</button>' +
          '</div>';
        ctx.sideLabEl.querySelectorAll('#den-sol button').forEach(function (b) {
          b.addEventListener('click', function () { S.solidIdx = +b.dataset.i; syncAll(); });
        });
        ctx.sideLabEl.querySelector('#den-v1').addEventListener('input', function (e) { S.v1 = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#den-sub').addEventListener('click', function () { S.submerged = !S.submerged; syncAll(); });
      } else {
        ctx.sideLabEl.innerHTML =
          '<div class="panel-sec">' +
            '<h5>测液体密度（差值法消除残液误差）</h5>' +
            '<div class="ctrl-row"><span>选择液体</span><div class="seg" id="den-liq">' +
              LIQ_SAMPLES.map(function (l, i) { return '<button data-i="' + i + '">' + l.name + '</button>'; }).join('') +
            '</div></div>' +
            '<div class="ctrl-row"><span>倒入体积</span><div class="slider-wrap"><input id="den-pv" type="range" min="20" max="60" step="5"><output id="den-pv-out"></output></div></div>' +
            '<div class="ctrl-row"><span>操作步骤</span><button class="btn small primary" id="den-pour" style="width:100%;"></button></div>' +
          '</div>' +
          '<div class="panel-sec">' +
            '<h5>计算与记录（ρ = (m1−m2) / V）</h5>' +
            '<div class="result-box" id="den-res"></div>' +
            '<button class="btn primary block" id="den-rec" style="margin-top:8px;">📝 记录这组密度数据</button>' +
          '</div>';
        ctx.sideLabEl.querySelectorAll('#den-liq button').forEach(function (b) {
          b.addEventListener('click', function () { S.liqIdx = +b.dataset.i; syncAll(); });
        });
        ctx.sideLabEl.querySelector('#den-pv').addEventListener('input', function (e) { S.pourVol = +e.target.value; syncAll(); });
        ctx.sideLabEl.querySelector('#den-pour').addEventListener('click', function () { S.poured = !S.poured; syncAll(); });
      }
      ctx.sideLabEl.querySelector('#den-rec').addEventListener('click', function () {
        var p = calc();
        if (S.mode === 'solid') {
          if (!S.submerged) { ctx.toast('请先点击“浸入量筒”测出总体积 V2 再记录'); return; }
          records.push({ name: p.sol.name, m: p.sol.m.toFixed(1), v: p.sol.v.toFixed(1), rho: p.rho.toFixed(2) });
        } else {
          if (!S.poured) { ctx.toast('请先点击“倒入量筒”测出体积 V 再记录'); return; }
          records.push({ name: p.liq.name, m: p.mLiq.toFixed(1), v: S.pourVol.toFixed(1), rho: p.rho.toFixed(2) });
        }
        renderData();
        ctx.toast('已记录：' + records[records.length - 1].name + ' ρ = ' + records[records.length - 1].rho + ' g/cm³');
      });
    }

    function renderData() {
      ctx.setDataCount(records.length);
      var rows = records.length
        ? records.map(function (r, idx) {
            return '<tr><td>' + (idx + 1) + '</td><td>' + r.name + '</td><td>' + r.m + '</td><td>' + r.v + '</td><td><b>' + r.rho + '</b></td></tr>';
          }).join('')
        : '<tr><td colspan="5" class="muted" style="padding:16px;">暂无记录，完成测量后点“记录这组密度数据”。</td></tr>';
      ctx.sideDataEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<strong style="font-size:13px;">密度测量记录表</strong>' +
          (records.length ? '<button class="btn small" id="den-clr">清空</button>' : '') +
        '</div>' +
        '<table class="data-table"><thead><tr><th>次</th><th>物质</th><th>m / g</th><th>V / cm³</th><th>ρ (g/cm³)</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="callout blue" style="margin-top:10px;font-size:12px;">常见密度：铝 2.7 · 铁 7.9 · 铜 8.9 · 水 1.0 · 酒精 0.8 (g/cm³)</div>';
      var clr = ctx.sideDataEl.querySelector('#den-clr');
      if (clr) clr.addEventListener('click', function () { records = []; renderData(); });
    }

    var targetCylVol = 40, curCylVol = 40;
    function syncAll() {
      var p = calc();
      ctx.scenesEl.querySelectorAll('button').forEach(function (b) { b.classList.toggle('active', b.dataset.m === S.mode); });

      if (S.mode === 'solid') {
        cup.group.visible = false;
        solidMesh.visible = true;
        solidMesh.material.color.setHex(p.sol.color);
        solidMesh.position.set(S.submerged ? 11 : -12, S.submerged ? 2.6 : 4.35, 0);
        targetCylVol = p.volNow;
        cylLiqMat.color.setHex(0x38bdf8);
        cylSurf.material.color.setHex(0x38bdf8);
        drawLcd((S.submerged ? 0 : p.sol.m).toFixed(1) + ' g');

        labLeft.set('天平：m = ' + p.sol.m.toFixed(1) + ' g');
        labRight.set('量筒：' + (S.submerged ? ('V2 = ' + p.volNow.toFixed(0) + ' mL') : ('V1 = ' + S.v1 + ' mL')));
        ctx.setReadouts([
          { label: '质量 m', value: p.sol.m.toFixed(1) + ' g' },
          { label: '体积 V', value: S.submerged ? (p.sol.v.toFixed(1) + ' cm³') : '待浸入' },
          { label: '密度 ρ', value: S.submerged ? (p.rho.toFixed(2) + ' g/cm³') : '—' }
        ]);

        ctx.sideLabEl.querySelectorAll('#den-sol button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.solidIdx); });
        ctx.sideLabEl.querySelector('#den-v1').value = S.v1;
        ctx.sideLabEl.querySelector('#den-v1-out').textContent = S.v1 + ' mL';
        ctx.sideLabEl.querySelector('#den-sub').textContent = S.submerged ? '⬆️ 取出放回天平' : '⬇️ 浸入量筒测体积';
        ctx.sideLabEl.querySelector('#den-res').innerHTML =
          '<div>质量 m = <b>' + p.sol.m.toFixed(1) + ' g</b> · 初水 V1 = ' + S.v1 + ' mL</div>' +
          '<div>总体积 V2 = ' + (S.submerged ? p.volNow.toFixed(1) + ' mL → V = <b>' + p.sol.v.toFixed(1) + ' cm³</b>' : '请先浸入量筒') + '</div>' +
          '<div>密度 ρ = <b>' + (S.submerged ? p.rho.toFixed(2) + ' g/cm³ (' + Math.round(p.rho * 1000) + ' kg/m³)' : '—') + '</b></div>';
      } else {
        cup.group.visible = true;
        solidMesh.visible = false;
        var cupRem = 70 - (S.poured ? S.pourVol : 0);
        cup.setLiquid((cupRem / 70) * 6.5, S.liqIdx === 0 ? 'salt' : (S.liqIdx === 3 ? 'alcohol' : 'water'));
        targetCylVol = p.volNow;
        cylLiqMat.color.setHex(p.liq.hex);
        cylSurf.material.color.setHex(p.liq.hex);
        drawLcd(p.mShown.toFixed(1) + ' g');

        labLeft.set('烧杯+液：' + (S.poured ? ('m2 = ' + p.m2.toFixed(1) + ' g') : ('m1 = ' + p.m1.toFixed(1) + ' g')));
        labRight.set('量筒：V = ' + p.volNow + ' mL');
        ctx.setReadouts([
          { label: 'm1 − m2', value: S.poured ? (p.mLiq.toFixed(1) + ' g') : '待倒入' },
          { label: '体积 V', value: p.volNow + ' cm³' },
          { label: '密度 ρ', value: S.poured ? (p.rho.toFixed(2) + ' g/cm³') : '—' }
        ]);

        ctx.sideLabEl.querySelectorAll('#den-liq button').forEach(function (b) { b.classList.toggle('active', +b.dataset.i === S.liqIdx); });
        ctx.sideLabEl.querySelector('#den-pv').value = S.pourVol;
        ctx.sideLabEl.querySelector('#den-pv-out').textContent = S.pourVol + ' mL';
        ctx.sideLabEl.querySelector('#den-pour').textContent = S.poured ? '↺ 倒回烧杯测初重 m1' : '🫗 倒入量筒测体积 V';
        ctx.sideLabEl.querySelector('#den-res').innerHTML =
          '<div>初总重 m1 = ' + p.m1.toFixed(1) + ' g · 剩总重 m2 = ' + p.m2.toFixed(1) + ' g</div>' +
          '<div>量筒内液体质量 m = <b>' + p.mLiq.toFixed(1) + ' g</b>，体积 V = ' + p.volNow + ' cm³</div>' +
          '<div>密度 ρ = <b>' + (S.poured ? p.rho.toFixed(2) + ' g/cm³' : '—') + '</b></div>';
      }
    }

    stage.onFrame(function (dt) {
      curCylVol += (targetCylVol - curCylVol) * Math.min(1, dt * 10);
      var lh = Math.max(0.05, (curCylVol / 100) * 18.5);
      cylLiq.visible = curCylVol > 0.5;
      cylSurf.visible = curCylVol > 0.5;
      cylLiq.scale.set(1, lh, 1);
      cylLiq.position.y = 0.8 + lh / 2;
      cylSurf.position.y = 0.8 + lh;

      var colorStr = S.mode === 'solid' ? 'rgba(56,189,248,0.40)' : LIQ_SAMPLES[S.liqIdx].color;
      mk.drawCylinderInset(insetCtx, insetCanvas.width, insetCanvas.height, curCylVol, 100, { color: colorStr });
    });

    buildControls();
    renderData();
    syncAll();

    return {
      reset: function () {
        S.mode = 'solid'; S.solidIdx = 0; S.v1 = 40; S.submerged = false; S.liqIdx = 0; S.pourVol = 40; S.poured = true;
        buildControls(); syncAll();
      },
      resetCamera: function () { stage.resetView(); },
      dispose: function () { stage.dispose(); }
    };
  }
});
