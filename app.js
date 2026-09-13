/* Alterna · Merhaba — интерактив без зависимостей */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const svgEl = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const rng = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return one;
    if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
    return many;
  };

  document.documentElement.classList.add('js');

  /* ---------- toast ---------- */
  const toastEl = $('.toast');
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('on'), 3200);
  }

  /* ---------- плющ ---------- */
  const VINES = {
    drape: { vb: [200, 360], d: 'M-12 -8C70 30 30 110 96 160S70 290 150 350' },
    side: { vb: [200, 360], d: 'M-10 -10C60 50 0 120 60 180S10 300 70 370' },
    corner: { vb: [200, 200], d: 'M-10 22C60 0 120 12 150 62S172 150 192 212' },
    arch: { vb: [200, 800], d: 'M-10 -10C120 60 40 220 110 330S30 560 90 700S60 780 40 820' }
  };
  $$('[data-vine]').forEach((host, idx) => {
    const cfg = VINES[host.dataset.vine];
    if (!cfg) return;
    const [W, H] = cfg.vb;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMinYMin meet' }, host);
    const path = svgEl('path', { d: cfg.d, fill: 'none', stroke: '#8B6E4A', 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .8 }, svg);
    const len = path.getTotalLength();
    const r = rng(idx * 97 + 13);
    let i = 0;
    for (let t = 8; t < len - 4; t += 22 + r() * 16) {
      const p = path.getPointAtLength(t);
      const q = path.getPointAtLength(Math.min(len, t + 1));
      const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const side = i % 2 ? 1 : -1;
      const size = (20 + r() * 30) * (1 - (t / len) * .3);
      const rot = ang + side * (55 + r() * 45) + 90;
      const g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${rot.toFixed(1)})` }, svg);
      const inner = svgEl('g', {}, g);
      if (!RM && i % 2 === 0) {
        inner.setAttribute('class', 'lf');
        inner.style.setProperty('--d', `${(-r() * 5).toFixed(2)}s`);
        inner.style.setProperty('--t', `${(4 + r() * 3).toFixed(2)}s`);
      }
      svgEl('path', { d: `M0 0V${-5}`, stroke: '#8B6E4A', 'stroke-width': 1.4 }, inner);
      svgEl('use', { href: r() > .5 ? '#leaf' : '#leaf2', x: (-size / 2).toFixed(1), y: (-size - 4).toFixed(1), width: size.toFixed(1), height: size.toFixed(1) }, inner);
      i++;
    }
  });

  /* ---------- крылья ---------- */
  function wing(side) {
    const svg = svgEl('svg', { viewBox: '0 0 200 160', class: side === 'l' ? 'w-l' : 'w-r', preserveAspectRatio: side === 'l' ? 'xMaxYMid meet' : 'xMinYMid meet' });
    const g = svgEl('g', side === 'l' ? { transform: 'translate(200 0) scale(-1 1)' } : {}, svg);
    const rows = [
      { n: 8, a0: -58, a1: 14, l0: 170, l1: 118, w: 12 },
      { n: 9, a0: -48, a1: 22, l0: 128, l1: 92, w: 13 },
      { n: 9, a0: -36, a1: 30, l0: 86, l1: 58, w: 13 },
      { n: 7, a0: -24, a1: 34, l0: 48, l1: 30, w: 12 }
    ];
    rows.forEach(row => {
      for (let k = 0; k < row.n; k++) {
        const f = k / (row.n - 1);
        const a = row.a0 + (row.a1 - row.a0) * f;
        const L = row.l0 + (row.l1 - row.l0) * f;
        const w = row.w;
        svgEl('path', {
          d: `M0 0C${L * .25} ${-w} ${L * .75} ${-w * .9} ${L} 0C${L * .75} ${w * .55} ${L * .25} ${w * .7} 0 0Z`,
          transform: `translate(8 96) rotate(${a.toFixed(1)})`,
          fill: 'url(#gWing)', stroke: '#C6CDD6', 'stroke-opacity': .7, 'stroke-width': .7
        }, g);
      }
    });
    return svg;
  }
  $$('[data-wings]').forEach(host => { host.appendChild(wing('l')); host.appendChild(wing('r')); });

  /* ---------- лавры ---------- */
  $$('[data-laurel]').forEach(host => {
    const svg = svgEl('svg', { viewBox: '0 0 120 100', 'aria-hidden': 'true' }, host);
    const cx = 60, cy = 52, R = 42;
    const pt = (deg, rad) => [cx + Math.cos(deg * Math.PI / 180) * rad, cy + Math.sin(deg * Math.PI / 180) * rad];
    [-1, 1].forEach(s => {
      const mx = x => s < 0 ? x : 2 * cx - x;
      const [ax, ay] = pt(100, R), [bx, by] = pt(252, R);
      svgEl('path', { d: `M${mx(ax).toFixed(1)} ${ay.toFixed(1)}A${R} ${R} 0 0 ${s < 0 ? 1 : 0} ${mx(bx).toFixed(1)} ${by.toFixed(1)}`, fill: 'none', stroke: '#E4C1AA', 'stroke-width': 1.2 }, svg);
      for (let k = 0; k < 9; k++) {
        const deg = 112 + k * 16.5;
        const out = k % 2 ? 4 : -4;
        const [x, y] = pt(deg, R + out);
        const rotL = deg + 90 + (k % 2 ? 28 : -28);
        const X = mx(x), rot = s < 0 ? rotL : 180 - rotL;
        svgEl('ellipse', { cx: X.toFixed(1), cy: y.toFixed(1), rx: 7.5 - k * .25, ry: 3.1, fill: k % 2 ? '#EBCDB9' : '#E2BBA2', transform: `rotate(${rot.toFixed(1)} ${X.toFixed(1)} ${y.toFixed(1)})` }, svg);
      }
    });
  });

  /* ---------- перья ---------- */
  if (!RM) {
    const layer = $('.feathers');
    let live = 0;
    const spawn = () => {
      if (document.hidden || live > 2) return;
      live++;
      const s = svgEl('svg', { viewBox: '0 0 40 120' });
      svgEl('use', { href: '#feather' }, s);
      const size = 12 + Math.random() * 14;
      s.style.width = size + 'px';
      s.style.height = size * 3 + 'px';
      s.style.left = (Math.random() * 100) + 'vw';
      layer.appendChild(s);
      const drift = (Math.random() * 2 - 1) * 140;
      const r0 = Math.random() * 60 - 30;
      const a = s.animate([
        { transform: `translate(0,-10vh) rotate(${r0}deg)`, opacity: 0 },
        { transform: `translate(${drift * .4}px,30vh) rotate(${r0 + 40}deg)`, opacity: .85, offset: .25 },
        { transform: `translate(${-drift * .3}px,70vh) rotate(${r0 - 30}deg)`, opacity: .85, offset: .65 },
        { transform: `translate(${drift}px,115vh) rotate(${r0 + 60}deg)`, opacity: 0 }
      ], { duration: 14000 + Math.random() * 9000, easing: 'linear' });
      a.onfinish = () => { s.remove(); live--; };
    };
    setTimeout(spawn, 800);
    setInterval(spawn, 3200);
  }

  /* ---------- скролл: прогресс, параллакс, линия программы ---------- */
  const bar = $('.progress i');
  const cols = $$('.hero .col');
  const heroVines = $$('.hero .vine');
  const timeline = $('[data-timeline]');
  const scrollHooks = [];
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      if (!RM && y < innerHeight * 1.6) {
        cols.forEach(c => { c.style.translate = `0 ${(y * .22).toFixed(1)}px`; });
        heroVines.forEach(v => { v.style.translate = `0 ${(y * -.1).toFixed(1)}px`; });
      }
      if (timeline) {
        const r = timeline.getBoundingClientRect();
        timeline.style.setProperty('--fill', clamp((innerHeight * .72 - r.top) / r.height, 0, 1).toFixed(3));
        if (r.top < innerHeight && r.bottom > 0) $$(':scope > li', timeline).forEach(li => li.classList.toggle('hit', li.getBoundingClientRect().top < innerHeight * .72));
      }
      scrollHooks.forEach(f => f());
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- наклон телефона в hero ---------- */
  const tilt = $('[data-tilt]');
  if (tilt && !RM && matchMedia('(pointer:fine)').matches) {
    $('.hero').addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      tilt.style.transform = `perspective(900px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`;
    });
  }

  /* ---------- появление ---------- */
  const reveal = $$('.rv');
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px 12% 0px', threshold: 0 });
    reveal.forEach(n => {
      const sibs = [...n.parentElement.children].filter(c => c.classList.contains('rv'));
      n.style.transitionDelay = `${Math.min(sibs.indexOf(n), 5) * 70}ms`;
      io.observe(n);
    });
  } else {
    reveal.forEach(n => n.classList.add('in'));
  }

  /* ---------- озвучка ---------- */
  const synth = window.speechSynthesis;
  let trVoice = null, warned = false;
  const pickVoice = () => {
    const vs = synth ? synth.getVoices() : [];
    trVoice = vs.find(v => /^tr([-_]|$)/i.test(v.lang)) || null;
  };
  if (synth) { pickVoice(); synth.addEventListener && synth.addEventListener('voiceschanged', pickVoice); }
  function clearSpeaking() { $$('.speaking').forEach(n => n.classList.remove('speaking')); }
  function speak(text, node, opts = {}) {
    if (!synth || !window.SpeechSynthesisUtterance) {
      toast('Озвучка не работает в этом браузере. Открой страницу в Chrome или Safari.');
      return;
    }
    if (!opts.queue) { synth.cancel(); clearSpeaking(); }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'tr-TR';
    if (trVoice) u.voice = trVoice;
    u.rate = opts.rate || .88;
    u.pitch = opts.pitch || 1;
    if (node) node.classList.add('speaking');
    u.onend = u.onerror = () => { if (node) node.classList.remove('speaking'); if (opts.onend) opts.onend(); };
    synth.speak(u);
    if (!trVoice && !warned) {
      warned = true;
      setTimeout(() => { if (!trVoice) toast('Турецкого голоса в системе нет. Читаю тем, что есть.'); }, 500);
    }
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-say]');
    if (t && t.dataset.say) speak(t.dataset.say, t);
  });
  $$('.tr').forEach(b => {
    b.tabIndex = 0;
    b.setAttribute('role', 'button');
    b.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); speak(b.dataset.say, b); }
    });
  });

  /* ---------- вагончики ad + ım ---------- */
  const wg = $('[data-wagon]');
  if (wg) {
    const slot = $('.w-slot', wg), word = $('.w-word', wg), ex = $('.w-ex', wg), sb = $('.w-out .say', wg);
    const chips = $$('.w-chips button', wg);
    const apply = b => {
      chips.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      slot.textContent = b.dataset.suf;
      slot.classList.remove('pop'); void slot.offsetWidth; slot.classList.add('pop');
      word.textContent = `ad${b.dataset.suf} = ${b.dataset.ru}`;
      ex.textContent = `${b.dataset.ex} ${b.dataset.exru}`;
      sb.hidden = false;
      sb.dataset.say = b.dataset.ex;
      burst(slot);
      speak(b.dataset.ex, sb);
    };
    chips.forEach(b => {
      let ghost = null, sx = 0, sy = 0, dragged = false;
      b.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; dragged = false; try { b.setPointerCapture(e.pointerId); } catch (err) {} });
      b.addEventListener('pointermove', e => {
        if (!b.hasPointerCapture || !b.hasPointerCapture(e.pointerId)) return;
        if (!ghost && Math.hypot(e.clientX - sx, e.clientY - sy) > 8) {
          ghost = document.createElement('span');
          ghost.className = 'w-ghost';
          ghost.textContent = '-' + b.dataset.suf;
          document.body.appendChild(ghost);
        }
        if (!ghost) return;
        ghost.style.left = e.clientX + 'px';
        ghost.style.top = e.clientY + 'px';
        const r = slot.getBoundingClientRect();
        slot.classList.toggle('hot', e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24);
      });
      const end = () => {
        if (!ghost) return;
        const hot = slot.classList.contains('hot');
        slot.classList.remove('hot');
        const g = ghost; ghost = null; dragged = true;
        if (hot) { g.remove(); apply(b); }
        else g.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.4)' }], { duration: 260 }).onfinish = () => g.remove();
      };
      b.addEventListener('pointerup', end);
      b.addEventListener('pointercancel', end);
      b.addEventListener('click', () => { if (dragged) { dragged = false; return; } apply(b); });
    });
  }

  /* ---------- числа ---------- */
  const ONES = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
  const TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const trNum = n => [TENS[Math.floor(n / 10)], ONES[n % 10]].filter(Boolean).join(' ');
  const fillRange = r => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);

  const ar = $('.age-range');
  if (ar) {
    const num = $('.age-num'), words = $('.age-words');
    const stem = $('.sp-stem'), stemBg = $('.sp-stem-bg'), leavesG = $('.sp-leaves'), tag = $('.sp-tag'), tagTxt = $('.sp-txt');
    const nb = $('.nb'), nbT = $('.nb-t'), nbO = $('.nb-o');
    const SL = stemBg.getTotalLength();
    const leafs = [];
    for (let k = 0; k < 11; k++) {
      const t = .08 + k * .083;
      const p = stemBg.getPointAtLength(SL * t), q = stemBg.getPointAtLength(SL * Math.min(1, t + .01));
      const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
      const side = k % 2 ? 1 : -1;
      const size = 34 - k * 1.2;
      const g = svgEl('g', { transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(ang + side * 62 + 90).toFixed(1)})` }, leavesG);
      const u = svgEl('use', { href: k % 3 ? '#leaf' : '#leaf2', x: (-size / 2).toFixed(1), y: (-size).toFixed(1), width: size.toFixed(1), height: size.toFixed(1) }, g);
      leafs.push([t, u]);
    }
    let nbTimer;
    const upd = () => {
      const n = +ar.value;
      num.textContent = n; num.dataset.text = n;
      words.textContent = trNum(n);
      fillRange(ar);
      const frac = .12 + .88 * (n - 5) / 85;
      stem.style.strokeDashoffset = String(1 - frac);
      leafs.forEach(([t, u]) => u.classList.toggle('on', t <= frac));
      const tip = stemBg.getPointAtLength(SL * frac);
      tag.setAttribute('transform', `translate(${(tip.x + 4).toFixed(1)} ${(tip.y - 6).toFixed(1)})`);
      tagTxt.textContent = trNum(n);
      const tens = TENS[Math.floor(n / 10)], ones = ONES[n % 10];
      clearTimeout(nbTimer);
      nb.classList.remove('join');
      nb.classList.toggle('solo', !tens || !ones);
      nbT.textContent = tens || ones;
      nbO.textContent = tens && ones ? ones : '';
      if (tens && ones) nbTimer = setTimeout(() => nb.classList.add('join'), 450);
    };
    ar.addEventListener('input', upd);
    upd();
    $('[data-age-say]').addEventListener('click', e => speak(`${trNum(+ar.value)} yaşındayım.`, e.currentTarget));
  }

  /* ---------- искры ---------- */
  function burst(host) {
    if (!host) return;
    if (RM) return;
    const r = host.getBoundingClientRect();
    for (let k = 0; k < 10; k++) {
      const s = document.createElement('i');
      s.style.cssText = `position:fixed;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;width:8px;height:8px;border-radius:50%;background:${k % 2 ? '#F2D994' : '#DEAE90'};pointer-events:none;z-index:80`;
      document.body.appendChild(s);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    }
  }

  /* ---------- квиз: гармония ---------- */
  const quiz = $('[data-quiz]');
  if (quiz) {
    const Q = [
      ['Rusya', 'lı', 'Rusyalıyım.', 'Я из России.', 'Последняя гласная a, значит lı.', '🇷🇺'],
      ['Türkiye', 'li', 'Türkiyeliyim.', 'Я из Турции.', 'Последняя гласная e, значит li.', '🇹🇷'],
      ['Belarus', 'lu', 'Belarusluyum.', 'Я из Беларуси.', 'Последняя гласная u, значит lu. И yım тоже становится yum.', '🇧🇾'],
      ['Ürdün', 'lü', 'Ürdünlüyüm.', 'Я из Иордании.', 'Последняя гласная ü, значит lü. Ürdün это Иордания.', '🇯🇴'],
      ['Özbekistan', 'lı', 'Özbekistanlıyım.', 'Я из Узбекистана.', 'Смотрим только на последнюю гласную. Она a, значит lı.', '🇺🇿']
    ];
    let qi = 0, score = 0, firstTry = true, lock = false;
    const cEl = $('.q-country', quiz), slot = $('.q-slot', quiz), fb = $('.q-fb', quiz), cnt = $('.q-count', quiz), opts = $$('.q-opts button', quiz);
    const starsBox = $('.stars', quiz), stars = $$('.stars svg', quiz);
    const setStars = () => {
      stars.forEach((s, k) => s.classList.toggle('on', k < score));
      starsBox.setAttribute('aria-label', `Правильных с первой попытки: ${score} из ${Q.length}`);
    };
    const show = () => {
      const q = Q[qi];
      cEl.textContent = `${q[5]} ${q[0]}`;
      slot.textContent = '?';
      cnt.textContent = `${qi + 1} / ${Q.length}`;
      fb.textContent = 'Смотри на последнюю гласную страны.';
      opts.forEach(b => { b.className = ''; b.disabled = false; });
      firstTry = true; lock = false;
    };
    opts.forEach(b => b.addEventListener('click', () => {
      if (lock) return;
      if (qi >= Q.length) { qi = 0; score = 0; setStars(); show(); return; }
      const q = Q[qi];
      if (b.dataset.o === q[1]) {
        lock = true;
        b.className = 'ok';
        if (firstTry) { score++; setStars(); }
        slot.textContent = q[1];
        fb.replaceChildren();
        const strong = document.createElement('b'); strong.textContent = q[2];
        fb.append(strong, ` ${q[3]} ${q[4]}`);
        burst(slot);
        speak(q[2], null);
        setTimeout(() => {
          qi++;
          if (qi < Q.length) { show(); return; }
          cnt.textContent = 'готово';
          cEl.textContent = `${score} из ${Q.length}`;
          slot.textContent = '✓';
          fb.textContent = score === Q.length ? 'С первого раза. Гармония гласных у тебя уже в ушах. Нажми любую кнопку, чтобы пройти ещё раз.' : 'Гармония приходит с практикой. Нажми любую кнопку, чтобы пройти ещё раз.';
          opts.forEach(o => { o.className = ''; });
          lock = false;
        }, 1900);
      } else {
        firstTry = false;
        b.className = 'no';
        b.disabled = true;
        fb.textContent = `Не то. ${q[4].split(',')[0]}.`;
      }
    }));
    show();
  }

  /* ---------- карточка «представься сам» ---------- */
  const COUNTRIES = [
    ['Kazakistan', 'Kazakistanlıyım', '🇰🇿 Казахстан', 'Казахстана'],
    ['Rusya', 'Rusyalıyım', '🇷🇺 Россия', 'России'],
    ['Özbekistan', 'Özbekistanlıyım', '🇺🇿 Узбекистан', 'Узбекистана'],
    ['Kırgızistan', 'Kırgızistanlıyım', '🇰🇬 Кыргызстан', 'Кыргызстана'],
    ['Tacikistan', 'Tacikistanlıyım', '🇹🇯 Таджикистан', 'Таджикистана'],
    ['Türkmenistan', 'Türkmenistanlıyım', '🇹🇲 Туркменистан', 'Туркменистана'],
    ['Azerbaycan', 'Azerbaycanlıyım', '🇦🇿 Азербайджан', 'Азербайджана'],
    ['Ukrayna', 'Ukraynalıyım', '🇺🇦 Украина', 'Украины'],
    ['Belarus', 'Belarusluyum', '🇧🇾 Беларусь', 'Беларуси'],
    ['Gürcistan', 'Gürcistanlıyım', '🇬🇪 Грузия', 'Грузии'],
    ['Ermenistan', 'Ermenistanlıyım', '🇦🇲 Армения', 'Армении'],
    ['Moldova', 'Moldovalıyım', '🇲🇩 Молдова', 'Молдовы'],
    ['Moğolistan', 'Moğolistanlıyım', '🇲🇳 Монголия', 'Монголии'],
    ['Almanya', 'Almanyalıyım', '🇩🇪 Германия', 'Германии']
  ];
  const TRANSLIT = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ç', ш: 'ş', щ: 'şç', ъ: '', ы: 'ı', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'e', ғ: 'ğ', қ: 'k', ң: 'n', ө: 'ö', ұ: 'u', ү: 'ü', һ: 'h', і: 'i', w: 'v', x: 'ks', q: 'k' };
  const toTurkish = s => {
    const out = [...s.toLowerCase()].map(ch => (ch in TRANSLIT ? TRANSLIT[ch] : ch)).join('');
    return out.replace(/(^|[\s-])(\S)/g, (m, a, b) => a + (b === 'i' ? 'İ' : b.toLocaleUpperCase('tr-TR')));
  };

  const form = $('.maker-form');
  const greetTargets = { done: $('[data-greet="done"]'), final: $('[data-greet="final"]') };
  const greetDefault = { done: greetTargets.done ? greetTargets.done.textContent : '', final: greetTargets.final ? greetTargets.final.textContent : '' };
  function applyName(name) {
    if (!name) {
      if (greetTargets.done) greetTargets.done.textContent = greetDefault.done;
      if (greetTargets.final) greetTargets.final.textContent = greetDefault.final;
      return;
    }
    if (greetTargets.done) greetTargets.done.textContent = `${name}, теперь ты умеешь представляться на турецком. Это одна тема.`;
    if (greetTargets.final) greetTargets.final.textContent = `${name}, ты уже умеешь представиться по-турецки. Дальше 127 гайдов. Все уже лежат по полкам.`;
  }

  let cardText = '';
  if (form) {
    const sel = form.elements.country, nameIn = form.elements.name, ageIn = form.elements.age;
    const ageOut = $('.mk-age'), trEl = $('.inv-tr'), ruEl = $('.inv-ru'), nmEl = $('.inv-name');
    COUNTRIES.forEach((c, k) => sel.add(new Option(c[2], String(k))));
    const saved = (() => { try { return JSON.parse(store.get('alterna_card') || 'null'); } catch (e) { return null; } })();
    if (saved) {
      nameIn.value = saved.name || '';
      ageIn.value = saved.age || 22;
      sel.value = saved.country || '0';
    }
    let prev = {};
    const hl = (txt, key, cur) => {
      const s = document.createElement('span');
      s.className = 'hl';
      s.textContent = txt;
      if (prev[key] !== undefined && prev[key] !== cur && !RM) s.classList.add('flash');
      return s;
    };
    const render = () => {
      const raw = nameIn.value.trim().replace(/\s+/g, ' ');
      const name = raw || 'Timur';
      const trName = toTurkish(name);
      const age = +ageIn.value;
      const c = COUNTRIES[+sel.value] || COUNTRIES[0];
      ageOut.textContent = age;
      fillRange(ageIn);
      trEl.replaceChildren('Benim adım ', hl(trName, 'n', trName), '. ', hl(trNum(age), 'a', age), ' yaşındayım. ', hl(c[1], 'c', c[1]), '. Memnun oldum!');
      ruEl.textContent = `Меня зовут ${name}. Мне ${age} ${plural(age, 'год', 'года', 'лет')}. Я из ${c[3]}. Приятно познакомиться!`;
      nmEl.textContent = /[а-яёәғқңөұүһі]/i.test(name) ? `Турки напишут твоё имя так: ${trName}` : ' ';
      cardText = `Merhaba! Benim adım ${trName}. ${trNum(age)} yaşındayım. ${c[1]}. Memnun oldum!`;
      prev = { n: trName, a: age, c: c[1] };
      store.set('alterna_card', JSON.stringify({ name: raw, age, country: sel.value }));
      applyName(raw);
    };
    form.addEventListener('input', render);
    form.addEventListener('change', render);
    render();
    $('[data-card-say]').addEventListener('click', e => speak(cardText, e.currentTarget));
    $('[data-card-copy]').addEventListener('click', () => {
      const text = `${cardText}\n${ruEl.textContent}`;
      const done = () => toast('Скопировано. Отправь другу, который учит турецкий.');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => toast('Не получилось скопировать. Выдели текст на карточке вручную.'));
      else toast('Не получилось скопировать. Выдели текст на карточке вручную.');
    });
  }

  /* ---------- диалог ---------- */
  const chat = $('[data-chat]');
  if (chat) {
    const items = $$('li', chat);
    const showAll = (stagger) => items.forEach((li, k) => setTimeout(() => li.classList.add('show'), stagger ? k * 260 : 0));
    if ('IntersectionObserver' in window && !RM) {
      const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { showAll(true); io.disconnect(); } }, { threshold: .15 });
      io.observe(chat);
    } else showAll(false);
    let playing = false;
    const btn = $('[data-dialog-play]');
    btn.addEventListener('click', () => {
      if (playing) { synth && synth.cancel(); clearSpeaking(); playing = false; btn.textContent = 'Послушать весь диалог'; return; }
      showAll(false);
      playing = true;
      btn.textContent = 'Остановить';
      let k = 0;
      const next = () => {
        if (!playing || k >= items.length) { playing = false; btn.textContent = 'Послушать весь диалог'; return; }
        const li = items[k++];
        if (!RM) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        speak($('b', li).textContent, li, { queue: true, pitch: li.classList.contains('me') ? 1 : 1.2, onend: () => setTimeout(next, 250) });
      };
      synth && synth.cancel();
      next();
    });
  }

  /* ---------- два пути ---------- */
  const pg = $('[data-paths]');
  if (pg) {
    const btns = $$('[data-path]', pg);
    let touched = false;
    const setMode = m => {
      pg.dataset.mode = m;
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.path === m)));
    };
    setMode('1');
    btns.forEach(b => b.addEventListener('click', () => { touched = true; setMode(b.dataset.path); }));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es[0].isIntersecting) { io.disconnect(); setTimeout(() => { if (!touched) setMode('2'); }, 1600); }
      }, { threshold: .45 });
      io.observe(pg);
    } else setMode('2');
  }

  /* ---------- счётчики ---------- */
  const counters = $$('[data-count]');
  const runCount = n => {
    const to = +n.dataset.count;
    if (RM) { n.textContent = to; n.dataset.text = to; return; }
    const t0 = performance.now(), dur = 1500;
    const step = t => {
      const p = clamp((t - t0) / dur, 0, 1);
      const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
      n.textContent = v; n.dataset.text = v;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { runCount(e.target); io.unobserve(e.target); } }), { threshold: .5 });
    counters.forEach(n => { if (!RM) { n.textContent = '0'; n.dataset.text = '0'; } io.observe(n); });
  }

  /* ---------- карусель телефонов ---------- */
  const car = $('[data-carousel]');
  const lb = $('.lightbox');
  function openLightbox(src, alt) {
    if (!lb || typeof lb.showModal !== 'function') { window.open(src, '_blank', 'noopener'); return; }
    const img = $('img', lb);
    img.src = src; img.alt = alt || '';
    lb.showModal();
  }
  if (lb) {
    $('.lb-close', lb).addEventListener('click', () => lb.close());
    lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  }
  if (car) {
    const track = $('.c-track', car), slides = $$('.c-slide', car), cap = $('.c-cap', car), dots = $('.c-dots', car);
    slides.forEach(() => dots.appendChild(document.createElement('i')));
    let active = -1, auto = null, userTouched = false;
    const update = () => {
      const tr = track.getBoundingClientRect();
      const cx = tr.left + tr.width / 2;
      let best = 0, bd = Infinity;
      slides.forEach((s, k) => {
        const r = s.getBoundingClientRect();
        const d = (r.left + r.width / 2 - cx) / r.width;
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = k; }
        if (!RM) {
          const c = clamp(d, -2, 2);
          s.style.transform = `rotateY(${(-c * 26).toFixed(1)}deg) scale(${(1 - Math.abs(c) * .14).toFixed(3)}) translateZ(${(-Math.abs(c) * 50).toFixed(0)}px)`;
          s.style.opacity = (1 - Math.min(1, Math.abs(c)) * .4).toFixed(2);
        }
        s.style.zIndex = String(20 - Math.round(Math.abs(d) * 4));
      });
      if (best !== active) {
        active = best;
        cap.style.opacity = '0';
        setTimeout(() => { cap.textContent = slides[best].dataset.cap; cap.style.opacity = '1'; }, 150);
        [...dots.children].forEach((d, k) => d.classList.toggle('on', k === best));
      }
    };
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update);
    const go = k => {
      const s = slides[(k + slides.length) % slides.length];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior: RM ? 'auto' : 'smooth' });
    };
    const stopAuto = () => { userTouched = true; clearInterval(auto); };
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(ev => track.addEventListener(ev, stopAuto, { passive: true }));
    $('.c-prev', car).addEventListener('click', () => { stopAuto(); go(active - 1); });
    $('.c-next', car).addEventListener('click', () => { stopAuto(); go(active + 1); });
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
    });
    slides.forEach((s, k) => s.addEventListener('click', () => {
      stopAuto();
      if (k !== active) go(k);
      else { const img = $('img', s); openLightbox(img.currentSrc || img.src, img.alt); }
    }));
    update();
    if (!RM && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        if (es[0].isIntersecting && !userTouched) { clearInterval(auto); auto = setInterval(() => go(active + 1), 3600); }
        else clearInterval(auto);
      }, { threshold: .5 });
      io.observe(track);
    }
  }

  /* ---------- видео ---------- */
  const vbox = $('[data-video]');
  if (vbox) {
    const video = $('video', vbox), vcap = $('.v-cap');
    const CAPS = {
      'v-trainer': 'Тренажёр смягчения согласных: вписываешь слово, схема подсвечивает каждый шаг.',
      'v-cizgi': 'Каталог мультфильмов: фильтры по уровню, формату и жанру. Карточка, постер, где смотреть.',
      'v-dialog': 'Симулятор диалога: выбираешь реплику, как в живом разговоре. Потом короткий тест.',
      'v-apps': 'Каталог приложений: 143 сервиса с фильтрами по уровню, платформе и цене.'
    };
    let current = 'v-trainer', visible = false;
    const load = name => {
      current = name;
      video.poster = `media/${name}.webp`;
      video.src = `media/${name}.mp4`;
      video.load();
      if (visible) video.play().catch(() => {});
    };
    $$('.b-tabs button', vbox).forEach(b => b.addEventListener('click', () => {
      $$('.b-tabs button', vbox).forEach(x => x.setAttribute('aria-selected', String(x === b)));
      vcap.style.opacity = '0';
      setTimeout(() => { vcap.textContent = CAPS[b.dataset.v]; vcap.style.opacity = '1'; }, 150);
      load(b.dataset.v);
    }));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => {
        visible = es[0].isIntersecting;
        if (visible) { if (!video.getAttribute('src')) load(current); else video.play().catch(() => {}); }
        else video.pause();
      }, { threshold: .35 });
      io.observe(video);
    } else load(current);
  }

  /* ---------- стопка Notion ---------- */
  const deck = $('[data-deck]');
  if (deck) {
    const figs = $$('figure', deck), dcap = $('.deck-cap');
    const order = figs.map((_, k) => k);
    const layout = () => {
      order.forEach((fi, pos) => {
        const f = figs[fi];
        f.style.zIndex = String(figs.length - pos);
        const rot = pos === 0 ? 0 : (pos % 2 ? 1 : -1) * (1.5 + pos * 1.2);
        f.style.transform = `translateY(${-pos * 9}px) rotate(${rot}deg) scale(${1 - pos * .035})`;
        f.style.opacity = pos > 3 ? '0' : '1';
      });
      dcap.textContent = figs[order[0]].dataset.cap;
    };
    let busy = false;
    const next = () => {
      if (busy) return;
      busy = true;
      const top = figs[order[0]];
      top.style.transform = 'translate(70%,-6%) rotate(14deg)';
      top.style.opacity = '0';
      setTimeout(() => { order.push(order.shift()); layout(); busy = false; }, RM ? 0 : 380);
    };
    let x0 = null, swiped = false;
    deck.addEventListener('pointerdown', e => { x0 = e.clientX; });
    deck.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 30) { swiped = true; next(); } x0 = null; });
    deck.addEventListener('click', () => { if (swiped) { swiped = false; return; } next(); });
    deck.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
    layout();
  }

  /* ---------- таймер до поездки ---------- */
  const cd = $('[data-count-down]');
  if (cd) {
    const input = $('[data-trip]'), note = $('[data-trip-note]'), plan = $('[data-plan]');
    const U = { d: $('[data-u="d"]', cd), h: $('[data-u="h"]', cd), m: $('[data-u="m"]', cd), s: $('[data-u="s"]', cd) };
    const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const saved = store.get('alterna_trip');
    input.min = ymd(new Date());
    if (saved) { input.value = saved; note.textContent = 'Твоя дата сохранена в этом браузере.'; }
    else { const d = new Date(); d.setDate(d.getDate() + 30); input.value = ymd(d); }
    let target;
    const setTarget = () => { const [y, m, dd] = input.value.split('-').map(Number); target = new Date(y, m - 1, dd, 9, 0, 0); };
    const last = {};
    const put = (k, v) => {
      if (last[k] === v) return;
      last[k] = v;
      U[k].textContent = v; U[k].dataset.text = v;
      if (!RM) { U[k].classList.remove('tick'); void U[k].offsetWidth; U[k].classList.add('tick'); }
    };
    let lastDays = -1;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      const d = Math.floor(diff / 864e5), h = Math.floor(diff / 36e5) % 24, m = Math.floor(diff / 6e4) % 60, s = Math.floor(diff / 1e3) % 60;
      put('d', String(d)); put('h', String(h).padStart(2, '0')); put('m', String(m).padStart(2, '0')); put('s', String(s).padStart(2, '0'));
      if (d === lastDays && diff > 0) return;
      lastDays = d;
      if (diff === 0) plan.textContent = 'Ты уже в Турции? Тогда merhaba вживую. Удачи.';
      else if (d < 1) plan.innerHTML = 'Меньше суток. Повтори три фразы: <b>Merhaba. Adım … Memnun oldum.</b>';
      else {
        const g = Math.min(d, 128);
        plan.innerHTML = `Если брать <b>один гайд в день</b>, к вылету пройдёшь <b>${g} ${plural(g, 'гайд', 'гайда', 'гайдов')}</b> из 128.${d >= 128 ? ' Хватит на всю грамматику. И ещё останется на мультики.' : ''}`;
      }
    };
    input.addEventListener('change', () => {
      if (!input.value) return;
      store.set('alterna_trip', input.value);
      note.textContent = 'Сохранил. Таймер теперь твой.';
      setTarget(); lastDays = -1; tick();
    });
    setTarget(); tick();
    setInterval(tick, 1000);
  }

  /* =========================================================
     АНИМАЦИИ ОБЪЯСНЕНИЯ
     ========================================================= */
  const onceVisible = (el, fn, threshold = .3) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold });
    io.observe(el);
  };
  const whileVisible = (el, on, off, threshold = 0) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { on(); return; }
    new IntersectionObserver(es => { es[0].isIntersecting ? on() : off(); }, { threshold }).observe(el);
  };

  /* ---------- падающие буквы MERHABA ---------- */
  const letters = $$('[data-letters] .metal');
  letters.forEach(l => {
    l.addEventListener('animationend', e => { if (e.animationName === 'drop') l.classList.add('landed'); if (e.animationName === 'bump') l.classList.remove('bump'); });
    l.addEventListener('click', () => {
      l.classList.add('landed');
      l.classList.remove('bump'); void l.offsetWidth; l.classList.add('bump');
      speak('Merhaba!', null);
    });
  });
  setTimeout(() => {
    const sc = $('.hero .scribble'), note = $('.hero-note');
    if (sc) sc.classList.add('draw');
    if (note) { note.classList.add('on'); $('svg', note).classList.add('draw'); }
  }, RM ? 0 : 1900);

  /* ---------- персонаж Çay ---------- */
  const cays = $$('[data-cay]');
  const cayArt = $('.cay-hero .cay-body');
  const cayVisible = new Set();
  cays.forEach(c => {
    const body = $('.cay-body', c);
    if (body && body.querySelector('use') && cayArt) body.innerHTML = cayArt.innerHTML;
    const lines = (c.dataset.lines || 'Merhaba!').split('|');
    const say = $('.cay-say', c);
    let li = 0, cycle = null;
    const next = () => {
      li = (li + 1) % lines.length;
      say.textContent = lines[li];
      say.classList.remove('swap'); void say.offsetWidth; say.classList.add('swap');
    };
    whileVisible(c, () => {
      cayVisible.add(c);
      setTimeout(() => c.classList.add('up'), c.classList.contains('cay-hero') ? (RM ? 0 : 1700) : 300);
      clearInterval(cycle);
      if (!RM) cycle = setInterval(next, 2600);
    }, () => { cayVisible.delete(c); clearInterval(cycle); });
    c.addEventListener('click', () => {
      c.classList.remove('jump'); void c.offsetWidth; c.classList.add('jump');
      const line = lines[li];
      if (!/[а-яё]/i.test(line)) speak(line, null);
      next();
    });
    if (!RM) {
      const eyes = $$('.eye', c);
      const blink = () => { eyes.forEach(e => { e.classList.remove('blink'); void e.getBBox(); e.classList.add('blink'); }); setTimeout(blink, 2400 + Math.random() * 2600); };
      setTimeout(blink, 2000);
    }
  });
  if (cays.length && !RM) {
    let px = innerWidth / 2, py = innerHeight / 2, lastMove = 0, lastFrame = 0;
    const track = (x, y) => { px = x; py = y; lastMove = performance.now(); };
    addEventListener('pointermove', e => track(e.clientX, e.clientY), { passive: true });
    addEventListener('touchstart', e => { const t = e.touches[0]; if (t) track(t.clientX, t.clientY); }, { passive: true });
    const look = now => {
      requestAnimationFrame(look);
      if (now - lastFrame < 33 || !cayVisible.size) return;
      lastFrame = now;
      const idle = now - lastMove > 2500;
      cayVisible.forEach(c => {
        $$('.pupil', c).forEach((p, k) => {
          const r = p.parentNode.getBoundingClientRect();
          const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          let dx, dy;
          if (idle) { dx = Math.cos(now / 900 + k * .2) * 60; dy = Math.sin(now / 1300) * 40; }
          else { dx = px - cx; dy = py - cy; }
          const d = Math.hypot(dx, dy) || 1;
          const m = Math.min(1, d / 80) * 4;
          p.setAttribute('transform', `translate(${(dx / d * m).toFixed(2)} ${(dy / d * m).toFixed(2)})`);
        });
      });
    };
    requestAnimationFrame(look);
  }

  /* ---------- бегущие ленты ---------- */
  const rib = $('[data-ribbons]');
  if (rib && !RM) {
    const tracks = $$('.rb-track', rib);
    const offs = tracks.map(() => 0);
    let vel = 0, lastY = scrollY, running = false, raf = 0;
    const loop = () => {
      const dy = scrollY - lastY; lastY = scrollY;
      vel = vel * .9 + dy * .1;
      tracks.forEach((t, i) => {
        const w = t.scrollWidth / 2;
        offs[i] += (i ? 1 : -1) * (.7 + Math.min(Math.abs(vel), 60) * .4);
        if (offs[i] <= -w) offs[i] += w;
        if (offs[i] > 0) offs[i] -= w;
        t.style.transform = `translateX(${offs[i].toFixed(1)}px)`;
      });
      if (running) raf = requestAnimationFrame(loop);
    };
    whileVisible(rib, () => { if (!running) { running = true; lastY = scrollY; raf = requestAnimationFrame(loop); } }, () => { running = false; cancelAnimationFrame(raf); });
  }

  /* ---------- рукописные круги и панчи в историях ---------- */
  $$('.tr[data-circle]').forEach(b => {
    const s = svgEl('svg', { class: 'circ', viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    svgEl('path', { pathLength: 1, d: 'M10 25C3 11 36 3 60 4c26 1 38 10 34 21-5 12-44 14-70 10C8 32 2 22 18 12' }, s);
    b.appendChild(s);
  });
  $$('.story .punch').forEach(p => {
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = '';
    words.forEach((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.style.setProperty('--i', i);
      s.textContent = w;
      p.append(s, ' ');
    });
  });

  /* ---------- сцена: два телефона ---------- */
  const scene = $('[data-scene]');
  if (scene) {
    const bubs = $$('.bub', scene), typing = $('.typing', scene);
    let timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, RM ? 0 : ms));
    const run = () => {
      timers.forEach(clearTimeout); timers = [];
      scene.classList.remove('fin');
      bubs.forEach(b => b.classList.remove('on', 'gone'));
      const [b0, , b2, b3, b4] = bubs;
      at(400, () => b0.classList.add('on'));
      at(1300, () => typing.classList.add('on'));
      at(2500, () => { typing.classList.add('gone'); b2.classList.add('on'); });
      at(3500, () => b3.classList.add('on'));
      at(4500, () => b4.classList.add('on'));
      at(5300, () => scene.classList.add('fin'));
    };
    onceVisible(scene, run, .35);
    $('.scene-replay', scene).addEventListener('click', run);
  }

  /* ---------- маршрут Алматы → Анталья ---------- */
  const route = $('[data-route]');
  if (route) {
    const box = $('.rt-box', route), path = $('.rt-path', route), done = $('.rt-done', route), plane = $('.plane', route);
    const pins = $$('.pin', route), labels = $$('.rl', route);
    const L = path.getTotalLength();
    const nearestT = (x, y) => {
      let best = 0, bd = Infinity;
      for (let i = 0; i <= 240; i++) {
        const p = path.getPointAtLength(L * i / 240);
        const d = (p.x - x) ** 2 + (p.y - y) ** 2;
        if (d < bd) { bd = d; best = i / 240; }
      }
      return best;
    };
    const pinT = pins.map(p => { const m = p.getAttribute('transform').match(/translate\(([\d.]+) ([\d.]+)\)/); return nearestT(+m[1], +m[2]); });
    const labT = [0, pinT[1], .55, Math.max(0, pinT[2] - .03)];
    let lastP = -1;
    const upd = () => {
      const r = box.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = clamp((innerHeight * .68 - r.top) / (r.height * .8), 0, 1);
      if (Math.abs(p - lastP) < .001) return;
      lastP = p;
      done.style.strokeDashoffset = String(1 - p);
      const a = path.getPointAtLength(Math.max(0, L * p - 1)), b = path.getPointAtLength(Math.min(L, L * p + 1));
      const pt = path.getPointAtLength(L * p);
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      plane.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(1.15)`);
      pins.forEach((pn, i) => pn.classList.toggle('hit', p >= pinT[i] - .002));
      labels.forEach((l, i) => l.classList.toggle('on', p >= labT[i] - .002));
    };
    scrollHooks.push(upd);
    upd();
  }

  /* ---------- ротатор гармонии ---------- */
  const rot = $('[data-rot]');
  if (rot) {
    const R = [['Rusy', 'a', '', 'lı', 'yım'], ['Türkiy', 'e', '', 'li', 'yim'], ['Belar', 'u', 's', 'lu', 'yum'], ['Ürd', 'ü', 'n', 'lü', 'yüm'], ['Kazakist', 'a', 'n', 'lı', 'yım']];
    const [pc, ps, py] = $$('.rot-pill', rot);
    let k = 0, timer = null;
    const show = () => {
      const [a, v, b, suf, yy] = R[k];
      const u = document.createElement('u'); u.textContent = v;
      pc.replaceChildren(a, u, b);
      ps.textContent = suf; py.textContent = yy;
      if (!RM) [pc, ps, py].forEach((el, i) => { el.classList.remove('flip'); void el.offsetWidth; el.style.animationDelay = `${i * 110}ms`; el.classList.add('flip'); });
      k = (k + 1) % R.length;
    };
    show();
    if (!RM) whileVisible(rot, () => { clearInterval(timer); timer = setInterval(show, 2300); }, () => clearInterval(timer));
  }

  /* ---------- рентген-линза ---------- */
  const xr = $('[data-xray]');
  if (xr) {
    const top = $('.xr-top', xr), lens = $('.xr-lens', xr), cap = $('.xr-cap');
    const words = $$('.wd', top);
    let dragging = false, auto = !RM, lastUser = 0, running = false;
    const t0 = performance.now();
    const set = (nx, ny) => {
      const b = xr.getBoundingClientRect();
      const x = clamp(nx, 0, b.width), y = clamp(ny, 0, b.height);
      xr.style.setProperty('--px', `${x}px`);
      xr.style.setProperty('--py', `${y}px`);
      const tb = top.getBoundingClientRect();
      top.style.setProperty('--lx', `${b.left + x - tb.left}px`);
      top.style.setProperty('--ly', `${b.top + y - tb.top}px`);
      const cx = b.left + x, cy = b.top + y;
      for (const w of words) {
        const r = w.getBoundingClientRect();
        if (cx >= r.left - 8 && cx <= r.right + 8 && cy >= r.top - 12 && cy <= r.bottom + 16) {
          if (cap.textContent !== w.dataset.cap) cap.textContent = w.dataset.cap;
          break;
        }
      }
    };
    const center = () => { const b = xr.getBoundingClientRect(); set(b.width * .3, b.height * .28); };
    center();
    const local = e => { const b = xr.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    lens.addEventListener('pointerdown', e => { dragging = true; auto = false; try { lens.setPointerCapture(e.pointerId); } catch (err) {} e.preventDefault(); });
    lens.addEventListener('pointermove', e => { if (!dragging) return; set(...local(e)); lastUser = performance.now(); });
    const stop = () => { dragging = false; lastUser = performance.now(); };
    lens.addEventListener('pointerup', stop);
    lens.addEventListener('pointercancel', stop);
    xr.addEventListener('click', e => { if (e.target === lens) return; auto = false; lastUser = performance.now(); set(...local(e)); });
    lens.addEventListener('keydown', e => {
      const b = xr.getBoundingClientRect();
      const cur = [parseFloat(xr.style.getPropertyValue('--px')) || 0, parseFloat(xr.style.getPropertyValue('--py')) || 0];
      const step = { ArrowLeft: [-18, 0], ArrowRight: [18, 0], ArrowUp: [0, -18], ArrowDown: [0, 18] }[e.key];
      if (!step) return;
      e.preventDefault(); auto = false; lastUser = performance.now();
      set(clamp(cur[0] + step[0], 0, b.width), clamp(cur[1] + step[1], 0, b.height));
    });
    const loop = now => {
      if (!running) return;
      if (!dragging && (auto || now - lastUser > 7000)) {
        auto = true;
        const t = (now - t0) / 1000, b = xr.getBoundingClientRect();
        set(b.width * (.5 + .38 * Math.sin(t * .5)), b.height * (.5 + .3 * Math.sin(t * 1.05 + 1.2)));
      }
      requestAnimationFrame(loop);
    };
    if (!RM) whileVisible(xr, () => { if (!running) { running = true; requestAnimationFrame(loop); } }, () => { running = false; });
    addEventListener('resize', center);
  }

  /* ---------- стикеры вокруг телефона ---------- */
  const stage = $('[data-stickers]');
  if (stage) {
    onceVisible(stage, () => stage.classList.add('in'), .25);
    const ph = $('.st-phone', stage);
    if (!RM) {
      const upd = () => {
        const r = stage.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) return;
        const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1) - .5;
        ph.style.setProperty('--ry', `${(p * 46).toFixed(1)}deg`);
        ph.style.setProperty('--rz', `${(p * -10).toFixed(1)}deg`);
      };
      scrollHooks.push(upd);
      upd();
    }
  }

  /* ---------- иконки там, где много однотипного ---------- */
  const icon = (id, cls = 'ic') => {
    const s = svgEl('svg', { class: cls, 'aria-hidden': 'true' });
    svgEl('use', { href: `#ic-${id}` }, s);
    return s;
  };
  const PHR_IC = {
    'Benim adım Timur.': 'tag', 'Adım Timur.': 'tag', 'Ben Timur.': 'person', 'Adın ne?': 'ask', 'Adınız ne?': 'ask',
    'Memnun oldum.': 'smile', 'Ben de memnun oldum.': 'smile', 'Kaç yaşındasın?': 'ask', 'Kaç yaşındasınız?': 'ask',
    'Yirmi yaşındayım.': 'cake', 'Yaşım yirmi.': 'cake', 'Nerelisin?': 'ask', 'Nerelisiniz?': 'ask', 'Kazakistanlıyım.': 'pin',
    "Kazakistan'dan geliyorum.": 'plane', "Almatı'da doğdum.": 'seed', "Çimkent'te büyüdüm.": 'seed', "Antalya'da yaşıyorum.": 'home'
  };
  $$('.phr li').forEach(li => { const b = $('b', li); const id = b && PHR_IC[b.textContent.trim()]; if (id) li.appendChild(icon(id)); });
  const prependIcons = (sel, ids, cls) => $$(sel).forEach((n, k) => { if (ids[k]) n.prepend(icon(ids[k], cls)); });
  prependIcons('.stats article', ['book', 'chat', 'puzzle', 'medal', 'case', 'grid'], 'ic ic-big');
  prependIcons('.cult article', ['person', 'clock', 'tea'], 'ic ic-corner');
  prependIcons('.steps article', ['stairs', 'book', 'puzzle'], 'ic ic-step');
  prependIcons('.qa summary', ['infinity', 'seed', 'stairs', 'medal', 'phone', 'card'], 'ic ic-q');

  /* растения растут по уровням программы */
  $$('.timeline > li').forEach((li, k) => {
    const host = $(':scope > div', li);
    const s = svgEl('svg', { class: 'tl-plant', viewBox: '0 0 60 80', 'aria-hidden': 'true' });
    const h = 18 + k * 9;
    svgEl('path', { d: `M30 72V${72 - h}`, stroke: '#7D9E42', 'stroke-width': 2.5, 'stroke-linecap': 'round', fill: 'none' }, s);
    for (let j = 0; j <= k; j++) {
      const y = 70 - (j + 1) * (h / (k + 1.4));
      const side = j % 2 ? 1 : -1, size = 16 + k * .8;
      const g = svgEl('g', { transform: `translate(30 ${y.toFixed(1)}) rotate(${side * 58})` }, s);
      svgEl('use', { href: j % 2 ? '#leaf' : '#leaf2', x: -size / 2, y: -size, width: size, height: size, class: 'tl-leaf', style: `--d:${j * 90}ms` }, g);
    }
    svgEl('path', { d: 'M18 72h24l-3 7H21z', fill: 'url(#gStone)', stroke: '#B8BEC6', 'stroke-width': 1 }, s);
    host.prepend(s);
  });

  /* ---------- «остаться на 1-м пути» ---------- */
  const stay = $('[data-stay]');
  if (stay) {
    const lines = ['Мехмет одобряет.', 'Сорок вкладок уже ждут.', 'Ладно. Урок про знакомство всё равно твой.'];
    let k = 0;
    stay.addEventListener('click', () => { toast(lines[k++ % lines.length]); stay.animate && !RM && stay.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 350 }); });
  }

  /* ---------- липкая кнопка ---------- */
  const sticky = $('[data-sticky]');
  if (sticky && 'IntersectionObserver' in window) {
    const state = { hero: true, price: false, final: false };
    const link = $('a', sticky);
    const apply = () => {
      const on = !state.hero && !state.price && !state.final;
      sticky.classList.toggle('on', on);
      sticky.setAttribute('aria-hidden', String(!on));
      link.tabIndex = on ? 0 : -1;
    };
    const watch = (sel, key) => {
      const n = $(sel);
      if (!n) return;
      new IntersectionObserver(es => { state[key] = es[0].isIntersecting; apply(); }, { threshold: 0 }).observe(n);
    };
    watch('.hero', 'hero'); watch('.tariffs', 'price'); watch('#final', 'final');
  }
})();
