/* Chest scan 3D: a chest you can turn, a cutting plane you slide, and a simulated CT slice at that level.
   Everything is drawn by this file (no libraries). The chest is a simple 3D model (lungs, airways, heart, vessels, ribs, spine, liver) and the
   CT picture is worked out from that model pixel by pixel, so the slice always matches the plane you see in 3D. It is a teaching simulation,
   not a real patient scan. Nine cases: normal and eight common diseases. */
(function () {
  const { h, views, L, sound } = UI;
  const TAU = Math.PI * 2;
  const A = 1.0, BD = 0.62, INVB = 1 / BD, INVB2 = INVB * INVB, CAV = 0.935; /* chest half-width, half-depth, inner wall (ribs are at 1.0) */

  /* ---------- words: [English, Khmer, French] ---------- */
  const TXT = {
    title: ['Chest scan 3D', 'ស្កែនទ្រូង 3D', 'Scanner thoracique 3D'],
    sub: ['Turn the chest, slide the cutting plane, and see the CT slice you would get at that level. The pictures are simulations drawn by this app, not real patient scans.', 'បង្វិលទ្រូង រុញប្លង់កាត់ ហើយមើលរូបស្កែន CT នៅកម្រិតនោះ។ រូបភាពជាការក្លែងធ្វើដែលគូរដោយកម្មវិធីនេះ មិនមែនជាការស្កែនអ្នកជំងឺពិតទេ។', 'Tournez le thorax, faites glisser le plan de coupe et voyez la coupe de scanner à ce niveau. Les images sont des simulations dessinées par cette application, pas de vrais scanners.'],
    draft: ['Simulation · draft for review', 'ការក្លែងធ្វើ · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Simulation · brouillon à relire'],
    case: ['Case', 'ករណី', 'Cas'], random: ['Random case', 'ករណីចៃដន្យ', 'Cas au hasard'],
    hint: ['Drag the chest to turn it. The teal sheet is the cutting plane. Slide it with the bar below. "Cut open the chest" takes away the part in front of the plane and shows the CT picture on it. "Slice the organs" cuts the lungs, heart and airways themselves, so you see their cut faces in 3D.', 'អូសទ្រូងដើម្បីបង្វិល។ ក្រដាសពណ៌បៃតងខៀវគឺជាប្លង់កាត់។ រុញវាដោយរបារខាងក្រោម។ «កាត់បើកទ្រូង» ដកផ្នែកនៅមុខប្លង់ចេញ ហើយបង្ហាញរូប CT នៅលើវា។ «កាត់សរីរាង្គ 3D» កាត់សួត បេះដូង និងបំពង់ខ្យល់ផ្ទាល់ ដើម្បីឱ្យអ្នកឃើញផ្ទៃកាត់របស់វាជា 3D។','Faites glisser le thorax pour le tourner. La feuille turquoise est le plan de coupe. Déplacez-le avec la barre ci-dessous. « Ouvrir le thorax » retire la partie devant le plan et montre l\'image de scanner dessus. « Trancher les organes » coupe les poumons, le cœur et les voies aériennes eux-mêmes : on voit leurs faces de coupe en 3D.'],
    cut: ['Cut open the chest', 'កាត់បើកទ្រូង', 'Ouvrir le thorax'], seeThru: ['See through the lungs', 'មើលឆ្លងសួត', 'Poumons transparents'], sliceOrg: ['Slice the organs', 'កាត់សរីរាង្គ 3D', 'Trancher les organes'], bonesOff: ['Hide the bones', 'លាក់ឆ្អឹង', 'Masquer les os'],
    note3d: ['The 3D chest is this app\'s own drawing. Its shapes and colours were redrawn after the figures of Gray\'s Basic Anatomy (2nd ed.): a cone-shaped rib cage with cartilage, lungs with apex, lobes, fissures and cardiac notch, the heart with its grooves and coronary arteries, great vessels, windpipe and bronchial tree. It is a schematic teaching model, not a copy of the book and not a patient scan; the CT picture is worked out from a simpler model of the same chest.', 'ទ្រូង 3D គឺជាគំនូររបស់កម្មវិធីនេះផ្ទាល់ ដែលរូបរាង និងពណ៌ត្រូវបានគូរឡើងវិញតាមរូបក្នុង Gray\'s Basic Anatomy (បោះពុម្ពទី 2)៖ ទ្រូងរាងកោណមានឆ្អឹងខ្ចី សួតមានកំពូល ផ្លែ fissure និង cardiac notch បេះដូងមានចង្អូរ និងសរសៃឈាមបេះដូង សរសៃឈាមធំៗ បំពង់ខ្យល់ និងដើមទងសួត។ វាជាគំរូបង្រៀនសាមញ្ញ មិនមែនចម្លងពីសៀវភៅ ហើយមិនមែនជាការស្កែនអ្នកជំងឺទេ។ រូប CT គណនាពីគំរូសាមញ្ញជាងនេះនៃទ្រូងដដែល។', 'Le thorax 3D est un dessin propre à cette application ; ses formes et ses couleurs ont été redessinées d\'après les figures de Gray\'s Basic Anatomy (2e éd.) : cage thoracique conique avec cartilages, poumons avec apex, lobes, scissures et incisure cardiaque, cœur avec ses sillons et ses artères coronaires, gros vaisseaux, trachée et arbre bronchique. C\'est un modèle d\'enseignement schématique, pas une copie du livre ni un scanner de patient ; l\'image de scanner est calculée à partir d\'un modèle plus simple du même thorax.'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right side', 'ខាងស្តាំ', 'Côté droit'], left: ['Left side', 'ខាងឆ្វេង', 'Côté gauche'], auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'], turning: ['Turning…', 'កំពុងបង្វិល…', 'Rotation…'],
    plane: ['Cutting plane', 'ប្លង់កាត់', 'Plan de coupe'],
    ax: ['Axial (slices from head to feet)', 'Axial (ផ្នែកកាត់ពីក្បាលទៅជើង)', 'Axial (coupes de la tête aux pieds)'],
    co: ['Coronal (front to back)', 'Coronal (ពីមុខទៅក្រោយ)', 'Coronal (d\'avant en arrière)'],
    sa: ['Sagittal (right to left)', 'Sagittal (ពីស្តាំទៅឆ្វេង)', 'Sagittal (de droite à gauche)'],
    slider: ['Slide the plane', 'រុញប្លង់', 'Déplacer le plan'], slice: ['Slice', 'ផ្នែកកាត់', 'Coupe'],
    jump: ['Jump to', 'ទៅកាន់', 'Aller à'],
    win: ['Window', 'ផ្ទាំងមើល', 'Fenêtre'], wLung: ['Lung', 'សួត', 'Poumon'], wSoft: ['Soft tissue', 'ជាលិកាទន់', 'Tissus mous'], wBone: ['Bone', 'ឆ្អឹង', 'Os'],
    winNote: ['The window changes how the grey is shown. Use the lung window for lung, the soft-tissue window for fluid, heart and vessels.', 'ផ្ទាំងមើលផ្លាស់ប្តូរការបង្ហាញពណ៌ប្រផេះ។ ប្រើផ្ទាំងសួតសម្រាប់សួត ផ្ទាំងជាលិកាទន់សម្រាប់ទឹក បេះដូង និងសរសៃឈាម។', 'La fenêtre change l\'affichage des gris. Fenêtre pulmonaire pour le poumon, fenêtre des tissus mous pour le liquide, le cœur et les vaisseaux.'],
    labels: ['Show names', 'បង្ហាញឈ្មោះ', 'Afficher les noms'], labelsOff: ['Hide names', 'លាក់ឈ្មោះ', 'Masquer les noms'],
    quiz: ['Quiz me', 'សាកល្បងខ្ញុំ', 'Teste-moi'], quizOff: ['Stop quiz', 'បញ្ចប់តេស្ត', 'Arrêter le quiz'],
    quizNote: ['The case is hidden. Slide the plane through the chest, find the problem, then name it.', 'ករណីត្រូវបានលាក់។ រុញប្លង់កាត់ទ្រូង រកបញ្ហា ហើយដាក់ឈ្មោះវា។', 'Le cas est caché. Faites glisser le plan dans le thorax, trouvez le problème, puis nommez-le.'],
    whatDx: ['What is the diagnosis?', 'តើរោគវិនិច្ឆ័យអ្វី?', 'Quel est le diagnostic ?'],
    correct: ['Correct', 'ត្រូវ', 'Juste'], notQuite: ['Not quite. It is:', 'មិនទាន់ត្រូវ។ វាគឺ៖', 'Pas tout à fait. C\'est :'],
    nextCase: ['Next case', 'ករណីបន្ទាប់', 'Cas suivant'], score: ['Score', 'ពិន្ទុ', 'Score'],
    see: ['What you see', 'អ្វីដែលឃើញ', 'Ce que l\'on voit'], means: ['What it means', 'មានន័យថា', 'Ce que cela signifie'],
    go: ['Show me where', 'បង្ហាញខ្ញុំកន្លែង', 'Montre-moi où'],
    disclaimer: ['For learning only. A real CT is read by a radiologist with the whole patient history. Lobes, fissures and vertebral levels are named as in Gray\'s Basic Anatomy (2nd ed., Figs 3.49, 3.84, 3.89); the pictures are this atlas\'s own simulation.', 'សម្រាប់សិក្សាប៉ុណ្ណោះ។ CT ពិតត្រូវបានអានដោយគ្រូពេទ្យវិទ្យុសាស្ត្រ ជាមួយប្រវត្តិអ្នកជំងឺទាំងមូល។ ផ្លែសួត fissure និងកម្រិតឆ្អឹងខ្នង ដាក់ឈ្មោះតាម Gray\'s Basic Anatomy (បោះពុម្ពទី២ រូប 3.49, 3.84, 3.89)។ រូបភាពគឺជាការក្លែងធ្វើរបស់ atlas នេះផ្ទាល់។', 'Pour apprendre uniquement. Un vrai scanner est lu par un radiologue avec toute l\'histoire du patient. Lobes, scissures et niveaux vertébraux sont nommés comme dans Gray\'s Basic Anatomy (2e éd., fig. 3.49, 3.84, 3.89) ; les images sont la simulation propre à cet atlas.'],
    sim: ['SIMULATION', 'ការក្លែងធ្វើ', 'SIMULATION'],
    lmApex: ['Lung tops (apices) and the base of the neck', 'កំពូលសួត និងគល់ក', 'Sommets des poumons et base du cou'],
    lmGreat: ['Above the aortic arch, about T3: great vessels and windpipe', 'លើធ្នូអាអូតា ប្រហែល T3៖ សរសៃឈាមធំ និងបំពង់ខ្យល់', 'Au-dessus de la crosse aortique, vers T3 : gros vaisseaux et trachée'],
    lmArch: ['Aortic arch, about T4', 'ធ្នូអាអូតា ប្រហែល T4', 'Crosse aortique, vers T4'],
    lmCarina: ['Carina, about T4 to T5 (sternal angle): the windpipe divides into the two main bronchi', 'Carina ប្រហែល T4 ដល់ T5 (មុំឆ្អឹងទ្រូង)៖ បំពង់ខ្យល់ចែកជាទុយោសួតធំពីរ', 'Carène, vers T4 à T5 (angle sternal) : la trachée se divise en deux bronches souches'],
    lmHila: ['Pulmonary arteries and hila (where bronchi and vessels enter the lungs)', 'សរសៃឈាមសួត និងគល់សួត (កន្លែងទុយោ និងសរសៃចូលសួត)', 'Artères pulmonaires et hiles (là où bronches et vaisseaux entrent dans les poumons)'],
    lmHeart: ['Heart level', 'កម្រិតបេះដូង', 'Niveau du cœur'],
    lmDome: ['Lung bases and the domes of the diaphragm (liver on the right)', 'គល់សួត និងដំបូលក្រហូងពោះ (ថ្លើមខាងស្តាំ)', 'Bases des poumons et coupoles diaphragmatiques (foie à droite)'],
    lmAbd: ['Upper abdomen: liver, stomach, spleen', 'ពោះផ្នែកលើ៖ ថ្លើម ក្រពះ ស្ពៀន', 'Haut de l\'abdomen : foie, estomac, rate'],
    lmCo: ['Front-to-back position of the plane', 'ទីតាំងពីមុខទៅក្រោយនៃប្លង់', 'Position d\'avant en arrière du plan'],
    lmSa: ['Right-to-left position of the plane', 'ទីតាំងពីស្តាំទៅឆ្វេងនៃប្លង់', 'Position de droite à gauche du plan'],
    realNote: ['The pictures above are simulations. Real CT scans with a free licence are at the bottom of this page, with credit.', 'រូបភាពខាងលើជាការក្លែងធ្វើ។ ការស្កែន CT ពិតដែលមានអាជ្ញាប័ណ្ណសេរី នៅខាងក្រោមបំផុតនៃទំព័រនេះ ជាមួយឈ្មោះអ្នកនិពន្ធ។', 'Les images ci-dessus sont des simulations. De vrais scanners sous licence libre sont en bas de cette page, avec leur crédit.']
  };
  const x = k => L(TXT[k]);

  /* names shown on the slice */
  const LBL = {
    1: ['Right lung', 'សួតស្តាំ', 'Poumon droit'], 2: ['Left lung', 'សួតឆ្វេង', 'Poumon gauche'], 3: ['Heart', 'បេះដូង', 'Cœur'], 4: ['Aorta / big arteries', 'អាអូតា / សរសៃធំ', 'Aorte / grosses artères'],
    5: ['Big veins (SVC)', 'សរសៃវ៉ែនធំ (SVC)', 'Grosses veines (VCS)'], 6: ['Pulmonary artery', 'សរសៃឈាមសួត', 'Artère pulmonaire'], 7: ['Windpipe', 'បំពង់ខ្យល់', 'Trachée'],
    8: ['Esophagus', 'បំពង់អាហារ', 'Œsophage'], 9: ['Spine', 'ឆ្អឹងខ្នង', 'Colonne'], 10: ['Sternum', 'ឆ្អឹងទ្រូង', 'Sternum'], 11: ['Rib', 'ឆ្អឹងជំនី', 'Côte'],
    12: ['Liver', 'ថ្លើម', 'Foie'], 13: ['Spleen', 'ស្ពៀន', 'Rate'], 14: ['Stomach', 'ក្រពះ', 'Estomac'],
    15: ['Fluid', 'ទឹក', 'Liquide'], 16: ['Mass', 'ដុំសាច់', 'Masse'], 17: ['Solid lung', 'សួតរឹង', 'Poumon plein'], 18: ['Air outside lung', 'ខ្យល់ក្រៅសួត', 'Air hors du poumon'],
    19: ['Shoulder bone', 'ឆ្អឹងស្មា', 'Os de l\'épaule'], 22: ['Bulla', 'Bulla', 'Bulle'], 23: ['Honeycomb', 'Honeycomb', 'Rayon de miel'],
    24: ['Right main bronchus', 'ទុយោសួតធំស្តាំ', 'Bronche souche droite'], 25: ['Left main bronchus', 'ទុយោសួតធំឆ្វេង', 'Bronche souche gauche'],
    26: ['Right upper lobe', 'ផ្លែលើសួតស្តាំ', 'Lobe supérieur droit'], 27: ['Right middle lobe', 'ផ្លែកណ្ដាលសួតស្តាំ', 'Lobe moyen droit'], 28: ['Right lower lobe', 'ផ្លែក្រោមសួតស្តាំ', 'Lobe inférieur droit'],
    29: ['Left upper lobe', 'ផ្លែលើសួតឆ្វេង', 'Lobe supérieur gauche'], 30: ['Left lower lobe', 'ផ្លែក្រោមសួតឆ្វេង', 'Lobe inférieur gauche'], 31: ['Fissure', 'ស្នាមប្រហោងរវាងផ្លែសួត (fissure)', 'Scissure'], 32: ['Fissure', 'ស្នាមប្រហោងរវាងផ្លែសួត (fissure)', 'Scissure']
  };
  const SOLID_NAME = { pneumonia: ['Consolidation', 'សួតរឹង (consolidation)', 'Condensation'], collapse: ['Collapsed lobe', 'ផ្នែកសួតរួមតូច', 'Lobe collapsé'] };
  const LABEL_TAGS = [26, 27, 28, 29, 30, 31, 32, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 18, 22, 23, 24, 25];

  /* ---------- the nine cases ---------- */
  const SCENS = ['normal', 'pneumonia', 'effusion', 'pneumothorax', 'mass', 'copd', 'fibrosis', 'collapse', 'bronchiectasis'];
  const CASES = {
    normal: {
      name: ['Normal chest', 'ទ្រូងធម្មតា', 'Thorax normal'], go: { plane: 'ax', lvl: 0.0, win: 'lung' },
      see: [
        ['Both lungs are dark (air) with fine white lines: the blood vessels and the airways.', 'សួតទាំងពីរខ្មៅ (ខ្យល់) មានបន្ទាត់សស្តើងៗ៖ សរសៃឈាម និងទុយោខ្យល់។', 'Les deux poumons sont noirs (air) avec de fines lignes blanches : les vaisseaux et les bronches.'],
        ['The heart, the aorta and the windpipe sit in the middle (the mediastinum).', 'បេះដូង អាអូតា និងបំពង់ខ្យល់ ស្ថិតនៅកណ្ដាល (mediastinum)។', 'Le cœur, l\'aorte et la trachée sont au milieu (le médiastin).'],
        ['The lung reaches the chest wall everywhere, with no fluid and no air outside the lung.', 'សួតប៉ះជញ្ជាំងទ្រូងគ្រប់កន្លែង គ្មានទឹក ឬខ្យល់នៅក្រៅសួតទេ។', 'Le poumon touche la paroi partout, sans liquide ni air en dehors du poumon.']
      ],
      means: ['This is the pattern to learn first. A normal CT shows lung vessels that get thinner toward the edge, thin-walled airways and no lumps. Every abnormal case is judged against it.', 'នេះជាគំរូដែលត្រូវរៀនមុនគេ។ CT ធម្មតាបង្ហាញសរសៃឈាមសួតដែលស្តើងទៅតាមគែម ទុយោខ្យល់ជញ្ជាំងស្តើង និងគ្មានដុំ។ ករណីមិនធម្មតាទាំងអស់ត្រូវប្រៀបធៀបជាមួយវា។', 'C\'est l\'aspect à apprendre en premier. Un scanner normal montre des vaisseaux qui s\'affinent vers la périphérie, des bronches à paroi fine et aucune masse. Tout cas anormal est jugé par rapport à lui.']
    },
    pneumonia: {
      name: ['Pneumonia (right lower lobe)', 'រលាកសួត (ផ្នែកក្រោមស្តាំ)', 'Pneumonie (lobe inférieur droit)'], go: { plane: 'ax', lvl: -0.2, win: 'lung' },
      see: [
        ['A grey-white solid-looking area fills the right lower lobe. It looks like soft tissue instead of dark like air.', 'តំបន់ប្រផេះស រឹងដូចជាលិកា ពេញផ្នែកក្រោមនៃសួតស្តាំ។ វាមើលទៅដូចជាលិកាទន់ មិនខ្មៅដូចខ្យល់ទេ។', 'Une zone gris-blanc d\'aspect plein remplit le lobe inférieur droit. Elle ressemble à un tissu mou au lieu d\'être noire comme l\'air.'],
        ['Dark branching tubes run through it: these are airways still filled with air (air bronchograms).', 'មានបំពង់មែកខ្មៅឆ្លងកាត់វា៖ ទាំងនេះជាទុយោខ្យល់ដែលនៅមានខ្យល់ (air bronchograms)។', 'Des tubes noirs ramifiés la traversent : ce sont des bronches encore pleines d\'air (bronchogrammes aériens).'],
        ['A hazy grey rim (ground-glass) can surround the solid area. The lobe is not smaller.', 'ស្រទាប់ប្រផេះស្រអាប់ (ground-glass) អាចនៅជុំវិញតំបន់រឹង។ ផ្នែកសួតមិនតូចទេ។', 'Un liseré gris flou (verre dépoli) peut entourer la zone pleine. Le lobe n\'est pas plus petit.']
      ],
      means: ['Air sacs filled with pus and fluid look solid on CT. Air bronchograms with no loss of volume point to pneumonia. If the area is shrunken, think of a blocked bronchus (see Collapse).', 'ថង់ខ្យល់ពេញដោយខ្ទុះ និងទឹក មើលទៅរឹងលើ CT។ Air bronchograms ដោយមិនបាត់មាឌ បង្ហាញពីរលាកសួត។ បើតំបន់នោះរួមតូច គិតដល់ទុយោសួតស្ទះ (មើលសួតរួមតូច)។', 'Les alvéoles remplies de pus et de liquide paraissent pleines au scanner. Des bronchogrammes aériens sans perte de volume orientent vers une pneumonie. Si la zone est rétractée, pensez à une bronche bouchée (voir Atélectasie).']
    },
    effusion: {
      name: ['Right pleural effusion', 'ទឹកក្នុងស្រទាប់ស្រោមសួតខាងស្តាំ', 'Épanchement pleural droit'], go: { plane: 'ax', lvl: -0.2, win: 'soft' },
      see: [
        ['A smooth grey crescent of fluid lies against the back of the right chest. The patient lies on the back, so the fluid sinks to the back.', 'ឆ្នូតទឹកប្រផេះរលោង នៅជាប់ខាងក្រោយទ្រូងស្តាំ។ អ្នកជំងឺដេកផ្ងារ ដូច្នេះទឹកធ្លាក់ទៅខាងក្រោយ។', 'Un croissant gris et lisse de liquide longe l\'arrière du thorax droit. Le patient est allongé sur le dos, donc le liquide descend vers l\'arrière.'],
        ['The fluid is one even grey (about water) and its upper edge curves up toward the chest wall.', 'ទឹកមានពណ៌ប្រផេះស្មើគ្នា (ប្រហែលទឹក) ហើយគែមខាងលើកោងឡើងទៅរកជញ្ជាំងទ្រូង។', 'Le liquide est d\'un gris uniforme (proche de l\'eau) et son bord supérieur remonte vers la paroi.'],
        ['The lung floats in front of the fluid and may be squashed and denser at its lower edge.', 'សួតអណ្ដែតនៅខាងមុខទឹក ហើយអាចត្រូវបានសង្កត់ និងក្រាស់ជាងនៅគែមក្រោម។', 'Le poumon flotte devant le liquide et peut être comprimé et plus dense à son bord inférieur.']
      ],
      means: ['Fluid in the pleural space. The CT shows how much there is and whether it has walls, pockets or a thick pleura. A sample (a tap) tells if it is clear fluid, pus or blood.', 'ទឹកក្នុងចន្លោះស្រទាប់ស្រោមសួត។ CT បង្ហាញថាមានប៉ុន្មាន ហើយតើមានជញ្ជាំង ហោប៉ៅ ឬស្រទាប់ក្រាស់ឬទេ។ ការយកទឹកទៅពិនិត្យ (ចាក់បូម) ប្រាប់ថាទឹកថ្លា ខ្ទុះ ឬឈាម។', 'Du liquide dans l\'espace pleural. Le scanner montre la quantité, et s\'il y a des cloisons, des loges ou une plèvre épaissie. Un prélèvement (ponction) dit s\'il est clair, purulent ou sanglant.']
    },
    pneumothorax: {
      name: ['Right pneumothorax', 'Pneumothorax ខាងស្តាំ', 'Pneumothorax droit'], go: { plane: 'ax', lvl: 0.12, win: 'lung' },
      see: [
        ['A black area with no lung markings lies at the front, next to the chest wall on the right. Air rises to the front when lying on the back.', 'តំបន់ខ្មៅគ្មានស្នាមសរសៃសួត នៅខាងមុខ ជាប់ជញ្ជាំងទ្រូងខាងស្តាំ។ ខ្យល់ឡើងទៅខាងមុខនៅពេលដេកផ្ងារ។', 'Une zone noire sans trame pulmonaire est à l\'avant, contre la paroi à droite. L\'air monte vers l\'avant quand on est allongé sur le dos.'],
        ['The right lung is smaller and has fallen back toward the spine, with its vessels crowded together.', 'សួតស្តាំតូចជាង ហើយធ្លាក់ទៅក្រោយរកឆ្អឹងខ្នង សរសៃឈាមវាជិតគ្នា។', 'Le poumon droit est plus petit et tombé vers la colonne, ses vaisseaux serrés.'],
        ['A thin white line (the lung surface) separates the black air from the lung.', 'បន្ទាត់សស្តើង (ផ្ទៃសួត) ញែកខ្យល់ខ្មៅចេញពីសួត។', 'Une fine ligne blanche (la surface du poumon) sépare l\'air noir du poumon.']
      ],
      means: ['Air in the pleural space. Even a small pneumothorax is clear on CT. Black with no vessels at all is air outside the lung, unlike emphysema where thin lung walls and vessel remnants are still seen.', 'ខ្យល់ក្នុងចន្លោះស្រទាប់ស្រោមសួត។ ទោះ pneumothorax តូចក៏ច្បាស់លើ CT។ ខ្មៅគ្មានសរសៃឈាមសោះ គឺខ្យល់ក្រៅសួត មិនដូច emphysema ដែលនៅឃើញជញ្ជាំងសួតស្តើង និងសំណល់សរសៃឈាម។', 'De l\'air dans l\'espace pleural. Même un petit pneumothorax est net au scanner. Du noir sans aucun vaisseau est de l\'air hors du poumon, contrairement à l\'emphysème où l\'on voit encore de fines parois et des restes de vaisseaux.']
    },
    mass: {
      name: ['Lung mass (right upper lobe)', 'ដុំសាច់ក្នុងសួត (ផ្នែកលើស្តាំ)', 'Masse pulmonaire (lobe supérieur droit)'], go: { plane: 'ax', lvl: 0.5, win: 'lung' },
      see: [
        ['A round solid lump sits in the right upper lobe, grey-white against the dark lung.', 'ដុំរឹងមូលមួយ នៅផ្នែកលើនៃសួតស្តាំ ប្រផេះស លើផ្ទៃសួតខ្មៅ។', 'Une masse ronde et pleine siège dans le lobe supérieur droit, gris-blanc sur le poumon noir.'],
        ['Its edge is uneven with fine spikes (spiculated). The centre can be darker (dead tissue).', 'គែមរបស់វាមិនស្មើ មានបន្លាតូចៗ (spiculated)។ កណ្ដាលអាចខ្មៅជាង (ជាលិកាងាប់)។', 'Son bord est irrégulier avec de fines spicules. Le centre peut être plus sombre (tissu nécrosé).'],
        ['The rest of the lung looks normal.', 'សួតផ្នែកដែលនៅសល់មើលទៅធម្មតា។', 'Le reste du poumon paraît normal.']
      ],
      means: ['A spiculated lump raises the suspicion of lung cancer, but an infection or a scar can look similar. A tissue sample (bronchoscopy or needle biopsy) is needed, and the lymph nodes must be checked.', 'ដុំមានបន្លាធ្វើឲ្យសង្ស័យមហារីកសួត ប៉ុន្តែការឆ្លងមេរោគ ឬស្នាមក៏អាចមើលទៅដូចគ្នា។ ត្រូវការយកជាលិកាទៅពិនិត្យ (កែវឆ្លុះទុយោសួត ឬម្ជុល) ហើយត្រូវពិនិត្យកូនកណ្ដុរ។', 'Une masse spiculée fait suspecter un cancer du poumon, mais une infection ou une cicatrice peut ressembler. Un prélèvement (bronchoscopie ou biopsie à l\'aiguille) est nécessaire, avec bilan des ganglions.']
    },
    copd: {
      name: ['COPD with emphysema', 'COPD មាន emphysema', 'BPCO avec emphysème'], go: { plane: 'ax', lvl: 0.5, win: 'lung' },
      see: [
        ['Many small black holes with no visible walls are scattered in both lungs, mostly in the upper parts (centrilobular emphysema).', 'រន្ធខ្មៅតូចៗច្រើនគ្មានជញ្ជាំងមើលឃើញ រាយបាយក្នុងសួតទាំងពីរ ភាគច្រើនផ្នែកខាងលើ (centrilobular emphysema)។', 'De nombreux petits trous noirs sans paroi visible sont dispersés dans les deux poumons, surtout en haut (emphysème centrolobulaire).'],
        ['Lung vessels look thin and sparse in those areas.', 'សរសៃឈាមសួតមើលទៅស្តើង និងតិចនៅតំបន់ទាំងនោះ។', 'Les vaisseaux pulmonaires paraissent fins et rares dans ces zones.'],
        ['A large black air space with a very thin wall (a bulla) lies at the right apex.', 'ចន្លោះខ្យល់ខ្មៅធំ ជញ្ជាំងស្តើងណាស់ (bulla) នៅកំពូលសួតស្តាំ។', 'Un grand espace aérien noir à paroi très fine (une bulle) siège au sommet droit.']
      ],
      means: ['Emphysema is destroyed lung tissue. It is one part of COPD, and CT shows how much there is and where. A bulla can mimic a pneumothorax: look for its thin wall and a lung that is not collapsed.', 'Emphysema គឺជាជាលិកាសួតដែលត្រូវបំផ្លាញ។ វាជាផ្នែកមួយនៃ COPD ហើយ CT បង្ហាញថាមានប៉ុន្មាន និងនៅកន្លែងណា។ Bulla អាចធ្វើត្រាប់តាម pneumothorax៖ រកជញ្ជាំងស្តើងរបស់វា និងសួតដែលមិនរួមតូច។', 'L\'emphysème est du tissu pulmonaire détruit. C\'est une part de la BPCO, et le scanner montre son étendue et sa place. Une bulle peut imiter un pneumothorax : cherchez sa fine paroi et un poumon non collabé.']
    },
    fibrosis: {
      name: ['Lung fibrosis (honeycomb)', 'សួតរឹង fibrosis (honeycomb)', 'Fibrose pulmonaire (rayon de miel)'], go: { plane: 'ax', lvl: -0.25, win: 'lung' },
      see: [
        ['Fine white net-like lines (reticulation) and a honeycomb of small thick-walled cysts lie at the lung edge, mainly at the bases.', 'បន្ទាត់សសរសៃបណ្ដាញស្តើង (reticulation) និង honeycomb នៃថង់តូចជញ្ជាំងក្រាស់ នៅគែមសួត ភាគច្រើននៅផ្នែកក្រោម។', 'De fines lignes blanches en réseau (réticulation) et un rayon de miel de petits kystes à paroi épaisse bordent le poumon, surtout aux bases.'],
        ['Nearby airways look wider than normal (traction bronchiectasis).', 'ទុយោខ្យល់ជិតៗមើលទៅធំជាងធម្មតា (traction bronchiectasis)។', 'Les bronches voisines paraissent plus larges que la normale (bronchectasies de traction).'],
        ['The upper and central lung look more normal.', 'សួតផ្នែកលើ និងកណ្ដាលមើលទៅធម្មតាជាង។', 'Le poumon supérieur et central paraît plus normal.']
      ],
      means: ['Honeycomb at the bases and edges is typical of usual interstitial pneumonia (UIP), as in idiopathic pulmonary fibrosis. A specialist team (clinic, radiology, sometimes biopsy) makes the diagnosis.', 'Honeycomb នៅផ្នែកក្រោម និងគែម ជារឿងធម្មតានៃ usual interstitial pneumonia (UIP) ដូចក្នុង idiopathic pulmonary fibrosis។ ក្រុមអ្នកឯកទេស (គ្លីនិក វិទ្យុសាស្ត្រ ពេលខ្លះយកជាលិកា) ធ្វើរោគវិនិច្ឆ័យ។', 'Le rayon de miel aux bases et en périphérie est typique d\'une pneumopathie interstitielle commune (PIC), comme dans la fibrose pulmonaire idiopathique. Une équipe spécialisée (clinique, radiologie, parfois biopsie) pose le diagnostic.']
    },
    collapse: {
      name: ['Right lower lobe collapse', 'សួតផ្នែកក្រោមស្តាំរួមតូច', 'Atélectasie du lobe inférieur droit'], go: { plane: 'ax', lvl: -0.18, win: 'lung' },
      see: [
        ['A dense triangle of solid tissue lies against the spine on the right: the collapsed right lower lobe.', 'ត្រីកោណជាលិកាក្រាស់មួយ នៅជាប់ឆ្អឹងខ្នងខាងស្តាំ៖ ផ្នែកក្រោមនៃសួតស្តាំដែលរួមតូច។', 'Un triangle dense de tissu plein est contre la colonne à droite : le lobe inférieur droit collabé.'],
        ['It is small with a sharp straight front edge (the displaced fissure). The rest of the lung is blacker because it over-inflates.', 'វាតូចមានគែមមុខត្រង់មុតស្រួច (fissure ដែលរើទីតាំង)។ សួតដែលនៅសល់ខ្មៅជាង ព្រោះវាបំប៉ោងលើស។', 'Il est petit, avec un bord antérieur net et rectiligne (la scissure déplacée). Le reste du poumon est plus noir car il se distend.'],
        ['The heart and the middle of the chest may be pulled slightly to the right.', 'បេះដូង និងកណ្ដាលទ្រូងអាចត្រូវបានទាញទៅខាងស្តាំបន្តិច។', 'Le cœur et le médiastin peuvent être tirés légèrement vers la droite.']
      ],
      means: ['Lobar collapse (atelectasis) means volume loss. A blocked bronchus, for example by a tumour or a mucus plug, is a main cause, so bronchoscopy is often done to look and to clear it.', 'ការរួមតូចនៃផ្នែកសួត (atelectasis) មានន័យថាបាត់មាឌ។ ទុយោសួតស្ទះ ឧទាហរណ៍ដោយដុំសាច់ ឬកំណកស្លេស្ម គឺជាមូលហេតុចម្បង ដូច្នេះច្រើនធ្វើកែវឆ្លុះទុយោសួតដើម្បីមើល និងសម្អាត។', 'Le collapsus lobaire (atélectasie) signifie une perte de volume. Une bronche bouchée, par une tumeur ou un bouchon muqueux par exemple, en est une cause majeure : la bronchoscopie sert souvent à regarder et à dégager.']
    },
    bronchiectasis: {
      name: ['Bronchiectasis', 'ទុយោសួតរីកធំ (bronchiectasis)', 'Dilatation des bronches'], go: { plane: 'ax', lvl: -0.2, win: 'lung' },
      see: [
        ['Airways in both lower lobes are wider than the blood vessel next to them (signet-ring sign) and have thick walls.', 'ទុយោខ្យល់ក្នុងផ្នែកក្រោមនៃសួតទាំងពីរធំជាងសរសៃឈាមក្បែរវា (signet-ring sign) ហើយមានជញ្ជាំងក្រាស់។', 'Les bronches des deux lobes inférieurs sont plus larges que le vaisseau voisin (signe de la bague à chaton) et ont des parois épaisses.'],
        ['Some widened airways are filled with grey mucus plugs.', 'ទុយោខ្យល់ដែលរីកខ្លះពេញដោយកំណកស្លេស្មពណ៌ប្រផេះ។', 'Certaines bronches dilatées sont remplies de bouchons muqueux gris.'],
        ['The airways can be followed almost to the lung edge instead of fading out.', 'អាចតាមទុយោខ្យល់បានស្ទើរដល់គែមសួត ជំនួសឲ្យរសាត់បាត់។', 'On peut suivre les bronches presque jusqu\'à la périphérie au lieu de les voir s\'effacer.']
      ],
      means: ['Permanent widening of the bronchi from repeated infection and inflammation. Causes include past TB, severe pneumonia, cystic fibrosis and immune problems. Treating infections and airway clearance (physiotherapy) are the base of care.', 'ទុយោសួតរីកធំជាអចិន្ត្រៃយ៍ ដោយសារការឆ្លង និងការរលាកម្តងហើយម្តងទៀត។ មូលហេតុរួមមាន TB ពីមុន រលាកសួតធ្ងន់ cystic fibrosis និងបញ្ហាភាពស៊ាំ។ ការព្យាបាលការឆ្លង និងការជម្រះទុយោ (ព្យាបាលដោយចលនា) ជាមូលដ្ឋាននៃការថែទាំ។', 'Élargissement permanent des bronches par infections et inflammation répétées. Causes : tuberculose ancienne, pneumonie sévère, mucoviscidose, déficits immunitaires. Traiter les infections et drainer les bronches (kinésithérapie) est la base de la prise en charge.']
    }
  };

  /* quick places to jump to, with the plane and the level (axial: y, coronal: z, sagittal: x) */
  const PRESETS = {
    ax: [[['Lung tops', 'កំពូលសួត', 'Sommets'], 0.80], [['Aortic arch', 'ធ្នូអាអូតា', 'Crosse aortique'], 0.57], [['Carina', 'Carina', 'Carène'], 0.46], [['Hila', 'គល់សួត', 'Hiles'], 0.27], [['Heart', 'បេះដូង', 'Cœur'], 0.0], [['Lung bases', 'គល់សួតក្រោម', 'Bases'], -0.30], [['Liver', 'ថ្លើម', 'Foie'], -0.60]],
    co: [[['Front (heart)', 'មុខ (បេះដូង)', 'Avant (cœur)'], 0.42], [['Heart and hila', 'បេះដូង និងគល់សួត', 'Cœur et hiles'], 0.12], [['Windpipe', 'បំពង់ខ្យល់', 'Trachée'], -0.20], [['Back (spine)', 'ក្រោយ (ឆ្អឹងខ្នង)', 'Arrière (colonne)'], -0.46]],
    sa: [[['Right lung', 'សួតស្តាំ', 'Poumon droit'], -0.58], [['Right hilum', 'គល់សួតស្តាំ', 'Hile droit'], -0.30], [['Midline', 'ខ្សែកណ្ដាល', 'Ligne médiane'], 0.04], [['Left lung', 'សួតឆ្វេង', 'Poumon gauche'], 0.58]]
  };
  const RANGE = { ax: [0.98, -0.70], co: [0.62, -0.62], sa: [-1.05, 1.05] }; /* slider left end, slider right end */
  const LM = y => y >= 0.80 ? 'lmApex' : y >= 0.62 ? 'lmGreat' : y >= 0.52 ? 'lmArch' : y >= 0.40 ? 'lmCarina' : y >= 0.18 ? 'lmHila' : y >= -0.30 ? 'lmHeart' : y >= -0.52 ? 'lmDome' : 'lmAbd';

  /* ---------- small maths helpers ---------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mix = (a, b, t) => a + (b - a) * t;
  function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash3(ix, iy, iz) { let n = (Math.imul(ix, 73856093) ^ Math.imul(iy, 19349663) ^ Math.imul(iz, 83492791)) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177); n ^= n >>> 16; return (n >>> 0) / 4294967296; }
  function n3(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
    const a = hash3(ix, iy, iz), b = hash3(ix + 1, iy, iz), c = hash3(ix, iy + 1, iz), d = hash3(ix + 1, iy + 1, iz);
    const e = hash3(ix, iy, iz + 1), f = hash3(ix + 1, iy, iz + 1), g = hash3(ix, iy + 1, iz + 1), hh = hash3(ix + 1, iy + 1, iz + 1);
    const x1 = a + (b - a) * u, x2 = c + (d - c) * u, x3 = e + (f - e) * u, x4 = g + (hh - g) * u;
    const y1 = x1 + (x2 - x1) * v, y2 = x3 + (x4 - x3) * v;
    return y1 + (y2 - y1) * w;
  }
  function segD2(px, py, pz, ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1e-9;
    let t = ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = px - (ax + dx * t), qy = py - (ay + dy * t), qz = pz - (az + dz * t);
    return qx * qx + qy * qy + qz * qz;
  }
  function worley(x, y, z) {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z); let f1 = 9, f2 = 9;
    for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx, cy = iy + dy, cz = iz + dz;
      const px = cx + hash3(cx, cy, cz + 11) - x, py = cy + hash3(cx + 7, cy, cz) - y, pz = cz + hash3(cx, cy + 5, cz) - z;
      const d = Math.sqrt(px * px + py * py + pz * pz);
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    return [f1, f2];
  }

  /* ---------- the model of the chest ---------- */
  const LUNG0 = { R: { cx: -0.52, cy: 0.22, cz: -0.03, rx: 0.66, ry: 0.64, rz: 0.64 }, L: { cx: 0.54, cy: 0.18, cz: -0.03, rx: 0.66, ry: 0.66, rz: 0.64 } };
  const LUNG_COPD = { R: Object.assign({}, LUNG0.R, { cy: 0.19, ry: 0.70 }), L: Object.assign({}, LUNG0.L, { cy: 0.15, ry: 0.72 }) };
  const HC = [0.14, 0.02, 0.2], HR = [0.36, 0.34, 0.3]; /* heart centre and radii */
  const HIL = [-0.20, 0.22, -0.20], HIL2 = [-0.20, 0.18, -0.34], PS = 0.7; /* right lung falls back and shrinks (pneumothorax) */
  const MS = [-0.60, 0.50, 0.02], MR = 0.115; /* the mass */
  const BU = [-0.60, 0.66, 0.10], BR = 0.13; /* the bulla */
  const CE = [-0.30, -0.18, -0.40]; /* the collapsed lobe */
  const SC = {
    normal: { vol: 'n' }, pneumonia: { vol: 'n', pna: true }, effusion: { vol: 'n', eff: true }, pneumothorax: { vol: 'n', ptx: true }, mass: { vol: 'n', mass: true },
    copd: { vol: 'n', copd: true, lung: LUNG_COPD }, fibrosis: { vol: 'f', fib: true }, collapse: { vol: 'n', col: true, hx: -0.05 }, bronchiectasis: { vol: 'd' }
  };
  const SC_KEY = { normal: 'normal', pneumonia: 'pneumonia', effusion: 'effusion', pneumothorax: 'pneumothorax', mass: 'mass', copd: 'copd', fibrosis: 'fibrosis', collapse: 'collapse', bronchiectasis: 'bronchiectasis' };

  /* the diaphragm for the X-ray pictures: a dome (apex height a, how fast it falls to the sides, how deep the sulcus is at the back) */
  const effLvl = rho => 0.0 + 0.45 * Math.pow(clamp((rho - 0.12) / 0.85, 0, 1), 1.8); /* top of the fluid when standing: rises toward the chest wall */
  const domeY = (d, x, z) => { const dx = (x - d.cx) / 0.55, zz = z - 0.08; return d.apex - d.a * dx * dx - (zz < 0 ? d.b * zz * zz / 0.42 : 0.25 * zz * zz); };
  function inLung(side, x, y, z, rho, P, hcx) {
    if (rho > CAV) return false;
    if (side === 1 ? x > -0.1 : x < 0.165) return false;
    const q = side === 1 ? P.R : P.L;
    const dx = (x - q.cx) / q.rx, dy = (y - 0.32 * z - q.cy) / q.ry, dz = (z - q.cz) / q.rz;
    if (dx * dx + dy * dy + dz * dz > 1) return false;
    if (q.dome && y < domeY(q.dome, x, z)) return false;
    const ex = (x - hcx) / (HR[0] * 1.06), ey = (y - HC[1]) / (HR[1] * 1.06), ez = (z - HC[2]) / (HR[2] * 1.06);
    return ex * ex + ey * ey + ez * ez >= 1;
  }
  const obl = (x, y, z) => { const a = Math.abs(x) - 0.55; return (y + 0.95 * z - 0.1275 - 0.55 * a * a + 0.03) * 0.7252; }; /* oblique fissure, a gently curved sheet: negative = lower lobe */
  const zf = (x, y) => -0.58 + 0.66 * sstep(0.22, -0.34, y) + 0.12 * Math.pow(clamp((-x - 0.5) / 0.4, 0, 1), 2); /* the top of the fluid */
  function fissure(side, x, y, z) {
    const d = obl(x, y, z), ad = Math.abs(d); let w = 0;
    if (ad < 0.0065) w = 1 - ad / 0.0065;
    if (side === 1 && d > 0.02 && x < -0.2) { const dh = Math.abs(y - 0.14 - 0.03 * z); if (dh < 0.0065) w = Math.max(w, 1 - dh / 0.0065); }
    return w;
  }

  /* vessels and airways in the middle of the chest: [from x,y,z, to x,y,z, radius squared, tag, density] */
  const cap = (a, b, r, tag, hu) => [a[0], a[1], a[2], b[0], b[1], b[2], r * r, tag, hu, r];
  const CAPS = [
    cap([-0.01, 0.20, 0.06], [-0.01, 0.57, 0.06], 0.072, 4, 42), cap([-0.01, 0.58, 0.06], [0.07, 0.60, -0.12], 0.064, 4, 42), cap([0.07, 0.60, -0.12], [0.13, 0.57, -0.32], 0.064, 4, 42),
    cap([0.13, 0.57, -0.33], [0.13, -0.75, -0.33], 0.066, 4, 42),
    cap([-0.03, 0.62, 0.14], [-0.10, 0.98, 0.10], 0.04, 4, 42), cap([0.08, 0.62, 0.02], [0.12, 0.98, 0.0], 0.033, 4, 42), cap([0.11, 0.60, -0.14], [0.17, 0.97, -0.12], 0.034, 4, 42),
    cap([-0.13, 0.12, 0.10], [-0.13, 0.62, 0.10], 0.045, 5, 38), cap([0.13, 0.65, 0.20], [0.14, 0.98, 0.22], 0.04, 5, 38), cap([-0.15, 0.62, 0.17], [-0.16, 0.98, 0.20], 0.04, 5, 38),
    cap([0.10, 0.14, 0.22], [0.10, 0.33, 0.20], 0.068, 6, 40), cap([0.10, 0.30, 0.18], [0.30, 0.26, -0.14], 0.055, 6, 40), cap([0.05, 0.27, -0.04], [-0.30, 0.24, -0.12], 0.055, 6, 40),
    cap([0.03, -0.75, -0.31], [0.03, 0.96, -0.31], 0.034, 8, 36), cap([-0.055, -0.55, -0.375], [-0.055, 0.45, -0.375], 0.022, 0, 38) /* azygos vein */
  ];

  /* ---------- the airway and vessel tree (made once, drawn into a volume) ---------- */
  const VX = 0.012, VOX0 = -1.10, VOY0 = -0.66, VOZ0 = -0.70, NX = 184, NY = 148, NZ = 118;
  let TREE = null;
  const vsub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const vnorm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function makeTree() {
    TREE = [];
    const rnd = rng(20261222), hcx = HC[0];
    const add = (a, b, r, r2, gen) => TREE.push({ a, b, r, r2, gen });
    const inside = e => {
      const rho = Math.sqrt(e[0] * e[0] + e[2] * e[2] * INVB2);
      if (rho > 0.9) return false;
      return inLung(e[0] < 0.03 ? 1 : 2, e[0], e[1], e[2], rho, LUNG0, hcx);
    };
    const rot = (v, k, ang) => { const c = Math.cos(ang), s = Math.sin(ang), d = v[0] * k[0] + v[1] * k[1] + v[2] * k[2], kv = vcross(k, v); return [v[0] * c + kv[0] * s + k[0] * d * (1 - c), v[1] * c + kv[1] * s + k[1] * d * (1 - c), v[2] * c + kv[2] * s + k[2] * d * (1 - c)]; };
    function grow(p, dir, r, gen) {
      if (r < 0.0038 || gen > 12) return;
      let len = 0.2 * Math.pow(r / 0.03, 0.55) * (0.8 + 0.4 * rnd()), q = null;
      for (let t = 0; t < 4; t++) {
        const e = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len];
        if (inside(e)) { q = e; break; }
        len *= 0.55;
      }
      if (!q) return;
      add(p, q, r, r * 0.93, gen);
      const rc = r * 0.79, kids = rnd() < 0.55 && r > 0.006 ? 3 : 2;
      for (let c = 0; c < kids; c++) {
        let k = [rnd() - 0.5, rnd() - 0.5, rnd() - 0.5];
        const dot = k[0] * dir[0] + k[1] * dir[1] + k[2] * dir[2]; k = vnorm([k[0] - dir[0] * dot, k[1] - dir[1] * dot, k[2] - dir[2] * dot]);
        let d2 = rot(dir, k, c === 2 ? 0.9 + 0.5 * rnd() : (0.35 + 0.35 * rnd()) * (c ? 1 : -1));
        const out = vnorm(vsub(q, p[0] < 0.03 ? [-0.2, 0.25, -0.2] : [0.25, 0.25, -0.24]));
        d2 = vnorm([d2[0] + out[0] * 0.5, d2[1] + out[1] * 0.5, d2[2] + out[2] * 0.5]);
        grow(q, d2, c === 2 ? r * 0.6 : rc, gen + 1);
      }
    }
    add([0, 1.02, -0.18], [0, 0.50, -0.22], 0.060, 0.060, 0);
    add([0, 0.50, -0.22], [-0.17, 0.40, -0.21], 0.048, 0.044, 0);
    add([0, 0.50, -0.22], [0.19, 0.37, -0.22], 0.044, 0.041, 0);
    add([0.19, 0.37, -0.22], [0.30, 0.28, -0.24], 0.041, 0.038, 0);
    add([-0.17, 0.40, -0.21], [-0.27, 0.12, -0.22], 0.041, 0.038, 0);
    [[[-0.17, 0.40, -0.21], [-0.45, 0.55, 0.0], 0.030], [[-0.27, 0.12, -0.22], [-0.50, 0.00, 0.30], 0.027], [[-0.27, 0.12, -0.22], [-0.42, -0.30, -0.35], 0.034],
      [[0.19, 0.37, -0.22], [0.50, 0.60, 0.0], 0.030], [[0.30, 0.28, -0.24], [0.52, 0.00, 0.28], 0.026], [[0.30, 0.28, -0.24], [0.45, -0.28, -0.35], 0.033]].forEach(sd => grow(sd[0], vnorm(vsub(sd[1], sd[0])), sd[2], 1));
    /* many small vessels spread through the lung edge, like the fine dots of a real lung CT */
    for (let k = 0, got = 0; got < 1300 && k < 60000; k++) {
      const sd = rnd() < 0.5 ? 1 : 2, px = sd === 1 ? -0.95 + 0.83 * rnd() : 0.17 + 0.78 * rnd(), py = -0.5 + 1.35 * rnd(), pz = -0.55 + 1.1 * rnd(), p = [px, py, pz];
      if (!inside(p)) continue;
      const hil = sd === 1 ? [-0.2, 0.25, -0.2] : [0.25, 0.25, -0.24];
      const d = vnorm([px - hil[0] + (rnd() - 0.5) * 0.6, py - hil[1] + (rnd() - 0.5) * 0.6, pz - hil[2] + (rnd() - 0.5) * 0.6]), len = 0.05 + 0.04 * rnd(), e = [px + d[0] * len, py + d[1] * len, pz + d[2] * len];
      if (!inside(e)) continue;
      TREE.push({ a: p, b: e, r: 0.0046, r2: 0.0042, gen: 9, fill: true }); got++;
    }
    /* the blood vessels a CT slice shows: from each hilum they branch again and again and get thinner toward the lung edge.
       Points are spread through the lung and each is joined to a branch on the way back to the hilum; a branch is as thick as the number of tips it feeds */
    const vr = rng(31415), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    [1, 2].forEach(sd => {
      const hil = sd === 1 ? [-0.2, 0.25, -0.2] : [0.25, 0.25, -0.24], tips = [];
      for (let k = 0; tips.length < 250 && k < 40000; k++) {
        const p = [sd === 1 ? -0.95 + 0.87 * vr() : 0.15 + 0.8 * vr(), -0.45 + 1.3 * vr(), -0.57 + 1.12 * vr()];
        if (inside(p) && !tips.some(q => far(p, q) < 0.07)) tips.push(p);
      }
      tips.sort((a, b) => far(a, hil) - far(b, hil));
      const nodes = [{ p: hil, up: -1, n: 0, path: 0 }];
      tips.forEach(tp => {
        let best = 0, bc = 1e9;
        for (let i = 0; i < nodes.length; i++) { const c = far(nodes[i].p, tp) + 0.35 * nodes[i].path; if (c < bc) { bc = c; best = i; } }
        const a = nodes[best], len = far(a.p, tp), j = () => (vr() - 0.5) * 0.3 * len;
        const mid = [(a.p[0] + tp[0]) / 2 + j(), (a.p[1] + tp[1]) / 2 + j(), (a.p[2] + tp[2]) / 2 + j()];
        nodes.push({ p: mid, up: best, n: 0, path: a.path + far(a.p, mid) });
        nodes.push({ p: tp, up: nodes.length - 1, n: 1, path: a.path + far(a.p, mid) + far(mid, tp) });
      });
      for (let i = nodes.length - 1; i > 0; i--) nodes[nodes[i].up].n += nodes[i].n;
      for (let i = 1; i < nodes.length; i++) { const r = Math.min(0.034, 0.0042 * Math.pow(nodes[i].n, 0.42)); TREE.push({ a: nodes[nodes[i].up].p, b: nodes[i].p, r, r2: r, gen: 9, fill: true, ves: true }); }
    });
  }
  const fibrotic = (y, rho) => sstep(0.12, -0.28, y) * (0.25 + 0.75 * sstep(0.58, 0.9, rho));
  function stamp(arr, cx, cy, cz, rad, v) {
    const ix0 = Math.max(0, Math.floor((cx - rad - VOX0) / VX - 0.5)), ix1 = Math.min(NX - 1, Math.ceil((cx + rad - VOX0) / VX + 0.5));
    const iy0 = Math.max(0, Math.floor((cy - rad - VOY0) / VX - 0.5)), iy1 = Math.min(NY - 1, Math.ceil((cy + rad - VOY0) / VX + 0.5));
    const iz0 = Math.max(0, Math.floor((cz - rad - VOZ0) / VX - 0.5)), iz1 = Math.min(NZ - 1, Math.ceil((cz + rad - VOZ0) / VX + 0.5));
    for (let iz = iz0; iz <= iz1; iz++) for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) {
      const dx = VOX0 + (ix + 0.5) * VX - cx, dy = VOY0 + (iy + 0.5) * VX - cy, dz = VOZ0 + (iz + 0.5) * VX - cz;
      const cov = (rad - Math.sqrt(dx * dx + dy * dy + dz * dz)) / VX + 0.5;
      if (cov > 0) { const val = Math.round(v * (cov > 1 ? 1 : cov)), idx = (iz * NY + iy) * NX + ix; if (val > arr[idx]) arr[idx] = val; }
    }
  }
  const VOLS = {};
  function ensureVol(kind) {
    if (VOLS[kind]) return VOLS[kind];
    if (!TREE) makeTree();
    const VW = new Uint8Array(NX * NY * NZ), LU = new Uint8Array(NX * NY * NZ), rnd = rng(777);
    for (const sg of TREE) {
      let m = 1, plug = false;
      const my = (sg.a[1] + sg.b[1]) / 2;
      if (sg.gen >= 2 && !sg.fill) {
        if (kind === 'd' && my < 0.08 && sg.r > 0.006) { m = 2.4; plug = rnd() < 0.22; }
        else if (kind === 'f') { const mx = (sg.a[0] + sg.b[0]) / 2, mz = (sg.a[2] + sg.b[2]) / 2; if (fibrotic(my, Math.sqrt(mx * mx + mz * mz * INVB2)) > 0.35) m = 1.7; }
      }
      const dx = sg.b[0] - sg.a[0], dy = sg.b[1] - sg.a[1], dz = sg.b[2] - sg.a[2], len = Math.sqrt(dx * dx + dy * dy + dz * dz), n = Math.max(1, Math.ceil(len / 0.005));
      let ref = Math.abs(dy) < 0.8 * len ? [0, 1, 0] : [1, 0, 0];
      let off = vnorm(vcross([dx, dy, dz], ref)); if (sg.gen % 2) off = [-off[0], -off[1], -off[2]];
      for (let i = 0; i <= n; i++) {
        const t = i / n, cx = sg.a[0] + dx * t, cy = sg.a[1] + dy * t, cz = sg.a[2] + dz * t, r = (sg.r + (sg.r2 - sg.r) * t), R = r * m;
        if (sg.ves) { stamp(VW, cx, cy, cz, Math.max(r, 0.0062), r > 0.0072 ? 255 : 150 + 105 * (r / 0.0072)); continue; }
        if (sg.fill) { stamp(VW, cx, cy, cz, 0.0072, 175); continue; }
        stamp(VW, cx, cy, cz, R > 0.0072 ? R : 0.0072, R > 0.0072 ? 255 : 130 + 125 * (R / 0.0072));
        if (R >= 0.008 && !plug) stamp(LU, cx, cy, cz, R * (sg.gen === 0 ? 0.78 : 0.62), 255);
        if (sg.gen >= 1) { const o = R + r * 0.75, ra = r * 0.78; stamp(VW, cx + off[0] * o, cy + off[1] * o, cz + off[2] * o, ra > 0.0072 ? ra : 0.0072, ra > 0.0072 ? 255 : 130 + 125 * (ra / 0.0072)); }
      }
    }
    return (VOLS[kind] = { VW, LU });
  }
  let VWs = 0, LUs = 0;
  function sampleVol(V, x, y, z) {
    const fx = (x - VOX0) / VX - 0.5, fy = (y - VOY0) / VX - 0.5, fz = (z - VOZ0) / VX - 0.5;
    if (fx < 0 || fy < 0 || fz < 0 || fx >= NX - 1 || fy >= NY - 1 || fz >= NZ - 1) { VWs = LUs = 0; return; }
    const ix = fx | 0, iy = fy | 0, iz = fz | 0, tx = fx - ix, ty = fy - iy, tz = fz - iz, i0 = (iz * NY + iy) * NX + ix, sy = NX, sz = NX * NY;
    const a = V.VW, b = V.LU;
    const w000 = (1 - tx) * (1 - ty) * (1 - tz), w100 = tx * (1 - ty) * (1 - tz), w010 = (1 - tx) * ty * (1 - tz), w110 = tx * ty * (1 - tz);
    const w001 = (1 - tx) * (1 - ty) * tz, w101 = tx * (1 - ty) * tz, w011 = (1 - tx) * ty * tz, w111 = tx * ty * tz;
    VWs = (a[i0] * w000 + a[i0 + 1] * w100 + a[i0 + sy] * w010 + a[i0 + sy + 1] * w110 + a[i0 + sz] * w001 + a[i0 + sz + 1] * w101 + a[i0 + sz + sy] * w011 + a[i0 + sz + sy + 1] * w111) / 255;
    LUs = (b[i0] * w000 + b[i0 + 1] * w100 + b[i0 + sy] * w010 + b[i0 + sy + 1] * w110 + b[i0 + sz] * w001 + b[i0 + sz + 1] * w101 + b[i0 + sz + sy] * w011 + b[i0 + sz + sy + 1] * w111) / 255;
  }

  /* ---------- what is at each point of the chest (in CT numbers, Hounsfield units) ---------- */
  let TAG = 0;
  /* vertebra as on an axial cut: kidney-shaped body with spongy bone, discs between, canal with cord and fluid, pedicles and laminae, side and back processes */
  function spineHU(x, y, z) {
    const ph = (0.9525 - y) / 0.105, fr = ph - Math.floor(ph), disc = fr < 0.09 || fr > 0.91;
    const bx = x / 0.105, bz = (z + 0.47) / 0.088, d = bx * bx + bz * bz, cx = x / 0.075, cz = (z + 0.567) / 0.024;
    if (d < 1 && cx * cx + cz * cz > 1) { TAG = 9; if (disc) return d > 0.55 ? 110 : 70; return d > 0.76 ? 560 : 175 + (n3(x * 55, y * 55, z * 55) - 0.5) * 190; }
    const ex = x / 0.060, ez = (z + 0.606) / 0.046, e = ex * ex + ez * ez;
    if (e < 0.22) { TAG = 9; return 40; }
    if (e < 0.58) { TAG = 9; return 6; }
    if (e < 1.3) { TAG = 9; return 430; }
    if (fr > 0.22 && fr < 0.78 && segD2(Math.abs(x), 0, z, 0.062, 0, -0.60, 0.235, 0, -0.668) < 0.00045) { TAG = 9; return 370; }
    if (z < -0.645 && z > -0.80 && Math.abs(x) < 0.03 - 0.1 * (-0.645 - z)) { TAG = 9; return 400; }
    return -9999;
  }
  /* the chest wall: ribs with a hard shell and soft middle, cartilage in front, shoulder blades, and the muscles with the fat between them */
  function wallHU(x, y, z, rho, mus, nz, nb, xr) {
    const th = Math.atan2(x, z * INVB), ath = Math.abs(th), g = nz - 0.5;
    if (!nb && ath > 0.14 && ath < 2.93) {
      const v = y - 0.075 * (1 - Math.cos(th)), k = Math.round((0.78 - v) / 0.135);
      if (k >= 0 && k <= 9) { const dr = (rho - 1.0) / 0.043, dv = (v - (0.78 - 0.135 * k)) / 0.024, q = dr * dr + dv * dv; if (q < 1) { TAG = 11; if (ath < 0.55) return 150 + g * 70; return q > 0.4 ? 640 + g * 90 : 180 + g * 140; } }
    }
    if (xr) { if (rho > mus) { TAG = 21; return -100 + nz * 24; } TAG = 20; return 46 + nz * 13; }
    const blade = !nb && y > -0.05 && y < 0.85;
    if (blade && ath > 1.78 && ath < 2.72 && rho > 1.062 && rho < 1.090 && rho < mus + 0.03) { TAG = 19; return rho > 1.069 && rho < 1.083 ? 200 + g * 120 : 600 + g * 80; }
    const muscle = () => { TAG = 20; return n3(x * 24, y * 8, z * 24) > 0.76 ? -35 + g * 30 : 52 + g * 30 + (n3(x * 46, y * 14, z * 46) - 0.5) * 46; }; /* muscle with thin streaks of fat */
    /* one muscle as a band between two angles round the chest, thickest in its middle */
    const band = (a, b, r0, t) => t > 0 && ath > a && ath < b && rho > r0 && rho < r0 + t * Math.sqrt(Math.sin(Math.PI * (ath - a) / (b - a)));
    if (rho < 1.046) return muscle(); /* between and inside the ribs: the intercostal muscles */
    if (z < -0.55) { const px = (Math.abs(x) - 0.185) / 0.152, pz = (z + 0.662) / 0.084; if (px * px + pz * pz < 1) return muscle(); } /* the long back muscles beside the spine */
    if (blade && (band(1.68, 2.82, 1.047, 0.016) || band(1.75, 2.9, 1.093, 0.05))) return muscle(); /* under and behind the shoulder blade */
    if (band(0.10, 1.18, 1.058, 0.09 * sstep(-0.1, 0.25, y))) return muscle(); /* pectoralis major */
    if (y > 0.4 && band(0.5, 1.1, 1.048, 0.018)) return muscle(); /* pectoralis minor */
    if (band(1.0, 2.0, 1.052, 0.038)) return muscle(); /* serratus anterior */
    if (band(1.7, 2.5, 1.105, 0.042 * sstep(0.95, 0.55, y))) return muscle(); /* latissimus dorsi */
    if (y > 0.28 && (band(2.32, 3.3, 1.108, 0.048) || band(2.5, 3.1, 1.056, 0.034))) return muscle(); /* trapezius and rhomboids */
    TAG = 21; return -105 + nz * 26 + (n3(x * 30, y * 30, z * 30) > 0.72 ? 55 : 0); /* fat with fine strands */
  }
  /* the lung as the CT slice shows it: it fills the chest out to the ribs, and in front and behind it reaches in toward the midline (Gray Fig 3.49) */
  function lungShape(side, x, y, z, rho, P, hcx, film) {
    if (rho > CAV * 0.994) return false;
    if (film && y > 0.45) { const t = Math.min(1, (y - 0.45) / 0.58); if (rho > CAV * Math.sqrt(1 - 0.72 * t * t)) return false; } /* on the X-ray the lung tops are rounded domes */
    const med = side === 1 ? -0.1 + 0.085 * sstep(0.28, 0.46, z) + (y < 0.5 ? 0.055 * sstep(-0.2, -0.36, z) : 0) : 0.165 - (y > 0.14 ? 0.14 * sstep(0.30, 0.48, z) : 0);
    if (side === 1 ? x > med + (n3(y * 7, z * 9, 2.5) - 0.5) * 0.085 : x < med + (n3(y * 7, z * 9, 7.5) - 0.5) * 0.085) return false; /* the middle of the chest has soft, curving borders */
    const q = side === 1 ? P.R : P.L;
    const dx = (x - q.cx) / (q.rx * 1.22), dy = (y - 0.32 * z - q.cy) / q.ry, dz = (z - q.cz) / (q.rz * 1.22);
    if (dx * dx + dy * dy + dz * dz > 1) return false;
    if (q.dome && y < domeY(q.dome, x, z)) return false;
    const ex = (x - hcx) / (HR[0] * 1.04), ey = (y - HC[1]) / (HR[1] * 1.04), ez = (z - HC[2]) / (HR[2] * 1.04);
    return ex * ex + ey * ey + ez * ez >= 1;
  }
  /* inside the heart, measured from its middle (-1..1): right atrium to the patient's right, right ventricle in front, thick-walled left ventricle behind it on the left, left atrium at the back */
  function heartHU(x, y, z, ex, ey, ez, hd, nz) {
    const at = (cx, cy, cz, rx, ry, rz) => { const a = (ex - cx) / rx, b = (ey - cy) / ry, c = (ez - cz) / rz; return a * a + b * b + c * c; };
    const wob = (n3(x * 38, y * 38, z * 38) - 0.5) * 0.5, lv = at(0.36, -0.14, -0.04, 0.33, 0.60, 0.37), wall = 96 + (nz - 0.5) * 24;
    if (lv < 1 + wob) return 176 + (nz - 0.5) * 24;
    if (lv < 2.15) return wall;
    if (at(-0.58, 0.02, 0.0, 0.34, 0.58, 0.44) < 1 || at(-0.04, 0.24, -0.55, 0.40, 0.46, 0.33) < 1 || at(0.0, 0.60, 0.06, 0.22, 0.45, 0.22) < 1) return 182 + (nz - 0.5) * 24;
    const rv = at(-0.04, -0.16, 0.48, 0.50, 0.60, 0.33);
    if (rv < 1 + wob) return 170 + (nz - 0.5) * 24;
    if (rv < 1.4) return wall;
    if (hd > 0.955) return n3(x * 10, y * 10, z * 10) > 0.42 ? 50 : -70; /* the thin bag round the heart, seen only in places */
    if ((hd > 0.78 && n3(x * 9, y * 9, z * 9) > 0.47) || n3(x * 13, y * 13, z * 13) > 0.66) return -82 + (nz - 0.5) * 26;
    return wall;
  }
  function innerHU(x, y, z, rho, S, nz, V) {
    let rim = false;
    if (x > -0.36 && x < 0.40 && z > -0.45) {
      for (let i = 0; i < CAPS.length; i++) {
        const c = CAPS[i], d2 = segD2(x, y, z, c[0], c[1], c[2], c[3], c[4], c[5]);
        if (d2 < c[6] * (S.xr ? 1 : 0.87 + 0.26 * n3(x * 11, y * 11, z * 11))) { TAG = c[7]; if (S.xr) return c[8] + nz * 12; if (c[7] === 8) return d2 < c[6] * 0.08 ? -420 : 40 + (nz - 0.5) * 30; return (c[7] === 4 ? 188 : c[7] === 5 ? 200 : 212) + (nz - 0.5) * 24; } /* the great vessels are bright, as after contrast in Gray Figs 3.49 and 3.89 */
        if (d2 < (c[9] + 0.013) * (c[9] + 0.013)) rim = true;
      }
    }
    const hcx = HC[0] + (S.hx || 0), ex = (x - hcx) / HR[0], ey = (y - HC[1]) / HR[1], ez = (z - HC[2]) / HR[2], hd0 = ex * ex + ey * ey + ez * ez;
    /* a real heart outline, not an egg: the apex reaches forward to the left, the right border bulges back, and the edge is uneven */
    const hd = hd0 < 1.7 ? hd0 * (1 + 0.42 * Math.max(0, ex) * Math.max(0, -ez) + 0.45 * Math.max(0, -ex) * Math.max(0, ez) - 0.30 * Math.max(0, ex) * Math.max(0, ez) - 0.22 * Math.max(0, -ex) * Math.max(0, -ez) - 0.3 * Math.max(0, ex) * Math.max(0, -ey) + (n3(x * 8 + 3, y * 8, z * 8) - 0.5) * 0.36) : hd0;
    if (hd < 1) { TAG = 3; return S.xr ? (hd > 0.82 ? -78 + nz * 25 : 40 + nz * 9) : heartHU(x, y, z, ex, ey, ez, hd, nz); }
    const P = S.lung || LUNG0, side = x < 0.03 ? 1 : 2;
    let inL = false, air = false, bx = x, by = y, bz = z, brho = rho;
    if (S.ptx && side === 1) {
      air = lungShape(1, x, y, z, rho, P, hcx, S.xr);
      bx = HIL[0] + (x - HIL2[0]) / PS; by = HIL[1] + (y - HIL2[1]) / PS; bz = HIL[2] + (z - HIL2[2]) / PS;
      brho = Math.sqrt(bx * bx + bz * bz * INVB2);
      inL = lungShape(1, bx, by, bz, brho, P, hcx, S.xr);
    } else inL = lungShape(side, x, y, z, rho, P, hcx, S.xr);
    if (air && !inL) { TAG = 18; return -1000 + nz * 12; }
    if (!inL) {
      sampleVol(V, x, y, z);
      if (LUs > 0.5) { TAG = y > 0.5 && x > -0.09 && x < 0.09 ? 7 : (x < 0 ? 24 : 25); return -1000; }
      if (VWs > 0.45) { TAG = y > 0.5 && x > -0.09 && x < 0.09 ? 7 : 0; return 34 + nz * 10; }
      if (rim && !S.xr) return -80 + (nz - 0.5) * 30;
      if (S.xr && (side === 1 ? x <= -0.1 : x >= 0.165) && y < 0.1) { /* under the dome of the diaphragm: liver on the right; stomach (with its gas bubble) and spleen on the left */
        const dq = (side === 1 ? P.R : P.L).dome;
        if (dq && y < domeY(dq, x, z)) {
          if (side === 2) { const gq = (x - 0.52) / 0.17, gr = (y - domeY(dq, 0.52, 0.1) + 0.075) / 0.07, gs = (z - 0.1) / 0.22; if (gq * gq + gr * gr + gs * gs < 1) { TAG = 14; return -900; } }
          TAG = side === 1 ? 12 : 13; return side === 1 ? 58 : 46;
        }
      }
      if (y < -0.20) {
        let q = (x + 0.45) / 0.62, r = (y + 0.50) / 0.30, s = (z - 0.05) / 0.55;
        if (q * q + r * r + s * s < 1 && x < 0.17) { TAG = 12; return 58 + nz * 10; }
        q = (x - 0.62) / 0.17; r = (y + 0.50) / 0.20; s = (z + 0.30) / 0.20;
        if (q * q + r * r + s * s < 1) { TAG = 13; return 48 + nz * 10; }
        q = (x - 0.38) / 0.25; r = (y + 0.60) / 0.20; s = (z - 0.22) / 0.20;
        if (q * q + r * r + s * s < 1) { TAG = 14; return 26 + nz * 12; }
      }
      if (y < -0.36) return 22 + nz * 15;
      if (S.xr) return (Math.abs(x - 0.03) < 0.2 ? -85 : 38) + nz * 25;
      if (rho > 0.74 && Math.abs(x - 0.03) > 0.34) return 44 + (nz - 0.5) * 30;
      return (n3(x * 21, y * 21, z * 21) > 0.67 ? 22 : -90) + (nz - 0.5) * 34; /* mediastinal fat with small nodes and strands */
    }
    /* inside a lung: the tag is the lobe (26 right upper, 27 right middle, 28 right lower, 29 left upper, 30 left lower), as Gray's Fig 3.49 names them */
    { const od = obl(x, y, z); TAG = side === 1 ? (od < 0 ? 28 : (y < 0.14 + 0.03 * z ? 27 : 26)) : (od < 0 ? 30 : 29); }
    if (S.eff && side === 1) { const f = zf(x, y); if (z < f) { TAG = 15; return 8 + nz * 7; } }
    if (S.effU && side === 1 && y < effLvl(rho)) { TAG = 15; return 8 + nz * 7; } /* standing up the fluid sits at the bottom and climbs the chest wall (meniscus) */
    let hu = -850 - 38 * clamp(bz / 0.55, -1, 1) + (nz - 0.5) * 90;
    if (S.ptx && side === 1) hu += S.xr ? 330 : 190;
    sampleVol(V, bx, by, bz);
    let vw = VWs; const lu = LUs;
    if (S.copd) vw *= 0.7;
    hu = mix(hu, 36, vw > 1 ? 1 : vw);
    const fw = fissure(side, bx, by, bz); if (fw > 0) { hu = mix(hu, -640, fw); if (fw > 0.4 && TAG >= 26 && TAG <= 30) TAG = 31; }
    if (S.eff && side === 1) { const q = z - zf(x, y); if (q < 0.09) hu = mix(hu, 24, 0.85 * (1 - q / 0.09)); }
    if (S.pna && side === 1) {
      const xo = S.xr ? 0.2 : 0, d = obl(x, y, z), top = 0.10 + xo * 0.6 + 0.14 * n3(x * 3, y * 3, z * 3); /* on the X-ray picture the whole lower zone is hazy, not only the back */
      const w = sstep(0.004, -0.012, d) * (1 - sstep(top, top + 0.07, y)) * (1 - sstep(0.02 + xo + 0.10 * n3(x * 4 + 2, y * 4, z * 4), 0.17 + xo + 0.10 * n3(x * 4 + 2, y * 4, z * 4), z));
      const gg = (d < 0.01 ? 1 : 0) * sstep(top + 0.22, top + 0.05, y) * (1 - w) * sstep(0.40, 0.55, n3(x * 7, y * 7, z * 7));
      if (w > 0.01) { hu = mix(hu, 40 + (nz - 0.5) * 30, w); if (w > 0.5) TAG = 17; }
      if (gg > 0) hu = mix(hu, -520, gg * 0.9);
    }
    if (S.mass && side === 1) {
      const mk = S.xr ? 1.25 : 1, dx = x - MS[0], dy = y - MS[1], dz = z - MS[2], dd = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dd < 0.2 * mk && dd > 1e-6) {
        const ix = dx / dd, iy = dy / dd, iz = dz / dd, sp = Math.max(0, n3(ix * 6 + 9, iy * 6 + 3, iz * 6 + 1) - 0.52);
        const re = MR * mk * (0.9 + 0.35 * n3(ix * 2.5 + 3, iy * 2.5 + 1, iz * 2.5 + 7) + 1.9 * sp), w = sstep(re * 1.06, re * 0.94, dd);
        if (w > 0) { hu = mix(hu, 42 + (nz - 0.5) * 26, w); if (dd < 0.45 * MR * mk) hu = mix(hu, 14, w * 0.9); if (w > 0.5) TAG = 16; }
      }
    }
    if (S.copd) {
      const U = sstep(-0.3, 0.7, y), e = 0.6 * n3(x * 15, y * 15, z * 15) + 0.4 * n3(x * 33 + 5, y * 33, z * 33);
      if (e > 0.66 - 0.17 * U) hu = -968 + (nz - 0.5) * 20; else hu -= 28;
      const bd = Math.sqrt((x - BU[0]) * (x - BU[0]) + (y - BU[1]) * (y - BU[1]) + (z - BU[2]) * (z - BU[2]));
      if (side === 1 && bd < BR + 0.012) { if (bd < BR - 0.007) { hu = -992 + nz * 8; TAG = 22; } else hu = -250; }
    }
    if (S.fib) {
      const wf = fibrotic(y, rho);
      if (wf > 0.3) {
        if (wf > 0.62) {
          const wl = worley(x * 22, y * 22, z * 22);
          if (wl[1] - wl[0] < 0.2) hu = -250 + (nz - 0.5) * 80; else hu = -945 + (nz - 0.5) * 25;
          TAG = 23;
        } else {
          const r = n3(x * 30, y * 30, z * 30), ridge = 1 - Math.abs(2 * r - 1);
          hu = ridge > 0.8 - 0.1 * wf ? -380 + (nz - 0.5) * 60 : hu * 0.86 - 60;
        }
      }
    }
    if (S.col && side === 1) {
      const ex2 = (x - CE[0]) / 0.19, ey2 = (y - CE[1]) / 0.32, ez2 = (z - CE[2]) / 0.155, dd = Math.sqrt(ex2 * ex2 + ey2 * ey2 + ez2 * ez2), w = sstep(1.05, 0.9, dd);
      if (w > 0) { hu = mix(hu, 46 + (nz - 0.5) * 24, w); if (w > 0.5) TAG = 17; }
    }
    if (lu > 0) hu = mix(hu, -1000, lu > 1 ? 1 : lu);
    return hu;
  }
  /* the scanner table: a shallow curved cradle under the patient's back (top surface z at a given x); it touches the back in the middle like a real couch */
  const tableZ = x => 2.254 - Math.sqrt(9 - x * x);
  function huAt(x, y, z, S, nz, V) {
    TAG = 0;
    const rho = Math.sqrt(x * x + z * z * INVB2);
    let out = 1.2;
    if (!S.xr && rho > 1.1) { /* a real outline: fuller over the breast muscles, a groove down the middle of the back */
      const ath = Math.abs(Math.atan2(x, z * INVB)), p = (ath - 0.62) / 0.34, q = (Math.PI - ath) / 0.13;
      out += 0.05 * Math.exp(-p * p) * sstep(-0.35, 0.0, y) * sstep(0.75, 0.45, y) - 0.035 * Math.exp(-q * q);
    }
    if (rho > out) {
      if (!S.nb && !S.xr && x > -0.95 && x < 0.95 && z < -0.5) { const zt = tableZ(x); if (z <= zt && z > zt - 0.012) return -60 + nz * 20; if (z <= zt - 0.068 && z > zt - 0.080) return -250; if (z <= zt && z > zt - 0.068) return -930; }
      return -1000;
    }
    if (!S.nb && z < -0.36 && x > -0.32 && x < 0.32) { const hs = spineHU(x, y, z); if (hs > -900) return hs + nz * 24; }
    if (!S.nb && z > 0.53 && z < 0.65 && y > 0.1 && y < 0.84) { const hw = y > 0.7 ? 0.12 : 0.07, p = x / hw, q = (z - 0.59) / 0.052, e = p * p + q * q; if (e < 1) { TAG = 10; return e > 0.5 ? 540 + nz * 60 : 190 + nz * 110; } }
    if (!S.nb && y > 0.78 && y < 0.97) {
      const d2 = segD2(Math.abs(x), y, z, 0.04, 0.86, 0.52, 0.95, 0.90, 0.12);
      if (d2 < 0.0009) { TAG = 19; return (d2 > 0.0004 ? 590 : 210) + nz * 60; }
    }
    if (rho > out - 0.013) { TAG = 21; return 36 + (nz - 0.5) * 30; } /* skin */
    let mus = 1.06; if (z < 0) mus += 0.075 * clamp(-z / 0.45, 0, 1) * (x < 0.55 && x > -0.55 ? 1 : 0.35);
    if (rho > CAV) return wallHU(x, y, z, rho, mus, nz, S.nb, S.xr);
    return innerHU(x, y, z, rho, S, nz, V);
  }
  /* ---------- 3D shapes ---------- */
  const RIB_Y = Array.from({ length: 10 }, (_, k) => 0.78 - 0.135 * k);
  const MESHES = {};
  function meshFor(side, S, nu0, nv0) {
    const nu = nu0 || 28, nv = nv0 || 18; /* a finer grid can be asked for (the shaded 3D chest uses 72 x 54) */
    const key = side + (S.lung ? 'c' : '') + (S.ptx && side === 1 ? 'p' : '') + (S.hx ? 'h' : '') + (S.xk || '') + (nu0 ? '_' + nu + 'x' + nv : '');
    if (MESHES[key]) return MESHES[key];
    const P = S.lung || LUNG0, q = side === 1 ? P.R : P.L, verts = [], hcx = HC[0] + (S.hx || 0);
    for (let j = 0; j <= nv; j++) {
      const v = Math.PI * j / nv, cv = Math.cos(v), sv = Math.sin(v);
      for (let i = 0; i < nu; i++) {
        const u = TAU * i / nu;
        const tp = cv > 0 ? 1 - 0.3 * cv * cv : 1 + 0.08 * cv * cv; /* narrower at the top (apex), a little wider at the base */
        let px = q.cx + q.rx * sv * Math.cos(u) * tp, pz = q.cz + q.rz * sv * Math.sin(u) * tp;
        const yy = q.cy + q.ry * cv, rr = Math.sqrt(px * px + pz * pz * INVB2);
        if (rr > CAV * 0.985) { const k = CAV * 0.985 / rr; px *= k; pz *= k; }
        px = side === 1 ? Math.min(px, -0.105) : Math.max(px, 0.17);
        let py = yy + 0.32 * pz;
        if (q.dome) py = Math.max(py, domeY(q.dome, px, pz));
        const ex = (px - hcx) / (HR[0] * 1.06), ey = (py - HC[1]) / (HR[1] * 1.06), ez = (pz - HC[2]) / (HR[2] * 1.06), dd = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (dd < 1 && dd > 1e-6) { px = hcx + ex / dd * HR[0] * 1.06; py = HC[1] + ey / dd * HR[1] * 1.06; pz = HC[2] + ez / dd * HR[2] * 1.06; }
        if (S.ptx && side === 1) { px = HIL2[0] + PS * (px - HIL[0]); py = HIL2[1] + PS * (py - HIL[1]); pz = HIL2[2] + PS * (pz - HIL[2]); }
        verts.push([px, py, pz]);
      }
    }
    return (MESHES[key] = { nu, nv, verts });
  }
  let HEART = null;
  function heartMesh() {
    if (HEART) return HEART;
    const nu = 24, nv = 14, verts = [];
    for (let j = 0; j <= nv; j++) { const v = Math.PI * j / nv; for (let i = 0; i < nu; i++) { const u = TAU * i / nu; verts.push([HC[0] + HR[0] * Math.sin(v) * Math.cos(u), HC[1] + HR[1] * Math.cos(v), HC[2] + HR[2] * Math.sin(v) * Math.sin(u)]); } }
    return (HEART = { nu, nv, verts });
  }
  /* colour of a patch of lung in the 3D view (the case you chose) */
  function patch3(scen, side, px, py, pz) {
    if (scen === 'pneumonia' && side === 1 && obl(px, py, pz) < 0 && py < 0.16) return [150, 58, 64];
    if (scen === 'effusion' && side === 1 && pz < zf(px, py)) return [96, 150, 214];
    if (scen === 'collapse' && side === 1) { const e = Math.sqrt(((px - CE[0]) / 0.21) ** 2 + ((py - CE[1]) / 0.34) ** 2 + ((pz - CE[2]) / 0.17) ** 2); if (e < 1.15) return [110, 122, 156]; }
    if (scen === 'mass' && side === 1 && Math.hypot(px - MS[0], py - MS[1], pz - MS[2]) < 0.3) return [110, 36, 60];
    if (scen === 'copd') { if (side === 1 && Math.hypot(px - BU[0], py - BU[1], pz - BU[2]) < 0.26) return [190, 230, 250]; if (py > 0.25) return [150, 200, 230]; }
    if (scen === 'fibrosis' && py < -0.05) return [160, 146, 118];
    if (scen === 'bronchiectasis' && py < 0.06) return [182, 150, 214];
    if (scen === 'pneumothorax' && side === 1) return [236, 190, 196];
    return null;
  }


  /* the X-ray pictures use the same chest, with taller lungs that a dome-shaped diaphragm cuts off, and the patient standing up */
  const XDOME = { normal: [-0.10, -0.17, 0.30, 0.22], copd: [-0.30, -0.36, 0.14, 0.12], fibrosis: [-0.01, -0.08, 0.30, 0.22], collapse: [0.04, -0.17, 0.30, 0.22] };
  function xLung(k) {
    const d = XDOME[k] || XDOME.normal, big = k === 'copd';
    const R = Object.assign({}, LUNG0.R, big ? { cy: 0.04, ry: 0.85 } : { cy: 0.10, ry: 0.76 }), Lq = Object.assign({}, LUNG0.L, big ? { cy: 0.02, ry: 0.87 } : { cy: 0.08, ry: 0.78 });
    R.dome = { cx: -0.52, apex: d[0], a: d[2], b: d[3] }; Lq.dome = { cx: 0.55, apex: d[1], a: d[2], b: d[3] };
    return { R, L: Lq };
  }
  const XSC = {};
  function xScene(k) {
    if (XSC[k]) return XSC[k];
    const s = Object.assign({}, SC[k], { xr: true, nb: true, xk: k, lung: xLung(k) });
    if (k === 'effusion') { s.eff = false; s.effU = true; }
    return (XSC[k] = s);
  }
  /* the chest model, shared with the X-ray engine (xray.js) */
  let EMPTY = null;
  window.CHESTMODEL = {
    A, BD, SCENS, huAt, ensureVol, xScene, meshFor, heartMesh, patch3, domeY, effLvl, CE, MS, MR, BU, BR, HC, HR, CAPS,
    SC, obl, HIL, HIL2, PS, CAV, tableZ, LUNG0,
    emptyVol: () => EMPTY || (EMPTY = { VW: new Uint8Array(NX * NY * NZ), LU: new Uint8Array(NX * NY * NZ) }),
    getTree: () => { if (!TREE) makeTree(); return TREE; },
    grid: { VX, VOX0, VOY0, VOZ0, NX, NY, NZ }
  };

  /* ---------- the page ---------- */
  const GEO = {
    ax: { W: 312, H: 220, u0: -1.28, u1: 1.28, v0: 0.90, v1: -0.90 },
    co: { W: 312, H: 217, u0: -1.28, u1: 1.28, v0: 1.08, v1: -0.70 },
    sa: { W: 220, H: 217, u0: 0.90, u1: -0.90, v0: 1.08, v1: -0.70 }
  };
  const WINDOWS = { lung: [-600, 1500], soft: [40, 400], bone: [450, 1800] };
  const LABEL = { name: 'Dr. KHOEURN Davin', role: 'Pulmonologist', app: 'Dr.Share Chest Atlas', what: 'Chest CT' };

  views.chestct = main => {
    const state = { scen: 'normal', plane: 'ax', lvl: { ax: 0.0, co: 0.12, sa: -0.58 }, win: 'lung', labels: false, quiz: false, target: null, picked: null, right: 0, total: 0, cut: false, org: false, see: false, nob: false };
    const cam = { yaw: 0.45, pitch: 0.32, ty: null, tp: null };
    let auto = false, drag = null, alive = true, raf = 0, last3 = 0, viewName = '', dirty = 2, fullTimer = 0, texVer = 0, lastSig = '', bgAt = 0, bgCol = [0.93, 0.95, 0.98];
    const wrap = a => a - TAU * Math.round(a / TAU);
    const S = () => SC[state.scen];

    const mkCanvas = () => h('canvas', { class: 'lus-3d', tabindex: 0, role: 'img', 'aria-label': 'Interactive 3D chest with a cutting plane. Use the slider below to move the plane.' });
    let c3 = mkCanvas();
    /* the shaded WebGL chest (chest3d.js); where WebGL is missing the older flat drawing below is used */
    let g3 = null;
    try { g3 = window.Chest3D ? window.Chest3D.create(c3) : null; } catch (err) { g3 = null; }
    if (!g3) c3 = mkCanvas();
    const cs = h('canvas', { class: 'cts-slice', role: 'img', 'aria-label': 'Simulated CT slice' });
    const small = document.createElement('canvas'), sctx = small.getContext('2d');
    const ctx3 = g3 ? null : c3.getContext('2d'), ctxS = cs.getContext('2d');
    /* names that can be shown on the 3D chest: [picture tag, a point on that part] */
    const ANCH = [[26, [-0.62, 0.64, 0.40]], [27, [-0.60, 0.06, 0.40]], [28, [-0.70, -0.20, -0.20]], [29, [0.62, 0.64, 0.40]], [30, [0.68, -0.20, -0.20]], [3, [0.12, 0.02, 0.52]], [4, [0.05, 0.68, -0.05]],
      [5, [-0.13, 0.45, 0.10]], [6, [0.10, 0.32, 0.22]], [7, [0, 0.88, -0.20]], [10, [0, 0.45, 0.66]], [9, [0, 0.20, -0.80]], [11, [-0.97, 0.468, 0.15]], [12, [-0.50, -0.55, 0.45]], [14, [0.38, -0.60, 0.42]]];
    const labEls = g3 ? ANCH.map(a => h('span', { class: 'cts-lab', style: 'display:none', 'aria-hidden': 'true' }, L(LBL[a[0]]))) : [];
    const stage = h('div', { class: 'cts-stage' }, c3, labEls);
    const caseBar = h('div', { class: 'lus-bar' }), viewLabel = h('span', { class: 'muted small' });
    const planeBar = h('div', { class: 'lus-bar' }), presetBar = h('div', { class: 'lus-bar' });
    const winBar = h('div', { class: 'lus-bar' }), infoBox = h('div', { class: 'lus-find' });
    const levelLine = h('h3', { style: 'margin:0' }), lmLine = h('p', { class: 'muted small', style: 'margin:2px 0 6px' });
    const range = h('input', { type: 'range', class: 'cts-range', min: '0', max: '1000', step: '1', value: '500', 'aria-label': 'Slide the cutting plane', oninput: e => { state.lvl[state.plane] = posToLvl(state.plane, +e.target.value / 1000); updateLevelText(); mark(true); } });
    const lvlToPos = (pl, v) => (v - RANGE[pl][0]) / (RANGE[pl][1] - RANGE[pl][0]);
    const posToLvl = (pl, p) => RANGE[pl][0] + p * (RANGE[pl][1] - RANGE[pl][0]);
    function mark(fast) { if (fast) { dirty = 1; clearTimeout(fullTimer); fullTimer = setTimeout(() => { dirty = 2; }, 170); } else dirty = 2; }

    function buildCaseBar() {
      caseBar.textContent = '';
      if (state.quiz) caseBar.append(h('span', { class: 'muted small' }, x('quizNote')));
      else caseBar.append(h('span', { class: 'muted small' }, x('case') + ':'), SCENS.map(k => h('button', { type: 'button', class: 'chip' + (state.scen === k ? ' on' : ''), onclick: () => chooseCase(k) }, L(CASES[k].name))));
      caseBar.append(h('button', { type: 'button', class: 'chip', onclick: randomCase }, '🎲 ' + x('random')));
    }
    function buildPlaneBar() {
      planeBar.textContent = '';
      planeBar.append(['ax', 'co', 'sa'].map(p => h('button', { type: 'button', class: 'chip' + (state.plane === p ? ' on' : ''), onclick: () => setPlane(p) }, x(p))));
    }
    function buildPresets() {
      presetBar.textContent = '';
      presetBar.append(h('span', { class: 'muted small' }, x('jump') + ':'), PRESETS[state.plane].map(pr => h('button', { type: 'button', class: 'chip', onclick: () => setLevel(pr[1]) }, L(pr[0]))));
    }
    function buildWinBar() {
      winBar.textContent = '';
      winBar.append(h('span', { class: 'muted small' }, x('win') + ':'),
        ['lung', 'soft', 'bone'].map(w => h('button', { type: 'button', class: 'chip' + (state.win === w ? ' on' : ''), onclick: () => { state.win = w; buildWinBar(); mark(false); } }, x(w === 'lung' ? 'wLung' : w === 'soft' ? 'wSoft' : 'wBone'))),
        (!state.quiz || state.picked) ? h('button', { type: 'button', class: 'chip' + (state.labels ? ' on' : ''), onclick: () => { state.labels = !state.labels; buildWinBar(); paint(); } }, state.labels ? x('labelsOff') : x('labels')) : null,
        h('button', { type: 'button', class: 'chip' + (state.quiz ? ' on' : ''), onclick: toggleQuiz }, state.quiz ? x('quizOff') : x('quiz')));
    }
    function updateLevelText() {
      const pl = state.plane, v = state.lvl[pl];
      const pos = lvlToPos(pl, v);
      levelLine.textContent = x(pl).split(' (')[0] + ' · ' + x('slice') + ' ' + (1 + Math.round(pos * 99)) + ' / 100';
      lmLine.textContent = pl === 'ax' ? x(LM(v)) : pl === 'co' ? x('lmCo') : x('lmSa');
      range.value = String(Math.round(pos * 1000));
    }
    function buildInfo() {
      infoBox.textContent = '';
      const cdef = CASES[state.quiz ? (state.picked ? state.target : null) : state.scen];
      const detail = c => [h('h3', {}, L(c.name)), h('b', { class: 'small' }, x('see')), h('ul', {}, c.see.map(s => h('li', {}, L(s)))), h('b', { class: 'small' }, x('means')), h('p', {}, L(c.means))];
      if (!state.quiz) {
        infoBox.append(detail(cdef), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => goTo(state.scen) }, x('go'))), h('p', { class: 'muted small' }, x('winNote')));
      } else if (!state.picked) {
        infoBox.append(h('h3', {}, x('whatDx')), h('div', { class: 'lus-q' }, SCENS.map(k => h('button', { type: 'button', class: 'btn', onclick: () => pick(k) }, L(CASES[k].name)))), state.total ? h('p', { class: 'muted small' }, x('score') + ': ' + state.right + ' / ' + state.total) : null);
      } else {
        const ok = state.picked === state.target;
        infoBox.append(h('p', { class: ok ? 'lus-ok' : 'lus-no' }, ok ? '✓ ' + x('correct') : '✗ ' + x('notQuite')), detail(CASES[state.target]),
          h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onclick: nextQuiz }, x('nextCase')), h('span', { class: 'muted small' }, x('score') + ': ' + state.right + ' / ' + state.total)));
      }
      infoBox.append(h('p', { class: 'source' }, x('disclaimer')), h('p', { class: 'muted small' }, x('realNote')));
    }
    function pick(k) { state.picked = k; state.total++; if (k === state.target) { state.right++; try { sound.play('good'); } catch (e) { /* no sound */ } } else { try { sound.play('bad'); } catch (e) { /* no sound */ } } buildInfo(); buildWinBar(); }
    function newTarget() { let k; do { k = SCENS[Math.floor(Math.random() * SCENS.length)]; } while (k === state.target && SCENS.length > 1); state.target = k; state.scen = k; state.picked = null; state.labels = false; state.plane = 'ax'; state.lvl.ax = 0.46; state.win = 'lung'; }
    function nextQuiz() { newTarget(); refreshAll(); }
    function toggleQuiz() {
      state.quiz = !state.quiz; state.right = 0; state.total = 0; state.picked = null; state.labels = false;
      if (state.quiz) newTarget(); else { state.scen = 'normal'; state.target = null; }
      refreshAll();
    }
    function goTo(k) { const g = CASES[k].go; state.plane = g.plane; state.lvl[g.plane] = g.lvl; state.win = g.win; refreshAll(); }
    function chooseCase(k) { state.scen = k; goTo(k); }
    function randomCase() {
      if (state.quiz) { nextQuiz(); return; }
      let k; do { k = SCENS[Math.floor(Math.random() * SCENS.length)]; } while (k === state.scen); chooseCase(k);
    }
    /* when the organs are sliced, turn the chest so that the cut face looks at you */
    function faceCut() {
      if (!state.org) return;
      if (state.plane === 'ax') { cam.tp = 0.95; auto = false; syncView(); }
      else turnTo(state.plane === 'co' ? 0 : Math.PI / 2, 0.22);
    }
    function setPlane(p) { state.plane = p; buildPlaneBar(); buildPresets(); updateLevelText(); fitSlice(); faceCut(); mark(false); }
    function setLevel(v) { state.lvl[state.plane] = v; updateLevelText(); mark(false); }
    function refreshAll() { buildCaseBar(); buildPlaneBar(); buildPresets(); buildWinBar(); buildInfo(); updateLevelText(); fitSlice(); mark(false); }
    function syncView() { autoBtn.classList.toggle('on', auto); }
    const turnTo = (yaw, pitch) => { cam.ty = yaw; cam.tp = pitch == null ? 0.32 : pitch; auto = false; syncView(); };
    const autoBtn = h('button', { type: 'button', class: 'chip', onclick: () => { auto = !auto; cam.ty = null; syncView(); } }, x('auto'));
    const viewBar = h('div', { class: 'lus-bar' },
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(0) }, x('front')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI) }, x('back')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI / 2) }, x('right')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-Math.PI / 2) }, x('left')), autoBtn, viewLabel);

    /* "Cut open the chest" (CT picture on the plane) and "Slice the organs" (the organs themselves are cut) exclude each other */
    const optBtns = {};
    const optBtn = (k, key, other) => {
      const b = h('button', { type: 'button', class: 'chip' + (state[key] ? ' on' : ''), 'aria-pressed': state[key] ? 'true' : 'false', onclick: () => {
        state[key] = !state[key]; if (state[key] && other) state[other] = false; if (key === 'org' && state.org) faceCut();
        [key, other].forEach(kk => { const bb = kk && optBtns[kk]; if (bb) { bb.classList.toggle('on', !!state[kk]); bb.setAttribute('aria-pressed', state[kk] ? 'true' : 'false'); } });
      } }, x(k));
      optBtns[key] = b; return b;
    };
    const optBar = g3 ? h('div', { class: 'lus-bar' }, optBtn('cut', 'cut', 'org'), optBtn('sliceOrg', 'org', 'cut'), optBtn('seeThru', 'see'), optBtn('bonesOff', 'nob')) : null;

    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('p', { class: 'lus-credit', 'data-notr': true }, LABEL.app + ' · ' + LABEL.name + ', ' + LABEL.role + ' · ' + LABEL.what), h('span', { class: 'tag draft' }, x('draft'))),
      h('div', { class: 'lus-split' },
        h('section', { class: 'card' }, caseBar, stage, h('p', { class: 'muted small' }, x('hint')), viewBar, optBar, h('b', { class: 'small' }, x('plane')), planeBar, range, presetBar, g3 ? h('p', { class: 'muted small' }, x('note3d')) : null),
        h('section', { class: 'card' }, levelLine, lmLine, cs, winBar, infoBox)));
    /* real CT scans with a free licence (realpics.js); the button shows the matching simulated case and plane */
    if (window.RealPics) main.append(window.RealPics.section('ct', p => {
      if (state.quiz) toggleQuiz();
      chooseCase(p.sim.scen); if (p.sim.plane && p.sim.plane !== state.plane) setPlane(p.sim.plane);
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { /* ok */ }
    }));

    /* ---------- the CT picture ---------- */
    let img = null, tagBuf = null, curGeo = null, huBuf = null, huTmp = null;
    function fitSlice() {
      const g = GEO[state.plane]; curGeo = g;
      small.width = Math.round(g.W * 1.5); small.height = Math.round(g.H * 1.5); cs.width = g.W * 2; cs.height = g.H * 2;
      cs.style.maxWidth = state.plane === 'sa' ? '62%' : '100%';
      const W = small.width, H = small.height; img = sctx.createImageData(W, H); tagBuf = new Uint8Array(W * H); huBuf = new Float32Array(W * H); huTmp = new Float32Array(W * H);
    }
    /* the scanner's own softness: every picture point is blended a little with its neighbours (this also turns the pixel noise into the fine grain of a real scan) */
    function scanBlur(a, t, W, H) {
      const k0 = 0.2, k1 = 0.6;
      for (let y = 0; y < H; y++) { const r = y * W; for (let x = 0; x < W; x++) { const l = a[r + (x ? x - 1 : 0)], c = a[r + x], rr = a[r + (x < W - 1 ? x + 1 : x)]; t[r + x] = k0 * l + k1 * c + k0 * rr; } }
      for (let y = 0; y < H; y++) { const u = (y ? y - 1 : 0) * W, r = y * W, d = (y < H - 1 ? y + 1 : y) * W; for (let x = 0; x < W; x++) a[r + x] = k0 * t[u + x] + k1 * t[r + x] + k0 * t[d + x]; }
    }
    function renderSlice(res) {
      const g = curGeo, s = S(), V = ensureVol(s.vol), W = small.width, H = small.height, pl = state.plane, lv = state.lvl[pl];
      const win = WINDOWS[state.win], lo = win[0] - win[1] / 2, inv = 255 / win[1], d = img.data, key = Math.round((lv + 3) * 4000);
      const du = (g.u1 - g.u0) / W, dv = (g.v1 - g.v0) / H;
      for (let py = 0; py < H; py += res) {
        const v = g.v0 + (py + 0.5) * dv;
        for (let px = 0; px < W; px += res) {
          const u = g.u0 + (px + 0.5) * du, nz = hash3(px, py, key);
          let X, Y, Z;
          if (pl === 'ax') { X = u; Z = v; Y = lv; } else if (pl === 'co') { X = u; Y = v; Z = lv; } else { Z = u; Y = v; X = lv; }
          const hu = huAt(X, Y, Z, s, nz, V), tg = TAG;
          for (let yy = py; yy < py + res && yy < H; yy++) for (let xx = px; xx < px + res && xx < W; xx++) { const i = yy * W + xx; huBuf[i] = hu; tagBuf[i] = tg; }
        }
      }
      scanBlur(huBuf, huTmp, W, H);
      for (let i = 0, o = 0, n = W * H; i < n; i++, o += 4) { const gv = (huBuf[i] - lo) * inv, c = gv < 0 ? 0 : gv > 255 ? 255 : gv; d[o] = d[o + 1] = d[o + 2] = c; d[o + 3] = 255; }
      sctx.putImageData(img, 0, 0);
      if (g3) { g3.texture(small); texVer++; }
      paint();
    }
    function paint() {
      const g = curGeo, W2 = cs.width, H2 = cs.height, k = 2, pl = state.plane;
      ctxS.imageSmoothingEnabled = true; ctxS.imageSmoothingQuality = 'high'; ctxS.drawImage(small, 0, 0, W2, H2);
      const pill = (txt, px, py, align, color, size) => {
        ctxS.font = 'bold ' + size + 'px system-ui, sans-serif'; ctxS.textBaseline = 'middle'; ctxS.textAlign = align;
        const w = ctxS.measureText(txt).width + 12; const x0 = align === 'left' ? px - 6 : align === 'right' ? px - w + 6 : px - w / 2;
        ctxS.fillStyle = 'rgba(0,0,0,0.6)'; ctxS.fillRect(x0, py - size * 0.75, w, size * 1.5); ctxS.fillStyle = color; ctxS.fillText(txt, px, py);
      };
      /* on a small screen the picture is shown smaller, so the writing on it is drawn bigger to stay readable */
      const fs = clamp(0.68 / ((cs.clientWidth || W2) / W2), 1, 1.5);
      let psz = 14 * fs, t1 = LABEL.name + ' · ' + LABEL.role;
      const need = (a, b, sz) => { ctxS.font = 'bold ' + sz + 'px system-ui, sans-serif'; return ctxS.measureText(a).width + ctxS.measureText(b).width + 56; };
      if (need(t1, LABEL.app, psz) > W2) t1 = LABEL.name;
      while (need(t1, LABEL.app, psz) > W2 && psz > 10) psz -= 1;
      pill(t1, 10, psz * 1.15, 'left', '#fff', psz);
      pill(LABEL.app, W2 - 10, psz * 1.15, 'right', '#5eead4', psz);
      pill(x('sim'), W2 - 10, H2 - 14 * fs, 'right', '#fb923c', 15 * fs);
      pill(LABEL.what + ' · ' + x(pl).split(' (')[0], 10, H2 - 14 * fs, 'left', '#e2e8f0', 14 * fs);
      /* the small print a scanner puts on its pictures: slice number and window */
      { const wn = WINDOWS[state.win], sn = x('slice') + ' ' + (1 + Math.round(lvlToPos(pl, state.lvl[pl]) * 99)) + ' / 100', ww = 'W ' + wn[1] + '  L ' + wn[0], y0 = psz * 1.15 + psz * 1.7 + 6 * fs;
        pill(sn, 10, y0, 'left', '#cbd5e1', 12 * fs); pill(ww, 10, y0 + 19 * fs, 'left', '#cbd5e1', 12 * fs); }
      const ls = Math.min(fs, 1.3), lm = 22 * ls, ly = 48 * ls;
      const letter = (t, px, py) => { ctxS.font = 'bold ' + 24 * ls + 'px system-ui, sans-serif'; ctxS.textAlign = 'center'; ctxS.textBaseline = 'middle'; ctxS.lineWidth = 4; ctxS.strokeStyle = 'rgba(0,0,0,0.8)'; ctxS.strokeText(t, px, py); ctxS.fillStyle = '#fde68a'; ctxS.fillText(t, px, py); };
      if (pl === 'ax') { letter('A', W2 / 2, ly); letter('P', W2 / 2, H2 - ly); letter('R', lm, H2 / 2); letter('L', W2 - lm, H2 / 2); }
      else if (pl === 'co') { letter('S', W2 / 2, ly); letter('I', W2 / 2, H2 - ly); letter('R', lm, H2 / 2); letter('L', W2 - lm, H2 / 2); }
      else { letter('S', W2 / 2, ly); letter('I', W2 / 2, H2 - ly); letter('A', lm, H2 / 2); letter('P', W2 - lm, H2 / 2); }
      if (state.labels && (!state.quiz || state.picked)) drawLabels(g, W2, H2, k, fs);
    }
    function drawLabels(g, W2, H2, k, fs) {
      const W = small.width, H = small.height, sum = {}; k = W2 / W;
      for (let py = 0; py < H; py += 2) for (let px = 0; px < W; px += 2) { let t = tagBuf[py * W + px]; if (t === 31 && px >= W / 2) t = 32; /* one fissure name on each side of the picture */ if (t && LABEL_TAGS.indexOf(t) >= 0) { const o = sum[t] || (sum[t] = { x: 0, y: 0, n: 0, pts: [] }); o.x += px; o.y += py; o.n++; o.pts.push(px, py); } }
      const list = [];
      Object.keys(sum).forEach(t => {
        const o = sum[t]; if (o.n < 6) return;
        const cx = o.x / o.n, cy = o.y / o.n; let bd = 1e9, bx = cx, by = cy;
        for (let i = 0; i < o.pts.length; i += 2) { const dd = (o.pts[i] - cx) ** 2 + (o.pts[i + 1] - cy) ** 2; if (dd < bd) { bd = dd; bx = o.pts[i]; by = o.pts[i + 1]; } }
        const id = +t, nm = id === 17 ? (SOLID_NAME[state.scen] || LBL[17]) : LBL[id];
        list.push({ id, ax: bx * k, ay: by * k, txt: L(nm) });
      });
      const left = list.filter(o => o.ax < W2 / 2).sort((a, b) => a.ay - b.ay), right = list.filter(o => o.ax >= W2 / 2).sort((a, b) => a.ay - b.ay);
      const place = (arr, isLeft) => {
        const bh = 22 * fs, fz = 14 * fs, sp = 26 * fs, mg = 38 * Math.min(fs, 1.3);
        ctxS.font = 'bold ' + fz + 'px system-ui, sans-serif';
        arr.forEach(o => { o.w = ctxS.measureText(o.txt).width + 14 * fs; o.tx = isLeft ? mg : W2 - mg - o.w; o.under = isLeft ? o.ax < o.tx + o.w + 10 : o.ax > o.tx - 10; o.ty = o.under ? o.ay - 30 * fs : o.ay; });
        const top = 30 * fs, bot = H2 - 36 * fs;
        arr.sort((a, b) => a.ty - b.ty);
        for (let i = 0; i < arr.length; i++) arr[i].ty = Math.max(i ? arr[i - 1].ty + sp : top, arr[i].ty);
        for (let i = arr.length - 1; i >= 0; i--) arr[i].ty = Math.min(i < arr.length - 1 ? arr[i + 1].ty - sp : bot, arr[i].ty);
        arr.forEach(o => {
          const w = o.w, tx = o.tx, ty = o.ty, under = o.under;
          ctxS.strokeStyle = 'rgba(94,234,212,0.9)'; ctxS.lineWidth = 1.5 * fs; ctxS.beginPath(); ctxS.moveTo(under ? o.ax : isLeft ? tx + w : tx, under ? ty + bh / 2 : ty); ctxS.lineTo(o.ax, o.ay); ctxS.stroke();
          ctxS.fillStyle = '#5eead4'; ctxS.beginPath(); ctxS.arc(o.ax, o.ay, 4 * fs, 0, TAU); ctxS.fill();
          ctxS.fillStyle = 'rgba(0,0,0,0.72)'; ctxS.fillRect(tx, ty - bh / 2, w, bh); ctxS.fillStyle = '#fff'; ctxS.textAlign = 'left'; ctxS.textBaseline = 'middle'; ctxS.fillText(o.txt, tx + 7 * fs, ty);
        });
      };
      place(left, true); place(right, false);
    }

    /* ---------- 3D drawing ---------- */
    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(200, Math.round(c3.clientWidth * dpr)), hh = Math.round(w * 0.86);
      if (c3.width !== w || c3.height !== hh) { c3.width = w; c3.height = hh; }
    }
    function updateViewName() {
      const yw = wrap(cam.yaw); const nm = Math.abs(yw) < 0.5 ? x('front') : Math.abs(yw) > Math.PI - 0.5 ? x('back') : Math.abs(yw - Math.PI / 2) < 0.5 ? x('right') : Math.abs(yw + Math.PI / 2) < 0.5 ? x('left') : x('turning');
      if (nm !== viewName) { viewName = nm; viewLabel.textContent = '· ' + nm; }
    }
    /* the shaded WebGL chest: drawn again only when something changed */
    function render3gl() {
      fit();
      const W = c3.width, H = c3.height, hide = state.quiz && !state.picked, pl = state.plane, lv = state.lvl[pl], g = GEO[pl], now = performance.now();
      if (now - bgAt > 400) { bgAt = now; const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(c3).backgroundColor || ''); if (m) { const p = m[1].split(',').map(Number); if (p.length >= 3 && p.every(v => v === v)) bgCol = [p[0] / 255, p[1] / 255, p[2] / 255]; } }
      const sig = [cam.yaw.toFixed(3), cam.pitch.toFixed(3), pl, lv.toFixed(4), state.cut, state.org, state.see, state.nob, state.scen, hide, W, H, bgCol.join(), texVer, state.labels, state.picked, g3.version].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      g3.setCase({ S: S(), scen: state.scen, hide });
      g3.draw({ yaw: cam.yaw, pitch: cam.pitch, plane: pl, lvl: lv, cut: state.cut, organs: state.org, see: state.see, noBones: state.nob, map: [g.u0, g.u1, g.v0, g.v1], bg: bgCol });
      const show = state.labels && (!state.quiz || state.picked), sw = c3.clientWidth, sh = c3.clientHeight;
      const items = labEls.map((el, i) => {
        const q = show ? g3.project(ANCH[i][1]) : null;
        if (!q || q.cutOff) { el.style.display = 'none'; return null; }
        el.style.display = ''; el.style.opacity = q.near < -0.05 ? '0.45' : '1';
        return { el, x: q.x, y: q.y, w: (el.offsetWidth || 50) + 4, h: (el.offsetHeight || 20) + 2 };
      }).filter(Boolean);
      for (let it = 0; it < 14; it++) {
        for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
          if (ox > 0 && oy > 0) { if (oy <= ox) { const mm = oy / 2 + 0.5, sg = dy === 0 ? (i % 2 ? 1 : -1) : Math.sign(dy); a.y -= sg * mm; b.y += sg * mm; } else { const mm = ox / 2 + 0.5, sg = dx === 0 ? 1 : Math.sign(dx); a.x -= sg * mm; b.x += sg * mm; } }
        }
        items.forEach(q => { q.x = Math.max(q.w / 2, Math.min(sw - q.w / 2, q.x)); q.y = Math.max(q.h / 2, Math.min(sh - q.h / 2, q.y)); });
      }
      items.forEach(q => { q.el.style.left = q.x.toFixed(1) + 'px'; q.el.style.top = q.y.toFixed(1) + 'px'; });
      updateViewName();
    }
    function render3(t) {
      if (g3) { render3gl(); return; }
      fit();
      const W = c3.width, H = c3.height, ctx = ctx3, light = document.documentElement.dataset.theme === 'light', s = S();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), D = 3.6, f = W * 1.15, ox = W / 2, oy = H * 0.5 + 0.045 * (f / D);
      const P = (px, py, pz) => { py -= 0.17; const x1 = px * cy + pz * sy, z1 = -px * sy + pz * cy, y2 = py * cp - z1 * sp, z2 = py * sp + z1 * cp, k = f / (D - z2); return [ox + x1 * k, oy - y2 * k, z2, k, x1, y2]; };
      const items = [], ribRGB = light ? '150,120,80' : '226,208,170', quiz = state.quiz && !state.picked;
      const shaded = (m, base, side) => {
        const pv = m.verts.map(v => P(v[0], v[1], v[2]));
        for (let j = 0; j < m.nv; j++) for (let i = 0; i < m.nu; i++) {
          const ia = j * m.nu + i, ib = j * m.nu + (i + 1) % m.nu, ic = (j + 1) * m.nu + (i + 1) % m.nu, id = (j + 1) * m.nu + i, a = pv[ia], b = pv[ib], c = pv[ic], d = pv[id];
          const ux = b[4] - a[4], uy = b[5] - a[5], uz = b[2] - a[2], vx = d[4] - a[4], vy = d[5] - a[5], vz = d[2] - a[2];
          let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const nl = Math.hypot(nx, ny, nz) || 1;
          const sh = 0.5 + 0.5 * Math.abs((nx * 0.3 + ny * 0.5 + nz * 0.8) / nl / 0.99);
          let col = base;
          if (side && !quiz) { const va = m.verts[ia], vc = m.verts[ic], pc = patch3(state.scen, side, (va[0] + vc[0]) / 2, (va[1] + vc[1]) / 2, (va[2] + vc[2]) / 2); if (pc) col = pc; }
          const r = Math.min(255, Math.round(col[0] * sh)), g = Math.min(255, Math.round(col[1] * sh)), bl = Math.min(255, Math.round(col[2] * sh));
          items.push([(a[2] + b[2] + c[2] + d[2]) / 4, () => { ctx.fillStyle = ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + bl + ',0.92)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); }]);
        }
      };
      shaded(meshFor(1, s), [232, 150, 160], 1); shaded(meshFor(2, s), [226, 146, 166], 2); shaded(heartMesh(), [196, 70, 82], 0);
      RIB_Y.forEach(yk => [-1, 1].forEach(sd => {
        let prev = null;
        for (let deg = 8; deg <= 168; deg += 8) {
          const th = sd * deg * Math.PI / 180, yy = yk + 0.15 * (1 - Math.cos(th)) / 2, cur = P(A * Math.sin(th), yy, BD * Math.cos(th));
          if (prev) { const a = prev, b = cur; items.push([(a[2] + b[2]) / 2, () => { const al = Math.max(0.25, Math.min(0.95, 0.6 + (a[2] + b[2]) * 0.3)); ctx.strokeStyle = 'rgba(' + ribRGB + ',' + al + ')'; ctx.lineWidth = Math.max(1.5, a[3] * 0.02); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); }
          prev = cur;
        }
      }));
      const seg = (p, q, width, rgb, alpha) => { const a = P(p[0], p[1], p[2]), b = P(q[0], q[1], q[2]); items.push([(a[2] + b[2]) / 2, () => { ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.lineWidth = Math.max(1.5, a[3] * width); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); };
      for (let yy = 0.82; yy > 0.12; yy -= 0.14) seg([0, yy, BD * 0.99], [0, yy - 0.12, BD * 0.99], 0.045, ribRGB, 0.9);
      for (let yy = 0.95; yy > -0.65; yy -= 0.1) seg([0, yy, -0.47], [0, yy - 0.075, -0.47], 0.1, ribRGB, 0.85);
      [-1, 1].forEach(sd => seg([sd * 0.04, 0.86, 0.52], [sd * 0.95, 0.90, 0.12], 0.03, ribRGB, 0.9));
      const tagRGB = { 4: '220,80,80', 5: '90,120,225', 6: '130,140,240', 8: '235,175,120' };
      CAPS.forEach(c => { if (tagRGB[c[7]]) seg([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[9] * 1.9, tagRGB[c[7]], 0.9); });
      if (!TREE) makeTree();
      TREE.forEach(sg => { if (sg.gen <= 2 && !sg.fill) seg(sg.a, sg.b, sg.r * 2, '120,175,225', 0.95); });
      items.sort((u, v) => u[0] - v[0]);
      for (const it of items) it[1]();
      /* the cutting plane */
      const pl = state.plane, lv = state.lvl[pl], corners = [];
      if (pl === 'ax') { for (let i = 0; i < 48; i++) { const th = TAU * i / 48; corners.push(P(1.2 * Math.sin(th), lv, 0.744 * Math.cos(th))); } }
      else if (pl === 'co') { corners.push(P(-1.2, -0.7, lv), P(1.2, -0.7, lv), P(1.2, 1.05, lv), P(-1.2, 1.05, lv)); }
      else { corners.push(P(lv, -0.7, -0.78), P(lv, -0.7, 0.78), P(lv, 1.05, 0.78), P(lv, 1.05, -0.78)); }
      ctx.beginPath(); corners.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      ctx.fillStyle = 'rgba(45,212,191,0.2)'; ctx.fill(); ctx.strokeStyle = 'rgba(45,212,191,0.95)'; ctx.lineWidth = Math.max(2, W / 260); ctx.stroke();
      updateViewName();
    }

    /* ---------- pointer: drag to turn ---------- */
    c3.addEventListener('pointerdown', e => { try { c3.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; cam.ty = null; cam.tp = null; auto = false; syncView(); });
    c3.addEventListener('pointermove', e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.011; cam.pitch = Math.max(-0.7, Math.min(1.2, drag.pitch + (e.clientY - drag.y) * 0.008)); });
    const endDrag = () => { drag = null; };
    c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
    c3.addEventListener('keydown', e => {
      const k = e.key; if (k === 'ArrowLeft') cam.yaw -= 0.15; else if (k === 'ArrowRight') cam.yaw += 0.15; else if (k === 'ArrowUp') cam.pitch = Math.max(-0.7, cam.pitch - 0.1); else if (k === 'ArrowDown') cam.pitch = Math.min(1.2, cam.pitch + 0.1); else return;
      e.preventDefault(); cam.ty = null; auto = false; syncView();
    });

    refreshAll();
    /* ---------- the loop ---------- */
    function frame(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const t = ts / 1000;
      if (cam.ty !== null) { const d = wrap(cam.ty - cam.yaw); cam.yaw += d * 0.16; if (Math.abs(d) < 0.004) { cam.yaw = cam.ty; cam.ty = null; } }
      if (cam.tp !== null) { const d = cam.tp - cam.pitch; cam.pitch += d * 0.16; if (Math.abs(d) < 0.004) { cam.pitch = cam.tp; cam.tp = null; } }
      if (auto && !drag) cam.yaw += 0.007;
      if (ts - last3 > 30) { last3 = ts; render3(t); }
      if (dirty) { const res = dirty === 1 ? 2 : 1; dirty = 0; renderSlice(res); }
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); clearTimeout(fullTimer); if (g3) g3.dispose(); };
  };
})();
