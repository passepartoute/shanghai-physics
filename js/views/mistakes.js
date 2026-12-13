/* =========================================================
   视图：错题集（#/mistakes）
   - 两个子标签：「易错点」（内置沪科版全学段高频错点 + 实验精编错点） / 「我记的」（上课时随手记）
   - 支持按知识领域筛选、手动新增一条错题、删除自定义错题、打印这一页
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.mistakes = function (root) {
  var ui = PHYS.ui;
  var esc = ui.esc;

  var activeTab = 'builtin'; // 'builtin' | 'mine'
  var activeDomain = 'all';

  // 汇总所有内置易错点：来自实验模块 + 来自 20 章 curriculum.js
  function collectBuiltins() {
    var list = [];
    // 1) 来自具体实验模块的精编错题
    PHYS.experiments.forEach(function (e) {
      var mod = e.module && PHYS.modules[e.module];
      if (mod && mod.pitfalls) {
        mod.pitfalls.forEach(function (p) {
          list.push({
            groupKey: 'exp-' + e.id,
            groupTitle: '#' + String(e.no).padStart(2, '0') + ' ' + e.full,
            groupSub: ui.chapterTag(e),
            designHref: '#/design/' + e.id,
            expHref: '#/exp/' + e.id,
            domain: e.domain,
            wrong: p.wrong,
            why: p.why
          });
        });
      }
    });
    // 2) 来自 20 章课程体系的高频易错点
    PHYS.chapters.forEach(function (c) {
      (c.pitfalls || []).forEach(function (text) {
        // 避免与已编入模块的光学错点重复
        if (c.id === 'c4' && text.indexOf('遮住凸透镜') >= 0) return;
        var parts = text.split(/[—–（(]/);
        list.push({
          groupKey: 'chap-' + c.id,
          groupTitle: c.grade + ' 第' + c.no + '章《' + c.title + '》',
          groupSub: PHYS.domains[c.domain].name + ' · 章节易错点',
          designHref: '#/map/' + c.id,
          expHref: '#/map/' + c.id,
          domain: c.domain,
          wrong: text,
          why: '对照本章核心概念与公式：' + (c.formulas.length ? c.formulas.join('；') : c.keyPoints[0])
        });
      });
    });
    return list;
  }

  var builtins = collectBuiltins();

  function render() {
    var notes = PHYS.store.notes();
    root.innerHTML =
      '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">易错概念诊断 · 随堂记录沉淀</div>' +
          '<h1 class="page-title">初中物理错题集</h1>' +
          '<p class="page-sub">上课时学生答错了，点实验页顶栏「老师工具 → 记一道错题」写一句，就会自动归档到这里，考前直接打印讲评。</p>' +
        '</div>' +
        '<div style="display:flex;gap:8px;" class="no-print">' +
          '<button class="btn primary" id="btn-add-note">+ 记一道错题</button>' +
          '<button class="btn" id="btn-print-mistakes">🖨️ 打印这一页</button>' +
        '</div>' +
      '</div>' +

      '<div class="lab-head no-print">' +
        '<div class="seg" id="mistake-tabs">' +
          '<button class="' + (activeTab === 'builtin' ? 'active' : '') + '" data-t="builtin">内置易错点 ' + builtins.length + '</button>' +
          '<button class="' + (activeTab === 'mine' ? 'active' : '') + '" data-t="mine">我记的 ' + notes.length + '</button>' +
        '</div>' +
        (activeTab === 'builtin' ? (
          '<div class="pill-row" id="m-domains">' +
            '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部</button>' +
            ['motion', 'sound', 'optics', 'mech', 'heat', 'elec', 'mag'].map(function (d) {
              return '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' + esc(PHYS.domains[d].name) + '</button>';
            }).join('') +
          '</div>'
        ) : '') +
      '</div>' +

      '<div id="mistake-content"></div>';

    var contentEl = root.querySelector('#mistake-content');

    if (activeTab === 'builtin') {
      var filtered = builtins.filter(function (b) { return activeDomain === 'all' || b.domain === activeDomain; });
      // 分组展示
      var groups = [], gMap = {};
      filtered.forEach(function (item) {
        if (!gMap[item.groupKey]) {
          gMap[item.groupKey] = { title: item.groupTitle, sub: item.groupSub, href: item.designHref, items: [] };
          groups.push(gMap[item.groupKey]);
        }
        gMap[item.groupKey].items.push(item);
      });

      contentEl.innerHTML = groups.map(function (g) {
        return '<section style="margin-bottom:22px;">' +
          '<div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px;">' +
            '<h3 style="margin:0;font-size:16px;">' + esc(g.title) + ' <small class="muted" style="font-weight:500;">' + esc(g.sub) + '</small></h3>' +
            '<a class="no-print" style="font-size:13px;" href="' + g.href + '">对应章节/教案 →</a>' +
          '</div>' +
          '<div class="mistake-grid">' +
            g.items.map(function (m) {
              return '<div class="card mistake">' +
                '<div class="wrong">✗ 学生常说：' + esc(m.wrong) + '</div>' +
                '<div class="why"><b>错在哪：</b>' + esc(m.why) + '</div>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</section>';
      }).join('') || '<div class="card card-pad muted">该领域暂无易错点。</div>';
    } else {
      if (!notes.length) {
        contentEl.innerHTML = '<div class="card card-pad" style="text-align:center;padding:42px;">' +
          '<p class="muted" style="margin:0 0 12px;">还没有自己记录的错题。上课时可随时在实验页右上角点「老师工具 → 记一道错题」，或点下方按钮立即添加。</p>' +
          '<button class="btn primary" id="btn-add-empty">+ 记第一道错题</button>' +
        '</div>';
        contentEl.querySelector('#btn-add-empty').addEventListener('click', openAddModal);
      } else {
        contentEl.innerHTML = '<div class="mistake-grid">' +
          notes.map(function (n) {
            var e = PHYS.expById(n.exp);
            return '<div class="card mistake">' +
              '<div class="wrong" style="color:var(--text);">📝 ' + esc(n.text) + '</div>' +
              '<div class="meta">' +
                '<span>' + (e ? '<a href="#/exp/' + e.id + '">' + e.icon + ' ' + esc(e.title) + '</a>' : '通用错题') + ' · ' + esc(n.time) + '</span>' +
                '<button class="btn small no-print" data-del="' + n.id + '">删除</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>';

        contentEl.querySelectorAll('[data-del]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PHYS.store.removeNote(+btn.dataset.del);
            ui.toast('已删除');
            render();
          });
        });
      }
    }

    root.querySelectorAll('#mistake-tabs button').forEach(function (btn) {
      btn.addEventListener('click', function () { activeTab = btn.dataset.t; render(); });
    });
    root.querySelectorAll('#m-domains .chip').forEach(function (btn) {
      btn.addEventListener('click', function () { activeDomain = btn.dataset.d; render(); });
    });
    root.querySelector('#btn-add-note').addEventListener('click', openAddModal);
    root.querySelector('#btn-print-mistakes').addEventListener('click', function () { window.print(); });
  }

  function openAddModal() {
    var options = '<option value="">通用（不绑定特定实验）</option>' +
      PHYS.experiments.map(function (e) {
        return '<option value="' + e.id + '">#' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</option>';
      }).join('');
    ui.modal({
      title: '📝 记一道错题',
      body:
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;">关联实验</label>' +
        '<select id="m-exp" style="width:100%;padding:9px;border-radius:9px;border:1px solid var(--border);margin-bottom:10px;font:inherit;">' + options + '</select>' +
        '<label style="display:block;font-size:13px;color:var(--muted);margin-bottom:4px;">学生错法与讲评要点</label>' +
        '<textarea id="m-txt" placeholder="写下学生答错的原话或需要二次强调的坑..."></textarea>',
      okText: '保存',
      onOk: function (mask) {
        var txt = mask.querySelector('#m-txt').value.trim();
        if (!txt) { ui.toast('请先填写错题内容'); return false; }
        PHYS.store.addNote(mask.querySelector('#m-exp').value, txt);
        activeTab = 'mine';
        ui.toast('已记入错题集');
        render();
      }
    });
  }

  render();
};
