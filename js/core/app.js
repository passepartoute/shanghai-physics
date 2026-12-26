/* =========================================================
   应用入口、Hash 路由与 Ctrl+K 全站即时搜索
   路由格式：
     #/map 或 #/map/c4
     #/lab 或 #/lab/关键词
     #/exp/convex-lens
     #/mistakes 或 #/mistakes/mech
     #/help
     #/design/:id（保留导学案/教学设计路由，可在实验页「学习工具」打开）
   ========================================================= */
(function () {
  var viewEl = document.getElementById('view');
  var navLinks = document.querySelectorAll('#nav-tabs a');
  var searchEl = document.getElementById('global-search');
  var searchPop = document.getElementById('search-popover');
  var activeCleanup = null;

  function route() {
    if (activeCleanup) {
      try { activeCleanup(); } catch (e) { /* ignore */ }
      activeCleanup = null;
    }

    var raw = (location.hash || '#/map').replace(/^#\/?/, '');
    var parts = raw.split('/');
    var name = parts[0] || 'map';
    var param = parts.slice(1).join('/');

    if (!PHYS.views[name]) name = 'map';

    var navName = (name === 'exp' || name === 'design') ? 'lab' : name;
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.dataset.nav === navName);
    });

    viewEl.classList.remove('full');
    viewEl.innerHTML = '';
    window.scrollTo(0, 0);

    var ret = PHYS.views[name](viewEl, param);
    if (typeof ret === 'function') activeCleanup = ret;
    PHYS.ui.updateProgress();
  }

  /* ---------- 全站即时搜索（支持 Ctrl+K / ⌘K，搜实验、章节考点、公式） ---------- */
  function hidePop() {
    if (searchPop) searchPop.classList.add('hidden');
  }

  function renderSearch(q) {
    if (!searchPop) return;
    var key = q.trim().toLowerCase();
    if (!key) { hidePop(); return; }
    var esc = PHYS.ui.esc;
    var hits = [];

    // 1) 匹配概念建构微课
    (PHYS.lessons || []).forEach(function (l) {
      var text = (l.short + ' ' + l.sub + ' ' + l.title + ' ' + l.intro).toLowerCase();
      if (text.indexOf(key) >= 0) {
        hits.push({
          type: '概念建构课', badge: 'purple',
          title: l.no + ' · ' + l.short + '（' + l.sub + '）',
          sub: l.title,
          href: '#/learn/' + l.slug
        });
      }
    });

    // 2) 匹配 3D 实验
    PHYS.experiments.forEach(function (e) {
      var text = (e.title + ' ' + e.full + ' ' + e.desc + ' ' + e.section).toLowerCase();
      if (text.indexOf(key) >= 0) {
        hits.push({
          type: '3D 实验', badge: 'teal',
          title: '#' + String(e.no).padStart(2, '0') + ' ' + e.icon + ' ' + e.full,
          sub: e.desc,
          href: '#/exp/' + e.id
        });
      }
    });

    // 2) 匹配 20 大知识模块与考点/公式
    PHYS.chapters.forEach(function (c) {
      var text = (c.title + ' ' + (c.short || '') + ' ' + c.bookCoord + ' ' + c.keyPoints.join(' ') + ' ' + (c.formulas || []).join(' ')).toLowerCase();
      if (text.indexOf(key) >= 0) {
        hits.push({
          type: '知识模块', badge: 'blue',
          title: c.bookCoord + ' · ' + c.title,
          sub: c.keyPoints[0] || c.summary || '',
          href: '#/map/' + c.id
        });
      }
    });

    // 4) 匹配速查箱公式
    if (PHYS.toolbox && PHYS.toolbox.FORMULAS) {
      PHYS.toolbox.FORMULAS.forEach(function (g) {
        g.items.forEach(function (it) {
          var text = (it.name + ' ' + it.expr + ' ' + it.alt + ' ' + it.cond).toLowerCase();
          if (text.indexOf(key) >= 0) {
            hits.push({
              type: '公式速查', badge: 'orange',
              title: it.name + '：' + it.expr,
              sub: it.cond,
              act: 'toolbox-formulas'
            });
          }
        });
      });
    }

    // 5) 匹配必背常数与中考估测值
    if (PHYS.toolbox && PHYS.toolbox.CONSTANTS) {
      PHYS.toolbox.CONSTANTS.forEach(function (c) {
        var text = (c.name + ' ' + c.val + ' ' + c.note + ' ' + c.group).toLowerCase();
        if (text.indexOf(key) >= 0) {
          hits.push({
            type: '常数估测', badge: 'orange',
            title: c.name + '：' + c.val,
            sub: c.note,
            act: 'toolbox-constants'
          });
        }
      });
    }

    // 6) 匹配高频排雷翻卡
    PHYS.chapters.forEach(function (c) {
      (c.pitfalls || []).forEach(function (p) {
        var wrong = typeof p === 'string' ? p : p.wrong;
        var truth = typeof p === 'string' ? '' : (p.truth + ' ' + (p.why || ''));
        if ((wrong + ' ' + truth).toLowerCase().indexOf(key) >= 0) {
          hits.push({
            type: '排雷翻卡', badge: 'red',
            title: '✗ ' + wrong,
            sub: truth || c.bookCoord,
            href: '#/mistakes/' + c.domain
          });
        }
      });
    });

    if (!hits.length) {
      searchPop.innerHTML = '<div class="sp-empty">没有找到与「' + esc(q) + '」匹配的考点、公式、排雷卡或实验</div>';
    } else {
      searchPop.innerHTML = hits.slice(0, 10).map(function (h) {
        var dataAttr = h.act ? ('data-act="' + h.act + '"') : ('data-href="' + h.href + '"');
        return '<button class="sp-item" ' + dataAttr + '>' +
          '<div class="sp-top"><span class="pill ' + h.badge + '" style="padding:1px 7px;font-size:11px;">' + h.type + '</span><strong>' + esc(h.title) + '</strong></div>' +
          '<div class="sp-sub">' + esc(h.sub) + '</div>' +
        '</button>';
      }).join('');
    }
    searchPop.classList.remove('hidden');
  }

  if (searchEl) {
    searchEl.addEventListener('input', function () { renderSearch(searchEl.value); });
    searchEl.addEventListener('focus', function () { if (searchEl.value.trim()) renderSearch(searchEl.value); });
    searchEl.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { hidePop(); searchEl.blur(); }
      if (e.key === 'Enter') {
        var first = searchPop && !searchPop.classList.contains('hidden') && searchPop.querySelector('.sp-item');
        if (first) {
          first.click();
        } else {
          var q = searchEl.value.trim();
          location.hash = q ? '#/lab/' + encodeURIComponent(q) : '#/lab';
          hidePop();
        }
      }
    });
  }

  if (searchPop) {
    searchPop.addEventListener('click', function (e) {
      var item = e.target.closest('.sp-item');
      if (!item) return;
      hidePop();
      searchEl.value = '';
      if (item.dataset.act === 'toolbox-formulas') {
        PHYS.toolbox.open('formulas');
      } else if (item.dataset.act === 'toolbox-constants') {
        PHYS.toolbox.open('constants');
      } else if (item.dataset.href) {
        location.hash = item.dataset.href;
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.search-wrap')) hidePop();
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchEl) { searchEl.focus(); searchEl.select(); }
    }
  });

  window.addEventListener('hashchange', route);
  route();
})();
