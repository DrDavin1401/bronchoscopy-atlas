/* "Do a case": a guided bronchoscopy from the checks before the procedure to a score, with the whole toolbox.
   A teaching simulation only: the oxygen and heart numbers, bleeding and tool effects are part of the exercise,
   not a model of real physiology. No drug doses or device settings are given: the local protocol decides real practice. */
(function () {
  const { h, s, store, t, sound, short, pick } = UI;
  const { pointOn, upOn } = Airway;
  const { add, sub, mul, dot, cross, len, norm, clamp } = Airway.V;

  const RIGHT = ['rb1', 'rb2', 'rb3', 'rb4', 'rb5', 'rb6', 'rb7', 'rb8', 'rb9', 'rb10'];
  const LEFT = ['lb12', 'lb3', 'lb4', 'lb5', 'lb6', 'lb7', 'lb8', 'lb9', 'lb10'];
  const UPPER = ['larynx', 'pharynx', 'mouth', 'nose', 'naso'];
  const CORDS_Y = 11.9; /* height of the vocal cords in the model */
  const MAX_SPRAYS = 6;
  const COL = {
    plug: { rad: [0.3, 0.3, 0.36], color: [0.94, 0.9, 0.7], rough: 0.12 },
    lesion: { rad: [0.24, 0.24, 0.24], color: [0.86, 0.42, 0.48], rough: 0.5 },
    fb: { rad: [0.17, 0.17, 0.21], color: [0.78, 0.6, 0.32], rough: 0.3 },
    tumour: { rad: 0.36, color: [0.9, 0.62, 0.6], rough: 0.6 },
    node: { rad: [0.3, 0.3, 0.3], color: [0.9, 0.55, 0.5], rough: 0.35 },
    stent: { rad: [0.075, 0.075, 0.075], color: [0.75, 0.8, 0.85], rough: 0.05 }
  };

  const CHECKS = [
    'The reason for the test is clear and consent is signed.',
    'Bleeding risk is checked (blood tests, blood thinners).',
    'The patient has fasted and has an IV line.',
    'Oxygen and the monitor are on (oxygen level, heart rate, blood pressure).',
    'Sedation and numbing spray (lidocaine) are ready.',
    'The bronchoscope is checked (light, picture, tip bends).',
    'The bite block, gloves, mask and gown are ready.',
    'Suction works and the sample pots are labelled.',
    'Rescue equipment and a trained assistant are ready.'
  ];

  /* the tray: quick buttons first, then the tools picked from the list */
  const CORE = [
    ['Lidocaine spray', 'Numbs the cords and the carina so the patient coughs less.', 'spray'],
    ['Suction', 'Clears mucus, blood and plugs.', 'suction'],
    ['Boost oxygen', 'Raises the oxygen the patient breathes. Use it when the oxygen level falls. Switch it off before a heat tool.', 'oxygen']
  ];
  const TOOLS = [
    { id: 'forceps', label: 'Biopsy forceps (cup)', hint: 'Two small cups close on a lesion you can see and bite off a piece of tissue. The usual biopsy tool.' },
    { id: 'alligatorbx', label: 'Biopsy forceps (alligator jaws)', hint: 'Toothed jaws that grip tough or slippery tissue and tear off a piece. Use it on a lesion you can see.' },
    { id: 'brush', label: 'Cytology brush', hint: 'Brushes cells from the surface of a lesion. It causes little bleeding.' },
    { id: 'needle', label: 'TBNA needle', hint: 'A needle passed through the airway wall to sample a lymph node or a mass beside the airway.' },
    { id: 'cryo', label: 'Cryoprobe', hint: 'A freezing probe. Tissue sticks to the tip and is pulled out. It can take samples, shrink a tumour, or pull out a plug or an object.' },
    { id: 'bal', label: 'Wash (BAL)', hint: 'Saline is washed into a small airway and sucked back, to sample the lung beyond the scope.' },
    { id: 'fballigator', label: 'Foreign body forceps: alligator', hint: 'Flat toothed jaws. Good for hard or sharp pieces such as bone or a tooth. They crush soft objects.' },
    { id: 'fbrat', label: 'Foreign body forceps: rat-tooth', hint: 'Jaws with sharp teeth that bite into a hard object and hold it. They crush soft food.' },
    { id: 'fbtripod', label: 'Foreign body forceps: tripod (3 prongs)', hint: 'Three prongs that close round a smooth round object, such as a bead. Hard flat pieces slip out of them.' },
    { id: 'fbbasket', label: 'Basket', hint: 'A wire basket that opens beyond the object and closes round it. It holds round or irregular objects without crushing them.' },
    { id: 'fbballoon', label: 'Balloon catheter (Fogarty)', hint: 'Passed beyond the object, inflated, then pulled back with the object in front of it. Good for smooth or soft objects. A sharp edge can burst it.' },
    { id: 'apc', label: 'Heat probe (APC or laser)', hint: 'Burns tumour tissue and seals bleeding points. Lower the oxygen first, because heat and oxygen can start a fire.' },
    { id: 'balloon', label: 'Dilation balloon', hint: 'Inflated inside a narrow airway to widen it.' },
    { id: 'stent', label: 'Airway stent', hint: 'A tube placed to keep a narrowed airway open.' },
    { id: 'saline', label: 'Cold saline', hint: 'Cold saline squirted onto a bleeding area helps it slow down.' },
    { id: 'adrenaline', label: 'Diluted adrenaline', hint: 'Diluted adrenaline dropped onto a bleeding area helps it stop. Your protocol names the dilution.' },
    { id: 'blocker', label: 'Balloon blocker', hint: 'A balloon inflated in the bleeding airway to seal it off and protect the rest of the lung.' }
  ];

  /* small drawings of the tools (my own simple drawings, not photographs): a pale shaft on the left, the working end on the right */
  const P = (d, cls) => s('path', { d, class: cls || 'st' });
  const L = (x1, y1, x2, y2, cls) => s('line', { x1, y1, x2, y2, class: cls || 'st' });
  const O = (cx, cy, r, cls) => s('circle', { cx, cy, r, class: cls || 'st' });
  const R = (x, y, w, hh, rx, cls) => s('rect', { x, y, width: w, height: hh, rx, class: cls || 'st' });
  const G = (tf, ...k) => s('g', { transform: tf }, k);
  const shaft = x2 => L(0, 16, x2, 16, 'sh');
  /* two jaws that open round a hinge: the shape is drawn for the upper jaw and mirrored for the lower one */
  const jaws = (shape, ang, hx) => [G('translate(' + hx + ' 16) rotate(' + (-ang) + ')', P(shape, 'st tl')), G('translate(' + hx + ' 16) scale(1 -1) rotate(' + (-ang) + ')', P(shape, 'st tl'))];
  const CUP = 'M0 0 L5 -1 C8 -8 20 -9 25 -2 L25 0 L19 0 C17 -4 11 -4 9 0 Z';
  const TEETH = 'M0 -2 L24 -6 L24 -2 L21 1 L18 -1 L15 1 L12 -1 L9 1 L6 -1 L3 1 L0 0 Z';
  const BIGTEETH = 'M0 -3 L22 -5 L26 -1 L20 -1 L17 2 L13 -1 L9 2 L5 -1 L0 0 Z';
  const RAT = 'M0 -2 L21 -4 L27 3 L20 -0.5 L0 0 Z';
  const syringe = (fill, extra) => [L(46, 9, 46, 23), L(46, 16, 58, 16), R(58, 10, 28, 12, 2, 'st ' + fill), L(64, 10, 64, 22, 'wr'), L(86, 16, 94, 16), extra];
  const ICONS = {
    spray: () => [shaft(62), P('M62 13 L70 13 L70 19 L62 19'), O(78, 16, 1.6, 'st tl'), O(84, 11, 1.6, 'st tl'), O(84, 21, 1.6, 'st tl'), O(90, 7, 1.6, 'st tl'), O(90, 16, 1.6, 'st tl'), O(90, 25, 1.6, 'st tl')],
    suction: () => [shaft(60), P('M60 13 L68 9 M60 19 L68 23'), P('M92 10 L86 16 L92 22', 'wr'), P('M82 10 L76 16 L82 22', 'wr')],
    oxygen: () => [R(46, 7, 24, 22, 6, 'st tl'), R(54, 2, 8, 5, 1, 'st'), P('M70 12 Q82 12 86 6', 'sh'), s('text', { x: 58, y: 22, 'text-anchor': 'middle', class: 'tx' }, 'O₂')],
    forceps: () => [shaft(60), jaws(CUP, 20, 62)],
    alligatorbx: () => [shaft(60), jaws(TEETH, 18, 62)],
    brush: () => { const k = [shaft(60), L(60, 16, 70, 16)]; for (let x = 71; x <= 92; x += 2.2) k.push(L(x, 10, x + 1.5, 22, 'wr')); k.push(R(70, 13, 24, 6, 3, 'st tl')); return k; },
    needle: () => [shaft(66), R(64, 12, 8, 8, 2, 'st tl'), L(72, 16, 90, 16), P('M86 14.6 L96 16 L86 16 Z', 'st or')],
    cryo: () => [shaft(60), L(60, 16, 82, 16), O(88, 16, 6, 'st tl'), L(88, 7, 88, 3, 'wr'), L(95, 10, 98, 7, 'wr'), L(95, 22, 98, 25, 'wr'), L(88, 25, 88, 29, 'wr')],
    bal: () => [shaft(64), P('M64 12 L70 12 L70 20 L64 20'), O(78, 16, 2.2, 'st tl'), O(84, 10, 2.6, 'st tl'), O(84, 22, 2, 'st tl'), O(91, 16, 2.8, 'st tl'), O(93, 25, 1.8, 'st tl')],
    fballigator: () => [shaft(60), jaws(BIGTEETH, 24, 62)],
    fbrat: () => [shaft(60), jaws(RAT, 24, 62)],
    fbtripod: () => [shaft(60), P('M60 16 Q72 9 84 6 Q89 5.5 91 10'), P('M60 16 Q72 23 84 26 Q89 26.5 91 22'), L(60, 16, 90, 16)],
    fbbasket: () => [shaft(60), P('M60 16 C70 0 88 0 96 16'), P('M60 16 C70 32 88 32 96 16'), P('M60 16 C69 8 87 8 96 16', 'wr'), P('M60 16 C69 24 87 24 96 16', 'wr'), O(84, 16, 3.5, 'st or')],
    fbballoon: () => [shaft(68), O(60, 16, 3, 'st or'), P('M68 16 C68 4 94 4 94 16 C94 28 68 28 68 16 Z', 'st tl'), L(68, 16, 94, 16, 'wr')],
    apc: () => [shaft(78), O(86, 16, 3.2, 'st or'), L(86, 9, 86, 5, 'hot'), L(92, 11, 95, 8, 'hot'), L(94, 16, 98, 16, 'hot'), L(92, 21, 95, 24, 'hot'), L(86, 23, 86, 27, 'hot'), L(80, 11, 77, 8, 'hot')],
    balloon: () => [shaft(60), R(60, 9, 36, 14, 7, 'st tl'), L(70, 9, 70, 23, 'wr'), L(86, 9, 86, 23, 'wr')],
    stent: () => { const k = [R(48, 6, 48, 20, 5, 'st')]; for (let x = 48; x < 96; x += 12) k.push(L(x, 6, x + 12, 26, 'wr'), L(x + 12, 6, x, 26, 'wr')); return k; },
    saline: () => syringe('tl', [L(92, 3, 92, 11, 'wr'), L(88, 5, 96, 9, 'wr'), L(88, 9, 96, 5, 'wr')]),
    adrenaline: () => syringe('or', P('M96 20 Q93 25 96 28 Q99 25 96 20 Z', 'st or')),
    blocker: () => [shaft(70), L(46, 5, 98, 5), L(46, 27, 98, 27), O(78, 16, 11, 'st tl')]
  };
  const icon = id => ICONS[id] ? s('svg', { viewBox: '44 3 56 26', class: 'tool-ico', 'aria-hidden': 'true' }, ICONS[id]()) : null;

  /* inhaled objects: the shape and hardness of each one decide which tool holds it (a teaching simplification;
     in real life the choice also depends on where it sits, and a rigid scope is often used for big or sharp objects) */
  const FB_GOOD = {
    fballigator: 'The alligator jaws bite and hold the object. It comes out with the scope. Withdraw and finish.',
    fbrat: 'The rat-tooth jaws grip the object. It comes out with the scope. Withdraw and finish.',
    fbtripod: 'The three prongs close round the object. It comes out with the scope. Withdraw and finish.',
    fbbasket: 'The basket closes round the object and holds it. It comes out with the scope. Withdraw and finish.',
    fbballoon: 'The balloon is passed beyond the object, inflated and pulled back with it. Withdraw and finish.'
  };
  const FB_OBJECTS = [
    {
      name: 'peanut', cryo: true, story: 'An adult patient choked on a piece of peanut a day ago. Since then they have had a cough and wheeze on one side.',
      works: ['fbbasket', 'fbtripod', 'fbballoon'],
      fail: { fbrat: 'The sharp teeth crush the soft peanut into crumbs. Pieces fall deeper. Use a gentler tool.', fballigator: 'The jaws crumble the soft peanut. Use a tool that holds without crushing.' }
    },
    {
      name: 'bone', cryo: false, story: 'An adult patient choked on a small piece of chicken bone a day ago. Since then they have had a cough and wheeze on one side.',
      works: ['fballigator', 'fbrat', 'fbbasket'],
      fail: { fbtripod: 'The prongs cannot close round an irregular hard piece. It slips out.', fbballoon: 'The sharp edge of the bone can burst the balloon. Use a tool that grips it.' }
    },
    {
      name: 'bead', cryo: false, story: 'An adult patient breathed in a small plastic bead from a broken necklace a day ago. Since then they have had a cough and wheeze on one side.',
      works: ['fbtripod', 'fbbasket', 'fbballoon'],
      fail: { fballigator: 'The jaws slip off the smooth round bead. Use a tool that wraps round it.', fbrat: 'The teeth cannot bite into the smooth plastic. The bead slips away.' }
    },
    {
      name: 'tooth', cryo: false, story: 'An adult patient breathed in a broken piece of tooth during dental work a day ago. Since then they have had a cough and wheeze on one side.',
      works: ['fbrat', 'fballigator', 'fbbasket'],
      fail: { fbtripod: 'The thin prongs slip off the hard tooth. Use a tool that grips it firmly.', fbballoon: 'A hard heavy piece cannot be dragged back by a balloon. Use a tool that grips it.' }
    }
  ];

  /* each case is made fresh, so the place of the plug, lesion or object changes */
  const LOWER = ['rbasal', 'lbasal', 'rll', 'lll'];
  const CASES = [
    () => ({
      id: 'plug', where: pick(LOWER), base: 95, title: 'Mucus plug after surgery',
      story: 'An adult patient has a collapsed lower lobe on the chest X-ray after an operation and cannot clear their secretions.',
      tasks: ['Inspect the whole airway.', 'Find the mucus plug.', 'Clear it with suction.']
    }),
    () => {
      const right = Math.random() < 0.5;
      return {
        id: 'lesion', side: right ? 'right' : 'left', where: right ? 'rul' : 'lul', base: 97, title: 'Coughing blood: a lesion on the CT',
        story: right ? 'An adult patient has been coughing up blood. The CT shows a lesion in the right upper lobe.' : 'An adult patient has been coughing up blood. The CT shows a lesion in the left upper lobe.',
        tasks: ['Inspect the other side first.', 'Find the lesion.', 'Take two samples (forceps, brush or cryoprobe).', 'Control any bleeding.']
      };
    },
    () => ({
      id: 'bal', where: 'rml', base: 96, title: 'Fever and a shadow in the right middle lobe',
      story: 'An adult patient has a fever and a new shadow in the right middle lobe on the chest X-ray. The team wants a sample from that lobe.',
      tasks: ['Inspect the whole airway.', 'Wedge the scope in a middle lobe segment.', 'Take a bronchoalveolar lavage (BAL).']
    }),
    () => {
      const object = pick(FB_OBJECTS);
      return {
        id: 'fb', where: pick(LOWER), base: 96, object, title: 'Choking, then a cough that will not stop',
        story: object.story,
        tasks: ['Inspect the airway.', 'Find the object.', 'Remove it with the tool that suits its shape (forceps, basket, balloon or cryoprobe).']
      };
    },
    () => {
      const right = Math.random() < 0.5;
      return {
        id: 'narrow', side: right ? 'right' : 'left', where: right ? 'rmb' : 'lmb', base: 94, title: 'A tumour narrowing the main bronchus',
        story: right ? 'An adult patient with a lung tumour is short of breath. The CT shows a tumour narrowing the right main bronchus.' : 'An adult patient with a lung tumour is short of breath. The CT shows a tumour narrowing the left main bronchus.',
        tasks: ['Find the tumour.', 'Open the airway with the heat probe or the cryoprobe.', 'Widen it with the balloon.', 'Place a stent.']
      };
    },
    () => ({
      id: 'node', where: 'trachea', base: 97, title: 'An enlarged lymph node beside the airway',
      story: 'An adult patient has an enlarged lymph node near the carina on the CT. The team needs a sample.',
      tasks: ['Find the bulge in the wall near the carina.', 'Aim the needle at it.', 'Take two needle passes.']
    })
  ];
  const sideOf = id => RIGHT.includes(id) ? 'right' : LEFT.includes(id) ? 'left' : '';

  /* a point near the wall of branch b, at distance s along it, k times the radius from the middle, at angle ang round it */
  function wallPoint(b, s, k, ang) {
    const p = pointOn(b, s), tg = norm(sub(pointOn(b, Math.min(b.length, s + 0.1)), pointOn(b, Math.max(0, s - 0.1))));
    const up = upOn(b, s), side = cross(tg, up);
    return add(p, mul(add(mul(up, Math.cos(ang)), mul(side, Math.sin(ang))), b.r[0] * k));
  }

  /* ---------- the score (100 points) ---------- */
  function grade(c, S, withdrew, contacts) {
    const rows = [];
    const row = (label, got, max, tip) => rows.push({ label, got, max, tip: got < max ? tip || '' : '' });
    row('Checks before starting', 10, 10);
    row('Cords numbed before passing', S.passedCords && S.cordsOk ? 8 : 0, 8, 'Spray lidocaine on the cords and wait before you pass them. Without it the patient coughs.');
    row('Carina numbed before passing', S.carinaReached && S.carinaOk ? 7 : 0, 7, 'Spray lidocaine at the carina and wait before you go into a main bronchus.');
    row('Lidocaine kept within limits', S.sprays <= MAX_SPRAYS ? 3 : 0, 3, 'Too much lidocaine can be harmful. Spray only the cords and the carina.');
    row('Airway inspected', Math.round(15 * S.seen.size / 21), 15, 'Look at every segment in the same order each time. The Inspection page has a checklist.');
    if (c.id === 'plug') {
      row('Found the mucus plug', S.found ? 10 : 0, 10, 'Look into each lower lobe. A plug can hide the opening beyond it.');
      row('Cleared it with suction', S.cleared ? 15 : 0, 15, 'Suction when the plug is close and straight ahead.');
    } else if (c.id === 'lesion') {
      row('Looked at the other side first', S.firstSide && S.firstSide !== c.side ? 5 : 0, 5, 'Look at the side without the lesion first, so the scope does not carry blood or secretions across.');
      row('Found the lesion', S.found ? 8 : 0, 8, 'Look into the upper lobe on the side shown by the CT. Rotate and flex to see every wall.');
      row('Took two samples', S.samples >= 2 ? 12 : 0, 12, 'Get close, aim at the lesion and take the samples.');
    } else if (c.id === 'bal') {
      row('Reached the right middle lobe', S.visited.has('rml') ? 10 : 0, 10, 'The middle lobe opens at the front of the bronchus intermedius.');
      row('Took the BAL sample', S.balDone ? 15 : 0, 15, 'Advance into a middle lobe segment until the scope fits snugly, then wash and sample.');
    } else if (c.id === 'fb') {
      row('Found the object', S.found ? 8 : 0, 8, 'Look into each lower lobe. Rotate and flex to see round the corners.');
      row('Removed the object', S.extracted ? 17 : 0, 17, 'Get close, aim straight at the object and use the tool that suits its shape.');
    } else if (c.id === 'narrow') {
      row('Found the tumour', S.found ? 5 : 0, 5, 'The CT shows which main bronchus is narrowed. Look there first.');
      row('Opened the airway', S.debulk >= 3 ? 7 : 0, 7, 'Use the heat probe or the cryoprobe on the tumour, a little at a time.');
      row('Widened it with the balloon', S.dilated ? 6 : 0, 6, 'After opening the airway, place the balloon in the narrow part.');
      row('Placed the stent', S.stent ? 7 : 0, 7, 'Place the stent after the airway is open and widened.');
    } else {
      row('Found the bulge', S.found ? 7 : 0, 7, 'Look at the wall near the carina where the CT shows the lymph node.');
      row('Took two needle passes', S.passes >= 2 ? 18 : 0, 18, 'Get close, aim the needle at the bulge and take the passes.');
    }
    /* safety and technique points only count once the scope has really gone into the airway */
    const entered = S.passedCords || S.visited.has('trachea');
    const NOT_IN = 'Go into the airway and do the case before you finish.';
    const safe = (label, got, max, tip) => row(label, entered ? got : 0, max, entered ? tip : NOT_IN);
    safe('Oxygen level kept safe', S.min >= 92 ? 8 : S.min >= 88 ? 5 : S.min >= 85 ? 2 : 0, 8, 'Watch the monitor. When the oxygen level falls, withdraw a little and boost the oxygen.');
    safe('Gentle technique', contacts <= 2 ? 8 : contacts <= 5 ? 5 : contacts <= 9 ? 2 : 0, 8, 'Keep the tip in the middle of the airway. Do not push into the wall or a carina.');
    safe('Little coughing', S.coughs <= 1 ? 4 : S.coughs <= 3 ? 2 : 0, 4, 'Coughing mostly comes from touching an airway that is not numb.');
    safe('Withdrawn through the cords', withdrew ? 3 : 0, 3, 'Finish by withdrawing slowly and looking again on the way out.');
    safe('Right tool for the job', S.fire ? 0 : S.wrong <= 1 ? 5 : S.wrong <= 3 ? 3 : 0, 5, S.fire ? 'Lower the oxygen before you use a heat tool, because heat and oxygen can start a fire. Your protocol sets the level.' : 'Read what each tool is for in the tray before you start. Use the tool that matches the problem.');
    safe('Bleeding controlled', S.bleed <= 1 ? 4 : 0, 4, 'Stop any bleeding before you withdraw: suction, cold saline, diluted adrenaline, or a balloon blocker for heavy bleeding.');
    const total = rows.reduce((n, r) => n + r.got, 0);
    const band = total >= 85 ? 'Excellent' : total >= 70 ? 'Good' : total >= 50 ? 'Needs practice' : 'Try the guided tour first';
    return { rows, total, band };
  }

  /* ---------- the page ---------- */
  function open(host) {
    let alive = true, sim = null, last = -1, kase = null;
    const stop = () => { if (sim) { sim.close(); sim = null; } };

    function prepare() {
      stop();
      host.textContent = '';
      const make = pick(CASES.filter((c, i) => i !== last));
      kase = make(); last = CASES.indexOf(make);
      const done = new Set();
      const go = h('button', { class: 'btn primary', type: 'button', disabled: true, onclick: begin }, 'Start the procedure');
      host.append(
        h('div', { class: 'card' }, h('span', { class: 'tag draft' }, t('draft')), h('h2', {}, 'Today\'s case'), h('h3', {}, kase.title), h('p', {}, kase.story),
          h('h3', {}, 'Your tasks'), h('ul', {}, kase.tasks.map(x => h('li', {}, x))),
          h('p', { class: 'muted small' }, 'Turn the sound on to hear the patient cough, gag and gasp.')),
        h('div', { class: 'card checklist' }, h('h2', {}, 'Before you start'),
          h('p', { class: 'muted small' }, 'Your local protocol decides the details. Tick each item when it is done.'),
          h('ul', {}, CHECKS.map((text, i) => h('li', {}, h('label', {}, h('input', { type: 'checkbox', onchange: e => { if (e.target.checked) done.add(i); else done.delete(i); go.disabled = done.size < CHECKS.length; } }), h('span', {}, text))))),
          h('div', { class: 'row' }, go)),
        h('div', { class: 'card' }, h('h2', {}, 'Your tray'),
          h('p', { class: 'muted small' }, 'Every tool has one job. Using the wrong tool costs points.'),
          h('ul', { class: 'tool-list' }, [...CORE, ...TOOLS.map(x => [x.label, x.hint, x.id])].map(([label, hint, id]) => h('li', { class: 'tool-row' }, icon(id), h('div', {}, h('b', {}, label), ' ', h('span', {}, hint)))))),
        h('p', { class: 'source' }, t('disclaimer')));
    }

    function begin() {
      host.textContent = '';
      const c = kase;
      sound.patient(Math.random() < 0.5 ? 1 : 1.6); /* a deeper or a higher patient voice for this case */
      const S = {
        t: 0, base: c.base, spo2: c.base, min: c.base, hr: 76, hrBump: 0, oxy: false, suction: 0, bleed: 0, balBusy: 0, balDone: false,
        sprays: 0, numbAt: { cords: Infinity, carina: Infinity }, cordsOk: false, carinaOk: false, passedCords: false, carinaReached: false,
        coughs: 0, seen: new Set(), visited: new Set(), firstSide: '', found: false, cleared: false, samples: 0, passes: 0, extracted: false,
        debulk: 0, dilated: false, stent: false, wrong: 0, fire: 0, site: null, prevY: null, beep: 1, over: false, hint: {}, low: false, tick: 0, tool: ''
      };
      const obj = { o: null, ring: [] };
      const spoText = h('span', {}, 'SpO₂ ' + c.base + '%'), meter = h('i'), hrText = h('span', {}, 'HR 76'), clock = h('span'), contactText = h('span');
      const status = h('p', { class: 'answer' });
      const bleedEl = h('div', { class: 'redout' });
      const mk = (text, fn, cls) => h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, text);
      const bOxy = mk('Boost oxygen', () => setOxy(!S.oxy));
      const pic = h('span', { class: 'tool-pic' }); /* a small drawing of the chosen tool */
      const picker = h('select', { 'aria-label': 'Tool', onchange: () => { S.tool = picker.value; const x = TOOLS.find(y => y.id === S.tool); if (x) flash(x.hint, 4200); pic.textContent = ''; const d = S.tool && icon(S.tool); if (d) pic.append(d); } },
        h('option', { value: '' }, 'Choose a tool…'), TOOLS.map(x => h('option', { value: x.id }, x.label)));

      const chips = {}, steps = {};
      const stepBox = h('div', { class: 'wrap' }, [['cords', 'Cords numbed'], ['carina', 'Carina numbed'], ['task', 'Case task done']].map(([k, n]) => (steps[k] = h('span', { class: 'chip' }, n))));
      const countNum = h('b', {}, '0 / 21');
      const marks = h('div', { class: 'wrap' }, [['larynx', 'Cords'], ['trachea', 'Trachea'], ['carina', 'Carina']].map(([k, n]) => (chips[k] = h('span', { class: 'chip' }, n))));
      const board = h('div', {}, [['Right side', RIGHT], ['Left side', LEFT]].map(([title, ids]) => [h('h3', {}, title), h('div', { class: 'wrap' }, ids.map(x => (chips[x] = h('span', { class: 'chip' }, short(x)))))]));

      let fade = 0;
      const flash = (msg, ms) => {
        status.textContent = msg; clearTimeout(fade); fade = setTimeout(() => { status.textContent = ''; }, (ms || 2800) + 4000);
        if (sim) sim.flash(msg, ms || 2800);
      };
      const on = key => { if (steps[key]) steps[key].classList.add('on'); };
      const setOxy = v => { S.oxy = v; bOxy.classList.toggle('accent', v); bOxy.setAttribute('aria-pressed', v); sound.play('tick'); };
      const numb = site => S.t >= S.numbAt[site];
      const zone = () => {
        const here = sim.scope.here();
        if (here.id === 'larynx') return 'cords';
        if ((here.id === 'trachea' && here.f > 0.72) || ((here.id === 'rmb' || here.id === 'lmb') && here.f < 0.3)) return 'carina';
        return '';
      };
      const near = (o, dist, cosMin) => {
        const cam = sim.state.cam;
        if (!cam || !o) return false;
        const v = sub(o.pos, cam.pos);
        return len(v) < dist && dot(norm(v), cam.f) > cosMin && sim.model.sees(cam.pos, o.pos, 0.35);
      };
      const nearPos = (p, dist) => { const cam = sim.state.cam; return !!(cam && p && len(sub(p, cam.pos)) < dist); };
      /* the patient's voice: a cough, or a gag when the scope touches the throat that is not numb */
      const cough = (api, why, kind) => {
        S.coughs++; api.state.cough = 1; S.spo2 -= 1.4; S.hrBump = Math.min(30, S.hrBump + 18); sound.play(kind || 'cough');
        if (why) flash(why, 3200);
      };
      const note = (id, api) => {
        if (S.seen.has(id) || !chips[id]) return;
        S.seen.add(id); chips[id].classList.add('on');
        if (api.map && sideOf(id)) api.map.flag(id, 'seen');
        if (sideOf(id) && !S.firstSide) S.firstSide = sideOf(id);
        sound.play('tick');
        countNum.textContent = S.seen.size + ' / 21';
      };
      const taskDone = () => ({ plug: S.cleared, lesion: S.samples >= 2, bal: S.balDone, fb: S.extracted, narrow: S.stent, node: S.passes >= 2 })[c.id];
      const check = () => { if (taskDone()) on('task'); };
      const wrong = msg => { S.wrong++; sound.play('bad'); flash(msg, 3400); };
      const heavy = () => { if (S.bleed > 6 && !S.hint.heavy) { S.hint.heavy = 1; sound.play('bad'); setTimeout(() => { if (!S.over) sound.play('cough'); }, 400); flash('Heavy bleeding! Suction, then cold saline or adrenaline. A balloon blocker seals a heavy bleed.', 4200); } };
      const swap = (rad, key) => { sim.removeObject(obj.o); obj.o = rad ? sim.addObject(S.site, [rad, rad, rad], COL[key].color, COL[key].rough) : null; };

      /* tools */
      function spray() {
        if (S.over || !sim.scope) return;
        const site = zone();
        S.sprays++; sound.play('tick');
        if (site && S.numbAt[site] === Infinity) {
          S.numbAt[site] = S.t + 2.5; on(site);
          flash(site === 'cords' ? 'Lidocaine on the cords. Wait for it to work, then pass.' : 'Lidocaine on the carina. Wait for it to work, then go on.');
        } else if (site) flash('This place is already numb. Do not spray more than you need.');
        else flash('Lidocaine is not needed here. Spray the cords and the carina only.');
        if (S.sprays > MAX_SPRAYS && !S.tox) { S.tox = true; sound.play('bad'); flash('Too much lidocaine can be harmful. Stop spraying.', 3400); }
      }
      function suction() {
        if (S.over || !sim.scope) return;
        S.suction = 1; sound.play('tick');
        if (c.id === 'plug' && obj.o && near(obj.o, 0.95, 0.7)) {
          sim.removeObject(obj.o); obj.o = null; S.cleared = true; S.spo2 -= 1; check(); sound.play('good');
          flash('The plug is cleared. The airway beyond is open. Withdraw and finish.', 3600);
        } else if (S.bleed > 0) { S.bleed = Math.max(0, S.bleed - 1.5); flash(S.bleed > 0 ? 'Suction clears the blood for now. The bleeding goes on.' : 'Blood cleared with suction.'); }
        else flash('Suction: nothing to clear here.');
      }
      function useTool(id) {
        if (S.over || !sim.scope) return;
        id = id || S.tool;
        if (!id) { flash('Choose a tool first.'); return; }
        const o = obj.o, aimed = (d, k) => near(o, d, k || 0.75);
        const lost = () => flash(S.found ? 'Not on the target. Move closer and aim at it.' : 'No target found yet. Keep looking.');
        const sample = (what, bleed, msg) => { S.samples++; S.bleed = clamp(S.bleed + bleed, 0, 10); S.spo2 -= 0.4; sound.play('grab'); check(); heavy(); flash(S.samples === 2 && c.id === 'lesion' ? 'Two samples taken. Control any bleeding, then withdraw and finish.' : S.samples > 2 ? 'Sample taken.' : msg, 3600); };
        switch (id) {
          case 'forceps': case 'alligatorbx': case 'brush': case 'cryo': {
            const biopsy = id === 'forceps' || id === 'alligatorbx';
            const bleed = biopsy ? (Math.random() < (id === 'forceps' ? 0.18 : 0.22) ? 6 : 2.5) : id === 'cryo' ? 4 : 0.8;
            if (c.id === 'lesion' && aimed(0.85)) sample(id, bleed, id === 'brush' ? 'Brushing taken. Take one more.' : 'Sample taken. Take one more.');
            else if (c.id === 'narrow' && o && aimed(0.9)) {
              if (id === 'cryo') debulkStep('cryo');
              else { S.bleed = clamp(S.bleed + bleed, 0, 10); sound.play('grab'); flash('A sample of the tumour is taken. Now open the airway.', 3400); heavy(); }
            } else if (id === 'cryo' && c.id === 'plug' && o && aimed(0.9)) { sim.removeObject(o); obj.o = null; S.cleared = true; check(); sound.play('good'); flash('The plug sticks to the probe and comes out. Withdraw and finish.', 3600); }
            else if (id === 'cryo' && c.id === 'fb' && o && aimed(0.9)) {
              if (c.object.cryo) extract('The object sticks to the probe and comes out. Withdraw and finish.');
              else { S.spo2 -= 0.4; wrong('This object is dry and hard, so it does not freeze to the probe. Use forceps, a basket or a balloon.'); }
            }
            else if (id === 'cryo' && c.id === 'fb') lost();
            else if ((c.id === 'lesion' || c.id === 'narrow') && S.found) lost();
            else if (c.id === 'lesion' || c.id === 'narrow') flash('No target found yet. Keep looking.');
            else wrong(biopsy ? 'Biopsy forceps are for a lesion you can see. Not needed here.' : id === 'brush' ? 'The brush is for the surface of a lesion. Not needed here.' : 'The cryoprobe is not the best tool for this. Check the tray.');
            break;
          }
          case 'needle':
            if (c.id !== 'node') { wrong('The needle is for a lymph node or a mass beside the airway. Not needed here.'); break; }
            if (o && aimed(1.35, 0.7)) { S.passes++; S.bleed = clamp(S.bleed + 0.4, 0, 10); sound.play('grab'); check(); flash(S.passes >= 2 ? 'Two passes taken. Withdraw and finish.' : 'Needle pass taken. Take one more.', 3400); }
            else lost();
            break;
          case 'bal': {
            if (c.id !== 'bal') { wrong('The wash is for sampling the lung beyond the scope. Not needed here.'); break; }
            if (S.balBusy > 0 || S.balDone) break;
            const here = sim.scope.here();
            if (!(['rb4', 'rb5'].includes(here.id) || (here.id === 'rml' && here.f > 0.55))) { sound.play('bad'); flash('Not wedged. Advance into a middle lobe segment until the scope fits snugly.', 3400); break; }
            S.balBusy = 5; flash('Saline in, then gentle suction back…', 4800);
            break;
          }
          case 'fballigator': case 'fbrat': case 'fbtripod': case 'fbbasket': case 'fbballoon':
            if (c.id !== 'fb') { wrong('Foreign body tools are for an inhaled object. Not needed here.'); break; }
            if (!(o && aimed(0.9))) { lost(); break; }
            if (c.object.works.includes(id)) extract(FB_GOOD[id]);
            else { S.spo2 -= 0.6; wrong(c.object.fail[id] || 'It does not hold. Think about the shape and hardness of the object.'); }
            break;
          case 'apc':
            if (S.oxy) { S.fire++; S.spo2 -= 1; S.hrBump = Math.min(30, S.hrBump + 20); sound.play('bad'); flash('Fire risk! Lower the oxygen before you use a heat tool.', 4000); break; }
            if (c.id === 'narrow' && o && aimed(0.9)) debulkStep('apc');
            else if (S.bleed > 0 && c.id === 'lesion' && o && aimed(1.1, 0.5)) { S.bleed = Math.max(0, S.bleed - 4); S.spo2 -= 0.5; sound.play('good'); flash(S.bleed > 0 ? 'The heat seals part of the bleeding point.' : 'The bleeding point is sealed.'); }
            else if (c.id === 'narrow') lost();
            else wrong('A heat tool is not needed here.');
            break;
          case 'balloon':
            if (c.id !== 'narrow') { wrong('The balloon is for a narrowed airway. Not needed here.'); break; }
            if (!nearPos(S.site, 1.2)) { flash('Move to the narrowing first.'); break; }
            if (S.debulk < 2) { flash('Open the airway first with the heat probe or the cryoprobe.', 3400); break; }
            if (S.dilated) { flash('The airway is already widened.'); break; }
            S.dilated = true; S.spo2 -= 1.5; sound.play('good'); flash('The balloon widens the narrow airway. Now place the stent.', 3600);
            break;
          case 'stent':
            if (c.id !== 'narrow') { wrong('A stent is for a narrowed airway. Not needed here.'); break; }
            if (!nearPos(S.site, 1.2)) { flash('Move to the narrowing first.'); break; }
            if (S.debulk < 3) { flash('Open the airway first with the heat probe or the cryoprobe.', 3400); break; }
            if (!S.dilated) { flash('Widen the airway with the balloon first.', 3400); break; }
            if (S.stent) { flash('The stent is already in place.'); break; }
            S.stent = true; check(); placeStent(); S.spo2 -= 1; sound.play('good'); flash('The stent holds the airway open. Withdraw and finish.', 3600);
            break;
          case 'saline':
            if (S.bleed > 0) { S.bleed = Math.max(0, S.bleed - 2.2); sound.play('tick'); flash(S.bleed > 0 ? 'Cold saline slows the bleeding.' : 'The bleeding has stopped.'); }
            else wrong('No bleeding here. Cold saline is for bleeding.');
            break;
          case 'adrenaline':
            if (S.bleed > 0) { S.bleed = Math.max(0, S.bleed - 4); S.hrBump = Math.min(30, S.hrBump + 10); sound.play('tick'); flash(S.bleed > 0 ? 'Diluted adrenaline slows the bleeding.' : 'The bleeding has stopped.'); }
            else wrong('No bleeding here. Adrenaline is for bleeding.');
            break;
          case 'blocker':
            if (S.bleed < 5) { wrong('The bleeding is not heavy. Try suction, cold saline or adrenaline first.'); break; }
            if (!nearPos(S.site, 1.8)) { flash('Move into the bleeding airway first.'); break; }
            S.bleed = 0; S.spo2 -= 1; sound.play('good'); flash('The balloon seals the bleeding airway. In real life you keep it inflated and arrange further care.', 4000);
            break;
        }
      }
      function extract(msg) { sim.removeObject(obj.o); obj.o = null; S.extracted = true; S.spo2 -= 0.8; check(); sound.play('good'); flash(msg, 3800); }
      function debulkStep(tool) {
        S.debulk++; S.spo2 -= 0.6; S.bleed = clamp(S.bleed + 0.5, 0, 10); sound.play('grab');
        swap(S.debulk < 3 ? COL.tumour.rad * (1 - 0.32 * S.debulk) : 0, 'tumour');
        flash(S.debulk < 3 ? (tool === 'cryo' ? 'The cryoprobe freezes and pulls out some tumour. The tumour is smaller. Repeat.' : 'The heat probe burns away some tumour. The tumour is smaller. Repeat.') : 'The airway is open. Now widen it with the balloon.', 3600);
      }
      function placeStent() {
        const b = sim.model.byId[c.where], s = b.length * 0.5;
        for (let i = 0; i < 10; i++) obj.ring.push(sim.addObject(wallPoint(b, s, 0.93, i * Math.PI / 5), COL.stent.rad, COL.stent.color, COL.stent.rough));
      }

      sim = Sim.open(host, {
        start: { b: 'pharynx', f: 0.25 }, info: false,
        onSeen: (id, api) => {
          if (S.over) return;
          if (id === 'trachea' && api.scope.here().f > 0.72) note('carina', api);
          note(id, api);
        },
        onWhere: (id, api) => {
          if (S.over) return;
          S.visited.add(id);
          if (id === 'larynx' && !S.hint.cords) { S.hint.cords = 1; flash('The cords are just ahead. Spray lidocaine, wait, then pass.', 3800); }
          if ((id === 'rmb' || id === 'lmb') && !S.carinaReached) {
            S.carinaReached = true; S.carinaOk = numb('carina');
            if (!S.carinaOk) cough(api, 'The carina was not numb: the patient coughs hard.');
          }
        },
        onContact: api => {
          if (S.over) return;
          S.spo2 -= 1;
          if (Math.random() < (numb('cords') && numb('carina') ? 0.12 : 0.5)) {
            const throat = ['mouth', 'nose', 'naso', 'pharynx', 'larynx'].includes(api.scope.here().id);
            cough(api, '', throat && !numb('cords') && Math.random() < 0.5 ? 'gag' : 'cough');
          } else if (Math.random() < 0.3) sound.play('groan');
        },
        onTick: (api, dt) => {
          if (S.over) return;
          const cam = api.state.cam;
          if (!cam) return;
          S.t += dt; S.tick++;
          const y = cam.pos[1];
          if (S.prevY !== null && S.prevY >= CORDS_Y && y < CORDS_Y && !S.passedCords) {
            S.passedCords = true; S.cordsOk = numb('cords');
            if (!S.cordsOk) cough(api, 'The cords were not numb: the patient coughs and the cords close.');
          }
          S.prevY = y;
          if (zone() === 'carina' && !S.hint.carina && S.numbAt.carina === Infinity) { S.hint.carina = 1; flash('You are near the carina. Spray lidocaine here before you go on.', 3800); }

          /* oxygen level, heart rate and bleeding (a game, not physiology) */
          const inside = y < CORDS_Y;
          if (S.oxy) S.spo2 += 0.7 * dt; else if (inside) S.spo2 -= 0.03 * dt; else S.spo2 += 0.12 * dt;
          if (S.suction > 0) { S.suction -= dt; S.spo2 -= 0.4 * dt; }
          if (S.bleed > 0) { S.spo2 -= 0.05 * S.bleed * dt; if (S.bleed <= 3) S.bleed = Math.max(0, S.bleed - 0.2 * dt); }
          if (S.balBusy > 0) {
            S.balBusy -= dt; S.spo2 -= 0.8 * dt;
            if (S.balBusy <= 0) { S.balDone = true; check(); sound.play('good'); flash('Sample collected. Withdraw and finish.', 3600); if (!numb('carina')) cough(api, ''); }
          }
          S.spo2 = clamp(S.spo2, 60, S.base); S.min = Math.min(S.min, S.spo2);
          S.hrBump = Math.max(0, S.hrBump - dt * 8);
          S.hr += (76 + S.hrBump + Math.max(0, S.base - 1 - S.spo2) * 1.6 - S.hr) * Math.min(1, dt * 2);
          S.beep -= dt;
          if (S.beep <= 0) { sound.play('oximeter', S.spo2); S.beep = 60 / S.hr; }
          if (S.spo2 < 90 && !S.low) { S.low = true; sound.play('bad'); setTimeout(() => { if (!S.over) sound.play('gasp'); }, 400); flash('Oxygen is low. Withdraw a little and boost the oxygen.', 3600); }
          if (S.spo2 > 93) S.low = false;
          if (S.spo2 <= 80) { end('unsafe'); return; }

          if (S.tick % 6 === 0 && obj.o && !S.found && near(obj.o, c.id === 'plug' ? 1.7 : 1.4, 0.55)) {
            S.found = true; sound.play('good');
            flash(({
              plug: 'You can see the mucus plug. Suction when it is close and straight ahead.',
              lesion: 'You can see the lesion. Move close, aim at it and take a sample.',
              fb: 'You can see the object. Move close, aim at it and grasp it.',
              narrow: 'You can see the tumour narrowing the airway. Open it a little at a time.',
              node: 'You can see a bulge in the wall. Move close, aim the needle at it.'
            })[c.id], 3800);
          }
          if (S.visited.has('rml') && c.id === 'bal' && !S.hint.bal) { S.hint.bal = 1; flash('The right middle lobe. Advance into a segment until the scope fits snugly.', 3600); }

          meter.style.width = ((clamp(S.spo2, 80, 100) - 80) / 20 * 100) + '%';
          meter.style.background = S.spo2 > 92 ? 'var(--good)' : S.spo2 > 88 ? 'var(--orange)' : 'var(--bad)';
          spoText.textContent = 'SpO₂ ' + Math.round(S.spo2) + '%';
          hrText.textContent = 'HR ' + Math.round(S.hr);
          clock.textContent = t('time') + ' ' + Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0');
          contactText.textContent = t('contacts') + ' ' + api.state.contacts;
          bleedEl.style.opacity = S.bleed > 0 ? Math.min(0.45, S.bleed / 10 * 0.45) : 0;
        }
      });
      sim.stage.insertBefore(bleedEl, sim.stage.querySelector('.banner'));
      sim.top.append(h('div', { class: 'game-bar perform' },
        h('div', { class: 'o2' }, spoText, h('div', { class: 'meter' }, meter)),
        h('div', { class: 'stats' }, hrText, clock, contactText, h('button', { class: 'btn primary', type: 'button', style: 'margin-left:auto', onclick: () => end('finished') }, 'Finish')),
        status,
        h('div', { class: 'row' }, mk('Lidocaine spray', spray), mk('Suction', suction), bOxy),
        h('div', { class: 'row' }, picker, pic, mk('Use the tool', () => useTool()))));
      sim.panel.append(
        h('div', { class: 'card' }, h('h3', {}, c.title), h('p', { class: 'muted small' }, c.story), h('ul', {}, c.tasks.map(x => h('li', {}, x)))),
        h('div', { class: 'card' }, h('h3', {}, 'Steps'), stepBox, h('h3', {}, 'Airway seen'), h('p', { class: 'muted' }, countNum, ' ', h('span', {}, 'parts of the airway seen')), marks, board),
        h('p', { class: 'muted small' }, 'The oxygen and heart numbers are part of the exercise, not a model of real physiology.'));
      sim.ready.then(api => {
        if (!alive || S.over || !api.scope) return;
        const b = api.model.byId[c.where], ang = Math.random() * Math.PI * 2, mid = b.length * 0.5;
        if (c.id === 'plug') S.site = pointOn(b, Math.max(0.2, b.length - 0.32)), obj.o = api.addObject(S.site, COL.plug.rad, COL.plug.color, COL.plug.rough);
        else if (c.id === 'lesion') S.site = wallPoint(b, mid, 0.62, ang), obj.o = api.addObject(S.site, COL.lesion.rad, COL.lesion.color, COL.lesion.rough);
        else if (c.id === 'fb') S.site = wallPoint(b, Math.max(0.2, b.length - 0.4), 0.35, ang), obj.o = api.addObject(S.site, COL.fb.rad, COL.fb.color, COL.fb.rough);
        else if (c.id === 'narrow') { S.site = wallPoint(b, mid, 0.5, ang); const r = COL.tumour.rad; obj.o = api.addObject(S.site, [r, r, r], COL.tumour.color, COL.tumour.rough); }
        else if (c.id === 'node') S.site = wallPoint(b, Math.max(0.2, b.length - 0.28), 1.0, ang), obj.o = api.addObject(S.site, COL.node.rad, COL.node.color, COL.node.rough);
        api.state.contacts = 0;
      });

      function end(reason) {
        if (S.over || !sim) return;
        S.over = true;
        const withdrew = !!sim.scope && (UPPER.includes(sim.scope.here().id) || (sim.state.cam && sim.state.cam.pos[1] >= CORDS_Y));
        const result = grade(c, S, withdrew, sim.state.contacts);
        stop();
        summary(result, reason);
      }
    }

    function summary(r, reason) {
      host.textContent = '';
      store.addScore('Procedure', r.total, 100);
      sound.play(r.total >= 70 ? 'win' : 'bad');
      const tips = [...new Set(r.rows.filter(x => x.tip).map(x => x.tip))];
      host.append(h('div', { class: 'card play pop' }, h('h2', {}, 'Procedure finished'),
        reason === 'unsafe' ? h('p', { class: 'answer' }, 'The oxygen level fell too low, so the procedure was stopped for safety. In real life you would withdraw and oxygenate.') : null,
        h('div', { class: 'stats' }, h('span', {}, t('score') + ' ' + r.total + ' / 100'), h('span', {}, r.band)),
        r.rows.map(x => h('div', { class: 'entry' }, h('span', {}, x.label), h('b', {}, x.got + ' / ' + x.max))),
        tips.length ? [h('h3', {}, 'How to improve'), h('ul', {}, tips.map(x => h('li', {}, x)))] : h('p', { class: 'answer' }, 'Every point was earned.'),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: prepare }, 'New case'), h('a', { class: 'btn', href: '#/report' }, 'Write the report')),
        h('p', { class: 'source' }, t('disclaimer'))));
    }

    prepare();
    return { close() { alive = false; stop(); } };
  }

  window.Perform = { open };
})();
