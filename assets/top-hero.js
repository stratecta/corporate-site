/* TOPの最初の画面の動き（約11秒、1回だけ）。悩みが浮かぶ → 3つに順番に丸がつく → 同じ大きさの3つの枠に移り、ばらばらの中身を見せてから整う → 見出しが1文字ずつ出て止まる
   見出しと説明はHTMLに文字で入っている。動きを減らす設定の人、低い画面、エラー時は、見出しをそのまま見せる */
(function () {
  'use strict';
  var sec = document.querySelector('.tophero'), EN = document.documentElement.lang === 'en';
  if (sec && window.applyEn) window.applyEn(sec); // 英語を選んだ人には、動かす前に英語へ替える
  if (!sec || !window.requestAnimationFrame) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (sec.clientHeight > window.innerHeight || sec.clientHeight < 440) return; // 横向きのスマホなど

  var NAVY = [31, 56, 100], GREEN = [31, 107, 71], GRAY = [142, 152, 168], SLATE = [84, 98, 124];
  // 悩みの言葉（スマホは数を減らす）：文、左、高さ、大きさ、色、出る時刻
  var WORDS_SP = [
    ['何から始めれば。', 12, .115, 26, [74, 91, 124], -.2], ['資金、足りるかな。', 178, .235, 18, [131, 144, 164], .45],
    ['人が足りない。', 62, .475, 32, NAVY, 1], ['数字が見えない。', 142, .735, 24, [92, 107, 133], 1.5],
    ['AI、使えるのかな。', 8, .345, 18, [120, 134, 156], 2], ['後継ぎがいない。', 14, .625, 19, [131, 144, 164], 2.45]];
  var WORDS_PC = [
    ['何から始めれば。', 40, .2, 39, [74, 91, 124], -.2], ['後継ぎがいない。', 850, .33, 25, [131, 144, 164], .35],
    ['人が足りない。', 336, .5, 58, NAVY, .8], ['数字が見えない。', 726, .745, 39, [92, 107, 133], 1.2],
    ['資金、足りるかな。', 20, .43, 25, [120, 134, 156], 1.55], ['AI、使えるのかな。', 640, .13, 30, [111, 125, 148], 1.9],
    ['いつも同じ作業。', 70, .68, 26, [120, 134, 156], 2.25], ['相談相手がいない。', 330, .87, 30, [120, 134, 156], 2.55]];
  var CASES = [0, 2, 3], TAGS = ['起業', 'AI導入', '経営'];              // 例にする悩みと、右上の札
  var TODO = ['計画', '資金', '届出'];                                   // 例1：順番がつく
  var JOBS = [['日程調整', 1], ['商談', 0], ['議事録', 1], ['判断', 0], ['集計', 1]]; // 例2：1＝AIに任せる（スマホは先頭の4つ）
  var VALUES = [320, 180, 410, 260, 350], MONTHS = ['8月', '9月', '10月', '11月', '12月'];  // 例3：見本の数
  var UI = ['人がやる', 'AIに任せる', 'スキップ', 'スキップ（動きを飛ばして見出しを表示）'];
  if (EN) {
    WORDS_SP = [
      ['Where do I start?', 12, .115, 25, [74, 91, 124], -.2], ['Enough funds?', 212, .235, 18, [131, 144, 164], .45],
      ['Not enough staff.', 42, .475, 31, NAVY, 1], ['Numbers unclear.', 138, .735, 24, [92, 107, 133], 1.5],
      ['Can we use AI?', 10, .345, 18, [120, 134, 156], 2], ['No successor.', 14, .625, 19, [131, 144, 164], 2.45]];
    WORDS_PC = [
      ['Where do I start?', 40, .2, 39, [74, 91, 124], -.2], ['No successor.', 880, .33, 25, [131, 144, 164], .35],
      ['Not enough staff.', 304, .5, 58, NAVY, .8], ['Numbers unclear.', 726, .745, 39, [92, 107, 133], 1.2],
      ['Enough funds?', 20, .43, 25, [120, 134, 156], 1.55], ['Can we use AI?', 660, .13, 30, [111, 125, 148], 1.9],
      ['The same tasks, every day.', 40, .68, 24, [120, 134, 156], 2.25], ['No one to ask.', 400, .87, 30, [120, 134, 156], 2.55]];
    TAGS = ['Start-up', 'AI', 'Management']; TODO = ['Plan', 'Funds', 'Filings'];
    JOBS = [['Scheduling', 1], ['Sales talks', 0], ['Minutes', 1], ['Decisions', 0], ['Reports', 1]];
    MONTHS = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec']; UI = ['People', 'AI', 'Skip', 'Skip the animation and show the headline'];
  }
  var C0 = 2.7, END = 8.6, HT = EN ? .026 : .055, ST = EN ? .011 : .02;                 // 時間（秒）：丸がつき始める、枠が消える、見出しと説明の1文字

  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function part(t, a, d) { return clamp((t - a) / d); }
  function out(x) { return 1 - Math.pow(1 - x, 4); }
  function inout(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, x) { return a + (b - a) * x; }
  function rgb3(a, b, x) { return a.map(function (v, i) { return mix(v, b[i], x); }); }
  function rgb(a, b, x) { return 'rgb(' + a.map(function (v, i) { return Math.round(mix(v, b[i], x)); }).join(',') + ')'; }
  function op(e, v) { e.style.opacity = v; }
  function mv(e, v) { e.style.transform = v; }
  var pen = null;
  // 文字の幅（大きさ1あたり）。日本語は字数、英語は実際に測る
  function wide(s) {
    if (!EN) return s.length;
    if (!pen) { pen = document.createElement('div'); pen.className = 'th-stage'; pen.innerHTML = '<span class="th-word" style="font-size:100px"></span>'; sec.appendChild(pen); }
    pen.firstChild.textContent = s;
    return pen.firstChild.offsetWidth / 100;
  }

  var fin = sec.querySelector('.th-fin'), box = sec.querySelector('.th-in');
  var eyebrow = fin.querySelector('.eyebrow'), h1 = fin.querySelector('h1'), sub = fin.querySelector('.th-sub'), lead = fin.querySelector('.th-lead');
  var keepH1 = h1.innerHTML, keepSub = sub.innerHTML, stage = null, skip = null, ended = false, startW = window.innerWidth, startH = window.innerHeight;

  function split(el) {
    var list = [];
    if (el === h1) el.setAttribute('aria-label', el.textContent); // 読み上げは1文字ずつにしない
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      Array.from(EN ? n.textContent.replace(/\s+/g, ' ') : n.textContent.trim()).forEach(function (ch) {
        var s = document.createElement('span'); s.textContent = ch; if (el === h1) s.setAttribute('aria-hidden', 'true'); s.style.opacity = 0;
        f.appendChild(s); list.push(s);
      });
      el.replaceChild(f, n);
    });
    return list;
  }

  // 終わり：動く部分を消し、もとの文字に戻す
  function finish() {
    if (ended) return;
    ended = true;
    window.removeEventListener('resize', onResize);
    var focused = skip && document.activeElement === skip;
    if (stage) stage.remove();
    if (skip) skip.remove();
    h1.innerHTML = keepH1; h1.removeAttribute('aria-label');
    sub.innerHTML = keepSub;
    eyebrow.style.opacity = lead.style.opacity = '';
    sec.classList.remove('th-play', 'th-run'); sec.classList.add('th-done');
    if (focused) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } // キーボードの位置を見出しへ移す
  }
  function onResize() {
    if (window.innerWidth !== startW || Math.abs(window.innerHeight - startH) > 150) finish();
  }

  function build() {
    var sp = window.innerWidth <= 900, w = box.clientWidth, H = box.clientHeight;
    var kx = sp ? w / 350 : w / 1080, k = sp ? Math.min(kx, H / 560) : Math.min(1, kx, H / 700), area = H - (sp ? 100 : 120);
    var Q = (sp ? WORDS_SP : WORDS_PC).map(function (q) { return [q[0], q[1] * kx, q[2], q[3] * k, q[4], q[5] * .7]; });
    // 3つの枠：PCは横に3列、スマホは縦に3段。どれも同じ大きさ
    var gap = (sp ? 12 : 26) * k, y0 = sp ? 14 * k : Math.max(20, H * .07), ah = H - y0 - (sp ? 132 : 128), pad = (sp ? 16 : 30) * k;
    var pw = sp ? w : (w - gap * 2) / 3, ph = sp ? (ah - gap * 2) / 3 : Math.min(ah, 440 * k + 40);
    if (!sp) y0 += (ah - ph) / 2;
    var tg = (sp ? 13 : 15) * Math.max(k, .85), ts = (sp ? 18 : 25) * k, head = sp ? pad * .8 + ts * 1.75 : pad + tg * 1.7 + ts * 2.5;
    var P = [0, 1, 2].map(function (c) { return { x: sp ? 0 : c * (pw + gap), y: sp ? y0 + c * (ph + gap) : y0 }; });
    var vw = pw - pad * 2, vh = ph - head - pad * (sp ? .7 : 1), tx = pad, ty = sp ? pad * .8 : pad + tg * 1.7 + ts * .15;

    stage = document.createElement('div'); stage.className = 'th-stage'; stage.setAttribute('aria-hidden', 'true');
    function el(cls, text, st) { var e = document.createElement('div'); e.className = cls; e.textContent = text; for (var a in st) e.style[a] = st[a]; stage.appendChild(e); return e; }
    var panels = P.map(function (p) { return el('th-panel', '', { left: p.x + 'px', top: p.y + 'px', width: pw + 'px', height: ph + 'px' }); });
    var tags = TAGS.map(function (x, c) {
      var e = el('th-tag', x, { fontSize: tg + 'px', top: P[c].y + (sp ? pad * .8 + ts * .1 : pad) + 'px' });
      if (sp) e.style.right = pad + 'px'; else { e.style.left = P[c].x + pad + 'px'; e.style.right = 'auto'; }
      return e;
    });

    function txt(cls, x, y, size, s, fill, mid) {
      return '<text class="' + cls + '" x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"' + (mid ? ' text-anchor="middle"' : '') + ' dy="' + (mid === 1 ? 0 : '.36em') + '">' + s + '</text>';
    }
    function line(x1, x2, y, c, sw) { return '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y + '" y2="' + y + '" stroke="' + c + '" stroke-width="' + sw + '"/>'; }
    function group(c, s) { return '<g class="case" transform="translate(' + (P[c].x + pad) + ' ' + (P[c].y + head) + ')">' + s + '</g>'; }
    var g = '';
    // 例1：ばらばらのやることに、順番がつく
    var bf = Math.min((sp ? 19 : 28) * k, vh * (sp ? .36 : .16)), cr = bf * (sp ? .64 : .72), rw = vh / 3;
    var Z = sp ? [[.62, .2], [.08, .75], [.38, .5]] : [[.45, .2], [.05, .55], [.5, .85]];
    function goal(i) { return sp ? [vw * i / 3 + cr * 2.45, vh * .5] : [cr * 2 + 18 * k, rw * (i + .5)]; }
    g += group(0, (sp ? '' : '<line class="rail" x1="' + cr + '" x2="' + cr + '" y1="' + rw * .5 + '" y2="' + rw * 2.5 + '" stroke="#1F6B47" stroke-opacity=".35" stroke-width="1.5"/>') + [0, 1, 2].map(function (i) {
      var q = goal(i), x = sp ? q[0] - cr * 1.45 : cr;
      return '<g class="num"><circle cx="' + x + '" cy="' + q[1] + '" r="' + cr + '" fill="#1F6B47"/>' + txt('', x, q[1], cr * 1.05, i + 1, '#fff', 2) + (sp || i === 2 ? '' : line(q[0], vw, rw * (i + 1), '#DDE2EA', 1)) + '</g>';
    }).join('') + TODO.map(function (s) { return txt('todo', 0, 0, bf, s, '#1F3864'); }).join(''));
    // 例2：日々の仕事を、人とAIで分ける
    var J = JOBS.slice(0, sp ? 4 : 5), cg = (sp ? 10 : 14) * k, cw = (vw - cg) / 2, c2 = cw + cg, hf = (sp ? 12 : 14) * Math.max(k, .9), ly = hf * (sp ? 1.5 : 1.9), rh = (vh - ly) / J.length;
    var slots = sp ? 2 : 3, sh = (vh - ly) / slots, ch = sh * (sp ? .84 : .78), jf = Math.min(ch * .62, (sp ? 15 : 19) * k, cw / (EN ? 6.2 : 5)), used = [0, 0];
    var JY = J.map(function (j) { return ly + sh * used[j[1]]++ + ch / 2; });
    g += group(1, txt('', 0, hf * .5, hf, UI[0], '#54627C') + txt('', c2, hf * .5, hf, UI[1], '#1F6B47') +
      J.map(function (j, i) { return '<g class="job"><rect x="0" y="' + -ch / 2 + '" width="' + cw + '" height="' + ch + '" rx="' + Math.min(8, ch * .28) + '" fill="' + (j[1] ? '#E3EFE8' : '#E9EDF4') + '" opacity="0"/>' + txt('', cw / 2, 0, jf, j[0], '#1F3864', 2) + '</g>'; }).join(''));
    // 例3：ばらばらの数字が月ごとの数にまとまり、その下から棒が伸びる
    var step = vw / 5, bw = step * (sp ? .4 : .44), mf = (sp ? 13 : 15) * Math.max(k, .9), df = (sp ? 15 : 20) * k, base = vh - mf * 1.45, dr = (sp ? 3 : 4) * Math.max(k, .8);
    var top = Math.max.apply(null, VALUES), bars = VALUES.map(function (v) { return v / top * (base - df * 1.3 - dr * 1.6) * (sp ? 1 : .8); }), lift = bars.map(function (b, i) { // 低い月の数字は polyline に重ならないように上げる
      return Math.max(dr * 1.6, (Math.max(bars[i - 1] || 0, bars[i + 1] || 0) - b) / step * df * 1.02);
    }), dig = [], seed = 11;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    VALUES.forEach(function (v, i) {
      String(v).split('').forEach(function (d, q) {
        dig.push({ i: i, q: q, d: d, x: vw * (i + .5 + (q - 1) * .24 + (rnd() - .5) * .3) / 5, y: vh * ((q * 2 + i) % 3 + .5 + (rnd() - .5) * .5) / 3, r: (rnd() - .5) * 46, s: 1.1 + rnd() * .6 });
      });
    });
    g += group(2, line(0, vw, base, '#C9D1DD', 1) + VALUES.map(function (v, i) {
      return '<rect class="bar" x="' + (step * (i + .5) - bw / 2) + '" y="' + base + '" width="' + bw + '" height="0" rx="' + Math.min(5, bw * .2) + '" fill="' + (i === 4 ? '#1F6B47' : '#B4C0D2') + '"/>' + txt('month', step * (i + .5), base + mf * 1.25, mf, MONTHS[i], i === 4 ? '#1F6B47' : '#6B7484', 1);
    }).join('') +
      // polyline（棒と同じ数を表す）
      '<polyline class="trend" points="' + VALUES.map(function (v, i) { return (step * (i + .5)).toFixed(1) + ',' + (base - bars[i]).toFixed(1); }).join(' ') + '" fill="none" stroke="#1F3864" stroke-width="' + dr * .62 + '" stroke-linejoin="round" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>' +
      VALUES.map(function (v, i) { return '<circle class="dot" cx="' + step * (i + .5) + '" cy="' + (base - bars[i]) + '" r="' + dr + '" fill="#fff" stroke="' + (i === 4 ? '#1F6B47' : '#1F3864') + '" stroke-width="' + dr * .62 + '" opacity="0"/>'; }).join('') + dig.map(function (d) { return txt('dig', 0, 0, df, d.d, '#8E98A8', 2); }).join(''));
    // 選ばれた悩みにつく丸
    CASES.forEach(function (i) {
      var q = Q[i], n = wide(q[0]) - (EN ? 0 : .45), rx = q[3] * (n * .5 + (sp ? .42 : .6)), ry = q[3] * (sp ? 1.02 : .94), cx = q[1] + q[3] * n * .5, c0 = area * q[2];
      function R(a, b) { return (cx + a * rx).toFixed(1) + ' ' + (c0 + b * ry).toFixed(1) + ' '; }
      g += '<path class="ring" d="M' + R(-.98, .12) + 'C' + R(-1.02, -.6) + R(-.5, -1) + R(.05, -1) + 'C' + R(.62, -1) + R(1.02, -.55) + R(1, .02) + 'C' + R(.98, .6) + R(.45, 1) + R(-.08, .98) + 'C' + R(-.6, .96) + R(-1, .6) + R(-.97, -.1) +
        '" fill="none" stroke="#C8202F" stroke-width="' + (sp ? 3.5 : 4.5) * Math.max(k, .8) + '" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>';
    });

    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    if (pen) pen.remove();
    svg.setAttribute('class', 'th-vis'); svg.setAttribute('width', w); svg.setAttribute('height', H); svg.style.top = 0; svg.innerHTML = g;
    stage.appendChild(svg);
    var words = Q.map(function (q, i) {
      var e = el('th-word', q[0], { fontSize: q[3] + 'px' });
      if (CASES.indexOf(i) >= 0) { var ck = document.createElement('i'); ck.textContent = '✓'; e.appendChild(ck); }
      return e;
    });
    box.insertBefore(stage, fin);
    function all(q) { return [].slice.call(svg.querySelectorAll(q)); }
    var ring = all('.ring'), cases = all('.case'), num = all('.num'), todo = all('.todo'), job = all('.job'), rail = svg.querySelector('.rail'), bar = all('.bar'), month = all('.month'), digit = all('.dig'), trend = svg.querySelector('.trend'), dot = all('.dot');
    var chH = split(h1), chS = split(sub), tH = END + .25, tS = tH + chH.length * HT + .1, tL = tS + chS.length * ST + .1;
    op(eyebrow, 0); op(lead, 0); sec.classList.remove('th-play');

    function draw(t) {
      var x = t - C0, gone = 1 - inout(part(t, END - .45, .45)), body = inout(part(x, 1.9, .5)) * gone;
      var y = 1.05 + (x - 2.8) / 1.3; // 枠の中身の時刻。ばらばらのまま少し見せてから、ゆっくり整える
      function drift(i) { return 3 * (1 - Math.exp(-Math.max(0, t - Q[i][5]) / 1.6)) * (2 + i % 3); }
      words.forEach(function (e, i) {
        var q = Q[i], z = q[3], a = inout(part(t, q[5], .6)), c = CASES.indexOf(i), o = a, px = q[1], py = area * q[2] - z * .56 + (1 - a) * 18 - drift(i), s = mix(.95, 1, a), blur = (1 - a) * 7, col = rgb(q[4], q[4], 0);
        if (c < 0) o *= 1 - inout(part(x, .75, .6));
        else {
          var m = inout(part(x, 1.25, .85)), ok = inout(part(x, 4.95, .3));
          o = mix(o, 1, inout(part(x, 0, .3))) * gone; px = mix(px, P[c].x + tx, m); py = mix(py, P[c].y + ty, m); s = mix(s, ts / z, m); col = rgb(q[4], NAVY, part(x, c * .25, .4));
          op(e.lastChild, ok);
        }
        e.style.color = col; e.style.filter = blur > .05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none'; op(e, o);
        mv(e, 'translate(' + px + 'px,' + py + 'px) scale(' + s + ')');
      });
      CASES.forEach(function (i, c) {
        var q = inout(part(x, c * .25, .5));
        ring[c].setAttribute('stroke-dashoffset', 100 * (1 - q)); op(ring[c], q > .001 ? 1 - inout(part(x, 1.2, .3)) : 0); mv(ring[c], 'translate(0px,' + -drift(i) + 'px)');
        op(panels[c], inout(part(x, 1.45, .6)) * gone); op(tags[c], body); op(cases[c], body);
      });
      todo.forEach(function (e, i) {
        var m = inout(part(y, 1.05 + i * .1, .6)), q = goal(i);
        mv(e, 'translate(' + mix(vw * Z[i][0], q[0], m) + 'px,' + mix(vh * Z[i][1], q[1], m) + 'px) rotate(' + (i % 2 ? -7 : 6) * (1 - m) + 'deg)');
      });
      num.forEach(function (e, i) { op(e, out(part(y, 1.6 + i * .12, .3))); });
      if (rail) op(rail, out(part(y, 1.7, .4)));
      var n = 0;
      job.forEach(function (e, i) {
        var a = J[i][1], v = inout(part(y, 1.05 + (a ? n++ : i) * .2, .5));
        mv(e, 'translate(' + (a ? c2 * v : 0) + 'px,' + mix(ly + rh * (i + .5), JY[i], v) + 'px)');
        op(e.firstChild, part(v, .45, .55)); e.lastChild.setAttribute('fill', rgb(NAVY, a ? GREEN : NAVY, v));
      });
      var grow = VALUES.map(function (v, i) { return bars[i] * inout(part(y, 1.65 + i * .06, .65)); });
      digit.forEach(function (e, j) {
        var d = dig[j], v = inout(part(y, 1 + d.i * .04 + d.q * .03, .55));
        mv(e, 'translate(' + mix(d.x, step * (d.i + .5) + (d.q - 1) * df * .6, v) + 'px,' + mix(d.y, base - df * .62 - lift[d.i] - grow[d.i], v) + 'px) rotate(' + d.r * (1 - v) + 'deg) scale(' + mix(d.s, 1, v) + ')');
        e.setAttribute('fill', rgb(GRAY, d.i === 4 ? GREEN : SLATE, v));
      });
      bar.forEach(function (e, i) { e.setAttribute('y', base - grow[i]); e.setAttribute('height', grow[i]); });
      var run = inout(part(y, 2.1, .6));
      trend.setAttribute('stroke-dashoffset', 100 * (1 - run)); op(trend, run > .001 ? 1 : 0);
      dot.forEach(function (e, i) { op(e, out(part(y, 2.1 + i * .13, .15))); });
      month.forEach(function (e, i) { op(e, out(part(y, 1.4 + i * .04, .3))); });
      op(eyebrow, out(part(t, END + .05, .3)));
      chH.forEach(function (e, i) { op(e, part(t, tH + i * HT, .1)); });
      chS.forEach(function (e, i) { op(e, part(t, tS + i * ST, .08)); });
      op(lead, out(part(t, tL, .4)));
    }

    // スキップ：押すとすぐ最後の見出しになる。終わると消える
    skip = document.createElement('button'); skip.type = 'button'; skip.className = 'th-skip'; skip.textContent = UI[2];
    skip.setAttribute('aria-label', UI[3]);
    skip.addEventListener('click', finish); box.appendChild(skip);

    // 画面に出ているあいだだけ時間を進める
    var t = 0, last = null;
    draw(0);
    function frame(now) {
      if (ended) return;
      if (last !== null && window.pageYOffset < sec.offsetTop + H) t += Math.min(.1, Math.max(0, (now - last) / 1000));
      last = now;
      try { draw(t); } catch (e) { finish(); return; }
      if (t > tL + .4) finish(); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // 文字の書体が届いてから始める（1.5秒待っても届かなければ始める）
  sec.classList.add('th-play', 'th-run');
  var begun = false;
  function begin() {
    if (begun || ended) return;
    begun = true;
    try { build(); } catch (e) { finish(); }
  }
  window.addEventListener('resize', onResize);
  if (document.fonts && document.fonts.load) {
    var chars = WORDS_PC.map(function (q) { return q[0]; }).join('') + TODO.join('') + JOBS.join('') + h1.textContent + '0123456789';
    document.fonts.load('700 40px "Noto Sans JP"', chars).then(begin, begin);
    setTimeout(begin, 1500);
  } else begin();
})();
