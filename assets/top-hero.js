/* TOPの最初の画面の動き（約17秒、1回だけ）。悩みが浮かぶ → 3つの例が片づく → 見出しが1文字ずつ出て止まる
   見出しと説明はHTMLに文字で入っている。動きを減らす設定の人、低い画面、エラー時は、見出しをそのまま見せる */
(function () {
  'use strict';
  var sec = document.querySelector('.tophero');
  if (!sec || !window.requestAnimationFrame) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (sec.clientHeight > window.innerHeight || sec.clientHeight < 440) return; // 横向きのスマホなど

  var NAVY = [31, 56, 100], GREEN = [31, 107, 71], GRAY = [142, 152, 168];
  // 悩みの言葉（スマホは数を減らす）：文、左、高さ、大きさ、色、出る時刻
  var WORDS_SP = [
    ['何から始めれば。', 14, .125, 26, [74, 91, 124], -.2], ['資金、足りるかな。', 138, .225, 18, [154, 165, 182], .45],
    ['人が足りない。', 40, .465, 32, NAVY, 1], ['数字が見えない。', 100, .72, 24, [92, 107, 133], 1.5],
    ['AI、使えるのかな。', 16, .31, 18, [131, 144, 164], 2], ['後継ぎがいない。', 18, .83, 19, [154, 165, 182], 2.45]];
  var WORDS_PC = [
    ['何から始めれば。', 36, .175, 39, [74, 91, 124], -.2], ['後継ぎがいない。', 770, .285, 25, [154, 165, 182], .35],
    ['人が足りない。', 232, .5, 58, NAVY, .8], ['数字が見えない。', 36, .78, 39, [92, 107, 133], 1.2],
    ['資金、足りるかな。', 96, .325, 25, [131, 144, 164], 1.55], ['AI、使えるのかな。', 620, .15, 30, [111, 125, 148], 1.9],
    ['いつも同じ作業。', 762, .72, 24, [154, 165, 182], 2.25], ['相談相手がいない。', 610, .855, 31, [120, 134, 156], 2.55]];
  var CASES = [0, 2, 3], TAGS = ['起業', 'AI導入', '経営'];              // 例にする悩みと、右上の札
  var TODO = ['計画', '資金', '届出', '集客', '仕入れ', '採用'];           // 例1：先頭の3つに番号がつく
  var JOBS = [['日程調整', 1], ['商談', 0], ['議事録', 1], ['接客', 0], ['集計', 1], ['判断', 0], ['返信の下書き', 1]]; // 例2：1＝AIに任せる
  var VALUES = [320, 180, 410, 260, 350], MONTHS = ['8月', '9月', '10月', '11月', '12月'];  // 例3：見本の数
  var C0 = 3, CL = 3.2, EX = .7, END = C0 + CL * 3 + EX, HT = .085, ST = .04;             // 時間（秒）

  function clamp(x) { return Math.min(1, Math.max(0, x)); }
  function part(t, a, d) { return clamp((t - a) / d); }
  function out(x) { return 1 - Math.pow(1 - x, 4); }
  function inout(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function mix(a, b, x) { return a + (b - a) * x; }
  function rgb(a, b, x) { return 'rgb(' + a.map(function (v, i) { return Math.round(mix(v, b[i], x)); }).join(',') + ')'; }
  function op(e, v) { e.style.opacity = v; }
  function mv(e, v) { e.style.transform = v; }
  function caseLen(c) { return c === 2 ? CL + EX : CL; }

  var fin = sec.querySelector('.th-fin'), box = sec.querySelector('.th-in');
  var eyebrow = fin.querySelector('.eyebrow'), h1 = fin.querySelector('h1'), sub = fin.querySelector('.th-sub'), lead = fin.querySelector('.th-lead');
  var keepH1 = h1.innerHTML, keepSub = sub.innerHTML, stage = null, skip = null, ended = false, startW = window.innerWidth, startH = window.innerHeight;

  function split(el) {
    var list = [];
    if (el === h1) el.setAttribute('aria-label', el.textContent); // 読み上げは1文字ずつにしない
    [].slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      Array.from(n.textContent.trim()).forEach(function (ch) {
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
    sec.classList.remove('th-play'); sec.classList.add('th-done');
    if (focused) { h1.setAttribute('tabindex', '-1'); h1.focus({ preventScroll: true }); } // キーボードの位置を見出しへ移す
  }
  function onResize() {
    if (window.innerWidth !== startW || Math.abs(window.innerHeight - startH) > 150) finish();
  }

  function build() {
    var sp = window.innerWidth <= 900, w = box.clientWidth, H = box.clientHeight;
    var kx = sp ? w / 350 : w / 1080, k = sp ? Math.min(kx, H / 560) : Math.min(1, kx, H / 700), area = H - (sp ? 100 : 120);
    var Q = (sp ? WORDS_SP : WORDS_PC).map(function (q) { return [q[0], q[1] * kx, q[2], q[3] * k, q[4], q[5]]; });
    var cs = (sp ? 25 : 32) * k, cy = sp ? Math.min(42, H * .06) : 66 * k, vy = cy + cs * 1.12 + (sp ? 24 : 32) * k, vh = H - (sp ? 128 : 106 + 66 * k) - vy;

    stage = document.createElement('div'); stage.className = 'th-stage'; stage.setAttribute('aria-hidden', 'true');
    var words = Q.map(function (q, i) {
      var e = document.createElement('div'); e.className = 'th-word'; e.textContent = q[0]; e.style.fontSize = q[3] + 'px';
      if (CASES.indexOf(i) >= 0) { var ck = document.createElement('i'); ck.textContent = '✓'; e.appendChild(ck); }
      stage.appendChild(e); return e;
    });
    var tags = TAGS.map(function (x) {
      var e = document.createElement('div'), f = (sp ? 15 : 18) * k; e.className = 'th-tag'; e.textContent = x;
      e.style.fontSize = f + 'px'; e.style.padding = f * .42 + 'px ' + f * .8 + 'px'; e.style.top = cy + cs * .56 - f * .98 + 'px';
      stage.appendChild(e); return e;
    });

    function txt(cls, x, y, size, s, fill, mid) {
      return '<text class="' + cls + '" x="' + x + '" y="' + y + '" font-size="' + size + '" fill="' + fill + '"' + (mid ? ' text-anchor="middle"' : '') + ' dy="' + (mid === 2 || cls === 'job' ? '.36em' : 0) + '">' + s + '</text>';
    }
    function line(x1, x2, y, c, sw) { return '<line x1="' + x1 + '" x2="' + x2 + '" y1="' + y + '" y2="' + y + '" stroke="' + c + '" stroke-width="' + sw + '"/>'; }
    var g = '';
    // 選ばれた悩みにつく丸
    CASES.forEach(function (i) {
      var q = Q[i], n = q[0].length - .45, rx = q[3] * (n * .5 + (sp ? .42 : .6)), ry = q[3] * (sp ? 1.02 : .94), cx = q[1] + q[3] * n * .5, c0 = area * q[2] - vy;
      function R(a, b) { return (cx + a * rx).toFixed(1) + ' ' + (c0 + b * ry).toFixed(1) + ' '; }
      g += '<path class="ring" d="M' + R(-.98, .12) + 'C' + R(-1.02, -.6) + R(-.5, -1) + R(.05, -1) + 'C' + R(.62, -1) + R(1.02, -.55) + R(1, .02) + 'C' + R(.98, .6) + R(.45, 1) + R(-.08, .98) + 'C' + R(-.6, .96) + R(-1, .6) + R(-.97, -.1) +
        '" fill="none" stroke="#1F6B47" stroke-width="' + (sp ? 4 : 5) * Math.max(k, .8) + '" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>';
    });
    // 例1：ばらばらのやることが、順番に並ぶ
    var Z = sp ? [[.72, .42], [.24, .16], [.3, .68], [.76, .12], [.72, .86], [.14, .42]] : [[.62, .3], [.13, .2], [.4, .76], [.88, .16], [.84, .8], [.1, .8]];
    var bf = Math.min((sp ? 42 : 64) * k, vh * (sp ? .19 : .3)), sf = (sp ? 22 : 28) * k, cr = (sp ? 16 : 20) * k, ln = vh * (sp ? .7 : .68);
    function goal(i) {
      if (i < 3) return sp ? [50 * k + bf, vh * (.1 + i * .22)] : [w * (i * 2 + 1) / 6 + cr * .9, vh * .32];
      return [w * ((i - 3) * 2 + 1) / 6 + (sp ? 0 : cr * .9), vh * (sp ? .92 : .9)];
    }
    g += '<g class="s1"><g class="rest">' + line(0, w, ln, '#DDE2EA', 3) + txt('', 0, ln + (sp ? 26 : 42) * k, (sp ? 16 : 18) * k, 'そのあと', '#6B7484') + '</g>';
    [0, 1, 2].forEach(function (i) {
      var q = goal(i), x = sp ? cr : q[0] - bf - cr * 1.25;
      g += '<g class="num"><circle cx="' + x + '" cy="' + q[1] + '" r="' + cr + '" fill="#1F6B47"/>' + txt('', x, q[1], cr * 1.15, i + 1, '#fff', 2) + '</g>';
    });
    g += TODO.map(function (s, i) { return txt('todo', 0, 0, i < 3 ? bf : sf, s, i < 3 ? '#1F3864' : '#8390A4', 2); }).join('') + '</g>';
    // 例2：日々の仕事を、人とAIで分ける
    var c2 = w * (sp ? .47 : .5), hf = (sp ? 16 : 20) * k, ly = hf * 1.7, rh = (vh - ly) / 7, jf = Math.min(rh * .72, (sp ? 21 : 27) * k);
    g += '<g class="s2">' + txt('', 0, hf, hf, '人がやる', '#6B7484') + txt('', c2, hf, hf, 'AIに任せる', '#1F6B47') + line(0, c2 - (sp ? 16 : 60), ly, '#1F3864', 3) + line(c2, w, ly, '#1F6B47', 3) +
      JOBS.map(function (j, i) { return txt('job', 0, ly + rh * (i + .58), jf, j[0], '#1F3864'); }).join('') + '</g>';
    // 例3：ばらばらの数字が月ごとの数にまとまり、その下から棒が伸びる
    var bw = sp ? w * .115 : 84 * kx, ox = w * (sp ? .04 : .09), step = (w - ox * 2 - bw) / 4, mf = (sp ? 16 : 18) * k, full = vh - mf * 1.7, df = (sp ? 25 : 34) * k;
    var base = full - (full - df * 1.35) * .15, top = Math.max.apply(null, VALUES), bars = VALUES.map(function (v) { return v / top * (full - df * 1.35) * .7; }), dig = [], seed = 11;
    function rnd() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    VALUES.forEach(function (v, i) {
      String(v).split('').forEach(function (d, q) {
        dig.push({ i: i, q: q, d: d, x: w * (i + .5 + (q - 1) * .2 + (rnd() - .5) * .3) / 5, y: vh * ((q * 2 + i) % 3 + .5 + (i % 2 ? .16 : -.12) + (rnd() - .5) * .36) / 3, r: (rnd() - .5) * 46, s: (sp ? 1.25 : 1) + rnd() * .8 });
      });
    });
    g += '<g class="s3">' + VALUES.map(function (v, i) {
      var c = i === 4 ? '#1F6B47' : '#C6D0DF';
      return '<rect class="bar" x="' + (ox + i * step) + '" y="' + base + '" width="' + bw + '" height="0" rx="6" fill="' + c + '"/>' + txt('month', ox + i * step + bw / 2, base + mf * 1.6, mf, MONTHS[i], i === 4 ? '#1F6B47' : '#6B7484', 1);
    }).join('') + dig.map(function (d) { return txt('dig', 0, 0, df, d.d, '#8E98A8', 2); }).join('') + '</g>';

    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'th-vis'); svg.setAttribute('width', w); svg.setAttribute('height', vh); svg.style.top = vy + 'px'; svg.innerHTML = g;
    stage.appendChild(svg); box.insertBefore(stage, fin);
    function all(q) { return [].slice.call(svg.querySelectorAll(q)); }
    var ring = all('.ring'), s1 = all('.s1')[0], rest = all('.rest')[0], num = all('.num'), todo = all('.todo'), s2 = all('.s2')[0], job = all('.job'), s3 = all('.s3')[0], bar = all('.bar'), month = all('.month'), digit = all('.dig');
    var chH = split(h1), chS = split(sub), tH = END + .35, tS = tH + chH.length * HT + .25, tL = tS + chS.length * ST + .2;
    op(eyebrow, 0); op(lead, 0); sec.classList.remove('th-play');

    function draw(t) {
      var x, cloud = 1;
      [0, 1, 2].forEach(function (c) {
        x = t - C0 - c * CL;
        if (x >= .6) cloud = 1 - inout(part(x, .6, .35));
        if (c < 2 && x > CL - .15) cloud = inout(part(x, CL - .15, .35));
      });
      function drift(i) { return 3 * (1 - Math.exp(-Math.max(0, t - Q[i][5]) / 1.6)) * (2 + i % 3); }
      words.forEach(function (e, i) {
        var q = Q[i], z = q[3], a = inout(part(t, q[5], .9)), c = CASES.indexOf(i), o = a * cloud * mix(1, .3, inout(part(t, C0, .5)));
        var px = q[1], py = area * q[2] - z * .56 + (1 - a) * 18 - drift(i), s = mix(.95, 1, a), col = rgb(q[4], q[4], 0), blur = (1 - a) * 7, done = 0;
        if (c >= 0) {
          var r = t - C0 - c * CL, len = caseLen(c);
          if (r < len - .02) {
            var l = inout(part(r, -.15, .4)), m = inout(part(r, .6, .5));
            o = mix(o, 1, l) * (1 - inout(part(r, len - .27, .24))); px = mix(px, 0, m); py = mix(py, cy, m); s = mix(s, cs / z, m); col = rgb(q[4], NAVY, l);
          } else { o = cloud * .75; col = rgb(GREEN, GREEN, 0); done = 1; }
          op(e.lastChild, done);
        }
        e.style.color = col; e.style.filter = blur > .05 ? 'blur(' + blur.toFixed(2) + 'px)' : 'none'; op(e, o);
        mv(e, 'translate(' + px + 'px,' + py + 'px) scale(' + s + ')');
      });
      CASES.forEach(function (i, c) {
        x = t - C0 - c * CL; var q = inout(part(x, 0, .5));
        ring[c].setAttribute('stroke-dashoffset', 100 * (1 - q)); op(ring[c], q > .001 ? 1 - inout(part(x, .6, .25)) : 0); mv(ring[c], 'translate(0px,' + -drift(i) + 'px)');
        op(tags[c], out(part(x, 1, .35)) * (1 - inout(part(x, caseLen(c) - .27, .24))));
      });
      x = t - C0; op(s1, 1 - inout(part(x, CL - .27, .24))); op(rest, out(part(x, 2.15, .4)));
      todo.forEach(function (e, i) {
        var v = out(part(x, .95 + i * .05, .35)), m = inout(part(x, 1.4 + i * .07, .6)), q = goal(i);
        op(e, v); mv(e, 'translate(' + mix(w * Z[i][0], q[0], m) + 'px,' + (mix(vh * Z[i][1], q[1], m) + (1 - v) * 20) + 'px) rotate(' + (i % 2 ? -7 : 6) * (1 - m) + 'deg)');
      });
      num.forEach(function (e, i) { op(e, out(part(x, 1.95 + i * .12, .35))); });
      x = t - C0 - CL; op(s2, out(part(x, 1, .35)) * (1 - inout(part(x, CL - .27, .24))));
      var n = 0;
      job.forEach(function (e, i) { var v = JOBS[i][1] ? inout(part(x, 1.35 + n++ * .22, .45)) : 0; mv(e, 'translate(' + c2 * v + 'px,0px)'); e.setAttribute('fill', rgb(NAVY, GREEN, v)); });
      x = t - C0 - CL * 2; op(s3, out(part(x, .95, .35)) * (1 - inout(part(x, CL + EX - .27, .24))));
      var grow = VALUES.map(function (v, i) { return bars[i] * inout(part(x, 2.15 + i * .08, .7)); });
      digit.forEach(function (e, j) {
        var d = dig[j], v = inout(part(x, 1.3 + d.i * .05 + d.q * .04, .65));
        mv(e, 'translate(' + mix(d.x, ox + d.i * step + bw / 2 + (d.q - 1) * df * .6, v) + 'px,' + mix(d.y, base - df * .62 - grow[d.i], v) + 'px) rotate(' + d.r * (1 - v) + 'deg) scale(' + mix(d.s, 1, v) + ')');
        e.setAttribute('fill', rgb(GRAY, d.i === 4 ? GREEN : NAVY, v));
      });
      bar.forEach(function (e, i) { e.setAttribute('y', base - grow[i]); e.setAttribute('height', grow[i]); });
      month.forEach(function (e, i) { op(e, out(part(x, 1.75 + i * .05, .3))); });
      op(eyebrow, out(part(t, END + .05, .4)));
      chH.forEach(function (e, i) { op(e, part(t, tH + i * HT, .1)); });
      chS.forEach(function (e, i) { op(e, part(t, tS + i * ST, .08)); });
      op(lead, out(part(t, tL, .5)));
    }

    // スキップ：押すとすぐ最後の見出しになる。終わると消える
    skip = document.createElement('button'); skip.type = 'button'; skip.className = 'th-skip'; skip.textContent = 'スキップ';
    skip.setAttribute('aria-label', 'スキップ（動きを飛ばして見出しを表示）');
    skip.addEventListener('click', finish); box.appendChild(skip);

    // 画面に出ているあいだだけ時間を進める
    var t = 0, last = null;
    draw(0);
    function frame(now) {
      if (ended) return;
      if (last !== null && window.pageYOffset < sec.offsetTop + H) t += Math.min(.1, Math.max(0, (now - last) / 1000));
      last = now;
      try { draw(t); } catch (e) { finish(); return; }
      if (t > tL + .6) finish(); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  // 文字の書体が届いてから始める（1.5秒待っても届かなければ始める）
  sec.classList.add('th-play');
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
