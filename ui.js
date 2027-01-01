/* Shared helpers: DOM, saved data, words, sounds, tree diagram, routes. */
(function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  /* append() would print "null" or "[object ...]" for empty or grouped children: flatten and skip them */
  const nativeAppend = Element.prototype.append;
  Element.prototype.append = function (...kids) {
    return nativeAppend.apply(this, kids.flat(Infinity).filter(k => k !== null && k !== undefined && k !== false));
  };
  function build(el, attrs, kids) {
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'html') el.innerHTML = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    const put = c => {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(put);
      else el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    put(kids);
    return el;
  }
  const h = (tag, attrs, ...kids) => build(document.createElement(tag), attrs, kids);
  const s = (tag, attrs, ...kids) => build(document.createElementNS(SVGNS, tag), attrs, kids);

  /* ---------- saved data (this browser only) ---------- */
  const KEY = 'drshare-bronch-v1';
  const defaults = () => ({ lang: 'en', theme: 'light', sound: true, facing: false, items: {}, history: [], highs: {}, edits: {}, reviewed: {}, mcq: [], ct: [], last: null, daily: null });
  let db = defaults();
  try { db = Object.assign(db, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch (e) { return false; } };
  const store = {
    get db() { return db; },
    save,
    replace(data) { db = Object.assign(defaults(), data); save(); },
    reset() { db = defaults(); save(); },
    /* spaced repetition box 0..5 */
    mark(key, ok) {
      const it = db.items[key] || { box: 0, seen: 0, right: 0 };
      it.seen++; if (ok) it.right++;
      it.box = ok ? Math.min(5, it.box + 1) : Math.max(0, it.box - 2);
      it.at = Date.now();
      db.items[key] = it; save();
    },
    addScore(mode, score, total) { db.history.push({ mode, score, total, at: Date.now() }); db.history = db.history.slice(-60); save(); },
    high(game, score) { const old = db.highs[game] || 0; if (score > old) { db.highs[game] = score; save(); return true; } return false; }
  };

  const t = k => (I18N[db.lang] && I18N[db.lang][k]) || I18N.en[k] || k;
  /* pick from [English, Khmer, French] */
  const L = list => list[{ en: 0, km: 1, fr: 2 }[db.lang] || 0] || list[0];

  const segments = () => AIRWAY.branches.filter(b => b.seg);
  const branch = id => AIRWAY.branches.find(b => b.id === id);
  function card(id) {
    let base = AIRWAY.cards[id];
    if (!base) {
      const v = LEARN.variants.flatMap(x => x.add || []).find(x => x.id === id);
      base = { name: v ? (v.label || v.code || id) : id, km: '', look: '', outside: '', ct: '', problems: '', variants: '', nodes: '', source: '' };
    }
    return Object.assign({}, base, (window.PUBLISHED && PUBLISHED.cards && PUBLISHED.cards[id]) || {}, db.edits[id] || {});
  }
  const label = id => { const b = branch(id), c = card(id); return b && b.code ? b.code + ' · ' + c.name : c.name; };
  const short = id => { const b = branch(id); return (b && b.code) || card(id).name; };
  const shuffle = a => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- sounds, generated in the browser ---------- */
  let ac = null;
  function tone(freq, at, dur, type, vol, to) {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + at;
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  /* the patient's voice: made-up body sounds with no words, so they work in every language.
     A band-passed noise burst is air, a buzzing tone through two formant filters is a voiced vowel. */
  let noiseBuf = null, pv = 1; /* pv = voice pitch: 1 = deeper voice, about 1.6 = higher voice */
  function hiss(at, dur, f0, f1, q, vol, att) {
    if (!noiseBuf) { noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 1.5), ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const t0 = ac.currentTime + at, src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + (att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start(t0, Math.random() * 0.4); src.stop(t0 + dur + 0.02);
  }
  function vowel(at, dur, f0, f1, forms, vol, vib) {
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(), att = Math.min(0.05, dur * 0.3);
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0 * pv, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1 * pv, t0 + dur);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f0 * pv * 0.025; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.setValueAtTime(vol, t0 + dur * 0.65); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
    forms.forEach(([hz, q, a]) => {
      const bp = ac.createBiquadFilter(), fg = ac.createGain();
      bp.type = 'bandpass'; bp.frequency.value = hz * (pv > 1 ? 1.15 : 1); bp.Q.value = q; fg.gain.value = a * 2.5;
      o.connect(bp); bp.connect(fg); fg.connect(g);
    });
    g.connect(ac.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  const body = {
    cough() { const n = Math.random() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) { const t = i * 0.21, v = 1 - i * 0.2; hiss(t, 0.03, 3000, 2200, 2, 0.06 * v); hiss(t + 0.01, 0.17, 1800, 700, 0.8, 0.28 * v, 0.006); hiss(t + 0.01, 0.2, 600, 400, 1, 0.3 * v); vowel(t + 0.02, 0.17, 190, 120, [[700, 5, 1], [1150, 6, 0.8]], 0.3 * v); } },
    gag() { for (let i = 0; i < 3; i++) { const t = i * 0.3; vowel(t, 0.26, 95, 55, [[450, 4, 1.5], [900, 5, 1]], 0.2); hiss(t, 0.26, 500, 300, 1.2, 0.35, 0.1); } hiss(0.9, 0.15, 2000, 1000, 0.9, 0.25); },
    gasp() { hiss(0, 0.5, 700, 2300, 1.3, 0.6, 0.3); vowel(0.5, 0.35, 230, 190, [[800, 5, 1], [1300, 6, 0.8]], 0.16); },
    groan() { vowel(0, 0.75, 135, 95, [[450, 5, 1.4], [950, 6, 1], [2400, 8, 0.2]], 0.22, true); hiss(0, 0.7, 1500, 900, 0.7, 0.05, 0.2); },
    eee() { vowel(0, 1.6, 170, 165, [[280, 7, 1.6], [2250, 9, 1.2], [3000, 9, 0.5]], 0.2, true); }
  };
  const sound = {
    patient(scale) { pv = scale || 1; },
    play(kind, value) {
      if (!db.sound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume();
        if (kind === 'bump') { tone(140, 0, 0.16, 'square', 0.12, 55); }
        else if (kind === 'good') { tone(660, 0, 0.12, 'triangle', 0.18); tone(990, 0.1, 0.18, 'triangle', 0.18); }
        else if (kind === 'bad') { tone(300, 0, 0.18, 'sawtooth', 0.1, 200); tone(200, 0.17, 0.25, 'sawtooth', 0.1, 120); }
        else if (kind === 'win') { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2, 'triangle', 0.18)); }
        else if (kind === 'lose') { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.2, 0.3, 'sine', 0.18)); }
        else if (kind === 'grab') { tone(200, 0, 0.1, 'square', 0.1, 900); tone(1200, 0.12, 0.16, 'triangle', 0.15); }
        else if (kind === 'tick') { tone(1500, 0, 0.04, 'sine', 0.07); }
        else if (kind === 'go') { tone(440, 0, 0.12, 'square', 0.08); tone(440, 0.2, 0.12, 'square', 0.08); tone(880, 0.4, 0.25, 'square', 0.09); }
        else if (kind === 'oximeter') { tone(480 + Math.max(0, value - 70) * 14, 0, 0.09, 'sine', 0.09); }
        else if (body[kind]) body[kind]();
      } catch (e) { /* no audio */ }
    }
  };

  /* ---------- tree diagram (front view: patient's right on the left) ---------- */
  function tree(model, opt) {
    opt = opt || {};
    const branches = model.branches.filter(b => b.map);
    const startOf = b => b.mapStart || (model.byId[b.parent] && model.byId[b.parent].map) || b.map;
    const svg = s('svg', { viewBox: opt.upper === false ? '2 8 108 108' : '2 -10 108 126', class: 'tree' + (opt.small ? ' small' : '') });
    const lines = {}, points = {};
    if (opt.lungs) svg.appendChild(s('path', { class: 'lungs', d: 'M40 24 C18 26 4 56 6 98 C16 112 34 114 46 106 C48 80 46 44 40 24 Z M62 24 C86 26 108 56 106 98 C96 112 76 114 60 108 C62 98 52 90 56 76 C60 62 60 40 62 24 Z' }));
    const under = s('g'); svg.appendChild(under);
    branches.forEach(b => {
      const a = startOf(b), z = b.map;
      const w = b.lobe === 'upper' || b.id === 'trachea' ? 3.4 : b.kind === 'main' ? 2.9 : b.seg ? 1.5 : 2.2;
      const line = s('line', { x1: a[0], y1: a[1], x2: z[0], y2: z[1], stroke: AIRWAY.LOBES[b.lobe || 'central'].color, 'stroke-width': w, class: 'br' + (b.post ? ' post' : ''), 'data-id': b.id });
      lines[b.id] = line; points[b.id] = [a, z];
      under.appendChild(line);
      if (opt.labels !== false && (b.seg || b.id === 'rmb' || b.id === 'lmb' || b.id === 'bi')) {
        const dx = z[0] - a[0], dy = z[1] - a[1];
        let x, y, anchor = 'middle';
        if (b.seg) { x = z[0] + (Math.abs(dx) > 7 ? Math.sign(dx) * 1 : 0); y = z[1] + (dy < -5 ? -2 : Math.abs(dx) > 7 ? -1.6 : 4.4); if (Math.abs(dx) > 7) anchor = dx < 0 ? 'start' : 'end'; }
        else { x = (a[0] + z[0]) / 2 + (b.id === 'lmb' ? 5 : -4); y = (a[1] + z[1]) / 2 + (b.id === 'lmb' ? -1 : 1); anchor = b.id === 'lmb' ? 'start' : 'end'; }
        svg.appendChild(s('text', { x, y, 'text-anchor': anchor, class: 'tl', 'data-id': b.id }, b.code));
      }
      if (opt.onPick) {
        const hitLine = s('line', { x1: (a[0] * 2 + z[0]) / 3, y1: (a[1] * 2 + z[1]) / 3, x2: z[0], y2: z[1], class: 'hit' });
        hitLine.addEventListener('click', () => opt.onPick(b.id));
        hitLine.appendChild(s('title', {}, card(b.id).name));
        svg.appendChild(hitLine);
      }
    });
    if (opt.side !== false) svg.append(s('text', { x: 6, y: 18, class: 'side' }, 'R'), s('text', { x: 103, y: 18, class: 'side' }, 'L'));
    const marks = s('g'); svg.appendChild(marks);
    const pos = s('g', { class: 'pos', style: 'display:none' }, s('circle', { r: 3.4 }), s('path', { d: 'M0 -7 L3 -2.6 L-3 -2.6 Z' }));
    svg.appendChild(pos);
    return {
      el: svg, marks, lines, points,
      at(id, f) { const p = points[id]; return p ? [p[0][0] + (p[1][0] - p[0][0]) * f, p[0][1] + (p[1][1] - p[0][1]) * f] : null; },
      setPos(id, f, aim) {
        const p = this.at(id, f);
        for (const k in lines) lines[k].classList.toggle('aim', k === aim);
        if (!p) { pos.style.display = 'none'; return; }
        const [a, z] = points[id];
        const ang = Math.atan2(z[1] - a[1], z[0] - a[0]) * 180 / Math.PI + 90;
        pos.style.display = '';
        pos.setAttribute('transform', `translate(${p[0]} ${p[1]}) rotate(${ang})`);
      },
      flag(id, cls, on) {
        if (lines[id]) lines[id].classList.toggle(cls, on !== false);
        svg.querySelectorAll(`text[data-id="${id}"]`).forEach(e => e.classList.toggle(cls, on !== false));
      }
    };
  }

  /* ---------- pages ---------- */
  const views = {};
  let cleanup = null;
  const NAV = [
    ['home', 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10'],
    ['map', 'M10 3h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4zM12 7v5M5 17v-5h14v5M12 12v5'],
    ['patho', 'M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M20 20l-4-4M8 11h6M11 8v6'],
    ['patient', 'M12 7m-3.500 0a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0-7 0M5 21c0-4 3-7 7-7s7 3 7 7'],
    ['live', 'M3 7h12v10H3zM15 11l6-3v8l-6-3'],
    ['library', 'M5 4h4v16H5zM11 4h4v16h-4zM17 5l3 .8-3 14-3-.8'],
    ['install', 'M12 3v12M8 11l4 4 4-4M5 21h14'],
    ['account', 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 10m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6.500 19c1-3 3-4 5.500-4s4.500 1 5.500 4'],
    ['buy', 'M12 3l2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100L3.200 9.500l6.100-.9z'],
    ['admin', 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4'],
    ['sim', 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 12m-3.5 0a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0'],
    ['atlas', 'M12 3v8M12 11l-5 5v5M12 11l5 5v5M7 16l-4 1M17 16l4 1'],
    ['airmap', 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14'],
    ['orient', 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0M15.500 8.500l-2 5-5 2 2-5z'],
    ['games', 'M7 8h10a5 5 0 0 1 5 5v1a3.5 3.5 0 0 1-6.3 2.1L15 15H9l-.7 1.1A3.5 3.5 0 0 1 2 14v-1a5 5 0 0 1 5-5zM7 11v4M5 13h4M16 12h.01M18 14h.01'],
    ['quiz', 'M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0'],
    ['inspect', 'M9 6h12M9 12h12M9 18h12M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17'],
    ['ct', 'M4 4h16v16H4zM12 7c-4 0-6 3-6 7 0 2 3 3 4 1V9M12 7c4 0 6 3 6 7 0 2-3 3-4 1V9'],
    ['nodes', 'M7 7m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M17 9m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M10 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9.500 8.500l5 .5M8 10l1.500 5'],
    ['variants', 'M6 3v12M18 3v4c0 5-12 4-12 8v6M6 15a3 3 0 1 0 .1 0M18 3h.01'],
    ['lungus', 'M12 4v7M12 11c-2-3-6-3-7 1-1 4-1 7 2 8 2 .5 4-1 5-4M12 11c2-3 6-3 7 1 1 4 1 7-2 8-2 .5-4-1-5-4M9 3h6'],
    ['chestct', 'M3 5h18v14H3zM12 8v10M12 11c-2-2-6-2-6 2 0 3 3 4 4 2M12 11c2-2 6-2 6 2 0 3-3 4-4 2'],
    ['chestx', 'M4 3h16v18H4zM12 6v13M8 8c2 0 3 .5 4 2M16 8c-2 0-3 .5-4 2M7 12c2 0 4 .5 5 2M17 12c-2 0-4 .5-5 2M8 16c1.500 0 3 .3 4 1.500M16 16c-1.500 0-3 .3-4 1.500'],
    ['lessons', 'M4 4h6a3 3 0 0 1 2 2 3 3 0 0 1 2-2h6v15h-6a3 3 0 0 0-2 2 3 3 0 0 0-2-2H4zM12 6v15'],
    ['scan3d', 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10'],
    ['explore', 'M12 3a3 3 0 1 0 .1 0M12 9v7M7 11l5-1 5 1M9 21l3-5 3 5M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4'],
    ['scope3d', 'M7 3h6v8H7zM10 11v3M10 14c0 5 4 5 8 5M4 21h16M17 5h4v7h-4z'],
    ['report', 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7'],
    ['edit', 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4'],
    ['about', 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 11v6M12 7h.01']
  ];
  const MENU = [['', ['home', 'map']], ['learn', ['explore', 'orient', 'lessons','patho', 'sim', 'airmap', 'atlas', 'inspect', 'nodes', 'variants', 'ct', 'lungus', 'chestct', 'chestx', 'scope3d', 'scan3d']], ['practise', ['quiz', 'games', 'library']], ['clinic', ['patient', 'live', 'report']], ['settings', ['account', 'buy', 'admin', 'edit', 'install', 'about']]];
  const icon = d => s('svg', { viewBox: '0 0 24 24', class: 'ic', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, s('path', { d }));
  const navIcon = name => icon((NAV.find(n => n[0] === name) || NAV[0])[1]);

  function route() {
    const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
    /* password first: until someone signs in, only Account and Buy open; remember the page they wanted */
    if (window.Auth && Auth.gateOn() && name !== 'account' && name !== 'buy') {
      try { if (name && name !== 'home') sessionStorage.setItem('drshare-bronch-next', location.hash); } catch (e) { /* private mode */ }
      location.replace('#/account');
      return;
    }
    const view = views[name] ? name : 'home';
    if (cleanup) { cleanup(); cleanup = null; }
    const main = document.getElementById('main');
    main.textContent = '';
    main.className = 'page-' + view;
    document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === view));
    document.body.classList.remove('menu-open');
    cleanup = views[view](main, arg) || null;
    window.scrollTo(0, 0);
  }

  function chrome() {
    document.documentElement.dataset.theme = db.theme;
    document.documentElement.lang = db.lang;
    const link = name => h('a', { href: '#/' + name, 'data-nav': name }, navIcon(name), h('span', {}, t(name)));
    const admin = !!(window.Auth && Auth.isAdmin());
    const gated = !!(window.Auth && Auth.gateOn());
    const side = document.getElementById('side'), bar = document.getElementById('bar');
    side.textContent = ''; bar.textContent = '';
    side.append(...(gated ? [['', ['account', 'buy']]] : MENU).map(([group, names]) => [group ? h('b', { class: 'nav-group' }, t(group)) : null, names.filter(n => (admin || (n !== 'admin' && n !== 'edit')) && (n !== 'buy' || !(window.Auth && Auth.user()))).map(link)]));
    bar.append(...(gated ? ['account', 'buy'] : ['home', 'patho', 'patient', 'sim']).map(link), ...(gated ? [] : [h('button', { onclick: () => document.body.classList.toggle('menu-open') }, icon('M4 6h16M4 12h16M4 18h16'), h('span', {}, t('more')))]));
    const tools = document.getElementById('tools');
    tools.textContent = '';
    const langSelect = h('select', { class: 'chip lang', title: t('language'), 'aria-label': t('language'), onchange: e => { db.lang = e.target.value; save(); chrome(); route(); } },
      h('option', { value: 'en' }, 'EN'), h('option', { value: 'km' }, 'ខ្មែរ'), h('option', { value: 'fr' }, 'FR'));
    langSelect.value = db.lang;
    Translate.set(db.lang);
    const user = window.Auth && Auth.user();
    tools.append(
      langSelect,
      h('button', { class: 'chip opt', title: t('sound'), onclick: () => { db.sound = !db.sound; save(); chrome(); } }, icon(db.sound ? 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6.500a8 8 0 0 1 0 11' : 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6')),
      h('button', { class: 'chip opt', title: t('theme'), onclick: () => { db.theme = db.theme === 'dark' ? 'light' : 'dark'; save(); chrome(); } }, icon('M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z')),
      h('a', { class: 'chip who' + (user ? ' on' : ''), href: '#/account', title: t('account'), 'aria-label': t('account') }, navIcon('account'), user ? h('span', { 'data-notr': true }, user.name.slice(0, 10)) : null)
    );
    /* on narrow phones these two switches live in the "More" menu */
    side.append(h('div', { class: 'menu-switches' },
      h('button', { class: 'chip', onclick: () => { db.sound = !db.sound; save(); chrome(); } }, icon(db.sound ? 'M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6' : 'M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6'), h('span', {}, t('sound'))),
      h('button', { class: 'chip', onclick: () => { db.theme = db.theme === 'dark' ? 'light' : 'dark'; save(); chrome(); } }, icon('M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z'), h('span', {}, t('theme')))));
    document.getElementById('foot').textContent = t('disclaimer');
  }

  function toast(msg) {
    const el = h('div', { class: 'toast', role: 'status' }, msg);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  window.UI = { h, s, store, t, L, sound, tree, views, route, chrome, toast, icon, navIcon, card, branch, label, short, segments, shuffle, pick };
})();
