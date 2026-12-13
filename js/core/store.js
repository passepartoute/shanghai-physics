/* 本地存储：掌握进度、老师记的错题、改过的教案（都存在浏览器 localStorage，离线可用） */
PHYS.store = (function () {
  var KEY = 'phys-platform-v1';
  var state;
  try { state = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { state = {}; }
  state.mastered = state.mastered || {};
  state.notes = state.notes || [];          // [{id, exp, text, time}]
  state.designEdits = state.designEdits || {}; // {expId: {fieldKey: html}}

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 忽略 */ } }

  return {
    isMastered: function (cid) { return !!state.mastered[cid]; },
    toggleMastered: function (cid) { state.mastered[cid] = !state.mastered[cid]; save(); },
    resetMastered: function () { state.mastered = {}; save(); },
    masteredCount: function () { return Object.keys(state.mastered).filter(function (k) { return state.mastered[k]; }).length; },
    notes: function () { return state.notes.slice(); },
    addNote: function (exp, text) { state.notes.unshift({ id: Date.now(), exp: exp, text: text, time: new Date().toLocaleString('zh-CN') }); save(); },
    removeNote: function (id) { state.notes = state.notes.filter(function (n) { return n.id !== id; }); save(); },
    getDesignEdit: function (exp, key) { return (state.designEdits[exp] || {})[key]; },
    setDesignEdit: function (exp, key, html) { (state.designEdits[exp] = state.designEdits[exp] || {})[key] = html; save(); },
    clearDesignEdits: function (exp) { delete state.designEdits[exp]; save(); }
  };
})();

PHYS.isReady = function (e) { return !!(e && e.module && PHYS.modules[e.module]); };
