/* 3D anatomy explorer (#/explore): the chest from the Open 3D Model (AnatomyTOOL, CC BY-SA 4.0), turned into small
   files by tools/open3d_convert.js (atlas3d/). Tools: structure list and search, names, hide, fade, isolate, see-through,
   cut, labels, quiz, drawing, undo. The drawing engine is this app's own (WebGL 2). */
(function () {
  'use strict';
  const { h, views, L } = UI;
  const DIR = 'atlas3d/';

  /* ---------- words (Khmer and French are drafts to be checked) ---------- */
  const W = {
    title: ['3D anatomy explorer', 'រុករកកាយវិភាគ 3D', 'Explorateur d’anatomie 3D'],
    help: ['Drag to turn, pinch or wheel to zoom, tap a part to name it.', 'អូសដើម្បីបង្វិល ច្បិច ឬរំកិល wheel ដើម្បីពង្រីក ចុចលើផ្នែកណាមួយដើម្បីដឹងឈ្មោះ។', 'Glissez pour tourner, pincez ou molette pour zoomer, touchez une partie pour la nommer.'],
    loading: ['Loading the 3D model…', 'កំពុងផ្ទុកម៉ូដែល 3D…', 'Chargement du modèle 3D…'],
    failed: ['The 3D model could not be loaded. Check the connection and open this page again.', 'មិនអាចផ្ទុកម៉ូដែល 3D បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត ហើយបើកទំព័រនេះម្តងទៀត។', 'Le modèle 3D n’a pas pu être chargé. Vérifiez la connexion et rouvrez cette page.'],
    noGL: ['This browser cannot draw the 3D model (WebGL 2 is needed). Try an up-to-date Chrome, Edge, Firefox or Safari.', 'កម្មវិធីរុករកនេះមិនអាចគូរ 3D បានទេ (ត្រូវការ WebGL 2)។ សូមប្រើ Chrome, Edge, Firefox ឬ Safari ជំនាន់ថ្មី។', 'Ce navigateur ne peut pas dessiner le modèle 3D (WebGL 2 requis). Essayez un Chrome, Edge, Firefox ou Safari à jour.'],
    select: ['Select', 'ជ្រើស', 'Choisir'], hide: ['Hide', 'លាក់', 'Masquer'], fade: ['Fade', 'ធ្វើឱ្យថ្លា', 'Estomper'], isolate: ['Isolate', 'ទុកតែមួយ', 'Isoler'],
    xray: ['X-ray', 'មើលធ្លុះ', 'Transparence'], labels: ['Labels', 'ឈ្មោះ', 'Légendes'], cut: ['Cut', 'កាត់', 'Couper'], draw: ['Draw', 'គូរ', 'Dessiner'], quiz: ['Quiz', 'សំណួរ', 'Quiz'],
    undo: ['Undo', 'ថយក្រោយ', 'Annuler'], reset: ['Reset', 'ដូចដើម', 'Réinitialiser'], clear: ['Clear drawing', 'លុបគំនូរ', 'Effacer le dessin'], focus: ['Zoom to it', 'ពង្រីកទៅ', 'Centrer'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right', 'ស្តាំ', 'Droite'], left: ['Left', 'ឆ្វេង', 'Gauche'], spin: ['Spin', 'បង្វិល', 'Rotation'], full: ['Full screen', 'ពេញអេក្រង់', 'Plein écran'],
    cutFront: ['From the front', 'ពីខាងមុខ', 'Par l’avant'], cutTop: ['From the top', 'ពីខាងលើ', 'Par le haut'], cutSide: ['From the left', 'ពីខាងឆ្វេង', 'Par la gauche'],
    search: ['Search a structure', 'ស្វែងរកផ្នែក', 'Chercher une structure'], lungsAs: ['Lungs', 'សួត', 'Poumons'], solid: ['Solid', 'រឹង', 'Plein'], see: ['See-through', 'ថ្លា', 'Transparent'], segments: ['Segments', 'កំណាត់', 'Segments'],
    heartAs: ['Heart', 'បេះដូង', 'Cœur'], closed: ['Closed', 'បិទ', 'Fermé'], open: ['Opened', 'បើក', 'Ouvert'],
    atlas: ['Open in the atlas', 'បើកក្នុង atlas', 'Ouvrir dans l’atlas'], scope: ['In the scope:', 'ក្នុងកែវឆ្លុះ៖', 'Au fibroscope :'], watch: ['Watch for:', 'ប្រយ័ត្ន៖', 'À surveiller :'],
    tap: ['Tap:', 'ចុចលើ៖', 'Touchez :'], good: ['Correct', 'ត្រឹមត្រូវ', 'Correct'], bad: ['Not that one. It is shown in blue.', 'មិនមែនទេ។ ចម្លើយត្រូវបង្ហាញជាពណ៌ខៀវ។', 'Non. La bonne est montrée en bleu.'],
    next: ['Next', 'បន្ទាប់', 'Suivant'], end: ['Stop quiz', 'ឈប់', 'Arrêter'], score: ['Score', 'ពិន្ទុ', 'Score'], done: ['Finished', 'ចប់ហើយ', 'Terminé'],
    credit: ['3D model:', 'ម៉ូដែល 3D៖', 'Modèle 3D :'], changed: ['converted for this app and some names corrected. For teaching only: the makers do not guarantee that the anatomy is exact.', 'បានបម្លែងសម្រាប់កម្មវិធីនេះ ហើយកែឈ្មោះខ្លះ។ សម្រាប់ការបង្រៀនប៉ុណ្ណោះ៖ អ្នកបង្កើតមិនធានាថាកាយវិភាគត្រឹមត្រូវទាំងស្រុងទេ។', 'converti pour cette application et certains noms corrigés. Usage pédagogique : les auteurs ne garantissent pas l’exactitude anatomique.']
  };
  const x = k => L(W[k] || [k]);

  const GROUPS = [
    ['lungs', ['Lungs', 'សួត', 'Poumons']], ['airway', ['Airway', 'ផ្លូវដង្ហើម', 'Voies aériennes']], ['lungves', ['Lung vessels', 'សរសៃឈាមសួត', 'Vaisseaux pulmonaires']],
    ['heart', ['Heart', 'បេះដូង', 'Cœur']], ['great', ['Great vessels', 'សរសៃឈាមធំ', 'Gros vaisseaux']], ['coronary', ['Coronary vessels', 'សរសៃឈាមចិញ្ចឹមបេះដូង', 'Vaisseaux coronaires']],
    ['heartin', ['Inside the heart', 'ខាងក្នុងបេះដូង', 'Intérieur du cœur']], ['bones', ['Bones and cartilage', 'ឆ្អឹង និងឆ្អឹងខ្ចី', 'Os et cartilages']], ['muscles', ['Chest muscles', 'សាច់ដុំទ្រូង', 'Muscles du thorax']],
    ['alveoli', ['Air sacs (magnified)', 'ថង់ខ្យល់ (ពង្រីក)', 'Alvéoles (agrandies)']]
  ];
  const groupName = g => L(GROUPS.find(q => q[0] === g)[1]);

  const lobes = ['superior-lobe-of-right-lung', 'middle-lobe-of-right-lung', 'inferior-lobe-of-right-lung', 'superior-lobe-of-left-lung', 'inferior-lobe-of-left-lung'];
  const trunk = ['trachea', 'right-main-bronchus', 'left-main-bronchus', 'intermediate-bronchus'];
  const chambers = ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle'];
  const SCENES = {
    chest: { name: ['Whole chest', 'ទ្រូងទាំងមូល', 'Thorax entier'], groups: ['lungs', 'airway', 'lungves', 'heart', 'great', 'bones'], ids: ['diaphragm'], labels: ['body-of-sternum', 'clavicle', 'rib-5th', 'scapula', 'diaphragm', ...lobes] },
    airway: { name: ['Airway', 'ផ្លូវដង្ហើម', 'Voies aériennes'], groups: ['airway'], faded: ['lungs'], labels: [...trunk, '@segments'] },
    segments: { name: ['Lung segments', 'កំណាត់សួត', 'Segments pulmonaires'], groups: ['lungs', 'airway'], lungs: 'segments', labels: ['trachea', ...lobes] },
    vessels: { name: ['Lung vessels', 'សរសៃឈាមសួត', 'Vaisseaux'], groups: ['airway', 'lungves', 'heart', 'great'], faded: ['lungs'], labels: ['right-pulmonary-artery', 'left-pulmonary-artery', 'right-superior-pulmonary-vein', 'left-inferior-pulmonary-vein', 'aorta', 'pulmonary-trunk', 'vena-cava-superior'] },
    heart: { name: ['Heart', 'បេះដូង', 'Cœur'], groups: ['heart', 'great', 'coronary'], focus: ['heart'], labels: [...chambers, 'aorta', 'pulmonary-trunk', 'vena-cava-superior', 'vena-cava-inferior', 'anterior-interventricular-artery-lad', 'right-coronary-artery'] },
    open: { name: ['Opened heart', 'បេះដូងបើក', 'Cœur ouvert'], groups: ['heart', 'great', 'heartin'], heartOpen: true, focus: ['heart'], labels: [...chambers, 'mitral-valve', 'tricuspid-valve', 'aortic-valve', 'pulmonary-valve', 'sinoatrial-sa-node', 'interventricular-septum'] },
    wall: { name: ['Ribs and muscles', 'ឆ្អឹងជំនីរ និងសាច់ដុំ', 'Côtes et muscles'], groups: ['bones', 'muscles'], labels: ['manubrium-of-sternum', 'clavicle', 'rib-1st', 'rib-5th', 'costal-cartilage', 'diaphragm', 'external-intercostal-muscles-right', 'pectoralis-major-right', 'serratus-anterior-muscle-right'] },
    alveoli: { name: ['Air sacs', 'ថង់ខ្យល់', 'Alvéoles'], groups: ['alveoli'], labels: ['@group'] }
  };

  /* one-line facts for the main parts */
  const NOTES = {
    'trachea': ['Windpipe, about 10 to 13 cm long, from the larynx to the carina (about T4 to T5). C-shaped cartilage rings in front and at the sides, muscle behind.', 'បំពង់ខ្យល់ ប្រវែងប្រហែល ១០ ដល់ ១៣ cm ពីបំពង់ក ដល់ carina (ប្រហែល T4–T5)។ មានឆ្អឹងខ្ចីរាងអក្សរ C ខាងមុខ និងសងខាង សាច់ដុំនៅខាងក្រោយ។', 'Trachée d’environ 10 à 13 cm, du larynx à la carène (vers T4-T5). Anneaux cartilagineux en C devant, muscle derrière.'],
    'right-main-bronchus': ['Shorter, wider and more upright than the left, so inhaled objects go this way more often.', 'ខ្លី ធំ និងបញ្ឈរជាងខាងឆ្វេង ដូច្នេះវត្ថុដែលស្រូបចូលច្រើនធ្លាក់មកខាងនេះ។', 'Plus courte, plus large et plus verticale que la gauche : les corps étrangers y vont plus souvent.'],
    'left-main-bronchus': ['Longer and flatter than the right; it passes under the arch of the aorta.', 'វែង និងផ្ដេកជាងខាងស្តាំ ហើយឆ្លងកាត់ក្រោមធ្នូអាអក។', 'Plus longue et plus horizontale que la droite ; elle passe sous la crosse de l’aorte.'],
    'intermediate-bronchus': ['Continues from the right main bronchus after the upper lobe opening and ends as the middle and lower lobe bronchi.', 'បន្តពី right main bronchus ក្រោយច្រកផ្លែលើ ហើយបែកជាទងផ្លែកណ្ដាល និងផ្លែក្រោម។', 'Fait suite à la bronche souche droite après la lobaire supérieure ; donne les lobaires moyenne et inférieure.'],
    'superior-lobe-of-right-lung': ['Segments B1 (apical), B2 (posterior), B3 (anterior).', 'កំណាត់ B1 (កំពូល) B2 (ក្រោយ) B3 (មុខ)។', 'Segments B1 (apical), B2 (dorsal), B3 (ventral).'],
    'middle-lobe-of-right-lung': ['Segments B4 (lateral) and B5 (medial). It lies at the front, under the horizontal fissure.', 'កំណាត់ B4 (ចំហៀង) និង B5 (ខាងក្នុង)។ នៅខាងមុខ ក្រោម horizontal fissure។', 'Segments B4 (latéral) et B5 (médial). En avant, sous la petite scissure.'],
    'inferior-lobe-of-right-lung': ['Segments B6 (superior) and B7 to B10 (basal). Much of it is at the back.', 'កំណាត់ B6 (លើ) និង B7 ដល់ B10 (បាត)។ ភាគច្រើននៅខាងក្រោយ។', 'Segments B6 (apical inférieur) et B7 à B10 (basaux). Surtout postérieur.'],
    'superior-lobe-of-left-lung': ['Segments B1+2, B3 and the lingula (B4, B5).', 'កំណាត់ B1+2, B3 និង lingula (B4, B5)។', 'Segments B1+2, B3 et la lingula (B4, B5).'],
    'inferior-lobe-of-left-lung': ['Segments B6 (superior) and B8 to B10 (basal).', 'កំណាត់ B6 (លើ) និង B8 ដល់ B10 (បាត)។', 'Segments B6 et B8 à B10 (basaux).'],
    'right-atrium': ['Receives blood from the two venae cavae and the coronary sinus.', 'ទទួលឈាមពី vena cava ទាំងពីរ និង coronary sinus។', 'Reçoit les deux veines caves et le sinus coronaire.'],
    'right-ventricle': ['Pumps blood to the lungs. It forms most of the front of the heart.', 'បូមឈាមទៅសួត។ ជាផ្នែកភាគច្រើននៃផ្ទៃមុខបេះដូង។', 'Éjecte vers les poumons. Forme l’essentiel de la face antérieure.'],
    'left-atrium': ['Receives the four pulmonary veins. It is the back of the heart, in front of the oesophagus.', 'ទទួលសរសៃវ៉ែនសួតទាំងបួន។ ជាផ្នែកខាងក្រោយបេះដូង នៅមុខបំពង់អាហារ។', 'Reçoit les quatre veines pulmonaires. Face postérieure, devant l’œsophage.'],
    'left-ventricle': ['Pumps blood to the body. It has the thickest wall and forms the apex.', 'បូមឈាមទៅពាសពេញខ្លួន។ ជញ្ជាំងក្រាស់ជាងគេ និងបង្កើតចុងបេះដូង។', 'Éjecte vers le corps. Paroi la plus épaisse ; forme l’apex.'],
    'aorta': ['The main artery of the body: it rises from the left ventricle and arches over the left main bronchus.', 'សរសៃឈាមក្រហមធំបំផុត ចេញពី left ventricle ហើយកោងពីលើ left main bronchus។', 'Artère principale du corps : naît du ventricule gauche et enjambe la bronche souche gauche.'],
    'pulmonary-trunk': ['Carries low-oxygen blood from the right ventricle and divides into the two pulmonary arteries.', 'នាំឈាមខ្វះអុកស៊ីសែនពី right ventricle ហើយបែកជាសរសៃអាកទែរសួតពីរ។', 'Sort le sang désoxygéné du ventricule droit et se divise en deux artères pulmonaires.'],
    'vena-cava-superior': ['Returns blood from the head and arms to the right atrium.', 'នាំឈាមពីក្បាល និងដៃត្រឡប់ទៅ right atrium។', 'Ramène le sang de la tête et des bras à l’oreillette droite.'],
    'right-pulmonary-artery': ['Takes low-oxygen blood to the right lung (drawn blue). It runs behind the ascending aorta.', 'នាំឈាមខ្វះអុកស៊ីសែនទៅសួតស្តាំ (ពណ៌ខៀវ)។ ឆ្លងកាត់ខាងក្រោយ ascending aorta។', 'Porte le sang désoxygéné au poumon droit (en bleu), derrière l’aorte ascendante.'],
    'left-pulmonary-artery': ['Takes low-oxygen blood to the left lung (drawn blue) and arches over the left main bronchus.', 'នាំឈាមខ្វះអុកស៊ីសែនទៅសួតឆ្វេង (ពណ៌ខៀវ) ហើយកោងពីលើ left main bronchus។', 'Porte le sang désoxygéné au poumon gauche (en bleu) et enjambe la bronche souche gauche.'],
    'diaphragm': ['The main muscle of breathing, supplied by the phrenic nerves (C3 to C5).', 'សាច់ដុំដកដង្ហើមចម្បង បញ្ជាដោយសរសៃប្រសាទ phrenic (C3–C5)។', 'Principal muscle respiratoire, innervé par les nerfs phréniques (C3 à C5).'],
    'body-of-sternum': ['The long middle part of the breastbone.', 'ផ្នែកកណ្ដាលវែងនៃឆ្អឹងទ្រូង។', 'La partie moyenne, longue, du sternum.'],
    'manubrium-of-sternum': ['Top part of the breastbone. Its lower edge (the sternal angle) is level with about T4 to T5, near the carina.', 'ផ្នែកលើនៃឆ្អឹងទ្រូង។ គែមក្រោម (sternal angle) ស្មើប្រហែល T4–T5 ជិត carina។', 'Partie haute du sternum. Son bord inférieur (angle sternal) est vers T4-T5, près de la carène.'],
    'sinoatrial-sa-node': ['The natural pacemaker, high in the wall of the right atrium.', 'ឧបករណ៍កំណត់ចង្វាក់បេះដូងធម្មជាតិ នៅផ្នែកលើជញ្ជាំង right atrium។', 'Le pacemaker naturel, en haut de l’oreillette droite.'],
    'mitral-valve': ['Two-leaflet valve between the left atrium and left ventricle.', 'សន្ទះពីរស្លាបរវាង left atrium និង left ventricle។', 'Valve à deux feuillets entre oreillette et ventricule gauches.'],
    'tricuspid-valve': ['Three-leaflet valve between the right atrium and right ventricle.', 'សន្ទះបីស្លាបរវាង right atrium និង right ventricle។', 'Valve à trois feuillets entre oreillette et ventricule droits.']
  };

  /* segmental bronchus -> the atlas's short code and id, from its name "... of right lung (B6)" */
  const segCode = s => {
    const m = s.group === 'airway' && /segmental bronchus of (right|left) lung \(B([\d+B]+)\)/.exec(s.name);
    if (!m) return null;
    const side = m[1] === 'left' ? 'L' : 'R', num = m[2] === '1+B2' ? '1+2' : m[2];
    return { code: side + 'B' + num, id: side.toLowerCase() + 'b' + num.replace('+', '') };
  };

  /* ---------- data, kept while the app is open ---------- */
  const ok = r => { if (!r.ok) throw new Error(r.status + ' ' + r.url); return r; };
  let atlasPromise = null;
  const setCache = {}, imgCache = {};
  const loadAtlas = () => atlasPromise || (atlasPromise = fetch(DIR + 'atlas.json').then(ok).then(r => r.json()).catch(e => { atlasPromise = null; throw e; }));
  async function unzip(buf) {
    const head = new Uint8Array(buf, 0, 2);
    if (head[0] !== 0x1f || head[1] !== 0x8b) return buf; /* the server already unpacked it */
    return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  const loadSet = (name, rev) => setCache[name] || (setCache[name] = fetch(DIR + name + '.bin.gz?v=' + rev).then(ok).then(r => r.arrayBuffer()).then(unzip).catch(e => { delete setCache[name]; throw e; }));
  const loadImage = path => imgCache[path] || (imgCache[path] = fetch(DIR + path).then(ok).then(r => r.blob()).then(b => createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).catch(e => { delete imgCache[path]; throw e; }));

  function decodePart(buf, p) {
    const m = p.v, P = new Uint16Array(buf, p.at[0], m * 3), N = new Int8Array(buf, p.at[1], m * 3), T = new Uint16Array(buf, p.at[2], m * 2);
    const vb = new ArrayBuffer(m * 16), u = new Uint16Array(vb), n = new Int8Array(vb);
    for (let r = 0; r < 3; r++) { let acc = 0; for (let k = 0; k < m; k++) { acc = (acc + P[r * m + k]) & 65535; u[k * 8 + r] = acc; n[k * 16 + 8 + r] = N[r * m + k]; } }
    for (let r = 0; r < 2; r++) { let acc = 0; for (let k = 0; k < m; k++) { acc = (acc + T[r * m + k]) & 65535; u[k * 8 + 6 + r] = acc; } }
    const Ctor = p.wide ? Uint32Array : Uint16Array, I = new Ctor(buf, p.at[3], p.i), idx = new Ctor(p.i);
    let high = -1;
    for (let t = 0; t < p.i; t++) { const v = high + 1 - I[t]; idx[t] = v; if (v > high) high = v; }
    return { vb, idx };
  }

  /* ---------- shaders ---------- */
  const VS = '#version 300 es\nlayout(location = 0) in vec3 aPos; layout(location = 1) in vec3 aNrm; layout(location = 2) in vec2 aUv;\nuniform mat4 uMVP; uniform vec3 uMin; uniform vec3 uExt; uniform vec4 uUvT;\nout vec3 vP; out vec3 vN; out vec2 vUv;\nvoid main(){ vec3 p = uMin + aPos * uExt; vP = p; vN = aNrm; vUv = uUvT.xy + aUv * uUvT.zw; gl_Position = uMVP * vec4(p, 1.0); }';
  const FS = `#version 300 es
precision highp float;
in vec3 vP; in vec3 vN; in vec2 vUv;
uniform sampler2D uTex; uniform sampler2D uBump;
uniform float uHasTex, uHasBump, uRough, uCoat, uAlpha, uHi, uClipOn;
uniform vec4 uColor, uClip, uTint;
uniform vec3 uCam, uKey, uFill, uRim;
out vec4 o;
vec3 aces(vec3 c){ return clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0); }
float ggx(vec3 n, vec3 v, vec3 l, float rough){
  vec3 hv = normalize(v + l); float nh = max(dot(n, hv), 0.0), lh = max(dot(l, hv), 0.0);
  float a2 = pow(rough, 4.0), d = nh * nh * (a2 - 1.0) + 1.0;
  return a2 / (3.14159265 * d * d + 1e-6) * 0.25 / (max(lh * lh, 0.1) * (rough + 0.5)) * (0.04 + 0.96 * pow(1.0 - lh, 5.0)) * max(dot(n, l), 0.0);
}
void main(){
  vec3 dp1 = dFdx(vP), dp2 = dFdy(vP); vec2 du1 = dFdx(vUv), du2 = dFdy(vUv);
  if (uClipOn > 0.5 && dot(vP, uClip.xyz) > uClip.w) discard;
  vec3 V = normalize(uCam - vP), N = normalize(vN);
  vec3 alb = uColor.rgb;
  if (uHasTex > 0.5) alb *= texture(uTex, vUv).rgb;
  alb = mix(alb, uTint.rgb, uTint.a);
  if (!gl_FrontFacing) {
    /* the inside of a cut part: painted flat, so that it reads as a solid slice */
    if (uClipOn > 0.5) { o = vec4(pow(aces(alb * 0.72 + 0.02), vec3(1.0 / 2.2)), uAlpha); return; }
    N = -N;
  }
  if (uHasBump > 0.5) {
    vec3 n = texture(uBump, vUv).xyz * 2.0 - 1.0; n.y = -n.y; n.xy *= 0.85;
    vec3 a = cross(dp2, N), b = cross(N, dp1);
    vec3 T = a * du1.x + b * du2.x, B = a * du1.y + b * du2.y;
    float m = max(dot(T, T), dot(B, B));
    if (m > 1e-24) N = normalize(mat3(T * inversesqrt(m), B * inversesqrt(m), N) * n);
  }
  float r = clamp(uRough, 0.3, 1.0);
  vec3 amb = mix(vec3(0.17, 0.13, 0.12), vec3(0.40, 0.44, 0.52), 0.5 + 0.5 * N.y);
  float kw = clamp((dot(N, uKey) + 0.2) / 1.2, 0.0, 1.0);
  vec3 c = alb * (amb + vec3(1.0, 0.95, 0.88) * kw * 1.2 + vec3(0.62, 0.72, 0.90) * max(dot(N, uFill), 0.0) * 0.42);
  c += vec3(1.0, 0.97, 0.93) * (ggx(N, V, uKey, r) * 1.5 + ggx(N, V, uKey, 0.22) * uCoat * 0.7 + ggx(N, V, uFill, r) * 0.4);
  float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
  c += vec3(0.55, 0.66, 0.90) * fres * (0.08 + 0.30 * max(dot(N, uRim), 0.0));
  if (uHi > 0.5) c = mix(c, vec3(0.02, 0.45, 1.0), 0.5) + vec3(0.10, 0.50, 1.0) * fres * 0.8;
  float alpha = uAlpha < 0.999 ? min(1.0, uAlpha + fres * 0.30) : 1.0;
  o = vec4(pow(aces(c * 0.96), vec3(1.0 / 2.2)), alpha);
}`;
  const FS_ID = '#version 300 es\nprecision highp float;\nin vec3 vP; in vec3 vN; in vec2 vUv;\nuniform vec4 uId, uClip; uniform float uClipOn; out vec4 o;\nvoid main(){ if (uClipOn > 0.5 && dot(vP, uClip.xyz) > uClip.w) discard; o = uId; }';
  const VS_FULL = '#version 300 es\nout vec2 vUv; void main(){ vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
  const FS_BG = '#version 300 es\nprecision highp float;\nin vec2 vUv; uniform vec3 uA, uB; out vec4 o;\nvoid main(){ float d = length((vUv - vec2(0.5, 0.60)) * vec2(1.0, 1.1)) * 1.4; o = vec4(mix(uA, uB, smoothstep(0.0, 1.0, d)), 1.0); }';
  /* soft shadows where parts come close (screen-space ambient occlusion) */
  const FS_AO = `#version 300 es
precision highp float;
in vec2 vUv; uniform highp sampler2D uDepth; uniform vec4 uProj; uniform float uR; out vec4 o;
float lin(float d){ return 2.0 * uProj.x * uProj.y / (uProj.y + uProj.x - (d * 2.0 - 1.0) * (uProj.y - uProj.x)); }
vec3 at(vec2 uv){ float z = lin(texture(uDepth, uv).r); return vec3((uv.x * 2.0 - 1.0) * uProj.z * uProj.w * z, (uv.y * 2.0 - 1.0) * uProj.z * z, -z); }
void main(){
  if (texture(uDepth, vUv).r >= 0.99999) { o = vec4(1.0); return; }
  vec3 P = at(vUv); vec2 tx = 1.0 / vec2(textureSize(uDepth, 0));
  vec3 l = at(vUv - vec2(tx.x, 0.0)), r = at(vUv + vec2(tx.x, 0.0)), b = at(vUv - vec2(0.0, tx.y)), t = at(vUv + vec2(0.0, tx.y));
  vec3 dx = abs(r.z - P.z) < abs(P.z - l.z) ? r - P : P - l, dy = abs(t.z - P.z) < abs(P.z - b.z) ? t - P : P - b;
  vec3 N = normalize(cross(dx, dy));
  float sr = uR / (-P.z * uProj.z) * 0.5;
  float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, occ = 0.0;
  for (int i = 0; i < 16; i++) {
    float f = (float(i) + 0.5) / 16.0, ang = a0 + float(i) * 2.399963;
    vec3 v = at(vUv + vec2(cos(ang) / uProj.w, sin(ang)) * sr * sqrt(f)) - P; float d = length(v);
    occ += max(dot(N, v / max(d, 1e-6)) - 0.10, 0.0) * (1.0 - smoothstep(uR * 0.5, uR * 1.8, d));
  }
  o = vec4(vec3(clamp(1.0 - occ / 16.0 * 2.1, 0.0, 1.0)), 1.0);
}`;
  const FS_BLUR = '#version 300 es\nprecision highp float;\nin vec2 vUv; uniform sampler2D uTex; out vec4 o;\nvoid main(){ vec2 tx = 1.0 / vec2(textureSize(uTex, 0)); float s = 0.0; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) s += texture(uTex, vUv + vec2(float(i) + 0.5, float(j) + 0.5) * tx).r; o = vec4(vec3(mix(1.0, s / 16.0, 0.85)), 1.0); }';
  const FS_COPY = '#version 300 es\nprecision highp float;\nin vec2 vUv; uniform sampler2D uTex; out vec4 o;\nvoid main(){ o = vec4(texture(uTex, vUv).rgb, 1.0); }';

  /* ---------- matrices ---------- */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const persp = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; };
  const view = (eye, at) => { const f = norm(sub(at, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f); return { r, u, f, m: [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1] }; };
  const mmul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };

  /* ---------- the drawing engine for one canvas ---------- */
  function makeEngine(canvas, onTexture) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const program = (vs, fs, uniforms) => { const p = gl.createProgram(); gl.attachShader(p, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const U = {}; uniforms.forEach(n => { U[n] = gl.getUniformLocation(p, n); }); return { p, U }; };
    const geo = ['uMVP', 'uMin', 'uExt', 'uUvT', 'uClip', 'uClipOn'];
    const main = program(VS, FS, geo.concat(['uTex', 'uBump', 'uHasTex', 'uHasBump', 'uRough', 'uCoat', 'uAlpha', 'uHi', 'uColor', 'uTint', 'uCam', 'uKey', 'uFill', 'uRim']));
    const pickP = program(VS, FS_ID, geo.concat(['uId']));
    const bg = program(VS_FULL, FS_BG, ['uA', 'uB']), ao = program(VS_FULL, FS_AO, ['uDepth', 'uProj', 'uR']), blur = program(VS_FULL, FS_BLUR, ['uTex']), copy = program(VS_FULL, FS_COPY, ['uTex']);
    const empty = gl.createVertexArray();
    const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    const meshes = new Map(), textures = new Map();
    let targets = null, dead = false;

    function mesh(buf, part) {
      let m = meshes.get(part);
      if (m) return m;
      const d = decodePart(buf, part), vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, d.vb, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.UNSIGNED_SHORT, true, 16, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 8);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.UNSIGNED_SHORT, true, 16, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, d.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      m = { vao, vbo, ibo, n: part.i, type: part.wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
      meshes.set(part, m);
      return m;
    }
    /* a surface picture: null until it has arrived */
    function texture(path, colour) {
      if (!path) return null;
      let t = textures.get(path);
      if (t) return t.ready ? t.tex : null;
      t = { ready: false, tex: null };
      textures.set(path, t);
      loadImage(path).then(img => {
        if (dead) return;
        t.tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, colour ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
        t.ready = true;
        onTexture();
      }).catch(() => {});
      return null;
    }
    function makeTargets(w, hgt) {
      if (targets && targets.w === w && targets.h === hgt) return targets;
      freeTargets();
      const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
      const rb = (fmt, s) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (s) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, w, hgt); else gl.renderbufferStorage(gl.RENDERBUFFER, fmt, w, hgt); return r; };
      const tx = (fmt, format, type, filter) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, hgt, 0, format, type, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
      const fb = () => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); return f; };
      const T = { w, h: hgt, msColor: rb(gl.RGBA8, samples), msDepth: rb(gl.DEPTH_COMPONENT24, samples) };
      T.ms = fb(); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.msColor); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.msDepth);
      T.color = tx(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); T.depth = tx(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
      T.res = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.color, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, T.depth, 0);
      T.aoTex = tx(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
      T.ao = fb(); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, T.aoTex, 0);
      T.idColor = rb(gl.RGBA8); T.idDepth = rb(gl.DEPTH_COMPONENT24);
      T.id = fb(); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.idColor); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.idDepth);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      targets = T;
      return T;
    }
    function freeTargets() {
      if (!targets) return;
      const T = targets; targets = null;
      [T.ms, T.res, T.ao, T.id].forEach(f => gl.deleteFramebuffer(f));
      [T.msColor, T.msDepth, T.idColor, T.idDepth].forEach(r => gl.deleteRenderbuffer(r));
      [T.color, T.depth, T.aoTex].forEach(t => gl.deleteTexture(t));
    }
    const geometry = (U, frame, p) => { gl.uniform3fv(U.uMin, p.min); gl.uniform3fv(U.uExt, p.ext); gl.uniform4f(U.uUvT, p.uvMin[0], p.uvMin[1], p.uvExt[0], p.uvExt[1]); };
    const full = () => { gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const drawMesh = m => { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.n, m.type, 0); };

    function solid(item) {
      const U = main.U;
      for (const p of item.parts) {
        geometry(U, null, p);
        const t = texture(p.tex, true), b = texture(p.bump, false);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b);
        gl.uniform1f(U.uHasTex, t ? 1 : 0); gl.uniform1f(U.uHasBump, b ? 1 : 0);
        gl.uniform4fv(U.uColor, p.color); gl.uniform1f(U.uRough, p.rough); gl.uniform1f(U.uCoat, p.coat);
        drawMesh(mesh(item.buf, p));
      }
    }

    /* frame: { w, h, mvp, eye, key, fill, rim, clip, clipOn, bgA, bgB, near, far, tanY, aoR }, items: [{ parts, buf, alpha, hi, tint, dist }] */
    function render(frame, items) {
      if (dead) return;
      const T = makeTargets(frame.w, frame.h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
      gl.viewport(0, 0, T.w, T.h);
      gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(bg.p); gl.uniform3fv(bg.U.uA, frame.bgA); gl.uniform3fv(bg.U.uB, frame.bgB); full();
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      const U = main.U;
      gl.useProgram(main.p);
      gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uBump, 1);
      gl.uniformMatrix4fv(U.uMVP, false, frame.mvp); gl.uniform3fv(U.uCam, frame.eye); gl.uniform3fv(U.uKey, frame.key); gl.uniform3fv(U.uFill, frame.fill); gl.uniform3fv(U.uRim, frame.rim);
      gl.uniform4fv(U.uClip, frame.clip); gl.uniform1f(U.uClipOn, frame.clipOn ? 1 : 0);
      const look = it => { gl.uniform1f(U.uAlpha, it.alpha); gl.uniform1f(U.uHi, it.hi ? 1 : 0); gl.uniform4fv(U.uTint, it.tint || [0, 0, 0, 0]); };
      for (const it of items) if (it.alpha >= 1) { look(it); solid(it); }

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.res);
      gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ao); gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.depth);
      gl.useProgram(ao.p); gl.uniform1i(ao.U.uDepth, 0); gl.uniform4f(ao.U.uProj, frame.near, frame.far, frame.tanY, T.w / T.h); gl.uniform1f(ao.U.uR, frame.aoR); full();
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR);
      gl.bindTexture(gl.TEXTURE_2D, T.aoTex); gl.useProgram(blur.p); gl.uniform1i(blur.U.uTex, 0); full();

      const clear = items.filter(it => it.alpha < 1).sort((a, b) => b.dist - a.dist);
      if (clear.length) {
        gl.enable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.CULL_FACE);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
        gl.useProgram(main.p);
        for (const it of clear) { look(it); gl.cullFace(gl.FRONT); solid(it); gl.cullFace(gl.BACK); solid(it); }
        gl.disable(gl.CULL_FACE); gl.depthMask(true);
      }
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.res);
      gl.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, T.w, T.h);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.color);
      gl.useProgram(copy.p); gl.uniform1i(copy.U.uTex, 0); full();
      gl.bindVertexArray(null);
    }

    /* which item is under the pixel (px from the left, py from the bottom); see-through ones only if nothing solid is there */
    function pick(frame, items, px, py) {
      if (dead || !targets) return -1;
      const T = targets, U = pickP.U, out = new Uint8Array(4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.id);
      gl.viewport(0, 0, T.w, T.h);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.SCISSOR_TEST); gl.scissor(px, py, 1, 1);
      gl.useProgram(pickP.p);
      gl.uniformMatrix4fv(U.uMVP, false, frame.mvp); gl.uniform4fv(U.uClip, frame.clip); gl.uniform1f(U.uClipOn, frame.clipOn ? 1 : 0);
      let found = -1;
      for (const solidPass of [true, false]) {
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        items.forEach((it, i) => {
          if ((it.alpha >= 1) !== solidPass) return;
          const id = i + 1;
          gl.uniform4f(U.uId, (id & 255) / 255, (id >> 8 & 255) / 255, 0, 1);
          for (const p of it.parts) { geometry(U, null, p); drawMesh(mesh(it.buf, p)); }
        });
        gl.readPixels(px, py, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out);
        const id = out[0] + (out[1] << 8);
        if (id) { found = id - 1; break; }
      }
      gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return found;
    }
    /* the whole picture as item numbers, at half size: which parts can be seen, and where (see-through ones only where
       nothing solid is) */
    function idMap(frame, items) {
      if (dead || !targets) return null;
      const T = targets, U = pickP.U, w = Math.max(1, T.w >> 1), hgt = Math.max(1, T.h >> 1), data = new Uint8Array(w * hgt * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.id);
      gl.viewport(0, 0, w, hgt);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(pickP.p);
      gl.uniformMatrix4fv(U.uMVP, false, frame.mvp); gl.uniform4fv(U.uClip, frame.clip); gl.uniform1f(U.uClipOn, frame.clipOn ? 1 : 0);
      const put = (it, i) => { const id = i + 1; gl.uniform4f(U.uId, (id & 255) / 255, (id >> 8 & 255) / 255, 0, 1); for (const p of it.parts) { geometry(U, null, p); drawMesh(mesh(it.buf, p)); } };
      items.forEach((it, i) => { if (it.alpha >= 1) put(it, i); });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE_MINUS_DST_ALPHA, gl.ONE); gl.disable(gl.DEPTH_TEST);
      items.forEach((it, i) => { if (it.alpha < 1) put(it, i); });
      gl.readPixels(0, 0, w, hgt, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.disable(gl.BLEND); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { w, h: hgt, data };
    }
    function free() {
      dead = true;
      const lose = gl.getExtension('WEBGL_lose_context');
      meshes.clear(); textures.clear();
      if (lose) lose.loseContext();
    }
    return { gl, render, pick, idMap, free };
  }

  /* ---------- the page ---------- */
  views.explore = main => {
    let dead = false, atlas = null, engine = null, raf = 0, frame = null, items = [];
    const bufs = {}, waiting = {};
    const S = {
      scene: 'chest', st: {}, lungs: 'solid', heartOpen: false, xray: false, sel: null, mode: 'select', labels: true, drawing: false, spin: false,
      cutOn: false, cutAxis: 'front', cut: 0.45, yaw: 0, pitch: 0.06, dist: 1, target: [0, 1.28, 0], radius: 0.25, history: [], quiz: null
    };
    let byId = {};

    const btn = (label, onclick, cls, extra) => h('button', Object.assign({ type: 'button', class: 'x3-btn' + (cls ? ' ' + cls : ''), onclick }, extra || {}), label);
    const canvas = h('canvas', { class: 'x3-gl', tabindex: '0', 'aria-label': x('title') });
    const overlay = h('canvas', { class: 'x3-over' });
    const wait = h('p', { class: 'x3-wait', role: 'status' }, x('loading'));
    const cardBox = h('div', { class: 'x3-card', hidden: true });
    const quizBox = h('div', { class: 'x3-quiz', hidden: true, role: 'status' });

    const modeButtons = {};
    ['select', 'hide', 'fade'].forEach(m => { modeButtons[m] = btn(x(m), () => setMode(m)); });
    const isolateBtn = btn(x('isolate'), () => { if (S.sel) isolate(S.sel); });
    const xrayBtn = btn(x('xray'), () => { S.xray = !S.xray; sync(); });
    const labelsBtn = btn(x('labels'), () => { S.labels = !S.labels; sync(); });
    const cutBtn = btn(x('cut'), () => { S.cutOn = !S.cutOn; sync(); });
    const drawBtn = btn(x('draw'), () => { S.drawing = !S.drawing; S.spin = false; sync(); });
    const clearBtn = btn(x('clear'), () => { strokes.length = 0; paintOverlay(); });
    const quizBtn = btn(x('quiz'), () => { if (S.quiz) endQuiz(); else startQuiz(); });
    const undoBtn = btn(x('undo'), () => undo());
    const resetBtn = btn(x('reset'), () => applyScene(S.scene));
    const tools = h('div', { class: 'x3-tools' }, modeButtons.select, modeButtons.hide, modeButtons.fade, isolateBtn, xrayBtn, labelsBtn, cutBtn, drawBtn, clearBtn, quizBtn, undoBtn, resetBtn);

    const look = (yaw, pitch) => () => { S.yaw = yaw; S.pitch = pitch; S.spin = false; moved(); };
    const spinBtn = btn(x('spin'), () => { S.spin = !S.spin; sync(); });
    const stageEl = h('div', { class: 'x3-stage' });
    const viewsBar = h('div', { class: 'x3-views' }, btn(x('front'), look(0, 0.06)), btn(x('back'), look(Math.PI, 0.06)), btn(x('right'), look(-Math.PI / 2, 0.06)), btn(x('left'), look(Math.PI / 2, 0.06)), spinBtn,
      btn('+', () => { S.dist *= 0.82; moved(); }, '', { 'aria-label': 'zoom in' }), btn('−', () => { S.dist /= 0.82; moved(); }, '', { 'aria-label': 'zoom out' }),
      btn('⛶', () => { if (document.fullscreenElement) document.exitFullscreen(); else if (stageEl.requestFullscreen) stageEl.requestFullscreen(); }, '', { title: x('full'), 'aria-label': x('full') }));

    const cutRange = h('input', { type: 'range', min: '0', max: '100', value: '45', 'aria-label': x('cut'), oninput: e => { S.cut = e.target.value / 100; draw(); } });
    const axisButtons = {};
    [['front', 'cutFront'], ['top', 'cutTop'], ['side', 'cutSide']].forEach(([a, w]) => { axisButtons[a] = btn(x(w), () => { S.cutAxis = a; sync(); }); });
    const cutBar = h('div', { class: 'x3-cutbar', hidden: true }, axisButtons.front, axisButtons.top, axisButtons.side, cutRange);
    stageEl.append(canvas, overlay, wait, tools, viewsBar, cutBar, cardBox, quizBox);

    const sceneButtons = {};
    const sceneBar = h('div', { class: 'x3-scenes' }, Object.entries(SCENES).map(([k, sc]) => (sceneButtons[k] = btn(L(sc.name), () => applyScene(k)))));

    const lungButtons = {}, heartButtons = {};
    ['solid', 'see', 'segments'].forEach(v => { lungButtons[v] = btn(x(v), () => { remember(); S.lungs = v; showGroup('lungs'); sync(); }); });
    heartButtons.closed = btn(x('closed'), () => { remember(); S.heartOpen = false; showGroup('heart'); sync(); });
    heartButtons.open = btn(x('open'), () => { remember(); S.heartOpen = true; showGroup('heart'); showGroup('heartin'); sync(); });
    const searchBox = h('input', { type: 'search', class: 'x3-search', placeholder: x('search'), 'aria-label': x('search'), oninput: () => filterTree() });
    const treeEl = h('div', { class: 'x3-tree' });
    const side = h('aside', { class: 'x3-side' },
      h('div', { class: 'x3-row' }, h('span', {}, x('lungsAs')), lungButtons.solid, lungButtons.see, lungButtons.segments),
      h('div', { class: 'x3-row' }, h('span', {}, x('heartAs')), heartButtons.closed, heartButtons.open),
      searchBox, treeEl);

    const credit = h('p', { class: 'x3-credit' });
    main.append(h('div', { class: 'x3' },
      h('h1', {}, x('title')), h('p', { class: 'muted' }, x('help')), sceneBar,
      h('div', { class: 'x3-grid' }, stageEl, side), credit));

    /* ----- state ----- */
    const variantOf = s => s.alt.segments && S.lungs === 'segments' ? 'segments' : s.alt.open && S.heartOpen ? 'open' : '';
    const dataOf = s => { const v = variantOf(s); return v ? s.alt[v] : s; };
    function alphaOf(s) {
      if (!S.st[s.id]) return 0;
      if (s.id === S.sel && S.st[s.id] === 1) return 1;
      if (S.xray) return 0.13;
      if (S.st[s.id] === 2) return 0.14;
      if (s.group === 'lungs' && S.lungs === 'see') return 0.2;
      return 1;
    }
    const snapshot = () => ({ st: Object.assign({}, S.st), lungs: S.lungs, heartOpen: S.heartOpen, sel: S.sel });
    function remember() { S.history.push(snapshot()); if (S.history.length > 60) S.history.shift(); }
    function undo() { const p = S.history.pop(); if (!p) return; S.st = p.st; S.lungs = p.lungs; S.heartOpen = p.heartOpen; S.sel = p.sel; sync(); }
    function showGroup(g) { atlas.structures.forEach(s => { if (s.group === g && !S.st[s.id]) S.st[s.id] = 1; }); }
    function setMode(m) { S.mode = m; S.drawing = false; sync(); }

    function bounds(list) {
      const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      list.forEach(s => { for (let r = 0; r < 3; r++) { lo[r] = Math.min(lo[r], s.min[r]); hi[r] = Math.max(hi[r], s.max[r]); } });
      return { lo, hi, mid: [0, 1, 2].map(r => (lo[r] + hi[r]) / 2), size: [0, 1, 2].map(r => hi[r] - lo[r]) };
    }
    function fit(list) {
      if (!list.length) return;
      const b = bounds(list);
      S.target = b.mid;
      S.radius = Math.max(0.012, Math.hypot(b.size[0], b.size[1], b.size[2]) / 2);
      const rect = stageEl.getBoundingClientRect(), asp = (rect.width || 800) / (rect.height || 600);
      const half = Math.max(b.size[1] / 2 * 1.2, Math.max(b.size[0], b.size[2]) / 2 * 1.08 / asp);
      S.dist = half / Math.tan(FOV / 2) + Math.max(b.size[0], b.size[2]) / 2;
    }
    const FOV = 26 * Math.PI / 180;

    function applyScene(name) {
      const sc = SCENES[name];
      if (!sc || !atlas) return;
      if (S.quiz) endQuiz();
      S.scene = name; S.lungs = sc.lungs || 'solid'; S.heartOpen = !!sc.heartOpen; S.xray = false; S.sel = null; S.cutOn = false; S.history = []; S.yaw = 0; S.pitch = 0.06; S.mode = 'select'; S.drawing = false;
      strokes.length = 0;
      seen = {};
      atlas.structures.forEach(s => {
        S.st[s.id] = sc.groups.includes(s.group) || (sc.ids || []).includes(s.id) ? 1 : (sc.faded || []).includes(s.group) ? 2 : 0;
      });
      fit(atlas.structures.filter(s => S.st[s.id] === 1 && (!sc.focus || sc.focus.includes(s.group))));
      sync();
    }

    function isolate(id) {
      remember();
      atlas.structures.forEach(s => { S.st[s.id] = s.id === id ? 1 : 0; });
      S.xray = false;
      fit([byId[id]]);
      sync();
    }
    function select(id, focus) {
      S.sel = id;
      if (id && focus) { if (!S.st[id]) { remember(); S.st[id] = 1; } fit([byId[id]]); }
      sync();
    }
    function setState(id, v) { remember(); S.st[id] = v; if (v !== 1 && S.sel === id) S.sel = null; sync(); }

    /* ----- what is drawn ----- */
    function need(set) {
      if (bufs[set] || waiting[set]) return;
      waiting[set] = true; wait.hidden = false;
      loadSet(set, atlas.sizes[set].rev).then(b => { if (dead) return; bufs[set] = b; delete waiting[set]; wait.hidden = !Object.keys(waiting).length; draw(); })
        .catch(() => { if (!dead) { wait.hidden = false; wait.textContent = x('failed'); } });
    }
    function buildItems() {
      items = [];
      atlas.structures.forEach(s => {
        const alpha = alphaOf(s);
        if (!alpha) return;
        const d = dataOf(s);
        if (!d.parts.length) return;
        if (!bufs[d.set]) { need(d.set); return; }
        const tint = S.quiz && S.quiz.right === s.id ? [0.0, 0.5, 0.15, 0.6] : null;
        items.push({ id: s.id, parts: d.parts, buf: bufs[d.set], alpha, hi: S.sel === s.id && !tint, tint });
      });
    }

    function camera() {
      const rect = stageEl.getBoundingClientRect();
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (rect.width * rect.height * dpr * dpr > 2600000) dpr = Math.sqrt(2600000 / (rect.width * rect.height));
      const w = Math.max(2, Math.round(rect.width * dpr)), hgt = Math.max(2, Math.round(rect.height * dpr));
      const cp = Math.cos(S.pitch), eye = [S.target[0] + S.dist * Math.sin(S.yaw) * cp, S.target[1] + S.dist * Math.sin(S.pitch), S.target[2] + S.dist * Math.cos(S.yaw) * cp];
      const V = view(eye, S.target), near = Math.max(0.005, S.dist - S.radius * 4), far = S.dist + Math.max(1, S.radius * 6);
      const mvp = mmul(persp(FOV, w / hgt, near, far), V.m);
      const mix = (r, u, b) => norm([0, 1, 2].map(i => V.r[i] * r + V.u[i] * u - V.f[i] * b));
      const vis = atlas.structures.filter(s => S.st[s.id] === 1);
      const bb = bounds(vis.length ? vis : atlas.structures.filter(s => s.group !== 'alveoli'));
      let clip = [0, 0, 1, 1e9];
      if (S.cutOn) {
        const ax = S.cutAxis === 'top' ? 1 : S.cutAxis === 'side' ? 0 : 2, at = bb.hi[ax] - (bb.hi[ax] - bb.lo[ax]) * S.cut;
        clip = [ax === 0 ? 1 : 0, ax === 1 ? 1 : 0, ax === 2 ? 1 : 0, at];
      }
      const light = document.documentElement.dataset.theme === 'light';
      return {
        w, h: hgt, dpr, mvp, eye, near, far, tanY: Math.tan(FOV / 2), aoR: Math.max(0.006, Math.min(0.022, S.radius * 0.06)) * (S.scene === 'alveoli' ? 3 : 1),
        key: mix(-0.55, 0.62, 0.75), fill: mix(0.85, 0.05, 0.4), rim: mix(0.2, 0.6, -0.8), clip, clipOn: S.cutOn,
        bgA: light ? [0.97, 0.975, 0.985] : [0.14, 0.18, 0.27], bgB: light ? [0.80, 0.83, 0.88] : [0.035, 0.05, 0.09], cssW: rect.width, cssH: rect.height
      };
    }

    function paint() {
      raf = 0;
      if (dead || !atlas || !engine) return;
      if (S.spin) S.yaw += 0.008;
      buildItems();
      frame = camera();
      if (canvas.width !== frame.w || canvas.height !== frame.h) { canvas.width = frame.w; canvas.height = frame.h; overlay.width = frame.w; overlay.height = frame.h; }
      items.forEach(it => { const s = byId[it.id]; it.dist = Math.hypot(...[0, 1, 2].map(r => (s.min[r] + s.max[r]) / 2 - frame.eye[r])); });
      engine.render(frame, items);
      paintOverlay();
      lookLater();
      if (S.spin) draw();
    }
    function draw() { if (!raf && !dead) raf = requestAnimationFrame(paint); }

    /* ----- names on the picture, and the drawing pen ----- */
    const strokes = [];
    let labelBoxes = [];
    function labelIds() {
      const sc = SCENES[S.scene], out = [];
      if (S.labels && !S.quiz) {
        sc.labels.forEach(id => {
          if (id === '@segments') atlas.structures.forEach(s => { if (segCode(s)) out.push(s.id); });
          else if (id === '@group') atlas.structures.forEach(s => { if (sc.groups.includes(s.group)) out.push(s.id); });
          else out.push(id);
        });
      }
      if (S.sel && !out.includes(S.sel) && !S.quiz) out.push(S.sel);
      return out.filter(id => byId[id] && S.st[id] === 1);
    }
    /* on a phone the long names are written the short way */
    const SHORT = { 'superior-lobe-of-right-lung': 'RUL', 'middle-lobe-of-right-lung': 'RML', 'inferior-lobe-of-right-lung': 'RLL', 'superior-lobe-of-left-lung': 'LUL', 'inferior-lobe-of-left-lung': 'LLL',
      'anterior-interventricular-artery-lad': 'LAD', 'right-coronary-artery': 'RCA', 'vena-cava-superior': 'SVC', 'vena-cava-inferior': 'IVC' };
    const shortName = (s, narrow) => {
      const c = segCode(s);
      if (c) return c.code;
      if (!narrow) return s.name;
      return SHORT[s.id] || s.name.replace(/pulmonary/i, m => (m[0] === 'P' ? 'Pulm.' : 'pulm.')).replace(/ muscles?\b/, ' m.').replace('(right)', '(R)').replace('(left)', '(L)');
    };

    /* where each name's line should end: a point of the part that can be seen now (worked out once the view is still) */
    const samples = new Map();
    let seen = {}, seenTimer = 0, lastLook = 0;
    function samplePoints(it) {
      let out = samples.get(it.parts);
      if (out) return out;
      out = [];
      for (const p of it.parts) {
        const m = p.v, P = new Uint16Array(it.buf, p.at[0], m * 3), step = Math.max(1, Math.floor(m / 90));
        const acc = [0, 0, 0];
        for (let k = 0; k < m; k++) {
          for (let r = 0; r < 3; r++) acc[r] = (acc[r] + P[r * m + k]) & 65535;
          if (k % step === 0) out.push([0, 1, 2].map(r => p.min[r] + acc[r] / 65535 * p.ext[r]));
        }
      }
      samples.set(it.parts, out);
      return out;
    }
    const project = (p, M) => {
      const cw = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15];
      return cw <= 0 ? null : [(M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12]) / cw * 0.5 + 0.5, (M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13]) / cw * 0.5 + 0.5];
    };
    function findVisible() {
      clearTimeout(seenTimer); seenTimer = 0;
      if (dead || !frame || !engine) return;
      const ids = labelIds();
      if (!ids.length) return;
      const map = engine.idMap(frame, items);
      if (!map) return;
      const n = items.length + 1, count = new Float64Array(n), sx = new Float64Array(n), sy = new Float64Array(n), d = map.data;
      for (let y = 0, o = 0; y < map.h; y++) for (let px = 0; px < map.w; px++, o += 4) { const id = d[o] + (d[o + 1] << 8); if (id && id < n) { count[id]++; sx[id] += px; sy[id] += y; } }
      const at = (px, y) => { if (px < 0 || y < 0 || px >= map.w || y >= map.h) return 0; const o = (y * map.w + px) * 4; return d[o] + (d[o + 1] << 8); };
      const next = {};
      ids.forEach(id => {
        const i = items.findIndex(it => it.id === id) + 1;
        if (!i) return;
        if (count[i] < 3) { next[id] = { hidden: true }; return; }
        const cx = sx[i] / count[i], cy = sy[i] / count[i];
        let best = null, bd = Infinity;
        for (const p of samplePoints(items[i - 1])) {
          const q = project(p, frame.mvp);
          if (!q) continue;
          const px = Math.floor(q[0] * map.w), y = Math.floor(q[1] * map.h);
          if (at(px, y) !== i && at(px + 1, y) !== i && at(px - 1, y) !== i && at(px, y + 1) !== i && at(px, y - 1) !== i) continue;
          const dist = (px - cx) ** 2 + (y - cy) ** 2;
          if (dist < bd) { bd = dist; best = p; }
        }
        next[id] = { p: best };
      });
      seen = next;
      lastLook = performance.now();
      paintOverlay();
    }
    function lookLater() {
      if (S.spin) { if (performance.now() - lastLook > 500) findVisible(); return; }
      clearTimeout(seenTimer);
      seenTimer = setTimeout(findVisible, 130);
    }
    function paintOverlay() {
      const g = overlay.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, overlay.width, overlay.height);
      labelBoxes = [];
      if (!frame || !atlas) return;
      const W2 = frame.cssW, H2 = frame.cssH, M = frame.mvp;
      g.setTransform(frame.dpr, 0, 0, frame.dpr, 0, 0);
      const pts = labelIds().map(id => {
        const found = seen[id] || {}, q = project(found.p || byId[id].anchor, M);
        if (!q) return null;
        const sx = q[0] * W2, sy = (1 - q[1]) * H2;
        return sx < 0 || sx > W2 || sy < 0 || sy > H2 ? null : { id, sx, sy, hidden: !!found.hidden };
      }).filter(Boolean);
      g.font = '600 12px system-ui, "Noto Sans Khmer", sans-serif';
      g.textBaseline = 'middle';
      const narrow = W2 < 560, top = tools.offsetHeight + 16, bottom = H2 - (narrow ? 52 : 14), step = 22, dark = document.documentElement.dataset.theme !== 'light';
      /* keep the names clear of the card or the quiz box */
      const box = !cardBox.hidden ? cardBox : !quizBox.hidden ? quizBox : null;
      const under = p => box && p.sx < box.offsetLeft + box.offsetWidth && p.sy > box.offsetTop;
      const shown = pts.filter(p => !under(p));
      const sides = [shown.filter(p => p.sx < W2 / 2), shown.filter(p => p.sx >= W2 / 2)];
      sides.forEach((list, right) => {
        list.sort((a, b) => a.sy - b.sy);
        const low = box && (narrow || !right) ? Math.min(bottom, box.offsetTop - 14) : bottom;
        const max = Math.max(1, Math.floor((low - top) / step));
        /* too many names for the room there is: the chosen one stays */
        if (list.length > max) { const chosen = list.findIndex(p => p.id === S.sel); if (chosen >= max) list[max - 1] = list[chosen]; list.length = max; }
        let y = top;
        list.forEach(p => { p.ly = Math.max(y, p.sy); y = p.ly + step; });
        let limit = low;
        for (let i = list.length - 1; i >= 0; i--) { if (list[i].ly > limit) list[i].ly = limit; limit = list[i].ly - step; }
        list.forEach(p => {
          let text = shortName(byId[p.id], narrow);
          const maxW = narrow ? 120 : 230;
          if (g.measureText(text).width > maxW) { while (text.length > 4 && g.measureText(text + '…').width > maxW) text = text.slice(0, -1); text += '…'; }
          const tw = g.measureText(text).width + 14, bx = right ? W2 - tw - (narrow ? 6 : 58) : 8, ex = right ? bx : bx + tw;
          /* a dashed line and an open dot: the part is behind something */
          g.strokeStyle = dark ? '#c9d4e8' : '#3b4356'; g.lineWidth = 1.1; g.setLineDash(p.hidden ? [4, 4] : []); g.beginPath(); g.moveTo(ex, p.ly); g.lineTo(p.sx, p.sy); g.stroke(); g.setLineDash([]);
          g.fillStyle = p.hidden ? '#fff' : '#e0403a'; g.beginPath(); g.arc(p.sx, p.sy, 3.2, 0, 7); g.fill(); g.strokeStyle = p.hidden ? '#e0403a' : '#fff'; g.lineWidth = 1.3; g.stroke();
          g.fillStyle = p.id === S.sel ? '#0a6cff' : '#ffffffee'; g.beginPath(); if (g.roundRect) g.roundRect(bx, p.ly - 10, tw, 20, 6); else g.rect(bx, p.ly - 10, tw, 20); g.fill();
          g.fillStyle = p.id === S.sel ? '#fff' : '#152238'; g.fillText(text, bx + 7, p.ly + 0.5);
          labelBoxes.push({ id: p.id, x: bx, y: p.ly - 10, w: tw, h: 20 });
        });
      });
      g.strokeStyle = '#ffd60a'; g.lineWidth = 3.5; g.lineCap = g.lineJoin = 'round';
      strokes.forEach(st => { g.beginPath(); st.forEach((p, i) => (i ? g.lineTo(p[0] * W2, p[1] * H2) : g.moveTo(p[0] * W2, p[1] * H2))); g.stroke(); });
    }
    function moved() { strokes.length = 0; draw(); }

    /* ----- the card for the chosen part ----- */
    function showCard() {
      const s = S.sel && byId[S.sel];
      cardBox.hidden = !s || !!S.quiz;
      if (cardBox.hidden) return;
      const seg = segCode(s), note = NOTES[s.id];
      const info = seg && window.AIRWAY && AIRWAY.cards[seg.id] ? UI.card(seg.id) : null;
      cardBox.textContent = '';
      cardBox.append(
        h('button', { type: 'button', class: 'x3-x', 'aria-label': 'close', onclick: () => select(null) }, '×'),
        h('div', { class: 'x3-kind' }, groupName(s.group)),
        h('h3', { 'data-notr': '' }, seg ? seg.code + ' · ' : '', s.name),
        note ? h('p', {}, L(note)) : null,
        info && info.look ? h('p', {}, h('b', {}, x('scope') + ' '), info.look) : null,
        info && info.problems ? h('p', {}, h('b', {}, x('watch') + ' '), info.problems) : null,
        h('div', { class: 'x3-row' }, btn(x('focus'), () => { fit([s]); moved(); }), btn(x('hide'), () => setState(s.id, 0)), btn(x('fade'), () => setState(s.id, 2)), btn(x('isolate'), () => isolate(s.id)),
          info ? h('a', { class: 'x3-btn go', href: '#/atlas/' + seg.id }, x('atlas')) : null));
    }

    /* ----- quiz ----- */
    function quizPool() {
      const sc = SCENES[S.scene], out = [];
      sc.labels.forEach(id => {
        if (id === '@segments') atlas.structures.forEach(s => { if (segCode(s)) out.push(s.id); });
        else if (id === '@group') atlas.structures.forEach(s => { if (sc.groups.includes(s.group)) out.push(s.id); });
        else out.push(id);
      });
      return out.filter(id => byId[id] && S.st[id] === 1);
    }
    function startQuiz() {
      const pool = UI.shuffle(quizPool()).slice(0, 10);
      if (!pool.length) return;
      S.quiz = { list: pool, at: 0, score: 0, answered: false, right: null, was: null };
      S.mode = 'select'; S.drawing = false; S.sel = null; S.xray = false; strokes.length = 0;
      showQuiz(); sync();
    }
    function endQuiz() { S.quiz = null; S.sel = null; quizBox.hidden = true; sync(); }
    function showQuiz() {
      const q = S.quiz;
      quizBox.hidden = false; quizBox.textContent = '';
      if (q.at >= q.list.length) { quizBox.append(h('b', {}, x('done') + ': ' + q.score + ' / ' + q.list.length), btn(x('end'), endQuiz)); return; }
      const s = byId[q.list[q.at]], seg = segCode(s);
      quizBox.append(h('b', { 'data-notr': '' }, x('tap') + ' ' + (seg ? seg.code + ' · ' : '') + s.name), h('span', {}, x('score') + ' ' + q.score + ' · ' + (q.at + 1) + '/' + q.list.length),
        q.answered ? h('span', { class: q.was ? 'ok' : 'no' }, q.was ? x('good') : x('bad')) : null,
        q.answered ? btn(x('next'), () => { q.at++; q.answered = false; q.right = null; S.sel = null; showQuiz(); sync(); }, 'go') : null, btn(x('end'), endQuiz));
    }
    function answer(id) {
      const q = S.quiz;
      if (!q || q.answered || q.at >= q.list.length) return;
      const want = q.list[q.at];
      q.answered = true; q.was = id === want;
      if (q.was) { q.score++; q.right = want; S.sel = null; } else S.sel = want;
      showQuiz(); sync();
    }

    /* ----- the list ----- */
    let rows = [], heads = [];
    function buildTree() {
      treeEl.textContent = ''; rows = []; heads = [];
      GROUPS.forEach(([g]) => {
        const list = atlas.structures.filter(s => s.group === g);
        if (!list.length) return;
        const body = h('div', { class: 'x3-items', hidden: true });
        const check = h('input', { type: 'checkbox', 'aria-label': groupName(g), onchange: e => { remember(); list.forEach(s => { S.st[s.id] = e.target.checked ? 1 : 0; }); if (e.target.checked && g === 'alveoli') fit(list); sync(); } });
        const open = h('button', { type: 'button', class: 'x3-grp', 'aria-expanded': 'false', onclick: () => { body.hidden = !body.hidden; open.setAttribute('aria-expanded', String(!body.hidden)); } }, h('span', {}, groupName(g)), h('small', {}, String(list.length)));
        heads.push({ g, list, check, body, open });
        list.slice().sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true })).forEach(s => {
          const eye = h('button', { type: 'button', class: 'x3-eye', 'aria-label': x('hide') + ' ' + s.name, onclick: () => setState(s.id, S.st[s.id] ? 0 : 1) });
          const name = h('button', { type: 'button', class: 'x3-name', 'data-notr': '', onclick: () => select(s.id, true) }, s.name);
          const row = h('div', { class: 'x3-item' }, eye, name);
          const c = segCode(s);
          rows.push({ s, row, eye, body, find: (s.name + ' ' + (c ? c.code : '')).toLowerCase() });
          body.append(row);
        });
        treeEl.append(h('div', { class: 'x3-group' }, h('div', { class: 'x3-ghead' }, check, open), body));
      });
    }
    function filterTree() {
      const q = searchBox.value.trim().toLowerCase();
      rows.forEach(r => { r.row.hidden = !!q && !r.find.includes(q); });
      heads.forEach(hd => {
        const any = rows.some(r => r.body === hd.body && !r.row.hidden);
        hd.body.parentNode.hidden = !any;
        hd.body.hidden = q ? !any : hd.open.getAttribute('aria-expanded') !== 'true';
      });
    }
    function sync() {
      if (!atlas) return;
      Object.entries(modeButtons).forEach(([k, b]) => b.classList.toggle('on', S.mode === k && !S.drawing));
      Object.entries(sceneButtons).forEach(([k, b]) => b.classList.toggle('on', S.scene === k));
      Object.entries(lungButtons).forEach(([k, b]) => b.classList.toggle('on', S.lungs === k));
      heartButtons.closed.classList.toggle('on', !S.heartOpen); heartButtons.open.classList.toggle('on', S.heartOpen);
      Object.entries(axisButtons).forEach(([k, b]) => b.classList.toggle('on', S.cutAxis === k));
      xrayBtn.classList.toggle('on', S.xray); labelsBtn.classList.toggle('on', S.labels); cutBtn.classList.toggle('on', S.cutOn); drawBtn.classList.toggle('on', S.drawing); quizBtn.classList.toggle('on', !!S.quiz); spinBtn.classList.toggle('on', S.spin);
      clearBtn.hidden = !S.drawing; cutBar.hidden = !S.cutOn;
      isolateBtn.disabled = !S.sel || !!S.quiz; undoBtn.disabled = !S.history.length || !!S.quiz;
      overlay.classList.toggle('pen', S.drawing);
      rows.forEach(r => { const v = S.st[r.s.id]; r.eye.textContent = v === 2 ? '◐' : v ? '●' : '○'; r.row.classList.toggle('off', !v); r.row.classList.toggle('sel', S.sel === r.s.id); });
      heads.forEach(hd => { const on = hd.list.filter(s => S.st[s.id]).length; hd.check.checked = on === hd.list.length; hd.check.indeterminate = on > 0 && on < hd.list.length; });
      showCard();
      draw();
    }

    /* ----- fingers and mouse ----- */
    const pointers = new Map();
    let downAt = null, lastTap = 0, pinch = 0;
    const pan = (dx, dy) => {
      const k = 2 * S.dist * Math.tan(FOV / 2) / (stageEl.clientHeight || 600);
      const cp = Math.cos(S.pitch), eye = [S.target[0] + S.dist * Math.sin(S.yaw) * cp, S.target[1] + S.dist * Math.sin(S.pitch), S.target[2] + S.dist * Math.cos(S.yaw) * cp], V = view(eye, S.target);
      S.target = S.target.map((v, i) => v - V.r[i] * dx * k + V.u[i] * dy * k);
    };
    const zoom = f => { S.dist = Math.max(0.03, Math.min(12, S.dist * f)); };
    function pickAt(px, py) {
      const box = labelBoxes.find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
      if (box) return box.id;
      if (!frame || !engine) return null;
      const i = engine.pick(frame, items, Math.round(px * frame.dpr), Math.round(frame.h - py * frame.dpr));
      return i >= 0 ? items[i].id : null;
    }
    const local = e => { const r = overlay.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    overlay.addEventListener('pointerdown', e => {
      if (!atlas) return;
      try { overlay.setPointerCapture(e.pointerId); } catch (err) { /* synthetic event */ }
      const p = local(e);
      if (S.drawing) { strokes.push([[p[0] / frame.cssW, p[1] / frame.cssH]]); pointers.set(e.pointerId, p); return; }
      pointers.set(e.pointerId, p);
      downAt = pointers.size === 1 ? { p, button: e.button, shift: e.shiftKey } : null;
      if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    });
    overlay.addEventListener('pointermove', e => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const p = local(e);
      pointers.set(e.pointerId, p);
      if (S.drawing) { strokes[strokes.length - 1].push([p[0] / frame.cssW, p[1] / frame.cssH]); paintOverlay(); return; }
      if (downAt && Math.hypot(p[0] - downAt.p[0], p[1] - downAt.p[1]) < 6) return;
      const dx = p[0] - prev[0], dy = p[1] - prev[1];
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch && d) zoom(pinch / d);
        pinch = d; pan(dx / 2, dy / 2);
      } else if (downAt && (downAt.button === 2 || downAt.shift)) pan(dx, dy);
      else { S.yaw -= dx * 0.009; S.pitch = Math.max(-1.45, Math.min(1.45, S.pitch + dy * 0.009)); S.spin = false; spinBtn.classList.remove('on'); }
      if (downAt) downAt.moved = true;
      moved();
    });
    const up = e => {
      if (!pointers.has(e.pointerId)) return;
      const p = local(e);
      pointers.delete(e.pointerId);
      if (S.drawing || e.type !== 'pointerup' || !downAt || downAt.moved || downAt.button === 2) { if (!pointers.size) downAt = null; return; }
      downAt = null;
      const id = pickAt(p[0], p[1]);
      if (S.quiz) { if (id) answer(id); return; }
      if (!id) { select(null); return; }
      if (S.mode === 'hide') setState(id, 0);
      else if (S.mode === 'fade') setState(id, S.st[id] === 2 ? 1 : 2);
      else if (Date.now() - lastTap < 350 && S.sel === id) { fit([byId[id]]); moved(); }
      else select(id);
      lastTap = Date.now();
    };
    overlay.addEventListener('pointerup', up);
    overlay.addEventListener('pointercancel', up);
    overlay.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(e.deltaY * 0.0012)); moved(); }, { passive: false });
    overlay.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('keydown', e => {
      const k = e.key;
      if (k === 'ArrowLeft') S.yaw += 0.15; else if (k === 'ArrowRight') S.yaw -= 0.15; else if (k === 'ArrowUp') S.pitch = Math.min(1.45, S.pitch + 0.12); else if (k === 'ArrowDown') S.pitch = Math.max(-1.45, S.pitch - 0.12);
      else if (k === '+' || k === '=') zoom(0.85); else if (k === '-') zoom(1.18); else return;
      e.preventDefault(); moved();
    });

    /* ----- start ----- */
    const onResize = () => moved();
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onResize);
    const themeWatch = new MutationObserver(() => draw());
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const fail = text => { wait.hidden = false; wait.textContent = text; };
    try { engine = makeEngine(canvas, () => draw()); } catch (e) { console.error(e); engine = null; }
    if (!engine || !window.DecompressionStream) fail(x('noGL'));
    else loadAtlas().then(a => {
      if (dead) return;
      atlas = a; byId = Object.fromEntries(a.structures.map(s => [s.id, s]));
      credit.append(x('credit') + ' ', h('a', { href: a.source, target: '_blank', rel: 'noopener' }, 'Open 3D Model (AnatomyTOOL) ↗'), ' · ', h('a', { href: a.licence, target: '_blank', rel: 'noopener' }, 'CC BY-SA 4.0'), ' · ',
        h('span', { 'data-notr': '' }, 'Open3D project, Eungyeol Lee, Edris A.F. Mahtab, Daniël Jansma (LUMC) et al.; based on BodyParts3D and Z-Anatomy. '), x('changed'));
      buildTree();
      wait.hidden = true;
      applyScene('chest');
    }).catch(e => { console.error(e); if (!dead) fail(x('failed')); });

    window.Explore3D = { state: S, scene: applyScene, select, ready: () => !!atlas && !Object.keys(waiting).length, render: paint, pick: pickAt, items: () => items, anchorOnScreen: id => labelBoxes.find(b => b.id === id) || null, frame: () => frame, seen: () => seen };

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(seenTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onResize);
      themeWatch.disconnect();
      if (engine) engine.free();
      delete window.Explore3D;
    };
  };
})();
