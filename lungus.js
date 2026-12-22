/* Lung ultrasound 3D: a chest you can turn, 12 scan zones, and a simulated ultrasound picture for each zone.
   The chest and the scan pictures are drawn by this file (no libraries): a teaching simulation. At the bottom of the page are two real scans
   with a free licence (CC BY-SA 4.0, author Tinss, Wikimedia Commons), shown with credit, licence and source link. */
(function () {
  const { h, views, L, sound } = UI;
  const TAU = Math.PI * 2;
  const A = 1.0, BD = 0.62; /* chest half-width and half-depth */

  /* ---------- words: [English, Khmer, French] ---------- */
  const TXT = {
    title: ['Lung ultrasound 3D', 'អ៊ុលត្រាសោនសួត 3D', 'Échographie pulmonaire 3D'],
    sub: ['Turn the chest, put the probe on a zone, and see the picture you would get. The pictures here are simulated for learning. Two real scans are at the bottom.', 'បង្វិលទ្រូង ដាក់ប្រូបលើតំបន់មួយ ហើយមើលរូបភាពដែលអ្នកនឹងឃើញ។ រូបភាពនៅទីនេះជាការក្លែងធ្វើសម្រាប់សិក្សា។ ការស្កេនពិតពីរនៅខាងក្រោមបំផុត។', 'Tournez le thorax, posez la sonde sur une zone et voyez l\'image obtenue. Les images ici sont simulées pour apprendre. Deux vraies échographies sont en bas.'],
    draft: ['Simulation · draft for review', 'ការក្លែងធ្វើ · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Simulation · brouillon à relire'],
    case: ['Case', 'ករណី', 'Cas'],
    hint: ['Drag the chest to turn it. Tap a dot to put the probe there.', 'អូសទ្រូងដើម្បីបង្វិល។ ចុចលើចំណុចដើម្បីដាក់ប្រូប។', 'Faites glisser le thorax pour le tourner. Touchez un point pour poser la sonde.'],
    sideNote: ['Right and left are the patient\'s right and left.', 'ស្តាំ និងឆ្វេង គឺជាខាងស្តាំ និងខាងឆ្វេងរបស់អ្នកជំងឺ។', 'Droite et gauche sont celles du patient.'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right side', 'ខាងស្តាំ', 'Côté droit'], left: ['Left side', 'ខាងឆ្វេង', 'Côté gauche'], auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'],
    zones: ['Scan zones (tap one)', 'តំបន់ស្កេន (ចុចមួយ)', 'Zones d\'examen (touchez-en une)'],
    probeOn: ['Probe on', 'ប្រូបលើ', 'Sonde sur'],
    R: ['Right', 'ស្តាំ', 'Droite'], Lf: ['Left', 'ឆ្វេង', 'Gauche'],
    ant: ['front', 'មុខ', 'avant'], lat: ['side', 'ចំហៀង', 'côté'], post: ['back', 'ក្រោយ', 'arrière'], up: ['upper', 'លើ', 'haut'], low: ['lower', 'ក្រោម', 'bas'],
    bmode: ['B-mode (picture)', 'B-mode (រូបភាព)', 'Mode B (image)'], mmode: ['M-mode (over time)', 'M-mode (តាមពេល)', 'Mode M (dans le temps)'],
    mnote: ['M-mode shows one line of the picture over time. Lung sliding looks like a seashore. No sliding looks like a barcode.', 'M-mode បង្ហាញខ្សែមួយនៃរូបភាពតាមពេលវេលា។ ការរអិលសួតមើលទៅដូចឆ្នេរសមុទ្រ។ គ្មានការរអិលមើលទៅដូចបាកូដ។', 'Le mode M montre une ligne de l\'image dans le temps. Le glissement pulmonaire ressemble à une plage. Sans glissement, c\'est un code-barres.'],
    see: ['What you see', 'អ្វីដែលឃើញ', 'Ce que l\'on voit'], means: ['What it means', 'មានន័យថា', 'Ce que cela signifie'],
    quiz: ['Quiz me', 'សាកល្បងខ្ញុំ', 'Teste-moi'], quizOff: ['Stop quiz', 'បញ្ចប់តេស្ត', 'Arrêter le quiz'],
    quizNote: ['The case is hidden. Scan the zones, then name each pattern.', 'ករណីត្រូវបានលាក់។ ស្កេនតំបន់នានា ហើយដាក់ឈ្មោះគំរូនីមួយៗ។', 'Le cas est caché. Examinez les zones, puis nommez chaque aspect.'],
    whatSee: ['What do you see?', 'តើអ្នកឃើញអ្វី?', 'Que voyez-vous ?'],
    correct: ['Correct', 'ត្រូវ', 'Juste'], notQuite: ['Not quite. It is:', 'មិនទាន់ត្រូវ។ វាគឺ៖', 'Pas tout à fait. C\'est :'],
    nextZone: ['Next zone', 'តំបន់បន្ទាប់', 'Zone suivante'], score: ['Score', 'ពិន្ទុ', 'Score'],
    done: ['All 12 zones done.', 'បានធ្វើគ្រប់តំបន់ទាំង ១២។', 'Les 12 zones sont faites.'],
    random: ['Random case', 'ករណីចៃដន្យ', 'Cas au hasard'],
    disclaimer: ['For learning only. Real scanning needs hands-on training and clinical judgement.', 'សម្រាប់សិក្សាប៉ុណ្ណោះ។ ការស្កេនពិតត្រូវការហ្វឹកហាត់ និងការវិនិច្ឆ័យគ្លីនិក។', 'Pour apprendre uniquement. L\'échographie réelle demande une formation pratique et un jugement clinique.'],
    turning: ['Turning…', 'កំពុងបង្វិល…', 'Rotation…'],
    realTitle: ['Real ultrasound pictures', 'រូបអ៊ុលត្រាសោនពិតប្រាកដ', 'Vraies images d\'échographie'],
    realSub: ['Two real lung scans with a free licence. Compare each one with the simulation above. The rest of this page is simulated.', 'ការស្កេនសួតពិតប្រាកដពីរ មានអាជ្ញាប័ណ្ណសេរី។ ប្រៀបធៀបនីមួយៗជាមួយការក្លែងធ្វើខាងលើ។ ផ្នែកផ្សេងទៀតនៃទំព័រនេះជាការក្លែងធ្វើ។', 'Deux vraies échographies pulmonaires sous licence libre. Comparez chacune à la simulation ci-dessus. Le reste de la page est simulé.'],
    realTag: ['Real image', 'រូបភាពពិត', 'Image réelle'],
    realTap: ['Tap the picture to see it at full size.', 'ចុចលើរូបភាពដើម្បីមើលទំហំពេញ។', 'Touchez l\'image pour la voir en grand.'],
    realSim: ['Show the matching simulation', 'បង្ហាញការក្លែងធ្វើដែលត្រូវគ្នា', 'Voir la simulation correspondante'],
    realLic: ['Licence', 'អាជ្ញាប័ណ្ណ', 'Licence'], realSrc: ['Source page', 'ទំព័រប្រភព', 'Page source'],
    realRule: ['Shared under CC BY-SA 4.0: if you reuse it, credit the author and share it under the same licence. The picture is not changed. No patient name is shown.', 'ចែករំលែកតាម CC BY-SA 4.0៖ បើប្រើឡើងវិញ សូមដាក់ឈ្មោះអ្នកនិពន្ធ ហើយចែកក្រោមអាជ្ញាប័ណ្ណដូចគ្នា។ រូបភាពមិនត្រូវបានកែប្រែទេ។ មិនបង្ហាញឈ្មោះអ្នកជំងឺទេ។', 'Partagée sous CC BY-SA 4.0 : si vous la réutilisez, citez l\'auteur et partagez-la sous la même licence. L\'image n\'est pas modifiée. Aucun nom de patient n\'apparaît.']
  };

  /* real pictures (free licence). Credit, licence and source are shown with each one. */
  const REAL = [
    { src: 'lus-blines.jpg', page: 'https://commons.wikimedia.org/wiki/File:B_lines_on_a_lung_ultrasound_of_a_patient_with_fibrosis.jpg', author: 'Tinss',
      name: ['B-lines (real scan)', 'B-lines (ការស្កេនពិត)', 'Lignes B (vraie échographie)'],
      alt: ['Real lung ultrasound with bright vertical B-lines', 'អ៊ុលត្រាសោនសួតពិត ដែលមាន B-lines បញ្ឈរភ្លឺ', 'Vraie échographie pulmonaire avec des lignes B verticales brillantes'],
      text: ['Real scan, shared by its author as a patient with lung fibrosis. Bright vertical streaks (B-lines) start at the pleural line, run to the bottom of the picture and wipe out the A-lines. B-lines are not specific: fluid, fibrosis and inflammation can all cause them.', 'ការស្កេនពិត ចែករំលែកដោយអ្នកនិពន្ធថាជាអ្នកជំងឺសួតរឹង (fibrosis)។ ឆ្នូតបញ្ឈរភ្លឺ (B-lines) ចេញពីបន្ទាត់ស្រទាប់ស្រោមសួត រត់ដល់បាតរូប ហើយលុប A-lines។ B-lines មិនបង្ហាញជាក់លាក់ទេ៖ ទឹក សួតរឹង និងការរលាក សុទ្ធតែអាចបង្កបាន។', 'Vraie échographie, présentée par son auteur comme celle d\'un patient avec une fibrose pulmonaire. Des traînées verticales brillantes (lignes B) partent de la ligne pleurale, vont jusqu\'au bas de l\'image et effacent les lignes A. Les lignes B ne sont pas spécifiques : liquide, fibrose et inflammation peuvent les causer.'],
      sim: { scen: 'fibrosis', zone: 'R-post-low', mode: 'b' } },
    { src: 'lus-seashore.jpg', page: 'https://commons.wikimedia.org/wiki/File:Sea_shore_sign_on_a_lung_ultrasound.jpg', author: 'Tinss',
      name: ['Sea-shore sign (real scan)', 'សញ្ញាឆ្នេរសមុទ្រ (ការស្កេនពិត)', 'Signe de la plage (vraie échographie)'],
      alt: ['Real lung ultrasound with the picture on top and M-mode below showing the sea-shore sign', 'អ៊ុលត្រាសោនសួតពិត រូបនៅខាងលើ និង M-mode នៅខាងក្រោមបង្ហាញសញ្ញាឆ្នេរសមុទ្រ', 'Vraie échographie pulmonaire, image en haut et mode M en bas montrant le signe de la plage'],
      text: ['Real scan: the picture is on top and M-mode is below. Above the pleural line the M-mode shows straight horizontal lines (the chest wall, which does not move). Below it the picture is grainy like sand (the lung sliding). Together they make the sea-shore sign, which means the lung is sliding on the chest wall.', 'ការស្កេនពិត៖ រូបនៅខាងលើ ហើយ M-mode នៅខាងក្រោម។ ខាងលើបន្ទាត់ស្រទាប់ស្រោមសួត M-mode បង្ហាញបន្ទាត់ផ្ដេកត្រង់ (ជញ្ជាំងទ្រូង ដែលមិនកម្រើក)។ ខាងក្រោមវាមានគ្រាប់ដូចខ្សាច់ (សួតរអិល)។ ទាំងពីរបង្កើតបានជាសញ្ញាឆ្នេរសមុទ្រ មានន័យថាសួតកំពុងរអិលលើជញ្ជាំងទ្រូង។', 'Vraie échographie : l\'image est en haut et le mode M en bas. Au-dessus de la ligne pleurale, le mode M montre des lignes horizontales droites (la paroi, qui ne bouge pas). En dessous, l\'aspect est granuleux comme du sable (le poumon qui glisse). Ensemble, ils forment le signe de la plage : le poumon glisse contre la paroi.'],
      sim: { scen: 'normal', zone: 'R-ant-up', mode: 'm' } }
  ];
  const x = k => L(TXT[k]);

  const CASES = {
    normal: ['Normal lungs', 'សួតធម្មតា', 'Poumons normaux'],
    oedema: ['Pulmonary oedema (fluid in both lungs)', 'ហើមសួត (ទឹកក្នុងសួតទាំងពីរ)', 'Œdème pulmonaire (liquide dans les deux poumons)'],
    effusion: ['Right pleural effusion', 'ទឹកក្នុងស្រទាប់ស្រោមសួតខាងស្តាំ', 'Épanchement pleural droit'],
    pneumonia: ['Right lower pneumonia', 'រលាកសួតខាងស្តាំផ្នែកក្រោម', 'Pneumonie du lobe inférieur droit'],
    pneumo: ['Right pneumothorax (patient lying on the back)', 'ខ្យល់ក្នុងស្រទាប់ស្រោមសួតខាងស្តាំ (អ្នកជំងឺដេកផ្ងារ)', 'Pneumothorax droit (patient allongé sur le dos)'],
    pe: ['Pulmonary embolism', 'សរសៃឈាមសួតស្ទះ (embolism)', 'Embolie pulmonaire'],
    atelectasis: ['Right lower collapse', 'សួតរួមតូចខាងស្តាំក្រោម', 'Atélectasie droite basse'],
    ards: ['ARDS / COVID-19', 'ARDS / COVID-19', 'SDRA / COVID-19'],
    fibrosis: ['Lung fibrosis', 'សួតមានស្លាកស្នាម (fibrosis)', 'Fibrose pulmonaire'],
    empyema: ['Empyema / blood in the chest', 'ខ្ទុះ / ឈាមក្នុងទ្រូង (empyema)', 'Empyème / sang dans le thorax'],
    mass: ['Lung mass', 'ដុំសាច់ក្នុងសួត', 'Masse pulmonaire'],
    copd: ['COPD with a bulla', 'COPD មាន bulla', 'BPCO avec bulle'],
    pleurathick: ['Thick pleura', 'ស្រទាប់ស្រោមសួតក្រាស់', 'Plèvre épaissie']
  };

  const PAT = {
    normal: {
      name: ['Normal lung (A-lines, sliding)', 'សួតធម្មតា (A-lines, រអិល)', 'Poumon normal (lignes A, glissement)'],
      see: [
        ['A bright line between two ribs is the pleural line. With the ribs it looks like a bat (the bat sign).', 'បន្ទាត់ភ្លឺចន្លោះឆ្អឹងជំនីពីរ គឺបន្ទាត់ស្រទាប់ស្រោមសួត។ ជាមួយឆ្អឹងជំនី វាមើលទៅដូចប្រចៀវ (bat sign)។', 'La ligne brillante entre deux côtes est la ligne pleurale. Avec les côtes, elle ressemble à une chauve-souris (signe de la chauve-souris).'],
        ['The pleural line shimmers: the lung slides on the chest wall as the patient breathes.', 'បន្ទាត់ស្រទាប់ស្រោមសួតរលោង៖ សួតរអិលលើជញ្ជាំងទ្រូងពេលអ្នកជំងឺដកដង្ហើម។', 'La ligne pleurale scintille : le poumon glisse contre la paroi à chaque respiration.'],
        ['Horizontal A-lines repeat below it. They are echoes of the pleural line and show that there is air under it.', 'បន្ទាត់ផ្ដេក A-lines ដដែលៗនៅខាងក្រោម។ ជាអេកូនៃបន្ទាត់ស្រទាប់ស្រោមសួត ហើយបង្ហាញថាមានខ្យល់នៅខាងក្រោម។', 'Des lignes A horizontales se répètent en dessous. Ce sont des échos de la ligne pleurale et elles montrent de l\'air sous elle.']
      ],
      means: ['Air-filled lung touching the chest wall. This is the normal picture.', 'សួតពេញដោយខ្យល់ ប៉ះជញ្ជាំងទ្រូង។ នេះជារូបភាពធម្មតា។', 'Poumon aéré contre la paroi thoracique. C\'est l\'image normale.']
    },
    blines: {
      name: ['B-lines', 'B-lines', 'Lignes B'],
      see: [
        ['Bright vertical lines start at the pleural line and run to the bottom of the screen without fading.', 'បន្ទាត់បញ្ឈរភ្លឺចេញពីបន្ទាត់ស្រទាប់ស្រោមសួត រត់ដល់បាតអេក្រង់ដោយមិនស្រពាប់។', 'Des lignes verticales brillantes partent de la ligne pleurale et vont jusqu\'au bas de l\'écran sans s\'atténuer.'],
        ['They move with lung sliding and wipe out the A-lines.', 'ពួកវាធ្វើចលនាតាមការរអិលសួត ហើយលុប A-lines។', 'Elles bougent avec le glissement et effacent les lignes A.'],
        ['More lines packed together (the lower zones here) means more fluid or tissue and less air.', 'បន្ទាត់កាន់តែច្រើនជិតគ្នា (តំបន់ក្រោមនៅទីនេះ) មានន័យថាទឹក ឬជាលិកាកាន់តែច្រើន ហើយខ្យល់តិច។', 'Plus les lignes sont serrées (ici dans les zones basses), plus il y a de liquide ou de tissu et moins d\'air.']
      ],
      means: ['Several B-lines in one view mean the outer lung holds more fluid or tissue than air, for example in pulmonary oedema. The cause needs the whole clinical picture.', 'B-lines ច្រើនក្នុងទិដ្ឋភាពតែមួយ មានន័យថាផ្នែកខាងក្រៅនៃសួតមានទឹក ឬជាលិកាច្រើនជាងខ្យល់ ឧទាហរណ៍ក្នុងហើមសួត។ មូលហេតុត្រូវការរូបភាពគ្លីនិកទាំងមូល។', 'Plusieurs lignes B dans une même vue signifient que la périphérie du poumon contient plus de liquide ou de tissu que d\'air, par exemple dans l\'œdème pulmonaire. La cause demande tout le tableau clinique.']
    },
    effusion: {
      name: ['Pleural effusion', 'ទឹកក្នុងស្រទាប់ស្រោមសួត', 'Épanchement pleural'],
      see: [
        ['A black (fluid) space lies between the chest wall and the lung.', 'ចន្លោះខ្មៅ (ទឹក) នៅចន្លោះជញ្ជាំងទ្រូង និងសួត។', 'Un espace noir (liquide) se trouve entre la paroi et le poumon.'],
        ['The diaphragm is a bright curved line, with the liver (right) or spleen (left) below it.', 'ឌីយ៉ាហ្វ្រាមជាបន្ទាត់កោងភ្លឺ ហើយថ្លើម (ស្តាំ) ឬ spleen (ឆ្វេង) នៅខាងក្រោម។', 'Le diaphragme est une ligne courbe brillante, avec le foie (à droite) ou la rate (à gauche) en dessous.'],
        ['The collapsed lung can float in the fluid and flap with breathing.', 'សួតដែលរួមតូចអាចអណ្ដែតក្នុងទឹក ហើយរំកិលតាមដង្ហើម។', 'Le poumon collabé peut flotter dans le liquide et battre avec la respiration.']
      ],
      means: ['Fluid in the pleural space. Fluid settles in the lowest part of the chest, so look at the lower back and side.', 'ទឹកក្នុងចន្លោះស្រទាប់ស្រោមសួត។ ទឹកស្ថិតនៅផ្នែកទាបបំផុតនៃទ្រូង ដូច្នេះមើលផ្នែកក្រោមខាងក្រោយ និងចំហៀង។', 'Liquide dans l\'espace pleural. Il se dépose dans la partie la plus basse du thorax : regardez le bas du dos et du côté.']
    },
    consolidation: {
      name: ['Consolidation', 'សួតរឹង (consolidation)', 'Condensation'],
      see: [
        ['The lung looks like solid tissue, a little like liver.', 'សួតមើលទៅដូចជាលិការឹង បន្តិចដូចថ្លើម។', 'Le poumon ressemble à un tissu plein, un peu comme le foie.'],
        ['Small bright dots and lines inside are air in the airways (air bronchograms).', 'ចំណុច និងបន្ទាត់តូចៗភ្លឺខាងក្នុង គឺខ្យល់ក្នុងបំពង់ដង្ហើម (air bronchograms)។', 'De petits points et lignes brillants à l\'intérieur sont de l\'air dans les bronches (bronchogrammes aériens).'],
        ['The deep edge is ragged where it meets lung that still holds air.', 'គែមជ្រៅរដុប ត្រង់កន្លែងជួបសួតដែលនៅមានខ្យល់។', 'Le bord profond est irrégulier là où il rejoint le poumon encore aéré.']
      ],
      means: ['Lung filled with fluid, pus or cells instead of air, for example in pneumonia. A collapsed lung can look similar.', 'សួតពេញដោយទឹក ខ្ទុះ ឬកោសិកាជំនួសខ្យល់ ឧទាហរណ៍ក្នុងរលាកសួត។ សួតរួមតូចអាចមើលទៅស្រដៀងគ្នា។', 'Poumon rempli de liquide, de pus ou de cellules à la place de l\'air, par exemple dans une pneumonie. Un poumon collabé peut ressembler à cela.']
    },
    pneumo: {
      name: ['Pneumothorax pattern', 'គំរូខ្យល់ក្នុងស្រទាប់ស្រោមសួត', 'Aspect de pneumothorax'],
      see: [
        ['The pleural line is bright but still: no lung sliding.', 'បន្ទាត់ស្រទាប់ស្រោមសួតភ្លឺ ប៉ុន្តែនៅស្ងៀម៖ គ្មានការរអិលសួតទេ។', 'La ligne pleurale est brillante mais immobile : pas de glissement pulmonaire.'],
        ['A-lines are there, but there are no B-lines.', 'មាន A-lines ប៉ុន្តែគ្មាន B-lines ទេ។', 'Les lignes A sont présentes, mais il n\'y a pas de lignes B.'],
        ['In M-mode the whole picture is horizontal lines, like a barcode.', 'ក្នុង M-mode រូបភាពទាំងមូលជាបន្ទាត់ផ្ដេក ដូចបាកូដ។', 'En mode M, toute l\'image est faite de lignes horizontales, comme un code-barres.']
      ],
      means: ['Air sits between the lung and the chest wall. In a patient lying on the back, air rises to the front, so scan the front first. Finding the lung point makes the answer much more certain.', 'ខ្យល់នៅចន្លោះសួត និងជញ្ជាំងទ្រូង។ ចំពោះអ្នកជំងឺដេកផ្ងារ ខ្យល់ឡើងទៅខាងមុខ ដូច្នេះស្កេនខាងមុខមុន។ ការរកឃើញ lung point ធ្វើឲ្យចម្លើយច្បាស់ជាង។', 'De l\'air se trouve entre le poumon et la paroi. Chez un patient allongé sur le dos, l\'air monte vers l\'avant : examinez d\'abord l\'avant. Trouver le point pulmonaire rend la réponse bien plus certaine.']
    },
    lungpoint: {
      name: ['Lung point (edge of a pneumothorax)', 'Lung point (គែមនៃ pneumothorax)', 'Point pulmonaire (bord d\'un pneumothorax)'],
      see: [
        ['One side of the picture slides, the other side does not.', 'ម្ខាងនៃរូបភាពរអិល ម្ខាងទៀតមិនរអិល។', 'Un côté de l\'image glisse, l\'autre non.'],
        ['This is where the collapsed lung touches the chest wall again.', 'នេះជាកន្លែងដែលសួតរួមតូចប៉ះជញ្ជាំងទ្រូងម្ដងទៀត។', 'C\'est l\'endroit où le poumon collabé retouche la paroi.'],
        ['In M-mode the picture changes between seashore and barcode as the patient breathes.', 'ក្នុង M-mode រូបភាពប្តូររវាងឆ្នេរសមុទ្រ និងបាកូដ តាមដង្ហើម។', 'En mode M, l\'image alterne entre plage et code-barres au rythme de la respiration.']
      ],
      means: ['The lung point is the most specific sign of a pneumothorax. It also shows how far the air extends.', 'Lung point ជាសញ្ញាជាក់លាក់បំផុតនៃ pneumothorax។ វាក៏បង្ហាញថាខ្យល់លាតសន្ធឹងដល់ណាដែរ។', 'Le point pulmonaire est le signe le plus spécifique d\'un pneumothorax. Il montre aussi jusqu\'où s\'étend l\'air.']
    },
    infarct: {
      name: ['Pulmonary embolism (subpleural wedge)', 'សរសៃឈាមសួតស្ទះ (pulmonary embolism) កន្លែងរាងក្រូច', 'Embolie pulmonaire (coin sous-pleural)'],
      see: [
        ['A small grey wedge of solid-looking tissue sits just under the pleural line, against the dark air-filled lung. Its base is on the pleura and its tip points deeper.', 'ទម្រង់រាងក្រូចតូចពណ៌ប្រផេះ មើលទៅដូចជាលិការឹង នៅក្រោមបន្ទាត់ស្រទាប់ស្រោមសួតភ្លាមៗ ក្នុងសួតខ្មៅដែលពេញដោយខ្យល់។ គល់នៅលើស្រទាប់ស្រោមសួត ចុងចង្អុលទៅជ្រៅ។', 'Un petit coin gris de tissu d\'aspect plein se trouve juste sous la ligne pleurale, dans le poumon sombre rempli d\'air. Sa base est sur la plèvre et sa pointe va en profondeur.'],
        ['The rest of the lung looks normal, with A-lines and sliding.', 'សួតផ្សេងទៀតមើលទៅធម្មតា មាន A-lines និងការរអិល។', 'Le reste du poumon paraît normal, avec des lignes A et du glissement.'],
        ['It is small and often sits at the back or bottom of the lung.', 'វាតូច ហើយច្រើនស្ថិតនៅខាងក្រោយ ឬខាងក្រោមនៃសួត។', 'Il est petit et se trouve souvent à l\'arrière ou en bas du poumon.']
      ],
      means: ['A wedge like this under the pleura can be a lung infarct from a blocked pulmonary artery. It is not specific, and most lungs with an embolism look normal, so a normal scan does not rule it out. The diagnosis needs the clinical picture and, usually, a CT scan of the pulmonary arteries.', 'ទម្រង់រាងក្រូចបែបនេះក្រោមស្រទាប់ស្រោមសួត អាចជាកន្លែងសួតងាប់ ដោយសារសរសៃឈាមសួតស្ទះ។ វាមិនជាក់លាក់ទេ ហើយសួតភាគច្រើនដែលមាន embolism មើលទៅធម្មតា ដូច្នេះការស្កេនធម្មតាមិនបដិសេធបានទេ។ ការធ្វើរោគវិនិច្ឆ័យត្រូវការរូបភាពគ្លីនិក និងជាទូទៅ CT សរសៃឈាមសួត។', 'Un coin de ce type sous la plèvre peut être un infarctus pulmonaire dû à une artère pulmonaire bouchée. Il n\'est pas spécifique et la plupart des poumons avec une embolie paraissent normaux : un examen normal n\'élimine donc rien. Le diagnostic demande le tableau clinique et, en général, un angioscanner des artères pulmonaires.']
    },
    atelectasis: {
      name: ['Atelectasis (collapsed lung)', 'សួតរួមតូច (atelectasis)', 'Atélectasie (poumon collabé)'],
      see: [
        ['The collapsed lung looks like solid tissue with a smooth, sharp lower edge.', 'សួតរួមតូចមើលទៅដូចជាលិការឹង មានគែមក្រោមរលោង និងច្បាស់។', 'Le poumon collabé ressemble à un tissu plein, avec un bord inférieur lisse et net.'],
        ['The bright air bronchograms are crowded together and do not move with breathing (static), and there is no lung sliding.', 'air bronchograms ភ្លឺនៅជិតគ្នា ហើយមិនកម្រើកតាមដង្ហើម (ឋិតិវន្ត) ហើយគ្មានការរអិលសួតទេ។', 'Les bronchogrammes aériens sont serrés, ne bougent pas avec la respiration (statiques), et il n\'y a pas de glissement pulmonaire.'],
        ['A thin black strip of pleural fluid can lie on top of it.', 'ទឹកស្រទាប់ស្រោមសួតជាបន្ទាត់ខ្មៅស្តើង អាចស្ថិតនៅលើវា។', 'Une fine bande noire de liquide pleural peut se trouver au-dessus.']
      ],
      means: ['Lung that has lost its air and shrunk, for example when a bronchus is blocked by mucus or a tumour, or when fluid presses on the lung. Air bronchograms that move with breathing point more to pneumonia. A blocked bronchus can be looked at with bronchoscopy.', 'សួតដែលបាត់ខ្យល់ ហើយរួមតូច ឧទាហរណ៍ពេលបំពង់ដង្ហើមធំត្រូវស្ទះដោយទឹករំអិល ឬដុំសាច់ ឬពេលទឹកសង្កត់លើសួត។ air bronchograms ដែលកម្រើកតាមដង្ហើម បង្ហាញទៅរករលាកសួតជាង។ បំពង់ដង្ហើមដែលស្ទះអាចមើលដោយ bronchoscopy។', 'Poumon qui a perdu son air et s\'est rétracté, par exemple quand une bronche est bouchée par du mucus ou une tumeur, ou quand du liquide comprime le poumon. Des bronchogrammes qui bougent avec la respiration orientent plutôt vers une pneumonie. Une bronche bouchée peut être explorée par bronchoscopie.']
    },
    ards: {
      name: ['ARDS / COVID-19 pattern', 'គំរូ ARDS / COVID-19', 'Aspect de SDRA / COVID-19'],
      see: [
        ['The pleural line is thick, ragged and broken in places.', 'បន្ទាត់ស្រទាប់ស្រោមសួតក្រាស់ រដុប និងដាច់ជាកន្លែងៗ។', 'La ligne pleurale est épaisse, irrégulière et interrompue par endroits.'],
        ['B-lines come in patches, sometimes joined into a white screen, with normal (spared) areas in between.', 'B-lines មកជាកន្លែងៗ ពេលខ្លះរួមគ្នាជាអេក្រង់ស ហើយមានតំបន់ធម្មតា (ដែលរួចខ្លួន) នៅចន្លោះ។', 'Les lignes B arrivent par plages, parfois fusionnées en écran blanc, avec des zones normales (épargnées) entre elles.'],
        ['Small dark consolidations can sit under the pleura. The back and bottom of the lung are usually worst.', 'consolidation តូចៗខ្មៅអាចស្ថិតក្រោមស្រទាប់ស្រោមសួត។ ខាងក្រោយ និងខាងក្រោមនៃសួតច្រើនតែធ្ងន់បំផុត។', 'De petites condensations sombres peuvent se trouver sous la plèvre. L\'arrière et le bas du poumon sont en général les plus touchés.']
      ],
      means: ['A patchy mix of fluid and inflamed lung, seen in ARDS and in viral pneumonia including COVID-19. It is not specific for one cause. The patchy picture with spared areas and a ragged pleural line helps tell it from pulmonary oedema, which is more even.', 'ល្បាយទឹក និងសួតរលាកជាកន្លែងៗ ឃើញក្នុង ARDS និងរលាកសួតដោយវីរុស រួមទាំង COVID-19។ វាមិនជាក់លាក់ចំពោះមូលហេតុណាមួយទេ។ រូបភាពជាកន្លែងៗ មានតំបន់ដែលរួចខ្លួន និងបន្ទាត់ស្រទាប់ស្រោមសួតរដុប ជួយបែងចែកពីហើមសួតដែលស្មើជាង។', 'Un mélange par plages de liquide et de poumon enflammé, vu dans le SDRA et dans les pneumonies virales dont la COVID-19. Il n\'est pas spécifique d\'une cause. L\'aspect par plages avec des zones épargnées et une plèvre irrégulière aide à le distinguer de l\'œdème pulmonaire, plus homogène.']
    },
    fibrosis: {
      name: ['Lung fibrosis (interstitial disease)', 'សួតមានស្លាកស្នាម (fibrosis / interstitial)', 'Fibrose pulmonaire (atteinte interstitielle)'],
      see: [
        ['The pleural line is thick, irregular and broken into pieces.', 'បន្ទាត់ស្រទាប់ស្រោមសួតក្រាស់ មិនស្មើ ហើយដាច់ជាកំណាត់ៗ។', 'La ligne pleurale est épaisse, irrégulière et fragmentée.'],
        ['Many thin B-lines start from it, mostly at the back and bottom of both lungs.', 'B-lines ស្តើងៗច្រើនចេញពីវា ភាគច្រើននៅខាងក្រោយ និងខាងក្រោមនៃសួតទាំងពីរ។', 'De nombreuses lignes B fines en partent, surtout à l\'arrière et en bas des deux poumons.'],
        ['Both sides look alike, and there is no large black fluid space.', 'ខាងទាំងពីរមើលទៅស្រដៀងគ្នា ហើយគ្មានចន្លោះទឹកខ្មៅធំទេ។', 'Les deux côtés se ressemblent et il n\'y a pas de grand espace liquidien noir.']
      ],
      means: ['Scarred lung tissue thickens the outer lung and the pleura. B-lines are not specific: heart failure also causes them, but there the pleural line is usually thin and smooth. A CT scan of the chest is needed to diagnose fibrosis.', 'ជាលិកាសួតមានស្លាកស្នាមធ្វើឲ្យផ្នែកខាងក្រៅនៃសួត និងស្រទាប់ស្រោមសួតក្រាស់។ B-lines មិនជាក់លាក់ទេ៖ ជំងឺខ្សោយបេះដូងក៏បង្កដែរ ប៉ុន្តែនៅទីនោះបន្ទាត់ស្រទាប់ស្រោមសួតច្រើនតែស្តើង និងរលោង។ ការធ្វើរោគវិនិច្ឆ័យ fibrosis ត្រូវការ CT ទ្រូង។', 'Un tissu pulmonaire cicatriciel épaissit la périphérie du poumon et la plèvre. Les lignes B ne sont pas spécifiques : l\'insuffisance cardiaque en donne aussi, mais la ligne pleurale y est en général fine et lisse. Un scanner thoracique est nécessaire pour diagnostiquer une fibrose.']
    },
    complex: {
      name: ['Complicated effusion (empyema or blood)', 'ទឹកស្រទាប់ស្រោមសួតស្មុគស្មាញ (ខ្ទុះ ឬឈាម)', 'Épanchement compliqué (empyème ou sang)'],
      see: [
        ['The fluid is not clear black: it is filled with swirling grey echoes (debris).', 'ទឹកមិនខ្មៅថ្លាទេ៖ វាពេញដោយអេកូប្រផេះវិល (កាកសំណល់)។', 'Le liquide n\'est pas noir et clair : il est rempli d\'échos gris tourbillonnants (débris).'],
        ['Thin bright lines (strands or septa) cross the fluid and can divide it into pockets.', 'បន្ទាត់ស្តើងភ្លឺ (សរសៃ ឬ septa) កាត់ឆ្លងទឹក ហើយអាចបែងចែកវាជាហោប៉ៅ។', 'De fines lignes brillantes (brides ou cloisons) traversent le liquide et peuvent le diviser en loges.'],
        ['The diaphragm, liver or spleen is still seen below, and the collapsed lung may sit in the fluid.', 'ឌីយ៉ាហ្វ្រាម ថ្លើម ឬ spleen នៅតែឃើញនៅខាងក្រោម ហើយសួតរួមតូចអាចនៅក្នុងទឹក។', 'Le diaphragme, le foie ou la rate se voient toujours en dessous, et le poumon collabé peut être dans le liquide.']
      ],
      means: ['Pus (empyema), blood or infected fluid can look like this. Ultrasound alone cannot tell them apart, so the fluid needs to be sampled. Strands and pockets can make a single drain less effective, so tell the team.', 'ខ្ទុះ (empyema) ឈាម ឬទឹកឆ្លងមេរោគ អាចមើលទៅបែបនេះ។ អ៊ុលត្រាសោនតែឯងមិនអាចបែងចែកបានទេ ដូច្នេះត្រូវយកទឹកទៅពិនិត្យ។ សរសៃ និងហោប៉ៅអាចធ្វើឲ្យការបូមតែមួយកន្លែងមិនសូវមានប្រសិទ្ធភាព ដូច្នេះត្រូវប្រាប់ក្រុមការងារ។', 'Du pus (empyème), du sang ou un liquide infecté peut avoir cet aspect. L\'échographie seule ne les distingue pas : le liquide doit être prélevé. Les brides et les loges peuvent rendre un drain unique moins efficace : prévenez l\'équipe.']
    },
    mass: {
      name: ['Lung mass (solid lesion against the pleura)', 'ដុំសាច់ក្នុងសួត (ដុំរឹងប៉ះស្រទាប់ស្រោមសួត)', 'Masse pulmonaire (lésion solide contre la plèvre)'],
      see: [
        ['A solid round or lobed mass lies against the pleura. Its edge is uneven.', 'ដុំរឹងមូល ឬមានខ្ទង់ ស្ថិតប៉ះស្រទាប់ស្រោមសួត។ គែមរបស់វាមិនស្មើ។', 'Une masse pleine, ronde ou lobulée, est au contact de la plèvre. Son bord est irrégulier.'],
        ['Inside it is uneven: grey with darker patches, and few or no air bronchograms.', 'ខាងក្នុងមិនស្មើ៖ ប្រផេះមានស្នាមខ្មៅជាង ហើយមាន air bronchograms តិច ឬគ្មាន។', 'L\'intérieur est hétérogène : gris avec des zones plus sombres, et peu ou pas de bronchogrammes aériens.'],
        ['There is no lung sliding over it. Check whether it moves with breathing or grows into the chest wall.', 'គ្មានការរអិលសួតពីលើវាទេ។ ពិនិត្យថាតើវាកម្រើកតាមដង្ហើម ឬលូតចូលជញ្ជាំងទ្រូង។', 'Il n\'y a pas de glissement au-dessus. Regardez s\'il bouge avec la respiration ou s\'il envahit la paroi.']
      ],
      means: ['A solid mass at the edge of the lung can be a tumour, but also an abscess, round pneumonia or a metastasis. Ultrasound only shows the outer part, so a CT scan and a tissue sample are needed. Ultrasound can guide a needle biopsy of a mass that touches the pleura.', 'ដុំរឹងនៅគែមសួតអាចជាដុំសាច់ ប៉ុន្តែក៏អាចជាបូស រលាកសួតមូល ឬការរីករាលដាលមកពីកន្លែងផ្សេង។ អ៊ុលត្រាសោនបង្ហាញតែផ្នែកខាងក្រៅ ដូច្នេះត្រូវការ CT និងយកជាលិកាទៅពិនិត្យ។ អ៊ុលត្រាសោនអាចណែនាំម្ជុលយកជាលិកា នៃដុំដែលប៉ះស្រទាប់ស្រោមសួត។', 'Une masse pleine au bord du poumon peut être une tumeur, mais aussi un abcès, une pneumonie ronde ou une métastase. L\'échographie ne montre que la partie externe : un scanner et un prélèvement sont nécessaires. L\'échographie peut guider une biopsie à l\'aiguille d\'une masse au contact de la plèvre.']
    },
    bulla: {
      name: ['COPD with a bulla (can look like pneumothorax)', 'COPD មាន bulla (អាចមើលទៅដូច pneumothorax)', 'BPCO avec bulle (peut ressembler à un pneumothorax)'],
      see: [
        ['The pleural line is bright with A-lines below, but sliding is weak and hard to see.', 'បន្ទាត់ស្រទាប់ស្រោមសួតភ្លឺ មាន A-lines នៅខាងក្រោម ប៉ុន្តែការរអិលខ្សោយ ហើយពិបាកមើលឃើញ។', 'La ligne pleurale est brillante avec des lignes A en dessous, mais le glissement est faible et difficile à voir.'],
        ['A thin curved wall of a large air space (a bulla) may be seen under the pleura.', 'ជញ្ជាំងកោងស្តើងនៃចន្លោះខ្យល់ធំ (bulla) អាចឃើញនៅក្រោមស្រទាប់ស្រោមសួត។', 'La fine paroi courbe d\'un grand espace aérien (une bulle) peut se voir sous la plèvre.'],
        ['There is no lung point, and sliding is still seen in other zones.', 'គ្មាន lung point ទេ ហើយនៅតែឃើញការរអិលក្នុងតំបន់ផ្សេងទៀត។', 'Il n\'y a pas de point pulmonaire, et du glissement se voit encore dans les autres zones.']
      ],
      means: ['In COPD with emphysema, large air spaces can make sliding look reduced and can look like a pneumothorax. Scan several zones and look for a lung point. A chest X-ray or CT sorts it out before any needle or drain goes near a bulla.', 'ក្នុង COPD ដែលមាន emphysema ចន្លោះខ្យល់ធំអាចធ្វើឲ្យការរអិលមើលទៅថយ ហើយអាចមើលទៅដូច pneumothorax។ ស្កេនតំបន់ច្រើន ហើយរក lung point។ X-ray ឬ CT ទ្រូងជួយបែងចែក មុនពេលម្ជុល ឬបំពង់បង្ហូរចូលជិត bulla។', 'Dans une BPCO avec emphysème, de grands espaces aériens peuvent réduire le glissement et ressembler à un pneumothorax. Examinez plusieurs zones et cherchez un point pulmonaire. Une radiographie ou un scanner tranche avant toute aiguille ou drain près d\'une bulle.']
    },
    thick: {
      name: ['Thick pleura', 'ស្រទាប់ស្រោមសួតក្រាស់', 'Plèvre épaissie'],
      see: [
        ['A thick grey band lies along the pleural line, much thicker than the normal thin bright line.', 'ក្រុមប្រផេះក្រាស់ស្ថិតតាមបន្ទាត់ស្រទាប់ស្រោមសួត ក្រាស់ជាងបន្ទាត់ស្តើងភ្លឺធម្មតាច្រើន។', 'Une épaisse bande grise longe la ligne pleurale, bien plus épaisse que la fine ligne brillante normale.'],
        ['Its surface can be smooth or lumpy.', 'ផ្ទៃរបស់វាអាចរលោង ឬមានដុំ។', 'Sa surface peut être lisse ou irrégulière.'],
        ['Lung sliding is reduced or absent under it.', 'ការរអិលសួតថយ ឬបាត់នៅក្រោមវា។', 'Le glissement pulmonaire est réduit ou absent en dessous.']
      ],
      means: ['Old pleural scarring, plaques (for example after asbestos exposure) or a pleural tumour can thicken the pleura. A thick or lumpy pleura needs a CT scan, and a pleural biopsy if there is doubt.', 'ស្លាកស្នាមចាស់នៃស្រទាប់ស្រោមសួត plaques (ឧទាហរណ៍បន្ទាប់ពីប៉ះពាល់ asbestos) ឬដុំសាច់ស្រទាប់ស្រោមសួត អាចធ្វើឲ្យវាក្រាស់។ ស្រទាប់ស្រោមសួតក្រាស់ ឬមានដុំ ត្រូវការ CT ហើយយកជាលិកាស្រទាប់ស្រោមសួតបើមានការសង្ស័យ។', 'Une cicatrice pleurale ancienne, des plaques (par exemple après une exposition à l\'amiante) ou une tumeur pleurale peuvent épaissir la plèvre. Une plèvre épaisse ou irrégulière nécessite un scanner, et une biopsie pleurale en cas de doute.']
    }
  };
  const GROUP = { normal: 'normal', blines3: 'blines', blines8: 'blines', effusion: 'effusion', consolidation: 'consolidation', pneumo: 'pneumo', lungpoint: 'pneumo', infarct: 'infarct', atelectasis: 'atelectasis', ards: 'ards', fibrosis: 'fibrosis', complex: 'complex', mass: 'mass', bulla: 'bulla', thick: 'thick' };
  const ANSWERS = ['normal', 'blines', 'effusion', 'consolidation', 'pneumo', 'infarct', 'atelectasis', 'ards', 'fibrosis', 'complex', 'mass', 'bulla', 'thick'];

  /* ---------- the 12 zones, on the chest wall ---------- */
  const surf = (th, y) => [A * Math.sin(th), y, BD * Math.cos(th)];
  const surfN = th => { const nx = Math.sin(th) / A, nz = Math.cos(th) / BD, m = Math.hypot(nx, nz); return [nx / m, 0, nz / m]; };
  const REG = { ant: 32, lat: 88, post: 148 };
  const ZONES = [];
  let num = 0;
  ['R', 'L'].forEach(side => ['ant', 'lat', 'post'].forEach(reg => ['up', 'low'].forEach(lvl => {
    num++;
    const th = (side === 'L' ? 1 : -1) * REG[reg] * Math.PI / 180, y = lvl === 'up' ? 0.42 : (reg === 'post' ? -0.22 : -0.12);
    ZONES.push({ id: side + '-' + reg + '-' + lvl, n: num, side, reg, lvl, th, y, p: surf(th, y), nrm: surfN(th) });
  })));
  const zoneName = z => [x(z.side === 'R' ? 'R' : 'Lf'), x(z.reg), x(z.lvl)].join(' · ');
  const zoneById = id => ZONES.find(z => z.id === id);

  const SCENS = ['normal', 'oedema', 'effusion', 'pneumonia', 'pneumo', 'pe', 'atelectasis', 'ards', 'fibrosis', 'empyema', 'mass', 'copd', 'pleurathick'];
  function patternOf(scen, z) {
    const id = z.id, lo = z.lvl === 'low';
    if (scen === 'empyema') return id === 'R-post-low' || id === 'R-lat-low' ? 'complex' : 'normal';
    if (scen === 'mass') return id === 'R-lat-up' ? 'mass' : 'normal';
    if (scen === 'copd') return id === 'R-ant-up' || id === 'R-lat-up' ? 'bulla' : 'normal';
    if (scen === 'pleurathick') return id === 'R-lat-low' || id === 'R-post-low' ? 'thick' : 'normal';
    if (scen === 'pe') return id === 'R-post-low' || id === 'R-lat-low' ? 'infarct' : 'normal';
    if (scen === 'atelectasis') return id === 'R-post-low' || id === 'R-lat-low' ? 'atelectasis' : 'normal';
    if (scen === 'ards') return z.reg === 'post' ? (lo ? 'consolidation' : 'ards') : z.reg === 'lat' ? (lo ? 'ards' : 'blines3') : (lo ? 'blines3' : 'normal');
    if (scen === 'fibrosis') return lo || z.reg === 'post' ? 'fibrosis' : 'normal';
    if (scen === 'oedema') return z.lvl === 'low' ? 'blines8' : 'blines3';
    if (scen === 'effusion') return id === 'R-post-low' || id === 'R-lat-low' ? 'effusion' : 'normal';
    if (scen === 'pneumonia') return id === 'R-post-low' || id === 'R-lat-low' ? 'consolidation' : 'normal';
    if (scen === 'pneumo') return { 'R-ant-up': 'pneumo', 'R-ant-low': 'pneumo', 'R-lat-up': 'pneumo', 'R-lat-low': 'lungpoint' }[id] || 'normal';
    return 'normal';
  }

  /* ---------- 3D shapes ---------- */
  function lungMesh(side, collapsed) {
    const nu = 26, nv = 16, cx = side === 'R' ? -0.46 : 0.46, med = side === 'R' ? 1 : -1, verts = [];
    for (let j = 0; j <= nv; j++) {
      const v = Math.PI * j / nv, vy = Math.cos(v), r = Math.sin(v);
      for (let i = 0; i < nu; i++) {
        const u = TAU * i / nu, cu = Math.cos(u), su = Math.sin(u), w = 0.85 - 0.18 * vy, mx = cu * med > 0 ? 0.78 : 1;
        let px = cx + 0.42 * r * cu * w * mx, py = 0.2 + 0.64 * vy, pz = -0.06 + 0.42 * r * su * w;
        if (collapsed) { px = cx + (px - cx) * 0.78; py = 0.2 + (py - 0.2) * 0.88; pz = -0.2 + (pz + 0.06) * 0.76; }
        verts.push([px, py, pz, vy, su]);
      }
    }
    return { side, nu, nv, verts };
  }
  const MESH = { R: lungMesh('R', false), L: lungMesh('L', false), Rc: lungMesh('R', true) };
  const RIB_Y = Array.from({ length: 10 }, (_, k) => 0.78 - 0.135 * k);

  /* ---------- the ultrasound picture ---------- */
  const NW = 360, NH = 300, PY = 88, RIBX = [78, 282], RIBW = 21;
  function makeTile() {
    const small = document.createElement('canvas'); small.width = small.height = 90;
    const sc = small.getContext('2d'), id = sc.createImageData(90, 90);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.pow(Math.random(), 1.7) * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    sc.putImageData(id, 0, 0);
    const big = document.createElement('canvas'); big.width = big.height = 270;
    const bc = big.getContext('2d'); bc.imageSmoothingEnabled = true; bc.drawImage(small, 0, 0, 270, 270);
    return big;
  }
  const TILE = makeTile();
  function speckle(ctx, pat, x0, y0, w, hh, alpha, ox, oy) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, hh); ctx.clip();
    ctx.globalAlpha = alpha; ctx.translate(ox, oy); ctx.fillStyle = pat; ctx.fillRect(x0 - ox, y0 - oy, w, hh);
    ctx.restore();
  }
  function bline(ctx, xv, w, t, i) {
    const sx = xv + Math.sin(t * 2.2 + i * 1.7) * 2.2, g = ctx.createLinearGradient(0, PY, 0, NH);
    g.addColorStop(0, 'rgba(255,255,255,0.96)'); g.addColorStop(0.6, 'rgba(235,235,235,0.68)'); g.addColorStop(1, 'rgba(220,220,220,0.5)');
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(sx - w * 0.5, PY); ctx.lineTo(sx + w * 0.5, PY); ctx.lineTo(sx + w * 0.9, NH); ctx.lineTo(sx - w * 0.9, NH); ctx.closePath(); ctx.fill();
  }
  const JAG = Array.from({ length: 22 }, (_, i) => Math.sin(i * 12.9898) * 7 + Math.cos(i * 4.1) * 5);
  function drawBelow(ctx, pat, t, pt) {
    const P = PY, jit = () => Math.random() * 270;
    speckle(ctx, pt, 0, P, NW, NH - P, 0.05, 7, 99);
    const aLine = (yy, a) => { ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fillRect(0, yy - 1, NW, 2.4); };
    if (pat === 'normal' || pat === 'pneumo' || pat === 'lungpoint' || pat === 'infarct' || pat === 'bulla') { aLine(P * 2, 0.5); aLine(P * 3, 0.26); }
    else if (pat === 'mass') {
      /* a solid, lobed lesion against the pleura: grey with darker patches, uneven edge, no bronchograms */
      aLine(P * 2, 0.32);
      const edge = () => { ctx.beginPath(); ctx.moveTo(122, P); ctx.bezierCurveTo(110, P + 40, 120, P + 92, 168, P + 104); ctx.bezierCurveTo(196, P + 116, 212, P + 96, 226, P + 80); ctx.bezierCurveTo(252, P + 60, 246, P + 20, 238, P); ctx.closePath(); };
      ctx.save(); edge(); ctx.clip(); ctx.fillStyle = '#454545'; ctx.fillRect(100, P, 170, 125); speckle(ctx, pt, 100, P, 170, 125, 0.6, 61, 13);
      ctx.fillStyle = '#1d1d1d'; [[160, P + 42, 22, 14], [208, P + 62, 14, 10]].forEach(([cx, cy, rx, ry]) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0.3, 0, TAU); ctx.fill(); });
      ctx.restore(); edge(); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.2; ctx.stroke();
    } else if (pat === 'thick') {
      /* a thick grey band under the bright pleural line, bumpy on its deep side */
      aLine(P * 2, 0.2);
      const yy = xx => P + 19 + Math.sin(xx * 0.5) * 3 + Math.cos(xx * 0.19) * 2.5;
      ctx.save(); ctx.beginPath(); ctx.moveTo(98, P); ctx.lineTo(262, P); for (let xx = 262; xx >= 98; xx -= 8) ctx.lineTo(xx, yy(xx)); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#767676'; ctx.fillRect(98, P, 164, 32); speckle(ctx, pt, 98, P, 164, 32, 0.45, 5, 9); ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8; ctx.beginPath(); for (let xx = 98; xx <= 262; xx += 8) { if (xx === 98) ctx.moveTo(xx, yy(xx)); else ctx.lineTo(xx, yy(xx)); } ctx.stroke();
    } else if (pat === 'atelectasis') {
      /* collapsed lung: solid, smooth lower edge, crowded bronchograms that do not move, a thin strip of fluid on top */
      ctx.save(); ctx.beginPath(); ctx.moveTo(98, P); ctx.lineTo(262, P); ctx.lineTo(262, 176); ctx.quadraticCurveTo(180, 236, 98, 176); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#3c3c3c'; ctx.fillRect(90, P, 180, 160); speckle(ctx, pt, 90, P, 180, 160, 0.6, 77, 41);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      [[126, 112, 140, 172], [152, 108, 160, 184], [180, 110, 182, 190], [208, 108, 202, 184], [234, 112, 222, 170]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(150, P, 44, 15, 0, 0, Math.PI); ctx.fill();
    } else if (pat === 'ards') {
      /* patchy B-lines (some joined), a spared area with an A-line, small dark subpleural consolidations */
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(138, P * 2 - 1, 72, 2.4);
      ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.fillRect(104, P, 34, NH - P);
      [108, 116, 124, 132].forEach((xv, i) => bline(ctx, xv, 9, t, i));
      [216, 234, 248].forEach((xv, i) => bline(ctx, xv, 8, t, i + 4));
      [[150, P + 8, 15, 7], [226, P + 7, 10, 6]].forEach(([cx, cy, rx, ry]) => {
        ctx.fillStyle = '#2b2b2b'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1; ctx.stroke();
      });
    } else if (pat === 'fibrosis') {
      /* many thin B-lines, all along a thick irregular pleural line */
      ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(100, P, 162, NH - P);
      for (let xv = 108; xv <= 258; xv += 15) bline(ctx, xv, 5.5, t * 0.3, xv / 15);
    } else if (pat === 'blines3' || pat === 'blines8') {
      const xs = pat === 'blines3' ? [128, 190, 238] : [110, 130, 152, 174, 196, 216, 238, 256];
      if (pat === 'blines8') { ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fillRect(100, P, 162, NH - P); }
      xs.forEach((xv, i) => bline(ctx, xv, pat === 'blines3' ? 7 : 11, t, i));
    } else if (pat === 'effusion' || pat === 'complex') {
      /* liver or spleen under the diaphragm */
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, 214); ctx.quadraticCurveTo(NW / 2, 192, NW, 214); ctx.lineTo(NW, NH); ctx.lineTo(0, NH); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#262626'; ctx.fillRect(0, 180, NW, NH - 180); speckle(ctx, pt, 0, 180, NW, NH - 180, 0.55, jit() * 0.0 + 41, 63); ctx.restore();
      /* the collapsed lung floats and flaps */
      const fx = Math.sin(t * 1.4) * 4, fy = Math.sin(t * 0.9) * 2.5;
      ctx.save(); ctx.translate(fx, fy); ctx.beginPath();
      ctx.moveTo(150, 204); ctx.bezierCurveTo(158, 170, 176, 148, 204, 142); ctx.bezierCurveTo(228, 150, 246, 176, 252, 202); ctx.closePath();
      ctx.fillStyle = '#4a4a4a'; ctx.fill(); ctx.clip(); speckle(ctx, pt, 140, 130, 130, 80, 0.5, 17, 5);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; [[188, 178], [214, 166], [226, 188]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 1.8, 0, TAU); ctx.fill(); });
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 214); ctx.quadraticCurveTo(NW / 2, 192, NW, 214); ctx.stroke();
      if (pat === 'complex') {
        /* echoes (debris) in the fluid, thin strands and a cross septum */
        speckle(ctx, pt, 100, P, 162, 112, 0.3, 11, 29);
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 1.3;
        [[118, P + 4, 132, 196], [170, P + 3, 160, 150], [222, P + 5, 214, 196]].forEach(([a, b, c, d], i) => { const o = Math.sin(t * 1.1 + i * 2) * 1.5; ctx.beginPath(); ctx.moveTo(a + o, b); ctx.quadraticCurveTo((a + c) / 2 + 10 - i * 6, (b + d) / 2, c + o, d); ctx.stroke(); });
        ctx.beginPath(); ctx.moveTo(118, P + 60); ctx.quadraticCurveTo(160, P + 48, 236, P + 66); ctx.stroke();
      }
    } else if (pat === 'consolidation') {
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, P);
      ctx.lineTo(NW, P); for (let i = 0; i < JAG.length; i++) ctx.lineTo(NW - i * (NW / (JAG.length - 1)), 224 + JAG[i]);
      ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#383838'; ctx.fillRect(0, P, NW, 160); speckle(ctx, pt, 0, P, NW, 160, 0.6, 77, 41);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      [[128, 118, 150, 124], [170, 140, 204, 152], [212, 126, 230, 130], [148, 172, 176, 178]].forEach(([a, b, c, d], i) => { const o = Math.sin(t * 1.3 + i) * 1.6; ctx.beginPath(); ctx.moveTo(a, b + o); ctx.lineTo(c, d + o); ctx.stroke(); });
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; [[118, 152], [192, 112], [244, 166], [160, 198]].forEach(([dx, dy], i) => { ctx.beginPath(); ctx.arc(dx, dy + Math.sin(t * 1.3 + i * 2) * 1.5, 1.9, 0, TAU); ctx.fill(); });
    }
    if (pat === 'bulla') {
      /* the thin curved wall of a large air space and its echo */
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(122, P + 52); ctx.quadraticCurveTo(180, P + 10, 238, P + 52); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.moveTo(122, P + 104); ctx.quadraticCurveTo(180, P + 64, 238, P + 104); ctx.stroke();
    }
    if (pat === 'infarct') {
      /* a small dark wedge under the pleura: base on the pleura, tip deeper */
      ctx.save(); ctx.beginPath(); ctx.moveTo(138, P + 1); ctx.lineTo(212, P + 1); ctx.lineTo(180, P + 64); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#0d0d0d'; ctx.fillRect(130, P, 90, 70); speckle(ctx, pt, 130, P, 90, 70, 0.32, 23, 71); ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(138, P + 1); ctx.lineTo(180, P + 64); ctx.lineTo(212, P + 1); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)'; [[172, P + 20], [186, P + 30]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, TAU); ctx.fill(); });
    }
  }
  /* a thick, ragged pleural line (fibrosis, ARDS): bumps and small gaps instead of one clean line */
  function raggedPleura(ctx, x0, x1, P, gaps) {
    ctx.fillStyle = 'rgba(255,255,255,0.93)';
    for (let xx = x0; xx < x1; xx += 5) {
      if (gaps.some(g => xx >= g[0] && xx < g[1])) continue;
      const k = Math.sin(xx * 0.9) * 0.5 + Math.cos(xx * 0.37) * 0.5, th = 5 + 3 * k;
      ctx.fillRect(xx, P - th / 2 + 1.5 * Math.sin(xx * 0.21), 5.2, th);
    }
  }
  const LABEL = { name: 'Dr. KHOEURN Davin', role: 'Pulmonologist', app: 'Dr.Share Bronchoscopy Atlas', what: 'Lung ultrasound' };
  function drawB(ctx, pat, t, mark, pt, zn) {
    const P = PY, x0 = RIBX[0] + RIBW - 2, x1 = RIBX[1] - RIBW + 2, jit = () => Math.random() * 270;
    ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, NW, NH);
    /* chest wall */
    ctx.fillStyle = '#1c1c1c'; ctx.fillRect(0, 0, NW, P); speckle(ctx, pt, 0, 0, NW, P, 0.7, 31, 17);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, 2, NW, 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.4;
    [20, 36, 52, 69].forEach((yy, k) => { ctx.beginPath(); for (let xx = 0; xx <= NW; xx += 12) { const yv = yy + Math.sin(xx * 0.035 + k * 1.7) * 1.8; if (xx) ctx.lineTo(xx, yv); else ctx.moveTo(xx, yv); } ctx.stroke(); });
    drawBelow(ctx, pat, t, pt);
    /* ribs: bright top, dark shadow below */
    RIBX.forEach(cx => {
      const g = ctx.createLinearGradient(0, P, 0, NH); g.addColorStop(0, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0.98)');
      ctx.fillStyle = g; ctx.fillRect(cx - RIBW + 2, P - 6, 2 * RIBW - 4, NH - P + 6);
      const rg = ctx.createLinearGradient(0, P - 22, 0, P); rg.addColorStop(0, '#f4f4f4'); rg.addColorStop(1, '#8a8a8a');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(cx, P - 11, RIBW, 11, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, P - 11, RIBW, 11, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    });
    /* pleural line, and the shimmer of lung sliding where there is sliding */
    if (pat === 'ards') raggedPleura(ctx, x0, x1, P, [[136, 148], [218, 228]]);
    else if (pat === 'fibrosis') raggedPleura(ctx, x0, x1, P, [[170, 176]]);
    else { ctx.fillStyle = 'rgba(255,255,255,0.93)'; ctx.fillRect(x0, P - 1.5, x1 - x0, 3); }
    const from = pat === 'normal' || pat === 'blines3' || pat === 'blines8' || pat === 'infarct' ? x0 : pat === 'lungpoint' ? 190 : pat === 'bulla' ? 242 : null;
    if (from !== null) {
      speckle(ctx, pt, from, P - 2, x1 - from, 14, 0.5, jit(), jit());
      for (let i = 0; i < 26; i++) { const sp = 18 + (i % 4) * 9, xx = from + ((i * 41 + t * sp) % (x1 - from)); ctx.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * ((i % 3) / 2)) + ')'; ctx.fillRect(xx, P - 2 + (i % 3), 7, 2.4); }
    }
    if (pat === 'lungpoint' && mark) { ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.moveTo(190, P - 8); ctx.lineTo(184, P - 20); ctx.lineTo(196, P - 20); ctx.closePath(); ctx.fill(); }
    /* depth ticks and the probe marker */
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; for (let yy = 40; yy < NH - 20; yy += 40) ctx.fillRect(NW - 8, yy, 6, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(10, 34, 3.5, 0, TAU); ctx.fill();
    /* the label bar of the picture, like the header of a real machine: who, which app, what, and that it is a simulation */
    ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(0, 0, NW, 22); ctx.fillRect(0, NH - 17, NW, 17);
    ctx.textBaseline = 'middle'; ctx.font = 'bold 9.5px system-ui, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(LABEL.name + ' · ' + LABEL.role, 8, 11.5);
    ctx.textAlign = 'right'; ctx.fillStyle = '#5eead4'; ctx.fillText(LABEL.app, NW - 8, 11.5);
    ctx.font = '9px system-ui, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'left'; ctx.fillStyle = '#e2e8f0'; ctx.fillText(LABEL.what + ' · zone ' + zn, 8, NH - 8.5);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fb923c'; ctx.fillText('SIMULATION', NW - 8, NH - 8.5);
    ctx.textAlign = 'left';
  }
  /* M-mode: one column per step, scrolling to the left */
  const wallRow = y => (y === 4 || y === 5 || y === 12 || y === 13 || y === 21 || y === 22 || y === 29 || y === 30 ? 150 : 22 + ((y * 37) % 17));
  function stepM(ctx, pat, t, st) {
    const cw = 3, H = 110, W = 360, PM = 36;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(ctx.canvas, -cw * 2, 0); ctx.setTransform(2, 0, 0, 2, 0, 0);
    const sliding = pat === 'normal' || pat === 'blines3' || pat === 'blines8' || pat === 'infarct' || pat === 'ards' || pat === 'fibrosis' || (pat === 'lungpoint' && Math.floor(t / 1.6) % 2 === 0);
    const streakP = { blines3: 0.12, blines8: 0.35, ards: 0.25, fibrosis: 0.3 }[pat] || 0;
    if (st.streak <= 0 && streakP && Math.random() < streakP) st.streak = 1 + Math.floor(Math.random() * 2);
    for (let y = 0; y < H; y++) {
      let v;
      if (y < PM - 1) v = wallRow(y);
      else if (y < PM + 2) v = 235;
      else if (pat === 'effusion' || pat === 'complex') { const ys = 46 + 7 * Math.sin(t * 2.2); v = Math.abs(y - ys) < 2 ? 210 : y > 88 && y < 92 ? 220 : y >= 92 ? 40 + Math.random() * 40 : (pat === 'complex' ? 5 + Math.random() * 45 : 5); }
      else if (pat === 'consolidation' || pat === 'atelectasis' || pat === 'mass') v = 55 + Math.random() * 55 * (1 - (y - PM) / 160);
      else if (st.streak > 0) v = 200;
      else if (sliding) v = Math.random() * 190 * (1 - (y - PM) / 110 * 0.55) * 0.85;
      else v = wallRow((y - PM) % 36);
      v = Math.round(v); ctx.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; ctx.fillRect(W - cw, y, cw, 1);
    }
    if (st.streak > 0) st.streak--;
  }

  /* ---------- the page ---------- */
  views.lungus = main => {
    const state = { scen: 'normal', zone: 'R-ant-up', quiz: false, mode: 'b', answers: {}, right: 0 };
    const cam = { yaw: 0.35, pitch: 0.12, ty: null, tp: null };
    let auto = false, drag = null, alive = true, raf = 0, last3 = 0, lastB = 0, lastM = 0, hits = [], viewName = '';
    const mState = { streak: 0 };
    const wrap = a => a - TAU * Math.round(a / TAU);

    /* controls and cards */
    const c3 = h('canvas', { class: 'lus-3d', tabindex: 0, role: 'img', 'aria-label': 'Interactive 3D chest. Use the zone buttons below to choose where to put the probe.' });
    const cb = h('canvas', { class: 'lus-us', width: NW * 2, height: NH * 2, role: 'img', 'aria-label': 'Simulated ultrasound picture' });
    const cm = h('canvas', { class: 'lus-m', width: NW * 2, height: 110 * 2, role: 'img', 'aria-label': 'Simulated M-mode picture', style: 'display:none' });
    const mCap = h('p', { class: 'lus-credit', style: 'display:none;font-size:11px', 'data-notr': true }, LABEL.name + ', ' + LABEL.role + ' · ' + LABEL.app + ' · M-mode · SIMULATION');
    const ctx3 = c3.getContext('2d'), ctxB = cb.getContext('2d'), ctxM = cm.getContext('2d');
    const patB = ctxB.createPattern(TILE, 'repeat'), patM = ctxM.createPattern(TILE, 'repeat');
    const caseBar = h('div', { class: 'lus-bar' });
    const viewLabel = h('span', { class: 'muted small' });
    const zoneBox = h('div', {});
    const infoBox = h('div', { class: 'lus-find' });
    const modeBar = h('div', { class: 'lus-bar' });
    const probeLine = h('h3', { style: 'margin:0' });
    const clearM = () => { ctxM.setTransform(1, 0, 0, 1, 0, 0); ctxM.fillStyle = '#000'; ctxM.fillRect(0, 0, cm.width, cm.height); };

    const curZone = () => zoneById(state.zone);
    const curPat = () => patternOf(state.scen, curZone());

    function buildCaseBar() {
      caseBar.textContent = '';
      if (state.quiz) { caseBar.append(h('span', { class: 'muted small' }, x('quizNote'))); }
      else { caseBar.append(h('span', { class: 'muted small' }, x('case') + ':'), SCENS.map(k => h('button', { type: 'button', class: 'chip' + (state.scen === k ? ' on' : ''), onclick: () => { state.scen = k; state.answers = {}; refresh(); } }, L(CASES[k])))); }
      caseBar.append(h('button', { type: 'button', class: 'chip', onclick: randomCase }, '🎲 ' + x('random')));
    }
    function buildModeBar() {
      modeBar.textContent = '';
      modeBar.append(
        h('button', { type: 'button', class: 'chip' + (state.mode === 'b' ? ' on' : ''), onclick: () => { state.mode = 'b'; cm.style.display = 'none'; mCap.style.display = 'none'; buildModeBar(); } }, x('bmode')),
        h('button', { type: 'button', class: 'chip' + (state.mode === 'm' ? ' on' : ''), onclick: () => { state.mode = 'm'; cm.style.display = ''; mCap.style.display = ''; clearM(); buildModeBar(); } }, x('mmode')),
        h('button', { type: 'button', class: 'chip' + (state.quiz ? ' on' : ''), onclick: toggleQuiz }, state.quiz ? x('quizOff') : x('quiz')));
    }
    function buildZones() {
      zoneBox.textContent = '';
      const chips = side => ZONES.filter(z => z.side === side).map(z => h('button', { type: 'button', class: 'chip' + (z.id === state.zone ? ' on' : ''), 'data-zone': z.id, 'aria-label': zoneName(z), title: zoneName(z), onclick: () => select(z.id, true) }, z.n + ' · ' + x(z.reg) + ' ' + x(z.lvl)));
      zoneBox.append(h('p', { class: 'muted small' }, x('zones') + ' · ' + x('sideNote')), h('b', { class: 'small' }, x('R')), h('div', { class: 'lus-zones' }, chips('R')), h('b', { class: 'small' }, x('Lf')), h('div', { class: 'lus-zones' }, chips('L')));
    }
    function buildInfo() {
      const z = curZone(), pat = curPat(), g = GROUP[pat], P = PAT[g], pk = pat === 'lungpoint' ? PAT.lungpoint : P;
      probeLine.textContent = x('probeOn') + ': ' + z.n + ' · ' + zoneName(z);
      infoBox.textContent = '';
      const detail = () => [h('h3', {}, L(pk.name)), h('b', { class: 'small' }, x('see')), h('ul', {}, pk.see.map(s => h('li', {}, L(s)))), h('b', { class: 'small' }, x('means')), h('p', {}, L(pk.means))];
      if (!state.quiz) { infoBox.append(detail()); if (state.mode === 'm') infoBox.append(h('p', { class: 'muted small' }, x('mnote'))); return; }
      const done = state.answers[z.id];
      const total = Object.keys(state.answers).length;
      if (!done) {
        infoBox.append(h('h3', {}, x('whatSee')), h('div', { class: 'lus-q' }, ANSWERS.map(a => h('button', { type: 'button', class: 'btn', onclick: () => answer(a) }, L(PAT[a].name)))));
      } else {
        const ok = done === g;
        infoBox.append(h('p', { class: ok ? 'lus-ok' : 'lus-no' }, ok ? '✓ ' + x('correct') : '✗ ' + x('notQuite')), detail(),
          total >= ZONES.length ? h('p', { class: 'lus-ok' }, x('done') + ' ' + x('score') + ': ' + state.right + ' / ' + total) : h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onclick: nextZone }, x('nextZone')), h('span', { class: 'muted small' }, x('score') + ': ' + state.right + ' / ' + total)));
      }
    }
    function answer(a) {
      const g = GROUP[curPat()];
      state.answers[state.zone] = a === g ? g : a;
      if (a === g) { state.right++; try { sound.play('good'); } catch (e) { /* no sound */ } } else { try { sound.play('bad'); } catch (e) { /* no sound */ } }
      state.answers[state.zone] = a === g ? g : '_wrong';
      buildInfo();
    }
    function nextZone() {
      const left = ZONES.filter(z => !state.answers[z.id]);
      if (left.length) select(left[Math.floor(Math.random() * left.length)].id, true);
    }
    function select(id, turn) {
      state.zone = id; const z = curZone();
      if (turn) { cam.ty = -z.th; cam.tp = 0.12; auto = false; syncView(); }
      zoneBox.querySelectorAll('button[data-zone]').forEach(b => b.classList.toggle('on', b.dataset.zone === id));
      lastB = 0; clearM(); buildInfo();
    }
    function randomCase() {
      let k; do { k = SCENS[Math.floor(Math.random() * SCENS.length)]; } while (k === state.scen && SCENS.length > 1);
      state.scen = k; state.answers = {}; state.right = 0;
      select(ZONES[Math.floor(Math.random() * ZONES.length)].id, true);
      buildCaseBar();
    }
    function toggleQuiz() {
      state.quiz = !state.quiz; state.answers = {}; state.right = 0;
      if (state.quiz) { state.scen = SCENS[Math.floor(Math.random() * SCENS.length)]; }
      refresh();
    }
    function refresh() { buildCaseBar(); buildModeBar(); buildInfo(); lastB = 0; clearM(); }
    function syncView() { /* the small view buttons stay in step with auto turn */ autoBtn.classList.toggle('on', auto); }

    const turnTo = (yaw, pitch) => { cam.ty = yaw; cam.tp = pitch == null ? 0.12 : pitch; auto = false; syncView(); };
    const autoBtn = h('button', { type: 'button', class: 'chip', onclick: () => { auto = !auto; cam.ty = null; syncView(); } }, x('auto'));
    const viewBar = h('div', { class: 'lus-bar' },
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(0) }, x('front')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI) }, x('back')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI / 2) }, x('right')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-Math.PI / 2) }, x('left')),
      autoBtn, viewLabel);

    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('p', { class: 'lus-credit', 'data-notr': true }, LABEL.app + ' · ' + LABEL.name + ', ' + LABEL.role + ' · ' + LABEL.what), h('span', { class: 'tag draft' }, x('draft'))),
      h('div', { class: 'lus-split' },
        h('section', { class: 'card' }, caseBar, c3, h('p', { class: 'muted small' }, x('hint')), viewBar, zoneBox),
        h('section', { class: 'card' }, probeLine, modeBar, cb, cm, mCap, infoBox, h('p', { class: 'source' }, x('disclaimer')))),
      h('section', { class: 'lus-real' },
        h('h2', {}, x('realTitle')), h('p', { class: 'muted' }, x('realSub')),
        h('div', { class: 'lus-realgrid' }, REAL.map(r => h('article', { class: 'card figure-card' },
          h('div', { class: 'row between' }, h('h3', {}, L(r.name)), h('span', { class: 'tag' }, x('realTag'))),
          h('button', { type: 'button', class: 'figure-pic', 'aria-label': L(r.alt), onclick: () => (window.zoomPicture ? window.zoomPicture(r.src, L(r.alt)) : window.open(r.src, '_blank', 'noopener')) },
            h('img', { src: r.src, alt: L(r.alt), loading: 'lazy', onerror: e => { const c = e.target.closest('.figure-card'); if (c) c.remove(); } })),
          h('p', {}, L(r.text)),
          h('p', { class: 'muted small' }, x('realTap')),
          h('p', { class: 'lus-credit', style: 'font-size:12px', 'data-notr': true }, 'Photo: ' + r.author + ' · Wikimedia Commons · CC BY-SA 4.0'),
          h('p', { class: 'small' }, h('a', { href: r.page, target: '_blank', rel: 'noopener' }, x('realSrc')), ' · ', h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', target: '_blank', rel: 'noopener' }, x('realLic') + ' CC BY-SA 4.0')),
          h('p', { class: 'muted small' }, x('realRule')),
          h('button', { type: 'button', class: 'btn', onclick: () => showSim(r.sim) }, x('realSim')))))));
    function showSim(s) {
      state.quiz = false; state.answers = {}; state.right = 0; state.scen = s.scen; state.mode = s.mode;
      cm.style.display = s.mode === 'm' ? '' : 'none'; mCap.style.display = s.mode === 'm' ? '' : 'none';
      select(s.zone, true); refresh();
      try { main.scrollIntoView({ behavior: 'smooth', block: 'start' }); window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* ok */ }
    }
    buildZones(); refresh(); select(state.zone, false);

    /* ---------- 3D drawing ---------- */
    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(200, Math.round(c3.clientWidth * dpr)), hh = Math.round(w * 0.86);
      if (c3.width !== w || c3.height !== hh) { c3.width = w; c3.height = hh; }
    }
    function render3(t) {
      fit();
      const W = c3.width, H = c3.height, ctx = ctx3, light = document.documentElement.dataset.theme === 'light';
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), D = 3.4, f = W * 1.2, ox = W / 2, oy = H * 0.5 + 0.075 * (f / D);
      const P = (px, py, pz) => { py -= 0.15; const x1 = px * cy + pz * sy, z1 = -px * sy + pz * cy, y2 = py * cp - z1 * sp, z2 = py * sp + z1 * cp, k = f / (D - z2); return [ox + x1 * k, oy - y2 * k, z2, k, x1, y2]; };
      const items = [], dpx = Math.max(1, W / 520);
      const ribRGB = light ? '150,120,80' : '226,208,170';
      /* lungs */
      const collapsed = state.scen === 'pneumo' && !state.quiz;
      ['R', 'L'].forEach(side => {
        const m = side === 'R' && collapsed ? MESH.Rc : MESH[side], pv = m.verts.map(v => P(v[0], v[1], v[2]));
        const base = side === 'R' ? [232, 150, 160] : [226, 146, 166];
        for (let j = 0; j < m.nv; j++) for (let i = 0; i < m.nu; i++) {
          const ia = j * m.nu + i, ib = j * m.nu + (i + 1) % m.nu, ic = (j + 1) * m.nu + (i + 1) % m.nu, id = (j + 1) * m.nu + i;
          const a = pv[ia], b = pv[ib], c = pv[ic], d = pv[id];
          const ux = b[4] - a[4], uy = b[5] - a[5], uz = b[2] - a[2], vx = d[4] - a[4], vy = d[5] - a[5], vz = d[2] - a[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
          const sh = 0.5 + 0.5 * Math.abs((nx * 0.3 + ny * 0.5 + nz * 0.8) / nl / 0.99);
          const avy = (m.verts[ia][3] + m.verts[ic][3]) / 2, asu = (m.verts[ia][4] + m.verts[ic][4]) / 2, avx = (m.verts[ia][0] + m.verts[ic][0]) / 2;
          let col = base;
          if (!state.quiz) {
            if (state.scen === 'effusion' && side === 'R' && avy < -0.35 && asu < 0.25) col = [96, 150, 214];
            else if (state.scen === 'pneumonia' && side === 'R' && avy < -0.1 && avy > -0.92 && asu < 0.35) col = [150, 58, 64];
            else if (state.scen === 'oedema' && avy < 0.2) col = [172, 152, 216];
            else if (state.scen === 'empyema' && side === 'R' && avy < -0.35 && asu < 0.25) col = [214, 170, 84];
            else if (state.scen === 'mass' && side === 'R' && avy > 0.15 && avy < 0.75 && avx < -0.62) col = [110, 36, 60];
            else if (state.scen === 'copd' && side === 'R' && avy > 0.35 && asu > -0.1) col = [150, 200, 230];
            else if (state.scen === 'pleurathick' && side === 'R' && avy < -0.1 && avy > -0.92 && asu < 0.35) col = [196, 182, 168];
            else if (state.scen === 'pe' && side === 'R' && avy < -0.4 && asu < 0.3) col = [140, 70, 160];
            else if (state.scen === 'atelectasis' && side === 'R' && avy < -0.2 && avy > -0.92) col = [110, 122, 156];
            else if (state.scen === 'ards' && asu < 0.1 && avy < 0.7) col = [200, 96, 120];
            else if (state.scen === 'fibrosis' && (avy < -0.05 || asu < -0.2) && avy < 0.6) col = [160, 146, 118];
          }
          const r = Math.min(255, Math.round(col[0] * sh)), g = Math.min(255, Math.round(col[1] * sh)), bl = Math.min(255, Math.round(col[2] * sh));
          items.push([(a[2] + b[2] + c[2] + d[2]) / 4, () => { ctx.fillStyle = ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + bl + ',0.9)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); }]);
        }
      });
      /* ribs */
      RIB_Y.forEach(yk => [-1, 1].forEach(sd => {
        let prev = null;
        for (let deg = 8; deg <= 168; deg += 8) {
          const th = sd * deg * Math.PI / 180, yy = yk + 0.15 * (1 - Math.cos(th)) / 2, cur = P(A * Math.sin(th), yy, BD * Math.cos(th));
          if (prev) { const a = prev, b = cur; items.push([(a[2] + b[2]) / 2, () => { const al = Math.max(0.25, Math.min(0.95, 0.6 + (a[2] + b[2]) * 0.3)); ctx.strokeStyle = 'rgba(' + ribRGB + ',' + al + ')'; ctx.lineWidth = Math.max(1.5, a[3] * 0.02); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); }
          prev = cur;
        }
      }));
      /* sternum, spine, collarbones, windpipe */
      const seg = (p, q, width, rgb, alpha) => { const a = P(p[0], p[1], p[2]), b = P(q[0], q[1], q[2]); items.push([(a[2] + b[2]) / 2, () => { ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.lineWidth = Math.max(1.5, a[3] * width); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); };
      for (let yy = 0.8; yy > 0.12; yy -= 0.14) seg([0, yy, BD * 0.99], [0, yy - 0.12, BD * 0.99], 0.045, ribRGB, 0.9);
      for (let yy = 0.95; yy > -0.55; yy -= 0.1) seg([0, yy, -BD * 0.82], [0, yy - 0.075, -BD * 0.82], 0.05, ribRGB, 0.85);
      [-1, 1].forEach(sd => seg([sd * 0.05, 0.86, BD * 0.9], [sd * 0.95, 0.9, 0.2], 0.03, ribRGB, 0.9));
      const air = '120,175,225';
      seg([0, 1.0, -0.02], [0, 0.52, -0.05], 0.06, air, 0.9);
      seg([0, 0.52, -0.05], [-0.22, 0.38, -0.08], 0.045, air, 0.9); seg([-0.22, 0.38, -0.08], [-0.33, 0.25, -0.08], 0.035, air, 0.9);
      seg([0, 0.52, -0.05], [0.2, 0.4, -0.08], 0.045, air, 0.9); seg([0.2, 0.4, -0.08], [0.3, 0.28, -0.08], 0.035, air, 0.9);
      /* the zones, and the probe */
      hits = [];
      ZONES.forEach(z => {
        const p = P(z.p[0], z.p[1], z.p[2]), tip = P(z.p[0] + z.nrm[0] * 0.55, z.p[1], z.p[2] + z.nrm[2] * 0.55);
        const nz = (z.nrm[0] * -sy + z.nrm[2] * cy) * cp - 0 * sp; /* camera-space z of the outward normal (pitch of the flat wall ignored) */
        const facing = nz > 0.08, sel = z.id === state.zone;
        if (!facing && !sel) return;
        const r = Math.max(9 * dpx, p[3] * 0.072);
        if (facing) hits.push({ id: z.id, x: p[0], y: p[1], r });
        items.push([p[2] + 0.6, () => {
          if (sel) {
            ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(30,41,59,0.95)'; ctx.lineWidth = p[3] * 0.13; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
            ctx.strokeStyle = 'rgba(148,163,184,0.95)'; ctx.lineWidth = p[3] * 0.085; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
            ctx.strokeStyle = 'rgba(45,212,191,' + (0.5 + 0.4 * Math.sin(t * 5)) + ')'; ctx.lineWidth = 2 * dpx; ctx.beginPath(); ctx.arc(p[0], p[1], r * 1.5, 0, TAU); ctx.stroke();
          }
          ctx.globalAlpha = facing ? 1 : 0.45;
          ctx.fillStyle = sel ? '#fb923c' : '#2dd4bf'; ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6 * dpx; ctx.stroke();
          ctx.fillStyle = '#04201d'; ctx.font = 'bold ' + Math.round(r * 1.05) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(z.n), p[0], p[1] + dpx * 0.5);
          ctx.globalAlpha = 1;
        }]);
      });
      items.sort((u, v) => u[0] - v[0]);
      for (const it of items) it[1]();
      /* which side we look at */
      const yw = wrap(cam.yaw); const nm = Math.abs(yw) < 0.5 ? x('front') : Math.abs(yw) > Math.PI - 0.5 ? x('back') : Math.abs(yw - Math.PI / 2) < 0.5 ? x('right') : Math.abs(yw + Math.PI / 2) < 0.5 ? x('left') : x('turning');
      if (nm !== viewName) { viewName = nm; viewLabel.textContent = '· ' + nm; }
    }

    /* ---------- pointer: drag to turn, tap to choose ---------- */
    c3.addEventListener('pointerdown', e => { try { c3.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } drag = { x: e.clientX, y: e.clientY, moved: false, yaw: cam.yaw, pitch: cam.pitch }; cam.ty = null; cam.tp = null; auto = false; syncView(); });
    c3.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) drag.moved = true;
      if (drag.moved) { cam.yaw = drag.yaw + dx * 0.011; cam.pitch = Math.max(-0.7, Math.min(0.7, drag.pitch + dy * 0.008)); }
    });
    const endDrag = e => {
      if (!drag) return;
      const was = drag; drag = null;
      if (was.moved || e.type === 'pointercancel') return;
      const r = c3.getBoundingClientRect(), px = (e.clientX - r.left) * c3.width / r.width, py = (e.clientY - r.top) * c3.height / r.height;
      let best = null, bd = 1e9;
      hits.forEach(hh => { const d = Math.hypot(hh.x - px, hh.y - py); if (d < hh.r + 14 * (c3.width / 520) && d < bd) { bd = d; best = hh; } });
      if (best) select(best.id, false);
    };
    c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
    c3.addEventListener('keydown', e => {
      const k = e.key; if (k === 'ArrowLeft') cam.yaw -= 0.15; else if (k === 'ArrowRight') cam.yaw += 0.15; else if (k === 'ArrowUp') cam.pitch = Math.max(-0.7, cam.pitch - 0.1); else if (k === 'ArrowDown') cam.pitch = Math.min(0.7, cam.pitch + 0.1); else return;
      e.preventDefault(); cam.ty = null; auto = false; syncView();
    });

    /* ---------- the loop ---------- */
    function frame(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = ts / 1000;
      if (cam.ty !== null) { const d = wrap(cam.ty - cam.yaw); cam.yaw += d * 0.16; if (Math.abs(d) < 0.004) { cam.yaw = cam.ty; cam.ty = null; } }
      if (cam.tp !== null) { const d = cam.tp - cam.pitch; cam.pitch += d * 0.16; if (Math.abs(d) < 0.004) { cam.pitch = cam.tp; cam.tp = null; } }
      if (auto && !drag) cam.yaw += 0.007;
      if (ts - last3 > 30) { last3 = ts; render3(t); }
      if (ts - lastB > 70) { lastB = ts; drawB(ctxB, curPat(), t, !state.quiz, patB, curZone().n); }
      if (state.mode === 'm' && ts - lastM > 33) { lastM = ts; stepM(ctxM, curPat(), t, mState); }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); };
  };
})();
