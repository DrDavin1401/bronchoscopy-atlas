/* Shaded 3D chest, used by the Chest scan, Chest X-ray and Lung ultrasound pages: a WebGL drawing of the app's own chest model that you can turn.
   Rib cage (ribs with cartilage, sternum, clavicles, shoulder blades, vertebrae), lungs with lobes, fissures and a lobular surface, a cone-shaped heart with its
   grooves, auricles and coronary arteries, great vessels, ringed windpipe and bronchial tree, liver, spleen, stomach, a faint skin and the scanner table.
   On the Chest scan page a cutting plane can slice the chest open and the simulated CT picture is painted on that plane. Everything is generated here from the
   same geometry the pictures are computed from (CHESTMODEL in chestct.js), so what you see in 3D always agrees with the picture.
   Shapes and the colour scheme (arteries red, veins blue, ventricles orange-red, atria purple, mauve lungs, ivory bone) were redrawn in this app's own way after
   looking at the figures of Gray's Basic Anatomy (2nd ed., Figs 3.35, 3.59, 3.60); nothing is copied from any book. Schematic teaching shapes, not a patient scan. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

  /* material codes (stored in the colour's alpha slot): 0 plain, 1 lung, 2 heart, 3 bone, 5 skin, 6 shiny tube */
  const BONE = [0.93, 0.89, 0.78], CART = [0.88, 0.90, 0.86], DISC = [0.62, 0.68, 0.82];
  const AORTA = [0.93, 0.38, 0.28], VEIN = [0.26, 0.52, 0.86], PART = [0.56, 0.46, 0.74], ESO = [0.88, 0.60, 0.50], AIR = [0.84, 0.90, 0.96];
  const MUSCLE = [0.91, 0.34, 0.25], ATRIUM = [0.58, 0.36, 0.60], CORO = [0.84, 0.16, 0.13];
  const LOBE = { up: [0.74, 0.43, 0.49], mid: [0.76, 0.40, 0.49], low: [0.68, 0.38, 0.45] };

  /* ---------- mesh building ---------- */
  const newMesh = () => ({ v: [], i: [] });
  function vtx(m, p, n, c, mat) { m.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], mat / 10); return m.v.length / 10 - 1; }
  const toBuf = m => ({ v: new Float32Array(m.v), i: new Uint32Array(m.i) });
  function spline(pts, per) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
    }
    out.push(pts[pts.length - 1]); return out;
  }

  /* a tube along a list of points. o: r0, r1 (radii), rf (radius multiplier by position 0..1), col or colf(f), mat, sides, up (fixed "up" so the cross-section keeps its direction), flat [a, b] (oval cross-section) */
  function tube(m, pts, o) {
    const n = pts.length; if (n < 2) return;
    const sides = o.sides || 8, base = m.v.length / 10, flat = o.flat || [1, 1], mat = o.mat || 0;
    let nrm = null;
    for (let k = 0; k < n; k++) {
      const t = norm(sub(pts[Math.min(k + 1, n - 1)], pts[Math.max(k - 1, 0)]));
      let u;
      if (o.up) { u = sub(o.up, mul(t, dot(o.up, t))); if (len(u) < 1e-3) u = cross(t, [1, 0, 0]); u = norm(u); }
      else { nrm = nrm ? sub(nrm, mul(t, dot(nrm, t))) : cross(t, Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]); if (len(nrm) < 1e-4) nrm = cross(t, [0, 0, 1]); nrm = norm(nrm); u = nrm; }
      const w = cross(t, u), f = k / (n - 1);
      const r = Math.max(1e-4, (o.rf ? o.rf(f) : 1) * (o.r0 + (o.r1 - o.r0) * f)), ra = r * flat[0], rb = r * flat[1], col = o.colf ? o.colf(f) : o.col;
      for (let s = 0; s < sides; s++) {
        const a = TAU * s / sides, c = Math.cos(a), sn = Math.sin(a);
        vtx(m, add(pts[k], add(mul(u, c * ra), mul(w, sn * rb))), norm(add(mul(u, c / ra), mul(w, sn / rb))), col, mat);
      }
      if (k) for (let s = 0; s < sides; s++) { const j = base + (k - 1) * sides, q = base + k * sides, s2 = (s + 1) % sides; m.i.push(j + s, q + s, q + s2, j + s, q + s2, j + s2); }
    }
  }
  /* an ellipsoid (also used for spheres); fix(p) may move a vertex, rfn(direction) may change the radius */
  function ellipsoid(m, c, rx, ry, rz, col, mat, nu, nv, fix, rfn) {
    nu = nu || 14; nv = nv || 9; const base = m.v.length / 10;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const th = j / nv * Math.PI, ph = i / nu * TAU, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], k = rfn ? rfn(d) : 1;
      let p = [c[0] + d[0] * rx * k, c[1] + d[1] * ry * k, c[2] + d[2] * rz * k];
      if (fix) p = fix(p);
      vtx(m, p, norm([d[0] / rx, d[1] / ry, d[2] / rz]), col, mat);
      if (i < nu && j < nv) { const a = base + j * (nu + 1) + i, b = a + nu + 1; m.i.push(a, b, a + 1, a + 1, b, b + 1); }
    }
  }
  const ball = (m, c, r, col, mat, nu, nv) => ellipsoid(m, c, r, r, r, col, mat, nu || 10, nv || 7);
  /* a grid of points (nu round, nv from pole to pole) as a smooth closed surface: normals are averaged from the neighbouring faces */
  function gridMesh(vs, nu, nv, colFn, mat) {
    const n = vs.length, nr = vs.map(() => [0, 0, 0]), ix = (j, i) => j * nu + (i % nu), tri = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = ix(j, i), b = ix(j, i + 1), c = ix(j + 1, i + 1), d = ix(j + 1, i); tri.push(a, b, c, a, c, d); }
    for (let t = 0; t < tri.length; t += 3) {
      const A = vs[tri[t]], B = vs[tri[t + 1]], C = vs[tri[t + 2]], f = cross(sub(B, A), sub(C, A));
      for (let k = 0; k < 3; k++) { const q = nr[tri[t + k]]; q[0] += f[0]; q[1] += f[1]; q[2] += f[2]; }
    }
    [0, nv].forEach(j => { const s = [0, 0, 0]; for (let i = 0; i < nu; i++) { const q = nr[ix(j, i)]; s[0] += q[0]; s[1] += q[1]; s[2] += q[2]; } for (let i = 0; i < nu; i++) { const q = nr[ix(j, i)]; q[0] = s[0]; q[1] = s[1]; q[2] = s[2]; } });
    const cen = [0, 0, 0]; vs.forEach(v => { cen[0] += v[0] / n; cen[1] += v[1] / n; cen[2] += v[2] / n; });
    let sg = 0; for (let k = 0; k < n; k++) sg += dot(norm(nr[k]), sub(vs[k], cen));
    const flip = sg < 0 ? -1 : 1, m = newMesh();
    for (let k = 0; k < n; k++) vtx(m, vs[k], mul(norm(nr[k]), flip), colFn(vs[k], k), mat);
    m.i = tri; return m;
  }

  /* the thorax is a cone: narrow at the top (first rib), widest at ribs 7 to 9. A point of the straight model wall is moved to the cone; the spine stays where it is. */
  const ZS = -0.55, tapX = y => 1 - 0.42 * sstep(0, 0.8, y), tapZ = y => 1 - 0.30 * sstep(0, 0.8, y);
  const tapPt = p => [p[0] * tapX(p[1]), p[1], ZS + (p[2] - ZS) * tapZ(p[1])];

  /* ---------- the parts that do not depend on the case ---------- */
  function buildStatic(CM, o) {
    const m = newMesh(), A = CM.A, BD = CM.BD;
    /* ribs: from the sternum round to the spine; the front part is cartilage */
    const ribPolys = o.ribs ? o.ribs() : (() => {
      const out = [];
      for (let k = 0; k < 10; k++) { const yk = 0.78 - 0.135 * k; [-1, 1].forEach(sd => { const pts = []; for (let deg = 4; deg <= 171; deg += 3) { const th = sd * deg * Math.PI / 180; pts.push([A * Math.sin(th), yk + 0.15 * (1 - Math.cos(th)) / 2, BD * Math.cos(th)]); } out.push(pts); }); }
      return out;
    })();
    /* the rib cage is a cone: the first rib ring is small, the 7th to 9th are the widest (see tapX / tapZ) */
    ribPolys.forEach(pts => { pts.forEach(p => { const t = tapPt(p); p[0] = t[0]; p[2] = t[2]; }); tube(m, pts, { r0: 1, r1: 1, flat: [0.021, 0.0135], up: [0, 1, 0], sides: 8, mat: 3, colf: f => mixc(CART, BONE, sstep(0.07, 0.13, f)), rf: f => f < 0.12 ? 0.8 : 1 + 0.12 * Math.sin(Math.PI * clamp((f - 0.5) / 0.5, 0, 1)) }); });
    /* sternum: handle (manubrium), body and xiphoid as one slightly tilted flat bone */
    { const sp = [0.85, 0.72, 0.45, 0.2, 0.07].map(y => [0, y, tapPt([0, y, 0.595])[2]]);
      tube(m, spline(sp, 5), { r0: 1, r1: 1, flat: [0.05, 0.03], up: [1, 0, 0], sides: 12, col: BONE, mat: 3, rf: f => f < 0.22 ? 1.75 - 0.5 * sstep(0.12, 0.22, f) : f < 0.82 ? 1.2 : 1.2 - 0.9 * sstep(0.82, 1, f) }); }
    /* clavicles and shoulder blades */
    [-1, 1].forEach(sd => {
      const zs = tapPt([0, 0.86, 0.595])[2], a = [sd * 0.045, 0.86, zs], b = [sd * 0.84, 0.90, 0.06], mid = [sd * 0.44, 0.92, 0.2];
      tube(m, spline([a, mid, b], 5), { r0: 0.028, r1: 0.025, col: BONE, mat: 3, sides: 10 });
      ball(m, a, 0.032, BONE, 3); ball(m, b, 0.03, BONE, 3);
      const rows = 14, cols = 9, base = m.v.length / 10;
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
        const t = j / rows, a2 = i / cols * 2 - 1, th = 2.28 - 0.06 * t + a2 * 0.46 * (1 - 0.8 * Math.pow(t, 0.9)), rho = 1.07 + 0.035 * (1 - a2 * a2) - 0.02 * t, y = 0.84 - 0.9 * t;
        const p = tapPt([sd * rho * Math.sin(th), y, BD * rho * Math.cos(th)]);
        vtx(m, p, norm([p[0] / (A * A), 0, (p[2] + 0.2) / (BD * BD)]), BONE, 3);
        if (i < cols && j < rows) { const q = base + j * (cols + 1) + i, r = q + cols + 1; m.i.push(q, r, q + 1, q + 1, r, r + 1); }
      }
      const sp2 = th => tapPt([sd * 1.09 * Math.sin(th), 0.85, BD * 1.09 * Math.cos(th)]);
      tube(m, spline([sp2(2.2), sp2(1.9), [sd * 0.7, 0.9, -0.03], b], 4), { r0: 0.022, r1: 0.02, col: BONE, mat: 3, sides: 8 });
    });
    /* spine: bodies with discs between them, the arch round the canal, spinous and transverse processes */
    (o.vert || (() => { const a = []; for (let y = 0.95; y > -0.66; y -= 0.1) a.push(y); return a; })()).forEach(y => {
      tube(m, [[0, y + 0.036, -0.47], [0, y, -0.47], [0, y - 0.036, -0.47]], { r0: 1, r1: 1, flat: [0.105, 0.088], up: [1, 0, 0], sides: 14, col: BONE, mat: 3, rf: f => 0.93 + 0.07 * Math.pow(Math.abs(2 * f - 1), 1.5) });
      tube(m, [[0, y - 0.036, -0.47], [0, y - 0.064, -0.47]], { r0: 1, r1: 1, flat: [0.099, 0.083], up: [1, 0, 0], sides: 14, col: DISC, mat: 0 });
      const ring = []; for (let s = 0; s <= 14; s++) { const a = TAU * s / 14; ring.push([0.068 * Math.cos(a), y, -0.606 + 0.056 * Math.sin(a)]); }
      tube(m, ring, { r0: 0.02, r1: 0.02, col: BONE, mat: 3, sides: 6 });
      tube(m, [[0, y + 0.012, -0.655], [0, y - 0.01, -0.73], [0, y - 0.05, -0.80]], { r0: 0.019, r1: 0.012, col: BONE, mat: 3, sides: 6 });
      [-1, 1].forEach(sd => tube(m, [[sd * 0.06, y, -0.606], [sd * 0.19, y, -0.62]], { r0: 0.016, r1: 0.014, col: BONE, mat: 3, sides: 6 }));
    });
    /* great vessels and gullet, from the same capsules the CT picture uses (tags 4 arteries, 5 veins, 6 pulmonary artery, 8 oesophagus) */
    const sm = newMesh();
    CM.CAPS.forEach(c => {
      if (c[7] !== 8) return;
      const a = [c[0], Math.max(c[1], -0.69), c[2]], b = [c[3], Math.max(c[4], -0.69), c[5]], r = c[9];
      tube(sm, [a, b], { r0: r, r1: r, col: ESO, mat: 6, sides: 14 }); ball(sm, a, r, ESO, 6, 14, 8); ball(sm, b, r, ESO, 6, 14, 8);
    });
    /* the great vessels drawn as curved tubes the way the book shows them (red = oxygen-rich blood, blue-violet = oxygen-poor) */
    const vessel = (pts, r0, r1, col, per) => { tube(sm, spline(pts, per || 6), { r0, r1, col, mat: 6, sides: 16 }); ball(sm, pts[0], r0, col, 6, 12, 8); ball(sm, pts[pts.length - 1], r1, col, 6, 12, 8); };
    vessel([[-0.11, 0.26, 0.24], [-0.13, 0.42, 0.14], [-0.14, 0.58, 0.09], [-0.14, 0.72, 0.06]], 0.05, 0.046, VEIN); /* superior vena cava */
    vessel([[-0.14, 0.72, 0.06], [-0.19, 0.80, 0.05], [-0.27, 0.87, 0.04]], 0.034, 0.028, VEIN); /* right brachiocephalic vein */
    vessel([[0.24, 0.90, 0.0], [0.10, 0.82, 0.04], [-0.06, 0.75, 0.06], [-0.14, 0.72, 0.06]], 0.028, 0.034, VEIN); /* left brachiocephalic vein */
    vessel([[0.22, 0.24, 0.37], [0.18, 0.33, 0.29], [0.14, 0.42, 0.18], [0.10, 0.465, 0.08]], 0.075, 0.07, PART); /* pulmonary trunk */
    vessel([[0.10, 0.465, 0.08], [0.24, 0.445, 0.0], [0.34, 0.37, -0.05], [0.42, 0.29, -0.08]], 0.05, 0.04, PART); /* left pulmonary artery */
    vessel([[0.10, 0.465, 0.08], [-0.02, 0.445, 0.0], [-0.18, 0.39, -0.03], [-0.36, 0.30, -0.06]], 0.05, 0.042, PART); /* right pulmonary artery */
    vessel([[0.015, 0.63, 0.0], [-0.03, 0.76, -0.01], [-0.09, 0.9, -0.02]], 0.036, 0.03, AORTA); /* brachiocephalic trunk */
    vessel([[0.06, 0.645, -0.06], [0.08, 0.78, -0.07], [0.08, 0.93, -0.08]], 0.028, 0.025, AORTA); /* left common carotid */
    vessel([[0.10, 0.63, -0.12], [0.17, 0.76, -0.12], [0.27, 0.89, -0.10]], 0.032, 0.028, AORTA); /* left subclavian */
    [[[0.38, 0.27, -0.10], [0.25, 0.21, -0.05], [0.13, 0.17, -0.02]], [[0.40, 0.12, -0.12], [0.26, 0.10, -0.07], [0.14, 0.09, -0.03]],
      [[-0.34, 0.27, -0.10], [-0.19, 0.21, -0.05], [-0.04, 0.17, -0.02]], [[-0.34, 0.13, -0.12], [-0.19, 0.10, -0.07], [-0.04, 0.09, -0.03]]].forEach(p => vessel(p, 0.03, 0.03, AORTA, 4)); /* four pulmonary veins */
    ellipsoid(sm, [0.07, 0.14, -0.03], 0.2, 0.12, 0.1, ATRIUM, 0, 20, 12); /* left atrium (the back of the heart) */
    ellipsoid(sm, [0.07, 0.14, -0.03], 0.15, 0.075, 0.055, [0.88, 0.24, 0.22], 8, 14, 9); /* its cavity (seen when sliced) */
    /* the aorta: root, arch over the left main bronchus and the descending part, drawn as one smooth curve */
    tube(sm, spline([[-0.01, 0.17, 0.06], [-0.01, 0.40, 0.06], [-0.005, 0.56, 0.045], [0.03, 0.645, -0.04], [0.085, 0.64, -0.15], [0.12, 0.585, -0.27], [0.13, 0.50, -0.33], [0.13, 0.10, -0.33], [0.13, -0.69, -0.33]], 7),
      { r0: 0.074, r1: 0.066, col: AORTA, mat: 6, sides: 18, rf: f => 1 + 0.1 * Math.exp(-f * f / 0.003) });
    /* liver, spleen and stomach (they are fitted inside the rib cage and cut off at the bottom of the picture) */
    const fit = p => { const rho = Math.hypot(p[0], p[2] / BD); let x = p[0], z = p[2]; if (rho > 0.925) { const k = 0.925 / rho; x *= k; z *= k; } return [x, Math.max(p[1], -0.7), z]; };
    const up = o.organsUp || 0;
    ellipsoid(sm, [-0.45, -0.50 + up, 0.05], 0.62, 0.30 + up, 0.55, [0.60, 0.24, 0.17], 0, 40, 26, fit);
    ellipsoid(sm, [0.62, -0.50 + up, -0.30], 0.17, 0.20 + up * 0.6, 0.20, [0.52, 0.20, 0.30], 0, 20, 14, fit);
    ellipsoid(sm, [0.38, -0.60 + up, 0.22], 0.25, 0.20 + up * 0.6, 0.20, [0.90, 0.64, 0.56], 0, 24, 16, fit);
    return { bones: toBuf(m), soft: toBuf(sm) };
  }
  /* the scanner table (shown when the chest is cut open, because the CT picture has it too) */
  function buildTable(CM) {
    const m = newMesh(), tz = CM.tableZ;
    for (let s = 0; s < 2; s++) {
      const base = m.v.length / 10, off = s ? -0.04 : 0;
      for (let j = 0; j <= 2; j++) for (let i = 0; i <= 30; i++) {
        const x = -0.95 + 1.9 * i / 30, y = -0.70 + 1.78 * j / 2, dz = x / Math.sqrt(9 - x * x);
        vtx(m, [x, y, tz(x) + off], norm([-dz, 0, 1]), [0.96, 0.97, 0.99], 0);
        if (i < 30 && j < 2) { const a = base + j * 31 + i, b = a + 31; m.i.push(a, b, a + 1, a + 1, b, b + 1); }
      }
    }
    return toBuf(m);
  }
  /* the faint skin: an oval column the same size as the CT body outline */
  function buildSkin() {
    const m = newMesh(), N = 72;
    for (let k = 0; k <= 1; k++) for (let s = 0; s <= N; s++) {
      const a = TAU * s / N; vtx(m, [1.2 * Math.sin(a), k ? 1.08 : -0.70, 0.744 * Math.cos(a)], norm([Math.sin(a) / 1.2, 0, Math.cos(a) / 0.744]), [0.98, 0.80, 0.66], 5);
      if (k && s < N) { const b = s, t = N + 1 + s; m.i.push(b, t, b + 1, b + 1, t, t + 1); }
    }
    return toBuf(m);
  }

  /* ---------- the parts that depend on the case ---------- */
  /* a lung shaped like the ones in the anatomy book: rounded pointed apex, convex rib surface that follows the chest wall, a soft medial edge, a hollowed base that sits on the diaphragm,
     a cardiac notch on the left (the heart shows through it), and grooves where the fissures are. It keeps the size and place of the model lung the CT picture uses. */
  const smax = (a, b, s) => s * Math.log(Math.exp(a / s) + Math.exp(b / s));
  const smin = (a, b, s) => -smax(-a, -b, s);
  function lungGrid(CM, side, S) {
    const P = S.lung || CM.LUNG0, q = side === 1 ? P.R : P.L, nu = 72, nv = 54, verts = [], IB = 1 / (CM.BD * CM.BD), hcx = CM.HC[0] + (S.hx || 0), HC = CM.HC, HR = CM.HR;
    const cc = [q.cx, q.cy, q.cz];
    for (let j = 0; j <= nv; j++) {
      const v = Math.PI * j / nv, cv = Math.cos(v), sv = Math.sin(v);
      for (let i = 0; i < nu; i++) {
        const u = TAU * i / nu, tp = cv > 0 ? 1 - 0.25 * Math.pow(cv, 1.7) : 1 + 0.06 * cv * cv;
        let px = q.cx + q.rx * sv * Math.cos(u) * tp, pz = q.cz + q.rz * sv * Math.sin(u) * tp;
        const y0 = q.cy + q.ry * cv + 0.32 * pz, tx = tapX(y0), tz = tapZ(y0);
        let ux = px / tx, uz = ZS + (pz - ZS) / tz; /* into the straight model wall, keep inside it, and back into the cone */
        const rr = Math.sqrt(ux * ux + uz * uz * IB);
        if (rr > 0.001) { const k = smin(rr, CM.CAV * 0.975, 0.035) / rr; ux *= k; uz *= k; }
        px = ux * tx; pz = ZS + (uz - ZS) * tz;
        px = side === 1 ? -smax(-px, 0.105, 0.03) : smax(px, 0.17, 0.03);
        let py = q.cy + q.ry * cv + 0.32 * pz;
        if (q.dome) py = Math.max(py, CM.domeY(q.dome, px, pz));
        else if (cv < 0) py += 0.17 * Math.pow(Math.max(0, 1 - sv), 1.3) * sstep(0, -0.35, cv);
        if (side === 2) { /* the front edge of the left lung steps out to the side over the heart (cardiac notch) and the tongue-shaped lingula hangs below it */
          const xn = 0.17 + 0.36 * Math.exp(-Math.pow((py - 0.02) / 0.2, 2)), wz = sstep(-0.02, 0.2, pz);
          if (px < xn) px += (xn - px) * wz;
        }
        /* the heart presses into the medial surface of both lungs (the cardiac impression) */
        const ex = (px - hcx) / (HR[0] * 1.06), ey = (py - HC[1]) / (HR[1] * 1.06), ez = (pz - HC[2]) / (HR[2] * 1.06), dd = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (dd < 1 && dd > 1e-6) { px = hcx + ex / dd * HR[0] * 1.06; py = HC[1] + ey / dd * HR[1] * 1.06; pz = HC[2] + ez / dd * HR[2] * 1.06; }
        /* fissure grooves: the oblique one in both lungs, the horizontal one in the right lung */
        let gv = 0.024 * Math.exp(-Math.pow(CM.obl(px, py, pz) / 0.04, 2));
        if (side === 1) gv += 0.02 * Math.exp(-Math.pow((py - 0.14 - 0.03 * pz) / 0.04, 2)) * sstep(0.02, 0.07, CM.obl(px, py, pz)) * sstep(0.2, 0.32, -px);
        if (gv > 1e-4) { const dx = cc[0] - px, dy = cc[1] - py, dz = cc[2] - pz, dl = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; px += dx / dl * gv; py += dy / dl * gv; pz += dz / dl * gv; }
        if (S.ptx && side === 1) { px = CM.HIL2[0] + CM.PS * (px - CM.HIL[0]); py = CM.HIL2[1] + CM.PS * (py - CM.HIL[1]); pz = CM.HIL2[2] + CM.PS * (pz - CM.HIL[2]); }
        verts.push([px, py, pz]);
      }
    }
    return { nu, nv, verts };
  }
  function lungMesh(CM, side, S, scen, hide, patch) {
    const g = lungGrid(CM, side, S);
    const m = gridMesh(g.verts, g.nu, g.nv, v => {
      let bx = v[0], by = v[1], bz = v[2];
      if (S.ptx && side === 1) { bx = CM.HIL[0] + (bx - CM.HIL2[0]) / CM.PS; by = CM.HIL[1] + (by - CM.HIL2[1]) / CM.PS; bz = CM.HIL[2] + (bz - CM.HIL2[2]) / CM.PS; }
      const od = CM.obl(bx, by, bz), t1 = sstep(-0.02, 0.02, od);
      let c = side === 1 ? mixc(LOBE.low, mixc(LOBE.mid, LOBE.up, sstep(-0.02, 0.02, by - (0.14 + 0.03 * bz))), t1) : mixc(LOBE.low, LOBE.up, t1);
      if (!hide) { const pc = patch(side, v); if (pc) c = mixc(c, [pc[0] / 255, pc[1] / 255, pc[2] / 255], 0.82); }
      return c;
    }, 1);
    return toBuf(m);
  }

  function buildCase(CM, S, scen, hide, GEN_MAX) {
    const m = newMesh(), hcx = CM.HC[0] + (S.hx || 0), HC = [hcx, CM.HC[1], CM.HC[2]], HR = CM.HR;
    /* the heart: a cone with its apex down and to the left, built from a grid so the shape can be pulled in towards the apex */
    const Ax = norm([0.55, -0.70, 0.45]), F = norm([-0.15, 0.1, 1.0]), nu = 64, nv = 44, hv = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i < nu; i++) {
      const th = j / nv * Math.PI, ph = i / nu * TAU, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)], t = dot(d, Ax);
      const k = 1 - 0.30 * sstep(0.05, 1.0, t) + 0.05 * sstep(-0.2, -0.9, t);
      hv.push([HC[0] + d[0] * HR[0] * k, HC[1] + d[1] * HR[1] * k, HC[2] + d[2] * HR[2] * k]);
    }
    const hm = gridMesh(hv, nu, nv, () => MUSCLE, 2);
    const hb = m.v.length / 10; for (let k = 0; k < hm.v.length; k++) m.v.push(hm.v[k]); hm.i.forEach(q => m.i.push(q + hb));
    /* the four chambers inside the heart (Gray Fig 3.64: right ventricle in front, left ventricle thick-walled on the left, atria behind); only seen when the heart is sliced */
    const CAVR = [0.40, 0.36, 0.66], CAVL = [0.88, 0.24, 0.22], hw = e => [HC[0] + e[0] * HR[0], HC[1] + e[1] * HR[1], HC[2] + e[2] * HR[2]];
    ellipsoid(m, hw([0.30, -0.17, -0.10]), 0.34 * HR[0], 0.40 * HR[1], 0.32 * HR[2], CAVL, 8, 16, 10); /* left ventricle */
    ellipsoid(m, hw([-0.12, -0.10, 0.55]), 0.36 * HR[0], 0.40 * HR[1], 0.20 * HR[2], CAVR, 8, 16, 10); /* right ventricle */
    ellipsoid(m, [HC[0] - 0.24, HC[1] + 0.09, HC[2] + 0.06], 0.085, 0.14, 0.12, CAVR, 8, 14, 9); /* right atrium */
    const b1 = norm(cross(Ax, [0, 1, 0])), b2 = cross(Ax, b1);
    const onHeart = (e, k) => [HC[0] + e[0] * HR[0] * k * (1 - 0.30 * sstep(0.05, 1.0, dot(norm(e), Ax))), HC[1] + e[1] * HR[1] * k * (1 - 0.30 * sstep(0.05, 1.0, dot(norm(e), Ax))), HC[2] + e[2] * HR[2] * k * (1 - 0.30 * sstep(0.05, 1.0, dot(norm(e), Ax)))];
    const av = []; for (let s = 0; s <= 40; s++) { const a = TAU * s / 40, c = -0.27, sr = Math.sqrt(1 - c * c); av.push(onHeart(add(mul(Ax, c), add(mul(b1, sr * Math.cos(a)), mul(b2, sr * Math.sin(a)))), 1.014)); }
    tube(m, av, { r0: 0.011, r1: 0.011, col: CORO, mat: 6, sides: 6 });
    const Bq = norm(sub(F, mul(Ax, dot(F, Ax)))), iv = []; for (let s = 0; s <= 24; s++) { const p = 1.84 - 2.05 * s / 24; iv.push(onHeart(add(mul(Ax, Math.cos(p)), mul(Bq, Math.sin(p))), 1.014)); }
    tube(m, iv, { r0: 0.012, r1: 0.007, col: CORO, mat: 6, sides: 6 });
    const iv2 = []; for (let s = 0; s <= 18; s++) { const p = 1.84 - 1.9 * s / 18; iv2.push(onHeart(add(mul(Ax, Math.cos(p)), mul(Bq, Math.sin(p) * 0.6 + 0.35 * Math.sin(p))), 1.012)); iv2[s][0] += 0.016; }
    tube(m, iv2, { r0: 0.007, r1: 0.005, col: VEIN, mat: 6, sides: 5 });
    /* right atrium and the two auricles (purple), the big veins join the atrium */
    ellipsoid(m, [HC[0] - 0.24, HC[1] + 0.10, HC[2] + 0.07], 0.13, 0.19, 0.17, ATRIUM, 0, 20, 14);
    [[-0.62, 0.45, 0.62, 0.085], [0.45, 0.55, 0.70, 0.07]].forEach(a => { const e = norm([a[0], a[1], a[2]]); ellipsoid(m, onHeart(e, 0.98), a[3], a[3] * 0.85, a[3] * 0.8, ATRIUM, 0, 14, 9); });
    tube(m, [[HC[0] - 0.22, -0.46, HC[2] - 0.20], [HC[0] - 0.24, -0.12, HC[2] - 0.06], [HC[0] - 0.24, 0.02, HC[2] + 0.04]], { r0: 0.052, r1: 0.05, col: VEIN, mat: 6, sides: 12 }); /* inferior vena cava */
    /* a lump in the lung (mass case) with fine spikes */
    if (scen === 'mass' && !hide) {
      const c = CM.MS, r = CM.MR;
      ellipsoid(m, c, r, r, r, [0.82, 0.38, 0.32], 0, 24, 16, null, d => 0.92 + 0.12 * Math.sin(5 * Math.acos(d[1])) * Math.cos(3 * Math.atan2(d[2], d[0])) + 0.07 * Math.sin(7 * Math.atan2(d[2], d[0]) + 2 * Math.acos(d[1])));
      for (let k = 0; k < 22; k++) { const y = 1 - 2 * (k + 0.5) / 22, rr = Math.sqrt(1 - y * y), a = k * 2.399963, d = [rr * Math.cos(a), y, rr * Math.sin(a)]; tube(m, [add(c, mul(d, r * 0.85)), add(c, mul(d, r * (1.55 + 0.35 * ((k * 7) % 5) / 4)))], { r0: 0.012, r1: 0.002, col: [0.82, 0.38, 0.32], mat: 0, sides: 5 }); }
    }
    /* windpipe (with its cartilage rings), bronchi and the airway tree with the artery that runs beside each branch */
    const T = CM.getTree(), tf = p => {
      if (!S.ptx || p[0] > -0.1) return p;
      const d = Math.hypot(p[0] - CM.HIL[0], p[1] - CM.HIL[1], p[2] - CM.HIL[2]), w = sstep(0.05, 0.4, d);
      return [p[0] + w * (CM.HIL2[0] + CM.PS * (p[0] - CM.HIL[0]) - p[0]), p[1] + w * (CM.HIL2[1] + CM.PS * (p[1] - CM.HIL[1]) - p[1]), p[2] + w * (CM.HIL2[2] + CM.PS * (p[2] - CM.HIL[2]) - p[2])];
    };
    /* the airway tree of the CT model fills a straight-walled chest: move it into the cone-shaped chest the lungs are drawn in (the windpipe on the midline stays put) */
    const tm = p => { const t = tapPt(p), w = sstep(0.02, 0.3, Math.abs(p[0])); return [t[0], p[1], p[2] + (t[2] - p[2]) * w]; };
    let used = 0;
    T.forEach((sg, ti) => {
      if (sg.fill || sg.gen > GEN_MAX) return;
      const a = tf(tm(sg.a)), b = tf(tm(sg.b)), d = norm(sub(b, a)), big = sg.gen <= 1;
      if (ti === 0) {
        const pts = []; for (let s = 0; s <= 44; s++) pts.push([a[0] + (b[0] - a[0]) * s / 44, a[1] + (b[1] - a[1]) * s / 44, a[2] + (b[2] - a[2]) * s / 44]);
        tube(m, pts, { r0: sg.r, r1: sg.r2, col: AIR, mat: 6, sides: 14, rf: f => 0.9 + 0.1 * Math.pow(Math.abs(Math.sin(f * 44 * Math.PI / 1.7)), 0.4) });
      } else tube(m, [a, b], { r0: sg.r, r1: sg.r2, col: AIR, mat: 6, sides: big ? 12 : 6 });
      if (sg.gen <= 3) ball(m, b, sg.r2, AIR, 6, 8, 5);
      if (sg.gen >= 1) {
        let off = norm(cross(d, Math.abs(d[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])); if (sg.gen % 2) off = mul(off, -1);
        const pa = add(a, mul(off, sg.r * 1.75)), pb = add(b, mul(off, sg.r2 * 1.75));
        tube(m, [pa, pb], { r0: sg.r * 0.78, r1: sg.r2 * 0.78, col: PART, mat: 6, sides: big ? 10 : 5 });
      }
      used++;
    });
    return { mesh: toBuf(m), used };
  }

  /* extra drawing the page asks for each time (the X-ray beam and plate, the ultrasound probe): flat-coloured balls, lines (dashed if wanted), tubes and quads */
  function buildDyn(items) {
    if (!items || !items.length) return null;
    const m = newMesh();
    items.forEach(it => {
      const mat = it.mat == null ? 7 : it.mat;
      if (it.t === 'ball') ellipsoid(m, it.c, it.r, it.r, it.r, it.col, mat, 14, 9);
      else if (it.t === 'tube') tube(m, it.pts, { r0: it.r, r1: it.r1 == null ? it.r : it.r1, col: it.col, mat, sides: it.sides || 10, flat: it.flat, rf: it.rf, up: it.up, colf: it.colf });
      else if (it.t === 'ell') {
        /* an ellipsoid with three radii r [x, y, z]; u and v turn it (its x and y axes); rfn(direction) may reshape it (a head) */
        const b0 = m.v.length / 10; ellipsoid(m, it.c, it.r[0], it.r[1], it.r[2], it.col, mat, it.nu || 14, it.nv || 9, null, it.rfn);
        if (it.u || it.v) {
          const ux = norm(it.u || [1, 0, 0]), v0 = it.v || [0, 1, 0], uy = norm(sub(v0, mul(ux, dot(v0, ux)))), uz = cross(ux, uy);
          const rot = a => [ux[0] * a[0] + uy[0] * a[1] + uz[0] * a[2], ux[1] * a[0] + uy[1] * a[1] + uz[1] * a[2], ux[2] * a[0] + uy[2] * a[1] + uz[2] * a[2]];
          for (let k = b0, n = m.v.length / 10; k < n; k++) {
            const o = k * 10, p2 = rot([m.v[o] - it.c[0], m.v[o + 1] - it.c[1], m.v[o + 2] - it.c[2]]), n2 = rot([m.v[o + 3], m.v[o + 4], m.v[o + 5]]);
            m.v[o] = it.c[0] + p2[0]; m.v[o + 1] = it.c[1] + p2[1]; m.v[o + 2] = it.c[2] + p2[2]; m.v[o + 3] = n2[0]; m.v[o + 4] = n2[1]; m.v[o + 5] = n2[2];
          }
        }
      } else if (it.t === 'poly') {
        /* a flat convex polygon (3 or more points), fanned from the first */
        const n = norm(cross(sub(it.p[1], it.p[0]), sub(it.p[2], it.p[0]))), b = m.v.length / 10;
        it.p.forEach(p => vtx(m, p, n, it.col, mat)); for (let k = 1; k < it.p.length - 1; k++) m.i.push(b, b + k, b + k + 1);
      }
      else if (it.t === 'line') {
        const d = sub(it.b, it.a), L = len(d) || 1;
        if (it.dash) { const step = it.dash[0] + it.dash[1], n = Math.floor(L / step); for (let k = 0; k <= n; k++) { const s0 = k * step, s1 = Math.min(s0 + it.dash[0], L); if (s1 > s0) tube(m, [add(it.a, mul(d, s0 / L)), add(it.a, mul(d, s1 / L))], { r0: it.r, r1: it.r, col: it.col, mat, sides: 5 }); } }
        else tube(m, [it.a, it.b], { r0: it.r, r1: it.r, col: it.col, mat, sides: 5 });
      } else if (it.t === 'quad') {
        const n = norm(cross(sub(it.p[1], it.p[0]), sub(it.p[3], it.p[0]))), b = m.v.length / 10;
        it.p.forEach(p => vtx(m, p, n, it.col, mat)); m.i.push(b, b + 1, b + 2, b, b + 2, b + 3);
      } else if (it.t === 'box') {
        /* a box with flat sides: c centre, s [x, y, z] sizes, u and v the first two axes (default world x and y) */
        const ux = it.u ? norm(it.u) : [1, 0, 0], uy = it.v ? norm(it.v) : [0, 1, 0], uz = norm(cross(ux, uy)), ax = [ux, uy, uz], hs = [it.s[0] / 2, it.s[1] / 2, it.s[2] / 2];
        for (let f = 0; f < 3; f++) [1, -1].forEach(sg => {
          const n = mul(ax[f], sg), a = ax[(f + 1) % 3], bb = ax[(f + 2) % 3], ha = hs[(f + 1) % 3], hb = hs[(f + 2) % 3], ctr = add(it.c, mul(n, hs[f])), b0 = m.v.length / 10;
          [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(k => vtx(m, add(add(ctr, mul(a, k[0] * ha)), mul(bb, k[1] * hb)), n, it.col, mat));
          m.i.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3);
        });
      } else if (it.t === 'bevel') {
        /* a hollow tube from a to b whose far end is cut on a slant (a rigid bronchoscope barrel): L = how much longer the u side is; the slanted opening is painted faceCol */
        const ax = norm(sub(it.b, it.a)), u0 = norm(sub(it.u || [0, 1, 0], mul(ax, dot(it.u || [0, 1, 0], ax)))), w0 = cross(ax, u0), sides = it.sides || 28, b0 = m.v.length / 10;
        for (let s = 0; s < sides; s++) {
          const an = TAU * s / sides, c = Math.cos(an), sn = Math.sin(an), dr = add(mul(u0, c), mul(w0, sn));
          vtx(m, add(it.a, mul(dr, it.r)), dr, it.col, mat); vtx(m, add(add(it.b, mul(dr, it.r)), mul(ax, it.L * (1 + c) / 2)), dr, it.col, mat);
        }
        for (let s = 0; s < sides; s++) { const i0 = b0 + 2 * s, i1 = b0 + 2 * ((s + 1) % sides); m.i.push(i0, i0 + 1, i1 + 1, i0, i1 + 1, i1); }
        let fn = norm(cross(norm(add(mul(u0, 2 * it.r), mul(ax, it.L))), w0)); if (dot(fn, ax) < 0) fn = mul(fn, -1);
        const f0 = m.v.length / 10; vtx(m, add(it.b, mul(ax, it.L / 2)), fn, it.faceCol || it.col, mat);
        for (let s = 0; s < sides; s++) { const an = TAU * s / sides, c = Math.cos(an), sn = Math.sin(an), dr = add(mul(u0, c), mul(w0, sn)); vtx(m, add(add(it.b, mul(dr, it.r * 0.985)), mul(ax, it.L * (1 + c) / 2)), fn, it.faceCol || it.col, mat); }
        for (let s = 0; s < sides; s++) m.i.push(f0, f0 + 1 + s, f0 + 1 + ((s + 1) % sides));
      } else if (it.t === 'cyl' || it.t === 'disc') {
        /* cyl: a closed cylinder from a to b (radius r, r1 at the b end); disc: a flat circle at c facing n */
        const cap = (c, n, r) => {
          const u = norm(cross(n, Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), w = cross(n, u), sides = it.sides || 18, b0 = m.v.length / 10;
          vtx(m, c, n, it.col, mat);
          for (let s = 0; s < sides; s++) { const an = TAU * s / sides; vtx(m, add(c, add(mul(u, Math.cos(an) * r), mul(w, Math.sin(an) * r))), n, it.col, mat); }
          for (let s = 0; s < sides; s++) m.i.push(b0, b0 + 1 + s, b0 + 1 + ((s + 1) % sides));
        };
        if (it.t === 'disc') cap(it.c, norm(it.n), it.r);
        else { const ax = norm(sub(it.b, it.a)), r1 = it.r1 == null ? it.r : it.r1; tube(m, [it.a, it.b], { r0: it.r, r1, col: it.col, mat, sides: it.sides || 18 }); cap(it.a, mul(ax, -1), it.r); cap(it.b, ax, r1); }
      }
    });
    return m.i.length ? toBuf(m) : null;
  }

  /* ---------- tiny matrix helpers (column-major) ---------- */
  function perspective(fovy, aspect, near, far) {
    const f = 1 / Math.tan(fovy / 2);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
  }
  function lookAt(eye, ctr, up) {
    const f = norm(sub(ctr, eye)), r = norm(cross(f, up)), u = cross(r, f);
    return { m: [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1], f, r, u };
  }
  function mmul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }

  /* ---------- shaders ---------- */
  const VS = 'attribute vec3 aPos; attribute vec3 aNrm; attribute vec4 aCol; uniform mat4 uVP; varying vec3 vP; varying vec3 vN; varying vec4 vC;\nvoid main(){ vP = aPos; vN = aNrm; vC = aCol; gl_Position = uVP * vec4(aPos, 1.0); }';
  const FS = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'uniform vec3 uCam; uniform vec3 uL1; uniform vec3 uL2; uniform vec4 uClip; uniform float uClipOn; uniform float uCap; uniform float uAlpha; uniform float uPass;',
    'uniform vec3 uPtxFrom; uniform vec3 uPtxTo; uniform float uPtxInv; uniform float uRight; uniform vec3 uHC; uniform vec3 uHR;',
    'varying vec3 vP; varying vec3 vN; varying vec4 vC;',
    'float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }',
    'float vn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(mix(h31(i), h31(i + vec3(1.0,0.0,0.0)), f.x), mix(h31(i + vec3(0.0,1.0,0.0)), h31(i + vec3(1.0,1.0,0.0)), f.x), f.y),',
    '             mix(mix(h31(i + vec3(0.0,0.0,1.0)), h31(i + vec3(1.0,0.0,1.0)), f.x), mix(h31(i + vec3(0.0,1.0,1.0)), h31(i + vec3(1.0,1.0,1.0)), f.x), f.y), f.z); }',
    'void main(){',
    '  if (uClipOn > 0.5 && dot(vP, uClip.xyz) > uClip.w) discard;',
    '  vec3 N = normalize(vN); vec3 V = normalize(uCam - vP); float facing = dot(N, V);',
    '  if (uPass > 0.5 && uPass < 1.5 && facing < 0.0) discard;',
    '  if (uPass > 1.5 && facing > 0.0) discard;',
    '  bool inside = facing < 0.0;',
    '  if (inside) N = -N;',
    '  float m = vC.a * 10.0; vec3 col = vC.rgb; float spec = 0.15; float shin = 36.0; float alpha = uAlpha;',
    /* sliced organs: the inside of a cut solid is painted as the cut face (flat, so it reads as a solid slice) */
    '  if (uCap > 0.5 && inside && uPass < 0.5 && (m < 4.5 || m > 7.5)) {',
    '    vec3 cc = col; float n1 = vn(vP * 70.0); float n2 = vn(vP * 22.0);',
    '    if (m > 7.5) { gl_FragColor = vec4(col * (0.84 + 0.16 * max(dot(N, uL1), 0.0)), 1.0); return; }',
    '    if (m > 0.5 && m < 1.5) cc = vec3(0.86, 0.60, 0.60) * (0.93 + 0.12 * n1) * (0.94 + 0.10 * n2);',
    '    else if (m > 1.5 && m < 2.5) cc = vec3(0.70, 0.16, 0.16) * (0.94 + 0.10 * n1);',
    '    else if (m > 2.5 && m < 3.5) cc = vec3(0.93, 0.87, 0.74) * (0.94 + 0.10 * n1);',
    '    else cc = mix(col, vec3(0.80, 0.50, 0.46), 0.55) * (0.94 + 0.10 * n1);',
    '    float cl = 0.78 + 0.22 * max(dot(N, uL1), 0.0);',
    '    gl_FragColor = vec4(cc * cl, 1.0); return;',
    '  }',
    '  if (m > 0.5 && m < 1.5) {',
    '    vec3 q = (vP - uPtxFrom) * uPtxInv + uPtxTo;',
    '    float od = (q.y + 0.95 * q.z - 0.1275) * 0.7252;',
    '    float c1 = exp(-od * od / 0.00012);',
    '    float dh = q.y - 0.14 - 0.03 * q.z;',
    '    float c2 = exp(-dh * dh / 0.00012) * smoothstep(0.02, 0.07, od) * smoothstep(0.2, 0.32, -q.x) * uRight;',
    '    float cr = max(c1, c2);',
    '    col *= 1.0 - 0.55 * cr;',
    '    float rg = 1.0 - smoothstep(0.0, 0.06, abs(vn(q * 24.0) - 0.5));',
    '    col *= 1.0 - 0.03 * rg; col *= 0.96 + 0.08 * vn(q * 60.0); col = mix(col, col * vec3(0.80, 0.78, 0.86), 0.55 * smoothstep(0.55, 0.8, vn(q * 9.0)));',
    '    spec = 0.14 * (1.0 - cr); shin = 30.0;',
    '  } else if (m > 1.5 && m < 2.5) {',
    '    vec3 e = (vP - uHC) / uHR; vec3 A = normalize(vec3(0.55, -0.70, 0.45)); float ax = dot(e, A) / max(length(e), 0.3);',
    '    col = mix(col, vec3(0.60, 0.36, 0.58), smoothstep(-0.20, -0.36, ax) * 0.95);',
    '    float av = exp(-((ax + 0.27) / 0.03) * ((ax + 0.27) / 0.03));',
    '    vec3 F = normalize(vec3(-0.15, 0.1, 1.0)); vec3 N2 = normalize(cross(A, F)); float d2 = dot(normalize(e), N2) / 0.035;',
    '    float iv = exp(-d2 * d2) * smoothstep(-0.32, -0.22, ax) * smoothstep(-0.05, 0.25, dot(normalize(e), F));',
    '    col = mix(col, vec3(0.96, 0.80, 0.42), max(av, iv) * 0.88);',
    '    col *= 0.95 + 0.08 * vn(vP * 34.0); spec = 0.36; shin = 46.0;',
    '  } else if (m > 2.5 && m < 3.5) {',
    '    col *= 0.92 + 0.12 * vn(vP * 45.0); spec = 0.16; shin = 24.0;',
    '  } else if (m > 4.5 && m < 5.5) {',
    '    float f = 1.0 - abs(facing); alpha = 0.015 + 0.30 * f * f * f * f; spec = 0.0;',
    '  } else if (m > 6.5) { gl_FragColor = vec4(col, alpha); return; }',
    '  else if (m > 5.5) { spec = 0.2; shin = 60.0; }',
    '  float wrap = 0.5 + 0.5 * dot(N, uL1); float fill = max(dot(N, uL2), 0.0);',
    '  vec3 c = col * (0.26 + 0.70 * wrap * wrap + 0.16 * fill);',
    '  vec3 H = normalize(uL1 + V); c += vec3(1.0, 0.97, 0.92) * pow(max(dot(N, H), 0.0), shin) * spec;',
    '  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0); c += vec3(0.5, 0.65, 0.95) * rim * 0.14;',
    '  float dep = clamp((length(vP - uCam) - 3.2) / 2.6, 0.0, 1.0); c *= 1.0 - 0.12 * dep;',
    '  gl_FragColor = vec4(c, alpha);',
    '}'
  ].join('\n');
  const FS2 = [
    '#ifdef GL_FRAGMENT_PRECISION_HIGH', 'precision highp float;', '#else', 'precision mediump float;', '#endif',
    'uniform sampler2D uTex; uniform float uMode; uniform float uPlane; uniform vec4 uMap; varying vec3 vP; varying vec3 vN; varying vec4 vC;',
    'void main(){',
    '  float ell = (vP.x * vP.x) / 1.44 + (vP.z * vP.z) / 0.553536; if (ell > 1.0) discard;',
    '  vec2 q = uPlane < 0.5 ? vP.xz : (uPlane < 1.5 ? vP.xy : vP.zy);',
    '  vec2 uv = vec2((q.x - uMap.x) / (uMap.y - uMap.x), (q.y - uMap.z) / (uMap.w - uMap.z));',
    '  float ed = smoothstep(0.945, 1.0, ell); if (uPlane > 0.5) ed = max(ed, smoothstep(0.985, 1.0, abs(vP.y - 0.19) / 0.89));',
    '  vec3 teal = vec3(0.18, 0.83, 0.75);',
    '  if (uMode > 1.5) gl_FragColor = vec4(teal, mix(0.05, 0.9, ed));',
    '  else if (uMode > 0.5) { vec3 c = texture2D(uTex, uv).rgb; gl_FragColor = vec4(mix(c, teal, ed * 0.85), 1.0); }',
    '  else gl_FragColor = vec4(teal, mix(0.16, 0.95, ed));',
    '}'
  ].join('\n');

  /* ---------- the drawing engine for one canvas ----------
     opts: ribs() -> list of rib point lists, vert -> y of each vertebra, organsUp -> raise liver/spleen/stomach (tall lungs), dist -> camera distance, genMax -> airway generations drawn */
  function create(canvas, opts) {
    opts = opts || {};
    const CM = window.CHESTMODEL; if (!CM) return null;
    let gl = null;
    try { gl = canvas.getContext('webgl', { antialias: true, alpha: false }); } catch (e) { gl = null; }
    if (!gl || !gl.getExtension('OES_element_index_uint')) return null;
    const R = { version: 0, stats: {} }, GEN_MAX = opts.genMax || 5;
    let lost = false, P1 = null, P2 = null, U1 = {}, U2 = {}, A1 = {}, A2 = {}, tex = null, sheetV = null, sheetI = null;
    const batches = [], dynB = [null, null, null, null];
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return p; };
    const locs = (p, ua, aa) => { const U = {}, A = {}; ua.forEach(n => { U[n] = gl.getUniformLocation(p, n); }); aa.forEach(n => { A[n] = gl.getAttribLocation(p, n); }); return { U, A }; };
    function upload(b) { b.vbo = gl.createBuffer(); b.ibo = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); gl.bufferData(gl.ARRAY_BUFFER, b.cpu.v, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, b.cpu.i, gl.STATIC_DRAW); b.n = b.cpu.i.length; }
    function mk(cpu) { const b = { cpu, vbo: null, ibo: null, n: 0 }; batches.push(b); if (!lost) upload(b); return b; }
    function drop(b) { if (!b) return; const k = batches.indexOf(b); if (k >= 0) batches.splice(k, 1); if (b.vbo && !lost) { gl.deleteBuffer(b.vbo); gl.deleteBuffer(b.ibo); } }
    function initGL() {
      P1 = prog(VS, FS); P2 = prog(VS, FS2);
      let r = locs(P1, ['uVP', 'uCam', 'uL1', 'uL2', 'uClip', 'uClipOn', 'uCap', 'uAlpha', 'uPass', 'uPtxFrom', 'uPtxTo', 'uPtxInv', 'uRight', 'uHC', 'uHR'], ['aPos', 'aNrm', 'aCol']); U1 = r.U; A1 = r.A;
      r = locs(P2, ['uVP', 'uTex', 'uMode', 'uPlane', 'uMap'], ['aPos']); U2 = r.U; A2 = r.A;
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      sheetV = gl.createBuffer(); sheetI = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sheetI); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
      batches.forEach(upload); dynB[0] = dynB[1] = dynB[2] = dynB[3] = null;
      if (R.lastSource) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, R.lastSource); }
    }
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; try { initGL(); } catch (err) { lost = true; } R.version++; });
    try { initGL(); } catch (err) { return null; }

    const t0 = Date.now();
    /* opts.bare: no chest at all, only what the page draws through dyn (the bronchoscope page) */
    const stat2 = opts.bare ? { bones: toBuf(newMesh()), soft: toBuf(newMesh()) } : buildStatic(CM, opts), bonesB = mk(stat2.bones), softB = mk(stat2.soft), skin = mk(opts.bare ? toBuf(newMesh()) : buildSkin()), tableB = mk(opts.bare ? toBuf(newMesh()) : buildTable(CM));
    R.stats.static = (bonesB.cpu.i.length + softB.cpu.i.length) / 3; R.stats.ms = Date.now() - t0;
    let ckey = '', lungR = null, lungL = null, caseB = null, curS = null;
    /* choose the case to show: its lungs, heart and airway tree are (re)built; the same case again costs nothing.
       spec: S (the chest scene from CHESTMODEL), scen (name), hide (do not show where the disease is), patch(side, vertex) -> [r,g,b] or null, key (to tell cases apart) */
    R.setCase = spec => {
      const key = (spec.key || spec.scen) + '|' + (spec.hide ? 1 : 0); if (key === ckey) return; ckey = key;
      drop(lungR); drop(lungL); drop(caseB);
      const t1 = Date.now(), S = spec.S, patch = spec.patch || ((side, v) => CM.patch3(spec.scen, side, v[0], v[1], v[2]));
      const c = buildCase(CM, S, spec.scen, spec.hide, GEN_MAX);
      lungR = mk(lungMesh(CM, 1, S, spec.scen, spec.hide, patch)); lungL = mk(lungMesh(CM, 2, S, spec.scen, spec.hide, patch)); caseB = mk(c.mesh);
      curS = S; R.stats.tree = c.used; R.stats.caseTris = caseB.cpu.i.length / 3; R.stats.caseMs = Date.now() - t1; R.version++;
    };
    /* the CT picture (a canvas) that is painted on the plane */
    R.texture = src => { R.lastSource = src; if (lost) return; gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); };

    let last = null;
    const C0 = [0, 0.19, 0], DIST = opts.dist || 5.3, FOV = 28 * Math.PI / 180;
    function dynDraw(k, items, alpha, key) {
      let b = dynB[k];
      if (key && b && b.vbo && b.key === key) { drawB(b, { alpha }); return; } /* same drawing as last time: reuse it */
      const cpu = buildDyn(items); if (!cpu) return;
      if (!b || !b.vbo) b = dynB[k] = { vbo: gl.createBuffer(), ibo: gl.createBuffer(), n: 0 };
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); gl.bufferData(gl.ARRAY_BUFFER, cpu.v, gl.DYNAMIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, cpu.i, gl.DYNAMIC_DRAW); b.n = cpu.i.length; b.key = key || null;
      drawB(b, { alpha });
    }
    function bind(b, A) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.vertexAttribPointer(A.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(A.aNrm, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(A.aCol, 4, gl.FLOAT, false, 40, 24);
    }
    function drawB(b, o) {
      if (!b || !b.vbo || !b.n) return;
      bind(b, A1);
      gl.uniform1f(U1.uAlpha, o.alpha); gl.uniform1f(U1.uPass, o.pass || 0); gl.uniform1f(U1.uRight, o.right ? 1 : 0);
      gl.uniform3fv(U1.uPtxFrom, o.ptx ? CM.HIL2 : [0, 0, 0]); gl.uniform3fv(U1.uPtxTo, o.ptx ? CM.HIL : [0, 0, 0]); gl.uniform1f(U1.uPtxInv, o.ptx ? 1 / CM.PS : 1);
      gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_INT, 0);
    }
    /* o: yaw, pitch, plane ('ax','co','sa'), lvl, cut, see, map [u0,u1,v0,v1], bg [r,g,b], noSheet */
    R.draw = o => {
      if (lost || !P1) return;
      const W = canvas.width, H = canvas.height; if (W < 2 || H < 2) return;
      const cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), cd = [-cp * Math.sin(o.yaw), sp, cp * Math.cos(o.yaw)];
      const T = o.target || C0, eye = add(T, mul(cd, o.dist || DIST)); /* target and dist let a page look at one part closely (the bronchoscope page) */
      const view = lookAt(eye, T, [0, 1, 0]), vp = mmul(perspective(FOV, W / H, o.dist && o.dist < 3 ? 0.1 : 0.5, 24), view.m);
      const pl = o.plane === 'ax' ? 0 : o.plane === 'co' ? 1 : 2, ax = pl === 0 ? 1 : pl === 1 ? 2 : 0;
      const sgn = cd[ax] >= 0 ? 1 : -1, nClip = [0, 0, 0]; nClip[ax] = sgn;
      const org = !!o.organs, cutOn = !!o.cut || org; /* organs: slice the organs themselves (their insides show), instead of painting the CT picture on the plane */
      const clip = { on: cutOn, n: nClip, d: sgn * (o.lvl || 0) };
      gl.viewport(0, 0, W, H); gl.clearColor(o.bg[0], o.bg[1], o.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.CULL_FACE);
      gl.useProgram(P1);
      [A1.aPos, A1.aNrm, A1.aCol].forEach(a => gl.enableVertexAttribArray(a));
      gl.uniformMatrix4fv(U1.uVP, false, new Float32Array(vp)); gl.uniform3fv(U1.uCam, eye);
      gl.uniform3fv(U1.uL1, norm(add(add(mul(view.r, -0.55), mul(view.u, 0.75)), mul(view.f, -0.62)))); gl.uniform3fv(U1.uL2, norm(add(add(mul(view.r, 0.7), mul(view.u, -0.3)), mul(view.f, -0.5))));
      gl.uniform4f(U1.uClip, nClip[0], nClip[1], nClip[2], clip.d); gl.uniform1f(U1.uClipOn, clip.on ? 1 : 0); gl.uniform1f(U1.uCap, org ? 1 : 0);
      const hx = curS && curS.hx ? curS.hx : 0; gl.uniform3fv(U1.uHC, [CM.HC[0] + hx, CM.HC[1], CM.HC[2]]); gl.uniform3fv(U1.uHR, CM.HR);
      const ptx = !!(curS && curS.ptx);
      if (!o.noBones) drawB(bonesB, { alpha: 1 }); drawB(softB, { alpha: 1 }); drawB(caseB, { alpha: 1 }); if (cutOn) drawB(tableB, { alpha: 1 });
      if (o.dyn) dynDraw(0, o.dyn.solid, 1, o.dyn.key);
      if (o.dyn && o.dyn.live) dynDraw(3, o.dyn.live, 1); /* the moving part of a scene: rebuilt every frame */
      if (!o.see) { drawB(lungR, { alpha: 1, right: true, ptx }); drawB(lungL, { alpha: 1 }); }
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      if (o.see) { [2, 1].forEach(ps => { drawB(lungR, { alpha: 0.30, pass: ps, right: true, ptx }); drawB(lungL, { alpha: 0.30, pass: ps }); }); }
      if (cutOn) drawB(skin, { alpha: 1 });
      /* the plane */
      if (!o.noSheet) {
        gl.useProgram(P2);
        for (let i = 0; i < 8; i++) gl.disableVertexAttribArray(i);
        gl.enableVertexAttribArray(A2.aPos);
        const lv = o.lvl, e = 1.3, y0 = -0.70, y1 = 1.08;
        const q = pl === 0 ? [[-e, lv, -0.8], [e, lv, -0.8], [e, lv, 0.8], [-e, lv, 0.8]] : pl === 1 ? [[-e, y0, lv], [e, y0, lv], [e, y1, lv], [-e, y1, lv]] : [[lv, y0, -0.8], [lv, y0, 0.8], [lv, y1, 0.8], [lv, y1, -0.8]];
        gl.bindBuffer(gl.ARRAY_BUFFER, sheetV); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([].concat(q[0], q[1], q[2], q[3])), gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, sheetI); gl.vertexAttribPointer(A2.aPos, 3, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix4fv(U2.uVP, false, new Float32Array(vp)); gl.uniform1f(U2.uPlane, pl); gl.uniform4fv(U2.uMap, o.map); gl.uniform1f(U2.uMode, org ? 2 : o.cut ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U2.uTex, 0);
        if (o.cut && !org) { gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -1); } else gl.disable(gl.DEPTH_TEST);
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
        gl.disableVertexAttribArray(A2.aPos);
      }
      if (o.dyn && (o.dyn.fill || o.dyn.over)) {
        gl.useProgram(P1); [A1.aPos, A1.aNrm, A1.aCol].forEach(a => gl.enableVertexAttribArray(a));
        gl.uniform1f(U1.uClipOn, 0); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        dynDraw(1, o.dyn.fill, o.dyn.fillA == null ? 0.13 : o.dyn.fillA); dynDraw(2, o.dyn.over, 0.95);
        gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      }
      last = { vp, cd, clip, T, w: canvas.clientWidth || W, h: canvas.clientHeight || H };
    };
    /* where a point of the chest is on the screen (css pixels), how far in front of the middle it is, and whether the cut has removed it */
    R.project = p => {
      if (!last) return null;
      const v = last.vp, cx = v[0] * p[0] + v[4] * p[1] + v[8] * p[2] + v[12], cy = v[1] * p[0] + v[5] * p[1] + v[9] * p[2] + v[13], cw = v[3] * p[0] + v[7] * p[1] + v[11] * p[2] + v[15];
      if (cw <= 0) return null;
      return { x: (cx / cw + 1) / 2 * last.w, y: (1 - cy / cw) / 2 * last.h, near: dot(sub(p, last.T), last.cd), cutOff: last.clip.on && dot(last.clip.n, p) > last.clip.d, scale: last.h / (2 * Math.tan(FOV / 2) * cw) };
    };
    R.camDir = () => last ? last.cd : null;
    R.taper = tapPt; /* a point of the straight model wall -> the same point on the cone-shaped rib cage drawn here */
    R.dispose = () => { try { batches.slice().forEach(drop); const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) { /* already gone */ } lost = true; };
    return R;
  }

  window.Chest3D = { create };
})();
