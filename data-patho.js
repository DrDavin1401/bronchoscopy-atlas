/* Free pathology set. Pictures are computer simulations (see paint.js), not patient images.
   Text order: [English, Khmer, French]. src 'book' = the point was read in Trosini-Désert & Buemi,
   "Bronchoscopie descriptive: thésaurus et atlas" (further reading only; none of its pictures are used).
   Everything is a draft until a pulmonologist marks it reviewed. */
(function () {
  const mass = (x, y, rx, ry, col, o) => Object.assign({ t: 'mass', x, y, rx, ry, col }, o);
  const patch = (x, y, rx, ry, col, o) => Object.assign({ t: 'patch', x, y, rx, ry, col }, o);
  const pool = (x, y, rx, ry, col, o) => Object.assign({ t: 'pool', x, y, rx, ry, col }, o);
  const spots = (count, from, to, r, col, o) => Object.assign({ t: 'spots', count, from, to, r, col }, o);
  window.PaintKit = { mass, patch, pool, spots };

  const item = (id, spec, group, name, clue, src) => ({ id, spec, group, name, clue, src: src || 'general' });

  window.PATHO = [
    item('n-trachea', { view: 'trachea', seed: 3 }, 'normal',
      ['Normal trachea', 'បំពង់ខ្យល់ធម្មតា', 'Trachée normale'],
      ['Cartilage rings in front and at the sides; flat membranous wall behind.', 'មានរង្វង់ឆ្អឹងខ្ចីនៅខាងមុខ និងចំហៀង ហើយជញ្ជាំងសាច់រាបស្មើនៅខាងក្រោយ។', 'Anneaux cartilagineux en avant et sur les côtés ; paroi membraneuse plane en arrière.']),
    item('n-carina', { view: 'carina', seed: 4 }, 'normal',
      ['Normal main carina', 'ការីណា (carina) ធម្មតា', 'Carène principale normale'],
      ['A sharp spur separates the two main bronchi.', 'មានគែមស្តើងច្បាស់ ខណ្ឌទងសួតធំទាំងពីរ។', 'Un éperon fin sépare les deux bronches principales.']),
    item('n-cords', { view: 'larynx', seed: 5 }, 'normal',
      ['Normal vocal cords', 'ខ្សែសំឡេងធម្មតា', 'Cordes vocales normales'],
      ['Two pale, symmetrical cords that open on breathing in.', 'ខ្សែសំឡេងពីរពណ៌ស្លេក ស្មើគ្នា ហើយបើកពេលដកដង្ហើមចូល។', 'Deux cordes pâles et symétriques, qui s\'écartent à l\'inspiration.']),
    item('tumour', { view: 'tube', seed: 11, layers: [mass(0.2, 0.1, 0.4, 0.36, [206, 128, 122], { cauliflower: true, necrotic: true, blood: true, rough: 0.09 })] }, 'tumour',
      ['Irregular endobronchial tumour', 'ដុំសាច់មិនរាបស្មើក្នុងទងសួត', 'Tumeur endobronchique irrégulière'],
      ['Irregular, necrotic, easily bleeding growth: suspect cancer and take several biopsies.', 'ដុំសាច់រដិបរដុប មានជាលិកាងាប់ ងាយហូរឈាម៖ សង្ស័យមហារីក ត្រូវកាត់សាច់ពិនិត្យច្រើនដុំ។', 'Bourgeon irrégulier, nécrotique, saignant au contact : suspecter un cancer et multiplier les biopsies.']),
    item('compression', { view: 'compress', seed: 12 }, 'airway',
      ['Extrinsic compression', 'ការសង្កត់ពីខាងក្រៅ', 'Compression extrinsèque'],
      ['The wall bulges inward but the mucosa stays intact: look for a mass or node outside.', 'ជញ្ជាំងប៉ោងចូលក្នុង តែស្រទាប់ខាងលើនៅរលោង៖ រកដុំ ឬកូនកណ្ដុរនៅខាងក្រៅ។', 'La paroi bombe vers la lumière mais la muqueuse reste intacte : chercher une masse ou un ganglion à l\'extérieur.']),
    item('pus', { view: 'bronchus', seed: 13, redness: 0.35, layers: [pool(0.02, 0.36, 0.5, 0.24, [190, 178, 78], { rough: 0.07 }), { t: 'streak', line: [-0.5, -0.1, -0.1, 0.28], w: 0.07, col: [204, 192, 100] }] }, 'infection',
      ['Purulent secretions', 'ស្លេស្មមានខ្ទុះ', 'Sécrétions purulentes'],
      ['Thick yellow-green pus suggests bacterial infection: send a sample to microbiology.', 'ខ្ទុះខាប់ពណ៌លឿងបៃតង បង្ហាញពីការឆ្លងបាក់តេរី៖ ផ្ញើសំណាកទៅមន្ទីរពិសោធន៍មេរោគ។', 'Pus épais jaune-vert évoquant une infection bactérienne : prélever pour la microbiologie.']),
    item('plug', { view: 'tube', seed: 14, layers: [pool(0, 0.03, 0.46, 0.42, [214, 208, 178], { rough: 0.1, alpha: 0.9 })] }, 'airway',
      ['Mucus plug', 'ស្ទះដោយកំណកស្លេស្ម', 'Bouchon muqueux'],
      ['A sticky plug fills the lumen and can cause collapse beyond it.', 'ស្លេស្មស្អិតបិទប្រហោងទងសួត អាចធ្វើឲ្យសួតខាងចុងស្វិត។', 'Un bouchon collant obstrue la lumière et peut provoquer une atélectasie en aval.']),
    item('clot', { view: 'tube', seed: 15, layers: [pool(0.03, 0.08, 0.42, 0.4, [92, 6, 8], { rough: 0.11, alpha: 0.97 }), spots(14, 0.45, 0.85, 0.035, [130, 10, 10], { lift: 0.3 })] }, 'bleeding',
      ['Blood clot', 'កំណកឈាម', 'Caillot de sang'],
      ['Dark clot blocking the bronchus. Do not pull it out blindly while bleeding may restart.', 'កំណកឈាមពណ៌ក្រហមចាស់បិទទងសួត។ កុំទាញចេញដោយមិនប្រយ័ត្ន ព្រោះអាចហូរឈាមឡើងវិញ។', 'Caillot sombre obstruant la bronche. Ne pas l\'arracher sans précaution : le saignement peut reprendre.']),
    item('peanut', { view: 'tube', seed: 16, redness: 0.3, layers: [{ t: 'object', shape: 'peanut', x: 0.04, y: 0.1, size: 0.27, rot: 0.5, col: [212, 166, 100] }] }, 'foreign',
      ['Foreign body (peanut)', 'វត្ថុចម្លែក (សណ្ដែកដី)', 'Corps étranger (cacahuète)'],
      ['Food in the airway inflames the mucosa; plan the removal tool before touching it.', 'អាហារធ្លាក់ចូលផ្លូវដង្ហើម ធ្វើឲ្យរលាក៖ ត្រូវរៀបចំឧបករណ៍យកចេញ មុនប៉ះវា។', 'Un aliment inhalé enflamme la muqueuse ; préparer l\'instrument d\'extraction avant de le toucher.']),
    item('stenosis', { view: 'stenosis', seed: 17, rings: 0.35, rim: [234, 208, 192] }, 'airway',
      ['Concentric tracheal stenosis', 'បំពង់ខ្យល់រួមតូចជុំវិញ', 'Sténose trachéale concentrique'],
      ['Pale scar ring narrowing the airway, for example after intubation. Note length, degree and distance from the cords.', 'ស្លាកស្នាមពណ៌ស្លេកធ្វើឲ្យបំពង់ខ្យល់តូច ឧទាហរណ៍ក្រោយដាក់បំពង់ជំនួយដង្ហើម។ កត់ត្រាប្រវែង កម្រិត និងចម្ងាយពីខ្សែសំឡេង។', 'Anneau cicatriciel pâle, par exemple après intubation. Noter longueur, degré et distance des cordes vocales.'], 'book'),
    item('edac', { view: 'edac', seed: 18 }, 'airway',
      ['Excessive dynamic airway collapse', 'ជញ្ជាំងក្រោយបាក់ចូលខ្លាំងពេលដកដង្ហើមចេញ', 'Collapsus dynamique expiratoire excessif'],
      ['The back wall bulges forward on breathing out, narrowing the lumen by more than half.', 'ជញ្ជាំងខាងក្រោយប៉ោងមកមុខពេលដកដង្ហើមចេញ ធ្វើឲ្យប្រហោងតូចជាងពាក់កណ្ដាល។', 'La paroi postérieure bombe à l\'expiration et réduit la lumière de plus de 50 %.'], 'book'),
    item('widecarina', { view: 'widecarina', seed: 19, redness: 0.14 }, 'airway',
      ['Widened carina', 'ការីណាធំទូលាយខុសធម្មតា', 'Carène élargie'],
      ['A broad, blunt carina suggests enlarged subcarinal nodes or a mass (station 7).', 'ការីណាក្រាស់ទាល បង្ហាញថាអាចមានកូនកណ្ដុរ ឬដុំនៅក្រោមការីណា (ស្ថានីយ៍ ៧)។', 'Une carène épaisse et émoussée évoque des ganglions ou une masse sous-carénaire (station 7).']),
    item('anthracosis', { view: 'bronchus', seed: 20, layers: [patch(-0.5, -0.22, 0.22, 0.17, [34, 26, 30], { rough: 0.12, lift: 0, soft: 0.35 }), patch(0.52, 0.3, 0.19, 0.15, [40, 30, 34], { rough: 0.13, lift: 0, soft: 0.35 }), patch(0.06, 0.5, 0.15, 0.1, [36, 28, 30], { rough: 0.1, lift: 0, soft: 0.35 }), spots(30, 0.35, 0.8, 0.025, [44, 34, 38], { lift: 0, alpha: 0.85 })] }, 'other',
      ['Anthracosis', 'ការស្អំពណ៌ខ្មៅ (anthracosis)', 'Anthracose'],
      ['Flat black pigment in the mucosa, often from smoke or dust exposure.', 'ចំណុចខ្មៅរាបស្មើក្នុងស្រទាប់ទងសួត ច្រើនកើតពីផ្សែង ឬធូលី។', 'Pigment noir plan dans la muqueuse, souvent lié aux fumées ou aux poussières.'], 'book'),
    item('candida', { view: 'trachea', seed: 21, redness: 0.28, layers: [spots(52, 0.4, 0.88, 0.05, [246, 242, 228], { lift: 0.08, soft: 0.75 }), patch(-0.46, 0.28, 0.24, 0.16, [244, 240, 222], { rough: 0.15, opaque: true }), patch(0.42, -0.3, 0.18, 0.13, [244, 240, 222], { rough: 0.14, opaque: true }), patch(0.5, 0.32, 0.12, 0.16, [240, 236, 218], { rough: 0.12, opaque: true })] }, 'infection',
      ['White plaques (Candida)', 'បន្ទះសៗ (ផ្សិត Candida)', 'Plaques blanches (candidose)'],
      ['Curd-like white plaques on red mucosa: confirm with brushing or biopsy.', 'បន្ទះសៗដូចកាកទឹកដោះលើស្រទាប់ក្រហម៖ បញ្ជាក់ដោយដុសយកកោសិកា ឬកាត់សាច់ពិនិត្យ។', 'Plaques blanches crémeuses sur muqueuse rouge : confirmer par brossage ou biopsie.']),
    item('paralysis', { view: 'larynx', seed: 22, leftOpen: 0.035, rightOpen: 0.28 }, 'larynx',
      ['Vocal cord paralysis', 'ខ្សែសំឡេងខ្វិនមួយចំហៀង', 'Paralysie d\'une corde vocale'],
      ['One cord stays near the midline and does not move: think of the recurrent laryngeal nerve.', 'ខ្សែសំឡេងម្ខាងនៅជិតកណ្ដាល មិនកម្រើក៖ គិតដល់សរសៃប្រសាទ recurrent laryngeal។', 'Une corde reste immobile près de la ligne médiane : penser au nerf laryngé récurrent.'], 'book'),
    item('bronchitis', { view: 'bronchus', seed: 23, redness: 0.82, vessels: 2.2, layers: [spots(10, 0.35, 0.75, 0.04, [214, 205, 170], { lift: 0.4, alpha: 0.7 })] }, 'infection',
      ['Acute inflammation of the mucosa', 'ស្រទាប់ទងសួតរលាកស្រួចស្រាវ', 'Inflammation aiguë de la muqueuse'],
      ['Red, swollen mucosa that hides the vessels and bleeds easily. The appearance alone does not give the cause.', 'ស្រទាប់ក្រហម ហើម ងាយហូរឈាម។ រូបរាងតែមួយមិនអាចប្រាប់មូលហេតុបានទេ។', 'Muqueuse rouge et épaissie, fragile. L\'aspect seul ne donne pas la cause.'], 'book')
  ];
})();
