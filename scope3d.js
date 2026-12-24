/* Bronchoscope machines 3D: a flexible video bronchoscope, an EBUS bronchoscope (ultrasound tip, balloon, needle) and a rigid bronchoscope,
   each with its tower, drawn by chest3d.js as turnable shaded 3D scenes. A teaching drawing made by this app; real models differ.
   Facts about the EBUS and rigid scopes were checked against the International Textbook of Interventional Pulmonology (Musani and Dalar, WABIP / TUSAD 2025), chapters 3, 10 and 24.
   Tap a numbered dot or a name to see what the part does. */
(function () {
  const { h, views, L } = UI;
  const TAU = Math.PI * 2;

  /* ---------- words: [English, Khmer, French] (Khmer and French are drafts for review) ---------- */
  const TXT = {
    title: ['Bronchoscope machines 3D', 'ម៉ាស៊ីនឆ្លុះទងសួត 3D', 'Bronchoscopes et tours 3D'],
    sub: ['Turn the machine. Tap a numbered dot to see what each part does. Three kinds: video, EBUS and rigid.', 'បង្វិលម៉ាស៊ីន។ ចុចលើចំណុចលេខ ដើម្បីមើលថាផ្នែកនីមួយៗធ្វើអ្វី។ មានបីប្រភេទ៖ វីដេអូ EBUS និងរឹង។', 'Faites tourner la machine. Touchez un point numéroté pour voir le rôle de chaque pièce. Trois types : vidéo, EBUS et rigide.'],
    draft: ['Teaching drawing · draft for review', 'គំនូរបង្រៀន · សេចក្តីព្រាង ត្រូវពិនិត្យ', 'Dessin pédagogique · brouillon à relire'],
    hint: ['Drag to turn it. Scroll or use the buttons to zoom. Tap a numbered dot or a name in the list.', 'អូសដើម្បីបង្វិល។ រមូរ ឬប្រើប៊ូតុងដើម្បីពង្រីក។ ចុចចំណុចលេខ ឬឈ្មោះក្នុងបញ្ជី។', 'Faites glisser pour tourner. Molette ou boutons pour zoomer. Touchez un point numéroté ou un nom de la liste.'],
    kind: ['Machine', 'ម៉ាស៊ីន', 'Machine'],
    kVideo: ['Video bronchoscope', 'កែវឆ្លុះវីដេអូ', 'Bronchoscope vidéo'], kEbus: ['EBUS bronchoscope', 'កែវឆ្លុះ EBUS', 'Bronchoscope EBUS'], kRigid: ['Rigid bronchoscope', 'កែវឆ្លុះរឹង', 'Bronchoscope rigide'],
    balloon: ['Balloon on', 'ដាក់បាឡុង', 'Ballonnet gonflé'],
    front: ['Front', 'មុខ', 'Face'], back: ['Back', 'ក្រោយ', 'Dos'], right: ['Right side', 'ខាងស្តាំ', 'Côté droit'], left: ['Left side', 'ខាងឆ្វេង', 'Côté gauche'], auto: ['Auto turn', 'បង្វិលដោយខ្លួនឯង', 'Rotation auto'],
    zoom: ['Zoom to', 'ពង្រីកទៅ', 'Zoom sur'],
    zWhole: ['Whole machine', 'ម៉ាស៊ីនទាំងមូល', 'Machine entière'], zHandle: ['Handle', 'ដងកាន់', 'Poignée'], zTip: ['Tip', 'ចុង', 'Extrémité'], zTower: ['Tower', 'កំពូលម៉ាស៊ីន', 'Tour'],
    zHead: ['Head', 'ក្បាល', 'Tête'], zBarrels: ['Barrels', 'បំពង់រឹង', 'Tubes'],
    parts: ['Parts', 'ផ្នែក', 'Pièces'], does: ['What it does', 'វាធ្វើអ្វី', 'Son rôle'], pick: ['Tap a part to read about it.', 'ចុចលើផ្នែកមួយដើម្បីអាន។', 'Touchez une pièce pour la lire.'],
    note: ['Simple drawings made by this app, not copies of any maker\'s pictures; real models look different. The EBUS and rigid scope facts (sizes, angles, light, parts) were checked against the International Textbook of Interventional Pulmonology (Musani and Dalar, WABIP, 2025), chapters 3, 10 and 24. The numbers for the ordinary video scope are typical ones, so check the manual of your own scope.',
      'គំនូរសាមញ្ញដែលគូរដោយកម្មវិធីនេះ មិនមែនចម្លងរូបរបស់ក្រុមហ៊ុនណាមួយទេ ហើយម៉ាស៊ីនពិតមានរូបរាងខុសគ្នា។ ព័ត៌មានអំពីកែវឆ្លុះ EBUS និងកែវឆ្លុះរឹង (ទំហំ មុំ ពន្លឺ ផ្នែក) ត្រូវបានពិនិត្យជាមួយសៀវភៅ International Textbook of Interventional Pulmonology (Musani និង Dalar, WABIP, ២០២៥) ជំពូក ៣ ១០ និង ២៤។ លេខរបស់កែវឆ្លុះវីដេអូធម្មតាជាលេខទូទៅ សូមពិនិត្យសៀវភៅណែនាំនៃកែវឆ្លុះរបស់អ្នក។',
      'Dessins simples réalisés par cette application, pas des copies d\'images de fabricants ; les modèles réels diffèrent. Les données sur les endoscopes EBUS et rigide (tailles, angles, lumière, pièces) ont été vérifiées dans l\'International Textbook of Interventional Pulmonology (Musani et Dalar, WABIP, 2025), chapitres 3, 10 et 24. Les chiffres de l\'endoscope vidéo ordinaire sont des valeurs typiques : vérifiez la notice de votre appareil.'],
    nowebgl: ['This page needs 3D (WebGL), which this browser does not give. Try another browser.', 'ទំព័រនេះត្រូវការ 3D (WebGL) ដែលកម្មវិធីរុករកនេះមិនមាន។ សូមសាកល្បងកម្មវិធីរុករកផ្សេង។', 'Cette page nécessite la 3D (WebGL), que ce navigateur ne propose pas. Essayez un autre navigateur.']
  };
  const x = k => L(TXT[k]);

  /* ---------- the parts of each machine: name, what it does, zoom to ---------- */
  const P_HANDLE = { n: ['Control handle', 'ដងកាន់បញ្ជា', 'Poignée de commande'], d: ['The part you hold. It carries the lever, the suction valve and the working-channel port. Hold it in your left hand, so the right hand is free to feed the tube.', 'ផ្នែកដែលអ្នកកាន់។ វាមានដងរំកិល វ៉ាល់បូម និងច្រកបំពង់ការងារ។ កាន់វាដោយដៃឆ្វេង ដើម្បីឱ្យដៃស្តាំទំនេរសម្រាប់ដាក់បំពង់ចូល។', 'La partie que l\'on tient. Elle porte le levier, la valve d\'aspiration et l\'orifice du canal opérateur. Tenez-la de la main gauche : la main droite est libre pour avancer le tube.'], z: 'handle' };
  const P_LEVER = { n: ['Angulation lever', 'ដងបត់ចុង', 'Levier d\'angulation'], d: ['Moved with the thumb. It bends the tip up or down in one plane. To look to the side you also turn the whole scope with your wrist.', 'រំកិលដោយមេដៃ។ វាបត់ចុងឡើងលើ ឬចុះក្រោមក្នុងប្លង់មួយ។ ដើម្បីមើលទៅចំហៀង អ្នកក៏បង្វិលកែវឆ្លុះទាំងមូលដោយកដៃ។', 'Se manie avec le pouce. Il fléchit l\'extrémité vers le haut ou le bas dans un seul plan. Pour regarder sur le côté, on tourne aussi tout l\'endoscope avec le poignet.'], z: 'handle' };
  const P_SUCT = { n: ['Suction valve', 'វ៉ាល់បូម', 'Valve d\'aspiration'], d: ['A push button. Press it to suck out secretions or blood through the working channel; let go to stop. The suction tube from the canister is joined here.', 'ប៊ូតុងចុច។ ចុចដើម្បីបូមទឹកស្លេស ឬឈាមតាមបំពង់ការងារ ហើយលែងដើម្បីឈប់។ បំពង់បូមពីដបប្រមូលភ្ជាប់នៅទីនេះ។', 'Un bouton-poussoir. Appuyez pour aspirer les sécrétions ou le sang par le canal opérateur ; relâchez pour arrêter. Le tuyau d\'aspiration du bocal se branche ici.'], z: 'handle' };
  const P_PUMP = { n: ['Suction pump and canister', 'ម៉ាស៊ីនបូម និងដបប្រមូល', 'Pompe d\'aspiration et bocal'], d: ['Pulls secretions through the suction tube into the canister. Test the suction before the scope goes in.', 'ទាញទឹកស្លេសតាមបំពង់បូមចូលក្នុងដបប្រមូល។ សាកល្បងកម្លាំងបូមមុនពេលដាក់កែវឆ្លុះចូល។', 'Aspire les sécrétions par le tuyau d\'aspiration jusque dans le bocal. Testez l\'aspiration avant d\'introduire l\'endoscope.'], z: 'tower' };
  const P_MON = { n: ['Monitor', 'អេក្រង់', 'Écran'], d: ['Shows the live picture from the airway. Put it where you can look straight at it without twisting your neck.', 'បង្ហាញរូបភាពផ្ទាល់ពីផ្លូវដង្ហើម។ ដាក់វាកន្លែងដែលអ្នកអាចមើលត្រង់ដោយមិនបង្វិលក។', 'Montre l\'image en direct des voies aériennes. Placez-le de façon à le regarder bien en face, sans tourner le cou.'], z: 'tower' };
  const P_PROC = { n: ['Video processor', 'ឧបករណ៍ដំណើរការវីដេអូ', 'Processeur vidéo'], d: ['Turns the signal from the camera chip into the picture on the monitor. Here you set the white balance, freeze or record a picture and sometimes enhance the colours.', 'បម្លែងសញ្ញាពីឈីបកាមេរ៉ាទៅជារូបភាពលើអេក្រង់។ នៅទីនេះអ្នកកំណត់ white balance ថតជាប់ ឬថតរូបភាព ហើយពេលខ្លះសម្រិតពណ៌។', 'Transforme le signal de la puce de la caméra en image sur l\'écran. On y règle la balance des blancs, on fige ou enregistre une image et parfois on rehausse les couleurs.'], z: 'tower' };
  const P_LIGHT = { n: ['Light source', 'ប្រភពពន្លឺ', 'Source de lumière'], d: ['Makes the bright, cool light that goes down the scope to light the airway. Set the brightness here. A hospital needs at least two, one for the daily list and one as a back-up (textbook chapter 24).', 'បង្កើតពន្លឺភ្លឺ និងត្រជាក់ ដែលចុះតាមកែវឆ្លុះទៅបំភ្លឺផ្លូវដង្ហើម។ កំណត់កម្រិតភ្លឺនៅទីនេះ។ មន្ទីរពេទ្យត្រូវការយ៉ាងតិចពីរ មួយសម្រាប់ការងារប្រចាំថ្ងៃ និងមួយសម្រាប់ជំនួស (ជំពូក ២៤)។', 'Produit la lumière vive et froide qui descend dans l\'endoscope pour éclairer les voies aériennes. On règle ici l\'intensité. Un service en a besoin d\'au moins deux, une pour le programme et une de secours (chapitre 24 du livre).'], z: 'tower' };

  const PARTS = {
    video: [P_HANDLE, P_LEVER, P_SUCT,
      { n: ['Working-channel port', 'ច្រកបំពង់ការងារ', 'Orifice du canal opérateur'], d: ['The opening where forceps, brushes, needles and a syringe of local anaesthetic go in. Its rubber valve stops air and suction from leaking out.', 'ច្រកសម្រាប់ដាក់ដង្កៀប ច្រាស ម្ជុល និងសឺរាំងថ្នាំស្ពឹកចូល។ វ៉ាល់កៅស៊ូរបស់វាការពារមិនឱ្យខ្យល់ និងកម្លាំងបូមលេចចេញ។', 'L\'ouverture par laquelle entrent pinces, brosses, aiguilles et seringue d\'anesthésique local. Sa valve en caoutchouc empêche l\'air et l\'aspiration de fuir.'], z: 'handle' },
      { n: ['Insertion tube', 'បំពង់ដាក់ចូល', 'Tube d\'insertion'], d: ['The long flexible tube that goes in through the nose or mouth. Inside run the light fibres, the picture cable, the wires that bend the tip and the working channel. A typical adult scope is about 5 to 6 mm wide and about 55 to 60 cm long.', 'បំពង់វែងបត់បែនបានដែលចូលតាមច្រមុះ ឬមាត់។ នៅខាងក្នុងមានខ្សែភ្លើង ខ្សែរូបភាព ខ្សែដែលបត់ចុង និងបំពង់ការងារ។ កែវឆ្លុះមនុស្សធំធម្មតាមានទំហំប្រហែល ៥ ទៅ ៦ មម និងវែងប្រហែល ៥៥ ទៅ ៦០ សម។', 'Le long tube souple qui entre par le nez ou la bouche. À l\'intérieur passent les fibres de lumière, le câble d\'image, les fils qui fléchissent l\'extrémité et le canal opérateur. Un endoscope d\'adulte typique mesure environ 5 à 6 mm de large et 55 à 60 cm de long.'], z: 'whole' },
      { n: ['Bending section', 'ផ្នែកបត់', 'Partie fléchissante'], d: ['The last few centimetres of the tube, made of small joints. The wires pull it when you move the lever. A typical tip bends about 180 degrees up and about 130 degrees down.', 'ផ្នែកចុងក្រោយប៉ុន្មានសង់ទីម៉ែត្រនៃបំពង់ ធ្វើពីកំណាត់តូចៗ។ ខ្សែទាញវានៅពេលអ្នករំកិលដង។ ចុងធម្មតាបត់បានប្រហែល ១៨០ ដឺក្រេឡើងលើ និងប្រហែល ១៣០ ដឺក្រេចុះក្រោម។', 'Les derniers centimètres du tube, faits de petites articulations. Les fils la tirent quand on bouge le levier. Une extrémité typique fléchit d\'environ 180 degrés vers le haut et 130 vers le bas.'], z: 'bend' },
      { n: ['Distal tip', 'ចុងកែវឆ្លុះ', 'Extrémité distale'], d: ['On the tip face you see the camera lens, two light guides and the opening of the working channel. The camera chip sits right behind the lens. The view is wide, about 120 degrees.', 'នៅលើមុខចុង អ្នកឃើញកែវកាមេរ៉ា ផ្លូវភ្លើងពីរ និងមាត់បំពង់ការងារ។ ឈីបកាមេរ៉ានៅពីក្រោយកែវ។ ចំណុចមើលទូលាយ ប្រហែល ១២០ ដឺក្រេ។', 'Sur la face de l\'extrémité on voit l\'objectif de la caméra, deux guides de lumière et l\'ouverture du canal opérateur. La puce de la caméra est juste derrière l\'objectif. Le champ de vision est large, environ 120 degrés.'], z: 'tip' },
      { n: ['Universal cord and plug', 'ខ្សែធំ និងដោតភ្ជាប់', 'Cordon et connecteur'], d: ['Carries power, the picture signal and the light between the tower and the scope. Plug it in firmly, and check that the picture is on the monitor before you use the scope.', 'នាំអគ្គិសនី សញ្ញារូបភាព និងពន្លឺរវាងកំពូលម៉ាស៊ីន និងកែវឆ្លុះ។ ដោតវាឱ្យណែន ហើយពិនិត្យថារូបភាពនៅលើអេក្រង់មុនពេលប្រើ។', 'Transporte le courant, le signal d\'image et la lumière entre la tour et l\'endoscope. Branchez-le fermement et vérifiez que l\'image est sur l\'écran avant d\'utiliser l\'endoscope.'], z: 'whole' },
      P_PROC, P_LIGHT, P_MON, P_PUMP],
    ebus: [P_HANDLE, P_LEVER, P_SUCT,
      { n: ['Working-channel port', 'ច្រកបំពង់ការងារ', 'Orifice du canal opérateur'], d: ['The needle catheter goes in here. The working channel of the three EBUS scopes in the textbook table is 2.0 to 2.2 mm wide.', 'ម្ជុលចូលតាមច្រកនេះ។ បំពង់ការងារនៃកែវឆ្លុះ EBUS ទាំងបីក្នុងតារាងសៀវភៅ ទូលាយ ២.០ ទៅ ២.២ មម។', 'Le cathéter-aiguille entre ici. Le canal opérateur des trois endoscopes EBUS du tableau du livre mesure 2,0 à 2,2 mm.'], z: 'handle' },
      { n: ['Insertion tube', 'បំពង់ដាក់ចូល', 'Tube d\'insertion'], d: ['In the three EBUS scopes listed in the textbook the insertion tube is 6.3 mm wide and the working length is 60 cm. The tip end is a little thicker (6.6 to 7.3 mm) because it carries the ultrasound probe.', 'កែវឆ្លុះ EBUS ទាំងបីក្នុងសៀវភៅ មានបំពង់ដាក់ចូលទូលាយ ៦.៣ មម និងប្រវែងធ្វើការ ៦០ សម។ ចុងក្រោយក្រាស់ជាងបន្តិច (៦.៦ ទៅ ៧.៣ មម) ព្រោះមានដុំអ៊ុលត្រាសោន។', 'Dans les trois endoscopes EBUS du livre, le tube d\'insertion mesure 6,3 mm de large et la longueur utile 60 cm. L\'extrémité est un peu plus épaisse (6,6 à 7,3 mm) car elle porte la sonde échographique.'], z: 'whole' },
      { n: ['Bending section', 'ផ្នែកបត់', 'Partie fléchissante'], d: ['Bends about 120 to 160 degrees up and 70 to 90 degrees down in the three scopes listed in the textbook, so the tip can press the balloon firmly on the airway wall.', 'បត់បានប្រហែល ១២០ ទៅ ១៦០ ដឺក្រេឡើងលើ និង ៧០ ទៅ ៩០ ដឺក្រេចុះក្រោម ក្នុងកែវឆ្លុះទាំងបីក្នុងសៀវភៅ ដូច្នេះចុងអាចសង្កត់បាឡុងលើជញ្ជាំងផ្លូវដង្ហើមបានណែន។', 'Fléchit d\'environ 120 à 160 degrés vers le haut et 70 à 90 vers le bas dans les trois endoscopes du livre : l\'extrémité peut ainsi appuyer fermement le ballonnet sur la paroi.'], z: 'bend' },
      { n: ['Camera and light (forward-oblique)', 'កាមេរ៉ា និងពន្លឺ (មើលទៅមុខ-ទ្រេត)', 'Caméra et lumière (oblique avant)'], d: ['The camera looks forward but a little to the side (10 to 45 degrees in the three scopes in the textbook), with a field of view of 80 to 120 degrees. So the picture looks a little different from an ordinary scope.', 'កាមេរ៉ាមើលទៅមុខ ប៉ុន្តែទ្រេតទៅចំហៀងបន្តិច (១០ ទៅ ៤៥ ដឺក្រេ ក្នុងកែវឆ្លុះទាំងបីក្នុងសៀវភៅ) ចំណុចមើល ៨០ ទៅ ១២០ ដឺក្រេ។ ដូច្នេះរូបភាពមើលទៅខុសពីកែវឆ្លុះធម្មតាបន្តិច។', 'La caméra regarde vers l\'avant mais un peu de côté (10 à 45 degrés dans les trois endoscopes du livre), avec un champ de 80 à 120 degrés. L\'image paraît donc un peu différente de celle d\'un endoscope ordinaire.'], z: 'tip' },
      { n: ['Ultrasound transducer', 'ដុំអ៊ុលត្រាសោន', 'Sonde échographique'], d: ['A curved (convex) ultrasound array on top of the tip. It scans a fan-shaped slice in line with the scope, about 65 to 75 degrees wide, with sound of 5 to 13 MHz in the three scopes listed.', 'ម៉ាទ្រីសអ៊ុលត្រាសោនកោងនៅលើចុង។ វាស្កែនផ្នែកមូលរាងកង្ហារតាមបណ្ដោយកែវឆ្លុះ ទូលាយប្រហែល ៦៥ ទៅ ៧៥ ដឺក្រេ ជាមួយសំឡេង ៥ ទៅ ១៣ MHz ក្នុងកែវឆ្លុះទាំងបី។', 'Une barrette échographique convexe sur le dessus de l\'extrémité. Elle balaie une coupe en éventail dans l\'axe de l\'endoscope, large de 65 à 75 degrés environ, avec des ultrasons de 5 à 13 MHz dans les trois endoscopes listés.'], z: 'tip' },
      { n: ['Balloon', 'បាឡុង', 'Ballonnet'], d: ['A small balloon that can be filled with water over the transducer. Pressed on the airway wall it gives a clear picture, because water carries sound much better than air. Switch "Balloon on" to see it.', 'បាឡុងតូចដែលអាចបំពេញដោយទឹកពីលើដុំអ៊ុលត្រាសោន។ សង្កត់លើជញ្ជាំងផ្លូវដង្ហើម វាឱ្យរូបភាពច្បាស់ ព្រោះទឹកនាំសំឡេងបានល្អជាងខ្យល់។ ចុច «ដាក់បាឡុង» ដើម្បីមើល។', 'Un petit ballonnet que l\'on peut remplir d\'eau sur la sonde. Appuyé contre la paroi, il donne une image nette, car l\'eau transmet bien mieux le son que l\'air. Activez « Ballonnet gonflé » pour le voir.'], z: 'tip' },
      { n: ['Aspiration needle', 'ម្ជុលបូម', 'Aiguille de ponction'], d: ['The fine needle comes out of the working channel and you watch it go into the lymph node on the ultrasound picture, so you take the sample under direct sight (EBUS-TBNA).', 'ម្ជុលតូចចេញពីបំពង់ការងារ ហើយអ្នកមើលវាចូលក្នុងកូនកណ្ដុរលើរូបអ៊ុលត្រាសោន ដូច្នេះអ្នកយកសំណាកក្រោមការមើលផ្ទាល់ (EBUS-TBNA)។', 'L\'aiguille fine sort du canal opérateur et on la voit entrer dans le ganglion sur l\'image échographique : le prélèvement se fait sous contrôle direct (EBUS-TBNA).'], z: 'tip' },
      { n: ['Cords (video and ultrasound)', 'ខ្សែ (វីដេអូ និងអ៊ុលត្រាសោន)', 'Cordons (vidéo et échographie)'], d: ['One cord carries the picture and the light to the video tower, the other carries the ultrasound signal to the ultrasound processor.', 'ខ្សែមួយនាំរូបភាព និងពន្លឺទៅកំពូលវីដេអូ ខ្សែមួយទៀតនាំសញ្ញាអ៊ុលត្រាសោនទៅឧបករណ៍អ៊ុលត្រាសោន។', 'Un cordon transporte l\'image et la lumière vers la tour vidéo, l\'autre transporte le signal échographique vers le processeur échographique.'], z: 'whole' },
      { n: ['Ultrasound processor', 'ឧបករណ៍អ៊ុលត្រាសោន', 'Processeur échographique'], d: ['Makes the grey ultrasound picture from the transducer signal. You set depth, gain and the picture you want to freeze or save.', 'បង្កើតរូបអ៊ុលត្រាសោនពណ៌ប្រផេះពីសញ្ញារបស់ដុំអ៊ុលត្រាសោន។ អ្នកកំណត់ជម្រៅ កម្លាំង និងរូបដែលចង់ថតជាប់ ឬរក្សាទុក។', 'Fabrique l\'image échographique en gris à partir du signal de la sonde. On y règle la profondeur, le gain et l\'image à figer ou enregistrer.'], z: 'tower' },
      { n: ['Video processor and light source', 'ឧបករណ៍វីដេអូ និងប្រភពពន្លឺ', 'Processeur vidéo et source de lumière'], d: ['Same as for an ordinary video scope: the video processor makes the airway picture and the light source lights the airway. In the picture they are the two units under the ultrasound processor.', 'ដូចកែវឆ្លុះវីដេអូធម្មតា៖ ឧបករណ៍វីដេអូបង្កើតរូបផ្លូវដង្ហើម ហើយប្រភពពន្លឺបំភ្លឺផ្លូវដង្ហើម។ នៅក្នុងរូប ពួកវាជាពីរឯកតានៅក្រោមឧបករណ៍អ៊ុលត្រាសោន។', 'Comme pour un endoscope vidéo ordinaire : le processeur vidéo fait l\'image des voies aériennes et la source éclaire. Sur le dessin, ce sont les deux unités sous le processeur échographique.'], z: 'tower' },
      { n: ['Monitor (two pictures)', 'អេក្រង់ (រូបពីរ)', 'Écran (deux images)'], d: ['Shows the airway picture and the ultrasound picture side by side. You watch the lymph node and the needle on the ultrasound side.', 'បង្ហាញរូបផ្លូវដង្ហើម និងរូបអ៊ុលត្រាសោនពីរគូរគ្នា។ អ្នកមើលកូនកណ្ដុរ និងម្ជុលនៅខាងអ៊ុលត្រាសោន។', 'Montre côte à côte l\'image des voies aériennes et l\'image échographique. On suit le ganglion et l\'aiguille du côté échographique.'], z: 'tower' },
      P_PUMP],
    rigid: [
      { n: ['Rigid barrel', 'បំពង់រឹង', 'Tube rigide'], d: ['The straight metal tube that goes through the mouth into the windpipe. It keeps the airway open, and the telescope, suction catheters and instruments all pass through it. It comes in several widths.', 'បំពង់លោហៈត្រង់ដែលចូលតាមមាត់ទៅក្នុងបំពង់ខ្យល់។ វារក្សាផ្លូវដង្ហើមឱ្យបើក ហើយកែវពង្រីក បំពង់បូម និងឧបករណ៍ទាំងអស់ឆ្លងកាត់វា។ វាមានទំហំច្រើន។', 'Le tube métallique droit qui passe par la bouche jusque dans la trachée. Il garde les voies aériennes ouvertes ; le télescope, les sondes d\'aspiration et les instruments passent tous par lui. Il existe en plusieurs diamètres.'], z: 'whole' },
      { n: ['Bevelled tip', 'ចុងកាត់ទ្រេត', 'Extrémité biseautée'], d: ['The slanted end. In the textbook pictures the bevel is passed under the epiglottis to reach the vocal cords, and then through them. The slant also helps the barrel to push past tissue.', 'ចុងកាត់ទ្រេត។ ក្នុងរូបនៃសៀវភៅ ចុងទ្រេតត្រូវបានដាក់ក្រោមអេពីក្លូទីស ដើម្បីទៅដល់សរសៃសំឡេង រួចឆ្លងកាត់វា។ ទ្រេតនេះក៏ជួយឱ្យបំពង់រុញកាត់ជាលិកាបាន។', 'L\'extrémité en biseau. Dans les images du livre, le biseau passe sous l\'épiglotte pour atteindre les cordes vocales, puis les franchit. Le biseau aide aussi le tube à écarter les tissus.'], z: 'tip' },
      { n: ['Colour-coded barrels', 'បំពង់រឹងដាក់ពណ៌', 'Tubes à code couleur'], d: ['The textbook says the barrels of different sizes are colour-coded, and one universal head fits all of them. Pick the size that suits the patient and the job.', 'សៀវភៅនិយាយថាបំពង់ទំហំផ្សេងៗមានពណ៌សម្គាល់ ហើយក្បាលសកលមួយប្រើបានជាមួយទាំងអស់។ ជ្រើសទំហំដែលសមនឹងអ្នកជំងឺ និងការងារ។', 'Le livre précise que les tubes de tailles différentes sont codés par couleur et qu\'une même tête universelle s\'adapte à tous. Choisissez la taille selon le patient et le geste.'], z: 'barrels' },
      { n: ['Universal proximal head', 'ក្បាលសកល', 'Tête proximale universelle'], d: ['The head at the back of the barrel. One universal head (as in the Efer-Dumon design) connects to all the barrels. It carries the ports for light, ventilation, telescope and instruments.', 'ក្បាលនៅខាងក្រោយបំពង់។ ក្បាលសកលមួយ (ដូចរចនា Efer-Dumon) ភ្ជាប់បានជាមួយបំពង់ទាំងអស់។ វាមានច្រកសម្រាប់ពន្លឺ ខ្យល់ កែវពង្រីក និងឧបករណ៍។', 'La tête à l\'arrière du tube. Une seule tête universelle (comme dans le modèle Efer-Dumon) se monte sur tous les tubes. Elle porte les orifices pour la lumière, la ventilation, le télescope et les instruments.'], z: 'head' },
      { n: ['Ventilation port', 'ច្រកខ្យល់', 'Orifice de ventilation'], d: ['A side port where the anaesthesia circuit or jet ventilation is joined, so the patient is ventilated through the barrel while you work.', 'ច្រកចំហៀងសម្រាប់ភ្ជាប់បំពង់ខ្យល់ថ្នាំសណ្តំ ឬខ្យល់ jet ដើម្បីឱ្យអ្នកជំងឺដកដង្ហើមតាមបំពង់ពេលអ្នកធ្វើការ។', 'Un orifice latéral où l\'on branche le circuit d\'anesthésie ou la ventilation jet, pour ventiler le patient par le tube pendant le geste.'], z: 'head' },
      { n: ['Light post', 'ច្រកភ្លើង', 'Prise de lumière'], d: ['The light cable from the xenon light source plugs in here. The textbook says a prismatic light deflector at the back lets the whole lumen of the barrel be used.', 'ខ្សែភ្លើងពីប្រភពពន្លឺ xenon ដោតនៅទីនេះ។ សៀវភៅនិយាយថា ឧបករណ៍បង្វែរពន្លឺរាងព្រីសនៅខាងក្រោយ អនុញ្ញាតឱ្យប្រើប្រហោងទាំងមូលនៃបំពង់។', 'Le câble de lumière de la source xénon se branche ici. Le livre explique qu\'un déflecteur prismatique à l\'arrière permet d\'utiliser toute la lumière du tube.'], z: 'head' },
      { n: ['Instrument port', 'ច្រកឧបករណ៍', 'Orifice des instruments'], d: ['The capped opening at the back. The telescope, forceps, suction catheters and other tools go in through it.', 'ច្រកមានគម្របនៅខាងក្រោយ។ កែវពង្រីក ដង្កៀប បំពង់បូម និងឧបករណ៍ផ្សេងៗចូលតាមវា។', 'L\'ouverture à capuchon à l\'arrière. Le télescope, les pinces, les sondes d\'aspiration et les autres outils entrent par là.'], z: 'head' },
      { n: ['Rigid telescope', 'កែវពង្រីករឹង', 'Télescope rigide'], d: ['A thin rigid optical rod passed through the central opening of the barrel. You can look down its eyepiece, or fit a video camera to it.', 'ដំបងអុបទិករឹងស្តើងដែលដាក់កាត់រន្ធកណ្តាលនៃបំពង់។ អ្នកអាចមើលតាមកែវភ្នែករបស់វា ឬភ្ជាប់កាមេរ៉ាវីដេអូ។', 'Une fine tige optique rigide passée dans l\'ouverture centrale du tube. On peut regarder par l\'oculaire ou y fixer une caméra vidéo.'], z: 'head' },
      { n: ['Camera head', 'ក្បាលកាមេរ៉ា', 'Tête de caméra'], d: ['A small camera on the eyepiece (a charge-coupled chip) sends the picture to the monitor so the whole team can watch and record the procedure.', 'កាមេរ៉ាតូចនៅលើកែវភ្នែក (ឈីប CCD) បញ្ជូនរូបភាពទៅអេក្រង់ ដើម្បីឱ្យក្រុមទាំងមូលមើល និងថតបាន។', 'Une petite caméra sur l\'oculaire (puce CCD) envoie l\'image à l\'écran pour que toute l\'équipe suive et enregistre le geste.'], z: 'head' },
      P_LIGHT,
      { n: ['Video processor and monitor', 'ឧបករណ៍វីដេអូ និងអេក្រង់', 'Processeur vidéo et écran'], d: ['The processor turns the camera signal into the picture on the monitor, and lets you freeze and record it.', 'ឧបករណ៍បម្លែងសញ្ញាកាមេរ៉ាទៅជារូបលើអេក្រង់ ហើយអនុញ្ញាតឱ្យថតជាប់ និងថតទុក។', 'Le processeur transforme le signal de la caméra en image sur l\'écran et permet de la figer et de l\'enregistrer.'], z: 'tower' },
      P_PUMP]
  };

  /* ---------- the scenes ---------- */
  const BLK = [0.12, 0.13, 0.16], DK = [0.06, 0.07, 0.09], GR = [0.52, 0.55, 0.60], GRD = [0.30, 0.32, 0.37], TEAL = [0.08, 0.60, 0.64], BLUE = [0.20, 0.42, 0.82],
    RED = [0.82, 0.20, 0.18], YEL = [0.96, 0.78, 0.16], ORG = [0.96, 0.52, 0.10], GRN = [0.20, 0.68, 0.34], STAGE = [0.93, 0.96, 1.0], GLASS = [0.04, 0.07, 0.17], STEEL = [0.80, 0.82, 0.86], STEELD = [0.58, 0.61, 0.67];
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
  function along(path, f) {
    const seg = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = len(sub(path[i], path[i - 1])); seg.push(l); tot += l; }
    let s = f * tot; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const t = seg[i] ? Math.min(1, s / seg[i]) : 0; return { p: add(path[i], mul(sub(path[i + 1], path[i]), t)), d: norm(sub(path[i + 1], path[i])), i }; } s -= seg[i]; }
  }
  function helpers(it) {
    return {
      box: (c, s, col, mat, u, v) => it.push({ t: 'box', c, s, col, mat: mat == null ? 6 : mat, u, v }),
      cyl: (a, b, r, col, mat, r1, sides) => it.push({ t: 'cyl', a, b, r, r1, col, mat: mat == null ? 6 : mat, sides: sides || 20 }),
      disc: (c, n, r, col, mat) => it.push({ t: 'disc', c, n, r, col, mat: mat == null ? 7 : mat, sides: 28 }),
      ball: (c, r, col, mat) => it.push({ t: 'ball', c, r, col, mat: mat == null ? 6 : mat }),
      tube: (pts, r, col, mat, r1, sides) => it.push({ t: 'tube', pts, r, r1, col, mat: mat == null ? 6 : mat, sides: sides || 10 }),
      line: (a, b, r, col) => it.push({ t: 'line', a, b, r, col, mat: 7 }),
      quad: (p, col, mat) => it.push({ t: 'quad', p, col, mat: mat == null ? 7 : mat }),
      bev: (a, b, r, L2, col, faceCol, u) => it.push({ t: 'bevel', a, b, r, L: L2, u: u || [0, 1, 0], col, faceCol, mat: 6, sides: 28 })
    };
  }
  /* a flat sector (an ultrasound fan) on the screen, made of thin triangles */
  function sector(H, cx, cy, z, R, half, col, n) {
    for (let i = 0; i < (n || 24); i++) {
      const a0 = -half + 2 * half * i / (n || 24), a1 = -half + 2 * half * (i + 1) / (n || 24), ap = [cx, cy, z];
      H.quad([ap, [cx + R * Math.sin(a0), cy - R * Math.cos(a0), z], [cx + R * Math.sin(a1), cy - R * Math.cos(a1), z], ap], col);
    }
  }

  const TX = -1.3, PLUGZ = 0.45, PX = TX + 0.31, PY = -0.60;
  /* the tower: cart, pump, light source, video processor (and, for EBUS, an ultrasound processor), monitor, canister */
  function tower(H, o) {
    const { box, cyl, disc, ball, tube, line } = H, ty = o.us ? 0.275 : 0;
    box([TX, -1.19, 0], [1.05, 0.07, 0.80], GRD, 0);
    [-1.72, -0.88].forEach(wx => [-0.30, 0.30].forEach(wz => { cyl([wx - 0.03, -1.30, wz], [wx + 0.03, -1.30, wz], 0.08, DK, 0, null, 16); box([wx, -1.23, wz], [0.05, 0.06, 0.07], GR, 0); }));
    const PAN = [0.74, 0.77, 0.82];
    box([TX, -0.60 + ty / 2, -0.325], [0.95, 1.05 + ty, 0.03], PAN, 0); box([TX - 0.48, -0.60 + ty / 2, 0], [0.03, 1.05 + ty, 0.68], PAN, 0); box([TX + 0.48, -0.60 + ty / 2, 0], [0.03, 1.05 + ty, 0.68], PAN, 0);
    /* suction pump */
    box([TX, -0.93, 0.0], [0.92, 0.36, 0.66], [0.87, 0.89, 0.92]); box([TX, -0.93, 0.335], [0.84, 0.28, 0.012], [0.20, 0.22, 0.27], 0);
    cyl([TX - 0.22, -0.93, 0.341], [TX - 0.22, -0.93, 0.35], 0.085, GR, 6, null, 28); disc([TX - 0.22, -0.93, 0.352], [0, 0, 1], 0.07, [0.96, 0.97, 0.98]);
    line([TX - 0.22, -0.93, 0.354], [TX - 0.19, -0.90, 0.354], 0.004, RED);
    cyl([TX + 0.12, -0.93, 0.341], [TX + 0.12, -0.93, 0.375], 0.035, BLUE, 6); cyl([TX + 0.28, -0.93, 0.341], [TX + 0.28, -0.93, 0.355], 0.028, [0.3, 0.8, 0.4], 6);
    /* light source */
    box([TX, -0.60, 0.0], [0.92, 0.26, 0.66], [0.85, 0.87, 0.90]); box([TX, -0.60, 0.335], [0.84, 0.19, 0.012], [0.16, 0.18, 0.23], 0);
    for (let k = 0; k < 5; k++) box([TX - 0.30 + k * 0.045, -0.60, 0.344], [0.028, 0.04 + 0.016 * k, 0.006], k < 3 ? [0.30, 0.85, 0.45] : YEL, 7);
    ball([TX - 0.40, -0.545, 0.346], 0.018, [0.3, 0.9, 0.4], 7);
    box([TX + 0.31, -0.60, 0.36], [0.17, 0.14, 0.05], GR, 6); disc([TX + 0.31, -0.60, 0.386], [0, 0, 1], 0.045, DK);
    /* video processor */
    box([TX, -0.32, 0.0], [0.92, 0.26, 0.66], [0.85, 0.87, 0.90]); box([TX, -0.32, 0.335], [0.84, 0.19, 0.012], [0.16, 0.18, 0.23], 0);
    box([TX - 0.20, -0.32, 0.344], [0.34, 0.12, 0.006], [0.16, 0.42, 0.58], 7);
    [RED, YEL, [0.3, 0.8, 0.4]].forEach((c, k) => ball([TX + 0.12 + k * 0.07, -0.32, 0.346], 0.021, c, 6));
    box([TX + 0.33, -0.34, 0.344], [0.06, 0.03, 0.01], GR, 6); box([TX + 0.33, -0.28, 0.344], [0.06, 0.03, 0.01], GR, 6);
    if (o.us) {   /* ultrasound processor on top */
      box([TX, -0.04, 0.0], [0.92, 0.26, 0.66], [0.85, 0.87, 0.90]); box([TX, -0.04, 0.335], [0.84, 0.19, 0.012], [0.16, 0.18, 0.23], 0);
      box([TX - 0.20, -0.04, 0.344], [0.34, 0.12, 0.006], [0.12, 0.12, 0.14], 7); sector(H, TX - 0.20, 0.0, 0.3475, 0.10, 0.6, [0.55, 0.57, 0.60], 12);
      [BLUE, YEL, GRN].forEach((c, k) => ball([TX + 0.10 + k * 0.07, -0.04, 0.346], 0.02, c, 6));
      box([TX + 0.33, -0.04, 0.36], [0.12, 0.10, 0.04], GR, 6);
    }
    box([TX, -0.17 + ty, 0.0], [0.96, 0.03, 0.70], GR, 0);
    /* pole, arm and monitor */
    cyl([TX, -0.155 + ty, -0.27], [TX, 0.46 + ty, -0.27], 0.04, GR, 6, null, 16);
    box([TX, 0.46 + ty, -0.19], [0.10, 0.07, 0.19], GRD, 0);
    box([TX, 0.78 + ty, -0.10], [1.22, 0.78, 0.07], [0.10, 0.11, 0.14], 6); box([TX, 0.78 + ty, -0.0635], [1.12, 0.69, 0.004], [0.03, 0.04, 0.07], 0);
    const SZ = -0.0605, SY = 0.79 + ty;
    const airway = (cx, cy, k) => {
      disc([cx, cy, SZ], [0, 0, 1], 0.32 * k, [0.62, 0.28, 0.27]); disc([cx, cy, SZ + 0.0015], [0, 0, 1], 0.28 * k, [0.78, 0.40, 0.37]); disc([cx, cy, SZ + 0.003], [0, 0, 1], 0.22 * k, [0.88, 0.50, 0.45]);
      disc([cx - 0.095 * k, cy - 0.01 * k, SZ + 0.0045], [0, 0, 1], 0.085 * k, [0.14, 0.05, 0.07]); disc([cx + 0.095 * k, cy - 0.01 * k, SZ + 0.0045], [0, 0, 1], 0.085 * k, [0.14, 0.05, 0.07]);
      box([cx, cy, SZ + 0.006], [0.022 * k, 0.20 * k, 0.002], [0.92, 0.66, 0.58], 7);
    };
    if (o.us) {
      airway(TX - 0.28, SY, 0.78);
      sector(H, TX + 0.29, SY + 0.27, SZ, 0.50, 0.62, [0.30, 0.31, 0.34], 28); sector(H, TX + 0.29, SY + 0.27, SZ + 0.0015, 0.34, 0.62, [0.46, 0.47, 0.50], 24);
      disc([TX + 0.25, SY - 0.02, SZ + 0.003], [0, 0, 1], 0.065, [0.10, 0.10, 0.12]);          /* a lymph node (dark oval) */
      line([TX + 0.50, SY - 0.19, SZ + 0.0045], [TX + 0.30, SY - 0.05, SZ + 0.0045], 0.004, [0.96, 0.96, 0.98]);   /* the needle, bright */
    } else airway(TX, SY, 1);
    box([TX, SY - 0.37, -0.0635], [0.10, 0.012, 0.004], [0.4, 0.8, 0.5], 7);
    /* canister on the right side and its tube to the pump */
    cyl([TX + 0.62, -1.12, 0.12], [TX + 0.62, -0.80, 0.12], 0.115, [0.78, 0.90, 0.97], 6, null, 26); cyl([TX + 0.62, -0.80, 0.12], [TX + 0.62, -0.765, 0.12], 0.122, BLUE, 6, null, 26);
    tube(spline([[TX + 0.62, -0.765, 0.12], [TX + 0.62, -0.70, 0.30], [TX + 0.40, -0.80, 0.46], [TX + 0.12, -0.93, 0.40]], 8), 0.016, [0.72, 0.86, 0.92], 6);
    return { ty, anch: { proc: [TX, -0.32, 0.36], light: [TX - 0.36, -0.60, 0.36], mon: [TX + 0.50, 0.50 + ty, -0.05], pump: [TX - 0.30, -0.93, 0.36], us: [TX - 0.30, -0.04, 0.36] } };
  }
  function plug(H, ptz) {   /* the scope plug on the light source */
    H.box([PX, PY, PLUGZ], [0.13, 0.12, 0.10], BLK, 6); H.box([PX, PY + 0.065, PLUGZ + 0.06], [0.07, 0.05, 0.07], GRD, 0);
  }

  /* flexible scopes (video and EBUS) */
  function flexible(H, tw, kind, balloon) {
    const { box, cyl, disc, ball, tube } = H, us = kind === 'ebus', HX = 0.55, HZ = 0.12, rT = us ? 0.034 : 0.030;
    cyl([HX, -0.40, HZ], [HX, -0.22, HZ], 0.034, BLK, 0, 0.085, 18);
    cyl([HX, -0.22, HZ], [HX, 0.22, HZ], 0.085, BLK, 6, 0.100, 24);
    cyl([HX, -0.025, HZ], [HX, 0.025, HZ], 0.0925, TEAL, 6, null, 24);
    cyl([HX, 0.20, HZ], [HX, 0.52, HZ], 0.135, BLK, 6, 0.13, 28);
    cyl([HX, 0.50, HZ], [HX, 0.535, HZ], 0.12, GRD, 6, null, 28);
    [[HX - 0.055, RED], [HX, YEL], [HX + 0.055, GR]].forEach(b => cyl([b[0], 0.43, HZ + 0.130], [b[0], 0.43, HZ + 0.158], 0.022, b[1], 6, null, 12));
    cyl([HX - 0.13, 0.31, HZ], [HX - 0.17, 0.31, HZ], 0.05, GR, 6, null, 18);
    tube([[HX - 0.17, 0.31, HZ], [HX - 0.27, 0.33, HZ + 0.07], [HX - 0.36, 0.35, HZ + 0.12]], 0.017, GR, 6);
    cyl([HX - 0.36, 0.35, HZ + 0.12], [HX - 0.405, 0.36, HZ + 0.135], 0.052, TEAL, 6, 0.058, 18);
    cyl([HX + 0.07, 0.535, HZ + 0.05], [HX + 0.07, 0.585, HZ + 0.05], 0.058, GR, 6, null, 20);
    cyl([HX + 0.07, 0.585, HZ + 0.05], [HX + 0.07, 0.665, HZ + 0.05], 0.036, BLUE, 6, null, 20);
    cyl([HX + 0.07, 0.665, HZ + 0.05], [HX + 0.07, 0.70, HZ + 0.05], 0.05, BLUE, 6, null, 20);
    cyl([HX + 0.02, 0.20, HZ + 0.07], [HX + 0.05, 0.10, HZ + 0.25], 0.044, BLK, 6, null, 16);
    cyl([HX + 0.05, 0.10, HZ + 0.25], [HX + 0.06, 0.07, HZ + 0.30], 0.058, ORG, 6, null, 18);
    disc([HX + 0.06, 0.07, HZ + 0.302], norm([0.02, -0.1, 0.3]), 0.02, DK);
    /* cords */
    tube(spline([[HX - 0.02, 0.42, HZ - 0.16], [HX - 0.05, 0.45, HZ - 0.30], [0.25, 0.46, -0.28], [-0.15, 0.30, -0.05], [-0.50, -0.05, 0.28], [-0.80, -0.40, 0.55], [PX + 0.02, PY + 0.08, PLUGZ + 0.12]], 12), 0.024, BLK, 6, 0.024, 10);
    cyl([HX - 0.02, 0.42, HZ - 0.12], [HX - 0.02, 0.42, HZ - 0.20], 0.05, GRD, 0, 0.032, 14);
    plug(H);
    if (us) {
      tube(spline([[HX + 0.06, 0.40, HZ - 0.15], [HX + 0.12, 0.60, HZ - 0.34], [0.2, 0.72, -0.42], [-0.45, 0.62, -0.38], [-0.80, 0.22, 0.10], [-0.95, 0.0, 0.40], [TX + 0.37, -0.0, 0.47]], 12), 0.02, [0.20, 0.22, 0.28], 6, 0.02, 10);
      box([TX + 0.33, -0.04, 0.42], [0.10, 0.08, 0.07], BLK, 6);
    }
    tube(spline([[TX + 0.66, -0.765, 0.12], [-0.50, -0.55, 0.62], [-0.15, -0.38, 0.78], [0.30, 0.00, 0.70], [0.55, 0.40, 0.42], [0.62, 0.60, 0.20]], 10), 0.015, [0.72, 0.86, 0.92], 6);
    /* the insertion tube, bending section and tip: one smooth path */
    const T = spline([[HX, -0.40, HZ], [HX + 0.01, -0.70, HZ + 0.04], [0.72, -1.02, 0.22], [1.08, -1.20, 0.33], [1.52, -1.19, 0.36], [1.92, -0.97, 0.31], [2.10, -0.57, 0.20], [2.02, -0.20, 0.08], [1.74, -0.02, 0.02], [1.47, 0.02, 0.10], [1.30, 0.04, 0.28], [1.23, 0.05, 0.50]], 14);
    let tot = 0; for (let i = 1; i < T.length; i++) tot += len(sub(T[i], T[i - 1]));
    const iB = along(T, 1 - 0.32 / tot).i, iT = along(T, 1 - 0.045 / tot).i;
    tube(T.slice(0, iB + 1), rT, BLK, 6, rT, 10);
    const bendPts = T.slice(iB, iT + 1); tube(bendPts, rT + 0.001, [0.22, 0.25, 0.32], 6, rT + 0.001, 12);
    for (let k = 0; k + 1 < bendPts.length; k += 2) { const a = bendPts[k], b = bendPts[k + 1]; cyl(a, add(a, mul(norm(sub(b, a)), 0.0055)), rT + 0.0065, k % 4 ? GRD : [0.40, 0.43, 0.50], 6, null, 12); }
    const tipA = T[iT], tipB = T[T.length - 1], dir = norm(sub(tipB, tipA));
    const up = norm(sub([0, 1, 0], mul(dir, dir[1]))), wv = cross(dir, up);
    const anch = [[HX, -0.13, HZ + 0.10], [HX - 0.405, 0.36, HZ + 0.135], [HX + 0.07, 0.71, HZ + 0.05], [HX + 0.14, 0.08, HZ + 0.31], along(T, 0.55).p, along(T, 0.95).p];
    let tipPos;
    if (!us) {
      cyl(tipA, tipB, 0.0345, GR, 6, 0.0345, 18);
      const face = add(tipB, mul(dir, 0.0015)), at = (a, b) => add(add(face, mul(wv, a)), mul(up, b));
      disc(face, dir, 0.0335, [0.20, 0.22, 0.27], 6);
      ball(add(at(0, 0.011), mul(dir, 0.002)), 0.0105, GLASS, 6);
      disc(add(at(-0.018, 0.008), mul(dir, 0.0012)), dir, 0.0075, [1, 0.96, 0.78], 7); disc(add(at(0.018, 0.008), mul(dir, 0.0012)), dir, 0.0075, [1, 0.96, 0.78], 7);
      disc(add(at(0, -0.014), mul(dir, 0.0012)), dir, 0.0105, DK, 7);
      tipPos = tipB;
      anch.push(add(add(tipB, mul(up, 0.045)), mul(dir, 0.005)), [-0.15, 0.30, -0.05], tw.anch.proc, tw.anch.light, tw.anch.mon, tw.anch.pump);
    } else {
      const E = add(tipB, mul(dir, 0.075)), fE = add(E, mul(dir, 0.0012)), at = (a, b) => add(add(fE, mul(wv, a)), mul(up, b));
      cyl(tipA, E, 0.0365, [0.30, 0.32, 0.38], 6, null, 20);
      disc(fE, dir, 0.0362, [0.18, 0.20, 0.25], 6);
      ball(add(at(0, 0.008), mul(dir, 0.002)), 0.0095, GLASS, 6);                                                  /* lens, looking forward and a little to the side */
      disc(add(at(-0.016, 0.004), mul(dir, 0.0012)), dir, 0.0065, [1, 0.96, 0.78], 7); disc(add(at(0.016, 0.004), mul(dir, 0.0012)), dir, 0.0065, [1, 0.96, 0.78], 7);
      disc(add(at(0, -0.016), mul(dir, 0.0012)), dir, 0.0095, DK, 7);
      const Ct = add(add(E, mul(dir, -0.045)), mul(up, 0.034));                                                    /* the convex ultrasound array on top */
      cyl(sub(Ct, mul(wv, 0.026)), add(Ct, mul(wv, 0.026)), 0.027, [0.09, 0.10, 0.13], 6, null, 22);
      cyl(sub(Ct, mul(wv, 0.018)), add(Ct, mul(wv, 0.018)), 0.0285, [0.62, 0.66, 0.74], 6, null, 22);
      if (balloon) ball(add(Ct, mul(up, 0.010)), 0.043, [0.84, 0.93, 1.0], 6);
      const Ec = add(E, mul(up, -0.016));                                                                          /* the needle leaves the channel and rises through the scan plane */
      tube(spline([add(Ec, mul(dir, -0.03)), add(Ec, mul(dir, 0.01)), add(add(Ec, mul(dir, 0.07)), mul(up, 0.018)), add(add(Ec, mul(dir, 0.16)), mul(up, 0.06))], 8), 0.0048, STEEL, 6, 0.0048, 8);
      tube([add(Ec, mul(dir, -0.03)), add(Ec, mul(dir, 0.022))], 0.0085, [0.92, 0.93, 0.95], 6, 0.0085, 8);
      tipPos = add(E, mul(dir, -0.02));
      anch.push(add(add(fE, mul(up, -0.047)), mul(dir, 0.004)), add(add(Ct, mul(dir, -0.045)), mul(up, 0.04)), add(add(Ct, mul(dir, 0.012)), mul(up, 0.066)), add(add(Ec, mul(dir, 0.16)), mul(up, 0.085)),
        [0.25, 0.46, -0.28], tw.anch.us, tw.anch.proc, tw.anch.mon, tw.anch.pump);
    }
    const tyo = tw.ty, tview = us ? { T: add(tipPos, mul(dir, 0.03)), D: 0.62, yaw: 1.05, pitch: 0.14 } : { T: add(tipPos, mul(dir, -0.05)), D: 0.46, yaw: 0.45, pitch: 0.14 };
    return {
      anch, hideFar: us ? [5, 7, 8, 9] : [5],
      views: { whole: { T: [0.12, -0.20 + tyo * 0.45, 0.25], D: 8.3 + tyo * 2.2 }, handle: { T: [0.50, 0.12, 0.20], D: 3.0 }, tip: tview, bend: { T: add(tipPos, mul(dir, -0.12)), D: 1.5 }, tower: { T: [-1.25, -0.10 + tyo / 2, 0.05], D: 4.9 + tyo * 2 } },
      zooms: [['whole', 'zWhole'], ['handle', 'zHandle'], ['tip', 'zTip'], ['tower', 'zTower']]
    };
  }

  /* the rigid bronchoscope with its universal head, ports, telescope and camera, and the colour-coded barrels on a mat */
  function rigid(H, tw) {
    const { box, cyl, disc, ball, tube, bev } = H, Y = 0.10, Z = 0.45, A0 = [0.45, Y, Z], A1 = [2.05, Y, Z], GRNC = [0.20, 0.70, 0.36];
    cyl([0.10, Y, Z], [0.45, Y, Z], 0.105, STEEL, 6, null, 28);
    cyl([0.215, Y, Z], [0.235, Y, Z], 0.113, STEELD, 6, null, 28);
    cyl([0.04, Y, Z], [0.10, Y, Z], 0.082, BLK, 6, null, 24); disc([0.0395, Y, Z], [-1, 0, 0], 0.04, DK);
    cyl([0.44, Y, Z], [0.52, Y, Z], 0.086, GRNC, 6, null, 24);
    bev(add(A0, [0.02, 0, 0]), A1, 0.062, 0.12, STEEL, [0.07, 0.07, 0.09], [0, 1, 0]);
    cyl([0.52, Y - 0.0, Z], [0.60, 0.098, Z], 0.068, GRNC, 6, null, 24);
    [0.95, 1.20, 1.45, 1.70].forEach(xq => cyl([xq, Y, Z], [xq + 0.008, Y, Z], 0.0655, STEELD, 6, null, 28));   /* depth rings on the barrel */
    /* ventilation port with its hose to a small ventilator */
    cyl([0.30, 0.03, Z + 0.02], [0.30, -0.14, Z + 0.07], 0.042, STEELD, 6, null, 18); cyl([0.30, -0.14, Z + 0.07], [0.30, -0.22, Z + 0.09], 0.056, BLUE, 6, null, 18);
    tube(spline([[0.30, -0.24, Z + 0.10], [0.26, -0.55, 0.85], [0.0, -0.9, 1.05], [-0.42, -1.12, 0.98]], 10), 0.03, [0.55, 0.65, 0.82], 6, 0.03, 12);
    box([-0.62, -1.22, 0.95], [0.5, 0.28, 0.4], [0.80, 0.84, 0.90], 6); box([-0.62, -1.22, 1.152], [0.34, 0.14, 0.006], [0.14, 0.36, 0.50], 7);
    /* light post and cable to the light source */
    cyl([0.30, 0.18, Z + 0.02], [0.30, 0.34, Z + 0.10], 0.034, STEELD, 6, null, 16); cyl([0.30, 0.34, Z + 0.10], [0.30, 0.38, Z + 0.12], 0.05, STEEL, 6, null, 18);
    tube(spline([[0.30, 0.40, Z + 0.12], [0.15, 0.58, 0.64], [-0.35, 0.48, 0.72], [-0.85, -0.15, 0.62], [PX + 0.02, PY + 0.08, PLUGZ + 0.12]], 10), 0.022, BLK, 6, 0.022, 10);
    plug(H);
    /* telescope, eyepiece and camera head, cable to the video processor */
    tube([[-0.28, Y, Z], [0.12, Y, Z]], 0.017, STEEL, 6, 0.017, 10);
    cyl([-0.36, Y, Z], [-0.28, Y, Z], 0.04, BLK, 6, null, 16); cyl([-0.40, Y, Z], [-0.36, Y, Z], 0.05, STEELD, 6, null, 16);
    box([-0.58, Y, Z], [0.36, 0.13, 0.13], [0.15, 0.18, 0.24], 6); box([-0.58, Y + 0.068, Z], [0.2, 0.006, 0.07], [0.3, 0.8, 0.45], 7);
    tube(spline([[-0.76, Y, Z], [-0.86, 0.0, 0.60], [-0.93, -0.22, 0.52], [-0.90, -0.32, 0.40]], 8), 0.02, BLK, 6, 0.02, 10);
    box([-0.89, -0.32, 0.38], [0.08, 0.07, 0.05], BLK, 6);
    /* the set of colour-coded barrels on a mat in front */
    box([1.0, -1.389, 1.21], [1.7, 0.008, 1.0], [0.80, 0.88, 0.96], 0);
    [[0.040, GRNC], [0.052, BLUE], [0.064, YEL], [0.076, RED]].forEach((b, k) => {
      const yy = -1.385 + b[0], zz = 0.82 + 0.26 * k;
      bev([0.30, yy, zz], [1.75, yy, zz], b[0], 0.09, STEEL, [0.07, 0.07, 0.09], [0, 1, 0]);
      cyl([0.30, yy, zz], [0.40, yy, zz], b[0] + 0.007, b[1], 6, null, 22);
      for (let q = 0; q < 6; q++) { const xq = 0.65 + q * 0.19; cyl([xq, yy, zz], [xq + 0.008, yy, zz], b[0] + 0.0025, STEELD, 6, null, 22); }   /* depth rings */
    });
    const tipPoint = [2.05, Y, Z];
    const anch = [[1.30, Y + 0.075, Z + 0.065], add(tipPoint, [-0.05, 0.085, 0.0]), [1.05, -1.25, 1.34], [0.30, 0.17, Z + 0.10], [0.30, -0.20, Z + 0.13], [0.30, 0.43, Z + 0.12],
      [0.04, 0.18, Z + 0.07], [-0.12, 0.15, Z + 0.04], [-0.58, 0.19, Z + 0.07], tw.anch.light, tw.anch.mon, tw.anch.pump];
    return {
      anch,
      views: { whole: { T: [0.20, -0.30, 0.55], D: 8.6 }, head: { T: [0.10, 0.10, 0.45], D: 2.6 }, tip: { T: [1.98, 0.09, 0.45], D: 0.8, yaw: -1.0, pitch: -0.38 }, barrels: { T: [1.0, -1.38, 1.2], D: 3.4, yaw: 0.0, pitch: 1.05 }, tower: { T: [-1.25, -0.10, 0.05], D: 4.9 } },
      zooms: [['whole', 'zWhole'], ['head', 'zHead'], ['tip', 'zTip'], ['barrels', 'zBarrels'], ['tower', 'zTower']]
    };
  }

  const CACHE = {};
  function getScene(kind, balloon) {
    const key = kind + (kind === 'ebus' && balloon ? '-b' : '');
    if (CACHE[key]) return CACHE[key];
    const items = [], H = helpers(items);
    H.cyl([0, -1.40, 0], [0, -1.38, 0], 2.7, STAGE, 0, null, 64);
    const tw = tower(H, { us: kind === 'ebus' });
    const sc = kind === 'rigid' ? rigid(H, tw) : flexible(H, tw, kind, balloon);
    sc.items = items; sc.key = 'scope-' + key; sc.n = PARTS[kind].length;
    return (CACHE[key] = sc);
  }

  /* ---------- the page ---------- */
  views.scope3d = main => {
    const cam = { yaw: 0.30, pitch: 0.16, ty: null, tp: null };
    let kind = 'video', balloon = false, SC = getScene(kind, balloon);
    const V = { T: SC.views.whole.T.slice(), D: SC.views.whole.D, tT: null, tD: null };
    let sel = -1, auto = false, drag = null, alive = true, raf = 0, last3 = 0, lastSig = '', bgAt = 0, bgCol = [0.93, 0.95, 0.98], viewName = '';
    const wrap = a => a - TAU * Math.round(a / TAU);

    const mkCanvas = () => h('canvas', { class: 'lus-3d', tabindex: 0, role: 'img', 'aria-label': 'Interactive 3D bronchoscope and its tower. Drag to turn it.' });
    let c3 = mkCanvas(), g3 = null;
    try { g3 = window.Chest3D ? window.Chest3D.create(c3, { bare: true, dist: 7.7 }) : null; } catch (err) { g3 = null; }
    if (!g3) {
      main.append(h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('span', { class: 'tag draft' }, x('draft'))), h('section', { class: 'card' }, h('p', {}, x('nowebgl'))));
      return () => { /* nothing to stop */ };
    }

    let zoneEls = [];
    const nameLab = h('span', { class: 'cts-lab', style: 'display:none', 'aria-hidden': 'true' });
    const stage = h('div', { class: 'cts-stage' }, c3, nameLab);
    function mkZones() {
      zoneEls.forEach(el => el.remove());
      zoneEls = PARTS[kind].map((p, i) => h('button', { type: 'button', class: 'us-zone tap', 'aria-label': L(p.n), onclick: () => choose(i) }, String(i + 1)));
      stage.append(...zoneEls);
    }
    const viewLabel = h('span', { class: 'muted small' });
    const autoBtn = h('button', { type: 'button', class: 'chip', onclick: () => { auto = !auto; cam.ty = null; autoBtn.classList.toggle('on', auto); } }, x('auto'));
    const turnTo = yaw => { cam.ty = yaw; cam.tp = 0.16; auto = false; autoBtn.classList.remove('on'); };
    const viewBar = h('div', { class: 'lus-bar' },
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(0.0) }, x('front')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI) }, x('back')),
      h('button', { type: 'button', class: 'chip', onclick: () => turnTo(Math.PI / 2) }, x('right')), h('button', { type: 'button', class: 'chip', onclick: () => turnTo(-Math.PI / 2) }, x('left')), autoBtn, viewLabel);
    const goZoom = k => {
      const v = SC.views[k]; if (!v) return; V.tT = v.T.slice(); V.tD = v.D;
      if (v.yaw != null) { cam.ty = v.yaw; cam.tp = v.pitch || 0; auto = false; autoBtn.classList.remove('on'); }
    };
    const zoomBar = h('div', { class: 'lus-bar' });
    function buildZoom() { zoomBar.textContent = ''; zoomBar.append(h('span', { class: 'muted small' }, x('zoom') + ':'), SC.zooms.map(z => h('button', { type: 'button', class: 'chip', onclick: () => goZoom(z[0]) }, x(z[1])))); }
    const kindBar = h('div', { class: 'lus-bar' }), listBox = h('div', { class: 'lus-bar' }), info = h('div', { class: 'lus-find' });
    function buildKinds() {
      kindBar.textContent = '';
      kindBar.append(h('span', { class: 'muted small' }, x('kind') + ':'), [['video', 'kVideo'], ['ebus', 'kEbus'], ['rigid', 'kRigid']].map(k => h('button', { type: 'button', class: 'chip' + (kind === k[0] ? ' on' : ''), onclick: () => setKind(k[0]) }, x(k[1]))));
      if (kind === 'ebus') kindBar.append(h('button', { type: 'button', class: 'chip' + (balloon ? ' on' : ''), 'aria-pressed': balloon ? 'true' : 'false', onclick: () => { balloon = !balloon; SC = getScene(kind, balloon); lastSig = ''; buildKinds(); } }, x('balloon')));
    }
    function buildList() {
      listBox.textContent = '';
      listBox.append(PARTS[kind].map((p, i) => h('button', { type: 'button', class: 'chip' + (sel === i ? ' on' : ''), onclick: () => choose(i) }, (i + 1) + ' · ' + L(p.n))));
    }
    function buildInfo() {
      info.textContent = '';
      if (sel < 0) { info.append(h('p', { class: 'muted' }, x('pick'))); return; }
      const p = PARTS[kind][sel];
      info.append(h('h3', {}, (sel + 1) + ' · ' + L(p.n)), h('b', { class: 'small' }, x('does')), h('p', {}, L(p.d)));
    }
    function choose(i) {
      sel = sel === i ? -1 : i; lastSig = '';
      zoneEls.forEach((el, k) => el.classList.toggle('sel', k === sel));
      buildList(); buildInfo();
      if (sel >= 0) goZoom(PARTS[kind][sel].z);
    }
    function setKind(k) {
      if (k === kind) return;
      kind = k; sel = -1; SC = getScene(kind, balloon); lastSig = '';
      const v = SC.views.whole; V.T = v.T.slice(); V.D = v.D; V.tT = null; V.tD = null; cam.yaw = 0.30; cam.pitch = 0.16; cam.ty = null; cam.tp = null;
      mkZones(); buildKinds(); buildZoom(); buildList(); buildInfo();
    }
    mkZones(); buildKinds(); buildZoom(); buildList(); buildInfo();

    main.append(
      h('header', { class: 'page-head' }, h('h1', {}, x('title')), h('p', {}, x('sub')), h('p', { class: 'lus-credit', 'data-notr': true }, 'Dr.Share Chest Atlas · Dr. KHOEURN Davin, Pulmonologist · Bronchoscope'), h('span', { class: 'tag draft' }, x('draft'))),
      h('div', { class: 'lus-split' },
        h('section', { class: 'card' }, kindBar, stage, h('p', { class: 'muted small' }, x('hint')), viewBar, zoomBar, h('p', { class: 'muted small' }, x('note'))),
        h('section', { class: 'card' }, h('b', { class: 'small' }, x('parts')), listBox, info)));

    function fit() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(200, Math.round(c3.clientWidth * dpr)), hh = Math.round(w * 0.86);
      if (c3.width !== w || c3.height !== hh) { c3.width = w; c3.height = hh; }
    }
    function updateViewName() {
      const yw = wrap(cam.yaw); const nm = Math.abs(yw) < 0.5 ? x('front') : Math.abs(yw) > Math.PI - 0.5 ? x('back') : Math.abs(yw - Math.PI / 2) < 0.5 ? x('right') : Math.abs(yw + Math.PI / 2) < 0.5 ? x('left') : '';
      if (nm !== viewName) { viewName = nm; viewLabel.textContent = nm ? '· ' + nm : ''; }
    }
    function render3() {
      fit();
      const W = c3.width, H = c3.height, now = performance.now();
      if (now - bgAt > 400) { bgAt = now; const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(c3).backgroundColor || ''); if (m) { const p = m[1].split(',').map(Number); if (p.length >= 3 && p.every(v => v === v)) bgCol = [p[0] / 255, p[1] / 255, p[2] / 255]; } }
      const sig = [cam.yaw.toFixed(3), cam.pitch.toFixed(3), V.T.map(v => v.toFixed(3)).join(), V.D.toFixed(3), sel, kind, balloon, W, H, bgCol.join(), g3.version].join('|');
      if (sig === lastSig) return;
      lastSig = sig;
      g3.draw({ yaw: cam.yaw, pitch: cam.pitch, target: V.T, dist: V.D, noSheet: true, bg: bgCol, dyn: { solid: SC.items, key: SC.key } });
      const sw = c3.clientWidth, sh = c3.clientHeight;
      SC.anch.forEach((a, i) => {
        const q = g3.project(a), el = zoneEls[i]; if (!el) return;
        /* when zoomed in, only the dots of parts near the middle of the picture stay */
        const farAway = (len(sub(a, V.T)) > V.D * 0.5 + 0.12 || (V.D > 3.2 && SC.hideFar && SC.hideFar.indexOf(i) >= 0)) && sel !== i;
        if (!q || farAway || q.x < -10 || q.x > sw + 10 || q.y < -10 || q.y > sh + 10) { el.style.display = 'none'; return; }
        el.style.display = ''; el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; el.classList.toggle('back', q.near < -0.4 && sel !== i);
      });
      if (sel >= 0 && zoneEls[sel] && zoneEls[sel].style.display !== 'none') { nameLab.textContent = L(PARTS[kind][sel].n); nameLab.style.display = ''; nameLab.style.left = zoneEls[sel].style.left; nameLab.style.top = (parseFloat(zoneEls[sel].style.top) - 24) + 'px'; } else nameLab.style.display = 'none';
      updateViewName();
    }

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
