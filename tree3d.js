/* 3D bronchial tree: a shaded 3D drawing of the app's own airway model that you can turn with a finger or the mouse.
   Every bronchus is a real 3D tube (cartilage rings on the trachea, tapering branches, rounded tips), lit like a plastic anatomy model,
   with a label on each segment. The geometry is the same schematic teaching geometry the scope uses (data-airway.js), not a patient scan.
   Segment numbers follow Gray's Basic Anatomy (left LB7 and LB8 apart). Nothing is copied from any book. */
(function () {
  const { h, L } = UI;
  const { add, sub, mul, dot, cross, norm } = Airway.V;

  const TXT = {
    title: ['Bronchial tree in 3D', 'ដើមទងសួតក្នុង 3D', 'Arbre bronchique en 3D'],
    sub: ['Turn it with your finger or mouse. Tap a label to open its atlas card.', 'បង្វិលដោយម្រាមដៃ ឬកណ្តុរ។ ចុចលើស្លាកដើម្បីបើកកាតក្នុងអាត្លាស។', 'Tournez-le au doigt ou à la souris. Touchez une étiquette pour ouvrir sa fiche.'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right side', 'ខាងស្តាំ', 'Côté droit'], left: ['Left side', 'ខាងឆ្វេង', 'Côté gauche'],
    auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'], labels: ['Labels', 'ស្លាក', 'Étiquettes'],
    vFront: ['Seen from the front: the patient\'s right is on your left.', 'មើលពីមុខ៖ ខាងស្តាំអ្នកជំងឺនៅខាងឆ្វេងអ្នក។', 'Vu de face : la droite du patient est à votre gauche.'],
    vBack: ['Seen from behind: the patient\'s right is on your right.', 'មើលពីក្រោយ៖ ខាងស្តាំអ្នកជំងឺនៅខាងស្តាំអ្នក។', 'Vu de dos : la droite du patient est à votre droite.'],
    vRight: ['Seen from the patient\'s right side. Faded labels are on the far side.', 'មើលពីខាងស្តាំអ្នកជំងឺ។ ស្លាកស្រអាប់នៅម្ខាងទៀត។', 'Vu du côté droit du patient. Les étiquettes pâles sont de l\'autre côté.'],
    vLeft: ['Seen from the patient\'s left side. Faded labels are on the far side.', 'មើលពីខាងឆ្វេងអ្នកជំងឺ។ ស្លាកស្រអាប់នៅម្ខាងទៀត។', 'Vu du côté gauche du patient. Les étiquettes pâles sont de l\'autre côté.'],
    vTurn: ['Faded labels are on the far side of the tree.', 'ស្លាកស្រអាប់នៅម្ខាងទៀតនៃដើម។', 'Les étiquettes pâles sont de l\'autre côté de l\'arbre.'],
    note: ['Drawn by this app from its own airway model (schematic shape, not a patient scan). The twigs at the ends stand for the smaller branches. Left LB7 (medial basal) and LB8 (anterior basal) are drawn apart, as in Gray\'s Basic Anatomy; many bronchoscopy sources join them as LB7+8.', 'គូរដោយកម្មវិធីនេះពីគំរូផ្លូវដង្ហើមរបស់វាផ្ទាល់ (រាងគ្រោង មិនមែនការស្កេនអ្នកជំងឺ)។ មែកតូចៗនៅចុងតំណាងឱ្យមែកតូចជាងនេះ។ LB7 (បាតខាងក្នុង) និង LB8 (បាតខាងមុខ) ខាងឆ្វេងត្រូវបានគូរដាច់ពីគ្នា ដូចក្នុង Gray\'s Basic Anatomy ប៉ុន្តែប្រភពប្រូនកូស្កូពីជាច្រើនបញ្ចូលវាជា LB7+8។', 'Dessiné par cette application à partir de son propre modèle des voies aériennes (forme schématique, pas un scanner de patient). Les rameaux du bout représentent les branches plus petites. LB7 (basal médial) et LB8 (basal antérieur) gauches sont séparés, comme dans Gray\'s Basic Anatomy ; beaucoup de sources de bronchoscopie les réunissent en LB7+8.'],
    noGL: ['The 3D drawing needs WebGL, which this browser does not offer.', 'ការគូរ 3D ត្រូវការ WebGL ដែលកម្មវិធីរុករកនេះមិនមាន។', 'Le dessin 3D demande WebGL, que ce navigateur ne propose pas.']
  };
  const x = k => L(TXT[k]);

  /* one colour per segment, in the spirit of the hand-painted segment map */
  const COL = {
    rb1: '#E8D58A', rb2: '#F2B79A', rb3: '#EE8C7C', rb4: '#C25B56', rb5: '#F47C7C', rb6: '#9A74C2', rb7: '#6E86B8', rb8: '#2F9C94', rb9: '#6FC7D6', rb10: '#4E8A62',
    lb12: '#F2A65A', lb3: '#F08A70', lb4: '#9B5FA5', lb5: '#DB6FA6', lb6: '#A98BD0', lb7: '#E3B94E', lb8: '#6F8BC4', lb9: '#3DBFC0', lb10: '#7FBF8E'
  };
  const PALE = [0.80, 0.87, 0.93];
  const hex = c => [parseInt(c.slice(1, 3), 16) / 255, parseInt(c.slice(3, 5), 16) / 255, parseInt(c.slice(5, 7), 16) / 255];
  const mixc = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
  const lumOf = c => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];

  /* ---------- geometry ---------- */
  function sample(pts, ds) {
    let line;
    if (pts.length === 2) {
      const n = Math.max(2, Math.ceil(Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]) / ds) + 1);
      line = [];
      for (let i = 0; i < n; i++) line.push([0, 1, 2].map(j => pts[0][j] + (pts[1][j] - pts[0][j]) * i / (n - 1)));
    } else {
      line = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        const seg = Math.hypot(p2[0] - p1[0], p2[1] - p1[1], p2[2] - p1[2]), K = Math.max(2, Math.ceil(seg / ds));
        for (let k = 0; k < K; k++) {
          const t = k / K, t2 = t * t, t3 = t2 * t;
          line.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
        }
      }
      line.push(pts[pts.length - 1]);
    }
    const s = [0];
    for (let i = 1; i < line.length; i++) s.push(s[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]));
    return { line, s };
  }

  function pushV(out, p, n, c) { out.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2]); }

  /* a tube whose radius goes from r0 to r1; rings = [period, depth] gives cartilage ridges */
  function addTube(out, pts, r0, r1, col, rings, ds) {
    const { line, s } = sample(pts, ds || 0.3), total = s[s.length - 1] || 1;
    const N = 16, base = out.v.length / 9, rad = [];
    line.forEach((p, i) => {
      let r = r0 + (r1 - r0) * (s[i] / total);
      if (rings) { const ph = (s[i] / rings[0]) % 1; r *= 1 - rings[1] + rings[1] * Math.pow(Math.sin(Math.PI * ph), 0.5); }
      rad.push(r);
    });
    let nrm = null;
    line.forEach((p, i) => {
      const t = norm(sub(line[Math.min(i + 1, line.length - 1)], line[Math.max(i - 1, 0)]));
      nrm = nrm ? norm(sub(nrm, mul(t, dot(nrm, t)))) : norm(cross(t, Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]));
      const bn = cross(t, nrm);
      const a = Math.max(0, i - 1), b = Math.min(line.length - 1, i + 1);
      const slope = (rad[b] - rad[a]) / Math.max(1e-6, s[b] - s[a]);
      for (let k = 0; k < N; k++) {
        const ang = k / N * Math.PI * 2, d = add(mul(nrm, Math.cos(ang)), mul(bn, Math.sin(ang)));
        pushV(out, add(p, mul(d, rad[i])), norm(sub(d, mul(t, slope))), col);
        if (i) {
          const j = base + (i - 1) * N, m = base + i * N, k2 = (k + 1) % N;
          out.i.push(j + k, m + k, m + k2, j + k, m + k2, j + k2);
        }
      }
    });
  }

  function addSphere(out, c, r, col) {
    const A = 14, B = 9, base = out.v.length / 9;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const th = j / B * Math.PI, ph = i / A * Math.PI * 2, d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      pushV(out, add(c, mul(d, r)), d, col);
      if (i < A && j < B) { const p = base + j * (A + 1) + i, q = p + A + 1; out.i.push(p, q, p + 1, p + 1, q, q + 1); }
    }
  }

  /* the open top of the trachea: a pink lining disc seen when the tree is turned up */
  function addDisc(out, c, nrmal, r, col) {
    const base = out.v.length / 9, u = norm(cross(nrmal, Math.abs(nrmal[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0])), w = cross(nrmal, u);
    pushV(out, c, nrmal, col);
    for (let k = 0; k <= 24; k++) {
      const a = k / 24 * Math.PI * 2;
      pushV(out, add(c, add(mul(u, Math.cos(a) * r), mul(w, Math.sin(a) * r))), nrmal, col);
      if (k) out.i.push(base, base + k, base + k + 1);
    }
  }

  function build(model) {
    const out = { v: [], i: [] }, labels = [];
    const lower = b => { let q = b; for (let n = 0; q && n < 24; n++) { if (q.id === 'trachea') return true; if (!q.parent) return false; q = model.byId[q.parent]; } return false; };
    const list = model.branches.filter(b => lower(b) && !b.deco);
    const colOf = b => {
      if (b.seg && COL[b.id]) return hex(COL[b.id]);
      const lobe = b.lobe && AIRWAY.LOBES[b.lobe];
      return lobe && b.lobe !== 'central' ? mixc(PALE, hex(lobe.color), 0.34) : PALE;
    };
    let fan = 0;
    list.forEach(b => {
      const col = colOf(b), r0 = b.r[0], r1 = b.r[1];
      const rings = b.kind === 'trachea' ? [0.62, 0.07] : b.kind === 'main' ? [0.5, 0.045] : null;
      /* the trachea is cut short: only its lower part is drawn, so the branches can fill the picture */
      const pts = b.id === 'trachea' ? b.pts.slice(2) : b.pts;
      addTube(out, pts, r0, r1, col, rings, rings ? 0.07 : 0.3);
      const end = pts[pts.length - 1];
      addSphere(out, end, r1 * 1.01, col);
      if (b.id === 'trachea') {
        const t = norm(sub(pts[0], pts[1]));
        addDisc(out, add(pts[0], mul(t, 0.012)), t, r0 * 0.97, [0.90, 0.55, 0.56]);
      }
      /* every segment ends in a fan of smaller branches (three that each fork in two), like the hand-painted segment map */
      if (b.seg) {
        const d = norm(sub(pts[pts.length - 1], pts[pts.length - 2]));
        const p0 = norm(cross(d, Math.abs(d[2]) < 0.8 ? [0, 0, 1] : [1, 0, 0])), q0 = cross(d, p0), a0 = 0.8 + fan * 1.9;
        for (let k = 0; k < 3; k++) {
          const a = a0 + k * Math.PI * 2 / 3, dir = norm(add(d, mul(add(mul(p0, Math.cos(a)), mul(q0, Math.sin(a))), 0.6)));
          const e2 = add(end, mul(dir, 0.95 + 0.18 * (k % 2)));
          addTube(out, [end, e2], r1 * 0.86, r1 * 0.62, col, null, 0.3);
          addSphere(out, end, r1 * 0.86, col);
          const p1 = norm(cross(dir, Math.abs(dir[1]) < 0.8 ? [0, 1, 0] : [1, 0, 0])), q1 = cross(dir, p1), a1 = a + 1.3;
          const side = add(mul(p1, Math.cos(a1)), mul(q1, Math.sin(a1)));
          [1, -1].forEach(sg => {
            const dir2 = norm(add(dir, mul(side, 0.68 * sg))), e3 = add(e2, mul(dir2, 0.62 + 0.1 * (k % 2)));
            addTube(out, [e2, e3], r1 * 0.6, r1 * 0.4, col, null, 0.3);
            addSphere(out, e2, r1 * 0.6, col);
            addSphere(out, e3, r1 * 0.4, col);
          });
        }
        fan++;
        labels.push({ id: b.id, text: b.code, col: COL[b.id], pos: add(end, mul(d, 1.95)), seg: true });
      }
    });
    const mid = id => { const b = model.byId[id], q = id === 'trachea' ? b.pts.slice(2) : b.pts; return mul(add(q[0], q[q.length - 1]), 0.5); };
    labels.push({ id: 'trachea', text: 'Trachea', pos: add(mid('trachea'), [0, 0.3, 0]), seg: false });
    labels.push({ id: 'rmb', text: 'RMB', pos: add(mid('rmb'), [-0.1, 0.05, 0]), seg: false });
    labels.push({ id: 'lmb', text: 'LMB', pos: add(mid('lmb'), [0.1, 0.05, 0]), seg: false });
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < out.v.length; i += 9) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], out.v[i + k]); mx[k] = Math.max(mx[k], out.v[i + k]); }
    labels.forEach(l => { for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], l.pos[k]); mx[k] = Math.max(mx[k], l.pos[k]); } });
    return { verts: new Float32Array(out.v), idx: new Uint32Array(out.i), labels, center: [0, 1, 2].map(k => (mn[k] + mx[k]) / 2), half: [0, 1, 2].map(k => (mx[k] - mn[k]) / 2) };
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
  function mmul(a, b) {
    const o = new Array(16);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; }
    return o;
  }

  const VS = 'attribute vec3 aPos; attribute vec3 aNrm; attribute vec3 aCol; uniform mat4 uVP; varying vec3 vP; varying vec3 vN; varying vec3 vC;\nvoid main(){ vP = aPos; vN = aNrm; vC = aCol; gl_Position = uVP * vec4(aPos, 1.0); }';
  const FS = [
    'precision mediump float;',
    'uniform vec3 uCam; uniform vec3 uF; uniform vec3 uL1; uniform vec3 uL2; uniform float uNear; uniform float uRange;',
    'varying vec3 vP; varying vec3 vN; varying vec3 vC;',
    'void main(){',
    '  vec3 N = normalize(vN); vec3 V = normalize(uCam - vP);',
    '  if (dot(N, V) < 0.0) N = -N;',
    '  float wrap = 0.5 + 0.5 * dot(N, uL1);',
    '  float fill = max(dot(N, uL2), 0.0);',
    '  vec3 col = vC * (0.26 + 0.70 * wrap * wrap + 0.16 * fill);',
    '  vec3 H = normalize(uL1 + V);',
    '  col += vec3(1.0, 0.98, 0.94) * pow(max(dot(N, H), 0.0), 46.0) * 0.32;',
    '  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
    '  col += vec3(0.50, 0.66, 0.95) * rim * 0.22;',
    '  float dep = clamp((dot(vP - uCam, uF) - uNear) / uRange, 0.0, 1.0);',
    '  col *= 1.0 - 0.30 * dep;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  /* ---------- the card ---------- */
  let inst = null;

  function make(model) {
    const canvas = h('canvas', { class: 't3-canvas', 'aria-label': 'Rotatable 3D drawing of the bronchial tree', role: 'img' });
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
    if (!gl || !gl.getExtension('OES_element_index_uint')) return null;
    const sh = (type, src) => { const q = gl.createShader(type); gl.shaderSource(q, src); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const mesh = build(model);
    const vbo = gl.createBuffer(), ibo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);
    [['aPos', 0], ['aNrm', 3], ['aCol', 6]].forEach(([n, o]) => { const l = gl.getAttribLocation(pr, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 3, gl.FLOAT, false, 36, o * 4); });
    const U = {}; ['uVP', 'uCam', 'uF', 'uL1', 'uL2', 'uNear', 'uRange'].forEach(n => { U[n] = gl.getUniformLocation(pr, n); });

    const S = { yaw: 0.35, pitch: 0.14, target: null, auto: false, labels: true, dirty: true, drag: null, name: '' };
    const FOV = 26 * Math.PI / 180;
    const stage = h('div', { class: 't3-stage' }, canvas);
    const chips = {};
    const labEls = mesh.labels.map(l => {
      const dark = l.col ? lumOf(hex(l.col)) > 0.58 : true;
      const el = h('button', { type: 'button', class: 't3-lab' + (l.seg ? '' : ' plain'), style: l.col ? 'background:' + l.col + ';color:' + (dark ? '#111827' : '#ffffff') : '', onclick: () => { location.hash = '#/atlas/' + l.id; } }, l.text);
      stage.append(el);
      return { el, l };
    });
    const go = yaw => { S.auto = false; let d = yaw - S.yaw; d = ((d + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; S.target = S.yaw + d; S.pitch = 0.08; S.dirty = true; syncBar(); };
    const chip = (key, on) => { const b = h('button', { type: 'button', class: 'chip', onclick: on }, x(key)); chips[key] = b; return b; };
    function syncBar() { if (chips.auto) { chips.auto.classList.toggle('on', S.auto); chips.labels.classList.toggle('on', S.labels); } }
    /* the words are built every time the card is shown, so a change of language takes effect; the 3D drawing itself is kept */
    let api = null;
    function dress() {
      const cap = h('p', { class: 'muted small t3-cap' }), bar = h('div', { class: 'row t3-bar' });
      bar.append(chip('front', () => go(0)), chip('back', () => go(Math.PI)), chip('right', () => go(-Math.PI / 2)), chip('left', () => go(Math.PI / 2)),
        chip('auto', () => { S.auto = !S.auto; S.target = null; S.dirty = true; syncBar(); }),
        chip('labels', () => { S.labels = !S.labels; S.dirty = true; syncBar(); }));
      syncBar();
      const el = h('article', { class: 'card t3-card' },
        h('div', { class: 'row between' }, h('h3', {}, x('title')), h('span', { class: 'tag draft' }, L(['Simulation · draft for review', 'ការក្លែងធ្វើ · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Simulation · brouillon à relire']))),
        h('p', { class: 'muted small' }, x('sub')), stage, bar, cap, h('p', { class: 'muted small' }, x('note')));
      labEls.forEach(({ el: lb, l }) => { lb.textContent = l.text; }); /* back to the English word; the page translator then sets the current language */
      api.el = el; api.cap = cap; S.name = ''; S.dirty = true;
      return el;
    }

    /* turn it by dragging */
    canvas.addEventListener('pointerdown', e => { S.drag = { x: e.clientX, y: e.clientY, mouse: e.pointerType === 'mouse' }; S.auto = false; S.target = null; syncBar(); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } });
    canvas.addEventListener('pointermove', e => {
      if (!S.drag) return;
      const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y;
      S.drag.x = e.clientX; S.drag.y = e.clientY;
      S.yaw -= dx * 0.011;
      if (S.drag.mouse) S.pitch = Math.max(-0.7, Math.min(0.7, S.pitch + dy * 0.006));
      S.dirty = true;
    });
    const end = () => { S.drag = null; };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); inst = null; });

    function viewName() {
      const a = ((S.yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2), q = (v, w) => Math.abs(((a - v + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < w;
      if (q(0, 0.2)) return 'vFront'; if (q(Math.PI, 0.2)) return 'vBack'; if (q(Math.PI * 1.5, 0.2)) return 'vRight'; if (q(Math.PI / 2, 0.2)) return 'vLeft';
      return 'vTurn';
    }

    let last = 0;
    function frame(now) {
      if (!api.el || !api.el.isConnected) { api.running = false; return; }
      requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (S.auto) { S.yaw += dt * 0.6; S.dirty = true; }
      if (S.target !== null) { const d = S.target - S.yaw; if (Math.abs(d) < 0.004) { S.yaw = S.target; S.target = null; } else S.yaw += d * Math.min(1, dt * 7); S.dirty = true; }
      const dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(2, Math.round(canvas.clientWidth * dpr)), H = Math.max(2, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; S.dirty = true; }
      if (!S.dirty) return;
      S.dirty = false;
      const aspect = W / H, c = mesh.center;
      const fitV = mesh.half[1] * 1.02 / Math.tan(FOV / 2), fitH = Math.max(mesh.half[0], mesh.half[2]) * 1.1 / (Math.tan(FOV / 2) * aspect);
      const dist = Math.max(fitV, fitH) + Math.max(mesh.half[0], mesh.half[2]);
      const cp = Math.cos(S.pitch), eye = [c[0] + dist * Math.sin(S.yaw) * cp, c[1] + dist * Math.sin(S.pitch), c[2] + dist * Math.cos(S.yaw) * cp];
      const view = lookAt(eye, c, [0, 1, 0]), vp = mmul(perspective(FOV, aspect, dist * 0.2, dist * 3), view.m);
      gl.viewport(0, 0, W, H);
      gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix4fv(U.uVP, false, new Float32Array(vp));
      gl.uniform3fv(U.uCam, eye); gl.uniform3fv(U.uF, view.f);
      gl.uniform3fv(U.uL1, norm(add(add(mul(view.r, -0.55), mul(view.u, 0.75)), mul(view.f, -0.62))));
      gl.uniform3fv(U.uL2, norm(add(add(mul(view.r, 0.7), mul(view.u, -0.3)), mul(view.f, -0.5))));
      const rr = Math.max(mesh.half[0], mesh.half[1], mesh.half[2]);
      gl.uniform1f(U.uNear, dist - rr); gl.uniform1f(U.uRange, rr * 2);
      gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_INT, 0);
      /* labels follow their points; the ones on the far side fade */
      const sw = stage.clientWidth, sh = stage.clientHeight;
      const items = labEls.map(({ el: lb, l }) => {
        const p = l.pos, cx = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], cy = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], cw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
        lb.style.display = S.labels ? '' : 'none';
        const far = dot(sub(p, c), view.f) > 0.5;
        lb.style.opacity = far ? '0.5' : '1';
        lb.style.zIndex = far ? '1' : '2';
        return { lb, x: (cx / cw + 1) / 2 * sw, y: (1 - cy / cw) / 2 * sh, w: (lb.offsetWidth || 40) + 3, h: (lb.offsetHeight || 22) + 2 };
      });
      /* push overlapping labels apart a little so every one can be read */
      if (S.labels) {
        for (let it = 0; it < 16; it++) {
          for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
            const a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
            if (ox > 0 && oy > 0) {
              if (oy <= ox) { const m = oy / 2 + 0.5, sg = dy === 0 ? (i % 2 ? 1 : -1) : Math.sign(dy); a.y -= sg * m; b.y += sg * m; }
              else { const m = ox / 2 + 0.5, sg = dx === 0 ? 1 : Math.sign(dx); a.x -= sg * m; b.x += sg * m; }
            }
          }
          items.forEach(q => { q.x = Math.max(q.w / 2, Math.min(sw - q.w / 2, q.x)); q.y = Math.max(q.h / 2, Math.min(sh - q.h / 2, q.y)); });
        }
      }
      items.forEach(q => { q.lb.style.left = q.x.toFixed(1) + 'px'; q.lb.style.top = q.y.toFixed(1) + 'px'; });
      const nm = viewName();
      if (nm !== S.name) { S.name = nm; api.cap.textContent = x(nm); }
    }
    api = { el: null, cap: null, running: false, dress, start() { if (!api.running) { api.running = true; S.dirty = true; requestAnimationFrame(frame); } } };
    return api;
  }

  window.Tree3D = {
    /* a card with the 3D tree; call again when the page is built (the same drawing is reused so no new GPU context is made) */
    card(model) {
      try {
        if (!inst) inst = make(model);
      } catch (err) { inst = null; return h('article', { class: 'card' }, h('p', { class: 'muted small' }, x('noGL'))); }
      if (!inst) return h('article', { class: 'card' }, h('p', { class: 'muted small' }, x('noGL')));
      const el = inst.dress();
      setTimeout(() => inst && inst.start(), 0);
      return el;
    }
  };
})();
