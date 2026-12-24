/* Airway geometry and atlas cards.
   Units: cm. Axes: +x = patient's LEFT, +y = toward the HEAD, +z = toward the FRONT.
   Main carina = [0,0,0]. All shapes are schematic teaching geometry, not patient data. */
(function () {
  const LOBES = {
    upper: { name: 'Upper airway', color: '#94A3B8' },
    central: { name: 'Trachea and main bronchi', color: '#CBD5E1' },
    RUL: { name: 'Right upper lobe', color: '#14B8A6' },
    RML: { name: 'Right middle lobe', color: '#FACC15' },
    RLL: { name: 'Right lower lobe', color: '#F97316' },
    LUL: { name: 'Left upper lobe (upper division)', color: '#60A5FA' },
    LING: { name: 'Lingula', color: '#C084FC' },
    LLL: { name: 'Left lower lobe', color: '#F472B6' }
  };

  /* map = end point of the branch in the 2D tree diagram (front view: patient's right on the left) */
  const branches = [
    { id: 'nose', parent: null, pts: [[-0.75, 19.9, 6.4], [-0.75, 20.0, 4.4], [-0.68, 20.0, 2.4], [-0.5, 19.75, 1.2]], r: [0.64, 0.74], kind: 'nose', lobe: 'upper', mapStart: [40, -6], map: [45, 0] },
    { id: 'naso', parent: 'nose', pts: [[-0.5, 19.75, 1.2], [-0.22, 19.0, 0.4], [0, 17.6, 0.25]], r: [0.76, 1.1], kind: 'pharynx', lobe: 'upper', map: [50, 2] },
    { id: 'mouth', parent: null, pts: [[0, 17.45, 6.4], [0, 17.85, 4.2], [0, 17.92, 2.4], [0, 17.8, 1.0], [0, 17.6, 0.25]], r: [0.95, 1.08], kind: 'mouth', lobe: 'upper', mapStart: [62, -6], map: [50, 2] },
    { id: 'pharynx', parent: 'mouth', also: 'naso', pts: [[0, 17.6, 0.25], [0, 16.0, 0.3], [0, 14.7, 0.75], [0, 13.7, 1.35]], r: [1.25, 1.05], kind: 'pharynx', lobe: 'upper', map: [50, 7] },
    { id: 'larynx', parent: 'pharynx', pts: [[0, 13.7, 1.35], [0, 12.8, 1.55], [0, 11.9, 1.55], [0, 11.0, 1.5]], r: [0.94, 0.8], kind: 'larynx', lobe: 'upper', map: [50, 13] },
    { id: 'trachea', parent: 'larynx', pts: [[0, 11, 1.5], [0, 8.5, 1.15], [0, 5.5, 0.7], [0, 2.6, 0.3], [0, 0, 0]], r: [0.9, 0.96], kind: 'trachea', lobe: 'central', map: [50, 40] },

    { id: 'rmb', parent: 'trachea', dir: [-0.42, -0.906, 0], len: 2.0, r: [0.76, 0.68], kind: 'main', lobe: 'central', code: 'RMB', map: [40, 50] },
    { id: 'rul', parent: 'rmb', dir: [-0.97, 0.12, 0], len: 1.1, r: [0.47, 0.45], kind: 'lobar', lobe: 'RUL', code: 'RUL', map: [29, 46] },
    { id: 'rb1', parent: 'rul', dir: [-0.36, 0.93, 0.02], len: 1.6, r: [0.3, 0.27], seg: true, lobe: 'RUL', code: 'RB1', map: [26, 29] },
    { id: 'rb2', parent: 'rul', dir: [-0.72, 0.12, -0.68], len: 1.6, r: [0.3, 0.27], seg: true, lobe: 'RUL', code: 'RB2', map: [12, 40], post: true },
    { id: 'rb3', parent: 'rul', dir: [-0.68, -0.08, 0.73], len: 1.6, r: [0.3, 0.27], seg: true, lobe: 'RUL', code: 'RB3', map: [13, 52] },
    { id: 'bi', parent: 'rmb', dir: [-0.28, -0.958, 0.04], len: 2.0, r: [0.6, 0.56], kind: 'lobar', lobe: 'central', code: 'BI', map: [37, 64] },
    { id: 'rml', parent: 'bi', dir: [-0.27, -0.52, 0.81], len: 1.2, r: [0.39, 0.37], kind: 'lobar', lobe: 'RML', code: 'RML', map: [27, 68] },
    { id: 'rb4', parent: 'rml', dir: [-0.86, -0.36, 0.36], len: 1.4, r: [0.26, 0.23], seg: true, lobe: 'RML', code: 'RB4', map: [12, 66] },
    { id: 'rb5', parent: 'rml', dir: [-0.08, -0.58, 0.81], len: 1.4, r: [0.26, 0.23], seg: true, lobe: 'RML', code: 'RB5', map: [15, 79] },
    { id: 'rb6', parent: 'bi', dir: [-0.36, -0.28, -0.89], len: 1.5, r: [0.35, 0.31], seg: true, lobe: 'RLL', code: 'RB6', map: [48, 71], post: true },
    { id: 'rll', parent: 'bi', dir: [-0.3, -0.948, -0.1], len: 1.2, r: [0.5, 0.47], kind: 'lobar', lobe: 'RLL', code: 'RLL', map: [34, 79] },
    { id: 'rb7', parent: 'rll', dir: [0.55, -0.8, 0.24], len: 1.5, r: [0.25, 0.23], seg: true, lobe: 'RLL', code: 'RB7', map: [43, 90] },
    { id: 'rbasal', parent: 'rll', dir: [-0.26, -0.96, -0.09], len: 0.9, r: [0.45, 0.43], kind: 'lobar', lobe: 'RLL', code: 'RLL basal', map: [30, 89] },
    { id: 'rb8', parent: 'rbasal', dir: [-0.3, -0.75, 0.59], len: 1.6, r: [0.27, 0.24], seg: true, lobe: 'RLL', code: 'RB8', map: [14, 94] },
    { id: 'rb9', parent: 'rbasal', dir: [-0.76, -0.65, -0.02], len: 1.6, r: [0.27, 0.24], seg: true, lobe: 'RLL', code: 'RB9', map: [20, 107] },
    { id: 'rb10', parent: 'rbasal', dir: [-0.14, -0.76, -0.63], len: 1.6, r: [0.28, 0.25], seg: true, lobe: 'RLL', code: 'RB10', map: [36, 109], post: true },

    { id: 'lmb', parent: 'trachea', dir: [0.707, -0.707, -0.03], len: 4.8, r: [0.65, 0.58], kind: 'main', lobe: 'central', code: 'LMB', map: [68, 58] },
    { id: 'lul', parent: 'lmb', dir: [0.86, 0.16, 0.48], len: 1.1, r: [0.49, 0.47], kind: 'lobar', lobe: 'LUL', code: 'LUL', map: [78, 54] },
    { id: 'lud', parent: 'lul', dir: [0.4, 0.9, 0.1], len: 1.0, r: [0.39, 0.37], kind: 'lobar', lobe: 'LUL', code: 'LUL upper div', map: [80, 42] },
    { id: 'lb12', parent: 'lud', dir: [0.4, 0.84, -0.37], len: 1.6, r: [0.28, 0.25], seg: true, lobe: 'LUL', code: 'LB1+2', map: [77, 27] },
    { id: 'lb3', parent: 'lud', dir: [0.38, 0.25, 0.89], len: 1.6, r: [0.28, 0.25], seg: true, lobe: 'LUL', code: 'LB3', map: [94, 35] },
    { id: 'ling', parent: 'lul', dir: [0.68, -0.58, 0.45], len: 1.2, r: [0.35, 0.33], kind: 'lobar', lobe: 'LING', code: 'Lingula', map: [86, 63] },
    { id: 'lb4', parent: 'ling', dir: [0.92, -0.1, 0.38], len: 1.4, r: [0.25, 0.22], seg: true, lobe: 'LING', code: 'LB4', map: [99, 61] },
    { id: 'lb5', parent: 'ling', dir: [0.42, -0.84, 0.34], len: 1.4, r: [0.25, 0.22], seg: true, lobe: 'LING', code: 'LB5', map: [95, 76] },
    { id: 'lll', parent: 'lmb', dir: [0.34, -0.92, -0.18], len: 1.2, r: [0.51, 0.49], kind: 'lobar', lobe: 'LLL', code: 'LLL', map: [68, 71] },
    { id: 'lb6', parent: 'lll', dir: [0.34, -0.18, -0.92], len: 1.5, r: [0.34, 0.3], seg: true, lobe: 'LLL', code: 'LB6', map: [55, 80], post: true },
    { id: 'lbasal', parent: 'lll', dir: [0.3, -0.953, -0.03], len: 1.5, r: [0.43, 0.41], kind: 'lobar', lobe: 'LLL', code: 'LLL basal', map: [72, 85] },
    { id: 'lb7', parent: 'lbasal', dir: [-0.46, -0.78, 0.42], len: 1.5, r: [0.25, 0.23], seg: true, lobe: 'LLL', code: 'LB7', map: [56, 94] },
    { id: 'lb8', parent: 'lbasal', dir: [0.2, -0.72, 0.66], len: 1.6, r: [0.27, 0.24], seg: true, lobe: 'LLL', code: 'LB8', map: [65, 104] },
    { id: 'lb9', parent: 'lbasal', dir: [0.76, -0.65, -0.02], len: 1.6, r: [0.27, 0.24], seg: true, lobe: 'LLL', code: 'LB9', map: [88, 97] },
    { id: 'lb10', parent: 'lbasal', dir: [0.12, -0.77, -0.63], len: 1.6, r: [0.28, 0.25], seg: true, lobe: 'LLL', code: 'LB10', map: [76, 109], post: true }
  ];

  /* blind pockets that are seen but not entered */
  const pockets = [
    { id: 'pirR', parent: null, pts: [[-0.55, 14.4, 0.9], [-0.9, 13.3, 0.75], [-0.85, 12.6, 0.8]], r: [0.45, 0.22], kind: 'pharynx', deco: true },
    { id: 'pirL', parent: null, pts: [[0.55, 14.4, 0.9], [0.9, 13.3, 0.75], [0.85, 12.6, 0.8]], r: [0.45, 0.22], kind: 'pharynx', deco: true },
    { id: 'oeso', parent: null, pts: [[0, 14.6, 0.1], [0, 13.2, -0.25], [0, 12.2, -0.45]], r: [0.55, 0.2], kind: 'pharynx', deco: true },
    { id: 'vall', parent: null, pts: [[0, 14.7, 1.5], [0, 13.9, 2.4]], r: [0.55, 0.25], kind: 'pharynx', deco: true }
  ];

  /* structures that bulge into the lumen */
  const solids = [
    { type: 'ell', c: [0, 13.75, 2.0], rad: [0.78, 0.92, 0.15], tilt: -0.55, mat: 'epiglottis' },
    { type: 'ell', c: [-0.3, 12.12, 0.92], rad: [0.25, 0.27, 0.27], mat: 'laryngeal' },
    { type: 'ell', c: [0.3, 12.12, 0.92], rad: [0.25, 0.27, 0.27], mat: 'laryngeal' },
    { type: 'ell', c: [-0.82, 12.42, 1.55], rad: [0.34, 0.15, 0.8], mat: 'laryngeal' },
    { type: 'ell', c: [0.82, 12.42, 1.55], rad: [0.34, 0.15, 0.8], mat: 'laryngeal' },
    { type: 'ell', c: [0, 15.85, 1.8], rad: [0.95, 0.8, 0.6], mat: 'tongue' },
    { type: 'cap', a: [0, 18.9, 1.6], b: [0, 18.45, 1.34], r: 0.15, mat: 'tongue' }, /* uvula: hangs below the soft palate, mouth side only */
    { type: 'ell', c: [-1.35, 19.8, 4.1], rad: [0.42, 0.3, 1.4], mat: 'turbinate' },
    { type: 'ell', c: [-1.2, 20.58, 3.8], rad: [0.38, 0.24, 1.05], mat: 'turbinate' }
  ];

  const LIT = 'Name and position: LITFL "Anatomy for bronchoscopy" (checked 8 Dec 2026). Other notes: standard teaching, needs your source.';
  const STD = 'Standard teaching, needs your source.';
  const GRAY = ' Also checked against Gray\'s Basic Anatomy, 2nd ed. (read 24 Dec 2026).';
  const MAIN = 'Angle and length: Ryan, "Anatomical considerations in bronchoscopy", J Thorac Dis 2017; shape: LITFL "Anatomy for bronchoscopy" (read 8 Dec 2026). Other notes: standard teaching, needs your source.';
  const UPPER = 'Lateral wall: AATS/TSRA bronchoscopy primer; distance below the carina: Ryan, J Thorac Dis 2017 (read 8 Dec 2026). Other notes: standard teaching, needs your source.';
  const card = (name, km, look, outside, ct, problems, extra = {}) => Object.assign({ name, km, look, outside, ct, problems, variants: '', nodes: '', source: LIT }, extra);

  const cards = {
    nose: card('Nasal passage', 'រន្ធច្រមុះ', 'Septum on the medial side, inferior and middle turbinates on the lateral wall. The scope usually passes along the floor or just above the inferior turbinate.', 'Septum, maxillary sinus wall, skull base above.', 'Not usually assessed on chest CT.', 'Bleeding, septal deviation, polyps.', { source: STD }),
    naso: card('Nasopharynx', 'បំពង់កខាងក្រោយច្រមុះ', 'Open space behind the nose; soft palate in front, Eustachian tube openings on the side walls.', 'Skull base and upper cervical spine behind.', 'Not usually assessed on chest CT.', 'Adenoid tissue, tumour.', { source: STD }),
    mouth: card('Mouth', 'មាត់', 'Seen from behind the head of a supine patient: tongue at the top of the screen, palate and uvula at the bottom.', 'Teeth, tongue, palate.', 'Not usually assessed on chest CT.', 'Always protect the scope with a bite block on the oral route.', { source: STD }),
    pharynx: card('Oropharynx and hypopharynx', 'បំពង់ក', 'Base of tongue and valleculae in front, epiglottis, piriform recesses at both sides, oesophageal inlet behind.', 'Cervical spine behind; large neck vessels at the sides.', 'Neck CT rather than chest CT.', 'Pooled secretions, collapse, tumour.', { source: STD }),
    larynx: card('Larynx and vocal cords', 'ប្រអប់សំឡេង និងខ្សែសំឡេង', 'Epiglottis, aryepiglottic folds and arytenoids; false cords above the pale true cords, which meet in front at the anterior commissure. Subglottis and cricoid lie below. Check that both cords move.', 'Thyroid and cricoid cartilages. Recurrent laryngeal nerves move the cords.', 'Neck CT: below the hyoid.', 'Cord palsy (the left recurrent nerve loops under the aortic arch, so a left palsy can point to chest disease), tumour, subglottic stenosis after intubation.', { source: STD }),
    trachea: card('Trachea and main carina', 'បំពង់ខ្យល់', 'About 10 to 12 cm. 16 to 20 C-shaped cartilage rings in front and at the sides; flat posterior membrane with long stripes. The last ring is hook-shaped and juts backward between the two main bronchi as the carina, which is normally sharp.', 'Oesophagus behind; aortic arch against the lower left wall; azygos arch and superior vena cava to the right.', 'Midline air column from the lower neck (C6) to about T4 to T5, the level of the sternal angle.', 'Stenosis, collapse, compression from outside, tumour. A wide or blunt carina suggests disease below it.', { nodes: '2R, 2L, 3p, 4R, 4L, 7', source: LIT + GRAY }),
    rmb: card('Right main bronchus', 'ទងសួតធំខាងស្តាំ', 'About 2 cm long, wide and almost in line with the trachea (about 25 degrees). The right upper lobe opening is on the lateral wall; that branch leaves inside the lung root, above the pulmonary artery.', 'Azygos arch over it; right pulmonary artery in front.', 'Leaves the carina steeply downward to the right.', 'Wider and more vertical than the left, so inhaled material and a deep endotracheal tube tend to go this way.', { nodes: '7, 10R', source: MAIN + GRAY }),
    rul: card('Right upper lobe bronchus', 'ទងសួតផ្លែលើខាងស្តាំ', 'Opening on the lateral wall, near 3 o\'clock from behind the head, about 1.5 to 2 cm below the carina; usually ends in three openings. It leaves the main bronchus inside the lung root, above the pulmonary artery.', 'Pulmonary artery branches in front; azygos arch above.', 'Arises just below the carina; seen along its length on axial CT.', 'Post-primary tuberculosis favours the upper lobes.', { variants: 'Two-way instead of three-way division; tracheal bronchus.', nodes: '10R, 11Rs', source: UPPER + GRAY }),
    rb1: card('Right apical segment', 'កំណាត់កំពូល (ស្តាំ)', 'One of the three upper lobe openings, running toward the head.', 'Upper lobe vessels.', 'Runs up to the apex; seen end-on as a ring on axial CT.', 'Tuberculosis, apical tumours. A sharp bend makes it hard to reach with tools.'),
    rb2: card('Right posterior segment', 'កំណាត់ក្រោយ (ស្តាំ)', 'Upper lobe opening running backward and outward.', 'Upper lobe vessels.', 'Runs backward in the upper lobe.', 'Aspiration when lying flat; tuberculosis.'),
    rb3: card('Right anterior segment', 'កំណាត់មុខ (ស្តាំ)', 'Upper lobe opening running forward.', 'Upper lobe vessels.', 'Runs forward, often seen along its length on axial CT.', 'Tumour; compare with the other two openings.'),
    bi: card('Bronchus intermedius', 'ទងសួតកណ្ដាល', 'From the upper lobe opening down to the middle lobe and superior segment openings. Normally no side branch.', 'Right pulmonary artery in front and at the side.', 'Below the right upper lobe take-off, behind the pulmonary artery.', 'Compression by nodes, tumour, foreign body.', { variants: 'Accessory cardiac bronchus from the medial wall.', nodes: '7, 11Rs, 11Ri' }),
    rml: card('Right middle lobe bronchus', 'ទងសួតផ្លែកណ្ដាល', 'Opening on the anterior wall, near 12 o\'clock; divides into lateral and medial.', 'Nodes surround its origin.', 'Runs forward, outward and down.', 'Middle lobe syndrome (collapse behind a narrow opening). Common lavage site in diffuse lung disease.', { nodes: '11Ri, 12R' }),
    rb4: card('Right lateral segment (middle lobe)', 'កំណាត់ចំហៀង (ផ្លែកណ្ដាល)', 'The more lateral of the two middle lobe openings.', 'Segmental vessels.', 'Runs outward and forward.', 'Bronchiectasis, collapse.'),
    rb5: card('Right medial segment (middle lobe)', 'កំណាត់ខាងក្នុង (ផ្លែកណ្ដាល)', 'The more medial and forward of the two middle lobe openings.', 'Lies next to the right heart border.', 'Runs forward beside the heart.', 'Consolidation here blurs the right heart border on a chest film.'),
    rb6: card('Right superior segment (lower lobe)', 'កំណាត់លើនៃផ្លែក្រោម (ស្តាំ)', 'Posterior wall, about opposite the middle lobe opening.', 'Lower lobe artery branches.', 'Runs straight backward.', 'Aspiration when lying flat; easy to miss if you do not turn posteriorly.', { variants: 'Extra subsuperior segment below it.' }),
    rll: card('Right lower lobe bronchus', 'ទងសួតផ្លែក្រោម (ស្តាំ)', 'Continues down past the superior segment; the medial basal opening comes off first.', 'Lower lobe artery lies at its side.', 'Descends toward the diaphragm.', 'Mucus plugs, aspiration.', { nodes: '11Ri, 12R' }),
    rb7: card('Right medial basal segment', 'កំណាត់បាតខាងក្នុង (ស្តាំ)', 'Usually the first basal opening, on the medial wall.', 'Next to the heart and inferior pulmonary vein.', 'Runs down toward the midline.', 'Aspiration.'),
    rbasal: card('Right basal trunk', 'ទងសួតបាត (ស្តាំ)', 'Ends in anterior, lateral and posterior basal openings.', 'Lower lobe vessels.', 'Lower lobe, near the diaphragm.', 'Retained secretions.'),
    rb8: card('Right anterior basal segment', 'កំណាត់បាតខាងមុខ (ស្តាំ)', 'The forward basal opening.', 'Diaphragm below.', 'Runs down and forward.', 'Aspiration.'),
    rb9: card('Right lateral basal segment', 'កំណាត់បាតចំហៀង (ស្តាំ)', 'The middle basal opening, running outward.', 'Diaphragm below.', 'Runs down and outward.', 'Aspiration, bronchiectasis.'),
    rb10: card('Right posterior basal segment', 'កំណាត់បាតខាងក្រោយ (ស្តាំ)', 'The backward basal opening.', 'Diaphragm below, near the spine.', 'Runs down and backward.', 'Dependent when upright or semi-sitting: aspiration, secretions.'),
    lmb: card('Left main bronchus', 'ទងសួតធំខាងឆ្វេង', 'Longer (about 4.5 to 5 cm), narrower and more horizontal than the right (about 45 degrees). Gentle pulsation is normal.', 'Aortic arch over it; left pulmonary artery arching above; oesophagus and descending aorta behind.', 'Runs outward and down under the aortic arch.', 'Compression by vessels or nodes, tumour.', { nodes: '4L, 7, 10L', source: MAIN }),
    lul: card('Left upper lobe bronchus', 'ទងសួតផ្លែលើខាងឆ្វេង', 'Anterolateral opening at the second left carina; splits almost at once into upper division and lingula. On the left this lobar bronchus divides inside the lung, not in the root.', 'Left pulmonary artery arches over and behind it.', 'Short trunk running forward and outward.', 'Tumour, tuberculosis.', { nodes: '10L, 11L', source: LIT + GRAY }),
    lud: card('Left upper division', 'ផ្នែកលើនៃផ្លែលើឆ្វេង', 'Upper branch of the left upper lobe; splits into apicoposterior and anterior.', 'Pulmonary artery branches.', 'Runs up toward the apex.', 'Needs a firm upward flex; tools may be hard to pass.'),
    lb12: card('Left apicoposterior segment', 'កំណាត់កំពូល-ក្រោយ (ឆ្វេង)', 'One opening serving the apical and posterior parts.', 'Upper lobe vessels.', 'Runs up and backward to the apex.', 'Tuberculosis.'),
    lb3: card('Left anterior segment', 'កំណាត់មុខ (ឆ្វេង)', 'Forward opening of the upper division.', 'Upper lobe vessels.', 'Runs forward.', 'Tumour.'),
    ling: card('Lingular bronchus', 'ទងសួតលីងគុយឡា', 'Lower branch of the left upper lobe; divides into superior and inferior.', 'Next to the left heart border.', 'Runs forward and down.', 'Common lavage site in diffuse lung disease; bronchiectasis.', { nodes: '11L, 12L' }),
    lb4: card('Superior lingular segment', 'កំណាត់លីងគុយឡាលើ', 'The upper, more lateral lingular opening.', 'Segmental vessels.', 'Runs outward and forward.', 'Bronchiectasis.'),
    lb5: card('Inferior lingular segment', 'កំណាត់លីងគុយឡាក្រោម', 'The lower lingular opening.', 'Next to the heart.', 'Runs down and forward beside the heart.', 'Consolidation blurs the left heart border.'),
    lll: card('Left lower lobe bronchus', 'ទងសួតផ្លែក្រោម (ឆ្វេង)', 'Posterior and downward opening at the second left carina; the superior segment leaves its back wall early.', 'Descending aorta behind; lower lobe artery at its side.', 'Descends behind the heart.', 'Collapse behind the heart, aspiration.', { nodes: '7, 11L, 12L' }),
    lb6: card('Left superior segment (lower lobe)', 'កំណាត់លើនៃផ្លែក្រោម (ឆ្វេង)', 'Posterior wall, near the start of the lower lobe.', 'Lower lobe artery branches.', 'Runs straight backward.', 'Aspiration when lying flat; tuberculosis.'),
    lbasal: card('Left basal trunk', 'ទងសួតបាត (ឆ្វេង)', 'Ends in medial, anterior, lateral and posterior basal openings (S VII to S X in Gray). In many patients the medial and anterior openings share one stem.', 'Lower lobe vessels.', 'Lower lobe, behind the heart.', 'Retained secretions.', { source: LIT + GRAY }),
    lb7: card('Left medial basal segment', 'កំណាត់បាតខាងក្នុង (ឆ្វេង)', 'Medial basal opening, S VII in Gray\'s Basic Anatomy, next to the heart. Many bronchoscopy sources join it with the anterior basal opening as one stem called LB7+8 (anteromedial basal); this atlas follows the book and shows them apart.', 'Heart and diaphragm.', 'Runs down toward the midline, behind the heart.', 'Aspiration. If you cannot find it, look for the shared anteromedial stem.', { source: LIT + GRAY }),
    lb8: card('Left anterior basal segment', 'កំណាត់បាតខាងមុខ (ឆ្វេង)', 'Anterior basal opening, S VIII in Gray\'s Basic Anatomy. It often comes off the same short stem as the medial basal (LB7+8 in many bronchoscopy sources).', 'Heart and diaphragm.', 'Runs down and forward.', 'Aspiration.', { source: LIT + GRAY }),
    lb9: card('Left lateral basal segment', 'កំណាត់បាតចំហៀង (ឆ្វេង)', 'The outward basal opening.', 'Diaphragm below.', 'Runs down and outward.', 'Bronchiectasis.'),
    lb10: card('Left posterior basal segment', 'កំណាត់បាតខាងក្រោយ (ឆ្វេង)', 'The backward basal opening.', 'Diaphragm below, descending aorta nearby.', 'Runs down and backward.', 'Dependent when upright: aspiration, secretions.')
  };

  /* structures outside the wall (see-through overlay) */
  const vessels = [
    { name: 'Oesophagus', color: [0.82, 0.62, 0.36], r: 0.5, pts: [[0.2, 13, -0.35], [0.35, 6, -0.75], [0.5, 0, -1.35], [0.7, -4, -1.7], [0.7, -8.5, -1.9]] },
    { name: 'Aorta', color: [0.9, 0.16, 0.16], r: 0.85, pts: [[-0.2, -2.6, 2.7], [0.3, 0.4, 2.8], [1.0, 2.4, 2.2], [1.9, 2.75, 0.7], [2.1, 1.8, -0.9], [1.9, -1, -1.9], [1.6, -8.5, -2.4]] },
    { name: 'Left pulmonary artery', color: [0.35, 0.42, 0.95], r: 0.55, pts: [[0.8, -2.0, 2.1], [1.8, -0.9, 1.2], [3.0, -0.8, -0.1], [3.9, -1.9, -1.1], [4.6, -3.6, -1.2]] },
    { name: 'Right pulmonary artery', color: [0.35, 0.42, 0.95], r: 0.55, pts: [[0.8, -2.0, 2.1], [-0.4, -2.0, 1.75], [-1.8, -2.4, 1.55], [-2.9, -3.4, 1.0], [-2.9, -5.2, 0.4]] },
    { name: 'Azygos arch', color: [0.16, 0.7, 0.92], r: 0.34, pts: [[-0.9, -5, -1.9], [-1.1, -1.5, -1.6], [-1.35, 0.5, -0.8], [-1.55, 0.8, 0.5], [-1.5, 0.3, 1.8]] },
    { name: 'Superior vena cava', color: [0.16, 0.55, 0.85], r: 0.65, pts: [[-1.5, 5, 2.0], [-1.55, 1.5, 2.15], [-1.35, -2.4, 2.3]] }
  ];

  window.AIRWAY = { LOBES, branches, pockets, solids, cards, vessels, cardSource: LIT };
})();
