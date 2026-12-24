/* Report builder, review and edit screen, self-test. */
(function () {
  const { h, store, t, tree, views, card, branch, label, short, segments, toast } = UI;
  const { sub, dot, norm } = Airway.V;

  const IDS = () => Object.keys(AIRWAY.cards);
  const REGIONS = [
    ['Upper airway', ['nose', 'naso', 'mouth', 'pharynx', 'larynx']],
    ['Trachea and main carina', ['trachea']],
    ['Right bronchial tree', ['rmb', 'rul', 'rb1', 'rb2', 'rb3', 'bi', 'rml', 'rb4', 'rb5', 'rll', 'rb6', 'rb7', 'rbasal', 'rb8', 'rb9', 'rb10']],
    ['Left bronchial tree', ['lmb', 'lul', 'lud', 'lb12', 'lb3', 'ling', 'lb4', 'lb5', 'lll', 'lb6', 'lbasal', 'lb7', 'lb8', 'lb9', 'lb10']]
  ];
  const english = id => { const b = branch(id), c = AIRWAY.cards[id]; return (b && b.code ? b.code + ' ' : '') + c.name; };
  const options = list => list.map(x => h('option', { value: x }, x || '—'));
  const locationSelect = onchange => h('select', { 'aria-label': 'Location', onchange }, REGIONS.map(([name, ids]) => h('optgroup', { label: name }, ids.map(id => h('option', { value: id }, label(id))))));

  /* ---------- report (kept in memory only) ---------- */
  const draft = { route: 'Oral', indication: '', entries: [], restNormal: false, comment: '' };

  function reportText() {
    const out = ['FLEXIBLE BRONCHOSCOPY: AIRWAY REPORT', '', 'Route: ' + draft.route];
    if (draft.indication) out.push('Indication: ' + draft.indication);
    out.push('', 'FINDINGS');
    let any = false;
    REGIONS.forEach(([name, ids]) => {
      const rows = draft.entries.filter(e => ids.includes(e.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
      if (!rows.length) return;
      any = true;
      out.push(name);
      rows.forEach(e => out.push('- ' + english(e.id) + ': ' + e.finding + (e.degree ? ' (' + e.degree + ')' : '') + '.' + (e.samples.length ? ' Samples: ' + e.samples.join(', ') + (e.station ? ' (station ' + e.station + ')' : '') + '.' : '')));
    });
    if (!any) out.push('- No findings entered.');
    out.push('', draft.restNormal ? 'All other areas were inspected and appeared normal.' : 'Areas not listed above: not recorded.');
    const samples = {};
    draft.entries.forEach(e => e.samples.forEach(x => { (samples[x] = samples[x] || []).push(e.station && x === 'EBUS-TBNA' ? 'station ' + e.station : english(e.id)); }));
    if (Object.keys(samples).length) {
      out.push('', 'SAMPLES');
      for (const k in samples) out.push('- ' + k + ': ' + samples[k].join('; '));
    }
    if (draft.comment.trim()) out.push('', 'Comment: ' + draft.comment.trim());
    out.push('', 'Operator: ____________________   Signature: ____________________');
    return out.join('\n');
  }

  views.report = main => {
    const diagram = tree(Facts.normal(), { onPick: id => { where.value = id; mark(); } });
    const where = locationSelect(() => mark());
    where.value = 'trachea';
    const finding = h('select', {}, options(LEARN.report.finding));
    const degree = h('select', {}, options(LEARN.report.degree));
    const station = h('select', {}, options([''].concat(LEARN.stations.map(x => x.id))));
    const samples = LEARN.report.sample.map(x => h('input', { type: 'checkbox', value: x }));
    const list = h('div', {}), out = h('pre', { class: 'report-out' });

    function mark() {
      for (const k in diagram.lines) diagram.flag(k, 'sel', false);
      diagram.flag(where.value, 'sel');
    }
    function refresh() {
      list.textContent = '';
      draft.entries.forEach((e, i) => list.append(h('div', { class: 'entry noprint' }, h('span', {}, short(e.id) + ': ' + e.finding), h('button', { class: 'chip', onclick: () => { draft.entries.splice(i, 1); refresh(); } }, 'Remove'))));
      for (const k in diagram.lines) diagram.flag(k, 'found', draft.entries.some(e => e.id === k && e.finding !== 'Normal'));
      out.textContent = reportText();
    }
    const add = () => {
      draft.entries.push({ id: where.value, finding: finding.value, degree: degree.value, station: station.value, samples: samples.filter(x => x.checked).map(x => x.value) });
      samples.forEach(x => { x.checked = false; });
      degree.value = ''; station.value = '';
      refresh();
    };
    const route = h('select', { onchange: e => { draft.route = e.target.value; refresh(); } }, options(LEARN.report.route));
    route.value = draft.route;
    const indication = h('select', { onchange: e => { draft.indication = e.target.value; refresh(); } }, options([''].concat(LEARN.report.indication)));
    indication.value = draft.indication;
    const rest = h('input', { type: 'checkbox', onchange: e => { draft.restNormal = e.target.checked; refresh(); } });
    rest.checked = draft.restNormal;
    const comment = h('textarea', { placeholder: 'Optional comment. Do not type names, numbers or dates that identify a patient.', oninput: e => { draft.comment = e.target.value; out.textContent = reportText(); } });
    comment.value = draft.comment;
    const field = (name, el) => h('label', {}, name, el);

    main.append(h('header', { class: 'page-head' }, h('h1', {}, t('report')), h('p', {}, 'Tap a branch, choose the finding, add. The report is not saved and asks for no patient identity.')),
      h('div', { class: 'split' },
        h('div', { class: 'noprint' }, h('div', { class: 'card' }, diagram.el)),
        h('div', {},
          h('div', { class: 'card form noprint' }, field('Route', route), field('Indication', indication), field('Location', where), field('Finding', finding), field('Degree', degree),
            h('div', { class: 'wrap' }, samples.map(x => h('label', { class: 'chip' }, x, x.value))), field('Node station (for EBUS-TBNA)', station),
            h('button', { class: 'btn primary', onclick: add }, 'Add finding')),
          h('div', { class: 'card' }, list,
            h('label', { class: 'chip noprint' }, rest, 'I inspected all other areas and they were normal'),
            h('div', { class: 'noprint' }, comment), out,
            h('div', { class: 'row noprint' },
              h('button', { class: 'btn primary', onclick: () => {
                const text = reportText();
                (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Report copied.'), () => {
                  const r = document.createRange(); r.selectNodeContents(out); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); toast('Selected. Press Ctrl+C to copy.');
                });
              } }, 'Copy'),
              h('button', { class: 'btn', onclick: () => window.print() }, 'Print'),
              h('button', { class: 'btn', onclick: () => { if (confirm('Clear this report?')) { draft.entries = []; draft.comment = ''; draft.restNormal = false; draft.indication = ''; comment.value = ''; rest.checked = false; indication.value = ''; refresh(); } } }, 'Clear'))))));
    mark();
    refresh();
  };

  /* ---------- review and edit ---------- */
  const FIELDS = [['name', 'Name'], ['km', 'Khmer name'], ['look', 'What you see'], ['outside', 'Outside the wall'], ['ct', 'On CT'], ['problems', 'Common problems'], ['variants', 'Variants'], ['nodes', 'Node stations'], ['source', 'Source']];

  views.edit = (main, arg) => {
    if (!Auth.isAdmin()) {
      main.append(h('header', { class: 'page-head' }, h('h1', {}, 'Review & edit')), h('div', { class: 'card' }, h('p', {}, 'Sign in as administrator to edit the app.'), h('a', { class: 'btn primary', href: '#/account' }, 'Sign in')));
      return;
    }
    const editor = h('div', { class: 'card form' });
    const progress = h('p', { class: 'muted' });
    const where = locationSelect(() => load(where.value));
    const count = () => { progress.textContent = IDS().filter(id => store.db.reviewed[id]).length + ' of ' + IDS().length + ' cards reviewed.'; };

    function load(id) {
      editor.textContent = '';
      const c = card(id), inputs = {};
      FIELDS.forEach(([k, name]) => {
        const el = k === 'name' || k === 'km' || k === 'nodes' || k === 'variants' ? h('input', { type: 'text' }) : h('textarea', {});
        el.value = c[k] || '';
        inputs[k] = el;
        editor.append(h('label', {}, name, el));
      });
      const by = h('input', { type: 'text', placeholder: 'Reviewer name' });
      const rv = store.db.reviewed[id];
      by.value = rv ? rv.by : '';
      const saveText = () => {
        const changes = {};
        FIELDS.forEach(([k]) => { if (inputs[k].value !== (AIRWAY.cards[id][k] || '')) changes[k] = inputs[k].value; });
        if (Object.keys(changes).length) store.db.edits[id] = changes; else delete store.db.edits[id];
        store.save();
      };
      editor.append(
        h('span', { class: 'tag ' + (rv ? 'ok' : 'draft') }, rv ? t('reviewed') + ': ' + rv.by + ', ' + rv.date : t('draft')),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { saveText(); delete store.db.reviewed[id]; store.save(); count(); load(id); toast('Saved as draft.'); } }, 'Save text')),
        h('label', {}, 'Reviewer', by),
        h('div', { class: 'row' },
          h('button', { class: 'btn accent', onclick: () => { if (!by.value.trim()) { toast('Type the reviewer name first.'); return; } saveText(); store.db.reviewed[id] = { by: by.value.trim(), date: new Date().toISOString().slice(0, 10) }; store.save(); count(); load(id); toast('Marked as reviewed.'); } }, 'Save and mark reviewed'),
          h('button', { class: 'btn', onclick: () => { if (confirm('Restore the original text for this card?')) { delete store.db.edits[id]; delete store.db.reviewed[id]; store.save(); count(); load(id); } } }, 'Restore original')));
    }

    const q = h('textarea', {}), opts = [0, 1, 2, 3].map(() => h('input', { type: 'text' })), correct = h('select', {}, ['A', 'B', 'C', 'D'].map((x, i) => h('option', { value: i }, x))), why = h('textarea', {}), source = h('input', { type: 'text' });
    const mine = h('div', {});
    const listMine = () => {
      mine.textContent = '';
      store.db.mcq.forEach((m, i) => mine.append(h('div', { class: 'entry' }, h('span', {}, m.q), h('button', { class: 'chip', onclick: () => { store.db.mcq.splice(i, 1); store.save(); listMine(); } }, 'Remove'))));
    };
    const addQ = () => {
      if (!q.value.trim() || opts.some(o => !o.value.trim())) { toast('Fill in the question and all four options.'); return; }
      store.db.mcq.push({ id: 'u' + Date.now(), q: q.value.trim(), options: opts.map(o => o.value.trim()), answer: +correct.value, why: why.value.trim(), source: source.value.trim() || 'Added by you.', topic: 'My questions' });
      store.save(); q.value = ''; why.value = ''; opts.forEach(o => { o.value = ''; });
      listMine(); toast('Question added.');
    };

    const file = h('input', { type: 'file', accept: 'application/json,.json' });
    file.addEventListener('change', () => {
      const f = file.files[0];
      if (!f) return;
      f.text().then(text => {
        const data = JSON.parse(text);
        if (data.app !== 'drshare-bronch') throw new Error('Not a file from this app');
        if (!confirm('Replace the progress and edits in this browser with the file?')) return;
        store.replace(data.db); UI.chrome(); UI.route(); toast('Imported.');
      }).catch(e => toast('Could not import: ' + e.message));
    });

    main.append(h('header', { class: 'page-head' }, h('h1', {}, t('edit')), h('p', {}, 'Correct any card, then mark it reviewed. Changes stay in this browser; use Export to move them.'), progress),
      h('div', { class: 'split' },
        h('div', {}, h('div', { class: 'card' }, where), editor),
        h('div', {},
          h('div', { class: 'card form' }, h('h2', {}, 'Add your own question'), h('label', {}, 'Question', q), opts.map((o, i) => h('label', {}, 'Option ' + 'ABCD'[i], o)), h('label', {}, 'Correct option', correct), h('label', {}, 'Explanation', why), h('label', {}, 'Source', source), h('button', { class: 'btn primary', onclick: addQ }, 'Add question'), mine),
          h('div', { class: 'card' }, h('h2', {}, 'Back up and move'),
            h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => {
              const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ app: 'drshare-bronch', db: store.db })], { type: 'application/json' })), download: 'bronchoscopy-atlas-backup.json' });
              document.body.appendChild(a); a.click(); a.remove();
            } }, 'Export file'), h('label', {}, 'Import file ', file))))));
    where.value = arg && AIRWAY.cards[arg] ? arg : 'trachea';
    load(where.value);
    listMine();
    count();
  };

  /* ---------- self-test ---------- */
  function selfTest() {
    const results = [];
    const test = (name, ok, detail) => results.push({ name, ok: !!ok, detail: detail || '' });
    const m = Facts.normal(), facts = Facts.clockFacts();
    const hour = id => facts.find(c => c.to === id).hour;
    const sc = new Airway.Scope(m);
    sc.goTo('trachea', 0.3);
    let cam = sc.camera();
    test('Behind the head: tracheal rings (front) at 12 o\'clock', dot([0, 0, 1], cam.up) > 0.97);
    test('Behind the head: patient\'s right is on screen right', dot([-1, 0, 0], cam.right) > 0.97);
    sc.facing = true; cam = sc.camera();
    test('Facing the patient: posterior membrane at 12 o\'clock', dot([0, 0, -1], cam.up) > 0.97);
    test('Facing the patient: patient\'s right is on screen left', dot([-1, 0, 0], cam.right) < -0.97);
    const near = (id, want) => test(short(id) + ' near ' + want + ' o\'clock', Facts.hourGap(hour(id), want) <= 1, 'model: ' + hour(id));
    near('rul', 3); near('rml', 12); near('rb6', 6);
    near('rb8', 12); near('rb9', 3); near('rb10', 6);
    near('lb8', 12); near('lb7', 3); near('lb9', 9); near('lb10', 6);
    test('19 segments in the normal airway (Gray: 10 right, 9 left with S VII and S VIII apart; LB1+2 joined)', segments().length === 19, String(segments().length));

    const failed = [], outside = [];
    [false, true].forEach(facing => segments().forEach(b => {
      const s = new Airway.Scope(m);
      s.facing = facing; s.goTo('pharynx', 0.2);
      let there = false, back = false;
      for (let n = 0; n < 4000 && !there; n++) {
        there = s.autoStep(b.id, 0.03);
        if (n % 4 === 0) { const p = s.camera().pos; if (m.sdf(p[0], p[1], p[2]) > -0.06) outside.push(b.code); }
      }
      for (let n = 0; n < 3000 && there && !back; n++) back = s.autoStep('trachea', 0.03);
      if (!there || !back) failed.push(b.code + (facing ? ' (facing)' : ''));
    }));
    test('Every segment reached from above the cords and back, using only real scope movements', !failed.length, failed.join(', '));
    test('Lens stays inside the lumen on every route', !outside.length, [...new Set(outside)].join(', '));

    /* bronchi that are not neighbours must not run into each other */
    const nav = m.branches.filter(b => !b.deco && b.lobe !== 'upper');
    const chain = id => sc.chain(id);
    const clash = [];
    for (let i = 0; i < nav.length; i++) for (let j = i + 1; j < nav.length; j++) {
      const a = nav[i], b = nav[j], ca = chain(a.id), cb = chain(b.id);
      let k = 0;
      while (k < ca.length && k < cb.length && ca[k] === cb[k]) k++;
      if (ca.length - k + cb.length - k <= 2) continue;
      let min = 9;
      for (let u = 0.5; u <= 1.001; u += 0.1) for (let v = 0.5; v <= 1.001; v += 0.1) {
        const p = Airway.pointOn(a, a.length * u), q = Airway.pointOn(b, b.length * v);
        min = Math.min(min, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) - a.r[1] - b.r[1]);
      }
      if (min < 0.02) clash.push(a.code + ' / ' + b.code);
    }
    test('Separate bronchi do not merge', !clash.length, clash.join(', '));
    test('Every location has an atlas card', m.branches.filter(b => !b.deco).every(b => AIRWAY.cards[b.id]));
    test('Questions have a valid answer and a source', LEARN.mcq.every(q => q.options[q.answer] !== undefined && q.source), LEARN.mcq.length + ' questions');
    test('Every variant model builds', LEARN.variants.every(v => { try { return !!new Airway.Model(v.id); } catch (e) { return false; } }));
    const pictures = PATHO.concat((window.PREMIUM_SOURCE || { patho: [] }).patho);
    test('Pathology items have a picture and text in three languages', pictures.every(p => PathoPaint.VIEWS.includes(p.spec.view) && (p.spec.layers || []).every(l => PathoPaint.LAYERS.includes(l.t)) && p.name.length === 3 && p.clue.length === 3 && p.name.concat(p.clue).every(Boolean)), pictures.length + ' pictures');
    test('Pathology item names are unique', new Set(pictures.map(p => p.id)).size === pictures.length && new Set(pictures.map(p => p.name[0])).size === pictures.length);
    if (window.PREMIUM_SOURCE) test('Clinical cases have four answers in two languages', PREMIUM_SOURCE.cases.every(c => c.q.length === 2 && c.why.length === 2 && c.o.length === 4 && c.o.every(o => o.length === 2)), PREMIUM_SOURCE.cases.length + ' cases');
    test('Patient guide has text in three languages', GUIDE.steps.concat(GUIDE.phrases).every(x => x.text.length === 3 && x.text.every(Boolean)));
    return results;
  }
  window.SelfTest = selfTest;

  views.selftest = main => {
    const body = h('div', { class: 'card' }, 'Running…');
    main.append(h('header', { class: 'page-head' }, h('h1', {}, 'Self-test'), h('p', {}, 'Checks the geometry and the data. It does not check medical wording.')), body);
    setTimeout(() => {
      const r = selfTest();
      body.textContent = '';
      body.append(h('p', { class: 'answer' }, r.filter(x => x.ok).length + ' of ' + r.length + ' passed'),
        h('table', { class: 'tests' }, r.map(x => h('tr', {}, h('td', {}, x.ok ? 'PASS' : 'FAIL'), h('td', {}, x.name, x.detail ? h('div', { class: 'muted small' }, x.detail) : null)))));
    }, 60);
  };
})();
