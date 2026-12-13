/* =========================================================
   应用入口与 Hash 路由（离线双击 index.html 与本地服务均可运行）
   路由格式：
     #/map 或 #/map/c4
     #/lab 或 #/lab/关键词
     #/exp/convex-lens
     #/design 或 #/design/convex-lens
     #/mistakes
     #/help
   ========================================================= */
(function () {
  var viewEl = document.getElementById('view');
  var navLinks = document.querySelectorAll('#nav-tabs a');
  var searchEl = document.getElementById('global-search');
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

    // 高亮导航
    var navName = name === 'exp' ? 'lab' : name;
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

  searchEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var q = searchEl.value.trim();
      location.hash = q ? '#/lab/' + encodeURIComponent(q) : '#/lab';
    }
  });

  window.addEventListener('hashchange', route);
  route();
})();
