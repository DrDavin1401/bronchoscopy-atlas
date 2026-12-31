/* Scan to 3D: opens scan files chosen by the user and shows them in 3D. All the work happens in this browser:
   nothing is uploaded or saved, and no patient details are read out of the files.
   A CT series gives a true 3D picture. A single X-ray or ultrasound picture holds no depth, so it can only be raised
   into a relief by its brightness. An ultrasound video of a steady sweep is stacked into a block of approximate shape. */
(function () {
  const { h, views, L } = UI;

  /* words: [English, Khmer, French] */
  const T = {
    title: ['Scan to 3D', 'ស្កែនទៅជា 3D', 'Scan en 3D'],
    tag: ['For teaching · not for diagnosis', 'សម្រាប់បង្រៀន · មិនសម្រាប់ធ្វើរោគវិនិច្ឆ័យ', 'Pour apprendre · pas pour le diagnostic'],
    privacy: ['Your files stay on this device: nothing is uploaded or saved. Hide the patient\'s name before you share a picture of the screen.',
      'ឯកសាររបស់អ្នកនៅតែក្នុងឧបករណ៍នេះ៖ គ្មានអ្វីត្រូវបានផ្ញើចេញ ឬរក្សាទុកទេ។ លាក់ឈ្មោះអ្នកជំងឺ មុននឹងចែករំលែករូបអេក្រង់។',
      'Vos fichiers restent sur cet appareil : rien n\'est envoyé ni enregistré. Masquez le nom du patient avant de partager une image de l\'écran.'],
    ctFiles: ['CT: DICOM files', 'CT៖ ឯកសារ DICOM', 'Scanner : fichiers DICOM'], ctFolder: ['CT: DICOM folder', 'CT៖ ថត DICOM', 'Scanner : dossier DICOM'],
    ctPics: ['CT: pictures or video', 'CT៖ រូប ឬវីដេអូ', 'Scanner : images ou vidéo'], xray: ['Chest X-ray', 'X-ray ទ្រូង', 'Radio du thorax'],
    us: ['Ultrasound: video or picture', 'អ៊ុលត្រាសោន៖ វីដេអូ ឬរូប', 'Échographie : vidéo ou image'], demo: ['Try a practice scan', 'សាកល្បងស្កែនគំរូ', 'Essayer un scanner d\'exercice'],
    hint: ['Choose a scan above, or drop the files here.', 'ជ្រើសរើសស្កែនខាងលើ ឬអូសឯកសារមកដាក់ទីនេះ។', 'Choisissez un examen ci-dessus, ou déposez les fichiers ici.'],
    reading: ['Reading', 'កំពុងអាន', 'Lecture'], shaping: ['Building the 3D picture…', 'កំពុងបង្កើតរូប 3D…', 'Construction de l\'image 3D…'],
    skin: ['Skin', 'ស្បែក', 'Peau'], bone: ['Bones', 'ឆ្អឹង', 'Os'], lungs: ['Lungs and vessels', 'សួត និងសរសៃឈាម', 'Poumons et vaisseaux'], airway: ['Airways', 'ផ្លូវខ្យល់', 'Bronches'],
    mip: ['Brightest points', 'ចំណុចភ្លឺបំផុត', 'Points les plus denses'], surface: ['Surface', 'ផ្ទៃ', 'Surface'], glass: ['See-through', 'មើលធ្លុះ', 'Transparent'], relief: ['Relief', 'រូបផុស', 'Relief'],
    front: ['Front', 'មុខ', 'Face'], back: ['Behind', 'ក្រោយ', 'Dos'], side: ['Side', 'ចំហៀង', 'Profil'], top: ['Top', 'ពីលើ', 'Dessus'], turn: ['Turn', 'បង្វិល', 'Rotation'], save: ['Save picture', 'រក្សាទុករូប', 'Enregistrer l\'image'],
    level: ['Threshold', 'កម្រិត', 'Seuil'], cutF: ['Cut from the front', 'កាត់ពីមុខ', 'Couper par l\'avant'], cutT: ['Cut from the top', 'កាត់ពីលើ', 'Couper par le haut'], stretch: ['Stretch the stack', 'ពង្រីកជម្រៅ', 'Étirer la pile'],
    flip: ['Swap head and feet', 'ប្តូរក្បាល និងជើង', 'Inverser tête et pieds'],
    picKind: ['My CT pictures are', 'រូប CT របស់ខ្ញុំជា', 'Mes images de scanner sont'], lungWin: ['Lung window', 'Lung window', 'Fenêtre pulmonaire'], softWin: ['Soft-tissue window', 'Soft-tissue window', 'Fenêtre médiastinale'],
    axial: ['Axial', 'Axial', 'Axiale'], coronal: ['Coronal', 'Coronal', 'Coronale'], sagittal: ['Sagittal', 'Sagittal', 'Sagittale'], wLung: ['Lung', 'សួត', 'Poumon'], wSoft: ['Soft tissue', 'ជាលិកាទន់', 'Parties molles'], wBone: ['Bone', 'ឆ្អឹង', 'Os'],
    isCT: ['True 3D, made from the CT numbers in your files.', '3D ពិត បង្កើតពីលេខ CT ក្នុងឯកសាររបស់អ្នក។', 'Vraie 3D, faite à partir des valeurs du scanner dans vos fichiers.'],
    isPics: ['3D made from pictures, not from the scanner\'s own numbers, so sizes and densities are approximate.', '3D បង្កើតពីរូប មិនមែនពីលេខរបស់ម៉ាស៊ីនស្កែនទេ ដូច្នេះទំហំ និងដង់ស៊ីតេជាការប៉ាន់ស្មាន។', '3D faite à partir d\'images et non des valeurs du scanner : tailles et densités approximatives.'],
    isSweep: ['The frames of the video are stacked in order. The shape is approximate: the probe\'s speed is not known, so distances along the sweep are guesses.', 'ស៊ុមវីដេអូត្រូវបានតម្រៀបបន្តគ្នា។ រូបរាងជាការប៉ាន់ស្មាន ព្រោះមិនដឹងល្បឿនក្បាលអ៊ុលត្រាសោនទេ។', 'Les images de la vidéo sont empilées dans l\'ordre. La forme est approximative : la vitesse de la sonde est inconnue.'],
    isXray: ['One X-ray holds no depth: here brightness is drawn as height. It is an effect for teaching, not the real shape of the chest. For true 3D use a CT.', 'X-ray មួយសន្លឹកគ្មានព័ត៌មានជម្រៅទេ៖ ទីនេះភាពភ្លឺត្រូវបានគូរជាកម្ពស់។ វាគ្រាន់តែជាបែបបង្ហាញ មិនមែនរូបរាងពិតរបស់ទ្រូងទេ។ 3D ពិតត្រូវប្រើ CT។', 'Une radio ne contient pas de profondeur : la luminosité est dessinée en hauteur. C\'est un effet, pas la vraie forme du thorax. Pour une vraie 3D, il faut un scanner.'],
    isStill: ['One ultrasound picture is a single flat slice: brightness is drawn as height. It is not a real 3D shape. A slow video sweep gives a block.', 'រូបអ៊ុលត្រាសោនមួយ ជាផ្នែកកាត់រាបតែមួយ៖ ភាពភ្លឺត្រូវបានគូរជាកម្ពស់ មិនមែនរូបរាង 3D ពិតទេ។ វីដេអូអូសក្បាលយឺតៗ ទើបបានជាដុំ។', 'Une image d\'échographie est une coupe plate : la luminosité est dessinée en hauteur. Ce n\'est pas une vraie 3D. Une vidéo en balayage lent donne un volume.'],
    isDemo: ['Practice scan drawn by the app. It is not a patient.', 'ស្កែនគំរូគូរដោយកម្មវិធី មិនមែនជាអ្នកជំងឺទេ។', 'Scanner d\'exercice dessiné par l\'application. Ce n\'est pas un patient.'],
    noAir: ['The airway could not be traced in this scan.', 'រកផ្លូវខ្យល់ក្នុងស្កែននេះមិនឃើញ។', 'Les bronches n\'ont pas pu être suivies sur cet examen.'],
    slices: ['slices', 'ផ្នែកកាត់', 'coupes'],
    eNone: ['No scan that can be opened was found in these files.', 'រកមិនឃើញស្កែនដែលអាចបើកបានក្នុងឯកសារទាំងនេះ។', 'Aucun examen lisible dans ces fichiers.'],
    eFew: ['A 3D picture needs at least 8 slices. Choose the whole series.', 'រូប 3D ត្រូវការយ៉ាងតិច ៨ ផ្នែកកាត់។ សូមជ្រើសស៊េរីទាំងមូល។', 'Il faut au moins 8 coupes. Choisissez toute la série.'],
    eComp: ['This scan is compressed in a way this page cannot open yet. In the CT viewer, export it as uncompressed DICOM, or save the slices as pictures.', 'ស្កែននេះបង្រួមតាមបែបដែលទំព័រនេះមិនទាន់បើកបាន។ ក្នុងកម្មវិធីមើល CT សូមនាំចេញជា DICOM មិនបង្រួម ឬរក្សាទុកផ្នែកកាត់ជារូប។', 'Cette compression n\'est pas encore prise en charge. Exportez en DICOM non compressé, ou enregistrez les coupes en images.'],
    eVideo: ['This video could not be played here. Try an MP4 file.', 'វីដេអូនេះបើកមិនបានទេ។ សូមសាកឯកសារ MP4។', 'Impossible de lire cette vidéo. Essayez un fichier MP4.'],
    eGL: ['3D needs WebGL 2, which this browser does not offer.', '3D ត្រូវការ WebGL 2 ដែលកម្មវិធីរុករកនេះមិនមាន។', 'La 3D demande WebGL 2, que ce navigateur ne propose pas.'],
    eBig: ['This device could not hold the scan. Try it on a computer.', 'ឧបករណ៍នេះផ្ទុកស្កែននេះមិនបាន។ សូមសាកលើកុំព្យូទ័រ។', 'Cet appareil ne peut pas charger l\'examen. Essayez sur un ordinateur.']
  };
  const x = k => L(T[k]);

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pause = () => new Promise(r => setTimeout(r, 0));
  class Problem extends Error { constructor(key) { super(key); this.key = key; } }

  /* ---------------- DICOM ---------------- */
  const WANT = { '00020010': 's', '00080060': 's', '0020000e': 's', '00200013': 's', '00200032': 's', '00200037': 's', '00180050': 's', '00180088': 's',
    '00280002': 'u', '00280004': 's', '00280008': 's', '00280010': 'u', '00280011': 'u', '00280030': 's', '00280100': 'u', '00280101': 'u', '00280103': 'u',
    '00281050': 's', '00281051': 's', '00281052': 's', '00281053': 's' };
  const LONG_VR = ['OB', 'OW', 'OF', 'OD', 'OL', 'OV', 'SQ', 'UN', 'UT', 'UC', 'UR', 'SV', 'UV'];

  function parseDicom(buf) {
    const u8 = new Uint8Array(buf), dv = new DataView(buf), end = u8.length;
    const top = {}, deep = {};
    let pix = null, explicit = true, little = true, ts = '';
    const text = (at, n) => { let out = ''; for (let i = at; i < Math.min(end, at + n); i++) if (u8[i]) out += String.fromCharCode(u8[i]); return out.trim(); };
    const isVR = at => at + 2 <= end && u8[at] >= 65 && u8[at] <= 90 && u8[at + 1] >= 65 && u8[at + 1] <= 90;

    function header(at, exp, lit) {
      const group = dv.getUint16(at, lit), elem = dv.getUint16(at + 2, lit);
      if (group === 0xfffe || !exp) return { group, elem, vr: '', size: dv.getUint32(at + 4, lit), from: at + 8 };
      const vr = String.fromCharCode(u8[at + 4], u8[at + 5]);
      if (LONG_VR.includes(vr)) return { group, elem, vr, size: at + 12 <= end ? dv.getUint32(at + 8, lit) : 0, from: at + 12 };
      return { group, elem, vr, size: dv.getUint16(at + 6, lit), from: at + 8 };
    }
    /* reads elements from "at" until "stop" or an item end; returns where it finished */
    function walk(at, stop, exp, lit, level) {
      while (at + 8 <= stop) {
        const e = header(at, exp, lit);
        if (e.group === 0xfffe) return e.from;
        const tag = e.group.toString(16).padStart(4, '0') + e.elem.toString(16).padStart(4, '0');
        if (tag === '7fe00010' && level === 0) {
          if (e.size !== 0xffffffff) { pix = { offset: e.from, length: e.size }; return stop; }
          const frags = [];
          let p = e.from, first = true;
          while (p + 8 <= end) {
            const item = header(p, false, lit);
            if (item.elem !== 0xe000) break;
            if (!first) frags.push([item.from, item.size]);
            first = false;
            p = item.from + item.size;
          }
          pix = { frags };
          return stop;
        }
        if (e.size === 0xffffffff || e.vr === 'SQ') { at = sequence(e.from, e.size, exp && e.vr !== 'UN', lit, level + 1); continue; }
        const kind = WANT[tag];
        if (kind && e.from + e.size <= end) {
          const into = level ? deep : top;
          if (into[tag] === undefined) into[tag] = kind === 'u' && e.size === 2 ? dv.getUint16(e.from, lit) : text(e.from, e.size);
        }
        at = e.from + e.size;
      }
      return at;
    }
    function sequence(at, size, exp, lit, level) {
      const stop = size === 0xffffffff ? end : Math.min(end, at + size);
      if (level > 6) return stop;
      while (at + 8 <= stop) {
        const item = header(at, false, lit);
        if (item.elem === 0xe0dd) return item.from;
        if (item.elem !== 0xe000) return stop;
        if (item.size === 0xffffffff) at = walk(item.from, stop, exp, lit, level);
        else { walk(item.from, Math.min(stop, item.from + item.size), exp, lit, level); at = item.from + item.size; }
      }
      return stop;
    }

    try {
      let at = 0;
      if (end > 140 && text(128, 4) === 'DICM') {
        at = 132;
        while (at + 8 <= end && dv.getUint16(at, true) === 2) {
          const e = header(at, true, true);
          if (e.elem === 0x10) ts = text(e.from, e.size);
          at = e.from + e.size;
        }
        explicit = ts !== '1.2.840.10008.1.2';
        little = ts !== '1.2.840.10008.1.2.2';
      } else {
        if (end < 16 || dv.getUint16(0, true) !== 8) return null;
        explicit = isVR(4);
      }
      if (ts === '1.2.840.10008.1.2.1.99') return { ts, unsupported: true };
      walk(at, end, explicit, little, 0);
    } catch (err) { /* a cut-off or odd file: keep what was read */ }
    const get = tag => (top[tag] !== undefined ? top[tag] : deep[tag]);
    const nums = tag => String(get(tag) === undefined ? '' : get(tag)).split('\\').map(Number).filter(v => !Number.isNaN(v));
    const num = (tag, or) => { const v = nums(tag)[0]; return v === undefined || get(tag) === '' ? or : v; };
    return { ts, little, pix, get, nums, num, rows: num('00280010', 0), cols: num('00280011', 0), frames: num('00280008', 1) || 1 };
  }

  /* run-length coded frames */
  function unRLE(b, pixels, bytes) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength), n = dv.getUint32(0, true), out = new Uint16Array(pixels);
    for (let s = 0; s < n && s < bytes; s++) {
      let p = dv.getUint32(4 + 4 * s, true), o = 0;
      const stop = s + 1 < n ? dv.getUint32(8 + 4 * s, true) : b.length, shift = 8 * (bytes - 1 - s);
      while (p < stop && o < pixels) {
        const c = (b[p++] << 24) >> 24;
        if (c >= 0) for (let i = 0; i <= c && o < pixels; i++) out[o++] |= b[p++] << shift;
        else if (c > -128) { const v = b[p++]; for (let i = 0; i <= -c && o < pixels; i++) out[o++] |= v << shift; }
      }
    }
    return out;
  }

  /* lossless JPEG (process 14), the usual compression of CT files on a disc */
  function unLossless(b) {
    const tables = [];
    let p = 2, precision = 16, width = 0, height = 0, predictor = 1, shiftUp = 0, table = null, restart = 0;
    while (p + 4 <= b.length) {
      if (b[p] !== 0xff || b[p + 1] === 0xff) { p++; continue; }
      const m = b[p + 1];
      p += 2;
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) continue;
      const size = (b[p] << 8) | b[p + 1];
      if (m === 0xc3) {
        precision = b[p + 2]; height = (b[p + 3] << 8) | b[p + 4]; width = (b[p + 5] << 8) | b[p + 6];
        if (b[p + 7] !== 1) throw new Problem('eComp');
      } else if (m === 0xc4) {
        let q = p + 2;
        while (q < p + size) {
          const id = b[q++] & 15, counts = b.subarray(q, q + 16), lut = new Int32Array(65536);
          q += 16;
          for (let len = 1, code = 0; len <= 16; len++, code <<= 1) for (let i = 0; i < counts[len - 1]; i++, code++) lut.fill((len << 8) | b[q++], code << (16 - len), (code + 1) << (16 - len));
          tables[id] = lut;
        }
      } else if (m === 0xdd) restart = (b[p + 2] << 8) | b[p + 3];
      else if (m === 0xda) {
        const comps = b[p + 2];
        table = tables[b[p + 4] >> 4];
        predictor = b[p + 3 + 2 * comps];
        shiftUp = b[p + 5 + 2 * comps] & 15;
        p += size;
        break;
      } else if (m >= 0xc0 && m <= 0xcf) throw new Problem('eComp');
      p += size;
    }
    if (!table || !width || !height) throw new Problem('eComp');
    const out = new Uint16Array(width * height), first = 1 << (precision - shiftUp - 1);
    let bits = 0, count = 0, since = 0, startLine = 0, fresh = true;
    const fill = () => {
      while (count <= 24) {
        let byte = 0;
        if (p < b.length) {
          byte = b[p];
          if (byte !== 0xff) p++;
          else if (b[p + 1] === 0) p += 2;
          else byte = 0;
        }
        bits = ((bits << 8) | byte) >>> 0;
        count += 8;
      }
    };
    const take = n => { fill(); const v = (bits >>> (count - n)) & (n === 32 ? -1 : (1 << n) - 1); count -= n; return v; };
    for (let y = 0; y < height; y++) for (let x_ = 0; x_ < width; x_++) {
      if (restart && since === restart) {
        while (p < b.length - 1 && !(b[p] === 0xff && b[p + 1] >= 0xd0 && b[p + 1] <= 0xd7)) p++;
        p += 2; bits = 0; count = 0; since = 0; fresh = true; startLine = y;
      }
      fill();
      const entry = table[(bits >>> (count - 16)) & 0xffff];
      count -= entry >> 8;
      const s = entry & 255;
      let diff = 0;
      if (s === 16) diff = 32768;
      else if (s) { diff = take(s); if (diff < (1 << (s - 1))) diff -= (1 << s) - 1; }
      const at = y * width + x_;
      let guess;
      if (fresh) { guess = first; fresh = false; }
      else if (y === startLine) guess = out[at - 1];
      else if (x_ === 0) guess = out[at - width];
      else {
        const a = out[at - 1], up = out[at - width], c = out[at - width - 1];
        guess = predictor === 1 ? a : predictor === 2 ? up : predictor === 3 ? c : predictor === 4 ? a + up - c : predictor === 5 ? a + ((up - c) >> 1) : predictor === 6 ? up + ((a - c) >> 1) : (a + up) >> 1;
      }
      out[at] = (guess + diff) & 0xffff;
      since++;
    }
    if (shiftUp) for (let i = 0; i < out.length; i++) out[i] <<= shiftUp;
    return out;
  }

  /* one frame of one file as real values: CT numbers for a CT, stored brightness otherwise */
  async function frameValues(d, buf, k) {
    const pixels = d.rows * d.cols, spp = d.num('00280002', 1), bits = d.num('00280100', 16), stored = d.num('00280101', bits);
    let raw;
    if (!d.pix.frags) {
      const n = pixels * spp, at = d.pix.offset + k * n * (bits / 8);
      if (at + n * (bits / 8) > buf.byteLength) throw new Problem('eNone');
      if (bits === 8) raw = new Uint8Array(buf, at, n);
      else if (bits === 16) { const dv = new DataView(buf, at, n * 2); raw = new Uint16Array(n); for (let i = 0; i < n; i++) raw[i] = dv.getUint16(i * 2, d.little); }
      else throw new Problem('eComp');
    } else {
      const frags = d.pix.frags;
      let bytes;
      if (d.frames > 1 && frags.length === d.frames) bytes = new Uint8Array(buf, frags[k][0], frags[k][1]);
      else if (d.frames === 1) {
        bytes = new Uint8Array(frags.reduce((t, f) => t + f[1], 0));
        frags.reduce((o, f) => { bytes.set(new Uint8Array(buf, f[0], f[1]), o); return o + f[1]; }, 0);
      } else throw new Problem('eComp');
      if (d.ts === '1.2.840.10008.1.2.5') raw = unRLE(bytes, pixels, bits / 8);
      else if (d.ts === '1.2.840.10008.1.2.4.70' || d.ts === '1.2.840.10008.1.2.4.57') raw = unLossless(bytes);
      else if (d.ts === '1.2.840.10008.1.2.4.50') {
        const pic = await imageGrey(new Blob([bytes], { type: 'image/jpeg' }), 1e4);
        raw = pic.g;
        const out8 = new Float32Array(pixels);
        for (let i = 0; i < pixels; i++) out8[i] = raw[i] * d.num('00281053', 1) + d.num('00281052', 0);
        return out8;
      } else throw new Problem('eComp');
    }
    const signed = d.num('00280103', 0) === 1, shift = 32 - stored, mask = stored >= 32 ? -1 : (1 << stored) - 1;
    const slope = d.num('00281053', 1), base = d.num('00281052', 0), out = new Float32Array(pixels);
    const value = v => (signed ? (v << shift) >> shift : v & mask);
    if (spp === 3) for (let i = 0; i < pixels; i++) out[i] = (raw[i * 3] + raw[i * 3 + 1] + raw[i * 3 + 2]) / 3;
    else for (let i = 0; i < pixels; i++) out[i] = value(raw[i]) * slope + base;
    return out;
  }

  async function readHeader(file) {
    let d = parseDicom(await file.slice(0, 262144).arrayBuffer());
    if (d && !d.unsupported && (!d.pix || (d.pix.frags && file.size > 262144)) && file.size > 262144) d = parseDicom(await file.arrayBuffer());
    return d;
  }

  /* shrink a flat picture by averaging */
  function shrink(src, w, h_, nw, nh) {
    if (w === nw && h_ === nh) return src;
    const out = new Float32Array(nw * nh);
    for (let y = 0; y < nh; y++) {
      const y0 = Math.floor(y * h_ / nh), y1 = Math.max(y0 + 1, Math.floor((y + 1) * h_ / nh));
      for (let x_ = 0; x_ < nw; x_++) {
        const x0 = Math.floor(x_ * w / nw), x1 = Math.max(x0 + 1, Math.floor((x_ + 1) * w / nw));
        let sum = 0;
        for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) sum += src[j * w + i];
        out[y * nw + x_] = sum / ((y1 - y0) * (x1 - x0));
      }
    }
    return out;
  }
  const fit = (w, h_, max) => { const k = Math.min(1, max / Math.max(w, h_)); return [Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h_ * k))]; };
  const spread = (n, max) => Array.from({ length: Math.min(n, max) }, (_, i) => (n <= max ? i : Math.round(i * (n - 1) / (max - 1))));

  /* the volume: x to the patient's left, y to the back, z to the head; sizes of one voxel in mm */
  const volume = (nx, ny, nz, sp, kind) => {
    try { return { data: new Int16Array(nx * ny * nz), nx, ny, nz, sp, kind }; } catch (err) { throw new Problem('eBig'); }
  };

  /* ---------------- loading ---------------- */
  async function loadCT(files, limit, say) {
    const found = [];
    let blocked = false;
    for (let i = 0; i < files.length; i++) {
      if (i % 12 === 0) { say(x('reading') + ' ' + (i + 1) + ' / ' + files.length); await pause(); }
      if (files[i].size < 200) continue;
      const d = await readHeader(files[i]);
      if (d && d.unsupported) blocked = true;
      if (!d || !d.pix || !d.rows || !d.cols) continue;
      d.file = files[i];
      found.push(d);
    }
    if (!found.length) throw new Problem(blocked ? 'eComp' : 'eNone');
    /* one series, one size, one direction: the axial one with the most slices */
    const groups = new Map();
    found.forEach(d => {
      const o = d.nums('00200037'), key = [d.get('0020000e'), d.rows, d.cols, o.map(v => Math.round(v * 10)).join(',')].join('|');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(d);
    });
    const size = g => g.reduce((t, d) => t + d.frames, 0);
    const axial = g => { const o = g[0].nums('00200037'); return o.length < 6 || Math.abs(o[0] * o[4] - o[1] * o[3]) > 0.8; };
    const series = [...groups.values()].sort((a, b) => (axial(b) && size(b) >= 8) - (axial(a) && size(a) >= 8) || size(b) - size(a))[0];
    if (size(series) < 8) throw new Problem('eFew');

    const head = series[0], o = head.nums('00200037');
    const row = o.length === 6 ? o.slice(0, 3) : [1, 0, 0], col = o.length === 6 ? o.slice(3) : [0, 1, 0];
    const normal = [row[1] * col[2] - row[2] * col[1], row[2] * col[0] - row[0] * col[2], row[0] * col[1] - row[1] * col[0]];
    const along = d => { const p = d.nums('00200032'); return p.length === 3 ? p[0] * normal[0] + p[1] * normal[1] + p[2] * normal[2] : d.num('00200013', 0); };
    series.sort((a, b) => along(a) - along(b));
    const list = [];
    series.forEach(d => { for (let k = 0; k < d.frames; k++) list.push({ d, k, at: along(d) }); });
    let gap = 0;
    if (series.length > 1) {
      const steps = series.slice(1).map((d, i) => Math.abs(along(d) - along(series[i]))).filter(v => v > 1e-3).sort((a, b) => a - b);
      gap = steps[steps.length >> 1] || 0;
    }
    if (!gap) gap = head.num('00180088', 0) || head.num('00180050', 0) || 1;
    const spacing = head.nums('00280030'), sy = spacing[0] || 0.7, sx = spacing[1] || sy;
    const [nx, ny] = fit(head.cols, head.rows, limit.xy), picks = spread(list.length, limit.z);
    const ct = head.get('00080060') === 'CT' || head.get('00281052') !== undefined;
    const vol = volume(nx, ny, picks.length, [sx * head.cols / nx, sy * head.rows / ny, gap * list.length / picks.length], ct ? 'ct' : 'pics');
    const flipX = row[0] < -0.5, flipY = col[1] < -0.5;
    let held = null, buf = null, again = null, lo = 1e9, hi = -1e9;
    const planes = [];
    for (let z = 0; z < picks.length; z++) {
      if (z % 4 === 0) { say(x('reading') + ' ' + (z + 1) + ' / ' + picks.length); await pause(); }
      const { d, k } = list[picks[z]];
      if (held !== d.file) { held = d.file; buf = await held.arrayBuffer(); again = parseDicom(buf); }
      const values = shrink(await frameValues(again, buf, k), head.cols, head.rows, nx, ny);
      if (ct) for (let y = 0; y < ny; y++) for (let i = 0; i < nx; i++) vol.data[(z * ny + (flipY ? ny - 1 - y : y)) * nx + (flipX ? nx - 1 - i : i)] = clamp(values[y * nx + i], -1024, 3071);
      else { planes.push(values); values.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; }); }
    }
    /* a series that is not a CT is spread over ordinary greys */
    if (!ct) planes.forEach((p, z) => p.forEach((v, i) => { vol.data[z * nx * ny + i] = 255 * (v - lo) / Math.max(1, hi - lo); }));
    return vol;
  }

  async function imageGrey(file, max) {
    let pic;
    try { pic = await createImageBitmap(file); } catch (err) { throw new Problem('eNone'); }
    const [w, h_] = fit(pic.width, pic.height, max), c = document.createElement('canvas');
    c.width = w; c.height = h_;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(pic, 0, 0, w, h_);
    const d = g.getImageData(0, 0, w, h_).data, out = new Uint8Array(w * h_);
    for (let i = 0; i < out.length; i++) out[i] = (d[i * 4] * 54 + d[i * 4 + 1] * 183 + d[i * 4 + 2] * 19) >> 8;
    return { w, h: h_, g: out };
  }

  async function videoFrames(file, most, max, say) {
    const v = document.createElement('video'), url = URL.createObjectURL(file);
    const wait = name => new Promise((ok, no) => {
      const done = good => () => { clearTimeout(timer); v.removeEventListener(name, yes); v.removeEventListener('error', bad); (good ? ok : no)(new Problem('eVideo')); };
      const yes = done(true), bad = done(false), timer = setTimeout(bad, 8000);
      v.addEventListener(name, yes); v.addEventListener('error', bad);
    });
    try {
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.src = url;
      await wait('loadeddata');
      /* some recordings only report their length after a jump to the end */
      if (!Number.isFinite(v.duration)) { v.currentTime = 1e7; await wait('seeked'); }
      const n = Math.round(clamp(v.duration * 12, 16, most)), [w, h_] = fit(v.videoWidth, v.videoHeight, max), c = document.createElement('canvas'), frames = [];
      if (!w || !Number.isFinite(v.duration)) throw new Problem('eVideo');
      c.width = w; c.height = h_;
      const g = c.getContext('2d', { willReadFrequently: true });
      for (let i = 0; i < n; i++) {
        if (i % 6 === 0) say(x('reading') + ' ' + (i + 1) + ' / ' + n);
        const jump = wait('seeked');
        v.currentTime = (i + 0.5) / n * v.duration;
        await jump;
        g.drawImage(v, 0, 0, w, h_);
        const d = g.getImageData(0, 0, w, h_).data, out = new Uint8Array(w * h_);
        for (let p = 0; p < out.length; p++) out[p] = (d[p * 4] * 54 + d[p * 4 + 1] * 183 + d[p * 4 + 2] * 19) >> 8;
        frames.push({ w, h: h_, g: out });
      }
      return frames;
    } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
  }

  /* grey pictures of a DICOM file (X-ray or ultrasound), spread over 0 to 255 */
  async function dicomPictures(file, most, max) {
    const buf = await file.arrayBuffer(), d = parseDicom(buf);
    if (!d || !d.pix || !d.rows) throw new Problem(d && d.unsupported ? 'eComp' : 'eNone');
    const [w, h_] = fit(d.cols, d.rows, max), frames = [];
    for (const k of spread(d.frames, most)) {
      const values = shrink(await frameValues(d, buf, k), d.cols, d.rows, w, h_);
      let lo = 1e9, hi = -1e9;
      const centre = d.num('00281050', null), width = d.num('00281051', null);
      if (centre !== null && width) { lo = centre - width / 2; hi = centre + width / 2; }
      else values.forEach(v => { if (v < lo) lo = v; if (v > hi) hi = v; });
      const invert = d.get('00280004') === 'MONOCHROME1', g = new Uint8Array(w * h_);
      for (let i = 0; i < g.length; i++) { const t = clamp(255 * (values[i] - lo) / Math.max(1, hi - lo), 0, 255); g[i] = invert ? 255 - t : t; }
      frames.push({ w, h: h_, g });
    }
    return frames;
  }

  const isVideo = f => /^video\//.test(f.type) || /\.(mp4|webm|mov|m4v|avi|mkv)$/i.test(f.name);
  const isImage = f => /^image\/(png|jpe?g|webp|gif|bmp)/.test(f.type) || /\.(png|jpe?g|webp|gif|bmp)$/i.test(f.name);

  /* pictures or a video of CT slices, the first one nearest the head */
  async function loadPictures(files, limit, soft, say) {
    let frames = [];
    if (files.length === 1 && isVideo(files[0])) frames = await videoFrames(files[0], limit.z, limit.xy, say);
    else {
      const list = files.filter(isImage).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      const chosen = spread(list.length, limit.z).map(i => list[i]);
      for (let i = 0; i < chosen.length; i++) {
        if (i % 5 === 0) say(x('reading') + ' ' + (i + 1) + ' / ' + chosen.length);
        frames.push(await imageGrey(chosen[i], limit.xy));
      }
    }
    if (frames.length < 8) throw new Problem(frames.length ? 'eFew' : 'eNone');
    const { w, h: h_ } = frames[0];
    const vol = volume(w, h_, frames.length, [1, 1, 0.8 * w / frames.length], 'pics');
    frames.forEach((f, i) => {
      const same = f.w === w && f.h === h_ ? f.g : shrink(f.g, f.w, f.h, w, h_), z = frames.length - 1 - i;
      for (let p = 0; p < w * h_; p++) {
        /* grey back to approximate CT numbers, by the window the pictures were saved in */
        const g = same[p];
        vol.data[z * w * h_ + p] = soft ? (g < 10 ? -1000 : -160 + g / 255 * 400) : -1350 + g / 255 * 1500;
      }
    });
    return vol;
  }

  /* one flat picture raised by its brightness */
  function reliefVolume(pic, kind) {
    const { w, h: h_, g } = pic, deep = 56, vol = volume(w, deep, h_, [1, Math.max(w, h_) * 0.16 / deep, 1], kind);
    for (let y = 0; y < h_; y++) for (let i = 0; i < w; i++) {
      let sum = 0, n = 0;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (i + a >= 0 && i + a < w && y + b >= 0 && y + b < h_) { sum += g[(y + b) * w + i + a]; n++; }
      const tall = 3 + sum / n / 255 * (deep - 8), z = h_ - 1 - y;
      for (let j = 0; j < deep; j++) vol.data[(z * deep + j) * w + i] = clamp(128 + (tall - (deep - 1 - j)) * 64, 0, 255);
    }
    return vol;
  }

  /* frames of an ultrasound sweep stacked into a block: across, depth into the body downward, sweep toward the back */
  function sweepVolume(frames) {
    let { w, h: h_ } = frames[0];
    const n = frames.length, sum = new Float32Array(w * h_), sq = new Float32Array(w * h_);
    frames.forEach(f => f.g.forEach((v, i) => { sum[i] += v; sq[i] += v * v; }));
    /* words and scales printed on the screen never change from frame to frame: blank them and trim the margins */
    const moving = new Uint8Array(w * h_);
    let count = 0;
    for (let i = 0; i < w * h_; i++) if (sq[i] / n - (sum[i] / n) * (sum[i] / n) > 14) { moving[i] = 1; count++; }
    const keep = new Uint8Array(w * h_);
    let x0 = 0, y0 = 0, x1 = w - 1, y1 = h_ - 1;
    if (count > w * h_ * 0.08) {
      x0 = w; y0 = h_; x1 = 0; y1 = 0;
      for (let y = 0; y < h_; y++) for (let i = 0; i < w; i++) {
        let near = 0;
        for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (moving[clamp(y + b, 0, h_ - 1) * w + clamp(i + a, 0, w - 1)]) near++;
        if (near > 8) { keep[y * w + i] = 1; if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    } else keep.fill(1);
    const cw = x1 - x0 + 1, ch = y1 - y0 + 1, vol = volume(cw, n, ch, [1, 0.8 * cw / n, 1], 'us');
    frames.forEach((f, j) => {
      for (let y = 0; y < ch; y++) for (let i = 0; i < cw; i++) {
        const p = (y + y0) * w + i + x0;
        vol.data[((ch - 1 - y) * n + j) * cw + i] = keep[p] ? f.g[p] : 0;
      }
    });
    return vol;
  }

  /* a made-up chest for practice, in the same numbers as a CT */
  function demoVolume() {
    const nx = 176, ny = 176, nz = 160, sx = 2, sy = 2, sz = 2.1, vol = volume(nx, ny, nz, [sx, sy, sz], 'demo'), d = vol.data;
    const X = i => (i - nx / 2 + 0.5) * sx, Y = j => (j - ny / 2 + 0.5) * sy, Z = k => (k - nz / 2 + 0.5) * sz;
    const sq = v => v * v, noise = (i, j, k) => ((Math.imul(i, 73856093) ^ Math.imul(j, 19349663) ^ Math.imul(k, 83492791)) >>> 0) % 37 - 18;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const px = X(i), py = Y(j), pz = Z(k);
      let v = -1000;
      if (py > 128 && py < 136 && Math.abs(px) < 150) v = -250;
      const up = Math.max(0, pz - 90) / 80, body = sq(px / (165 - 35 * up * up)) + sq(py / 116);
      if (body < 1) {
        v = body > 0.86 ? -105 : 42;
        const cage = Math.sqrt(sq(px / (134 - 70 * sq(Math.max(0, pz - 40) / 100))) + sq(py / 90));
        const side = Math.abs(px) - 62, lung = sq(side / (58 - 30 * sq(Math.max(0, pz - 40) / 100))) + sq(py / 74) + sq((pz - 8) / 125);
        const dome = -96 + 26 * Math.exp(-sq(side / 40)) + (px < 0 ? 12 : 0);
        if (lung < 1 && pz > dome && Math.abs(px) > 12) v = -860;
        if (cage > 0.95 && cage < 1.03 && ((pz + py * 0.4 + 1000) % 27) < 11 && pz < 118) v = 520;
        if (sq((px - 20) / 50) + sq((py + 18) / 46) + sq((pz + 45) / 55) < 1) v = 48;
        const spine = sq(px / 22) + sq((py - 68) / 21);
        if (spine < 1) v = ((pz + 1000) % 24) < 5 ? 130 : spine > 0.6 ? 700 : 260;
        if (Math.abs(px) < 15 && py > -94 && py < -84 && pz < 70 && pz > -80) v = 450;
        if (sq((px - 16) / 12) + sq((py - 38) / 12) < 1 && pz < 45) v = 55;
      }
      if (v > -1000) v += noise(i, j, k);
      d[(k * ny + j) * nx + i] = v;
    }
    const tube = (a, b, r0, r1, value, wall) => {
      const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.2) + 1;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps, c = [0, 1, 2].map(n => a[n] + (b[n] - a[n]) * t), r = r0 + (r1 - r0) * t, out = r + (wall ? 2.2 : 0);
        const i0 = Math.floor((c[0] - out) / sx + nx / 2), j0 = Math.floor((c[1] - out) / sy + ny / 2), k0 = Math.floor((c[2] - out) / sz + nz / 2);
        for (let k = Math.max(0, k0); k <= Math.min(nz - 1, k0 + Math.ceil(2 * out / sz) + 1); k++)
          for (let j = Math.max(0, j0); j <= Math.min(ny - 1, j0 + Math.ceil(2 * out / sy) + 1); j++)
            for (let i = Math.max(0, i0); i <= Math.min(nx - 1, i0 + Math.ceil(2 * out / sx) + 1); i++) {
              const dist = Math.hypot(X(i) - c[0], Y(j) - c[1], Z(k) - c[2]), at = (k * ny + j) * nx + i;
              if (dist <= r) d[at] = value;
              else if (wall && dist <= out && d[at] > -990) d[at] = -150;
            }
      }
    };
    const carina = [0, 14, 24];
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    [-1, 1].forEach(s => {
      const hilum = [s * 36, 16, -2];
      /* vessels, then airways, which keep their own walls */
      for (let n = 0; n < 34; n++) {
        const end = [s * (38 + 66 * rnd()), -52 + 104 * rnd(), -70 + 165 * rnd()], mid = [0, 1, 2].map(i => (hilum[i] + end[i]) / 2 + (rnd() - 0.5) * 22);
        tube([s * 24, 4, -6], mid, 4.2, 2.6, 60);
        tube(mid, end, 2.6, 1.3, 40);
        tube(mid, [0, 1, 2].map(i => mid[i] + (rnd() - 0.5) * 44), 2, 1.2, 40);
      }
    });
    tube([0, 2, 172], carina, 9.5, 9.5, -995, true);
    [-1, 1].forEach(s => {
      const main = [s * 34, 16, s < 0 ? 0 : -8];
      tube(carina, main, 7, 6, -990, true);
      [[s * 62, -4, 62], [s * 76, -28, -8], [s * 60, 34, -52]].forEach(end => {
        const mid = [0, 1, 2].map(i => main[i] * 0.45 + end[i] * 0.55);
        tube(main, mid, 4.6, 3.6, -985, true);
        tube(mid, end, 3.4, 2.4, -975, true);
        tube(mid, [mid[0] + s * 26, mid[1] + 20, mid[2] + 6], 3, 2.2, -970, true);
      });
    });
    tube([-74, -24, 34], [-74, -24, 35], 10, 10, 45);
    return vol;
  }

  /* ---------------- working out what is body, lung and airway ---------------- */
  function analyse(vol) {
    const { data: d, nx, ny, nz, sp } = vol, n = nx * ny * nz, plane = nx * ny, voxel = sp[0] * sp[1] * sp[2];
    let queue, seen;
    try { queue = new Int32Array(n); seen = new Uint8Array(n); } catch (err) { throw new Problem('eBig'); }
    const mask = new Uint8Array(n * 4);
    /* spreads from the points already in the queue; "take" says whether a neighbour joins */
    const spreadOut = (tail, take, cap) => {
      for (let at = 0; at < tail; at++) {
        const p = queue[at], i = p % nx, j = ((p / nx) | 0) % ny, k = (p / plane) | 0;
        if (i > 0 && take(p - 1)) queue[tail++] = p - 1;
        if (i < nx - 1 && take(p + 1)) queue[tail++] = p + 1;
        if (j > 0 && take(p - nx)) queue[tail++] = p - nx;
        if (j < ny - 1 && take(p + nx)) queue[tail++] = p + nx;
        if (k > 0 && take(p - plane)) queue[tail++] = p - plane;
        if (k < nz - 1 && take(p + plane)) queue[tail++] = p + plane;
        if (cap && tail > cap) return tail;
      }
      return tail;
    };
    const claim = test => p => { if (seen[p] || !test(p)) return false; seen[p] = 1; return true; };

    /* the body is the largest solid piece (this leaves out the table) */
    let best = 0, bestFrom = -1;
    for (let p = 0; p < n; p++) {
      if (seen[p] || d[p] <= -400) continue;
      seen[p] = 1; queue[0] = p;
      const size = spreadOut(1, claim(q => d[q] > -400));
      if (size > best) { best = size; bestFrom = p; }
    }
    const wall = new Uint8Array(n);
    seen.fill(0);
    if (bestFrom >= 0) { seen[bestFrom] = 1; queue[0] = bestFrom; const size = spreadOut(1, claim(q => d[q] > -400)); for (let i = 0; i < size; i++) wall[queue[i]] = 1; }
    /* outside air is whatever can be reached from the four sides without crossing the body */
    seen.fill(0);
    let tail = 0;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      if (i && j && i < nx - 1 && j < ny - 1) continue;
      const p = k * plane + j * nx + i;
      if (!wall[p]) { seen[p] = 1; queue[tail++] = p; }
    }
    spreadOut(tail, claim(q => !wall[q]));
    for (let p = 0; p < n; p++) if (!seen[p]) mask[p * 4] = 255;

    /* lungs: large pockets of air inside the body */
    seen.fill(0);
    for (let p = 0; p < n; p++) {
      if (seen[p] || !mask[p * 4] || d[p] >= -400) continue;
      seen[p] = 1; queue[0] = p;
      const size = spreadOut(1, claim(q => mask[q * 4] && d[q] < -400));
      if (size * voxel > 60000) for (let i = 0; i < size; i++) mask[queue[i] * 4 + 1] = 255;
    }

    /* the airway: find the round hole of the windpipe high in the scan, then follow the air down from it */
    let seeds = null;
    for (let k = nz - 2; k > nz * 0.35 && !seeds; k--) {
      const done = new Uint8Array(plane);
      let choose = null;
      for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const q = j * nx + i, open = r => !done[r] && d[k * plane + r] < -850 && mask[(k * plane + r) * 4];
        if (!open(q)) continue;
        const blob = [q];
        done[q] = 1;
        let ax = 0, ay = 0, x0 = i, x1 = i, y0 = j, y1 = j;
        for (let a = 0; a < blob.length; a++) {
          const r = blob[a], rx = r % nx, ry = (r / nx) | 0;
          ax += rx; ay += ry; x0 = Math.min(x0, rx); x1 = Math.max(x1, rx); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
          [r - 1, r + 1, r - nx, r + nx].forEach(s => { if (s >= 0 && s < plane && open(s)) { done[s] = 1; blob.push(s); } });
          if (blob.length > plane / 8) break;
        }
        const area = blob.length * sp[0] * sp[1], round = blob.length / ((x1 - x0 + 1) * (y1 - y0 + 1));
        const off = Math.abs(ax / blob.length - nx / 2) / nx;
        if (area > 60 && area < 650 && round > 0.55 && off < 0.13 && (!choose || off < choose.off)) choose = { off, points: blob.map(r => k * plane + r) };
      }
      if (choose) seeds = choose.points;
    }
    let airway = 0;
    if (seeds) {
      let kept = null, last = 0;
      const cap = Math.round(280000 / voxel);
      for (const limit of [-960, -935, -910, -885, -860, -835]) {
        seen.fill(0);
        seeds.forEach((p, i) => { seen[p] = 1; queue[i] = p; });
        const size = spreadOut(seeds.length, claim(q => mask[q * 4] && d[q] < limit), cap);
        /* a sudden jump in volume means it has leaked into the lung */
        if (size > cap || (last && size > last * 1.8 && size * voxel > 60000)) break;
        kept = queue.slice(0, size); last = size;
      }
      if (kept && kept.length * voxel > 3000) { kept.forEach(p => { mask[p * 4 + 2] = 255; }); airway = kept.length * voxel / 1000; }
    }

    /* the space each lung takes up, vessels included: grow the air, then shrink it back (on a half-size grid) */
    const hx = (nx + 1) >> 1, hy = (ny + 1) >> 1, hz = (nz + 1) >> 1, hn = hx * hy * hz;
    let a = new Uint8Array(hn), b = new Uint8Array(hn);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (mask[(k * plane + j * nx + i) * 4 + 1]) a[((k >> 1) * hy + (j >> 1)) * hx + (i >> 1)] = 1;
    const pass = grow => {
      for (let k = 0; k < hz; k++) for (let j = 0; j < hy; j++) for (let i = 0; i < hx; i++) {
        const p = (k * hy + j) * hx + i;
        let v = a[p];
        if (grow ? !v : v) {
          const near = [i > 0 ? a[p - 1] : v, i < hx - 1 ? a[p + 1] : v, j > 0 ? a[p - hx] : v, j < hy - 1 ? a[p + hx] : v, k > 0 ? a[p - hx * hy] : v, k < hz - 1 ? a[p + hx * hy] : v];
          v = grow ? +near.some(Boolean) : +near.every(Boolean);
        }
        b[p] = v;
      }
      [a, b] = [b, a];
    };
    for (let i = 0; i < 4; i++) pass(true);
    /* one step more back than out, so the lung's own edge is not mistaken for a vessel */
    for (let i = 0; i < 5; i++) pass(false);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = k * plane + j * nx + i;
      if (a[((k >> 1) * hy + (j >> 1)) * hx + (i >> 1)] && mask[p * 4]) mask[p * 4 + 3] = 255;
    }
    /* soften the lung and airway shapes, so their surfaces are smooth rather than stepped */
    [1, 2].forEach(channel => {
      const soft = new Uint8Array(n);
      for (let p = 0; p < n; p++) soft[p] = mask[p * 4 + channel];
      [1, nx, plane].forEach(step => {
        const from = soft.slice();
        for (let p = step; p < n - step; p++) soft[p] = (from[p - step] + 2 * from[p] + from[p + step] + 2) >> 2;
      });
      for (let p = 0; p < n; p++) mask[p * 4 + channel] = soft[p];
    });
    return { mask, airway };
  }

  /* ---------------- the 3D picture: a ray is followed through the block for every dot on the screen ---------------- */
  const VS = '#version 300 es\nout vec2 vUv; void main(){ vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); vUv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }';
  /* one small shader for each way of showing (MODE): a single large one is mis-compiled by some graphics drivers.
     0 surface, 1 bones, 2 lungs and vessels, 3 airways, 4 brightest points, 5 see-through, 6 relief */
  const FS = mode => `#version 300 es
#define MODE ${mode}
precision highp float; precision highp int; precision highp sampler3D;
in vec2 vUv; out vec4 o;
uniform sampler3D uVol, uMask;
uniform vec3 uEye, uF, uR, uU, uHalf, uVox, uTexel;
uniform float uTan, uAspect, uStep, uThresh, uLevel, uWidth, uCutF, uCutT, uUnit, uAir;
vec3 tc(vec3 p){ vec3 q = p / (2.0 * uHalf) + 0.5; return vec3(q.x, 1.0 - q.z, q.y); }
float V(vec3 t){ return textureLod(uVol, t, 0.0).r; }
float M(vec3 t, int c){ return textureLod(uMask, t, 0.0)[c]; }
float grey(float v){ return clamp((v - (uLevel - uWidth * 0.5)) / uWidth, 0.0, 1.0); }
vec3 outward(vec3 g, vec3 rd){ vec3 n = -vec3(g.x / uVox.x, g.z / uVox.y, -g.y / uVox.z); float l = length(n); if (l < 1e-6) return -rd; n /= l; return dot(n, rd) > 0.0 ? -n : n; }
vec3 nVol(vec3 t, vec3 rd){ vec3 e = uTexel * 1.3;
  return outward(vec3(V(t + vec3(e.x, 0, 0)) - V(t - vec3(e.x, 0, 0)), V(t + vec3(0, e.y, 0)) - V(t - vec3(0, e.y, 0)), V(t + vec3(0, 0, e.z)) - V(t - vec3(0, 0, e.z))), rd); }
vec3 nMask(vec3 t, int c, vec3 rd){ vec3 e = uTexel * 1.7;
  return outward(vec3(M(t + vec3(e.x, 0, 0), c) - M(t - vec3(e.x, 0, 0), c), M(t + vec3(0, e.y, 0), c) - M(t - vec3(0, e.y, 0), c), M(t + vec3(0, 0, e.z), c) - M(t - vec3(0, 0, e.z), c)), rd); }
vec3 light(vec3 base, vec3 n, vec3 rd){ vec3 l = normalize(-rd + uR * 0.45 + uU * 0.55); float d = max(dot(n, l), 0.0); float s = pow(max(dot(n, normalize(l - rd)), 0.0), 34.0); return base * (0.2 + 0.84 * d) + s * 0.18; }
void blend(inout vec4 acc, vec3 c, float a){ acc.rgb += (1.0 - acc.a) * a * c; acc.a += (1.0 - acc.a) * a; }

vec3 trace(vec3 rd, float t0, float t1, vec3 back){
  float tt = t0 + uStep * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
#if MODE == 0 || MODE == 6
  float hit = -1.0;
  for (int i = 0; i < 1100; i++) {
    if (tt > t1) break;
    vec3 t = tc(uEye + rd * tt);
    if (M(t, 0) > 0.5 && V(t) > uThresh) { hit = tt; break; }
    tt += uStep;
  }
  if (hit < 0.0) return back;
  float lo = hit - uStep, hi = hit;
  for (int k = 0; k < 5; k++) { float mid = 0.5 * (lo + hi); if (V(tc(uEye + rd * mid)) > uThresh) hi = mid; else lo = mid; }
  vec3 p = uEye + rd * hi;
  vec3 n = nVol(tc(p), rd);
#if MODE == 6
  float g = clamp(((p.z / uHalf.z + 1.0) * 28.0 - 3.0) / 48.0, 0.0, 1.0);
  return mix(vec3(g), light(vec3(g * 0.9 + 0.06), n, rd), 0.45);
#else
  return light(vec3(0.86, 0.66, 0.56), n, rd);
#endif
#elif MODE == 4
  float most = -5000.0;
  for (int i = 0; i < 1100; i++) {
    if (tt > t1) break;
    vec3 t = tc(uEye + rd * tt);
    if (M(t, 0) > 0.5) most = max(most, V(t));
    tt += uStep;
  }
  return most > -4000.0 ? vec3(grey(most)) : back;
#else
  vec4 acc = vec4(0.0);
  float wasLung = 0.0;
  for (int i = 0; i < 1100; i++) {
    if (tt > t1 || acc.a > 0.97) break;
    vec3 t = tc(uEye + rd * tt);
    float v = V(t);
#if MODE == 1
    if (v > uThresh && M(t, 0) > 0.5) {
      float al = clamp((v - uThresh) / 200.0, 0.0, 1.0) * 0.8;
      vec3 c = light(mix(vec3(0.78, 0.66, 0.5), vec3(0.98, 0.95, 0.87), clamp((v - uThresh) / 600.0, 0.0, 1.0)), nVol(t, rd), rd);
      blend(acc, c, 1.0 - pow(1.0 - al, uStep / uUnit));
    }
#elif MODE == 5
    if (v > uThresh) {
      float al = clamp((v - uThresh) / (255.0 - uThresh), 0.0, 1.0) * 0.22;
      blend(acc, mix(vec3(grey(v)), light(vec3(grey(v)), nVol(t, rd), rd), 0.5) * vec3(1.0, 0.96, 0.9), 1.0 - pow(1.0 - al, uStep / uUnit));
    }
#else
    if (M(t, 2) > 0.5) {
      blend(acc, light(MODE == 3 ? vec3(0.93, 0.62, 0.52) : vec3(0.75, 0.9, 1.0), nMask(t, 2, rd), rd), 1.0);
      break;
    }
    float lung = step(0.5, M(t, 1));
    if (abs(lung - wasLung) > 0.5) blend(acc, light(vec3(0.93, 0.62, 0.66), nMask(t, 1, rd), rd), MODE == 3 ? 0.07 : 0.13);
    wasLung = lung;
#if MODE == 2
    if (v > uThresh && M(t, 3) > 0.5) blend(acc, light(vec3(0.95, 0.56, 0.42), nVol(t, rd), rd), 1.0 - pow(0.45, uStep / uUnit));
#endif
#endif
    tt += uStep;
  }
  return acc.rgb + (1.0 - acc.a) * back;
#endif
}

void main(){
  vec2 s = (vUv * 2.0 - 1.0) * uTan;
  vec3 rd = normalize(uF + uR * s.x * uAspect + uU * s.y);
  vec3 bmin = -uHalf, bmax = uHalf;
  bmax.z -= 2.0 * uHalf.z * uCutF; bmax.y -= 2.0 * uHalf.y * uCutT;
  vec3 a = (bmin - uEye) / rd, b = (bmax - uEye) / rd, lo = min(a, b), hi = max(a, b);
  float t0 = max(max(lo.x, lo.y), max(lo.z, 0.0)), t1 = min(min(hi.x, hi.y), hi.z);
  vec3 back = vec3(0.004, 0.005, 0.012);
  vec3 colour = back;
  if (t1 > t0) {
    bool face = false;
#if MODE != 6
    /* a cut face shows the scan itself */
    vec3 p = uEye + rd * t0;
    if ((uCutF > 0.001 && bmax.z - p.z < 0.002) || (uCutT > 0.001 && bmax.y - p.y < 0.002)) {
      vec3 t = tc(p); float v = V(t);
      if (M(t, 0) > 0.5 && v > uAir) { colour = vec3(grey(v)); face = true; }
    }
#endif
    if (!face) colour = trace(rd, t0, t1, back);
  }
  o = vec4(colour, 1.0);
}`;

  function makeRenderer(canvas) {
    const gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) return null;
    const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const NAMES = ['uVol', 'uMask', 'uEye', 'uF', 'uR', 'uU', 'uHalf', 'uVox', 'uTexel', 'uTan', 'uAspect', 'uStep', 'uThresh', 'uLevel', 'uWidth', 'uCutF', 'uCutT', 'uUnit', 'uAir'];
    const vs = shader(gl.VERTEX_SHADER, VS), made = new Map();
    function program(mode) {
      if (made.has(mode)) return made.get(mode);
      const prog = gl.createProgram();
      gl.attachShader(prog, vs); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS(mode))); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      const at = {};
      NAMES.forEach(n => { at[n] = gl.getUniformLocation(prog, n); });
      gl.uniform1i(at.uVol, 0); gl.uniform1i(at.uMask, 1);
      made.set(mode, { prog, at });
      return made.get(mode);
    }
    if (!program(1)) return null;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    let textures = [];
    const texture = (unit, format, nx, ny, nz) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_3D, t);
      gl.texStorage3D(gl.TEXTURE_3D, 1, format, nx, ny, nz);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R].forEach(k => gl.texParameteri(gl.TEXTURE_3D, k, gl.CLAMP_TO_EDGE));
      textures.push(t);
      return t;
    };
    return {
      max: gl.getParameter(gl.MAX_3D_TEXTURE_SIZE),
      load(vol, mask) {
        textures.forEach(t => gl.deleteTexture(t)); textures = [];
        const { nx, ny, nz, data } = vol, plane = nx * ny, slice = new Float32Array(plane);
        texture(0, gl.R16F, nx, ny, nz);
        for (let k = 0; k < nz; k++) { slice.set(data.subarray(k * plane, (k + 1) * plane)); gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, k, nx, ny, 1, gl.RED, gl.FLOAT, slice); }
        texture(1, gl.RGBA8, nx, ny, nz);
        gl.texSubImage3D(gl.TEXTURE_3D, 0, 0, 0, 0, nx, ny, nz, gl.RGBA, gl.UNSIGNED_BYTE, mask);
        return gl.getError() === gl.NO_ERROR;
      },
      draw(mode, u) {
        const made_ = program(mode);
        if (!made_) return;
        const { prog, at } = made_;
        gl.useProgram(prog);
        gl.viewport(0, 0, canvas.width, canvas.height);
        Object.keys(u).forEach(n => { if (Array.isArray(u[n])) gl.uniform3fv(at[n], u[n]); else gl.uniform1f(at[n], u[n]); });
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      free() { textures.forEach(t => gl.deleteTexture(t)); const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); }
    };
  }

  /* ways of showing: [shader mode, word, threshold, lowest, highest] */
  const CT_MODES = [[1, 'bone', 180, 60, 700], [0, 'skin', -300, -700, 300], [2, 'lungs', -600, -850, -100], [3, 'airway', 0, 0, 0], [4, 'mip', 0, 0, 0]];
  const US_MODES = [[5, 'glass', 45, 5, 200], [0, 'surface', 90, 10, 240], [4, 'mip', 0, 0, 0]];
  const FLAT_MODES = [[6, 'relief', 128, 128, 128]];
  const WINDOWS = [['wLung', -600, 1500], ['wSoft', 40, 400], ['wBone', 400, 1800]];

  /* ---------------- the page ---------------- */
  views.scan3d = main => {
    let renderer = null, vol = null, masks = null, raw = null, dead = false, raf = 0, busy = false;
    const S = { mode: 0, thresh: {}, yaw: 0.35, pitch: 0.12, zoom: 1, cutF: 0, cutT: 0, stretch: 1, auto: false, window: 0, cross: [0.5, 0.5, 0.5], soft: false, dirty: true, quick: false };

    const canvas = h('canvas', { class: 's3-canvas', width: 720, height: 720, 'aria-label': x('title') });
    const status = h('p', { class: 'am-route', role: 'status' }), note = h('p', { class: 'am-tip' }), facts = h('p', { class: 'am-here' });
    const hint = h('p', { class: 's3-hint' }, x('hint'));
    const stage = h('div', { class: 's3-stage' }, canvas, hint);
    const btn = (label, onclick, cls) => h('button', { type: 'button', class: 'am-btn' + (cls ? ' ' + cls : ''), onclick }, label);

    /* ----- choosing files ----- */
    const picker = (label, attrs, use) => {
      const input = h('input', Object.assign({ type: 'file', class: 's3-file', onchange: e => { const files = [...e.target.files]; e.target.value = ''; if (files.length) use(files); } }, attrs));
      return [input, btn(label, () => input.click(), 'go')];
    };
    const kindBar = h('div', { class: 'am-row', hidden: true }), modeBar = h('div', { class: 'am-row' });
    const pickers = [
      picker(x('ctFiles'), { multiple: true }, f => open(() => loadCT(f, limits(), say))),
      picker(x('ctFolder'), { multiple: true, webkitdirectory: true }, f => open(() => loadCT(f, limits(), say))),
      picker(x('ctPics'), { multiple: true, accept: 'image/*,video/*' }, f => openPictures(f)),
      picker(x('xray'), { accept: 'image/*,.dcm' }, f => openFlat(f[0], 'xray')),
      picker(x('us'), { accept: 'image/*,video/*,.dcm' }, f => openUltrasound(f[0]))
    ];
    const limits = () => ({ xy: Math.min(256, renderer.max), z: Math.min(320, renderer.max) });
    const say = text => { if (!dead) status.textContent = text; };

    function openPictures(files) { raw = files; open(() => loadPictures(files, limits(), S.soft, say)); }
    function openFlat(file, kind) {
      open(async () => reliefVolume(isImage(file) ? await imageGrey(file, limits().xy) : (await dicomPictures(file, 1, limits().xy))[0], kind));
    }
    function openUltrasound(file) {
      open(async () => {
        if (isVideo(file)) return sweepVolume(await videoFrames(file, 200, 256, say));
        if (isImage(file)) return reliefVolume(await imageGrey(file, 256), 'still');
        const frames = await dicomPictures(file, 200, 256);
        return frames.length > 7 ? sweepVolume(frames) : reliefVolume(frames[0], 'still');
      });
    }

    async function open(make) {
      if (busy || !renderer) return;
      busy = true; root.classList.add('busy'); say(x('reading') + '…');
      try {
        await pause();
        const next = await make();
        if (dead) return;
        say(x('shaping'));
        await new Promise(r => setTimeout(r, 30));
        let found = null;
        const hu = next.kind === 'ct' || next.kind === 'demo' || (next.kind === 'pics' && next.data.some(v => v < -500));
        if (hu) found = analyse(next);
        else { const all = new Uint8Array(next.data.length * 4); for (let i = 0; i < next.data.length; i++) all[i * 4] = 255; found = { mask: all, airway: 0 }; }
        next.hu = hu;
        if (!renderer.load(next, found.mask)) throw new Problem('eBig');
        vol = next; masks = found;
        ready();
        say('');
      } catch (err) {
        console.error(err);
        say(x(err instanceof Problem ? err.key : err instanceof RangeError ? 'eBig' : 'eNone'));
      } finally { busy = false; root.classList.remove('busy'); }
    }

    /* ----- controls ----- */
    const modesFor = () => (vol.kind === 'xray' || vol.kind === 'still' ? FLAT_MODES : vol.hu ? CT_MODES : US_MODES);
    const current = () => modesFor()[S.mode];
    const slider = (label, min, max, step, value, oninput) => {
      const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label, oninput: e => oninput(+e.target.value) });
      return { input, row: h('label', { class: 'am-slide' }, h('span', {}, label), input) };
    };
    const thresh = slider(x('level'), 0, 1, 1, 0, v => { S.thresh[S.mode] = v; redraw(true); });
    const cutF = slider(x('cutF'), 0, 0.95, 0.005, 0, v => { S.cutF = v; redraw(true); });
    const cutT = slider(x('cutT'), 0, 0.95, 0.005, 0, v => { S.cutT = v; redraw(true); });
    const stretch = slider(x('stretch'), 0.3, 3, 0.05, 1, v => { S.stretch = v; redraw(true); });
    const turn = btn(x('turn'), () => { S.auto = !S.auto; turn.classList.toggle('on', S.auto); });
    const look = (yaw, pitch) => () => { S.auto = false; turn.classList.remove('on'); S.yaw = yaw; S.pitch = pitch; redraw(); };
    const flip = btn(x('flip'), () => {
      const { nx, ny, nz, data } = vol, plane = nx * ny;
      for (let k = 0; k < nz >> 1; k++) {
        const top = data.slice(k * plane, (k + 1) * plane);
        data.copyWithin(k * plane, (nz - 1 - k) * plane, (nz - k) * plane);
        data.set(top, (nz - 1 - k) * plane);
      }
      const done = vol;
      open(async () => done);
    });
    const save = btn(x('save'), () => {
      if (!vol) return;
      draw();
      canvas.toBlob(blob => {
        const a = h('a', { href: URL.createObjectURL(blob), download: 'scan-3d.png' });
        document.body.append(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      });
    });
    const viewBar = h('div', { class: 'am-row' }, btn(x('front'), look(0, 0)), btn(x('back'), look(Math.PI, 0)), btn(x('side'), look(-Math.PI / 2, 0)), btn(x('top'), look(0, 1.5)), turn,
      btn('+', () => { S.zoom = clamp(S.zoom * 1.25, 0.5, 6); redraw(); }), btn('−', () => { S.zoom = clamp(S.zoom / 1.25, 0.5, 6); redraw(); }), flip, save);

    const picButtons = [['lungWin', false], ['softWin', true]].map(([word, soft]) => btn(x(word), () => {
      S.soft = soft;
      picButtons.forEach((b, i) => b.classList.toggle('on', (i === 1) === S.soft));
      if (vol && vol.kind === 'pics' && raw) openPictures(raw);
    }));
    picButtons[0].classList.add('on');
    kindBar.append(h('span', { class: 'am-label' }, x('picKind') + ':'), ...picButtons);

    function setMode(i) {
      S.mode = i;
      const [, , start, min, max] = current();
      [...modeBar.children].forEach((b, n) => b.classList.toggle('on', n === i));
      thresh.row.hidden = min === max;
      if (min !== max) { Object.assign(thresh.input, { min, max }); thresh.input.value = S.thresh[i] === undefined ? start : S.thresh[i]; }
      redraw();
    }

    /* ----- flat slices beside the 3D picture ----- */
    const windowBar = h('div', { class: 'am-row' }, WINDOWS.map(([word], i) => btn(x(word), () => { S.window = i; drawSlices(); redraw(); [...windowBar.children].forEach((b, n) => b.classList.toggle('on', n === i)); })));
    windowBar.firstChild.classList.add('on');
    const greyWindow = () => (vol.hu ? WINDOWS[S.window].slice(1) : [127.5, 255]);
    const planes = [['axial', 2, 0, 1], ['coronal', 1, 0, 2], ['sagittal', 0, 1, 2]].map(([name, fixed, across, down]) => {
      const c = h('canvas', { width: 10, height: 10, 'aria-label': x(name) }), range = h('input', { type: 'range', min: 0, max: 1, step: 0.002, value: 0.5, 'aria-label': x(name), oninput: e => { S.cross[fixed] = +e.target.value; drawSlices(); } });
      const el = h('section', { class: 'am-panel s3-slice' }, h('div', { class: 'am-head' }, x(name)), c, range);
      function paint() {
        const dims = [vol.nx, vol.ny, vol.nz], sp = [vol.sp[0], vol.sp[1], vol.sp[2] * (vol.hu && vol.kind !== 'pics' ? 1 : S.stretch)];
        const w = dims[across], tall = dims[down];
        if (c.width !== w || c.height !== tall) { c.width = w; c.height = tall; }
        c.style.aspectRatio = (w * sp[across]) + ' / ' + (tall * sp[down]);
        const g = c.getContext('2d'), img = g.createImageData(w, tall), at = [0, 0, 0], [level, width] = greyWindow();
        at[fixed] = Math.round(S.cross[fixed] * (dims[fixed] - 1));
        for (let v = 0; v < tall; v++) {
          at[down] = down === 2 ? tall - 1 - v : v;
          for (let u = 0; u < w; u++) {
            at[across] = u;
            const value = clamp((vol.data[(at[2] * vol.ny + at[1]) * vol.nx + at[0]] - (level - width / 2)) / width * 255, 0, 255), p = (v * w + u) * 4;
            img.data[p] = img.data[p + 1] = img.data[p + 2] = value; img.data[p + 3] = 255;
          }
        }
        g.putImageData(img, 0, 0);
      }
      c.onwheel = e => { if (!vol) return; e.preventDefault(); const n = [vol.nx, vol.ny, vol.nz][fixed]; S.cross[fixed] = clamp(S.cross[fixed] - Math.sign(e.deltaY) / Math.max(1, n - 1), 0, 1); range.value = S.cross[fixed]; drawSlices(); };
      return { el, paint };
    });
    const sliceRow = h('div', { class: 'am-cts', hidden: true }, planes.map(p => p.el));
    function drawSlices() { if (vol && !sliceRow.hidden) planes.forEach(p => p.paint()); }

    function ready() {
      const flat = vol.kind === 'xray' || vol.kind === 'still';
      hint.hidden = true;
      S.cutF = S.cutT = 0; S.stretch = 1; S.thresh = {}; S.zoom = 1; S.auto = false; turn.classList.remove('on');
      cutF.input.value = 0; cutT.input.value = 0; stretch.input.value = 1;
      S.yaw = flat ? 0.45 : vol.kind === 'us' ? 0.7 : 0.35; S.pitch = vol.kind === 'us' ? 0.35 : 0.12;
      modeBar.textContent = '';
      modeBar.append(...modesFor().map(([, word], i) => btn(x(word), () => setMode(i))));
      controls.hidden = false;
      stretch.row.hidden = vol.kind !== 'pics' && vol.kind !== 'us';
      cutF.row.hidden = cutT.row.hidden = flat;
      flip.hidden = vol.kind !== 'pics' && vol.kind !== 'ct';
      kindBar.hidden = vol.kind !== 'pics';
      sliceRow.hidden = flat;
      windowBar.hidden = flat || !vol.hu;
      note.textContent = x({ ct: 'isCT', demo: 'isDemo', pics: 'isPics', us: 'isSweep', xray: 'isXray', still: 'isStill' }[vol.kind]) + (vol.hu && !masks.airway ? ' ' + x('noAir') : '');
      const mm = v => (Math.round(v * 100) / 100);
      facts.textContent = vol.kind === 'ct' ? vol.nx + ' × ' + vol.ny + ' · ' + vol.nz + ' ' + x('slices') + ' · ' + mm(vol.sp[0]) + ' × ' + mm(vol.sp[1]) + ' × ' + mm(vol.sp[2]) + ' mm' : vol.kind === 'pics' || vol.kind === 'us' ? vol.nz + ' × ' + vol.nx + ' · ' + (vol.kind === 'us' ? vol.ny : vol.nz) + ' ' + x('slices') : '';
      setMode(0);
      drawSlices();
      window.Scan3D.info = { kind: vol.kind, dims: [vol.nx, vol.ny, vol.nz], spacing: vol.sp.slice(), airwayML: masks.airway };
    }

    /* ----- drawing ----- */
    function redraw(quick) { S.dirty = true; S.quick = !!quick; }
    let sharpen = 0;
    function draw() {
      const box = canvas.getBoundingClientRect(), side = Math.round(clamp(box.width * Math.min(1.5, window.devicePixelRatio || 1), 240, 760) * (S.quick ? 0.55 : 1));
      const tall = Math.round(side * (box.height / Math.max(1, box.width)) || side);
      if (canvas.width !== side || canvas.height !== tall) { canvas.width = side; canvas.height = tall; }
      const stretched = vol.kind === 'pics' || vol.kind === 'us' ? S.stretch : 1;
      /* the block on screen: x across, y up (head), z toward the front */
      const sizes = vol.kind === 'us' ? [vol.nx * vol.sp[0], vol.nz * vol.sp[2], vol.ny * vol.sp[1] * stretched] : [vol.nx * vol.sp[0], vol.nz * vol.sp[2] * stretched, vol.ny * vol.sp[1]];
      const k = 2 / Math.max(...sizes), half = sizes.map(v => v * k / 2), vox = [sizes[0] * k / vol.nx, sizes[1] * k / vol.nz, sizes[2] * k / vol.ny];
      const radius = Math.hypot(half[0], half[1]), tan = 0.27, dist = Math.max(radius * 0.86, 1) / tan / S.zoom;
      const cp = Math.cos(S.pitch), eye = [dist * Math.sin(S.yaw) * cp, dist * Math.sin(S.pitch), dist * Math.cos(S.yaw) * cp];
      const f = eye.map(v => -v / dist), r = [Math.cos(S.yaw), 0, -Math.sin(S.yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      const unit = Math.min(...vox), [mode, , start] = current(), [level, width] = greyWindow();
      const step = Math.max(unit * (S.quick ? 1.6 : 0.6), 2 * Math.hypot(...half) / 1090);
      renderer.draw(mode, { uEye: eye, uF: f, uR: r, uU: u, uHalf: half, uVox: vox, uTexel: [1 / vol.nx, 1 / vol.ny, 1 / vol.nz], uTan: tan, uAspect: side / tall, uStep: step,
        uThresh: S.thresh[S.mode] === undefined ? start : S.thresh[S.mode], uLevel: mode === 4 && vol.hu ? 150 : level, uWidth: mode === 4 && vol.hu ? 900 : width,
        uCutF: S.cutF, uCutT: S.cutT, uUnit: Math.max(...vox), uAir: vol.hu ? -940 : 6 });
    }
    let last = 0;
    function frame(now) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      if (!vol || busy) return;
      if (S.auto) { S.yaw += dt * 0.6; redraw(true); }
      if (S.dirty) {
        S.dirty = false;
        draw();
        clearTimeout(sharpen);
        if (S.quick && !S.auto) sharpen = setTimeout(() => redraw(false), 220);
      }
    }

    /* turning and zooming with the mouse or fingers */
    const fingers = new Map();
    let pinch = 0;
    canvas.onpointerdown = e => { fingers.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; S.auto = false; turn.classList.remove('on'); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ } };
    canvas.onpointermove = e => {
      const was = fingers.get(e.pointerId);
      if (!was) return;
      fingers.set(e.pointerId, [e.clientX, e.clientY]);
      if (fingers.size === 2) {
        const [a, b] = [...fingers.values()], gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) S.zoom = clamp(S.zoom * gap / pinch, 0.5, 6);
        pinch = gap;
      } else { S.yaw -= (e.clientX - was[0]) * 0.008; S.pitch = clamp(S.pitch + (e.clientY - was[1]) * 0.008, -1.5, 1.5); }
      redraw(true);
    };
    canvas.onpointerup = canvas.onpointercancel = e => { fingers.delete(e.pointerId); pinch = 0; };
    canvas.onwheel = e => { if (!vol) return; e.preventDefault(); S.zoom = clamp(S.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.5, 6); redraw(true); };

    /* ----- layout ----- */
    const controls = h('div', { class: 's3-controls', hidden: true }, modeBar, thresh.row, cutF.row, cutT.row, stretch.row, windowBar, viewBar);
    const root = h('div', { class: 'am s3', 'data-notr': '' },
      h('div', { class: 'am-row' }, h('h2', { class: 's3-title' }, x('title')), h('span', { class: 'am-tag' }, x('tag'))),
      h('p', { class: 'am-help' }, x('privacy')),
      h('div', { class: 'am-row' }, pickers, btn(x('demo'), () => open(async () => demoVolume()))),
      kindBar, status,
      h('div', { class: 's3-grid' }, h('section', { class: 'am-panel' }, stage), h('section', { class: 'am-panel s3-side' }, controls, note, facts)),
      sliceRow);
    main.append(root);

    /* files can also be dropped on the page */
    root.ondragover = e => e.preventDefault();
    root.ondrop = e => {
      e.preventDefault();
      const files = [...e.dataTransfer.files];
      if (!files.length) return;
      if (files.length === 1 && isVideo(files[0])) openUltrasound(files[0]);
      else if (files.length === 1 && isImage(files[0])) openFlat(files[0], 'xray');
      else if (files.every(isImage)) openPictures(files);
      else open(() => loadCT(files, limits(), say));
    };

    renderer = makeRenderer(canvas);
    if (!renderer) say(x('eGL'));
    window.Scan3D = { state: S, info: null, volume: () => vol, loadCT: f => open(() => loadCT(f, limits(), say)), pictures: openPictures, flat: openFlat, ultrasound: openUltrasound };
    raf = requestAnimationFrame(frame);
    const onResize = () => redraw();
    window.addEventListener('resize', onResize);

    return () => { dead = true; cancelAnimationFrame(raf); clearTimeout(sharpen); window.removeEventListener('resize', onResize); if (renderer) renderer.free(); vol = null; masks = null; raw = null; };
  };
})();
