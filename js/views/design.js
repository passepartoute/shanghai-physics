/* =========================================================
   视图：教学设计（#/design 或 #/design/:expId）
   - 顶栏：22 个实验下拉切换、改教案（直接点文字编辑并自动保存）、恢复默认、打印、上课演示
   - 三步上好这节课：1 钩子（黄） / 2 梯子（蓝） / 3 坑（紫）
   - 45 分钟课堂时间线进度条 + 分阶段教学脚本
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.design = function (root, expId) {
  var ui = PHYS.ui;
  var esc = ui.esc;
  var exp = PHYS.expById(expId) || PHYS.expById('convex-lens') || PHYS.experiments[0];
  var chap = PHYS.chapterById(exp.chapter);
  var mod = exp.module && PHYS.modules[exp.module];
  var editing = false;

  // 若该实验模块没有自带精编导学，基于新版教材章节与实验信息自动生成标准导学骨架
  function getDesignData() {
    if (mod && mod.design) return mod.design;
    var rawPit = chap.pitfalls && chap.pitfalls[0];
    var pitText = !rawPit
      ? '实验操作规范与数据误差分析'
      : (typeof rawPit === 'string' ? rawPit : (rawPit.wrong + '（正解：' + rawPit.truth + '）'));
    return {
      hook: {
        title: '用生活反常识现象引入：' + exp.title,
        desc: '先结合生活现象提出冲突性问题，自己先猜想再动手验证，带着疑问做《' + exp.full + '》。'
      },
      ladder: {
        title: '分步拆解实验操作与数据记录',
        desc: exp.desc + ' 明确自变量、因变量与需要控制的变量，规范读数并多次测量。'
      },
      pit: {
        title: '提前排清高频踩坑点',
        desc: '重点辨析常见误区：' + pitText + '。可以在 3D 实验台里故意试错一次，用真实数据推翻错误直觉。'
      },
      timeline: [
        {
          stage: '问题引入', mins: 5, color: '#ea7a12',
          items: [
            '<span class="say">先思考：</span>结合生活情境，写下对《' + esc(exp.title) + '》的初步猜想。',
            '<span class="expect">看冲突：</span>对照直觉与规律，找出最拿不准的疑问。'
          ]
        },
        {
          stage: '动手探究', mins: 25, color: '#2563eb',
          items: [
            '认清器材量程、分度值与组装要点（' + esc(ui.chapterTag(exp)) + '）。',
            '在 3D 实验台亲手调节参数，按步骤记录多组数据并观察变化规律。'
          ]
        },
        {
          stage: '归纳与排坑', mins: 10, color: '#7c3aed',
          items: [
            '结合实验数据归纳核心结论' + (chap.formulas.length ? '与公式：' + chap.formulas.map(esc).join('，') : '') + '。',
            '针对高频错点「' + esc(pitText) + '」做重点辨析。'
          ]
        },
        {
          stage: '自测巩固', mins: 5, color: '#0d9488',
          items: [
            '核对实验页底栏「边做边想」并完成 3/3 探索打卡，再点顶栏「测一测考点」验收。'
          ]
        }
      ]
    };
  }

  var d = getDesignData();

  function fieldHtml(key, fallback) {
    var saved = PHYS.store.getDesignEdit(exp.id, key);
    return saved != null ? saved : fallback;
  }

  var totalMins = d.timeline.reduce(function (s, t) { return s + t.mins; }, 0) || 45;

  root.innerHTML =
    '<div class="design-head no-print">' +
      '<select id="design-select" aria-label="切换实验教学设计">' +
        PHYS.experiments.map(function (e) {
          var mark = PHYS.isReady(e) ? '⚡ ' : '';
          return '<option value="' + e.id + '"' + (e.id === exp.id ? ' selected' : '') + '>' +
            String(e.no).padStart(2, '0') + ' · ' + mark + esc(e.title) + '</option>';
        }).join('') +
      '</select>' +
      '<button class="btn" id="btn-edit-design">✏️ 编辑导学笔记</button>' +
      '<button class="btn" id="btn-reset-design">↺ 恢复默认</button>' +
      '<button class="btn" id="btn-print-design">🖨️ 打印</button>' +
      '<a class="btn primary" style="margin-left:auto;" href="#/exp/' + exp.id + '">' +
        (PHYS.isReady(exp) ? '⚡ 进 3D 实验台 →' : '👁 查看实验页') + '</a>' +
    '</div>' +

    '<div class="card card-pad" id="design-doc">' +
      '<div style="display:flex;align-items:baseline;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:14px;">' +
        '<div>' +
          '<div class="eyebrow">' + esc(ui.chapterTag(exp)) + ' · 教学设计</div>' +
          '<h1 class="page-title" style="margin:4px 0 0;">' + esc(exp.full) + '</h1>' +
        '</div>' +
        '<span class="pill blue">标准课时 ' + totalMins + ' 分钟</span>' +
      '</div>' +

      '<div class="section-title">🎯 三步上好这节课</div>' +
      '<div class="three-steps">' +
        '<div class="step-card hook">' +
          '<div class="k">1 钩子 · 课前 3 分钟抓住注意力</div>' +
          '<h4 data-edit="hook-title">' + fieldHtml('hook-title', esc(d.hook.title)) + '</h4>' +
          '<p data-edit="hook-desc">' + fieldHtml('hook-desc', esc(d.hook.desc)) + '</p>' +
        '</div>' +
        '<div class="step-card ladder">' +
          '<div class="k">2 梯子 · 把难点拆成几级台阶</div>' +
          '<h4 data-edit="ladder-title">' + fieldHtml('ladder-title', esc(d.ladder.title)) + '</h4>' +
          '<p data-edit="ladder-desc">' + fieldHtml('ladder-desc', esc(d.ladder.desc)) + '</p>' +
        '</div>' +
        '<div class="step-card pit">' +
          '<div class="k">3 坑 · 让学生当场踩坑再反转</div>' +
          '<h4 data-edit="pit-title">' + fieldHtml('pit-title', esc(d.pit.title)) + '</h4>' +
          '<p data-edit="pit-desc">' + fieldHtml('pit-desc', esc(d.pit.desc)) + '</p>' +
        '</div>' +
      '</div>' +

      '<div class="section-title" style="margin-top:22px;">⏱️ 课堂顺序（' + totalMins + ' 分钟）</div>' +
      '<div class="timeline-bar">' +
        d.timeline.map(function (t) {
          var pct = (t.mins / totalMins * 100).toFixed(1);
          return '<div style="width:' + pct + '%;background:' + t.color + ';">' + esc(t.stage) + ' ' + t.mins + '′</div>';
        }).join('') +
      '</div>' +

      '<div class="tl-steps">' +
        d.timeline.map(function (t, idx) {
          var key = 'tl-' + idx;
          var inner = '<ul>' + t.items.map(function (it) { return '<li>' + it + '</li>'; }).join('') + '</ul>';
          return '<div class="tl-step">' +
            '<div>' +
              '<div class="when" style="color:' + t.color + ';">' + esc(t.stage) + '</div>' +
              '<div class="muted" style="font-size:12px;margin-top:2px;">约 ' + t.mins + ' 分钟</div>' +
            '</div>' +
            '<div data-edit="' + key + '">' + fieldHtml(key, inner) + '</div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div>';

  root.querySelector('#design-select').addEventListener('change', function (e) {
    location.hash = '#/design/' + e.target.value;
  });

  var btnEdit = root.querySelector('#btn-edit-design');
  var editables = root.querySelectorAll('[data-edit]');

  btnEdit.addEventListener('click', function () {
    editing = !editing;
    editables.forEach(function (el) {
      el.contentEditable = editing ? 'true' : 'false';
      if (!editing) PHYS.store.setDesignEdit(exp.id, el.dataset.edit, el.innerHTML);
    });
    btnEdit.classList.toggle('primary', editing);
    btnEdit.textContent = editing ? '✓ 完成保存' : '✏️ 编辑导学笔记';
    ui.toast(editing ? '已进入编辑模式，直接点击文字即可批注修改' : '导学笔记修改已保存到本机');
  });

  root.querySelector('#btn-reset-design').addEventListener('click', function () {
    PHYS.store.clearDesignEdits(exp.id);
    ui.toast('已恢复默认导学内容');
    PHYS.views.design(root, exp.id);
  });

  root.querySelector('#btn-print-design').addEventListener('click', function () { window.print(); });
};
