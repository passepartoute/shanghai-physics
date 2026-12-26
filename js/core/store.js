/* 本地存储：掌握进度、我的错题笔记、排雷卡状态与收藏、备份导入导出（localStorage 离线可用） */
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

    getDesignEdit: function (exp, key) { return (state.designEdits[exp] || {})[key]; },
    setDesignEdit: function (exp, key, html) {
      (state.designEdits[exp] = state.designEdits[exp] || {})[key] = html;
      save();
    },
    clearDesignEdits: function (exp) { delete state.designEdits[exp]; save(); },

    exportJSON: function () {
      return JSON.stringify({
        version: 2,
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
        learnedLessons: incoming.learnedLessons || {}
      };
      normalize();
      save();
    }
  };
})();

PHYS.isReady = function (e) { return !!(e && e.module && PHYS.modules[e.module]); };
