/* 言語を決める。英語を選んだ人にだけ英語の文章（en.js）を読み込む。何も選んでいなければ日本語 */
(function () {
  var q = /[?&]lang=(en|ja)\b/.exec(location.search), l = q && q[1];
  try { if (l) localStorage.setItem('stratecta_lang', l); else l = localStorage.getItem('stratecta_lang'); } catch (e) {}
  if (l !== 'en') return;
  var root = document.documentElement;
  root.lang = 'en'; root.classList.add('lang-wait');
  setTimeout(function () { root.classList.remove('lang-wait'); }, 3000); // 万一のときも画面を隠したままにしない
  document.write('<script src="assets/en.js?v=20261229g"><\/script>');

  function key(s) { return s.replace(/<wbr>/g, '').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return s.replace(/&/g, '&amp;'); }
  var ATTR = ['alt', 'aria-label', 'data-label'];
  // 文のまとまりごとに、en.js にある英語へ替える。無い文は日本語のまま残す
  window.applyEn = function (el) {
    var D = window.EN_TEXT, M = window.EN_MAIL; if (!D) return;
    [].slice.call(el.querySelectorAll('wbr')).forEach(function (w) { if (!w.closest('.item')) w.remove(); }); el.normalize(); // 日本語の改行の印を外す
    var ti = esc(key(document.title)); if (el === document.body && D[ti]) document.title = D[ti].replace(/&amp;/g, '&');
    (function walk(e) {
      if (/^(SCRIPT|STYLE)$/.test(e.tagName) || e.classList.contains('lang')) return;
      ATTR.forEach(function (a) { var v = e.getAttribute(a); if (v && D[key(v)]) e.setAttribute(a, D[key(v)]); });
      var h = e.getAttribute('href') || '', m = /^mailto:[^?]+\?subject=([^&]+)/.exec(h);
      if (m && M[decodeURIComponent(m[1])]) { var t = M[decodeURIComponent(m[1])]; e.setAttribute('href', 'mailto:info@stratecta-inc.com?subject=' + encodeURIComponent(t[0]) + '&body=' + encodeURIComponent(t[1].join('\r\n') + '\r\n')); }
      var k = key(e.innerHTML);
      if (Object.prototype.hasOwnProperty.call(D, k)) { e.innerHTML = D[k]; return; }
      [].slice.call(e.childNodes).forEach(function (n) {
        if (n.nodeType === 1) walk(n);
        else if (n.nodeType === 3) { var x = esc(key(n.data)); if (x && D[x]) n.data = n.data.replace(/^(\s*)[\s\S]*?(\s*)$/, function (_, a, b) { return a + D[x].replace(/&amp;/g, '&') + b; }); }
      });
    })(el);
  };
})();
