/* One line icon for every tool button, added as each page is drawn, in English, Khmer and French.
   Loaded right after ui.js, before the pages, so that it can learn their translated words. */
(function () {
  'use strict';
  const UI = window.UI;
  const SVGNS = 'http://www.w3.org/2000/svg';

  /* all drawn on the same 24 x 24 grid with the same line weight */
  const P = {
    rotl: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5', rotr: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
    up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7', left: 'M19 12H5M12 19l-7-7 7-7', right: 'M5 12h14M12 5l7 7-7 7', chevron: 'M9 6l6 6-6 6', chevronL: 'M15 6l-6 6 6 6',
    play: 'M7 5l12 7-12 7z', pause: 'M8 5v14M16 5v14', stop: 'M6 6h12v12H6z', record: 'M12 4a8 8 0 1 0 .1 0M12 9a3 3 0 1 0 .1 0',
    camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 .1 0', full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
    volume: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12',
    tag: 'M3 12V4h8l10 10-8 8zM7.5 8.5h.01', compass: 'M12 2a10 10 0 1 0 .1 0M15.5 8.5l-2 5-5 2 2-5z',
    eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 .1 0',
    eyeOff: 'M3 3l18 18M10.6 5.1C17.9 4.4 22 12 22 12a18 18 0 0 1-3.2 4M6.6 6.6A18 18 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.2-1',
    wind: 'M3 8h10a2.5 2.5 0 1 0-2.5-2.5M3 12h15a2.5 2.5 0 1 1-2.5 2.5M3 16h7',
    mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5 11a7 7 0 0 0 14 0M12 18v3',
    burst: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2L19 19M19 5l-2.8 2.8M7.8 16.2L5 19',
    pin: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12M12 6.5a2.5 2.5 0 1 0 .1 0',
    lungs: 'M12 3v9M12 12c-1-3-6-4-7 1-1 4-1 7 2 7 2 0 5-1 5-4M12 12c1-3 6-4 7 1 1 4 1 7-2 7-2 0-5-1-5-4',
    airway: 'M12 3v9M12 12l-5 5v4M12 12l5 5v4M7 17l-4 1M17 17l4 1',
    segments: 'M12 3a9 9 0 1 0 .1 0M12 3v9l7.5 5M12 12l-8.5 3',
    heart: 'M12 20C6 15.5 3 12.5 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-3 6.5-9 11z',
    heartOpen: 'M12 20C6 15.5 3 12.5 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-3 6.5-9 11zM12 8v12',
    vessels: 'M8 3v7c0 3 4 3 4 7v4M16 3v5c0 4-4 5-4 9M8 10c-2 0-4 2-4 5M16 8c2 0 4 2 4 5',
    alveoli: 'M8 8a3 3 0 1 0 .1 0M16 8a3 3 0 1 0 .1 0M12 14a3.5 3.5 0 1 0 .1 0M12 3v5',
    droplet: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    virus: 'M12 7a5 5 0 1 0 .1 0M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19',
    collapse: 'M4 4l6 6M10 5v5H5M20 20l-6-6M14 19v-5h5', expand: 'M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6',
    nodule: 'M12 3a9 9 0 1 0 .1 0M14.5 7a3 3 0 1 0 .1 0', narrow: 'M6 3c0 6 4 6 4 9s-4 3-4 9M18 3c0 6-4 6-4 9s4 3 4 9',
    hex: 'M12 3l4 2.5v5L12 13l-4-2.5v-5zM8 10.5L4 13v5l4 2.5 4-2.5v-5M16 10.5l4 2.5v5l-4 2.5-4-2.5',
    waves: 'M3 7c3-3 6 3 9 0s6-3 9 0M3 12c3-3 6 3 9 0s6-3 9 0M3 17c3-3 6 3 9 0s6-3 9 0',
    activity: 'M3 12h4l3-8 4 16 3-8h4', check: 'M12 3a9 9 0 1 0 .1 0M8 12l3 3 5-6',
    dice: 'M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
    help: 'M12 2a10 10 0 1 0 .1 0M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
    layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5', grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
    scissors: 'M6 4a2.5 2.5 0 1 0 .1 0M6 15a2.5 2.5 0 1 0 .1 0M8 8l12 9M8 16l12-9',
    slice: 'M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5',
    bone: 'M8.8 6A3 3 0 1 0 6 8.8L15.2 18a3 3 0 1 0 2.8-2.8z',
    axial: 'M12 3a9 9 0 1 0 .1 0M3 12h18', coronal: 'M4 4h16v16H4zM4 12h16M12 4v16', sagittal: 'M12 3c4 0 7 4 7 9s-3 9-7 9-7-4-7-9 3-9 7-9zM12 3v18',
    front: 'M5 4h14v16H5zM12 10a2 2 0 1 0 .1 0', back: 'M5 4h14v16H5zM9 9h6M9 12h6M9 15h6',
    cube: 'M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10', solid: 'M5 5h14v14H5zM8 16l8-8M8 11l3-3M13 16l3-3',
    cursor: 'M5 3l14 8-6 1.5L10 19z', fade: 'M12 3a9 9 0 1 0 .1 0M12 3v18M12 8h6M12 12h9M12 16h6',
    isolate: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M12 9a3 3 0 1 0 .1 0',
    xray: 'M4 3h16v18H4zM12 6v12M8 9h8M7 13h10M9 17h6',
    pencil: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', eraser: 'M9 20h11M4 15l9-9 6 6-8 8H9zM9 10l6 6',
    undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3', reset: 'M4 4v6h6M20 20v-6h-6M5.5 15a7.5 7.5 0 0 0 13 1M18.5 9a7.5 7.5 0 0 0-13-1',
    spin: 'M21 11c0 3-4 5-9 5s-9-2-9-5 4-5 9-5c1.500 0 3 .2 4.200.6M9 13l3 3-3 3M14 3l3 4-4 2',
    plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6L6 18',
    print: 'M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
    external: 'M14 4h6v6M20 4l-9 9M19 14v6H4V5h6', book: 'M4 4h6a3 3 0 0 1 2 2 3 3 0 0 1 2-2h6v15h-6a3 3 0 0 0-2 2 3 3 0 0 0-2-2H4zM12 6v15',
    list: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', clipboard: 'M8 4h8v4H8zM8 6H5v15h14V6h-3M9 13h6M9 17h4',
    globe: 'M12 2a10 10 0 1 0 .1 0M2 12h20M12 2c3 3 4 6.5 4 10s-1 7-4 10c-3-3-4-6.5-4-10s1-7 4-10z',
    user: 'M12 4a4 4 0 1 0 .1 0M4 21c0-4 3.5-7 8-7s8 3 8 7', userPlus: 'M10 4a4 4 0 1 0 .1 0M2 21c0-4 3.5-7 8-7 2 0 4 .6 5.5 1.7M19 12v6M16 15h6',
    award: 'M12 3a6 6 0 1 0 .1 0M8.5 14L7 22l5-3 5 3-1.5-8', star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
    login: 'M14 4h6v16h-6M3 12h11M10 8l4 4-4 4', logout: 'M10 4H4v16h6M9 12h12M17 8l4 4-4 4', key: 'M8 11a4 4 0 1 0 .1 0M11 12l9-9M16 7l3 3M14 9l2 2',
    save: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', download: 'M12 3v12M7 11l5 5 5-5M5 21h14', upload: 'M12 16V4M7 9l5-5 5 5M5 21h14',
    folder: 'M3 6h6l2 2h10v11H3z', file: 'M6 3h9l4 4v14H6zM14 3v5h5', image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01',
    video: 'M3 7h12v10H3zM15 11l6-3v8l-6-3', wave: 'M12 18h.01M8.5 14.5a5 5 0 0 1 7 0M5.5 11.5a9 9 0 0 1 13 0M2.5 8.5a13 13 0 0 1 19 0',
    scope: 'M6 3h6v8H6zM9 11v3M9 14c0 6 5 6 10 5M12 6h3', tube: 'M4 20L18 6M7 21L20 8M16 4l4 4', monitor: 'M3 4h18v13H3zM8 21h8M12 17v4',
    target: 'M12 3a9 9 0 1 0 .1 0M12 8a4 4 0 1 0 .1 0M12 12h.01', drive: 'M3 11l18-8-8 18-2-8z', path: 'M5 17a2 2 0 1 0 .1 0M19 3a2 2 0 1 0 .1 0M7 19h9a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h9',
    swap: 'M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4', branch: 'M6 3v12M18 3v4c0 5-12 4-12 8M6 15a3 3 0 1 0 .1 0',
    box: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', dots: 'M6 12h.01M12 12h.01M18 12h.01',
    nodes: 'M7 4a3 3 0 1 0 .1 0M17 6a3 3 0 1 0 .1 0M10 15a3 3 0 1 0 .1 0M10 7l4 1M8 10l1.5 5'
  };

  const icon = name => {
    const svg = document.createElementNS(SVGNS, 'svg'), path = document.createElementNS(SVGNS, 'path');
    const a = { viewBox: '0 0 24 24', class: 'ti', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
    for (const k in a) svg.setAttribute(k, a[k]);
    path.setAttribute('d', P[name]);
    svg.appendChild(path);
    return svg;
  };

  /* button words (English) -> icon; the first match wins */
  const EXACT = {};
  const add = (name, ...words) => words.forEach(w => { EXACT[w.toLowerCase()] = name; });
  add('grid', 'Tool map'); add('star', 'Subscribe', 'Renew', 'Renew subscription'); add('plus', '+1 month', '+1 year');
  add('drive', 'Free drive', 'Drive to target'); add('compass', 'Guided tour', 'Compass'); add('target', 'Find a target', 'Show me where', 'Tip');
  add('pin', 'Where am I?', 'Put one on the CT', 'RMB', 'LMB', 'BI', 'RUL', 'RML', 'RLL', 'RLL basal', 'LUL', 'LUL upper div', 'Lingula', 'LLL', 'LLL basal',
    'Nasal passage', 'Nasopharynx', 'Mouth', 'Oropharynx and hypopharynx', 'Larynx and vocal cords', 'Trachea and main carina', 'Lung tops', 'Aortic arch', 'Carina', 'Hila', 'Lung bases', 'Liver');
  add('clipboard', 'Do a case', 'Inspection'); add('rotl', 'Rotate left'); add('rotr', 'Rotate right'); add('up', 'Advance', 'To the trachea', 'Top', 'From the top'); add('down', 'Withdraw');
  add('tag', 'Labels', 'Names', 'Show names'); add('eye', 'See through wall', 'See-through', 'See through the lungs', 'Show it through the wall', 'Show me (front view)');
  add('wind', 'Breathing'); add('mic', 'Say "eee"', 'Voice box'); add('burst', 'Cough');
  add('airway', 'Trachea', 'Airway', 'Airways'); add('lungs', 'Normal lungs', 'Normal chest', 'Lung', 'Lungs', 'Lung window');
  add('segments', 'Segments', 'Lung segments'); add('vessels', 'Lung vessels'); add('heart', 'Heart', 'Closed'); add('heartOpen', 'Opened heart', 'Opened');
  add('bone', 'Ribs and muscles', 'Bone', 'Hide the bones'); add('alveoli', 'Air sacs'); add('cube', 'Whole chest', 'Oblique'); add('solid', 'Solid');
  add('front', 'Front', 'Front (PA)', 'From the front'); add('back', 'Back', 'Back (AP)', 'Behind'); add('right', 'Right side', 'Right', 'Side', 'Side view');
  add('left', 'Left side', 'Left', 'From the left'); add('spin', 'Auto turn', 'Turn', 'Spin', 'Rotated scope');
  add('video', 'Watch on Wikimedia Commons', 'CT: pictures or video'); add('external', 'Open on EM-consulte', 'Open the article on LITFL', 'All original articles');
  add('play', 'Start inspection drive', 'Start', 'Start live view', 'Try a practice scan', 'Show the matching simulation', 'Listen', 'Resume', 'See a widened carina (simulation)');
  add('print', 'Print', 'Print checklist'); add('help', 'Which station is this?', 'Quiz', 'Quiz me', 'Quizzes'); add('plus', 'Add', 'Add finding', 'Zoom in');
  add('droplet', 'Right pleural effusion', 'Pleural effusion (right)', 'Bleeding', 'Mucus plug', 'Blood clot', 'Empyema / blood in the chest', 'Pulmonary oedema (fluid in both lungs)');
  add('virus', 'Right lower pneumonia', 'Pneumonia (right lower lobe)', 'ARDS / COVID-19', 'Infection');
  add('activity', 'Pulmonary embolism', 'M-mode (over time)');
  add('collapse', 'Right lower collapse', 'Right pneumothorax', 'Pneumothorax (right)', 'Right lower lobe collapse', 'Lobe collapse (right lower lobe)', 'Expiratory central airway collapse', 'Right pneumothorax (patient lying on the back)');
  add('hex', 'Lung fibrosis', 'Lung fibrosis (honeycomb)', 'Pulmonary fibrosis (basal)');
  add('nodule', 'Lung mass', 'Lung mass (right upper lobe)', 'Lung mass (right upper zone)', 'Tumours', 'Endobronchial tumour');
  add('expand', 'COPD with a bulla', 'COPD with emphysema', 'Widened main carina'); add('layers', 'Thick pleura', 'Show layers', 'Soft tissue', 'Soft-tissue window');
  add('branch', 'Bronchiectasis', 'Bronchiectasis (lower zones)', 'Tracheal bronchus', 'Accessory cardiac bronchus', 'Two-way right upper lobe', 'Subsuperior segment (RB*)', 'Variants');
  add('dice', 'Random case'); add('image', 'B-mode (picture)', 'Picture atlas');
  add('scissors', 'Cut', 'Cut open the chest'); add('slice', 'Slice the organs');
  add('axial', 'Axial (slices from head to feet)'); add('coronal', 'Coronal (front to back)'); add('sagittal', 'Sagittal (right to left)');
  add('scope', 'Video bronchoscope', 'Handle', 'Practise in the scope'); add('wave', 'EBUS bronchoscope', 'Ultrasound: video or picture'); add('tube', 'Rigid bronchoscope');
  add('monitor', 'Whole machine', 'Tower'); add('file', 'CT: DICOM files'); add('folder', 'CT: DICOM folder'); add('xray', 'Chest X-ray', 'X-ray');
  add('slice', 'Chest CT'); add('swap', 'Swap head and feet'); add('save', 'Save picture'); add('x', 'None', 'Close');
  add('path', 'Paths'); add('undo', 'Back one fork', 'Undo'); add('grid', 'All'); add('check', 'Normal', 'Normal airway');
  add('narrow', 'Airway shape', 'Tracheal stenosis', 'Compression from outside'); add('box', 'Foreign bodies', 'Foreign body'); add('dots', 'Other');
  add('waves', 'Mucosal infiltration'); add('login', 'Sign in'); add('star', 'Get premium', 'Consultant'); add('user', 'Cadet'); add('award', 'Fellow');
  add('book', 'Built-in anatomy games'); add('globe', 'English', 'ខ្មែរ', 'Français'); add('stop', 'Stop', 'Stop recording'); add('pause', 'Freeze');
  add('camera', 'Snapshot'); add('record', 'Record'); add('full', 'Full screen'); add('copy', 'Copy'); add('trash', 'Clear', 'Reset my data');
  add('nodes', 'Lymph nodes'); add('userPlus', 'Create admin account'); add('check', 'Run self-test'); add('key', 'Make my request code');
  add('cursor', 'Select'); add('eyeOff', 'Hide'); add('fade', 'Fade'); add('isolate', 'Isolate'); add('pencil', 'Draw'); add('eraser', 'Clear drawing'); add('reset', 'Reset');

  /* for other buttons (mostly the admin pages), by their first word */
  const STARTS = [
    [/^open the \w+ in the atlas$/, 'airway'], [/^licence /, 'file'], [/^try it in /, 'play'],
    [/^save\b/, 'save'], [/^(delete|remove)\b/, 'trash'], [/^add\b/, 'plus'], [/^(edit|change|rename)\b/, 'pencil'],
    [/^(download|export|back up)\b/, 'download'], [/^(import|upload|choose|restore|load)\b/, 'upload'], [/^(cancel|close)\b/, 'x'],
    [/^(sign out|log out)\b/, 'logout'], [/^(sign in|log in)\b/, 'login'], [/^print\b/, 'print'], [/^copy\b/, 'copy'],
    [/^(start|play|begin)\b/, 'play'], [/^(stop)\b/, 'stop'], [/^next\b/, 'right'], [/^previous\b/, 'left'],
    [/^(try again|play again|again|restart|reset)\b/, 'reset'], [/^check\b/, 'check'], [/^open\b/, 'external'], [/^show\b/, 'eye'], [/^send\b/, 'right']
  ];

  /* buttons that are only a symbol */
  const SYMBOLS = { '+': ['plus', 'Zoom in'], '−': ['minus', 'Zoom out'], '⛶': ['full', 'Full screen'], '✕': ['x', 'Close'], '×': ['x', 'Close'], '‹': ['chevronL', 'Previous'], '›': ['chevron', 'Next'] };

  /* ---------- the translated words, back to English ---------- */
  const back = {};
  const learn = list => { if (Array.isArray(list) && typeof list[0] === 'string') for (let i = 1; i < list.length; i++) if (typeof list[i] === 'string') back[tidy(list[i])] = list[0]; };
  const LEAD = /^[\s🎲🔊▶■●⟲▲▼⟳←✓]+/u, TRAIL = /[\s↗→]+$/u;
  const tidy = s => String(s).replace(/\s+/g, ' ').replace(LEAD, '').replace(TRAIL, '').trim();
  Object.keys(window.PHRASES || {}).forEach(en => learn([en].concat(window.PHRASES[en])));
  Object.keys((window.I18N || {}).en || {}).forEach(k => learn([window.I18N.en[k], (window.I18N.km || {})[k], (window.I18N.fr || {})[k]]));
  const plainL = UI.L;
  UI.L = list => { learn(list); return plainL(list); };

  const find = text => {
    const key = text.toLowerCase();
    if (EXACT[key]) return EXACT[key];
    const hit = STARTS.find(r => r[0].test(key));
    return hit ? hit[1] : null;
  };

  /* labels on the 3D pictures, organ lists and home cards are not tools */
  const SKIP = '.t3-lab, .x3-item, .x3-ghead, .tile, .answer, .us-zone';
  const ALL = 'button, a.btn, a.chip, a.x3-btn';

  function decorate(b) {
    if (b.matches(SKIP) || b.querySelector('svg, img, canvas')) return;
    const raw = b.textContent.replace(/\s+/g, ' ').trim();
    if (!raw) return;
    if (SYMBOLS[raw]) {
      const [name, label] = SYMBOLS[raw];
      if (!b.title) b.title = label;
      if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', label);
      b.textContent = '';
      b.appendChild(icon(name));
      b.firstChild.classList.add('only');
      return;
    }
    const spoken = raw.startsWith('🔊');
    if (b.classList.contains('choice') && !spoken) return; /* quiz answers stay plain */
    const text = tidy(raw);
    if (!text || /^[RL]B[\d+*]+$/.test(text) || /^\d+( ·.*)?$/.test(text)) return; /* segment codes and numbers */
    let name = spoken ? 'volume' : find(text) || (back[text] && find(tidy(back[text])));
    const inLessons = !!b.closest('.page-lessons');
    const title = inLessons && (b.classList.length === 0 || (b.classList.length === 1 && b.classList.contains('on')));
    if (title) name = raw.startsWith('✓') ? 'check' : 'book';
    else if (inLessons && b.classList.contains('sub')) name = 'chevron';
    else if (raw.startsWith('←')) name = 'left';
    else if (raw.endsWith('→')) name = 'right';
    if (!name) return;
    if (raw === '← ' + text && b.classList.contains('ctl')) name = 'left';
    const symbol = b.classList.contains('ctl') && b.querySelector('i');
    if (symbol) { symbol.textContent = ''; symbol.appendChild(icon(name)); return; }
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    if (nodes.length) {
      const first = nodes[0], last = nodes[nodes.length - 1];
      const a = first.nodeValue.replace(LEAD, '');
      if (a !== first.nodeValue) first.nodeValue = a;
      const z = last.nodeValue.replace(TRAIL, '');
      if (z !== last.nodeValue) last.nodeValue = z;
    }
    const svg = icon(name);
    if (raw.endsWith('→')) { svg.classList.add('after'); b.appendChild(svg); } else b.insertBefore(svg, b.firstChild);
  }

  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.matches(ALL)) decorate(node);
    node.querySelectorAll(ALL).forEach(decorate);
  }
  new MutationObserver(list => list.forEach(m => {
    const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
    const own = el && el.closest(ALL);
    if (own) decorate(own); /* a button whose words changed */
    m.addedNodes.forEach(scan);
  })).observe(document.documentElement, { childList: true, characterData: true, subtree: true });

  window.ToolIcons = { icon, decorate, names: Object.keys(P) };
})();
