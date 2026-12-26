/* 本地存储：掌握进度、微课完成、闯关答题/错题回收、3D实验打卡、排雷卡、自记错题与 JSON 备份 */
PHYS.store = (function () {
  var KEY = 'phys-platform-v1';
  var state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }

  function normalize() {
    state.mastered = state.mastered || {};
    state.notes = Array.isArray(state.notes) ? state.notes : [];
    state.designEdits = state.designEdits || {};
    state.starredPitfalls = state.starredPitfalls || {};
    state.clearedPitfalls = state.clearedPitfalls || {};
    state.learnedLessons = state.learnedLessons || {};
    state.quizDone = state.quizDone || {};         // { qid: true } 已答对过
    state.quizWrong = state.quizWrong || {};       // { qid: { chosen, time } } 待消错题
    state.expChecks = state.expChecks || {};       // { expId: { c1:bool, c2:bool, c3:bool } }
  }
  normalize();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 忽略 */ }
  }

  return {
    isMastered: function (cid) { return !!state.mastered[cid]; },
    toggleMastered: function (cid) { state.mastered[cid] = !state.mastered[cid]; save(); },
    setMastered: function (cid, val) { state.mastered[cid] = !!val; save(); },
    resetMastered: function () { state.mastered = {}; save(); },
    masteredCount: function () {
      return Object.keys(state.mastered).filter(function (k) { return state.mastered[k]; }).length;
    },

    notes: function () { return state.notes.slice(); },
    addNote: function (exp, text) {
      state.notes.unshift({
        id: Date.now(),
        exp: exp,
        text: text,
        time: new Date().toLocaleString('zh-CN')
      });
      save();
    },
    removeNote: function (id) {
      state.notes = state.notes.filter(function (n) { return n.id !== id; });
      save();
    },

    isStarredPitfall: function (pid) { return !!state.starredPitfalls[pid]; },
    toggleStarredPitfall: function (pid) {
      if (state.starredPitfalls[pid]) delete state.starredPitfalls[pid];
      else state.starredPitfalls[pid] = true;
      save();
      return !!state.starredPitfalls[pid];
    },
    starredPitfallCount: function () { return Object.keys(state.starredPitfalls).length; },

    isClearedPitfall: function (pid) { return !!state.clearedPitfalls[pid]; },
    toggleClearedPitfall: function (pid) {
      if (state.clearedPitfalls[pid]) delete state.clearedPitfalls[pid];
      else state.clearedPitfalls[pid] = true;
      save();
      return !!state.clearedPitfalls[pid];
    },
    clearedPitfallCount: function () { return Object.keys(state.clearedPitfalls).length; },

    isLearned: function (slug) { return !!state.learnedLessons[slug]; },
    toggleLearned: function (slug) {
      if (state.learnedLessons[slug]) delete state.learnedLessons[slug];
      else state.learnedLessons[slug] = true;
      save();
      return !!state.learnedLessons[slug];
    },
    learnedCount: function () { return Object.keys(state.learnedLessons).length; },

    /* ---- 闯关练习与自动错题回收 ---- */
    recordQuizResult: function (qid, isCorrect, chosenIdx) {
      if (isCorrect) {
        state.quizDone[qid] = true;
        if (state.quizWrong[qid]) delete state.quizWrong[qid];
      } else {
        state.quizWrong[qid] = { chosen: chosenIdx, time: new Date().toLocaleString('zh-CN') };
      }
      save();
    },
    isQuizDone: function (qid) { return !!state.quizDone[qid]; },
    quizDoneCount: function () { return Object.keys(state.quizDone).length; },
    wrongQuizIds: function () { return Object.keys(state.quizWrong); },
    wrongQuizMap: function () { return Object.assign({}, state.quizWrong); },
    removeWrongQuiz: function (qid) { delete state.quizWrong[qid]; save(); },

    /* ---- 3D 实验探索打卡（0/3） ---- */
    getExpChecks: function (expId) {
      var cur = state.expChecks[expId] || {};
      return { c1: !!cur.c1, c2: !!cur.c2, c3: !!cur.c3 };
    },
    setExpCheck: function (expId, key, val) {
      var cur = state.expChecks[expId] = state.expChecks[expId] || {};
      var prevDone = !!(cur.c1 && cur.c2 && cur.c3);
      cur[key] = !!val;
      var nowDone = !!(cur.c1 && cur.c2 && cur.c3);
      save();
      return { prevDone: prevDone, nowDone: nowDone, count: (cur.c1 ? 1 : 0) + (cur.c2 ? 1 : 0) + (cur.c3 ? 1 : 0) };
    },
    isExpCompleted: function (expId) {
      var cur = state.expChecks[expId];
      return !!(cur && cur.c1 && cur.c2 && cur.c3);
    },
    completedExpCount: function () {
      return Object.keys(state.expChecks).filter(function (k) {
        var c = state.expChecks[k];
        return c && c.c1 && c.c2 && c.c3;
      }).length;
    },

    getDesignEdit: function (exp, key) { return (state.designEdits[exp] || {})[key]; },
    setDesignEdit: function (exp, key, html) {
      (state.designEdits[exp] = state.designEdits[exp] || {})[key] = html;
      save();
    },
    clearDesignEdits: function (exp) { delete state.designEdits[exp]; save(); },

    exportJSON: function () {
      return JSON.stringify({
        version: 3,
        exportedAt: new Date().toISOString(),
        data: state
      }, null, 2);
    },
    importJSON: function (text) {
      var parsed = JSON.parse(text);
      var incoming = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
      if (!incoming || typeof incoming !== 'object') throw new Error('无效的备份格式');
      state = {
        mastered: incoming.mastered || {},
        notes: Array.isArray(incoming.notes) ? incoming.notes : [],
        designEdits: incoming.designEdits || {},
        starredPitfalls: incoming.starredPitfalls || {},
        clearedPitfalls: incoming.clearedPitfalls || {},
        learnedLessons: incoming.learnedLessons || {},
        quizDone: incoming.quizDone || {},
        quizWrong: incoming.quizWrong || {},
        expChecks: incoming.expChecks || {}
      };
      normalize();
      save();
    }
  };
})();

PHYS.isReady = function (e) { return !!(e && e.module && PHYS.modules[e.module]); };
