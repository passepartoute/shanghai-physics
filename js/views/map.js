/* =========================================================
   视图：知识全景图（#/map）
   对标 2024–2026 上海初中物理（五四学制 · 沪科版新教材）：
   - 顶部双实用入口：🧰 物理公式 & 规律速查箱 + 📚 2026 新旧教材对比抽屉
   - 5 阶纵列 × 20 核心模块因果依赖图（实线=直接依赖 / 虚线=底层根基或远期辐射）
   - 下方全宽三栏深度诊断卡：未掌握前置提醒 + 核心考点/公式/易错坑 + 3D 实验直达 + 前置/进阶溯源卡
   - 底部可折叠 20 模块速查总表（支持一键图谱定位 & 直达实验）
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.map = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;

  var selectedId = (param && PHYS.chapterById(param)) ? param : 'c4';
  var fullChain = true;
  var filter = 'all';
  var diffOpen = false;
  var tableOpen = true;

  // 5 阶纵列几何参数（viewBox: 1380 × 556）
  var COL_W = 254, COL_GAP = 19, LEFT_PAD = 17;
  var NODE_W = 220, NODE_H = 92, ROW_GAP = 20, TOP_START = 74;

  var colX = {};
  PHYS.stages.forEach(function (st, idx) {
    colX[st.id] = LEFT_PAD + idx * (COL_W + COL_GAP);
  });

  var pos = {};
  PHYS.chapters.forEach(function (c) {
    var x0 = colX[c.stage] + (COL_W - NODE_W) / 2;
    var y0 = TOP_START + c.row * (NODE_H + ROW_GAP);
    pos[c.id] = { x: x0 + NODE_W / 2, y: y0 + NODE_H / 2, x0: x0, y0: y0 };
  });

  // 邻接表
  var directPre = {}, directPost = {};
  PHYS.chapters.forEach(function (c) { directPre[c.id] = []; directPost[c.id] = []; });
  PHYS.deps.forEach(function (d) {
    if (directPre[d[1]] && directPost[d[0]]) {
      directPre[d[1]].push({ id: d[0], reason: d[2] });
      directPost[d[0]].push({ id: d[1], reason: d[2] });
    }
  });

  function collectChain(startId, adj) {
    var visited = {};
    var queue = [startId];
    while (queue.length) {
      var cur = queue.shift();
      (adj[cur] || []).forEach(function (item) {
        if (!visited[item.id] && item.id !== startId) {
          visited[item.id] = true;
          queue.push(item.id);
        }
      });
    }
    return visited;
  }

  var capstoneSet = { c5: 1, c6: 1, c7: 1, c8: 1, c9: 1, c13: 1, c14: 1, c15: 1, c16: 1, c20: 1 };

  function filterMatch(c) {
    if (filter === 'all') return true;
    if (filter === 'mech') return c.domain === 'motion' || c.domain === 'mech';
    if (filter === 'waveheat') return c.domain === 'sound' || c.domain === 'optics' || c.domain === 'heat';
    if (filter === 'elec') return c.domain === 'elec' || c.domain === 'mag' || c.id === 'c19';
    if (filter === 'capstone') return !!capstoneSet[c.id];
    if (filter === 'ready') return PHYS.expsOfChapter(c.id).some(PHYS.isReady);
    return true;
  }

  var readyCount = PHYS.experiments.filter(PHYS.isReady).length;
  var edgeCount = PHYS.deps.length;

  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">对标 2024–2026 上海初中物理（五四学制 · 沪科版新教材） · 学生自学导航图</div>' +
      '<h1 class="page-title">2026 上海初中物理知识依赖全景图：先学谁、靠什么、通往哪，一图看穿</h1>' +
      '<p class="page-sub">覆盖八年级上下册 + 九年级上下册 + 上海中考综合压轴（共 <strong>' + PHYS.chapters.length + ' 大核心模块 × ' + edgeCount + ' 条因果逻辑链</strong>）。卡壳时单击节点看 <strong style="color:var(--orange)">🟠 需先补哪块地基</strong> 与 <strong style="color:var(--teal)">🟢 学完能解锁什么</strong>，联动 <strong>' + (PHYS.lessons ? PHYS.lessons.length : 10) + ' 节 2D 概念建构课</strong>、<strong>' + readyCount + ' 个 3D 实验台</strong>与 <strong>' + (PHYS.quizBank ? PHYS.quizBank.length : 80) + ' 题闯关自测</strong>。</p>' +
      '<div class="pill-row" style="margin-top:12px;">' +
        '<button class="btn" id="btn-open-toolbox" style="border-color:#fca5a5;background:#fff5f5;color:#b91c1c;">🧰 物理公式 & 规律速查箱</button>' +
        '<a class="btn primary" href="#/learn" style="background:var(--teal);border-color:var(--teal);">📘 先去概念建构课手推导 →</a>' +
        '<button class="btn" id="btn-toggle-diff">📚 2026 新旧教材对比 & 备考避坑 ▾</button>' +
      '</div>' +
      '<div id="diff-drawer" class="diff-drawer hidden"></div>' +
    '</div>' +

    '<section class="card">' +
      '<div class="map-toolbar">' +
        '<span class="label">主干滤镜：</span>' +
        '<div class="pill-row" id="map-filters">' +
          '<button class="chip active" data-f="all">🌐 全部 20 模块</button>' +
          '<button class="chip" data-f="mech">⚖️ 测量与力学主线</button>' +
          '<button class="chip" data-f="waveheat">🔆 声·光·热主线</button>' +
          '<button class="chip" data-f="elec">⚡ 电与磁主线</button>' +
          '<button class="chip" data-f="capstone">🔥 上海中考压轴溯源</button>' +
          '<button class="chip" data-f="ready">🧪 已上线 3D 实验 (' + readyCount + ')</button>' +
        '</div>' +
        '<div style="margin-left:auto;display:flex;gap:8px;align-items:center;">' +
          '<button class="btn small" id="btn-chain">🔗 整链溯源：开</button>' +
          '<button class="btn small" id="btn-reset-master">↺ 重置掌握</button>' +
        '</div>' +
      '</div>' +

      '<div class="map-svg-wrap">' +
        '<svg class="map-svg" id="map-svg" viewBox="0 0 1380 556" aria-label="2026 上海初中物理五阶知识依赖全景图"></svg>' +
      '</div>' +

      '<div class="map-legend">' +
        '<span><i style="background:var(--blue)"></i>当前选中模块</span>' +
        '<span><i style="background:var(--orange)"></i>前置基础（实线=直接依赖 / 虚线=底层根基）</span>' +
        '<span><i style="background:var(--teal)"></i>后续进阶（实线=直接解锁 / 虚线=远期辐射）</span>' +
        '<span style="margin-left:auto;">💡 单击节点溯源因果链 · 双击含实验节点直达 3D 互动实验台</span>' +
      '</div>' +
    '</section>' +

    '<section class="card card-pad diag-card" id="chapter-detail" style="margin-top:16px;"></section>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px;">' +
        '<div class="section-title" style="margin:0;">📋 2026 上海初中物理 20 大核心模块“前置基础 ↔ 后续解锁 ↔ 关联 3D 实验”速查总表</div>' +
        '<button class="btn small" id="btn-toggle-table">收起总表 ▴</button>' +
      '</div>' +
      '<div id="map-table-wrap" style="overflow-x:auto;">' +
        '<table class="summary-table">' +
          '<thead><tr><th style="width:230px">教材坐标与模块</th><th>直接前置基础（靠谁打底）</th><th>直接解锁进阶（通往哪里）</th><th style="width:240px">关联 3D 实验 / 定位</th></tr></thead>' +
          '<tbody id="map-table-body"></tbody>' +
        '</table>' +
      '</div>' +
    '</section>';

  var svg = root.querySelector('#map-svg');
  var detailEl = root.querySelector('#chapter-detail');
  var tableBody = root.querySelector('#map-table-body');
  var diffDrawer = root.querySelector('#diff-drawer');
  var diffBtn = root.querySelector('#btn-toggle-diff');

  // 渲染新旧教材对比抽屉
  diffDrawer.innerHTML =
    '<div class="diff-grid">' +
      (PHYS.curriculumDiff || []).map(function (item) {
        return '<div class="diff-item">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">' +
            '<span class="pill blue">' + esc(item.tag) + '</span>' +
            '<strong>' + esc(item.title) + '</strong>' +
          '</div>' +
          '<div class="diff-row"><span class="muted">旧版侧重：</span>' + esc(item.oldWay) + '</div>' +
          '<div class="diff-row"><span style="color:var(--teal);font-weight:700;">新版变化：</span>' + esc(item.newWay) + '</div>' +
          '<div class="diff-tip">💡 自学建议：' + esc(item.tip) + '</div>' +
        '</div>';
      }).join('') +
    '</div>';

  diffBtn.addEventListener('click', function () {
    diffOpen = !diffOpen;
    diffDrawer.classList.toggle('hidden', !diffOpen);
    diffBtn.textContent = diffOpen ? '📚 2026 新旧教材对比 & 备考避坑 ▴' : '📚 2026 新旧教材对比 & 备考避坑 ▾';
  });

  root.querySelector('#btn-open-toolbox').addEventListener('click', function () {
    PHYS.toolbox.open('formulas');
  });

  var tableBtn = root.querySelector('#btn-toggle-table');
  var tableWrap = root.querySelector('#map-table-wrap');
  tableBtn.addEventListener('click', function () {
    tableOpen = !tableOpen;
    tableWrap.classList.toggle('hidden', !tableOpen);
    tableBtn.textContent = tableOpen ? '收起总表 ▴' : '展开总表 ▾';
  });

  function edgePath(fromId, toId) {
    var cf = PHYS.chapterById(fromId);
    var ct = PHYS.chapterById(toId);
    var a = pos[fromId], b = pos[toId];
    // 同列向下连接
    if (cf.stage === ct.stage) {
      if (ct.row === cf.row + 1) {
        var sx = a.x, sy = a.y0 + NODE_H;
        var ex = b.x, ey = b.y0 - 3;
        return 'M ' + sx + ' ' + sy + ' L ' + ex + ' ' + ey;
      }
      // 跨行同列：沿列右侧边缘弧线绕过中间卡片
      var gx = colX[cf.stage] + COL_W - 6;
      var sy2 = a.y + 8, ey2 = b.y - 8;
      var sx2 = a.x0 + NODE_W, ex2 = b.x0 + NODE_W + 3;
      return 'M ' + sx2 + ' ' + sy2 + ' C ' + (gx + 16) + ' ' + sy2 + ', ' + (gx + 16) + ' ' + ey2 + ', ' + ex2 + ' ' + ey2;
    }
    // 跨列自左向右
    var x1 = a.x0 + NODE_W;
    var y1 = a.y;
    var x2 = b.x0 - 3;
    var y2 = b.y;
    var span = ct.stage - cf.stage;
    var dx = Math.max(36, (x2 - x1) * (span > 1 ? 0.36 : 0.48));
    var lift = span > 1 ? (cf.row <= ct.row ? -16 : 16) : 0;
    return 'M ' + x1 + ' ' + y1 + ' C ' + (x1 + dx) + ' ' + (y1 + lift) + ', ' + (x2 - dx) + ' ' + (y2 + lift) + ', ' + x2 + ' ' + y2;
  }

  function renderGraph() {
    var directPreSet = {}, directPostSet = {};
    directPre[selectedId].forEach(function (x) { directPreSet[x.id] = true; });
    directPost[selectedId].forEach(function (x) { directPostSet[x.id] = true; });
    var allPre = fullChain ? collectChain(selectedId, directPre) : directPreSet;
    var allPost = fullChain ? collectChain(selectedId, directPost) : directPostSet;

    var defs =
      '<defs>' +
        '<marker id="arr-gray" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#cbd5e1"/></marker>' +
        '<marker id="arr-pre" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#ea7a12"/></marker>' +
        '<marker id="arr-post" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="#0d9488"/></marker>' +
      '</defs>';

    // 5 个阶段纵列底框
    var colsSvg = PHYS.stages.map(function (st) {
      var x = colX[st.id];
      return '<g>' +
        '<rect x="' + x + '" y="10" width="' + COL_W + '" height="534" rx="14" class="stage-col-bg"></rect>' +
        '<text x="' + (x + COL_W / 2) + '" y="34" text-anchor="middle" class="stage-col-title">' + esc(st.title) + '</text>' +
        '<text x="' + (x + COL_W / 2) + '" y="52" text-anchor="middle" class="stage-col-sub">' + esc(st.sub) + '</text>' +
      '</g>';
    }).join('');

    // 连线分层：先灰线，再虚线，最后实线高亮
    var edgesDim = '', edgesFar = '', edgesDirect = '';
    PHYS.deps.forEach(function (d) {
      var u = d[0], v = d[1], reason = d[2];
      var cls = 'edge', marker = 'arr-gray', bucket = 'dim';
      var isDirectPre = (v === selectedId && directPreSet[u]);
      var isDirectPost = (u === selectedId && directPostSet[v]);
      var isFarPre = fullChain && !isDirectPre && (allPre[u] && (allPre[v] || v === selectedId));
      var isFarPost = fullChain && !isDirectPost && ((allPost[u] || u === selectedId) && allPost[v]);

      if (isDirectPre) { cls += ' pre'; marker = 'arr-pre'; bucket = 'direct'; }
      else if (isDirectPost) { cls += ' post'; marker = 'arr-post'; bucket = 'direct'; }
      else if (isFarPre) { cls += ' pre far'; marker = 'arr-pre'; bucket = 'far'; }
      else if (isFarPost) { cls += ' post far'; marker = 'arr-post'; bucket = 'far'; }
      else if (filter !== 'all' && filterMatch(PHYS.chapterById(u)) && filterMatch(PHYS.chapterById(v))) {
        cls += ' match'; bucket = 'dim';
      } else {
        cls += ' dim'; bucket = 'dim';
      }

      var line = '<path class="' + cls + '" d="' + edgePath(u, v) + '" marker-end="url(#' + marker + ')"><title>' + esc(reason) + '</title></path>';
      if (bucket === 'direct') edgesDirect += line;
      else if (bucket === 'far') edgesFar += line;
      else edgesDim += line;
    });

    // 20 个模块节点卡片
    var nodesSvg = PHYS.chapters.map(function (c) {
      var p = pos[c.id];
      var dom = PHYS.domains[c.domain];
      var exps = PHYS.expsOfChapter(c.id);
      var readyExps = exps.filter(PHYS.isReady);
      var mastered = PHYS.store.isMastered(c.id);

      var cls = 'node';
      var badgeText = '', badgeFill = '';
      if (c.id === selectedId) {
        cls += ' selected'; badgeText = '当前焦点'; badgeFill = '#2563eb';
      } else if (directPreSet[c.id]) {
        cls += ' pre'; badgeText = '直接前置'; badgeFill = '#ea7a12';
      } else if (allPre[c.id]) {
        cls += ' pre far-node'; badgeText = '底层根基'; badgeFill = '#f59e0b';
      } else if (directPostSet[c.id]) {
        cls += ' post'; badgeText = '直接解锁'; badgeFill = '#0d9488';
      } else if (allPost[c.id]) {
        cls += ' post far-node'; badgeText = '远期辐射'; badgeFill = '#14b8a6';
      } else if (filter !== 'all' && filterMatch(c)) {
        cls += ' filtered-in';
      } else {
        cls += ' dim';
      }
      if (mastered) cls += ' mastered';
      if (c.isCapstone) cls += ' capstone';

      var subLine, subColor;
      if (mastered) {
        subLine = '✅ 已标记掌握' + (readyExps.length ? ' · ' + readyExps.length + '个3D实验' : '');
        subColor = '#0d9488';
      } else if (readyExps.length) {
        subLine = '⚡ ' + readyExps.length + ' 个 3D 实验已上线';
        subColor = '#0d9488';
      } else {
        subLine = '📘 核心知识模块';
        subColor = '#64748b';
      }

      var roleBadge = badgeText
        ? '<g class="role-badge">' +
            '<rect x="' + (p.x0 + NODE_W - 64) + '" y="' + (p.y0 - 11) + '" width="60" height="20" rx="10" fill="' + badgeFill + '"></rect>' +
            '<text x="' + (p.x0 + NODE_W - 34) + '" y="' + (p.y0 + 3) + '" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700">' + badgeText + '</text>' +
          '</g>'
        : '';

      return '<g class="' + cls + '" data-id="' + c.id + '">' +
        '<rect x="' + p.x0 + '" y="' + p.y0 + '" width="' + NODE_W + '" height="' + NODE_H + '" rx="12" class="node-box"></rect>' +
        '<text x="' + (p.x0 + 13) + '" y="' + (p.y0 + 23) + '" class="n-coord" fill="' + dom.hex + '">' + esc(c.bookCoord) + '</text>' +
        '<text x="' + (p.x0 + 13) + '" y="' + (p.y0 + 50) + '" class="n-title">' + esc(c.short || c.title) + '</text>' +
        '<text x="' + (p.x0 + 13) + '" y="' + (p.y0 + 75) + '" class="n-exp" fill="' + subColor + '">' + esc(subLine) + '</text>' +
        roleBadge +
      '</g>';
    }).join('');

    svg.innerHTML = defs + colsSvg + edgesDim + edgesFar + edgesDirect + nodesSvg;

    svg.querySelectorAll('.node').forEach(function (g) {
      g.addEventListener('click', function () {
        selectedId = g.dataset.id;
        renderAll();
      });
      g.addEventListener('dblclick', function () {
        var ready = PHYS.expsOfChapter(g.dataset.id).filter(PHYS.isReady);
        if (ready.length) location.hash = '#/exp/' + ready[0].id;
        else ui.toast('本模块为概念与规律核心模块，可在下方看考点或打开速查箱');
      });
    });
  }

  function renderDetail() {
    var c = PHYS.chapterById(selectedId);
    var dom = PHYS.domains[c.domain];
    var mastered = PHYS.store.isMastered(c.id);
    var exps = PHYS.expsOfChapter(c.id);
    var pres = directPre[c.id];
    var posts = directPost[c.id];
    var allPreCount = Object.keys(collectChain(c.id, directPre)).length;
    var allPostCount = Object.keys(collectChain(c.id, directPost)).length;

    // 检查未掌握的直接前置模块
    var unmasteredPres = pres.filter(function (p) { return !PHYS.store.isMastered(p.id); });
    var warnHtml = unmasteredPres.length
      ? '<div class="callout" style="margin-top:12px;">' +
          '💡 <strong>建议先巩固直接前置：</strong>' +
          unmasteredPres.map(function (p) {
            var pc = PHYS.chapterById(p.id);
            return '<a href="javascript:void(0)" class="inline-jump" data-jump="' + pc.id + '" style="font-weight:700;color:#b45309;text-decoration:underline;margin-right:6px;">' + esc(pc.short || pc.title) + '</a>';
          }).join('') +
          '（共 ' + unmasteredPres.length + ' 项未标记掌握）' +
        '</div>'
      : (pres.length
          ? '<div class="callout" style="margin-top:12px;background:var(--teal-soft);border-color:#99f6e4;color:#0f766e;">✅ 本模块的 ' + pres.length + ' 项直接前置地基已全部掌握，可以放心推进！</div>'
          : '');

    var expCardsHtml = exps.length
      ? '<div class="detail-block">' +
          '<h4>⚡ 本模块关联课标必做 3D 实验（' + exps.length + ' 个）</h4>' +
          exps.map(function (e) {
            return '<div class="exp-link">' +
              '<div><strong>#' + String(e.no).padStart(2, '0') + ' ' + e.icon + ' ' + esc(e.full) + '</strong>' +
              '<div class="muted" style="font-size:12px;margin-top:2px;">' + esc(e.desc) + '</div></div>' +
              '<div style="display:flex;gap:6px;flex-shrink:0;">' +
                '<a class="btn small" href="#/quiz/exp/' + e.id + '">自测</a>' +
                '<a class="btn primary small" style="background:var(--teal);border-color:var(--teal);white-space:nowrap;" href="#/exp/' + e.id + '">⚡ 动手做实验 →</a>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>'
      : '<div class="detail-block"><div class="callout blue">📘 本模块重在模型建构、规律辨析与计算应用，可点下方「公式速查箱」或「排雷翻卡」巩固。</div></div>';

    var formulasHtml = c.formulas && c.formulas.length
      ? '<div class="detail-block"><h4>📐 必备公式与定量关系</h4>' +
        '<div style="display:flex;flex-direction:column;gap:6px;">' +
          c.formulas.map(function (f) { return '<div class="formula">' + esc(f) + '</div>'; }).join('') +
        '</div></div>'
      : '';

    var pitfallsHtml = c.pitfalls && c.pitfalls.length
      ? '<div class="detail-block"><h4>⚠️ 上海中考高频失分易错坑（点击去错题本翻卡排雷）</h4>' +
        '<div style="display:flex;flex-direction:column;gap:6px;">' +
          c.pitfalls.map(function (p) {
            var wrongText = typeof p === 'string' ? p : p.wrong;
            var truthText = typeof p === 'string' ? '' : p.truth;
            return '<div class="diag-pit">' +
              '<div style="color:var(--red);font-weight:700;">✗ ' + esc(wrongText) + '</div>' +
              (truthText ? '<div style="color:#0f766e;margin-top:3px;">✓ ' + esc(truthText) + '</div>' : '') +
            '</div>';
          }).join('') +
        '</div></div>'
      : '';

    function causalCard(item, dir) {
      var target = PHYS.chapterById(item.id);
      var hasLab = PHYS.expsOfChapter(target.id).some(PHYS.isReady);
      var isM = PHYS.store.isMastered(target.id);
      return '<div class="causal-card ' + dir + '" data-jump="' + target.id + '">' +
        '<div class="causal-head">' +
          '<span class="causal-coord">' + (dir === 'pre' ? '🧱 ' : '🚀 ') + esc(target.bookCoord) + '</span>' +
          '<span class="causal-go">' + (dir === 'pre' ? '溯源 →' : '进阶 →') + '</span>' +
        '</div>' +
        '<div class="causal-title">' + esc(target.title) +
          (hasLab ? ' <span class="pill teal" style="padding:1px 7px;font-size:11px;">⚡ 有3D实验</span>' : '') +
          (isM ? ' <span class="pill blue" style="padding:1px 7px;font-size:11px;">✓ 已掌握</span>' : '') +
        '</div>' +
        '<div class="causal-reason">' + esc(item.reason) + '</div>' +
      '</div>';
    }

    detailEl.innerHTML =
      '<div class="diag-grid">' +
        /* 左栏：当前模块深度诊断 */
        '<div class="diag-main">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">' +
            '<div class="pill-row">' +
              '<span class="pill" style="background:' + dom.hex + '18;color:' + dom.hex + ';">' + esc(dom.name) + '</span>' +
              '<span class="pill">' + esc(c.bookCoord) + '</span>' +
            '</div>' +
            '<button class="btn small ' + (mastered ? 'primary' : '') + '" id="btn-master">' +
              (mastered ? '✅ 已标记掌握' : '⬜ 标记掌握') +
            '</button>' +
          '</div>' +
          '<h2 style="margin:10px 0 4px;font-size:22px;">' + esc(c.title) + '</h2>' +
          '<div class="muted" style="font-size:12.5px;">' + esc(c.sections.join(' · ')) + '</div>' +
          (c.crossPractice ? '<div style="font-size:12.5px;color:var(--teal);font-weight:600;margin-top:4px;">🌱 ' + esc(c.crossPractice) + '</div>' : '') +
          '<p style="margin:10px 0 12px;font-size:13.5px;line-height:1.75;color:#334155;">' + esc(c.summary || '') + '</p>' +

          '<div class="diag-stats">' +
            '<div class="diag-stat"><span>直接前置 / 底层根基</span><strong>' + pres.length + ' / ' + allPreCount + ' 模块</strong></div>' +
            '<div class="diag-stat"><span>直接解锁 / 远期辐射</span><strong>' + posts.length + ' / ' + allPostCount + ' 模块</strong></div>' +
          '</div>' +

          warnHtml +

          '<div class="pill-row" style="margin-top:12px;">' +
            (c.learnSlug ? '<a class="btn small primary" style="background:var(--teal);border-color:var(--teal);" href="#/learn/' + c.learnSlug + '">📘 进互动概念课手推导 →</a>' : '') +
            '<a class="btn small primary" href="#/quiz/chap-' + c.id + '">🎯 测一测本章真题 →</a>' +
            '<button class="btn small" id="btn-chap-toolbox">🧰 查本板块公式</button>' +
            '<a class="btn small" href="#/mistakes/' + c.domain + '">💣 排雷翻卡</a>' +
          '</div>' +

          expCardsHtml +

          '<div class="detail-block">' +
            '<h4>🔑 核心考点清单</h4>' +
            '<ul>' + c.keyPoints.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
          '</div>' +
          formulasHtml +
          pitfallsHtml +
        '</div>' +

        /* 中栏：直接前置基础 */
        '<div class="diag-col">' +
          '<div class="diag-col-head pre"><span>🧱 直接前置基础（靠谁打底？）</span><b>' + pres.length + ' 项</b></div>' +
          (pres.length
            ? pres.map(function (p) { return causalCard(p, 'pre'); }).join('')
            : '<div class="diag-empty">🌱 本模块是整个初中物理的起点地基，无需前置依赖，直接上手！</div>') +
        '</div>' +

        /* 右栏：直接解锁进阶 */
        '<div class="diag-col">' +
          '<div class="diag-col-head post"><span>🚀 直接解锁进阶（通往哪里？）</span><b>' + posts.length + ' 项</b></div>' +
          (posts.length
            ? posts.map(function (p) { return causalCard(p, 'post'); }).join('')
            : '<div class="diag-empty">🏁 已到达上海中考终极综合压轴汇合点！点左侧前置卡片查漏补缺。</div>') +
        '</div>' +
      '</div>';

    detailEl.querySelector('#btn-master').addEventListener('click', function () {
      PHYS.store.toggleMastered(c.id);
      ui.updateProgress();
      ui.toast(PHYS.store.isMastered(c.id) ? '已标记掌握「' + c.title + '」' : '已取消掌握标记');
      renderAll();
    });
    detailEl.querySelector('#btn-chap-toolbox').addEventListener('click', function () {
      PHYS.toolbox.open('formulas');
    });
    detailEl.querySelectorAll('[data-jump]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedId = el.dataset.jump;
        renderAll();
        svg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function renderTable() {
    var visible = PHYS.chapters.filter(filterMatch);
    tableBody.innerHTML = visible.map(function (c) {
      var pres = directPre[c.id];
      var posts = directPost[c.id];
      var exps = PHYS.expsOfChapter(c.id);
      var mastered = PHYS.store.isMastered(c.id);
      return '<tr class="' + (c.id === selectedId ? 'row-selected' : '') + '">' +
        '<td>' +
          '<div style="font-size:11.5px;color:var(--muted);">' + esc(c.bookCoord) + '</div>' +
          '<a href="javascript:void(0)" data-jump="' + c.id + '" style="font-weight:700;">' +
            (mastered ? '✅ ' : '') + esc(c.title) +
          '</a>' +
        '</td>' +
        '<td>' + (pres.length ? pres.map(function (p) {
          var pc = PHYS.chapterById(p.id);
          return '<a href="javascript:void(0)" class="link-chip pre" style="margin:2px 4px 2px 0;display:inline-block;" data-jump="' + pc.id + '">' + esc(pc.short || pc.title) + '</a>';
        }).join('') : '<span class="muted">起点地基</span>') + '</td>' +
        '<td>' + (posts.length ? posts.map(function (p) {
          var pc = PHYS.chapterById(p.id);
          return '<a href="javascript:void(0)" class="link-chip post" style="margin:2px 4px 2px 0;display:inline-block;" data-jump="' + pc.id + '">' + esc(pc.short || pc.title) + '</a>';
        }).join('') : '<span class="muted">中考压轴终站</span>') + '</td>' +
        '<td>' +
          '<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center;">' +
            '<button class="btn small" data-jump="' + c.id + '">🔍 定位</button>' +
            exps.map(function (e) {
              return '<a class="btn small primary" style="background:var(--teal);border-color:var(--teal);" href="#/exp/' + e.id + '">⚡ #' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</a>';
            }).join('') +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');

    tableBody.querySelectorAll('[data-jump]').forEach(function (el) {
      el.addEventListener('click', function () {
        selectedId = el.dataset.jump;
        renderAll();
        svg.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function renderAll() {
    renderGraph();
    renderDetail();
    renderTable();
  }

  // 主干滤镜交互（切换滤镜自动跳到该主干的核心代表模块）
  var filterDefaultNode = {
    all: 'c4',
    mech: 'c8',
    waveheat: 'c4',
    elec: 'c15',
    capstone: 'c20',
    ready: 'c15'
  };
  root.querySelectorAll('#map-filters .chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('#map-filters .chip').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      filter = btn.dataset.f;
      if (filter === 'capstone') {
        selectedId = 'c20';
        fullChain = true;
        chainBtn.textContent = '🔗 整链溯源：开';
      } else {
        var cur = PHYS.chapterById(selectedId);
        if (!cur || !filterMatch(cur)) {
          selectedId = filterDefaultNode[filter] || PHYS.chapters.find(filterMatch).id;
        }
      }
      renderAll();
    });
  });

  var chainBtn = root.querySelector('#btn-chain');
  chainBtn.addEventListener('click', function () {
    fullChain = !fullChain;
    chainBtn.textContent = '🔗 整链溯源：' + (fullChain ? '开' : '关');
    renderGraph();
  });

  root.querySelector('#btn-reset-master').addEventListener('click', function () {
    PHYS.store.resetMastered();
    ui.updateProgress();
    ui.toast('已重置全部 20 个模块掌握进度');
    renderAll();
  });

  renderAll();
};
