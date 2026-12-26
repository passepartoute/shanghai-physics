/* =========================================================
   概念建构课 · 第 06–10 节（浮沉与四法 / 杠杆力臂与滑轮组 / 动态电路 ΔU/ΔI / 电路故障盲测 / 多档位与家庭用电）
   ========================================================= */

/* ---------------------------------------------------------
   06. 浮沉判据 & 浮力计算「四法选型」沙盒
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'buoyancy-choice',
  no: '06',
  tag: '06 · 浮沉判据',
  short: '物体浮沉与四法选型',
  sub: '调密度看漂浮/悬浮/沉底',
  title: '物体浮沉沙盒：比密度定状态，秒选最优浮力公式',
  intro: '把一块体积固定 V = 100 cm³ 的物块放入液体中：拖动改变物块密度 ρ物 或切换液体（酒精 / 水 / 盐水），观察物块如何自动漂浮、悬浮或沉底，并看清“漂浮时 F浮 等于 G 而不是大于 G”！',
  chapter: 'c9',
  expId: 'buoyancy',
  domain: 'mech',
  mount: function (el) {
    var rhoObj = 0.7; // g/cm^3
    var rhoLiq = 1.0; // g/cm^3
    var liqs = [
      { name: '酒精 (0.8 g/cm³)', v: 0.8, col: '#fef3c7' },
      { name: '纯水 (1.0 g/cm³)', v: 1.0, col: '#bae6fd' },
      { name: '浓盐水 (1.2 g/cm³)', v: 1.2, col: '#a7f3d0' }
    ];

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="pill-row" id="m06-liqs">' +
          liqs.map(function (l) {
            return '<button class="chip ' + (l.v === rhoLiq ? 'active' : '') + '" data-r="' + l.v + '">' + l.name + '</button>';
          }).join('') +
          '<button class="chip" data-preset="ship">🚢 河水入海（漂浮上浮）</button>' +
          '<button class="chip" data-preset="egg">🥚 鸡蛋悬浮（ρ物 = ρ液）</button>' +
        '</div>' +
        '<div class="lc-sliders">' +
          '<label class="lc-slider-row"><span>物块密度 ρ物</span><input id="m06-rho" type="range" min="0.4" max="2.4" step="0.1" value="0.7"><output id="m06-rho-out">0.7 g/cm³</output></label>' +
        '</div>' +
      '</div>' +
      '<div class="lc-split">' +
        '<div class="lc-svg-box"><svg id="m06-svg" viewBox="0 0 340 215"></svg></div>' +
        '<div id="m06-info"></div>' +
      '</div>';

    var rhoSlider = el.querySelector('#m06-rho');

    function render() {
      rhoSlider.value = String(rhoObj);
      el.querySelector('#m06-rho-out').textContent = rhoObj.toFixed(1) + ' g/cm³';
      el.querySelectorAll('#m06-liqs [data-r]').forEach(function (b) {
        b.classList.toggle('active', Math.abs(parseFloat(b.dataset.r) - rhoLiq) < 0.01);
      });

      var liqObj = liqs.find(function (l) { return Math.abs(l.v - rhoLiq) < 0.01; }) || liqs[1];
      // V = 100 cm^3 = 1e-4 m^3, g = 10 N/kg => G = rhoObj(g/cm3) * 1 N
      var G = rhoObj * 1.0;
      var state, vSubRatio, Fb, method, explain;

      if (rhoObj < rhoLiq - 0.02) {
        state = '漂浮（露出液面）';
        vSubRatio = rhoObj / rhoLiq;
        Fb = G;
        method = '优先用【平衡法】：F浮 = G物';
        explain = '因 ρ物 (' + rhoObj.toFixed(1) + ') &lt; ρ液 (' + rhoLiq.toFixed(1) + ')，物块最终静止漂浮，<strong>F浮 = G物 = ' + G.toFixed(2) + ' N</strong>（注意不是大于重力！）；浸入体积占比 V排 / V物 = ρ物 / ρ液 = <strong>' + Math.round(vSubRatio * 100) + '%</strong>。';
      } else if (Math.abs(rhoObj - rhoLiq) <= 0.02) {
        state = '悬浮（水中任意深静止）';
        vSubRatio = 1.0;
        Fb = G;
        method = '【平衡法】与【阿基米德】等价：F浮 = G物 = ρ液gV物';
        explain = '因 ρ物 = ρ液 = ' + rhoLiq.toFixed(1) + ' g/cm³，物块完全浸没且停留在液体内部任意深度，<strong>F浮 = G物 = ' + G.toFixed(2) + ' N</strong>，V排 = V物。';
      } else {
        state = '沉底（受杯底支持力 N）';
        vSubRatio = 1.0;
        Fb = rhoLiq * 1.0;
        method = '优先用【阿基米德原理】：F浮 = ρ液 g V物';
        explain = '因 ρ物 (' + rhoObj.toFixed(1) + ') &gt; ρ液 (' + rhoLiq.toFixed(1) + ')，最大浮力 F浮 = ' + Fb.toFixed(2) + ' N 仍小于重力 G = ' + G.toFixed(2) + ' N，物块沉底并受到杯底向上支持力 N = G − F浮 = <strong>' + (G - Fb).toFixed(2) + ' N</strong>！';
      }

      // 绘制烧杯与物块
      var waterY = 74, tankBottom = 186, boxH = 54, boxW = 68;
      var boxY;
      if (rhoObj < rhoLiq - 0.02) {
        boxY = waterY - boxH * (1 - vSubRatio);
      } else if (Math.abs(rhoObj - rhoLiq) <= 0.02) {
        boxY = 104;
      } else {
        boxY = tankBottom - boxH;
      }
      var cx = 170, cy = boxY + boxH / 2;
      var lenG = Math.min(54, 18 + G * 16);
      var lenF = Math.min(54, 18 + Fb * 16);

      el.querySelector('#m06-svg').innerHTML =
        '<defs>' +
          '<marker id="m06-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#dc2626"/></marker>' +
          '<marker id="m06-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#0d9488"/></marker>' +
        '</defs>' +
        '<rect x="75" y="' + waterY + '" width="190" height="' + (tankBottom - waterY) + '" fill="' + liqObj.col + '"/>' +
        '<polyline points="75,38 75,' + tankBottom + ' 265,' + tankBottom + ' 265,38" fill="none" stroke="#334155" stroke-width="2.6"/>' +
        '<rect x="' + (cx - boxW / 2) + '" y="' + boxY.toFixed(1) + '" width="' + boxW + '" height="' + boxH + '" rx="6" fill="#64748b" stroke="#1e293b" stroke-width="2"/>' +
        '<circle cx="' + cx + '" cy="' + cy.toFixed(1) + '" r="3.5" fill="#fff"/>' +
        '<line x1="' + (cx - 10) + '" y1="' + cy.toFixed(1) + '" x2="' + (cx - 10) + '" y2="' + (cy - lenF).toFixed(1) + '" stroke="#0d9488" stroke-width="3" marker-end="url(#m06-t)"/>' +
        '<text x="' + (cx - 18) + '" y="' + Math.max(18, cy - lenF + 6).toFixed(1) + '" text-anchor="end" font-size="11.5" font-weight="800" fill="#0f766e">F浮=' + Fb.toFixed(2) + 'N</text>' +
        '<line x1="' + (cx + 10) + '" y1="' + cy.toFixed(1) + '" x2="' + (cx + 10) + '" y2="' + Math.min(206, cy + lenG).toFixed(1) + '" stroke="#dc2626" stroke-width="3" marker-end="url(#m06-r)"/>' +
        '<text x="' + (cx + 18) + '" y="' + Math.min(204, cy + lenG).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#dc2626">G=' + G.toFixed(2) + 'N</text>' +
        '<text x="170" y="206" text-anchor="middle" font-size="11.5" font-weight="700" fill="#475569">液体：' + liqObj.name + ' · 物块 V = 100 cm³</text>';

      el.querySelector('#m06-info').innerHTML =
        '<div class="lc-metrics" style="grid-template-columns:1fr;">' +
          '<div class="lc-metric"><span>最终浮沉状态</span><strong style="color:var(--blue)">' + state + '</strong></div>' +
          '<div class="lc-metric"><span>浮力 F浮 / 重力 G</span><strong>' + Fb.toFixed(2) + ' N / ' + G.toFixed(2) + ' N</strong></div>' +
          '<div class="lc-metric"><span>推荐计算方法</span><strong style="color:var(--teal);font-size:13px;">' + method + '</strong></div>' +
        '</div>' +
        '<div class="lc-note" style="margin-top:10px;">' + explain + '</div>';
    }

    rhoSlider.addEventListener('input', function () { rhoObj = parseFloat(rhoSlider.value); render(); });
    el.querySelector('#m06-liqs').addEventListener('click', function (e) {
      var r = e.target.closest('[data-r]');
      if (r) { rhoLiq = parseFloat(r.dataset.r); render(); return; }
      var p = e.target.closest('[data-preset]');
      if (!p) return;
      if (p.dataset.preset === 'ship') { rhoObj = 0.6; rhoLiq = rhoLiq === 1.0 ? 1.2 : 1.0; }
      else if (p.dataset.preset === 'egg') { rhoObj = 1.2; rhoLiq = 1.2; }
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   07. 杠杆力臂与动态最小力 + 滑轮组数股数沙盒
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'lever-pulley',
  no: '07',
  tag: '07 · 简单机械',
  short: '杠杆力臂与滑轮组',
  sub: '动态最小力 + 数绳子股数 n',
  title: '杠杆力臂作图与最小力：力臂最长（垂直于连线）时拉力最小！',
  intro: '画力臂最容易犯的错是直接连“支点 O 到作用点 A”。拖动拉力方向角 θ，看垂线段（力臂 l₁）和所需拉力 F₁ 实时变化；切换到滑轮组标签，数清承担动滑轮的绳子股数 n。',
  chapter: 'c10',
  expId: 'lever',
  domain: 'mech',
  mount: function (el) {
    var tab = 'lever'; // lever | pulley
    var angleDeg = 90; // 25..155
    var pulleyIdx = 2; // 0..3

    var pulleys = [
      { name: '定滑轮 (n = 1)', n: 1, gObj: 100, gMov: 0, dir: '向下拉（改方向）', note: '定滑轮本质是等臂杠杆：不省力（F = G），不省距离（s = h），但能改变施力方向。' },
      { name: '单动滑轮 (n = 2)', n: 2, gObj: 100, gMov: 20, dir: '向上拉', note: '动滑轮省一半力但费一倍距离：不计绳重摩擦时 F = (G物 + G动)/2 = 60 N，绳端移动 s = 2h，机械效率 η = G物/(G物+G动) = 83.3%。' },
      { name: '一动一定滑轮组 (n = 3)', n: 3, gObj: 120, gMov: 30, dir: '向上拉（奇动偶定）', note: '绳头系在动滑轮挂钩上，共 3 股绳承担动滑轮！F = (120 + 30)/3 = 50 N，上升 1 m 需拉绳 3 m，η = 120/150 = 80.0%。' },
      { name: '两动两定滑轮组 (n = 4)', n: 4, gObj: 200, gMov: 40, dir: '向下拉（奇动偶定）', note: '绳头系在定滑轮挂钩上，共 4 股绳承担动滑轮！F = (200 + 40)/4 = 60 N，拉绳 4 m 重物才升 1 m，η = 200/240 = 83.3%。' }
    ];

    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<div class="seg" id="m07-tabs">' +
          '<button class="active" data-t="lever">🏗️ 杠杆力臂 & 最小力画板</button>' +
          '<button data-t="pulley">⚙️ 滑轮组股数 n 与效率计算</button>' +
        '</div>' +
        '<div id="m07-subctrl"></div>' +
      '</div>' +
      '<div id="m07-stage"></div>';

    function render() {
      var subCtrl = el.querySelector('#m07-subctrl');
      var stage = el.querySelector('#m07-stage');

      if (tab === 'lever') {
        subCtrl.innerHTML = '<label class="lc-slider-row" style="min-width:280px;"><span>拉力方向角 θ</span><input id="m07-ang" type="range" min="25" max="155" step="5" value="' + angleDeg + '"><output>' + angleDeg + '°</output></label>';
        var rad = angleDeg * Math.PI / 180;
        // O=(70,130), B(重物)=(170,130), A(施力点)=(270,130), OA=200px(代表 2.0 m), OB=100px(1.0 m), G=20 N
        var ox = 70, oy = 130, bx = 170, ax = 270, L = 200;
        var ux = -Math.cos(rad), uy = -Math.sin(rad); // 指向斜上方（θ=90° 竖直向上）
        var fLen = 78;
        var fx = ax + ux * fLen, fy = ay = oy + uy * fLen;
        // 支点 O 到力作用线的垂足 H
        var vx = ox - ax, vy = oy - oy; // (-200, 0)
        var proj = vx * ux + vy * uy;
        var hx = ax + proj * ux, hy = oy + proj * uy;
        var l1 = 2.0 * Math.sin(rad);
        var F1 = (20 * 1.0) / l1;
        var isMin = angleDeg === 90;

        stage.innerHTML =
          '<div class="lc-split">' +
            '<div class="lc-svg-box"><svg viewBox="0 0 360 220">' +
              '<defs>' +
                '<marker id="m07-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#2563eb"/></marker>' +
                '<marker id="m07-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#dc2626"/></marker>' +
              '</defs>' +
              /* 力的作用线延长虚线 */
              '<line x1="' + (ax - ux * 130).toFixed(1) + '" y1="' + (oy - uy * 130).toFixed(1) + '" x2="' + (ax + ux * 140).toFixed(1) + '" y2="' + (oy + uy * 140).toFixed(1) + '" stroke="#93c5fd" stroke-dasharray="4 3"/>' +
              /* 杠杆本体 */
              '<line x1="' + ox + '" y1="' + oy + '" x2="' + ax + '" y2="' + oy + '" stroke="#334155" stroke-width="6" stroke-linecap="round"/>' +
              '<polygon points="70,134 58,158 82,158" fill="#64748b"/><circle cx="' + ox + '" cy="' + oy + '" r="5" fill="#0f172a"/>' +
              '<text x="52" y="128" font-size="12" font-weight="800" fill="#0f172a">O</text>' +
              /* 阻力 G */
              '<rect x="' + (bx - 16) + '" y="156" width="32" height="28" rx="4" fill="#fee2e2" stroke="#dc2626" stroke-width="1.8"/>' +
              '<line x1="' + bx + '" y1="' + oy + '" x2="' + bx + '" y2="154" stroke="#dc2626" stroke-width="2.5" marker-end="url(#m07-r)"/>' +
              '<text x="' + bx + '" y="174" text-anchor="middle" font-size="11" font-weight="800" fill="#dc2626">20N</text>' +
              /* 动力 F1 */
              '<line x1="' + ax + '" y1="' + oy + '" x2="' + fx.toFixed(1) + '" y2="' + fy.toFixed(1) + '" stroke="#2563eb" stroke-width="3.2" marker-end="url(#m07-b)"/>' +
              '<text x="' + (fx + 8).toFixed(1) + '" y="' + (fy + 4).toFixed(1) + '" font-size="12" font-weight="800" fill="#2563eb">F₁=' + F1.toFixed(1) + 'N</text>' +
              /* 真实动力臂 l1（支点 O 到垂足 H） */
              '<line x1="' + ox + '" y1="' + oy + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#0d9488" stroke-width="2.8"/>' +
              '<circle cx="' + hx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="3.5" fill="#0d9488"/>' +
              '<text x="' + ((ox + hx) / 2).toFixed(1) + '" y="' + ((oy + hy) / 2 - 8).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#0f766e">动力臂 l₁=' + l1.toFixed(2) + 'm ⊥</text>' +
            '</svg></div>' +
            '<div>' +
              '<div class="lc-metrics" style="grid-template-columns:1fr;">' +
                '<div class="lc-metric"><span>阻力矩 G · l₂</span><strong>20 N × 1.0 m = 20 N·m</strong></div>' +
                '<div class="lc-metric"><span>当前动力臂 l₁ = OA·sinθ</span><strong style="color:var(--teal)">' + l1.toFixed(2) + ' m（最长 2.00 m）</strong></div>' +
                '<div class="lc-metric"><span>所需最小拉力 F₁ = 20 / l₁</span><strong style="color:' + (isMin ? 'var(--teal)' : 'var(--orange)') + '">' + F1.toFixed(1) + ' N' + (isMin ? ' 🎯 达到最小值！' : '') + '</strong></div>' +
              '</div>' +
              '<div class="lc-note" style="margin-top:10px;">' +
                '💡 <strong>画动态最小力三步口诀</strong>：① 找离支点 O <strong>最远</strong>的点 A；② 连线 OA 作为<strong>最大可能力臂</strong>；③ 过 A 点作 <strong>垂直于 OA</strong> 的力（方向使杠杆往反方向转），此时 θ = 90°，力臂最长、拉力 F₁ 最小！' +
              '</div>' +
            '</div>' +
          '</div>';

        subCtrl.querySelector('#m07-ang').addEventListener('input', function (e) {
          angleDeg = parseInt(e.target.value, 10);
          render();
        });
      } else {
        subCtrl.innerHTML = '<div class="pill-row">' + pulleys.map(function (p, i) {
          return '<button class="chip ' + (i === pulleyIdx ? 'active' : '') + '" data-pi="' + i + '">' + p.name + '</button>';
        }).join('') + '</div>';
        var p = pulleys[pulleyIdx];
        var F = (p.gObj + p.gMov) / p.n;
        var eta = (p.gObj / (p.gObj + p.gMov)) * 100;

        // 简明滑轮股数示意图
        var strands = '';
        for (var i = 0; i < p.n; i++) {
          var sx = 128 + i * (84 / Math.max(1, p.n - 1));
          if (p.n === 1) sx = 170;
          strands += '<line x1="' + sx.toFixed(1) + '" y1="46" x2="' + sx.toFixed(1) + '" y2="142" stroke="#ea7a12" stroke-width="2.6"/>';
        }
        stage.innerHTML =
          '<div class="lc-split">' +
            '<div class="lc-svg-box"><svg viewBox="0 0 340 215">' +
              '<rect x="70" y="20" width="200" height="10" rx="4" fill="#475569"/>' +
              strands +
              '<circle cx="170" cy="48" r="16" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/><text x="170" y="52" text-anchor="middle" font-size="10.5" font-weight="800">定</text>' +
              (p.n > 1 ? '<circle cx="170" cy="142" r="16" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><text x="170" y="146" text-anchor="middle" font-size="10.5" font-weight="800" fill="#1e40af">动</text>' : '') +
              /* 隔离虚线：切开看承担动滑轮的绳子数 */
              '<line x1="92" y1="98" x2="248" y2="98" stroke="#dc2626" stroke-width="2" stroke-dasharray="6 4"/>' +
              '<text x="252" y="102" font-size="11.5" font-weight="800" fill="#dc2626">截线数出 n=' + p.n + ' 股</text>' +
              '<rect x="142" y="168" width="56" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>' +
              '<text x="170" y="188" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">G=' + p.gObj + 'N</text>' +
            '</svg></div>' +
            '<div>' +
              '<div class="lc-metrics" style="grid-template-columns:1fr 1fr;">' +
                '<div class="lc-metric"><span>承担绳股数 n</span><strong style="color:var(--orange)">' + p.n + ' 股</strong></div>' +
                '<div class="lc-metric"><span>自由端拉力 F</span><strong style="color:var(--blue)">' + F.toFixed(1) + ' N</strong></div>' +
                '<div class="lc-metric"><span>重物升 1 m 拉绳 s</span><strong>' + p.n + ' m</strong></div>' +
                '<div class="lc-metric"><span>机械效率 η</span><strong style="color:var(--teal)">' + eta.toFixed(1) + '%</strong></div>' +
              '</div>' +
              '<div class="lc-note" style="margin-top:10px;"><strong>口诀：奇动偶定，截线数 n！</strong>' + p.note + '</div>' +
            '</div>' +
          '</div>';

        subCtrl.addEventListener('click', function (e) {
          var b = e.target.closest('[data-pi]');
          if (!b) return;
          pulleyIdx = parseInt(b.dataset.pi, 10);
          render();
        });
      }
    }

    el.querySelector('#m07-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      tab = b.dataset.t;
      el.querySelectorAll('#m07-tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   08. 上海电学压轴：动态电路四步推演 & |ΔU / ΔI| = R定
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'dynamic-circuit',
  no: '08',
  tag: '08 · 上海电学压轴',
  short: '动态电路与 ΔU/ΔI',
  sub: '四步推演 + 双斜率定值证明',
  title: '上海中考电学王牌：滑片移动看四步，两条 U-I 线斜率绝对值全等于 R₁！',
  intro: '电源 U = 6.0 V 恒定，定值电阻 R₁ = 10 Ω 与滑动变阻器 R₂ 串联，V₁ 测 R₁、V₂ 测 R₂。向右拖动滑片增大 R₂，同步观察电路示数、四步推理链与右侧 U-I 双曲线！',
  chapter: 'c15',
  expId: 'ohm',
  domain: 'elec',
  mount: function (el) {
    var R1 = 10, U = 6.0;
    var R2 = 10; // 0..30
    var prevR2 = 10;

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="lc-sliders">' +
          '<label class="lc-slider-row"><span>变阻器阻值 R₂</span><input id="m08-r2" type="range" min="0" max="30" step="2" value="10"><output id="m08-r2-out">10 Ω</output></label>' +
        '</div>' +
        '<div class="pill-row" id="m08-quick">' +
          '<button class="chip" data-r="2">滑片移到最左（R₂ = 2 Ω）</button>' +
          '<button class="chip" data-r="10">中点位置（R₂ = 10 Ω）</button>' +
          '<button class="chip" data-r="20">向右移大（R₂ = 20 Ω）</button>' +
          '<button class="chip" data-r="30">滑片最右端（R₂ = 30 Ω）</button>' +
        '</div>' +
      '</div>' +
      '<div class="lc-two-svg">' +
        '<div class="lc-svg-box"><div class="lc-svg-cap">串联动态电路（U = 6 V，R₁ = 10 Ω）</div><svg id="m08-cir" viewBox="0 0 340 210"></svg></div>' +
        '<div class="lc-svg-box"><div class="lc-svg-cap">U-I 双图线：|ΔU₁/ΔI| = |ΔU₂/ΔI| = R₁ = 10 Ω</div><svg id="m08-ui" viewBox="0 0 320 210"></svg></div>' +
      '</div>' +
      '<div class="lc-metrics" id="m08-metrics" style="margin-top:10px;"></div>' +
      '<div class="lc-note" id="m08-note" style="margin-top:10px;"></div>';

    var slider = el.querySelector('#m08-r2');

    function render() {
      slider.value = String(R2);
      el.querySelector('#m08-r2-out').textContent = R2 + ' Ω';

      var I = U / (R1 + R2);
      var U1 = I * R1;
      var U2 = U - U1;
      var dirTxt = R2 > prevR2 ? '增大 ↑' : (R2 < prevR2 ? '减小 ↓' : '保持');

      // 左侧串联电路简图
      var sliderX = 200 + (R2 / 30) * 60;
      el.querySelector('#m08-cir').innerHTML =
        /* 外框回路 */
        '<rect x="44" y="48" width="252" height="122" fill="none" stroke="#334155" stroke-width="2.2"/>' +
        /* 电源（底部） */
        '<rect x="135" y="156" width="70" height="26" fill="#fff"/>' +
        '<line x1="162" y1="158" x2="162" y2="182" stroke="#dc2626" stroke-width="3"/>' +
        '<line x1="176" y1="164" x2="176" y2="176" stroke="#1e293b" stroke-width="4"/>' +
        '<text x="170" y="198" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">电源 U = 6.0 V</text>' +
        /* 电流表 A（左侧） */
        '<circle cx="44" cy="110" r="16" fill="#eef4ff" stroke="#2563eb" stroke-width="2.2"/>' +
        '<text x="44" y="114" text-anchor="middle" font-size="12" font-weight="800" fill="#1d4ed8">A</text>' +
        '<text x="66" y="114" font-size="11" font-weight="800" fill="#1d4ed8">' + I.toFixed(2) + 'A</text>' +
        /* 定值电阻 R1 */
        '<rect x="82" y="38" width="64" height="20" rx="3" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="114" y="52" text-anchor="middle" font-size="11" font-weight="800" fill="#1e3a8a">R₁=10Ω</text>' +
        /* V1 并联在 R1 上方 */
        '<polyline points="72,48 72,18 156,18 156,48" fill="none" stroke="#2563eb" stroke-width="1.6"/>' +
        '<circle cx="114" cy="18" r="13" fill="#fff" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="114" y="22" text-anchor="middle" font-size="10.5" font-weight="800" fill="#2563eb">V₁</text>' +
        '<text x="114" y="75" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2563eb">U₁=' + U1.toFixed(2) + 'V</text>' +
        /* 滑动变阻器 R2 */
        '<rect x="196" y="38" width="68" height="20" rx="3" fill="#ffedd5" stroke="#ea7a12" stroke-width="2"/>' +
        '<text x="230" y="52" text-anchor="middle" font-size="11" font-weight="800" fill="#9a3412">R₂=' + R2 + 'Ω</text>' +
        '<line x1="' + sliderX.toFixed(1) + '" y1="26" x2="' + sliderX.toFixed(1) + '" y2="38" stroke="#ea7a12" stroke-width="2.6"/>' +
        '<polygon points="' + (sliderX - 4).toFixed(1) + ',34 ' + (sliderX + 4).toFixed(1) + ',34 ' + sliderX.toFixed(1) + ',39" fill="#ea7a12"/>' +
        /* V2 并联在 R2 下方 */
        '<polyline points="186,48 186,104 274,104 274,48" fill="none" stroke="#ea7a12" stroke-width="1.6"/>' +
        '<circle cx="230" cy="104" r="13" fill="#fff" stroke="#ea7a12" stroke-width="2"/>' +
        '<text x="230" y="108" text-anchor="middle" font-size="10.5" font-weight="800" fill="#ea7a12">V₂</text>' +
        '<text x="230" y="130" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ea7a12">U₂=' + U2.toFixed(2) + 'V</text>';

      // 右侧 U-I 双曲线图（I: 0..0.6 A, U: 0..6 V）
      function gx(iv) { return 42 + (iv / 0.6) * 232; }
      function gy(uv) { return 176 - (uv / 6.0) * 144; }
      var grid = '';
      for (var ii = 0; ii <= 6; ii += 2) {
        var x = gx(ii / 10);
        grid += '<line x1="' + x + '" y1="32" x2="' + x + '" y2="176" stroke="#eef2f7"/>' +
                '<text x="' + x + '" y="192" text-anchor="middle" font-size="10.5" fill="#64748b">' + (ii / 10).toFixed(1) + '</text>';
      }
      for (var uu = 0; uu <= 6; uu += 2) {
        var y = gy(uu);
        grid += '<line x1="42" y1="' + y + '" x2="274" y2="' + y + '" stroke="#eef2f7"/>' +
                '<text x="34" y="' + (y + 3.5) + '" text-anchor="end" font-size="10.5" fill="#64748b">' + uu + '</text>';
      }

      el.querySelector('#m08-ui').innerHTML = grid +
        '<line x1="42" y1="176" x2="288" y2="176" stroke="#475569" stroke-width="1.5"/>' +
        '<line x1="42" y1="176" x2="42" y2="22" stroke="#475569" stroke-width="1.5"/>' +
        '<text x="314" y="180" text-anchor="end" font-size="11" font-weight="700" fill="#334155">I/A</text>' +
        '<text x="48" y="24" font-size="11" font-weight="700" fill="#334155">U/V</text>' +
        /* R1: U1 = 10 * I (蓝线上扬) */
        '<line x1="' + gx(0) + '" y1="' + gy(0) + '" x2="' + gx(0.6) + '" y2="' + gy(6) + '" stroke="#2563eb" stroke-width="2.6"/>' +
        '<text x="224" y="48" font-size="11" font-weight="800" fill="#2563eb">R₁(V₁)</text>' +
        /* R2: U2 = 6 - 10 * I (橙线下倾) */
        '<line x1="' + gx(0) + '" y1="' + gy(6) + '" x2="' + gx(0.6) + '" y2="' + gy(0) + '" stroke="#ea7a12" stroke-width="2.6"/>' +
        '<text x="58" y="48" font-size="11" font-weight="800" fill="#ea7a12">R₂(V₂)</text>' +
        /* 当前电流竖线及双点 */
        '<line x1="' + gx(I).toFixed(1) + '" y1="176" x2="' + gx(I).toFixed(1) + '" y2="32" stroke="#94a3b8" stroke-dasharray="4 3"/>' +
        '<circle cx="' + gx(I).toFixed(1) + '" cy="' + gy(U1).toFixed(1) + '" r="5.5" fill="#2563eb" stroke="#fff" stroke-width="2"/>' +
        '<circle cx="' + gx(I).toFixed(1) + '" cy="' + gy(U2).toFixed(1) + '" r="5.5" fill="#ea7a12" stroke="#fff" stroke-width="2"/>';

      el.querySelector('#m08-metrics').innerHTML =
        '<div class="lc-metric"><span>总电流 I = U/(R₁+R₂)</span><strong style="color:var(--blue)">' + I.toFixed(2) + ' A</strong></div>' +
        '<div class="lc-metric"><span>U₁ / I（比值恒定）</span><strong style="color:var(--blue)">' + R1.toFixed(1) + ' Ω = R₁</strong></div>' +
        '<div class="lc-metric"><span>U₂ / I（随滑片变）</span><strong style="color:var(--orange)">' + R2.toFixed(1) + ' Ω = R₂</strong></div>' +
        '<div class="lc-metric"><span>|ΔU₂ / ΔI|（压轴秒杀！）</span><strong style="color:var(--teal)">恒等于 R₁ = 10 Ω</strong></div>';

      el.querySelector('#m08-note').innerHTML =
        '🧭 <strong>四步推演（滑片使 R₂ ' + dirTxt + '）</strong>：① R总 = R₁ + R₂ = ' + (R1 + R2) + ' Ω；② I = ' + I.toFixed(2) + ' A；③ 定值电阻 U₁ = I·R₁ = ' + U1.toFixed(2) + ' V；④ 变阻器 U₂ = 6.0 − U₁ = ' + U2.toFixed(2) + ' V。<br>' +
        '🔥 <strong>上海压轴必背</strong>：看右图两条直线——无论滑片怎么移，U₁ + U₂ 永远等于 6.0 V，所以 U₁ 减少多少，U₂ 就精准增加多少（ΔU₂ = −ΔU₁），因此 <strong>|ΔU₂ / ΔI| = |ΔU₁ / ΔI| = R₁ = 10 Ω（恒不变！）</strong>，但 <strong>U₂ / I = R₂（会随滑片增大而增大）</strong>！';
    }

    slider.addEventListener('input', function () { prevR2 = R2; R2 = parseInt(slider.value, 10); render(); });
    el.querySelector('#m08-quick').addEventListener('click', function (e) {
      var b = e.target.closest('[data-r]');
      if (!b) return;
      prevR2 = R2;
      R2 = parseInt(b.dataset.r, 10);
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   09. 电路故障「望闻问切」速断沙盒（含随机盲测模式）
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'circuit-fault',
  no: '09',
  tag: '09 · 故障排雷',
  short: '串联电路故障盲测',
  sub: '看灯和两表反推断路/短路',
  title: '电路故障速断沙盒：两步锁定故障——先看电流表判类型，再看电压表定位置！',
  intro: '电路由电源（6 V）、小灯泡 L、定值电阻 R、电流表 A 串联，电压表 V 测小灯泡 L 两端电压。可以先点各种故障看现象，再点「🎲 随机盲测」只看表盘猜故障！',
  chapter: 'c14',
  expId: 'voltammetry',
  domain: 'elec',
  mount: function (el) {
    var faults = {
      ok:      { name: '正常通路', lamp: '正常发光 💡', a: '0.30 A（有示数）', v: '3.0 V（部分电压）', why: '回路畅通无故障，L 与 R 共同分压（各约 3.0 V）。' },
      l_open:  { name: '小灯泡 L 断路', lamp: '熄灭 ❌', a: '0.00 A（无示数）', v: '6.0 V（≈电源电压）', why: '串联回路断开故 A 为 0、灯灭；但 V 经由 R、A 与电源两极连通，电压表内阻极大几乎分走全部电源电压（6.0 V）！' },
      l_short: { name: '小灯泡 L 短路', lamp: '熄灭 ❌', a: '0.60 A（示数偏大）', v: '0.0 V（无示数）', why: 'L 被导线短接不发光、两端电压为 0（V = 0）；电路总电阻只剩 R，电流反而变大！' },
      r_open:  { name: '定值电阻 R 断路', lamp: '熄灭 ❌', a: '0.00 A（无示数）', v: '0.0 V（无示数）', why: 'R 处断开导致 V 右端与电源负极彻底隔绝，整个电路无电流，A 和 V 示数全为 0！' },
      r_short: { name: '定值电阻 R 短路', lamp: '异常耀眼 🔆', a: '0.60 A（示数偏大）', v: '6.0 V（≈电源电压）', why: 'R 相当于导线，6 V 电压全部加在小灯泡 L 上，L 更亮、A 和 V 示数都明显增大！' }
    };
    var cur = 'l_open';
    var quizMode = false;
    var quizFeedback = '';

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="pill-row" id="m09-btns">' +
          Object.keys(faults).map(function (k) {
            return '<button class="chip ' + (k === cur ? 'active' : '') + '" data-f="' + k + '">' + faults[k].name + '</button>';
          }).join('') +
          '<button class="btn small primary" id="m09-quiz" style="margin-left:auto;">🎲 随机出题盲猜故障</button>' +
        '</div>' +
      '</div>' +
      '<div class="lc-split">' +
        '<div class="lc-svg-box"><svg id="m09-svg" viewBox="0 0 340 205"></svg></div>' +
        '<div id="m09-panel"></div>' +
      '</div>';

    function render() {
      var f = faults[cur];
      el.querySelectorAll('#m09-btns .chip').forEach(function (b) {
        b.classList.toggle('active', !quizMode && b.dataset.f === cur);
      });

      var lampFill = cur === 'ok' ? '#fef08a' : (cur === 'r_short' ? '#fde047' : '#e2e8f0');
      var lampStroke = cur === 'ok' || cur === 'r_short' ? '#ca8a04' : '#64748b';
      var faultMark = '';
      if (!quizMode) {
        if (cur === 'l_open') faultMark = '<line x1="104" y1="36" x2="124" y2="56" stroke="#dc2626" stroke-width="3.2"/><line x1="124" y1="36" x2="104" y2="56" stroke="#dc2626" stroke-width="3.2"/><text x="114" y="88" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">此处断路!</text>';
        if (cur === 'l_short') faultMark = '<path d="M 88 46 Q 114 26 140 46" fill="none" stroke="#dc2626" stroke-width="3"/><text x="114" y="88" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">导线短接 L!</text>';
        if (cur === 'r_open') faultMark = '<line x1="216" y1="36" x2="236" y2="56" stroke="#dc2626" stroke-width="3.2"/><line x1="236" y1="36" x2="216" y2="56" stroke="#dc2626" stroke-width="3.2"/><text x="226" y="76" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">R 处断路!</text>';
        if (cur === 'r_short') faultMark = '<path d="M 194 46 Q 226 24 258 46" fill="none" stroke="#dc2626" stroke-width="3"/><text x="226" y="76" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">导线短接 R!</text>';
      }

      el.querySelector('#m09-svg').innerHTML =
        '<rect x="44" y="46" width="252" height="120" fill="none" stroke="#334155" stroke-width="2.2"/>' +
        '<rect x="145" y="154" width="50" height="24" fill="#fff"/>' +
        '<line x1="164" y1="156" x2="164" y2="178" stroke="#dc2626" stroke-width="3"/>' +
        '<line x1="176" y1="161" x2="176" y2="173" stroke="#1e293b" stroke-width="4"/>' +
        '<text x="170" y="195" text-anchor="middle" font-size="11.5" font-weight="800" fill="#334155">电源 6.0 V（闭合开关）</text>' +
        /* A */
        '<circle cx="44" cy="106" r="15" fill="#eef4ff" stroke="#2563eb" stroke-width="2"/>' +
        '<text x="44" y="110" text-anchor="middle" font-size="12" font-weight="800" fill="#1d4ed8">A</text>' +
        /* 小灯泡 L */
        '<circle cx="114" cy="46" r="16" fill="' + lampFill + '" stroke="' + lampStroke + '" stroke-width="2.2"/>' +
        '<text x="114" y="50" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">L</text>' +
        /* V 测 L */
        '<polyline points="84,46 84,112 144,112 144,46" fill="none" stroke="#7c3aed" stroke-width="1.8"/>' +
        '<circle cx="114" cy="112" r="14" fill="#f5f0ff" stroke="#7c3aed" stroke-width="2"/>' +
        '<text x="114" y="116" text-anchor="middle" font-size="11.5" font-weight="800" fill="#6d28d9">V</text>' +
        /* 定值电阻 R */
        '<rect x="196" y="36" width="60" height="20" rx="3" fill="#e2e8f0" stroke="#475569" stroke-width="2"/>' +
        '<text x="226" y="50" text-anchor="middle" font-size="11.5" font-weight="800" fill="#0f172a">R</text>' +
        faultMark;

      var panel = el.querySelector('#m09-panel');
      var obs =
        '<div class="lc-metrics" style="grid-template-columns:1fr;">' +
          '<div class="lc-metric"><span>小灯泡 L 状态</span><strong>' + f.lamp + '</strong></div>' +
          '<div class="lc-metric"><span>电流表 A 示数</span><strong style="color:var(--blue)">' + f.a + '</strong></div>' +
          '<div class="lc-metric"><span>电压表 V 示数（测 L）</span><strong style="color:var(--purple)">' + f.v + '</strong></div>' +
        '</div>';

      if (quizMode) {
        panel.innerHTML = obs +
          '<div class="lc-note" style="margin-top:10px;">' +
            '<div style="font-weight:800;margin-bottom:8px;">🕵️ 盲测判断：根据上面三条现象，故障出在哪里？</div>' +
            '<div class="pill-row" id="m09-guess">' +
              ['l_open', 'l_short', 'r_open', 'r_short'].map(function (k) {
                return '<button class="btn small" data-g="' + k + '">' + faults[k].name + '</button>';
              }).join('') +
            '</div>' +
            (quizFeedback ? '<div style="margin-top:8px;">' + quizFeedback + '</div>' : '') +
          '</div>';
        panel.querySelector('#m09-guess').addEventListener('click', function (e) {
          var b = e.target.closest('[data-g]');
          if (!b) return;
          if (b.dataset.g === cur) {
            quizMode = false;
            quizFeedback = '';
            PHYS.ui.toast('🎉 诊断完全正确：' + f.name);
            render();
          } else {
            quizFeedback = '<span style="color:var(--red);font-weight:700;">✗ 不太对！提示：先看电流表（无示数=断路，有示数=短路），再看电压表是否等于电源电压。</span>';
            render();
          }
        });
      } else {
        panel.innerHTML = obs +
          '<div class="lc-note" style="margin-top:10px;"><strong>✅ 诊断结论：' + f.name + '</strong><br>' + f.why + '</div>';
      }
    }

    el.querySelector('#m09-btns').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]');
      if (!b) return;
      quizMode = false;
      quizFeedback = '';
      cur = b.dataset.f;
      render();
    });
    el.querySelector('#m09-quiz').addEventListener('click', function () {
      var pool = ['l_open', 'l_short', 'r_open', 'r_short'];
      var next = pool[Math.floor(Math.random() * pool.length)];
      if (next === cur) next = pool[(pool.indexOf(cur) + 1) % pool.length];
      cur = next;
      quizMode = true;
      quizFeedback = '';
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   10. 多档位电热器（高温/保温）& 家庭电路安全排雷图
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'power-home',
  no: '10',
  tag: '10 · 电功率与安全',
  short: '多档位与家庭用电',
  sub: 'P = U²/R 判档位 + 家庭电路找茬',
  title: '多档位电热器 & 家庭电路安全：电源电压恒定时，电阻越小功率越大！',
  intro: '家用电饭煲、养生壶为什么有“高温加热”和“低温保温”两档？家庭电路里开关、插座、测电笔哪些接法会触电？切换两个沙盒亲手拨开关、找隐患！',
  chapter: 'c16',
  expId: 'power-wiring',
  domain: 'elec',
  mount: function (el) {
    var tab = 'gear'; // gear | home
    var s2Closed = true;
    var homeFixed = { sw: false, sock: false, fuse: false, pen: false };

    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<div class="seg" id="m10-tabs">' +
          '<button class="active" data-t="gear">🔥 多档位电热器（加热 vs 保温）</button>' +
          '<button data-t="home">🏠 家庭电路安全 4 处排雷</button>' +
        '</div>' +
      '</div>' +
      '<div id="m10-stage"></div>';

    function render() {
      var stage = el.querySelector('#m10-stage');
      if (tab === 'gear') {
        // U = 220V, R1 = 44 Ω, R2 = 176 Ω；S1 闭合，S2 闭合短接 R2 -> R总=44Ω (P=1100W 高温)；S2 断开 -> R1+R2=220Ω (P=220W 保温)
        var Rtot = s2Closed ? 44 : 220;
        var P = (220 * 220) / Rtot;
        var I = 220 / Rtot;
        stage.innerHTML =
          '<div class="lc-split">' +
            '<div class="lc-svg-box"><svg viewBox="0 0 340 205">' +
              '<rect x="44" y="56" width="252" height="106" fill="none" stroke="#334155" stroke-width="2.2"/>' +
              '<rect x="130" y="150" width="80" height="24" fill="#fff"/>' +
              '<text x="170" y="166" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">220 V 家庭电源</text>' +
              /* R1 始终工作 */
              '<rect x="78" y="46" width="66" height="20" rx="3" fill="' + (s2Closed ? '#fecaca' : '#fef3c7') + '" stroke="#dc2626" stroke-width="2"/>' +
              '<text x="111" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="#991b1b">R₁=44Ω</text>' +
              /* R2 */
              '<rect x="196" y="46" width="66" height="20" rx="3" fill="' + (s2Closed ? '#f1f5f9' : '#fef3c7') + '" stroke="' + (s2Closed ? '#94a3b8' : '#d97706') + '" stroke-width="2"/>' +
              '<text x="229" y="60" text-anchor="middle" font-size="11" font-weight="800" fill="' + (s2Closed ? '#94a3b8' : '#92400e') + '">R₂=176Ω</text>' +
              /* 开关 S2 并联在 R2 上方 */
              '<polyline points="184,56 184,22 214,22" fill="none" stroke="#2563eb" stroke-width="2"/>' +
              '<polyline points="244,22 274,22 274,56" fill="none" stroke="#2563eb" stroke-width="2"/>' +
              (s2Closed
                ? '<line x1="214" y1="22" x2="244" y2="22" stroke="#dc2626" stroke-width="3"/>'
                : '<line x1="214" y1="22" x2="240" y2="10" stroke="#2563eb" stroke-width="2.5"/>') +
              '<circle cx="214" cy="22" r="3" fill="#1e293b"/><circle cx="244" cy="22" r="3" fill="#1e293b"/>' +
              '<text x="229" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#2563eb">S₂（' + (s2Closed ? '闭合·短接 R₂' : '断开·串联') + '）</text>' +
              '<text x="170" y="114" text-anchor="middle" font-size="14" font-weight="800" fill="' + (s2Closed ? '#dc2626' : '#0d9488') + '">' +
                (s2Closed ? '🔥 高温加热档 · 1100 W' : '♨️ 低温保温档 · 220 W') +
              '</text>' +
            '</svg></div>' +
            '<div>' +
              '<div style="margin-bottom:10px;">' +
                '<button class="btn primary" id="m10-sw">🔘 拨动开关 S₂（当前：' + (s2Closed ? '已闭合' : '已断开') + '）</button>' +
              '</div>' +
              '<div class="lc-metrics" style="grid-template-columns:1fr 1fr;">' +
                '<div class="lc-metric"><span>接入总电阻 R总</span><strong>' + Rtot + ' Ω</strong></div>' +
                '<div class="lc-metric"><span>工作电流 I</span><strong>' + I.toFixed(1) + ' A</strong></div>' +
                '<div class="lc-metric"><span>总功率 P = U²/R总</span><strong style="color:' + (s2Closed ? 'var(--red)' : 'var(--teal)') + '">' + P.toFixed(0) + ' W</strong></div>' +
                '<div class="lc-metric"><span>当前档位</span><strong>' + (s2Closed ? '🔥 加热档' : '♨️ 保温档') + '</strong></div>' +
              '</div>' +
              '<div class="lc-note" style="margin-top:10px;">' +
                '💡 <strong>秒判档位公式</strong>：家庭电压 U = 220 V 恒定，直接套 <strong>P = U² / R总</strong>！总电阻越<strong>小</strong>（如短接一个电阻，或两电阻并联），功率越<strong>大</strong>（高温加热档）；两电阻串联总电阻最<strong>大</strong>，功率最<strong>小</strong>（低温保温档）。' +
              '</div>' +
            '</div>' +
          '</div>';
        stage.querySelector('#m10-sw').addEventListener('click', function () { s2Closed = !s2Closed; render(); });
      } else {
        var items = [
          { key: 'sw', title: '① 灯泡开关接法', bad: '开关接在零线上（断开开关，灯座仍带 220 V 火电！）', good: '开关接在火线与灯泡顶部金属触点之间，螺口金属套筒接零线！' },
          { key: 'sock', title: '② 三孔插座接线', bad: '左火右零，或上孔悬空不接地线', good: '牢记“左零右火上接地”：金属外壳漏电时电流经地线导入大地防触电！' },
          { key: 'fuse', title: '③ 保险丝 / 空气开关', bad: '用铜丝/铁丝代替保险丝（熔点太高烧不断，极易失火！）', good: '必须用电阻率大、熔点低的铅锑合金保险丝或合格空气开关，接在火线上！' },
          { key: 'pen', title: '④ 测电笔握法', bad: '手悬空完全不碰金属，或手指误碰前端金属笔尖', good: '手必须接触“笔尾金属体”，绝不碰笔尖；接触火线时氖管发光！' }
        ];
        var fixedCount = Object.keys(homeFixed).filter(function (k) { return homeFixed[k]; }).length;
        stage.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
            '<span class="muted" style="font-size:13px;">点击下方每一项错误接线，把它修正为安全规范接法：</span>' +
            '<span class="pill ' + (fixedCount === 4 ? 'teal' : 'orange') + '">已消除隐患 ' + fixedCount + ' / 4</span>' +
          '</div>' +
          '<div class="tb-method-grid">' +
            items.map(function (it) {
              var ok = homeFixed[it.key];
              return '<div class="tb-mcard" style="cursor:pointer;border-color:' + (ok ? '#14b8a6' : '#fca5a5') + ';background:' + (ok ? '#f0fdfb' : '#fff8f8') + ';" data-hk="' + it.key + '">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                  '<strong>' + it.title + '</strong>' +
                  '<span class="pill ' + (ok ? 'teal' : 'red') + '">' + (ok ? '✅ 已整改安全' : '⚠️ 点击整改') + '</span>' +
                '</div>' +
                '<p style="margin:8px 0 0;font-size:13px;line-height:1.65;color:' + (ok ? '#0f766e' : '#b91c1c') + ';">' +
                  (ok ? '✓ 规范接法：' + it.good : '✗ 危险隐患：' + it.bad) +
                '</p>' +
              '</div>';
            }).join('') +
          '</div>';
        stage.querySelectorAll('[data-hk]').forEach(function (card) {
          card.addEventListener('click', function () {
            var k = card.dataset.hk;
            homeFixed[k] = !homeFixed[k];
            render();
          });
        });
      }
    }

    el.querySelector('#m10-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      tab = b.dataset.t;
      el.querySelectorAll('#m10-tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    render();
  }
});
