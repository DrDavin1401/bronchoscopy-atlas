/* The virtual bronchoscope: one WebGL canvas reused by every page that needs it. */
(function () {
  const { h, t, sound, tree, card, branch, short } = UI;
  const { Model, Scope, pointOn, RAD } = Airway;
  const { Renderer, tube, blob, cords } = Render;
  const { sub, dot, len, norm, clamp } = Airway.V;

  let canvas = null, renderer = null, vesselBufs = null, cordBuf = null, nodeBufs = null;
  const cache = new Map();

  function ensureRenderer() {
    if (renderer) return renderer;
    canvas = h('canvas', { class: 'gl', width: 720, height: 720 });
    renderer = new Renderer(canvas);
    vesselBufs = AIRWAY.vessels.map(v => renderer.buffer(tube(v.pts, v.r, v.color)));
    cordBuf = renderer.buffer(cords(0.4), true);
    nodeBufs = {};
    LEARN.stations.forEach(s => { nodeBufs[s.id] = renderer.buffer(blob(s.pos, [0.34, 0.4, 0.34], s.ebus === 'No' ? [0.65, 0.65, 0.7] : [0.35, 0.95, 0.55], 0.12)); });
    return renderer;
  }

  /* build (or reuse) the 3D airway for a variant */
  async function load(id, progress) {
    ensureRenderer();
    if (cache.has(id)) return cache.get(id);
    const model = new Model(id);
    const fine = Math.min(window.innerWidth, window.innerHeight) < 600 ? 0.082 : 0.07;
    const mesh = await model.mesh(fine, progress);
    const entry = { model, buf: renderer.buffer(mesh), triangles: mesh.idx.length / 3 };
    cache.set(id, entry);
    while (cache.size > 3) {
      const old = [...cache.keys()].find(k => k !== 'normal' && k !== id);
      if (!old) break;
      renderer.free(cache.get(old).buf); cache.delete(old);
    }
    return entry;
  }

  function drawScene(entry, cam, o) {
    renderer.begin(cam);
    renderer.expose(o.ahead === undefined ? entry.model.ray(cam.pos, cam.f, 2.5) : o.ahead);
    renderer.draw(entry.buf, { collapse: o.collapse || 0 });
    if (o.gap !== undefined) { renderer.update(cordBuf, cords(o.gap).verts); renderer.draw(cordBuf); }
    (o.objects || []).forEach(b => renderer.draw(b));
    if (o.vessels) vesselBufs.forEach(b => renderer.draw(b, { xray: true, alpha: 0.2 }));
    if (o.nodes) LEARN.stations.forEach(s => { if (o.nodes === true || o.nodes === s.id) renderer.draw(nodeBufs[s.id], { xray: true, alpha: o.nodes === true ? 0.45 : 0.75 }); });
  }

  /* a still picture from a given place, for quiz and game questions */
  async function snapshot(id, f, opt) {
    opt = opt || {};
    const entry = await load(opt.variant || 'normal');
    const sc = new Scope(entry.model);
    sc.facing = !!opt.facing;
    sc.goTo(id, f);
    if (f === 1) sc.S = sc.total() - sc.D - (opt.back || 0);
    if (opt.roll) sc.roll = opt.roll;
    const cam = sc.camera();
    canvas.width = canvas.height = 600;
    drawScene(entry, cam, { gap: 0.4, collapse: opt.collapse || 0 });
    const out = document.createElement('canvas');
    out.width = out.height = 600;
    out.getContext('2d').drawImage(canvas, 0, 0, 600, 600);
    return { canvas: out, cam, entry, scope: sc, project: p => Renderer.project(cam, p) };
  }

  /* ---------- interactive view ---------- */
  function open(host, opt) {
    opt = opt || {};
    const state = {
      labels: opt.labels !== false, compass: opt.compass !== false, vessels: !!opt.vessels, nodes: opt.nodes || false, breathing: true,
      phonate: false, cough: 0, contacts: 0, time: 0, red: false, paused: false, auto: null, locked: false
    };
    let entry = null, scope = null, map = null, raf = 0, alive = true, lastT = 0, frame = 0, lastWhere = '', bannerTimer = 0, bumpAt = 0, eeeTimer = 0;
    const objects = [];
    const holds = {};

    const hud = h('canvas', { class: 'hud', width: 600, height: 600 });
    const red = h('div', { class: 'redout' });
    const loading = h('div', { class: 'loading' }, 'Building the airway…', h('b', {}, '0%'));
    const banner = h('div', { class: 'banner' });
    const stage = h('div', { class: 'scope', tabindex: 0, 'aria-label': 'Virtual bronchoscope view' }, hud, red, banner, loading);
    const where = h('div', { class: 'where' });
    const holdBtn = (key, text, glyph, cls) => {
      const b = h('button', { class: 'ctl ' + (cls || ''), 'data-hold': key, title: text }, h('i', {}, glyph), h('span', {}, text));
      const on = e => { e.preventDefault(); holds[key] = true; state.auto = null; try { b.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ } };
      const off = () => { holds[key] = false; };
      b.addEventListener('pointerdown', on);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => b.addEventListener(n, off));
      b.addEventListener('contextmenu', e => e.preventDefault());
      return b;
    };
    const knob = h('div', { class: 'knob' });
    const track = h('div', { class: 'track' }, knob);
    const lever = h('div', { class: 'lever' }, h('small', {}, t('tipDown')), track, h('small', {}, t('tipUp')));
    let dragging = false;
    const leverTo = e => {
      if (!scope || state.locked) return;
      const r = track.getBoundingClientRect();
      const v = clamp(((e.clientY - r.top) / r.height - 0.5) * 2, -1, 1);
      scope.flex = v * (v > 0 ? 120 : 90) * RAD; scope.trans = null; state.auto = null;
    };
    track.addEventListener('pointerdown', e => { dragging = true; try { track.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ } leverTo(e); });
    track.addEventListener('pointermove', e => { if (dragging) leverTo(e); });
    ['pointerup', 'pointercancel'].forEach(n => track.addEventListener(n, () => { dragging = false; }));

    const controls = h('div', { class: 'controls' },
      holdBtn('left', t('rotL'), '⟲'),
      h('div', { class: 'updown' }, holdBtn('fwd', t('advance'), '▲', 'go'), holdBtn('back', t('withdraw'), '▼')),
      holdBtn('right', t('rotR'), '⟳'),
      lever);

    const mapHost = h('div', { class: 'minimap' });
    const panel = h('div', { class: 'sim-panel' });
    const info = h('div', { class: 'sim-info' });
    const toggles = h('div', { class: 'toggles' });
    const topBar = h('div', { class: 'sim-top' });
    const root = h('div', { class: 'sim' },
      h('div', { class: 'sim-main' }, topBar, stage, where, controls),
      h('div', { class: 'sim-side' }, panel, mapHost, toggles, info));
    host.appendChild(root);

    function toggle(key, text) {
      const b = h('button', { class: 'chip' + (state[key] ? ' on' : ''), 'aria-pressed': !!state[key] }, text);
      b.addEventListener('click', () => { state[key] = !state[key]; b.classList.toggle('on', !!state[key]); b.setAttribute('aria-pressed', !!state[key]); });
      return b;
    }
    function buildToggles() {
      toggles.textContent = '';
      const lock = opt.lockAids;
      if (!lock) toggles.append(toggle('labels', t('labels')), toggle('compass', t('compass')), toggle('vessels', t('vessels')));
      /* the patient says "eee" again and again while this is on, and the cords stay closed */
      const eee = toggle('phonate', t('phonate'));
      eee.addEventListener('click', () => {
        clearInterval(eeeTimer);
        if (state.phonate) { sound.play('eee'); eeeTimer = setInterval(() => { if (state.phonate && alive) sound.play('eee'); else clearInterval(eeeTimer); }, 2100); }
      });
      toggles.append(toggle('breathing', t('breathing')), eee,
        h('button', { class: 'chip', onclick: () => { state.cough = 1; sound.play('cough'); } }, t('cough')));
      if (!lock) {
        const face = h('select', { 'aria-label': 'Operator position' },
          h('option', { value: '0' }, t('behind')), h('option', { value: '1' }, t('facing')));
        face.value = UI.store.db.facing ? '1' : '0';
        face.addEventListener('change', () => { UI.store.db.facing = face.value === '1'; UI.store.save(); if (scope) scope.facing = UI.store.db.facing; });
        toggles.append(face);
      }
    }
    buildToggles();

    function flash(msg, ms) { banner.textContent = msg; banner.classList.add('on'); bannerTimer = (ms || 1800) / 1000; }
    function bump(msg) {
      if (state.time - bumpAt < 0.9) return;
      bumpAt = state.time;
      state.contacts++;
      sound.play('bump');
      red.classList.add('hit'); setTimeout(() => red.classList.remove('hit'), 220);
      flash(msg);
      if (opt.onContact) opt.onContact(api);
      else if (Math.random() < 0.3) setTimeout(() => sound.play('groan'), 150); /* free scope: the patient grunts now and then */
    }

    /* drag on the picture: sideways rotates, down tips up (like the lever) */
    let drag = null;
    stage.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY, 0]; try { stage.setPointerCapture(e.pointerId); } catch (x) { /* synthetic event */ } stage.focus({ preventScroll: true }); });
    stage.addEventListener('pointermove', e => {
      if (!drag || !scope || state.locked) return;
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1];
      drag = [e.clientX, e.clientY, drag[2] + Math.abs(dx) + Math.abs(dy)];
      if (drag[2] < 4) return;
      state.auto = null;
      scope.rotate(dx * 0.008); scope.bend(dy * 0.008);
    });
    stage.addEventListener('pointerup', () => { drag = null; });
    stage.addEventListener('pointercancel', () => { drag = null; });
    stage.addEventListener('wheel', e => { e.preventDefault(); if (scope && !state.locked) { state.auto = null; advance(clamp(-e.deltaY * 0.0022, -0.4, 0.4)); } }, { passive: false });

    const KEYS = { ArrowUp: 'fwd', ArrowDown: 'back', ArrowLeft: 'left', ArrowRight: 'right', a: 'up', A: 'up', z: 'down', Z: 'down' };
    const key = on => e => {
      const k = KEYS[e.key];
      if (!k || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      e.preventDefault();
      holds[k] = on;
      if (on) state.auto = null;
    };
    const kd = key(true), ku = key(false), blur = () => { for (const k in holds) holds[k] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur);

    function advance(ds) {
      if (ds > 0 && state.phonate && scope.current() === 'larynx' && Math.abs(scope.camera().pos[1] - 11.9) < 0.75 && scope.camera().pos[1] > 11.9) {
        bump('The cords are closed. Stop saying "eee" and pass as they open.');
        return;
      }
      const ev = scope.move(ds);
      if (ev.contact) bump('You are on a carina. Rotate until the opening is at 12 o\'clock, then flex toward it.');
      if (ev.entered && opt.onEnter) opt.onEnter(ev.entered, api);
    }

    function setStart(id, f) {
      scope.goTo(id, f);
      state.auto = null; lastWhere = '';
    }

    async function setVariant(id, start) {
      loading.style.display = '';
      state.paused = true;
      try {
        entry = await load(id, p => { loading.lastChild.textContent = Math.round(p * 100) + '%'; });
      } catch (e) {
        loading.textContent = 'This device cannot show the 3D view (' + e.message + '). The Atlas still works.';
        return;
      }
      if (!alive) return;
      scope = new Scope(entry.model);
      scope.facing = opt.facing === undefined ? !!UI.store.db.facing : opt.facing;
      const st = start || entry.model.variant.start;
      scope.goTo(st.b, st.f);
      mapHost.textContent = '';
      map = tree(entry.model, { small: true, labels: opt.mapLabels !== false });
      mapHost.appendChild(map.el);
      stage.insertBefore(canvas, hud);
      loading.style.display = 'none';
      state.paused = false;
      lastWhere = '';
    }

    function size() {
      const w = stage.clientWidth;
      if (!w) return;
      const px = Math.round(clamp(w * Math.min(window.devicePixelRatio || 1, 2), 320, 900));
      if (canvas.width !== px) { canvas.width = canvas.height = px; }
      if (hud.width !== px) { hud.width = hud.height = px; }
    }

    function drawHud(cam) {
      const g = hud.getContext('2d'), W = hud.width, k = W / 600;
      g.clearRect(0, 0, W, W);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const m = entry.model;
      if (state.compass) {
        g.font = `700 ${19 * k}px Bahnschrift, "Segoe UI", sans-serif`;
        [['A', [0, 0, 1], 0.55], ['P', [0, 0, -1], 0.55], ['R', [-1, 0, 0], 0.55], ['L', [1, 0, 0], 0.55], ['Head', [0, 1, 0], 0.75], ['Feet', [0, -1, 0], 0.75]].forEach(([name, d, min]) => {
          const x = dot(d, cam.right), y = dot(d, cam.up), mag = Math.hypot(x, y);
          if (mag < min) return;
          const px = W / 2 + x / mag * W * 0.455, py = W / 2 - y / mag * W * 0.455;
          g.fillStyle = 'rgba(4,10,20,.72)';
          g.beginPath(); g.arc(px, py, (name.length > 1 ? 21 : 15) * k, 0, 7); g.fill();
          g.fillStyle = name.length > 1 ? '#94a3b8' : '#5eead4';
          g.font = `700 ${(name.length > 1 ? 13 : 19) * k}px Bahnschrift, "Segoe UI", sans-serif`;
          g.fillText(name, px, py + k);
        });
      }
      if (state.labels) {
        const list = (m.kids[scope.path[scope.path.length - 1]] || []).map(id => m.byId[id])
          .concat(m.branches.filter(b => b.label));
        const used = [];
        list.forEach(b => {
          const p = pointOn(b, Math.min(b.seg ? 0.75 : 0.9, b.length * 0.8));
          const q = Renderer.project(cam, p);
          if (!q || q.r > 0.92 || len(sub(p, cam.pos)) > 5.2 || !m.sees(cam.pos, p, 0.45)) return;
          const text = b.label || b.code || card(b.id).name;
          let x = q.x * W, y = q.y * W;
          while (used.some(u => Math.abs(u[0] - x) < 60 * k && Math.abs(u[1] - y) < 24 * k)) y += 25 * k;
          used.push([x, y]);
          g.font = `700 ${18 * k}px Bahnschrift, "Segoe UI", sans-serif`;
          const wd = g.measureText(text).width + 14 * k;
          g.fillStyle = 'rgba(4,10,20,.78)';
          g.fillRect(x - wd / 2, y - 13 * k, wd, 26 * k);
          g.fillStyle = (b.lobe && AIRWAY.LOBES[b.lobe].color) || '#fde68a';
          g.fillText(text, x, y + k);
        });
      }
      if (opt.overlay) opt.overlay(g, W, cam, api);
    }

    function distanceText() {
      const m = entry.model;
      let d = 0, past = false;
      for (let i = 0, S = scope.S; i < scope.path.length; i++) {
        const L = m.byId[scope.path[i]].length;
        if (scope.path[i] === 'trachea') { past = true; d = S - L; break; }
        S -= L;
      }
      if (!past) return '';
      return d >= 0 ? d.toFixed(1) + ' cm beyond the main carina' : (-d).toFixed(1) + ' cm above the main carina';
    }

    function describe(id) {
      const b = entry.model.byId[id];
      const c = card(id);
      where.textContent = '';
      info.textContent = '';
      if (opt.hideNames) { where.append(h('b', {}, '? ? ?'), h('span', {}, 'Find your way')); return; }
      where.append(h('b', {}, (b.code ? b.code + ' · ' : '') + c.name), h('span', {}, distanceText()));
      if (opt.info === false) return;
      if (c.look) info.append(h('p', {}, c.look));
      if (c.outside) info.append(h('p', { class: 'muted' }, t('outside') + ': ' + c.outside));
      if (UI.branch(id)) info.append(h('a', { href: '#/atlas/' + id }, t('atlas') + ' →'));
    }

    function tick(now) {
      if (!alive) return;
      if (!root.isConnected) { close(); return; }
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016);
      lastT = now;
      if (!scope || state.paused) return;
      step(dt);
    }

    function step(dt) {
      frame++;
      state.time += dt;
      size();
      if (!state.locked) {
        const here = entry.model.byId[scope.current()];
        const speed = Math.max(0.9, Math.min(2.8, here.r[0] * 3.2));
        if (holds.fwd) advance(speed * dt);
        if (holds.back) advance(-speed * 1.2 * dt);
        if (holds.left) scope.rotate(-1.7 * dt);
        if (holds.right) scope.rotate(1.7 * dt);
        if (holds.up) scope.bend(1.6 * dt);
        if (holds.down) scope.bend(-1.6 * dt);
      }
      if (state.auto && scope.autoStep(state.auto.target, dt * (state.auto.speed || 1))) {
        const done = state.auto.done;
        state.auto = null;
        if (done) done(api);
      }
      if (bannerTimer > 0 && (bannerTimer -= dt) <= 0) banner.classList.remove('on');

      const cam = scope.camera();
      /* breathing moves the cords and the posterior membrane */
      const wave = state.breathing ? Math.sin(state.time * 2 * Math.PI / 4.2) : 1;
      const nearCords = Math.abs(cam.pos[1] - 11.9) < 0.9 && cam.pos[1] > 10.9 && cam.pos[1] < 12.8;
      const gapGoal = state.phonate ? 0.025 : nearCords ? 0.46 : 0.34 + 0.12 * wave;
      state.gap = state.gap === undefined ? gapGoal : state.gap + clamp(gapGoal - state.gap, -1.6 * dt, 1.6 * dt);
      let collapse = state.breathing ? Math.max(0, -wave) * (entry.model.variant.collapse ? 0.6 : 0.09) : 0;
      if (state.cough > 0) {
        state.cough = Math.max(0, state.cough - dt * 1.5);
        const c = Math.sin((1 - state.cough) * Math.PI);
        collapse = Math.max(collapse, c * (entry.model.variant.collapse ? 0.64 : 0.34));
        for (let i = 0; i < 3; i++) cam.pos[i] += (Math.random() - 0.5) * 0.05 * c;
      }
      state.cam = cam;
      if (frame % 3 === 1 || state.ahead === undefined) state.ahead = entry.model.ray(cam.pos, cam.f, 2.5);
      state.expo = state.expo === undefined ? state.ahead : state.expo + (state.ahead - state.expo) * Math.min(1, dt * 6);
      drawScene(entry, cam, { collapse, gap: state.gap, vessels: state.vessels, nodes: state.nodes, objects: objects.map(o => o.buf), ahead: state.expo });
      drawHud(cam);

      /* red-out when the lens is against the wall */
      if (frame % 3 === 0) {
        const d = entry.model.ray(cam.pos, cam.f, 0.5);
        red.style.opacity = d < 0.3 ? Math.min(0.88, (0.3 - d) * 4.2) : 0;
        if (d < 0.1 && !state.red) { state.red = true; bump('Red-out: the lens is on the wall. Withdraw a little and re-centre.'); }
        if (d > 0.22) state.red = false;
      }
      knob.style.top = (50 + clamp(scope.flex / (scope.flex > 0 ? 120 : 90) / RAD, -1, 1) * 42) + '%';

      const loc = scope.here();
      if (frame % 6 === 0 || lastWhere === '') {
        const aim = (entry.model.kids[scope.path[scope.path.length - 1]] || []).length > 1 ? scope.choose() : null;
        if (map) map.setPos(loc.id, loc.f, aim || '');
        if (loc.id !== lastWhere) { lastWhere = loc.id; describe(loc.id); if (opt.onWhere) opt.onWhere(loc.id, api); }
        else if (!opt.hideNames && where.lastChild) where.lastChild.textContent = distanceText();
      }
      if (opt.onSeen && frame % 10 === 0) {
        opt.onSeen(loc.id, api);
        entry.model.branches.forEach(b => {
          if (!b.seg || b.extra) return;
          const p = pointOn(b, 0.35), v = sub(p, cam.pos), d = len(v);
          if (d < 2.6 && dot(norm(v), cam.f) > 0.62 && entry.model.sees(cam.pos, p, 0.35)) opt.onSeen(b.id, api);
        });
      }
      if (opt.onTick) opt.onTick(api, dt);
    }

    function close() {
      if (!alive) return;
      alive = false; clearInterval(eeeTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur);
      objects.splice(0).forEach(o => renderer.free(o.buf));
      if (canvas && canvas.parentNode === stage) canvas.remove();
      root.remove();
    }

    const api = {
      root, panel, top: topBar, info, stage, state, close, flash, setStart, setVariant, step,
      get scope() { return scope; },
      get model() { return entry && entry.model; },
      get map() { return map; },
      autoTo(target, done, speed) { state.auto = { target, done, speed }; },
      addObject(pos, radii, color, rough) { const o = { pos, buf: renderer.buffer(blob(pos, radii, color, rough, 1.2)) }; objects.push(o); return o; },
      removeObject(o) { const i = objects.indexOf(o); if (i >= 0) { objects.splice(i, 1); renderer.free(o.buf); } },
      refreshAids() { buildToggles(); },
      ready: null
    };
    api.ready = setVariant(opt.variant || 'normal', opt.start).then(() => { if (alive) raf = requestAnimationFrame(tick); return api; });
    window.Sim.active = api; /* handle for testing */
    return api;
  }

  window.Sim = { open, load, snapshot, getCanvas: () => canvas };
})();
