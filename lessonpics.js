/* Pictures for the CT and chest X-ray lessons, made by the app's own chest model (chestct.js, xray.js):
   no photos and nothing copied. The views, levels and names of the normal pictures follow
   Gray's Basic Anatomy (2nd ed.), Figs 3.49, 3.50, 3.61, 3.84 and 3.89. */
(function () {
  'use strict';

  const TXT = {
    title: ['Pictures to study', 'រូបភាពសម្រាប់សិក្សា', 'Images à étudier'],
    own: ['Drawn by this app\'s own chest model: not patients.', 'បង្កើតដោយគំរូទ្រូងរបស់កម្មវិធីនេះផ្ទាល់ មិនមែនអ្នកជំងឺទេ។', 'Produites par le modèle thoracique de l\'application : pas des patients.'],
    gray: ['Views and names follow Gray\'s Basic Anatomy (2nd ed.).', 'ទិដ្ឋភាព និងឈ្មោះ តាម Gray\'s Basic Anatomy (បោះពុម្ពទី២)។', 'Vues et noms d\'après Gray\'s Basic Anatomy (2e éd.).'],
    wait: ['Drawing the picture…', 'កំពុងបង្កើតរូប…', 'Dessin de l\'image…'],
    failed: ['This picture could not be drawn.', 'មិនអាចបង្កើតរូបនេះបានទេ។', 'Impossible de dessiner cette image.'],
    tap: ['Tap to enlarge', 'ចុចដើម្បីពង្រីក', 'Toucher pour agrandir'],
    sim: ['Simulated, not a patient', 'ក្លែងធ្វើ មិនមែនអ្នកជំងឺ', 'Simulé, pas un patient']
  };
  /* names that the X-ray and CT pages do not already have */
  const NAME = {
    bct: ['Brachiocephalic trunk', 'ដើមសរសៃ brachiocephalic', 'Tronc brachio-céphalique'],
    rbcv: ['Right brachiocephalic vein', 'សរសៃវ៉ែន brachiocephalic ស្តាំ', 'Veine brachio-céphalique droite'],
    lbcv: ['Left brachiocephalic vein', 'សរសៃវ៉ែន brachiocephalic ឆ្វេង', 'Veine brachio-céphalique gauche'],
    lcca: ['Left common carotid artery', 'សរសៃ carotid រួមឆ្វេង', 'Artère carotide commune gauche'],
    lsa: ['Left subclavian artery', 'សរសៃ subclavian ឆ្វេង', 'Artère subclavière gauche'],
    arch: ['Arch of aorta', 'ធ្នូអាអូតា', 'Crosse de l\'aorte'],
    svc: ['Superior vena cava', 'សរសៃវ៉ែនធំលើ (SVC)', 'Veine cave supérieure'],
    apex: ['Apex of heart', 'ចុងបេះដូង', 'Pointe du cœur'],
    sharp: ['Heart border: still sharp', 'គែមបេះដូង៖ នៅច្បាស់', 'Bord du cœur : toujours net'],
    lost: ['Diaphragm edge: lost', 'គែមក្រហូងពោះ៖ បាត់', 'Bord du diaphragme : effacé'],
    consol: ['Consolidation', 'សួតរឹង (consolidation)', 'Condensation'],
    lines: ['Fine lines and small holes', 'បន្ទាត់ស្តើង និងរន្ធតូចៗ', 'Fines lignes et petits trous'],
    mass: ['Mass', 'ដុំសាច់', 'Masse'],
    collapse: ['Collapsed lobe', 'ផ្នែកសួតរួមតូច', 'Lobe collapsé'],
    meniscus: ['Curved top of the fluid', 'គែមកោងលើនៃទឹក', 'Ménisque'],
    edge: ['Edge of the lung', 'គែមសួត', 'Bord du poumon'],
    empty: ['No lung vessels here', 'គ្មានសរសៃឈាមសួត', 'Aucun vaisseau ici'],
    bulla: ['Bulla', 'Bulla', 'Bulle'],
    emph: ['Small holes: emphysema', 'រន្ធតូចៗ៖ emphysema', 'Petits trous : emphysème'],
    wide: ['Wide, thick-walled airways', 'ទុយោខ្យល់ពង្រីក ជញ្ជាំងក្រាស់', 'Bronches dilatées à paroi épaisse']
  };

  /* ---------- which pictures each lesson gets ---------- */
  const film = (scen, title, marks, more) => Object.assign({ film: scen, title, marks, yaw: 0 }, more);
  const ct = (scen, level, title, more) => Object.assign({ ct: scen, level, title, plane: 'ax', win: 'lung' }, more);
  const T = (en, km, fr) => [en, km, fr];
  /* points on the normal front film, the same places the X-ray page names */
  const FRONT = {
    trachea: [0, 0.84, -0.2], clavicle: [0.52, 0.885, 0.31], svc: [-0.13, 0.40, 0.10], arch: [0.14, 0.59, -0.28], pt: [0.12, 0.26, 0.21], ra: [-0.12, -0.02, 0.2], lv: [0.40, -0.08, 0.2],
    rib: () => X().rib(), rdome: m => [-0.52, m.R.dome.apex - 0.01, 0.05], ldome: m => [0.55, m.L.dome.apex - 0.01, 0.05], cdr: m => [0.90, C().domeY(m.L.dome, 0.90, -0.02), -0.02]
  };
  const front = keys => keys.map(k => [k, FRONT[k]]);
  const LOBES = [26, 27, 28, 29, 30, 31, 32];
  const pics = {
    'xr-quality': () => [film('normal', T('Check a normal film', 'ពិនិត្យរូបថតធម្មតា', 'Contrôler un cliché normal'), front(['clavicle', 'trachea', 'rib', 'rdome', 'cdr']))],
    'xr-system': () => [
      film('normal', T('Normal front view', 'ទិដ្ឋភាពពីមុខធម្មតា', 'Face normale'), front(['trachea', 'clavicle', 'rib', 'svc', 'arch', 'pt', 'ra', 'lv', 'rdome', 'ldome', 'cdr']), { gray: true }),
      film('normal', T('Normal side view', 'ទិដ្ឋភាពចំហៀងធម្មតា', 'Profil normal'), [['rv', () => { const H = C().HC; return [H[0], H[1] - 0.02, H[2] + 0.22]; }], ['la', () => { const H = C().HC; return [H[0], H[1] + 0.12, H[2] - 0.2]; }]], { yaw: -Math.PI / 2, gray: true })],
    'xr-silhouette': () => [film('pneumonia', T('Right lower lobe pneumonia', 'រលាកសួតផ្នែកក្រោមស្តាំ', 'Pneumonie du lobe inférieur droit'), [[NAME.sharp, [-0.17, 0.02, 0.2]], [NAME.lost, [-0.55, -0.27, -0.1]]], { see: 1 })],
    'xr-patterns': () => [
      film('pneumonia', T('1. Consolidation', '1. Consolidation', '1. Condensation'), [[NAME.consol, [-0.55, -0.05, -0.25]]]),
      film('fibrosis', T('2. Lines (interstitial)', '2. បន្ទាត់ (interstitial)', '2. Lignes (interstitiel)'), [[NAME.lines, [-0.74, 0.10, 0]]]),
      film('mass', T('3. Mass', '3. ដុំសាច់', '3. Masse'), [[NAME.mass, () => C().MS]]),
      film('collapse', T('4. Collapse', '4. សួតរួមតូច', '4. Collapsus'), [[NAME.collapse, [-0.2, 0.12, -0.4]]])],
    'xr-pleura': () => [
      film('effusion', T('Pleural effusion', 'ទឹកក្នុងស្រោមសួត', 'Épanchement pleural'), [[NAME.meniscus, () => { const x = -0.86, z = -0.05; return [x, C().effLvl(Math.sqrt(x * x + z * z / (0.62 * 0.62))), z]; }]]),
      film('pneumothorax', T('Pneumothorax', 'ខ្យល់ក្នុងស្រោមសួត', 'Pneumothorax'), [[NAME.edge, [-0.66, 0.46, 0]], [NAME.empty, [-0.86, 0.30, 0]]])],
    'xr-nodule': () => [
      film('mass', T('A mass in the right upper zone', 'ដុំសាច់នៅតំបន់លើស្តាំ', 'Masse du champ supérieur droit'), [[NAME.mass, () => C().MS]]),
      film('mass', T('Side view: front or back?', 'ចំហៀង៖ ខាងមុខ ឬខាងក្រោយ?', 'Profil : en avant ou en arrière ?'), [[NAME.mass, () => C().MS]], { yaw: -Math.PI / 2, see: 2 })],
    'xr-mediastinum': () => [film('normal', T('Borders of the heart', 'គែមបេះដូង', 'Bords du cœur'), front(['svc', 'ra', 'arch', 'pt', 'lv']).concat([[NAME.apex, [0.47, -0.17, 0.2]]]), { gray: true })],
    'ct-basics': () => [
      ct('normal', 0.68, T('Upper mediastinum (level T3)', 'Mediastinum ផ្នែកលើ (T3)', 'Médiastin supérieur (T3)'), { win: 'soft', gray: true, tags: [7, 8, 10],
        marks: [[NAME.rbcv, -0.151, 0.175], [NAME.lbcv, 0.131, 0.202], [NAME.bct, -0.042, 0.133], [NAME.lcca, 0.087, 0.017], [NAME.lsa, 0.123, -0.136]] }),
      ct('normal', 0.565, T('Arch of aorta (level T4)', 'ធ្នូអាអូតា (T4)', 'Crosse de l\'aorte (T4)'), { win: 'soft', gray: true, tags: [7, 8, 10], marks: [[NAME.svc, -0.13, 0.10], [NAME.arch, 0.05, -0.07]] }),
      ct('normal', 0.36, T('Lobes and fissures, upper level', 'ផ្លែសួត និង fissure (ផ្នែកលើ)', 'Lobes et scissures, niveau haut'), { gray: true, tags: LOBES }),
      ct('normal', -0.06, T('Lobes and fissures, lower level', 'ផ្លែសួត និង fissure (ផ្នែកក្រោម)', 'Lobes et scissures, niveau bas'), { gray: true, tags: LOBES }),
      ct('normal', -0.16, T('Coronal view', 'ទិដ្ឋភាព coronal', 'Coupe coronale'), { plane: 'co', tags: [3, 4, 7, 24, 25, 12, 13, 14] })],
    'ct-lines': () => [ct('fibrosis', -0.28, T('Fibrosis at the bases', 'Fibrosis នៅគល់សួត', 'Fibrose des bases'), { marks: [[23, -0.80, -0.17]] })],
    'ct-white': () => [ct('pneumonia', -0.08, T('Consolidation', 'សួតរឹង (consolidation)', 'Condensation'), { tags: [17] })],
    'ct-black': () => [
      ct('copd', 0.66, T('Emphysema and a bulla', 'Emphysema និង bulla', 'Emphysème et bulle'), { tags: [22] }),
      ct('bronchiectasis', -0.2, T('Bronchiectasis', 'ទុយោខ្យល់ពង្រីក', 'Dilatations des bronches'), { marks: [[NAME.wide, -0.43, -0.26]] })],
    'ct-where': () => [
      ct('copd', 0.60, T('Mostly upper: emphysema', 'ច្រើននៅផ្នែកលើ៖ emphysema', 'Surtout en haut : emphysème'), { marks: [[NAME.emph, 0.52, 0.12]] }),
      ct('fibrosis', -0.28, T('Mostly at the bases and edges: fibrosis', 'ច្រើននៅគល់ និងគែម៖ fibrosis', 'Surtout aux bases et en périphérie : fibrose'), { marks: [[23, -0.80, -0.17]] })]
  };

  const C = () => window.CHESTMODEL, X = () => window.XRAYMODEL;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const TAU = Math.PI * 2;

  /* ---------- writing on a picture ---------- */
  /* on a small screen the picture is shown smaller, so the writing on it is drawn bigger */
  const scaleFor = cv => clamp(0.68 / ((cv.clientWidth || cv.width) / cv.width), 0.8, 1.6);
  function pill(g, txt, px, py, align, colour, size) {
    g.font = 'bold ' + size + 'px system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = align;
    const w = g.measureText(txt).width + 12, x0 = align === 'left' ? px - 6 : align === 'right' ? px - w + 6 : px - w / 2;
    g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(x0, py - size * 0.75, w, size * 1.5); g.fillStyle = colour; g.fillText(txt, px, py);
  }
  function letter(g, t, px, py, size) {
    g.font = 'bold ' + size + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,0.8)';
    g.strokeText(t, px, py); g.fillStyle = '#fde68a'; g.fillText(t, px, py);
  }
  /* names down the two sides, each with a line to its place (as in the book's figures) */
  function names(g, cv, list, fs) {
    const W = cv.width, H = cv.height, mid = W / 2;
    const side = (arr, isLeft) => {
      const bh = 21 * fs, fz = 13 * fs, sp = 24 * fs, mg = 8;
      g.font = 'bold ' + fz + 'px system-ui, sans-serif';
      arr.forEach(o => { o.w = g.measureText(o.txt).width + 12 * fs; o.tx = isLeft ? mg : W - mg - o.w; o.under = isLeft ? o.ax < o.tx + o.w + 10 : o.ax > o.tx - 10; o.ty = o.under ? o.ay - 30 * fs : o.ay; });
      const top = Math.max(48, 40 * fs), bot = H - 36 * fs;
      arr.sort((a, b) => a.ty - b.ty);
      for (let i = 0; i < arr.length; i++) arr[i].ty = Math.max(i ? arr[i - 1].ty + sp : top, arr[i].ty);
      for (let i = arr.length - 1; i >= 0; i--) arr[i].ty = Math.min(i < arr.length - 1 ? arr[i + 1].ty - sp : bot, arr[i].ty);
      arr.forEach(o => {
        g.strokeStyle = 'rgba(94,234,212,0.9)'; g.lineWidth = 1.5 * fs; g.beginPath();
        g.moveTo(o.under ? clamp(o.ax, o.tx + 4, o.tx + o.w - 4) : isLeft ? o.tx + o.w : o.tx, o.under ? o.ty + (o.ty < o.ay ? bh / 2 : -bh / 2) : o.ty); g.lineTo(o.ax, o.ay); g.stroke();
        g.fillStyle = '#5eead4'; g.beginPath(); g.arc(o.ax, o.ay, 3.5 * fs, 0, TAU); g.fill();
        g.fillStyle = 'rgba(0,0,0,0.74)'; g.fillRect(o.tx, o.ty - bh / 2, o.w, bh); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(o.txt, o.tx + 6 * fs, o.ty);
      });
    };
    side(list.filter(o => o.ax < mid), true); side(list.filter(o => o.ax >= mid), false);
  }

  /* ---------- the two kinds of picture ---------- */
  const FW = 556, FH = 382;
  function filmJob(spec, cv, L) {
    return {
      cv,
      step(ms) {
        const R = X(), t0 = performance.now();
        while (!R.step(spec.film, ms)) { if (performance.now() - t0 >= ms) return false; }
        const small = document.createElement('canvas'); small.width = R.W; small.height = R.H;
        const sg = small.getContext('2d'), img = sg.createImageData(R.W, R.H);
        R.image(spec.film, spec.yaw, img); sg.putImageData(img, 0, 0);
        const g = cv.getContext('2d'), fs = scaleFor(cv);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, FW, FH);
        const side = Math.abs(Math.sin(spec.yaw)) > 0.7;
        if (side) letter(g, 'L', 22, 22, 24); else { letter(g, 'R', 22, 22, 24); letter(g, 'L', FW - 22, 22, 24); }
        pill(g, L(TXT.sim), FW - 10, FH - 13 * fs, 'right', '#fb923c', 13 * fs);
        const m = C().xScene(spec.film).lung;
        names(g, cv, spec.marks.map(([name, at]) => {
          const p = typeof at === 'function' ? at(m) : at, [fx, fy] = R.spot(p[0], p[1], p[2], spec.yaw);
          return { txt: L(typeof name === 'string' ? R.NM[name] : name), ax: clamp(fx * FW, 8, FW - 8), ay: clamp(fy * FH, 8, FH - 8) };
        }), fs);
        return true;
      }
    };
  }

  const WIN = { lung: [-600, 1500], soft: [40, 400] };
  const VIEW = { ax: { W: 468, H: 329, u0: -1.28, u1: 1.28, v0: 0.90, v1: -0.90 }, co: { W: 468, H: 325, u0: -1.28, u1: 1.28, v0: 1.08, v1: -0.70 } };
  function ctJob(spec, cv, L) {
    const G = VIEW[spec.plane], W = G.W, H = G.H, hu = new Float32Array(W * H), tag = new Uint8Array(W * H);
    let py = 0, vol = null;
    return {
      cv,
      step(ms) {
        const M = C(), S = M.SC[spec.ct], t0 = performance.now();
        if (!vol) vol = M.ensureVol(S.vol);
        const key = Math.round((spec.level + 3) * 4000);
        for (; py < H; py++) {
          if (performance.now() - t0 >= ms) return false;
          const v = G.v0 + (py + 0.5) * (G.v1 - G.v0) / H;
          for (let px = 0; px < W; px++) {
            const u = G.u0 + (px + 0.5) * (G.u1 - G.u0) / W;
            let n = (Math.imul(px, 73856093) ^ Math.imul(py, 19349663) ^ Math.imul(key, 83492791)) >>> 0;
            n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
            hu[py * W + px] = spec.plane === 'ax' ? M.huAt(u, spec.level, v, S, n / 4294967296, vol) : M.huAt(u, v, spec.level, S, n / 4294967296, vol);
            tag[py * W + px] = M.tag();
          }
        }
        this.paint();
        return true;
      },
      paint() {
        const small = document.createElement('canvas'); small.width = W; small.height = H;
        const sg = small.getContext('2d'), img = sg.createImageData(W, H), [level, width] = WIN[spec.win], lo = level - width / 2;
        for (let p = 0; p < W * H; p++) {
          /* a light blur, as a real scanner has */
          const v = (4 * hu[p] + hu[p > 0 ? p - 1 : p] + hu[p + 1 < W * H ? p + 1 : p] + hu[p >= W ? p - W : p] + hu[p + W < W * H ? p + W : p]) / 8;
          const c = clamp((v - lo) * 255 / width, 0, 255), o = p * 4;
          img.data[o] = img.data[o + 1] = img.data[o + 2] = c; img.data[o + 3] = 255;
        }
        sg.putImageData(img, 0, 0);
        const g = cv.getContext('2d'), fs = scaleFor(cv), CW = cv.width, CH = cv.height, k = CW / W;
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(small, 0, 0, CW, CH);
        letter(g, 'R', 22, 22, 24); letter(g, 'L', CW - 22, 22, 24);
        pill(g, L(TXT.sim), CW - 10, CH - 13 * fs, 'right', '#fb923c', 13 * fs);
        const list = (spec.marks || []).map(([name, u, v]) => ({ txt: L(typeof name === 'number' ? C().LBL[name] : name), ax: (u - G.u0) / (G.u1 - G.u0) * CW, ay: (v - G.v0) / (G.v1 - G.v0) * CH }));
        if (spec.tags) {
          const sum = {};
          for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
            let t = tag[y * W + x]; if (t === 31 && x >= W / 2) t = 32; /* one fissure name on each side */
            if (!t || spec.tags.indexOf(t) < 0) continue;
            const o = sum[t] || (sum[t] = { x: 0, y: 0, n: 0, pts: [] }); o.x += x; o.y += y; o.n++; o.pts.push(x, y);
          }
          Object.keys(sum).forEach(t => {
            const o = sum[t]; if (o.n < 6) return;
            const cx = o.x / o.n, cy = o.y / o.n; let best = 1e9, bx = cx, byy = cy;
            for (let i = 0; i < o.pts.length; i += 2) { const d = (o.pts[i] - cx) ** 2 + (o.pts[i + 1] - cy) ** 2; if (d < best) { best = d; bx = o.pts[i]; byy = o.pts[i + 1]; } }
            list.push({ txt: L(+t === 17 ? NAME.consol : C().LBL[+t]), ax: bx * k, ay: byy * k });
          });
        }
        names(g, cv, list, fs);
      }
    };
  }
  /* ---------- drawing them one after another, a little at a time ---------- */
  let queue = [], timer = 0;
  function pump() {
    timer = 0;
    queue = queue.filter(j => j.cv.isConnected); /* the reader may have moved to another lesson */
    const j = queue[0]; if (!j) return;
    let done;
    try { done = j.step(35); } catch (err) { console.error(err); done = true; j.fail(); }
    if (done) queue.shift();
    timer = setTimeout(pump, 12);
  }

  function section(id) {
    const { h, L } = UI, make = pics[id];
    if (!make || !C() || !X()) return null;
    const list = make();
    const figures = list.map(spec => {
      const title = L(spec.title);
      const cv = h('canvas', { width: spec.film ? FW : 624, height: spec.film ? FH : spec.plane === 'co' ? 433 : 439, role: 'img', 'aria-label': title });
      const g = cv.getContext('2d');
      g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#5eead4'; g.font = 'bold 20px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(L(TXT.wait), cv.width / 2, cv.height / 2);
      const job = spec.film ? filmJob(spec, cv, L) : ctJob(spec, cv, L);
      job.fail = () => { g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fca5a5'; g.textAlign = 'center'; g.fillText(L(TXT.failed), cv.width / 2, cv.height / 2); };
      queue.push(job);
      /* what to look for: the same words the X-ray page gives for this case */
      const case_ = spec.film && spec.film !== 'normal' ? X().CASES[spec.film] : null;
      return h('figure', { class: 'ls-fig ls-film' }, h('h4', {}, title),
        h('button', { type: 'button', class: 'ls-zoom', 'aria-label': L(TXT.tap) + ': ' + title, onclick: () => { if (window.zoomPicture) window.zoomPicture(cv.toDataURL('image/png'), title); } }, cv),
        case_ ? h('figcaption', {}, L(case_.see[spec.see || 0])) : null);
    });
    if (!timer) timer = setTimeout(pump, 30);
    return h('div', { id: 'ls-films' }, h('h3', { class: 'ra-h' }, L(TXT.title)),
      h('p', { class: 'ra-byline' }, L(TXT.own), ' ', list.some(s => s.gray) ? L(TXT.gray) : ''),
      h('div', { class: 'ls-films' }, figures));
  }

  window.LessonPics = { section, title: TXT.title, has: id => !!pics[id] };
})();
