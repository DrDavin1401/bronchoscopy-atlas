/* Lymph node stations, variants, questions, inspection steps and report choices. */
(function () {
  /* sources, all read 8 Dec 2026 */
  const MAP = 'Borders: IASLC node map definition table, reprinted in Transl Lung Cancer Res 2013;2:264.';
  const GUIDE = 'EBUS/EUS reach: ESGE/ERS/ESTS guideline (Vilmann, Eur Respir J 2015;46:40).';
  const DIFFER = 'EBUS/EUS reach: sources differ, not covered by the 2015 ESGE/ERS/ESTS guideline; check this yourself.';
  const AV = 'Ultrasound hint: Avasarala, J Thorac Dis 2020 (table of EBUS station locations).';
  const BOTH = 'Ultrasound hint: Avasarala, J Thorac Dis 2020, and Naur, J Thorac Dis (EBUS training and certification).';
  const EUSG = 'Ultrasound hint: ESGE/ERS/ESTS guideline 2015.';
  const NONE = 'Ultrasound hint: standard teaching, not confirmed from a source.';
  const st = (id, name, pos, map, view, upper, lower, side, us, ebus, eus, usSource, reach = GUIDE) => ({ id, name, pos, map, view, upper, lower, side, us, ebus, eus, source: [MAP, reach, usSource].join(' ') });
  const NOLINE = 'No separate line: these nodes lie between the origins of the lobar bronchi.';

  const stations = [
    st('2R', 'Right upper paratracheal', [-1.4, 8.0, 0.9], [43, 19], { b: 'trachea', f: 0.22 }, 'Apex of the right lung and pleura; in the midline, the upper border of the manubrium.', 'Where the lower edge of the innominate vein meets the trachea.', 'Right and left are divided at the LEFT lateral wall of the trachea.', 'Right side of the upper trachea, above where the innominate vein meets it (about the level of the top of the aortic arch).', 'Yes', 'Usually no', AV),
    st('2L', 'Left upper paratracheal', [1.35, 8.0, 0.9], [57, 19], { b: 'trachea', f: 0.22 }, 'Apex of the left lung and pleura; in the midline, the upper border of the manubrium.', 'Upper border of the aortic arch.', 'Left of the left lateral tracheal wall.', 'Left side of the trachea, above the upper edge of the aortic arch.', 'Yes', 'Yes', AV),
    st('3p', 'Retrotracheal', [0, 5.5, -1.0], [50, 24], { b: 'trachea', f: 0.45 }, 'Apex of the chest.', 'Level of the carina.', 'Behind the trachea.', 'Probe turned to the back wall; the oesophagus is close.', 'Yes', 'Yes', NONE, DIFFER),
    st('3a', 'Prevascular', [-0.4, 6.0, 3.2], [41, 26], { b: 'trachea', f: 0.45 }, 'Apex of the chest.', 'Level of the carina.', 'Behind the sternum, in front of the superior vena cava on the right and of the left carotid artery on the left.', 'In front of the great vessels, away from the airway.', 'No', 'Usually no', NONE, DIFFER),
    st('4R', 'Right lower paratracheal', [-1.5, 2.2, 0.8], [43, 33], { b: 'trachea', f: 0.72 }, 'Where the lower edge of the innominate vein meets the trachea.', 'Lower border of the azygos vein.', 'Includes pretracheal nodes up to the left lateral tracheal wall.', 'Lower trachea, about 1 to 2 cm above the carina, between 12 and 3 o\'clock, above the azygos vein. The node often lies on the superior vena cava.', 'Yes', 'Usually no', BOTH),
    st('4L', 'Left lower paratracheal', [1.45, 1.4, 0.2], [57, 36], { b: 'trachea', f: 0.82 }, 'Upper margin of the aortic arch.', 'Upper rim of the left main pulmonary artery.', 'Left of the left tracheal wall, medial to the ligamentum arteriosum.', 'Lower trachea at about 9 o\'clock, between the aortic arch above and the left pulmonary artery below (the two vessels look like "Mickey Mouse ears").', 'Yes', 'Yes', BOTH),
    st('5', 'Subaortic (aortopulmonary window)', [3.0, 1.2, 0.5], [68, 38], { b: 'lmb', f: 0.2 }, 'Lower border of the aortic arch.', 'Upper rim of the left main pulmonary artery.', 'Lateral to the ligamentum arteriosum.', 'Beyond the aorta and pulmonary artery: it can seldom be sampled without crossing a great vessel. Surgical (VATS) biopsy is the usual method.', 'No', 'Rarely sampled', EUSG),
    st('6', 'Para-aortic', [2.4, 3.4, 2.4], [66, 27], { b: 'trachea', f: 0.65 }, 'A line touching the upper border of the aortic arch.', 'Lower border of the aortic arch.', 'In front of and beside the ascending aorta and arch.', 'Beyond the aorta: it can seldom be sampled without crossing a great vessel. Surgical (VATS) biopsy is the usual method.', 'No', 'Rarely sampled', EUSG),
    st('7', 'Subcarinal', [0, -1.9, -0.2], [52, 52], { b: 'rmb', f: 0.45 }, 'Main carina.', 'Right: lower border of the bronchus intermedius. Left: upper border of the lower lobe bronchus.', 'Between the two main bronchi.', 'Probe facing the midline on the medial wall of either main bronchus, below the carina. Do not mistake the oesophagus for a node.', 'Yes', 'Yes', BOTH),
    st('8', 'Para-oesophageal', [0.5, -6.0, -2.3], [52, 90], { b: 'rll', f: 0.4 }, 'Right: lower border of the bronchus intermedius. Left: upper border of the lower lobe bronchus.', 'Diaphragm.', 'Beside the oesophagus, right or left of the midline.', 'Reached from the oesophagus (EUS).', 'No', 'Yes', EUSG),
    st('9', 'Pulmonary ligament', [-1.0, -7.4, -2.0], [45, 103], { b: 'rbasal', f: 0.5 }, 'Inferior pulmonary vein.', 'Diaphragm.', 'Within the pulmonary ligament.', 'Reached from the oesophagus (EUS).', 'No', 'Yes', EUSG),
    st('10R', 'Right hilar', [-2.0, -0.7, 0.8], [33, 42], { b: 'rmb', f: 0.55 }, 'Lower rim of the azygos vein.', 'Interlobar region.', 'Beside the right main bronchus and hilar vessels.', 'Right main bronchus or upper lobe opening with the probe looking up, below the lower rim of the azygos vein.', 'Yes', 'No', BOTH),
    st('10L', 'Left hilar', [2.6, -1.2, 0.4], [66, 49], { b: 'lmb', f: 0.55 }, 'Upper rim of the left pulmonary artery.', 'Interlobar region.', 'Beside the left main bronchus and hilar vessels.', 'Left main bronchus or upper lobe opening with the probe looking up, at about 10 o\'clock, below the upper rim of the left pulmonary artery.', 'Yes', 'No', BOTH),
    st('11R', 'Right interlobar (11s and 11i)', [-2.1, -3.1, 0.7], [31, 58], { b: 'bi', f: 0.35 }, NOLINE, NOLINE, '11s: between the upper lobe bronchus and the bronchus intermedius. 11i: between the middle and lower lobe bronchi.', '11s: lateral wall between the upper lobe bronchus and the bronchus intermedius. 11i: between the middle and lower lobe openings.', 'Yes', 'No', AV),
    st('11L', 'Left interlobar', [3.4, -4.4, 0.4], [76, 66], { b: 'lmb', f: 0.88 }, NOLINE, NOLINE, 'Between the origins of the left upper and lower lobe bronchi.', 'Enter the top of the lower lobe bronchus and place the probe on the carina between upper and lower lobes, turned slightly left.', 'Yes', 'No', AV),
    st('12R', 'Right lobar', [-2.7, -4.7, 0.5], [24, 74], { b: 'rll', f: 0.3 }, 'No separate line: beside the lobar bronchi.', 'Below the lobar bronchi the nodes are segmental (station 13).', 'Beside the right lobar bronchi.', 'Along the lobar bronchi, if the scope can reach.', 'Sometimes', 'No', NONE),
    st('12L', 'Left lobar', [4.6, -4.9, -0.1], [79, 77], { b: 'lll', f: 0.3 }, 'No separate line: beside the lobar bronchi.', 'Below the lobar bronchi the nodes are segmental (station 13).', 'Beside the left lobar bronchi.', 'Along the lobar bronchi, if the scope can reach.', 'Sometimes', 'No', NONE)
  ];

  const trunk = { dir: [-0.82, 0.02, 0.04], len: 0.7 };
  const variants = [
    { id: 'normal', group: 'normal', name: 'Normal airway', text: 'The standard teaching pattern.', start: { b: 'trachea', f: 0.8 } },
    { id: 'tbronchus', group: 'variant', name: 'Tracheal bronchus', text: 'A bronchus leaving the right tracheal wall above the carina, usually supplying part or all of the right upper lobe. Check for it before one-lung ventilation or a deep tube.', start: { b: 'trachea', f: 0.69 }, look: [-1.1, 2.45, 0.3], add: [{ id: 'vtb', parent: null, pts: [[0, 2.3, 0.28], [-1.0, 2.45, 0.3], [-2.0, 2.9, 0.3]], r: [0.46, 0.3], kind: 'lobar', deco: true, label: 'Tracheal bronchus' }] },
    { id: 'cardiac', group: 'variant', name: 'Accessory cardiac bronchus', text: 'A rare extra branch from the medial wall of the bronchus intermedius or right main bronchus, pointing toward the heart. Often blind-ending.', start: { b: 'bi', f: 0.05 }, look: [-0.7, -3.2, 0.1], add: [{ id: 'vac', parent: null, pts: [[-1.14, -2.8, 0.04], [-0.55, -3.35, 0.1], [-0.2, -4.2, 0.15]], r: [0.34, 0.2], kind: 'lobar', deco: true, label: 'Accessory bronchus' }] },
    { id: 'rul2', group: 'variant', name: 'Two-way right upper lobe', text: 'The right upper lobe divides into two, and one limb divides again, instead of three openings side by side.', start: { b: 'rul', f: 0.15 }, add: [{ id: 'rul23', parent: 'rul', dir: trunk.dir, len: trunk.len, r: [0.38, 0.36], kind: 'lobar', lobe: 'RUL', code: 'RB2+3', map: [21, 47], before: 'rb2' }], reparent: { rb2: 'rul23', rb3: 'rul23' } },
    { id: 'subsup', group: 'variant', name: 'Subsuperior segment (RB*)', text: 'An extra posterior branch of the lower lobe below the superior segment.', start: { b: 'rll', f: 0.15 }, look: [-2.25, -5.4, -0.8], add: [{ id: 'rbstar', parent: 'rll', dir: [-0.55, -0.45, -0.72], len: 1.3, r: [0.25, 0.22], seg: true, extra: true, lobe: 'RLL', code: 'RB*', map: [46, 82] }] },
    { id: 'compress', group: 'abnormal', name: 'Compression from outside', text: 'A smooth bulge with normal-looking mucosa narrows the wall: think of nodes, thyroid, vessel or mediastinal mass.', start: { b: 'trachea', f: 0.52 }, solids: [{ type: 'ell', c: [-1.62, 3.0, 0.45], rad: [1.2, 1.35, 1.25], mat: 'mucosa' }] },
    { id: 'wide', group: 'abnormal', name: 'Widened main carina', text: 'The carina is broad and blunt instead of sharp: think of enlarged subcarinal nodes (station 7).', start: { b: 'trachea', f: 0.84 }, solids: [{ type: 'ell', c: [0.05, -1.25, 0], rad: [0.95, 1.1, 1.15], mat: 'mucosa' }] },
    { id: 'tumour', group: 'abnormal', name: 'Endobronchial tumour', text: 'An irregular growth at the right upper lobe opening. Describe site, size, percentage of obstruction and distance from the carina.', start: { b: 'rmb', f: 0.25 }, solids: [{ type: 'sph', c: [-1.33, -1.68, 0.16], r: 0.38, noise: 0.1, mat: 'tumour' }] },
    { id: 'infil', group: 'abnormal', name: 'Mucosal infiltration', text: 'Red, thickened, irregular mucosa with lost cartilage detail along the left main bronchus.', start: { b: 'lmb', f: 0.12 }, region: { c: [1.7, -1.7, -0.07], r: 1.35, amp: 0.13 } },
    { id: 'mucus', group: 'abnormal', name: 'Mucus plug', text: 'Thick secretions blocking a lower lobe bronchus. Suction and send a sample.', start: { b: 'bi', f: 0.7 }, solids: [{ type: 'sph', c: [-1.56, -4.2, -0.22], r: 0.34, noise: 0.05, mat: 'mucus' }, { type: 'cap', a: [-1.56, -4.2, -0.22], b: [-1.3, -3.7, 0.4], r: 0.1, mat: 'mucus' }] },
    { id: 'clot', group: 'abnormal', name: 'Blood clot', text: 'A dark clot in the lingula marks a possible bleeding site.', start: { b: 'lul', f: 0.1 }, look: [4.72, -3.55, 0.62], solids: [{ type: 'sph', c: [4.72, -3.55, 0.62], r: 0.25, noise: 0.06, mat: 'clot' }] },
    { id: 'fbody', group: 'abnormal', name: 'Foreign body', text: 'An inhaled object in the bronchus intermedius. Do not push it further.', start: { b: 'rmb', f: 0.45 }, solids: [{ type: 'ell', c: [-1.17, -2.9, -0.08], rad: [0.3, 0.46, 0.3], mat: 'object' }] },
    { id: 'stenosis', group: 'abnormal', name: 'Tracheal stenosis', text: 'A short circumferential narrowing in the upper trachea, as after intubation or tracheostomy.', start: { b: 'trachea', f: 0.04 }, stenosis: { b: 'trachea', s: 3.0, w: 0.45, depth: 0.5 } },
    { id: 'ecac', group: 'abnormal', name: 'Expiratory central airway collapse', text: 'The posterior membrane bulges forward in expiration or cough. Watch with breathing on, then press Cough. No grading threshold is applied here.', start: { b: 'trachea', f: 0.4 }, collapse: true }
  ];

  const A = 'LITFL "Anatomy for bronchoscopy"; confirm in your atlas.';
  const S = 'Standard teaching, needs your source.';
  const N = 'IASLC node map definition table, Transl Lung Cancer Res 2013;2:264 (read 8 Dec 2026).';
  const G = 'ESGE/ERS/ESTS guideline, Eur Respir J 2015;46:40 (read 8 Dec 2026).';
  const O = 'Ray et al., J Thorac Dis, equipment and setup for ICU bronchoscopy (read 8 Dec 2026).';
  /* [question, options, index of correct option, explanation, source, topic] */
  const mcq = [
    ['From behind the head of a supine patient, the right main bronchus appears on which side of the screen?', ['Left', 'Right', 'Top', 'Bottom'], 1, 'Operator and patient share the same right and left, with the front of the airway at 12 o\'clock.', O, 'Orientation'],
    ['You face a sitting patient from the front. Where is the posterior tracheal membrane on the screen?', ['12 o\'clock', '3 o\'clock', '6 o\'clock', '9 o\'clock'], 0, 'Facing the patient turns the picture by 180 degrees.', O, 'Orientation'],
    ['Which sign most reliably shows you the back of the trachea?', ['Cartilage rings', 'Long folds of the posterior membrane', 'Mucus', 'Vessels on the mucosa'], 1, 'Rings are in front and at the sides; the striped flat membrane is posterior.', A, 'Orientation'],
    ['Pushing the thumb lever down moves the tip of a flexible bronchoscope:', ['Down', 'Up', 'Left', 'Right'], 1, 'The tip moves in one plane only: lever down, tip up.', S, 'Handling'],
    ['To turn toward a side branch at 3 o\'clock you should:', ['Move the lever sideways', 'Rotate the scope, then flex', 'Only push harder', 'Withdraw to the larynx'], 1, 'There is no sideways flexion: rotate the whole scope, then flex.', S, 'Handling'],
    ['How many segments are usually described in the right lung?', ['8', '9', '10', '12'], 2, 'Right 10: three upper, two middle, five lower.', A, 'Segments'],
    ['Which two left upper lobe segments are joined into one opening, LB1+2?', ['Apical and posterior', 'Anterior and lingular', 'Superior and inferior lingular', 'Anterior and posterior'], 0, 'Apical (S I) and posterior (S II) are joined as the apicoposterior segment on the left. Many bronchoscopy sources also join the left medial and anterior basal segments (LB7+8); this atlas follows Gray and keeps them apart.', A, 'Segments'],
    ['The right middle lobe opening comes from which wall?', ['Posterior', 'Anterior', 'Medial', 'It comes from the trachea'], 1, 'It is anterior, near 12 o\'clock from behind the head.', A, 'Segments'],
    ['RB6 points mainly:', ['Anteriorly', 'Medially', 'Posteriorly', 'Upward'], 2, 'The superior segment of the lower lobe arises from the posterior wall.', A, 'Segments'],
    ['The first basal opening usually met in the right lower lobe is:', ['RB10', 'RB9', 'RB8', 'RB7'], 3, 'RB7, the medial basal, leaves the medial wall before RB8 to RB10.', S, 'Segments'],
    ['The lingula divides into:', ['Medial and lateral', 'Superior and inferior', 'Anterior and posterior', 'Three segments'], 1, 'LB4 superior and LB5 inferior.', A, 'Segments'],
    ['Which structure arches over the right main bronchus?', ['Aorta', 'Azygos vein', 'Thoracic duct', 'Left atrium'], 1, 'The azygos arches over it on the way to the superior vena cava.', A, 'Relations'],
    ['Which structure arches over the left main bronchus?', ['Aorta', 'Azygos vein', 'Superior vena cava', 'Right pulmonary artery'], 0, 'The aortic arch passes over the left main bronchus.', A, 'Relations'],
    ['What lies directly behind the posterior tracheal membrane?', ['Aortic arch', 'Thyroid isthmus', 'Oesophagus', 'Pulmonary trunk'], 2, 'The oesophagus, which matters for biopsy and stenting.', A, 'Relations'],
    ['Which recurrent laryngeal nerve loops under the aortic arch?', ['Right', 'Left', 'Both', 'Neither'], 1, 'So a left cord palsy can be a sign of chest disease.', S, 'Relations'],
    ['A tracheal bronchus usually arises from:', ['Left tracheal wall', 'Right tracheal wall', 'Posterior membrane', 'Cricoid'], 1, 'Right lateral wall, above the carina.', S, 'Variants'],
    ['Usual lavage sites in diffuse lung disease are:', ['RB1 and LB1+2', 'Right middle lobe or lingula', 'RB10 and LB10', 'Main bronchi'], 1, 'They are accessible and give good fluid return.', S, 'Clinical'],
    ['In a patient lying flat, aspirated material tends to reach:', ['Anterior segments', 'Upper lobe posterior and lower lobe superior segments', 'Lingula', 'Middle lobe only'], 1, 'These are the dependent segments when supine.', S, 'Clinical'],
    ['In adults, inhaled foreign bodies more often enter the right side because the right main bronchus is:', ['Longer and narrower', 'Wider, shorter and more vertical', 'More horizontal', 'Posterior'], 1, 'It is closer to a straight continuation of the trachea.', A, 'Clinical'],
    ['A broad, blunt main carina most suggests:', ['Normal ageing', 'Disease below the carina, such as enlarged nodes', 'Asthma', 'A tracheal bronchus'], 1, 'Think of station 7.', S, 'Clinical'],
    ['The CT "bronchus sign" means:', ['A bronchus leads into or through the lesion', 'The bronchus is calcified', 'Air outside the bronchus', 'Two bronchi are fused'], 0, 'It suggests a better chance of reaching the lesion bronchoscopically.', S, 'CT'],
    ['Which node station is below the main carina?', ['4R', '5', '7', '10L'], 2, 'Station 7 is subcarinal.', N, 'Nodes'],
    ['Which station is NOT usually sampled by EBUS-TBNA?', ['4R', '7', '5', '11L'], 2, 'Station 5 lies beyond the aorta and pulmonary artery.', G, 'Nodes'],
    ['The lower border of station 4R is:', ['Upper rim of the azygos vein', 'Lower border of the azygos vein', 'Main carina', 'Aortic arch'], 1, 'Below it the nodes are hilar (10R).', N, 'Nodes'],
    ['Station 4L is found between:', ['Aortic arch and left pulmonary artery', 'Azygos and superior vena cava', 'Oesophagus and spine', 'Two lobar bronchi'], 0, 'This is the classic ultrasound window.', N, 'Nodes']
  ].map((q, i) => ({ id: 'm' + (i + 1), q: q[0], options: q[1], answer: q[2], why: q[3], source: q[4], topic: q[5] }));

  const inspection = [
    { id: 'nose', text: 'Nose or mouth: route, bite block, lubrication', loc: 'mouth' },
    { id: 'pharynx', text: 'Pharynx: secretions, masses', loc: 'pharynx' },
    { id: 'larynx', text: 'Larynx: epiglottis, arytenoids, both vocal cords move', loc: 'larynx' },
    { id: 'subglottis', text: 'Subglottis: calibre', loc: 'larynx' },
    { id: 'trachea', text: 'Trachea: calibre, shape, membrane movement, mucosa', loc: 'trachea' },
    { id: 'carina', text: 'Main carina: sharp, mobile', loc: 'trachea' }
  ];

  const report = {
    route: ['Oral', 'Nasal', 'Endotracheal tube', 'Tracheostomy', 'Laryngeal mask'],
    indication: ['Suspected lung cancer', 'Infection', 'Haemoptysis', 'Collapse or secretions', 'Interstitial lung disease', 'Mediastinal nodes', 'Foreign body', 'Airway stenosis', 'Cough', 'Other'],
    finding: ['Normal', 'Erythema or oedema', 'Mucoid secretions', 'Purulent secretions', 'Mucus plug', 'Fresh blood', 'Blood clot', 'Endobronchial mass', 'Mucosal infiltration', 'Extrinsic compression', 'Stenosis', 'Dynamic collapse', 'Foreign body', 'Anatomical variant', 'Widened carina', 'Vocal cord immobility'],
    degree: ['', 'mild', 'moderate', 'severe', 'complete obstruction'],
    sample: ['Bronchial washing', 'Bronchoalveolar lavage', 'Brushing', 'Endobronchial biopsy', 'Transbronchial biopsy', 'TBNA', 'EBUS-TBNA']
  };

  window.LEARN = { stations, variants, mcq, inspection, report };
})();
