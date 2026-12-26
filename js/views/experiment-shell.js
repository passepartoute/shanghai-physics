/* =========================================================
   视图：3D 互动实验工作台外壳（#/exp/:id）
   所有实验模块共享同一套课堂交互外壳：
   - 顶栏：实验编号/标题/沪科版章节、实时读数、全屏投屏、老师工具（记错题 / 隐藏侧栏 / 重置视角 / 教案）
   - 左侧 3D 舞台：Three.js 渲染区 + 可选情境切换 + 可选右上角局部放大窗 + 底部操作提示
   - 右侧侧边栏：「实验台」参数调节 / 检查读数 + 「数据」实验记录表
   - 底栏：「边做边问」课堂引导题（放大题目投屏、显示答案、上/下一问、仪器复原）
   若该实验尚未编写 3D 模块，展示友好的占位预览与接入指引。
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.exp = function (root, id) {
  var ui = PHYS.ui;
  var esc = ui.esc;
  var exp = PHYS.expById(id) || PHYS.experiments[6]; // 默认打开已上线的凸透镜成像
  var chap = PHYS.chapterById(exp.chapter);
  var mod = exp.module && PHYS.modules[exp.module];

  // ---------- 情况 A：尚未嵌入 3D 模块，展示占位与知识卡 ----------
  if (!mod) {
    var readyExps = PHYS.experiments.filter(PHYS.isReady);
    root.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">' +
        '<a class="btn small" href="#/lab">← 返回实验库</a>' +
        '<a class="btn small" href="#/map/' + chap.id + '">🗺️ 在全景图中查看</a>' +
        '<a class="btn small" href="#/design/' + exp.id + '">📖 查看教学设计</a>' +
      '</div>' +
      '<div class="card card-pad" style="max-width:860px;margin:0 auto;">' +
        '<div style="display:flex;align-items:center;gap:14px;">' +
          '<div style="font-size:48px;width:76px;height:76px;border-radius:16px;background:var(--blue-soft);display:grid;place-items:center;">' + exp.icon + '</div>' +
          '<div>' +
            '<span class="pill">实验 #' + String(exp.no).padStart(2, '0') + ' · 待嵌入 3D 模块</span>' +
            '<h2 style="margin:6px 0 4px;">' + esc(exp.full) + '</h2>' +
            '<div class="muted" style="font-size:13px;">' + esc(ui.chapterTag(exp)) + '</div>' +
          '</div>' +
        '</div>' +
        '<p style="margin:16px 0;line-height:1.8;font-size:14.5px;">' + esc(exp.desc) + '</p>' +
        '<div class="callout blue">' +
          '<strong>🛠️ 如何把本实验嵌入平台？</strong><br>' +
          '1. 在 <code>js/experiments/' + esc(exp.id) + '.js</code> 中调用 <code>PHYS.registerExperiment(\'' + esc(exp.id) + '\', { ... })</code> 实现 3D 舞台与控件；<br>' +
          '2. 在 <code>js/data/experiments.js</code> 给本项加上 <code>status: \'ready\', module: \'' + esc(exp.id) + '\'</code>；<br>' +
          '3. 在 <code>index.html</code> 引入该脚本文件即可自动接入全屏投屏、边做边问、数据记录和记错题工具。' +
        '</div>' +
        '<div style="margin-top:16px;">' +
          '<h4 style="margin:0 0 8px;">📌 所属章节要点（第' + chap.no + '章 ' + esc(chap.title) + '）</h4>' +
          '<ul style="margin:0;padding-left:18px;line-height:1.8;font-size:13.5px;">' +
            chap.keyPoints.map(function (k) { return '<li>' + esc(k) + '</li>'; }).join('') +
          '</ul>' +
        '</div>' +
        (readyExps.length ? (
          '<div style="margin-top:18px;padding-top:14px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
            '<span class="muted" style="font-size:13px;">先体验已上线的 3D 示范实验：</span>' +
            '<div class="pill-row">' +
              readyExps.map(function (r) {
                return '<a class="btn primary small" href="#/exp/' + r.id + '">' + r.icon + ' ' + esc(r.title) + ' →</a>';
              }).join('') +
            '</div>' +
          '</div>'
        ) : '') +
      '</div>';
    return;
  }

  // ---------- 情况 B：完整 3D 实验工作台 ----------
  root.classList.add('full');
  var questions = mod.questions || [];
  var qIdx = 0;
  var showAns = false;

  root.innerHTML =
    '<div class="exp-page" id="exp-page">' +
      '<div class="card exp-topbar">' +
        '<a class="btn small" href="#/lab" title="返回实验库">← 实验库</a>' +
        '<span class="code">实验 #' + String(exp.no).padStart(2, '0') + '</span>' +
        '<div>' +
          '<div class="t">' + esc(exp.full) + '</div>' +
          '<div class="src">' + esc(ui.chapterTag(exp)) + '</div>' +
        '</div>' +
        '<div class="readouts" id="exp-readouts"></div>' +
        '<button class="btn small" id="btn-exp-toolbox" style="border-color:#fca5a5;background:#fff5f5;color:#b91c1c;">🧰 速查箱</button>' +
        '<a class="btn small primary" style="background:var(--teal);border-color:var(--teal);" href="#/quiz/exp/' + exp.id + '">🎯 测一测考点</a>' +
        '<button class="btn small" id="btn-fullscreen">⛶ 全屏沉浸</button>' +
        '<div class="dropdown">' +
          '<button class="btn small" id="btn-tools">学习工具 ▾</button>' +
          '<div class="dropdown-menu hidden" id="tools-menu">' +
            '<button data-act="note">📝 记一道错题</button>' +
            '<button data-act="side">◧ 隐藏 / 显示右侧栏</button>' +
            '<button data-act="reset-cam">🎥 恢复默认视角</button>' +
            '<button data-act="map">🗺️ 在知识全景图中定位</button>' +
            '<button data-act="mistakes">💣 刷本板块排雷翻卡</button>' +
            '<button data-act="design">📖 查看本课导学设计</button>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="exp-main">' +
        '<div class="card stage-card">' +
          '<div class="stage" id="exp-stage">' +
            '<div class="scene-switch" id="exp-scenes"></div>' +
            '<div class="inset hidden" id="exp-inset">' +
              '<div class="inset-title"><span id="inset-title-text">局部放大</span><span id="inset-title-sub" class="inset-sub"></span><button class="inset-toggle" id="btn-inset-toggle" title="收起或展开读数框">收起</button></div>' +
              '<canvas id="inset-canvas" width="220" height="170"></canvas>' +
            '</div>' +
          '</div>' +
          '<div class="stage-hint" id="exp-hint">拖动空白处旋转视角 · 滚轮缩放 · 右键平移</div>' +
        '</div>' +

        '<aside class="card side">' +
          '<div class="side-tabs">' +
            '<button class="active" data-tab="lab">实验台</button>' +
            '<button data-tab="data">数据 <span id="data-count" class="muted" style="font-weight:500;">(0)</span></button>' +
          '</div>' +
          '<div class="exp-checkin" id="exp-checkin"></div>' +
          '<div class="side-body" id="side-lab"></div>' +
          '<div class="side-body hidden" id="side-data"></div>' +
        '</aside>' +
      '</div>' +

      '<div class="card ask-bar" id="ask-bar">' +
        '<span class="ask-tag">边做边想</span>' +
        '<span class="ask-no" id="ask-no">01 / 01</span>' +
        '<div class="ask-q">' +
          '<div id="ask-q-text"></div>' +
          '<div class="ask-a hidden" id="ask-a-text"></div>' +
        '</div>' +
        '<div class="ask-actions">' +
          '<button class="btn small" id="btn-big-q">放大题目</button>' +
          '<button class="btn small" id="btn-reset-exp">仪器复原</button>' +
          '<button class="btn small" id="btn-ans">答案</button>' +
          '<button class="btn small" id="btn-prev-q">上一问</button>' +
          '<button class="btn small primary" id="btn-next-q">下一问</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  var pageEl = root.querySelector('#exp-page');
  var stageEl = root.querySelector('#exp-stage');
  var readoutsEl = root.querySelector('#exp-readouts');
  var scenesEl = root.querySelector('#exp-scenes');
  var insetEl = root.querySelector('#exp-inset');
  var insetCanvas = root.querySelector('#inset-canvas');
  var insetTitleText = root.querySelector('#inset-title-text');
  var insetTitleSub = root.querySelector('#inset-title-sub');
  var btnInsetToggle = root.querySelector('#btn-inset-toggle');
  btnInsetToggle.addEventListener('click', function () {
    var col = insetEl.classList.toggle('collapsed');
    btnInsetToggle.textContent = col ? '展开' : '收起';
  });
  var hintEl = root.querySelector('#exp-hint');
  var sideLabEl = root.querySelector('#side-lab');
  var sideDataEl = root.querySelector('#side-data');
  var dataCountEl = root.querySelector('#data-count');
  var checkinEl = root.querySelector('#exp-checkin');

  /* ---------- 探索任务打卡（0/3，完成后自动点亮所属章节掌握状态） ---------- */
  function renderCheckin() {
    var ck = PHYS.store.getExpChecks(exp.id);
    var cnt = (ck.c1 ? 1 : 0) + (ck.c2 ? 1 : 0) + (ck.c3 ? 1 : 0);
    checkinEl.innerHTML =
      '<div class="ck-head">' +
        '<span>🎯 探索证据打卡 <strong>' + cnt + ' / 3</strong></span>' +
        '<span class="ck-badge ' + (cnt === 3 ? 'done' : '') + '">' + (cnt === 3 ? '✅ 已通关并点亮本章' : '完成自动点亮掌握') + '</span>' +
      '</div>' +
      '<div class="ck-chips">' +
        '<button class="ck-chip ' + (ck.c1 ? 'ok' : '') + '" data-ck="c1">' + (ck.c1 ? '✓ ' : '1 ') + '动手调参观察</button>' +
        '<button class="ck-chip ' + (ck.c2 ? 'ok' : '') + '" data-ck="c2">' + (ck.c2 ? '✓ ' : '2 ') + '采数 / 换情境</button>' +
        '<button class="ck-chip ' + (ck.c3 ? 'ok' : '') + '" data-ck="c3">' + (ck.c3 ? '✓ ' : '3 ') + '核对边做边想</button>' +
      '</div>';
  }
  function markCheck(key, allowToggle) {
    var ck = PHYS.store.getExpChecks(exp.id);
    if (!allowToggle && ck[key]) return;
    var nextVal = allowToggle ? !ck[key] : true;
    var res = PHYS.store.setExpCheck(exp.id, key, nextVal);
    renderCheckin();
    if (res.nowDone && !res.prevDone) {
      PHYS.store.setMastered(exp.chapter, true);
      ui.updateProgress();
      ui.toast('🎉 探索打卡 3/3 完成！已自动点亮「' + (chap.short || chap.title) + '」掌握进度');
    }
  }
  checkinEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ck]');
    if (!b) return;
    markCheck(b.dataset.ck, true);
  });
  sideLabEl.addEventListener('input', function () { markCheck('c1', false); });
  sideLabEl.addEventListener('click', function (e) {
    if (e.target.closest('button, input, select')) markCheck('c1', false);
  });
  scenesEl.addEventListener('click', function () { markCheck('c2', false); });
  renderCheckin();

  // 侧边栏切换
  root.querySelectorAll('.side-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      root.querySelectorAll('.side-tabs button').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      var isLab = btn.dataset.tab === 'lab';
      sideLabEl.classList.toggle('hidden', !isLab);
      sideDataEl.classList.toggle('hidden', isLab);
    });
  });

  // 边做边问渲染
  function renderAsk() {
    if (!questions.length) {
      root.querySelector('#ask-bar').classList.add('hidden');
      return;
    }
    var q = questions[qIdx];
    root.querySelector('#ask-no').textContent =
      String(qIdx + 1).padStart(2, '0') + ' / ' + String(questions.length).padStart(2, '0');
    root.querySelector('#ask-q-text').textContent = q.q;
    var aEl = root.querySelector('#ask-a-text');
    aEl.textContent = '参考答案：' + q.a;
    aEl.classList.toggle('hidden', !showAns);
    root.querySelector('#btn-ans').textContent = showAns ? '隐藏答案' : '答案';
    root.querySelector('#btn-prev-q').disabled = qIdx === 0;
    root.querySelector('#btn-next-q').disabled = qIdx === questions.length - 1;
  }
  renderAsk();

  root.querySelector('#btn-ans').addEventListener('click', function () { showAns = !showAns; if (showAns) markCheck('c3', false); renderAsk(); });
  root.querySelector('#btn-prev-q').addEventListener('click', function () { if (qIdx > 0) { qIdx--; showAns = false; renderAsk(); } });
  root.querySelector('#btn-next-q').addEventListener('click', function () { if (qIdx < questions.length - 1) { qIdx++; showAns = false; markCheck('c3', false); renderAsk(); } });

  var btnBigQ = root.querySelector('#btn-big-q');
  btnBigQ.addEventListener('click', function () {
    var on = pageEl.classList.toggle('big-question');
    btnBigQ.textContent = on ? '恢复题目' : '放大题目';
  });

  // 全屏沉浸与速查箱
  root.querySelector('#btn-exp-toolbox').addEventListener('click', function () {
    PHYS.toolbox.open('formulas');
  });
  var btnFs = root.querySelector('#btn-fullscreen');
  function syncFsLabel() {
    var fs = document.fullscreenElement === pageEl || pageEl.classList.contains('presenting');
    btnFs.textContent = fs ? '✕ 退出全屏' : '⛶ 全屏沉浸';
  }
  btnFs.addEventListener('click', function () {
    if (document.fullscreenElement === pageEl) {
      document.exitFullscreen && document.exitFullscreen();
      pageEl.classList.remove('presenting');
    } else if (pageEl.requestFullscreen) {
      pageEl.requestFullscreen().catch(function () {
        pageEl.classList.toggle('presenting');
        syncFsLabel();
      });
    } else {
      pageEl.classList.toggle('presenting');
    }
    syncFsLabel();
  });
  function onFsChange() {
    pageEl.classList.toggle('presenting', document.fullscreenElement === pageEl);
    syncFsLabel();
  }
  document.addEventListener('fullscreenchange', onFsChange);

  // 老师工具下拉菜单
  var toolsBtn = root.querySelector('#btn-tools');
  var toolsMenu = root.querySelector('#tools-menu');
  toolsBtn.addEventListener('click', function (e) { e.stopPropagation(); toolsMenu.classList.toggle('hidden'); });
  function closeMenu() { toolsMenu.classList.add('hidden'); }
  document.addEventListener('click', closeMenu);

  // 上下文对象传给具体 3D 实验模块
  var ctx = {
    exp: exp,
    stageEl: stageEl,
    sideLabEl: sideLabEl,
    sideDataEl: sideDataEl,
    scenesEl: scenesEl,
    setHint: function (text) { hintEl.textContent = text; },
    setReadouts: function (items) {
      readoutsEl.innerHTML = items.map(function (it) {
        return '<div class="readout">' + esc(it.label) + '<b>' + esc(it.value) + '</b></div>';
      }).join('');
    },
    useInset: function (title, sub) {
      insetEl.classList.remove('hidden');
      insetTitleText.textContent = title || '局部放大';
      insetTitleSub.textContent = sub || '';
      return insetCanvas;
    },
    setInsetSub: function (sub) { insetTitleSub.textContent = sub || ''; },
    setDataCount: function (n) {
      dataCountEl.textContent = '(' + n + ')';
      if (n > 0) markCheck('c2', false);
    },
    toast: ui.toast
  };

  var instance = mod.mount(ctx) || {};

  root.querySelector('#btn-reset-exp').addEventListener('click', function () {
    instance.reset && instance.reset();
    ui.toast('仪器已复原到初始状态');
  });

  toolsMenu.addEventListener('click', function (e) {
    var act = e.target.dataset.act;
    if (!act) return;
    closeMenu();
    if (act === 'side') pageEl.classList.toggle('no-side');
    if (act === 'reset-cam') instance.resetCamera && instance.resetCamera();
    if (act === 'design') location.hash = '#/design/' + exp.id;
    if (act === 'map') location.hash = '#/map/' + chap.id;
    if (act === 'mistakes') location.hash = '#/mistakes/' + exp.domain;
    if (act === 'note') {
      ui.modal({
        title: '📝 记一道我的错题 · ' + exp.title,
        body: '<p class="muted" style="font-size:13px;margin:0 0 8px;">写下刚才做实验发现的易错点或卡壳处，将自动保存到「我的错题本 → 我记的错题」。</p>' +
              '<textarea id="note-text" placeholder="例如：遮住凸透镜上半部分后，像依然完整，只是变暗了。"></textarea>',
        okText: '保存到错题本',
        onOk: function (mask) {
          var val = mask.querySelector('#note-text').value.trim();
          if (!val) { ui.toast('请先输入错题内容'); return false; }
          PHYS.store.addNote(exp.id, val);
          ui.toast('已保存到我的错题本');
        }
      });
    }
  });

  // 返回清理函数，切换路由时释放 Three.js 资源和事件
  return function cleanup() {
    document.removeEventListener('fullscreenchange', onFsChange);
    document.removeEventListener('click', closeMenu);
    root.classList.remove('full');
    if (instance && instance.dispose) instance.dispose();
  };
};
