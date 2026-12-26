/* =========================================================
   视图：实验库（#/lab）
   - 22 个课标必做实验（按知识领域 / 按课本顺序切换）
   - 领域筛选胶囊、搜索词过滤
   - 每张卡片展示：编号、3D 状态徽章、沪科版章节、摘要、教学设计 & 上课演示入口
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.lab = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;

  var sortMode = 'domain'; // 'domain' | 'book'
  var activeDomain = 'all';
  var query = param ? decodeURIComponent(param) : '';

  var domainOrder = ['motion', 'heat', 'optics', 'mech', 'elec', 'mag'];
  var domainDesc = {
    motion: '刻度尺、停表与斜面小车，打好测量与运动的基础',
    heat:   '读温度计、观察水的沸腾前后温度变化特点',
    optics: '光的反射、平面镜成像与凸透镜成像三大光学探究',
    mech:   '天平、密度、测力计、摩擦力、液体压强、浮力与杠杆',
    elec:   '电表使用、串并联电流电压规律、欧姆定律与伏安法测电阻',
    mag:    '通电螺线管磁场与电磁感应，打通电与磁的双向转化'
  };

  var readyCount = PHYS.experiments.filter(PHYS.isReady).length;
  var doneExpCount = PHYS.store.completedExpCount();

  root.innerHTML =
    '<div class="page-head">' +
      '<div class="eyebrow">对标 2024–2026 上海初中物理（五四学制 · 沪科版） · 3D 虚拟实验台</div>' +
      '<h1 class="page-title">上海初中物理 ' + PHYS.experiments.length + ' 个 3D 互动实验台</h1>' +
      '<p class="page-sub">覆盖全部 22 个课标必做实验 + 3D 实物自由连线测电功率（共 ' + PHYS.experiments.length + ' 个实验台）。完成 3 项探索打卡自动点亮对应知识模块掌握进度！</p>' +
      '<div class="pill-row" style="margin-top:10px;">' +
        '<span class="pill teal">⚡ 已上线 3D 实验 ' + readyCount + ' / ' + PHYS.experiments.length + '</span>' +
        '<span class="pill blue">✅ 已探索打卡通关 ' + doneExpCount + ' / ' + PHYS.experiments.length + '</span>' +
        '<span class="pill orange">🎯 每页配考点自测 + 公式速查箱</span>' +
        '<span class="pill">🔌 纯本地 Three.js · 离线可用</span>' +
      '</div>' +
    '</div>' +

    '<div class="lab-head">' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">' +
        '<div class="seg" id="sort-seg">' +
          '<button class="active" data-s="domain">按知识领域</button>' +
          '<button data-s="book">按课本顺序</button>' +
        '</div>' +
        '<div class="pill-row" id="domain-filters"></div>' +
      '</div>' +
      '<div id="search-banner"></div>' +
    '</div>' +

    '<div id="lab-list"></div>';

  var filtersEl = root.querySelector('#domain-filters');
  var listEl = root.querySelector('#lab-list');
  var searchBanner = root.querySelector('#search-banner');

  function renderFilters() {
    var counts = { all: PHYS.experiments.length };
    domainOrder.forEach(function (d) { counts[d] = 0; });
    PHYS.experiments.forEach(function (e) { counts[e.domain] = (counts[e.domain] || 0) + 1; });

    var html = '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部<span class="count">' + counts.all + '</span></button>';
    domainOrder.forEach(function (d) {
      var dom = PHYS.domains[d];
      html += '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' +
        esc(dom.name) + '<span class="count">' + counts[d] + '</span></button>';
    });
    filtersEl.innerHTML = html;
    filtersEl.querySelectorAll('.chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeDomain = btn.dataset.d;
        renderFilters();
        renderList();
      });
    });
  }

  function cardHtml(e) {
    var dom = PHYS.domains[e.domain];
    var ready = PHYS.isReady(e);
    var done = PHYS.store.isExpCompleted(e.id);
    var c = PHYS.chapterById(e.chapter);
    var noStr = String(e.no).padStart(2, '0');
    return '<article class="card exp-card">' +
      '<a href="#/exp/' + e.id + '" class="exp-thumb" style="color:inherit;">' +
        '<span class="badge-no">#' + noStr + ' · ' + esc(e.type) + '</span>' +
        '<span class="badge-status pill ' + (done ? 'blue' : (ready ? 'teal' : '')) + '">' + (done ? '✅ 已打卡通关' : (ready ? '⚡ 3D 互动已上线' : '待嵌入')) + '</span>' +
        '<span aria-hidden="true">' + e.icon + '</span>' +
      '</a>' +
      '<div class="exp-body">' +
        '<div class="exp-meta">' +
          '<span class="dot" style="background:' + dom.hex + '"></span>' +
          '<span>' + esc(dom.name) + ' · ' + esc(c.bookCoord || (c.grade + ' 第' + c.no + '章')) + '</span>' +
        '</div>' +
        '<h3 class="exp-title">' + esc(e.full) + '</h3>' +
        '<p class="exp-desc">' + esc(e.desc) + '</p>' +
      '</div>' +
      '<div class="exp-foot">' +
        '<span class="muted" style="font-size:12px;">' + (ready ? '● 3D 互动 + 边做边想' : '○ 框架已就绪') + '</span>' +
        '<div class="links">' +
          '<a href="#/quiz/exp/' + e.id + '">自测</a>' +
          '<a href="#/map/' + c.id + '">对应考点</a>' +
          '<a href="#/exp/' + e.id + '" style="font-weight:700;color:var(--teal);">' + (ready ? '⚡ 动手做实验 →' : '查看占位 →') + '</a>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderList() {
    var q = query.trim().toLowerCase();
    searchBanner.innerHTML = q
      ? '<span class="pill blue">搜索：“' + esc(query) + '” <button id="clear-q" style="border:0;background:none;color:inherit;cursor:pointer;font-weight:700;margin-left:4px;">✕</button></span>'
      : '';
    var clr = searchBanner.querySelector('#clear-q');
    if (clr) clr.addEventListener('click', function () { query = ''; document.getElementById('global-search').value = ''; location.hash = '#/lab'; });

    var items = PHYS.experiments.filter(function (e) {
      if (activeDomain !== 'all' && e.domain !== activeDomain) return false;
      if (!q) return true;
      var c = PHYS.chapterById(e.chapter);
      return (e.title + e.full + e.desc + c.title + c.grade + e.section).toLowerCase().indexOf(q) >= 0;
    });

    if (!items.length) {
      listEl.innerHTML = '<div class="card card-pad muted" style="text-align:center;padding:40px;">没有匹配到实验，换个关键词试试吧。</div>';
      return;
    }

    if (sortMode === 'book') {
      var sorted = items.slice().sort(function (a, b) {
        var ca = PHYS.chapterById(a.chapter).no, cb = PHYS.chapterById(b.chapter).no;
        return ca !== cb ? ca - cb : a.no - b.no;
      });
      var byGrade = { '八年级': [], '九年级': [] };
      sorted.forEach(function (e) {
        var g = PHYS.chapterById(e.chapter).grade.indexOf('八') >= 0 ? '八年级' : '九年级';
        byGrade[g].push(e);
      });
      var html = '';
      ['八年级', '九年级'].forEach(function (g) {
        if (!byGrade[g].length) return;
        html += '<h2 class="group-title">' + g + '<small>按沪科版章节顺序排列 · 共 ' + byGrade[g].length + ' 个实验</small></h2>' +
          '<div class="exp-grid">' + byGrade[g].map(cardHtml).join('') + '</div>';
      });
      listEl.innerHTML = html;
    } else {
      var html2 = '';
      domainOrder.forEach(function (d) {
        var group = items.filter(function (e) { return e.domain === d; });
        if (!group.length) return;
        html2 += '<h2 class="group-title">' + esc(PHYS.domains[d].name) + '实验<small>' + esc(domainDesc[d]) + '</small></h2>' +
          '<div class="exp-grid">' + group.map(cardHtml).join('') + '</div>';
      });
      listEl.innerHTML = html2;
    }
  }

  root.querySelectorAll('#sort-seg button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('#sort-seg button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      sortMode = btn.dataset.s;
      renderList();
    });
  });

  renderFilters();
  renderList();
};
