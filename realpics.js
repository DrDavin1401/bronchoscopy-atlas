/* Links to real bronchoscopy videos on Wikimedia Commons (bottom of Pathology, kind 'sc', and of the Atlas, kind 'at').
   Nothing is copied into the app: each one opens on Commons in a new tab, with its author and licence shown.
   The explaining text is written for this app (EN/KM/FR drafts). There are no photos here. */
(() => {
  const LIC = { by3: ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'], a2: ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'] };
  const T = {
    titleVid: ['Real videos', 'វីដេអូពិត', 'Vraies vidéos'],
    subVid: ['These videos are not copied into the app: they open on Wikimedia Commons in a new tab. If one does not play on your phone, try a computer.', 'វីដេអូទាំងនេះមិនត្រូវបានចម្លងចូលក្នុងកម្មវិធីទេ៖ វាបើកលើ Wikimedia Commons ក្នុងផ្ទាំងថ្មី។ បើមួយណាមិនចាក់លើទូរសព្ទ សូមសាកលើកុំព្យូទ័រ។', 'Ces vidéos ne sont pas copiées dans l\'application : elles s\'ouvrent sur Wikimedia Commons dans un nouvel onglet. Si l\'une ne se lit pas sur votre téléphone, essayez un ordinateur.'],
    vtag: ['Video', 'វីដេអូ', 'Vidéo'],
    watch: ['Watch on Wikimedia Commons', 'មើលលើ Wikimedia Commons', 'Voir sur Wikimedia Commons'],
    lic: ['Licence', 'អាជ្ញាប័ណ្ណ', 'Licence']
  };

  /* videos are only linked: they open on Wikimedia Commons */
  const VIDS = [
    { where: 'at', file: 'Right Bronchial Tree.ogv', seconds: 97, author: 'Pulmonary Department, Evaggelismos Hospital, Athens, Greece', lic: 'by3',
      name: ['Real bronchoscopy of a normal right bronchial tree', 'ការឆ្លុះទងសួតពិតនៃមែកទងសួតខាងស្តាំធម្មតា', 'Vraie bronchoscopie d\'un arbre bronchique droit normal'],
      text: ['A real bronchoscopy of the right bronchial tree, 97 seconds. Use it to see how the airway really looks and moves, then compare it with the virtual scope on the Scope page.', 'ការឆ្លុះទងសួតពិតនៃមែកទងសួតខាងស្តាំ រយៈពេល 97 វិនាទី។ ប្រើវាដើម្បីមើលថាផ្លូវដង្ហើមមើលទៅ និងរើយ៉ាងណាពិតប្រាកដ រួចប្រៀបធៀបជាមួយឧបករណ៍ឆ្លុះនិម្មិតនៅទំព័រ Scope។', 'Une vraie bronchoscopie de l\'arbre bronchique droit, 97 secondes. Regardez comment les voies aériennes sont et bougent vraiment, puis comparez avec l\'endoscope virtuel de la page Scope.'] },
    { where: 'at', file: 'Tumoral-and-non-tumoral-trachea-stenoses-evaluation-with-three-dimensional-CT-and-virtual-1749-8090-2-18-S1.ogv', seconds: 36, author: 'Koletsis E, Kalogeropoulou C, Prodromaki E, Kagadis G, Katsanos K, Spiropoulos K, Petsas T, Nikiforidis G, Dougenis D (open-access article)', lic: 'a2',
      name: ['3D virtual bronchoscopy of a tracheal tumour (made from a CT)', 'bronchoscopy និម្មិត 3D នៃដុំសាច់បំពង់ខ្យល់ (ធ្វើពី CT)', 'Bronchoscopie virtuelle 3D d\'une tumeur trachéale (faite à partir d\'un scanner)'],
      text: ['A 36-second 3D virtual flight through a trachea with a tumour that blocks the airway badly, built from a CT scan. It shows the tumour and the main bronchi beyond it, which a scope may not be able to pass.', 'ការហោះ 3D និម្មិតរយៈពេល 36 វិនាទី កាត់បំពង់ខ្យល់ដែលមានដុំសាច់ស្ទះផ្លូវដង្ហើមខ្លាំង សង់ពីការស្កែន CT។ វាបង្ហាញដុំសាច់ និងទងសួតធំៗនៅពីក្រោយ ដែលឧបករណ៍ឆ្លុះអាចចូលមិនបាន។', 'Un vol virtuel 3D de 36 secondes dans une trachée dont une tumeur bloque fortement le passage, construit à partir d\'un scanner. Il montre la tumeur et les bronches souches au-delà, que l\'endoscope ne pourrait peut-être pas franchir.'] },
    { where: 'sc', file: 'A-rare-case-of-rapidly-enlarging-tracheal-lobular-capillary-hemangioma-presenting-as-difficult-to-1471-2466-14-41-S1.ogv', seconds: 29, author: 'Prakash S, Bihari S, Wiersema U (open-access case report)', lic: 'a2',
      name: ['Tracheal haemangioma seen at bronchoscopy', 'haemangioma នៅបំពង់ខ្យល់ ឃើញពេលឆ្លុះទងសួត', 'Hémangiome trachéal vu en bronchoscopie'],
      text: ['A 29-second real bronchoscopy at the edge of the endotracheal tube. A very vascular polyp-like lesion moves with breathing and works like a ball valve, so it blocks the breath out. Watch how it behaves with each breath.', 'ការឆ្លុះទងសួតពិតរយៈពេល 29 វិនាទី នៅគែមបំពង់ដាក់ក្នុងបំពង់ខ្យល់។ មានដុំដូច polyp មានសរសៃឈាមច្រើន រើតាមដង្ហើម ហើយដើរតួដូចសន្ទះបាល់ ធ្វើឱ្យស្ទះការដកដង្ហើមចេញ។ សូមមើលវាធ្វើអ្វីជាមួយដង្ហើមនីមួយៗ។', 'Une vraie bronchoscopie de 29 secondes au bord de la sonde d\'intubation. Une lésion polypoïde très vasculaire bouge avec la respiration et agit comme un clapet à bille : elle gêne l\'expiration. Observez son comportement à chaque respiration.'] }
  ];

  /* the section to put at the bottom of a page; empty when that page has no video */
  function section(kind) {
    const { h, L } = UI;
    const t = k => L(T[k]);
    const vids = VIDS.filter(v => v.where === kind);
    if (!vids.length) return document.createDocumentFragment();
    return h('section', { class: 'lus-real' }, h('h2', {}, L(T.titleVid)), h('p', { class: 'muted small' }, t('subVid')),
      h('div', { class: 'lus-realgrid' }, vids.map(v => {
        const l = LIC[v.lic], url = 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(v.file.replace(/ /g, '_'));
        return h('article', { class: 'card figure-card' },
          h('div', { class: 'row between' }, h('h3', {}, L(v.name)), h('span', { class: 'tag' }, t('vtag') + ' · ' + v.seconds + ' s')),
          h('p', {}, L(v.text)),
          h('p', { class: 'lus-credit', style: 'font-size:12px', 'data-notr': true }, 'Video: ' + v.author + ' · Wikimedia Commons · ' + l[0]),
          h('div', { class: 'row' }, h('a', { class: 'btn primary', href: url, target: '_blank', rel: 'noopener' }, t('watch') + ' ↗'), h('a', { class: 'btn', href: l[1], target: '_blank', rel: 'noopener' }, t('lic') + ' ' + l[0])));
      })));
  }

  window.RealPics = { section };
})();
