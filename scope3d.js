/* Bronchoscope machine 3D: a flexible video bronchoscope (handle, lever, suction valve, working-channel port, insertion tube, bending section, tip)
   and its tower (video processor, light source, monitor, suction pump), drawn by chest3d.js as a turnable shaded 3D scene.
   A teaching drawing of a typical machine, made by this app; real models differ. Tap a numbered dot or a name to see what the part does. */
(function () {
  const { h, views, L } = UI;
  const TAU = Math.PI * 2;

  /* ---------- words: [English, Khmer, French] (Khmer and French are drafts for review) ---------- */
  const TXT = {
    title: ['Bronchoscope machine 3D', 'ម៉ាស៊ីនឆ្លុះទងសួត 3D', 'Bronchoscope et tour 3D'],
    sub: ['Turn the bronchoscope and its tower. Tap a numbered dot to see what each part does.', 'បង្វិលកែវឆ្លុះទងសួត និងកំពូលម៉ាស៊ីនរបស់វា។ ចុចលើចំណុចលេខ ដើម្បីមើលថាផ្នែកនីមួយៗធ្វើអ្វី។', 'Faites tourner le bronchoscope et sa tour. Touchez un point numéroté pour voir le rôle de chaque pièce.'],
    draft: ['Teaching drawing · draft for review', 'គំនូរបង្រៀន · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Dessin pédagogique · brouillon à relire'],
    hint: ['Drag to turn it. Scroll or use the buttons to zoom. Tap a numbered dot or a name in the list.', 'អូសដើម្បីបង្វិល។ រមូរ ឬប្រើប៊ូតុងដើម្បីពង្រីក។ ចុចចំណុចលេខ ឬឈ្មោះក្នុងបញ្ជី។', 'Faites glisser pour tourner. Molette ou boutons pour zoomer. Touchez un point numéroté ou un nom de la liste.'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right side', 'ខាងស្តាំ', 'Côté droit'], left: ['Left side', 'ខាងឆ្វេង', 'Côté gauche'], auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'],
    zoom: ['Zoom to', 'ពង្រីកទៅ', 'Zoom sur'],
    zWhole: ['Whole machine', 'ម៉ាស៊ីនទាំងមូល', 'Machine entière'], zHandle: ['Handle', 'ដងកាន់', 'Poignée'], zTip: ['Tip', 'ចុង', 'Extrémité'], zTower: ['Tower', 'កំពូលម៉ាស៊ីន', 'Tour'],
    parts: ['Parts', 'ផ្នែក', 'Pièces'], does: ['What it does', 'វាធ្វើអ្វី', 'Son rôle'], pick: ['Tap a part to read about it.', 'ចុចលើផ្នែកមួយដើម្បីអាន។', 'Touchez une pièce pour la lire.'],
    note: ['This is a simple drawing of a typical flexible video bronchoscope and tower, made by this app. Real models look different and their numbers differ: the figures here are typical ones, so check the manual of your own scope. It is not a copy of any maker\'s picture.',
      'នេះជាគំនូរសាមញ្ញនៃកែវឆ្លុះទងសួតបត់បែនបានប្រភេទវីដេអូធម្មតា និងកំពូលម៉ាស៊ីន ដែលគូរដោយកម្មវិធីនេះ។ ម៉ាស៊ីនពិតមានរូបរាងខុសគ្នា ហើយលេខក៏ខុសដែរ៖ តួលេខនៅទីនេះជាតួលេខធម្មតា សូមពិនិត្យសៀវភៅណែនាំនៃកែវឆ្លុះរបស់អ្នក។ វាមិនមែនជាការចម្លងរូបរបស់ក្រុមហ៊ុនណាមួយទេ។',
      'Ceci est un dessin simple d\'un bronchoscope vidéo souple typique et de sa tour, réalisé par cette application. Les modèles réels diffèrent et leurs valeurs aussi : les chiffres ici sont des valeurs typiques, vérifiez la notice de votre propre endoscope. Ce n\'est pas une copie d\'une image d\'un fabricant.'],
    nowebgl: ['This page needs 3D (WebGL), which this browser does not give. Try another browser.', 'ទំព័រនេះត្រូវការ 3D (WebGL) ដែលកម្មវិធីរុករកនេះមិនមាន។ សូមសាកល្បងកម្មវិធីរុករកផ្សេង។', 'Cette page nécessite la 3D (WebGL), que ce navigateur ne propose pas. Essayez un autre navigateur.']
  };
  const x = k => L(TXT[k]);

  /* the parts: name, what it does, [anchor point, zoom preset] */
  const PARTS = [
    { n: ['Control handle', 'ដងកាន់បញ្ជា', 'Poignée de commande'], d: ['The part you hold. It carries the lever, the suction valve and the working-channel port. Hold it in your left hand, so the right hand is free to feed the tube.', 'ផ្នែកដែលអ្នកកាន់។ វាមានដងរំកិល វ៉ាល់បូម និងច្រកបំពង់ការងារ។ កាន់វាដោយដៃឆ្វេង ដើម្បីឱ្យដៃស្តាំទំនេរសម្រាប់ដាក់បំពង់ចូល។', 'La partie que l\'on tient. Elle porte le levier, la valve d\'aspiration et l\'orifice du canal opérateur. Tenez-la de la main gauche : la main droite est libre pour avancer le tube.'], z: 'handle' },
    { n: ['Angulation lever', 'ដងបត់ចុង', 'Levier d\'angulation'], d: ['Moved with the thumb. It bends the tip up or down in one plane. To look to the side you also turn the whole scope with your wrist.', 'រំកិលដោយមេដៃ។ វាបត់ចុងឡើងលើ ឬចុះក្រោមក្នុងប្លង់មួយ។ ដើម្បីមើលទៅចំហៀង អ្នកក៏បង្វិលកែវឆ្លុះទាំងមូលដោយកដៃ។', 'Se manie avec le pouce. Il fléchit l\'extrémité vers le haut ou le bas dans un seul plan. Pour regarder sur le côté, on tourne aussi tout l\'endoscope avec le poignet.'], z: 'handle' },
    { n: ['Suction valve', 'វ៉ាល់បូម', 'Valve d\'aspiration'], d: ['A push button. Press it to suck out secretions or blood through the working channel; let go to stop. The suction tube from the canister is joined here.', 'ប៊ូតុងចុច។ ចុចដើម្បីបូមទឹកស្លេស ឬឈាមតាមបំពង់ការងារ ហើយលែងដើម្បីឈប់។ បំពង់បូមពីដបប្រមូលភ្ជាប់នៅទីនេះ។', 'Un bouton-poussoir. Appuyez pour aspirer les sécrétions ou le sang par le canal opérateur ; relâchez pour arrêter. Le tuyau d\'aspiration du bocal se branche ici.'], z: 'handle' },
    { n: ['Working-channel port', 'ច្រកបំពង់ការងារ', 'Orifice du canal opérateur'], d: ['The opening where forceps, brushes, needles and a syringe of local anaesthetic go in. Its rubber valve stops air and suction from leaking out.', 'ច្រកសម្រាប់ដាក់ដង្កៀប ច្រាស ម្ជុល និងសឺរាំងថ្នាំស្ពឹកចូល។ វ៉ាល់កៅស៊ូរបស់វាការពារមិនឱ្យខ្យល់ និងកម្លាំងបូមលេចចេញ។', 'L\'ouverture par laquelle entrent pinces, brosses, aiguilles et seringue d\'anesthésique local. Sa valve en caoutchouc empêche l\'air et l\'aspiration de fuir.'], z: 'handle' },
    { n: ['Insertion tube', 'បំពង់ដាក់ចូល', 'Tube d\'insertion'], d: ['The long flexible tube that goes in through the nose or mouth. Inside run the light fibres, the picture cable, the wires that bend the tip and the working channel. A typical adult scope is about 5 to 6 mm wide and about 55 to 60 cm long.', 'បំពង់វែងបត់បែនបានដែលចូលតាមច្រមុះ ឬមាត់។ នៅខាងក្នុងមានខ្សែភ្លើង ខ្សែរូបភាព ខ្សែដែលបត់ចុង និងបំពង់ការងារ។ កែវឆ្លុះមនុស្សធំធម្មតាមានទំហំប្រហែល ៥ ទៅ ៦ មម និងវែងប្រហែល ៥៥ ទៅ ៦០ សម។', 'Le long tube souple qui entre par le nez ou la bouche. À l\'intérieur passent les fibres de lumière, le câble d\'image, les fils qui fléchissent l\'extrémité et le canal opérateur. Un endoscope d\'adulte typique mesure environ 5 à 6 mm de large et 55 à 60 cm de long.'], z: 'whole' },
    { n: ['Bending section', 'ផ្នែកបត់', 'Partie fléchissante'], d: ['The last few centimetres of the tube, made of small joints. The wires pull it when you move the lever. A typical tip bends about 180 degrees up and about 130 degrees down.', 'ផ្នែកចុងក្រោយប៉ុន្មានសង់ទីម៉ែត្រនៃបំពង់ ធ្វើពីកំណាត់តូចៗ។ ខ្សែទាញវានៅពេលអ្នករំកិលដង។ ចុងធម្មតាបត់បានប្រហែល ១៨០ ដឺក្រេឡើងលើ និងប្រហែល ១៣០ ដឺក្រេចុះក្រោម។', 'Les derniers centimètres du tube, faits de petites articulations. Les fils la tirent quand on bouge le levier. Une extrémité typique fléchit d\'environ 180 degrés vers le haut et 130 vers le bas.'], z: 'bend' },
    { n: ['Distal tip', 'ចុងកែវឆ្លុះ', 'Extrémité distale'], d: ['On the tip face you see the camera lens, two light guides and the opening of the working channel. The camera chip sits right behind the lens. The view is wide, about 120 degrees.', 'នៅលើមុខចុង អ្នកឃើញកែវកាមេរ៉ា ផ្លូវភ្លើងពីរ និងមាត់បំពង់ការងារ។ ឈីបកាមេរ៉ានៅពីក្រោយកែវ។ ចំណុចមើលទូលាយ ប្រហែល ១២០ ដឺក្រេ។', 'Sur la face de l\'extrémité on voit l\'objectif de la caméra, deux guides de lumière et l\'ouverture du canal opérateur. La puce de la caméra est juste derrière l\'objectif. Le champ de vision est large, environ 120 degrés.'], z: 'tip' },
    { n: ['Universal cord and plug', 'ខ្សែធំ និងដោតភ្ជាប់', 'Cordon et connecteur'], d: ['Carries power, the picture signal and the light between the tower and the scope. Plug it in firmly, and check that the picture is on the monitor before you use the scope.', 'នាំអគ្គិសនី សញ្ញារូបភាព និងពន្លឺរវាងកំពូលម៉ាស៊ីន និងកែវឆ្លុះ។ ដោតវាឱ្យណែន ហើយពិនិត្យថារូបភាពនៅលើអេក្រង់មុនពេលប្រើ។', 'Transporte le courant, le signal d\'image et la lumière entre la tour et l\'endoscope. Branchez-le fermement et vérifiez que l\'image est sur l\'écran avant d\'utiliser l\'endoscope.'], z: 'whole' },
    { n: ['Video processor', 'ឧបករណ៍ដំណើរការវីដេអូ', 'Processeur vidéo'], d: ['Turns the signal from the camera chip into the picture on the monitor. Here you set the white balance, freeze or record a picture and sometimes enhance the colours.', 'បម្លែងសញ្ញាពីឈីបកាមេរ៉ាទៅជារូបភាពលើអេក្រង់។ នៅទីនេះអ្នកកំណត់ white balance ថតជាប់ ឬថតរូបភាព ហើយពេលខ្លះសម្រិតពណ៌។', 'Transforme le signal de la puce de la caméra en image sur l\'écran. On y règle la balance des blancs, on fige ou enregistre une image et parfois on rehausse les couleurs.'], z: 'tower' },
    { n: ['Light source', 'ប្រភពពន្លឺ', 'Source de lumière'], d: ['Makes the bright, cool light that goes down the scope to light the airway. Set the brightness here.', 'បង្កើតពន្លឺភ្លឺ និងត្រជាក់ ដែលចុះតាមកែវឆ្លុះទៅបំភ្លឺផ្លូវដង្ហើម។ កំណត់កម្រិតភ្លឺនៅទីនេះ។', 'Produit la lumière vive et froide qui descend dans l\'endoscope pour éclairer les voies aériennes. On règle ici l\'intensité.'], z: 'tower' },
    { n: ['Monitor', 'អេក្រង់', 'Écran'], d: ['Shows the live picture from the airway. Put it where you can look straight at it without twisting your neck.', 'បង្ហាញរូបភាពផ្ទាល់ពីផ្លូវដង្ហើម។ ដាក់វាកន្លែងដែលអ្នកអាចមើលត្រង់ដោយមិនបង្វិលក។', 'Montre l\'image en direct des voies aériennes. Placez-le de façon à le regarder bien en face, sans tourner le cou.'], z: 'tower' },
    { n: ['Suction pump and canister', 'ម៉ាស៊ីនបូម និងដបប្រមូល', 'Pompe d\'aspiration et bocal'], d: ['Pulls secretions through the suction tube into the canister. Test the suction before the scope goes in.', 'ទាញទឹកស្លេសតាមបំពង់បូមចូលក្នុងដបប្រមូល។ សាកល្បងកម្លាំងបូមមុនពេលដាក់កែវឆ្លុះចូល។', 'Aspire les sécrétions par le tuyau d\'aspiration jusque dans le bocal. Testez l\'aspiration avant d\'introduire l\'endoscope.'], z: 'tower' }
  ];

  /* ---------- the scene ---------- */
  const BLK = [0.12, 0.13, 0.16], DK = [0.06, 0.07, 0.09], GR = [0.52, 0.55, 0.60], GRD = [0.30, 0.32, 0.37], WH = [0.88, 0.90, 0.93], TEAL = [0.08, 0.60, 0.64], BLUE = [0.20, 0.42, 0.82],
    RED = [0.82, 0.20, 0.18], YEL = [0.96, 0.78, 0.16], ORG = [0.96, 0.52, 0.10], STAGE = [0.93, 0.96, 1.0], GLASS = [0.04, 0.07, 0.17];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = a => Math.hypot(a[0], a[1], a[2]), norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function spline(pts, per) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
    }
    out.push(pts[pts.length - 1]); return out;
  }
  /* a point at fraction f (0..1) of a path, by length */
  function along(path, f) {
    const seg = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = len(sub(path[i], path[i - 1])); seg.push(l); tot += l; }
    let s = f * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const t = seg[i] ? Math.min(1, s / seg[i]) : 0; return { p: add(path[i], mul(sub(path[i + 1], path[i]), t)), d: norm(sub(path[i + 1], path[i])), i }; } s -= seg[i]; }
  }

  let SCENE = null, ANCH = null, TIP = null;
  function buildScene() {
    if (SCENE) return SCENE;
    const it = [];
    const box = (c, s, col, mat, u, v) => it.push({ t: 'box', c, s, col, mat: mat == null ? 6 : mat, u, v });
    const cyl = (a, b, r, col, mat, r1, sides) => it.push({ t: 'cyl', a, b, r, r1, col, mat: mat == null ? 6 : mat, sides: sides || 20 });
    const disc = (c, n, r, col, mat) => it.push({ t: 'disc', c, n, r, col, mat: mat == null ? 7 : mat, sides: 28 });
    const ball = (c, r, col, mat) => it.push({ t: 'ball', c, r, col, mat: mat == null ? 6 : mat });
    const tube = (pts, r, col, mat, r1, sides) => it.push({ t: 'tube', pts, r, r1, col, mat: mat == null ? 6 : mat, sides: sides || 10 });

    /* stage */
    cyl([0, -1.40, 0], [0, -1.38, 0], 2.7, STAGE, 0, null, 64);

    /* ----- tower ----- */
    const TX = -1.3;
    box([TX, -1.19, 0], [1.05, 0.07, 0.80], GRD, 0);
    [-1.72, -0.88].forEach(wx => [-0.30, 0.30].forEach(wz => { cyl([wx - 0.03, -1.30, wz], [wx + 0.03, -1.30, wz], 0.08, DK, 0, null, 16); box([wx, -1.23, wz], [0.05, 0.06, 0.07], GR, 0); }));
    box([TX, -0.60, -0.325], [0.95, 1.05, 0.03], [0.74, 0.77, 0.82], 0);      /* back panel */
    box([TX - 0.48, -0.60, 0], [0.03, 1.05, 0.68], [0.74, 0.77, 0.82], 0);    /* left side */
    box([TX + 0.48, -0.60, 0], [0.03, 1.05, 0.68], [0.74, 0.77, 0.82], 0);    /* right side */
    /* suction pump */
    box([TX, -0.93, 0.0], [0.92, 0.36, 0.66], [0.87, 0.89, 0.92]);
    box([TX, -0.93, 0.335], [0.84, 0.28, 0.012], [0.20, 0.22, 0.27], 0);
    cyl([TX - 0.22, -0.93, 0.341], [TX - 0.22, -0.93, 0.35], 0.085, GR, 6, null, 28); disc([TX - 0.22, -0.93, 0.352], [0, 0, 1], 0.07, [0.96, 0.97, 0.98]);
    it.push({ t: 'line', a: [TX - 0.22, -0.93, 0.354], b: [TX - 0.19, -0.90, 0.354], r: 0.004, col: RED, mat: 7 });
    cyl([TX + 0.12, -0.93, 0.341], [TX + 0.12, -0.93, 0.375], 0.035, BLUE, 6); cyl([TX + 0.28, -0.93, 0.341], [TX + 0.28, -0.93, 0.355], 0.028, [0.3, 0.8, 0.4], 6);
    /* light source */
    box([TX, -0.60, 0.0], [0.92, 0.26, 0.66], [0.85, 0.87, 0.90]);
    box([TX, -0.60, 0.335], [0.84, 0.19, 0.012], [0.16, 0.18, 0.23], 0);
    for (let k = 0; k < 5; k++) box([TX - 0.30 + k * 0.045, -0.60, 0.344], [0.028, 0.04 + 0.016 * k, 0.006], k < 3 ? [0.30, 0.85, 0.45] : YEL, 7);
    ball([TX - 0.40, -0.545, 0.346], 0.018, [0.3, 0.9, 0.4], 7);
    box([TX + 0.31, -0.60, 0.36], [0.17, 0.14, 0.05], GR, 6); disc([TX + 0.31, -0.60, 0.386], [0, 0, 1], 0.045, DK);
    /* video processor */
    box([TX, -0.32, 0.0], [0.92, 0.26, 0.66], [0.85, 0.87, 0.90]);
    box([TX, -0.32, 0.335], [0.84, 0.19, 0.012], [0.16, 0.18, 0.23], 0);
    box([TX - 0.20, -0.32, 0.344], [0.34, 0.12, 0.006], [0.16, 0.42, 0.58], 7);
    [RED, YEL, [0.3, 0.8, 0.4]].forEach((c, k) => ball([TX + 0.12 + k * 0.07, -0.32, 0.346], 0.021, c, 6));
    box([TX + 0.33, -0.34, 0.344], [0.06, 0.03, 0.01], GR, 6); box([TX + 0.33, -0.28, 0.344], [0.06, 0.03, 0.01], GR, 6);
    box([TX, -0.17, 0.0], [0.96, 0.03, 0.70], GR, 0);   /* top plate */
    /* pole, arm and monitor */
    cyl([TX, -0.155, -0.27], [TX, 0.46, -0.27], 0.04, GR, 6, null, 16);
    box([TX, 0.46, -0.19], [0.10, 0.07, 0.19], GRD, 0);
    box([TX, 0.78, -0.10], [1.22, 0.78, 0.07], [0.10, 0.11, 0.14], 6);
    box([TX, 0.78, -0.0635], [1.12, 0.69, 0.004], [0.03, 0.04, 0.07], 0);
    /* the airway picture on the screen: a pink windpipe wall with the two main bronchi and the carina (drawn as flat discs, a hair apart) */
    const SZ = -0.0605, SY = 0.79;
    disc([TX, SY, SZ], [0, 0, 1], 0.32, [0.62, 0.28, 0.27]); disc([TX, SY, SZ + 0.0015], [0, 0, 1], 0.28, [0.78, 0.40, 0.37]); disc([TX, SY, SZ + 0.003], [0, 0, 1], 0.22, [0.88, 0.50, 0.45]);
    disc([TX - 0.095, SY - 0.01, SZ + 0.0045], [0, 0, 1], 0.085, [0.14, 0.05, 0.07]); disc([TX + 0.095, SY - 0.01, SZ + 0.0045], [0, 0, 1], 0.085, [0.14, 0.05, 0.07]);
    box([TX, SY + 0.0, SZ + 0.006], [0.022, 0.20, 0.002], [0.92, 0.66, 0.58], 7);
    box([TX, SY - 0.37, -0.0635], [0.10, 0.012, 0.004], [0.4, 0.8, 0.5], 7);   /* power light */
    /* suction canister, on the right side of the tower, and its tube to the pump */
    cyl([TX + 0.62, -1.12, 0.12], [TX + 0.62, -0.80, 0.12], 0.115, [0.78, 0.90, 0.97], 6, null, 26); cyl([TX + 0.62, -0.80, 0.12], [TX + 0.62, -0.765, 0.12], 0.122, BLUE, 6, null, 26);
    tube(spline([[TX + 0.62, -0.765, 0.12], [TX + 0.62, -0.70, 0.30], [TX + 0.40, -0.80, 0.46], [TX + 0.12, -0.93, 0.40]], 8), 0.016, [0.72, 0.86, 0.92], 6);
    /* suction tube from the canister to the scope's suction valve */
    tube(spline([[TX + 0.66, -0.765, 0.12], [-0.50, -0.55, 0.62], [-0.15, -0.38, 0.78], [0.30, 0.00, 0.70], [0.55, 0.40, 0.42], [0.62, 0.60, 0.20]], 10), 0.015, [0.72, 0.86, 0.92], 6);

    /* ----- scope handle (hold it as in the left hand: grip down) ----- */
    const HX = 0.55, HZ = 0.12;
    cyl([HX, -0.40, HZ], [HX, -0.22, HZ], 0.034, BLK, 0, 0.085, 18);     /* strain relief */
    cyl([HX, -0.22, HZ], [HX, 0.22, HZ], 0.085, BLK, 6, 0.100, 24);      /* grip */
    cyl([HX, -0.025, HZ], [HX, 0.025, HZ], 0.0925, TEAL, 6, null, 24);   /* colour band */
    cyl([HX, 0.20, HZ], [HX, 0.52, HZ], 0.135, BLK, 6, 0.13, 28);        /* control body */
    cyl([HX, 0.50, HZ], [HX, 0.535, HZ], 0.12, GRD, 6, null, 28);        /* top cap */
    [[HX - 0.055, RED], [HX, YEL], [HX + 0.055, GR]].forEach(b => cyl([b[0], 0.43, HZ + 0.130], [b[0], 0.43, HZ + 0.158], 0.022, b[1], 6, null, 12)); /* remote buttons */
    cyl([HX - 0.13, 0.31, HZ], [HX - 0.17, 0.31, HZ], 0.05, GR, 6, null, 18);                                   /* lever pivot */
    tube([[HX - 0.17, 0.31, HZ], [HX - 0.27, 0.33, HZ + 0.07], [HX - 0.36, 0.35, HZ + 0.12]], 0.017, GR, 6);    /* lever arm */
    cyl([HX - 0.36, 0.35, HZ + 0.12], [HX - 0.405, 0.36, HZ + 0.135], 0.052, TEAL, 6, 0.058, 18);                /* thumb pad */
    cyl([HX + 0.07, 0.535, HZ + 0.05], [HX + 0.07, 0.585, HZ + 0.05], 0.058, GR, 6, null, 20);                   /* suction valve: collar */
    cyl([HX + 0.07, 0.585, HZ + 0.05], [HX + 0.07, 0.665, HZ + 0.05], 0.036, BLUE, 6, null, 20);                  /* stem */
    cyl([HX + 0.07, 0.665, HZ + 0.05], [HX + 0.07, 0.70, HZ + 0.05], 0.05, BLUE, 6, null, 20);                    /* button cap */
    cyl([HX + 0.02, 0.20, HZ + 0.07], [HX + 0.05, 0.10, HZ + 0.25], 0.044, BLK, 6, null, 16);                     /* working-channel port */
    cyl([HX + 0.05, 0.10, HZ + 0.25], [HX + 0.06, 0.07, HZ + 0.30], 0.058, ORG, 6, null, 18);                     /* its rubber valve */
    disc([HX + 0.06, 0.07, HZ + 0.302], norm([0.02, -0.1, 0.3]), 0.02, DK);

    /* universal cord from the back of the control body to the plug on the light source */
    const PLUGZ = 0.45, PX = TX + 0.31, PY = -0.60;
    tube(spline([[HX - 0.02, 0.42, HZ - 0.16], [HX - 0.05, 0.45, HZ - 0.30], [0.25, 0.46, -0.28], [-0.15, 0.30, -0.05], [-0.50, -0.05, 0.28], [-0.80, -0.40, 0.55], [PX + 0.02, PY + 0.08, PLUGZ + 0.12]], 12), 0.024, BLK, 6, 0.024, 10);
    cyl([HX - 0.02, 0.42, HZ - 0.12], [HX - 0.02, 0.42, HZ - 0.20], 0.05, GRD, 0, 0.032, 14);                     /* strain relief at the handle */
    box([PX, PY, PLUGZ], [0.13, 0.12, 0.10], BLK, 6); box([PX, PY + 0.065, PLUGZ + 0.06], [0.07, 0.05, 0.07], GRD, 0);

    /* ----- insertion tube, bending section and tip: one smooth path ----- */
    const T = spline([[HX, -0.40, HZ], [HX + 0.01, -0.70, HZ + 0.04], [0.72, -1.02, 0.22], [1.08, -1.20, 0.33], [1.52, -1.19, 0.36], [1.92, -0.97, 0.31], [2.10, -0.57, 0.20], [2.02, -0.20, 0.08], [1.74, -0.02, 0.02], [1.47, 0.02, 0.10], [1.30, 0.04, 0.28], [1.23, 0.05, 0.50]], 14);
    const tot = (() => { let s = 0; for (let i = 1; i < T.length; i++) s += len(sub(T[i], T[i - 1])); return s; })();
    const fb = 1 - 0.32 / tot, ft = 1 - 0.045 / tot;                  /* fractions where the bending section and the tip cap begin */
    const idxAt = f => along(T, f).i;
    const iB = idxAt(fb), iT = idxAt(ft);
    tube(T.slice(0, iB + 1), 0.030, BLK, 6, 0.030, 10);
    const bendPts = T.slice(iB, iT + 1); tube(bendPts, 0.031, [0.22, 0.25, 0.32], 6, 0.031, 12);
    for (let k = 0; k < bendPts.length; k += 2) { const a = bendPts[k], b = bendPts[Math.min(bendPts.length - 1, k + 1)]; if (k + 1 < bendPts.length) cyl(sub(a, mul(norm(sub(b, a)), 0.0)), add(a, mul(norm(sub(b, a)), 0.0055)), 0.0365, k % 4 ? GRD : [0.40, 0.43, 0.50], 6, null, 12); }
    const tipA = T[iT], tipB = T[T.length - 1], dir = norm(sub(tipB, tipA));
    cyl(tipA, tipB, 0.0345, GR, 6, 0.0345, 18);
    const up = norm(sub([0, 1, 0], mul(dir, dir[1]))), wv = cross(dir, up), face = add(tipB, mul(dir, 0.0015)), at = (a, b) => add(add(face, mul(wv, a)), mul(up, b));
    disc(face, dir, 0.0335, [0.20, 0.22, 0.27], 6);
    ball(add(at(0, 0.011), mul(dir, 0.002)), 0.0105, GLASS, 6);                   /* camera lens */
    disc(add(at(-0.018, 0.008), mul(dir, 0.0012)), dir, 0.0075, [1, 0.96, 0.78], 7);   /* light guides */
    disc(add(at(0.018, 0.008), mul(dir, 0.0012)), dir, 0.0075, [1, 0.96, 0.78], 7);
    disc(add(at(0, -0.014), mul(dir, 0.0012)), dir, 0.0105, DK, 7);                /* working-channel opening */
    TIP = { p: tipB, d: dir };

    /* ----- where each numbered dot sits ----- */
    ANCH = [
      [HX, -0.13, HZ + 0.10], [HX - 0.405, 0.36, HZ + 0.135], [HX + 0.07, 0.71, HZ + 0.05], [HX + 0.14, 0.08, HZ + 0.31],
      along(T, 0.55).p, along(T, 0.95).p, add(add(tipB, mul(up, 0.05)), mul(dir, 0.005)), [-0.15, 0.30, -0.05],
      [TX, -0.32, 0.36], [TX - 0.36, -0.60, 0.36], [TX + 0.50, 0.50, -0.05], [TX - 0.30, -0.93, 0.36]
    ];
    SCENE = it; return it;
  }

  const VIEWS = {
    whole: { T: [0.25, -0.22, 0.25], D: 7.7 }, handle: { T: [0.50, 0.12, 0.20], D: 3.0 }, tower: { T: [-1.25, -0.10, 0.05], D: 4.9 }
  };

  /* ---------- the page ---------- */
  views.scope3d = main => {
    const cam = { yaw: 0.30, pitch: 0.16, ty: null, tp: null };
    buildScene();
    const V = { T: VIEWS.whole.T.slice(), D: VIEWS.whole.D, tT: null, tD: null };
    const viewFor = k => {
      if (k === 'tip') return { T: add(TIP.p, mul(TIP.d, -0.05)), D: 0.46 };
      if (k === 'bend') return { T: add(TIP.p, mul(TIP.d, -0.12)), D: 1.5 };
      return { T: VIEWS[k].T.slice(), D: VIEWS[k].D };
    };
    let sel = -1, auto = false, drag = null, alive = true, raf = 0, last3 = 0, lastSig = '', bgAt = 0, bgCol = [0.93, 0.95, 0.98], viewName = '';
    const wrap = a => a - TAU * Math.round(a / TAU);

    const mkCanvas = () => h('canvas', { class: 'lus-3d', tabindex: 0, role: 'img', 'aria-label': 'Interactive 3D bronchoscope and its tower. Drag to turn it.' });
    let c3 = mkCanvas(), g3 = null;
    try { g3 = window.Chest3D ? window.Chest3D.create(c3, { bare: true, dist: VIEWS.whole.D }) : null; } catch (err) { g3 = null; }
    if (!g3) {
      main.append(h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('span', { class: 'tag draft' }, x('draft'))), h('section', { class: 'card' }, h('p', {}, x('nowebgl'))));
      return () => { /* nothing to stop */ };
    }

    const zoneEls = PARTS.map((p, i) => h('button', { type: 'button', class: 'us-zone tap', 'aria-label': L(p.n), onclick: () => choose(i) }, String(i + 1)));
    const nameLab = h('span', { class: 'cts-lab', style: 'display:none', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'cts-stage' }, c3, zoneEls, nameLab);
    const viewLabel = h('span', { class: 'muted small' });
    const autoBtn = h('button', { type: 'button', class: 'chip', onclick: () => { auto = !auto; cam.ty = null; autoBtn.classList.toggle('on', auto); } }, x('auto'));
    const turnTo = yaw => { cam.ty = yaw; cam.tp = 0.16; auto = false; autoBtn.classList.remove('on'); };
    const viewBar = h('div', { class: 'lus-bar' },
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(0.0) }, x('front')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI) }, x('back')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI / 2) }, x('right')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-Math.PI / 2) }, x('left')), autoBtn, viewLabel);
    const goZoom = k => { const v = viewFor(k); V.tT = v.T; V.tD = v.D; if (k === 'tip') { cam.ty = 0.0; cam.tp = 0.0; auto = false; autoBtn.classList.remove('on'); } };
    const zoomBar = h('div', { class: 'lus-bar' }, h('span', { class: 'muted small' }, x('zoom') + ':'),
      [['whole', 'zWhole'], ['handle', 'zHandle'], ['tip', 'zTip'], ['tower', 'zTower']].map(z => h('button', { type: 'button', class: 'chip', onclick: () => goZoom(z[0]) }, x(z[1]))));
    const listBox = h('div', { class: 'lus-bar' }), info = h('div', { class: 'lus-find' });
    function buildList() {
      listBox.textContent = '';
      listBox.append(PARTS.map((p, i) => h('button', { type: 'button', class: 'chip' + (sel === i ? ' on' : ''), onclick: () => choose(i) }, (i + 1) + ' · ' + L(p.n))));
    }
    function buildInfo() {
      info.textContent = '';
      if (sel < 0) { info.append(h('p', { class: 'muted' }, x('pick'))); return; }
      const p = PARTS[sel];
      info.append(h('h3', {}, (sel + 1) + ' · ' + L(p.n)), h('b', { class: 'small' }, x('does')), h('p', {}, L(p.d)));
    }
    function choose(i) {
      sel = sel === i ? -1 : i; lastSig = '';
      zoneEls.forEach((el, k) => el.classList.toggle('sel', k === sel));
      buildList(); buildInfo();
      if (sel >= 0) goZoom(PARTS[sel].z);
    }
    buildList(); buildInfo();

    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('p', { class: 'lus-credit', 'data-notr': true }, 'Dr.Share Chest Atlas · Dr. KHOEURN Davin, Pulmonologist · Bronchoscope'), h('span', { class: 'tag draft' }, x('draft'))),
      h('div', { class: 'lus-split' },
        h('section', { class: 'card' }, stage, h('p', { class: 'muted small' }, x('hint')), viewBar, zoomBar, h('p', { class: 'muted small' }, x('note'))),
        h('section', { class: 'card' }, h('b', { class: 'small' }, x('parts')), listBox, info)));

    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(200, Math.round(c3.clientWidth * dpr)), hh = Math.round(w * 0.86);
      if (c3.width !== w || c3.height !== hh) { c3.width = w; c3.height = hh; }
    }
    function updateViewName() {
      const yw = wrap(cam.yaw); const nm = Math.abs(yw) < 0.5 ? x('front') : Math.abs(yw) > Math.PI - 0.5 ? x('back') : Math.abs(yw - Math.PI / 2) < 0.5 ? x('right') : Math.abs(yw + Math.PI / 2) < 0.5 ? x('left') : '';
      if (nm !== viewName) { viewName = nm; viewLabel.textContent = nm ? '· ' + nm : ''; }
    }
    const items = buildScene(), KEY = 'scope-v1';
    function render3() {
      fit();
      const W = c3.width, H = c3.height, now = performance.now();
      if (now - bgAt > 400) { bgAt = now; const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(c3).backgroundColor || ''); if (m) { const p = m[1].split(',').map(Number); if (p.length >= 3 && p.every(v => v === v)) bgCol = [p[0] / 255, p[1] / 255, p[2] / 255]; } }
      const sig = [cam.yaw.toFixed(3), cam.pitch.toFixed(3), V.T.map(v => v.toFixed(3)).join(), V.D.toFixed(3), sel, W, H, bgCol.join(), g3.version].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      g3.draw({ yaw: cam.yaw, pitch: cam.pitch, target: V.T, dist: V.D, noSheet: true, bg: bgCol, dyn: { solid: items, key: KEY } });
      const sw = c3.clientWidth, sh = c3.clientHeight;
      ANCH.forEach((a, i) => {
        const q = g3.project(a), el = zoneEls[i];
        /* when zoomed in, only the dots of parts near the middle of the picture stay */
        const farAway = len(sub(a, V.T)) > V.D * 0.5 + 0.12 && sel !== i;
        if (!q || farAway || q.x < -10 || q.x > sw + 10 || q.y < -10 || q.y > sh + 10) { el.style.display = 'none'; return; }
        el.style.display = ''; el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; el.classList.toggle('back', q.near < -0.4 && sel !== i);
      });
      if (sel >= 0 && zoneEls[sel].style.display !== 'none') { nameLab.textContent = L(PARTS[sel].n); nameLab.style.display = ''; nameLab.style.left = zoneEls[sel].style.left; nameLab.style.top = (parseFloat(zoneEls[sel].style.top) - 24) + 'px'; } else nameLab.style.display = 'none';
      updateViewName();
    }

    /* drag to turn, wheel to zoom */
    c3.addEventListener('pointerdown', e => { try { c3.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; cam.ty = null; cam.tp = null; auto = false; autoBtn.classList.remove('on'); });
    c3.addEventListener('pointermove', e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.011; cam.pitch = Math.max(-0.9, Math.min(1.3, drag.pitch + (e.clientY - drag.y) * 0.008)); });
    const endDrag = () => { drag = null; };
    c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
    c3.addEventListener('wheel', e => { e.preventDefault(); const f = Math.exp(e.deltaY * 0.0012); V.tD = null; V.D = Math.max(0.45, Math.min(11, V.D * f)); lastSig = ''; }, { passive: false });
    c3.addEventListener('keydown', e => {
      const k = e.key; if (k === 'ArrowLeft') cam.yaw -= 0.15; else if (k === 'ArrowRight') cam.yaw += 0.15; else if (k === 'ArrowUp') cam.pitch = Math.max(-0.9, cam.pitch - 0.1); else if (k === 'ArrowDown') cam.pitch = Math.min(1.3, cam.pitch + 0.1);
      else if (k === '+' || k === '=') { V.tD = null; V.D = Math.max(0.45, V.D * 0.85); } else if (k === '-') { V.tD = null; V.D = Math.min(11, V.D / 0.85); } else return;
      e.preventDefault(); cam.ty = null; auto = false; autoBtn.classList.remove('on'); lastSig = '';
    });

    function frame(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (cam.ty !== null) { const d = wrap(cam.ty - cam.yaw); cam.yaw += d * 0.16; if (Math.abs(d) < 0.004) { cam.yaw = cam.ty; cam.ty = null; } }
      if (cam.tp !== null) { const d = cam.tp - cam.pitch; cam.pitch += d * 0.16; if (Math.abs(d) < 0.004) { cam.pitch = cam.tp; cam.tp = null; } }
      if (V.tT) {
        let done = true; for (let k = 0; k < 3; k++) { const d = V.tT[k] - V.T[k]; V.T[k] += d * 0.14; if (Math.abs(d) > 0.002) done = false; else V.T[k] = V.tT[k]; }
        if (V.tD != null) { const d = V.tD - V.D; V.D += d * 0.14; if (Math.abs(d) > 0.004) done = false; else V.D = V.tD; }
        if (done) { V.tT = null; V.tD = null; }
      }
      if (auto && !drag) cam.yaw += 0.007;
      if (ts - last3 > 30) { last3 = ts; render3(); }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); if (g3) g3.dispose(); };
  };
})();
