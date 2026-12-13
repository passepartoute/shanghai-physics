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

  // 若该实验模块没有自带精编教案，基于沪科版章节与实验信息自动生成标准教案骨架
  function getDesignData() {
    if (mod && mod.design) return mod.design;
    var pitText = (chap.pitfalls && chap.pitfalls[0]) || '实验操作规范与数据误差分析';
    return {
      hook: {
        title: '用生活反常识现象引入：' + exp.title,
        desc: '课前 3 分钟结合生活现象提出冲突性问题，让学生先猜想再验证，激发对《' + exp.full + '》的探究兴趣。'
      },
      ladder: {
        title: '分步拆解实验操作与数据记录',
        desc: exp.desc + ' 引导学生明确自变量、因变量与需要控制的变量，规范读数并多次测量。'
      },
      pit: {
        title: '当堂暴露高频踩坑点',
        desc: '重点辨析学生常见误区：' + pitText + '。让学生先按自己的直觉操作，再由实验数据推翻错误直觉。'
      },
      timeline: [
        {
          stage: '钩子引入', mins: 5, color: '#ea7a12',
          items: [
            '<span class="say">师问：</span>展示生活情境，提出与《' + esc(exp.title) + '》相关的核心猜想。',
            '<span class="expect">生答：</span>发表不同直觉判断，形成认知冲突。'
          ]
        },
        {
          stage: '梯子探究', mins: 25, color: '#2563eb',
          items: [
            '认识主要器材的量程、分度值与组装要点（' + esc(ui.chapterTag(exp)) + '）。',
            '分组 / 投屏进行实验操作，按步骤记录多组数据并观察变化趋势。'
          ]
        },
        {
          stage: '归纳与排坑', mins: 10, color: '#7c3aed',
          items: [
            '结合实验数据归纳核心结论' + (chap.formulas.length ? '与公式：' + chap.formulas.map(esc).join('，') : '') + '。',
            '针对高频错点「' + esc(pitText) + '」进行当堂辨析。'
          ]
        },
        {
          stage: '随堂练习', mins: 5, color: '#0d9488',
          items: [
            '使用实验页底栏「边做边问」检验掌握情况，有错误随时记入错题集。'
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
      '<button class="btn" id="btn-edit-design">✏️ 改教案</button>' +
      '<button class="btn" id="btn-reset-design">↺ 恢复默认</button>' +
      '<button class="btn" id="btn-print-design">🖨️ 打印</button>' +
      '<a class="btn primary" style="margin-left:auto;" href="#/exp/' + exp.id + '">' +
        (PHYS.isReady(exp) ? '▶ 上课演示' : '👁 查看实验页') + '</a>' +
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
    btnEdit.textContent = editing ? '✓ 完成保存' : '✏️ 改教案';
    ui.toast(editing ? '已进入编辑模式，直接点击教案文字即可修改' : '教案修改已保存到本机');
  });

  root.querySelector('#btn-reset-design').addEventListener('click', function () {
    PHYS.store.clearDesignEdits(exp.id);
    ui.toast('已恢复默认教案');
    PHYS.views.design(root, exp.id);
  });

  root.querySelector('#btn-print-design').addEventListener('click', function () { window.print(); });
};
