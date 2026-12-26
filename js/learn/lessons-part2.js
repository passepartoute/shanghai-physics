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
        '<text x="' + (cx - 42) + '" y="' + Math.max(22, cy - lenF + 6).toFixed(1) + '" text-anchor="end" font-size="11.5" font-weight="800" fill="#0f766e">F浮=' + Fb.toFixed(2) + 'N</text>' +
        '<line x1="' + (cx + 10) + '" y1="' + cy.toFixed(1) + '" x2="' + (cx + 10) + '" y2="' + Math.min(182, cy + lenG).toFixed(1) + '" stroke="#dc2626" stroke-width="3" marker-end="url(#m06-r)"/>' +
        '<text x="' + (cx + 42) + '" y="' + Math.min(180, cy + lenG).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#dc2626">G=' + G.toFixed(2) + 'N</text>' +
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
    var pulleyIdx = 1; // 0..3
    var liftH = 0;     // 0..1.0 m 重物上升高度演示

    var pulleys = [
      { name: '定滑轮 (n = 1)', n: 1, gObj: 100, gMov: 0, dir: '向下拉（改方向）', note: '只有 1 个固定在天花板的定滑轮：不省力（F = G = 100 N），不省距离（s = h），但能改变施力方向。右侧向下拉的自由端绕过定滑轮，承担重物的只有左侧 1 股绳！' },
      { name: '单动滑轮 (n = 2)', n: 2, gObj: 100, gMov: 20, dir: '向上拉', note: '只有 1 个随重物一起升降的动滑轮（无定滑轮）：左端绳头固定在天花板，绕过动滑轮后向上拉，截线切开左右 2 股绳！F = (100+20)/2 = 60 N，s = 2h，η = 100/120 = 83.3%。' },
      { name: '一动一定滑轮组 (n = 3)', n: 3, gObj: 120, gMov: 30, dir: '向上拉（奇动偶定）', note: 'n = 3 为奇数（奇动），绳头系在动滑轮上方挂钩！顺着绕过定滑轮→动滑轮→向上拉出，红虚截线正好切开 3 股承重绳：F = (120+30)/3 = 50 N，s = 3h，η = 80.0%。' },
      { name: '两动两定滑轮组 (n = 4)', n: 4, gObj: 200, gMov: 40, dir: '向下拉（奇动偶定）', note: 'n = 4 为偶数（偶定），绳头系在定滑轮下方挂钩！最后绕过最外侧定滑轮向下拉的蓝色自由端只改变方向、不计入承重股数，红虚截线数出 4 股：F = (200+40)/4 = 60 N，s = 4h。' }
    ];

    function buildPulleySvg(idx, h) {
      var dy = h * 24; // 重物上移像素
      var defs =
        '<defs>' +
          '<marker id="m07-fp" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#2563eb"/></marker>' +
        '</defs>';
      var ceiling = '<rect x="52" y="14" width="256" height="10" rx="4" fill="#475569"/>';

      function wheel(cx, cy, r, isMov) {
        return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (isMov ? '#dbeafe' : '#f1f5f9') + '" stroke="' + (isMov ? '#2563eb' : '#334155') + '" stroke-width="2.4"/>' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + Math.max(4, r * 0.24) + '" fill="' + (isMov ? '#1d4ed8' : '#334155') + '"/>';
      }
      function dot(x, y, num) {
        var nx = Number(x), ny = Number(y);
        return '<circle cx="' + nx.toFixed(1) + '" cy="' + ny.toFixed(1) + '" r="8" fill="#dc2626"/>' +
          '<text x="' + nx.toFixed(1) + '" y="' + (ny + 3.5).toFixed(1) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">' + num + '</text>';
      }
      function weightBox(cx, topY, gVal) {
        return '<rect x="' + (cx - 30) + '" y="' + topY.toFixed(1) + '" width="60" height="32" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>' +
          '<text x="' + cx + '" y="' + (topY + 20).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="#92400e">G=' + gVal + 'N</text>';
      }

      if (idx === 0) {
        /* 1. 定滑轮 (n = 1) */
        var wY = 176 - dy;
        var fEnd = 148 + dy;
        return '<svg viewBox="0 0 360 236">' + defs + ceiling +
          '<line x1="168" y1="24" x2="168" y2="68" stroke="#334155" stroke-width="4"/>' +
          '<path d="M 146 ' + wY.toFixed(1) + ' L 146 68 A 22 22 0 0 1 190 68 L 190 ' + fEnd.toFixed(1) + '" fill="none" stroke="#ea7a12" stroke-width="3" stroke-linecap="round"/>' +
          wheel(168, 68, 22, false) +
          '<text x="198" y="64" font-size="11.5" font-weight="800" fill="#334155">定滑轮</text>' +
          '<text x="198" y="79" font-size="10.5" fill="#64748b">(轴固定不动)</text>' +
          '<line x1="190" y1="' + fEnd.toFixed(1) + '" x2="190" y2="' + (fEnd + 28).toFixed(1) + '" stroke="#2563eb" stroke-width="3" marker-end="url(#m07-fp)"/>' +
          '<text x="200" y="' + (fEnd + 16).toFixed(1) + '" font-size="12" font-weight="800" fill="#2563eb">F ↓ (100N)</text>' +
          '<text x="200" y="' + (fEnd + 31).toFixed(1) + '" font-size="10.5" fill="#64748b">自由端下移 s=' + h.toFixed(1) + 'm</text>' +
          weightBox(146, wY, 100) +
          '<line x1="108" y1="126" x2="176" y2="126" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
          dot(146, 126, '1') +
          '<text x="102" y="130" text-anchor="end" font-size="11" font-weight="800" fill="#dc2626">仅 1 股承重</text>' +
        '</svg>';
      }

      if (idx === 1) {
        /* 2. 单动滑轮 (n = 2) —— 无定滑轮！标签与截线彻底错开 */
        var cy = 148 - dy;
        var wY2 = cy + 36;
        var cutY2 = Math.min(110, cy - 38);
        var fTop = Math.max(36, 62 - dy * 0.8);
        return '<svg viewBox="0 0 360 236">' + defs + ceiling +
          '<circle cx="144" cy="26" r="4.5" fill="#0f172a"/>' +
          '<text x="134" y="39" text-anchor="end" font-size="11" font-weight="700" fill="#334155">绳头固定</text>' +
          '<path d="M 144 26 L 144 ' + cy.toFixed(1) + ' A 24 24 0 0 0 192 ' + cy.toFixed(1) + ' L 192 ' + fTop.toFixed(1) + '" fill="none" stroke="#ea7a12" stroke-width="3" stroke-linecap="round"/>' +
          '<line x1="168" y1="' + cy.toFixed(1) + '" x2="168" y2="' + wY2.toFixed(1) + '" stroke="#2563eb" stroke-width="3.5"/>' +
          wheel(168, cy, 24, true) +
          '<text x="202" y="' + (cy - 2).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#1d4ed8">动滑轮</text>' +
          '<text x="202" y="' + (cy + 13).toFixed(1) + '" font-size="10.5" fill="#64748b">(随重物升降)</text>' +
          '<line x1="192" y1="' + (fTop + 12).toFixed(1) + '" x2="192" y2="' + Math.max(20, fTop - 16).toFixed(1) + '" stroke="#2563eb" stroke-width="3" marker-end="url(#m07-fp)"/>' +
          '<text x="204" y="' + (fTop - 2).toFixed(1) + '" font-size="12" font-weight="800" fill="#2563eb">F ↑ (60N)</text>' +
          '<text x="204" y="' + (fTop + 13).toFixed(1) + '" font-size="10.5" fill="#64748b">绳端上移 s=' + (2 * h).toFixed(1) + 'm</text>' +
          weightBox(168, wY2, 100) +
          '<line x1="112" y1="' + cutY2.toFixed(1) + '" x2="224" y2="' + cutY2.toFixed(1) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
          dot(144, cutY2, '1') + dot(192, cutY2, '2') +
          '<text x="230" y="' + (cutY2 + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#dc2626">数出 n=2 股</text>' +
        '</svg>';
      }

      if (idx === 2) {
        /* 3. 一动一定滑轮组 (n = 3，奇动：绳头系在动滑轮上方挂钩) */
        var fy = 56, my = 152 - dy;
        var hookY = my - 28;
        var wY3 = my + 32;
        var cutY = (fy + my) / 2 + 4;
        var fTip = Math.max(24, 52 - dy * 0.9);
        var x1 = 144 - ((my - cutY) / (my - (fTip + 16))) * 18;
        var x2 = 164 - ((hookY - cutY) / (hookY - fy)) * 20;
        var x3 = 184;
        return '<svg viewBox="0 0 360 236">' + defs + ceiling +
          '<line x1="164" y1="24" x2="164" y2="' + fy + '" stroke="#334155" stroke-width="3.8"/>' +
          '<line x1="164" y1="' + hookY.toFixed(1) + '" x2="164" y2="' + wY3.toFixed(1) + '" stroke="#2563eb" stroke-width="3.5"/>' +
          '<circle cx="164" cy="' + hookY.toFixed(1) + '" r="4" fill="#0f172a"/>' +
          '<path d="M 164 ' + hookY.toFixed(1) + ' L 144 ' + fy + ' A 20 20 0 0 1 184 ' + fy + ' L 184 ' + my.toFixed(1) + ' A 20 20 0 0 1 144 ' + my.toFixed(1) + ' L 126 ' + (fTip + 16).toFixed(1) + '" fill="none" stroke="#ea7a12" stroke-width="2.8" stroke-linecap="round"/>' +
          wheel(164, fy, 20, false) +
          wheel(164, my, 20, true) +
          '<text x="192" y="58" font-size="11.5" font-weight="800" fill="#334155">定滑轮</text>' +
          '<text x="192" y="' + (my + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#1d4ed8">动滑轮</text>' +
          '<line x1="126" y1="' + (fTip + 18).toFixed(1) + '" x2="122" y2="' + Math.max(14, fTip - 10).toFixed(1) + '" stroke="#2563eb" stroke-width="3" marker-end="url(#m07-fp)"/>' +
          '<text x="114" y="' + (fTip + 10).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="800" fill="#2563eb">F ↑ (50N)</text>' +
          '<text x="114" y="' + (fTip + 25).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="#64748b">上拉 s=' + (3 * h).toFixed(1) + 'm</text>' +
          weightBox(164, wY3, 120) +
          '<line x1="108" y1="' + cutY.toFixed(1) + '" x2="216" y2="' + cutY.toFixed(1) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
          dot(x1, cutY, '1') + dot(x2, cutY, '2') + dot(x3, cutY, '3') +
          '<text x="222" y="' + (cutY + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#dc2626">数出 n=3 股</text>' +
        '</svg>';
      }

      /* 4. 两动两定滑轮组 (n = 4，偶定：绳头系在定滑轮下方挂钩) */
      var myTop = 148 - dy * 0.85, myBot = 178 - dy * 0.85;
      var wY4 = myBot + 24;
      var cutY4 = 122 - dy * 0.35;
      var freeEndY = 148 + dy * 1.1;
      return '<svg viewBox="0 0 360 242">' + defs + ceiling +
        '<line x1="176" y1="24" x2="176" y2="104" stroke="#334155" stroke-width="3.6"/>' +
        '<circle cx="176" cy="104" r="4" fill="#0f172a"/>' +
        '<line x1="176" y1="' + myTop.toFixed(1) + '" x2="176" y2="' + wY4.toFixed(1) + '" stroke="#2563eb" stroke-width="3.6"/>' +
        '<path d="M 176 104 L 162 ' + myTop.toFixed(1) + ' A 14 14 0 0 0 190 ' + myTop.toFixed(1) + ' L 190 82 A 14 14 0 0 0 162 82 L 146 ' + myBot.toFixed(1) + ' A 30 30 0 0 0 206 ' + myBot.toFixed(1) + ' L 206 50 A 30 30 0 0 0 146 50 L 116 ' + freeEndY.toFixed(1) + '" fill="none" stroke="#ea7a12" stroke-width="2.5" stroke-linecap="round"/>' +
        wheel(176, 50, 30, false) +
        wheel(176, 82, 14, false) +
        wheel(176, myBot, 30, true) +
        wheel(176, myTop, 14, true) +
        '<text x="214" y="54" font-size="11.5" font-weight="800" fill="#334155">双定滑轮</text>' +
        '<text x="214" y="' + (myBot + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#1d4ed8">双动滑轮</text>' +
        '<line x1="116" y1="' + freeEndY.toFixed(1) + '" x2="110" y2="' + (freeEndY + 26).toFixed(1) + '" stroke="#2563eb" stroke-width="3" marker-end="url(#m07-fp)"/>' +
        '<text x="104" y="' + (freeEndY + 12).toFixed(1) + '" text-anchor="end" font-size="12" font-weight="800" fill="#2563eb">F ↓ (60N)</text>' +
        '<text x="104" y="' + (freeEndY + 27).toFixed(1) + '" text-anchor="end" font-size="10" fill="#64748b">绕定滑轮下移</text>' +
        '<text x="104" y="' + (freeEndY + 40).toFixed(1) + '" text-anchor="end" font-size="10" font-weight="700" fill="#64748b">(不计入 n)</text>' +
        weightBox(176, wY4, 200) +
        '<line x1="138" y1="' + cutY4.toFixed(1) + '" x2="224" y2="' + cutY4.toFixed(1) + '" stroke="#dc2626" stroke-width="2" stroke-dasharray="5 4"/>' +
        dot(154, cutY4, '1') + dot(170, cutY4, '2') + dot(190, cutY4, '3') + dot(206, cutY4, '4') +
        '<text x="230" y="' + (cutY4 + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#dc2626">数出 n=4 股</text>' +
      '</svg>';
    }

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

        stage.innerHTML =
          '<div class="lc-split">' +
            '<div>' +
              '<div class="lc-svg-box" id="m07-pulley-svg">' + buildPulleySvg(pulleyIdx, liftH) + '</div>' +
              '<label class="lc-slider-row" style="margin-top:8px;"><span>拉动演示 · 重物上升 h</span><input id="m07-lift" type="range" min="0" max="1" step="0.1" value="' + liftH + '"><output id="m07-lift-out">' + liftH.toFixed(1) + ' m</output></label>' +
            '</div>' +
            '<div>' +
              '<div class="lc-metrics" style="grid-template-columns:1fr 1fr;">' +
                '<div class="lc-metric"><span>承担绳股数 n</span><strong style="color:var(--orange)">' + p.n + ' 股</strong></div>' +
                '<div class="lc-metric"><span>自由端拉力 F</span><strong style="color:var(--blue)">' + F.toFixed(1) + ' N</strong></div>' +
                '<div class="lc-metric"><span>当前绳端移动 s = nh</span><strong id="m07-s-out">' + (p.n * liftH).toFixed(1) + ' m（升 1m 拉 ' + p.n + 'm）</strong></div>' +
                '<div class="lc-metric"><span>机械效率 η</span><strong style="color:var(--teal)">' + eta.toFixed(1) + '%</strong></div>' +
              '</div>' +
              '<div class="lc-note" style="margin-top:10px;"><strong>口诀：奇动偶定，截线数 n！</strong>' + p.note + '</div>' +
            '</div>' +
          '</div>';

        stage.querySelector('#m07-lift').addEventListener('input', function (e) {
          liftH = parseFloat(e.target.value);
          stage.querySelector('#m07-pulley-svg').innerHTML = buildPulleySvg(pulleyIdx, liftH);
          stage.querySelector('#m07-lift-out').textContent = liftH.toFixed(1) + ' m';
          stage.querySelector('#m07-s-out').textContent = (p.n * liftH).toFixed(1) + ' m（升 1m 拉 ' + p.n + 'm）';
        });
        subCtrl.onclick = function (e) {
          var b = e.target.closest('[data-pi]');
          if (!b) return;
          pulleyIdx = parseInt(b.dataset.pi, 10);
          liftH = 0;
          render();
        };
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
        '<text x="206" y="34" font-size="11" font-weight="800" fill="#2563eb">R₁(V₁)</text>' +
        /* R2: U2 = 6 - 10 * I (橙线下倾) */
        '<line x1="' + gx(0) + '" y1="' + gy(6) + '" x2="' + gx(0.6) + '" y2="' + gy(0) + '" stroke="#ea7a12" stroke-width="2.6"/>' +
        '<text x="72" y="34" font-size="11" font-weight="800" fill="#ea7a12">R₂(V₂)</text>' +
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
              '<rect x="108" y="148" width="124" height="28" rx="8" fill="#fff5f5" stroke="#fca5a5" stroke-width="1.5"/>' +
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

/* ---------------------------------------------------------
   11. 凸透镜三条特殊光线作图 & 近视/远视矫正 2D 互动课
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'lens-eye',
  no: '11',
  tag: '11 · 光学作图',
  short: '凸透镜光路与视力矫正',
  sub: '三条特殊光线 + 近视/远视对比',
  title: '光学作图王牌：三条特殊光线秒画实像虚像，一眼看懂近视戴凹镜！',
  intro: '上海中考光学作图年年必考！拖动蜡烛物距 u（焦距 f = 10 cm），亲眼看三条特殊光线如何交汇成倒立实像或反向延长成正立虚像；切到“视力矫正”标签，对比近视与远视戴镜前后的光路变化。',
  chapter: 'c4',
  expId: 'convex-lens',
  domain: 'optics',
  mount: function (el) {
    var tab = 'rays'; // rays | eye
    var u = 24;       // cm (5..32, f = 10)
    var eyeMode = 'myopia_raw'; // normal | myopia_raw | myopia_fix | hyper_raw | hyper_fix

    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px;">' +
        '<div class="seg" id="m11-tabs">' +
          '<button class="active" data-t="rays">🔦 三条特殊光线实时作图</button>' +
          '<button data-t="eye">👓 近视眼 / 远视眼矫正光路</button>' +
        '</div>' +
        '<div id="m11-ctrl"></div>' +
      '</div>' +
      '<div id="m11-stage"></div>';

    function render() {
      var ctrl = el.querySelector('#m11-ctrl');
      var stage = el.querySelector('#m11-stage');
      var f = 10;

      if (tab === 'rays') {
        ctrl.innerHTML =
          '<div class="pill-row">' +
            '<button class="chip ' + (u === 25 ? 'active' : '') + '" data-u="25">照相机 (u=25)</button>' +
            '<button class="chip ' + (u === 20 ? 'active' : '') + '" data-u="20">等大 (u=20)</button>' +
            '<button class="chip ' + (u === 15 ? 'active' : '') + '" data-u="15">投影仪 (u=15)</button>' +
            '<button class="chip ' + (u === 7 ? 'active' : '') + '" data-u="7">放大镜 (u=7)</button>' +
          '</div>';

        // 坐标映射：光心 O = (330, 128)，1 cm = 8.5 px（留足上方虚像空间）
        var ox = 330, oy = 128, scale = 8.5, hObj = 30;
        var objX = ox - u * scale;
        var objTipY = oy - hObj;
        var fL = ox - f * scale, fR = ox + f * scale;
        var f2L = ox - 2 * f * scale, f2R = ox + 2 * f * scale;

        var raysSvg = '';
        var desc = '';
        if (Math.abs(u - f) < 0.4) {
          // u = f 平行光不成像
          raysSvg =
            /* 光线1：平行主光轴 -> 过右焦点 */
            '<polyline points="' + objX.toFixed(1) + ',' + objTipY + ' ' + ox + ',' + objTipY + ' ' + (ox + 260) + ',' + (objTipY + (260 / (f * scale)) * hObj).toFixed(1) + '" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
            /* 光线2：过光心 -> 直线 */
            '<line x1="' + objX.toFixed(1) + '" y1="' + objTipY + '" x2="' + (ox + 260) + '" y2="' + (oy + (260 / (u * scale)) * hObj).toFixed(1) + '" stroke="#2563eb" stroke-width="2.2"/>' +
            '<text x="480" y="54" font-size="13" font-weight="800" fill="#ea7a12">折射光线互相平行 → 不成像！</text>';
          desc = '⚡ <strong>u = f = 10 cm（焦点处）</strong>：两条折射光线恰好互相平行、永不相交，因此<strong>不成像</strong>（探照灯 / 平行光源原理）。';
        } else {
          var v = (u * f) / (u - f); // 正为实像在右，负为虚像在左
          var m = -v / u;            // 放大率（负=倒立）
          var imgX = ox + v * scale;
          var imgTipY = oy - hObj * m;
          var isReal = v > 0;

          if (isReal) {
            var drawX = Math.min(640, imgX);
            var drawTipY = oy + (drawX - ox) * (imgTipY - oy) / (imgX - ox);
            raysSvg =
              /* 1. 平行主光轴 -> 过右焦点 F -> 像尖 */
              '<polyline points="' + objX.toFixed(1) + ',' + objTipY + ' ' + ox + ',' + objTipY + ' ' + drawX.toFixed(1) + ',' + drawTipY.toFixed(1) + '" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
              /* 2. 过光心 O -> 直线到像尖 */
              '<line x1="' + objX.toFixed(1) + '" y1="' + objTipY + '" x2="' + drawX.toFixed(1) + '" y2="' + drawTipY.toFixed(1) + '" stroke="#2563eb" stroke-width="2.2"/>' +
              /* 3. 过左焦点 F -> 透镜 -> 平行主光轴 */
              '<polyline points="' + objX.toFixed(1) + ',' + objTipY + ' ' + ox + ',' + drawTipY.toFixed(1) + ' ' + drawX.toFixed(1) + ',' + drawTipY.toFixed(1) + '" fill="none" stroke="#0d9488" stroke-width="2"/>' +
              /* 实像箭头 */
              '<line x1="' + drawX.toFixed(1) + '" y1="' + oy + '" x2="' + drawX.toFixed(1) + '" y2="' + drawTipY.toFixed(1) + '" stroke="#ea7a12" stroke-width="4"/>' +
              '<text x="' + Math.min(612, drawX + 8).toFixed(1) + '" y="' + Math.min(208, drawTipY + 4).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#ea7a12">实像</text>';
            var kind = u > 20 ? '倒立、缩小、实像（照相机）' : (u === 20 ? '倒立、等大、实像（测焦距）' : '倒立、放大、实像（投影仪）');
            desc = '✅ <strong>u = ' + u + ' cm，像距 v = ' + v.toFixed(1) + ' cm</strong> → 成<strong>' + kind + '</strong>。红线（平行过焦）、蓝线（过光心不变）、绿线（过焦平行）三线精准交于像尖！';
          } else {
            // 虚像（u < f）：右侧真实光线发散，左侧虚线反向延长相交
            var vImgX = Math.max(30, imgX);
            var vImgTipY = Math.max(24, imgTipY);
            var rightEnd1Y = objTipY + ((220) / (f * scale)) * hObj;
            var rightEnd2Y = oy + (220 / (u * scale)) * hObj;
            raysSvg =
              /* 右侧发散实线 */
              '<polyline points="' + objX.toFixed(1) + ',' + objTipY + ' ' + ox + ',' + objTipY + ' 550,' + rightEnd1Y.toFixed(1) + '" fill="none" stroke="#dc2626" stroke-width="2.2"/>' +
              '<line x1="' + objX.toFixed(1) + '" y1="' + objTipY + '" x2="550" y2="' + rightEnd2Y.toFixed(1) + '" stroke="#2563eb" stroke-width="2.2"/>' +
              /* 左侧反向延长虚线 */
              '<line x1="' + ox + '" y1="' + objTipY + '" x2="' + vImgX.toFixed(1) + '" y2="' + vImgTipY.toFixed(1) + '" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5 4"/>' +
              '<line x1="' + objX.toFixed(1) + '" y1="' + objTipY + '" x2="' + vImgX.toFixed(1) + '" y2="' + vImgTipY.toFixed(1) + '" stroke="#2563eb" stroke-width="1.8" stroke-dasharray="5 4"/>' +
              /* 虚像虚线箭头 */
              '<line x1="' + vImgX.toFixed(1) + '" y1="' + oy + '" x2="' + vImgX.toFixed(1) + '" y2="' + vImgTipY.toFixed(1) + '" stroke="#ea7a12" stroke-width="3.6" stroke-dasharray="5 3"/>' +
              '<text x="' + (vImgX + 8).toFixed(1) + '" y="' + Math.max(18, vImgTipY + 12).toFixed(1) + '" font-size="11.5" font-weight="800" fill="#ea7a12">正立放大虚像</text>';
            desc = '🔍 <strong>u = ' + u + ' cm &lt; f (10 cm)</strong> → 右侧折射光线发散不会相交，把折射光线<strong>反向延长（虚线）</strong>在同侧交于一点，成<strong>正立、放大的虚像（放大镜）</strong>！';
          }
        }

        stage.innerHTML =
          '<label class="lc-slider-row" style="margin-bottom:10px;"><span>拖动蜡烛物距 u（f = 10 cm）</span><input id="m11-u" type="range" min="5" max="32" step="1" value="' + u + '"><output>' + u + ' cm</output></label>' +
          '<div class="lc-svg-box">' +
            '<div style="display:flex;flex-wrap:wrap;gap:14px;font-size:11.5px;font-weight:700;padding:2px 6px 6px;border-bottom:1px solid #f1f5f9;margin-bottom:4px;">' +
              '<span style="color:#dc2626;">━ 红：平行主光轴 → 过焦点 F</span>' +
              '<span style="color:#2563eb;">━ 蓝：过光心 O 方向不变</span>' +
              '<span style="color:#0d9488;">━ 绿：过焦点 F → 平行射出</span>' +
            '</div>' +
            '<svg viewBox="0 0 660 226">' +
            '<line x1="16" y1="' + oy + '" x2="644" y2="' + oy + '" stroke="#94a3b8" stroke-dasharray="6 4"/>' +
            /* 凸透镜双箭头符号 */
            '<line x1="' + ox + '" y1="16" x2="' + ox + '" y2="214" stroke="#0284c7" stroke-width="3"/>' +
            '<polyline points="' + (ox - 8) + ',26 ' + ox + ',16 ' + (ox + 8) + ',26" fill="none" stroke="#0284c7" stroke-width="2.5"/>' +
            '<polyline points="' + (ox - 8) + ',204 ' + ox + ',214 ' + (ox + 8) + ',204" fill="none" stroke="#0284c7" stroke-width="2.5"/>' +
            /* 焦点与二倍焦距点 */
            '<circle cx="' + fL + '" cy="' + oy + '" r="3.5" fill="#dc2626"/><text x="' + fL + '" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">F</text>' +
            '<circle cx="' + fR + '" cy="' + oy + '" r="3.5" fill="#dc2626"/><text x="' + fR + '" y="145" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">F</text>' +
            '<circle cx="' + f2L + '" cy="' + oy + '" r="3" fill="#64748b"/><text x="' + f2L + '" y="145" text-anchor="middle" font-size="10.5" fill="#64748b">2F</text>' +
            '<circle cx="' + f2R + '" cy="' + oy + '" r="3" fill="#64748b"/><text x="' + f2R + '" y="145" text-anchor="middle" font-size="10.5" fill="#64748b">2F</text>' +
            '<text x="' + (ox + 8) + '" y="145" font-size="11" font-weight="700" fill="#0284c7">O</text>' +
            /* 物体箭头 */
            '<line x1="' + objX.toFixed(1) + '" y1="' + oy + '" x2="' + objX.toFixed(1) + '" y2="' + objTipY + '" stroke="#0f172a" stroke-width="4"/>' +
            '<polygon points="' + (objX - 5).toFixed(1) + ',' + (objTipY + 8) + ' ' + (objX + 5).toFixed(1) + ',' + (objTipY + 8) + ' ' + objX.toFixed(1) + ',' + objTipY + '" fill="#0f172a"/>' +
            raysSvg +
          '</svg></div>' +
          '<div class="lc-note" style="margin-top:10px;">' + desc + '</div>';

        stage.querySelector('#m11-u').addEventListener('input', function (e) { u = parseInt(e.target.value, 10); render(); });
        ctrl.addEventListener('click', function (e) {
          var b = e.target.closest('[data-u]');
          if (!b) return;
          u = parseInt(b.dataset.u, 10);
          render();
        });
      } else {
        var eyeModes = [
          { id: 'myopia_raw', name: '近视眼（未戴镜）', fx: 392, glass: 'none', note: '⚠️ <strong>近视眼成因</strong>：晶状体太厚（折光能力太强），远处平行光提前会聚在<strong>视网膜前方</strong>，看远模糊！' },
          { id: 'myopia_fix', name: '近视 + 凹透镜矫正', fx: 448, glass: 'concave', note: '✅ <strong>近视矫正原理</strong>：眼前配戴<strong>凹透镜</strong>先把光线发散一点，晶状体再会聚时，像恰好后移落在<strong>视网膜</strong>上！' },
          { id: 'hyper_raw',  name: '远视眼（未戴镜）', fx: 492, glass: 'none', note: '⚠️ <strong>远视/老花眼成因</strong>：晶状体太薄（折光能力太弱），近处物体的像落在<strong>视网膜后方</strong>，看近模糊！' },
          { id: 'hyper_fix',  name: '远视 + 凸透镜矫正', fx: 448, glass: 'convex', note: '✅ <strong>远视矫正原理</strong>：眼前配戴<strong>凸透镜</strong>提前会聚光线，晶状体再折射后，像恰好前移落在<strong>视网膜</strong>上！' }
        ];
        var em = eyeModes.find(function (x) { return x.id === eyeMode; }) || eyeModes[0];
        ctrl.innerHTML = '<div class="pill-row">' + eyeModes.map(function (m) {
          return '<button class="chip ' + (m.id === eyeMode ? 'active' : '') + '" data-em="' + m.id + '">' + m.name + '</button>';
        }).join('') + '</div>';

        var glassSvg = '';
        var midYTop = 64, midYBot = 146;
        if (em.glass === 'concave') {
          glassSvg = '<path d="M 190 46 Q 202 105 190 164 L 210 164 Q 198 105 210 46 Z" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/><text x="200" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="#2563eb">凹透镜（发散）</text>';
          midYTop = 54; midYBot = 156;
        } else if (em.glass === 'convex') {
          glassSvg = '<path d="M 200 46 Q 218 105 200 164 Q 182 105 200 46 Z" fill="#fef3c7" stroke="#ea7a12" stroke-width="2"/><text x="200" y="36" text-anchor="middle" font-size="11.5" font-weight="800" fill="#ea7a12">凸透镜（会聚）</text>';
          midYTop = 74; midYBot = 136;
        }

        stage.innerHTML =
          '<div class="lc-svg-box"><svg viewBox="0 0 600 205">' +
            /* 眼球轮廓（右壁视网膜在 x = 448） */
            '<circle cx="370" cy="105" r="78" fill="#f8fafc" stroke="#475569" stroke-width="2.6"/>' +
            '<path d="M 442 54 A 78 78 0 0 1 442 156" fill="none" stroke="#0d9488" stroke-width="4.5"/>' +
            '<text x="462" y="180" font-size="12" font-weight="800" fill="#0f766e">视网膜</text>' +
            /* 晶状体 */
            '<ellipse cx="305" cy="105" rx="14" ry="42" fill="#e0f2fe" stroke="#0284c7" stroke-width="2"/>' +
            '<text x="278" y="182" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0369a1">晶状体</text>' +
            glassSvg +
            /* 上下两条光线 */
            '<polyline points="40,64 200,64 305,' + midYTop + ' ' + em.fx + ',105" fill="none" stroke="#dc2626" stroke-width="2.4"/>' +
            '<polyline points="40,146 200,146 305,' + midYBot + ' ' + em.fx + ',105" fill="none" stroke="#dc2626" stroke-width="2.4"/>' +
            '<circle cx="' + em.fx + '" cy="105" r="5" fill="' + (em.fx === 448 ? '#0d9488' : '#dc2626') + '"/>' +
            '<text x="' + em.fx + '" y="94" text-anchor="middle" font-size="11.5" font-weight="800" fill="' + (em.fx === 448 ? '#0f766e' : '#dc2626') + '">' +
              (em.fx === 448 ? '清晰成像！' : (em.fx < 448 ? '像在视网膜前' : '像在视网膜后')) +
            '</text>' +
          '</svg></div>' +
          '<div class="lc-note" style="margin-top:10px;">' + em.note + '</div>';

        ctrl.addEventListener('click', function (e) {
          var b = e.target.closest('[data-em]');
          if (!b) return;
          eyeMode = b.dataset.em;
          render();
        });
      }
    }

    el.querySelector('#m11-tabs').addEventListener('click', function (e) {
      var b = e.target.closest('[data-t]');
      if (!b) return;
      tab = b.dataset.t;
      el.querySelectorAll('#m11-tabs button').forEach(function (x) { x.classList.toggle('active', x === b); });
      render();
    });
    render();
  }
});

/* ---------------------------------------------------------
   12. 四冲程汽油机动画 & 4:2:1 冲程计算器
   --------------------------------------------------------- */
PHYS.registerLesson({
  slug: 'heat-engine',
  no: '12',
  tag: '12 · 热机与能量',
  short: '四冲程汽油机与 4:2:1',
  sub: '活塞气门动画 + 转速算做功次数',
  title: '四冲程内燃机：盯紧进排气门和活塞方向，牢记“4 冲程 = 2 圈 = 1 次做功”',
  intro: '考试给一幅汽油机剖面图让你判断是哪个冲程、发生了什么能量转化，或者给转速让你算每秒做功次数。点按 4 个冲程（或自动循环演示），并用右侧计算器练熟 4:2:1 比例！',
  chapter: 'c13',
  domain: 'heat',
  mount: function (el) {
    var strokes = [
      { id: 0, name: '① 吸气冲程', inOpen: true,  outOpen: false, dir: 'down', spark: false, pistonY: 118, gas: '#dbeafe', energy: '无主要能量转化（靠飞轮惯性完成）', desc: '<strong>进气门打开、排气门关闭</strong>，活塞<strong>向下</strong>运动，把汽油和空气的混合物吸入气缸。' },
      { id: 1, name: '② 压缩冲程', inOpen: false, outOpen: false, dir: 'up',   spark: false, pistonY: 74,  gas: '#fed7aa', energy: '机械能 → 内能（气体被压缩升温）', desc: '<strong>两气门全关</strong>，活塞<strong>向上</strong>运动，强力压缩燃料混合物，内能增大、温度升高。' },
      { id: 2, name: '③ 做功冲程', inOpen: false, outOpen: false, dir: 'down', spark: true,  pistonY: 122, gas: '#fecaca', energy: '内能 → 机械能（唯一对外做功冲程！）', desc: '<strong>两气门全关</strong>，火花塞点火产生电火花，高温高压燃气推动活塞<strong>向下</strong>运动，对外输出机械能！' },
      { id: 3, name: '④ 排气冲程', inOpen: false, outOpen: true,  dir: 'up',   spark: false, pistonY: 74,  gas: '#e2e8f0', energy: '无主要能量转化（靠飞轮惯性完成）', desc: '<strong>进气门关闭、排气门打开</strong>，活塞<strong>向上</strong>运动，把燃烧后的废气排出气缸。' }
    ];
    var cur = 2;
    var rpm = 1200;
    var timer = null;

    el.innerHTML =
      '<div class="lc-controls">' +
        '<div class="pill-row" id="m12-btns">' +
          strokes.map(function (s) {
            return '<button class="chip ' + (s.id === cur ? 'active' : '') + '" data-s="' + s.id + '">' + s.name + '</button>';
          }).join('') +
          '<button class="btn small primary" id="m12-play" style="margin-left:auto;">▶ 自动循环演示</button>' +
        '</div>' +
      '</div>' +
      '<div class="lc-split">' +
        '<div class="lc-svg-box"><svg id="m12-svg" viewBox="0 0 320 220"></svg></div>' +
        '<div>' +
          '<div class="lc-note" id="m12-desc" style="margin-bottom:10px;"></div>' +
          '<div class="tb-conv-box">' +
            '<div style="font-weight:800;font-size:13.5px;margin-bottom:8px;">🧮 4:2:1 转速计算器（曲轴转速 r/min）</div>' +
            '<div class="pill-row" id="m12-rpms" style="margin-bottom:8px;">' +
              [600, 1200, 1800, 2400, 3600].map(function (r) {
                return '<button class="chip ' + (r === rpm ? 'active' : '') + '" data-rpm="' + r + '">' + r + ' r/min</button>';
              }).join('') +
            '</div>' +
            '<div class="lc-metrics" id="m12-calc"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    function render() {
      var s = strokes[cur];
      el.querySelectorAll('#m12-btns .chip').forEach(function (b) { b.classList.toggle('active', parseInt(b.dataset.s, 10) === cur); });
      el.querySelectorAll('#m12-rpms .chip').forEach(function (b) { b.classList.toggle('active', parseInt(b.dataset.rpm, 10) === rpm); });

      var py = s.pistonY;
      el.querySelector('#m12-svg').innerHTML =
        '<defs>' +
          '<marker id="m12-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 1 L9 5 L0 9 z" fill="#2563eb"/></marker>' +
        '</defs>' +
        /* 气缸内部气体 */
        '<rect x="104" y="42" width="112" height="' + (py - 42) + '" fill="' + s.gas + '"/>' +
        /* 气缸壁 */
        '<polyline points="104,42 104,170" fill="none" stroke="#334155" stroke-width="5"/>' +
        '<polyline points="216,42 216,170" fill="none" stroke="#334155" stroke-width="5"/>' +
        '<line x1="101" y1="42" x2="219" y2="42" stroke="#334155" stroke-width="5"/>' +
        /* 进气门（左） */
        '<line x1="128" y1="16" x2="128" y2="' + (s.inOpen ? 54 : 42) + '" stroke="' + (s.inOpen ? '#0d9488' : '#64748b') + '" stroke-width="3.5"/>' +
        '<line x1="116" y1="' + (s.inOpen ? 54 : 42) + '" x2="140" y2="' + (s.inOpen ? 54 : 42) + '" stroke="' + (s.inOpen ? '#0d9488' : '#64748b') + '" stroke-width="5"/>' +
        '<text x="90" y="26" text-anchor="end" font-size="11" font-weight="800" fill="' + (s.inOpen ? '#0f766e' : '#64748b') + '">进气门' + (s.inOpen ? '开' : '关') + '</text>' +
        /* 排气门（右） */
        '<line x1="192" y1="16" x2="192" y2="' + (s.outOpen ? 54 : 42) + '" stroke="' + (s.outOpen ? '#ea7a12' : '#64748b') + '" stroke-width="3.5"/>' +
        '<line x1="180" y1="' + (s.outOpen ? 54 : 42) + '" x2="204" y2="' + (s.outOpen ? 54 : 42) + '" stroke="' + (s.outOpen ? '#ea7a12' : '#64748b') + '" stroke-width="5"/>' +
        '<text x="230" y="26" font-size="11" font-weight="800" fill="' + (s.outOpen ? '#c2410c' : '#64748b') + '">排气门' + (s.outOpen ? '开' : '关') + '</text>' +
        /* 火花塞（中） */
        '<rect x="155" y="20" width="10" height="24" rx="2" fill="#475569"/>' +
        (s.spark ? '<polygon points="160,46 151,62 162,58 156,74 170,55 160,57" fill="#f59e0b" stroke="#dc2626" stroke-width="1"/>' : '') +
        /* 活塞与连杆 */
        '<rect x="108" y="' + py + '" width="104" height="24" rx="4" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>' +
        '<line x1="160" y1="' + (py + 24) + '" x2="160" y2="192" stroke="#475569" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="160" cy="194" r="14" fill="#e2e8f0" stroke="#334155" stroke-width="2.5"/>' +
        /* 活塞运动方向箭头 */
        '<line x1="248" y1="' + (s.dir === 'down' ? 76 : 138) + '" x2="248" y2="' + (s.dir === 'down' ? 138 : 76) + '" stroke="#2563eb" stroke-width="3.2" marker-end="url(#m12-a)"/>' +
        '<text x="256" y="112" font-size="11.5" font-weight="800" fill="#2563eb">活塞' + (s.dir === 'down' ? '下行' : '上行') + '</text>';

      el.querySelector('#m12-desc').innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">' +
          '<strong style="font-size:15px;">' + s.name + '</strong>' +
          '<span class="pill ' + (cur === 2 ? 'red' : (cur === 1 ? 'orange' : 'blue')) + '">' + s.energy + '</span>' +
        '</div>' +
        '<div>' + s.desc + '</div>';

      var rps = rpm / 60;
      var strokesPerSec = rps * 2;
      var powerPerSec = rps / 2;
      el.querySelector('#m12-calc').innerHTML =
        '<div class="lc-metric"><span>每秒转数（÷60）</span><strong>' + rps + ' 转/秒</strong></div>' +
        '<div class="lc-metric"><span>每秒冲程数（×2）</span><strong style="color:var(--blue)">' + strokesPerSec + ' 个/秒</strong></div>' +
        '<div class="lc-metric"><span>每秒对外做功（÷2）</span><strong style="color:var(--red)">' + powerPerSec + ' 次/秒</strong></div>';
    }

    el.querySelector('#m12-btns').addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]');
      if (!b) return;
      cur = parseInt(b.dataset.s, 10);
      render();
    });
    el.querySelector('#m12-rpms').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rpm]');
      if (!b) return;
      rpm = parseInt(b.dataset.rpm, 10);
      render();
    });
    var playBtn = el.querySelector('#m12-play');
    playBtn.addEventListener('click', function () {
      if (timer) {
        clearInterval(timer); timer = null;
        playBtn.textContent = '▶ 自动循环演示';
      } else {
        playBtn.textContent = '⏸ 暂停循环';
        timer = setInterval(function () { cur = (cur + 1) % 4; render(); }, 1300);
      }
    });

    render();
    return function cleanup() { if (timer) clearInterval(timer); };
  }
});
