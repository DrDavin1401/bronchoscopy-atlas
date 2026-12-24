/* Doctor3D: the Patient guide picture drawn as a shaded 3D clinic room (the doctor, the patient on the couch, the nurse, the scope tower, the monitor).
   Everything is built from simple solid shapes by this app and drawn by chest3d.js (WebGL): a stylised, realistic-looking 3D drawing, not a photo and not a real person.
   Same eleven scenes as the old flat picture. Drag sideways to look from another side. The page falls back to the flat picture when WebGL is not available. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  function spline(pts, per) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
    }
    out.push(pts[pts.length - 1]); return out;
  }

  /* ---------- colours ---------- */
  const WALL = [0.90, 0.95, 1.0], FLOOR = [0.60, 0.69, 0.79], WHITE = [0.97, 0.98, 1.0], COAT = [0.96, 0.97, 0.99], TEAL = [0.18, 0.62, 0.56], NAVY = [0.15, 0.27, 0.40], NAVYD = [0.09, 0.13, 0.20];
  const SKIN_D = [0.80, 0.57, 0.41], SKIN_P = [0.87, 0.66, 0.49], SKIN_N = [0.89, 0.69, 0.53], HAIR = [0.10, 0.07, 0.06], MASKC = [0.56, 0.83, 0.92], SCRUB = [0.62, 0.84, 0.94];
  const STEEL = [0.78, 0.81, 0.86], STEELD = [0.52, 0.56, 0.63], BLK = [0.10, 0.11, 0.14], RED = [0.88, 0.25, 0.22], GRN = [0.10, 0.65, 0.34], ORG = [0.96, 0.62, 0.12], BLUE = [0.22, 0.50, 0.80];

  /* ---------- a builder puts shapes into a list, in the local frame of a person or a prop ---------- */
  const ID = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  function basisUF(up, front) { const y = norm(up), z = norm(sub(front, mul(y, dot(front, y)))), x = cross(y, z); return { x, y, z }; }
  const EXPO = 1.24;   /* the shader lights a plain surface to about 0.8, so colours are lifted a little (a white coat stays white); flat "unlit" shapes (material 7) are left alone */
  function builder(target, pos, bs) {
    const list = { push: it => { if (it.mat !== 7) { it.col = it.col.map(v => v * EXPO); if (it.colf) it.colf = it.colf.map(v => v * EXPO); } target.push(it); } };
    bs = bs || ID; pos = pos || [0, 0, 0];
    const P = p => [pos[0] + bs.x[0] * p[0] + bs.y[0] * p[1] + bs.z[0] * p[2], pos[1] + bs.x[1] * p[0] + bs.y[1] * p[1] + bs.z[1] * p[2], pos[2] + bs.x[2] * p[0] + bs.y[2] * p[1] + bs.z[2] * p[2]];
    const D = d => [bs.x[0] * d[0] + bs.y[0] * d[1] + bs.z[0] * d[2], bs.x[1] * d[0] + bs.y[1] * d[1] + bs.z[1] * d[2], bs.x[2] * d[0] + bs.y[2] * d[1] + bs.z[2] * d[2]];
    return {
      pos, bs, P, D, list: target,
      L: w => { const q = sub(w, pos); return [dot(q, bs.x), dot(q, bs.y), dot(q, bs.z)]; },
      ell: (c, r, col, mat, u, v, nu, nv, rfn) => list.push({ t: 'ell', c: P(c), r, u: D(u || [1, 0, 0]), v: D(v || [0, 1, 0]), col, mat: mat == null ? 0 : mat, nu, nv, rfn }),
      ball: (c, r, col, mat) => list.push({ t: 'ball', c: P(c), r, col, mat: mat == null ? 0 : mat }),
      tube: (pts, r, col, mat, r1, o) => list.push({ t: 'tube', pts: pts.map(P), r, r1, col, mat: mat == null ? 0 : mat, sides: (o && o.sides) || 8, flat: o && o.flat, rf: o && o.rf, up: o && o.up ? D(o.up) : null, colf: o && o.colf }),
      cyl: (a, b, r, col, mat, r1, sides) => list.push({ t: 'cyl', a: P(a), b: P(b), r, r1, col, mat: mat == null ? 0 : mat, sides: sides || 16 }),
      disc: (c, n, r, col, mat) => list.push({ t: 'disc', c: P(c), n: D(n), r, col, mat: mat == null ? 0 : mat, sides: 28 }),
      box: (c, s, col, mat, u, v) => list.push({ t: 'box', c: P(c), s, col, mat: mat == null ? 0 : mat, u: D(u || [1, 0, 0]), v: D(v || [0, 1, 0]) }),
      poly: (pts, col, mat) => list.push({ t: 'poly', p: pts.map(P), col, mat: mat == null ? 0 : mat })
    };
  }

  /* two-bone arm: where the elbow goes when the hand is at H */
  function ik(S, H, a, b, pole) {
    let d = sub(H, S), L = len(d); const mx = a + b - 0.004; if (L > mx) { H = add(S, mul(d, mx / L)); L = mx; }
    const dn = norm(sub(H, S)), cosA = clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1), ang = Math.acos(cosA);
    const p = norm(sub(pole, mul(dn, dot(pole, dn))));
    return { E: add(S, add(mul(dn, a * cosA), mul(p, a * Math.sin(ang)))), H };
  }
  /* a hand: palm, four fingers (curled when it grips something) and a thumb. f = direction of the forearm */
  function hand(B, W, f, skin, grip, sgn) {
    let s = cross(f, [0, 1, 0]); if (len(s) < 0.25) s = [1, 0, 0]; s = norm(s);
    const nr = norm(cross(s, f)), g = grip ? 1 : 0;
    B.ell(add(W, mul(f, 0.046)), [0.036, 0.016, 0.050], skin, 0, s, nr, 12, 8);
    [0.060, 0.069, 0.066, 0.054].forEach((L, k) => {
      const base = add(add(W, mul(f, 0.088)), mul(s, (k - 1.5) * 0.0185));
      const mid = add(add(base, mul(f, L * (g ? 0.5 : 0.55))), mul(nr, g ? -0.020 : -0.002)), tip = add(add(base, mul(f, L * (g ? 0.35 : 0.98))), mul(nr, g ? -0.052 : -0.006));
      B.tube([base, mid, tip], 0.0085, skin, 0, 0.0062, { sides: 6 });
    });
    const tb = add(add(W, mul(f, 0.034)), mul(s, 0.034 * (sgn || 1)));
    B.tube([tb, add(add(tb, mul(f, 0.036)), mul(s, 0.020 * (sgn || 1))), add(add(tb, mul(f, g ? 0.050 : 0.068)), mul(s, g ? 0.010 * (sgn || 1) : 0.030 * (sgn || 1)))], 0.0098, skin, 0, 0.0075, { sides: 6 });
  }
  function arm(B, S, Htarget, pole, sleeve, cuff, skin, grip, sgn) {
    const r = ik(S, Htarget, 0.29, 0.255, pole), E = r.E, W = r.H, f = norm(sub(W, E));
    B.tube([S, E], 0.052, sleeve, 0, 0.046, { sides: 10 }); B.ball(E, 0.047, sleeve, 0);
    B.tube([E, W], 0.046, sleeve, 0, 0.037, { sides: 10 }); B.cyl(sub(W, mul(f, 0.035)), add(W, mul(f, 0.004)), 0.040, cuff, 0, null, 12);
    hand(B, W, f, skin, grip, sgn);
    return { E, W, f };
  }

  /* ---------- the head: built every frame so it can blink, talk and turn a little ---------- */
  function head(B, o, open, blink) {
    const sk = o.skin, skD = mixc(sk, [0.42, 0.18, 0.12], 0.22), lip = mixc(sk, [0.70, 0.28, 0.28], 0.55);
    const C = [0, 0.118, 0.010];
    B.ell(C, [0.077, 0.104, 0.090], sk, 0, null, null, 22, 16, d => { const lo = Math.max(0, (-d[1] - 0.28) / 0.72); return 1 - 0.17 * lo - 0.05 * lo * lo * 0; });
    B.ell([0, 0.050, 0.044], [0.054, 0.040, 0.048], sk, 0, null, null, 14, 10);
    B.ell([0, 0.112, 0.095], [0.0105, 0.029, 0.015], sk, 0, null, null, 8, 8);
    B.ball([0, 0.091, 0.108], 0.0135, sk, 0, 8, 6);
    [-1, 1].forEach(s => {
      B.ell([s * 0.013, 0.090, 0.099], [0.0085, 0.0075, 0.009], sk, 0, null, null, 8, 6);
      B.ell([s * 0.034, 0.1445, 0.0845], [0.0185, 0.0070, 0.0075], skD, 0, null, null, 10, 6);                           /* shade of the upper lid */
      B.ell([s * 0.034, 0.134, 0.0860], [0.0158, 0.0108, 0.0075], [0.97, 0.96, 0.94], 6, null, null, 10, 7);            /* eyeball */
      if (blink > 0.5) B.ell([s * 0.034, 0.134, 0.0885], [0.0172, 0.0122, 0.0055], sk, 0, null, null, 10, 7);          /* eyelid down */
      else { B.ball([s * 0.034, 0.134, 0.0905], 0.0072, [0.20, 0.12, 0.07], 6, 8, 6); B.ball([s * 0.034, 0.134, 0.0955], 0.0036, [0.02, 0.02, 0.03], 6, 6, 5); B.ball([s * 0.0325, 0.1365, 0.0985], 0.0013, [1, 1, 1], 7, 4, 4); }
      B.tube([[s * 0.016, 0.154, 0.087], [s * 0.034, 0.1625, 0.0845], [s * 0.054, 0.158, 0.0725]], 0.0042, HAIR, 0, 0.0034, { sides: 6 });   /* eyebrow */
      B.ell([s * 0.0785, 0.117, 0.002], [0.0085, 0.027, 0.018], sk, 0, null, null, 8, 8);                                  /* ear */
    });
    if (o.mask) {
      B.ell([0, 0.066, 0.070], [0.063, 0.050, 0.040], MASKC, 0, null, null, 14, 10);
      [-1, 1].forEach(s => B.tube([[s * 0.058, 0.084, 0.060], [s * 0.081, 0.108, 0.020], [s * 0.081, 0.12, -0.002]], 0.0016, [0.80, 0.90, 0.95], 0, 0.0016, { sides: 4 }));
      B.tube([[-0.05, 0.088, 0.100], [0, 0.093, 0.108], [0.05, 0.088, 0.100]], 0.0028, [0.45, 0.66, 0.74], 0, 0.0028, { sides: 5 });
    } else {
      B.tube([[-0.026, 0.0585, 0.0865], [-0.012, 0.0555, 0.0925], [0.012, 0.0555, 0.0925], [0.026, 0.0585, 0.0865]], 0.0044, lip, 0, 0.0044, { sides: 6 });
      if (open > 0.05) {
        B.ell([0, 0.0525 - open * 0.004, 0.0895], [0.0165, 0.0035 + open * 0.0105, 0.006], [0.30, 0.07, 0.08], 0, null, null, 10, 6);
        B.tube([[-0.018, 0.0555, 0.0895], [0, 0.0535, 0.0945], [0.018, 0.0555, 0.0895]], 0.0042, lip, 0, 0.0042, { sides: 6 });
        B.tube([[-0.019, 0.049 - open * 0.0105, 0.0875], [0, 0.0445 - open * 0.0125, 0.0925], [0.019, 0.049 - open * 0.0105, 0.0875]], 0.0052, lip, 0, 0.0052, { sides: 6 });
      } else B.tube([[-0.020, 0.0495, 0.0875], [0, 0.0455, 0.0925], [0.020, 0.0495, 0.0875]], 0.0052, mixc(lip, [1, 0.6, 0.55], 0.15), 0, 0.0052, { sides: 6 });
    }
    if (o.cap) {
      B.ell([0, 0.178, -0.020], [0.088, 0.082, 0.100], o.cap, 0, null, null, 18, 12);
      B.ell([0, 0.120, -0.040], [0.082, 0.060, 0.088], o.cap, 0, null, null, 14, 9);
    } else if (!o.noHair) {
      const hc = o.hair || HAIR;
      B.ell([0, 0.155, -0.030], [0.082, 0.088, 0.098], hc, 0, null, null, 20, 12);
      B.ell([0, 0.203, 0.020], [0.060, 0.030, 0.050], hc, 0, null, null, 12, 8);
      B.ell([0, 0.112, -0.050], [0.076, 0.088, 0.068], hc, 0, null, null, 14, 9);
      [-1, 1].forEach(s => B.ell([s * 0.074, 0.140, 0.012], [0.010, 0.030, 0.024], hc, 0, null, null, 8, 6));
    }
  }

  /* ---------- a standing member of the team (body is static, arms and head are built each frame where they move) ---------- */
  const zFront = f => 0.125 * (0.93 - 0.11 * Math.sin(Math.min(f, 0.55) / 0.55 * Math.PI / 2) + 0.30 * Math.pow(Math.max(0, f - 0.55) / 0.45, 1.5));
  function standingBody(B, o) {
    const tr = o.trousers || [0.15, 0.22, 0.36], coat = o.coat, shirt = o.shirt, skin = o.skin;
    [-1, 1].forEach(s => {
      B.ell([s * 0.095, 0.045, 0.060], [0.052, 0.046, 0.135], [0.07, 0.08, 0.11], 6, null, null, 12, 8);
      B.tube([[s * 0.092, 0.90, 0], [s * 0.093, 0.50, 0.012], [s * 0.095, 0.10, 0.0]], 0.084, tr, 0, 0.054, { sides: 12 });
    });
    B.ell([0, 0.93, 0], [0.175, 0.105, 0.115], tr, 0, null, null, 14, 8);
    const rf = f => 0.93 - 0.11 * Math.sin(Math.min(f, 0.55) / 0.55 * Math.PI / 2) + 0.30 * Math.pow(Math.max(0, f - 0.55) / 0.45, 1.5);
    B.tube([[0, 1.42, 0], [0, 0.62, 0]], 0.125, coat, 0, 0.125, { flat: [1.58, 1], up: [1, 0, 0], sides: 22, rf });
    B.ell([0, 1.415, 0], [0.218, 0.064, 0.108], coat, 0, null, null, 16, 8);
    B.cyl([0, 1.40, 0], [0, 1.515, 0.006], 0.052, skin, 0, null, 14);
    /* shirt in the V of the coat, lapels, buttons, pocket, badge */
    const zf = y => (y > 1.42 ? 0.100 : zFront((1.42 - y) / 0.80)) + 0.004;
    B.poly([[-0.085, 1.455, zf(1.455)], [0.085, 1.455, zf(1.455)], [0.012, 1.17, zf(1.17)], [-0.012, 1.17, zf(1.17)]], shirt, 0);
    [-1, 1].forEach(s => {
      B.tube([[s * 0.088, 1.455, zf(1.455) + 0.003], [s * 0.050, 1.31, zf(1.31) + 0.003], [s * 0.014, 1.17, zf(1.17) + 0.003]], 0.0045, [0.80, 0.84, 0.90], 0, 0.0045, { sides: 5 });
      B.poly([[s * 0.092, 1.452, zf(1.452) + 0.002], [s * 0.145, 1.40, zf(1.40) + 0.002], [s * 0.060, 1.25, zf(1.25) + 0.002], [s * 0.052, 1.31, zf(1.31) + 0.002]], [0.93, 0.95, 0.98], 0);
    });
    B.tube([[0, 1.17, zf(1.17) + 0.002], [0, 0.90, zf(0.90) + 0.002], [0, 0.64, zf(0.64) + 0.002]], 0.0035, [0.78, 0.82, 0.89], 0, 0.0035, { sides: 5 });
    [1.10, 0.96, 0.82].forEach(y => B.ball([0.012, y, zf(y) + 0.001], 0.0085, [0.86, 0.88, 0.92], 6, 8, 6));
    B.box([0.105, 1.18, zf(1.18) + 0.003], [0.085, 0.07, 0.004], [0.90, 0.92, 0.96], 0);
    B.cyl([0.12, 1.185, zf(1.185) + 0.012], [0.12, 1.255, zf(1.255) + 0.012], 0.0055, [0.16, 0.30, 0.58], 6, null, 8);
    B.box([-0.095, 1.20, zf(1.20) + 0.004], [0.075, 0.048, 0.004], WHITE, 0); B.box([-0.095, 1.20, zf(1.20) + 0.007], [0.075, 0.009, 0.003], TEAL, 0);
    B.box([-0.123, 1.205, zf(1.205) + 0.0075], [0.016, 0.022, 0.003], [0.55, 0.70, 0.86], 0);
    /* collar and stethoscope */
    B.tube(Array.from({ length: 14 }, (_, k) => { const a = 0.55 + (TAU - 1.1) * k / 13; return [Math.sin(a) * 0.066, 1.485, -0.004 + Math.cos(a) * 0.062]; }), 0.0145, shirt, 0, 0.0145, { sides: 6 });
    if (o.steth) {
      const SC = [0.12, 0.13, 0.16];
      [-1, 1].forEach(s => B.tube(spline([[s * 0.068, 1.495, -0.025], [s * 0.088, 1.45, 0.045], [s * 0.095, 1.34, 0.108], [s * 0.060, 1.24, zf(1.24) + 0.008], [0.0, 1.15, zf(1.15) + 0.012]], 5), 0.0052, SC, 6, 0.0052, { sides: 6 }));
      B.tube([[0, 1.15, zf(1.15) + 0.012], [0.004, 1.09, zf(1.09) + 0.018]], 0.0058, SC, 6, 0.0058, { sides: 6 });
      B.cyl([0.01, 1.065, zf(1.065) + 0.014], [0.01, 1.065, zf(1.065) + 0.030], 0.025, STEEL, 6, null, 18);
      B.disc([0.01, 1.065, zf(1.065) + 0.0305], [0, 0, 1], 0.019, [0.58, 0.62, 0.68], 6);
    }
  }
  function standing(sc, o) {
    /* o: pos, yaw, coat, shirt, skin, hair, cap, mask, steth, trousers; returns what the scene needs to know (head frame, mouth, nose, shoulders) */
    const front = [Math.sin(o.yaw), 0, Math.cos(o.yaw)], bs = basisUF([0, 1, 0], front), Bs = builder(sc.items, o.pos, bs), Bl = builder(sc.live, o.pos, bs);
    standingBody(Bs, o);
    const info = { pos: o.pos, bs, Bs, Bl, o, sh: { l: [0.205, 1.40, 0], r: [-0.205, 1.40, 0] } };
    info.headAt = (sway, nod) => { const up = norm(add([0, 1, 0], mul(bs.x, sway * 0.10))), fr = norm(add(add(front, mul(bs.x, sway)), [0, nod || 0, 0])); return { pos: Bs.P([0, 1.50, 0.005]), bs: basisUF(up, fr) }; };
    info.worldMouth = (sway, nod) => { const hd = info.headAt(sway, nod), Bh = builder([], hd.pos, hd.bs); return Bh.P([0, 0.054, 0.10]); };
    return info;
  }
  function liveHead(info, t, talk, seed, closed, open2) {
    const sway = Math.sin(t * 0.8 + seed) * 0.07, nod = talk ? Math.sin(t * 5 + seed) * 0.025 : Math.sin(t * 0.6 + seed) * 0.01;
    const hd = info.headAt(sway, nod), Bh = builder(info.Bl.list, hd.pos, hd.bs);
    const blink = closed || ((t * 1.1 + seed * 3) % 4.2) < 0.13 ? 1 : 0, open = open2 != null ? open2 : (talk ? Math.abs(Math.sin(t * 10 + seed)) : 0);
    head(Bh, info.o, open, blink);
    return hd;
  }

  /* ---------- the patient on the couch ---------- */
  const BED_HINGE = [0.62, 0.67, 0];
  function patientPose(sit) {
    const al = sit ? 1.05 : 0.40, d = [-Math.cos(al), Math.sin(al), 0], n = [Math.sin(al), Math.cos(al), 0];
    const surf = add(BED_HINGE, mul(n, 0.045)), hips = add(add(surf, mul(d, 0.06)), mul(n, 0.105));
    const neck = add(hips, mul(d, 0.56)), headTop = add(neck, mul(d, 0.04)), front = norm(add(mul(n, Math.cos(0.55)), mul([0, 0, 1], Math.sin(0.55))));
    return { al, d, n, surf, hips, neck, headTop, front, bs: basisUF(d, front), shoulder: add(hips, mul(d, 0.46)) };
  }
  function patientStatic(sc, pp, oxygen) {
    const B = builder(sc.items);
    const blanket = [0.50, 0.70, 0.86];
    B.ell([1.34, 0.835, 0], [0.66, 0.125, 0.31], blanket, 0, null, null, 28, 14, d => 1 + 0.12 * Math.exp(-Math.pow((d[0] - 0.40) / 0.2, 2)) * Math.max(0, d[1]) + 0.07 * Math.exp(-Math.pow((d[0] - 0.86) / 0.12, 2)) * Math.max(0, d[1]));
    B.tube([[0.74, 0.90, -0.30], [0.74, 0.97, 0], [0.74, 0.90, 0.30]], 0.038, [0.58, 0.77, 0.91], 0, 0.038, { sides: 8 });    /* folded edge of the blanket */
    if (!pp.sit) B.ell(add(pp.neck, add(mul(pp.d, 0.04), mul(pp.n, -0.03))), [0.14, 0.055, 0.21], [0.97, 0.98, 1.0], 0, pp.d, pp.n, 12, 8);   /* pillow */
  }
  function patientLive(sc, pp, o, t, talkCough) {
    /* torso, arms and head: they breathe, blink, cough and raise a hand */
    const L = sc.live, B = builder(L);
    const br = Math.sin(t * 1.9) * (o.cough ? 0.012 : 0.010), jerk = o.cough ? Math.pow(Math.max(0, Math.sin(t * 5)), 6) * 0.03 : 0;
    const gown = [0.66, 0.80, 0.91], sk = SKIN_P;
    const tc = add(pp.hips, mul(pp.d, 0.27));
    B.ell(tc, [0.30, 0.115 + br, 0.19], gown, 0, pp.d, pp.n, 18, 12);
    B.ell(add(pp.hips, mul(pp.d, 0.47)), [0.075, 0.10 + br, 0.215], gown, 0, pp.d, pp.n, 12, 8);
    B.ell(pp.hips, [0.12, 0.10, 0.19], gown, 0, pp.d, pp.n, 12, 8);
    const nk = add(pp.neck, mul(pp.n, 0.0)); B.cyl(add(pp.neck, mul(pp.d, -0.06)), add(nk, mul(pp.d, 0.05)), 0.050, sk, 0, null, 12);
    /* head, turned a little towards the room */
    const hp = add(pp.headTop, mul(pp.n, jerk)), bsH = basisUF(add(pp.d, mul(pp.n, 0.0)), norm(add(pp.front, mul(pp.n, Math.sin(t * 0.7) * 0.03))));
    const Bh = builder(L, hp, bsH), closed = o.sleepy ? Math.sin(t * 0.9) > -0.5 : o.cough, blink = closed || (t % 3.7) < 0.13;
    head(Bh, { skin: sk, hair: HAIR, mask: false }, o.cough ? 0.7 + 0.3 * Math.sin(t * 9) : (o.open ? 0.5 : 0), blink ? 1 : 0);
    /* arms */
    const sPts = { near: add(pp.shoulder, [0, 0, 0.215]), far: add(pp.shoulder, [0, 0, -0.215]) };
    const restNear = [1.22, 0.955, 0.25], restFar = [1.10, 0.955, -0.24];
    let handNear = restNear;
    if (o.hand) { const up = Math.min(1, (t % 5) / 0.8) * (t % 5 < 3.4 ? 1 : 0); handNear = [lerp(restNear[0], 0.55, up), lerp(restNear[1], 1.50, up), lerp(restNear[2], 0.45, up)]; }
    if (o.iv) handNear = [1.0, 0.96, 0.30];
    arm(B, sPts.near, handNear, [0.2, -0.5, 0.8], gown, [0.80, 0.88, 0.95], sk, false, 1);
    arm(B, sPts.far, restFar, [0.2, -0.5, -0.8], gown, [0.80, 0.88, 0.95], sk, false, -1);
    return { head: Bh, nose: Bh.P([0, 0.093, 0.105]), mouth: Bh.P([0, 0.05, 0.095]), hs: hp, handNear };
  }

  /* ---------- the room and the props ---------- */
  function room(sc, wired) {
    const B = builder(sc.items);
    B.box([0.45, 1.5, -1.62], [9, 3.2, 0.1], [0.80, 0.88, 0.96], 7); B.box([0.45, -0.05, 0.4], [9, 0.1, 5.4], [0.74, 0.82, 0.90], 0);
    for (let x = -3.6; x <= 4.6; x += 0.8) B.box([x, 0.002, 0.4], [0.012, 0.004, 5.2], [0.60, 0.69, 0.80], 0);
    for (let z = -1.4; z <= 2.8; z += 0.8) B.box([0.45, 0.002, z], [9, 0.004, 0.012], [0.60, 0.69, 0.80], 0);
    B.box([0.45, 0.06, -1.565], [9, 0.12, 0.02], [0.62, 0.72, 0.83], 7);
    B.box([0.45, 0.98, -1.565], [9, 0.05, 0.035], [0.70, 0.79, 0.88], 7);
    if (!wired) {
      B.box([2.45, 1.95, -1.55], [0.58, 0.46, 0.035], [0.98, 0.99, 1.0], 7); B.box([2.45, 1.95, -1.53], [0.53, 0.41, 0.012], [0.55, 0.66, 0.80], 7);
      B.box([2.45, 1.95, -1.52], [0.49, 0.37, 0.012], [0.99, 0.99, 1.0], 7);
      B.box([2.45, 1.95, -1.51], [0.08, 0.27, 0.010], RED, 7); B.box([2.45, 1.95, -1.51], [0.27, 0.08, 0.010], RED, 7);
    }
  }
  function couch(sc, pp) {
    const B = builder(sc.items), mat = [0.17, 0.46, 0.58], frame = [0.20, 0.29, 0.40];
    B.box([1.34, 0.58, 0], [1.50, 0.10, 0.62], frame, 0);
    [[0.70, 0.27], [0.70, -0.27], [2.0, 0.27], [2.0, -0.27]].forEach(p => { B.cyl([p[0], 0.06, p[1]], [p[0], 0.53, p[1]], 0.028, [0.66, 0.71, 0.78], 6, null, 12); B.ball([p[0], 0.045, p[1]], 0.045, [0.12, 0.14, 0.18], 0, 8, 6); });
    B.box([1.34, 0.67, 0], [1.46, 0.09, 0.72], mat, 0);
    const ctr = add(BED_HINGE, mul(pp.d, 0.43));
    B.box(ctr, [0.86, 0.09, 0.72], mat, 0, pp.d, pp.n);
    B.box(add(ctr, mul(pp.n, -0.07)), [0.82, 0.05, 0.62], frame, 0, pp.d, pp.n);
    [[0.34, 0.385], [0.34, -0.385]].forEach(() => 0);
    B.tube([[0.66, 0.78, 0.40], [1.65, 0.78, 0.40], [2.02, 0.74, 0.40]], 0.014, [0.74, 0.79, 0.86], 6, 0.014, { sides: 8 });      /* side rail */
  }
  function ivStand(sc, x, z) {
    const B = builder(sc.items);
    B.cyl([x, 0.05, z], [x, 2.0, z], 0.014, STEELD, 6, null, 10); B.cyl([x, 0.02, z], [x, 0.06, z], 0.16, STEEL, 6, null, 18);
    B.tube([[x - 0.16, 2.0, z], [x + 0.16, 2.0, z]], 0.012, STEELD, 6, 0.012, { sides: 6 });
    B.ell([x + 0.12, 1.84, z], [0.06, 0.11, 0.025], [0.90, 0.96, 1.0], 6, null, null, 10, 8); B.ell([x + 0.12, 1.80, z + 0.003], [0.050, 0.075, 0.022], [0.62, 0.82, 0.96], 0, null, null, 10, 8);
    return { bag: [x + 0.12, 1.70, z] };
  }
  function airwayPic(B, c, k, front) {
    const z = front;
    B.disc([c[0], c[1], z], [0, 0, 1], 0.19 * k, [0.60, 0.27, 0.26], 7); B.disc([c[0], c[1], z + 0.001], [0, 0, 1], 0.165 * k, [0.78, 0.40, 0.37], 7); B.disc([c[0], c[1], z + 0.002], [0, 0, 1], 0.13 * k, [0.89, 0.52, 0.46], 7);
    B.disc([c[0] - 0.055 * k, c[1] - 0.006 * k, z + 0.003], [0, 0, 1], 0.05 * k, [0.13, 0.05, 0.07], 7); B.disc([c[0] + 0.055 * k, c[1] - 0.006 * k, z + 0.003], [0, 0, 1], 0.05 * k, [0.13, 0.05, 0.07], 7);
    B.box([c[0], c[1], z + 0.004], [0.013 * k, 0.12 * k, 0.001], [0.93, 0.68, 0.60], 7);
  }
  function tower(sc, show) {
    const B = builder(sc.items), X = -1.55, Z = -0.80;
    B.box([X, 0.16, Z], [0.66, 0.08, 0.52], [0.28, 0.31, 0.38], 0);
    [[-0.27, -0.19], [0.27, -0.19], [-0.27, 0.19], [0.27, 0.19]].forEach(p => B.cyl([X + p[0], 0.045, Z + p[1] - 0.0], [X + p[0], 0.14, Z + p[1]], 0.045, BLK, 0, null, 12));
    B.box([X, 0.80, Z - 0.24], [0.66, 1.26, 0.03], [0.72, 0.76, 0.82], 0); B.box([X - 0.33, 0.80, Z], [0.03, 1.26, 0.50], [0.72, 0.76, 0.82], 0); B.box([X + 0.33, 0.80, Z], [0.03, 1.26, 0.50], [0.72, 0.76, 0.82], 0);
    [0.34, 0.62, 0.90].forEach((y, k) => {
      B.box([X, y, Z], [0.62, 0.22, 0.48], [0.87, 0.89, 0.92], 0); B.box([X, y, Z + 0.241], [0.56, 0.16, 0.008], [0.17, 0.19, 0.24], 0);
      if (k === 0) { B.disc([X - 0.15, y, Z + 0.246], [0, 0, 1], 0.058, [0.96, 0.97, 0.98], 7); B.cyl([X + 0.12, y, Z + 0.245], [X + 0.12, y, Z + 0.28], 0.03, BLUE, 6, null, 14); }
      if (k === 1) for (let q = 0; q < 5; q++) B.box([X - 0.20 + q * 0.04, y, Z + 0.248], [0.025, 0.04 + 0.014 * q, 0.004], q < 3 ? [0.30, 0.85, 0.45] : YELL, 7);
      if (k === 2) { B.box([X - 0.1, y, Z + 0.247], [0.26, 0.10, 0.004], [0.16, 0.42, 0.58], 7); [RED, YELL, GRN].forEach((c, q) => B.ball([X + 0.12 + q * 0.06, y, Z + 0.249], 0.017, c, 6, 8, 6)); }
    });
    B.box([X, 1.07, Z], [0.68, 0.03, 0.52], STEELD, 0);
    B.cyl([X, 1.08, Z - 0.2], [X, 1.52, Z - 0.2], 0.026, STEELD, 6, null, 12); B.box([X, 1.58, Z - 0.15], [0.10, 0.07, 0.15], [0.30, 0.33, 0.40], 0);
    B.box([X, 1.82, Z - 0.08], [0.88, 0.56, 0.06], [0.09, 0.10, 0.13], 6); B.box([X, 1.82, Z - 0.0475], [0.80, 0.49, 0.004], [0.03, 0.04, 0.06], 0);
    if (show) airwayPic(B, [X, 1.83, Z], 1.25, Z - 0.043);
    return { screen: [X, 1.83, Z - 0.04], X, Z, port: [X + 0.12, 0.34, Z + 0.28] };
  }
  const YELL = [0.96, 0.78, 0.16];
  function vitalsStand(sc, spo2) {
    const B = builder(sc.items), X = 2.45, Z = -0.55;
    B.cyl([X, 0.04, Z], [X, 1.30, Z], 0.022, STEELD, 6, null, 10); B.cyl([X, 0.02, Z], [X, 0.06, Z], 0.20, STEEL, 6, null, 20);
    B.box([X, 1.62, Z], [0.62, 0.42, 0.07], [0.09, 0.10, 0.13], 6); B.box([X, 1.62, Z + 0.0365], [0.56, 0.36, 0.004], [0.03, 0.06, 0.10], 0);
    /* "98" in seven segments */
    const seg = (cx, cy, on) => { [[0, 0.05, 0.034, 0.006], [0, 0, 0.034, 0.006], [0, -0.05, 0.034, 0.006], [-0.02, 0.025, 0.006, 0.04], [0.02, 0.025, 0.006, 0.04], [-0.02, -0.025, 0.006, 0.04], [0.02, -0.025, 0.006, 0.04]].forEach((s, k) => { if (on[k]) B.box([cx + s[0], cy + s[1], Z + 0.0395], [s[2], s[3], 0.003], [0.36, 0.78, 1.0], 7); }); };
    /* segments: top, middle, bottom, upper-left, upper-right, lower-left, lower-right */
    const DIG = { 9: [1, 1, 1, 1, 1, 0, 1], 8: [1, 1, 1, 1, 1, 1, 1], 3: [1, 1, 1, 0, 1, 0, 1] };
    String(spo2 || 98).split('').forEach((ch, k) => seg(X + 0.14 + k * 0.095, 1.50, DIG[ch]));
    B.box([X + 0.285, 1.485, Z + 0.0395], [0.022, 0.006, 0.003], [0.36, 0.78, 1.0], 7);   /* a small label dash */
    return { X, Z };
  }

  /* little pictures that float in the air (the 2D version had round badges) */
  function badge(B, c, kind, ring) {
    B.cyl(sub(c, [0, 0, 0.012]), add(c, [0, 0, 0.012]), 0.185, [1, 1, 1], 0, null, 32);
    const at = (x, y, z) => add(c, [x, y, 0.014 + (z || 0)]);
    if (kind === 'food') { B.ell(at(0, 0.045, 0.02), [0.105, 0.045, 0.045], [0.84, 0.60, 0.30], 0); B.ell(at(0, -0.04, 0.02), [0.105, 0.032, 0.045], [0.80, 0.55, 0.26], 0); B.ell(at(0, 0.0, 0.025), [0.10, 0.018, 0.05], [0.35, 0.62, 0.28], 0); }
    if (kind === 'drink') { B.cyl(at(0, -0.095, 0.03), at(0, 0.09, 0.03), 0.052, [0.49, 0.78, 0.95], 6, 0.075, 18); B.cyl(at(0.03, 0.0, 0.03), at(0.075, 0.13, 0.03), 0.009, RED, 0, null, 6); }
    if (kind === 'car') { B.box(at(0, -0.02, 0.03), [0.25, 0.07, 0.09], [0.30, 0.42, 0.58], 6); B.box(at(0.0, 0.035, 0.03), [0.14, 0.06, 0.085], [0.36, 0.50, 0.68], 6); [-0.08, 0.08].forEach(x => B.cyl(at(x, -0.06, 0.0), at(x, -0.06, 0.07), 0.034, BLK, 0, null, 14)); }
    if (kind === 'clock') { B.tube(Array.from({ length: 21 }, (_, k) => at(Math.cos(k / 20 * TAU) * 0.115, Math.sin(k / 20 * TAU) * 0.115, 0.02)), 0.012, NAVY, 0, 0.012, { sides: 6 }); B.tube([at(0, 0, 0.025), at(0, 0.075, 0.025)], 0.009, NAVY, 0); B.tube([at(0, 0, 0.025), at(0.055, -0.03, 0.025)], 0.009, NAVY, 0); B.ball(at(0, 0, 0.025), 0.016, NAVY, 0, 8, 6); }
    if (kind === 'phone') { B.box(at(0, 0, 0.025), [0.10, 0.20, 0.025], NAVY, 6); B.box(at(0, 0.005, 0.040), [0.075, 0.15, 0.004], [0.49, 0.78, 0.95], 7); }
    if (kind === 'warn') { B.poly([at(0, 0.125, 0.02), at(0.125, -0.09, 0.02), at(-0.125, -0.09, 0.02)], ORG, 7); B.tube([at(0, 0.06, 0.03), at(0, -0.025, 0.03)], 0.014, NAVYD, 7); B.ball(at(0, -0.062, 0.03), 0.016, NAVYD, 7, 8, 6); }
    if (kind === 'house') { B.box(at(0, -0.04, 0.03), [0.20, 0.12, 0.07], NAVY, 0); B.poly([at(-0.13, 0.015, 0.02), at(0.13, 0.015, 0.02), at(0, 0.125, 0.02)], [0.88, 0.44, 0.29], 7); B.box(at(0, -0.075, 0.068), [0.05, 0.07, 0.004], [0.86, 0.90, 0.95], 7); }
    if (ring) { B.tube(Array.from({ length: 28 }, (_, k) => at(Math.cos(k / 27 * TAU) * 0.178, Math.sin(k / 27 * TAU) * 0.178, 0.03)), 0.014, [0.88, 0.25, 0.23], 7, 0.014, { sides: 6 }); B.tube([at(-0.126, -0.126, 0.032), at(0.126, 0.126, 0.032)], 0.014, [0.88, 0.25, 0.23], 7, 0.014, { sides: 6 }); }
  }
  const glyph = (B, ch, c, s, col) => {
    const at = (x, y) => add(c, [x * s, y * s, 0]);
    if (ch === '?') { B.tube(spline([at(-0.30, 0.60), at(-0.22, 0.80), at(0, 0.90), at(0.22, 0.80), at(0.28, 0.60), at(0.16, 0.42), at(0, 0.30), at(0, 0.14)], 4), 0.075 * s, col, 7, 0.075 * s, { sides: 7 }); B.ball(at(0, -0.08), 0.085 * s, col, 7, 8, 6); }
    if (ch === 'v') B.tube([at(-0.42, 0.05), at(-0.14, -0.28), at(0.46, 0.50)], 0.085 * s, col, 7, 0.085 * s, { sides: 7 });
    if (ch === 'z') B.tube([at(-0.26, 0.30), at(0.26, 0.30), at(-0.26, -0.30), at(0.26, -0.30)], 0.07 * s, col, 7, 0.07 * s, { sides: 6 });
  };

  /* ---------- the scenes ---------- */
  function scenePlan(name) {
    const sit = name === 'consent' || name === 'prepare' || name === 'recover' || name === 'home';
    const procedure = name === 'insert' || name === 'cough' || name === 'sample';
    const wired = procedure || name === 'monitor' || name === 'sedation' || name === 'spray';
    return { name, sit, procedure, wired, tower: procedure || name === 'spray' || name === 'monitor' || name === 'sedation', nurse: name === 'monitor' || name === 'recover' || name === 'sedation' || name === 'cough' };
  }
  function buildScene(name) {
    const pl = scenePlan(name), sc = { items: [], live: [], pl };
    const pp = patientPose(pl.sit); sc.pp = pp;
    room(sc, pl.wired); couch(sc, pp); patientStatic(sc, pp, pl.wired);
    if (pl.tower) sc.tw = tower(sc, pl.procedure); if (pl.wired) sc.vs = vitalsStand(sc, name === 'cough' ? 93 : 98);
    /* the doctor */
    const dPos = pl.procedure ? [-0.60, 0, 0.46] : name === 'spray' ? [-0.62, 0, 0.44] : [-0.72, 0, 0.34], dYaw = pl.procedure ? 1.0 : name === 'spray' ? 0.95 : name === 'recover' ? 0.62 : 0.58;
    sc.doc = standing(sc, { pos: dPos, yaw: dYaw, coat: COAT, shirt: TEAL, skin: SKIN_D, hair: HAIR, cap: pl.wired ? TEAL : null, mask: pl.wired, steth: true });
    if (pl.nurse) {
      const nPos = name === 'recover' ? [1.85, 0, 0.70] : [1.35, 0, -0.66], nYaw = name === 'recover' ? -0.55 : -0.30;
      sc.nur = standing(sc, { pos: nPos, yaw: nYaw, coat: SCRUB, shirt: WHITE, skin: SKIN_N, hair: [0.22, 0.14, 0.10], cap: WHITE, mask: pl.wired, steth: false, trousers: [0.50, 0.72, 0.84] });
      /* nurse arm reaching to the patient (monitor, cough, sedation) is built live; a nurse's cuffs are scrubs */
    }
    if (name === 'sedation') sc.iv = ivStand(sc, 1.62, -0.52);
    sc.key = 'doc3d-' + name;
    return sc;
  }

  function badges(name, B, t) {
    const bob = k => Math.sin(t * 3 + k) * 0.02;
    if (name === 'prepare') { badge(B, [0.35, 2.05 + bob(0), 0.2], 'food', true); badge(B, [1.0, 2.05 + bob(1), 0.2], 'drink', true); badge(B, [-0.30, 2.05 + bob(2), 0.2], 'clock', false); }
    if (name === 'recover') { badge(B, [0.65, 2.05 + bob(0), 0.2], 'drink', false); badge(B, [-0.05, 2.05 + bob(1), 0.2], 'clock', false); }
    if (name === 'home') { badge(B, [-0.1, 2.08 + bob(0), 0.2], 'house', false); badge(B, [0.6, 2.08 + bob(1), 0.2], 'car', true); badge(B, [1.3, 2.08 + bob(2), 0.2], 'warn', false); badge(B, [2.2, 1.35 + bob(3), 0.2], 'phone', false); }
    if (name === 'consent') {
      const c = [0.38, 2.12 + bob(0), 0.2];
      const ol = [0.60, 0.70, 0.82];   /* a thin outline, then the white bubble on top, so it reads against the wall */
      B.box(add(c, [0, 0, -0.004]), [0.70, 0.34, 0.010], ol, 7); B.cyl(add(c, [-0.35, 0, -0.012]), add(c, [-0.35, 0, -0.002]), 0.17, ol, 7, null, 22); B.cyl(add(c, [0.35, 0, -0.012]), add(c, [0.35, 0, -0.002]), 0.17, ol, 7, null, 22);
      B.poly([add(c, [-0.24, -0.15, -0.003]), add(c, [-0.02, -0.15, -0.003]), add(c, [-0.34, -0.36, -0.003])], ol, 7);
      B.box(c, [0.70, 0.30, 0.012], [1, 1, 1], 7); B.cyl(add(c, [-0.35, 0, -0.006]), add(c, [-0.35, 0, 0.006]), 0.15, [1, 1, 1], 7, null, 22); B.cyl(add(c, [0.35, 0, -0.006]), add(c, [0.35, 0, 0.006]), 0.15, [1, 1, 1], 7, null, 22);
      B.poly([add(c, [-0.22, -0.14, 0.001]), add(c, [-0.04, -0.14, 0.001]), add(c, [-0.31, -0.32, 0.001])], [1, 1, 1], 7);
      glyph(B, '?', add(c, [-0.14 + Math.sin(t * 3) * 0.01, -0.02, 0.016]), 0.17, [0.15, 0.27, 0.40]); glyph(B, 'v', add(c, [0.16, -0.01, 0.016]), 0.17, GRN);
    }
  }

  function buildLive(sc, t, talk) {
    sc.live.length = 0;
    const L = sc.live, W = builder(L), pl = sc.pl, name = pl.name, pp = sc.pp;
    /* patient */
    const pr = patientLive(sc, pp, { sleepy: name === 'sedation' || pl.procedure, cough: name === 'cough', hand: name === 'insert', open: name === 'spray' || name === 'insert', iv: name === 'sedation' }, t);
    /* doctor's head and the arms */
    const doc = sc.doc, Bl = doc.Bl, Bs = doc.Bs, S = doc.sh, sk = doc.o.skin, coat = COAT;
    const hdD = liveHead(doc, t, talk, 1.3, false);
    const gesture = talk ? Math.sin(t * 3.2) * 0.04 : 0;
    const hangR = [-0.235, 0.80, 0.07], hangL = [0.235, 0.80, 0.07];
    if (pl.procedure) {
      /* left hand holds the scope handle, right hand guides the tube at the nose */
      const handle = Bs.L([0.0, 0, 0]); void handle;
      const hl = [0.17, 1.12, 0.30], noseL = Bs.L(pr.nose), hr = add(noseL, [0.04, -0.02, -0.12]);
      arm(Bl, S.l, hl, [1, -0.6, -0.4], coat, [0.90, 0.93, 0.97], sk, true, 1); arm(Bl, S.r, hr, [-1, -0.6, -0.3], coat, [0.90, 0.93, 0.97], sk, true, -1);
      /* scope handle in the left hand */
      const hw = Bs.P([0.17, 1.14, 0.34]);
      const hb = builder(L, hw, doc.bs);
      hb.cyl([0.0, -0.10, 0], [0.0, 0.08, 0], 0.030, BLK, 6, 0.036, 14); hb.cyl([0, 0.06, 0], [0, 0.17, 0], 0.044, BLK, 6, 0.040, 16); hb.cyl([0, 0.0, 0], [0, 0.02, 0], 0.0385, TEAL, 6, null, 16);
      hb.cyl([0.03, 0.14, 0.02], [0.075, 0.15, 0.035], 0.012, STEEL, 6, null, 8); hb.ball([0.08, 0.15, 0.036], 0.018, TEAL, 6, 8, 6);
      const tubeStart = hb.P([0, -0.10, 0]), nose = pr.nose, tw = sc.tw;
      const push = Math.sin(t * 2.2) * 0.012, tip = add(nose, add(mul(norm(sub(pr.nose, pr.mouth)), 0.0), [0.0, -0.002 + push, 0.0]));
      const mid = add(mul(add(tubeStart, nose), 0.5), [0.0, -0.20, 0.16]);
      W.tube(spline([tubeStart, add(tubeStart, [0.02, -0.12, 0.08]), mid, add(mul(add(mid, nose), 0.5), [0.0, -0.05, 0.06]), add(nose, [0.0, -0.01, 0.02]), tip], 6), 0.0065, [0.07, 0.08, 0.10], 6, 0.0065, { sides: 8 });
      /* cord from the handle to the tower */
      W.tube(spline([hb.P([0, 0.12, -0.03]), hb.P([-0.05, 0.25, -0.20]), [-0.35, 1.35, -0.30], [-0.9, 0.85, -0.55], tw.port], 6), 0.012, BLK, 6, 0.012, { sides: 8 });
      if (name === 'sample') {   /* forceps jaws open and close on the screen */
        const open = Math.abs(Math.sin(t * 2)) * 0.03, reach = 0.04 + Math.sin(t * 2) * 0.025, c = [tw.X, 1.77 + reach, tw.Z - 0.04];
        W.tube([[tw.X, 1.60, tw.Z - 0.041], [tw.X, 1.77 + reach, tw.Z - 0.041]], 0.006, [0.84, 0.87, 0.91], 7, 0.006, { sides: 5 });
        W.tube([[tw.X, 1.77 + reach, tw.Z - 0.041], [tw.X - open, 1.83 + reach, tw.Z - 0.041]], 0.0045, [0.84, 0.87, 0.91], 7, 0.0045, { sides: 5 }); W.tube([[tw.X, 1.77 + reach, tw.Z - 0.041], [tw.X + open, 1.83 + reach, tw.Z - 0.041]], 0.0045, [0.84, 0.87, 0.91], 7, 0.0045, { sides: 5 }); void c;
      }
    } else if (name === 'spray') {
      const mouthW = pr.mouth, can = add(mouthW, [-0.20, 0.07, 0.17]), canL = Bs.L(can);
      arm(Bl, S.l, add(canL, [0.0, -0.06, -0.03]), [1, -0.6, -0.3], coat, [0.90, 0.93, 0.97], sk, true, 1); arm(Bl, S.r, hangR, [-1, -0.6, -0.5], coat, [0.90, 0.93, 0.97], sk, false, -1);
      const cb = builder(L, can, basisUF(norm(sub(mouthW, can)), [0, 0, 1]));
      cb.cyl([0, -0.07, 0], [0, 0.06, 0], 0.024, [0.94, 0.96, 0.98], 6, null, 14); cb.cyl([0, 0.06, 0], [0, 0.09, 0], 0.014, STEELD, 6, null, 10); cb.box([0.012, 0.10, 0], [0.04, 0.012, 0.014], STEELD, 6);
      for (let i = 0; i < 18; i++) { const f = (t * 1.4 + i / 18) % 1, a = norm(sub(mouthW, can)); W.ball(add(add(can, mul(a, 0.10 + f * (len(sub(mouthW, can)) - 0.11))), [Math.sin(i * 7) * f * 0.03, Math.cos(i * 3) * f * 0.03, Math.sin(i * 5) * f * 0.02]), 0.0055 * (1 - f * 0.5), [0.40, 0.66, 0.92], 7, 6, 4); }
    } else if (name === 'consent' || name === 'prepare') {
      const hl = [0.15, 1.14, 0.29];
      arm(Bl, S.l, hl, [1, -0.6, -0.4], coat, [0.90, 0.93, 0.97], sk, true, 1);
      const cp = builder(L, Bs.P([0.15, 1.17, 0.335]), basisUF([0, 1, 0.22], [0, -0.25, 1]));
      cp.box([0, 0, 0], [0.22, 0.29, 0.012], [0.78, 0.62, 0.40], 0); cp.box([0, -0.005, 0.009], [0.19, 0.25, 0.004], [0.99, 0.97, 0.90], 0); cp.box([0, 0.14, 0.012], [0.07, 0.022, 0.012], STEELD, 6);
      for (let i = 0; i < 5; i++) cp.box([0, 0.08 - i * 0.045, 0.0115], [0.15, 0.006, 0.002], [0.52, 0.60, 0.72], 7);
      arm(Bl, S.r, add(hangR, [0, 0, gesture * 3]), [-1, -0.6, -0.5], coat, [0.90, 0.93, 0.97], sk, false, -1);
    } else {
      arm(Bl, S.l, add(hangL, [0, 0.12, 0.16 + gesture]), [1, -0.6, -0.5], coat, [0.90, 0.93, 0.97], sk, false, 1);
      arm(Bl, S.r, hangR, [-1, -0.6, -0.5], coat, [0.90, 0.93, 0.97], sk, false, -1);
    }
    /* speech arcs when the voice plays */
    if (talk) {
      const m = doc.worldMouth(0, 0), dir = doc.bs.z, base = Math.atan2(dir[1], dir[0]);
      for (let i = 0; i < 3; i++) { const f = (t * 1.2 + i / 3) % 1, R = 0.06 + f * 0.20; W.tube(Array.from({ length: 9 }, (_, k) => { const a = base - 0.7 + 1.4 * k / 8; return [m[0] + 0.06 + Math.cos(a) * R, m[1] + Math.sin(a) * R, m[2] + 0.06]; }), 0.0065 * (1 - f * 0.7), [0.06, 0.46, 0.43], 7, null, { sides: 5 }); }
    }
    /* nurse */
    if (sc.nur) {
      const nu = sc.nur, nb = nu.Bl, ns = nu.sh, nsk = nu.o.skin, sleeve = SCRUB, cuff = [0.84, 0.92, 0.97];
      liveHead(nu, t, false, 4.1, name === 'sedation' || name === 'monitor' ? false : false);
      if (name === 'monitor' || name === 'cough' || name === 'sedation') {
        const tgt = nu.Bs.L(name === 'sedation' ? [1.12, 1.0, 0.18] : [0.98, 1.0, 0.0]);
        arm(nb, ns.l, tgt, [1, -0.6, -0.4], sleeve, cuff, nsk, false, 1); arm(nb, ns.r, [-0.235, 0.80, 0.07], [-1, -0.6, -0.5], sleeve, cuff, nsk, false, -1);
      } else { arm(nb, ns.l, [0.235, 0.80, 0.08], [1, -0.6, -0.5], sleeve, cuff, nsk, false, 1); arm(nb, ns.r, [-0.235, 0.80, 0.08], [-1, -0.6, -0.5], sleeve, cuff, nsk, false, -1); }
    }
    /* monitor trace, leads, oxygen, drip, coughs, z's */
    if (sc.vs) {
      const X = sc.vs.X, Z = sc.vs.Z, pts = [];
      for (let k = 0; k <= 30; k++) { const x = k / 30, p = ((x * 2 + t * 1.1) % 1), y = p > 0.42 && p < 0.5 ? 0.9 : p >= 0.5 && p < 0.56 ? -0.4 : p > 0.68 && p < 0.8 ? 0.22 : 0; pts.push([X - 0.23 + x * 0.30, 1.72 + y * 0.075, Z + 0.0395]); }
      W.tube(pts, 0.0035, [0.28, 0.88, 0.55], 7, 0.0035, { sides: 4 });
      W.ball([X + 0.26, 1.80, Z + 0.039], 0.011, Math.sin(t * 7.5) > 0.6 ? [1, 0.42, 0.42] : [0.35, 0.17, 0.2], 7, 6, 4);
    }
    if (pl.wired) {   /* nasal oxygen tube */
      const n = pr.nose, e = pr.hs;
      W.tube(spline([add(n, [0.0, -0.008, 0.004]), add(n, [0.04, 0.0, 0.03]), add(e, [0.085, 0.07, 0.07]), add(e, [0.07, -0.06, 0.02]), add(pp.neck, [-0.05, -0.02, 0.15]), [0.30, 0.75, 0.38], [0.2, 0.35, 0.5]], 5), 0.0042, [0.30, 0.80, 0.63], 6, 0.0042, { sides: 5 });
    }
    if (name === 'monitor') {   /* chest leads to the monitor */
      const lead = (a, col) => W.tube(spline([a, add(a, [0.1, 0.12, 0.10]), [1.50, 1.20, 0.10], [2.1, 1.45, -0.20], [2.40, 1.45, -0.50]], 5), 0.0045, col, 6, 0.0045, { sides: 5 });
      const ch = add(pp.hips, add(mul(pp.d, 0.34), mul(pp.n, 0.115)));
      W.ball(add(ch, [0, 0, 0.09]), 0.014, RED, 6, 8, 6); W.ball(add(ch, [0.06, 0, -0.07]), 0.014, ORG, 6, 8, 6);
      lead(add(ch, [0, 0, 0.09]), [0.62, 0.20, 0.20]); lead(add(ch, [0.06, 0, -0.07]), [0.80, 0.55, 0.14]);
    }
    if (sc.iv) {   /* drip bag with a falling drop, line to the hand */
      const b = sc.iv.bag, hand = pr.handNear;
      const f = (t * 0.7) % 1; W.ball([b[0] + 0.0, 1.56 - f * 0.12, b[2] + 0.02], 0.007, [0.4, 0.7, 0.95], 7, 6, 4);
      W.tube(spline([[b[0], 1.62, b[2]], [b[0] + 0.02, 1.35, b[2] + 0.2], [1.30, 1.10, 0.30], add(hand, [0.0, 0.03, 0.0])], 6), 0.0045, [0.80, 0.90, 0.96], 6, 0.0045, { sides: 5 });
    }
    if (name === 'cough') for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1, c = add(pr.mouth, [0.0, 0.03 + f * 0.1, 0.05 + f * 0.30]), R = 0.03 + f * 0.07; W.tube(Array.from({ length: 14 }, (_, k) => [c[0] + Math.cos(k / 13 * TAU) * R, c[1] + Math.sin(k / 13 * TAU) * R, c[2]]), 0.005 * (1 - f * 0.7), [0.29, 0.42, 0.57], 7, null, { sides: 4 }); }
    if (name === 'sedation') for (let i = 0; i < 3; i++) { const f = (t * 0.4 + i / 3) % 1; glyph(W, 'z', add(pr.hs, [0.18 + f * 0.25, 0.25 + f * 0.40, 0.15]), 0.07 + f * 0.05, [0.15 + f * 0.6, 0.27 + f * 0.55, 0.40 + f * 0.5]); }
    badges(name, W, t);
  }

  /* ---------- the engine for one canvas ---------- */
  function create(canvas) {
    if (!window.Chest3D) return null;
    let eng = null;
    try { eng = window.Chest3D.create(canvas, { bare: true, dist: 5.6 }); } catch (e) { eng = null; }
    if (!eng) return null;
    const cache = {}, R = { dead: false };
    let dyaw = 0, dpitch = 0, drag = null, still = false;
    const bg = [0.88, 0.94, 0.99];
    R.draw = (name, t, talk) => {
      if (R.dead) return;
      const sc = cache[name] || (cache[name] = buildScene(name));
      buildLive(sc, t, talk);
      eng.draw({ yaw: 0.16 + dyaw + (still || drag ? 0 : Math.sin(t * 0.35) * 0.04), pitch: 0.10 + dpitch, target: [0.42, 1.02, 0], dist: 5.6, noSheet: true, bg, dyn: { solid: sc.items, live: sc.live, key: sc.key } });
    };
    const dn = e => { try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } drag = { x: e.clientX, y: e.clientY, a: dyaw, b: dpitch }; };
    const mv = e => { if (!drag) return; dyaw = clamp(drag.a + (e.clientX - drag.x) * 0.006, -0.9, 0.9); dpitch = clamp(drag.b + (e.clientY - drag.y) * 0.003, -0.10, 0.25); };
    const up = () => { drag = null; };
    canvas.addEventListener('pointerdown', dn); canvas.addEventListener('pointermove', mv); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';
    R.setStill = s => { still = s; };
    R.dispose = () => { R.dead = true; try { eng.dispose(); } catch (e) { /* gone */ } };
    return R;
  }
  window.Doctor3D = { create };
})();
