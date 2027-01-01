/* Sign-in, premium locking and the content the admin adds. There is no server:
   premium content is encrypted (AES-GCM, key made from each member's password with PBKDF2) into members.js. */
(function () {
  const enc = new TextEncoder(), dec = new TextDecoder();
  const ITER = 250000;
  /* Password first: on the public website nothing opens until someone signs in (only Account and Buy stay open).
     Your own computer (localhost or a file) stays open. Add ?visitor to the address there to preview what visitors see.
     This is a front-end lock: the free lessons are still ordinary files. Only Premium content is truly encrypted. */
  const GATE = true;
  const REQUEST = 'DSB1.';
  const ADMIN_KEY = 'drshare-bronch-admin', SESSION = 'drshare-bronch-session', CONTENT = 'drshare-bronch-content', TEAM = 'drshare-bronch-team';
  const read = (store, key) => { try { return JSON.parse(store.getItem(key)); } catch (e) { return null; } };
  const write = (store, key, v) => { try { if (v === null) store.removeItem(key); else store.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const isLocal = () => location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

  const b64 = buf => { const a = new Uint8Array(buf); let s = ''; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode.apply(null, a.subarray(i, i + 32768)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const random = n => crypto.getRandomValues(new Uint8Array(n));
  async function derive(pass, salt) {
    const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, 256));
  }
  const aes = bytes => crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['encrypt', 'decrypt']);
  async function seal(keyBytes, bytes) { const iv = random(12); return { iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(keyBytes), bytes)) }; }
  async function open(keyBytes, box) { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, await aes(keyBytes), unb64(box.ct))); }
  const userId = async name => b64(await crypto.subtle.digest('SHA-256', enc.encode('drshare-bronch:' + name.trim().toLowerCase())));

  /* ---------- subscriptions: a member with an "until" date can sign in up to and including that day ---------- */
  const PLANS = { month: 1, year: 12 };
  const pad = n => String(n).padStart(2, '0');
  const isoDay = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => isoDay(new Date());
  const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  /* the same day of a later month (or its last day, if that month is shorter) */
  const addMonths = (day, n) => {
    const [y, m, d] = day.split('-').map(Number);
    const first = new Date(y, m - 1 + n, 1);
    first.setDate(Math.min(d, new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()));
    return isoDay(first);
  };
  const over = u => u.role !== 'admin' && isDay(u.until) && u.until < today();
  const terms = u => ({ plan: PLANS[u.plan] ? u.plan : '', until: isDay(u.until) ? u.until : '' });
  let endedOn = '';

  let session = null;
  const listeners = [];
  const changed = () => listeners.forEach(f => f());
  const members = () => window.MEMBERS || null;

  async function unlockData(keyBytes) { return JSON.parse(dec.decode(await open(keyBytes, members().data))); }

  const Auth = {
    isLocal,
    user: () => session,
    isAdmin: () => !!session && session.role === 'admin',
    premium: () => !!session,
    premiumData() {
      if (!session) return null;
      const source = session.data || window.PREMIUM_SOURCE || { patho: [], cases: [] };
      return { patho: source.patho || [], cases: source.cases || [], items: source.items || [] };
    },
    onChange(f) { listeners.push(f); },
    hasMembers: () => !!members(),
    hasDeviceAdmin: () => !!read(localStorage, ADMIN_KEY),
    gateOn: () => GATE && !session && (!isLocal() || /[?&]visitor\b/.test(location.search)),

    async setupAdmin(name, pass) {
      if (!isLocal()) throw new Error('Create the admin account on your own computer.');
      if (name.trim().length < 3) throw new Error('The username needs at least 3 characters.');
      if (pass.length < 8) throw new Error('The password needs at least 8 characters.');
      const salt = random(16);
      write(localStorage, ADMIN_KEY, { name: name.trim(), salt: b64(salt), hash: b64(await derive(pass, salt)) });
      session = { name: name.trim(), role: 'admin', data: null };
      write(sessionStorage, SESSION, { name: session.name, role: 'admin', device: true });
      changed();
    },

    async signIn(name, pass) {
      endedOn = '';
      const m = members();
      if (m) {
        const id = await userId(name);
        for (const u of m.users.filter(x => x.id === id)) {
          try {
            const content = await open(await derive(pass, unb64(u.salt)), u.key);
            if (over(u)) { endedOn = u.until; continue; }
            session = Object.assign({ name: name.trim(), role: u.role, data: await unlockData(content) }, terms(u));
            write(sessionStorage, SESSION, Object.assign({ name: session.name, role: u.role, key: b64(content) }, terms(u)));
            changed();
            return true;
          } catch (e) { /* wrong password */ }
        }
      }
      const a = isLocal() && read(localStorage, ADMIN_KEY);
      if (a && a.name.toLowerCase() === name.trim().toLowerCase() && b64(await derive(pass, unb64(a.salt))) === a.hash) {
        session = { name: a.name, role: 'admin', data: null };
        write(sessionStorage, SESSION, { name: a.name, role: 'admin', device: true });
        changed();
        return true;
      }
      return false;
    },

    signOut() { session = null; write(sessionStorage, SESSION, null); changed(); },

    /* restore after a page reload (until the tab is closed) */
    async restore() {
      const s = read(sessionStorage, SESSION);
      if (!s) return;
      if (over(s)) { write(sessionStorage, SESSION, null); return; }
      try {
        if (s.device && isLocal()) session = { name: s.name, role: s.role, data: null };
        else if (s.key && members()) session = Object.assign({ name: s.name, role: s.role, data: await unlockData(unb64(s.key)) }, terms(s));
      } catch (e) { write(sessionStorage, SESSION, null); }
      if (session) changed();
    },

    /* ---------- members, kept on the admin's computer ---------- */
    team: () => read(localStorage, TEAM) || [],
    /* after a refused sign-in: the day the subscription ended, or '' */
    endedOn: () => endedOn,
    today,
    addMonths,
    renew(name, months) {
      const list = Auth.team(), u = list.find(x => x.name === name);
      if (!u) throw new Error('That member is not in the list any more.');
      u.until = addMonths(isDay(u.until) && u.until > today() ? u.until : today(), months);
      u.plan = months === 12 ? 'year' : 'month';
      if (!write(localStorage, TEAM, list)) throw new Error('This browser could not save the list.');
      return u.until;
    },
    async addMember(name, pass, role) {
      if (name.trim().length < 3) throw new Error('The username needs at least 3 characters.');
      if (pass.length < 8) throw new Error('The password needs at least 8 characters.');
      const salt = random(16), list = Auth.team().filter(x => x.name.toLowerCase() !== name.trim().toLowerCase());
      const old = Auth.team().find(x => x.name.toLowerCase() === name.trim().toLowerCase()) || {};
      list.push(Object.assign({ name: name.trim(), role: role === 'admin' ? 'admin' : 'premium', salt: b64(salt), bits: b64(await derive(pass, salt)) }, terms(old)));
      write(localStorage, TEAM, list);
    },
    removeMember(name) { write(localStorage, TEAM, Auth.team().filter(x => x.name !== name)); },
    /* change a member's username, role or password; an empty password keeps the old one */
    async editMember(oldName, next) {
      const list = Auth.team(), i = list.findIndex(x => x.name === oldName);
      if (i < 0) throw new Error('That member is not in the list any more.');
      const name = String(next.name || '').trim(), pass = next.pass || '';
      if (name.length < 3 || name.length > 40) throw new Error('The username needs 3 to 40 characters.');
      if (/[\u0000-\u001f\u007f]/.test(name)) throw new Error('The username has a character that is not allowed.');
      if (list.some((x, k) => k !== i && x.name.toLowerCase() === name.toLowerCase())) throw new Error('"' + name + '" is already a member.');
      if (pass && pass.length < 8) throw new Error('The password needs at least 8 characters.');
      const until = next.until === undefined ? list[i].until : next.until;
      if (until && !isDay(until)) throw new Error('The end date is not a date.');
      const u = Object.assign({ name, role: next.role === 'admin' ? 'admin' : 'premium', salt: list[i].salt, bits: list[i].bits }, terms({ plan: list[i].plan, until }));
      if (pass) { const salt = random(16); u.salt = b64(salt); u.bits = b64(await derive(pass, salt)); }
      list[i] = u;
      if (!write(localStorage, TEAM, list)) throw new Error('This browser could not save the list.');
      return u;
    },
    /* put a saved member list (a private file) back into this browser; names in the file replace the same names here */
    loadTeam(json) {
      let file; try { file = JSON.parse(json); } catch (e) { file = null; }
      if (!Array.isArray(file) || !file.length || !file.every(u => u && typeof u.name === 'string' && typeof u.salt === 'string' && typeof u.bits === 'string')) throw new Error('That file is not a member list.');
      const taken = new Set(file.map(u => u.name.toLowerCase()));
      const list = Auth.team().filter(x => !taken.has(x.name.toLowerCase())).concat(file.map(u => Object.assign({ name: u.name, role: u.role === 'admin' ? 'admin' : 'premium', salt: u.salt, bits: u.bits }, terms(u))));
      if (!write(localStorage, TEAM, list)) throw new Error('This browser could not save the list.');
      return list.length;
    },

    /* ---------- buying: the buyer makes a request code, the admin adds it after payment ----------
       The code holds the username, a random salt and the key made from the password (never the password itself).
       A code can only ever make a Premium member, never an administrator. */
    async makeRequest(name, pass, plan) {
      name = name.trim();
      if (name.length < 3 || name.length > 40) throw new Error('The username needs 3 to 40 characters.');
      if (/[\u0000-\u001f\u007f]/.test(name)) throw new Error('The username has a character that is not allowed.');
      if (pass.length < 8) throw new Error('The password needs at least 8 characters.');
      const salt = random(16);
      return REQUEST + b64(enc.encode(JSON.stringify({ n: name, s: b64(salt), b: b64(await derive(pass, salt)), p: PLANS[plan] ? plan : undefined })));
    },
    readRequest(code) {
      const clean = String(code || '').replace(/\s+/g, '');
      if (!clean.startsWith(REQUEST)) throw new Error('This is not a request code. It starts with ' + REQUEST);
      let r;
      try { r = JSON.parse(dec.decode(unb64(clean.slice(REQUEST.length)))); } catch (e) { throw new Error('The code is damaged. Ask the buyer to copy it again, all of it.'); }
      let ok = r && typeof r.n === 'string' && r.n.trim().length >= 3 && r.n.length <= 40 && !/[\u0000-\u001f\u007f]/.test(r.n) && typeof r.s === 'string' && typeof r.b === 'string';
      try { ok = ok && unb64(r.s).length === 16 && unb64(r.b).length === 32; } catch (e) { ok = false; }
      if (!ok) throw new Error('The code is damaged. Ask the buyer to copy it again, all of it.');
      return { name: r.n.trim(), salt: r.s, bits: r.b, plan: PLANS[r.p] ? r.p : '' };
    },
    /* plan: 'month', 'year', 'none' (no end date), or left out to use the plan the buyer chose */
    addFromRequest(code, plan) {
      const r = Auth.readRequest(code), list = Auth.team();
      if (list.some(x => x.name.toLowerCase() === r.name.toLowerCase())) throw new Error('"' + r.name + '" is already a member. To replace it, remove that member first, or ask the buyer for a request with another username.');
      const chosen = PLANS[plan] ? plan : plan === 'none' ? '' : r.plan;
      const until = chosen ? addMonths(today(), PLANS[chosen]) : '';
      list.push({ name: r.name, role: 'premium', salt: r.salt, bits: r.bits, plan: chosen, until });
      write(localStorage, TEAM, list);
      return { name: r.name, plan: chosen, until };
    },
    async buildMembersFile(data) {
      const list = Auth.team();
      if (!list.length) throw new Error('Add at least one member first.');
      const content = random(32);
      const users = [];
      for (const u of list) users.push(Object.assign({ id: await userId(u.name), role: u.role, salt: u.salt, key: await seal(unb64(u.bits), content) }, u.until ? terms(u) : {}));
      const out = { v: 1, made: new Date().toISOString().slice(0, 10), users, data: await seal(content, enc.encode(JSON.stringify(data))) };
      return '/* Made by Admin > Members & publish. Premium content is encrypted. */\nwindow.MEMBERS = ' + JSON.stringify(out) + ';\n';
    }
  };

  /* ---------- content added or edited by the admin ---------- */
  const empty = () => ({ items: [], text: {}, hidden: [], shop: {} });
  let local = Object.assign(empty(), read(localStorage, CONTENT) || {});
  const published = () => Object.assign(empty(), window.PUBLISHED || {});
  function fileDb() {
    return new Promise((res, rej) => {
      const q = indexedDB.open('drshare-bronch-files', 1);
      q.onupgradeneeded = () => q.result.createObjectStore('files');
      q.onsuccess = () => res(q.result);
      q.onerror = () => rej(q.error);
    });
  }
  const tx = async (mode, work) => {
    const db = await fileDb();
    return new Promise((res, rej) => {
      const t = db.transaction('files', mode), q = work(t.objectStore('files'));
      t.oncomplete = () => res(q.result);
      t.onerror = t.onabort = () => rej(t.error);
    });
  };
  const Content = {
    local: () => local,
    save() { return write(localStorage, CONTENT, local); },
    replace(data) { local = Object.assign(empty(), data); return Content.save(); },
    hidden: () => published().hidden.concat(local.hidden),
    /* what the Buy page shows: price, how to pay, contact link (written by the admin, never invented) */
    shop: () => Object.assign({}, published().shop, local.shop),
    setShop(value) { local.shop = value; return Content.save(); },
    /* wording changes made by the admin: text['patho:tumour'] = {name:[..], clue:[..]} */
    text: key => Object.assign({}, published().text[key], local.text[key]),
    setText(key, value) { if (value) local.text[key] = value; else delete local.text[key]; return Content.save(); },
    items(type) {
      const byId = new Map();
      const paid = Auth.premiumData();
      published().items.concat(paid ? paid.items : [], local.items).forEach(x => byId.set(x.id, x));
      const gone = new Set(Content.hidden());
      return [...byId.values()].filter(x => (!type || x.type === type) && !gone.has(x.id) && (!x.premium || Auth.premium()));
    },
    put(item) {
      const i = local.items.findIndex(x => x.id === item.id);
      if (i < 0) local.items.push(item); else local.items[i] = item;
      local.hidden = local.hidden.filter(x => x !== item.id);
      return Content.save();
    },
    remove(id) {
      local.items = local.items.filter(x => x.id !== id);
      if (published().items.some(x => x.id === id) && !local.hidden.includes(id)) local.hidden.push(id);
      return Content.save();
    },
    hide(id, on) { local.hidden = local.hidden.filter(x => x !== id); if (on) local.hidden.push(id); return Content.save(); },
    publishedFile(extra) {
      const p = published(), items = new Map();
      p.items.concat(local.items.filter(x => !x.premium)).forEach(x => items.set(x.id, x));
      const hidden = [...new Set(Content.hidden())];
      const out = { items: [...items.values()].filter(x => !hidden.includes(x.id) && !x.premium).map(x => Object.assign({}, x, { file: undefined })), text: Object.assign({}, p.text, local.text), hidden, shop: Content.shop(), cards: extra.cards, reviewed: extra.reviewed };
      return '/* Made by Admin > Members & publish. Free content that everyone sees. */\nwindow.PUBLISHED = ' + JSON.stringify(out) + ';\n';
    },
    premiumItems: () => local.items.filter(x => x.premium),
    async putFile(file) { const key = 'f' + Date.now() + Math.floor(Math.random() * 1e6); await tx('readwrite', s => s.put(file, key)); return key; },
    getFile: key => tx('readonly', s => s.get(key)),
    removeFile: key => tx('readwrite', s => s.delete(key))
  };

  if (isLocal()) {
    /* only on the admin's own computer: the unlocked premium source is never on the website */
    const tag = document.createElement('script');
    tag.src = 'premium-source.js';
    tag.onerror = () => tag.remove();
    tag.onload = changed;
    document.head.appendChild(tag);
  }

  window.Auth = Auth;
  window.Content = Content;
})();
