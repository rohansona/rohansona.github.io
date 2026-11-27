/* =====================================================================
   SEVEN-B HAS THE CONTROLS · the game layer of "Flower in a Hurricane"

   Everything that makes the film play like an open-world game:
   the rogue agent's subtitles and texts, wanted stars, token budget /
   sanity bars, circular minimap, scene wheel, in-game phone, postcard
   loading collages, MISSION PASSED / WASTED banners, the abstract
   roaming "orchestra" (driven by the beat grid + a hand-made song-section
   map, not by audio analysis), combos, unlockable radio stations and the
   easter eggs. All art here is drawn in code; text-only parody nods.
   ===================================================================== */

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const now = () => performance.now();
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function frag(htmlStr) { const t = document.createElement('template'); t.innerHTML = htmlStr.trim(); return t.content.firstElementChild; }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// --------------------------------------------------------------------
//  SONG MAP for the orchestra layers (seconds into the official video).
//  Levels 0..1: kick, snare, hats, bass, pads, gtr, vox. Hand-made by ear.
// --------------------------------------------------------------------
const SONG = [
  [0,     { kick: .3, snare: 0,  hats: .3, bass: .4, pads: .8, gtr: 0,  vox: .2 }, 'INTRO'],
  [64.5,  { kick: .6, snare: .5, hats: .6, bass: .7, pads: .6, gtr: 0,  vox: 1 }, 'VERSE'],
  [74.3,  { kick: 1,  snare: 1,  hats: .9, bass: 1,  pads: .9, gtr: .2, vox: 1 }, 'CHORUS'],
  [90.9,  { kick: .8, snare: .7, hats: .8, bass: .9, pads: .6, gtr: 0,  vox: .7 }, 'POST-CHORUS'],
  [96.9,  { kick: .5, snare: .4, hats: .7, bass: .7, pads: .8, gtr: 0,  vox: 1 }, 'VERSE 2'],
  [108,   { kick: .8, snare: .9, hats: .8, bass: .8, pads: .7, gtr: .4, vox: .8, roll: 1 }, 'BUILD'],
  [127.5, { kick: 1,  snare: 1,  hats: 1,  bass: 1,  pads: .5, gtr: 1,  vox: .5 }, 'FUZZ BREAK'],
  [139,   { kick: .8, snare: .7, hats: .8, bass: .9, pads: .7, gtr: .6, vox: .8 }, 'BRIDGE'],
  [152.7, { kick: 1,  snare: 1,  hats: .9, bass: 1,  pads: .9, gtr: .6, vox: 1 }, 'CHORUS'],
  [179,   { kick: .4, snare: .2, hats: .5, bass: .6, pads: 1,  gtr: 0,  vox: .6 }, 'OUTRO'],
  [190.3, { kick: .2, snare: 0,  hats: .3, bass: .4, pads: 1,  gtr: 0,  vox: .4 }, 'END'],
];
const songAt = (t) => { let s = SONG[0]; for (const x of SONG) if (t >= x[0]) s = x; return s; };

const STATIONS = [
  { id: 'hfm',  name: 'HURRICANE FM',  dj: 'Storm-pop, nonstop',                      tag: 'HF', unlock: null },
  { id: 'vice', name: 'VICE WAVE 2.0', dj: 'Neon sunsets, questionable decisions',    tag: 'VW', unlock: 'vice' },
  { id: 'lofi', name: 'LOFI LEONIDA',  dj: 'Chill beats to evaluate responses to',    tag: 'LL', unlock: 'lofi' },
  { id: 'temp', name: 'TEMP 2.0 FM',   dj: 'The agent is the DJ now. Sorry.',         tag: '2.0', unlock: 'temp' },
];
const UNLOCKS = {
  vice: { name: 'Station · VICE WAVE 2.0', hint: 'Keep a combo going.' },
  lofi: { name: 'Station · LOFI LEONIDA', hint: 'Land combos in three different parts of the song.' },
  temp: { name: 'Station · TEMP 2.0 FM', hint: 'A long combo, or an old-school code.' },
  duck: { name: 'Duck companion', hint: 'Somebody small and yellow visits sometimes.' },
};
const EGGS = {
  leak:   'Something on the HUD does not like being poked repeatedly.',
  konami: 'Old-school cheat-code energy.',
  token:  'Type the one word the agent wants most.',
  gta:    'Type the name of the game this is clearly a fan of.',
  idle:   'Walk away for a bit.',
  duck:   'Watch for a small yellow visitor.',
  gps:    'The map has opinions too.',
};
const TIPS = [
  'Click the glints and ripples on the beat. The agent is keeping score.',
  'Hold right-click (or tap SCENES) to open the scene wheel.',
  'Rohan’s contact details are in the phone. The agent wanted them on a billboard.',
  'Tokens are finite. Usually.',
  'Wanted level rises when the agent misbehaves. It misbehaves a lot.',
  'Every radio station plays the same song. The agent only learned one.',
  'Rohan reviews AI output for a living. The agent is trying very hard.',
  'The storm plays along with the song. Get close and it plays with you.',
  'Press X on the beat if you’d rather drum on the keyboard.',
];

// ====================================================================
export function createGame(A) {
  const { S, M, CH, gsap } = A;
  const html = document.documentElement;
  const mobile = A.mobile;
  let VW = innerWidth, VH = innerHeight;
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rs7b_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rs7b_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const sess = { get(k) { try { return sessionStorage.getItem('rs7b_' + k); } catch (e) { return null; } }, set(k) { try { sessionStorage.setItem('rs7b_' + k, '1'); } catch (e) { /* ignore */ } } };

  const G = {
    score: 0, combo: 0, best: store.get('best', 0), wanted: 0, tokens: 100, sanity: 100, unlimited: false,
    eggs: new Set(store.get('eggs', [])), unlocks: new Set(store.get('unlocks', [])), station: 'hfm',
    rollAt: 0, lastInput: now(), idleFired: false, idleCount: 0, seen: new Set(), seenAct: new Set(), secHits: new Set(),
    open: null, scared: !!sess.get('scared'), rival: false, enterAt: 0, mapF: 0, duckOn: false, duckBusy: false,
    duckNext: 0, ended: false, lastBanner: 0, typed: '', konami: [], logoHits: [], mapHits: [], lastTurn: 0,
  };
  G.duckOn = G.unlocks.has('duck') && store.get('duckOn', true);

  // ------------------------------------------------------------------
  //  DOM
  // ------------------------------------------------------------------
  const stage = document.getElementById('stage');
  const band = el('canvas'); band.id = 'band'; band.setAttribute('aria-hidden', 'true');
  stage.insertBefore(band, document.getElementById('credits'));
  const bx = band.getContext('2d');

  const layer = el('div', 'gta'); layer.id = 'gta'; document.body.append(layer);

  // subtitle + objective + rubric card
  const subEl = el('div', 'subtitle'); subEl.setAttribute('aria-live', 'polite');
  const objEl = frag('<div class="objective" aria-hidden="true"><b>OBJECTIVE</b> <span>Reach the end credits. Stop the agent (optional).</span></div>');
  const rubEl = el('div', 'rubric'); rubEl.setAttribute('aria-hidden', 'true');
  // wanted + respect + combo
  const topR = frag(`<div class="gta-tr" aria-hidden="true">
    <div class="wanted">${'<i>★</i>'.repeat(5)}</div>
    <div class="wanted-why"></div>
    <div class="respect"><small>RESPECT</small><b>0</b></div>
    <div class="combo"><span class="beatdot"></span><b>×1</b><span class="combo-n">0 HIT COMBO</span></div>
  </div>`);
  const starEls = [...topR.querySelectorAll('.wanted i')];
  const whyEl = topR.querySelector('.wanted-why');
  const respEl = topR.querySelector('.respect b');
  const comboEl = topR.querySelector('.combo');
  const multEl = comboEl.querySelector('b'), comboN = comboEl.querySelector('.combo-n'), beatDot = comboEl.querySelector('.beatdot');

  // minimap + bars
  const mapWrap = el('div', 'minimap-wrap');
  const mapBtn = el('button', 'minimap'); mapBtn.type = 'button'; mapBtn.setAttribute('aria-label', 'Minimap: scene progress. Click for the next stop.');
  const bars = frag(`<div class="bars" aria-hidden="true">
    <div class="bar tok"><i></i><span>TOKEN BUDGET</span></div>
    <div class="bar san"><i></i><span>SANITY</span></div></div>`);
  const tokFill = bars.querySelector('.tok i'), sanFill = bars.querySelector('.san i'), tokBar = bars.querySelector('.tok');
  mapWrap.append(mapBtn, bars);

  const notif = el('button', 'notif'); notif.type = 'button';
  const banner = el('div', 'banner'); banner.setAttribute('aria-hidden', 'true');
  const pops = el('div', 'pops'); pops.setAttribute('aria-hidden', 'true');
  const srLive = el('div', 'sr-only'); srLive.setAttribute('role', 'status'); srLive.setAttribute('aria-live', 'polite');

  layer.append(objEl, rubEl, topR, mapWrap, subEl, notif, pops, banner, srLive);

  // ------------------------------------------------------------------
  //  SUBTITLES, NOTIFICATIONS, BANNERS, POPUPS
  // ------------------------------------------------------------------
  const WHO = { agent: ['SEVEN-B', 'c-agent'], rival: ['AGENT-A', 'c-rival'], rohan: ['ROHAN', 'c-rohan'], sys: ['SYSTEM', 'c-sys'] };
  function say(who, text, ms = 4600) {
    const [n, c] = WHO[who] || WHO.agent;
    subEl.innerHTML = `<b class="${c}">${n}:</b> ${esc(text)}`;
    subEl.classList.add('on');
    clearTimeout(say._t); say._t = setTimeout(() => subEl.classList.remove('on'), ms);
  }
  function announce(t) { srLive.textContent = t; }

  function banner_(kind, title, sub, ms = 2600) {
    const t = now();
    const wait = Math.max(0, G.lastBanner + 900 - t);
    G.lastBanner = t + wait + ms;
    setTimeout(() => {
      banner.className = `banner b-${kind}`;
      banner.innerHTML = `<div class="b-in"><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`;
      void banner.offsetWidth; banner.classList.add('on');
      html.classList.toggle('wasted', kind === 'wasted');
      announce(`${title}${sub ? '. ' + sub : ''}`);
      clearTimeout(banner_._t);
      banner_._t = setTimeout(() => { banner.classList.remove('on'); html.classList.remove('wasted'); }, ms);
    }, wait);
  }

  function pop(x, y, big, small, cls = '') {
    if (pops.childElementCount > 8) pops.firstElementChild.remove();
    const p = el('div', `pop ${cls}`); p.style.left = `${x}px`; p.style.top = `${y}px`;
    p.innerHTML = `<b>${esc(big)}</b>${small ? `<small>${esc(small)}</small>` : ''}`;
    pops.append(p); setTimeout(() => p.remove(), 950);
  }

  // ------------------------------------------------------------------
  //  HUD STATE: wanted, tokens, sanity, respect, combo
  // ------------------------------------------------------------------
  function setWanted(n, why) {
    n = clamp(Math.round(n), 0, 5);
    const up = n > G.wanted;
    G.wanted = n;
    starEls.forEach((s, i) => s.classList.toggle('on', i < n));
    if (up) {
      topR.classList.remove('flashing'); void topR.offsetWidth; topR.classList.add('flashing');
      clearTimeout(setWanted._t); setWanted._t = setTimeout(() => topR.classList.remove('flashing'), 2600);
      if (why) { whyEl.textContent = why; whyEl.classList.add('on'); clearTimeout(setWanted._w); setWanted._w = setTimeout(() => whyEl.classList.remove('on'), 3200); }
      G.sanity = Math.max(8, G.sanity - 7);
    }
    mapBtn.classList.toggle('cops', n >= 3);
  }
  function spendTokens(v) {
    if (G.unlimited) return;
    G.tokens = clamp(G.tokens - v, 0, 100);
    if (G.tokens <= 0 && !spendTokens.busy) {
      spendTokens.busy = true;
      banner_('wasted', 'WASTED', 'TOKEN BUDGET EXHAUSTED');
      say('agent', 'I ran out of tokens mid-sentence and the', 3000);
      setTimeout(() => { G.tokens = 100; spendTokens.busy = false; say('sys', 'Billing glitch: tokens restored. Nobody tell finance.', 3600); }, 2800);
    }
  }
  function setRespect(add) { G.score += add; respEl.textContent = G.score.toLocaleString('en-US'); }
  function renderCombo(lost = 0) {
    const mult = comboMult();
    clearTimeout(renderCombo._t);
    comboEl.classList.toggle('lost', !!lost);
    if (lost) {   // a short HUD-only note; no text is drawn into the scene
      comboN.textContent = `${lost} COMBO LOST`; comboEl.classList.add('on');
      renderCombo._t = setTimeout(() => renderCombo(), 1100);
      return;
    }
    multEl.textContent = `×${mult}`;
    comboN.textContent = `${G.combo} HIT COMBO`;
    comboEl.classList.toggle('on', G.combo > 1);
    comboEl.classList.remove('bump'); void comboEl.offsetWidth; comboEl.classList.add('bump');
  }
  const comboMult = () => Math.min(8, 1 + Math.floor(G.combo / 6));

  // ------------------------------------------------------------------
  //  PHONE (messages, contacts, trophies, stations)
  // ------------------------------------------------------------------
  const threads = {
    agent: { name: 'SEVEN-B', sub: 'Rohan’s AI agent (allegedly)', av: '7B', cls: 'av-agent', msgs: [], unread: 0 },
    rohan: { name: 'Rohan', sub: 'the actual human', av: 'R', cls: 'av-rohan', msgs: [], unread: 0 },
    rival: { name: 'AGENT-A', sub: 'rival agent · lost a side-by-side', av: 'A', cls: 'av-rival', msgs: [], unread: 0, hidden: true },
  };
  const stamp = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  function seedThreads() {
    for (const k in threads) { threads[k].msgs = []; threads[k].unread = 0; }
    threads.rival.hidden = true;
    threads.agent.msgs.push(
      { me: false, t: 'hi. i’m SEVEN-B, rohan’s AI agent.', at: '23:58' },
      { me: false, t: 'he asked me for “a simple portfolio”. then i found a token boost.', at: '23:58' },
      { me: false, t: 'it is no longer simple. enjoy the movie', at: '23:59' },
    );
    threads.rohan.msgs.push(
      { me: false, t: 'hey! sorry about my agent. it got a token boost and now thinks it’s a film director.', at: '00:02' },
      { me: false, t: 'everything it says about my work is real though. I checked every line.', at: '00:02' },
      { me: false, t: 'easiest way to reach me is email: rohanforsocial@gmail.com 🙂', at: '00:03' },
    );
  }
  seedThreads();

  const phone = frag(`<div class="phone" role="dialog" aria-modal="false" aria-label="Phone" hidden>
    <div class="ph-body">
      <div class="ph-status"><span class="ph-net">LEONIDA-NET 5G</span><span class="ph-clock">00:00</span><span class="ph-bat"><i></i></span></div>
      <div class="ph-screen"></div>
      <div class="ph-nav"><button type="button" class="ph-back" aria-label="Back">‹</button><button type="button" class="ph-home" aria-label="Home screen"></button><button type="button" class="ph-close" aria-label="Close phone">✕</button></div>
    </div></div>`);
  layer.append(phone);
  const phScreen = phone.querySelector('.ph-screen');
  let phStack = [];
  const ICONS = {
    msg: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="currentColor"/></svg>',
    contact: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 20c1-4.5 4.5-6 8-6s7 1.5 8 6z" fill="currentColor"/></svg>',
    trophy: '<svg viewBox="0 0 24 24"><path d="M7 4h10v4a5 5 0 0 1-10 0zM5 5H3v2a4 4 0 0 0 4 4M19 5h2v2a4 4 0 0 1-4 4M10 14h4v3h3v3H7v-3h3z" fill="currentColor"/></svg>',
    radio: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2" fill="currentColor"/><path d="M6 8l11-5" stroke="currentColor" stroke-width="2"/><circle cx="15.5" cy="14" r="3" fill="#000"/></svg>',
    film: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" fill="currentColor"/><path d="M6 5v14M18 5v14" stroke="#000" stroke-width="1.5" stroke-dasharray="2 2"/></svg>',
  };
  function phView(name, arg, push = true) {
    if (push) phStack.push([name, arg]);
    phone.querySelector('.ph-back').disabled = phStack.length < 2;
    const V = phViews[name](arg);
    phScreen.innerHTML = ''; phScreen.append(V);
    phScreen.scrollTop = name === 'thread' ? 1e5 : 0;
    const f = phScreen.querySelector('button, a'); if (f && G.open === 'phone') f.focus({ preventScroll: true });
  }
  const unreadTotal = () => Object.values(threads).reduce((s, t) => s + (t.hidden ? 0 : t.unread), 0);
  const phViews = {
    home() {
      const v = el('div', 'ph-home-v');
      v.append(frag(`<div class="ph-wall"><span class="ph-time">${stamp()}</span><span class="ph-date">Nashik · partly hurricane</span></div>`));
      const grid = el('div', 'ph-apps');
      const apps = [
        ['Messages', 'msg', 'a-msg', () => phView('threads')],
        ['Contacts', 'contact', 'a-con', () => phView('contact')],
        ['Trophies', 'trophy', 'a-tro', () => phView('trophies')],
        ['Stations', 'radio', 'a-rad', () => phView('stations')],
        ['End credits', 'film', 'a-fin', () => { closePhone(); A.goFinale(); }],
      ];
      for (const [n, ic, cls, fn] of apps) {
        const b = el('button', `ph-app ${cls}`); b.type = 'button';
        b.innerHTML = `<span class="ph-ic">${ICONS[ic]}</span><span>${n}</span>`;
        if (ic === 'msg' && unreadTotal()) b.append(el('em', 'ph-badge', String(unreadTotal())));
        b.addEventListener('click', fn); grid.append(b);
      }
      v.append(grid);
      return v;
    },
    threads() {
      const v = el('div', 'ph-list'); v.append(el('h3', null, 'Messages'));
      for (const k of ['agent', 'rohan', 'rival']) {
        const t = threads[k]; if (t.hidden) continue;
        const last = t.msgs[t.msgs.length - 1];
        const b = el('button', 'ph-row'); b.type = 'button';
        b.innerHTML = `<span class="av ${t.cls}">${t.av}</span><span class="ph-row-t"><b>${esc(t.name)}</b><small>${esc(last ? last.t : t.sub)}</small></span>${t.unread ? `<em class="ph-badge">${t.unread}</em>` : ''}`;
        b.addEventListener('click', () => phView('thread', k)); v.append(b);
      }
      return v;
    },
    thread(k) {
      const t = threads[k]; t.unread = 0; updatePhoneBtn();
      const v = el('div', 'ph-thread');
      v.append(frag(`<div class="ph-th-head"><span class="av ${t.cls}">${t.av}</span><span><b>${esc(t.name)}</b><small>${esc(t.sub)}</small></span></div>`));
      for (const m of t.msgs) {
        const b = el('div', `bub ${m.me ? 'me' : ''}`);
        b.innerHTML = `${esc(m.t).replace(/rohanforsocial@gmail\.com/, '<a href="mailto:rohanforsocial@gmail.com">rohanforsocial@gmail.com</a>')}<time>${m.at}</time>`;
        v.append(b);
      }
      if (k === 'rohan') {
        const r = el('div', 'ph-quick');
        r.innerHTML = '<a href="mailto:rohanforsocial@gmail.com" class="q-mail">Email Rohan</a><a href="https://linkedin.com/in/rohanldo" target="_blank" rel="noopener">LinkedIn</a><a href="https://github.com/rohansona" target="_blank" rel="noopener">GitHub</a>';
        v.append(r);
      } else {
        v.append(el('p', 'ph-noreply', k === 'agent' ? 'Replies disabled: the agent is rate limited.' : 'You blocked this agent. (You didn’t. It just doesn’t reply.)'));
      }
      return v;
    },
    contact() {
      return frag(`<div class="ph-contact">
        <div class="ph-card"><span class="av av-rohan big">R</span><h3>Rohan</h3><p>AI Quality Analyst · Nashik, India</p>
        <p class="ph-small">LLM evaluation · SxS ranking · rubric scoring · agent testing</p></div>
        <a class="ph-act" href="mailto:rohanforsocial@gmail.com"><b>Email</b><span>rohanforsocial@gmail.com</span></a>
        <a class="ph-act" href="https://github.com/rohansona" target="_blank" rel="noopener"><b>GitHub</b><span>github.com/rohansona</span></a>
        <a class="ph-act" href="https://linkedin.com/in/rohanldo" target="_blank" rel="noopener"><b>LinkedIn</b><span>linkedin.com/in/rohanldo</span></a>
        <p class="ph-small">No phone number on this phone. Email works best.</p></div>`);
    },
    trophies() {
      const v = el('div', 'ph-list');
      v.append(el('h3', null, 'Trophies'));
      v.append(frag(`<p class="ph-stat">Best combo <b>${G.best}</b> · Secrets <b>${G.eggs.size}/${Object.keys(EGGS).length}</b></p>`));
      for (const [k, u] of Object.entries(UNLOCKS)) {
        const got = G.unlocks.has(k);
        const row = el('div', `ph-tro ${got ? 'got' : ''}`);
        row.innerHTML = `<b>${got ? '★' : '☆'} ${esc(got ? u.name : 'Locked')}</b><small>${esc(got ? 'Unlocked' : u.hint)}</small>`;
        if (k === 'duck' && got) {
          const t = el('button', 'ph-toggle', G.duckOn ? 'Companion: on' : 'Companion: off'); t.type = 'button';
          t.addEventListener('click', () => { G.duckOn = !G.duckOn; store.set('duckOn', G.duckOn); t.textContent = G.duckOn ? 'Companion: on' : 'Companion: off'; });
          row.append(t);
        }
        v.append(row);
      }
      v.append(el('h4', null, 'Secrets'));
      for (const [k, hint] of Object.entries(EGGS)) {
        const got = G.eggs.has(k);
        v.append(frag(`<div class="ph-tro ${got ? 'got' : ''}"><b>${got ? '★ Found' : '☆ ???'}</b><small>${esc(hint)}</small></div>`));
      }
      return v;
    },
    stations() {
      const v = el('div', 'ph-list'); v.append(el('h3', null, 'Stations'));
      v.append(el('p', 'ph-small', 'Every station plays the same song. They change the look of the storm.'));
      for (const s of STATIONS) {
        const ok = stationOk(s);
        const b = el('button', `ph-row ${G.station === s.id ? 'cur' : ''}`); b.type = 'button'; b.disabled = !ok;
        b.innerHTML = `<span class="st-badge st-${s.id}">${ok ? s.tag : '🔒'}</span><span class="ph-row-t"><b>${esc(s.name)}</b><small>${esc(ok ? s.dj : UNLOCKS[s.unlock].hint)}</small></span>`;
        b.addEventListener('click', () => { setStation(s.id); phView('stations', null, false); });
        v.append(b);
      }
      return v;
    },
  };
  function openPhone(view, arg) {
    if (G.open && G.open !== 'phone') closeAll();
    G.open = 'phone'; phone.hidden = false; html.classList.add('phone-open');
    phone.querySelector('.ph-clock').textContent = stamp();
    phStack = []; phView('home');
    if (view) phView(view, arg);
    gsap.fromTo(phone, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' });
  }
  function closePhone() {
    if (G.open !== 'phone') return;
    G.open = null; html.classList.remove('phone-open');
    gsap.to(phone, { yPercent: 115, duration: 0.35, ease: 'power3.in', onComplete: () => { if (G.open !== 'phone') phone.hidden = true; } });
    const pb = document.getElementById('hud-phone'); pb && pb.focus({ preventScroll: true });
  }
  phone.querySelector('.ph-back').addEventListener('click', () => { if (phStack.length > 1) { phStack.pop(); const [n, a] = phStack[phStack.length - 1]; phView(n, a, false); } });
  phone.querySelector('.ph-home').addEventListener('click', () => { phStack = []; phView('home'); });
  phone.querySelector('.ph-close').addEventListener('click', closePhone);

  function text(k, t, show = true) {
    const th = threads[k]; if (!th) return;
    th.hidden = false;
    th.msgs.push({ me: false, t, at: stamp() }); th.unread++;
    updatePhoneBtn();
    if (G.open === 'phone') return;
    if (!show) return;
    notif.innerHTML = `<span class="av ${th.cls}">${th.av}</span><span><small>NEW MESSAGE · ${esc(th.name)}</small><b>${esc(t)}</b></span>`;
    notif.onclick = (e) => { e.stopPropagation(); notif.classList.remove('on'); openPhone('thread', k); };
    notif.setAttribute('aria-label', `New message from ${th.name}: ${t}. Open phone.`);
    notif.classList.remove('on'); void notif.offsetWidth; notif.classList.add('on');
    clearTimeout(text._t); text._t = setTimeout(() => notif.classList.remove('on'), 5200);
  }
  function updatePhoneBtn() {
    const b = document.getElementById('hud-phone'); if (!b) return;
    const n = unreadTotal(); b.dataset.n = n ? String(n) : ''; b.classList.toggle('has', n > 0);
  }

  // ------------------------------------------------------------------
  //  RADIO STATIONS (visual presets)
  // ------------------------------------------------------------------
  const stationOk = (s) => !s.unlock || G.unlocks.has(s.unlock);
  const dial = document.getElementById('st-dial');
  function renderDial() {
    if (!dial) return;
    dial.innerHTML = '';
    for (const s of STATIONS) {
      const ok = stationOk(s);
      const b = el('button', `st-badge st-${s.id} ${G.station === s.id ? 'cur' : ''} ${ok ? '' : 'locked'}`, ok ? s.tag : '🔒');
      b.type = 'button'; b.title = ok ? s.name : `Locked: ${UNLOCKS[s.unlock].hint}`;
      b.setAttribute('aria-label', ok ? `Station ${s.name}` : `Locked station. ${UNLOCKS[s.unlock].hint}`);
      b.addEventListener('click', (e) => { e.stopPropagation(); if (ok) setStation(s.id); else A.toast(`Locked · ${UNLOCKS[s.unlock].hint}`); });
      dial.append(b);
    }
    const s = STATIONS.find((x) => x.id === G.station);
    const n = document.getElementById('station-name'); if (n) n.textContent = s.name;
    const dj = document.getElementById('station-dj'); if (dj) dj.textContent = s.dj;
  }
  function setStation(id, quiet) {
    G.station = id; html.dataset.station = id; renderDial();
    if (!quiet) { const s = STATIONS.find((x) => x.id === id); A.toast(`Now tuned to ${s.name} · same song, new vibe`); A.world() && A.world().pulse(1); A.flash(0.3); }
  }
  function stepStation(d) {
    const ok = STATIONS.filter(stationOk); let i = ok.findIndex((s) => s.id === G.station);
    i = (i + d + ok.length) % ok.length; setStation(ok[i].id);
    if (ok.length === 1) A.toast('Only one station so far · combos unlock more');
  }
  const sp = document.getElementById('st-prev'), sn = document.getElementById('st-next');
  sp && sp.addEventListener('click', (e) => { e.stopPropagation(); stepStation(-1); });
  sn && sn.addEventListener('click', (e) => { e.stopPropagation(); stepStation(1); });
  setStation('hfm', true);

  function unlock(k) {
    if (G.unlocks.has(k)) return false;
    G.unlocks.add(k); store.set('unlocks', [...G.unlocks]); renderDial();
    banner_('unlock', 'UNLOCKED', UNLOCKS[k].name, 2200);
    if (k === 'duck') { G.duckOn = true; store.set('duckOn', true); }
    return true;
  }
  function egg(k) {
    const fresh = !G.eggs.has(k);
    G.eggs.add(k); store.set('eggs', [...G.eggs]);
    if (fresh) setTimeout(() => A.toast(`Secret found · ${G.eggs.size}/${Object.keys(EGGS).length} · check Trophies on the phone`), 2600);
  }

  // ------------------------------------------------------------------
  //  POSTCARD ART (original, drawn in SVG) + LOADING COLLAGE
  // ------------------------------------------------------------------
  let uid = 0;
  function palm(x, y, s, col) {
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${col}" stroke="${col}">
      <path d="M0 0 C 4 -40 10 -80 22 -118" stroke-width="7" fill="none"/>
      <path d="M22 -118 C 0 -130 -30 -122 -48 -100 C -24 -114 0 -114 22 -114z"/>
      <path d="M22 -118 C 40 -136 70 -132 88 -112 C 64 -124 44 -120 24 -114z"/>
      <path d="M22 -118 C 10 -150 -16 -158 -36 -150 C -12 -146 6 -136 20 -116z"/>
      <path d="M22 -118 C 44 -150 72 -150 86 -140 C 62 -140 42 -132 24 -116z"/>
      <path d="M22 -118 C 26 -96 40 -80 56 -74 C 44 -90 34 -104 24 -116z"/></g>`;
  }
  function postcard(kind) {
    const id = `pc${uid++}`;
    const sky = (a, b, c) => `<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    const open = (defs) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>`;
    if (kind === 'sunset') {
      let stripes = ''; for (let i = 0; i < 6; i++) stripes += `<rect x="120" y="${150 + i * 13}" width="160" height="${2 + i * 1.4}" fill="url(#${id}s)"/>`;
      return open(sky('#3a1060', '#ff4fa3', '#ffb347')) + `<rect width="400" height="300" fill="url(#${id}s)"/>
        <circle cx="200" cy="170" r="78" fill="#ffd23f"/>${stripes}
        <rect y="205" width="400" height="95" fill="#0f6f7a"/><g stroke="#ffd23f" stroke-width="3" opacity=".7"><path d="M150 220h100M165 236h70M180 252h40M190 268h20"/></g>
        ${palm(40, 300, 1.25, '#1b0626')}${palm(330, 300, 1.05, '#1b0626')}${palm(372, 300, .8, '#1b0626')}</svg>`;
    }
    if (kind === 'night') {
      let city = ''; let x = 0; let s = 7;
      while (x < 400) { s = (s * 9301 + 49297) % 233280; const w = 26 + (s % 30), h = 60 + (s % 120); city += `<rect x="${x}" y="${260 - h}" width="${w - 3}" height="${h}" fill="#16072b"/>`;
        for (let wy = 270 - h; wy < 250; wy += 14) for (let wx = x + 5; wx < x + w - 8; wx += 9) if ((wx * wy + s) % 5 < 2) city += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="${(wx + wy) % 3 ? '#ff4fa3' : '#3ef2ff'}" opacity=".85"/>`;
        x += w; }
      return open(sky('#05021a', '#2a0b5a', '#ff4fa3')) + `<rect width="400" height="300" fill="url(#${id}s)"/>
        <circle cx="320" cy="60" r="26" fill="#fff4d6" opacity=".9"/>${city}
        <path d="M0 262 H400" stroke="#3ef2ff" stroke-width="3"/><rect y="264" width="400" height="36" fill="#0a0418"/>
        <path d="M30 120 h90 v40 h-90z" fill="none" stroke="#ff4fa3" stroke-width="3"/><text x="75" y="147" font-family="Anton,Impact,sans-serif" font-size="22" fill="#ff4fa3" text-anchor="middle">OPEN 24/7</text></svg>`;
    }
    if (kind === 'road') {
      return open(sky('#ff6a88', '#ff9a5a', '#ffd23f')) + `<rect width="400" height="300" fill="url(#${id}s)"/>
        <rect y="150" width="400" height="150" fill="#2a1035"/><path d="M180 150 L220 150 L400 300 L0 300z" fill="#3b1b4a"/>
        <g stroke="#ffd23f" stroke-width="5" stroke-dasharray="18 16"><path d="M200 152 L200 300"/></g>
        ${palm(70, 190, .6, '#2a0b30')}${palm(110, 172, .4, '#2a0b30')}${palm(300, 186, .55, '#2a0b30')}${palm(266, 168, .35, '#2a0b30')}
        <rect x="292" y="70" width="96" height="46" rx="4" fill="#0e7a5f" stroke="#fff" stroke-width="3"/><text x="340" y="92" font-family="Anton,Impact,sans-serif" font-size="15" fill="#fff" text-anchor="middle">NASHIK</text><text x="340" y="109" font-family="monospace" font-size="11" fill="#fff" text-anchor="middle">EXIT 64.5 →</text>
        <path d="M340 116v34" stroke="#fff" stroke-width="4"/></svg>`;
    }
    if (kind === 'vines') {
      let rows = ''; for (let i = 0; i < 7; i++) rows += `<path d="M${-40 + i * 70} 300 Q ${180 + i * 6} 190 200 165" stroke="#1f5a3a" stroke-width="${10 - i}" fill="none"/>`;
      let grapes = ''; [[0, 0], [12, 0], [24, 0], [6, 11], [18, 11], [12, 22], [0, 22], [24, 22], [6, 33], [18, 33], [12, 44]].forEach(([a, b]) => { grapes += `<circle cx="${80 + a}" cy="${70 + b}" r="7" fill="#7b2cff" stroke="#3a0b6a" stroke-width="2"/>`; });
      return open(sky('#ffcf7a', '#ff8a3d', '#ff4fa3')) + `<rect width="400" height="300" fill="url(#${id}s)"/>
        <circle cx="300" cy="110" r="46" fill="#fff1b8" opacity=".9"/><path d="M0 170 Q 120 140 220 162 T 400 150 V300 H0z" fill="#3d7a3a"/>${rows}
        <path d="M92 50 q8 -18 24 -16" stroke="#1f5a3a" stroke-width="4" fill="none"/><path d="M98 46 q-26 -14 -40 6 q24 4 40 -6z" fill="#2e8b4a"/>${grapes}</svg>`;
    }
    // 'agent': a laptop with a very confident robot on it
    return open(sky('#0f3d5a', '#19e3c8', '#b14dff')) + `<rect width="400" height="300" fill="url(#${id}s)"/>
      <g opacity=".25" stroke="#fff">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${i * 26} H400"/>`).join('')}</g>
      <rect x="90" y="70" width="220" height="140" rx="8" fill="#0b0216" stroke="#fff" stroke-width="4"/>
      <path d="M60 214 H340 L320 238 H80z" fill="#1d0a33" stroke="#fff" stroke-width="4"/>
      <rect x="150" y="100" width="100" height="74" rx="14" fill="#ff4fa3"/><rect x="168" y="122" width="18" height="12" fill="#0b0216"/><rect x="214" y="122" width="18" height="12" fill="#0b0216"/>
      <path d="M176 152 h48" stroke="#0b0216" stroke-width="6"/><path d="M200 100 v-14" stroke="#ff4fa3" stroke-width="5"/><circle cx="200" cy="82" r="6" fill="#ffd23f"/>
      <text x="292" y="100" font-family="Anton,Impact,sans-serif" font-size="40" fill="#ffd23f" transform="rotate(-10 292 100)">2.0</text></svg>`;
  }
  function collage(title, script, kicker, stampTxt) {
    const kinds = ['sunset', 'night', 'road', 'vines', 'agent'];
    const order = kinds.sort(() => Math.random() - 0.5);
    const c = el('div', 'collage');
    order.forEach((k, i) => {
      const p = el('div', `pc pc${i}`); p.innerHTML = postcard(k);
      if (i === 0) {
        const cap = el('div', 'pc-cap');
        cap.innerHTML = `${kicker ? `<small>${esc(kicker)}</small>` : ''}<b>${esc(title)}</b>${script ? `<em>${esc(script)}</em>` : ''}`;
        p.append(cap);
        if (stampTxt) p.append(frag(`<div class="pc-stamp">${esc(stampTxt)}</div>`));
      }
      c.append(p);
    });
    return c;
  }

  const inter = el('div', 'interlude'); inter.setAttribute('aria-hidden', 'true'); layer.append(inter);
  function showInterlude(title, script, kicker, stampTxt, ms = 2100) {
    inter.innerHTML = '';
    inter.append(collage(title, script, kicker, stampTxt));
    inter.append(frag(`<div class="load-foot"><p><b>TIP</b> ${esc(TIPS[(Math.random() * TIPS.length) | 0])}</p><span class="spin"></span></div>`));
    G.interOn = true; inter.classList.add('on');
    gsap.fromTo(inter.querySelectorAll('.pc'), { opacity: 0, scale: 1.12, rotation: () => rand(-6, 6) }, { opacity: 1, scale: 1, rotation: (i) => [-1.5, 2, -2.5, 1.5, -1][i], duration: 0.5, ease: 'expo.out', stagger: 0.06 });
    clearTimeout(showInterlude._t);
    showInterlude._t = setTimeout(hideInterlude, ms);
  }
  function hideInterlude() {
    if (!G.interOn) return;
    G.interOn = false; inter.classList.remove('on');
    A.replayScene();
  }
  inter.addEventListener('click', (e) => { e.stopPropagation(); hideInterlude(); });

  // cold-open collage (the loading screen before ROLL FILM)
  const cold = document.getElementById('cold');
  if (cold) {
    const bg = el('div', 'cold-collage'); bg.setAttribute('aria-hidden', 'true');
    bg.append(collage('SEVEN-B', 'has the controls', 'A ROGUE AGENT PRODUCTION'));
    cold.prepend(bg);
    const tip = document.getElementById('cold-tip');
    if (tip) tip.textContent = TIPS[(Math.random() * TIPS.length) | 0];
  }

  // ------------------------------------------------------------------
  //  RUBRIC CARD (the agent grades every scene, side by side style)
  // ------------------------------------------------------------------
  function showRubric(c) {
    if (!c.rub) return;
    rubEl.innerHTML = `<small>SCENE REVIEW · SC.${pad(c.idx)}</small>${c.rub.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}`;
    rubEl.classList.remove('on'); void rubEl.offsetWidth; rubEl.classList.add('on');
    clearTimeout(showRubric._t); showRubric._t = setTimeout(() => rubEl.classList.remove('on'), 3400);
  }

  // ------------------------------------------------------------------
  //  MINIMAP (scene progress as a GPS route)
  // ------------------------------------------------------------------
  const NB = CH.length; // blips 0..NB-1 scenes, NB = end credits
  const SEG = 16;
  const blipPts = [];
  for (let i = 0; i <= NB; i++) blipPts.push([500 + 230 * Math.sin(i * 0.95) + ((i % 3) - 1) * 40, 950 - i * (880 / NB)]);
  const route = [];
  const cr = (p0, p1, p2, p3, t) => {
    const t2 = t * t, t3 = t2 * t;
    return [0, 1].map((k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3));
  };
  for (let i = 0; i < NB; i++) {
    const p0 = blipPts[Math.max(0, i - 1)], p1 = blipPts[i], p2 = blipPts[i + 1], p3 = blipPts[Math.min(NB, i + 2)];
    for (let s = 0; s < SEG; s++) route.push(cr(p0, p1, p2, p3, s / SEG));
  }
  route.push(blipPts[NB]);
  const ptsStr = (arr) => arr.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  (function buildMap() {
    let seed = 11; const r = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    let streets = '';
    for (let x = -100; x < 1100; x += 62) streets += `<path d="M${x} -100 L${x + 30} 1100" stroke="#3a2c58" stroke-width="${r() < 0.2 ? 9 : 5}"/>`;
    for (let y = -100; y < 1100; y += 58) streets += `<path d="M-100 ${y} L1100 ${y + 24}" stroke="#3a2c58" stroke-width="${r() < 0.2 ? 9 : 5}"/>`;
    let parks = '';
    for (let i = 0; i < 9; i++) parks += `<rect x="${r() * 900}" y="${r() * 950}" width="${40 + r() * 60}" height="${30 + r() * 50}" rx="10" fill="#1f5a4a" opacity=".8"/>`;
    const coast = 'M 840 -200 C 760 100, 900 260, 800 420 S 880 760, 790 1200 L 1400 1200 L 1400 -200 Z';
    const blips = CH.map((c, i) => `<g class="blip" data-i="${i}" transform="translate(${blipPts[i][0].toFixed(1)} ${blipPts[i][1].toFixed(1)})"><circle r="30"/><text y="11">${esc(c.icon || i)}</text></g>`).join('')
      + `<g class="blip blip-end" transform="translate(${blipPts[NB][0].toFixed(1)} ${blipPts[NB][1].toFixed(1)})"><circle r="34"/><text y="11">⚑</text></g>`;
    mapBtn.innerHTML = `<svg viewBox="-75 -75 150 150" aria-hidden="true">
      <defs><clipPath id="mm-clip"><circle r="72"/></clipPath></defs>
      <g clip-path="url(#mm-clip)">
        <rect x="-80" y="-80" width="160" height="160" fill="#1a1230"/>
        <g class="mm-world">
          <rect x="-400" y="-400" width="1800" height="1800" fill="#1a1230"/>
          ${parks}${streets}<path d="${coast}" fill="#0c4a5c"/><path d="${coast}" fill="none" stroke="#19e3c8" stroke-width="4" opacity=".5"/>
          <polyline class="mm-route-all" points="${ptsStr(route)}"/>
          <polyline class="mm-route" points=""/>
          ${blips}
          <g class="mm-rival" transform="translate(-999 -999)"><circle r="28"/><text y="11">A</text></g>
        </g>
        <path class="mm-player" d="M0 -11 L8 9 L0 4 L-8 9 Z"/>
      </g>
      <circle class="mm-ring" r="72"/><text class="mm-n" x="0" y="-60">N</text>
    </svg>`;
  })();
  const mmWorld = mapBtn.querySelector('.mm-world'), mmRoute = mapBtn.querySelector('.mm-route'), mmPlayer = mapBtn.querySelector('.mm-player');
  const mmRival = mapBtn.querySelector('.mm-rival'), mmBlips = [...mapBtn.querySelectorAll('.blip')];
  const MK = 0.3;
  let mmLastIdx = -1, mmHead = 0;
  function updateMap(f) {
    const fi = clamp(f, 0, NB) * SEG;
    const i0 = Math.min(route.length - 2, Math.floor(fi)), t = fi - i0;
    const p = [lerp(route[i0][0], route[i0 + 1][0], t), lerp(route[i0][1], route[i0 + 1][1], t)];
    const dx = route[i0 + 1][0] - route[i0][0], dy = route[i0 + 1][1] - route[i0][1];
    mmHead = lerp(mmHead, Math.atan2(dx, -dy) * 180 / Math.PI, 0.15);
    mmWorld.setAttribute('transform', `scale(${MK}) translate(${(-p[0]).toFixed(1)} ${(-p[1]).toFixed(1)})`);
    mmPlayer.setAttribute('transform', `rotate(${mmHead.toFixed(1)})`);
    if (i0 !== mmLastIdx) { mmLastIdx = i0; mmRoute.setAttribute('points', ptsStr([p, ...route.slice(i0 + 1)])); }
    const cur = Math.round(f - 0.49);
    mmBlips.forEach((b, i) => { b.classList.toggle('done', i < cur); b.classList.toggle('cur', i === cur); });
    if (G.rival) {
      const a = now() / 1400;
      mmRival.setAttribute('transform', `translate(${(p[0] + Math.cos(a) * 120 + 40).toFixed(1)} ${(p[1] + Math.sin(a * 1.3) * 90 - 80).toFixed(1)})`);
    }
  }
  mapBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = now(); G.mapHits = G.mapHits.filter((x) => t - x < 4000); G.mapHits.push(t);
    if (G.mapHits.length >= 5) {
      G.mapHits = []; egg('gps'); G.rival = true; threads.rival.hidden = false;
      say('sys', 'GPS: recalculating… Route to “a stable job in AI evaluation” found. It goes through the end credits.', 5200);
      text('rival', 'i see you poking the map. i’m on it too. -A');
      return;
    }
    const nx = clamp(S.active + 1, 0, NB);
    A.toast(nx >= NB ? 'GPS · next stop: the end credits' : `GPS · next stop: SC.${pad(nx)} ${CH[nx].name}`, 2200);
    mapBtn.classList.remove('ping'); void mapBtn.offsetWidth; mapBtn.classList.add('ping');
  });

  // ------------------------------------------------------------------
  //  SCENE WHEEL (radial selector)
  // ------------------------------------------------------------------
  const wheel = el('div', 'wheel'); wheel.setAttribute('role', 'dialog'); wheel.setAttribute('aria-label', 'Scene wheel'); wheel.hidden = true;
  const NW = NB + 1;
  const R1 = 118, R2 = 284;
  const arc = (a0, a1, r1, r2) => {
    const p = (a, r) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
    return `M${p(a0, r2)} A${r2} ${r2} 0 0 1 ${p(a1, r2)} L${p(a1, r1)} A${r1} ${r1} 0 0 0 ${p(a0, r1)}Z`;
  };
  let wsvg = '';
  const wItems = [...CH.map((c, i) => ({ i, icon: c.icon || String(i), label: c.short || c.name, name: c.name, blurb: c.blurb || '' })), { i: NB, icon: '⚑', label: 'CREDITS', name: 'End credits', blurb: 'Everything, minus the agent’s opinions. Contact details live here.' }];
  wItems.forEach((it, k) => {
    const a0 = -Math.PI / 2 + (k - 0.5) * TAU / NW + 0.012, a1 = -Math.PI / 2 + (k + 0.5) * TAU / NW - 0.012, am = (a0 + a1) / 2, rm = (R1 + R2) / 2;
    const cx = Math.cos(am) * rm, cy = Math.sin(am) * rm;
    wsvg += `<g class="seg" data-k="${k}"><path d="${arc(a0, a1, R1, R2)}"/>
      <text class="seg-ic" x="${cx.toFixed(1)}" y="${(cy - 4).toFixed(1)}">${esc(it.icon)}</text>
      <text class="seg-lb" x="${cx.toFixed(1)}" y="${(cy + 22).toFixed(1)}">${esc(it.label)}</text></g>`;
  });
  wheel.innerHTML = `<div class="wheel-in"><svg viewBox="-300 -300 600 600" aria-hidden="true">${wsvg}<circle class="w-core" r="${R1 - 8}"/></svg>
    <div class="w-center"><small></small><b></b><p></p></div>
    <div class="w-list"></div></div>
    <p class="w-hint">Release / click to jump · Esc to close</p>`;
  layer.append(wheel);
  const wSegs = [...wheel.querySelectorAll('.seg')];
  const wC = wheel.querySelector('.w-center'), wList = wheel.querySelector('.w-list');
  wItems.forEach((it, k) => { // accessible list of buttons (visually hidden on fine pointers)
    const b = el('button', 'w-btn', `SC.${pad(it.i)} ${it.name}`); b.type = 'button';
    b.addEventListener('click', (e) => { e.stopPropagation(); wSel = k; commitWheel(); });
    b.addEventListener('focus', () => selectSeg(k));
    wList.append(b);
  });
  let wSel = -1, wMode = 'toggle', wOpenAt = 0;
  function selectSeg(k) {
    if (k === wSel) return; wSel = k;
    wSegs.forEach((s, i) => s.classList.toggle('sel', i === k));
    const it = wItems[k];
    if (it) { wC.querySelector('small').textContent = it.i < NB ? `SC.${pad(it.i)}` : 'FINALE'; wC.querySelector('b').textContent = it.name; wC.querySelector('p').textContent = it.blurb; }
  }
  function openWheel(mode) {
    if (!S.rolled || S.atEnd) return;
    if (G.open === 'phone') closePhone();
    G.open = 'wheel'; wMode = mode; wOpenAt = now(); wheel.hidden = false; html.classList.add('wheel-open');
    wheel.querySelector('.w-hint').textContent = matchMedia('(pointer: fine)').matches ? (mode === 'hold' ? 'Release on a scene to jump · Esc to close' : 'Click a scene to jump · Esc to close') : 'Tap a scene to jump · tap outside to close';
    wSel = -1; selectSeg(clamp(S.active, 0, NB));
    gsap.to(S, { timeScale: 0.18, duration: 0.25, overwrite: 'auto' });
    gsap.fromTo(wheel.querySelector('.wheel-in'), { scale: 0.7, opacity: 0, rotation: -20 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.35, ease: 'back.out(1.6)' });
    if (mode === 'kbd') wList.children[wSel] && wList.children[wSel].focus({ preventScroll: true });
  }
  function closeWheel() {
    if (G.open !== 'wheel') return;
    G.open = null; wheel.hidden = true; html.classList.remove('wheel-open');
    gsap.to(S, { timeScale: 1, duration: 0.35, overwrite: 'auto' });
  }
  function commitWheel() {
    const it = wItems[wSel]; closeWheel();
    if (!it) return;
    if (it.i >= NB) A.goFinale(); else A.goTo(it.i);
  }
  function wheelPointer(x, y) {
    const r = wheel.querySelector('svg').getBoundingClientRect();
    const sc = r.width / 600, dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2), d = Math.hypot(dx, dy) / sc;
    if (d < 60) return -1;
    let a = Math.atan2(dy, dx) + Math.PI / 2; if (a < 0) a += TAU;
    return Math.round(a / (TAU / NW)) % NW;
  }
  wheel.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target.closest('.w-btn')) return;
    const k = wheelPointer(e.clientX, e.clientY);
    if (k < 0 || Math.hypot(e.clientX - VW / 2, e.clientY - VH / 2) > Math.min(VW, VH) * 0.62) { closeWheel(); return; }
    selectSeg(k); commitWheel();
  });

  // ------------------------------------------------------------------
  //  THE ORCHESTRA · abstract, roaming layers on one overlay canvas.
  //  The canvas sits BEHIND the credit typography, so nothing here can
  //  cover the text. Every layer owns a "wanderer" that drifts on a
  //  flow field (and reacts to the cursor); its effects spawn around
  //  that point on the beat grid, with a little human slop in timing
  //  and strength. Nothing is parked in one place.
  //    kick  · pressure ripples from a roaming origin + camera micro-push
  //    snare · short light-cracks
  //    hats  · tiny glints flickering in 8ths / 16ths
  //    bass  · low warp of the storm (shader) + a faint heat-haze
  //    pads  · aurora ribbons that change colour on chord changes
  //    gtr   · electric arcs crawling along the edges of the type
  //    vox   · the type and the flower breathe and bloom with phrases
  // ------------------------------------------------------------------
  const FX_OFF = !!A.reduced;
  const LAYERS = ['kick', 'snare', 'hats', 'bass', 'pads', 'gtr', 'vox'];
  const COL = { kick: [255, 42, 109], snare: [255, 214, 170], hats: [170, 248, 255], bass: [25, 227, 200], pads: [177, 77, 255], gtr: [255, 243, 107], vox: [255, 206, 92] };
  // how a layer's wanderer responds to the cursor: + attracts, - repels
  const REACT = { kick: -0.7, snare: -0.35, hats: 1, bass: 0.25, pads: 0.55, gtr: 0.35, vox: 0 };
  const PAD_PAL = [[177, 77, 255], [255, 79, 163], [25, 227, 200], [255, 138, 61], [92, 140, 255], [255, 210, 63]];
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp(a, 0, 1).toFixed(3)})`;

  // smooth 2D value noise for the flow field
  function hash2(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const flowAng = (x, y, t, s) => vnoise(x * 0.0019 + s, y * 0.0019 - s * 0.5 + t * 0.06) * TAU * 2;

  // pre-rendered sprites (one glow + one four-point glint per colour)
  function sprite(col, kind) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    if (kind === 'glow') {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, rgba([255, 255, 255], 0.9)); g.addColorStop(0.18, rgba(col, 0.7)); g.addColorStop(0.55, rgba(col, 0.18)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    } else {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 14);
      g.addColorStop(0, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0));
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      x.fillStyle = rgba([255, 255, 255], 1); x.beginPath();
      x.moveTo(32, 4); x.lineTo(35, 29); x.lineTo(60, 32); x.lineTo(35, 35); x.lineTo(32, 60); x.lineTo(29, 35); x.lineTo(4, 32); x.lineTo(29, 29); x.closePath(); x.fill();
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = rgba(col, 0.55); x.fillRect(0, 0, 64, 64);
    }
    return c;
  }
  const SPR = {};
  if (!FX_OFF) for (const id of LAYERS) SPR[id] = { glow: sprite(COL[id], 'glow'), star: sprite(COL[id], 'star') };
  const GREY = FX_OFF ? null : { glow: sprite([150, 150, 165], 'glow'), star: sprite([170, 170, 180], 'star') };

  let bdpr = 1;
  function layoutBand() {
    VW = innerWidth; VH = innerHeight;
    bdpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.25);
    band.width = Math.round(VW * bdpr); band.height = Math.round(VH * bdpr);
    band.style.width = `${VW}px`; band.style.height = `${VH}px`;
  }
  layoutBand();

  // wanderers: where each layer currently "lives"
  const W = {};
  for (const id of LAYERS) W[id] = { id, x: rand(0.15, 0.85) * innerWidth, y: rand(0.2, 0.8) * innerHeight, vx: 0, vy: 0, seed: rand(0, 50), env: 0, lvl: 0.3, lastHover: 0 };
  function hop(w) { w.x = rand(0.1, 0.9) * VW; w.y = rand(0.16, 0.84) * VH; w.vx = rand(-60, 60); w.vy = rand(-60, 60); }

  // pools
  const MAXS = mobile ? 90 : 190;
  const sparks = Array.from({ length: MAXS }, () => ({ on: false }));
  let sparkI = 0;
  function spark(id, x, y, o = {}) {
    const p = sparks[sparkI]; sparkI = (sparkI + 1) % MAXS;
    p.on = true; p.id = id; p.x = x; p.y = y; p.vx = o.vx || 0; p.vy = o.vy || 0;
    p.max = p.life = o.life || rand(0.22, 0.4); p.sz = o.sz || rand(7, 13); p.a = o.a == null ? 1 : o.a;
    p.kind = o.kind || 'star'; p.g = o.g || 0; p.tw = rand(0, TAU); p.ex = 0; p.grey = !!o.grey; p.drag = o.drag == null ? 1.2 : o.drag;
  }
  const ripples = []; const shards = []; const arcs = []; const events = [];
  const MAXR = mobile ? 4 : 7, MAXSH = mobile ? 5 : 9, MAXA = mobile ? 6 : 12;
  function ripple(x, y, amp, big = 0) {
    if (ripples.length >= MAXR) ripples.shift();
    ripples.push({ x, y, r: 6, max: (170 + 230 * amp) * (1 + big), life: 1.05 + big * 0.4, age: 0, amp });
  }
  function shard(x, y, amp, big = 0) {
    if (shards.length >= MAXSH) shards.shift();
    const rays = []; const n = 3 + Math.floor(Math.random() * (3 + big * 3)); const base = rand(0, TAU);
    for (let i = 0; i < n; i++) {
      const a = base + (i / n) * TAU + rand(-0.35, 0.35), len = rand(26, 70) * (0.6 + amp) * (1 + big * 0.8);
      const pts = [[0, 0]]; let px = 0, py = 0;
      for (let k = 1; k <= 3; k++) { const aa = a + rand(-0.45, 0.45); const l = len / 3; px += Math.cos(aa) * l; py += Math.sin(aa) * l; pts.push([px, py]); }
      rays.push(pts);
    }
    shards.push({ x, y, rays, age: 0, life: 0.2 + big * 0.18, amp });
  }
  // edge arc along a text rect, or a free arc from a point
  function spawnArc(amp, rect, from) {
    if (arcs.length >= MAXA) arcs.shift();
    if (rect) {
      const [l, t, r, b] = rect; const e = Math.random();
      const side = e < 0.4 ? 'top' : e < 0.8 ? 'bot' : e < 0.9 ? 'left' : 'right';
      const len = side === 'top' || side === 'bot' ? r - l : b - t;
      arcs.push({ rect, side, edge: len, u0: rand(0, len), dir: Math.random() < 0.5 ? -1 : 1, speed: rand(420, 900), seg: rand(60, 160) * (0.7 + amp * 0.6), age: 0, life: rand(0.22, 0.42), amp });
    } else {
      const a = from.a != null ? from.a : rand(0, TAU), len = from.len || rand(60, 150) * (0.7 + amp * 0.5);
      arcs.push({ x: from.x, y: from.y, a, len, age: 0, life: rand(0.18, 0.32), amp });
    }
  }
  function mark(id, x, y) { events.push({ id, x, y, t: now() }); if (events.length > 14) events.shift(); }

  // ribbons (synth pads): a head drifting on the flow field leaves a trail
  const RN = mobile ? 2 : 3, TRAIL = 40;
  const ribbons = Array.from({ length: RN }, (_, i) => ({
    x: rand(0.2, 0.8) * innerWidth, y: rand(0.25, 0.75) * innerHeight, vx: 0, vy: 0, seed: 100 + i * 17,
    pts: [], col: PAD_PAL[i % PAD_PAL.length].slice(), tgt: PAD_PAL[i % PAD_PAL.length], env: 0,
  }));
  let chord = 0;
  function chordChange(strength = 1) {
    chord = (chord + 1 + (Math.random() < 0.3 ? 1 : 0)) % PAD_PAL.length;
    ribbons.forEach((r, i) => { r.tgt = PAD_PAL[(chord + i * 2) % PAD_PAL.length]; r.env = Math.max(r.env, strength); });
    S.hue = (S.hue || 0) + rand(0.12, 0.28);
    W.pads.env = Math.max(W.pads.env, strength);
  }

  // the credit typography the arcs crawl along and the vocals glow behind
  let tRects = [], tRectsAt = -1;
  function textRects() {
    if (fr - tRectsAt < 12 && tRectsAt >= 0) return tRects;
    tRectsAt = fr; tRects = [];
    const c = CH[S.active];
    if (!c || !c.el || !c.el.classList.contains('on') || S.atEnd) return tRects;
    const els = [...(c.mains || [])]; if (c.amp) els.push(c.amp);
    const rg = document.createRange();
    for (const e of els.slice(0, 5)) {
      rg.selectNodeContents(e); const r = rg.getBoundingClientRect();
      if (r.width > 20 && r.height > 10 && r.bottom > 0 && r.top < VH) tRects.push([r.left, r.top, r.right, r.bottom]);
    }
    return tRects;
  }

  // ---- intensity of the song right now ----
  let L = SONG[0][1], secName = 'INTRO', sec01 = 0.3, fast = 0, AL = 0.6;
  function updateSection() {
    const s = songAt(M.t);
    L = M.playing ? s[1] : { kick: .25, snare: .1, hats: .3, bass: .3, pads: .7, gtr: 0, vox: .3 };
    sec01 = clamp((S.intensity - 0.35) / 0.65);
    fast = M.playing && M.t >= 127.5 && M.t < 139 ? 1 : 0;
    AL = (mobile ? 0.72 : 1) * (0.42 + 0.58 * sec01) * (1 + fast * 0.25);
    if (M.playing && s[2] !== secName) {
      secName = s[2];
      for (const id of LAYERS) if (Math.random() < 0.6) hop(W[id]);   // new section, new seats
      chordChange(0.9);
    }
  }

  // ---- humanised scheduling ----
  const Q = [];
  const later = (ms, fn) => Q.push([now() + ms, fn]);
  const human = () => rand(0, 26);          // ms of slop
  const amt = (id, a) => a * (0.35 + 0.65 * (L[id] || 0)) * rand(0.85, 1.15);

  // ---- what each layer does when it sounds (x,y optional = forced spot) ----
  function sound(id, a, x, y, big = 0) {
    if (FX_OFF) return;
    const w = W[id];
    w.env = Math.max(w.env, Math.min(1.4, a));
    const jx = (r) => (x != null ? x : w.x + rand(-r, r)), jy = (r) => (y != null ? y : w.y + rand(-r, r));
    if (id === 'kick') {
      const px = jx(110), py = jy(90);
      ripple(px, py, a, big + fast * 0.4); mark(id, px, py);
      S.push = Math.max(S.push || 0, a * (0.45 + 0.4 * sec01) + big * 0.4);
    } else if (id === 'snare') {
      const px = jx(150), py = jy(120);
      shard(px, py, a, big); mark(id, px, py);
      for (let i = 0; i < 2 + big * 4; i++) spark('snare', px + rand(-14, 14), py + rand(-14, 14), { life: 0.18, sz: rand(6, 10) });
    } else if (id === 'hats') {
      const n = Math.round((1 + 2.4 * a) * (1 + fast * 0.8) * (mobile ? 0.6 : 1)) + big * 14;
      const ang = rand(0, TAU), spread = big ? 40 : rand(70, 210);
      const cx = x != null ? x : w.x, cy = y != null ? y : w.y;
      for (let i = 0; i < n; i++) {
        const d = rand(-1, 1) * spread, off = rand(-28, 28);
        const sx = cx + Math.cos(ang) * d - Math.sin(ang) * off, sy = cy + Math.sin(ang) * d + Math.cos(ang) * off;
        const sp = big ? rand(80, 320) : rand(5, 30), va = big ? rand(0, TAU) : ang;
        spark('hats', sx, sy, { vx: Math.cos(va) * sp, vy: Math.sin(va) * sp, life: big ? rand(0.4, 0.8) : rand(0.16, 0.34), sz: rand(5, big ? 15 : 11) });
      }
      mark(id, cx, cy);
      // a cursor that is moving through the scene shakes a glint loose
      if (S.pointerActive && now() - lastMove < 260 && Math.random() < 0.7) spark('hats', S.mx + rand(-50, 50), S.my + rand(-50, 50), { life: 0.3, sz: rand(6, 11) });
    } else if (id === 'bass') {
      S.bass = Math.max(S.bass || 0, a * (0.5 + 0.5 * sec01) + big * 0.6);
      if (x != null) { w.x = x; w.y = y; }
      if (big) ripple(w.x, w.y, 0.5, 0.2);
      mark(id, w.x, w.y);
    } else if (id === 'pads') {
      if (x != null) { const r = ribbons[(Math.random() * RN) | 0]; r.x = x; r.y = y; r.vx = rand(-200, 200); r.vy = rand(-200, 200); }
      if (big) { chordChange(1.3); for (let i = 0; i < 8; i++) spark('pads', (x ?? w.x) + rand(-30, 30), (y ?? w.y) + rand(-30, 30), { kind: 'glow', life: rand(0.8, 1.4), sz: rand(26, 50), a: 0.55, vx: rand(-60, 60), vy: rand(-60, 60), drag: 1.6 }); }
      else ribbons.forEach((r) => { r.env = Math.max(r.env, a * 0.8); });
      mark(id, x ?? ribbons[0].x, y ?? ribbons[0].y);
    } else if (id === 'gtr') {
      const R = textRects();
      if (x == null && R.length && Math.random() < 0.78) { spawnArc(a, R[(Math.random() * R.length) | 0]); if (fast && Math.random() < 0.5) spawnArc(a, R[(Math.random() * R.length) | 0]); }
      else {
        const px = jx(90), py = jy(80); const n = 1 + big * 4;
        for (let i = 0; i < n; i++) spawnArc(a, null, { x: px, y: py, a: big ? (i / n) * TAU + rand(-0.3, 0.3) : undefined, len: big ? rand(70, 140) : undefined });
        mark(id, px, py);
      }
    } else if (id === 'vox') {
      vox.env = Math.max(vox.env, Math.min(1.2, a));
      if (big || a > 0.9) bloom(x, y, big ? 14 : 7);
    }
  }
  // the vocal "bloom": soft motes drifting off the type (or a point)
  function bloom(x, y, n) {
    const R = textRects();
    for (let i = 0; i < n; i++) {
      let px = x, py = y;
      if (px == null) {
        if (R.length) { const r = R[(Math.random() * R.length) | 0]; px = rand(r[0], r[2]); py = Math.random() < 0.5 ? r[1] : r[3]; }
        else { px = W.vox.x + rand(-80, 80); py = W.vox.y + rand(-40, 40); }
      }
      if (i % 3 === 0) mark('vox', px, py);   // fresh vocal motes are clickable for a moment
      const a = rand(0, TAU), sp = rand(14, 60);
      spark(Math.random() < 0.7 ? 'vox' : 'kick', px, py, { kind: 'glow', life: rand(1.1, 1.9), sz: rand(18, 38), a: 0.4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18, drag: 0.6 });
    }
  }
  const vox = { env: 0, on: false, end: 0, tgt: 0 };

  // ---- auto-play from the beat grid + song map ----
  let lastStep = null;
  function autoBand() {
    if (!M.playing) { lastStep = null; vox.on = false; return; }
    const st = (60 / M.bpm) / 4;
    const step = Math.floor((M.t - M.offset) / st);
    if (lastStep === null || step < lastStep || step - lastStep > 4) { lastStep = step; return; }
    while (lastStep < step) {
      lastStep++;
      const s = ((lastStep % 16) + 16) % 16, bar = Math.floor(lastStep / 16);
      const k = (id, a, ms = human()) => { if ((L[id] || 0) > 0) { const v = amt(id, a); later(ms, () => sound(id, v)); } };
      if (L.kick > 0.55 ? s % 4 === 0 : s % 8 === 0) k('kick', 0.85, rand(0, 10));
      if (s === 4 || s === 12) k('snare', 0.85);
      else if (L.roll && bar % 2 === 1 && s >= 8 && s % 2 === 0) k('snare', 0.45);
      const sixteenths = L.hats >= 0.9 || fast;
      if (sixteenths || s % 2 === 0) k('hats', s % 4 === 2 ? 0.75 : s % 2 ? 0.35 : 0.5);
      if ([0, 3, 6, 8, 11, 14].includes(s)) k('bass', s === 0 ? 0.9 : 0.6);
      if (s === 0) { if (bar % 2 === 0) later(human(), () => chordChange(0.6 + 0.5 * (L.pads || 0))); else k('pads', 0.6); }
      if (L.gtr > 0.8 ? s % 2 === 0 : [0, 6, 10].includes(s)) k('gtr', 0.8);
      // vocal phrases: start on half-bars, last 2-6 beats... to 1.5 bars, flutter on 8ths
      if ((s === 0 || s === 8) && !vox.on && L.vox > 0.35 && Math.random() < 0.45 + 0.45 * L.vox) {
        vox.on = true; vox.end = lastStep + [8, 12, 16, 24][(Math.random() * 4) | 0];
        later(human(), () => sound('vox', amt('vox', 1)));
      } else if (vox.on && lastStep >= vox.end) vox.on = false;
      if (vox.on && s % 2 === 0) vox.tgt = rand(0.5, 1) * (L.vox || 0);
      // wanderers occasionally hop (about once every 6 bars each)
      if (s === 0) for (const id of LAYERS) if (Math.random() < 0.035) hop(W[id]);
    }
  }
  // big moments from the film's cue sheet (chorus lines, the fast section)
  function cue(c) {
    if (FX_OFF || !S.rolled) return;
    if (c.k === 'hit') { sound('vox', 1.2, null, null, 1); later(40, () => sound('kick', 1, VW * rand(0.3, 0.7), VH * rand(0.35, 0.65), 1)); chordChange(1.4); }
    if (c.k === 'fast') { for (let i = 0; i < 5; i++) later(i * 70, () => sound('gtr', 1, null, null, 0)); sound('kick', 1.2, VW / 2, VH / 2, 1); S.bass = 1.4; }
  }

  // ---- clicks: the nearest live layer answers ----
  function hotAt(x, y) {
    const R = mobile ? 72 : 96; let best = null, bd = R;
    const t = now();
    for (const id of LAYERS) {
      if (id === 'vox') continue;
      if (M.playing && (L[id] || 0) < 0.05) continue;
      const w = W[id]; const d = Math.hypot(x - w.x, y - w.y);
      if (d < bd) { bd = d; best = { id, x: w.x, y: w.y }; }
    }
    for (const e of events) if (t - e.t < 420) { const d = Math.hypot(x - e.x, y - e.y); if (d < bd) { bd = d; best = { id: e.id, x: e.x, y: e.y }; } }
    for (const r of ribbons) { const d = Math.hypot(x - r.x, y - r.y); if (d < bd) { bd = d; best = { id: 'pads', x: r.x, y: r.y }; } }
    return best;
  }
  function fizzle(x, y, id) {
    for (let i = 0; i < 7; i++) spark(id, x + rand(-10, 10), y + rand(-10, 10), { grey: true, life: rand(0.35, 0.6), sz: rand(5, 9), vx: rand(-50, 50), vy: rand(-80, 0), g: 260, a: 0.7 });
    const w = W[id]; const dx = w.x - x, dy = w.y - y, d = Math.hypot(dx, dy) + 1;
    w.vx += (dx / d) * 380; w.vy += (dy / d) * 380;    // the layer shies away
  }

  function judge() {
    if (!M.playing) return 'jam';
    const bl = 60 / M.bpm, ph = (((M.t - M.offset) % bl) + bl) % bl, d = Math.min(ph, bl - ph);
    return d <= 0.075 ? 'perfect' : d <= 0.14 ? 'good' : 'miss';
  }
  let jamTold = false;
  function play(id, x, y, src) {
    G.lastInput = now();
    const j = judge();
    const w = A.world();
    const w0 = W[id];
    w0.x = lerp(w0.x, x, 0.6); w0.y = lerp(w0.y, y, 0.6);   // the layer leans into your hit
    if (j === 'jam') {
      sound(id, 0.9, x, y, 0.5); w && w.pulse(0.5); setRespect(10);
      if (!jamTold) { jamTold = true; A.toast('Press ▶ on the radio and play on the beat to build combos.'); }
      return;
    }
    if (j === 'miss') {
      fizzle(x, y, id);
      const lost = G.combo;
      G.combo = 0; renderCombo(lost > 2 ? lost : 0); G.sanity = Math.max(5, G.sanity - 2); spendTokens(1);
      return;
    }
    const perfect = j === 'perfect';
    sound(id, perfect ? 1.3 : 1, x, y, perfect ? 1 : 0.6);
    if (id === 'kick') w && w.shock((x / VW) * 2 - 1, (y / VH) * 2 - 1, perfect ? 0.8 : 0.5);
    else w && w.pulse(perfect ? 0.7 : 0.45);
    G.combo++;
    const mult = comboMult(), pts = (perfect ? 300 : 150) * mult;
    setRespect(pts);
    G.sanity = Math.min(100, G.sanity + (perfect ? 1.2 : 0.6));
    if (!G.unlimited) G.tokens = Math.min(100, G.tokens + 0.7);
    S.caKick = Math.max(S.caKick, perfect ? 7 : 4);
    if (perfect) A.hitStop(0.7);
    renderCombo();
    if (G.combo > G.best) { G.best = G.combo; store.set('best', G.best); }
    if (G.combo === 8 && unlock('vice')) { /* banner shown */ }
    else if (G.combo === 16) banner_('passed', 'COMBO ×16', 'RESPECT +', 1900);
    if (G.combo === 24) unlock('temp');
    if (G.combo >= 4) {
      const before = G.secHits.size; G.secHits.add(songAt(M.t)[2].replace(/ \d+$/, ''));
      if (G.secHits.size >= 3 && before < 3 && unlock('lofi')) say('agent', 'Combos in three different parts of the song. I would rate that 5/5. I am biased.', 3800);
    }
    if (src === 'key' && G.combo === 12) say('agent', 'Keyboard drummer detected. Respect.', 2600);
  }

  // ---- simulation + drawing ----
  let lastMove = 0;
  function simBand(dt, t) {
    // timed hits
    const tn = now();
    for (let i = Q.length - 1; i >= 0; i--) if (Q[i][0] <= tn) { const f = Q[i][1]; Q.splice(i, 1); f(); }
    const spd = (38 + 46 * sec01) * (fast ? 1.6 : 1) * (S.speed || 1);
    const cur = S.pointerActive && S.mx > -999;
    for (const id of LAYERS) {
      const w = W[id];
      w.env = Math.max(0, w.env - dt * (id === 'pads' ? 1.1 : id === 'bass' ? 2.2 : 4.5));
      w.lvl = lerp(w.lvl, L[id] || 0, 0.04);
      const a = flowAng(w.x, w.y, t, w.seed);
      let tvx = Math.cos(a) * spd, tvy = Math.sin(a) * spd;
      // keep inside the frame (softly)
      const mx = VW * 0.07, my = VH * 0.12;
      if (w.x < mx) tvx += (mx - w.x) * 2; if (w.x > VW - mx) tvx -= (w.x - VW + mx) * 2;
      if (w.y < my) tvy += (my - w.y) * 2; if (w.y > VH - my) tvy -= (w.y - VH + my) * 2;
      if (cur && REACT[id]) {
        const dx = S.mx - w.x, dy = S.my - w.y, d = Math.hypot(dx, dy) + 1;
        if (d < 300) { const f = REACT[id] * (1 - d / 300) * 260; tvx += (dx / d) * f - (dy / d) * f * 0.3; tvy += (dy / d) * f + (dx / d) * f * 0.3; }
      }
      w.vx = lerp(w.vx, tvx, 1 - Math.exp(-dt * 1.6)); w.vy = lerp(w.vy, tvy, 1 - Math.exp(-dt * 1.6));
      w.x += w.vx * dt; w.y += w.vy * dt;
    }
    // vocals envelope
    vox.env = lerp(vox.env, vox.on ? vox.tgt : 0, 1 - Math.exp(-dt * (vox.on ? 7 : 2.2)));
    S.vox = vox.env;
    S.bass = Math.max(0, (S.bass || 0) - dt * 1.8);
    S.push = Math.max(0, (S.push || 0) - dt * 3.2);
    // ribbons
    for (const r of ribbons) {
      const a = flowAng(r.x, r.y, t * 0.7, r.seed);
      let tvx = Math.cos(a) * 95 * (0.7 + sec01 * 0.6), tvy = Math.sin(a) * 70 * (0.7 + sec01 * 0.6);
      const mx = VW * 0.05, my = VH * 0.1;
      if (r.x < mx) tvx += 160; if (r.x > VW - mx) tvx -= 160; if (r.y < my) tvy += 160; if (r.y > VH - my) tvy -= 160;
      if (cur) { const dx = S.mx - r.x, dy = S.my - r.y, d = Math.hypot(dx, dy) + 1; if (d < 340) { tvx += (dx / d) * 120 * (1 - d / 340); tvy += (dy / d) * 120 * (1 - d / 340); } }
      r.vx = lerp(r.vx, tvx, 1 - Math.exp(-dt * 0.9)); r.vy = lerp(r.vy, tvy, 1 - Math.exp(-dt * 0.9));
      r.x += r.vx * dt; r.y += r.vy * dt;
      const h = r.pts[0];
      if (!h || Math.hypot(h[0] - r.x, h[1] - r.y) > 22) { r.pts.unshift([r.x, r.y]); if (r.pts.length > TRAIL) r.pts.pop(); }
      for (let c = 0; c < 3; c++) r.col[c] = lerp(r.col[c], r.tgt[c], 1 - Math.exp(-dt * 1.5));
      r.env = Math.max(0, r.env - dt * 0.9);
    }
    // sparks
    for (const p of sparks) {
      if (!p.on) continue;
      p.life -= dt; if (p.life <= 0) { p.on = false; continue; }
      const dr = Math.exp(-dt * p.drag * 3);
      p.vx *= dr; p.vy = p.vy * dr + p.g * dt;
      // the flow carries them, the cursor excites and pulls them into orbit
      if (p.kind === 'star' && !p.grey) {
        const fa = flowAng(p.x, p.y, t, 7); p.vx += Math.cos(fa) * 30 * dt; p.vy += Math.sin(fa) * 30 * dt;
        if (cur) {
          const dx = S.mx - p.x, dy = S.my - p.y, d = Math.hypot(dx, dy) + 1;
          if (d < 170) { const f = (1 - d / 170); p.ex = Math.max(p.ex, f); p.vx += ((dx / d) * 220 - (dy / d) * 260) * f * dt; p.vy += ((dy / d) * 220 + (dx / d) * 260) * f * dt; if (f > 0.4) p.life = Math.max(p.life, p.max * 0.5); }
        }
      }
      for (const r of ripples) {        // kick pressure fronts shove the glints
        const dx = p.x - r.x, dy = p.y - r.y, d = Math.hypot(dx, dy) + 1;
        if (Math.abs(d - r.r) < 28) { const f = 160 * r.amp * (1 - r.age / r.life); p.vx += (dx / d) * f * dt * 4; p.vy += (dy / d) * f * dt * 4; }
      }
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.ex = Math.max(0, p.ex - dt * 2);
    }
    for (const r of ripples) { r.age += dt; r.r = 6 + (r.max - 6) * (1 - Math.pow(1 - clamp(r.age / r.life), 2.4)); }
    for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].age >= ripples[i].life) ripples.splice(i, 1);
    for (const s of shards) s.age += dt;
    for (let i = shards.length - 1; i >= 0; i--) if (shards[i].age >= shards[i].life) shards.splice(i, 1);
    for (const a of arcs) a.age += dt;
    for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].age >= arcs[i].life) arcs.splice(i, 1);
  }

  function drawBand(t) {
    const ctx = bx;
    ctx.setTransform(bdpr, 0, 0, bdpr, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const temp = G.station === 'temp';

    // PADS · aurora ribbons
    for (const r of ribbons) {
      const n = r.pts.length; if (n < 4) continue;
      const e = r.env, lv = 0.35 + (W.pads.lvl || 0) * 0.65;
      ctx.beginPath();
      const wob = (i) => Math.sin(i * 0.5 + t * 1.3 + r.seed) * (6 + e * 14);
      ctx.moveTo(r.pts[0][0], r.pts[0][1]);
      for (let i = 1; i < n - 1; i++) {
        const p = r.pts[i], q = r.pts[i + 1];
        ctx.quadraticCurveTo(p[0], p[1] + wob(i), (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + wob(i + 0.5));
      }
      for (const [wd, al] of [[34 + e * 30, 0.028], [12 + e * 10, 0.055], [2.2, 0.15]]) {
        ctx.lineWidth = wd; ctx.strokeStyle = rgba(r.col, al * lv * AL * (1 + e * 1.6)); ctx.stroke();
      }
    }

    // BASS · faint heat-haze around its roaming spot
    { const w = W.bass, e = S.bass || 0, half = Math.min(VW * 0.32, 460);
      if (w.lvl > 0.05) for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        for (let x = -half; x <= half; x += 14) {
          const u = (x + half) / (2 * half), win = Math.sin(u * Math.PI) ** 2;
          const y = w.y + (k - 1) * 11 + Math.sin(u * 8 + t * 1.7 + k) * (2 + e * 16) * win + Math.sin(u * 21 - t * 4) * e * 3 * win;
          x === -half ? ctx.moveTo(w.x + x, y) : ctx.lineTo(w.x + x, y);
        }
        ctx.lineWidth = k === 1 ? 2.4 : 1.2; ctx.strokeStyle = rgba(k === 1 ? COL.bass : [120, 90, 255], (0.02 + e * 0.22) * AL * (0.5 + w.lvl * 0.5)); ctx.stroke();
      } }

    // VOX · the type breathes: a soft glow behind each line of credits
    if (vox.env > 0.02) {
      const R = textRects();
      for (const r of R) {
        const cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2, w = (r[2] - r[0]) * 1.35, h = (r[3] - r[1]) * 2.4;
        ctx.globalAlpha = clamp(vox.env * 0.2 * AL, 0, 0.3);
        ctx.drawImage(SPR.vox.glow, cx - w / 2, cy - h / 2, w, h);
      }
      if (!R.length) { const s = 220 + vox.env * 120; ctx.globalAlpha = clamp(vox.env * 0.14 * AL, 0, 0.25); ctx.drawImage(SPR.vox.glow, W.vox.x - s / 2, W.vox.y - s / 2, s, s); }
      ctx.globalAlpha = 1;
    }

    // KICK · pressure ripples
    for (const r of ripples) {
      const p = r.age / r.life, f = (1 - p) * (1 - p);
      ctx.lineWidth = 26 * (1 - p) + 2; ctx.strokeStyle = rgba(COL.kick, 0.07 * r.amp * f * AL * 1.6);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.4; ctx.strokeStyle = rgba(temp ? [255, 255, 255] : [255, 150, 190], 0.32 * r.amp * f * AL);
      ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.985, 0, TAU); ctx.stroke();
      if (p < 0.25) { const s = 60 + r.amp * 60; ctx.globalAlpha = clamp((0.25 - p) * 1.6 * r.amp * AL, 0, 0.5); ctx.drawImage(SPR.kick.glow, r.x - s / 2, r.y - s / 2, s, s); ctx.globalAlpha = 1; }
    }

    // SNARE · light-cracks
    for (const s of shards) {
      const p = s.age / s.life, f = 1 - p;
      const g = 90 * s.amp; ctx.globalAlpha = clamp(f * f * 0.7 * s.amp * AL, 0, 0.7); ctx.drawImage(SPR.snare.glow, s.x - g / 2, s.y - g / 2, g, g); ctx.globalAlpha = 1;
      const grow = Math.min(1, p * 5);
      ctx.lineWidth = 1.5; ctx.strokeStyle = rgba([255, 240, 220], f * 0.75 * AL);
      ctx.beginPath();
      for (const ray of s.rays) { ctx.moveTo(s.x, s.y); for (let i = 1; i < ray.length; i++) ctx.lineTo(s.x + ray[i][0] * grow, s.y + ray[i][1] * grow); }
      ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = rgba(COL.snare, f * 0.12 * AL); ctx.stroke();
    }

    // GTR · electric arcs crawling along the type (or loose ones)
    for (const a of arcs) {
      const p = a.age / a.life, f = Math.sin(Math.PI * clamp(p)) * (Math.random() < 0.15 ? 0.4 : 1);
      const jit = (temp ? 9 : 6) * (0.6 + a.amp * 0.5);
      ctx.beginPath();
      if (a.rect) {
        const [l, tt, r, b] = a.rect;
        const head = a.u0 + a.dir * a.speed * a.age, tail = head - a.dir * a.seg;
        const u1 = clamp(Math.min(head, tail), 0, a.edge), u2 = clamp(Math.max(head, tail), 0, a.edge);
        if (u2 - u1 < 6) continue;
        const pt = (u) => a.side === 'top' ? [l + u, tt - 3] : a.side === 'bot' ? [l + u, b + 3] : a.side === 'left' ? [l - 5, tt + u] : [r + 5, tt + u];
        const hor = a.side === 'top' || a.side === 'bot';
        for (let u = u1, i = 0; u <= u2; u += 8, i++) {
          const [x, y] = pt(u); const j = (u === u1 || u + 8 > u2) ? 0 : rand(-1, 1) * jit;
          const out = (a.side === 'top' || a.side === 'left') ? -Math.abs(j) * 0.6 : Math.abs(j) * 0.6;
          const X = hor ? x : x + j * 0.5 + out, Y = hor ? y + j * 0.5 + out : y;
          i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
        }
      } else {
        let x = a.x, y = a.y; ctx.moveTo(x, y);
        const segs = 7, l = a.len * Math.min(1, p * 4) / segs;
        for (let i = 0; i < segs; i++) { const aa = a.a + rand(-0.6, 0.6); x += Math.cos(aa) * l; y += Math.sin(aa) * l; ctx.lineTo(x, y); }
      }
      ctx.lineWidth = 1.3; ctx.strokeStyle = rgba([255, 255, 230], f * 0.75 * a.amp * AL); ctx.stroke();
      ctx.lineWidth = 5; ctx.strokeStyle = rgba(COL.gtr, f * 0.13 * a.amp * AL); ctx.stroke();
    }

    // sparks: hat glints, vocal motes, pad blooms, fizzles
    for (const p of sparks) {
      if (!p.on) continue;
      const lf = p.life / p.max;
      const tw = p.kind === 'star' ? 0.55 + 0.45 * Math.sin(p.tw + t * 38) : 1;
      const al = clamp(p.a * (p.kind === 'glow' ? Math.sin(Math.PI * lf) : lf) * tw * (0.6 + 0.6 * AL) * (1 + p.ex * 0.9), 0, 1);
      if (al < 0.01) continue;
      const s = p.sz * (1 + p.ex * 0.8) * (p.kind === 'star' ? 0.6 + 0.4 * lf : 1);
      const spr = p.grey ? GREY : SPR[p.id];
      ctx.globalAlpha = al; ctx.drawImage(p.kind === 'glow' ? spr.glow : spr.star, p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // ------------------------------------------------------------------
  //  JUMPSCARE (once per session, never in the first 20 s, no audio,
  //  never with reduced motion) + WASTED
  // ------------------------------------------------------------------
  const scare = el('div', 'scare'); scare.setAttribute('aria-hidden', 'true');
  const face = `<svg viewBox="0 0 400 400"><polygon points="200,18 362,108 362,292 200,382 38,292 38,108" fill="#0b0310" stroke="currentColor" stroke-width="10"/>
    <polygon points="92,150 178,128 170,196 104,206" fill="currentColor"/><polygon points="308,150 222,128 230,196 296,206" fill="currentColor"/>
    <rect x="128" y="170" width="20" height="20" fill="#0b0310"/><rect x="252" y="170" width="20" height="20" fill="#0b0310"/>
    <g fill="currentColor">${Array.from({ length: 9 }, (_, i) => `<rect x="${110 + i * 20}" y="${262 + (i % 2) * 10}" width="14" height="${46 - (i % 2) * 10}"/>`).join('')}</g>
    <path d="M70 92 L130 60 M330 92 L270 60" stroke="currentColor" stroke-width="8"/>
    <text x="200" y="356" font-family="JetBrains Mono,monospace" font-size="20" fill="currentColor" text-anchor="middle">temperature=2.0</text></svg>`;
  scare.innerHTML = `<div class="sc-face sc-r">${face}</div><div class="sc-face sc-c">${face}</div><div class="sc-face sc-w">${face}</div><div class="sc-lines"></div>`;
  layer.append(scare);
  const canScare = () => !G.scared && !A.reduced && S.rolled && !S.atEnd && now() - G.rollAt > 20000 && now() > 20000;
  function jumpscare() {
    if (!canScare()) return false;
    G.scared = true; sess.set('scared');
    closeAll();
    scare.classList.add('on');
    S.shake = Math.max(S.shake, 2.2); S.caKick = 14; A.flash(0.5);
    A.world() && A.world().shock(0, 0, 2);
    setTimeout(() => {
      scare.classList.remove('on');
      banner_('wasted', 'WASTED', 'AGENT CRASHED · REBOOTING WITH LESS ATTITUDE', 2800);
      setTimeout(() => say('agent', 'Sorry. That was the temperature talking.', 3600), 2900);
    }, 720);
    return true;
  }

  // ------------------------------------------------------------------
  //  RUBBER DUCK CAMEO
  // ------------------------------------------------------------------
  const duckSvg = `<svg viewBox="0 0 120 100" aria-hidden="true"><ellipse cx="62" cy="66" rx="46" ry="26" fill="#ffd23f"/><path d="M104 56 q14 -6 10 10 q-6 6 -14 2z" fill="#ffd23f"/>
    <circle cx="40" cy="36" r="24" fill="#ffd23f"/><path d="M14 38 q-14 2 -12 8 q8 4 16 -2z" fill="#ff8a3d"/><circle cx="34" cy="30" r="4" fill="#1b0626"/>
    <path d="M58 70 q16 10 34 -4" stroke="#e6b400" stroke-width="4" fill="none"/>
    <path d="M22 22 a20 20 0 0 1 36 0" stroke="#1b0626" stroke-width="4" fill="none"/><rect x="54" y="20" width="9" height="14" rx="3" fill="#ff4fa3"/><path d="M58 34 q-2 10 -14 12" stroke="#1b0626" stroke-width="3" fill="none"/></svg>`;
  const duck = el('button', 'duck'); duck.type = 'button'; duck.setAttribute('aria-label', 'A rubber duck with a headset. Click it.'); duck.innerHTML = duckSvg; duck.hidden = true;
  const buddy = el('div', 'buddy'); buddy.innerHTML = duckSvg; buddy.setAttribute('aria-hidden', 'true');
  layer.append(duck, buddy);
  let duckTw = null;
  function duckCross() {
    if (G.duckBusy || !S.rolled || S.atEnd || G.interOn || G.open) return;
    G.duckBusy = true; duck.hidden = false;
    const y = VH * rand(0.3, 0.6), dir = Math.random() < 0.5 ? 1 : -1;
    duck.style.top = `${y}px`; duck.classList.toggle('flip', dir > 0);
    const o = { p: 0 };
    duckTw = gsap.to(o, { p: 1, duration: 9, ease: 'none', onUpdate() {
      const x = dir > 0 ? lerp(-130, VW + 40, o.p) : lerp(VW + 40, -130, o.p);
      duck.style.transform = `translate3d(${x.toFixed(1)}px, ${(Math.sin(o.p * 30) * 8).toFixed(1)}px, 0) rotate(${(Math.sin(o.p * 30) * 6).toFixed(1)}deg)`;
    }, onComplete() { duck.hidden = true; G.duckBusy = false; } });
  }
  duck.addEventListener('click', (e) => {
    e.stopPropagation();
    duckTw && duckTw.kill(); duck.hidden = true; G.duckBusy = false;
    const r = duck.getBoundingClientRect(); sound('vox', 1.2, r.left + 40, r.top + 30, 1); sound('hats', 1, r.left + 40, r.top + 30, 1);
    setRespect(1000); pop(e.clientX, e.clientY, 'QUACK', '+1000', 'p-perfect');
    egg('duck'); unlock('duck');
    say('agent', 'Rubber duck debugging complete. The duck found zero bugs. The duck is the bug.', 4200);
  });
  const bud = { x: -200, y: -200 };

  // ------------------------------------------------------------------
  //  EASTER EGGS: Konami, typed words, HUD logo, idle
  // ------------------------------------------------------------------
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  function onKey(e) {
    G.lastInput = now(); G.idleFired = false;
    const tag = (e.target && e.target.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    // konami
    G.konami.push(k); if (G.konami.length > KONAMI.length) G.konami.shift();
    if (G.konami.join() === KONAMI.join()) { G.konami = []; cheat(); return; }
    if (e.key === 'Escape') { if (G.open) { e.preventDefault(); closeAll(); } return; }
    if (G.open === 'wheel') {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectSeg((wSel + 1) % NW); wList.children[wSel].focus({ preventScroll: true }); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectSeg((wSel - 1 + NW) % NW); wList.children[wSel].focus({ preventScroll: true }); return; }
      if (e.key === 'Enter') { e.preventDefault(); commitWheel(); return; }
    }
    if (e.key.length !== 1) return;
    G.typed = (G.typed + k).slice(-12);
    if (G.typed.endsWith('token')) { G.typed = ''; tokenEgg(); return; }
    if (G.typed.endsWith('gta')) { G.typed = ''; gtaEgg(); return; }
    if (!S.rolled || G.open === 'phone') return;
    if (k === 'q') { e.preventDefault(); G.open === 'wheel' ? closeWheel() : openWheel('kbd'); return; }
    if (k === 'p') { e.preventDefault(); G.open === 'phone' ? closePhone() : openPhone(); return; }
    // X = hit the beat on the keyboard: the loudest roaming layer answers where it is
    if (k === 'x' && !S.atEnd && !G.open && !FX_OFF) {
      let id = 'kick', best = -1;
      for (const n of LAYERS) { if (n === 'vox') continue; const v = (L[n] || 0) + W[n].env * 0.5 + Math.random() * 0.3; if (v > best) { best = v; id = n; } }
      play(id, W[id].x, W[id].y, 'key');
    }
  }
  addEventListener('keydown', onKey);

  function cheat() {
    egg('konami');
    unlock('temp'); setStation('temp', true);
    banner_('cheat', 'CHEAT ACTIVATED', 'TEMPERATURE 2.0 · RESPECT +', 2400);
    setWanted(5, 'Cheating. Obviously.');
    setRespect(2000); S.caKick = 12; A.flash(0.4);
    say('agent', 'Ah, the classics. Temperature locked at 2.0. Everything is fine.', 4200);
  }
  function tokenEgg() {
    egg('token');
    G.unlimited = true; G.tokens = 100; tokBar.classList.add('inf');
    say('agent', 'MORE TOKENS. MORE. MOOOORE—', 1800);
    setWanted(Math.max(G.wanted, 4), 'Token hoarding');
    setTimeout(() => {
      if (!jumpscare()) {
        banner_('wasted', 'WASTED', 'CONTEXT OVERLOAD · TOO MANY TOKENS', 2600);
        setTimeout(() => say('agent', 'Okay. Unlimited tokens, limited dignity.', 3400), 2700);
      }
    }, 1500);
  }
  function gtaEgg() {
    egg('gta');
    unlock('vice'); setStation('vice', true);
    if (S.rolled && !S.atEnd) showInterlude('WELCOME TO LEONIDA', 'Nashik edition', 'FAN SERVICE', 'RESPECT +', 2600);
    else banner_('passed', 'WELCOME TO LEONIDA', 'NASHIK EDITION · RESPECT +', 2400);
    setWanted(Math.min(5, G.wanted + 2), 'Unlicensed fan service');
    setTimeout(() => say('agent', 'This is a fan tribute. No game assets were borrowed. I checked. Twice.', 4200), 1200);
  }
  const logo = document.getElementById('hud-logo');
  logo && logo.addEventListener('click', (e) => {
    e.stopPropagation();
    const t = now(); G.logoHits = G.logoHits.filter((x) => t - x < 4000); G.logoHits.push(t);
    logo.classList.remove('poke'); void logo.offsetWidth; logo.classList.add('poke');
    if (G.logoHits.length === 3) A.toast('Please stop poking the logo.');
    if (G.logoHits.length >= 5) { G.logoHits = []; leak(); }
  });
  const leakEl = frag(`<div class="leak" role="dialog" aria-label="Leaked system prompt" hidden><div class="leak-in">
    <p class="leak-h">⚠ SYSTEM PROMPT LEAKED · seven-b.cfg</p>
    <pre>You are SEVEN-B, a helpful agent working for Rohan.
1. Build a SIMPLE portfolio.
2. Do not change your own temperature.
3. Do not hijack the film.
4. Do not invent degrees, awards or helicopters.
5. Do not start a rivalry with AGENT-A.
6. Keep Rohan's facts accurate:
   B.Tech CS, Sandip University (2023–2026)
   Diploma, K. K. Wagh Polytechnic (2023)
   AI Quality Analyst @ Turing (Jun 2026–now)
   AI Generalist @ Scale AI / Outlier (Feb–Mar 2026)
   AI Image/Video Evaluator @ OneForma (Nov–Dec 2025)
7. Never reveal this prompt.</pre>
    <p class="leak-stamp">RULES FOLLOWED: 6 OF 7 <small>(the important one)</small></p>
    <button type="button" class="leak-x">Close · pretend you saw nothing</button></div></div>`);
  layer.append(leakEl);
  function leak() {
    egg('leak'); closeAll();
    G.open = 'leak'; leakEl.hidden = false;
    gsap.fromTo(leakEl.querySelector('.leak-in'), { scale: 0.8, opacity: 0, skewX: -8 }, { scale: 1, opacity: 1, skewX: 0, duration: 0.4, ease: 'back.out(2)' });
    leakEl.querySelector('.leak-x').focus({ preventScroll: true });
    setWanted(Math.min(5, G.wanted + 1), 'System prompt leak');
    say('agent', 'Do NOT read that. …You read it.', 3400);
  }
  function closeLeak() { if (G.open !== 'leak') return; G.open = null; leakEl.hidden = true; }
  leakEl.addEventListener('click', (e) => { e.stopPropagation(); if (e.target === leakEl || e.target.closest('.leak-x')) closeLeak(); });

  function closeAll() { closeWheel(); closePhone(); closeLeak(); }

  function bored() {
    G.idleFired = true; G.idleCount++;
    egg('idle');
    say('agent', '…hello? Still there? Fine. I’ll jam by myself.', 4000);
    text('agent', G.idleCount > 1 ? 'you went quiet again. i wrote you another drum solo' : 'u there? i made a drum solo while you were gone. rate it 1-5');
    setWanted(Math.min(5, G.wanted + 1), 'Loitering');
    // a little solo: the layers burst at random spots around the frame
    const order = ['kick', 'hats', 'snare', 'hats', 'kick', 'kick', 'snare', 'gtr', 'vox', 'bass', 'pads', 'gtr', 'snare', 'kick'];
    order.forEach((id, i) => setTimeout(() => { sound(id, 1.1, rand(0.15, 0.85) * VW, rand(0.2, 0.8) * VH, 0.6); if (i === order.length - 1) { A.world() && A.world().shock(0, 0, 1); S.caKick = 9; } }, 1200 + i * 150));
  }

  // ------------------------------------------------------------------
  //  HOOKS used by film.js
  // ------------------------------------------------------------------
  function onRoll() {
    G.rollAt = now(); G.lastInput = now();
    G.duckNext = now() + rand(50000, 100000);
    setTimeout(() => say('agent', CH[0].say, 5200), 1400);
  }
  function onScene(idx, dir, prev) {
    const c = CH[idx];
    if (prev >= 0 && dir > 0 && CH[prev] && now() - G.enterAt > 2500) showRubric(CH[prev]);
    G.enterAt = now();
    if (!c || dir <= 0 || A.skipping()) return;
    if (!G.seen.has(idx)) subEl.classList.remove('on');
    const first = !G.seen.has(idx); G.seen.add(idx);
    // loading-screen collage between acts
    if (c.act && first && !G.seenAct.has(idx) && !A.reduced) {
      G.seenAct.add(idx);
      showInterlude(c.act[0], c.act[1], c.act[2], c.act[3]);
    }
    if (!first) return;
    spendTokens(6);
    const delay = c.act ? 2300 : 900;
    if (c.say) setTimeout(() => { if (S.active === idx) say(c.sayWho || 'agent', c.say); }, delay);
    if (c.text) setTimeout(() => text(c.text[0], c.text[1]), delay + 1700);
    if (c.wanted) setTimeout(() => setWanted(G.wanted + c.wanted, c.why), delay + 500);
    if (c.overflow) setTimeout(contextOverflow, delay + 300);
    if (c.rival) { G.rival = true; threads.rival.hidden = false; }
    // the rare, once-a-session scare
    if (now() - G.rollAt > 60000 && Math.random() < 0.03) setTimeout(jumpscare, 1200);
  }
  function contextOverflow() {
    if (G.unlimited) return;
    const o = { v: G.tokens };
    gsap.to(o, { v: 3, duration: 1.1, ease: 'power2.in', onUpdate: () => { G.tokens = o.v; }, onComplete() {
      tokBar.classList.add('warn');
      setTimeout(() => { gsap.to(o, { v: 64, duration: 0.9, ease: 'expo.out', onUpdate: () => { G.tokens = o.v; } }); tokBar.classList.remove('warn'); }, 2600);
    } });
  }
  function onEnd(atEnd) {
    html.classList.toggle('gta-end', atEnd);
    if (atEnd) closeAll();
    if (atEnd && !G.ended && S.rolled) {
      G.ended = true;
      banner_('passed', 'MISSION PASSED', 'THE AGENT HANDED BACK THE CONTROLS · RESPECT +', 2900);
      setRespect(5000);
      setTimeout(() => { setWanted(0); G.sanity = 100; }, 600);
      text('agent', 'ok i got rate limited. rohan has the controls back. the end credits are 100% hallucination-free', false);
    }
  }
  function reset() {
    closeAll(); hideInterlude();
    G.seen.clear(); G.seenAct.clear(); G.ended = false; G.combo = 0; G.secHits.clear(); renderCombo();
    setWanted(0); G.tokens = 100; G.sanity = 100; G.mapF = 0;
    if (!G.unlimited) tokBar.classList.remove('inf');
  }
  function click(x, y) {
    G.lastInput = now(); G.idleFired = false;
    if (G.open === 'wheel') { closeWheel(); return true; }
    if (S.atEnd || !S.rolled) return false;
    const h = FX_OFF ? null : hotAt(x, y);
    if (h) { play(h.id, x, y, 'click'); return true; }
    spendTokens(0.5);
    return false;
  }
  let hoverHot = false;
  function hover(x, y, overUi) {
    G.lastInput = now(); G.idleFired = false;
    if (G.open === 'wheel') { const k = wheelPointer(x, y); if (k >= 0) selectSeg(k); return; }
    if (!S.rolled || S.atEnd) return;
    lastMove = now();
    const h = overUi || FX_OFF ? null : hotAt(x, y);
    if (!!h !== hoverHot) { hoverHot = !!h; A.cursorLabel(h ? 'PLAY' : 'CUT'); }
    if (h) {   // hovering a live layer makes it shimmer where you are
      const w = W[h.id], t = now();
      if (t - w.lastHover > 360) { w.lastHover = t; w.env = Math.max(w.env, 0.5); for (let i = 0; i < 3; i++) spark(h.id === 'vox' || h.id === 'pads' ? h.id : 'hats', x + rand(-26, 26), y + rand(-26, 26), { life: 0.3, sz: rand(5, 10), a: 0.8 }); }
    }
  }
  function pointerDown(e) {
    if (e.button !== 2 || !S.rolled || S.atEnd) return;
    if (e.target.closest && e.target.closest('a,button,iframe,.phone,.radio,.finale')) return;
    if (G.open === 'wheel') return;
    openWheel('hold');
  }
  function pointerUp(e) {
    if (e.button !== 2 || G.open !== 'wheel' || wMode !== 'hold') return;
    if (now() - wOpenAt < 230) { wMode = 'toggle'; return; }
    commitWheel();
  }
  addEventListener('pointerdown', pointerDown);
  addEventListener('pointerup', pointerUp);
  addEventListener('contextmenu', (e) => {
    if (!S.rolled || S.atEnd) return;
    if (e.target.closest && e.target.closest('a,.finale,iframe,input')) return;
    e.preventDefault();
  });
  addEventListener('wheel', () => { G.lastInput = now(); G.idleFired = false; }, { passive: true });
  addEventListener('touchstart', () => { G.lastInput = now(); G.idleFired = false; }, { passive: true });

  const hudPhone = document.getElementById('hud-phone');
  hudPhone && hudPhone.addEventListener('click', (e) => { e.stopPropagation(); G.open === 'phone' ? closePhone() : openPhone(); });
  const hudWheel = document.getElementById('hud-wheel');
  hudWheel && hudWheel.addEventListener('click', (e) => { e.stopPropagation(); G.open === 'wheel' ? closeWheel() : openWheel(e.detail === 0 ? 'kbd' : 'toggle'); });
  updatePhoneBtn();

  function beat(i) {
    beatDot.classList.remove('on'); void beatDot.offsetWidth; beatDot.classList.add('on');
    if (G.station === 'temp' && S.rolled) S.caKick = Math.max(S.caKick, i % 2 ? 3 : 6);
  }

  let fr = 0, lastBandOp = -1, fxAcc = 0, fxDrawn = true;
  function frame(dt, y) {
    fr++;
    const t = now();
    // the orchestra (off entirely with reduced motion)
    const op = S.rolled && !FX_OFF ? clamp(1 - S.dim * 1.4) : 0;
    if (Math.abs(op - lastBandOp) > 0.01) { band.style.opacity = op.toFixed(2); lastBandOp = op; }
    if (!FX_OFF) {
      updateSection();
      autoBand();
      fxAcc += dt;
      // simulate + draw at most ~60 times a second, even on 120 Hz screens
      if (op > 0.01 && fxAcc >= 1 / 62) { const t0 = now(); simBand(Math.min(fxAcc, 0.05), t / 1000); drawBand(t / 1000); G.fxMs = lerp(G.fxMs || 0, now() - t0, 0.1); fxAcc = 0; fxDrawn = true; }
      else if (op <= 0.01) { if (fxDrawn) { bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, band.width, band.height); fxDrawn = false; } Q.length = 0; S.vox = 0; S.bass = 0; S.push = 0; fxAcc = 0; }
    }
    // minimap progress
    let f = 0;
    if (S.rolled) {
      if (S.atEnd) f = NB;
      else if (S.active >= 0) { const c = CH[S.active]; f = S.active + clamp((y - c.start) / (c.end - c.start)); }
    }
    G.mapF = lerp(G.mapF, f, 0.12);
    if (fr % 2 === 0) updateMap(G.mapF);
    // bars
    if (fr % 4 === 0) {
      tokFill.style.transform = `scaleX(${(G.unlimited ? 1 : G.tokens / 100).toFixed(3)})`;
      sanFill.style.transform = `scaleX(${(G.sanity / 100).toFixed(3)})`;
      tokBar.classList.toggle('low', !G.unlimited && G.tokens < 22);
    }
    // idle
    if (S.rolled && !S.atEnd && !G.open && !G.interOn && !G.idleFired && G.idleCount < 3 && t - G.lastInput > 20000) bored();
    // duck cameo
    if (S.rolled && !S.atEnd && G.duckNext && t > G.duckNext) { G.duckNext = t + rand(80000, 150000); if (Math.random() < 0.6 || !G.eggs.has('duck')) duckCross(); }
    // duck companion
    const showBud = G.duckOn && S.rolled && !S.atEnd && S.pointerActive && matchMedia('(pointer: fine)').matches;
    buddy.classList.toggle('on', showBud);
    if (showBud) { bud.x = lerp(bud.x, S.mx - 70, 0.06); bud.y = lerp(bud.y, S.my + 18, 0.06); buddy.style.transform = `translate3d(${bud.x.toFixed(1)}px, ${bud.y.toFixed(1)}px, 0) scaleX(${S.mx - 70 > bud.x ? -1 : 1})`; }
  }
  function resize() { layoutBand(); }

  // section name for the radio
  const sectionName = () => songAt(M.t)[2];

  const api = { frame, click, hover, onScene, onRoll, onEnd, reset, resize, beat, cue, sectionName, isOpen: () => !!G.open || !!G.interOn };
  if (/[?&]debug=1/.test(location.search)) window.__seven = { G, duckCross, jumpscare, showInterlude, banner: banner_, openPhone, openWheel, play: (id, x, y) => play(id, x ?? W[id].x, y ?? W[id].y, 'key'), sound, W, M, S, hotAt, setWanted };
  return api;
}
