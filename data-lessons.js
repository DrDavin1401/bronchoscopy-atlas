/* Words of the CT and chest X-ray lessons: [English, Khmer, French]. Written for this app; Khmer and French are drafts.
   "more" = the matching page of The Radiology Assistant (a link only). */
window.LESSONS = (() => {
  const XB = '/chest/chest-x-ray/basic-interpretation', XD = '/chest/chest-x-ray/lung-disease', HR = '/chest/hrct/basic-interpretation';
  const TRYX = ['#/chestx', ['Try it in Chest X-ray 3D', 'សាកក្នុង X-ray ទ្រូង 3D', 'Essayer en radiographie 3D']];
  const TRYC = ['#/chestct', ['Try it in Chest scan 3D', 'សាកក្នុង CT ទ្រូង 3D', 'Essayer en scanner 3D']];

  const xr = [
    { id: 'xr-quality', t: ['Is the film good enough?', 'រូបថតល្អគ្រប់គ្រាន់ឬទេ?', 'Le cliché est-il bon ?'],
      intro: ['Before looking for disease, spend a few seconds on the film itself. A poor film can create disease that is not there, or hide disease that is.', 'មុននឹងរកជំងឺ ចំណាយពេលពីរបីវិនាទីពិនិត្យរូបថតសិន។ រូបថតមិនល្អ អាចបង្កើតជំងឺដែលគ្មាន ឬលាក់ជំងឺដែលមាន។', 'Avant de chercher une maladie, examinez le cliché quelques secondes. Un mauvais cliché peut créer une maladie absente ou en cacher une.'],
      pics: [{ d: 'rotation' }, { real: 'real-xr-normal-pa.jpg' }],
      points: [
        ['Name, date and side marker: confirm this is the right patient and the right side.', 'ឈ្មោះ កាលបរិច្ឆេទ និងសញ្ញាខាង៖ បញ្ជាក់ថាត្រូវអ្នកជំងឺ និងត្រូវខាង។', 'Nom, date et repère de côté : bon patient et bon côté.'],
        ['PA or AP? An AP (bedside) film makes the heart and mediastinum look wider.', 'PA ឬ AP? រូប AP (ថតលើគ្រែ) ធ្វើឲ្យបេះដូង និង mediastinum មើលទៅធំជាង។', 'PA ou AP ? Un cliché AP (au lit) élargit le cœur et le médiastin.'],
        ['Rotation: the spine tip should sit midway between the inner ends of the collar bones.', 'ការបង្វិល៖ ចុងឆ្អឹងខ្នងគួរនៅចំកណ្ដាលរវាងចុងខាងក្នុងនៃឆ្អឹងដងកាំបិត។', 'Rotation : l\'épineuse doit être à égale distance des bords internes des clavicules.'],
        ['Breath in: about 6 front ribs (9–10 back ribs) should show above the diaphragm.', 'ការដកដង្ហើមចូល៖ គួរឃើញឆ្អឹងជំនីរខាងមុខប្រហែល 6 (ខាងក្រោយ 9–10) ពីលើសន្ទះទ្រូង។', 'Inspiration : environ 6 côtes antérieures (9–10 postérieures) au-dessus du diaphragme.'],
        ['Exposure: the spine should be just visible behind the heart.', 'កម្រិតពន្លឺ៖ គួរឃើញឆ្អឹងខ្នងបន្តិចនៅក្រោយបេះដូង។', 'Pénétration : le rachis doit se deviner derrière le cœur.'],
        ['Nothing cut off: both lung tops and both side angles are on the film.', 'គ្មានកាត់ដាច់៖ ឃើញកំពូលសួត និងមុំសងខាងទាំងពីរ។', 'Rien de coupé : les deux sommets et les deux angles latéraux sont visibles.']
      ],
      remember: ['A weak breath in crowds the lung bases and can look like pneumonia or a big heart.', 'ការដកដង្ហើមចូលមិនគ្រប់ ធ្វើឲ្យបាតសួតជិតគ្នា ហើយអាចមើលទៅដូចរលាកសួត ឬបេះដូងធំ។', 'Une inspiration insuffisante tasse les bases et peut simuler une pneumonie ou un gros cœur.'],
      q: { ask: ['On an AP bedside film the heart looks large. What is the best reading?', 'លើរូប AP ថតលើគ្រែ បេះដូងមើលទៅធំ។ គួរអានយ៉ាងណា?', 'Sur un cliché AP au lit, le cœur paraît gros. Quelle lecture ?'],
        opts: [['The patient has an enlarged heart', 'អ្នកជំងឺមានបេះដូងធំ', 'Le patient a une cardiomégalie'], ['AP films magnify the heart, so size cannot be judged from this alone', 'រូប AP ពង្រីកបេះដូង ដូច្នេះមិនអាចវាយតម្លៃទំហំពីរូបនេះតែមួយបានទេ', 'L\'incidence AP agrandit le cœur : on ne peut pas conclure sur ce seul cliché'], ['The heart is certainly normal', 'បេះដូងប្រាកដជាធម្មតា', 'Le cœur est forcément normal']], right: 1,
        why: ['The heart is far from the detector on an AP film, so its shadow is magnified.', 'លើរូប AP បេះដូងនៅឆ្ងាយពីបន្ទះទទួលរូប ដូច្នេះស្រមោលវាត្រូវបានពង្រីក។', 'Sur un cliché AP, le cœur est loin du détecteur : son ombre est agrandie.'] },
      go: TRYX, more: XB },

    { id: 'xr-system', t: ['A fixed way to read', 'វិធីអានជាលំដាប់', 'Une méthode de lecture'],
      intro: ['Read every film in the same order, from the inside out, so nothing is skipped when one big abnormality catches your eye.', 'អានរូបថតគ្រប់សន្លឹកតាមលំដាប់ដដែល ពីក្នុងចេញក្រៅ ដើម្បីកុំរំលងអ្វី ពេលមានភាពមិនប្រក្រតីធំមួយទាក់ភ្នែក។', 'Lisez chaque cliché dans le même ordre, de l\'intérieur vers l\'extérieur, pour ne rien oublier quand une grosse anomalie attire l\'œil.'],
      pics: [{ d: 'zones' }, { real: 'real-xr-normal-lat.jpg' }],
      points: [
        ['Windpipe: in the middle or slightly right; pushed, pulled or narrowed?', 'បំពង់ខ្យល់៖ នៅកណ្ដាល ឬស្តាំបន្តិច; ត្រូវរុញ ទាញ ឬចង្អៀត?', 'Trachée : médiane ou légèrement à droite ; refoulée, attirée ou rétrécie ?'],
        ['Heart and mediastinum: size, width and clear borders.', 'បេះដូង និង mediastinum៖ ទំហំ ទទឹង និងគែមច្បាស់។', 'Cœur et médiastin : taille, largeur et netteté des bords.'],
        ['Hila: size and density; the left is usually a little higher than the right.', 'គល់សួត៖ ទំហំ និងដង់ស៊ីតេ; ខាងឆ្វេងជាធម្មតាខ្ពស់ជាងស្តាំបន្តិច។', 'Hiles : taille et densité ; le gauche est en général un peu plus haut.'],
        ['Lungs: compare right with left, zone by zone. Then follow the whole pleural edge.', 'សួត៖ ប្រៀបធៀបស្តាំនឹងឆ្វេង តាមតំបន់។ រួចតាមដានគែមស្រោមសួតទាំងមូល។', 'Poumons : comparez droite et gauche, zone par zone, puis suivez tout le contour pleural.'],
        ['Under the diaphragm (free air?), then bones, soft tissues, tubes and lines.', 'ក្រោមសន្ទះទ្រូង (មានខ្យល់សេរី?) បន្ទាប់មកឆ្អឹង ជាលិកាទន់ និងបំពង់/ខ្សែ។', 'Sous le diaphragme (air libre ?), puis os, parties molles, sondes et cathéters.'],
        ['Look a second time at the hidden areas, and always compare with an old film.', 'មើលតំបន់លាក់ម្តងទៀត ហើយប្រៀបធៀបជាមួយរូបចាស់ជានិច្ច។', 'Revoyez les zones cachées et comparez toujours avec un ancien cliché.']
      ],
      remember: ['The old film is often the most useful test you have.', 'រូបថតចាស់ ច្រើនតែជាការពិនិត្យដែលមានប្រយោជន៍បំផុត។', 'L\'ancien cliché est souvent l\'examen le plus utile.'],
      q: { ask: ['Where is a tumour easily missed on a front film?', 'លើរូបថតពីមុខ ដុំសាច់ងាយរំលងនៅកន្លែងណា?', 'Sur un cliché de face, où une tumeur passe-t-elle facilement inaperçue ?'],
        opts: [['In the middle of the right lung', 'កណ្ដាលសួតស្តាំ', 'Au milieu du poumon droit'], ['In the lung behind the heart', 'ក្នុងសួតនៅក្រោយបេះដូង', 'Dans le poumon derrière le cœur'], ['In the skin of the arm', 'លើស្បែកដៃ', 'Dans la peau du bras']], right: 1,
        why: ['The heart hides it. The other hidden areas are the lung tops, the hila and below the diaphragm.', 'បេះដូងបាំងវា។ តំបន់លាក់ផ្សេងទៀតគឺ កំពូលសួត គល់សួត និងក្រោមសន្ទះទ្រូង។', 'Le cœur la masque. Les autres zones cachées : sommets, hiles et sous le diaphragme.'] },
      go: TRYX, more: XB },

    { id: 'xr-silhouette', t: ['The silhouette sign: finding the lobe', 'Silhouette sign៖ រកផ្លែសួត', 'Le signe de la silhouette : trouver le lobe'],
      intro: ['A border is seen because air lies next to soft tissue. If the air next to it is replaced by fluid or pus, that border disappears. Which border is lost tells you where the disease is.', 'យើងឃើញគែមមួយ ដោយសារខ្យល់នៅជាប់ជាលិកាទន់។ បើខ្យល់នៅក្បែរត្រូវជំនួសដោយទឹក ឬខ្ទុះ គែមនោះបាត់។ គែមណាបាត់ ប្រាប់ថាជំងឺនៅឯណា។', 'Un bord se voit parce que de l\'air touche un tissu mou. Si cet air est remplacé par du liquide ou du pus, le bord disparaît. Le bord effacé indique le siège.'],
      pics: [{ d: 'silhouette' }],
      points: [
        ['Middle lobe and lingula are at the front, against the heart.', 'ផ្លែកណ្ដាល និង lingula នៅខាងមុខ ជាប់បេះដូង។', 'Lobe moyen et lingula sont en avant, contre le cœur.'],
        ['Lower lobes sit on the diaphragm; their disease can leave the heart border sharp.', 'ផ្លែក្រោមអង្គុយលើសន្ទះទ្រូង; ជំងឺនៅទីនោះ អាចទុកគែមបេះដូងឲ្យច្បាស់។', 'Les lobes inférieurs reposent sur le diaphragme ; le bord du cœur peut rester net.'],
        ['Side view, spine sign: the spine should look darker as you go down. If it turns whiter, think of lower-lobe disease.', 'ទិដ្ឋភាពចំហៀង (spine sign)៖ ឆ្អឹងខ្នងគួរខ្មៅជាងបន្តិចម្តងៗពេលចុះក្រោម។ បើសជាងវិញ គិតពីជំងឺផ្លែក្រោម។', 'De profil (signe du rachis) : le rachis s\'éclaircit en noir vers le bas. S\'il blanchit, pensez aux lobes inférieurs.'],
        ['Side view: the space behind the breastbone is normally dark. White there suggests a front mediastinal or upper-lobe lesion.', 'ទិដ្ឋភាពចំហៀង៖ ចន្លោះក្រោយឆ្អឹងទ្រូងជាធម្មតាខ្មៅ។ បើស អាចជាដុំ mediastinum ខាងមុខ ឬផ្លែលើ។', 'De profil, l\'espace rétrosternal est normalement clair (noir). S\'il est opaque : lésion antérieure ou du lobe supérieur.'],
        ['A sunken breastbone (pectus excavatum) can blur the right heart border without any pneumonia.', 'ទ្រូងផត (pectus excavatum) អាចធ្វើឲ្យគែមបេះដូងស្តាំព្រាល ដោយគ្មានរលាកសួត។', 'Un thorax en entonnoir peut flouter le bord droit du cœur sans pneumonie.']
      ],
      remember: ['Name the lost border first, then name the lobe.', 'ប្រាប់ថាគែមណាបាត់ជាមុន រួចទើបប្រាប់ផ្លែសួត។', 'Nommez d\'abord le bord effacé, puis le lobe.'],
      q: { ask: ['A white area erases the right heart border. Which lobe is most likely?', 'តំបន់សលុបគែមបេះដូងខាងស្តាំ។ ទំនងជាផ្លែណា?', 'Une opacité efface le bord droit du cœur. Quel lobe ?'],
        opts: [['Right middle lobe', 'ផ្លែកណ្ដាលស្តាំ', 'Lobe moyen droit'], ['Right lower lobe', 'ផ្លែក្រោមស្តាំ', 'Lobe inférieur droit'], ['Left upper lobe', 'ផ្លែលើឆ្វេង', 'Lobe supérieur gauche']], right: 0,
        why: ['The middle lobe lies against the right heart border. The lower lobe is behind it.', 'ផ្លែកណ្ដាលនៅជាប់គែមបេះដូងស្តាំ ឯផ្លែក្រោមនៅខាងក្រោយ។', 'Le lobe moyen touche le bord droit du cœur ; le lobe inférieur est en arrière.'] },
      go: TRYX, more: XB },

    { id: 'xr-patterns', t: ['Four patterns of white lung', 'លំនាំបួននៃសួតស', 'Quatre aspects d\'opacité'],
      intro: ['Almost every white area in the lung fits one of four patterns. Naming the pattern gives you a short list of causes.', 'តំបន់សក្នុងសួតស្ទើរតែទាំងអស់ ចូលក្នុងលំនាំមួយក្នុងបួន។ ដាក់ឈ្មោះលំនាំ នឹងបានបញ្ជីមូលហេតុខ្លី។', 'Presque toute opacité pulmonaire entre dans l\'un de quatre aspects, qui donne une courte liste de causes.'],
      pics: [{ d: 'patterns' }, { real: 'real-xr-pneumonia.jpg' }, { real: 'real-xr-collapse.jpg' }],
      stacks: [['collapse', 'lung', -0.18, ['Collapse of the right lower lobe on CT: a small dense wedge beside the spine.', 'CT សួតផ្លែក្រោមស្តាំរួមតូច៖ ដុំក្រាស់តូចរាងត្រីកោណក្បែរឆ្អឹងខ្នង។', 'Atélectasie du lobe inférieur droit : petit coin dense contre le rachis.']]],
      points: [
        ['Consolidation: air sacs filled with pus, water, blood or cells. Pneumonia is the commonest cause; also oedema, bleeding, aspiration, TB and some cancers.', 'Consolidation៖ ថង់ខ្យល់ពេញដោយខ្ទុះ ទឹក ឈាម ឬកោសិកា។ រលាកសួតជាមូលហេតុញឹកញាប់បំផុត; ក៏មានហើមទឹក ហូរឈាម ស្លាក់ TB និងមហារីកខ្លះ។', 'Condensation : alvéoles remplies de pus, d\'eau, de sang ou de cellules. Surtout la pneumonie ; aussi œdème, hémorragie, inhalation, tuberculose, certains cancers.'],
        ['Interstitial: lines and tiny dots. Think of oedema, fibrosis, viral infection, sarcoidosis, spread of cancer in lymphatics.', 'Interstitial៖ បន្ទាត់ និងចំណុចតូចៗ។ គិតពីហើមទឹក fibrosis ការឆ្លងវីរុស sarcoidosis មហារីករាលតាមទឹករងៃ។', 'Interstitiel : lignes et petits points. Œdème, fibrose, virose, sarcoïdose, lymphangite carcinomateuse.'],
        ['Nodule or mass: a rounded spot; over 3 cm it is a mass and cancer must be excluded.', 'Nodule ឬ mass៖ ចំណុចមូល; លើស 3 cm ជា mass ត្រូវបដិសេធមហារីកសិន។', 'Nodule ou masse : au-delà de 3 cm, c\'est une masse et il faut éliminer un cancer.'],
        ['Collapse: volume is lost. Fissure, diaphragm, hilum or windpipe move towards the white area.', 'រួមតូច (atelectasis)៖ បាត់មាឌ។ fissure សន្ទះទ្រូង គល់សួត ឬបំពង់ខ្យល់ រើទៅរកតំបន់ស។', 'Atélectasie : perte de volume. Scissure, diaphragme, hile ou trachée se déplacent vers l\'opacité.'],
        ['Causes of collapse: mucus plug, tumour, inhaled object, or a breathing tube pushed too far.', 'មូលហេតុ៖ ស្លេស្មស្ទះ ដុំសាច់ វត្ថុស្លាក់ ឬបំពង់ជំនួយដង្ហើមចូលជ្រៅពេក។', 'Causes : bouchon muqueux, tumeur, corps étranger, sonde trop enfoncée.'],
        ['A “pneumonia” that does not clear needs another look: repeat the film after about 6 weeks, sooner if unwell.', '"រលាកសួត" ដែលមិនបាត់ ត្រូវពិនិត្យម្តងទៀត៖ ថតឡើងវិញក្រោយប្រហែល 6 សប្ដាហ៍ ឬឆាប់ជាងបើមិនស្រួលខ្លួន។', 'Une « pneumonie » qui persiste doit être revue : contrôle vers 6 semaines, plus tôt si le patient va mal.']
      ],
      remember: ['Ask first: is the volume kept or lost? Kept suggests consolidation; lost suggests collapse.', 'សួរជាមុន៖ មាឌនៅដដែល ឬបាត់? នៅដដែល = consolidation; បាត់ = atelectasis។', 'Demandez d\'abord : volume conservé (condensation) ou perdu (atélectasie) ?'],
      q: { ask: ['A white lung base with the windpipe pulled towards that side. What is it most like?', 'បាតសួតស ហើយបំពង់ខ្យល់ត្រូវទាញទៅខាងនោះ។ ទំនងជាអ្វី?', 'Base opaque avec trachée attirée du même côté. Qu\'évoquer ?'],
        opts: [['A large effusion', 'ទឹកក្នុងស្រោមសួតច្រើន', 'Un gros épanchement'], ['Collapse of lung', 'សួតរួមតូច', 'Une atélectasie'], ['A pneumothorax', 'ខ្យល់ក្នុងស្រោមសួត', 'Un pneumothorax']], right: 1,
        why: ['Collapse pulls things towards itself; a large effusion pushes them away.', 'ការរួមតូចទាញរបស់នៅជុំវិញចូលរកវា; ទឹកច្រើនរុញចេញ។', 'L\'atélectasie attire les structures ; un gros épanchement les refoule.'] },
      go: TRYX, more: XD },

    { id: 'xr-pleura', t: ['Fluid and air around the lung', 'ទឹក និងខ្យល់ជុំវិញសួត', 'Liquide et air autour du poumon'],
      intro: ['The pleural space is normally invisible. Fluid settles low; air rises high. Where you look depends on the patient\'s position.', 'ចន្លោះស្រោមសួតជាធម្មតាមើលមិនឃើញ។ ទឹកធ្លាក់ទៅក្រោម ខ្យល់ឡើងទៅលើ។ កន្លែងដែលត្រូវមើល អាស្រ័យលើកាយវិការអ្នកជំងឺ។', 'L\'espace pleural est normalement invisible. Le liquide descend, l\'air monte : tout dépend de la position du patient.'],
      pics: [{ d: 'pleura' }, { real: 'real-xr-effusion.png' }],
      stacks: [['effusion', 'soft', -0.2, ['The same problem on CT: fluid lies at the back of the right chest when the patient lies down.', 'បញ្ហាដដែលលើ CT៖ ពេលដេក ទឹកនៅខាងក្រោយទ្រូងស្តាំ។', 'Au scanner : le liquide se place en arrière chez le patient couché.']], ['pneumothorax', 'lung', 0.12, ['Pneumothorax on CT: air without any vessel in front of the right lung.', 'Pneumothorax លើ CT៖ ខ្យល់គ្មានសរសៃឈាមនៅខាងមុខសួតស្តាំ។', 'Pneumothorax : de l\'air sans vaisseaux en avant du poumon droit.']]],
      points: [
        ['Upright, fluid blunts the side angle and makes a curved upper edge. A front film needs about 200 mL; a side view shows much less.', 'ពេលឈរ ទឹកធ្វើឲ្យមុំចំហៀងរាបមូល និងមានគែមលើកោង។ រូបពីមុខត្រូវការប្រហែល 200 mL; រូបចំហៀងឃើញតិចជាងនេះបាន។', 'Debout, le liquide émousse l\'angle et dessine une limite courbe. Environ 200 mL sont nécessaires de face, bien moins de profil.'],
        ['Lying down, the fluid spreads behind the lung and gives only an even haze on that side.', 'ពេលដេក ទឹករាលក្រោយសួត ហើយឃើញតែស្រអាប់ស្មើគ្នានៅខាងនោះ។', 'Couché, le liquide s\'étale en arrière : simple voile homogène de ce côté.'],
        ['A large effusion pushes the mediastinum away. If it does not, suspect collapse underneath or a fixed mediastinum.', 'ទឹកច្រើនរុញ mediastinum ចេញ។ បើមិនរុញ សង្ស័យសួតរួមតូចនៅក្រោម ឬ mediastinum ជាប់។', 'Un gros épanchement refoule le médiastin. Sinon, penser à une atélectasie associée ou un médiastin fixé.'],
        ['Pneumothorax: a thin lung edge with no vessels outside it. Upright, look first at the top.', 'Pneumothorax៖ គែមសួតស្តើង គ្មានសរសៃឈាមនៅខាងក្រៅ។ ពេលឈរ មើលកំពូលជាមុន។', 'Pneumothorax : fine ligne du bord pulmonaire sans vaisseaux au-delà. Debout, regarder d\'abord au sommet.'],
        ['Lying down, air collects low and in front: an unusually deep, dark side angle.', 'ពេលដេក ខ្យល់ប្រមូលខាងក្រោម និងខាងមុខ៖ មុំចំហៀងជ្រៅ និងខ្មៅខុសធម្មតា។', 'Couché, l\'air se loge en bas et en avant : angle latéral anormalement profond et noir.'],
        ['Look-alikes: skin fold, large bulla, edge of the shoulder blade.', 'អ្វីដែលច្រឡំ៖ ផ្នត់ស្បែក bulla ធំ គែមឆ្អឹងស្លាបប្រចៀវ។', 'Pièges : pli cutané, grosse bulle, bord de l\'omoplate.']
      ],
      remember: ['Tension pneumothorax in an unstable patient is a bedside diagnosis: treat at once, do not wait for a film.', 'Tension pneumothorax លើអ្នកជំងឺមិនស្ថិតស្ថេរ ជារោគវិនិច្ឆ័យនៅក្បែរគ្រែ៖ ព្យាបាលភ្លាម កុំរង់ចាំរូបថត។', 'Un pneumothorax compressif avec instabilité est un diagnostic clinique : traiter sans attendre le cliché.'],
      q: { ask: ['After trauma: shock, no breath sounds on one side, swollen neck veins. What comes first?', 'ក្រោយរបួស៖ ស្ហុក គ្មានសំឡេងដង្ហើមម្ខាង សរសៃកប៉ោង។ ត្រូវធ្វើអ្វីមុន?', 'Après un traumatisme : choc, murmure aboli d\'un côté, veines du cou turgescentes. Que faire d\'abord ?'],
        opts: [['Wait for a chest X-ray', 'រង់ចាំ X-ray ទ្រូង', 'Attendre la radiographie'], ['Decompress the chest immediately', 'បន្ធូរសម្ពាធក្នុងទ្រូងភ្លាម', 'Décomprimer le thorax immédiatement'], ['Send the patient for CT', 'បញ្ជូនទៅថត CT', 'Envoyer au scanner']], right: 1,
        why: ['This picture is tension pneumothorax; delay for imaging can cost the patient\'s life.', 'នេះជា tension pneumothorax; ការពន្យារពេលដើម្បីថត អាចធ្វើឲ្យបាត់បង់ជីវិត។', 'C\'est un pneumothorax compressif ; attendre l\'imagerie peut coûter la vie.'] },
      go: ['#/lungus', ['Compare with lung ultrasound', 'ប្រៀបធៀបជាមួយអេកូសួត', 'Comparer à l\'échographie pulmonaire']], more: XB },

    { id: 'xr-failure', t: ['Heart failure on the film', 'ខ្សោយបេះដូងលើរូបថត', 'L\'insuffisance cardiaque'],
      intro: ['As pressure rises in the lung veins, the signs tend to appear in steps: bigger upper vessels, then fluid in the walls, then fluid in the air sacs.', 'ពេលសម្ពាធក្នុងសរសៃវ៉ែនសួតកើន សញ្ញាច្រើនតែលេចជាដំណាក់៖ សរសៃផ្លែលើធំ បន្ទាប់មកទឹកក្នុងជញ្ជាំង រួចទឹកក្នុងថង់ខ្យល់។', 'Quand la pression monte dans les veines pulmonaires, les signes apparaissent souvent par étapes : vaisseaux des sommets, puis interstitium, puis alvéoles.'],
      pics: [{ d: 'failure' }],
      points: [
        ['Heart size: width of the heart ÷ inner width of the chest. Over 0.5 on a PA film is enlarged.', 'ទំហំបេះដូង៖ ទទឹងបេះដូង ÷ ទទឹងខាងក្នុងទ្រូង។ លើស 0.5 លើរូប PA ជាធំ។', 'Index cardiothoracique : cœur ÷ thorax. Augmenté au-delà de 0,5 en PA.'],
        ['Step 1, redistribution: upper vessels as large as the lower ones or larger (upright film only).', 'ដំណាក់ 1៖ សរសៃផ្លែលើធំស្មើ ឬធំជាងផ្លែក្រោម (ប្រើបានតែរូបពេលឈរ)។', 'Stade 1, redistribution : vaisseaux des sommets aussi gros ou plus gros (cliché debout seulement).'],
        ['Step 2, interstitial oedema: Kerley B lines, thick bronchial walls, blurred vessels, thick fissures.', 'ដំណាក់ 2៖ បន្ទាត់ Kerley B ជញ្ជាំងទងសួតក្រាស់ សរសៃព្រាល fissure ក្រាស់។', 'Stade 2, œdème interstitiel : lignes B de Kerley, bronches épaissies, vaisseaux flous, scissures épaisses.'],
        ['Step 3, alveolar oedema: soft white shadows around both hila, sometimes with air bronchograms.', 'ដំណាក់ 3៖ ស្រមោលសទន់ៗជុំវិញគល់សួតទាំងពីរ ពេលខ្លះមាន air bronchogram។', 'Stade 3, œdème alvéolaire : opacités floues périhilaires, parfois avec bronchogramme.'],
        ['Often with small effusions and a widened vascular pedicle. In COPD or long-standing failure the pattern can be uneven.', 'ច្រើនមានទឹកក្នុងស្រោមសួតបន្តិច និង vascular pedicle ធំ។ ក្នុង COPD ឬខ្សោយបេះដូងរ៉ាំរ៉ៃ លំនាំអាចមិនស្មើ។', 'Souvent avec petits épanchements et pédicule vasculaire élargi. BPCO ou insuffisance ancienne : aspect parfois atypique.']
      ],
      remember: ['A heart of normal size does not rule out heart failure, for example just after a heart attack.', 'បេះដូងទំហំធម្មតា មិនអាចបដិសេធខ្សោយបេះដូងបានទេ ឧទាហរណ៍ ភ្លាមៗក្រោយគាំងបេះដូង។', 'Un cœur de taille normale n\'élimine pas l\'insuffisance cardiaque, par exemple juste après un infarctus.'],
      q: { ask: ['What do Kerley B lines show?', 'បន្ទាត់ Kerley B បង្ហាញអ្វី?', 'Que montrent les lignes B de Kerley ?'],
        opts: [['Fluid or tissue thickening the septa between lobules', 'ទឹក ឬជាលិកាធ្វើឲ្យ septa រវាង lobule ក្រាស់', 'Des septa épaissis par du liquide ou du tissu'], ['Air in the pleural space', 'ខ្យល់ក្នុងស្រោមសួត', 'De l\'air dans la plèvre'], ['An old rib fracture', 'ឆ្អឹងជំនីរបាក់ចាស់', 'Une ancienne fracture de côte']], right: 0,
        why: ['They are thickened septa seen end-on near the lung bases, most often from interstitial oedema.', 'វាជា septa ក្រាស់ ឃើញជិតបាតសួត ភាគច្រើនដោយសារហើមទឹកក្នុង interstitium។', 'Ce sont des septa épaissis vus près des bases, le plus souvent par œdème interstitiel.'] },
      go: TRYX, more: '/chest/chest-x-ray/heart-failure' },

    { id: 'xr-nodule', t: ['Nodules and masses', 'Nodule និង mass', 'Nodules et masses'],
      intro: ['A round spot up to 3 cm is a nodule; larger is a mass. The question is always: is it harmless, or could it be cancer?', 'ចំណុចមូលរហូតដល់ 3 cm ហៅ nodule; ធំជាងនេះហៅ mass។ សំណួរតែងតែថា៖ វាស្លូត ឬអាចជាមហារីក?', 'Une opacité ronde jusqu\'à 3 cm est un nodule ; au-delà, une masse. La question : bénin ou cancer ?'],
      pics: [{ d: 'calcium' }, { real: 'real-xr-mass.png' }],
      points: [
        ['Check first that it is in the lung: nipple, skin lump, healed rib or the first rib joint can all pretend.', 'ពិនិត្យជាមុនថាវានៅក្នុងសួត៖ ក្បាលដោះ ដុំលើស្បែក ឆ្អឹងជំនីរជាសះ ឬសន្លាក់ជំនីរទី 1 អាចក្លែងបាន។', 'Vérifiez qu\'il est bien dans le poumon : mamelon, lésion cutanée, cal costal, 1re articulation chondro-costale.'],
        ['Find an old film. A solid nodule unchanged for 2 years is very likely harmless.', 'រករូបចាស់។ nodule រឹងដែលមិនប្រែរយៈពេល 2 ឆ្នាំ ទំនងជាស្លូតណាស់។', 'Cherchez un ancien cliché : un nodule solide stable depuis 2 ans est très probablement bénin.'],
        ['Some calcium patterns are reassuring; a spiky edge, growth, upper-lobe site, older age and smoking are not.', 'លំនាំកាល់ស្យូមខ្លះបង្ហាញថាស្លូត; គែមមានបន្លា ការលូតលាស់ ទីតាំងផ្លែលើ អាយុច្រើន និងការជក់បារី មិនល្អទេ។', 'Certaines calcifications rassurent ; spicules, croissance, lobe supérieur, âge et tabac inquiètent.'],
        ['Several round spots of different sizes suggest spread from a cancer elsewhere.', 'ចំណុចមូលច្រើនទំហំខុសៗគ្នា បង្ហាញពីមហារីកកន្លែងផ្សេងរាលមក។', 'Plusieurs nodules de tailles différentes évoquent des métastases.'],
        ['A spot with a dark centre is a cavity: think of TB, abscess or cancer.', 'ចំណុចមានកណ្ដាលខ្មៅ ជា cavity៖ គិតពី TB បូស ឬមហារីក។', 'Une opacité creusée (cavité) : tuberculose, abcès ou cancer.'],
        ['CT is the next step for a new or unexplained nodule.', 'CT ជាជំហានបន្ទាប់ សម្រាប់ nodule ថ្មី ឬមិនដឹងមូលហេតុ។', 'Un nodule nouveau ou inexpliqué : scanner.']
      ],
      remember: ['A normal chest X-ray does not rule out a small lung cancer.', 'X-ray ទ្រូងធម្មតា មិនអាចបដិសេធមហារីកសួតតូចបានទេ។', 'Une radiographie normale n\'élimine pas un petit cancer.'],
      q: { ask: ['A new 2 cm spiky nodule in a 65-year-old who smokes. What next?', 'nodule ថ្មី 2 cm គែមមានបន្លា លើអ្នកជក់បារីអាយុ 65 ឆ្នាំ។ បន្ទាប់ធ្វើអ្វី?', 'Nodule spiculé nouveau de 2 cm chez un fumeur de 65 ans. Que faire ?'],
        opts: [['Repeat the X-ray in one year', 'ថត X-ray ឡើងវិញក្រោយមួយឆ្នាំ', 'Refaire la radio dans un an'], ['CT scan and specialist referral', 'ថត CT និងបញ្ជូនទៅអ្នកឯកទេស', 'Scanner et avis spécialisé'], ['Antibiotics and nothing else', 'ថ្នាំផ្សះ រួចមិនធ្វើអ្វីទៀត', 'Antibiotiques seulement']], right: 1,
        why: ['These features are worrying for cancer and should not wait.', 'លក្ខណៈទាំងនេះគួរឲ្យព្រួយបារម្ភពីមហារីក មិនគួររង់ចាំទេ។', 'Ces caractères font craindre un cancer : ne pas attendre.'] },
      go: TRYC, more: XD },

    { id: 'xr-mediastinum', t: ['Mediastinum and hila', 'Mediastinum និងគល់សួត', 'Médiastin et hiles'],
      intro: ['The middle of the chest holds the heart, great vessels, airway, oesophagus and lymph nodes. A change in outline is the clue.', 'កណ្ដាលទ្រូងមានបេះដូង សរសៃធំៗ ផ្លូវដង្ហើម បំពង់អាហារ និងកូនកណ្ដុរ។ ការប្រែប្រួលរូបរាងជាតម្រុយ។', 'Le médiastin contient cœur, gros vaisseaux, voies aériennes, œsophage et ganglions. La modification d\'un contour est l\'indice.'],
      pics: [{ d: 'mediastinum' }],
      points: [
        ['Hila are mostly pulmonary arteries. Big smooth hila suggest vessels; lumpy hila suggest nodes. A side view helps.', 'គល់សួតភាគច្រើនជាសរសៃអាកទែរសួត។ ធំរលោង = សរសៃឈាម; គគ្រើតជាដុំ = កូនកណ្ដុរ។ រូបចំហៀងជួយបាន។', 'Les hiles sont surtout artériels. Gros et lisses : vaisseaux ; bosselés : ganglions. Le profil aide.'],
        ['Nodes on both sides of the hila and beside the right of the windpipe: think of sarcoidosis, TB or lymphoma.', 'កូនកណ្ដុរនៅគល់សួតទាំងពីរ និងខាងស្តាំបំពង់ខ្យល់៖ គិតពី sarcoidosis TB ឬ lymphoma។', 'Ganglions hilaires bilatéraux et paratrachéaux droits : sarcoïdose, tuberculose, lymphome.'],
        ['The stripe right of the windpipe is thin, a few millimetres at most; thickening suggests nodes or fluid.', 'ស្នាមខាងស្តាំបំពង់ខ្យល់ស្តើង ត្រឹមពីរបី mm; បើក្រាស់ អាចជាកូនកណ្ដុរ ឬទឹក។', 'La bande paratrachéale droite est fine (quelques mm) ; épaissie : ganglions ou liquide.'],
        ['A wide mediastinum with sudden chest or back pain: think of the aorta. It is an emergency and needs CT.', 'Mediastinum ធំ ជាមួយឈឺទ្រូង ឬខ្នងភ្លាមៗ៖ គិតពីអាអូតា។ ជាករណីបន្ទាន់ ត្រូវថត CT។', 'Médiastin élargi avec douleur brutale : penser à l\'aorte. Urgence : scanner.'],
        ['A lying-down AP film widens the mediastinum by itself.', 'រូប AP ពេលដេក ធ្វើឲ្យ mediastinum មើលទៅធំដោយខ្លួនឯង។', 'Un cliché couché en AP élargit à lui seul le médiastin.']
      ],
      remember: ['Name the compartment (front, middle, back): it shortens the list of causes.', 'ប្រាប់ថានៅតំបន់ណា (មុខ កណ្ដាល ក្រោយ)៖ វាបន្ថយបញ្ជីមូលហេតុ។', 'Précisez le compartiment : la liste des causes se raccourcit.'],
      q: { ask: ['A young adult has enlarged nodes at both hila and tender red lumps on the shins. What fits best?', 'មនុស្សពេញវ័យវ័យក្មេង មានកូនកណ្ដុរគល់សួតទាំងពីរធំ និងដុំក្រហមឈឺលើស្មងជើង។ ទំនងអ្វីជាងគេ?', 'Adulte jeune, adénopathies hilaires bilatérales et nodosités rouges douloureuses des jambes. Qu\'évoquer ?'],
        opts: [['Sarcoidosis', 'Sarcoidosis', 'Sarcoïdose'], ['Pneumothorax', 'Pneumothorax', 'Pneumothorax'], ['Heart failure', 'ខ្សោយបេះដូង', 'Insuffisance cardiaque']], right: 0,
        why: ['Both-sided hilar nodes with erythema nodosum is a classic presentation (Löfgren). TB and lymphoma must still be considered.', 'កូនកណ្ដុរគល់សួតទាំងពីរ + erythema nodosum ជាទម្រង់គំរូ (Löfgren)។ ត្រូវគិតពី TB និង lymphoma ដែរ។', 'Adénopathies bilatérales + érythème noueux : syndrome de Löfgren. Penser aussi à la tuberculose et au lymphome.'] },
      go: ['#/nodes', ['Open the lymph node map', 'បើកផែនទីកូនកណ្ដុរ', 'Ouvrir la carte ganglionnaire']], more: XB }
  ];

  const ct = [
    { id: 'ct-basics', t: ['How to read a chest CT', 'របៀបអាន CT ទ្រូង', 'Comment lire un scanner thoracique'],
      intro: ['A CT is a stack of slices. Each point has a number (Hounsfield unit) for its density, and the window decides which numbers you can tell apart.', 'CT ជាផ្នែកកាត់ជាច្រើនតម្រៀបគ្នា។ ចំណុចនីមួយៗមានលេខ (Hounsfield unit) តាមដង់ស៊ីតេ ហើយ window កំណត់ថាលេខណាខ្លះអ្នកអាចបែងចែកបាន។', 'Le scanner est une pile de coupes. Chaque point a une densité (unités Hounsfield) et la fenêtre décide de ce que l\'on distingue.'],
      pics: [{ d: 'hu' }, { real: 'real-ct-normal-ax.jpg' }, { real: 'real-ct-normal-cor.jpg' }],
      stacks: [['normal', 'lung', 0.27, ['A normal chest on the lung window. Follow one vessel from slice to slice.', 'ទ្រូងធម្មតាលើ lung window។ តាមដានសរសៃឈាមមួយពីផ្នែកកាត់មួយទៅមួយ។', 'Thorax normal en fenêtre pulmonaire : suivez un vaisseau d\'une coupe à l\'autre.']], ['normal', 'soft', 0.0, ['The same chest on the soft-tissue window: the lungs turn black and the heart and vessels appear.', 'ទ្រូងដដែលលើ soft-tissue window៖ សួតខ្មៅ ហើយបេះដូង និងសរសៃលេចឡើង។', 'La même en fenêtre médiastinale : les poumons sont noirs, le cœur et les vaisseaux apparaissent.']]],
      points: [
        ['Axial slices are seen from the patient\'s feet: the patient\'s right is on your left.', 'ផ្នែកកាត់ផ្ដេកមើលពីជើងអ្នកជំងឺ៖ ខាងស្តាំអ្នកជំងឺនៅខាងឆ្វេងអ្នក។', 'Les coupes axiales sont vues depuis les pieds : la droite du patient est à votre gauche.'],
        ['Use all windows: lung, soft tissue (mediastinum) and bone.', 'ប្រើ window ទាំងអស់៖ lung, soft tissue (mediastinum) និង bone។', 'Utilisez toutes les fenêtres : pulmonaire, médiastinale et osseuse.'],
        ['Go in order: airways, lungs, pleura, mediastinum and nodes, heart and vessels, chest wall and bones, upper abdomen.', 'មើលតាមលំដាប់៖ ផ្លូវដង្ហើម សួត ស្រោមសួត mediastinum និងកូនកណ្ដុរ បេះដូង និងសរសៃ ជញ្ជាំងទ្រូង និងឆ្អឹង ពោះផ្នែកលើ។', 'Dans l\'ordre : voies aériennes, poumons, plèvre, médiastin et ganglions, cœur et vaisseaux, paroi et os, haut de l\'abdomen.'],
        ['Scroll: a vessel is a dot that carries on as a tube; a nodule appears and disappears within a few slices.', 'រំកិលមើល៖ សរសៃឈាមជាចំណុចដែលបន្តជាបំពង់; nodule លេចហើយបាត់ក្នុងផ្នែកកាត់ពីរបី។', 'Faites défiler : un vaisseau se poursuit en tube ; un nodule apparaît puis disparaît en quelques coupes.'],
        ['Thin slices (1.5 mm or less) are needed for fine lung detail.', 'ត្រូវការផ្នែកកាត់ស្តើង (≤1.5 mm) ដើម្បីមើលព័ត៌មានលម្អិតសួត។', 'Des coupes fines (≤ 1,5 mm) sont nécessaires pour le détail pulmonaire.'],
        ['Contrast in a vein helps with vessels (clot), nodes and pleura; a high-resolution CT for fibrosis needs none.', 'ថ្នាំពណ៌ចាក់សរសៃ ជួយមើលសរសៃឈាម (កំណកឈាម) កូនកណ្ដុរ និងស្រោមសួត; HRCT សម្រាប់ fibrosis មិនត្រូវការទេ។', 'L\'injection aide pour les vaisseaux (embolie), les ganglions et la plèvre ; la TDM haute résolution n\'en a pas besoin.']
      ],
      remember: ['Change the window before you call a region normal.', 'ប្តូរ window មុននឹងនិយាយថាតំបន់ណាមួយធម្មតា។', 'Changez de fenêtre avant de dire qu\'une région est normale.'],
      q: { ask: ['On an axial CT, where is the patient\'s right lung?', 'លើ CT ផ្នែកកាត់ផ្ដេក សួតស្តាំរបស់អ្នកជំងឺនៅឯណា?', 'Sur une coupe axiale, où est le poumon droit du patient ?'],
        opts: [['On the left of the picture', 'ខាងឆ្វេងនៃរូប', 'À gauche de l\'image'], ['On the right of the picture', 'ខាងស្តាំនៃរូប', 'À droite de l\'image'], ['At the top', 'ខាងលើ', 'En haut']], right: 0,
        why: ['You look up from the feet, as if facing the patient.', 'អ្នកមើលពីជើងឡើងលើ ដូចឈរទល់មុខអ្នកជំងឺ។', 'On regarde depuis les pieds, comme face au patient.'] },
      go: TRYC, more: '/chest/lung-anatomy/lung-segments' },

    { id: 'ct-lobule', t: ['The secondary lobule', 'Secondary pulmonary lobule', 'Le lobule secondaire'],
      intro: ['The key to lung CT. The lung is built of small units about 1–2 cm wide, each holding 5–15 acini. Where the change sits inside the lobule points to the cause.', 'គន្លឹះនៃ CT សួត។ សួតផ្សំពីឯកតាតូចៗទទឹងប្រហែល 1–2 cm ដែលនីមួយៗមាន acini 5–15។ ទីតាំងភាពប្រែប្រួលក្នុង lobule បង្ហាញពីមូលហេតុ។', 'La clé du scanner pulmonaire. Le poumon est fait d\'unités de 1–2 cm (5–15 acini). La place de l\'anomalie dans le lobule oriente la cause.'],
      pics: [{ d: 'lobule' }, { patch: [['normal', ['Normal: septa barely seen', 'ធម្មតា៖ ស្ទើរមើលមិនឃើញ septa', 'Normal : septa à peine visibles']], ['septal', ['Thick septa outline the lobules', 'septa ក្រាស់ គូសរាង lobule', 'Septa épais dessinant les lobules']]] }],
      points: [
        ['Centre: a small airway and its artery.', 'កណ្ដាល៖ ទងខ្យល់តូច និងសរសៃអាកទែររបស់វា។', 'Au centre : une bronchiole et son artère.'],
        ['Edge: the septum, carrying veins and lymphatics.', 'គែម៖ septum ដែលមានសរសៃវ៉ែន និងទឹករងៃ។', 'En périphérie : le septum, avec veines et lymphatiques.'],
        ['Breathed-in causes start at the centre (centrilobular).', 'មូលហេតុដែលស្រូបចូល ចាប់ផ្ដើមនៅកណ្ដាល (centrilobular)។', 'Les causes inhalées débutent au centre (centrolobulaire).'],
        ['Lymphatic causes follow septa, fissures, pleura and the bronchovascular bundles (perilymphatic).', 'មូលហេតុតាមទឹករងៃ តាម septa fissure ស្រោមសួត និងបាច់ទងសួត-សរសៃ (perilymphatic)។', 'Les causes lymphatiques suivent septa, scissures, plèvre et gaines bronchovasculaires (périlymphatique).'],
        ['Blood-borne causes scatter anywhere (random).', 'មូលហេតុតាមឈាម រាយបាយគ្រប់កន្លែង (random)។', 'Les causes hématogènes se répartissent au hasard.'],
        ['Then ask: which pattern, where in the lobule, where in the lung, and what else (nodes, effusion, wide airways)?', 'បន្ទាប់មកសួរ៖ លំនាំអ្វី កន្លែងណាក្នុង lobule កន្លែងណាក្នុងសួត និងមានអ្វីផ្សេង (កូនកណ្ដុរ ទឹក ទងសួតរីក)?', 'Puis : quel aspect, où dans le lobule, où dans le poumon, quoi d\'autre ?']
      ],
      remember: ['Pattern + place in the lobule + place in the lung = a short list of causes.', 'លំនាំ + ទីតាំងក្នុង lobule + ទីតាំងក្នុងសួត = បញ្ជីមូលហេតុខ្លី។', 'Aspect + place dans le lobule + place dans le poumon = diagnostic resserré.'],
      q: { ask: ['Where do diseases that arrive through the airways usually start?', 'ជំងឺដែលចូលតាមផ្លូវដង្ហើម ជាធម្មតាចាប់ផ្ដើមនៅឯណា?', 'Où débutent en général les atteintes venues par les voies aériennes ?'],
        opts: [['At the centre of the lobule', 'កណ្ដាល lobule', 'Au centre du lobule'], ['Only in the septa', 'តែក្នុង septa', 'Seulement dans les septa'], ['Only on the pleura', 'តែលើស្រោមសួត', 'Seulement sur la plèvre']], right: 0,
        why: ['The small airway enters at the centre.', 'ទងខ្យល់តូចចូលតាមកណ្ដាល។', 'La bronchiole arrive au centre.'] },
      go: TRYC, more: HR },

    { id: 'ct-lines', t: ['Lines: septa and honeycombing', 'បន្ទាត់៖ septa និង honeycombing', 'Les lignes : septa et rayon de miel'],
      intro: ['Too many lines means the walls of the lung are thickened by fluid, cells or scar.', 'បន្ទាត់ច្រើនពេក មានន័យថាជញ្ជាំងក្នុងសួតក្រាស់ដោយទឹក កោសិកា ឬស្លាកស្នាម។', 'Trop de lignes : les cloisons sont épaissies par du liquide, des cellules ou de la fibrose.'],
      pics: [{ patch: [['septal', ['Smooth septal thickening', 'septa ក្រាស់រលោង', 'Épaississement septal lisse']], ['honeycomb', ['Honeycombing under the pleura, with a pulled-wide airway', 'Honeycombing ក្រោមស្រោមសួត និងទងសួតត្រូវទាញឲ្យរីក', 'Rayon de miel sous-pleural et bronche de traction']]] }, { real: 'real-ct-fibrosis.png' }],
      stacks: [['fibrosis', 'lung', -0.25, ['Fibrosis: watch the net-like lines and small cysts at the edge grow stronger towards the bases.', 'សួតរឹង៖ មើលបន្ទាត់ដូចសំណាញ់ និងថង់តូចៗនៅគែម ខ្លាំងឡើងទៅរកបាតសួត។', 'Fibrose : la réticulation et les petits kystes périphériques augmentent vers les bases.']]],
      points: [
        ['Smooth thick septa: oedema (with ground-glass, lower and back parts, effusion), spread of cancer in lymphatics, alveolar proteinosis.', 'septa ក្រាស់រលោង៖ ហើមទឹក (មាន ground-glass ផ្នែកក្រោម និងទឹក) មហារីករាលតាមទឹករងៃ alveolar proteinosis។', 'Septa lisses : œdème (verre dépoli, déclive, épanchement), lymphangite, protéinose.'],
        ['Beaded or irregular septa: lymphatic spread of cancer, sarcoidosis, silicosis.', 'septa គ្រាប់ៗ ឬមិនស្មើ៖ មហារីកតាមទឹករងៃ sarcoidosis silicosis។', 'Septa nodulaires ou irréguliers : lymphangite, sarcoïdose, silicose.'],
        ['Honeycombing: rows of small cysts that share thick walls, right under the pleura. It means established fibrosis.', 'Honeycombing៖ ថង់តូចៗជាជួរ ចែកជញ្ជាំងក្រាស់រួមគ្នា ក្រោមស្រោមសួត។ មានន័យថាសួតរឹងហើយ។', 'Rayon de miel : rangées de petits kystes à parois communes sous la plèvre ; fibrose constituée.'],
        ['Traction bronchiectasis: airways pulled wide and irregular by the scar around them.', 'Traction bronchiectasis៖ ទងសួតត្រូវស្លាកស្នាមជុំវិញទាញឲ្យរីក និងមិនរាបស្មើ។', 'Bronchectasies de traction : bronches élargies et irrégulières par la fibrose voisine.'],
        ['UIP pattern: mostly at the bases and periphery, with reticulation and honeycombing. With no known cause this suggests idiopathic pulmonary fibrosis.', 'លំនាំ UIP៖ ភាគច្រើននៅបាត និងគែមសួត មាន reticulation និង honeycombing។ បើគ្មានមូលហេតុ បង្ហាញពី IPF។', 'Aspect PIC (UIP) : bases et périphérie, réticulation et rayon de miel. Sans cause connue : fibrose pulmonaire idiopathique.']
      ],
      remember: ['In fibrosis, ask about drugs, birds and mould, dust at work, and joint or skin disease before calling it idiopathic.', 'ពេលសួតរឹង សួរពីថ្នាំ សត្វស្លាប និងផ្សិត ធូលីកន្លែងធ្វើការ និងជំងឺសន្លាក់ ឬស្បែក មុននឹងថាគ្មានមូលហេតុ។', 'Avant de conclure à une forme idiopathique : médicaments, oiseaux et moisissures, poussières, maladie de système.'],
      q: { ask: ['Honeycombing under the pleura at both bases suggests which pattern?', 'Honeycombing ក្រោមស្រោមសួតនៅបាតទាំងពីរ បង្ហាញលំនាំអ្វី?', 'Un rayon de miel sous-pleural des deux bases évoque quoi ?'],
        opts: [['Usual interstitial pneumonia (UIP)', 'Usual interstitial pneumonia (UIP)', 'Une pneumopathie interstitielle commune (PIC)'], ['Lobar pneumonia', 'រលាកសួតទាំងផ្លែ', 'Une pneumonie lobaire'], ['Asthma', 'ហឺត', 'Un asthme']], right: 0,
        why: ['Basal, subpleural honeycombing is the hallmark of UIP.', 'Honeycombing នៅបាត ក្រោមស្រោមសួត ជាសញ្ញាសំខាន់របស់ UIP។', 'Le rayon de miel basal sous-pleural signe la PIC.'] },
      go: TRYC, more: HR },

    { id: 'ct-dots', t: ['Small nodules: where do they sit?', 'Nodule តូចៗ៖ នៅឯណា?', 'Micronodules : où sont-ils ?'],
      intro: ['First look at the pleura and fissures. No nodules there means centrilobular. Nodules there, grouped along bundles and septa, means perilymphatic. Nodules there, spread evenly, means random.', 'មើលស្រោមសួត និង fissure ជាមុន។ គ្មាន nodule នៅទីនោះ = centrilobular។ មាន ហើយជាក្រុមតាមបាច់សរសៃ និង septa = perilymphatic។ មាន ហើយរាយស្មើ = random។', 'Regardez d\'abord plèvre et scissures. Aucun nodule : centrolobulaire. Présents et groupés le long des gaines et septa : périlymphatique. Présents et uniformes : aléatoire.'],
      pics: [{ patch: [['perilymph', ['Perilymphatic', 'Perilymphatic', 'Périlymphatique']], ['centri', ['Centrilobular (pleura spared)', 'Centrilobular (មិនប៉ះស្រោមសួត)', 'Centrolobulaire (plèvre épargnée)']], ['random', ['Random', 'Random', 'Aléatoire']], ['treebud', ['Tree-in-bud', 'Tree-in-bud', 'Arbre en bourgeons']]] }],
      points: [
        ['Perilymphatic: sarcoidosis (upper and middle zones, along fissures), silicosis, spread of cancer in lymphatics.', 'Perilymphatic៖ sarcoidosis (ផ្នែកលើ-កណ្ដាល តាម fissure) silicosis មហារីកតាមទឹករងៃ។', 'Périlymphatique : sarcoïdose (parties hautes et moyennes, scissures), silicose, lymphangite.'],
        ['Centrilobular: hypersensitivity pneumonitis, smoker\'s bronchiolitis, infection spreading through airways.', 'Centrilobular៖ hypersensitivity pneumonitis រលាកទងខ្យល់តូចអ្នកជក់បារី ការឆ្លងរាលតាមផ្លូវដង្ហើម។', 'Centrolobulaire : pneumopathie d\'hypersensibilité, bronchiolite du fumeur, infection à diffusion bronchique.'],
        ['Random: miliary TB, fungal infection, spread of cancer through the blood.', 'Random៖ TB miliary ការឆ្លងផ្សិត មហារីករាលតាមឈាម។', 'Aléatoire : miliaire tuberculeuse, mycose, métastases hématogènes.'],
        ['Tree-in-bud: small airways plugged with mucus or pus. It almost always means infection or aspiration.', 'Tree-in-bud៖ ទងខ្យល់តូចស្ទះដោយស្លេស្ម ឬខ្ទុះ។ ស្ទើរតែជានិច្ច គឺការឆ្លង ឬស្លាក់។', 'Arbre en bourgeons : bronchioles bouchées par mucus ou pus ; presque toujours infection ou inhalation.'],
        ['Tree-in-bud with a cavity in an upper lobe: treat as possible active TB and protect others while testing.', 'Tree-in-bud ជាមួយ cavity នៅផ្លែលើ៖ គិតថាអាចជា TB សកម្ម ហើយការពារអ្នកដទៃពេលកំពុងពិនិត្យ។', 'Arbre en bourgeons et cavité apicale : suspecter une tuberculose active et isoler le temps des examens.']
      ],
      remember: ['Look at the fissures first: they answer the question.', 'មើល fissure ជាមុន៖ វាឆ្លើយសំណួរបាន។', 'Regardez d\'abord les scissures : elles répondent à la question.'],
      q: { ask: ['Weeks of cough, fever and weight loss with tree-in-bud on CT. What must you think of first?', 'ក្អក ក្តៅខ្លួន ស្រកទម្ងន់ច្រើនសប្ដាហ៍ ហើយ CT មាន tree-in-bud។ ត្រូវគិតពីអ្វីជាមុន?', 'Toux, fièvre et amaigrissement depuis des semaines, arbre en bourgeons. À quoi penser d\'abord ?'],
        opts: [['Active tuberculosis', 'TB សកម្ម', 'Une tuberculose active'], ['Pulmonary oedema', 'ហើមទឹកសួត', 'Un œdème pulmonaire'], ['Pneumothorax', 'Pneumothorax', 'Un pneumothorax']], right: 0,
        why: ['Tree-in-bud shows spread through the airways; with this story TB must be excluded.', 'Tree-in-bud បង្ហាញការរាលតាមផ្លូវដង្ហើម; ជាមួយប្រវត្តិនេះ ត្រូវបដិសេធ TB។', 'C\'est une diffusion bronchique ; avec ce tableau, il faut éliminer la tuberculose.'] },
      go: TRYC, more: HR },

    { id: 'ct-white', t: ['Whiter lung: ground-glass to consolidation', 'សួតសជាង៖ ground-glass ដល់ consolidation', 'Poumon plus dense : du verre dépoli à la condensation'],
      intro: ['The one question: can you still see the vessels through it?', 'សំណួរតែមួយ៖ តើនៅឃើញសរសៃឈាមតាមវាទេ?', 'Une seule question : voit-on encore les vaisseaux au travers ?'],
      pics: [{ patch: [['ggo', ['Ground-glass: vessels still seen', 'Ground-glass៖ នៅឃើញសរសៃ', 'Verre dépoli : vaisseaux visibles']], ['consol', ['Consolidation: vessels hidden, air bronchograms', 'Consolidation៖ បាំងសរសៃ មាន air bronchogram', 'Condensation : vaisseaux effacés, bronchogramme']], ['crazy', ['Crazy paving', 'Crazy paving', 'Crazy paving']], ['mosaic', ['Mosaic attenuation', 'Mosaic attenuation', 'Atténuation en mosaïque']]] }, { real: 'real-ct-pneumonia.jpg' }],
      stacks: [['pneumonia', 'lung', -0.2, ['Pneumonia of the right lower lobe: consolidation with dark air bronchograms.', 'រលាកសួតផ្លែក្រោមស្តាំ៖ consolidation មាន air bronchogram ខ្មៅ។', 'Pneumonie du lobe inférieur droit : condensation avec bronchogramme aérien.']]],
      points: [
        ['Ground-glass: a haze with vessels still visible. Airways look unusually dark inside it.', 'Ground-glass៖ ស្រអាប់ ប៉ុន្តែនៅឃើញសរសៃ។ ទងសួតមើលទៅខ្មៅខុសធម្មតាក្នុងនោះ។', 'Verre dépoli : voile laissant voir les vaisseaux ; bronches anormalement noires au sein.'],
        ['Acute ground-glass: viral or Pneumocystis infection, oedema, bleeding.', 'Ground-glass ស្រួចស្រាវ៖ ការឆ្លងវីរុស ឬ Pneumocystis ហើមទឹក ហូរឈាម។', 'Verre dépoli aigu : virose ou pneumocystose, œdème, hémorragie.'],
        ['Long-lasting ground-glass: hypersensitivity pneumonitis, NSIP, organising pneumonia, a slow adenocarcinoma.', 'Ground-glass យូរ៖ hypersensitivity pneumonitis, NSIP, organizing pneumonia, adenocarcinoma លូតយឺត។', 'Persistant : hypersensibilité, PINS, pneumonie organisée, adénocarcinome lent.'],
        ['Consolidation: air is fully replaced; vessels vanish and air-filled bronchi stand out.', 'Consolidation៖ ខ្យល់ត្រូវជំនួសទាំងស្រុង; សរសៃបាត់ ទងសួតមានខ្យល់លេចច្បាស់។', 'Condensation : l\'air est remplacé ; vaisseaux effacés, bronches aériques visibles.'],
        ['Crazy paving: ground-glass with septal lines. Classic for alveolar proteinosis, but seen in many conditions.', 'Crazy paving៖ ground-glass + បន្ទាត់ septa។ លក្ខណៈគំរូនៃ alveolar proteinosis តែឃើញក្នុងជំងឺជាច្រើន។', 'Crazy paving : verre dépoli et septa ; typique de la protéinose mais non spécifique.'],
        ['Mosaic: patches of different greys. If the dark patches have small vessels, think of small-airway disease or old clots; a breath-out scan shows trapped air.', 'Mosaic៖ ដុំពណ៌ប្រផេះខុសៗគ្នា។ បើតំបន់ខ្មៅមានសរសៃតូច គិតពីជំងឺទងខ្យល់តូច ឬកំណកឈាមចាស់; ថតពេលដកដង្ហើមចេញ បង្ហាញខ្យល់ជាប់។', 'Mosaïque : si les zones noires ont des vaisseaux grêles, penser aux petites voies aériennes ou à l\'embolie chronique ; l\'expiration montre le piégeage.']
      ],
      remember: ['Ground-glass is a sign, not a diagnosis: how long it has been there changes everything.', 'Ground-glass ជាសញ្ញា មិនមែនរោគវិនិច្ឆ័យទេ៖ រយៈពេលដែលមានវា ប្តូរអ្វីៗទាំងអស់។', 'Le verre dépoli est un signe, pas un diagnostic : son ancienneté change tout.'],
      q: { ask: ['A grey haze through which the vessels are still visible is called what?', 'ស្រអាប់ប្រផេះដែលនៅឃើញសរសៃតាមវា ហៅថាអ្វី?', 'Un voile gris laissant voir les vaisseaux s\'appelle ?'],
        opts: [['Ground-glass opacity', 'Ground-glass opacity', 'Verre dépoli'], ['Consolidation', 'Consolidation', 'Condensation'], ['A cyst', 'Cyst', 'Un kyste']], right: 0,
        why: ['Consolidation would hide the vessels.', 'Consolidation នឹងបាំងសរសៃឈាម។', 'Une condensation effacerait les vaisseaux.'] },
      go: TRYC, more: HR },

    { id: 'ct-black', t: ['Blacker lung: emphysema, cysts, wide airways', 'សួតខ្មៅជាង៖ emphysema, cyst, ទងសួតរីក', 'Poumon plus noir : emphysème, kystes, bronches dilatées'],
      intro: ['Black holes differ by their walls: none in emphysema, thin in cysts, thick in cavities and honeycombing.', 'រន្ធខ្មៅខុសគ្នាដោយជញ្ជាំង៖ emphysema គ្មានជញ្ជាំង cyst ជញ្ជាំងស្តើង cavity និង honeycombing ជញ្ជាំងក្រាស់។', 'Les trous noirs se distinguent par leur paroi : aucune (emphysème), fine (kystes), épaisse (cavités, rayon de miel).'],
      pics: [{ patch: [['emphC', ['Centrilobular emphysema', 'Centrilobular emphysema', 'Emphysème centrolobulaire']], ['emphP', ['Paraseptal emphysema', 'Paraseptal emphysema', 'Emphysème paraseptal']], ['emphL', ['Panlobular emphysema', 'Panlobular emphysema', 'Emphysème panlobulaire']], ['cysts', ['Thin-walled cysts', 'Cyst ជញ្ជាំងស្តើង', 'Kystes à paroi fine']], ['bronchiect', ['Bronchiectasis: signet rings', 'Bronchiectasis៖ signet ring', 'Bronchectasies : bagues à chaton']]] }, { real: 'real-ct-copd.png' }],
      stacks: [['copd', 'lung', 0.5, ['Emphysema with a bulla at the right apex.', 'Emphysema មាន bulla នៅកំពូលសួតស្តាំ។', 'Emphysème avec une bulle à l\'apex droit.']], ['bronchiectasis', 'lung', -0.2, ['Bronchiectasis in both lower lobes: rings wider than the vessels beside them.', 'Bronchiectasis នៅផ្លែក្រោមទាំងពីរ៖ រង្វង់ធំជាងសរសៃឈាមក្បែរ។', 'Bronchectasies des deux lobes inférieurs : anneaux plus larges que les vaisseaux voisins.']]],
      points: [
        ['Centrilobular: holes around the central artery, mainly upper lobes, linked to smoking.', 'Centrilobular៖ រន្ធជុំវិញសរសៃកណ្ដាល ភាគច្រើនផ្លែលើ ទាក់ទងនឹងការជក់បារី។', 'Centrolobulaire : autour de l\'artère, lobes supérieurs, tabac.'],
        ['Paraseptal: a row under the pleura; can form bullae and cause pneumothorax.', 'Paraseptal៖ ជួរក្រោមស្រោមសួត; អាចក្លាយជា bulla ហើយបណ្ដាល pneumothorax។', 'Paraseptal : en rangée sous la plèvre ; bulles et pneumothorax.'],
        ['Panlobular: whole lobules destroyed, mainly lower lobes; think of alpha-1 antitrypsin deficiency.', 'Panlobular៖ lobule ទាំងមូលខូច ភាគច្រើនផ្លែក្រោម; គិតពីកង្វះ alpha-1 antitrypsin។', 'Panlobulaire : lobules entiers, surtout inférieurs ; déficit en alpha-1-antitrypsine.'],
        ['Cysts: round thin-walled spaces, for example lymphangioleiomyomatosis (women) or Langerhans cell histiocytosis (smokers, upper lobes, odd shapes).', 'Cyst៖ ថង់មូលជញ្ជាំងស្តើង ឧ. LAM (ស្ត្រី) ឬ Langerhans cell histiocytosis (អ្នកជក់បារី ផ្លែលើ រាងប្លែក)។', 'Kystes : lymphangioléiomyomatose (femmes) ou histiocytose langerhansienne (fumeurs, sommets, formes irrégulières).'],
        ['Bronchiectasis: airway wider than its artery, not narrowing outwards, visible near the pleura; often thick walls and mucus.', 'Bronchiectasis៖ ទងសួតធំជាងសរសៃអាកទែរ មិនស្រួចទៅគែម ឃើញជិតស្រោមសួត; ច្រើនមានជញ្ជាំងក្រាស់ និងស្លេស្ម។', 'Bronchectasies : bronche plus large que l\'artère, sans effilement, visible près de la plèvre ; paroi épaisse et mucus.'],
        ['Cavity: a gas space with a thick wall inside a nodule or consolidation: TB, abscess, cancer, fungus.', 'Cavity៖ ចន្លោះខ្យល់ជញ្ជាំងក្រាស់ក្នុង nodule ឬ consolidation៖ TB បូស មហារីក ផ្សិត។', 'Cavité : clarté à paroi épaisse dans un nodule ou une condensation : tuberculose, abcès, cancer, champignon.']
      ],
      remember: ['Check the wall, the neighbouring artery and the distribution.', 'ពិនិត្យជញ្ជាំង សរសៃអាកទែរក្បែរ និងការរាយបាយ។', 'Regardez la paroi, l\'artère voisine et la répartition.'],
      q: { ask: ['What is the "signet ring" sign?', 'សញ្ញា "signet ring" ជាអ្វី?', 'Qu\'est-ce que le signe de la « bague à chaton » ?'],
        opts: [['An airway wider than the artery beside it', 'ទងសួតធំជាងសរសៃអាកទែរក្បែរ', 'Une bronche plus large que son artère'], ['A ring of fluid around the lung', 'រង្វង់ទឹកជុំវិញសួត', 'Un anneau de liquide autour du poumon'], ['A calcified lymph node', 'កូនកណ្ដុរមានកាល់ស្យូម', 'Un ganglion calcifié']], right: 0,
        why: ['The ring is the wide bronchus; the stone on the ring is the artery. It means bronchiectasis.', 'រង្វង់ជាទងសួតរីក ត្បូងលើចិញ្ចៀនជាសរសៃអាកទែរ។ មានន័យថា bronchiectasis។', 'L\'anneau est la bronche dilatée, le chaton l\'artère : bronchectasie.'] },
      go: TRYC, more: HR },

    { id: 'ct-where', t: ['Upper or lower? Central or edge?', 'លើ ឬក្រោម? កណ្ដាល ឬគែម?', 'Haut ou bas ? Centre ou périphérie ?'],
      intro: ['Where the disease is strongest in the lung narrows the list. These are tendencies, not rules.', 'កន្លែងដែលជំងឺខ្លាំងជាងគេក្នុងសួត ជួយបង្រួមបញ្ជីមូលហេតុ។ ទាំងនេះជាទំនោរ មិនមែនច្បាប់ដាច់ខាតទេ។', 'La zone la plus atteinte resserre la liste. Ce sont des tendances, pas des règles.'],
      pics: [],
      table: { head: [['Mostly…', 'ភាគច្រើន…', 'Plutôt…'], ['Think of', 'គិតពី', 'Penser à']],
        rows: [
          [['Upper', 'ផ្នែកលើ', 'Supérieur'], ['Sarcoidosis, silicosis, Langerhans cell histiocytosis, TB, cystic fibrosis, centrilobular emphysema', 'Sarcoidosis, silicosis, Langerhans cell histiocytosis, TB, cystic fibrosis, centrilobular emphysema', 'Sarcoïdose, silicose, histiocytose, tuberculose, mucoviscidose, emphysème centrolobulaire']],
          [['Lower', 'ផ្នែកក្រោម', 'Inférieur'], ['UIP, NSIP (often with connective tissue disease), asbestosis, aspiration', 'UIP, NSIP (ច្រើនជាមួយជំងឺជាលិកាភ្ជាប់) asbestosis ការស្លាក់', 'PIC, PINS (connectivites), asbestose, inhalation']],
          [['Around the hila', 'ជុំវិញគល់សួត', 'Périhilaire'], ['Oedema, sarcoidosis', 'ហើមទឹក sarcoidosis', 'Œdème, sarcoïdose']],
          [['Outer edge', 'គែមក្រៅ', 'Périphérie'], ['UIP, organising pneumonia, chronic eosinophilic pneumonia', 'UIP, organizing pneumonia, chronic eosinophilic pneumonia', 'PIC, pneumonie organisée, pneumonie chronique à éosinophiles']]
        ] },
      points: [
        ['Large nodes: sarcoidosis, TB, lymphoma, cancer.', 'កូនកណ្ដុរធំ៖ sarcoidosis TB lymphoma មហារីក។', 'Adénopathies : sarcoïdose, tuberculose, lymphome, cancer.'],
        ['Effusion: oedema, infection, cancer. Unusual in idiopathic fibrosis.', 'ទឹកក្នុងស្រោមសួត៖ ហើមទឹក ការឆ្លង មហារីក។ កម្រក្នុង IPF។', 'Épanchement : œdème, infection, cancer ; rare dans la fibrose idiopathique.'],
        ['Calcified pleural plaques: past asbestos exposure.', 'បន្ទះស្រោមសួតមានកាល់ស្យូម៖ ធ្លាប់ប៉ះ asbestos។', 'Plaques pleurales calcifiées : exposition à l\'amiante.'],
        ['A wide, air-filled oesophagus: think of systemic sclerosis.', 'បំពង់អាហាររីកមានខ្យល់៖ គិតពី systemic sclerosis។', 'Œsophage dilaté aérique : sclérodermie.']
      ],
      remember: ['The diagnosis of interstitial lung disease is made by putting the story, the scan and sometimes tissue together, ideally as a team.', 'រោគវិនិច្ឆ័យជំងឺ interstitial បានមកពីការរួមបញ្ចូលប្រវត្តិ រូប CT និងពេលខ្លះជាលិកា ល្អបំផុតធ្វើជាក្រុម។', 'Le diagnostic des pneumopathies interstitielles confronte clinique, imagerie et parfois histologie, idéalement en réunion pluridisciplinaire.'],
      q: { ask: ['Lower-lobe fibrosis with calcified pleural plaques suggests what?', 'សួតរឹងផ្នែកក្រោម ជាមួយបន្ទះស្រោមសួតមានកាល់ស្យូម បង្ហាញអ្វី?', 'Fibrose des bases avec plaques pleurales calcifiées : quoi ?'],
        opts: [['Asbestosis', 'Asbestosis', 'Asbestose'], ['Sarcoidosis', 'Sarcoidosis', 'Sarcoïdose'], ['Cystic fibrosis', 'Cystic fibrosis', 'Mucoviscidose']], right: 0,
        why: ['Plaques point to asbestos exposure.', 'បន្ទះទាំងនោះបង្ហាញការប៉ះ asbestos។', 'Les plaques signent l\'exposition à l\'amiante.'] },
      more: '/chest/hrct/common-diseases' },

    { id: 'ct-follow', t: ['A nodule found by chance: follow-up', 'Nodule រកឃើញដោយចៃដន្យ៖ ការតាមដាន', 'Nodule de découverte fortuite : surveillance'],
      intro: ['The Fleischner Society (2017) advises when to scan again. It is for adults aged 35 or over with a normal immune system and no known cancer, and not for lung cancer screening.', 'Fleischner Society (2017) ណែនាំពេលដែលត្រូវថតឡើងវិញ។ សម្រាប់មនុស្សពេញវ័យអាយុ 35 ឆ្នាំឡើង ប្រព័ន្ធភាពស៊ាំធម្មតា គ្មានមហារីកដែលដឹង ហើយមិនមែនសម្រាប់ការស្រាវជ្រាវរកមហារីកសួតទេ។', 'La société Fleischner (2017) indique quand refaire un scanner : adultes de 35 ans ou plus, immunocompétents, sans cancer connu, hors dépistage.'],
      pics: [{ real: 'real-ct-mass.jpg' }],
      stacks: [['mass', 'lung', 0.5, ['A spiculated mass in the right upper lobe. It appears and disappears as you scroll, unlike a vessel.', 'ដុំមានបន្លានៅផ្លែលើស្តាំ។ វាលេចហើយបាត់ពេលរំកិល មិនដូចសរសៃឈាមទេ។', 'Masse spiculée du lobe supérieur droit : elle apparaît puis disparaît, contrairement à un vaisseau.']]],
      table: { head: [['Single nodule', 'Nodule តែមួយ', 'Nodule unique'], ['Lower risk', 'ហានិភ័យទាប', 'Risque faible'], ['Higher risk', 'ហានិភ័យខ្ពស់', 'Risque élevé']],
        rows: [
          [['Solid under 6 mm', 'រឹង < 6 mm', 'Solide < 6 mm'], ['No routine follow-up', 'មិនចាំបាច់តាមដាន', 'Pas de suivi systématique'], ['CT at 12 months is optional', 'CT ក្រោយ 12 ខែ (ជម្រើស)', 'Scanner à 12 mois facultatif']],
          [['Solid 6–8 mm', 'រឹង 6–8 mm', 'Solide 6–8 mm'], ['CT at 6–12 months, then consider 18–24 months', 'CT 6–12 ខែ រួចពិចារណា 18–24 ខែ', 'Scanner à 6–12 mois, puis à discuter à 18–24 mois'], ['CT at 6–12 months, then 18–24 months', 'CT 6–12 ខែ រួច 18–24 ខែ', 'Scanner à 6–12 mois puis 18–24 mois']],
          [['Solid over 8 mm', 'រឹង > 8 mm', 'Solide > 8 mm'], ['CT at 3 months, PET-CT or biopsy', 'CT 3 ខែ, PET-CT ឬ biopsy', 'Scanner à 3 mois, TEP ou biopsie'], ['CT at 3 months, PET-CT or biopsy', 'CT 3 ខែ, PET-CT ឬ biopsy', 'Scanner à 3 mois, TEP ou biopsie']],
          [['Pure ground-glass 6 mm or more', 'Ground-glass សុទ្ធ ≥ 6 mm', 'Verre dépoli pur ≥ 6 mm'], ['CT at 6–12 months, then every 2 years until 5 years', 'CT 6–12 ខែ រួចរៀងរាល់ 2 ឆ្នាំ ដល់ 5 ឆ្នាំ', 'Scanner à 6–12 mois, puis tous les 2 ans jusqu\'à 5 ans'], ['The same', 'ដូចគ្នា', 'Idem']],
          [['Part-solid 6 mm or more', 'រឹងដោយផ្នែក ≥ 6 mm', 'Mixte ≥ 6 mm'], ['CT at 3–6 months; if the solid part stays under 6 mm, yearly for 5 years', 'CT 3–6 ខែ; បើផ្នែករឹងនៅ < 6 mm ថតរៀងរាល់ឆ្នាំ 5 ឆ្នាំ', 'Scanner à 3–6 mois ; si la part solide reste < 6 mm, annuel pendant 5 ans'], ['The same', 'ដូចគ្នា', 'Idem']],
          [['Subsolid under 6 mm', 'Subsolid < 6 mm', 'Subsolide < 6 mm'], ['No routine follow-up', 'មិនចាំបាច់តាមដាន', 'Pas de suivi systématique'], ['No routine follow-up', 'មិនចាំបាច់តាមដាន', 'Pas de suivi systématique']]
        ] },
      points: [
        ['Measure on thin slices: the average of the longest and shortest width.', 'វាស់លើផ្នែកកាត់ស្តើង៖ មធ្យមនៃទទឹងវែងបំផុត និងខ្លីបំផុត។', 'Mesurer en coupes fines : moyenne du grand et du petit axe.'],
        ['With several nodules, the most suspicious one leads; the times differ from the table.', 'បើមានច្រើន តាមដុំដែលគួរសង្ស័យជាងគេ; ពេលវេលាខុសពីតារាង។', 'Nodules multiples : le plus suspect guide ; les délais diffèrent du tableau.'],
        ['A small smooth oval or triangle on a fissure is usually a lymph node and needs no follow-up.', 'ដុំតូចរលោង រាងពងក្រពើ ឬត្រីកោណ លើ fissure ជាធម្មតាជាកូនកណ្ដុរ មិនត្រូវតាមដាន។', 'Petit nodule lisse ovalaire ou triangulaire sur une scissure : en général un ganglion, pas de suivi.'],
        ['Part-solid nodules that persist are the most likely of the three types to be cancer.', 'Nodule រឹងដោយផ្នែកដែលនៅជាប់ ទំនងជាមហារីកជាងគេក្នុងចំណោមបីប្រភេទ។', 'Un nodule mixte persistant est le plus suspect des trois types.']
      ],
      remember: ['Guidelines change and local practice differs: check the current version before you decide for a patient.', 'គោលការណ៍ណែនាំផ្លាស់ប្តូរ ហើយការអនុវត្តតាមកន្លែងខុសគ្នា៖ ពិនិត្យកំណែបច្ចុប្បន្ន មុនសម្រេចចិត្តសម្រាប់អ្នកជំងឺ។', 'Les recommandations évoluent : vérifiez la version en vigueur avant de décider pour un patient.'],
      q: { ask: ['A solid 4 mm nodule found by chance in a 50-year-old at low risk. What does the guideline advise?', 'nodule រឹង 4 mm រកឃើញដោយចៃដន្យ លើមនុស្សអាយុ 50 ហានិភ័យទាប។ គោលការណ៍ណែនាំអ្វី?', 'Nodule solide de 4 mm, 50 ans, risque faible. Que dit la recommandation ?'],
        opts: [['No routine follow-up', 'មិនចាំបាច់តាមដាន', 'Pas de suivi systématique'], ['CT again in 3 months', 'ថត CT ម្តងទៀតក្នុង 3 ខែ', 'Scanner à 3 mois'], ['Biopsy', 'Biopsy', 'Biopsie']], right: 0,
        why: ['The cancer risk of such a nodule is very low.', 'ហានិភ័យមហារីកនៃដុំបែបនេះទាបណាស់។', 'Le risque de cancer est très faible.'] },
      go: ['#/scan3d', ['Open your own CT in 3D', 'បើក CT របស់អ្នកជា 3D', 'Ouvrir votre scanner en 3D']], more: '/chest/plumonary-nodules/fleischner-2017-guideline' }
  ];

  return { xr, ct };
})();
