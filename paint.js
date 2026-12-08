/* Simulated bronchoscope pictures, computed here pixel by pixel. No photographs are used.
   View as seen from behind the patient's head: front wall at 12 o'clock, back wall at 6 o'clock, patient's right on the image right. */
(function () {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  function hash(x, y) {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.13 + 5.2, y * 2.13 + 1.3) * 0.3 + noise(x * 4.31 + 9.1, y * 4.31 + 7.7) * 0.15;
  const rng = seed => () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const segDist = (px, py, ax, ay, bx, by) => {
    const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - ax - dx * t, py - ay - dy * t);
  };

  /* ---------- the openings of each view: negative inside the lumen ---------- */
  const ellipse = (x, y, cx, cy, rx, ry) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
  const VIEWS = {
    trachea: (x, y) => Math.max(ellipse(x, y, 0, -0.04, 0.37, 0.37), y - 0.21 - x * x * 0.2),
    carina: (x, y) => Math.min(ellipse(x, y, 0.34, 0, 0.27, 0.4), ellipse(x, y, -0.36, 0.03, 0.22, 0.34)),
    widecarina: (x, y) => Math.min(ellipse(x, y, 0.46, 0.04, 0.2, 0.33), ellipse(x, y, -0.47, 0.06, 0.17, 0.29)),
    bronchus: (x, y) => Math.min(ellipse(x, y, 0.2, -0.1, 0.2, 0.25), ellipse(x, y, -0.2, 0.1, 0.19, 0.23)),
    tube: (x, y) => ellipse(x, y, 0, 0, 0.33, 0.34),
    stenosis: (x, y) => ellipse(x, y, 0.02, -0.01, 0.14, 0.12) + (noise(x * 9, y * 9) - 0.5) * 0.03,
    subglottic: (x, y) => ellipse(x, y, 0, 0, 0.17, 0.2),
    ashape: (x, y) => Math.max(0.55 * (y - 0.28), 0.88 * x - 0.47 * y - 0.17, -0.88 * x - 0.47 * y - 0.17, -0.42 - y),
    edac: (x, y) => Math.max(ellipse(x, y, 0, -0.02, 0.4, 0.36), 0.62 - Math.hypot(x, y - 0.52)),
    sabre: (x, y) => ellipse(x, y, 0, -0.03, 0.13, 0.44),
    compress: (x, y) => Math.max(ellipse(x, y, 0, 0, 0.37, 0.37), 0.55 - Math.hypot(x - 0.55, y + 0.02)),
    stump: (x, y) => 0.1 + Math.hypot(x, y) * 0.45
  };

  /* ---------- lesion layers: each changes colour, height and shine of one pixel ---------- */
  function blob(L, x, y) {
    const w = L.rough || 0.04;
    const wx = x + (fbm(x * 8 + 3, y * 8) - 0.5) * w * 2.4, wy = y + (fbm(x * 8, y * 8 + 11) - 0.5) * w * 2.4;
    return Math.hypot((wx - L.x) / L.rx, (wy - L.y) / L.ry);
  }
  function dots(L, r) {
    const list = [];
    let guard = 0;
    while (list.length < L.count && guard++ < L.count * 30) {
      const a = r() * Math.PI * 2, d = L.from + r() * (L.to - L.from);
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (L.sparePosterior && y > 0.15 && Math.abs(x) < y * 1.1) continue;
      if (L.side && x * L.side < 0.05) continue;
      list.push([x, y, L.r * (0.65 + r() * 0.7)]);
    }
    return list;
  }
  const LAYERS = {
    mass(L, x, y, p) {
      const d = blob(L, x, y);
      if (d >= 1.12) return;
      if (d >= 1) { p.shade *= 0.55 + (d - 1) * 3.7; return; }
      const dome = Math.sqrt(1 - d * d);
      let col = mix(L.col, [L.col[0] * 0.72, L.col[1] * 0.6, L.col[2] * 0.62], fbm(x * 13, y * 13));
      let bumps = 0;
      if (L.cauliflower) bumps = Math.abs(noise(x * 19, y * 19) - 0.5) * -0.09 + noise(x * 34, y * 34) * 0.02;
      if (L.grapes) { const g = Math.abs(Math.sin(x * 34 + noise(x * 9, y * 9) * 3) * Math.sin(y * 34 + noise(y * 9, x * 9) * 3)); bumps = g * 0.035; col = mix(col, [250, 190, 185], g * 0.4); }
      if (L.necrotic && fbm(x * 9 + 40, y * 9) > 0.56) col = mix(col, [212, 196, 140], 0.85);
      if (L.blood && fbm(x * 15 + 70, y * 15) > 0.64) col = mix(col, [120, 8, 6], 0.85);
      if (L.vessels && Math.abs(noise(x * 17 + 3, y * 17) - 0.5) < 0.035) col = mix(col, [140, 10, 30], 0.75);
      const e = smooth(1, 0.85, d);
      p.col = mix(p.col, col, e);
      p.h += (dome * Math.min(L.rx, L.ry) * (L.flat || 0.75) + bumps) * e;
      p.gloss = Math.max(p.gloss, L.gloss === undefined ? 0.8 : L.gloss);
      p.lumen *= 1 - e;
      p.shade = Math.max(p.shade, 0.84 * e);
    },
    patch(L, x, y, p) {
      const d = blob(L, x, y);
      if (d >= 1) return;
      const e = smooth(1, L.soft || 0.7, d) * (L.alpha || 1);
      p.col = mix(p.col, mix(L.col, [L.col[0] * 0.8, L.col[1] * 0.78, L.col[2] * 0.75], noise(x * 30, y * 30)), e);
      const lift = L.lift === undefined ? 0.008 : L.lift;
      p.h += lift * e * (1 + noise(x * 40, y * 40));
      if (L.opaque) { p.lumen *= 1 - e; p.shade = Math.max(p.shade, 0.8 * e); }
      if (L.matte) p.gloss *= 1 - e;
    },
    spots(L, x, y, p, st) {
      for (const q of st) {
        const d = Math.hypot(x - q[0], y - q[1]) / q[2];
        if (d >= 1) continue;
        const e = smooth(1, L.soft || 0.6, d) * (1 - p.lumen);
        p.col = mix(p.col, L.col, e * (L.alpha || 1));
        p.h += Math.sqrt(1 - d * d) * q[2] * (L.lift === undefined ? 0.7 : L.lift) * (1 - p.lumen);
      }
    },
    pool(L, x, y, p) {
      const d = blob(L, x, y);
      if (d >= 1) return;
      const e = smooth(1, 0.8, d);
      p.col = mix(p.col, mix(L.col, [L.col[0] * 0.7, L.col[1] * 0.68, L.col[2] * 0.6], fbm(x * 7, y * 7)), e * (L.alpha || 0.92));
      p.h = p.h * (1 - e) + (0.05 + Math.sqrt(1 - d * d) * 0.07 + noise(x * 16, y * 16) * 0.012) * e;
      p.gloss = Math.max(p.gloss, 1.5 * e);
      p.lumen *= 1 - e;
      p.shade = Math.max(p.shade, 0.8 * e);
    },
    streak(L, x, y, p) {
      const [ax, ay, bx, by] = L.line;
      const w = L.w * (0.6 + noise(x * 8, y * 8) * 0.9);
      const d = segDist(x + (noise(y * 7, 2) - 0.5) * 0.08, y, ax, ay, bx, by) / w;
      if (d >= 1) return;
      const e = smooth(1, 0.5, d);
      p.col = mix(p.col, L.col, e * (L.alpha || 0.9));
      p.h += Math.sqrt(1 - d * d) * w * 0.9;
      p.gloss = Math.max(p.gloss, 1.4);
      p.lumen *= 1 - e;
      p.shade = Math.max(p.shade, 0.75 * e);
    },
    object(L, x, y, p) {
      const c = Math.cos(L.rot || 0), s = Math.sin(L.rot || 0), dx = x - L.x, dy = y - L.y;
      const u = dx * c + dy * s, v = -dx * s + dy * c, k = L.size;
      let d, col = L.col;
      if (L.shape === 'peanut') { d = Math.hypot(u / (k * 1.2), v / (k * 0.7 * (1 - 0.2 * Math.exp(-Math.pow(u / (k * 0.35), 2))))); if (Math.abs(v - (noise(u * 30, 3) - 0.5) * 0.02) < 0.009) col = [146, 96, 52]; else col = mix(col, [232, 196, 132], fbm(u * 26, v * 26)); }
      else if (L.shape === 'tooth') { d = Math.pow(Math.pow(Math.abs(u / (k * 0.75)), 4) + Math.pow(Math.abs(v / (k * (u > 0 ? 0.55 : 0.4))), 4), 0.25); if (u < -k * 0.1) col = [214, 182, 120]; if (Math.abs(u + k * 0.1) < k * 0.04) col = [140, 110, 80]; }
      else if (L.shape === 'pill') { const q = Math.max(0, Math.abs(u) - k * 0.55); d = Math.hypot(q, v) / (k * 0.45); if (u > 0) col = [214, 60, 60]; if (Math.abs(u) < 0.008) col = [190, 190, 190]; }
      else { const a = Math.atan2(v, u); d = Math.hypot(u, v) / (k * (0.78 + noise(a * 3.2 + 9, 1) * 0.5)); col = mix(col, [120, 110, 95], fbm(u * 22, v * 22)); }
      if (d >= 1.15) return;
      if (d >= 1) { p.shade *= 0.45 + (d - 1) * 3.6; return; }
      p.col = mix(col, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], noise(u * 40, v * 40) * 0.5);
      p.h = 0.05 + Math.pow(1 - d * d, 0.4) * k * 0.55 + (L.shape === 'stone' ? Math.abs(noise(u * 20, v * 20) - 0.5) * 0.08 : 0);
      p.gloss = L.shape === 'peanut' ? 0.7 : 1.1;
      p.lumen = 0;
      p.shade = Math.max(p.shade, 0.85);
    },
    hole(L, x, y, p) {
      const d = blob(L, x, y);
      if (d >= 1.6) return;
      if (d < 1) { const e = smooth(1, 0.8, d); p.col = mix(p.col, [22, 4, 5], e); p.h -= e * 0.09 * (1 - d * 0.4); p.shade *= 1 - 0.65 * e; p.gloss *= 1 - e; }
      else { const r = 1 - Math.abs(d - 1.2) / 0.4; if (r > 0) { p.col = mix(p.col, L.rim || [228, 170, 160], r * 0.8); p.h += r * 0.03; } }
    },
    mesh(L, x, y, p) {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (r < L.from || r > L.to || p.lumen > 0.5) return;
      const k = Math.log(r) * 17;
      const w = Math.min(Math.abs(Math.sin(a * 8 + k)), Math.abs(Math.sin(a * 8 - k)));
      if (w < 0.16) { p.col = mix(p.col, [205, 214, 220], 0.92); p.h += (0.16 - w) * 0.09; p.gloss = 1.8; }
    },
    threads(L, x, y, p) {
      for (const [ax, ay, bx, by] of L.lines) {
        const d = Math.min(segDist(x, y, ax, ay, (ax + bx) / 2, (ay + by) / 2 - 0.035), segDist(x, y, (ax + bx) / 2, (ay + by) / 2 - 0.035, bx, by));
        if (d < 0.012) { p.col = L.col; p.h += 0.012 - d; p.gloss = 1.2; }
        const knot = Math.hypot(x - bx, y - by);
        if (knot < 0.022) { p.col = L.col; p.h += 0.022 - knot; }
      }
    },
    line(L, x, y, p) {
      const [ax, ay, bx, by] = L.line;
      const d = segDist(x + (noise(x * 9, y * 9) - 0.5) * 0.04, y, ax, ay, bx, by) / L.w;
      if (d >= 1) return;
      p.col = mix(p.col, L.col, 1 - d * d);
      p.h += (1 - d * d) * (L.lift === undefined ? 0.02 : L.lift);
    }
  };

  /* ---------- wall of the airway ---------- */
  function wall(spec, x, y) {
    const sd = VIEWS[spec.view](x, y);
    const r = Math.hypot(x, y) + 1e-4, ang = Math.atan2(y, x);
    const tone = spec.tone || [204, 108, 100];
    const n = fbm(x * 5 + 2, y * 5 + 4);
    let col = [tone[0] + (n - 0.5) * 34, tone[1] + (n - 0.5) * 30, tone[2] + (n - 0.5) * 28];
    let h = (fbm(x * 14, y * 14) - 0.5) * 0.012, gloss = 0.55;
    const redness = spec.redness || 0;
    if (redness) col = mix(col, [178, 34, 36], redness * (0.55 + noise(x * 6, y * 6) * 0.45));
    const vess = Math.abs(noise(x * 11 + noise(x * 4, y * 4) * 3, y * 11) - 0.5);
    if (vess < 0.025) col = mix(col, [150, 36, 48], (0.025 - vess) * 22 * (spec.vessels || 1));
    const posterior = smooth(0.35, 0.85, Math.sin(ang));
    const ringSeen = (spec.rings === undefined ? 1 : spec.rings) * (1 - posterior) * smooth(0.015, 0.09, sd) * smooth(0.1, 0.28, r);
    if (ringSeen > 0) {
      const wave = Math.sin(Math.log(r) * 15 + (noise(x * 3, y * 3) - 0.5) * 1.6);
      const ridge = Math.pow(Math.max(0, wave), 2.2);
      h += ridge * 0.035 * ringSeen * (0.35 + r);
      col = mix(col, [232, 186, 170], ridge * 0.55 * ringSeen);
    }
    if (spec.view !== 'bronchus' && posterior > 0) {
      const fold = Math.sin(x / (y + 0.25) * 38);
      h += fold * 0.006 * posterior; col = mix(col, [176, 80, 82], Math.max(0, -fold) * 0.3 * posterior);
    }
    if (spec.folds) { const fold = Math.sin(ang * 34 + noise(r * 6, ang * 3) * 2); h += fold * 0.009; col = mix(col, [222, 160, 150], Math.max(0, fold) * 0.35); }
    if (spec.view === 'carina' || spec.view === 'widecarina') {
      const thick = spec.view === 'carina' ? 0.045 : 0.16;
      const spur = Math.exp(-Math.pow(x / thick, 2)) * smooth(0.62, 0.35, Math.abs(y));
      h += spur * (spec.view === 'carina' ? 0.07 : 0.1); col = mix(col, [236, 178, 166], spur * 0.5);
    }
    if (spec.view === 'bronchus') { const spur = Math.exp(-Math.pow((x + y * -1.9) * 6.5 / 2.2, 2)) * smooth(0.45, 0.2, r); h += spur * 0.05; }
    if (spec.rim) { const e = smooth(0.2, 0.02, sd); col = mix(col, spec.rim, e * 0.85); h += e * 0.04; }
    const lumen = smooth(0.012, -0.012, sd);
    let shade = 0.34 + 0.66 * smooth(0, 0.42, sd);
    if (lumen > 0) {
      const deep = smooth(0, 0.17, -sd);
      col = mix(col, mix([96, 30, 34], [14, 2, 3], deep), lumen);
      h = h * (1 - lumen) - deep * 0.05;
      shade = shade * (1 - lumen) + (0.75 - deep * 0.6) * lumen;
      gloss *= 1 - lumen;
    }
    return { col, h, gloss, shade, lumen };
  }

  /* ---------- the voice box ---------- */
  function larynx(spec, x, y) {
    const n = fbm(x * 5, y * 5);
    let col = [198 + (n - 0.5) * 34, 104 + (n - 0.5) * 30, 100 + (n - 0.5) * 28];
    let h = (fbm(x * 13, y * 13) - 0.5) * 0.012, gloss = 0.7, shade = 0.95, lumen = 0;
    const lo = spec.leftOpen === undefined ? 0.25 : spec.leftOpen, ro = spec.rightOpen === undefined ? 0.25 : spec.rightOpen;
    const A = [0, -0.46], L = [-lo - 0.03, 0.3], R = [ro + 0.03, 0.3];
    const side = (a, b) => (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    const inGlottis = side(A, L) < 0 && side(A, R) > 0 && y < 0.3;
    const epi = Math.abs(Math.hypot(x, y * 1.25 + 0.14) - 0.66);
    if (y < -0.22 && epi < 0.11) { const e = 1 - epi / 0.11; h += e * 0.07; col = mix(col, [226, 160, 140], e); }
    [-1, 1].forEach(k => {
      const open = k < 0 ? lo : ro, end = [k * (open + 0.04), 0.31];
      const fold = segDist(x, y, A[0] + k * 0.24, A[1] + 0.02, end[0] + k * 0.22, end[1] - 0.04) / 0.11;
      if (fold < 1) { h += Math.sqrt(1 - fold * fold) * 0.07; col = mix(col, [202, 96, 98], 0.6 * (1 - fold)); }
      const cord = segDist(x, y, A[0] + k * 0.045, A[1] + 0.05, end[0] + k * 0.05, end[1]) / 0.065;
      if (cord < 1 && !inGlottis) { const e = smooth(1, 0.7, cord); col = mix(col, [236, 224, 214], e); h += Math.sqrt(1 - cord * cord) * 0.045; gloss = 1; }
      const ary = Math.hypot(x - k * (open * 0.8 + 0.13), y - 0.42) / 0.16;
      if (ary < 1) { h += Math.sqrt(1 - ary * ary) * 0.11; col = mix(col, [214, 120, 110], 0.5); }
    });
    if (inGlottis) {
      const edge = Math.min(Math.abs(side(A, L)) / Math.hypot(L[0] - A[0], L[1] - A[1]), Math.abs(side(A, R)) / Math.hypot(R[0] - A[0], R[1] - A[1]), 0.3 - y);
      const deep = smooth(0, 0.09, edge);
      const rings = Math.pow(Math.max(0, Math.sin(Math.hypot(x, y - 0.05) * 70)), 3);
      col = mix([130, 60, 58], [16, 3, 4], deep); col = mix(col, [150, 90, 80], rings * (1 - deep) * 0.5);
      h = -deep * 0.06; gloss = 0.1; shade = 0.8 - deep * 0.5; lumen = 1;
    }
    return { col, h, gloss, shade, lumen };
  }

  function render(spec, N) {
    const r = rng(spec.seed || 7);
    const states = (spec.layers || []).map(L => L.t === 'spots' ? dots(L, r) : null);
    const H = new Float32Array(N * N), cols = new Float32Array(N * N * 3), gl = new Float32Array(N * N), sh = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, k = j * N + i;
      const p = spec.view === 'larynx' ? larynx(spec, x, y) : wall(spec, x, y);
      const layers = spec.layers || [];
      for (let q = 0; q < layers.length; q++) LAYERS[layers[q].t](layers[q], x, y, p, states[q]);
      H[k] = p.h; gl[k] = p.gloss; sh[k] = p.shade;
      cols[k * 3] = p.col[0]; cols[k * 3 + 1] = p.col[1]; cols[k * 3 + 2] = p.col[2];
    }
    const img = new ImageData(N, N), d = img.data;
    const lx = -0.26, ly = -0.42, lz = 0.87, hl = Math.hypot(lx, ly, lz + 1), hx = lx / hl, hy = ly / hl, hz = (lz + 1) / hl;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, rad = Math.hypot(x, y);
      const dx = (H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)]) * N / 4;
      const dy = (H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i]) * N / 4;
      const len = Math.hypot(dx, dy, 1), nx = -dx / len, ny = -dy / len, nz = 1 / len;
      const diff = Math.max(0, nx * lx + ny * ly + nz * lz);
      const wet = noise(x * 26, y * 26);
      const spec2 = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 38) * gl[k] * (0.25 + wet * wet * 1.4) * 150 * sh[k];
      const lit = (0.34 + 0.82 * diff) * sh[k] * (1 - 0.32 * smooth(0.72, 1, rad));
      const o = k * 4;
      d[o] = cols[k * 3] * lit + spec2;
      d[o + 1] = cols[k * 3 + 1] * lit + spec2;
      d[o + 2] = cols[k * 3 + 2] * lit + spec2;
      d[o + 3] = 255 * smooth(1, 0.988, rad);
    }
    return img;
  }

  const cache = {};
  function picture(spec, size) {
    const N = size || 400, key = N + JSON.stringify(spec);
    if (!cache[key]) {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      c.getContext('2d').putImageData(render(spec, N), 0, 0);
      cache[key] = c;
    }
    return cache[key];
  }
  /* returns a new canvas element that is filled in a moment later, so lists stay responsive */
  const queue = [];
  let busy = false;
  function pump() {
    const job = queue.shift();
    if (!job) { busy = false; return; }
    if (job.el.isConnected || !job.tries) {
      job.el.getContext('2d').drawImage(picture(job.spec, job.size), 0, 0);
    }
    setTimeout(pump, 0);
  }
  function element(spec, size, cls) {
    const N = size || 400;
    const el = document.createElement('canvas');
    el.width = el.height = N;
    el.className = cls || 'pic';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', 'Simulated bronchoscope picture');
    queue.push({ el, spec, size: N, tries: 0 });
    if (!busy) { busy = true; setTimeout(pump, 30); }
    return el;
  }

  window.PathoPaint = { picture, element, render, VIEWS: Object.keys(VIEWS).concat('larynx'), LAYERS: Object.keys(LAYERS) };
})();
