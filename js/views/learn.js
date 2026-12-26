/* =========================================================
   视图：概念建构课（#/learn 或 #/learn/:slug）
   - 左侧固定进度栏：建构完成率 + 10 节微课目录锚点（带已完成标记与滚动跟随）
   - 右侧 10 节 2D 物理模型互动微课流：每节均含互动沙盒 + 完成打卡 + 全景图/3D实验/排雷卡直达
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.learn = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;
  var lessons = PHYS.lessons || [];
  var targetSlug = param ? decodeURIComponent(param) : '';
  var activeSlug = targetSlug || (lessons[0] ? lessons[0].slug : '');

  root.innerHTML =
    '<div class="learn-layout">' +
      '<aside class="card learn-sidebar" id="learn-sidebar">' +
        '<div class="ls-head">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
            '<strong style="font-size:13.5px;">你的建构学习进度</strong>' +
            '<strong id="ls-pct" style="color:var(--teal);font-size:14px;">0%</strong>' +
          '</div>' +
          '<div class="progress-track" style="width:100%;height:7px;margin:8px 0 6px;"><div class="progress-fill" id="ls-fill"></div></div>' +
          '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);">' +
            '<span id="ls-done">已完成 0 / ' + lessons.length + ' 课</span>' +
            '<button id="ls-toolbox" style="border:0;background:none;color:var(--blue);font-weight:700;cursor:pointer;padding:0;font-size:12px;">🧰 速查箱</button>' +
          '</div>' +
        '</div>' +
        '<nav class="learn-toc" id="learn-toc"></nav>' +
      '</aside>' +

      '<div class="learn-feed" id="learn-feed">' +
        '<div class="page-head" style="margin-bottom:14px;">' +
          '<div class="eyebrow">对标 2024–2026 上海初中物理（五四学制） · ' + lessons.length + ' 节 2D 模型互动建构微课</div>' +
          '<h1 class="page-title">概念建构课：亲手推一遍，胜过死背十遍公式</h1>' +
          '<p class="page-sub">全覆盖初中物理全部高频建模与上海中考压轴难点（运动图像、声波、物态、平衡力、柱体切割、浮沉、力臂滑轮、动态电路 ΔU/ΔI、电路故障、多档位家庭用电、光学作图与视力矫正、四冲程热机）。</p>' +
        '</div>' +
      '</div>' +
    '</div>';

  var tocEl = root.querySelector('#learn-toc');
  var feedEl = root.querySelector('#learn-feed');

  function updateProgressUI() {
    var done = lessons.filter(function (l) { return PHYS.store.isLearned(l.slug); }).length;
    var pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
    root.querySelector('#ls-pct').textContent = pct + '%';
    root.querySelector('#ls-fill').style.width = pct + '%';
    root.querySelector('#ls-done').textContent = '已完成 ' + done + ' / ' + lessons.length + ' 课';

    tocEl.querySelectorAll('.toc-item').forEach(function (btn) {
      var slug = btn.dataset.slug;
      var ok = PHYS.store.isLearned(slug);
      btn.classList.toggle('done', ok);
      btn.classList.toggle('active', slug === activeSlug);
      var noEl = btn.querySelector('.toc-no');
      if (noEl) noEl.textContent = ok ? '✓' : btn.dataset.no;
    });
  }

  // 渲染左侧目录
  tocEl.innerHTML = lessons.map(function (l) {
    return '<button class="toc-item" data-slug="' + l.slug + '" data-no="' + l.no + '">' +
      '<span class="toc-no">' + l.no + '</span>' +
      '<span class="toc-txt"><strong>' + esc(l.short) + '</strong><small>' + esc(l.sub) + '</small></span>' +
    '</button>';
  }).join('');

  tocEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.toc-item');
    if (!btn) return;
    activeSlug = btn.dataset.slug;
    updateProgressUI();
    var target = root.querySelector('#lesson-' + activeSlug);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  root.querySelector('#ls-toolbox').addEventListener('click', function () {
    PHYS.toolbox.open('formulas');
  });

  // 渲染微课卡片并挂载交互（收集子微课清理函数）
  var lessonCleanups = [];
  lessons.forEach(function (l) {
    var chap = PHYS.chapterById(l.chapter);
    var exp = l.expId ? PHYS.expById(l.expId) : null;
    var done = PHYS.store.isLearned(l.slug);

    var card = ui.h(
      '<article class="card learn-card" id="lesson-' + l.slug + '" data-slug="' + l.slug + '">' +
        '<div class="learn-card-head">' +
          '<div class="pill-row">' +
            '<span class="pill orange">' + esc(l.tag) + '</span>' +
            (chap ? '<span class="pill blue">' + esc(chap.bookCoord) + '</span>' : '') +
          '</div>' +
          '<h2>' + esc(l.title) + '</h2>' +
          '<p>' + l.intro + '</p>' +
        '</div>' +
        '<div class="learn-sandbox"></div>' +
        '<div class="learn-foot">' +
          '<button class="btn ' + (done ? 'primary' : '') + '" data-done="' + l.slug + '">' +
            (done ? '✅ 已理解，已完成本课' : '⬜ 我理解了，标记完成本课') +
          '</button>' +
          '<div class="pill-row">' +
            (chap ? '<a class="btn small" href="#/map/' + chap.id + '">🗺️ 对应模块</a>' : '') +
            (exp ? '<a class="btn small" style="border-color:var(--teal);color:var(--teal);" href="#/exp/' + exp.id + '">⚡ 去 3D 实验台：' + esc(exp.title) + '</a>' : '') +
            '<a class="btn small primary" href="#/quiz/lesson-' + l.slug + '">🎯 趁热打铁：练本节专项题 →</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );

    feedEl.appendChild(card);
    try {
      var fn = l.mount(card.querySelector('.learn-sandbox'));
      if (typeof fn === 'function') lessonCleanups.push(fn);
    } catch (err) {
      card.querySelector('.learn-sandbox').innerHTML = '<div class="callout">加载互动沙盒失败：' + esc(err.message) + '</div>';
    }

    var doneBtn = card.querySelector('[data-done]');
    doneBtn.addEventListener('click', function () {
      var now = PHYS.store.toggleLearned(l.slug);
      doneBtn.classList.toggle('primary', now);
      doneBtn.textContent = now ? '✅ 已理解，已完成本课' : '⬜ 我理解了，标记完成本课';
      updateProgressUI();
      ui.toast(now ? '太棒了！已完成「' + l.short + '」' : '已取消本课完成标记');
    });
  });

  updateProgressUI();

  // 深度链接自动滚动到指定微课
  if (targetSlug) {
    setTimeout(function () {
      var el = root.querySelector('#lesson-' + targetSlug);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }

  // 滚动联动左侧目录高亮
  var observer = null;
  if ('IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (ent) {
        if (ent.isIntersecting) {
          activeSlug = ent.target.dataset.slug;
          updateProgressUI();
        }
      });
    }, { rootMargin: '-18% 0px -65% 0px', threshold: 0.05 });
    feedEl.querySelectorAll('.learn-card').forEach(function (c) { observer.observe(c); });
  }

  return function cleanup() {
    if (observer) observer.disconnect();
    lessonCleanups.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
  };
};
