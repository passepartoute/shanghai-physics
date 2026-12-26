/* =========================================================
   视图：我的错题本 & 上海中考排雷翻卡（#/mistakes 或 #/mistakes/:domain）
   - 「中考高频排雷翻卡」：先看错例自己思考，点击翻开正确结论与解析；支持标记「已排雷」「☆ 关注」、按领域/状态筛选、一键全展
   - 「我记的错题」：学生自己记录做题或做实验时踩过的坑，支持随时增删
   - 顶部提供「💾 导出/恢复备份」与「🖨️ 打印复习单」（打印自动展开解析）
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.mistakes = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;

  var activeTab = (param === 'quiz') ? 'quiz' : 'builtin'; // 'quiz' | 'builtin' | 'mine'
  var activeDomain = (param && PHYS.domains[param]) ? param : 'all';
  var stateFilter = 'all';   // 'all' | 'todo' | 'starred'
  var revealed = {};         // { id: true }

  function collectBuiltins() {
    var list = [];
    // 1) 来自 20 章上海新教材体系的高频排雷卡
    PHYS.chapters.forEach(function (c) {
      (c.pitfalls || []).forEach(function (p, idx) {
        var wrong = typeof p === 'string' ? p : p.wrong;
        var truth = typeof p === 'string'
          ? ('对照核心规律：' + (c.formulas && c.formulas.length ? c.formulas[0] : c.keyPoints[0]))
          : p.truth;
        var why = typeof p === 'string' ? '' : (p.why || '');
        var exps = PHYS.expsOfChapter(c.id).filter(PHYS.isReady);
        list.push({
          id: 'chap-' + c.id + '-' + idx,
          domain: c.domain,
          source: c.bookCoord + ' · ' + (c.short || c.title),
          wrong: wrong,
          truth: truth,
          why: why,
          mapHref: '#/map/' + c.id,
          expHref: exps.length ? ('#/exp/' + exps[0].id) : '',
          expLabel: exps.length ? ('⚡ ' + exps[0].title) : ''
        });
      });
    });

    // 2) 来自 23 个 3D 实验模块的精编易错坑
    PHYS.experiments.forEach(function (e) {
      var mod = e.module && PHYS.modules[e.module];
      if (!mod || !mod.pitfalls) return;
      mod.pitfalls.forEach(function (p, idx) {
        list.push({
          id: 'exp-' + e.id + '-' + idx,
          domain: e.domain,
          source: '实验 #' + String(e.no).padStart(2, '0') + ' ' + e.title,
          wrong: p.wrong,
          truth: '',
          why: p.why,
          mapHref: '#/map/' + e.chapter,
          expHref: '#/exp/' + e.id,
          expLabel: '⚡ 去实验台验证'
        });
      });
    });
    return list;
  }

  var builtins = collectBuiltins();

  function openBackupModal() {
    ui.modal({
      title: '💾 学习进度与错题本备份 / 恢复',
      body:
        '<p class="muted" style="font-size:13px;margin:0 0 10px;line-height:1.6;">所有掌握进度、排雷状态和自记错题均保存在当前浏览器。换电脑或清理缓存前，可先导出 JSON 备份文件，之后随时粘贴或选择文件恢复。</p>' +
        '<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">' +
          '<button type="button" class="btn small primary" id="bk-download">⬇️ 下载 JSON 备份文件</button>' +
          '<label class="btn small" style="cursor:pointer;">⬆️ 从 JSON 文件恢复<input id="bk-file" type="file" accept=".json,application/json" style="display:none;" /></label>' +
        '</div>' +
        '<textarea id="bk-text" placeholder="或在此直接粘贴备份 JSON 文本后点“立即恢复”" style="font-family:monospace;font-size:12px;min-height:110px;"></textarea>',
      okText: '从文本框恢复',
      onOk: function (mask) {
        var txt = mask.querySelector('#bk-text').value.trim();
        if (!txt) { ui.toast('如需恢复，请先选择文件或粘贴 JSON 文本'); return false; }
        try {
          PHYS.store.importJSON(txt);
          ui.updateProgress();
          ui.toast('已成功恢复备份数据！');
          render();
        } catch (err) {
          ui.toast('备份格式有误：' + err.message);
          return false;
        }
      }
    });

    var modalEl = document.querySelector('#modal-root .modal:last-child');
    if (!modalEl) return;
    modalEl.querySelector('#bk-download').addEventListener('click', function () {
      var blob = new Blob([PHYS.store.exportJSON()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'shanghai-physics-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
      ui.toast('已导出学习进度与错题备份');
    });
    modalEl.querySelector('#bk-file').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        modalEl.querySelector('#bk-text').value = String(reader.result || '');
        ui.toast('已读取文件，点击“从文本框恢复”确认导入');
      };
      reader.readAsText(file, 'utf-8');
    });
  }

  function render() {
    var notes = PHYS.store.notes();
    var wrongMap = PHYS.store.wrongQuizMap();
    var wrongQuizItems = Object.keys(wrongMap).map(function (qid) {
      var q = PHYS.quizById && PHYS.quizById(qid);
      return q ? { q: q, meta: wrongMap[qid] } : null;
    }).filter(Boolean);
    var clearedCount = builtins.filter(function (b) { return PHYS.store.isClearedPitfall(b.id); }).length;
    var starredCount = builtins.filter(function (b) { return PHYS.store.isStarredPitfall(b.id); }).length;

    var filtered = builtins.filter(function (b) {
      if (activeDomain !== 'all' && b.domain !== activeDomain) return false;
      if (stateFilter === 'todo' && PHYS.store.isClearedPitfall(b.id)) return false;
      if (stateFilter === 'starred' && !PHYS.store.isStarredPitfall(b.id)) return false;
      return true;
    });

    var allShownRevealed = filtered.length > 0 && filtered.every(function (b) { return !!revealed[b.id]; });

    root.innerHTML =
      '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">主动回忆排雷 · 错题沉淀闭环</div>' +
          '<h1 class="page-title">我的错题本 & 上海中考排雷翻卡</h1>' +
          '<p class="page-sub">先看红色错误说法，在脑中想清楚「错在哪、正确该怎么说」，再点开翻卡核对！做实验或刷卷踩的坑也能随时记进「我记的错题」。</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<span class="pill ' + (wrongQuizItems.length ? 'red' : 'blue') + '">🎯 闯关待消错题 ' + wrongQuizItems.length + '</span>' +
            '<span class="pill teal">✅ 已排雷 ' + clearedCount + ' / ' + builtins.length + '</span>' +
            '<span class="pill orange">⭐ 重点关注 ' + starredCount + '</span>' +
            '<span class="pill blue">📝 我记的错题 ' + notes.length + '</span>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">' +
          '<button class="btn primary" id="btn-add-note">+ 记一道错题</button>' +
          '<button class="btn" id="btn-backup">💾 导出 / 恢复</button>' +
          '<button class="btn" id="btn-print-mistakes">🖨️ 打印复习单</button>' +
        '</div>' +
      '</div>' +

      '<div class="lab-head no-print">' +
        '<div class="seg" id="mistake-tabs">' +
          '<button class="' + (activeTab === 'quiz' ? 'active' : '') + '" data-t="quiz">🎯 闯关错题 (' + wrongQuizItems.length + ')</button>' +
          '<button class="' + (activeTab === 'builtin' ? 'active' : '') + '" data-t="builtin">💣 高频排雷翻卡 (' + builtins.length + ')</button>' +
          '<button class="' + (activeTab === 'mine' ? 'active' : '') + '" data-t="mine">📝 我记的错题 (' + notes.length + ')</button>' +
        '</div>' +
        (activeTab === 'builtin' ? (
          '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
            '<div class="seg" id="state-seg">' +
              '<button class="' + (stateFilter === 'all' ? 'active' : '') + '" data-s="all">全部</button>' +
              '<button class="' + (stateFilter === 'todo' ? 'active' : '') + '" data-s="todo">未排雷</button>' +
              '<button class="' + (stateFilter === 'starred' ? 'active' : '') + '" data-s="starred">⭐ 关注 (' + starredCount + ')</button>' +
            '</div>' +
            '<button class="btn small" id="btn-reveal-all">' + (allShownRevealed ? '🙈 全部翻回自测' : '👁️ 全部展开解析') + '</button>' +
          '</div>'
        ) : '') +
      '</div>' +

      (activeTab === 'builtin' ? (
        '<div class="pill-row no-print" id="m-domains" style="margin-bottom:14px;">' +
          '<button class="chip ' + (activeDomain === 'all' ? 'active' : '') + '" data-d="all">全部板块</button>' +
          Object.keys(PHYS.domains).map(function (d) {
            return '<button class="chip ' + (activeDomain === d ? 'active' : '') + '" data-d="' + d + '">' + esc(PHYS.domains[d].name) + '</button>';
          }).join('') +
        '</div>'
      ) : '') +

      '<div id="mistakes-body"></div>';

    var body = root.querySelector('#mistakes-body');

    if (activeTab === 'quiz') {
      if (!wrongQuizItems.length) {
        body.innerHTML =
          '<div class="card card-pad" style="text-align:center;padding:48px 20px;">' +
            '<div style="font-size:40px;margin-bottom:8px;">🎉</div>' +
            '<div style="font-weight:700;margin-bottom:6px;">太棒了！目前没有闯关待消错题</div>' +
            '<p class="muted" style="font-size:13.5px;margin:0 0 14px;">去「闯关练习」挑战 80 道上海中考高频母题，答错的题会自动收录在这里，重做答对即自动消错！</p>' +
            '<a class="btn primary" href="#/quiz">⚡ 去闯关练习挑战 →</a>' +
          '</div>';
      } else {
        var letters = ['A', 'B', 'C', 'D'];
        body.innerHTML =
          '<div class="callout blue no-print" style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
            '<span>💡 共有 <strong>' + wrongQuizItems.length + '</strong> 道闯关错题待消灭：点击右侧按钮直接进入「错题再练」，答对后自动移出错题本！</span>' +
            '<a class="btn small primary" style="background:var(--orange);border-color:var(--orange);" href="#/quiz/wrong">🔁 立刻重刷全部错题 →</a>' +
          '</div>' +
          '<div class="mistake-grid">' + wrongQuizItems.map(function (row) {
            var q = row.q, meta = row.meta;
            var chap = PHYS.chapterById(q.chapter);
            var chosenTxt = (meta.chosen >= 0 && q.options[meta.chosen]) ? (letters[meta.chosen] + '. ' + q.options[meta.chosen]) : '未记录';
            return '<article class="card mistake">' +
              '<div class="flip-top">' +
                '<span class="pill blue">' + esc(chap ? (chap.bookCoord + ' · ' + chap.short) : '综合') + '</span>' +
                '<button class="btn small no-print" data-rmq="' + q.id + '">✓ 手动移出</button>' +
              '</div>' +
              '<div style="font-size:14px;font-weight:700;line-height:1.6;margin-bottom:8px;">' + esc(q.q) + '</div>' +
              '<div style="font-size:12.5px;color:var(--red);margin-bottom:6px;">✗ 上次错选：' + esc(chosenTxt) + '</div>' +
              '<div class="why">' +
                '<div style="margin-bottom:4px;"><b>✓ 正确答案：</b>' + letters[q.ans] + '. ' + esc(q.options[q.ans]) + '</div>' +
                '<div><b>💡 解析：</b>' + esc(q.explain) + '</div>' +
              '</div>' +
              '<div class="meta">' +
                '<span>' + esc(meta.time || '') + '</span>' +
                '<span class="no-print" style="display:flex;gap:10px;">' +
                  (chap ? '<a href="#/map/' + chap.id + '">🗺️ 对应模块</a>' : '') +
                  (q.lesson ? '<a href="#/learn/' + q.lesson + '" style="color:var(--teal);font-weight:700;">📘 看概念课</a>' : '') +
                '</span>' +
              '</div>' +
            '</article>';
          }).join('') + '</div>';

        body.querySelectorAll('[data-rmq]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            PHYS.store.removeWrongQuiz(btn.dataset.rmq);
            ui.toast('已从待消错题中移出');
            render();
          });
        });
      }
    } else if (activeTab === 'builtin') {
      if (!filtered.length) {
        body.innerHTML = '<div class="card card-pad muted" style="text-align:center;padding:42px;">当前筛选条件下暂无排雷卡，换个板块或状态看看吧。</div>';
      } else {
        body.innerHTML = '<div class="mistake-grid">' + filtered.map(function (it) {
          var dom = PHYS.domains[it.domain];
          var isStar = PHYS.store.isStarredPitfall(it.id);
          var isClr = PHYS.store.isClearedPitfall(it.id);
          var isRev = !!revealed[it.id];
          return '<article class="card mistake flip-card ' + (isClr ? 'is-cleared' : '') + ' ' + (isRev ? 'is-open' : '') + '" data-pid="' + it.id + '">' +
            '<div class="flip-top">' +
              '<span class="pill" style="background:' + dom.hex + '18;color:' + dom.hex + ';">' + esc(it.source) + '</span>' +
              '<div style="display:flex;gap:4px;" class="no-print">' +
                '<button class="icon-btn ' + (isStar ? 'active-star' : '') + '" data-act="star" title="加入或取消重点关注">' + (isStar ? '⭐' : '☆') + '</button>' +
                '<button class="icon-btn ' + (isClr ? 'active-ok' : '') + '" data-act="clear" title="标记已排雷">' + (isClr ? '✅' : '○') + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="wrong">✗ 易错说法：' + esc(it.wrong) + '</div>' +
            '<div class="flip-prompt no-print" data-act="flip">' +
              '<span>🤔 先自己想清楚错在哪 → 点击翻看排雷解析</span>' +
            '</div>' +
            '<div class="why flip-answer">' +
              (it.truth ? '<div style="margin-bottom:4px;"><b>✓ 正确结论：</b>' + esc(it.truth) + '</div>' : '') +
              (it.why ? '<div><b>💡 排雷解析：</b>' + esc(it.why) + '</div>' : '') +
              '<div class="flip-actions no-print">' +
                '<button class="btn small ' + (isClr ? 'primary' : '') + '" data-act="clear">' + (isClr ? '✅ 已排雷' : '标记已排雷') + '</button>' +
                '<button class="btn small" data-act="flip">收起卡片</button>' +
              '</div>' +
            '</div>' +
            '<div class="meta">' +
              '<a href="' + it.mapHref + '">🗺️ 对应模块</a>' +
              (it.expHref ? '<a href="' + it.expHref + '" style="color:var(--teal);font-weight:700;">' + esc(it.expLabel) + ' →</a>' : '<span class="muted">概念辨析</span>') +
            '</div>' +
          '</article>';
        }).join('') + '</div>';

        body.addEventListener('click', function (e) {
          var actEl = e.target.closest('[data-act]');
          if (!actEl) return;
          var card = actEl.closest('[data-pid]');
          if (!card) return;
          var pid = card.dataset.pid;
          var act = actEl.dataset.act;
          if (act === 'flip') {
            revealed[pid] = !revealed[pid];
            card.classList.toggle('is-open', !!revealed[pid]);
          } else if (act === 'star') {
            var on = PHYS.store.toggleStarredPitfall(pid);
            ui.toast(on ? '已加入重点关注 ⭐' : '已取消关注');
            render();
          } else if (act === 'clear') {
            var ok = PHYS.store.toggleClearedPitfall(pid);
            ui.toast(ok ? '恭喜！已标记排雷 ✅' : '已恢复为未排雷');
            render();
          }
        });
      }
    } else {
      if (!notes.length) {
        body.innerHTML =
          '<div class="card card-pad" style="text-align:center;padding:48px 20px;">' +
            '<div style="font-size:38px;margin-bottom:8px;">📝</div>' +
            '<div style="font-weight:700;margin-bottom:6px;">还没有自己记录的错题</div>' +
            '<p class="muted" style="font-size:13.5px;margin:0 0 14px;">做实验或平时刷卷遇到卡壳，点右上角「+ 记一道错题」或实验页「学习工具 → 记一道错题」，考前一键打印复习！</p>' +
            '<button class="btn primary" id="btn-empty-add">+ 记第一道错题</button>' +
          '</div>';
        body.querySelector('#btn-empty-add').addEventListener('click', openAddModal);
      } else {
        body.innerHTML = '<div class="mistake-grid">' + notes.map(function (n) {
          var e = PHYS.expById(n.exp);
          var c = !e ? PHYS.chapterById(n.exp) : null;
          var label = e ? ('#' + String(e.no).padStart(2, '0') + ' ' + e.title) : (c ? c.bookCoord + ' ' + c.short : '综合错题');
          var href = e ? ('#/exp/' + e.id) : (c ? ('#/map/' + c.id) : '#/map');
          return '<article class="card mistake">' +
            '<div class="pill blue" style="margin-bottom:8px;">' + esc(label) + '</div>' +
            '<div style="font-size:14px;line-height:1.75;color:var(--text);white-space:pre-wrap;">' + esc(n.text) + '</div>' +
            '<div class="meta">' +
              '<span>' + esc(n.time) + '</span>' +
              '<span class="no-print" style="display:flex;gap:10px;">' +
                '<a href="' + href + '">回到对应内容 →</a>' +
                '<a href="javascript:void(0)" data-del="' + n.id + '" style="color:var(--red);">删除</a>' +
              '</span>' +
            '</div>' +
          '</article>';
        }).join('') + '</div>';

        body.querySelectorAll('[data-del]').forEach(function (a) {
          a.addEventListener('click', function () {
            PHYS.store.removeNote(Number(a.dataset.del));
            ui.toast('已删除这条错题记录');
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
    root.querySelectorAll('#state-seg button').forEach(function (btn) {
      btn.addEventListener('click', function () { stateFilter = btn.dataset.s; render(); });
    });
    var revBtn = root.querySelector('#btn-reveal-all');
    if (revBtn) {
      revBtn.addEventListener('click', function () {
        filtered.forEach(function (b) { revealed[b.id] = !allShownRevealed; });
        render();
      });
    }
    root.querySelector('#btn-add-note').addEventListener('click', openAddModal);
    root.querySelector('#btn-backup').addEventListener('click', openBackupModal);
    root.querySelector('#btn-print-mistakes').addEventListener('click', function () { window.print(); });
  }

  function openAddModal() {
    var expOpts = PHYS.experiments.map(function (e) {
      return '<option value="' + e.id + '">实验 #' + String(e.no).padStart(2, '0') + ' ' + esc(e.title) + '</option>';
    }).join('');
    var chapOpts = PHYS.chapters.map(function (c) {
      return '<option value="' + c.id + '">模块 ' + esc(c.bookCoord + ' ' + c.short) + '</option>';
    }).join('');

    ui.modal({
      title: '📝 记一道我的错题',
      body:
        '<label style="display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px;">关联实验或知识模块</label>' +
        '<select id="m-exp" style="width:100%;padding:8px;border:1px solid var(--border);border-radius:9px;margin-bottom:10px;font:inherit;">' +
          '<option value="">综合错题 / 不限模块</option>' +
          '<optgroup label="关联 3D 实验">' + expOpts + '</optgroup>' +
          '<optgroup label="关联知识模块">' + chapOpts + '</optgroup>' +
        '</select>' +
        '<textarea id="m-text" placeholder="写下题目卡点、自己当时的错因，以及正确思路……"></textarea>',
      okText: '保存到错题本',
      onOk: function (mask) {
        var txt = mask.querySelector('#m-text').value.trim();
        if (!txt) { ui.toast('请先填写错题内容'); return false; }
        PHYS.store.addNote(mask.querySelector('#m-exp').value, txt);
        activeTab = 'mine';
        ui.toast('已保存到「我的错题本」');
        render();
      }
    });
  }

  render();
};
