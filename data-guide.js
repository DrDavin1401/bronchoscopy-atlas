/* What the patient is told, before, during and after bronchoscopy. Text order: [English, Khmer, French].
   Draft wording: check it against your own hospital's instructions. */
(function () {
  const step = (id, scene, title, text) => ({ id, scene, title, text });
  const say = (id, text) => ({ id, text });

  window.GUIDE = {
    steps: [
      step('s01', 'consent', ['Welcome', 'ការស្វាគមន៍', 'Accueil'], [
        'Hello. Today you will have a bronchoscopy. The doctor uses a thin, soft camera to look inside your breathing tubes. We will explain everything, and you can ask any question before you sign the consent form.',
        'សួស្តី។ ថ្ងៃនេះ អ្នកនឹងធ្វើការឆ្លុះទងសួត។ គ្រូពេទ្យប្រើកាមេរ៉ាតូចទន់ ដើម្បីមើលខាងក្នុងផ្លូវដង្ហើមរបស់អ្នក។ យើងនឹងពន្យល់គ្រប់យ៉ាង ហើយអ្នកអាចសួរបានគ្រប់សំណួរ មុនពេលចុះហត្ថលេខាយល់ព្រម។',
        'Bonjour. Aujourd\'hui, vous allez avoir une fibroscopie bronchique. Le médecin regarde l\'intérieur de vos bronches avec une caméra fine et souple. Nous allons tout vous expliquer, et vous pouvez poser vos questions avant de signer le consentement.']),
      step('s02', 'prepare', ['Before the test', 'មុនពេលពិនិត្យ', 'Avant l\'examen'], [
        'Before the test, do not eat or drink for as long as your care team told you. Tell us about your medicines, especially blood thinners, and about allergies, diabetes, heart disease, or possible pregnancy. Remove any false teeth.',
        'មុនពេលពិនិត្យ សូមកុំញ៉ាំ ឬផឹក តាមរយៈពេលដែលក្រុមពេទ្យបានប្រាប់។ សូមប្រាប់យើងពីថ្នាំដែលអ្នកកំពុងប្រើ ជាពិសេសថ្នាំបញ្ចុះកំណកឈាម និងពីការប្រតិកម្មថ្នាំ ជំងឺទឹកនោមផ្អែម ជំងឺបេះដូង ឬបើអាចមានផ្ទៃពោះ។ សូមដោះធ្មេញដាក់ចេញ។',
        'Avant l\'examen, restez à jeun aussi longtemps que l\'équipe vous l\'a demandé. Dites-nous quels médicaments vous prenez, surtout les anticoagulants, et si vous avez des allergies, un diabète, une maladie du cœur, ou si une grossesse est possible. Retirez vos appareils dentaires.']),
      step('s03', 'monitor', ['In the room', 'ក្នុងបន្ទប់ពិនិត្យ', 'En salle'], [
        'We will watch your heart, your blood pressure and your oxygen level the whole time. You may receive some oxygen through a small tube in your nose.',
        'យើងនឹងតាមដានបេះដូង សម្ពាធឈាម និងកម្រិតអុកស៊ីសែនរបស់អ្នកពេញមួយពេល។ អ្នកអាចទទួលអុកស៊ីសែនតាមបំពង់តូចមួយនៅច្រមុះ។',
        'Nous surveillons votre cœur, votre tension et votre oxygène pendant tout l\'examen. Vous pouvez recevoir de l\'oxygène par un petit tuyau dans le nez.']),
      step('s04', 'spray', ['Numbing spray', 'ការបាញ់ថ្នាំស្ពឹក', 'Anesthésie locale'], [
        'Now we spray medicine to numb your nose and throat. It may taste bitter. Swallowing may feel strange for a while. This is normal.',
        'ឥឡូវនេះ យើងបាញ់ថ្នាំស្ពឹកក្នុងច្រមុះ និងបំពង់ក។ វាអាចមានរសល្វីង។ ការលេបទឹកមាត់អាចមានអារម្មណ៍ចម្លែកមួយរយៈ។ នេះជារឿងធម្មតា។',
        'Nous pulvérisons maintenant un anesthésique dans le nez et la gorge. Le goût peut être amer. Avaler peut vous sembler étrange pendant un moment. C\'est normal.']),
      step('s05', 'sedation', ['Relaxing medicine', 'ថ្នាំឲ្យស្ងប់', 'Sédation'], [
        'If your doctor has planned it, you will receive medicine through a vein to help you feel calm and sleepy.',
        'ប្រសិនបើគ្រូពេទ្យបានគ្រោងទុក អ្នកនឹងទទួលថ្នាំតាមសរសៃឈាម ដើម្បីឲ្យអ្នកស្ងប់អារម្មណ៍ និងងងុយគេង។',
        'Si votre médecin l\'a prévu, vous recevrez un médicament dans une veine pour vous détendre et vous faire somnoler.']),
      step('s06', 'insert', ['The camera goes in', 'ការបញ្ចូលកាមេរ៉ា', 'Passage de la caméra'], [
        'The camera now goes gently through your nose or mouth. Breathe slowly. You can breathe all the time. Please do not talk. If you need something, raise your hand.',
        'ឥឡូវនេះ កាមេរ៉ានឹងចូលថ្នមៗតាមច្រមុះ ឬតាមមាត់។ សូមដកដង្ហើមយឺតៗ។ អ្នកអាចដកដង្ហើមបានជានិច្ច។ សូមកុំនិយាយ។ បើត្រូវការអ្វី សូមលើកដៃ។',
        'La caméra passe maintenant doucement par le nez ou la bouche. Respirez lentement. Vous pouvez respirer tout le temps. Ne parlez pas. Si vous avez besoin de quelque chose, levez la main.']),
      step('s07', 'cough', ['During the test', 'ក្នុងពេលពិនិត្យ', 'Pendant l\'examen'], [
        'You may cough or feel like something is there. This is normal. We can give more numbing medicine. Keep your head still and do not touch the camera.',
        'អ្នកអាចក្អក ឬមានអារម្មណ៍ថាមានអ្វីនៅក្នុងបំពង់ក។ នេះជារឿងធម្មតា។ យើងអាចបន្ថែមថ្នាំស្ពឹក។ សូមកុំកម្រើកក្បាល ហើយកុំប៉ះកាមេរ៉ា។',
        'Vous pouvez tousser ou sentir une gêne. C\'est normal. Nous pouvons ajouter de l\'anesthésique. Gardez la tête immobile et ne touchez pas l\'appareil.']),
      step('s08', 'sample', ['Samples', 'ការយកសំណាក', 'Prélèvements'], [
        'The doctor may rinse a small area with salt water or take a tiny sample for the laboratory. This usually does not hurt. If you feel chest pain, raise your hand.',
        'គ្រូពេទ្យអាចលាងកន្លែងតូចមួយដោយទឹកអំបិល ឬកាត់យកសាច់តូចមួយទៅពិនិត្យនៅមន្ទីរពិសោធន៍។ ជាទូទៅ វាមិនឈឺទេ។ បើអ្នកឈឺទ្រូង សូមលើកដៃ។',
        'Le médecin peut laver une petite zone avec du sérum, ou prélever un minuscule échantillon pour le laboratoire. En général, cela ne fait pas mal. Si vous avez mal dans la poitrine, levez la main.']),
      step('s09', 'recover', ['After the test', 'ក្រោយពេលពិនិត្យ', 'Après l\'examen'], [
        'It is finished. Do not eat or drink until your throat is no longer numb. Your nurse will check this. You may have a sore throat, a cough, a little blood in your spit, or a mild fever.',
        'ការពិនិត្យបានចប់ហើយ។ សូមកុំញ៉ាំ ឬផឹក រហូតដល់បំពង់កលែងស្ពឹក។ គិលានុបដ្ឋាកនឹងពិនិត្យឲ្យ។ អ្នកអាចឈឺបំពង់ក ក្អក មានឈាមបន្តិចក្នុងកំហាក ឬក្តៅខ្លួនស្រាលៗ។',
        'C\'est terminé. Ne mangez pas et ne buvez pas tant que votre gorge reste endormie. L\'infirmière va le vérifier. Vous pouvez avoir mal à la gorge, tousser, cracher un peu de sang ou avoir une petite fièvre.']),
      step('s10', 'home', ['Going home', 'ការត្រឡប់ទៅផ្ទះ', 'Retour à domicile'], [
        'Go to hospital at once if you cough up a lot of blood, have chest pain, or find it harder to breathe. Call your doctor if fever does not go away. After sedation, do not drive today, and let someone take you home.',
        'សូមទៅមន្ទីរពេទ្យភ្លាម បើអ្នកក្អកចេញឈាមច្រើន ឈឺទ្រូង ឬពិបាកដកដង្ហើមជាងមុន។ ទាក់ទងគ្រូពេទ្យ បើក្តៅខ្លួនមិនស្រក។ ក្រោយប្រើថ្នាំងងុយ កុំបើកបរនៅថ្ងៃនេះ ហើយត្រូវមានគេជូនទៅផ្ទះ។',
        'Allez à l\'hôpital immédiatement si vous crachez beaucoup de sang, si vous avez mal dans la poitrine, ou si vous respirez plus mal. Appelez votre médecin si la fièvre persiste. Après une sédation, ne conduisez pas aujourd\'hui et faites-vous raccompagner.'])
    ],
    phrases: [
      say('p01', ['Breathe in slowly.', 'ដកដង្ហើមចូលយឺតៗ។', 'Inspirez lentement.']),
      say('p02', ['Breathe out.', 'ដកដង្ហើមចេញ។', 'Soufflez.']),
      say('p03', ['Please keep still.', 'សូមកុំកម្រើក។', 'Ne bougez pas, s\'il vous plaît.']),
      say('p04', ['Say "eee".', 'សូមនិយាយ «អ៊ី»។', 'Dites : « i ».']),
      say('p05', ['It is normal to cough.', 'ការក្អកគឺជារឿងធម្មតា។', 'Il est normal de tousser.']),
      say('p06', ['You are doing very well.', 'អ្នកធ្វើបានល្អណាស់។', 'C\'est très bien.']),
      say('p07', ['We are almost finished.', 'ជិតរួចរាល់ហើយ។', 'C\'est presque fini.']),
      say('p08', ['Raise your hand if you want us to stop.', 'បើចង់ឲ្យឈប់ សូមលើកដៃ។', 'Levez la main si vous voulez que nous arrêtions.']),
      say('p09', ['Open your mouth.', 'សូមហាមាត់។', 'Ouvrez la bouche.']),
      say('p10', ['Do you have any pain?', 'តើអ្នកឈឺកន្លែងណាទេ?', 'Avez-vous mal quelque part ?'])
    ]
  };
})();
