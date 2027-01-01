/* Chest X-ray 3D: a chest you can turn, and the chest X-ray it would give from that side (front, side or any angle).
   It uses the same chest model as "Chest scan 3D" (chestct.js): the soft parts (lungs, heart, vessels, fluid, masses) come from that model,
   the ribs, spine, breastbone and collar bones are added here, and the picture is made by adding up how much each ray is held back on its way through
   the chest (a "digitally reconstructed radiograph"). It is a teaching simulation, not a real patient X-ray. Nine cases: normal and eight common diseases. */
(function () {
  const { h, views, L, sound } = UI;
  const M = window.CHESTMODEL;
  if (!M) return;
  const TAU = Math.PI * 2, BD = M.BD, INVB2 = 1 / (BD * BD);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------- words: [English, Khmer, French] ---------- */
  const TXT = {
    title: ['Chest X-ray 3D', 'X-ray ទ្រូង 3D', 'Radiographie du thorax 3D'],
    sub: ['Turn the 3D chest and see the chest X-ray it would give from that side: from the front (PA), from the side, or at any angle. The pictures are simulations drawn by this app from the same chest model as Chest scan 3D, not real patient X-rays.', 'បង្វិលទ្រូង 3D ហើយមើលរូបថតកាំរស្មី X ទ្រូងដែលវានឹងបង្ហាញពីជ្រុងនោះ៖ ពីមុខ (PA) ពីចំហៀង ឬមុំណាមួយ។ រូបភាពជាការក្លែងធ្វើដែលគូរដោយកម្មវិធីនេះ ពីម៉ូដែលទ្រូងដូចគ្នានឹង «ស្កែនទ្រូង 3D» មិនមែនជារូបថត X-ray អ្នកជំងឺពិតទេ។', 'Tournez le thorax en 3D et voyez la radiographie qu\'il donnerait sous cet angle : de face (PA), de profil ou sous n\'importe quel angle. Les images sont des simulations dessinées par cette application à partir du même modèle de thorax que « Scanner thoracique 3D », pas de vraies radiographies de patients.'],
    draft: ['Simulation · draft for review', 'ការក្លែងធ្វើ · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Simulation · brouillon à relire'],
    case: ['Case', 'ករណី', 'Cas'], random: ['Random case', 'ករណីចៃដន្យ', 'Cas au hasard'],
    hint: ['Drag the chest to turn it. The dashed lines are the X-ray beam; the picture forms on the plate in front of you.', 'អូសទ្រូងដើម្បីបង្វិល។ បន្ទាត់ដាច់ៗគឺកាំរស្មី X ហើយរូបភាពកើតលើបន្ទះនៅពីមុខអ្នក។', 'Faites glisser le thorax pour le tourner. Les pointillés sont le faisceau de rayons X ; l\'image se forme sur la plaque devant vous.'],
    vPA: ['Front (PA)', 'ពីមុខ (PA)', 'Face (PA)'], vAP: ['Back (AP)', 'ពីក្រោយ (AP)', 'Dos (AP)'], vLL: ['Left side', 'ខាងឆ្វេង', 'Profil gauche'], vRL: ['Right side', 'ខាងស្តាំ', 'Profil droit'], vOb: ['Oblique', 'ទ្រេត', 'Oblique'],
    auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'], angle: ['Angle', 'មុំ', 'Angle'],
    nPA: ['PA view (from the front)', 'ទិដ្ឋភាព PA (ពីមុខ)', 'Vue PA (de face)'], nAP: ['AP view (shown like a real film)', 'ទិដ្ឋភាព AP (បង្ហាញដូចហ្វីលពិត)', 'Vue AP (présentée comme une vraie radio)'], nLL: ['Left lateral view', 'ទិដ្ឋភាពចំហៀងឆ្វេង', 'Profil gauche'], nRL: ['Right lateral view', 'ទិដ្ឋភាពចំហៀងស្តាំ', 'Profil droit'], nOb: ['Oblique view', 'ទិដ្ឋភាពទ្រេត', 'Vue oblique'],
    tube: ['X-ray tube', 'បំពង់កាំរស្មី X', 'Tube RX'], plate: ['Plate', 'បន្ទះ', 'Plaque'],
    quiz: ['Quiz me', 'សាកល្បងខ្ញុំ', 'Teste-moi'], quizOff: ['Stop quiz', 'បញ្ចប់តេស្ត', 'Arrêter le quiz'],
    quizNote: ['The case is hidden. Turn the chest, look at the X-ray, then name the problem.', 'ករណីត្រូវបានលាក់។ បង្វិលទ្រូង មើលរូប X-ray ហើយដាក់ឈ្មោះបញ្ហា។', 'Le cas est caché. Tournez le thorax, regardez la radio, puis nommez le problème.'],
    whatDx: ['What is the diagnosis?', 'តើរោគវិនិច្ឆ័យអ្វី?', 'Quel est le diagnostic ?'],
    correct: ['Correct', 'ត្រូវ', 'Juste'], notQuite: ['Not quite. It is:', 'មិនទាន់ត្រូវ។ វាគឺ៖', 'Pas tout à fait. C\'est :'],
    nextCase: ['Next case', 'ករណីបន្ទាប់', 'Cas suivant'], score: ['Score', 'ពិន្ទុ', 'Score'],
    see: ['What you see', 'អ្វីដែលឃើញ', 'Ce que l\'on voit'], means: ['What it means', 'មានន័យថា', 'Ce que cela signifie'],
    go: ['Show me (front view)', 'បង្ហាញខ្ញុំ (ពីមុខ)', 'Montre-moi (de face)'], goSide: ['Side view', 'ទិដ្ឋភាពចំហៀង', 'Vue de profil'],
    disclaimer: ['For learning only. A real chest X-ray is read by a doctor with the whole patient history.', 'សម្រាប់សិក្សាប៉ុណ្ណោះ។ រូបថត X-ray ទ្រូងពិតត្រូវបានអានដោយគ្រូពេទ្យ ជាមួយប្រវត្តិអ្នកជំងឺទាំងមូល។', 'Pour apprendre uniquement. Une vraie radiographie est lue par un médecin avec toute l\'histoire du patient.'],
    sim: ['SIMULATION', 'ការក្លែងធ្វើ', 'SIMULATION'],
    making: ['Making the X-ray…', 'កំពុងបង្កើតរូប X-ray…', 'Préparation de la radio…'],
    realNote: ['The pictures above are simulations, not patient images.', 'រូបភាពខាងលើជាការក្លែងធ្វើ មិនមែនរូបអ្នកជំងឺទេ។', 'Les images ci-dessus sont des simulations, pas des images de patients.'],
    front: ['front', 'មុខ', 'avant'], back: ['back', 'ក្រោយ', 'arrière'],
    names: ['Show names', 'បង្ហាញឈ្មោះ', 'Afficher les noms'], namesOff: ['Hide names', 'លាក់ឈ្មោះ', 'Masquer les noms'],
    namesHint: ['Names appear on the front (PA or AP) and side views. Turn the chest to one of them.', 'ឈ្មោះបង្ហាញនៅទិដ្ឋភាពពីមុខ (PA ឬ AP) និងចំហៀង។ បង្វិលទ្រូងទៅមួយក្នុងចំណោមទាំងនោះ។', 'Les noms s\'affichent de face (PA ou AP) et de profil. Tournez le thorax vers l\'une de ces vues.'],
    grayNote: ['Names, heart borders and views follow Gray\'s Basic Anatomy (2nd ed., Figs 3.50 and 3.61): on the front view the right heart border is the superior vena cava, right atrium and inferior vena cava, and the left border is the aortic arch, pulmonary trunk and left ventricle. On the side view the right ventricle is in front and the left atrium behind. A real AP film is shown with the patient\'s right on your left, so the back (AP) button flips the picture like that.', 'ឈ្មោះ គែមបេះដូង និងទិដ្ឋភាព តាម Gray\'s Basic Anatomy (បោះពុម្ពទី២ រូប 3.50 និង 3.61)៖ ទិដ្ឋភាពពីមុខ គែមបេះដូងស្តាំគឺ SVC, atrium ស្តាំ និង IVC ហើយគែមឆ្វេងគឺធ្នូអាអូតា ដើមសរសៃឈាមសួត និង ventricle ឆ្វេង។ ទិដ្ឋភាពចំហៀង ventricle ស្តាំនៅខាងមុខ ហើយ atrium ឆ្វេងនៅខាងក្រោយ។ ហ្វីល AP ពិតត្រូវបានបង្ហាញដោយមានខាងស្តាំរបស់អ្នកជំងឺនៅខាងឆ្វេងរបស់អ្នក ដូច្នេះប៊ូតុងក្រោយ (AP) ត្រឡប់រូបតាមនោះ។', 'Noms, bords du cœur et vues suivent Gray\'s Basic Anatomy (2e éd., fig. 3.50 et 3.61) : de face, le bord droit du cœur est formé par la veine cave supérieure, l\'oreillette droite et la veine cave inférieure, et le bord gauche par la crosse aortique, le tronc pulmonaire et le ventricule gauche. De profil, le ventricule droit est en avant et l\'oreillette gauche en arrière. Une vraie radio AP est montrée avec la droite du patient à votre gauche : le bouton dos (AP) retourne donc l\'image ainsi.']
  };
  const NM = {
    trachea: ['Trachea', 'បំពង់ខ្យល់', 'Trachée'], clavicle: ['Clavicle', 'ឆ្អឹងបំពង់ក', 'Clavicule'], rib: ['Rib', 'ឆ្អឹងជំនី', 'Côte'],
    svc: ['Superior vena cava', 'សរសៃវ៉ែនធំលើ (SVC)', 'Veine cave supérieure'], arch: ['Aortic arch', 'ធ្នូអាអូតា', 'Crosse aortique'], pt: ['Pulmonary trunk', 'ដើមសរសៃឈាមសួត', 'Tronc pulmonaire'],
    ra: ['Right atrium', 'atrium ស្តាំ', 'Oreillette droite'], lv: ['Left ventricle', 'ventricle ឆ្វេង', 'Ventricule gauche'],
    rdome: ['Right dome of diaphragm', 'ដំបូលក្រហូងពោះស្តាំ', 'Coupole diaphragmatique droite'], ldome: ['Left dome of diaphragm', 'ដំបូលក្រហូងពោះឆ្វេង', 'Coupole diaphragmatique gauche'],
    cdr: ['Costodiaphragmatic recess', 'costodiaphragmatic recess', 'Cul-de-sac costo-diaphragmatique'],
    rv: ['Right ventricle', 'ventricle ស្តាំ', 'Ventricule droit'], la: ['Left atrium', 'atrium ឆ្វេង', 'Oreillette gauche']
  };
  const x = k => L(TXT[k]);

  /* ---------- the nine cases ---------- */
  const SCENS = M.SCENS;
  const CASES = {
    normal: {
      name: ['Normal chest', 'ទ្រូងធម្មតា', 'Thorax normal'], yaw: 0,
      see: [
        ['Both lung fields are dark (air) with fine white branching lines: the blood vessels running out from the hila.', 'សួតទាំងពីរខ្មៅ (ខ្យល់) មានបន្ទាត់សសាខាស្តើងៗ៖ សរសៃឈាមដែលចេញពីគល់សួត។', 'Les deux champs pulmonaires sont noirs (air) avec de fines lignes blanches ramifiées : les vaisseaux qui partent des hiles.'],
        ['The heart sits in the middle, a little to the left, and is less than half the width of the chest. Its edges and both domes of the diaphragm are sharp.', 'បេះដូងនៅកណ្ដាល ទៅខាងឆ្វេងបន្តិច ហើយតូចជាងពាក់កណ្ដាលទទឹងទ្រូង។ គែមបេះដូង និងដំបូលក្រហូងពោះទាំងពីរច្បាស់។', 'Le cœur est au milieu, un peu à gauche, et mesure moins de la moitié de la largeur du thorax. Ses bords et les deux coupoles diaphragmatiques sont nets.'],
        ['The angles between the diaphragm and the chest wall (costophrenic angles) are sharp. The windpipe is a dark column in the midline. Ribs cross the lungs and the collar bones cross the tops.', 'មុំរវាងក្រហូងពោះ និងជញ្ជាំងទ្រូង (costophrenic) មុត។ បំពង់ខ្យល់ជាជួរខ្មៅនៅកណ្ដាល។ ឆ្អឹងជំនីឆ្លងកាត់សួត ហើយឆ្អឹងក្បាលពោះឆ្លងកាត់កំពូលសួត។', 'Les angles entre le diaphragme et la paroi (culs-de-sac costo-diaphragmatiques) sont aigus. La trachée est une colonne noire sur la ligne médiane. Les côtes croisent les poumons et les clavicules croisent les sommets.']
      ],
      means: ['This is the film to learn first. Read every X-ray the same way: is the heart a normal size, are the edges sharp, are both lungs equally dark, are the angles sharp, are the bones in place?', 'នេះជារូបដែលត្រូវរៀនមុនគេ។ អាន X-ray ទាំងអស់តាមរបៀបដូចគ្នា៖ ទំហំបេះដូងធម្មតាទេ គែមច្បាស់ទេ សួតទាំងពីរខ្មៅស្មើគ្នាទេ មុំមុតទេ ឆ្អឹងនៅត្រូវកន្លែងទេ?', 'C\'est la radio à apprendre en premier. Lisez toutes les radios de la même façon : la taille du cœur est-elle normale, les bords sont-ils nets, les deux poumons aussi noirs, les angles aigus, les os en place ?']
    },
    pneumonia: {
      name: ['Pneumonia (right lower lobe)', 'រលាកសួត (ផ្នែកក្រោមស្តាំ)', 'Pneumonie (lobe inférieur droit)'], yaw: 0,
      see: [
        ['A hazy white area in the right lower zone. The lung is not smaller.', 'តំបន់ស្រអាប់ពណ៌ស នៅផ្នែកក្រោមសួតស្តាំ។ សួតមិនតូចទេ។', 'Une zone blanche floue dans le champ inférieur droit. Le poumon n\'est pas plus petit.'],
        ['The right dome of the diaphragm is lost in the white area, but the right edge of the heart is still sharp: the disease is in the back of the chest, in the lower lobe (the silhouette sign).', 'ដំបូលក្រហូងពោះស្តាំបាត់ក្នុងតំបន់ស ប៉ុន្តែគែមបេះដូងខាងស្តាំនៅច្បាស់៖ ជំងឺនៅខាងក្រោយទ្រូង ក្នុងផ្នែកក្រោម (សញ្ញា silhouette)។', 'La coupole droite disparaît dans la zone blanche, mais le bord droit du cœur reste net : la maladie est à l\'arrière du thorax, dans le lobe inférieur (signe de la silhouette).'],
        ['Dark branching lines inside the white area are air-filled bronchi (air bronchograms). Turn to the side view: the white area lies at the back, above the diaphragm.', 'បន្ទាត់ខ្មៅមានសាខាក្នុងតំបន់សគឺទុយោខ្យល់ដែលមានខ្យល់ (air bronchogram)។ បង្វិលទៅចំហៀង៖ តំបន់សនៅខាងក្រោយ ពីលើក្រហូងពោះ។', 'Les lignes noires ramifiées dans la zone blanche sont des bronches remplies d\'air (bronchogramme aérien). De profil : la zone blanche est en arrière, au-dessus du diaphragme.']
      ],
      means: ['Pus and fluid fill the air sacs (consolidation), so that part of the lung blocks X-rays like soft tissue. Where the white touches the heart or the diaphragm, that edge disappears. Think of fever, cough, sputum and crackles; treat as infection and check the response.', 'ខ្ទុះ និងទឹកបំពេញថង់ខ្យល់ (consolidation) ដូច្នេះផ្នែកនោះនៃសួតរារាំងកាំរស្មី X ដូចជាលិកាទន់។ កន្លែងដែលសប៉ះបេះដូង ឬក្រហូងពោះ គែមនោះបាត់។ គិតដល់គ្រុន ក្អក ស្លេស្ម និងសំឡេងក្រេប៉ូច។ ព្យាបាលជាការឆ្លង ហើយតាមដានការឆ្លើយតប។', 'Du pus et du liquide remplissent les alvéoles (condensation) : cette partie du poumon arrête les rayons X comme un tissu mou. Là où le blanc touche le cœur ou le diaphragme, ce bord disparaît. Pensez à fièvre, toux, expectoration et crépitants ; traitez comme une infection et vérifiez la réponse.']
    },
    effusion: {
      name: ['Pleural effusion (right)', 'ទឹកក្នុងស្រោមសួត (ស្តាំ)', 'Épanchement pleural (droit)'], yaw: 0,
      see: [
        ['A dense white area at the bottom of the right chest. Its upper edge is curved and climbs the chest wall: the meniscus sign.', 'តំបន់សក្រាស់នៅបាតទ្រូងខាងស្តាំ។ គែមលើកោងឡើងតាមជញ្ជាំងទ្រូង៖ សញ្ញា meniscus។', 'Une zone blanche dense au bas du thorax droit. Son bord supérieur est incurvé et monte le long de la paroi : le signe du ménisque.'],
        ['The right costophrenic angle is blunted and the right dome of the diaphragm is hidden under the fluid. No lung vessels can be seen through it.', 'មុំ costophrenic ខាងស្តាំរាប ហើយដំបូលក្រហូងពោះស្តាំត្រូវបានលាក់នៅក្រោមទឹក។ មិនឃើញសរសៃឈាមសួតកាត់ទឹកទេ។', 'Le cul-de-sac costo-diaphragmatique droit est émoussé et la coupole droite est cachée sous le liquide. On ne voit pas les vaisseaux à travers.'],
        ['On the side view the fluid fills the back angle first and climbs the front and back walls, so the top edge is curved like a bowl.', 'ក្នុងទិដ្ឋភាពចំហៀង ទឹកបំពេញមុំក្រោយមុនគេ ហើយឡើងតាមជញ្ជាំងមុខ និងក្រោយ ដូច្នេះគែមលើកោងដូចចាន។', 'De profil, le liquide remplit d\'abord le cul-de-sac postérieur et monte sur les parois avant et arrière : le bord supérieur est incurvé comme un bol.']
      ],
      means: ['Fluid collects in the pleural space and sits at the bottom when the patient stands. About 200 mL is needed to blunt the angle on a front film; the side view and ultrasound show smaller amounts. A very large effusion can push the heart and windpipe to the other side. Tap it (thoracentesis) to find the cause.', 'ទឹកប្រមូលផ្តុំក្នុងចន្លោះស្រោមសួត ហើយនៅបាតពេលអ្នកជំងឺឈរ។ ត្រូវការប្រហែល ២០០ មីលីលីត្រ ដើម្បីឲ្យមុំរាបលើរូបថតពីមុខ ចំណែករូបចំហៀង និងអ៊ុលត្រាសោនបង្ហាញបរិមាណតិចជាង។ ទឹកច្រើនខ្លាំងអាចរុញបេះដូង និងបំពង់ខ្យល់ទៅម្ខាងទៀត។ ចាក់យកទឹក (thoracentesis) ដើម្បីរកមូលហេតុ។', 'Le liquide s\'accumule dans la plèvre et se place en bas quand le patient est debout. Il faut environ 200 mL pour émousser l\'angle sur un cliché de face ; le profil et l\'échographie montrent de plus petites quantités. Un très grand épanchement peut repousser le cœur et la trachée de l\'autre côté. Ponctionnez (thoracentèse) pour chercher la cause.']
    },
    pneumothorax: {
      name: ['Pneumothorax (right)', 'ខ្យល់ក្នុងស្រោមសួត (ស្តាំ)', 'Pneumothorax (droit)'], yaw: 0,
      see: [
        ['A thin white line (the edge of the lung, the visceral pleural line) with the lung on one side and NO lung vessels on the other side of it.', 'បន្ទាត់សស្តើង (គែមសួត visceral pleural line) សួតនៅម្ខាង ហើយមិនមានសរសៃឈាមសួតនៅម្ខាងទៀតទេ។', 'Une fine ligne blanche (le bord du poumon, ligne pleurale viscérale) avec le poumon d\'un côté et AUCUN vaisseau de l\'autre côté.'],
        ['The area between that line and the chest wall is black. The collapsed lung is smaller and a little whiter, close to the hilum.', 'តំបន់រវាងបន្ទាត់នោះ និងជញ្ជាំងទ្រូងខ្មៅ។ សួតដែលរួមតូចតូចជាង និងស់បន្តិច នៅជិតគល់សួត។', 'La zone entre cette ligne et la paroi est noire. Le poumon affaissé est plus petit et un peu plus blanc, près du hile.'],
        ['Look hard at the apex and the side edge; a small pneumothorax is easy to miss.', 'មើលឲ្យច្បាស់នៅកំពូល និងគែមចំហៀង។ ខ្យល់តិចៗងាយមើលរំលង។', 'Regardez bien le sommet et le bord latéral ; un petit pneumothorax passe facilement inaperçu.']
      ],
      means: ['Air has entered the pleural space and the lung has collapsed away from the wall. If the heart and windpipe are pushed to the other side and the diaphragm is pressed down, it is a tension pneumothorax: an emergency treated at once with a needle or chest tube, before any X-ray.', 'ខ្យល់បានចូលក្នុងចន្លោះស្រោមសួត ហើយសួតរួមចេញពីជញ្ជាំង។ បើបេះដូង និងបំពង់ខ្យល់ត្រូវរុញទៅម្ខាងទៀត ហើយក្រហូងពោះត្រូវសង្កត់ចុះ នោះគឺ tension pneumothorax ជាភាពបន្ទាន់ត្រូវព្យាបាលភ្លាមៗដោយម្ជុល ឬបំពង់ទ្រូង មុនថត X-ray។', 'De l\'air est entré dans la plèvre et le poumon s\'est décollé de la paroi. Si le cœur et la trachée sont repoussés de l\'autre côté et le diaphragme abaissé, c\'est un pneumothorax sous tension : une urgence traitée aussitôt par aiguille ou drain, avant toute radio.']
    },
    mass: {
      name: ['Lung mass (right upper zone)', 'ដុំសាច់សួត (តំបន់លើស្តាំ)', 'Masse pulmonaire (champ supérieur droit)'], yaw: 0,
      see: [
        ['A round, dense white shadow in the right upper zone, bigger than 3 cm, with an uneven, spiky edge (spiculated).', 'ស្រមោលសរាងមូលក្រាស់នៅតំបន់លើស្តាំ ធំជាង ៣ សង់ទីម៉ែត្រ មានគែមមិនរាបស្មើ មានបន្លា (spiculated)។', 'Une ombre blanche ronde et dense dans le champ supérieur droit, de plus de 3 cm, au bord irrégulier et spiculé.'],
        ['The ribs can be seen through it, and the rest of the lung is clear. There are no air bronchograms inside it (unlike pneumonia).', 'អាចមើលឃើញឆ្អឹងជំនីកាត់វា ហើយសួតផ្សេងទៀតច្បាស់។ គ្មាន air bronchogram នៅក្នុងវាទេ (ខុសពីរលាកសួត)។', 'On voit les côtes à travers, et le reste du poumon est clair. Il n\'y a pas de bronchogramme aérien dedans (contrairement à la pneumonie).'],
        ['Look at the right hilum and the windpipe for enlarged lymph nodes.', 'មើលគល់សួតស្តាំ និងបំពង់ខ្យល់ រកកូនកណ្តុរហើម។', 'Regardez le hile droit et la trachée à la recherche de ganglions augmentés.']
      ],
      means: ['A lung lesion bigger than 3 cm is called a mass and is a cancer until proven otherwise (smaller ones are nodules). The X-ray cannot decide: the next steps are a CT chest with contrast and a biopsy (bronchoscopy or CT-guided needle) for the diagnosis and the stage.', 'ដំបៅសួតធំជាង ៣ សង់ទីម៉ែត្រ ហៅថាដុំ ហើយគិតថាជាមហារីកទាល់តែបញ្ជាក់ថាមិនមែន (តូចជាងនេះហៅថា nodule)។ X-ray មិនអាចសម្រេចបានទេ៖ ជំហានបន្ទាប់គឺ CT ទ្រូងមានថ្នាំ និង biopsy (bronchoscopy ឬម្ជុលតាម CT) ដើម្បីរកអ្វីជាជំងឺ និងដំណាក់កាល។', 'Une lésion de plus de 3 cm est une masse, considérée comme un cancer jusqu\'à preuve du contraire (plus petite, c\'est un nodule). La radio ne tranche pas : on poursuit par un scanner thoracique injecté et une biopsie (bronchoscopie ou ponction sous scanner) pour le diagnostic et le stade.']
    },
    copd: {
      name: ['COPD with emphysema', 'COPD និងរលាកថង់ខ្យល់ (emphysema)', 'BPCO avec emphysème'], yaw: 0,
      see: [
        ['Both lungs are very dark (hyperlucent) and large; the diaphragm domes are low and flat.', 'សួតទាំងពីរខ្មៅខ្លាំង (hyperlucent) និងធំ។ ដំបូលក្រហូងពោះទាបនិងរាប។', 'Les deux poumons sont très noirs (hyperclairs) et grands ; les coupoles sont basses et aplaties.'],
        ['The lung vessels look thin and sparse toward the edges (pruning).', 'សរសៃឈាមសួតមើលទៅស្តើង និងតិច ឆ្ពោះទៅគែម (pruning)។', 'Les vaisseaux paraissent fins et rares vers la périphérie (raréfaction).'],
        ['A large black bubble with a very thin wall in the right upper zone is a bulla. On the side view the diaphragm is flat.', 'ពពុះខ្មៅធំ ជញ្ជាំងស្តើងខ្លាំងនៅតំបន់លើស្តាំ គឺ bulla។ ក្នុងទិដ្ឋភាពចំហៀង ក្រហូងពោះរាប។', 'Une grosse bulle noire à paroi très fine dans le champ supérieur droit est une bulle d\'emphysème. De profil, le diaphragme est plat.']
      ],
      means: ['Emphysema destroys air sacs and traps air, so the lungs are over-inflated. A chest X-ray can look normal in early COPD and cannot make the diagnosis: confirm with spirometry (post-bronchodilator FEV1/FVC below 0.70) and use the X-ray to look for bullae, other diseases and lung cancer.', 'emphysema បំផ្លាញថង់ខ្យល់ និងចាប់ខ្យល់ ដូច្នេះសួតប៉ោងខ្លាំង។ X-ray ទ្រូងអាចធម្មតាក្នុង COPD ដំបូង ហើយមិនអាចធ្វើរោគវិនិច្ឆ័យបានទេ៖ បញ្ជាក់ដោយ spirometry (FEV1/FVC ក្រោយថ្នាំពង្រីកទុយោ ក្រោម ០,៧០) ហើយប្រើ X-ray រក bulla ជំងឺផ្សេង និងមហារីកសួត។', 'L\'emphysème détruit les alvéoles et piège l\'air : les poumons sont distendus. Une radio peut être normale dans une BPCO débutante et ne fait pas le diagnostic : confirmez par spirométrie (VEMS/CVF post-bronchodilatateur < 0,70) et utilisez la radio pour chercher des bulles, d\'autres maladies et un cancer.']
    },
    fibrosis: {
      name: ['Pulmonary fibrosis (basal)', 'ជាលិកាសួតរឹង (fibrosis) នៅគល់', 'Fibrose pulmonaire (basale)'], yaw: 0,
      see: [
        ['A fine net of white lines (reticular pattern) at both bases and along the edges, with small round holes at the bottom edges (honeycombing).', 'បណ្ដាញបន្ទាត់សស្តើងៗ (reticular) នៅគល់សួតទាំងពីរ និងតាមគែម ជាមួយរន្ធមូលតូចៗនៅគែមក្រោម (honeycombing)។', 'Un fin réseau de lignes blanches (aspect réticulé) aux deux bases et sur les bords, avec de petits trous ronds en bas (rayon de miel).'],
        ['The lungs look small: the diaphragm domes are high. The edges of the heart and diaphragm look shaggy, not sharp.', 'សួតមើលទៅតូច៖ ដំបូលក្រហូងពោះខ្ពស់។ គែមបេះដូង និងក្រហូងពោះមើលទៅរោយ មិនច្បាស់។', 'Les poumons paraissent petits : les coupoles sont hautes. Les bords du cœur et du diaphragme sont flous, « chevelus ».'],
        ['The upper zones look much cleaner than the bases.', 'តំបន់លើស្អាតជាងគល់សួតច្រើន។', 'Les champs supérieurs sont bien plus clairs que les bases.']
      ],
      means: ['Scarring of the lung tissue (for example idiopathic pulmonary fibrosis) shrinks the lungs and makes them stiff. Patients have dry cough, breathlessness and fine "Velcro" crackles. A plain film is not enough: do a high-resolution CT (HRCT) and look for a cause (drugs, connective tissue disease, asbestos).', 'ស្នាមស្វិតនៃជាលិកាសួត (ឧទាហរណ៍ idiopathic pulmonary fibrosis) ធ្វើឲ្យសួតតូចនិងរឹង។ អ្នកជំងឺក្អកស្ងួត ហត់ និងមានសំឡេងក្រេប៉ូចដូច «Velcro»។ រូបថតធម្មតាមិនគ្រប់គ្រាន់ទេ៖ ធ្វើ CT ច្បាស់ខ្ពស់ (HRCT) ហើយរកមូលហេតុ (ថ្នាំ ជំងឺជាលិកាភ្ជាប់ អាបេស្ទូស)។', 'Une cicatrisation du tissu pulmonaire (par exemple la fibrose pulmonaire idiopathique) rétrécit et raidit les poumons. Toux sèche, essoufflement et râles crépitants « Velcro ». Une radio simple ne suffit pas : faites un scanner haute résolution (TDM-HR) et cherchez une cause (médicaments, connectivite, amiante).']
    },
    collapse: {
      name: ['Lobe collapse (right lower lobe)', 'ផ្នែកសួតរួមតូច (ផ្នែកក្រោមស្តាំ)', 'Atélectasie (lobe inférieur droit)'], yaw: 0,
      see: [
        ['A triangular white shadow (like a sail) behind the right side of the heart, with its point at the hilum.', 'ស្រមោលសរាងត្រីកោណ (ដូចក្បួនទូក) នៅខាងក្រោយបេះដូងខាងស្តាំ ចុងចង្អុលទៅគល់សួត។', 'Une ombre blanche triangulaire (en voile) derrière le bord droit du cœur, avec sa pointe au hile.'],
        ['The right dome of the diaphragm is raised and the heart is pulled a little to the right: the right lung has lost volume.', 'ដំបូលក្រហូងពោះស្តាំត្រូវលើកឡើង ហើយបេះដូងត្រូវទាញទៅខាងស្តាំបន្តិច៖ សួតស្តាំបាត់មាឌ។', 'La coupole droite est remontée et le cœur est tiré vers la droite : le poumon droit a perdu du volume.'],
        ['The rest of the right lung is darker and larger to fill the gap. Turn to the side view: the shadow lies at the back.', 'សួតស្តាំដែលនៅសល់ខ្មៅជាង និងធំជាងដើម្បីបំពេញចន្លោះ។ បង្វិលទៅចំហៀង៖ ស្រមោលនៅខាងក្រោយ។', 'Le reste du poumon droit est plus noir et plus grand pour combler. De profil, l\'ombre est située à l\'arrière.']
      ],
      means: ['A lobe collapses (atelectasis) when its bronchus is blocked and the air behind it is absorbed. The signs are shifts toward the collapse. Always ask what blocks the bronchus: a tumour, a mucus plug, a foreign body. This is a classic reason for bronchoscopy.', 'ផ្នែកសួតរួមតូច (atelectasis) កើតឡើងពេលទុយោរបស់វាស្ទះ ហើយខ្យល់ក្រោយវាត្រូវបានស្រូបយក។ សញ្ញាគឺការរុញទៅរកផ្នែកដែលរួម។ សួរជានិច្ចថាអ្វីស្ទះទុយោ៖ ដុំសាច់ ដុំស្លេស្ម វត្ថុបរទេស។ នេះជាមូលហេតុបុរាណនៃការធ្វើ bronchoscopy។', 'Un lobe s\'affaisse (atélectasie) quand sa bronche est bouchée et que l\'air derrière est résorbé. Les signes sont des déplacements vers le côté atteint. Demandez toujours ce qui bouche la bronche : tumeur, bouchon muqueux, corps étranger. C\'est une indication classique de bronchoscopie.']
    },
    bronchiectasis: {
      name: ['Bronchiectasis (lower zones)', 'ទុយោខ្យល់ពង្រីក (តំបន់ក្រោម)', 'Dilatations des bronches (zones basses)'], yaw: 0,
      see: [
        ['Thick parallel white lines ("tram tracks") and ring shadows in both lower zones, where the widened bronchi with thick walls are seen along their length or end-on.', 'បន្ទាត់សស្របក្រាស់ៗ («ផ្លូវរថភ្លើង») និងស្រមោលរង្វង់នៅតំបន់ក្រោមទាំងពីរ ជាកន្លែងដែលទុយោពង្រីកជញ្ជាំងក្រាស់ត្រូវបានឃើញតាមបណ្ដោយ ឬពីចុង។', 'De épaisses lignes blanches parallèles (« rails de tramway ») et des images en anneau aux deux bases : les bronches dilatées à paroi épaisse vues de long ou de bout.'],
        ['The lower zones look crowded and untidy. Blocked bronchi can be seen as white finger-like shadows (mucus plugs).', 'តំបន់ក្រោមមើលទៅចង្អៀតនិងរញ៉េរញ៉ៃ។ ទុយោស្ទះអាចឃើញជាស្រមោលសដូចម្រាមដៃ (ដុំស្លេស្ម)។', 'Les bases paraissent encombrées et désordonnées. Des bronches bouchées peuvent apparaître comme des ombres blanches en « doigts de gant » (bouchons muqueux).'],
        ['The upper zones are fairly clear.', 'តំបន់លើច្បាស់ល្មម។', 'Les champs supérieurs sont assez clairs.']
      ],
      means: ['Bronchiectasis is a permanent widening of the bronchi after repeated infection, TB, cystic fibrosis or immune problems. The plain X-ray can look almost normal; high-resolution CT shows the signet-ring sign (a bronchus wider than its artery). Treat infections, clear the sputum, and look for the cause.', 'bronchiectasis គឺការពង្រីកអចិន្ត្រៃយ៍នៃទុយោខ្យល់ បន្ទាប់ពីការឆ្លងម្តងហើយម្តងទៀត របេង cystic fibrosis ឬបញ្ហាភាពស៊ាំ។ X-ray ធម្មតាអាចស្ទើរធម្មតា ចំណែក CT ច្បាស់ខ្ពស់បង្ហាញ signet-ring sign (ទុយោធំជាងសរសៃឈាមរបស់វា)។ ព្យាបាលការឆ្លង បោសសម្អាតស្លេស្ម ហើយរកមូលហេតុ។', 'Les bronchectasies sont une dilatation permanente des bronches après infections répétées, tuberculose, mucoviscidose ou déficit immunitaire. La radio simple peut être presque normale ; le scanner haute résolution montre le signe de la bague à chaton (bronche plus large que son artère). Traitez les infections, drainez les sécrétions et cherchez la cause.']
    }
  };
  const SC = SCENS.filter(k => CASES[k]);

  /* ---------- the bones (the CT model leaves them out here: they are added below) ---------- */
  const RIBS = Array.from({ length: 12 }, (_, k) => ({ yp: 0.90 - 0.105 * k, ya: k <= 6 ? 0.80 - 0.16 * k : -0.16 - 0.07 * (k - 6), th0: [0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.16, 0.5, 0.8, 1.1, 1.5, 1.9][k] }));
  const RIB_HALF = 0.022, RIB_MU = 1.1;
  /* collar bones (S shaped), shoulder blades and the heads of the arm bones, one side; the other side is a mirror */
  const CLAV = [[0.05, 0.79, 0.53], [0.34, 0.83, 0.57], [0.66, 0.90, 0.40], [1.04, 0.935, 0.10]];
  const clavD2 = (ax, y, z) => { let d = 9; for (let i = 0; i < 3; i++) { const a = CLAV[i], b = CLAV[i + 1], q = segD2(ax, y, z, a[0], a[1], a[2], b[0], b[1], b[2]); if (q < d) d = q; } return d; };
  const SCAP = [[0.68, 0.80], [0.62, 0.62], [0.63, 0.42], [0.70, 0.24], [0.81, 0.12], [0.91, 0.27], [1.00, 0.46], [1.08, 0.60], [1.04, 0.84], [0.86, 0.83]];
  const HUM = [1.15, 0.73, -0.04, 0.12];
  /* the same ribs for the shaded 3D chest: each one ends in a costal cartilage that rises to the breastbone; the spine runs on below the 12 ribs */
  const VERT_Y = Array.from({ length: 16 }, (_, n) => 0.945 - 0.105 * n);
  function ribLists() {
    const out = [];
    RIBS.forEach((r, k) => [-1, 1].forEach(sd => {
      const pts = [], t0 = r.th0 < 0.2 ? 0.1 : r.th0;
      if (k <= 6) pts.push([sd * 0.075, 0.78 - 0.105 * k, BD * 0.955]);
      for (let th = t0; th <= 2.93 + 1e-6; th += 0.07) { const t2 = Math.min(th, 2.93); pts.push([sd * Math.sin(t2), ribY(r, t2) + (k <= 6 && t2 < 0.6 ? 0.07 * (1 - t2 / 0.6) : 0), BD * Math.cos(t2)]); }
      out.push(pts);
    }));
    return out;
  }
  /* height of a rib along its curve: lowest at the breastbone, highest at the spine; the slope is steady when seen from the front */
  const ribY = (r, th) => { const s = Math.sin(th), mid = r.yp - (r.yp - r.ya) * 0.5, lat = mid + 0.039; return th > Math.PI / 2 ? r.yp + 0.055 * Math.sin(Math.PI * 0.75 * s) - (r.yp - mid) * Math.pow(s, 2.2) : r.ya + (lat - r.ya) * Math.pow(s, 1.7) - 0.035 * Math.sin(Math.PI * s); }; /* as on a film (Gray Fig 3.50): the back part arches out from the spine and comes down at the side, the front part droops toward the breastbone */
  function segD2(px, py, pz, ax, ay, az, bx, by, bz) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l2 = dx * dx + dy * dy + dz * dz || 1e-9;
    let t = ((px - ax) * dx + (py - ay) * dy + (pz - az) * dz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const qx = px - (ax + dx * t), qy = py - (ay + dy * t), qz = pz - (az + dz * t);
    return qx * qx + qy * qy + qz * qz;
  }
  /* how much extra the bone holds the X-rays back at a point (in water units); 0 where there is no bone */
  function boneMu(x, y, z) {
    const ax = Math.abs(x);
    let mu = 0;
    const rho = Math.sqrt(x * x + z * z * INVB2);
    if (rho > 0.955 && rho < 1.045) {
      const th = Math.abs(Math.atan2(x, z / BD));
      /* the front part of a rib is mostly cartilage and holds back much less than the bony back part, as on a real film */
      if (th < 2.93) { const h = th < 1.4 ? 0.028 : RIB_HALF; for (let k = 0; k < 12; k++) { const r = RIBS[k]; if (th <= r.th0) continue; const q = Math.abs(y - ribY(r, th)) / h; if (q < 1) { mu = RIB_MU * (q > 0.55 ? 1.3 : 0.7) * (0.14 + 0.86 * clamp((th - 1.1) / 0.9, 0, 1)) * (1 - 0.6 * Math.exp(-(((th - 1.57) / 0.4) ** 2))); break; } } }
    }
    if (z < -0.33 && ax < 0.34) {
      const ph = (0.9525 - y) / 0.105, fr = ph - Math.floor(ph), disc = fr < 0.09 || fr > 0.91;
      const bx = x / 0.105, bz = (z + 0.47) / 0.088, d = bx * bx + bz * bz;
      if (d < 1) mu = Math.max(mu, disc ? 0.12 : (fr < 0.18 || fr > 0.82 ? 0.46 : 0.22) + (d > 0.72 ? 0.12 : 0)); /* bright end plates, dark disc spaces */
      const px = (ax - 0.058) / 0.024, py = (fr - 0.34) / 0.17, pd = px * px + py * py;
      if (pd < 1 && z < -0.52 && z > -0.60) mu = Math.max(mu, pd > 0.4 ? 0.95 : 0.3); /* the two pedicles, like a pair of eyes */
      const cx = x / 0.062, cz = (z + 0.606) / 0.05, e = cx * cx + cz * cz;
      if (e > 0.36 && e < 1) mu = Math.max(mu, 0.2);
      if (ax < 0.016 && z < -0.64 && z > -0.8 && fr > 0.5) mu = Math.max(mu, 0.4);
      if (ax > 0.05 && ax < 0.28 && Math.abs(z + 0.606) < 0.016 && fr > 0.38 && fr < 0.62) mu = Math.max(mu, 0.3);
    }
    if (z > 0.535 && z < 0.645 && y > -0.12 && y < 0.84 && ax < (y > 0.7 ? 0.12 : y > -0.04 ? 0.065 : 0.03)) mu = Math.max(mu, 0.18);
    if (y > 0.70) { const d2 = clavD2(ax, y, z); if (d2 < 0.039 * 0.039) mu = Math.max(mu, d2 > 0.024 * 0.024 ? 1.85 : 0.9); }
    if (z < -0.05 && rho > 1.05 && rho < 1.115 && ax > 0.55 && y > 0.1 && y < 0.9) {
      let inside = false, edge = 9;
      for (let i = 0, j = SCAP.length - 1; i < SCAP.length; j = i++) {
        const a = SCAP[i], b = SCAP[j];
        if ((a[1] > y) !== (b[1] > y) && ax < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        edge = Math.min(edge, segD2(ax, y, 0, a[0], a[1], 0, b[0], b[1], 0));
      }
      if (inside) mu = Math.max(mu, edge < 0.022 * 0.022 ? 0.85 : 0.22);
    }
    if (y > HUM[1] - HUM[3] && ax > HUM[0] - HUM[3]) { const d = Math.hypot(ax - HUM[0], y - HUM[1], z - HUM[2]) / HUM[3]; if (d < 1) mu = Math.max(mu, d > 0.82 ? 0.8 : 0.38); }
    return mu;
  }

  /* ---------- the volume: how much each little cube of the chest holds back the X-rays ---------- */
  const VX = M.grid.VX, X0 = -1.22, Y0 = -0.744, Z0 = -0.76, GX = 204, GY = 150, GZ = 128;
  const OFX = Math.round((X0 - M.grid.VOX0) / VX), OFY = Math.round((Y0 - M.grid.VOY0) / VX), OFZ = Math.round((Z0 - M.grid.VOZ0) / VX); /* shift to the airway/vessel volume */
  const NCX = GX >> 1, NCY = GY >> 1, NCZ = GZ >> 1, MU = 120; /* the stored number is 120 x the density relative to water */
  const VESSEL_MU = 1.04, WALL_K = 0.4;
  let BONE = null, boneJob = null;
  const CACHE = {};
  function boneBuilder() {
    const B = new Uint8Array(GX * GY * GZ); let iy = 0;
    const xs = new Float32Array(GX).map((_, i) => X0 + (i + 0.5) * VX), zs = new Float32Array(GZ).map((_, i) => Z0 + (i + 0.5) * VX);
    const o = [-0.25 * VX, 0.25 * VX];
    return {
      prog: () => iy / GY,
      step(ms) {
        const t0 = performance.now();
        for (; iy < GY; iy++) {
          const y = Y0 + (iy + 0.5) * VX;
          for (let iz = 0; iz < GZ; iz++) {
            const z = zs[iz], base = (iy * GZ + iz) * GX;
            for (let ix = 0; ix < GX; ix++) {
              const px = xs[ix], rho = Math.sqrt(px * px + z * z * INVB2), ax = Math.abs(px);
              const cand = (rho > 0.93 && rho < 1.12) || (ax > 1.02 && y > 0.6 && y < 0.86) || (z < -0.3 && ax < 0.36) || (z > 0.5 && ax < 0.16 && y > -0.2) || (y > 0.7 && y < 1.02 && clavD2(ax, y, z) < 0.0045);
              if (!cand) continue;
              let sum = 0;
              for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 2; c++) sum += boneMu(px + o[a], y + o[b], z + o[c]);
              B[base + ix] = Math.round(sum / 8 * MU);
            }
          }
          if (performance.now() - t0 > ms) { iy++; return false; }
        }
        BONE = B; return true;
      }
    };
  }
  function caseBuilder(k) {
    const s = M.xScene(k), V0 = M.emptyVol();
    const coarse = new Float32Array(NCX * NCY * NCZ), F = new Uint8Array(GX * GY * GZ);
    let phase = 0, cz = 0, cy = 0, fy = 0, V = null;
    const axis = (n, nc) => { const i0 = new Int32Array(n), w = new Float32Array(n); for (let i = 0; i < n; i++) { const t = (i - 0.5) / 2, c = Math.floor(t); const cc = clamp(c, 0, nc - 2); i0[i] = cc; w[i] = clamp(t - cc, 0, 1); } return { i0, w }; };
    const ax = axis(GX, NCX), ay = axis(GY, NCY), az = axis(GZ, NCZ);
    const copdK = s.copd ? 0.7 : 1;
    return {
      k, prog: () => phase === 0 ? 0 : phase === 1 ? 0.05 + 0.65 * (cz * NCY + cy) / (NCZ * NCY) : 0.7 + 0.3 * fy / GY,
      step(ms) {
        const t0 = performance.now();
        if (phase === 0) { V = M.ensureVol(s.vol); phase = 1; if (performance.now() - t0 > ms) return false; }
        if (phase === 1) {
          while (cz < NCZ) {
            const z = Z0 + (2 * cz + 1) * VX, y = Y0 + (2 * cy + 1) * VX, base = (cy * NCZ + cz) * NCX;
            for (let cx = 0; cx < NCX; cx++) {
              const px = X0 + (2 * cx + 1) * VX, hu = M.huAt(px, y, z, s, 0.5, V0);
              coarse[base + cx] = hu <= -1000 ? 0 : (hu + 1000) / 1000 * (px * px + z * z * INVB2 > 0.875 ? WALL_K : 1); /* a slim patient: the chest wall holds back less than the model's thick wall */
            }
            cy++; if (cy >= NCY) { cy = 0; cz++; }
            if (performance.now() - t0 > ms) return false;
          }
          phase = 2;
        }
        if (!BONE) return false;
        const B = BONE, VW = V.VW, LU = V.LU, NXv = M.grid.NX, NYv = M.grid.NY, NZv = M.grid.NZ;
        for (; fy < GY; fy++) {
          const y0 = ay.i0[fy], wy = ay.w[fy], ixv = fy + OFY;
          for (let iz = 0; iz < GZ; iz++) {
            const z0 = az.i0[iz], wz = az.w[iz];
            const r00 = (y0 * NCZ + z0) * NCX, r01 = (y0 * NCZ + z0 + 1) * NCX, r10 = ((y0 + 1) * NCZ + z0) * NCX, r11 = ((y0 + 1) * NCZ + z0 + 1) * NCX;
            const w00 = (1 - wy) * (1 - wz), w01 = (1 - wy) * wz, w10 = wy * (1 - wz), w11 = wy * wz;
            const base = (fy * GZ + iz) * GX, izv = iz + OFZ, vyOK = ixv >= 0 && ixv < NYv && izv >= 0 && izv < NZv;
            for (let ix = 0; ix < GX; ix++) {
              const c0 = ax.i0[ix], wx = ax.w[ix], c1 = c0 + 1;
              let d = (coarse[r00 + c0] * (1 - wx) + coarse[r00 + c1] * wx) * w00 + (coarse[r01 + c0] * (1 - wx) + coarse[r01 + c1] * wx) * w01 + (coarse[r10 + c0] * (1 - wx) + coarse[r10 + c1] * wx) * w10 + (coarse[r11 + c0] * (1 - wx) + coarse[r11 + c1] * wx) * w11;
              const bn = B[base + ix];
              if (d < 0.004 && !bn) { F[base + ix] = 0; continue; }
              if (vyOK) {
                const xv = ix + OFX;
                if (xv >= 0 && xv < NXv) {
                  const iv = (izv * NYv + ixv) * NXv + xv, vw = VW[iv], lu = LU[iv];
                  if (vw) { const q = Math.min(1, vw / 255 * copdK * 1.4); d += (VESSEL_MU - d) * q; }
                  if (lu) d *= 1 - lu / 255;
                }
              }
              const v = Math.round(d * MU + bn); F[base + ix] = v > 255 ? 255 : v;
            }
          }
          if (performance.now() - t0 > ms) { fy++; return false; }
        }
        CACHE[k] = F; return true;
      }
    };
  }

  /* ---------- the picture: add up the rays ---------- */
  const NCOL = 278, UC = 0.009, UMAX = NCOL * UC / 2, YT = 1.06, NROW = 191, NSTEP = Math.ceil(2.5 / VX);
  const NCV = 209, UVMAX = NCV * VX / 2; /* one ray per cube column, then the picture is smoothed up to NCOL columns */
  const tab = new Int32Array(NCV * NSTEP), cnt = new Int32Array(NCV);
  const SUMS = new Float32Array(GY * NCV), ATT = new Float32Array(NCOL * NROW), GRAY = new Float32Array(NCOL * NROW), TMP = new Float32Array(NCOL * NROW), BLUR = new Float32Array(NCOL * NROW);
  const CJ = new Int32Array(NCOL), CT_ = new Float32Array(NCOL);
  for (let c = 0; c < NCOL; c++) { const g = (-UMAX + (c + 0.5) * UC + UVMAX) / VX - 0.5, j = clamp(Math.floor(g), 0, NCV - 2); CJ[c] = j; CT_[c] = clamp(g - j, 0, 1); }
  function buildTable(yaw) {
    const ct = Math.cos(yaw), st = Math.sin(yaw), wm = 1.25;
    for (let c = 0; c < NCV; c++) {
      const u = -UVMAX + (c + 0.5) * VX; let n = 0;
      for (let i = 0; i < NSTEP; i++) {
        const w = -wm + (i + 0.5) * VX, px = u * ct - w * st, pz = u * st + w * ct, ix = Math.floor((px - X0) / VX), iz = Math.floor((pz - Z0) / VX);
        if (ix >= 0 && ix < GX && iz >= 0 && iz < GZ) tab[c * NSTEP + n++] = iz * GX + ix;
      }
      cnt[c] = n;
    }
  }
  const WIN = { lo: 0.12, hi: 1.5, gamma: 0.9 };
  function makeImage(vol, yaw, out) {
    buildTable(yaw);
    const k = VX / MU;
    for (let iy = 0; iy < GY; iy++) {
      const base = iy * GZ * GX, ob = iy * NCV;
      for (let c = 0; c < NCV; c++) { let s = 0; const o = c * NSTEP, n = cnt[c]; for (let j = 0; j < n; j++) s += vol[base + tab[o + j]]; SUMS[ob + c] = s * k; }
    }
    for (let r = 0; r < NROW; r++) {
      const y = YT - (r + 0.5) * UC, f = (y - Y0) / VX - 0.5, i0 = Math.floor(f), t = f - i0, o = r * NCOL;
      if (i0 < 0 || i0 >= GY - 1) { for (let c = 0; c < NCOL; c++) ATT[o + c] = 0; continue; }
      const a = i0 * NCV, b = a + NCV;
      for (let c = 0; c < NCOL; c++) { const j = CJ[c], tj = CT_[c]; ATT[o + c] = (SUMS[a + j] * (1 - tj) + SUMS[a + j + 1] * tj) * (1 - t) + (SUMS[b + j] * (1 - tj) + SUMS[b + j + 1] * tj) * t; }
    }
    /* grey level, then a little sharpening like the processing of a digital X-ray */
    const span = WIN.hi + 0.6 * Math.abs(Math.sin(yaw)) - WIN.lo; /* more exposure for the side view, as on a real lateral film */
    for (let i = 0; i < NCOL * NROW; i++) { const g = (ATT[i] - WIN.lo) / span; GRAY[i] = g < 0 ? 0 : g > 1 ? 1 : g; }
    const R = 3; /* box blur, across then down */
    for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) {
      let s = 0, n = 0; const o = r * NCOL;
      for (let dx = -R; dx <= R; dx++) { const cc = c + dx; if (cc < 0 || cc >= NCOL) continue; s += GRAY[o + cc]; n++; }
      TMP[o + c] = s / n;
    }
    for (let r = 0; r < NROW; r++) for (let c = 0; c < NCOL; c++) {
      let s = 0, n = 0;
      for (let dy = -R; dy <= R; dy++) { const rr = r + dy; if (rr < 0 || rr >= NROW) continue; s += TMP[rr * NCOL + c]; n++; }
      BLUR[r * NCOL + c] = s / n;
    }
    const d = out.data;
    for (let i = 0; i < NCOL * NROW; i++) {
      let g = GRAY[i] + 0.9 * (GRAY[i] - BLUR[i]);
      g = g < 0 ? 0 : g > 1 ? 1 : g;
      g = Math.pow(g, WIN.gamma);
      const nz = ((Math.imul(i, 2654435761) >>> 0) / 4294967296 - 0.5) * 0.035;
      const v = clamp((g + (g > 0.02 ? nz : 0)) * 255, 0, 255), o = i * 4;
      d[o] = v; d[o + 1] = v; d[o + 2] = v * 0.99 + 1; d[o + 3] = 255;
    }
  }

  const LABEL = { name: 'Dr. KHOEURN Davin', role: 'Pulmonologist', app: 'Dr.Share Chest Atlas', what: 'Chest X-ray' };
  const GOOD = () => { try { sound.play('good'); } catch (e) { /* no sound */ } }, BAD = () => { try { sound.play('bad'); } catch (e) { /* no sound */ } };

  /* still films for the lessons (lessonpics.js): the same chest and the same rays as this page */
  const stillJobs = {};
  window.XRAYMODEL = {
    NM, CASES, W: NCOL, H: NROW,
    /* builds the chest for this case a little at a time; true when it is ready */
    step(scen, ms) {
      if (!BONE) { if (!boneJob) boneJob = boneBuilder(); if (boneJob.step(ms)) boneJob = null; return false; }
      if (CACHE[scen]) return true;
      const j = stillJobs[scen] || (stillJobs[scen] = caseBuilder(scen));
      if (j.step(ms)) delete stillJobs[scen];
      return !!CACHE[scen];
    },
    image(scen, yaw, out) { makeImage(CACHE[scen], yaw, out); },
    /* where a point of the chest lands on the film, as parts of its width and height */
    spot: (X, Y, Z, yaw) => [(X * Math.cos(yaw) + Z * Math.sin(yaw) + UMAX) / UC / NCOL, (YT - Y) / UC / NROW],
    rib: () => [-0.909, ribY(RIBS[2], 2.0), BD * Math.cos(2.0)]
  };

  views.chestx = main => {
    const state = { scen: 'normal', quiz: false, target: null, picked: null, right: 0, total: 0, labels: false };
    const cam = { yaw: 0, pitch: 0.2, ty: null, tp: null };
    let auto = false, drag = null, alive = true, raf = 0, last3 = 0, job = null, drawnYaw = 99, drawnCase = '', viewKey = '', lastSlider = 0, redraw = true;
    const wrap = a => a - TAU * Math.round(a / TAU);

    const mkCanvas = () => h('canvas', { class: 'lus-3d', tabindex: 0, role: 'img', 'aria-label': 'Interactive 3D chest with the X-ray beam and plate. Drag to turn it.' });
    let c3 = mkCanvas();
    /* the shaded WebGL chest (chest3d.js); where WebGL is missing the older flat drawing below is used */
    let g3 = null;
    try { g3 = window.Chest3D ? window.Chest3D.create(c3, { ribs: ribLists, vert: VERT_Y, dist: 6.0, organsUp: 0.1 }) : null; } catch (err) { g3 = null; }
    if (!g3) c3 = mkCanvas();
    const tubeLab = g3 ? h('span', { class: 'cts-lab', style: 'display:none', 'aria-hidden': 'true' }, x('tube')) : null, plateLab = g3 ? h('span', { class: 'cts-lab', style: 'display:none', 'aria-hidden': 'true' }, x('plate')) : null;
    const stage = g3 ? h('div', { class: 'cts-stage' }, c3, tubeLab, plateLab) : c3;
    let bgAt = 0, bgCol = [0.93, 0.95, 0.98], lastSig = '';
    const cs = h('canvas', { class: 'cts-slice', role: 'img', 'aria-label': 'Simulated chest X-ray' });
    const small = document.createElement('canvas'); small.width = NCOL; small.height = NROW;
    const sctx = small.getContext('2d'), ctx3 = g3 ? null : c3.getContext('2d'), ctxS = cs.getContext('2d');
    cs.width = NCOL * 2; cs.height = NROW * 2;
    const img = sctx.createImageData(NCOL, NROW);
    const caseBar = h('div', { class: 'lus-bar' }), quizBar = h('div', { class: 'lus-bar' }), infoBox = h('div', { class: 'lus-find' });
    const viewLine = h('h3', { style: 'margin:0' });
    const angleVal = h('span', { class: 'muted small' });
    const slider = h('input', { type: 'range', class: 'cts-range', min: '-180', max: '180', step: '1', value: '0', 'aria-label': 'Angle of the X-ray beam', oninput: e => { cam.yaw = (+e.target.value) * Math.PI / 180; cam.ty = null; cam.tp = null; auto = false; syncView(); } });
    const autoBtn = h('button', { type: 'button', class: 'chip', onclick: () => { auto = !auto; cam.ty = null; syncView(); } }, x('auto'));
    const turnTo = yaw => { cam.ty = yaw; cam.tp = 0.2; auto = false; syncView(); };
    const viewBar = h('div', { class: 'lus-bar' },
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(0) }, x('vPA')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-Math.PI / 2) }, x('vLL')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI / 2) }, x('vRL')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI) }, x('vAP')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-0.75) }, x('vOb')), autoBtn);
    function syncView() { autoBtn.classList.toggle('on', auto); }

    function buildCaseBar() {
      caseBar.textContent = '';
      if (state.quiz) caseBar.append(h('span', { class: 'muted small' }, x('quizNote')));
      else caseBar.append(h('span', { class: 'muted small' }, x('case') + ':'), SC.map(k => h('button', { type: 'button', class: 'chip' + (state.scen === k ? ' on' : ''), onclick: () => chooseCase(k) }, L(CASES[k].name))));
      caseBar.append(h('button', { type: 'button', class: 'chip', onclick: randomCase }, '🎲 ' + x('random')));
    }
    function buildQuizBar() {
      quizBar.textContent = '';
      quizBar.append(h('button', { type: 'button', class: 'chip' + (state.quiz ? ' on' : ''), onclick: toggleQuiz }, state.quiz ? x('quizOff') : x('quiz')));
      if (!state.quiz || state.picked) quizBar.append(h('button', { type: 'button', class: 'chip' + (state.labels ? ' on' : ''), onclick: () => { state.labels = !state.labels; redraw = true; buildQuizBar(); } }, state.labels ? x('namesOff') : x('names')));
    }
    function buildInfo() {
      infoBox.textContent = '';
      const cdef = CASES[state.quiz ? (state.picked ? state.target : null) : state.scen];
      const detail = c => [h('h3', {}, L(c.name)), h('b', { class: 'small' }, x('see')), h('ul', {}, c.see.map(s => h('li', {}, L(s)))), h('b', { class: 'small' }, x('means')), h('p', {}, L(c.means))];
      if (!state.quiz) {
        infoBox.append(detail(cdef), h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn', onclick: () => turnTo(cdef.yaw) }, x('go')), h('button', { type: 'button', class: 'btn', onclick: () => turnTo(-Math.PI / 2) }, x('goSide'))));
      } else if (!state.picked) {
        infoBox.append(h('h3', {}, x('whatDx')), h('div', { class: 'lus-q' }, SC.map(k => h('button', { type: 'button', class: 'btn', onclick: () => pick(k) }, L(CASES[k].name)))), state.total ? h('p', { class: 'muted small' }, x('score') + ': ' + state.right + ' / ' + state.total) : null);
      } else {
        const ok = state.picked === state.target;
        infoBox.append(h('p', { class: ok ? 'lus-ok' : 'lus-no' }, ok ? '✓ ' + x('correct') : '✗ ' + x('notQuite')), detail(CASES[state.target]),
          h('div', { class: 'row' }, h('button', { type: 'button', class: 'btn primary', onclick: nextQuiz }, x('nextCase')), h('span', { class: 'muted small' }, x('score') + ': ' + state.right + ' / ' + state.total)));
      }
      infoBox.append(h('p', { class: 'source' }, x('disclaimer')), h('p', { class: 'muted small' }, x('grayNote')), h('p', { class: 'muted small' }, x('realNote')));
    }
    function pick(k) { state.picked = k; state.total++; if (k === state.target) { state.right++; GOOD(); } else BAD(); buildInfo(); buildQuizBar(); }
    function newTarget() { let k; do { k = SC[Math.floor(Math.random() * SC.length)]; } while (k === state.target && SC.length > 1); state.target = k; state.scen = k; state.picked = null; state.labels = false; redraw = true; turnTo(0); }
    function nextQuiz() { newTarget(); refreshAll(); }
    function toggleQuiz() {
      state.quiz = !state.quiz; state.right = 0; state.total = 0; state.picked = null;
      if (state.quiz) newTarget(); else { state.scen = 'normal'; state.target = null; }
      refreshAll();
    }
    function chooseCase(k) { state.scen = k; redraw = true; turnTo(CASES[k].yaw); refreshAll(); }
    function randomCase() {
      if (state.quiz) { nextQuiz(); return; }
      let k; do { k = SC[Math.floor(Math.random() * SC.length)]; } while (k === state.scen); chooseCase(k);
    }
    function refreshAll() { buildCaseBar(); buildQuizBar(); buildInfo(); redraw = true; }

    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('p', { class: 'lus-credit', 'data-notr': true }, LABEL.app + ' · ' + LABEL.name + ', ' + LABEL.role + ' · ' + LABEL.what), h('span', { class: 'tag draft' }, x('draft'))),
      h('div', { class: 'lus-split' },
        h('section', { class: 'card' }, caseBar, stage, h('p', { class: 'muted small' }, x('hint')), viewBar, h('div', { class: 'row', style: 'align-items:center;gap:8px' }, h('b', { class: 'small' }, x('angle')), angleVal), slider),
        h('section', { class: 'card' }, viewLine, cs, quizBar, infoBox)));
    /* ---------- the X-ray picture on the page ---------- */
    function viewNameKey(yaw) {
      const a = Math.abs(yaw);
      return a < 0.12 ? 'nPA' : a > Math.PI - 0.12 ? 'nAP' : Math.abs(yaw - Math.PI / 2) < 0.12 ? 'nRL' : Math.abs(yaw + Math.PI / 2) < 0.12 ? 'nLL' : 'nOb';
    }
    function pill(ctx, txt, px, py, align, color, size) {
      ctx.font = 'bold ' + size + 'px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = align;
      const w = ctx.measureText(txt).width + 12, x0 = align === 'left' ? px - 6 : align === 'right' ? px - w + 6 : px - w / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x0, py - size * 0.75, w, size * 1.5); ctx.fillStyle = color; ctx.fillText(txt, px, py);
    }
    /* Gray's Basic Anatomy Figs 3.50 and 3.61: names on the front view (PA or AP) and the side view, put where each structure lands on this picture */
    function drawNames(yaw, flip) {
      const key = viewNameKey(yaw); if (key === 'nOb') return;
      const W2 = cs.width, H2 = cs.height, fs = clamp(0.68 / ((cs.clientWidth || W2) / W2), 1, 1.5), ct = Math.cos(yaw), st = Math.sin(yaw);
      const sc = M.xScene(state.scen), PL = sc.lung, list = [], HC = M.HC;
      const at = (k, X, Y, Z) => { const u = X * ct + Z * st; let ax = (u + UMAX) / UC * (W2 / NCOL); if (flip) ax = W2 - ax; list.push({ k, ax: clamp(ax, 10, W2 - 10), ay: clamp((YT - Y) / UC * (H2 / NROW), 10, H2 - 10), txt: L(NM[k]) }); };
      if (key === 'nPA' || key === 'nAP') {
        const dR = PL.R.dome, dL = PL.L.dome, rb = RIBS[4];
        at('trachea', 0, 0.84, -0.2); at('clavicle', 0.52, 0.885, 0.31); at('rib', -0.909, ribY(rb, 2.0), BD * Math.cos(2.0));
        at('svc', -0.13, 0.40, 0.10); at('arch', 0.14, 0.59, -0.28); at('pt', 0.12, 0.26, 0.21);
        at('ra', -0.12, -0.02, 0.2); at('lv', 0.40, -0.08, 0.2);
        at('rdome', -0.52, dR.apex - 0.01, 0.05); at('ldome', 0.55, dL.apex - 0.01, 0.05); at('cdr', 0.90, M.domeY(dL, 0.90, -0.02), -0.02);
      } else { at('rv', HC[0], HC[1] - 0.02, HC[2] + 0.22); at('la', HC[0], HC[1] + 0.12, HC[2] - 0.2); }
      const left = list.filter(o => o.ax < W2 / 2).sort((a, b) => a.ay - b.ay), right = list.filter(o => o.ax >= W2 / 2).sort((a, b) => a.ay - b.ay);
      const place = (arr, isLeft) => {
        const bh = 22 * fs, fz = 14 * fs, sp = 26 * fs, mg = 38 * Math.min(fs, 1.3);
        ctxS.font = 'bold ' + fz + 'px system-ui, sans-serif';
        arr.forEach(o => { o.w = ctxS.measureText(o.txt).width + 14 * fs; o.tx = isLeft ? mg : W2 - mg - o.w; o.under = isLeft ? o.ax < o.tx + o.w + 10 : o.ax > o.tx - 10; o.ty = o.under ? o.ay - 30 * fs : o.ay; });
        const top = 52 * fs, bot = H2 - 36 * fs;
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
    function decorate(yaw, flip) {
      const W2 = cs.width, H2 = cs.height, fs = clamp(0.68 / ((cs.clientWidth || W2) / W2), 1, 1.5), ct = Math.cos(yaw), st = Math.sin(yaw);
      let psz = 14 * fs, t1 = LABEL.name + ' · ' + LABEL.role;
      const need = (a, b, sz) => { ctxS.font = 'bold ' + sz + 'px system-ui, sans-serif'; return ctxS.measureText(a).width + ctxS.measureText(b).width + 56; };
      if (need(t1, LABEL.app, psz) > W2) t1 = LABEL.name;
      while (need(t1, LABEL.app, psz) > W2 && psz > 10) psz -= 1;
      pill(ctxS, t1, 10, psz * 1.15, 'left', '#fff', psz); pill(ctxS, LABEL.app, W2 - 10, psz * 1.15, 'right', '#5eead4', psz);
      pill(ctxS, x('sim'), W2 - 10, H2 - 14 * fs, 'right', '#fb923c', 15 * fs);
      pill(ctxS, LABEL.what + ' · ' + L(TXT[viewNameKey(yaw)]).split(' (')[0], 10, H2 - 14 * fs, 'left', '#e2e8f0', 14 * fs);
      /* the lead letters on the film: R and L at the sides of the patient, as on a real X-ray */
      const letter = (t, px, py) => { ctxS.font = 'bold ' + 30 * Math.min(fs, 1.3) + 'px system-ui, sans-serif'; ctxS.textAlign = 'center'; ctxS.textBaseline = 'middle'; ctxS.lineWidth = 4; ctxS.strokeStyle = 'rgba(0,0,0,0.8)'; ctxS.strokeText(t, px, py); ctxS.fillStyle = '#fde68a'; ctxS.fillText(t, px, py); };
      const lm = 34 * Math.min(fs, 1.3), ly = H2 * 0.30;
      if (Math.abs(ct) > 0.7) { const rightOnLeft = ct > 0 || flip; letter('R', rightOnLeft ? lm : W2 - lm, ly); letter('L', rightOnLeft ? W2 - lm : lm, ly); }
      else { letter(st > 0 ? 'R' : 'L', lm, ly); const fr = (t, px) => pill(ctxS, t, px, H2 * 0.5, 'center', '#5eead4', 13 * fs); fr(x('front'), st > 0 ? W2 - 44 * fs : 44 * fs); fr(x('back'), st > 0 ? 44 * fs : W2 - 44 * fs); }
    }
    function drawBlank(msg, p) {
      ctxS.fillStyle = '#000'; ctxS.fillRect(0, 0, cs.width, cs.height);
      ctxS.fillStyle = '#5eead4'; ctxS.font = 'bold ' + 16 * clamp(0.68 / ((cs.clientWidth || cs.width) / cs.width), 1, 1.5) + 'px system-ui, sans-serif'; ctxS.textAlign = 'center'; ctxS.textBaseline = 'middle';
      ctxS.fillText(msg + ' ' + Math.round(p * 100) + '%', cs.width / 2, cs.height / 2);
    }
    function drawXray() {
      const yaw = wrap(cam.yaw), vol = CACHE[state.scen];
      makeImage(vol, yaw, img); sctx.putImageData(img, 0, 0);
      ctxS.imageSmoothingEnabled = true; ctxS.imageSmoothingQuality = 'high';
      /* a real AP film is shown with the patient's right on the viewer's left (Gray Fig 3.50), so the exact AP view is drawn mirrored */
      const flip = viewNameKey(yaw) === 'nAP';
      if (flip) { ctxS.save(); ctxS.translate(cs.width, 0); ctxS.scale(-1, 1); ctxS.drawImage(small, 0, 0, cs.width, cs.height); ctxS.restore(); } else ctxS.drawImage(small, 0, 0, cs.width, cs.height);
      decorate(yaw, flip);
      if (state.labels && (!state.quiz || state.picked)) drawNames(yaw, flip);
      drawnYaw = yaw; drawnCase = state.scen; redraw = false;
      const vk = viewNameKey(yaw);
      viewLine.textContent = L(TXT[vk]) + (vk === 'nOb' ? ' · ' + Math.round(yaw * 180 / Math.PI) + '°' : '');
    }
    function work(ms) {
      const k = state.scen;
      if (!BONE) { if (!boneJob) boneJob = boneBuilder(); if (boneJob.step(ms)) boneJob = null; return 'bone'; }
      if (!CACHE[k]) { if (!job || job.k !== k) job = caseBuilder(k); if (job.step(ms)) job = null; return CACHE[k] ? 'done' : 'case'; }
      return '';
    }
    function prefetch(ms) {
      if (job && CACHE[job.k]) job = null;
      if (!job) { const k = SC.find(q => !CACHE[q]); if (!k) return; job = caseBuilder(k); }
      if (job.step(ms)) job = null;
    }

    /* ---------- 3D drawing ---------- */
    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(200, Math.round(c3.clientWidth * dpr)), hh = Math.round(w * 0.86);
      if (c3.width !== w || c3.height !== hh) { c3.width = w; c3.height = hh; }
    }
    function xpatch(scen, side, px, py, pz) {
      if (scen === 'effusion') return side === 1 && py < M.effLvl(Math.sqrt(px * px + pz * pz * INVB2)) ? [96, 150, 214] : null;
      return M.patch3(scen, side, px, py, pz);
    }
    /* the shaded WebGL chest: drawn again only when something changed. The X-ray tube sits behind the chest and the plate in front of it, in the direction we look from. */
    function render3() {
      if (!g3) { render3flat(); return; }
      fit();
      const W = c3.width, H = c3.height, hide = state.quiz && !state.picked, light = document.documentElement.dataset.theme === 'light', now = performance.now();
      if (now - bgAt > 400) { bgAt = now; const mm = /rgba?\(([^)]+)\)/.exec(getComputedStyle(c3).backgroundColor || ''); if (mm) { const p = mm[1].split(',').map(Number); if (p.length >= 3 && p.every(v => v === v)) bgCol = [p[0] / 255, p[1] / 255, p[2] / 255]; } }
      const sig = [cam.yaw.toFixed(3), cam.pitch.toFixed(3), state.scen, hide, W, H, bgCol.join(), light, g3.version].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      g3.setCase({ S: M.xScene(state.scen), scen: state.scen, hide, key: state.scen, patch: (side, v) => xpatch(state.scen, side, v[0], v[1], v[2]) });
      const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), hd = [-sy, 0, cy], rt = [cy, 0, sy], PW = 0.95, PY0 = -0.68, PY1 = 1.08;
      const tubeP = [hd[0] * -1.55, 0.2, hd[2] * -1.55], corner = (u, y) => [rt[0] * u + hd[0] * PW, y, rt[2] * u + hd[2] * PW];
      const cs4 = [corner(-1.3, PY0), corner(1.3, PY0), corner(1.3, PY1), corner(-1.3, PY1)], tealC = light ? [0.055, 0.58, 0.53] : [0.37, 0.92, 0.83];
      const solid = [{ t: 'ball', c: tubeP, r: 0.075, col: [0.98, 0.57, 0.24] }], over = [], fill = [{ t: 'quad', p: cs4, col: tealC }];
      cs4.forEach((c, i) => { solid.push({ t: 'line', a: tubeP, b: c, r: 0.008, col: tealC, dash: [0.09, 0.08] }); over.push({ t: 'line', a: c, b: cs4[(i + 1) % 4], r: 0.011, col: tealC }); });
      g3.draw({ yaw: cam.yaw, pitch: cam.pitch, plane: 'ax', lvl: 0, cut: false, see: false, map: [0, 1, 0, 1], bg: bgCol, noSheet: true, dyn: { solid, over, fill, fillA: 0.13 } });
      const sw = c3.clientWidth, sh = c3.clientHeight, put = (el, q, dx, dy) => { if (!q) { el.style.display = 'none'; return; } const w = el.offsetWidth || 60; el.style.display = ''; el.style.left = Math.max(w / 2, Math.min(sw - w / 2, q.x + dx)).toFixed(1) + 'px'; el.style.top = Math.max(10, Math.min(sh - 10, q.y + dy)).toFixed(1) + 'px'; };
      put(tubeLab, g3.project(tubeP), 0, -22); put(plateLab, g3.project(cs4[1]), -34, 16);
    }
    function render3flat() {
      fit();
      const W = c3.width, H = c3.height, ctx = ctx3, light = document.documentElement.dataset.theme === 'light', s = M.xScene(state.scen), quiz = state.quiz && !state.picked;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), D = 3.6, f = W * 1.15, ox = W / 2, oy = H * 0.5 + 0.045 * (f / D);
      const P = (px, py, pz) => { py -= 0.17; const x1 = px * cy + pz * sy, z1 = -px * sy + pz * cy, y2 = py * cp - z1 * sp, z2 = py * sp + z1 * cp, k = f / (D - z2); return [ox + x1 * k, oy - y2 * k, z2, k, x1, y2]; };
      const Q = (u, y, w) => P(u * cy - w * sy, y, u * sy + w * cy); /* a point given in the plate's own directions: across, up, toward the viewer (cy, sy are the turn of the chest, so this undoes it) */
      const teal = light ? '14,148,136' : '94,234,212';
      /* the X-ray tube and the beam, behind the chest */
      const PW = 0.95, tubeP = Q(0, 0.2, -1.55), corners = [[-1.3, -0.68], [1.3, -0.68], [1.3, 1.08], [-1.3, 1.08]].map(c => Q(c[0], c[1], PW));
      ctx.save(); ctx.setLineDash([6, 7]); ctx.strokeStyle = 'rgba(' + teal + ',0.55)'; ctx.lineWidth = Math.max(1.5, W / 420);
      corners.forEach(c => { ctx.beginPath(); ctx.moveTo(tubeP[0], tubeP[1]); ctx.lineTo(c[0], c[1]); ctx.stroke(); }); ctx.restore();
      ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(tubeP[0], tubeP[1], Math.max(6, tubeP[3] * 0.07), 0, TAU); ctx.fill();
      ctx.font = 'bold ' + Math.max(11, W / 50) + 'px system-ui, sans-serif'; ctx.fillStyle = light ? '#7c2d12' : '#fdba74'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillText(x('tube'), tubeP[0], tubeP[1] - Math.max(9, tubeP[3] * 0.09));
      const items = [], ribRGB = light ? '150,120,80' : '226,208,170';
      const shaded = (m, base, side) => {
        const pv = m.verts.map(v => P(v[0], v[1], v[2]));
        for (let j = 0; j < m.nv; j++) for (let i = 0; i < m.nu; i++) {
          const ia = j * m.nu + i, ib = j * m.nu + (i + 1) % m.nu, ic = (j + 1) * m.nu + (i + 1) % m.nu, id = (j + 1) * m.nu + i, a = pv[ia], b = pv[ib], c = pv[ic], d = pv[id];
          const ux = b[4] - a[4], uy = b[5] - a[5], uz = b[2] - a[2], vx = d[4] - a[4], vy = d[5] - a[5], vz = d[2] - a[2];
          const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
          const sh = 0.5 + 0.5 * Math.abs((nx * 0.3 + ny * 0.5 + nz * 0.8) / nl / 0.99);
          let col = base;
          if (side && !quiz) { const va = m.verts[ia], vc = m.verts[ic], pc = xpatch(state.scen, side, (va[0] + vc[0]) / 2, (va[1] + vc[1]) / 2, (va[2] + vc[2]) / 2); if (pc) col = pc; }
          const r = Math.min(255, Math.round(col[0] * sh)), g = Math.min(255, Math.round(col[1] * sh)), bl = Math.min(255, Math.round(col[2] * sh));
          items.push([(a[2] + b[2] + c[2] + d[2]) / 4, () => { ctx.fillStyle = ctx.strokeStyle = 'rgba(' + r + ',' + g + ',' + bl + ',0.92)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath(); ctx.fill(); ctx.stroke(); }]);
        }
      };
      shaded(M.meshFor(1, s), [232, 150, 160], 1); shaded(M.meshFor(2, s), [226, 146, 166], 2); shaded(M.heartMesh(), [196, 70, 82], 0);
      const seg = (p, q, width, rgb, alpha) => { const a = P(p[0], p[1], p[2]), b = P(q[0], q[1], q[2]); items.push([(a[2] + b[2]) / 2, () => { ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha + ')'; ctx.lineWidth = Math.max(1.5, a[3] * width); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); };
      RIBS.forEach(r => [-1, 1].forEach(sd => {
        let prev = null;
        for (let th = r.th0; th <= 2.93 + 1e-6; th += 0.16) { const t2 = Math.min(th, 2.93), cur = P(sd * Math.sin(t2), ribY(r, t2), BD * Math.cos(t2)); if (prev) { const a = prev, b = cur; items.push([(a[2] + b[2]) / 2, () => { const al = Math.max(0.25, Math.min(0.95, 0.6 + (a[2] + b[2]) * 0.3)); ctx.strokeStyle = 'rgba(' + ribRGB + ',' + al + ')'; ctx.lineWidth = Math.max(1.5, a[3] * 0.02); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }]); } prev = cur; }
      }));
      for (let yy = 0.84; yy > -0.12; yy -= 0.12) seg([0, yy, BD * 0.97], [0, yy - 0.1, BD * 0.97], 0.045, ribRGB, 0.9);
      for (let n = 0; n < 12; n++) { const yy = 0.9525 - 0.105 * n - 0.0075; seg([0, yy, -0.47], [0, yy - 0.088, -0.47], 0.1, ribRGB, 0.85); }
      [-1, 1].forEach(sd => seg([sd * 0.05, 0.80, 0.52], [sd * 1.0, 0.97, 0.10], 0.03, ribRGB, 0.9));
      const tagRGB = { 4: '220,80,80', 5: '90,120,225', 6: '130,140,240', 8: '235,175,120' };
      M.CAPS.forEach(c => { if (tagRGB[c[7]]) seg([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[9] * 1.9, tagRGB[c[7]], 0.9); });
      M.getTree().forEach(sg => { if (sg.gen <= 2 && !sg.fill) seg(sg.a, sg.b, sg.r * 2, '120,175,225', 0.95); });
      items.sort((u, v) => u[0] - v[0]);
      for (const it of items) it[1]();
      /* the plate, in front of the chest */
      ctx.beginPath(); corners.forEach((p, i) => { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath();
      ctx.fillStyle = 'rgba(' + teal + ',0.13)'; ctx.fill(); ctx.strokeStyle = 'rgba(' + teal + ',0.95)'; ctx.lineWidth = Math.max(2, W / 260); ctx.stroke();
      const pc = Q(1.3, -0.68, PW); ctx.font = 'bold ' + Math.max(11, W / 50) + 'px system-ui, sans-serif'; ctx.fillStyle = light ? '#0f766e' : '#5eead4'; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText(x('plate'), pc[0] - 4, pc[1] + 4);
    }

    /* ---------- pointer: drag to turn ---------- */
    c3.addEventListener('pointerdown', e => { try { c3.setPointerCapture(e.pointerId); } catch (err) { /* ok */ } drag = { x: e.clientX, y: e.clientY, yaw: cam.yaw, pitch: cam.pitch }; cam.ty = null; cam.tp = null; auto = false; syncView(); });
    c3.addEventListener('pointermove', e => { if (!drag) return; cam.yaw = drag.yaw + (e.clientX - drag.x) * 0.011; cam.pitch = Math.max(-0.4, Math.min(1.0, drag.pitch + (e.clientY - drag.y) * 0.008)); });
    const endDrag = () => { drag = null; };
    c3.addEventListener('pointerup', endDrag); c3.addEventListener('pointercancel', endDrag);
    c3.addEventListener('keydown', e => {
      const k = e.key; if (k === 'ArrowLeft') cam.yaw -= 0.15; else if (k === 'ArrowRight') cam.yaw += 0.15; else if (k === 'ArrowUp') cam.pitch = Math.max(-0.4, cam.pitch - 0.1); else if (k === 'ArrowDown') cam.pitch = Math.min(1.0, cam.pitch + 0.1); else return;
      e.preventDefault(); cam.ty = null; auto = false; syncView();
    });

    refreshAll();
    /* ---------- the loop ---------- */
    function frame(ts) {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      if (cam.ty !== null) { const d = wrap(cam.ty - cam.yaw); cam.yaw += d * 0.16; if (Math.abs(d) < 0.004) { cam.yaw = cam.ty; cam.ty = null; } }
      if (cam.tp !== null) { const d = cam.tp - cam.pitch; cam.pitch += d * 0.16; if (Math.abs(d) < 0.004) { cam.pitch = cam.tp; cam.tp = null; } }
      if (auto && !drag) cam.yaw += 0.007;
      if (ts - last3 > 30) { last3 = ts; render3(); }
      const yaw = wrap(cam.yaw);
      if (ts - lastSlider > 100 && document.activeElement !== slider) { lastSlider = ts; const dg = Math.round(yaw * 180 / Math.PI); if (+slider.value !== dg) slider.value = String(dg); angleVal.textContent = dg + '°'; }
      const state0 = work(11);
      if (!CACHE[state.scen]) { drawBlank(x('making'), BONE ? (job ? job.prog() : 0) : (boneJob ? boneJob.prog() * 0.1 : 0)); redraw = true; return; }
      if (state0 === 'done' || redraw || drawnCase !== state.scen || Math.abs(yaw - drawnYaw) > 0.003) drawXray();
      else if (!drag && ts > 0) prefetch(7);
    }
    raf = requestAnimationFrame(frame);
    return () => { alive = false; cancelAnimationFrame(raf); if (g3) g3.dispose(); };
  };
})();
