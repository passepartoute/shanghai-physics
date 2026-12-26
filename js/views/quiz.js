/* =========================================================
   视图：闯关练习（#/quiz 及 #/quiz/:scope）
   支持路由：
     #/quiz              题库大厅（6 大专题 + 全学段模考 + 错题再练）
     #/quiz/theme-<id>   专题闯关
     #/quiz/chap-<cid>   按知识模块专项练
     #/quiz/exp-<eid>    按 3D 实验专项测
     #/quiz/lesson-<slg> 按概念建构课专项练
     #/quiz/mock         全学段随机 20 题中考模考
     #/quiz/wrong        错题再练（答对自动消错！）
   快捷键：1~4 / A~D 选答案，H 显隐思考脚手架，Enter 下一题
   ========================================================= */
PHYS.views = PHYS.views || {};

PHYS.views.quiz = function (root, param) {
  var ui = PHYS.ui;
  var esc = ui.esc;
  var bank = PHYS.quizBank || [];
  var scope = param ? decodeURIComponent(param) : '';

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  /* ===================== 1. 闯关题库大厅（#/quiz） ===================== */
  if (!scope) {
    var doneTotal = PHYS.store.quizDoneCount();
    var wrongIds = PHYS.store.wrongQuizIds().filter(function (id) { return !!PHYS.quizById(id); });

    root.innerHTML =
      '<div class="page-head" style="display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;">' +
        '<div>' +
          '<div class="eyebrow">主动回忆自测 · 思考脚手架 · 错题自动消错</div>' +
          '<h1 class="page-title">上海初中物理闯关练习（' + bank.length + ' 道高频母题）</h1>' +
          '<p class="page-sub">全覆盖 20 大模块与 23 个课标必做实验。卡壳可按 <code>H</code> 呼出「思考脚手架」；答错自动收录进 <a href="#/mistakes">我的错题本</a>，在「错题再练」中答对自动消错！</p>' +
          '<div class="pill-row" style="margin-top:10px;">' +
            '<span class="pill teal">✅ 已攻克 ' + doneTotal + ' / ' + bank.length + ' 题</span>' +
            '<span class="pill ' + (wrongIds.length ? 'red' : 'blue') + '">🔁 待消错题 ' + wrongIds.length + ' 题</span>' +
            '<span class="pill">⌨️ 支持快捷键 1~4 / A~D · H 提示 · Enter 下一题</span>' +
          '</div>' +
        '</div>' +
        '<button class="btn" id="quiz-open-tb" style="border-color:#fca5a5;background:#fff5f5;color:#b91c1c;">🧰 公式速查箱</button>' +
      '</div>' +

      '<div class="quiz-hero-grid">' +
        '<div class="card card-pad quiz-hero mock">' +
          '<div class="pill blue">🏆 综合模考</div>' +
          '<h3>全学段中考随机模考（20 题）</h3>' +
          '<p class="muted">从声、光、热、力、电、磁 6 大专题随机抽 20 道高频母题，模拟上海中考选择与实验核心考查节奏。</p>' +
          '<a class="btn primary" href="#/quiz/mock">⚡ 开始 20 题综合模考 →</a>' +
        '</div>' +
        '<div class="card card-pad quiz-hero wrong">' +
          '<div class="pill ' + (wrongIds.length ? 'red' : 'teal') + '">🔁 自动错题回收</div>' +
          '<h3>错题再练（当前待消 ' + wrongIds.length + ' 题）</h3>' +
          '<p class="muted">' +
            (wrongIds.length
              ? '自动汇总你之前做错的题目，重新做对后即刻从错题列表自动消除，考前清零最有效！'
              : '目前待消错题为 0！去下面 6 大专题或模考里挑战一下吧。') +
          '</p>' +
          '<a class="btn ' + (wrongIds.length ? 'primary' : '') + '" ' + (wrongIds.length ? 'style="background:var(--orange);border-color:var(--orange);"' : '') + ' href="#/quiz/wrong">' +
            (wrongIds.length ? '🔥 立刻消灭 ' + wrongIds.length + ' 道错题 →' : '查看错题再练') +
          '</a>' +
        '</div>' +
      '</div>' +

      '<h2 class="group-title">📚 按 6 大知识专题专项闯关 <small>每题配有思考脚手架与知识图谱溯源</small></h2>' +
      '<div class="quiz-theme-grid">' +
        PHYS.quizThemes.map(function (th) {
          var qs = bank.filter(function (q) { return q.theme === th.id; });
          var cleared = qs.filter(function (q) { return PHYS.store.isQuizDone(q.id); }).length;
          var pct = qs.length ? Math.round((cleared / qs.length) * 100) : 0;
          return '<article class="card card-pad quiz-theme-card">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
              '<span style="font-size:26px;">' + th.icon + '</span>' +
              '<span class="pill" style="background:' + th.color + '18;color:' + th.color + ';">' + cleared + ' / ' + qs.length + ' 已攻克</span>' +
            '</div>' +
            '<h3 style="margin:8px 0 4px;font-size:17px;">' + esc(th.name) + '</h3>' +
            '<p class="muted" style="font-size:13px;margin:0 0 12px;line-height:1.6;">' + esc(th.sub) + '</p>' +
            '<div class="progress-track" style="width:100%;height:6px;margin-bottom:12px;"><div class="progress-fill" style="width:' + pct + '%;background:' + th.color + ';"></div></div>' +
            '<a class="btn block" href="#/quiz/theme-' + th.id + '">开始本专题闯关（' + qs.length + ' 题）→</a>' +
          '</article>';
        }).join('') +
      '</div>';

    root.querySelector('#quiz-open-tb').addEventListener('click', function () { PHYS.toolbox.open('formulas'); });
    return;
  }

  /* ===================== 2. 解析题组（scoped quiz arena） ===================== */
  var title = '专项闯关练习';
  var subtitle = '';
  var list = [];
  var isWrongMode = false;

  if (scope === 'mock') {
    title = '🏆 全学段上海中考随机模考（20 题）';
    subtitle = '覆盖声、光、热、力、电、磁高频母题，答错自动归档错题本';
    list = shuffle(bank).slice(0, 20);
  } else if (scope === 'wrong') {
    isWrongMode = true;
    title = '🔁 错题再练（答对自动消错）';
    subtitle = '重新攻克曾答错的题目，答对后自动移出待消错题列表';
    list = PHYS.store.wrongQuizIds().map(PHYS.quizById).filter(Boolean);
  } else if (scope.indexOf('theme-') === 0) {
    var tid = scope.slice(6);
    var th = PHYS.quizThemes.find(function (t) { return t.id === tid; });
    title = th ? (th.icon + ' ' + th.name + ' · 专题闯关') : '专题闯关';
    subtitle = th ? th.sub : '';
    list = bank.filter(function (q) { return q.theme === tid; });
  } else if (scope.indexOf('chap-') === 0) {
    var cid = scope.slice(5);
    var chap = PHYS.chapterById(cid);
    title = chap ? ('🎯 ' + chap.bookCoord + ' · ' + chap.title + ' 专项真题') : '章节专项真题';
    subtitle = chap ? chap.summary : '';
    list = bank.filter(function (q) { return q.chapter === cid; });
    if (!list.length && chap) {
      // 若该章独立题较少，自动补充同领域题
      list = bank.filter(function (q) {
        var qc = PHYS.chapterById(q.chapter);
        return qc && qc.domain === chap.domain;
      }).slice(0, 6);
    }
  } else if (scope.indexOf('exp-') === 0) {
    var eid = scope.slice(4);
    var exp = PHYS.expById(eid);
    title = exp ? ('⚡ 实验 #' + String(exp.no).padStart(2, '0') + ' ' + exp.title + ' · 考点自测') : '实验考点自测';
    list = bank.filter(function (q) { return q.exp === eid; });
    if (exp && list.length < 3) {
      var extra = bank.filter(function (q) { return q.chapter === exp.chapter && q.exp !== eid; });
      list = list.concat(extra);
    }
  } else if (scope.indexOf('lesson-') === 0) {
    var slug = scope.slice(7);
    var les = (PHYS.lessons || []).find(function (l) { return l.slug === slug; });
    title = les ? ('📘 概念课 ' + les.no + ' · ' + les.short + ' 专项练') : '概念建构课专项练';
    list = bank.filter(function (q) { return q.lesson === slug; });
    if (les && list.length < 3) {
      var extra2 = bank.filter(function (q) { return q.chapter === les.chapter && q.lesson !== slug; });
      list = list.concat(extra2);
    }
  }

  if (!list.length) {
    root.innerHTML =
      '<div class="card card-pad" style="max-width:680px;margin:30px auto;text-align:center;padding:48px 24px;">' +
        '<div style="font-size:44px;margin-bottom:10px;">' + (isWrongMode ? '🎉' : '📚') + '</div>' +
        '<h2 style="margin:0 0 8px;">' + (isWrongMode ? '太棒了！当前待消错题已经全部清零！' : '当前范围内暂无匹配题目') + '</h2>' +
        '<p class="muted" style="margin:0 0 18px;">' + (isWrongMode ? '你已经消灭了所有历史错题，去挑战 20 题全学段综合模考吧。' : '返回题库大厅选择其他专题或模考继续练习。') + '</p>' +
        '<div class="pill-row" style="justify-content:center;">' +
          '<a class="btn primary" href="#/quiz">返回闯关大厅</a>' +
          '<a class="btn" href="#/quiz/mock">⚡ 挑战 20 题模考</a>' +
        '</div>' +
      '</div>';
    return;
  }

  var idx = 0;
  var answered = false;
  var chosen = -1;
  var showHint = false;
  var correctCount = 0;
  var wrongThisRound = [];

  function renderArena() {
    if (idx >= list.length) {
      var acc = Math.round((correctCount / list.length) * 100);
      var badge = acc >= 90 ? '🏆 物理大师级通关！' : (acc >= 70 ? '👏 基础扎实，再补齐几处细节就稳了！' : '💡 建议先看错题对应概念课，再重刷一遍！');
      root.innerHTML =
        '<div class="card card-pad quiz-summary">' +
          '<div class="pill ' + (acc >= 80 ? 'teal' : 'orange') + '" style="font-size:13px;">' + badge + '</div>' +
          '<h1 style="margin:12px 0 6px;font-size:32px;">本轮正确率 ' + acc + '%</h1>' +
          '<p class="muted" style="margin:0 0 18px;">共 ' + list.length + ' 题 · 答对 <strong style="color:var(--teal)">' + correctCount + '</strong> 题 · 答错 <strong style="color:var(--red)">' + wrongThisRound.length + '</strong> 题' +
            (wrongThisRound.length ? '（错题已自动归档至「我的错题本」）' : '') +
          '</p>' +
          '<div class="pill-row" style="justify-content:center;">' +
            (wrongThisRound.length ? '<a class="btn primary" style="background:var(--orange);border-color:var(--orange);" href="#/quiz/wrong">🔁 立刻重刷错题（' + PHYS.store.wrongQuizIds().length + '）→</a>' : '') +
            '<button class="btn primary" id="q-retry">↺ 再练一遍本组</button>' +
            '<a class="btn" href="#/quiz">返回闯关大厅</a>' +
            '<a class="btn" href="#/map">🗺️ 回知识全景图</a>' +
          '</div>' +
        '</div>';
      root.querySelector('#q-retry').addEventListener('click', function () {
        idx = 0; answered = false; chosen = -1; showHint = false; correctCount = 0; wrongThisRound = [];
        renderArena();
      });
      return;
    }

    var item = list[idx];
    var chap = PHYS.chapterById(item.chapter);
    var exp = item.exp ? PHYS.expById(item.exp) : null;
    var pct = Math.round(((idx + (answered ? 1 : 0)) / list.length) * 100);
    var letters = ['A', 'B', 'C', 'D'];

    root.innerHTML =
      '<div class="quiz-arena">' +
        '<div class="quiz-topbar">' +
          '<a class="btn small" href="#/quiz">← 题库大厅</a>' +
          '<div style="flex:1;min-width:180px;">' +
            '<div style="font-weight:800;font-size:15px;">' + esc(title) + '</div>' +
            (subtitle ? '<div class="muted" style="font-size:12px;">' + esc(subtitle) + '</div>' : '') +
          '</div>' +
          '<span class="pill blue">第 ' + (idx + 1) + ' / ' + list.length + ' 题</span>' +
          '<button class="btn small" id="qa-tb" style="border-color:#fca5a5;background:#fff5f5;color:#b91c1c;">🧰 速查箱</button>' +
        '</div>' +

        '<div class="progress-track" style="width:100%;height:7px;margin:10px 0 16px;"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +

        '<article class="card card-pad quiz-qcard">' +
          '<div class="pill-row" style="margin-bottom:10px;">' +
            (chap ? '<a class="pill blue" href="#/map/' + chap.id + '">📍 ' + esc(chap.bookCoord + ' · ' + chap.short) + '</a>' : '') +
            (exp ? '<a class="pill teal" href="#/exp/' + exp.id + '">⚡ 实验 #' + String(exp.no).padStart(2, '0') + ' ' + esc(exp.title) + '</a>' : '') +
            (isWrongMode ? '<span class="pill orange">🔁 错题消错模式</span>' : '') +
          '</div>' +

          '<div class="quiz-stem">' + esc(item.q) + '</div>' +

          '<div class="quiz-opts" id="qa-opts">' +
            item.options.map(function (opt, i) {
              var cls = 'quiz-opt';
              if (answered) {
                if (i === item.ans) cls += ' is-correct';
                else if (i === chosen) cls += ' is-wrong';
              }
              return '<button class="' + cls + '" data-i="' + i + '" ' + (answered ? 'disabled' : '') + '>' +
                '<span class="opt-key">' + letters[i] + '</span>' +
                '<span class="opt-txt">' + esc(opt) + '</span>' +
              '</button>';
            }).join('') +
          '</div>' +

          '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;flex-wrap:wrap;">' +
            '<button class="btn small" id="qa-hint">' + (showHint ? '🙈 隐藏思考脚手架 (H)' : '💡 思考脚手架 (H)') + '</button>' +
            (answered
              ? '<button class="btn primary" id="qa-next">' + (idx + 1 < list.length ? '下一题 (Enter) →' : '查看本轮结算 (Enter) →') + '</button>'
              : '<span class="muted" style="font-size:12px;">快捷键：按 1~4 或 A~D 直接作答</span>') +
          '</div>' +

          (showHint ? '<div class="callout" style="margin-top:12px;">💡 <strong>思考脚手架：</strong>' + esc(item.hint) + '</div>' : '') +

          (answered ? (
            '<div class="quiz-explain ' + (chosen === item.ans ? 'ok' : 'bad') + '">' +
              '<div style="font-weight:800;margin-bottom:5px;">' +
                (chosen === item.ans
                  ? ('✅ 回答正确！' + (isWrongMode ? '（已自动移出待消错题本 🎉）' : ''))
                  : ('✗ 回答有误（正确答案：' + letters[item.ans] + '），已自动收录进「我的错题本」')) +
              '</div>' +
              '<div>' + esc(item.explain) + '</div>' +
              '<div class="pill-row" style="margin-top:10px;">' +
                (chap ? '<a class="btn small" href="#/map/' + chap.id + '">🗺️ 去全景图溯源</a>' : '') +
                (item.lesson ? '<a class="btn small" style="border-color:var(--teal);color:var(--teal);" href="#/learn/' + item.lesson + '">📘 去概念课重推一遍</a>' : '') +
                (exp ? '<a class="btn small" style="border-color:var(--teal);color:var(--teal);" href="#/exp/' + exp.id + '">⚡ 去 3D 实验台验证</a>' : '') +
              '</div>' +
            '</div>'
          ) : '') +
        '</article>' +
      '</div>';

    root.querySelector('#qa-tb').addEventListener('click', function () { PHYS.toolbox.open('formulas'); });
    root.querySelector('#qa-hint').addEventListener('click', function () { showHint = !showHint; renderArena(); });

    if (!answered) {
      root.querySelector('#qa-opts').addEventListener('click', function (e) {
        var b = e.target.closest('[data-i]');
        if (!b) return;
        submitAnswer(parseInt(b.dataset.i, 10));
      });
    } else {
      root.querySelector('#qa-next').addEventListener('click', nextQuestion);
    }
  }

  function submitAnswer(i) {
    if (answered || idx >= list.length) return;
    var item = list[idx];
    answered = true;
    chosen = i;
    var ok = i === item.ans;
    if (ok) correctCount++;
    else wrongThisRound.push(item.id);
    PHYS.store.recordQuizResult(item.id, ok, i);
    renderArena();
  }

  function nextQuestion() {
    if (!answered) return;
    idx++;
    answered = false;
    chosen = -1;
    showHint = false;
    renderArena();
  }

  function onKey(e) {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (document.querySelector('#modal-root .modal-mask')) return;
    var k = e.key.toLowerCase();
    if (!answered) {
      if (k === '1' || k === 'a') submitAnswer(0);
      else if (k === '2' || k === 'b') submitAnswer(1);
      else if (k === '3' || k === 'c') submitAnswer(2);
      else if (k === '4' || k === 'd') submitAnswer(3);
      else if (k === 'h') { showHint = !showHint; renderArena(); }
    } else {
      if (k === 'enter') { e.preventDefault(); nextQuestion(); }
      else if (k === 'h') { showHint = !showHint; renderArena(); }
    }
  }

  document.addEventListener('keydown', onKey);
  renderArena();

  return function cleanup() {
    document.removeEventListener('keydown', onKey);
  };
};
