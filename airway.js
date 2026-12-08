/* Airway engine: geometry, signed-distance field, surface mesh and scope movement.
   Distance convention: negative inside the air, positive inside tissue. */
(function () {
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.hypot(a[0], a[1], a[2]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const orth = (u, t) => norm(sub(u, mul(t, dot(u, t))));
  const RAD = Math.PI / 180;

  /* rotate u by the smallest rotation that takes direction t0 to t1 */
  function transport(u, t0, t1) {
    const ax = cross(t0, t1), s = len(ax), c = dot(t0, t1);
    if (s < 1e-7) return orth(u, t1);
    const k = mul(ax, 1 / s), ang = Math.atan2(s, c), ca = Math.cos(ang), sa = Math.sin(ang);
    const ku = cross(k, u), kd = dot(k, u) * (1 - ca);
    return orth([u[0] * ca + ku[0] * sa + k[0] * kd, u[1] * ca + ku[1] * sa + k[1] * kd, u[2] * ca + ku[2] * sa + k[2] * kd], t1);
  }

  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);

  function hash(x, y, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let fx = x - xi, fy = y - yi, fz = z - zi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
    const l = (a, b, t) => a + (b - a) * t;
    return l(l(l(hash(xi, yi, zi), hash(xi + 1, yi, zi), fx), l(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), fx), fy),
      l(l(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), fx), l(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), fx), fy), fz);
  }

  function pointOn(b, s) {
    s = clamp(s, 0, b.length);
    const S = b.segs;
    let i = 0;
    while (i + 9 < S.length && S[i + 8] + S[i + 7] < s) i += 9;
    const h = S[i + 7] ? (s - S[i + 8]) / S[i + 7] : 0;
    return [S[i] + S[i + 3] * h, S[i + 1] + S[i + 4] * h, S[i + 2] + S[i + 5] * h];
  }
  function upOn(b, s) {
    const f = clamp(s / b.length, 0, 1) * (b.up.length - 1), i = Math.floor(f);
    return i >= b.up.length - 1 ? b.up[b.up.length - 1] : norm(mix3(b.up[i], b.up[i + 1], f - i));
  }

  /* last evaluated branch position (used for colouring) */
  const hit = { s: 0, qx: 0, qy: 0, qz: 0, d: 0, r: 0, i: 0 };

  function branchSDF(b, x, y, z) {
    const S = b.segs;
    let best = 1e9, bx = 0, by = 0, bz = 0, bs = 0;
    for (let i = 0; i < S.length; i += 9) {
      const wx = x - S[i], wy = y - S[i + 1], wz = z - S[i + 2], dx = S[i + 3], dy = S[i + 4], dz = S[i + 5];
      const raw = (wx * dx + wy * dy + wz * dz) * S[i + 6];
      const h = raw < 0 ? 0 : raw > 1 ? 1 : raw;
      const qx = wx - dx * h, qy = wy - dy * h, qz = wz - dz * h;
      let d2 = qx * qx + qy * qy + qz * qz;
      if (raw > 1 && b.flatEnd && i + 9 >= S.length) {
        /* squash the end cap so it cannot blunt the carina beyond it */
        const along = (qx * dx + qy * dy + qz * dz) / S[i + 7];
        d2 += 3 * along * along;
      }
      if (d2 < best) { best = d2; bx = qx; by = qy; bz = qz; bs = S[i + 8] + h * S[i + 7]; }
    }
    const d = Math.sqrt(best);
    let r = b.r[0] + (b.r[1] - b.r[0]) * (bs / b.length);
    if (b.sten) { const k = (bs - b.sten.s) / b.sten.w; r *= 1 - b.sten.depth * Math.exp(-k * k); }
    hit.s = bs; hit.qx = bx; hit.qy = by; hit.qz = bz; hit.d = d; hit.r = r;
    if (!b.ringAmp || d - r > 0.5 || r - d > 0.6) return d - r;
    const i = Math.round(clamp(bs / b.length, 0, 1) * (b.up.length - 1));
    hit.i = i;
    const u = b.up[i], ua = bx * u[0] + by * u[1] + bz * u[2], a = d > 1e-5 ? ua / d : 0;
    const c = Math.cos(bs * 11.4);
    const ring = c > 0 ? c * c * c * c * c * c : 0;
    let rr = r * (1 - b.ringAmp * ring * (b.membrane ? smooth(-0.65, -0.25, a) : 1));
    if (b.membrane && a < -0.35) {
      const sd = b.side[i], ang = Math.atan2(bx * sd[0] + by * sd[1] + bz * sd[2], -ua);
      rr += r * 0.022 * Math.sin(ang * 17) * smooth(-0.35, -0.75, a);
    }
    let out = d - rr;
    if (b.membrane) out = smax(out, -ua - 0.64 * r, 0.12);
    return out;
  }

  function solidSDF(o, x, y, z) {
    if (o.type === 'cap') {
      const dx = o.b[0] - o.a[0], dy = o.b[1] - o.a[1], dz = o.b[2] - o.a[2];
      const wx = x - o.a[0], wy = y - o.a[1], wz = z - o.a[2];
      const h = clamp((wx * dx + wy * dy + wz * dz) / (dx * dx + dy * dy + dz * dz), 0, 1);
      return Math.hypot(wx - dx * h, wy - dy * h, wz - dz * h) - o.r;
    }
    let qx = x - o.c[0], qy = y - o.c[1], qz = z - o.c[2];
    if (o.type === 'sph') {
      let d = Math.hypot(qx, qy, qz) - o.r;
      if (o.noise && d < 0.3) d -= o.noise * (noise(x * 9, y * 9, z * 9) - 0.5) * 2;
      return d;
    }
    if (o.tilt) {
      const c = Math.cos(o.tilt), s = Math.sin(o.tilt), ny = c * qy + s * qz;
      qz = -s * qy + c * qz; qy = ny;
    }
    const r = o.rad;
    const k0 = Math.hypot(qx / r[0], qy / r[1], qz / r[2]);
    const k1 = Math.hypot(qx / (r[0] * r[0]), qy / (r[1] * r[1]), qz / (r[2] * r[2]));
    return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1;
  }

  const MAT = {
    nose: [0.80, 0.39, 0.38], mouth: [0.77, 0.39, 0.41], pharynx: [0.80, 0.43, 0.43], larynx: [0.83, 0.48, 0.45], trachea: [0.86, 0.54, 0.47], main: [0.85, 0.51, 0.46], lobar: [0.82, 0.47, 0.44], seg: [0.78, 0.43, 0.41],
    mucosa: [0.84, 0.50, 0.46], epiglottis: [0.89, 0.62, 0.53], laryngeal: [0.87, 0.52, 0.49], tongue: [0.76, 0.37, 0.39], turbinate: [0.79, 0.34, 0.35], tumour: [0.87, 0.66, 0.60], mucus: [0.88, 0.82, 0.38], clot: [0.34, 0.03, 0.04], object: [0.76, 0.58, 0.31]
  };
  const SPEC = { mucus: 1.5, clot: 1.3, tumour: 0.8, object: 0.5 };

  class Model {
    constructor(variantId) {
      const V = LEARN.variants.find(v => v.id === variantId) || LEARN.variants[0];
      this.variant = V;
      let list = AIRWAY.branches.map(b => Object.assign({}, b));
      (V.add || []).forEach(a => {
        const c = Object.assign({}, a);
        const at = c.before ? list.findIndex(x => x.id === c.before) : -1;
        if (at >= 0) list.splice(at, 0, c); else list.push(c);
      });
      if (V.reparent) list.forEach(b => { if (V.reparent[b.id]) b.parent = V.reparent[b.id]; });
      list = list.concat(AIRWAY.pockets.map(p => Object.assign({}, p)));
      this.byId = {}; this.kids = {};
      list.forEach(b => { this.byId[b.id] = b; this.kids[b.id] = []; });
      list.forEach(b => {
        if (b.deco) return;
        if (b.parent) this.kids[b.parent].push(b.id);
        if (b.also) this.kids[b.also].push(b.id);
      });
      this.branches = [];
      list.forEach(b => this.prepare(b));
      /* short stubs so that every segment ends in visible subsegment openings */
      list.filter(b => b.seg).forEach((b, n) => {
        const end = pointOn(b, b.length), d = norm(sub(end, pointOn(b, b.length - 0.2)));
        let p = norm(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0]));
        const q = cross(d, p), ang = n * 1.9;
        p = add(mul(p, Math.cos(ang)), mul(q, Math.sin(ang)));
        [1, -1].forEach(sign => {
          const dir = norm(add(d, mul(p, 0.72 * sign)));
          this.prepare({ id: b.id + (sign > 0 ? '_a' : '_b'), parent: b.id, deco: true, kind: 'seg', pts: [end, add(end, mul(dir, 0.75))], r: [b.r[1] * 0.74, b.r[1] * 0.5] });
        });
      });
      if (V.stenosis) this.byId[V.stenosis.b].sten = V.stenosis;
      this.solids = AIRWAY.solids.concat(V.solids || []).map(o => {
        const c = Object.assign({}, o);
        if (c.type === 'cap') c.box = [0, 1, 2].map(i => Math.min(c.a[i], c.b[i]) - c.r).concat([0, 1, 2].map(i => Math.max(c.a[i], c.b[i]) + c.r));
        else {
          const e = c.type === 'sph' ? [c.r + 0.15, c.r + 0.15, c.r + 0.15] : (c.tilt ? [c.rad[0], c.rad[1] + c.rad[2], c.rad[1] + c.rad[2]] : c.rad);
          c.box = [0, 1, 2].map(i => c.c[i] - e[i]).concat([0, 1, 2].map(i => c.c[i] + e[i]));
        }
        return c;
      });
      this.region = V.region || null;
    }

    prepare(b) {
      if (!b.pts) {
        const p = this.byId[b.parent].pts, s = p[p.length - 1];
        b.pts = [s, add(s, mul(norm(b.dir), b.len))];
      }
      this.byId[b.id] = b;
      if (!this.kids[b.id]) this.kids[b.id] = [];
      if (b.seg) b.kind = 'seg';
      const segs = [], box = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
      let total = 0;
      const rmax = Math.max(b.r[0], b.r[1]);
      for (let i = 0; i < b.pts.length - 1; i++) {
        const a = b.pts[i], d = sub(b.pts[i + 1], a), L = len(d);
        segs.push(a[0], a[1], a[2], d[0], d[1], d[2], 1 / (L * L), L, total);
        total += L;
      }
      b.pts.forEach(p => { for (let k = 0; k < 3; k++) { box[k] = Math.min(box[k], p[k] - rmax - 0.05); box[k + 3] = Math.max(box[k + 3], p[k] + rmax + 0.05); } });
      b.segs = segs; b.length = total; b.box = box;
      const n = Math.max(2, Math.ceil(total / 0.1) + 1);
      const tan = [], up = [], side = [];
      for (let i = 0; i < n; i++) {
        const s = total * i / (n - 1);
        const t = norm(sub(pointOn(b, Math.min(total, s + 0.06)), pointOn(b, Math.max(0, s - 0.06))));
        let u;
        if (i === 0) {
          const P = b.parent && this.byId[b.parent];
          if (P && P.up) u = transport(P.up[P.up.length - 1], P.tan[P.tan.length - 1], t);
          else u = orth(b.id === 'nose' || b.id === 'mouth' ? [0, -1, 0] : [0, 0, 1], t);
        } else u = transport(up[i - 1], tan[i - 1], t);
        tan.push(t); up.push(u); side.push(cross(t, u));
      }
      b.tan = tan; b.up = up; b.side = side;
      b.ringAmp = b.kind === 'trachea' ? 0.085 : b.kind === 'main' ? 0.07 : b.kind === 'lobar' ? 0.04 : 0;
      b.membrane = b.kind === 'trachea' || b.kind === 'main';
      b.flatEnd = !b.deco && this.kids[b.id].length > 0;
      b.k = /nose|mouth|pharynx|larynx/.test(b.kind) ? 0.3 : b.kind === 'seg' ? 0.07 : 0.12;
      this.branches.push(b);
    }

    sdf(x, y, z, bs, so) {
      bs = bs || this.branches; so = so || this.solids;
      let s = 10;
      for (let i = 0; i < bs.length; i++) {
        const b = bs[i], x0 = b.box;
        if (x < x0[0] - 0.5 || y < x0[1] - 0.5 || z < x0[2] - 0.5 || x > x0[3] + 0.5 || y > x0[4] + 0.5 || z > x0[5] + 0.5) continue;
        s = smin(s, branchSDF(b, x, y, z), b.k);
      }
      for (let i = 0; i < so.length; i++) {
        const o = so[i], q = o.box;
        if (x < q[0] - 0.2 || y < q[1] - 0.2 || z < q[2] - 0.2 || x > q[3] + 0.2 || y > q[4] + 0.2 || z > q[5] + 0.2) continue;
        s = smax(s, -solidSDF(o, x, y, z), 0.07);
      }
      const R = this.region;
      if (R && s > -0.35 && s < 0.35) {
        const d = Math.hypot(x - R.c[0], y - R.c[1], z - R.c[2]);
        if (d < R.r) s += R.amp * (noise(x * 6.5, y * 6.5, z * 6.5) - 0.32) * smooth(R.r, R.r * 0.45, d);
      }
      return s;
    }

    /* colour, shine and breathing movement of one surface point */
    surface(x, y, z, bs, so) {
      let best = 1e9, b = null, airs = 10;
      for (const c of bs) {
        const d = branchSDF(c, x, y, z);
        airs = smin(airs, d, c.k);
        if (d < best) { best = d; b = c; }
      }
      let col = MAT[b.kind] || MAT.mucosa, spec = 1, solid = false;
      for (const o of so) if (-solidSDF(o, x, y, z) > airs - 0.05) { col = MAT[o.mat] || MAT.mucosa; spec = SPEC[o.mat] || 1; solid = true; }
      col = col.slice();
      const move = [0, 0, 0];
      const n1 = noise(x * 2.6, y * 2.6, z * 2.6) - 0.5, n2 = noise(x * 9, y * 9, z * 9) - 0.5;
      if (!solid && b.ringAmp) {
        branchSDF(b, x, y, z);
        const i = Math.round(clamp(hit.s / b.length, 0, 1) * (b.up.length - 1));
        const u = b.up[i], ua = hit.qx * u[0] + hit.qy * u[1] + hit.qz * u[2], a = hit.d > 1e-5 ? ua / hit.d : 0;
        const c = Math.cos(hit.s * 11.4), ring = c > 0 ? c * c * c * c : 0;
        const front = b.membrane ? smooth(-0.65, -0.25, a) : 1;
        col = mix3(col, [0.97, 0.80, 0.70], ring * front * (b.membrane ? 0.75 : 0.45));
        if (b.membrane) {
          const sd = b.side[i], ang = Math.atan2(hit.qx * sd[0] + hit.qy * sd[1] + hit.qz * sd[2], -ua);
          const w = smooth(-0.3, -0.75, a);
          col = mix3(col, Math.sin(ang * 17) > 0 ? [0.72, 0.34, 0.33] : [0.92, 0.64, 0.55], w * 0.55);
          const env = b.kind === 'trachea' ? smooth(0, 2.5, hit.s) : 0.8 - 0.6 * (hit.s / b.length);
          const m = smooth(-0.25, -0.85, a) * env * hit.r;
          move[0] = u[0] * m; move[1] = u[1] * m; move[2] = u[2] * m;
        }
      }
      if (this.region) {
        const R = this.region, d = Math.hypot(x - R.c[0], y - R.c[1], z - R.c[2]);
        if (d < R.r) col = mix3(col, n2 > 0 ? [0.80, 0.20, 0.20] : [0.90, 0.62, 0.52], smooth(R.r, R.r * 0.5, d) * 0.75);
      }
      if (b.sten && !solid) {
        branchSDF(b, x, y, z);
        const k = (hit.s - b.sten.s) / (b.sten.w * 1.4);
        col = mix3(col, [0.94, 0.80, 0.74], Math.exp(-k * k) * 0.8);
      }
      const m = 1 + n1 * 0.13 + n2 * (solid ? 0.24 : 0.08);
      return { col: [col[0] * m, col[1] * m, col[2] * m], spec, move };
    }

    /* surface nets on a sparse grid */
    async mesh(h, progress) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
      this.branches.forEach(b => { for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b.box[k] - 0.2); hi[k] = Math.max(hi[k], b.box[k + 3] + 0.2); } });
      const B = 8, bs = B * h, nb = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / bs));
      const NX = nb[0] * B + 2, NY = nb[1] * B + 2;
      const key = (i, j, k) => i + NX * (j + NY * k);
      const verts = [], map = new Map(), edges = [];
      const vals = new Float64Array(9 * 9 * 9), corner = new Float64Array(8);
      const E = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
      const half = bs * 0.866, M = 0.35;
      const touches = (box, x, y, z, m) => !(box[0] > x + bs + m || box[3] < x - m || box[1] > y + bs + m || box[4] < y - m || box[2] > z + bs + m || box[5] < z - m);
      let last = Date.now(), count = 0;
      for (let kb = 0; kb < nb[2]; kb++) for (let jb = 0; jb < nb[1]; jb++) for (let ib = 0; ib < nb[0]; ib++) {
        count++;
        if (Date.now() - last > 80) {
          if (progress) progress(count / (nb[0] * nb[1] * nb[2]));
          await new Promise(r => setTimeout(r, 0));
          last = Date.now();
        }
        const x0 = lo[0] + ib * bs, y0 = lo[1] + jb * bs, z0 = lo[2] + kb * bs;
        const cb = this.branches.filter(b => touches(b.box, x0, y0, z0, M));
        if (!cb.length) continue;
        const cs = this.solids.filter(o => touches(o.box, x0, y0, z0, 0.15));
        if (Math.abs(this.sdf(x0 + bs / 2, y0 + bs / 2, z0 + bs / 2, cb, cs)) > half * 1.5 + 0.06) continue;
        for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++)
          vals[i + 9 * (j + 9 * k)] = this.sdf(lo[0] + (ib * B + i) * h, lo[1] + (jb * B + j) * h, lo[2] + (kb * B + k) * h, cb, cs);
        for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
          let mask = 0;
          for (let c = 0; c < 8; c++) {
            corner[c] = vals[i + (c & 1) + 9 * (j + ((c >> 1) & 1) + 9 * (k + (c >> 2)))];
            if (corner[c] < 0) mask |= 1 << c;
          }
          if (mask === 0 || mask === 255) continue;
          let px = 0, py = 0, pz = 0, n = 0;
          for (let e = 0; e < 24; e += 2) {
            const a = E[e], b = E[e + 1];
            if ((corner[a] < 0) === (corner[b] < 0)) continue;
            const t = corner[a] / (corner[a] - corner[b]);
            px += (a & 1) + ((b & 1) - (a & 1)) * t;
            py += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t;
            pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t;
            n++;
          }
          const gi = ib * B + i, gj = jb * B + j, gk = kb * B + k;
          const x = lo[0] + (gi + px / n) * h, y = lo[1] + (gj + py / n) * h, z = lo[2] + (gk + pz / n) * h;
          const d = 0.025;
          const f1 = this.sdf(x + d, y - d, z - d, cb, cs), f2 = this.sdf(x - d, y - d, z + d, cb, cs);
          const f3 = this.sdf(x - d, y + d, z - d, cb, cs), f4 = this.sdf(x + d, y + d, z + d, cb, cs);
          const g = norm([f1 - f2 - f3 + f4, -f1 - f2 + f3 + f4, -f1 + f2 - f3 + f4]);
          const s = this.surface(x, y, z, cb, cs);
          map.set(key(gi, gj, gk), verts.length / 13);
          verts.push(x, y, z, -g[0], -g[1], -g[2], s.col[0], s.col[1], s.col[2], s.move[0], s.move[1], s.move[2], s.spec);
          const in0 = corner[0] < 0;
          if (in0 !== (corner[1] < 0)) edges.push(gi, gj, gk, 0);
          if (in0 !== (corner[2] < 0)) edges.push(gi, gj, gk, 1);
          if (in0 !== (corner[4] < 0)) edges.push(gi, gj, gk, 2);
        }
      }
      const OFF = [
        [[0, 0, 0], [0, -1, 0], [0, -1, -1], [0, 0, -1]],
        [[0, 0, 0], [-1, 0, 0], [-1, 0, -1], [0, 0, -1]],
        [[0, 0, 0], [-1, 0, 0], [-1, -1, 0], [0, -1, 0]]
      ];
      const idx = [], q = [0, 0, 0, 0];
      for (let e = 0; e < edges.length; e += 4) {
        const O = OFF[edges[e + 3]];
        let ok = true;
        for (let c = 0; c < 4; c++) {
          q[c] = map.get(key(edges[e] + O[c][0], edges[e + 1] + O[c][1], edges[e + 2] + O[c][2]));
          if (q[c] === undefined) ok = false;
        }
        if (ok) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
      return { verts: new Float32Array(verts), idx: new Uint32Array(idx) };
    }

    /* distance from a point to the wall along a direction */
    ray(o, d, max) {
      let t = 0;
      for (let i = 0; i < 48 && t < max; i++) {
        const s = this.sdf(o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t);
        if (s > -0.012) return t;
        t += Math.max(0.03, -s * 0.85);
      }
      return Math.min(t, max);
    }
    sees(from, to, slack) {
      const v = sub(to, from), L = len(v);
      return this.ray(from, mul(v, 1 / L), L) >= L - slack;
    }
  }

  /* The scope: it can only advance, withdraw, rotate about its axis and flex in one plane. */
  class Scope {
    constructor(model) {
      this.m = model; this.D = 0.45; this.facing = false; this.roll = 0; this.flex = 0; this.trans = null;
      this.goTo('trachea', 0.1);
    }
    chain(id) {
      const out = [];
      for (let b = this.m.byId[id]; b; b = b.parent ? this.m.byId[b.parent] : null) out.unshift(b.id);
      return out;
    }
    total() { let t = 0; for (const id of this.path) t += this.m.byId[id].length; return t; }
    goTo(id, f) {
      this.path = this.chain(id);
      const b = this.m.byId[id], before = this.total() - b.length;
      this.S = clamp(before + (f === undefined ? 0.4 : f) * b.length, 0, before + b.length - this.D);
      this.flex = 0; this.roll = 0; this.trans = null;
    }
    locate(S) {
      let t = 0;
      for (let i = 0; i < this.path.length; i++) {
        const b = this.m.byId[this.path[i]];
        if (S <= t + b.length || i === this.path.length - 1) return [b, S - t];
        t += b.length;
      }
    }
    current() { return this.locate(this.S)[0].id; }
    here() { const l = this.locate(this.S); return { id: l[0].id, f: clamp(l[1] / l[0].length, 0, 1) }; }
    pointAt(S) { const l = this.locate(S); return pointOn(l[0], l[1]); }
    upAt(S) { const l = this.locate(S); return upOn(l[0], l[1]); }

    camera(atS) {
      const S = atS === undefined ? this.S : atS, D = this.D, L = this.total();
      const s0 = Math.max(0, S - D), s1 = Math.min(L, S + D);
      const a = this.pointAt(s0), c = this.pointAt(S), e = this.pointAt(s1);
      const pos = [0, 1, 2].map(i => 0.25 * a[i] + 0.5 * c[i] + 0.25 * e[i]);
      const t = norm(sub(e, a));
      const u = orth(norm(add(this.upAt(s0), this.upAt(s1))), t), r = cross(t, u);
      const roll = this.roll + (this.facing ? Math.PI : 0);
      const u1 = add(mul(u, Math.cos(roll)), mul(r, Math.sin(roll)));
      const f = add(mul(t, Math.cos(this.flex)), mul(u1, Math.sin(this.flex)));
      const up = sub(mul(u1, Math.cos(this.flex)), mul(t, Math.sin(this.flex)));
      return { pos, f, up, right: cross(f, up), t };
    }

    /* openings ahead, sorted by how closely the tip points at them */
    aim() {
      const cam = this.camera(this.total() - this.D);
      return (this.m.kids[this.path[this.path.length - 1]] || []).map(id => {
        const b = this.m.byId[id], p = pointOn(b, Math.min(0.9, b.length));
        return { id, point: p, ang: Math.acos(clamp(dot(cam.f, norm(sub(p, cam.pos))), -1, 1)) };
      }).sort((x, y) => x.ang - y.ang);
    }
    choose() {
      const c = this.aim();
      if (!c.length) return null;
      if (c.length === 1) return c[0].id;
      if (c[0].ang > 68 * RAD || (c[1].ang - c[0].ang < 8 * RAD && c[0].ang > 12 * RAD)) return false;
      return c[0].id;
    }

    move(ds) {
      const ev = {};
      if (ds > 0) {
        let S = this.S + ds;
        while (S + this.D > this.total() + 1e-9) {
          if (!(this.m.kids[this.path[this.path.length - 1]] || []).length) { S = this.total() - this.D; ev.end = true; break; }
          const pick = this.choose();
          if (!pick) { S = this.total() - this.D; ev.contact = true; break; }
          this.trans = { flex: this.flex, from: this.total() - this.D, len: Math.min(2 * this.D, this.m.byId[pick].length * 0.8) };
          this.path.push(pick);
          ev.entered = pick;
        }
        this.S = Math.max(this.S, S);
        if (this.trans) {
          const k = clamp(1 - (this.S - this.trans.from) / this.trans.len, 0, 1);
          this.flex = this.trans.flex * k;
          if (k === 0) this.trans = null;
        }
      } else {
        this.trans = null;
        this.S = Math.max(0, this.S + ds);
        while (this.path.length > 1 && this.S + this.D <= this.total() - this.m.byId[this.path[this.path.length - 1]].length + 1e-9) this.path.pop();
      }
      return ev;
    }
    rotate(d) { this.roll = Math.atan2(Math.sin(this.roll + d), Math.cos(this.roll + d)); this.trans = null; }
    bend(d) { this.flex = clamp(this.flex + d, -90 * RAD, 120 * RAD); this.trans = null; }

    /* what to do next to get to a target, using only real scope movements */
    steer(target) {
      let want = this.chain(target);
      if (this.path[0] === 'nose' && want[0] === 'mouth') want = ['nose', 'naso'].concat(want.slice(1));
      if (this.path[0] === 'mouth' && want[0] === 'nose') return { back: true };
      let i = 0;
      while (i < this.path.length && i < want.length && this.path[i] === want[i]) i++;
      if (i < this.path.length && i < want.length) return { back: true };
      const goal = this.m.byId[target];
      if (this.path.length > want.length) return { back: true };
      if (i === want.length) {
        const before = this.total() - goal.length;
        return this.S >= before + Math.min(goal.length * 0.55, goal.length - this.D) - 1e-6 ? { arrived: true } : { forward: true };
      }
      const next = want[i], keep = [this.roll, this.flex];
      this.roll = 0; this.flex = 0;
      const cam = this.camera(this.total() - this.D);
      this.roll = keep[0]; this.flex = keep[1];
      const b = this.m.byId[next], d = norm(sub(pointOn(b, Math.min(0.9, b.length)), cam.pos));
      const alpha = Math.atan2(dot(d, cam.right), dot(d, cam.up)), bend = Math.acos(clamp(dot(d, cam.f), -1, 1));
      const near = a => Math.atan2(Math.sin(a - this.roll), Math.cos(a - this.roll));
      const options = [{ roll: alpha, flex: bend }, { roll: alpha + Math.PI, flex: -bend }].filter(o => o.flex >= -90 * RAD);
      options.sort((p, q) => Math.abs(near(p.roll)) - Math.abs(near(q.roll)));
      return { next, roll: this.roll + near(options[0].roll), flex: options[0].flex };
    }
    autoStep(target, dt) {
      const st = this.steer(target);
      if (st.arrived) return true;
      const ease = (from, to, rate) => from + clamp(to - from, -rate * dt, rate * dt);
      if (st.back) { this.flex = ease(this.flex, 0, 3); this.move(-3 * dt); return false; }
      if (st.forward) { this.flex = ease(this.flex, 0, 3); this.move(1.4 * dt); return false; }
      const toGo = this.total() - this.D - this.S;
      if (toGo < 0.5) {
        this.trans = null;
        this.roll = ease(this.roll, st.roll, 2.6); this.flex = ease(this.flex, st.flex, 2.2);
        if (Math.abs(this.roll - st.roll) < 0.02 && Math.abs(this.flex - st.flex) < 0.02) this.move(Math.max(toGo, 0) + 1.6 * dt);
        else if (toGo > 0.02) this.move(Math.min(toGo, dt));
      } else {
        if (!this.trans) this.flex = ease(this.flex, 0, 2);
        this.move(Math.min(2.4 * dt, toGo - 0.45));
      }
      return false;
    }
  }

  window.Airway = { Model, Scope, pointOn, upOn, noise, V: { add, sub, mul, dot, cross, len, norm, mix3, clamp, orth }, RAD };
})();
