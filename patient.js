/* Patient guide: animated doctor and patient, plain words and audio in three languages. */
(function () {
  const { h, store, views, toast, L } = UI;
  const W = 640, H = 360, SHIFT = 26;
  const LANGS = [['en', 'English'], ['km', 'ខ្មែរ'], ['fr', 'Français']];

  /* ---------- drawing ---------- */
  function round(g, x, y, w, ht, r, fill, stroke) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + ht, r); g.arcTo(x + w, y + ht, x, y + ht, r); g.arcTo(x, y + ht, x, y, r); g.arcTo(x, y, x + w, y, r);
    g.closePath();
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
  }
  const circle = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); };
  const line = (g, pts, width, color) => {
    g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
  };
  const curve = (g, a, b, c, d, width, color) => { g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.stroke(); };

  /* a standing member of the team */
  function person(g, x, y, o, t) {
    const sway = Math.sin(t * 1.6 + x) * 1.5;
    line(g, [x - 14, y + 92, x - 16, y + 150], 17, '#274466'); line(g, [x + 14, y + 92, x + 16, y + 150], 17, '#274466');
    round(g, x - 21, y + 146, 26, 10, 4, '#1b2c44'); round(g, x + 6, y + 146, 26, 10, 4, '#1b2c44');
    round(g, x - 30, y + 6, 60, 96, 18, o.coat, '#b9c9dc');
    line(g, [x, y + 16, x, y + 96], 1.5, '#b9c9dc');
    g.beginPath(); g.moveTo(x - 12, y + 6); g.lineTo(x, y + 30); g.lineTo(x + 12, y + 6); g.closePath(); g.fillStyle = o.shirt; g.fill();
    const hx = x + sway * 0.4, hy = y - 22;
    circle(g, hx, hy, 25, o.skin);
    g.fillStyle = o.hair; g.beginPath(); g.arc(hx, hy - 4, 26, Math.PI * 0.98, Math.PI * 2.02); g.fill();
    if (o.cap) { g.fillStyle = o.cap; g.beginPath(); g.arc(hx, hy - 8, 26, Math.PI, Math.PI * 2); g.fill(); round(g, hx - 26, hy - 11, 52, 7, 3, o.cap); }
    const blink = (t * 1.1 + x) % 4 < 0.12;
    [-8, 8].forEach(d => { if (blink) line(g, [hx + d - 3, hy - 1, hx + d + 3, hy - 1], 2, '#1d2230'); else circle(g, hx + d, hy - 1, 2.6, '#1d2230'); });
    if (o.mask) { round(g, hx - 17, hy + 6, 34, 18 + (o.talk ? Math.abs(Math.sin(t * 11)) * 2 : 0), 7, '#8fd3e8', '#5fb3cc'); line(g, [hx - 17, hy + 10, hx - 24, hy + 2], 1.5, '#5fb3cc'); line(g, [hx + 17, hy + 10, hx + 24, hy + 2], 1.5, '#5fb3cc'); }
    else if (o.talk) { g.fillStyle = '#8c3b3b'; g.beginPath(); g.ellipse(hx, hy + 11, 6, 2 + Math.abs(Math.sin(t * 10)) * 4, 0, 0, 7); g.fill(); }
    else { g.beginPath(); g.arc(hx, hy + 6, 7, 0.2, Math.PI - 0.2); g.strokeStyle = '#8c3b3b'; g.lineWidth = 2; g.stroke(); }
    return { hx, hy };
  }
  const arm = (g, sx, sy, ex, ey, hx, hy, coat, skin) => { line(g, [sx, sy, ex, ey, hx, hy], 15, coat); circle(g, hx, hy, 8.5, skin); };

  function patient(g, o, t) {
    const sit = o.sit;
    const breathe = Math.sin(t * 1.9) * 3;
    const jerk = o.cough ? Math.max(0, Math.sin(t * 5)) ** 6 * 9 : 0;
    const hx = sit ? 258 : 232, hy = (sit ? 172 : 205) - jerk;
    g.save();
    g.translate(SHIFT, 0);
    /* couch */
    round(g, 200, 262, 330, 24, 10, '#2f6f8f'); line(g, [225, 286, 225, 330], 9, '#33475f'); line(g, [505, 286, 505, 330], 9, '#33475f');
    g.save(); g.translate(238, 262); g.rotate(sit ? -1.05 : -0.42); round(g, -50, -8, 96, 17, 8, '#2f6f8f'); g.restore();
    round(g, hx - 40, hy + 8, 62, 26, 13, '#f4f7fb', '#cfdae8');
    /* body */
    g.beginPath();
    g.moveTo(hx + 8, hy + 30);
    g.quadraticCurveTo(sit ? 300 : 300, (sit ? 196 : 218) - breathe - jerk, 372, 238 - breathe);
    g.quadraticCurveTo(450, 238, 512, 246);
    g.lineTo(514, 264); g.lineTo(232, 266); g.closePath();
    g.fillStyle = '#7fb3d9'; g.fill(); g.strokeStyle = '#5b93bd'; g.lineWidth = 2; g.stroke();
    line(g, [hx + 12, hy + 24, hx + 40, hy + 40], 20, '#a9cde8');
    /* head */
    circle(g, hx, hy, 25, '#d9a074');
    g.fillStyle = '#2a1d18'; g.beginPath(); g.arc(hx - 3, hy - 3, 26, Math.PI * 0.72, Math.PI * 1.72); g.fill();
    const closed = o.sleepy ? Math.sin(t * 0.9) > -0.5 : (t % 3.7) < 0.13;
    [2, 17].forEach(d => { if (closed || o.cough) line(g, [hx + d - 3, hy - 6, hx + d + 3, hy - 6], 2, '#1d2230'); else circle(g, hx + d, hy - 6, 2.4, '#1d2230'); });
    const mouth = [hx + 12, hy + 9];
    g.fillStyle = '#8c3b3b'; g.beginPath(); g.ellipse(mouth[0], mouth[1], 6, o.open || o.cough ? 5 : 2, 0, 0, 7); g.fill();
    /* arm on the blanket, raised to signal */
    if (o.hand) { const up = Math.min(1, (t % 5) / 0.8) * (t % 5 < 3.4 ? 1 : 0); line(g, [300, 244, 334, 244 - up * 30, 330 + up * 14, 246 - up * 82], 14, '#a9cde8'); circle(g, 330 + up * 14, 246 - up * 82, 9, '#d9a074'); }
    else { line(g, [296, 240, 340, 252, 388, 250], 14, '#a9cde8'); circle(g, 394, 249, 8.5, '#d9a074'); }
    if (o.oxygen) { curve(g, [hx + 14, hy + 2], [hx + 30, hy + 26], [hx + 10, hy + 60], [200, 300], 3, '#4fc3a1'); }
    g.restore();
    return { hx: hx + SHIFT, hy, mouth: [mouth[0] + SHIFT, mouth[1]], nose: [hx + 15 + SHIFT, hy + 1] };
  }

  function vitals(g, t, alarm) {
    round(g, 486, 34, 132, 92, 10, '#0b1624', '#5b708f');
    g.beginPath();
    for (let x = 0; x <= 108; x += 3) {
      const p = ((x + t * 60) % 54) / 54;
      const y = p > 0.42 && p < 0.5 ? -20 : p >= 0.5 && p < 0.56 ? 9 : p > 0.68 && p < 0.8 ? -5 : 0;
      if (x) g.lineTo(498 + x, 70 + y); else g.moveTo(498 + x, 70 + y);
    }
    g.strokeStyle = '#46e08c'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#6fd0ff'; g.font = 'bold 20px system-ui'; g.fillText('SpO₂ ' + (alarm ? 93 : 98), 500, 112);
    circle(g, 600, 50, 5, Math.sin(t * 7.5) > 0.6 ? '#ff6b6b' : '#5a2c34');
    line(g, [552, 126, 552, 300], 6, '#5b708f'); line(g, [530, 302, 574, 302], 7, '#5b708f');
  }

  let screenPic = null;
  function tower(g, t, show) {
    round(g, 18, 30, 128, 108, 10, '#0b1624', '#5b708f');
    line(g, [82, 140, 82, 300], 8, '#5b708f'); round(g, 48, 196, 70, 18, 5, '#43597a'); round(g, 48, 228, 70, 18, 5, '#43597a'); line(g, [52, 304, 112, 304], 8, '#5b708f');
    if (!show) { g.fillStyle = '#33475f'; g.font = '13px system-ui'; g.fillText('STANDBY', 54, 88); return; }
    if (!screenPic) screenPic = PathoPaint.picture(show === 'sample' ? PATHO[3].spec : PATHO[1].spec, 150);
    const z = 1 + Math.sin(t * 0.8) * 0.12;
    g.save(); g.beginPath(); g.arc(82, 84, 48, 0, 7); g.clip();
    g.translate(82 + Math.sin(t * 1.3) * 3, 84); g.scale(z, z); g.drawImage(show === 'sample' ? PathoPaint.picture(PATHO[3].spec, 150) : screenPic, -50, -50, 100, 100); g.restore();
    if (show === 'sample') {
      const open = Math.abs(Math.sin(t * 2)) * 8, reach = 12 + Math.sin(t * 2) * 8;
      line(g, [82, 134, 84, 112 - reach], 4, '#cfd8e3');
      line(g, [84, 112 - reach, 84 - open, 100 - reach], 3, '#cfd8e3'); line(g, [84, 112 - reach, 84 + open, 100 - reach], 3, '#cfd8e3');
    }
  }

  function badge(g, x, y, kind) {
    circle(g, x, y, 30, '#ffffff');
    g.save(); g.translate(x, y);
    if (kind === 'food') { round(g, -13, -4, 26, 14, 6, '#d59b50'); line(g, [-15, -9, 15, -9], 4, '#8a5a2b'); }
    if (kind === 'drink') { g.beginPath(); g.moveTo(-10, -12); g.lineTo(10, -12); g.lineTo(7, 14); g.lineTo(-7, 14); g.closePath(); g.fillStyle = '#7cc7f2'; g.fill(); }
    if (kind === 'car') { round(g, -17, -3, 34, 13, 5, '#4b6b92'); round(g, -9, -12, 18, 10, 4, '#4b6b92'); circle(g, -9, 11, 4.5, '#1b2c44'); circle(g, 9, 11, 4.5, '#1b2c44'); }
    if (kind === 'clock') { g.beginPath(); g.arc(0, 0, 17, 0, 7); g.strokeStyle = '#274466'; g.lineWidth = 3; g.stroke(); line(g, [0, 0, 0, -11], 3, '#274466'); line(g, [0, 0, 8, 4], 3, '#274466'); }
    if (kind === 'phone') { round(g, -9, -16, 18, 32, 4, '#274466'); round(g, -6, -11, 12, 20, 2, '#7cc7f2'); }
    if (kind === 'warn') { g.beginPath(); g.moveTo(0, -17); g.lineTo(18, 14); g.lineTo(-18, 14); g.closePath(); g.fillStyle = '#f59e0b'; g.fill(); g.fillStyle = '#1b2c44'; g.font = 'bold 18px system-ui'; g.textAlign = 'center'; g.fillText('!', 0, 10); }
    if (kind === 'house') { g.beginPath(); g.moveTo(-18, 0); g.lineTo(0, -16); g.lineTo(18, 0); g.closePath(); g.fillStyle = '#e2704a'; g.fill(); round(g, -13, -2, 26, 17, 2, '#274466'); }
    g.restore();
    if (kind === 'food' || kind === 'drink' || kind === 'car') { g.beginPath(); g.arc(x, y, 30, 0, 7); g.strokeStyle = '#e0413a'; g.lineWidth = 5; g.stroke(); line(g, [x - 21, y - 21, x + 21, y + 21], 5, '#e0413a'); }
  }

  function draw(g, scene, t, talking) {
    const wall = g.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#dcebf7'); wall.addColorStop(1, '#c3d9ec');
    g.fillStyle = wall; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8fa9c2'; g.fillRect(0, 304, W, H - 304);
    for (let x = 0; x < W; x += 64) line(g, [x, 304, x - 30, H], 1, '#7f99b3');

    const procedure = scene === 'insert' || scene === 'cough' || scene === 'sample';
    const wired = procedure || scene === 'monitor' || scene === 'sedation' || scene === 'spray';
    if (procedure || scene === 'spray' || scene === 'monitor' || scene === 'sedation') tower(g, t, scene === 'sample' ? 'sample' : procedure ? 'view' : '');
    if (wired) vitals(g, t, scene === 'cough');
    else {
      round(g, 500, 40, 96, 76, 8, '#f8fbff', '#9fb6cf'); line(g, [548, 56, 548, 100], 8, '#e0413a'); line(g, [526, 78, 570, 78], 8, '#e0413a');
    }

    const doctorX = procedure || scene === 'spray' ? 175 : scene === 'recover' ? 150 : 140;
    const doctor = person(g, doctorX, 140, { coat: '#ffffff', shirt: '#2f9e8f', skin: '#c98d63', hair: '#1f1612', cap: wired ? '#2f9e8f' : null, mask: wired, talk: talking }, t);
    const p = patient(g, {
      sit: scene === 'consent' || scene === 'prepare' || scene === 'recover' || scene === 'home',
      sleepy: scene === 'sedation' || procedure, cough: scene === 'cough', hand: scene === 'insert' || scene === 'phrase-hand',
      open: scene === 'spray' || scene === 'insert', oxygen: scene === 'monitor' || procedure
    }, t);

    if (procedure) {
      const sx = doctorX + 28, sy = 172;
      arm(g, doctorX + 22, 160, doctorX + 50, 190, sx + 14, sy - 6, '#ffffff', '#c98d63');
      arm(g, doctorX - 4, 162, doctorX + 10, 206, p.nose[0] - 20, p.nose[1] - 14, '#ffffff', '#c98d63');
      round(g, sx + 6, sy - 26, 18, 34, 6, '#1f2937');
      curve(g, [sx + 14, sy - 26], [sx + 20, sy - 74], [p.nose[0] + 8, p.nose[1] - 66], [p.nose[0] - 1, p.nose[1] + 4 + Math.sin(t * 2.2) * 2], 6, '#111827');
      curve(g, [sx + 8, sy], [sx - 60, sy + 20], [150, 260], [112, 237], 4, '#374151');
    } else if (scene === 'spray') {
      const hx = p.mouth[0] - 38, hy = p.mouth[1] - 30;
      arm(g, doctorX + 22, 160, doctorX + 46, 188, hx - 4, hy + 6, '#ffffff', '#c98d63');
      round(g, hx - 8, hy - 8, 16, 26, 4, '#f1f5f9', '#64748b'); line(g, [hx + 6, hy - 8, hx + 18, hy - 2], 4, '#64748b');
      for (let i = 0; i < 16; i++) { const f = (t * 1.4 + i / 16) % 1; g.globalAlpha = 1 - f; circle(g, hx + 18 + f * 24, hy + f * 28 + Math.sin(i * 7) * f * 8, 2, '#3b82c4'); }
      g.globalAlpha = 1;
    } else if (scene === 'consent' || scene === 'prepare') {
      arm(g, doctorX + 22, 160, doctorX + 52, 196, doctorX + 66, 188, '#ffffff', '#c98d63');
      round(g, doctorX + 56, 168, 32, 42, 4, '#fdf6e3', '#b08d57');
      for (let i = 0; i < 4; i++) line(g, [doctorX + 61, 178 + i * 8, doctorX + 82, 178 + i * 8], 2, '#8b9bb0');
      arm(g, doctorX - 22, 162, doctorX - 40, 196, doctorX - 34, 222, '#ffffff', '#c98d63');
    } else {
      arm(g, doctorX + 22, 160, doctorX + 46, 200, doctorX + 52, 226, '#ffffff', '#c98d63');
      arm(g, doctorX - 22, 162, doctorX - 40, 196, doctorX - 34, 224, '#ffffff', '#c98d63');
    }

    if (scene === 'monitor' || scene === 'recover' || scene === 'sedation' || scene === 'cough') {
      const nx = 452;
      person(g, nx, 112, { coat: '#bfe3f5', shirt: '#ffffff', skin: '#e0ac82', hair: '#38231a', cap: '#ffffff', mask: wired, talk: false }, t);
      arm(g, nx - 20, 132, nx - 40, 176, 398 + SHIFT, 238, '#bfe3f5', '#e0ac82');
    }
    if (scene === 'monitor') { circle(g, 326, 232, 5, '#e0413a'); circle(g, 352, 228, 5, '#f59e0b'); curve(g, [326, 232], [406, 150], [460, 150], [500, 122], 2, '#475569'); curve(g, [352, 228], [410, 180], [470, 170], [500, 122], 2, '#475569'); round(g, 418, 242, 16, 12, 3, '#475569'); }
    if (scene === 'sedation') {
      line(g, [404, 66, 404, 300], 5, '#64748b'); round(g, 388, 56, 32, 48, 9, '#eaf6ff', '#64748b'); round(g, 392, 76, 24, 24, 6, '#9dd3f5');
      circle(g, 404, 108 + (t * 38) % 26, 2.6, '#3b82c4'); curve(g, [404, 134], [404, 190], [446, 220], [418, 248], 2.4, '#3b82c4');
      g.fillStyle = '#274466'; g.font = 'bold 18px system-ui';
      for (let i = 0; i < 3; i++) { const f = (t * 0.4 + i / 3) % 1; g.globalAlpha = 1 - f; g.fillText('z', p.hx + 26 + f * 30, p.hy - 22 - f * 40); }
      g.globalAlpha = 1;
    }
    if (scene === 'cough') for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc(p.mouth[0] + 6 + f * 34, p.mouth[1] - f * 20, 5 + f * 9, 0, 7); g.strokeStyle = '#4b6b92'; g.lineWidth = 2; g.stroke(); g.globalAlpha = 1; }
    if (scene === 'prepare') { const pulse = Math.sin(t * 3) * 2; badge(g, 334, 74 + pulse, 'food'); badge(g, 406, 74 - pulse, 'drink'); badge(g, 262, 74 - pulse, 'clock'); }
    if (scene === 'recover') { badge(g, 330, 80 + Math.sin(t * 3) * 2, 'drink'); badge(g, 262, 80 - Math.sin(t * 3) * 2, 'clock'); }
    if (scene === 'home') { badge(g, 262, 72 + Math.sin(t * 3) * 2, 'house'); badge(g, 334, 72 - Math.sin(t * 3) * 2, 'car'); badge(g, 406, 72 + Math.sin(t * 3) * 2, 'warn'); badge(g, 440, 154, 'phone'); }
    if (scene === 'consent') { round(g, 244, 52, 118, 56, 16, '#ffffff', '#9fb6cf'); g.fillStyle = '#274466'; g.font = 'bold 30px system-ui'; g.fillText('?', 270 + Math.sin(t * 3) * 2, 91); g.fillStyle = '#16a34a'; g.fillText('✓', 318, 91); }
    if (talking) {
      for (let i = 0; i < 3; i++) { const f = (t * 1.2 + i / 3) % 1; g.globalAlpha = 1 - f; g.beginPath(); g.arc(doctor.hx + 24, doctor.hy + 8, 8 + f * 22, -0.7, 0.7); g.strokeStyle = '#0f766e'; g.lineWidth = 3; g.stroke(); }
      g.globalAlpha = 1;
    }
  }

  /* put an animated scene into a page; returns {el, set(scene), talk(on), stop()} */
  function stage(first) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let scene = first, talking = false, raf = 0, begun = performance.now(), dead = false;
    const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* first choice: the shaded 3D clinic room (doctor3d.js); if the phone cannot do WebGL the flat picture below is used instead */
    if (window.Doctor3D) {
      const c3 = h('canvas', { class: 'stage', role: 'img', 'aria-label': 'Animated 3D doctor and patient' });
      const k3 = dpr > 1 ? 1.5625 : 1.25;   /* 1000 x 563 on a phone, 800 x 450 elsewhere: sharp enough and light for the graphics chip */
      c3.width = Math.round(W * k3); c3.height = Math.round(H * k3);
      let d3 = null;
      try { d3 = window.Doctor3D.create(c3); } catch (e) { d3 = null; }
      if (d3) {
        const paint3 = now => {
          if (dead) return;
          try { d3.draw(scene, still ? 1.2 : (now - begun) / 1000, talking); } catch (e) { console.warn('doctor3d', e); dead = true; return; }
          raf = requestAnimationFrame(paint3);
        };
        paint3(begun);
        return { el: c3, set(s) { scene = s; }, talk(on) { talking = on; }, stop() { dead = true; cancelAnimationFrame(raf); d3.dispose(); } };
      }
    }
    const el = h('canvas', { class: 'stage', role: 'img', 'aria-label': 'Animated doctor and patient' });
    el.width = W * dpr; el.height = H * dpr;
    const g = el.getContext('2d');
    const paint = now => {
      if (dead) return;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(g, scene, still ? 1.2 : (now - begun) / 1000, talking);
      raf = requestAnimationFrame(paint);
    };
    paint(begun);
    return { el, set(s) { scene = s; screenPic = null; }, talk(on) { talking = on; }, stop() { dead = true; cancelAnimationFrame(raf); } };
  }
  window.PatientScene = { stage };

  views.patient = main => {
    let lang = store.db.lang, i = 0, all = false, timer = null, current = null;
    const audio = new Audio();
    const scene = stage('consent');
    const title = h('h2', {}), words = h('p', { class: 'patient-text' }), note = h('p', { class: 'muted small' });
    const dots = h('div', { class: 'dots' });
    const playBtn = h('button', { class: 'btn accent big', onclick: () => { if (!audio.paused) { stopAudio(); } else say(GUIDE.steps[i]); } });
    const allBox = h('input', { type: 'checkbox', onchange: e => { all = e.target.checked; } });
    const langRow = h('div', { class: 'tabs', 'aria-label': 'Patient language' });
    const phrases = h('div', { class: 'phrase-grid' });
    const text = item => Object.assign({}, item, Content.text('guide:' + item.id));
    const li = () => ({ en: 0, km: 1, fr: 2 })[lang];

    const label = () => { playBtn.textContent = audio.paused ? '▶ Listen' : '■ Stop'; scene.talk(!audio.paused); };
    function stopAudio() { clearTimeout(timer); current = null; audio.pause(); if (window.speechSynthesis) speechSynthesis.cancel(); label(); }
    function noAudio(item) {
      /* last resort: a voice built into the phone or computer, if it has one for this language */
      const voices = window.speechSynthesis ? speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lang)) : [];
      if (!voices.length) { toast(lang === 'km' ? 'Khmer audio could not be loaded. Read the text to the patient.' : 'Audio is not available here.'); label(); return; }
      const u = new SpeechSynthesisUtterance(text(item).text[li()]);
      u.voice = voices[0]; u.lang = voices[0].lang; u.rate = 0.9;
      u.onstart = () => scene.talk(true);
      u.onend = () => scene.talk(false);
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
    function say(item) {
      stopAudio();
      current = item;
      audio.src = lang + '_' + item.id + '.mp3';
      const started = audio.play();
      if (started) started.catch(() => label());
    }
    audio.addEventListener('error', () => { if (current) { const item = current; current = null; audio.pause(); noAudio(item); label(); } });
    audio.addEventListener('play', label);
    audio.addEventListener('pause', label);
    audio.addEventListener('ended', () => {
      label();
      if (all && current && current.title && i < GUIDE.steps.length - 1) timer = setTimeout(() => { go(i + 1); say(GUIDE.steps[i]); }, 900);
    });

    function go(n) {
      i = Math.max(0, Math.min(GUIDE.steps.length - 1, n));
      const s = text(GUIDE.steps[i]);
      scene.set(s.scene);
      title.textContent = (i + 1) + '. ' + s.title[li()];
      words.textContent = s.text[li()];
      words.lang = lang; title.lang = lang;
      dots.querySelectorAll('button').forEach((d, k) => d.classList.toggle('on', k === i));
    }
    function setLang(next) {
      stopAudio();
      lang = next;
      langRow.textContent = '';
      langRow.append(...LANGS.map(([k, n]) => h('button', { class: 'tab' + (k === lang ? ' on' : ''), lang: k, onclick: () => setLang(k) }, n)));
      note.textContent = 'Computer-generated voice.';
      phrases.textContent = '';
      phrases.append(...GUIDE.phrases.map(p => h('button', { class: 'choice', lang, onclick: () => { scene.set(p.id === 'p08' || p.id === 'p10' ? 'insert' : p.id === 'p05' ? 'cough' : 'insert'); say(p); } }, '🔊 ' + text(p).text[li()])));
      go(i);
    }

    dots.append(...GUIDE.steps.map((s, k) => h('button', { 'aria-label': 'Step ' + (k + 1), onclick: () => { stopAudio(); go(k); } }, k + 1)));
    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, L(['Patient guide', 'ការណែនាំអ្នកជំងឺ', 'Guide du patient'])), h('p', {}, 'Show or play this to your patient before, during and after bronchoscopy.')),
      langRow,
      h('div', { class: 'guide' },
        h('div', { class: 'card' }, scene.el, dots),
        h('div', { class: 'card' }, title, words,
          h('div', { class: 'row' }, h('button', { class: 'btn', 'aria-label': 'Previous step', onclick: () => { stopAudio(); go(i - 1); } }, '‹'), playBtn, h('button', { class: 'btn', 'aria-label': 'Next step', onclick: () => { stopAudio(); go(i + 1); } }, '›')),
          h('label', { class: 'check' }, allBox, h('span', {}, 'Play all steps one after another')), note,
          h('p', { class: 'source' }, 'Draft wording. Adapt it to your hospital\'s own instructions and consent process. It does not replace a conversation with the patient.'))),
      h('div', { class: 'card' }, h('h2', {}, 'Quick phrases during the procedure'), phrases));
    setLang(lang);
    label();
    return () => { stopAudio(); scene.stop(); };
  };
})();
