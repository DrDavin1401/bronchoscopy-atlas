/* CT and chest X-ray lessons: the page and the drawings. The words are in data-lessons.js.
   All drawings are made here for this app. Real pictures come from realpics.js (free licence, credit shown).
   Pictures from The Radiology Assistant are listed in data-ra.js; its terms allow educational reuse of pictures with
   credit, so every one is shown with the authors and the site. Its text is not copied. */
(() => {
  const { h, s, L, views, store, sound } = window.UI;
  const RA = 'https://radiologyassistant.nl';

  const W = {
    title: ['CT and X-ray lessons', 'មេរៀន CT និង X-ray', 'Leçons de scanner et de radiographie'],
    sub: ['Short, detailed lessons on reading the chest X-ray and chest CT, each with pictures and one question.', 'មេរៀនខ្លីតែលម្អិតអំពីការអានរូបថត X-ray ទ្រូង និង CT ទ្រូង មានរូបភាព និងសំណួរមួយក្នុងមេរៀននីមួយៗ។', 'Des leçons courtes et détaillées pour lire la radiographie et le scanner du thorax, avec des images et une question.'],
    draft: ['For teaching · draft', 'សម្រាប់បង្រៀន · សេចក្ដីព្រាង', 'Pour l\'enseignement · ébauche'],
    xr: ['Chest X-ray', 'X-ray ទ្រូង', 'Radiographie'],
    ct: ['Chest CT', 'CT ទ្រូង', 'Scanner'],
    all: ['All original articles', 'អត្ថបទដើមទាំងអស់', 'Tous les articles originaux'],
    allTitle: ['Chest articles on The Radiology Assistant', 'អត្ថបទអំពីទ្រូងលើ The Radiology Assistant', 'Articles thoraciques de The Radiology Assistant'],
    allNote: ['Each link opens the original article on their own website, in English. It needs the internet.', 'តំណនីមួយៗបើកអត្ថបទដើមលើគេហទំព័ររបស់គេ ជាភាសាអង់គ្លេស។ ត្រូវការអ៊ីនធឺណិត។', 'Chaque lien ouvre l\'article original sur leur site, en anglais. Internet requis.'],
    contents: ['Contents', 'មាតិកា', 'Sommaire'],
    reals: ['Real pictures', 'រូបភាពពិត', 'Images réelles'],
    scroll: ['Scroll through the images', 'រំកិលមើលរូបភាព', 'Faites défiler les images'],
    scrollHow: ['Turn the mouse wheel over the picture, or move the slider.', 'បង្វិលកង់ mouse លើរូប ឬអូសរបារ។', 'Utilisez la molette sur l\'image ou le curseur.'],
    slice: ['Slice', 'ផ្នែកកាត់', 'Coupe'],
    sim: ['Simulated CT, not a patient', 'CT ក្លែងធ្វើ មិនមែនអ្នកជំងឺទេ', 'Scanner simulé, pas un patient'],
    table: ['Table', 'តារាង', 'Tableau'],
    look: ['What to look for', 'អ្វីដែលត្រូវមើល', 'Ce qu\'il faut chercher'],
    keep: ['Remember', 'ចងចាំ', 'À retenir'],
    ask: ['Check yourself', 'សាកល្បងខ្លួនឯង', 'Testez-vous'],
    yes: ['Correct', 'ត្រឹមត្រូវ', 'Exact'],
    no: ['Not quite', 'មិនទាន់ត្រូវ', 'Pas tout à fait'],
    prev: ['Previous', 'មុន', 'Précédent'],
    next: ['Next', 'បន្ទាប់', 'Suivant'],
    more: ['Read more on The Radiology Assistant', 'អានបន្ថែមលើ The Radiology Assistant', 'En savoir plus sur The Radiology Assistant'],
    note: ['The words of these lessons are written for this app, and the drawings are made for it. Pictures marked “The Radiology Assistant” belong to their authors and that free website, and are used here for teaching with credit; their text is not copied. This is not a tool for diagnosis.',
      'ពាក្យក្នុងមេរៀនទាំងនេះសរសេរសម្រាប់កម្មវិធីនេះ ហើយរូបគំនូរធ្វើឡើងសម្រាប់វា។ រូបភាពដែលមានសរសេរ “The Radiology Assistant” ជារបស់អ្នកនិពន្ធ និងគេហទំព័រឥតគិតថ្លៃនោះ ហើយប្រើទីនេះសម្រាប់បង្រៀន ដោយបញ្ជាក់ប្រភព។ អត្ថបទរបស់គេមិនត្រូវបានចម្លងទេ។ នេះមិនមែនជាឧបករណ៍ធ្វើរោគវិនិច្ឆ័យទេ។',
      'Les textes de ces leçons sont rédigés pour cette application et les dessins sont faits pour elle. Les images marquées « The Radiology Assistant » appartiennent à leurs auteurs et à ce site gratuit ; elles sont utilisées ici pour l\'enseignement, avec mention de la source. Leurs textes ne sont pas copiés. Ceci n\'est pas un outil de diagnostic.'],
    theirs: ['Pictures from The Radiology Assistant', 'រូបភាពពី The Radiology Assistant', 'Images de The Radiology Assistant'],
    theirsNote: ['Their pictures, used for teaching with credit. The words beside them are ours.', 'រូបភាពរបស់គេ ប្រើសម្រាប់បង្រៀន ដោយបញ្ជាក់ប្រភព។ ពាក្យនៅក្បែររូបជារបស់យើង។', 'Leurs images, utilisées pour l\'enseignement avec mention de la source. Les textes à côté sont les nôtres.'],
    tap: ['Tap a picture to enlarge it.', 'ចុចលើរូបដើម្បីពង្រីក។', 'Touchez une image pour l\'agrandir.'],
    close: ['Close', 'បិទ', 'Fermer'],
    frames: ['Scroll the mouse wheel or drag the bar to go through the images.', 'រំកិលកង់កណ្ដុរ ឬអូសរបារ ដើម្បីមើលរូបបន្តបន្ទាប់។', 'Tournez la molette ou faites glisser la barre pour parcourir les images.'],
    stackTip: ['A number on a picture means several images to scroll through.', 'លេខលើរូប មានន័យថាមានរូបច្រើនសម្រាប់មើលបន្តបន្ទាប់។', 'Un nombre sur une image signale plusieurs images à parcourir.'],
    theirArticle: ['Their article', 'អត្ថបទរបស់គេ', 'Leur article']
  };
  const x = k => L(W[k]);

  /* ---------- small drawing helpers ---------- */
  const WHITE = '#e8edf2', BONE = '#c3ccd6', SOFT = '#77828e', AIR = '#05070a', LUNG = '#171d25', MARK = '#ffd166', RED = '#ff6b6b', BLUE = '#5aa9ff', GREEN = '#57d9a3', ORANGE = '#ff9f43';
  const rnd = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const f = v => Math.round(v * 10) / 10;
  const svg = (w, ht, alt, ...kids) => s('svg', { viewBox: '0 0 ' + w + ' ' + ht, class: 'ls-svg', role: 'img', 'aria-label': alt }, s('rect', { x: 0, y: 0, width: w, height: ht, fill: AIR }), ...kids);
  const path = (d, fill, stroke, sw, more) => s('path', Object.assign({ d, fill: fill || 'none', stroke: stroke || 'none', 'stroke-width': sw || 0, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, more || {}));
  const dot = (cx, cy, r, fill, stroke, sw, more) => s('circle', Object.assign({ cx: f(cx), cy: f(cy), r: f(r), fill: fill || 'none', stroke: stroke || 'none', 'stroke-width': sw || 0 }, more || {}));
  const line = (a, b, c, d, stroke, sw, more) => s('line', Object.assign({ x1: f(a), y1: f(b), x2: f(c), y2: f(d), stroke, 'stroke-width': sw, 'stroke-linecap': 'round' }, more || {}));
  const text = (tx, ty, str, fill, size, anchor) => s('text', { x: tx, y: ty, fill: fill || WHITE, 'font-size': size || 12, 'font-weight': 700, 'text-anchor': anchor || 'middle', 'dominant-baseline': 'central', 'font-family': 'system-ui, sans-serif' }, str);
  /* a numbered marker; the words for each number are in the list under the picture */
  const num = (cx, cy, n, colour) => [dot(cx, cy, 8, colour || MARK, '#000', 1.2), text(cx, cy + 0.5, String(n), '#111', 10.5)];

  /* the front view of a chest; the patient's right is on the left of the picture */
  const RLUNG = 'M112 44 C88 30 54 50 43 96 C35 138 34 170 38 198 C60 174 94 170 114 186 L114 70 Z';
  const LLUNG = 'M128 44 C152 30 186 50 197 96 C205 138 206 174 202 204 C186 188 164 186 146 194 C144 160 134 132 128 112 Z';
  const HEART = 'M113 108 C103 128 95 162 99 184 C124 192 158 198 180 192 C176 164 154 128 132 112 Z';
  function chestBase(o) {
    o = o || {};
    const g = [path('M70 14 C78 34 40 38 26 70 C12 104 14 180 18 232 L222 232 C226 180 228 104 214 70 C200 38 162 34 170 14 Z', '#39424c'),
      path(RLUNG, LUNG), path(LLUNG, LUNG)];
    for (let k = 0; k < 7; k++) {
      const y = 62 + k * 19, sp = 26 + k * 1.5;
      g.push(path('M116 ' + (y - 10) + ' C90 ' + (y - 22) + ' 50 ' + (y - 6) + ' ' + (44 - (k > 2 ? 6 : 0)) + ' ' + (y + sp * 0.55), null, BONE, 3, { opacity: 0.22 }));
      g.push(path('M124 ' + (y - 10) + ' C150 ' + (y - 22) + ' 190 ' + (y - 6) + ' ' + (196 + (k > 2 ? 6 : 0)) + ' ' + (y + sp * 0.55), null, BONE, 3, { opacity: 0.22 }));
    }
    for (let k = 0; k < 12; k++) g.push(s('rect', { x: 113, y: 24 + k * 17, width: 14, height: 13, rx: 3, fill: BONE, opacity: 0.28 }));
    g.push(path('M106 46 L134 46 L136 120 L106 122 Z', SOFT, null, 0, { opacity: 0.85 }), dot(137, 92, 10, SOFT));
    g.push(path(o.big ? 'M108 108 C92 128 70 164 74 188 C110 198 168 204 196 194 C194 160 164 124 134 112 Z' : HEART, SOFT));
    g.push(path('M18 232 L20 214 C40 176 96 164 118 188 C140 180 196 182 220 216 L222 232 Z', '#66707c'));
    g.push(path('M116 26 L124 26 L124 92 L136 106 M118 92 L106 108', null, AIR, 5));
    g.push(path('M112 50 C92 44 66 46 40 62', null, BONE, 5.5, { opacity: 0.75 }), path('M128 50 C148 44 174 46 200 62', null, BONE, 5.5, { opacity: 0.75 }));
    /* lung vessels fanning out from each hilum */
    const r = rnd(4);
    [[100, 116, -1], [146, 118, 1]].forEach(([hx, hy, side]) => {
      for (let i = 0; i < 9; i++) {
        const a = -1.25 + i * 0.31 + (r() - 0.5) * 0.15, len = 30 + r() * 30, ex = hx + side * Math.cos(a) * len, ey = hy + Math.sin(a) * len;
        g.push(path('M' + hx + ' ' + hy + ' Q' + f((hx + ex) / 2 + side * 4) + ' ' + f((hy + ey) / 2 - 5) + ' ' + f(ex) + ' ' + f(ey), null, '#7e8996', i % 2 ? 1.4 : 2.2, { opacity: 0.55 }));
      }
      g.push(dot(hx, hy, 6, SOFT, null, 0, { opacity: 0.8 }));
    });
    return g;
  }

  /* a yellow arrow whose tip touches (cx, cy) and which points in the direction "deg" (0 = to the right, 90 = down) */
  const arrow = (cx, cy, deg) => path('M0 0 L-10 -8 L-10 -3.4 L-25 -3.4 L-25 3.4 L-10 3.4 L-10 8 Z', '#ffe600', '#000', 0.8, { transform: 'translate(' + f(cx) + ' ' + f(cy) + ') rotate(' + deg + ')' });
  const ARROWS = { septal: [[98, 112, 40]], honeycomb: [[50, 100, 180], [118, 52, 70]], perilymph: [[24, 96, 180]], ggo: [[104, 104, 35]], consol: [[92, 92, 140]], crazy: [[120, 100, 40]], emphP: [[34, 100, 180]], bronchiect: [[76, 66, 220]], treebud: [[66, 100, 25]] };

  /* a small piece of lung as CT shows it: chest wall on the left, lobules about 1-2 cm apart */
  function patch(kind, alt) {
    const r = rnd(11), g = [], R = 27, hexes = [];
    for (let row = -1; row < 6; row++) for (let col = -1; col < 6; col++) {
      const cx = 30 + col * R * 1.73 + (row & 1 ? R * 0.87 : 0) + (r() - 0.5) * 5, cy = 10 + row * R * 1.5 + (r() - 0.5) * 5;
      if (cx > 4 && cx < 215 && cy > -15 && cy < 215) hexes.push([cx, cy]);
    }
    const corner = (c, i) => { const a = Math.PI / 180 * (60 * i - 30); return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]; };
    const hexPath = c => 'M' + [0, 1, 2, 3, 4, 5].map(i => corner(c, i).map(f).join(' ')).join(' L') + ' Z';
    const inBlob = (px, py) => ((px - 112) / 66) ** 2 + ((py - 108) / 62) ** 2 < 1;
    const BLOB = 'M60 72 C80 40 138 40 160 66 C186 84 184 128 158 150 C136 176 90 174 68 150 C40 128 42 96 60 72 Z';
    g.push(s('rect', { x: 0, y: 0, width: 200, height: 200, fill: '#20262d' }));
    if (kind === 'mosaic') hexes.forEach((c, i) => { if ((i * 7) % 11 < 5) g.push(path(hexPath(c), '#0d1014')); else g.push(path(hexPath(c), '#3a424b')); });
    if (kind === 'emphL') hexes.forEach((c, i) => { if ((i * 5) % 9 < 4) g.push(path(hexPath(c), AIR, '#454d57', 0.8)); });
    const septa = kind === 'septal' ? [WHITE, 2.4] : ['#3b434d', 0.8];
    hexes.forEach(c => g.push(path(hexPath(c), null, septa[0], septa[1])));
    if (kind === 'ggo' || kind === 'crazy') g.push(path(BLOB, '#aab3bd', null, 0, { opacity: 0.42 }));
    if (kind === 'crazy') hexes.forEach(c => { if (inBlob(c[0], c[1])) g.push(path(hexPath(c), null, WHITE, 1.7, { opacity: 0.9 })); });
    /* vessels branching from the middle of the chest (right) to every lobule */
    const faint = kind === 'emphC' || kind === 'emphL' ? 0.6 : 1;
    hexes.forEach((c, i) => {
      if (c[0] < 26) return;
      const mx = c[0] + 34, my = c[1] + (100 - c[1]) * 0.28;
      const thin = kind === 'mosaic' && (i * 7) % 11 < 5;
      g.push(path('M' + f(mx) + ' ' + f(my) + ' Q' + f(c[0] + 16) + ' ' + f(c[1] + (my - c[1]) * 0.25) + ' ' + f(c[0]) + ' ' + f(c[1]), null, '#98a2ad', thin ? 0.7 : 1.5, { opacity: faint }));
      g.push(dot(c[0], c[1], thin ? 1.1 : 1.9, '#aeb7c1', null, 0, { opacity: faint }));
    });
    [[216, 100, 160, 92, 6], [216, 100, 156, 144, 4.6], [216, 100, 164, 40, 4.2], [160, 92, 92, 74, 3], [160, 92, 96, 128, 3], [156, 144, 100, 176, 2.2], [164, 40, 104, 24, 2.2]].forEach(([a, b, c, d, w]) => g.push(path('M' + a + ' ' + b + ' Q' + (a + c) / 2 + ' ' + ((b + d) / 2 + 6) + ' ' + c + ' ' + d, null, '#98a2ad', w, { opacity: faint * 0.9 })));

    const speck = (px, py, size) => g.push(dot(px, py, size || 2.1, WHITE));
    if (kind === 'perilymph') {
      hexes.forEach(c => { for (let i = 0; i < 6; i++) if (r() < 0.4) { const a = corner(c, i), b = corner(c, i + 1), t = r(); speck(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 1.5 + r()); } });
      for (let y = 8; y < 200; y += 9 + r() * 7) speck(20 + r() * 2, y, 2 + r());
      [[160, 92, 92, 74], [160, 92, 96, 128]].forEach(([a, b, c, d]) => { for (let t = 0.05; t < 1; t += 0.14) speck(a + (c - a) * t + (r() - 0.5) * 6, b + (d - b) * t + 4 + (r() - 0.5) * 6, 2); });
    }
    if (kind === 'centri') hexes.forEach(c => { if (c[0] > 34 && r() < 0.85) g.push(dot(c[0], c[1], 4.6, WHITE, null, 0, { opacity: 0.45 }), dot(c[0], c[1], 2.4, WHITE, null, 0, { opacity: 0.8 })); });
    if (kind === 'random') { for (let i = 0; i < 150; i++) speck(22 + r() * 176, r() * 200, 1.3 + r() * 0.8); for (let y = 12; y < 200; y += 24) speck(20, y, 1.8); }
    if (kind === 'treebud') hexes.forEach(c => {
      if (c[0] < 30 || c[0] > 130 || r() < 0.2) return;
      const [a, b] = c;
      g.push(path('M' + (a + 14) + ' ' + (b + 2) + ' L' + a + ' ' + b + ' L' + (a - 8) + ' ' + (b - 6) + ' M' + a + ' ' + b + ' L' + (a - 9) + ' ' + (b + 4) + ' M' + (a + 4) + ' ' + (b + 0.5) + ' L' + (a - 1) + ' ' + (b + 9), null, WHITE, 2));
      [[-8, -6], [-9, 4], [-1, 9]].forEach(([dx, dy]) => speck(a + dx, b + dy, 2.6));
    });
    if (kind === 'consol') {
      g.push(path(BLOB, '#b6bec7'));
      g.push(path('M172 102 C140 100 122 96 96 82 M134 98 C118 112 104 124 82 130 M112 90 C104 76 92 68 78 66 M108 118 C110 132 106 144 96 156 M96 82 C84 88 74 96 62 98', null, '#1c2229', 4.2));
    }
    if (kind === 'honeycomb') {
      g.push(path('M18 0 C44 20 62 40 72 70 C84 100 70 150 88 200 L18 200 Z', '#4a535e'));
      for (let y = 6; y < 200; y += 13) for (let col = 0; col < 4; col++) {
        const px = 26 + col * 13 + (r() - 0.5) * 5, py = y + (col % 2) * 6 + (r() - 0.5) * 4;
        if (col === 3 && r() < 0.55) continue;
        g.push(dot(px, py, 4.6 + r() * 2.2, AIR, '#cfd5dc', 2));
      }
      for (let i = 0; i < 26; i++) { const px = 66 + r() * 44, py = r() * 200; g.push(line(px, py, px + (r() - 0.5) * 22, py + (r() - 0.5) * 22, '#9aa4af', 1.4)); }
      g.push(path('M150 60 C128 58 112 66 90 56 M118 63 C108 80 100 82 86 90', null, '#cfd5dc', 8), path('M150 60 C128 58 112 66 90 56 M118 63 C108 80 100 82 86 90', null, AIR, 4.5));
    }
    if (kind === 'emphC') for (let i = 0; i < hexes.length; i++) { const c = hexes[i]; if (c[0] < 30) continue; if (r() < 0.75) g.push(dot(c[0] + (r() - 0.5) * 12, c[1] + (r() - 0.5) * 12, 6 + r() * 6, AIR)); if (r() < 0.4) g.push(dot(c[0] + (r() - 0.5) * 30, c[1] + (r() - 0.5) * 30, 3 + r() * 4, AIR)); g.push(dot(c[0], c[1], 1.4, '#aeb7c1')); }
    if (kind === 'emphP') { let y = 8; while (y < 196) { const rr = 9 + r() * 7; g.push(dot(19 + rr, y + rr * 0.6, rr, AIR, '#8b95a0', 1.1)); y += rr * 1.75; } }
    if (kind === 'cysts') for (let i = 0; i < 34; i++) g.push(dot(34 + r() * 156, 8 + r() * 184, 4 + r() * 10, AIR, '#aeb7c1', 1.2));
    if (kind === 'bronchiect') [[62, 56], [96, 104], [58, 140], [120, 160], [118, 46]].forEach(([a, b], i) => g.push(dot(a, b, 11 - (i % 2) * 1.5, AIR, '#d5dae0', 4), dot(a + 15, b - 3, 4.6, '#d5dae0')));

    /* chest wall with two ribs */
    g.push(s('rect', { x: 0, y: 0, width: 18, height: 200, fill: '#6d7782' }), line(18, 0, 18, 200, '#aab3bd', 1.2), s('ellipse', { cx: 8, cy: 52, rx: 6, ry: 15, fill: WHITE }), s('ellipse', { cx: 8, cy: 148, rx: 6, ry: 15, fill: WHITE }));
    (ARROWS[kind] || []).forEach(a => g.push(arrow(a[0], a[1], a[2])));
    return svg(200, 200, alt, ...g);
  }

  /* ---------- the drawings: each gives the picture(s) and the words for its numbers ---------- */
  const DRAW = {
    rotation() {
      const panel = (ox, shift, n) => {
        const g = [];
        for (let k = 0; k < 5; k++) g.push(s('rect', { x: ox + 50 + shift - 12, y: 20 + k * 30, width: 24, height: 24, rx: 5, fill: BONE, opacity: 0.3 }));
        g.push(path('M' + (ox + 50) + ' 20 L' + (ox + 50) + ' 170', null, '#000', 9, { opacity: 0.5 }));
        g.push(path('M' + (ox + 36) + ' 96 C' + (ox + 24) + ' 78 ' + (ox + 14) + ' 74 ' + (ox + 2) + ' 80', null, BONE, 11), path('M' + (ox + 64) + ' 96 C' + (ox + 76) + ' 78 ' + (ox + 86) + ' 74 ' + (ox + 98) + ' 80', null, BONE, 11));
        g.push(dot(ox + 36, 96, 8, WHITE), dot(ox + 64, 96, 8, WHITE), path('M' + (ox + 50 + shift) + ' 84 q6 10 0 20 q-6 -10 0 -20Z', MARK, '#000', 1));
        g.push(line(ox + 36, 122, ox + 50 + shift, 122, shift ? RED : GREEN, 2.5), line(ox + 50 + shift, 122, ox + 64, 122, shift ? RED : GREEN, 2.5), line(ox + 36, 116, ox + 36, 128, WHITE, 1.5), line(ox + 64, 116, ox + 64, 128, WHITE, 1.5), line(ox + 50 + shift, 116, ox + 50 + shift, 128, WHITE, 1.5));
        g.push(num(ox + 50, 150, n, shift ? RED : GREEN));
        return g;
      };
      return { pics: [svg(220, 170, L(['Rotation check', 'ពិនិត្យការបង្វិល', 'Contrôle de la rotation']), panel(6, 0, 1), line(110, 10, 110, 160, '#39424c', 1), panel(114, 8, 2))],
        legend: [['Straight: the spine tip is midway between the two inner ends of the collar bones.', 'ត្រង់៖ ចុងឆ្អឹងខ្នងនៅចំកណ្ដាលរវាងចុងខាងក្នុងនៃឆ្អឹងដងកាំបិតទាំងពីរ។', 'Bien centré : l\'épineuse est à égale distance des deux extrémités internes des clavicules.'],
          ['Rotated: the gaps are unequal, so the heart, the mediastinum and lung darkness can look falsely abnormal.', 'បង្វិល៖ ចន្លោះមិនស្មើគ្នា ដូច្នេះបេះដូង mediastinum និងភាពខ្មៅនៃសួត អាចមើលទៅខុសប្រក្រតីក្លែងក្លាយ។', 'Tourné : les écarts sont inégaux ; le cœur, le médiastin et la transparence des poumons peuvent sembler anormaux à tort.']] };
    },
    zones() {
      const hid = [dot(72, 52, 17), dot(168, 52, 17), dot(100, 116, 12), dot(146, 118, 12), s('ellipse', { cx: 154, cy: 166, rx: 22, ry: 20 }), s('ellipse', { cx: 72, cy: 204, rx: 30, ry: 16 }), s('ellipse', { cx: 172, cy: 210, rx: 26, ry: 14 })];
      hid.forEach(e => { e.setAttribute('fill', ORANGE); e.setAttribute('opacity', '0.3'); e.setAttribute('stroke', ORANGE); e.setAttribute('stroke-width', '1.5'); });
      return { pics: [svg(240, 240, L(['Reading order and hidden areas', 'លំដាប់អាន និងតំបន់លាក់', 'Ordre de lecture et zones cachées']), chestBase(), hid, num(120, 34, 1), num(130, 150, 2), num(100, 116, 3), num(62, 112, 4), num(72, 200, 5), num(30, 130, 6), num(168, 52, 7, ORANGE))],
        legend: [['Windpipe and main bronchi', 'បំពង់ខ្យល់ និងទងសួតធំ', 'Trachée et bronches souches'], ['Heart and mediastinum', 'បេះដូង និង mediastinum', 'Cœur et médiastin'], ['Hila', 'គល់សួត (hilum)', 'Hiles'], ['Lungs and pleura', 'សួត និងស្រោមសួត', 'Poumons et plèvre'], ['Diaphragm and what is below it', 'សន្ទះទ្រូង និងអ្វីនៅខាងក្រោម', 'Diaphragme et ce qui est dessous'], ['Bones and soft tissues', 'ឆ្អឹង និងជាលិកាទន់', 'Os et parties molles'], ['Orange: hidden areas (tops of the lungs, hila, behind the heart, below the diaphragm)', 'ពណ៌ទឹកក្រូច៖ តំបន់លាក់ (កំពូលសួត គល់សួត ក្រោយបេះដូង ក្រោមសន្ទះទ្រូង)', 'En orange : zones cachées (sommets, hiles, derrière le cœur, sous le diaphragme)']] };
    },
    silhouette() {
      const edge = (d, c) => path(d, null, c, 4.5);
      return { pics: [svg(240, 240, L(['Which border disappears', 'គែមណាបាត់', 'Quel bord disparaît']), chestBase(),
        edge('M107 116 C101 132 96 160 99 182', MARK), edge('M134 114 C154 130 176 164 180 190', BLUE), edge('M42 196 C60 174 94 170 112 184', GREEN), edge('M148 192 C166 184 188 188 201 202', RED), edge('M134 82 C146 80 150 94 144 100', ORANGE), edge('M106 50 L106 100', '#c792ea'),
        num(86, 148, 1, MARK), num(172, 142, 2, BLUE), num(64, 160, 3, GREEN), num(190, 172, 4, RED), num(162, 86, 5, ORANGE), num(90, 72, 6, '#c792ea'))],
        legend: [['Right heart border lost → right middle lobe', 'គែមបេះដូងខាងស្តាំបាត់ → ផ្លែកណ្ដាលស្តាំ', 'Bord droit du cœur effacé → lobe moyen'], ['Left heart border lost → lingula', 'គែមបេះដូងខាងឆ្វេងបាត់ → lingula', 'Bord gauche du cœur effacé → lingula'], ['Right diaphragm lost → right lower lobe', 'សន្ទះទ្រូងស្តាំបាត់ → ផ្លែក្រោមស្តាំ', 'Coupole droite effacée → lobe inférieur droit'], ['Left diaphragm lost → left lower lobe', 'សន្ទះទ្រូងឆ្វេងបាត់ → ផ្លែក្រោមឆ្វេង', 'Coupole gauche effacée → lobe inférieur gauche'], ['Aortic knob lost → left upper lobe', 'ដុំអាអូតាបាត់ → ផ្លែលើឆ្វេង', 'Bouton aortique effacé → lobe supérieur gauche'], ['Upper right mediastinal edge lost → right upper lobe', 'គែម mediastinum ខាងលើស្តាំបាត់ → ផ្លែលើស្តាំ', 'Bord supérieur droit du médiastin effacé → lobe supérieur droit']] };
    },
    patterns() {
      const lung = 'M52 8 C22 14 10 56 10 112 C34 96 62 96 88 112 L88 12 Z';
      const panel = (ox, oy, n, kids) => s('g', { transform: 'translate(' + ox + ' ' + oy + ')' }, path(lung, '#1d242d', '#4a545f', 1.2), kids, num(14, 14, n));
      const r = rnd(9);
      const net = [];
      for (let i = 0; i < 90; i++) { const a = 18 + r() * 66, b = 24 + r() * 74; net.push(line(a, b, a + (r() - 0.5) * 14, b + (r() - 0.5) * 14, '#aab4bf', 1.1)); if (i % 4 === 0) net.push(dot(a, b, 1.6, WHITE)); }
      const fluff = [[48, 60, 20], [64, 68, 16], [36, 70, 14], [56, 78, 15]].map(([a, b, c]) => dot(a, b, c, '#c6ced7', null, 0, { opacity: 0.55 }));
      return { pics: [svg(200, 244, L(['Four patterns', 'លំនាំបួន', 'Quatre aspects']),
        panel(4, 4, 1, [fluff, path('M82 56 C66 60 54 66 40 74 M62 63 C54 56 46 54 36 54 M56 66 C54 76 50 84 42 90', null, '#10151b', 3)]),
        panel(104, 4, 2, net),
        panel(4, 126, 3, [dot(46, 52, 15, '#cfd6de'), dot(64, 80, 5, '#cfd6de'), dot(30, 78, 3.5, '#cfd6de')]),
        panel(104, 126, 4, [path('M88 60 L14 100 C34 92 62 96 88 112 Z', '#aeb8c2'), line(88, 34, 20, 66, MARK, 1.6, { 'stroke-dasharray': '4 3' }), path('M58 52 L52 66 M52 66 l0 -6 M52 66 l5 -4', null, MARK, 1.6)]))],
        legend: [['Consolidation: fluffy white with air bronchograms; volume kept', 'Consolidation៖ សទន់ៗ មាន air bronchogram មាឌនៅដដែល', 'Condensation : blanc flou avec bronchogramme aérien ; volume conservé'], ['Interstitial: fine net-like lines and tiny dots', 'Interstitial៖ បន្ទាត់ដូចសំណាញ់ និងចំណុចតូចៗ', 'Interstitiel : fines lignes en réseau et petits points'], ['Nodule or mass: rounded opacity (mass if over 3 cm)', 'Nodule ឬ mass៖ ស្រអាប់មូល (mass បើលើស 3 cm)', 'Nodule ou masse : opacité arrondie (masse au-delà de 3 cm)'], ['Collapse: dense and small; fissure and diaphragm pulled towards it', 'រួមតូច (atelectasis)៖ ក្រាស់ និងតូច; fissure និងសន្ទះទ្រូងត្រូវទាញទៅរកវា', 'Atélectasie : dense et petit ; scissure et diaphragme attirés vers lui']] };
    },
    pleura() {
      return { pics: [svg(240, 240, L(['Effusion and pneumothorax', 'ទឹក និងខ្យល់ក្នុងស្រោមសួត', 'Épanchement et pneumothorax']), chestBase(),
        path('M39 128 C50 166 74 182 114 186 C96 170 60 174 38 198 Z', '#8d98a4'), path('M39 128 C50 166 74 182 114 186', null, WHITE, 1.4),
        path('M156 40 C186 56 200 104 203 150 L202 204 C192 190 178 188 168 188 C178 150 176 96 156 40 Z', AIR), path('M156 40 C176 96 178 150 168 188', null, WHITE, 1.8),
        num(70, 176, 1), num(34, 206, 2), num(158, 96, 3), num(194, 112, 4))],
        legend: [['Effusion: a white base with a curved upper edge climbing the chest wall (meniscus)', 'ទឹក៖ បាតសមានគែមខាងលើកោងឡើងតាមជញ្ជាំងទ្រូង (meniscus)', 'Épanchement : base blanche au bord supérieur incurvé montant sur la paroi (ménisque)'], ['The sharp side angle is lost', 'មុំមុតនៅចំហៀងបាត់', 'L\'angle costo-diaphragmatique est comblé'], ['Pneumothorax: a thin line, the edge of the lung', 'ខ្យល់ក្នុងស្រោមសួត៖ បន្ទាត់ស្តើង ជាគែមសួត', 'Pneumothorax : une fine ligne, le bord du poumon'], ['Beyond the line: black, with no lung vessels', 'ក្រៅបន្ទាត់៖ ខ្មៅ គ្មានសរសៃឈាមសួត', 'Au-delà de la ligne : noir, sans vaisseaux']] };
    },
    failure() {
      const r = rnd(5), extra = [];
      [[96, 100, 80, 62], [96, 100, 64, 72], [150, 102, 166, 62], [150, 102, 182, 74], [96, 100, 92, 58], [150, 102, 154, 58]].forEach(([a, b, c, d]) => extra.push(path('M' + a + ' ' + b + ' Q' + (a + c) / 2 + ' ' + (b + d) / 2 + ' ' + c + ' ' + d, null, WHITE, 3.4, { opacity: 0.75 })));
      for (let i = 0; i < 5; i++) { extra.push(line(40, 156 + i * 7, 54, 156 + i * 7 + r(), WHITE, 1.3)); extra.push(line(201, 160 + i * 7, 188, 160 + i * 7 + r(), WHITE, 1.3)); }
      [[96, 118, 22], [82, 130, 18], [148, 116, 20], [164, 128, 17]].forEach(([a, b, c]) => extra.push(dot(a, b, c, '#dfe5eb', null, 0, { opacity: 0.23 })));
      return { pics: [svg(240, 240, L(['Heart failure signs', 'សញ្ញាខ្សោយបេះដូង', 'Signes d\'insuffisance cardiaque']), chestBase({ big: true }), extra,
        line(74, 224, 196, 224, MARK, 2.2), line(74, 190, 74, 228, MARK, 1, { 'stroke-dasharray': '3 3' }), line(196, 196, 196, 228, MARK, 1, { 'stroke-dasharray': '3 3' }),
        line(34, 214, 208, 214, BLUE, 2.2), line(34, 196, 34, 218, BLUE, 1, { 'stroke-dasharray': '3 3' }), line(208, 204, 208, 218, BLUE, 1, { 'stroke-dasharray': '3 3' }),
        num(134, 226, 'a'), num(50, 214, 'b', BLUE), num(182, 58, 1), num(30, 170, 2), num(120, 132, 3))],
        legend: [['Upper lobe vessels as large as or larger than the lower ones', 'សរសៃឈាមផ្លែលើធំស្មើ ឬធំជាងផ្លែក្រោម', 'Vaisseaux des sommets aussi gros ou plus gros que ceux des bases'], ['Kerley B lines: short flat lines at the edge near the bases', 'បន្ទាត់ Kerley B៖ បន្ទាត់ខ្លីផ្ដេកនៅគែម ជិតបាតសួត', 'Lignes B de Kerley : courtes lignes horizontales en périphérie des bases'], ['Haze around the hila (bat-wing) when fluid fills the air sacs', 'ស្រអាប់ជុំវិញគល់សួត (ស្លាបប្រចៀវ) ពេលទឹកពេញថង់ខ្យល់', 'Flou périhilaire (en ailes de chauve-souris) quand les alvéoles se remplissent'], ['a ÷ b = cardiothoracic ratio (enlarged if over 0.5 on a PA film)', 'a ÷ b = សមាមាត្របេះដូង-ទ្រូង (ធំ បើលើស 0.5 លើរូប PA)', 'a ÷ b = index cardiothoracique (augmenté au-delà de 0,5 en PA)']], order: [1, 2, 3, 'a ÷ b'] };
    },
    calcium() {
      const at = (i) => [40 + (i % 3) * 70, 40 + Math.floor(i / 3) * 76];
      const g = [];
      for (let i = 0; i < 6; i++) { const [a, b] = at(i); g.push(s('rect', { x: a - 32, y: b - 34, width: 64, height: 68, rx: 8, fill: '#141a21', stroke: i < 4 ? GREEN : RED, 'stroke-width': 1.5 })); }
      let [a, b] = at(0); g.push(dot(a, b, 17, WHITE));
      [a, b] = at(1); g.push(dot(a, b, 18, SOFT), dot(a, b, 7, WHITE));
      [a, b] = at(2); g.push(dot(a, b, 19, SOFT), dot(a, b, 14, null, WHITE, 3), dot(a, b, 7, null, WHITE, 3));
      [a, b] = at(3); g.push(dot(a, b, 19, SOFT), [[-7, -5, 5], [5, -8, 4], [7, 5, 6], [-5, 8, 4], [0, 0, 3.5]].map(([dx, dy, rr]) => dot(a + dx, b + dy, rr, WHITE)));
      [a, b] = at(4); g.push(dot(a, b, 19, SOFT), dot(a + 9, b - 8, 5, WHITE));
      [a, b] = at(5); for (let k = 0; k < 18; k++) { const t = k / 18 * 6.283, len = 24 + (k % 3) * 3; g.push(line(a + Math.cos(t) * 13, b + Math.sin(t) * 13, a + Math.cos(t) * len, b + Math.sin(t) * len, SOFT, 1.6)); } g.push(dot(a, b, 15, SOFT));
      for (let i = 0; i < 6; i++) { const [cx, cy] = at(i); g.push(num(cx - 24, cy - 25, i + 1, i < 4 ? GREEN : RED)); }
      return { pics: [svg(220, 152, L(['Calcium in nodules', 'កាល់ស្យូមក្នុង nodule', 'Calcifications des nodules']), g)],
        legend: [['All white: usually benign', 'សទាំងមូល៖ ភាគច្រើនស្លូត', 'Entièrement calcifié : en général bénin'], ['Central: usually benign', 'កណ្ដាល៖ ភាគច្រើនស្លូត', 'Central : en général bénin'], ['Layered rings: usually benign (old infection)', 'ជារង្វង់ជាន់ៗ៖ ភាគច្រើនស្លូត (ការឆ្លងចាស់)', 'En couches : en général bénin (infection ancienne)'], ['Popcorn: typical of a hamartoma', 'ដូចពោតលីង៖ លក្ខណៈ hamartoma', 'En pop-corn : typique d\'un hamartome'], ['Off-centre: not reassuring', 'ឆ្ងាយពីកណ្ដាល៖ មិនអាចសន្និដ្ឋានថាស្លូត', 'Excentré : non rassurant'], ['Spiky (spiculated) edge: suspect cancer', 'គែមមានបន្លា (spiculated)៖ សង្ស័យមហារីក', 'Bords spiculés : suspect de cancer']] };
    },
    mediastinum() {
      return { pics: [svg(240, 230, L(['Side view of the mediastinum', 'mediastinum មើលពីចំហៀង', 'Médiastin de profil']),
        path('M62 10 C40 40 26 90 28 150 C30 190 40 215 50 225 L206 225 C218 180 222 80 190 10 Z', '#39424c'),
        path('M70 30 C50 60 42 110 46 180 C90 160 140 166 186 200 C196 150 196 80 172 28 C140 14 100 14 70 30 Z', LUNG),
        path('M76 40 C58 70 50 120 52 172 C66 166 76 164 86 164 C78 130 84 80 112 40 Z', ORANGE, null, 0, { opacity: 0.55 }),
        path('M112 40 C84 80 78 130 86 164 C112 164 134 172 152 180 C158 130 150 80 142 34 C132 32 122 34 112 40 Z', BLUE, null, 0, { opacity: 0.45 }),
        path('M142 34 C150 80 158 130 152 180 C164 188 176 194 184 198 C194 150 194 80 172 32 Z', GREEN, null, 0, { opacity: 0.45 }),
        path('M62 40 C46 80 40 130 44 176', null, BONE, 7), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => s('rect', { x: 180 + Math.sin(k / 9 * 3.14) * 6, y: 28 + k * 17.5, width: 17, height: 14, rx: 4, fill: BONE })),
        path('M118 12 L122 76 L132 96', null, AIR, 7), path('M88 112 C70 124 70 160 96 166 C126 170 148 156 140 130 C132 110 108 102 88 112 Z', SOFT),
        path('M28 225 C40 190 50 172 90 162 C140 160 180 190 210 225 Z', '#66707c'),
        num(68, 98, 1, ORANGE), num(130, 76, 2, BLUE), num(172, 100, 3, GREEN))],
        legend: [['Front (prevascular): thymoma, germ-cell tumour, thyroid, lymphoma (the "4 T\'s")', 'ខាងមុខ៖ thymoma, germ-cell tumour, ក្រពេញទីរ៉ូអ៊ីត, lymphoma ("4 T")', 'Antérieur : thymome, tumeur germinale, thyroïde, lymphome (les « 4 T »)'], ['Middle: lymph nodes, cysts, airway and vessels', 'កណ្ដាល៖ កូនកណ្ដុរ ថង់ទឹក ផ្លូវដង្ហើម និងសរសៃឈាម', 'Moyen : ganglions, kystes, voies aériennes et vaisseaux'], ['Back (paravertebral): mostly nerve tumours; also spine disease', 'ខាងក្រោយ៖ ភាគច្រើនដុំសរសៃប្រសាទ ហើយក៏មានជំងឺឆ្អឹងខ្នង', 'Postérieur (paravertébral) : surtout tumeurs nerveuses ; aussi atteintes vertébrales']] };
    },
    hu() {
      const X = v => 14 + (v + 1000) / 2000 * 292;
      const grad = s('linearGradient', { id: 'lsgrad' }, s('stop', { offset: '0', 'stop-color': '#000' }), s('stop', { offset: '1', 'stop-color': '#fff' }));
      const g = [s('defs', {}, grad), s('rect', { x: 14, y: 46, width: 292, height: 18, fill: 'url(#lsgrad)', stroke: SOFT, 'stroke-width': 1 })];
      [[-1000, 1, 14], [-800, 2, 30], [-100, 3, 14], [0, 4, 30], [45, 5, 14], [700, 6, 30]].forEach(([v, n, y]) => { g.push(line(X(v), y + 8, X(v), 46, SOFT, 1), num(X(v), y, n)); });
      ['-1000', '0', '+1000'].forEach((t, i) => g.push(text(14 + i * 146, 76, t, SOFT, 10, i === 0 ? 'start' : i === 2 ? 'end' : 'middle')));
      [[-1350, 150, 'L', BLUE, 94], [-160, 240, 'S', GREEN, 112], [-500, 1300, 'B', ORANGE, 130]].forEach(([lo, hi, k, c, y]) => { const a = Math.max(14, X(lo)), b = Math.min(306, X(hi)); g.push(line(a, y, b, y, c, 6), num(a + 4, y, k, c)); });
      return { pics: [svg(320, 142, L(['Hounsfield scale and windows', 'មាត្រដ្ឋាន Hounsfield និង window', 'Échelle de Hounsfield et fenêtres']), g)],
        legend: [['Air −1000', 'ខ្យល់ −1000', 'Air −1000'], ['Lung about −800', 'សួត ប្រហែល −800', 'Poumon environ −800'], ['Fat about −100', 'ខ្លាញ់ ប្រហែល −100', 'Graisse environ −100'], ['Water 0', 'ទឹក 0', 'Eau 0'], ['Soft tissue and blood about +30 to +60', 'ជាលិកាទន់ និងឈាម ប្រហែល +30 ដល់ +60', 'Tissus mous et sang environ +30 à +60'], ['Bone several hundred and up', 'ឆ្អឹង ច្រើនរយឡើងទៅ', 'Os : plusieurs centaines et plus'], ['L: lung window (level −600, width 1500)', 'L៖ lung window (level −600, width 1500)', 'L : fenêtre pulmonaire (niveau −600, largeur 1500)'], ['S: soft-tissue window (level 40, width 400)', 'S៖ soft-tissue window (level 40, width 400)', 'S : fenêtre médiastinale (niveau 40, largeur 400)'], ['B: bone window (level 400, width 1800)', 'B៖ bone window (level 400, width 1800)', 'B : fenêtre osseuse (niveau 400, largeur 1800)']], order: [1, 2, 3, 4, 5, 6, 'L', 'S', 'B'] };
    },
    lobule() {
      const P = [[120, 18], [206, 66], [210, 164], [128, 216], [34, 168], [28, 70]];
      const d = 'M' + P.map(p => p.join(' ')).join(' L') + ' Z';
      const g = [path(d, '#1f262e'), path(d, null, '#cfd6de', 5),
        path('M120 18 L206 66 L210 164', null, RED, 2.4), path('M34 168 L28 70 L120 18', null, RED, 2.4),
        path('M128 216 L34 168', null, GREEN, 3, { 'stroke-dasharray': '2 7' }), path('M210 164 L128 216', null, GREEN, 3, { 'stroke-dasharray': '2 7' }),
        path('M230 118 C180 118 150 116 122 116 M160 117 C140 100 120 84 94 76 M140 116 C120 136 104 152 80 160 M122 116 C104 112 86 112 64 116', null, BLUE, 7),
        path('M230 136 C186 136 156 134 128 132 M160 135 C142 152 128 172 122 188 M150 134 C146 104 144 84 136 62', null, '#d9c2a0', 9),
        path('M230 136 C186 136 156 134 128 132 M160 135 C142 152 128 172 122 188 M150 134 C146 104 144 84 136 62', null, AIR, 4),
        num(150, 156, 1), num(82, 94, 2, BLUE), num(28, 118, 3), num(206, 112, 4, RED), num(80, 192, 5, GREEN)];
      return { pics: [svg(240, 232, L(['Secondary pulmonary lobule', 'Secondary pulmonary lobule', 'Lobule pulmonaire secondaire']), g)],
        legend: [['Small airway (bronchiole) in the middle', 'ទងខ្យល់តូច (bronchiole) នៅកណ្ដាល', 'Bronchiole au centre'], ['Small artery beside it', 'សរសៃអាកទែរតូចក្បែរវា', 'Petite artère à côté'], ['Septum: the thin wall around the lobule', 'ស្នាមខណ្ឌ (septum)៖ ជញ្ជាំងស្តើងជុំវិញ lobule', 'Septum : la fine cloison autour du lobule'], ['Veins run in the septa', 'សរសៃវ៉ែនរត់ក្នុង septa', 'Les veines cheminent dans les septa'], ['Lymphatics: in the septa, under the pleura and along the central bundle', 'ទឹករងៃ៖ ក្នុង septa ក្រោមស្រោមសួត និងតាមបាច់កណ្ដាល', 'Lymphatiques : dans les septa, sous la plèvre et le long de l\'axe central']] };
    }
  };

  /* one drawing with its numbered words; patches get a caption under each square */
  function drawing(spec) {
    if (spec.patch) {
      return h('div', { class: 'ls-patches' }, spec.patch.map(([k, name]) => h('figure', { class: 'ls-fig' }, patch(k, L(name)), h('figcaption', {}, L(name)))));
    }
    const d = DRAW[spec.d]();
    const marks = d.order || d.legend.map((_, i) => i + 1);
    return h('figure', { class: 'ls-fig' }, d.pics, h('figcaption', {}, h('ul', { class: 'ls-legend' }, d.legend.map((t, i) => h('li', {}, h('b', {}, String(marks[i])), h('span', {}, L(t)))))));
  }

  /* a simulated CT that can be scrolled through, from the app's own chest model (chestct.js) */
  const WINDOWS = { lung: [-600, 1500], soft: [40, 400] };
  function stack([scen, win, start, caption]) {
    const M = window.CHESTMODEL;
    if (!M) return null;
    const NW = 468, NH = 330, TOP = 0.98, BOTTOM = -0.70;
    const cv = h('canvas', { width: NW, height: NH, class: 'ra-stack', tabindex: 0, role: 'img', 'aria-label': L(caption) });
    const range = h('input', { type: 'range', min: '0', max: '60', step: '1', value: String(Math.round((TOP - start) / (TOP - BOTTOM) * 60)), 'aria-label': x('slice') });
    const count = h('span', { class: 'ra-cap' });
    let waiting = 0;
    function draw() {
      waiting = 0;
      if (!cv.isConnected) return;
      const g = cv.getContext('2d'), S = M.SC[scen], V = M.ensureVol(S.vol), i = +range.value, y = TOP + (BOTTOM - TOP) * i / 60;
      const hu = new Float32Array(NW * NH), img = g.createImageData(NW, NH), [level, width] = WINDOWS[win];
      for (let py = 0; py < NH; py++) {
        const z = 0.90 - (py + 0.5) * 1.8 / NH;
        for (let px = 0; px < NW; px++) {
          let n = (Math.imul(px, 73856093) ^ Math.imul(py, 19349663) ^ Math.imul(i, 83492791)) >>> 0;
          n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0;
          hu[py * NW + px] = M.huAt(-1.28 + (px + 0.5) * 2.56 / NW, y, z, S, n / 4294967296, V);
        }
      }
      for (let p = 0; p < NW * NH; p++) {
        /* a light blur, as a real scanner has */
        const v = (4 * hu[p] + hu[p - 1 >= 0 ? p - 1 : p] + hu[p + 1 < NW * NH ? p + 1 : p] + hu[p - NW >= 0 ? p - NW : p] + hu[p + NW < NW * NH ? p + NW : p]) / 8;
        const c = Math.max(0, Math.min(255, (v - (level - width / 2)) * 255 / width));
        img.data[p * 4] = img.data[p * 4 + 1] = img.data[p * 4 + 2] = c; img.data[p * 4 + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      g.fillStyle = '#ffd166'; g.font = 'bold 20px system-ui, sans-serif'; g.textBaseline = 'middle';
      g.fillText('R', 8, NH / 2); g.fillText('L', NW - 22, NH / 2);
      count.textContent = x('slice') + ' ' + (i + 1) + ' / 61';
    }
    const later = () => { if (!waiting) waiting = setTimeout(draw, 20); };
    const step = d => { range.value = String(Math.max(0, Math.min(60, +range.value + d))); later(); };
    range.addEventListener('input', later);
    cv.addEventListener('wheel', e => { e.preventDefault(); step(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    cv.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); step(1); } if (e.key === 'ArrowUp') { e.preventDefault(); step(-1); } });
    waiting = setTimeout(draw, 60);
    return h('figure', { class: 'ls-fig' }, cv, range, h('figcaption', { class: 'ra-cap' }, count, ' · ' + x('sim')));
  }

  /* ---------- pictures from The Radiology Assistant (data-ra.js), always shown with their credit ---------- */
  const sourceOf = file => window.RA_PICS.src[file.slice(0, file.indexOf('-'))];
  /* some of their pictures are a set to scroll through: the first picture, then the rest */
  const framesOf = file => [file, ...((window.RA_PICS.stacks || {})[file] || [])];
  let closeViewer = null;
  /* one picture full screen, with its credit, and the other pictures of the lesson one step away */
  function viewer(list, at) {
    if (closeViewer) closeViewer();
    /* fill the screen (their pictures are small, so up to 2.5 times); a tap doubles it */
    let frames = [], k = 0, turned = 0;
    const fit = () => { const p = list[at]; return Math.round(p.width * Math.min(window.innerWidth * 0.94 / p.width, window.innerHeight * (frames.length > 1 ? 0.64 : 0.74) / p.height, 2.5)); };
    const img = h('img', { onclick: e => { e.stopPropagation(); img.style.width = fit() * (img.classList.toggle('full') ? 2 : 1) + 'px'; } });
    const cap = h('p', { class: 'muted small', 'data-notr': true });
    const range = h('input', { type: 'range', min: 1, step: 1, 'aria-label': x('frames') });
    const count = h('span', { 'data-notr': true });
    const bar = h('div', { class: 'ls-frames', onclick: e => e.stopPropagation() }, range, count, h('p', { class: 'small' }, x('frames')));
    const show = n => {
      k = Math.max(0, Math.min(frames.length - 1, n));
      img.src = 'ra/' + frames[k];
      range.value = String(k + 1); count.textContent = (k + 1) + ' / ' + frames.length;
    };
    range.addEventListener('input', () => show(+range.value - 1));
    /* the wheel goes through a set; when the picture is doubled it moves around it instead */
    img.addEventListener('wheel', e => {
      if (frames.length < 2 || img.classList.contains('full')) return;
      e.preventDefault();
      turned += e.deltaY;
      if (Math.abs(turned) >= 40) { show(k + Math.sign(turned)); turned = 0; }
    }, { passive: false });
    const paint = () => {
      const p = list[at];
      frames = framesOf(p.file); turned = 0;
      bar.hidden = frames.length < 2; range.max = String(frames.length);
      frames.slice(1).forEach(file => { new Image().src = 'ra/' + file; });
      img.classList.remove('full');
      img.style.width = fit() + 'px';
      img.alt = p.title;
      show(0);
      cap.textContent = p.title + ' · ' + (at + 1) + ' / ' + list.length + ' · © ' + sourceOf(p.file).by + ' · The Radiology Assistant';
    };
    const step = d => { at = (at + d + list.length) % list.length; paint(); };
    const onKey = e => {
      if (e.key === 'Escape') close();
      else if (e.target === range) return;
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
      else if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && frames.length > 1) { e.preventDefault(); show(k + (e.key === 'ArrowDown' ? 1 : -1)); }
    };
    const close = () => { box.remove(); document.removeEventListener('keydown', onKey); closeViewer = null; };
    const button = (label, name, act) => h('button', { type: 'button', class: 'btn', 'aria-label': name, onclick: e => { e.stopPropagation(); act(); } }, label);
    const shut = button(x('close'), x('close'), close);
    const box = h('div', { class: 'lightbox ls-view', role: 'dialog', 'aria-modal': 'true', 'aria-label': x('theirs'), onclick: close },
      img, bar, cap, h('div', { class: 'row ls-viewbar' }, button('←', x('prev'), () => step(-1)), shut, button('→', x('next'), () => step(1))));
    document.addEventListener('keydown', onKey);
    document.body.append(box);
    closeViewer = close;
    paint();
    shut.focus();
  }

  /* each topic: its pictures on the left, our own words in a white box on the right */
  function gallery(id) {
    const groups = window.RA_PICS && window.RA_PICS.lessons[id];
    if (!groups || !groups.length) return null;
    const list = [];
    return h('div', { id: 'ls-ra' },
      h('h3', { class: 'ra-h' }, x('theirs')), h('p', { class: 'ra-byline' }, x('theirsNote')),
      groups.map(group => {
        const title = L(group.t);
        const sources = [...new Set(group.pics.map(p => sourceOf(p[0])))];
        const thumbs = group.pics.map(([file, width, height], n) => {
          const i = list.push({ file, title, width, height }) - 1;
          const many = framesOf(file).length;
          return h('button', { type: 'button', class: 'figure-pic', 'aria-label': title + ' ' + (n + 1), onclick: () => viewer(list, i) },
            h('img', { src: 'ra/' + file, alt: title + ' ' + (n + 1), width, height, loading: 'lazy', onerror: e => { const b = e.target.closest('button'); if (b) b.remove(); } }),
            many > 1 ? h('span', { class: 'ls-badge', 'data-notr': true }, '▤ ' + many) : null);
        });
        return h('section', { class: 'ra-row ls-gal' },
          h('figure', { class: 'ls-fig' }, h('div', { class: 'ls-grid' + (thumbs.length === 1 ? ' one' : '') }, thumbs),
            h('figcaption', { 'data-notr': true }, '© ' + [...new Set(sources.map(q => q.by))].join('; ') + ' · The Radiology Assistant')),
          h('div', { class: 'ra-box' }, h('h3', {}, title), h('p', {}, L(group.d)), h('p', { class: 'ra-small' }, x('tap')), group.pics.some(p => framesOf(p[0]).length > 1) ? h('p', { class: 'ra-small' }, x('stackTip')) : null,
            sources.map(q => h('p', { class: 'ra-small' }, x('theirArticle') + ': ', h('a', { href: RA + q.path, target: '_blank', rel: 'noopener', 'data-notr': true }, q.title + ' ↗')))));
      }));
  }

  /* ---------- the chest articles on The Radiology Assistant: titles and links only ---------- */
  const ARTICLES = [
    ['Chest X-Ray', [['Basic Interpretation', 'chest-x-ray/basic-interpretation'], ['Heart Failure', 'chest-x-ray/heart-failure'], ['Lung disease', 'chest-x-ray/lung-disease']]],
    ['HRCT', [['Basic Interpretation', 'hrct/basic-interpretation'], ['Common diagnoses', 'hrct/common-diseases'], ['Patterns of pulmonary fibrosis in ILD', 'hrct/fibrosis-of-the-lung-on-hrct-imaging']]],
    ['Lung anatomy', [['Lung Segments and Bronchi', 'lung-anatomy/lung-segments']]],
    ['Airways', [['Large airway disease', 'airways/large-airway-disease']]],
    ['Pulmonary nodules', [['Fleischner 2017 guideline', 'plumonary-nodules/fleischner-2017-guideline'], ['BTS guideline', 'plumonary-nodules/bts-guideline'], ['Solitary pulmonary nodule: benign versus malignant', 'solitary-pulmonary-nodule/benign-versus-malignant']]],
    ['Lung cancer', [['TNM classification 9th edition', 'lung-cancer/tnm-classification-8th-edition-1'], ['Lung adenocarcinoma', 'lung-cancer/Lung-Adenocarcinoma'], ['Cystic lung cancer', 'lung-cancer/cystic-lung-cancer']]],
    ['Mediastinum and thymus', [['Mediastinal lymph node map', 'mediastinum/mediastinum-lymph-node-map'], ['Mediastinal masses', 'mediastinum/masses-differential-diagnosis'], ['Thymic masses and mimics', 'thymus/thymus']]],
    ['Infection', [['Imaging findings in TB', 'tb/tuberculosis'], ['COVID-19 imaging findings', 'covid-19/covid19-imaging-findings'], ['COVID-19 differential diagnosis', 'covid-19/covid-19-differential-diagnosis'], ['COVID-19 CO-RADS', 'covid-19/corads-classification']]],
    ['Other', [['Cystic lung disease', 'cystic-lung-disease/analysis-of-cystic-lung-disease-1-1-1'], ['Cardiovascular pearls on chest CT', 'pearls/cardiovascular-pearls-on-chest-ct-2'], ['Esophagus I', 'esophagus/esophagus-i-anatomy-rings-inflammation'], ['Esophagus II', 'esophagus/esophagus-ii-strictures-acute-syndromes-neoplasms-and-vascular-impressions']]]
  ];

  /* ---------- the page: an article with contents, then pictures on the left and text in white boxes on the right ---------- */
  views.lessons = (main) => {
    const data = window.LESSONS;
    const arg = location.hash.replace(/^#\/?/, '').split('/')[1];
    let tab = arg === 'originals' ? 'all' : data.ct.some(l => l.id === arg) ? 'ct' : 'xr';
    let at = tab === 'all' ? 0 : Math.max(0, data[tab].findIndex(l => l.id === arg));
    const done = store.db.lessons || (store.db.lessons = {});
    const tabBar = h('div', { class: 'lus-bar' }), body = h('article', { class: 'ra' });
    const row = (left, right, id) => h('section', { class: 'ra-row', id }, h('div', {}, left), right ? h('div', { class: 'ra-box' }, right) : null);

    function show(jump) {
      tabBar.textContent = ''; body.textContent = '';
      tabBar.append(...[['xr', x('xr')], ['ct', x('ct')], ['all', x('all')]].map(([k, name]) => h('button', { type: 'button', class: 'chip' + (tab === k ? ' on' : ''), 'aria-pressed': tab === k ? 'true' : 'false', onclick: () => { tab = k; at = 0; show(); } }, name)));
      const l = tab === 'all' ? null : data[tab][at];
      try { history.replaceState(null, '', '#/lessons/' + (l ? l.id : 'originals')); } catch (e) { /* ok */ }

      if (!l) {
        body.append(h('h2', { class: 'ra-title' }, x('allTitle')), h('p', { class: 'ra-byline' }, x('allNote')),
          h('div', { class: 'ra-index' }, ARTICLES.map(([group, items]) => h('div', { 'data-notr': true }, h('h3', {}, group), items.map(([name, path]) => h('a', { href: RA + '/chest/' + path, target: '_blank', rel: 'noopener' }, name + ' ↗'))))));
        return;
      }

      const reals = l.pics.filter(p => p.real && window.RealPics).map(p => ({ fig: window.RealPics.figure(p.real), pic: window.RealPics.PICS.find(q => q.src === p.real) })).filter(r => r.fig && r.pic);
      const stacks = (l.stacks || []).map(st => ({ fig: stack(st), caption: st[3] })).filter(st => st.fig);
      const theirs = gallery(l.id);
      const parts = [['ls-look', x('look')]];
      if (theirs) parts.push(['ls-ra', x('theirs')]);
      if (reals.length) parts.push(['ls-reals', x('reals')]);
      if (stacks.length) parts.push(['ls-scroll', x('scroll')]);
      if (l.table) parts.push(['ls-table', x('table')]);
      parts.push(['ls-keep', x('keep')], ['ls-ask', x('ask')]);
      const go = id => { const el = body.querySelector('#' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

      const answer = h('p', { role: 'status' });
      const opts = l.q.opts.map((o, i) => h('button', { type: 'button', class: 'btn', onclick: e => {
        const ok = i === l.q.right;
        opts.forEach(b => b.classList.remove('ls-right', 'ls-wrong'));
        e.currentTarget.classList.add(ok ? 'ls-right' : 'ls-wrong');
        answer.textContent = ''; answer.append(h('b', { class: ok ? 'lus-ok' : 'lus-no' }, (ok ? '✓ ' + x('yes') : '✗ ' + x('no')) + '. '), ok ? L(l.q.why) : '');
        try { sound.play(ok ? 'good' : 'bad'); } catch (err) { /* no sound */ }
        if (ok) { done[l.id] = 1; store.save(); const c = body.querySelector('.ra-toc .on'); if (c) c.textContent = '✓ ' + L(l.t); }
      } }, L(o)));

      body.append(
        h('h2', { class: 'ra-title' }, L(l.t)),
        h('p', { class: 'ra-byline' }, 'Dr.Share Chest Atlas · ' + x(tab) + ' · ' + x('draft')),
        h('div', { class: 'ra-row' },
          h('nav', { class: 'ra-toc', 'aria-label': x('contents') }, data[tab].map((q, i) => [
            h('button', { type: 'button', class: i === at ? 'on' : '', 'aria-current': i === at ? 'true' : 'false', onclick: () => { at = i; show(); } }, (done[q.id] ? '✓ ' : '') + L(q.t)),
            i === at ? parts.map(([id, name]) => h('button', { type: 'button', class: 'sub', onclick: () => go(id) }, name)) : null])),
          h('div', { class: 'ra-box' }, h('p', {}, L(l.intro)))),
        row(l.pics.filter(p => !p.real).map(drawing), [h('h3', {}, x('look')), h('ul', { class: 'ls-points' }, l.points.map(p => h('li', {}, L(p))))], 'ls-look'),
        theirs,
        reals.length ? h('div', { id: 'ls-reals' }, reals.map(r => row(r.fig, h('p', {}, L(r.pic.text))))) : null,
        stacks.length ? h('div', { id: 'ls-scroll' }, stacks.map(st => row(st.fig, [h('h3', {}, x('scroll')), h('p', {}, L(st.caption)), h('p', { class: 'ra-small' }, x('scrollHow'))]))) : null,
        l.table ? h('section', { class: 'ra-box ls-tablewrap', id: 'ls-table' }, h('table', { class: 'ls-table' },
          h('thead', {}, h('tr', {}, l.table.head.map(c => h('th', {}, L(c))))),
          h('tbody', {}, l.table.rows.map(r => h('tr', {}, r.map(c => h('td', {}, L(c)))))))) : null,
        h('section', { class: 'ra-box ls-key', id: 'ls-keep' }, h('b', {}, x('keep') + ': '), L(l.remember)),
        h('section', { class: 'ra-box ls-q', id: 'ls-ask' }, h('h3', {}, x('ask')), h('p', {}, L(l.q.ask)), opts, answer),
        h('div', { class: 'row ra-links' },
          l.go ? h('a', { class: 'btn primary', href: l.go[0] }, L(l.go[1])) : null,
          h('a', { class: 'btn', href: RA + l.more, target: '_blank', rel: 'noopener' }, x('more') + ' ↗')),
        h('div', { class: 'row between ra-links' },
          h('button', { type: 'button', class: 'btn', disabled: at === 0, onclick: () => { at--; show(true); } }, '← ' + x('prev')),
          h('button', { type: 'button', class: 'btn', disabled: at === data[tab].length - 1, onclick: () => { at++; show(true); } }, x('next') + ' →')),
        h('p', { class: 'ra-small' }, x('note')));
      if (jump) try { body.scrollIntoView({ block: 'start' }); } catch (e) { /* ok */ }
    }

    main.append(h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('span', { class: 'tag draft' }, x('draft'))), tabBar, body);
    show();
    return () => { if (closeViewer) closeViewer(); };
  };
})();
