/* 通用 UI 小工具 */
PHYS.ui = (function () {
  function h(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var toastTimer;
  function toast(msg) {
    var el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2200);
  }
  function modal(opts) {
    var root = document.getElementById('modal-root');
    var mask = h('<div class="modal-mask"><div class="modal">' +
      '<h3>' + esc(opts.title) + '</h3>' + (opts.body || '') +
      '<div class="actions"><button class="btn" data-act="cancel">取消</button>' +
      '<button class="btn primary" data-act="ok">' + esc(opts.okText || '确定') + '</button></div></div></div>');
    function close() { mask.remove(); }
    mask.addEventListener('click', function (e) {
      if (e.target === mask || e.target.dataset.act === 'cancel') close();
      if (e.target.dataset.act === 'ok') { if (!opts.onOk || opts.onOk(mask) !== false) close(); }
    });
    root.appendChild(mask);
    var first = mask.querySelector('textarea, input');
    if (first) first.focus();
    return mask;
  }
  function chapterTag(e) {
    var c = PHYS.chapterById(e.chapter);
    return '沪科版（五四制）' + (c.bookCoord || (c.grade + ' 第' + c.no + '章')) + ' · ' + c.title;
  }
  function updateProgress() {
    var n = PHYS.store.masteredCount(), total = PHYS.chapters.length;
    var fill = document.getElementById('nav-progress-fill');
    var txt = document.getElementById('nav-progress-text');
    if (fill) fill.style.width = (n / total * 100) + '%';
    if (txt) txt.textContent = n + ' / ' + total;
  }
  return { h: h, esc: esc, toast: toast, modal: modal, chapterTag: chapterTag, updateProgress: updateProgress };
})();
