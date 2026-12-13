/* =========================================================
   视图：知识全景图（#/map）
   对标沪科版初中物理 20 章知识依赖图谱：
   - 单击任意章节：点亮直接前置（橙）与直接后续（绿），开启“整链溯源”可追踪整条依赖链
   - 双击章节（若含已上线实验）：直接进入 3D 互动实验
   - 支持按主干主线过滤（全部 / 声光 / 力学 / 热学 / 电与磁 / 含必做实验）
   - 底部附带 20 章“前置基础 ↔ 后续解锁”文字速查总表
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.map = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;

  // 默认选中节点（优先从 hash 参数或第 4 章《多彩的光》起步，因为凸透镜实验已就绪）
  var selectedId = (param && PHYS.chapterById(param)) ? param : 'c4';
  var fullChain = true;
  var filter = 'all';

  var laneY = {};
  PHYS.lanes.forEach(function (l) { laneY[l.id] = l.y; });

  // 预计算每个节点的坐标（中心点）
  var NODE_W = 112, NODE_H = 54;
  var pos = {};
  PHYS.chapters.forEach(function (c) {
    pos[c.id] = { x: c.x + 28, y: laneY[c.lane] };
  });

  // 构建邻接表
  var directPre = {}, directPost = {};
  PHYS.chapters.forEach(function (c) { directPre[c.id] = []; directPost[c.id] = []; });
  PHYS.deps.forEach(function (d) {
    directPre[d[1]].push({ id: d[0], reason: d[2] });
    directPost[d[0]].push({ id: d[1], reason: d[2] });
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

  function filterMatch(c) {
    if (filter === 'all') return true;
    if (filter === 'has-exp') return PHYS.expsOfChapter(c.id).length > 0;
    if (filter === 'ready') return PHYS.expsOfChapter(c.id).some(PHYS.isReady);
    if (filter === 'mech') return c.domain === 'motion' || c.domain === 'mech';
    if (filter === 'wave') return c.domain === 'sound' || c.domain === 'optics';
    if (filter === 'heat') return c.domain === 'heat';
    if (filter === 'elec') return c.domain === 'elec' || c.domain === 'mag';
    return true;
  }

  var readyCount = PHYS.experiments.filter(PHYS.isReady).length;

  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">对标沪科版初中物理（八年级 · 九年级） · 全学段知识依赖框架</div>' +
      '<h1 class="page-title">初中物理知识依赖全景图：先学谁、靠什么、通往哪，一图看穿</h1>' +
      '<p class="page-sub">点击任意章节节点，自动点亮它的 <strong style="color:var(--orange)">🟠 前置基础</strong> 与 <strong style="color:var(--teal)">🟢 后续进阶</strong>，并在右侧查看知识点、核心公式、易错点及关联必做实验。' +
        (readyCount === PHYS.experiments.length
          ? '<strong>全部 ' + readyCount + ' / ' + PHYS.experiments.length + ' 个课标必做 3D 互动实验已 100% 满贯上线！</strong>'
          : '目前已嵌入 <strong>' + readyCount + ' / ' + PHYS.experiments.length + '</strong> 个 3D 互动实验，其余实验持续嵌入中。') +
      '</p>' +
    '</div>' +

    '<div class="map-layout">' +
      '<section class="card">' +
        '<div class="map-toolbar">' +
          '<span class="label">主线筛选：</span>' +
          '<div class="pill-row" id="map-filters">' +
            '<button class="chip active" data-f="all">全部 20 章</button>' +
            '<button class="chip" data-f="mech">力学主线</button>' +
            '<button class="chip" data-f="wave">声与光</button>' +
            '<button class="chip" data-f="heat">热学主线</button>' +
            '<button class="chip" data-f="elec">电与磁主线</button>' +
            '<button class="chip" data-f="has-exp">含必做实验</button>' +
            '<button class="chip" data-f="ready">⚡ 已上线 3D</button>' +
          '</div>' +
          '<div style="margin-left:auto;display:flex;gap:8px;align-items:center;">' +
            '<button class="btn small" id="btn-chain">🔗 整链溯源：开</button>' +
            '<button class="btn small" id="btn-reset-master">↺ 重置掌握</button>' +
          '</div>' +
        '</div>' +

        '<div class="map-svg-wrap">' +
          '<svg class="map-svg" id="map-svg" viewBox="0 0 1380 670" aria-label="沪科版初中物理知识依赖全景图"></svg>' +
        '</div>' +

        '<div class="map-legend">' +
          '<span><i style="background:var(--blue)"></i>当前选中</span>' +
          '<span><i style="background:var(--orange)"></i>前置基础（实线=直接 / 虚线=底层根基）</span>' +
          '<span><i style="background:var(--teal)"></i>后续进阶（实线=直接 / 虚线=远期辐射）</span>' +
          '<span><i style="background:#cbd5e1"></i>其他依赖</span>' +
          '<span style="margin-left:auto;">💡 单击溯源 · 双击直达已上线实验</span>' +
        '</div>' +
      '</section>' +

      '<aside class="card card-pad detail-panel" id="chapter-detail"></aside>' +
    '</div>' +

    '<section class="card card-pad" style="margin-top:16px;">' +
      '<div class="section-title">📋 沪科版初中物理 20 章“前置基础 ↔ 后续解锁”速查总表</div>' +
      '<div style="overflow-x:auto;">' +
        '<table class="summary-table">' +
          '<thead><tr><th style="width:210px">年级与章节</th><th>直接前置基础（靠谁打底）</th><th>直接解锁进阶（通往哪里）</th><th style="width:220px">关联必做实验</th></tr></thead>' +
          '<tbody id="map-table-body"></tbody>' +
        '</table>' +
      '</div>' +
    '</section>';

  var svg = root.querySelector('#map-svg');
  var detailEl = root.querySelector('#chapter-detail');
  var tbody = root.querySelector('#map-table-body');

  function buildSvg() {
    var ns = 'http://www.w3.org/2000/svg';
    var parts = [];
    parts.push(
      '<defs>' +
        '<marker id="arr" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#cbd5e1"/></marker>' +
        '<marker id="arr-pre" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#ea7a12"/></marker>' +
        '<marker id="arr-post" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0d9488"/></marker>' +
      '</defs>'
    );

    // 泳道背景条与标签
    PHYS.lanes.forEach(function (l, idx) {
      if (idx % 2 === 0) {
        parts.push('<rect class="lane-band" x="6" y="' + (l.y - 44) + '" width="1368" height="88" rx="10"/>');
      }
      parts.push('<text class="lane-label" x="16" y="' + (l.y - 26) + '">' + esc(l.name) + '</text>');
    });

    // 年级分界参考虚线（八年级 / 九年级）
    parts.push('<line x1="560" y1="16" x2="560" y2="652" stroke="#e2e8f0" stroke-dasharray="5 5"/>');
    parts.push('<text x="548" y="28" text-anchor="end" font-size="11" font-weight="700" fill="#94a3b8">← 八年级为主</text>');
    parts.push('<text x="572" y="28" text-anchor="start" font-size="11" font-weight="700" fill="#94a3b8">九年级延伸 →</text>');

    // 依赖连线
    parts.push('<g id="edges-layer">');
    PHYS.deps.forEach(function (d, idx) {
      var a = pos[d[0]], b = pos[d[1]];
      var x1 = a.x + NODE_W / 2, y1 = a.y;
      var x2 = b.x - NODE_W / 2, y2 = b.y;
      var path;
      if (x2 >= x1 - 8) {
        var dx = Math.max(36, (x2 - x1) * 0.45);
        path = 'M' + x1 + ',' + y1 + ' C' + (x1 + dx) + ',' + y1 + ' ' + (x2 - dx) + ',' + y2 + ' ' + x2 + ',' + y2;
      } else {
        // 同列或略偏左时，从下/上缘平滑连接
        var sy = b.y > a.y ? a.y + NODE_H / 2 : a.y - NODE_H / 2;
        var ty = b.y > a.y ? b.y - NODE_H / 2 : b.y + NODE_H / 2;
        var my = (sy + ty) / 2;
        path = 'M' + a.x + ',' + sy + ' C' + a.x + ',' + my + ' ' + b.x + ',' + my + ' ' + b.x + ',' + ty;
      }
      parts.push('<path class="edge" data-idx="' + idx + '" data-from="' + d[0] + '" data-to="' + d[1] + '" d="' + path + '" marker-end="url(#arr)"/>');
    });
    parts.push('</g>');

    // 章节节点
    parts.push('<g id="nodes-layer">');
    PHYS.chapters.forEach(function (c) {
      var p = pos[c.id];
      var dom = PHYS.domains[c.domain];
      var exps = PHYS.expsOfChapter(c.id);
      var hasReady = exps.some(PHYS.isReady);
      var shortTitle = c.short || (c.title.length > 7 ? c.title.slice(0, 7) + '…' : c.title);
      var expBadge = exps.length
        ? (hasReady ? '⚡ ' + exps.length + '实验·已上线' : '🧪 ' + exps.length + '个实验')
        : '概念章节';
      var expColor = hasReady ? '#0d9488' : (exps.length ? '#64748b' : '#94a3b8');

      parts.push(
        '<g class="node" data-id="' + c.id + '" transform="translate(' + (p.x - NODE_W / 2) + ',' + (p.y - NODE_H / 2) + ')">' +
          '<rect width="' + NODE_W + '" height="' + NODE_H + '" rx="10"/>' +
          '<rect x="0" y="0" width="4.5" height="' + NODE_H + '" rx="2" fill="' + dom.hex + '" style="stroke:none;"/>' +
          '<text class="n-no" x="12" y="16" fill="' + dom.hex + '">第' + c.no + '章 · ' + c.grade.slice(0, 1) + '</text>' +
          '<text class="n-check" x="' + (NODE_W - 10) + '" y="16" text-anchor="end" font-size="11" fill="#0d9488">✓</text>' +
          '<text class="n-title" x="12" y="33">' + esc(shortTitle) + '</text>' +
          '<text class="n-exp" x="12" y="47" fill="' + expColor + '">' + esc(expBadge) + '</text>' +
        '</g>'
      );
    });
    parts.push('</g>');

    svg.innerHTML = parts.join('');
  }

  function updateHighlights() {
    var dPreSet = {}, dPostSet = {};
    (directPre[selectedId] || []).forEach(function (x) { dPreSet[x.id] = true; });
    (directPost[selectedId] || []).forEach(function (x) { dPostSet[x.id] = true; });

    var allPre = fullChain ? collectChain(selectedId, directPre) : dPreSet;
    var allPost = fullChain ? collectChain(selectedId, directPost) : dPostSet;
    var isFiltered = filter !== 'all';

    // 更新节点状态
    svg.querySelectorAll('.node').forEach(function (g) {
      var id = g.dataset.id;
      var c = PHYS.chapterById(id);
      var inFilter = filterMatch(c);
      g.classList.remove('selected', 'pre', 'post', 'dim', 'mastered');
      if (PHYS.store.isMastered(id)) g.classList.add('mastered');
      if (id === selectedId) {
        g.classList.add('selected');
      } else if (allPre[id]) {
        g.classList.add('pre');
      } else if (allPost[id]) {
        g.classList.add('post');
      } else if (!isFiltered) {
        g.classList.add('dim');
      }
      // 主线筛选模式下：主线内所有章节保持高亮，主线外全部变暗
      if (isFiltered) {
        if (!inFilter) g.classList.add('dim');
        else g.classList.remove('dim');
      }
    });

    // 更新边状态
    svg.querySelectorAll('.edge').forEach(function (el) {
      var u = el.dataset.from, v = el.dataset.to;
      var cu = PHYS.chapterById(u), cv = PHYS.chapterById(v);
      var edgeInFilter = filterMatch(cu) && filterMatch(cv);
      el.classList.remove('pre', 'post', 'far', 'dim');
      el.setAttribute('marker-end', 'url(#arr)');

      if (isFiltered && !edgeInFilter) {
        el.classList.add('dim');
        return;
      }

      if (v === selectedId) {
        el.classList.add('pre');
        el.setAttribute('marker-end', 'url(#arr-pre)');
      } else if (u === selectedId) {
        el.classList.add('post');
        el.setAttribute('marker-end', 'url(#arr-post)');
      } else if (fullChain && allPre[u] && allPre[v]) {
        el.classList.add('pre', 'far');
        el.setAttribute('marker-end', 'url(#arr-pre)');
      } else if (fullChain && allPost[u] && allPost[v]) {
        el.classList.add('post', 'far');
        el.setAttribute('marker-end', 'url(#arr-post)');
      } else if (!isFiltered) {
        el.classList.add('dim');
      }
    });
  }

  function renderDetail() {
    var c = PHYS.chapterById(selectedId);
    var dom = PHYS.domains[c.domain];
    var mastered = PHYS.store.isMastered(c.id);
    var pres = directPre[c.id] || [];
    var posts = directPost[c.id] || [];
    var exps = PHYS.expsOfChapter(c.id);

    var preHtml = pres.length
      ? pres.map(function (p) {
          var pc = PHYS.chapterById(p.id);
          return '<button class="link-chip pre" data-jump="' + p.id + '" title="' + esc(p.reason) + '">第' + pc.no + '章 ' + esc(pc.title) + '</button>';
        }).join('')
      : '<span class="muted" style="font-size:12.5px">零前置，初中物理启蒙起点</span>';

    var postHtml = posts.length
      ? posts.map(function (p) {
          var pc = PHYS.chapterById(p.id);
          return '<button class="link-chip post" data-jump="' + p.id + '" title="' + esc(p.reason) + '">第' + pc.no + '章 ' + esc(pc.title) + '</button>';
        }).join('')
      : '<span class="muted" style="font-size:12.5px">综合收官章节，直通中考综合题</span>';

    var expHtml = exps.length
      ? exps.map(function (e) {
          var ready = PHYS.isReady(e);
          return '<div class="exp-link">' +
            '<div>' +
              '<div><strong>' + e.icon + ' ' + esc(e.title) + '</strong> <span class="muted" style="font-size:11.5px">(' + e.section + ')</span></div>' +
              '<div class="status" style="color:' + (ready ? 'var(--teal)' : 'var(--muted)') + '">' + (ready ? '⚡ 3D 互动已上线' : '🛠️ 待嵌入实验模块') + '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;">' +
              '<a class="btn small" href="#/design/' + e.id + '">教案</a>' +
              (ready
                ? '<a class="btn small primary" href="#/exp/' + e.id + '">演示 →</a>'
                : '<a class="btn small" href="#/exp/' + e.id + '">预览</a>') +
            '</div>' +
          '</div>';
        }).join('')
      : '<div class="muted" style="font-size:12.5px">本章无课标必做实验，以概念理解与建模为主。</div>';

    detailEl.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
        '<span class="pill" style="background:' + dom.hex + '18;color:' + dom.hex + '">' + esc(dom.name) + ' · ' + esc(c.grade) + ' 第' + c.no + '章</span>' +
        '<button class="btn small ' + (mastered ? 'primary' : '') + '" id="btn-master">' + (mastered ? '✓ 已掌握' : '标记已掌握') + '</button>' +
      '</div>' +
      '<h3>' + esc(c.title) + '</h3>' +
      '<div class="muted" style="font-size:12.5px;line-height:1.6;">' + c.sections.map(esc).join(' · ') + '</div>' +

      '<div class="detail-block">' +
        '<h4>🧪 关联必做实验（' + exps.length + '）</h4>' +
        expHtml +
      '</div>' +

      '<div class="detail-block">' +
        '<h4>🟠 直接前置基础（先懂这些）</h4>' +
        '<div class="link-list">' + preHtml + '</div>' +
      '</div>' +

      '<div class="detail-block">' +
        '<h4>🟢 直接后续解锁（学完通往）</h4>' +
        '<div class="link-list">' + postHtml + '</div>' +
      '</div>' +

      '<div class="detail-block">' +
        '<h4>📌 核心知识点</h4>' +
        '<ul>' + c.keyPoints.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') + '</ul>' +
      '</div>' +

      (c.formulas.length ? (
        '<div class="detail-block">' +
          '<h4>📐 核心公式 / 规律</h4>' +
          '<div class="pill-row">' + c.formulas.map(function (f) { return '<span class="formula">' + esc(f) + '</span>'; }).join('') + '</div>' +
        '</div>'
      ) : '') +

      (c.pitfalls.length ? (
        '<div class="detail-block">' +
          '<h4>⚠️ 高频易错点</h4>' +
          '<div class="callout">' + c.pitfalls.map(function (p) { return '• ' + esc(p); }).join('<br>') + '</div>' +
        '</div>'
      ) : '');

    detailEl.querySelector('#btn-master').addEventListener('click', function () {
      PHYS.store.toggleMastered(c.id);
      ui.updateProgress();
      updateHighlights();
      renderDetail();
    });
    detailEl.querySelectorAll('[data-jump]').forEach(function (b) {
      b.addEventListener('click', function () { select(b.dataset.jump); });
    });
  }

  function renderTable() {
    var list = PHYS.chapters.filter(filterMatch);
    tbody.innerHTML = list.map(function (c) {
      var pres = directPre[c.id].map(function (p) {
        var pc = PHYS.chapterById(p.id);
        return '<a href="#/map/' + pc.id + '">第' + pc.no + '章 ' + esc(pc.title) + '</a>';
      }).join('、') || '<span class="muted">— 起点</span>';

      var posts = directPost[c.id].map(function (p) {
        var pc = PHYS.chapterById(p.id);
        return '<a href="#/map/' + pc.id + '">第' + pc.no + '章 ' + esc(pc.title) + '</a>';
      }).join('、') || '<span class="muted">— 综合收官</span>';

      var exps = PHYS.expsOfChapter(c.id).map(function (e) {
        var ready = PHYS.isReady(e);
        return '<a href="#/exp/' + e.id + '" class="pill ' + (ready ? 'teal' : '') + '" style="margin:2px 4px 2px 0;">' +
          (ready ? '⚡ ' : '') + esc(e.title) + '</a>';
      }).join('') || '<span class="muted">无必做实验</span>';

      return '<tr>' +
        '<td><a href="#/map/' + c.id + '"><strong>' + c.grade + ' 第' + c.no + '章 ' + esc(c.title) + '</strong></a></td>' +
        '<td>' + pres + '</td>' +
        '<td>' + posts + '</td>' +
        '<td>' + exps + '</td>' +
      '</tr>';
    }).join('');
  }

  function select(id) {
    if (!PHYS.chapterById(id)) return;
    selectedId = id;
    updateHighlights();
    renderDetail();
  }

  buildSvg();
  renderTable();
  select(selectedId);

  // 事件绑定
  svg.addEventListener('click', function (e) {
    var n = e.target.closest('.node');
    if (n) select(n.dataset.id);
  });
  svg.addEventListener('dblclick', function (e) {
    var n = e.target.closest('.node');
    if (!n) return;
    var exps = PHYS.expsOfChapter(n.dataset.id);
    var target = exps.find(PHYS.isReady) || exps[0];
    if (target) location.hash = '#/exp/' + target.id;
    else ui.toast('本章没有课标必做实验，已在右侧展示知识点');
  });

  var defaultForFilter = { mech: 'c7', wave: 'c4', heat: 'c12', elec: 'c15' };
  root.querySelectorAll('#map-filters .chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('#map-filters .chip').forEach(function (x) { x.classList.remove('active'); });
      btn.classList.add('active');
      filter = btn.dataset.f;
      // 如果当前选中章节不在所选主线内，自动切换到该主线的核心章节
      var curChap = PHYS.chapterById(selectedId);
      if (!curChap || !filterMatch(curChap)) {
        var pref = defaultForFilter[filter];
        var first = (pref && filterMatch(PHYS.chapterById(pref)))
          ? pref
          : (PHYS.chapters.find(filterMatch) || PHYS.chapters[0]).id;
        selectedId = first;
      }
      renderTable();
      updateHighlights();
      renderDetail();
    });
  });

  var btnChain = root.querySelector('#btn-chain');
  btnChain.addEventListener('click', function () {
    fullChain = !fullChain;
    btnChain.textContent = '🔗 整链溯源：' + (fullChain ? '开' : '关');
    updateHighlights();
  });

  root.querySelector('#btn-reset-master').addEventListener('click', function () {
    if (!PHYS.store.masteredCount()) { ui.toast('还没有标记已掌握的章节'); return; }
    PHYS.store.resetMastered();
    ui.updateProgress();
    updateHighlights();
    renderDetail();
    ui.toast('已清空掌握进度');
  });
};
