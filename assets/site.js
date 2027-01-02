/* STRATECTA corporate site — 改修案 v1 */
(function(){
  // ---- 日本語と英語の切り替え（英語の文章は assets/en.js） ----
  var EN = document.documentElement.lang === 'en';
  if (window.applyEn) window.applyEn(document.body);
  document.documentElement.classList.remove('lang-wait');
  document.querySelectorAll('.lang').forEach(function(box){
    box.hidden = false;
    box.querySelectorAll('button').forEach(function(b){
      var on = b.dataset.lang === (EN ? 'en' : 'ja');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.addEventListener('click', function(){
        if (on) return;
        // いま見ている欄を覚えて、切り替えたあとも同じ欄に戻す
        var here = null, top = 0;
        document.querySelectorAll('main [id]').forEach(function(e){ var r = e.getBoundingClientRect(); if (r.height && r.top <= 120 && r.bottom > 80) { here = e.id; top = r.top > 0 ? r.top : r.top / r.height; } });
        try { localStorage.setItem('stratecta_lang', b.dataset.lang); sessionStorage.setItem('stratecta_at', window.scrollY > 40 && here ? here + '|' + top : ''); } catch (e) {}
        var u = new URL(location.href); u.hash = '';
        if (b.dataset.lang === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang');
        if (u.href === location.href) location.reload(); else location.replace(u.href);
      });
    });
  });
  try {
    var at = sessionStorage.getItem('stratecta_at'); sessionStorage.removeItem('stratecta_at');
    if (at) window.addEventListener('load', function(){
      var p = at.split('|'), e = document.getElementById(p[0]);
      if (!e) return;
      var r = e.getBoundingClientRect(), o = +p[1]; // 欄の中ほどを見ていたときは、同じ割合の位置へ
      window.scrollTo({top: r.top + window.scrollY - (o > 0 ? o : o * r.height), behavior: 'instant'});
    });
  } catch (e) {}
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia('(hover: none)').matches;


  // ---- Google Analytics 4 (only when <meta name="ga-id"> has an ID) ----
  (function(){
    var m = document.querySelector('meta[name="ga-id"]');
    var id = m && m.content.trim();
    if (!id || !/^G-[A-Z0-9]+$/.test(id)) return;          // empty or invalid: send nothing
    // 本物のサイトの住所で開かれたときだけ計測する（手元の確認・検査の閲覧を数えない）
    if (location.hostname !== 'stratecta-inc.com') return;
    // 当社の端末を計測から外す：?ga=off を一度開くとその端末では送らない（?ga=on で戻す）
    try {
      var q = location.search;
      if (/[?&]ga=off(&|$)/.test(q)) localStorage.setItem('stratecta_ga_optout', '1');
      if (/[?&]ga=on(&|$)/.test(q)) localStorage.removeItem('stratecta_ga_optout');
      if (localStorage.getItem('stratecta_ga_optout') === '1') return;
    } catch (e) {}
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', id);
    // which contact button was pressed (the email itself cannot be tracked)
    document.addEventListener('click', function(e){
      var a = e.target.closest && e.target.closest('a'); if (!a) return;
      var h = a.getAttribute('href') || '';
      var where = (a.closest('section') || {}).id || 'other';
      if (h.indexOf('mailto:') === 0) {
        var subj = ''; try { subj = decodeURIComponent((h.split('subject=')[1] || '').split('&')[0]); } catch(_) {}
        gtag('event', 'contact_email', { topic: subj || 'general', section: where, page: location.pathname });
      } else if (h.indexOf('tel:') === 0) {
        gtag('event', 'contact_tel', { section: where, page: location.pathname });
      } else if (/^https?:/.test(h) && a.host !== location.host) {
        gtag('event', 'outbound_click', { link_url: h, section: where });
      }
    }, true);
  })();



  // header shadow + mobile menu
  var hd = document.querySelector('.hd');
  window.addEventListener('scroll', function(){ if(hd) hd.classList.toggle('scrolled', window.scrollY > 8); }, {passive:true});
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function(){
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav a').forEach(function(a){
      a.addEventListener('click', function(){ document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded','false'); });
    });
  }

  // 代表メッセージ：続きは閉じておき、ボタンは文章の最後に置く（開くとスマホの4行の省略も外す）
  var ceo = document.querySelector('.ceo'), ceoMore = document.getElementById('ceo-more'), ceoBtn = document.querySelector('.ceo-toggle');
  if (ceo && ceoMore && ceoBtn) {
    ceo.classList.add('has-more'); ceoMore.hidden = true; ceoBtn.hidden = false;
    ceoBtn.addEventListener('click', function(){
      var open = ceoMore.hidden;
      ceoMore.hidden = !open; ceo.classList.toggle('open', open);
      ceoBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      ceoBtn.textContent = open ? (EN ? 'Close' : '閉じる') : (EN ? 'Read more' : '続きを読む');
    });
  }
  // 現在の主な活動：横にスクロールする幅のときだけ、キーボードで選んで左右キーで動かせるようにする
  var pg = document.querySelector('.pgrid');
  if (pg) {
    var pgKey = function(){
      if (pg.scrollWidth > pg.clientWidth + 1) { pg.tabIndex = 0; pg.setAttribute('role', 'region'); pg.setAttribute('aria-label', EN ? 'Current projects' : '現在の主な活動'); }
      else { pg.removeAttribute('tabindex'); pg.removeAttribute('role'); pg.removeAttribute('aria-label'); }
    };
    pgKey(); window.addEventListener('resize', pgKey);
  }

  // hero headline: one character at a time (kept from the current site)
  var h1 = document.querySelector('.hero h1[data-split]');
  if (h1 && !reduce) {
    var t = h1.textContent; h1.textContent = '';
    h1.setAttribute('aria-label', t);
    Array.from(t).forEach(function(c, i){
      var s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
      s.setAttribute('aria-hidden','true');
      s.style.animationDelay = (0.25 + i * 0.07) + 's'; h1.appendChild(s);
    });
  }

  // steps: play the sequence when they come into view
  var steps = document.querySelectorAll('.steps');
  if ('IntersectionObserver' in window && !reduce) {
    var sio = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('play'); sio.unobserve(e.target); } }); }, {threshold:.4});
    steps.forEach(function(el){ sio.observe(el); });
  } else { steps.forEach(function(el){ el.classList.add('play'); }); }



  // ---- flow stage (video.html): rolling number + one clip per step ----
  document.querySelectorAll('.flow-sec').forEach(function(sec){
    var fl = sec.querySelector('[data-flow]'), stage = sec.querySelector('.flow-stage'); if (!fl || !stage) return;
    var digits = stage.querySelector('.st-digits'), clips = stage.querySelectorAll('.st-v'), name = stage.querySelector('.st-name'), bar = stage.querySelector('.st-bar i');
    var names = Array.prototype.map.call(fl.querySelectorAll('.fs b'), function(b){ return b.textContent; });
    var screen = stage.querySelector('.st-screen');
    function show(i){
      var h = digits.firstElementChild ? digits.firstElementChild.getBoundingClientRect().height : 0;
      digits.style.transform = 'translateY(' + (-i * h) + 'px)';
      clips.forEach(function(v, k){
        if (k === i) {
          if (!v.src && v.dataset.src) { v.src = v.dataset.src; }
          v.classList.add('on'); try { v.currentTime = 0; } catch(_) {}
          if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
          if (screen && v.poster) screen.style.backgroundImage = 'url("' + v.poster + '")';
        } else { v.classList.remove('on'); v.pause(); }
      });
      if (name) { name.classList.add('swap'); setTimeout(function(){ name.textContent = names[i] || ''; name.classList.remove('swap'); }, 220); }
      if (bar && !reduce) { bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); }
    }
    fl.addEventListener('flowstep', function(e){ show(e.detail.i); });
    window.addEventListener('resize', function(){ var on = fl.querySelector('.fs.on'); if (on) show(parseInt(on.getAttribute('data-i'), 10) || 0); });
  });

  // ---- flow (制作の流れ): auto-advance, click to jump ----
  document.querySelectorAll('[data-flow]').forEach(function(fl){
    var items = fl.querySelectorAll('.fs'), descs = fl.querySelectorAll('.flow-desc p'), fill = fl.querySelector('.flow-fill');
    var n = items.length, cur = -1, timer = null, hold = 0;
    function set(i){
      cur = i;
      items.forEach(function(li, k){ li.classList.toggle('done', k <= i); li.classList.toggle('on', k === i); });
      descs.forEach(function(p, k){ p.classList.toggle('on', k === i); });
      if (fill) fill.style.width = (n > 1 ? (i / (n - 1)) * 100 : 100) + '%';
      fl.dispatchEvent(new CustomEvent('flowstep', {detail:{i:i}}));
    }
    function tick(){ if (hold > 0) { hold--; return; } set((cur + 1) % n); }
    items.forEach(function(li, k){ li.querySelector('button').addEventListener('click', function(){ set(k); hold = 2; }); });
    if (reduce) { set(n - 1); return; }
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (e.isIntersecting) { if (!timer) { if (cur < 0) set(0); timer = setInterval(tick, fl.closest('.flow-sec') ? 5600 : 2200); } }
        else if (timer) { clearInterval(timer); timer = null; }
      });
    }, {threshold:.35});
    io.observe(fl);
  });

  // ---- strengths: count up numbers when shown ----
  document.querySelectorAll('.count[data-to]').forEach(function(el){
    var to = parseInt(el.getAttribute('data-to'), 10) || 0;
    if (reduce || !('IntersectionObserver' in window)) { el.textContent = to; return; }
    el.textContent = '0';
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return; io.disconnect();
        var t0 = null, dur = 1200;
        function step(t){ if (!t0) t0 = t; var r = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - r, 3))); if (r < 1) requestAnimationFrame(step); }
        requestAnimationFrame(step);
      });
    }, {threshold:.6});
    io.observe(el);
  });

  // ---- headings that type in when they come into view (CEO message) ----
  document.querySelectorAll('[data-split-view]').forEach(function(h){
    if (EN) { h.classList.add('play'); return; } // 英語は語の途中で折れるため、1文字ずつにしない
    var t = h.textContent; h.setAttribute('aria-label', t); h.textContent = '';
    Array.from(t).forEach(function(c, i){ var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; s.setAttribute('aria-hidden','true'); s.style.transitionDelay = (i * 0.055) + 's'; h.appendChild(s); });
    h.style.setProperty('--sweep', (Array.from(t).length * 0.055 + 0.2) + 's');
    if (reduce || !('IntersectionObserver' in window)) { h.classList.add('play'); return; }
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { h.classList.add('play'); io.disconnect(); } }); }, {threshold:.6});
    io.observe(h);
  });

  // reveal on scroll
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {threshold:.12});
    rv.forEach(function(el){ io.observe(el); });
  } else { rv.forEach(function(el){ el.classList.add('in'); }); }

  // videos: load only when near the viewport, play while visible, pause when not
  var vids = document.querySelectorAll('video[data-src]');
  // keep the poster visible behind each video so nothing flashes while it loads (Safari)
  vids.forEach(function(v){ var po = v.getAttribute('poster'), box = v.parentElement; if (po && box && !box.classList.contains('scr')) box.style.backgroundImage = 'url("' + po + '")'; });
  // 携帯の幅では、小さく書き出した動画（data-src-sp）があればそちらを使う
  var narrow = window.matchMedia('(max-width:600px)').matches;
  function load(v){ if(!v.src){ v.src = (narrow && v.dataset.srcSp) || v.dataset.src; v.load(); } }
  // 動きを減らす設定の人には自動で動かさず、中身のある動画だけ再生ボタンを出す
  if (reduce) { document.querySelectorAll('video[data-still-controls]').forEach(function(v){ v.controls = true; v.src = (narrow && v.dataset.srcSp) || v.dataset.src; }); return; } // keep posters only
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var v = e.target;
        if (e.isIntersecting) {
          load(v);
          // service cards on PC play on hover; everywhere else play when visible
          if (!(v.dataset.hover !== undefined && !touch)) { var p = v.play(); if (p && p.catch) p.catch(function(){}); }
        } else { v.pause(); }
      });
    }, {rootMargin:'200px 0px', threshold:.2});
    // 文字と最初の画像を先に出し、動画の読み込みはページが表示されてから始める
    var watch = function(){ vids.forEach(function(v){ vio.observe(v); }); };
    if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch);
  }
  if (!touch) {
    document.querySelectorAll('video[data-hover]').forEach(function(v){
      var card = v.closest('.card') || v;
      card.addEventListener('mouseenter', function(){ load(v); var p=v.play(); if(p&&p.catch)p.catch(function(){}); });
      card.addEventListener('mouseleave', function(){ v.pause(); });
    });
  }

  // TOC highlight (M&A page)
  var toc = document.querySelectorAll('.toc a[href^="#"]');
  if (toc.length && 'IntersectionObserver' in window) {
    var map = {}; toc.forEach(function(a){ map[a.getAttribute('href').slice(1)] = a; });
    var tio = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ toc.forEach(function(a){a.classList.remove('on');}); var a = map[e.target.id]; if(a) a.classList.add('on'); } });
    }, {rootMargin:'-20% 0px -70% 0px'});
    Object.keys(map).forEach(function(id){ var el = document.getElementById(id); if(el) tio.observe(el); });
  }
})();
