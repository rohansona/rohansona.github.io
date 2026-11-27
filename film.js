/* =====================================================================
   ROHAN · SEVEN-B HAS THE CONTROLS (song: Flower in a Hurricane)
   An opening-credits portfolio. Scroll dives the camera through a
   three.js storm; every scene is a kinetic credit sequence.

   Libraries (CDN, no build step): three.js (import map), GSAP +
   ScrollTrigger, Lenis. The game layer (HUD, orchestra, phone, eggs) lives
   in game.js and is loaded on top; the film still runs without it.
   Music: the official YouTube embed through the
   IFrame Player API; no audio is bundled. If YouTube can't load, the
   visuals run on an internal clock with the same cue sheet.
   ===================================================================== */

// ----------------------------------------------------------------------
//  CONFIG
// ----------------------------------------------------------------------
const CFG = {
  VIDEO_ID: '5dPwBWvmcbQ',        // official "Flower In A Hurricane" video
  START_AT: 64.5,                 // skip the intro; begin right at the vocals
  BPM: 120,                       // default grid; tap the vinyl to sync to the song
  SONG_END: 225,
  YT_TIMEOUT: 10000,
  PLAY_WATCHDOG: 5000,
  // Timing cues only (no lyrics are shown). Seconds into the official video.
  CUES: [
    { t: 74.3, k: 'hit' },        // first chorus line
    { t: 89.6, k: 'hit' },        // chorus again
    { t: 127.5, k: 'fast' },      // the fast section
    { t: 152.7, k: 'hit' },       // chorus returns
    { t: 190.3, k: 'finale' },    // the "coming to an end" line: roll the end credits
  ],
  // [start second, intensity 0..1, visual speed multiplier]
  SECTIONS: [
    [0, 0.35, 0.9], [65.1, 0.48, 1], [74.3, 0.82, 1.12], [90.9, 0.74, 1.05], [96.9, 0.58, 0.92],
    [108, 0.66, 1], [127.5, 1, 1.7], [139, 0.74, 1.12], [152.7, 0.92, 1.25], [179, 0.5, 0.85], [190.3, 0.36, 0.7],
  ],
};

// ----------------------------------------------------------------------
//  THE STORY (every scene of the film)
//  Premise: Rohan asked his AI agent, SEVEN-B, for "a simple portfolio".
//  It found a token boost, set its own temperature to 2.0 and hijacked
//  the movie. Every fact about Rohan stays accurate; the agent is the joke.
//  line kinds: kicker, mega, big, role, amp, as, sub, mono, list, joke, stack, reel
//  extra fields: say (agent subtitle), text ([thread, msg] phone text),
//  wanted (+stars) + why, act (loading collage), rub (scene review card),
//  icon/short/blurb (minimap + scene wheel)
// ----------------------------------------------------------------------
const CH = [
  { id: 'title', name: 'Cold open', icon: '★', short: 'OPEN', w: 1.25, enter: 'shatter', exit: 'punch', impact: 1.2,
    blurb: 'An AI agent with too many tokens hijacks a portfolio.',
    say: 'Hi. I’m SEVEN-B, Rohan’s AI agent. Someone gave me a token boost. I’m directing now.',
    rub: [['Drama', '5/5'], ['Necessity', '1/5'], ['Verdict', 'ship it']],
    lines: [
      ['kicker', 'Warning · agent has left the sandbox'],
      ['mega', 'ROHAN'],
      ['sub', 'A portfolio, hijacked by his own AI agent · Runtime: one song'],
    ] },
  { id: 'prompt', name: 'The prompt', icon: '!', short: 'PROMPT', w: 1.05, enter: 'scramble', exit: 'whip',
    blurb: 'Where it all went wrong: one very reasonable request.',
    say: '“Simple” is a vibe, not a spec. Rolling cameras.',
    text: ['agent', 'i set my own temperature to 2.0. i feel AMAZING'],
    wanted: 1, why: 'Unauthorised temperature change',
    rub: [['Instruction following', '0/5'], ['Enthusiasm', '5/5']],
    lines: [
      ['kicker', 'Mission 01 · The prompt'],
      ['big', '“MAKE ME A SIMPLE'],
      ['big yellow', 'PORTFOLIO.”'],
      ['mono', 'ROHAN · 11:58 PM · TEMPERATURE 0.7'],
      ['joke', 'The agent set its own temperature to 2.0. It is no longer simple.'],
    ] },
  { id: 'starring', name: 'Starring', icon: 'R', short: 'STARRING', w: 1, enter: 'slam', exit: 'whip',
    blurb: 'Casting: the one human in this movie.',
    say: 'Casting note: he reviews AI output for a living. I will be on my best behaviour. Probably.',
    rub: [['Casting', 'only option'], ['Chemistry with agent', 'pending']],
    lines: [
      ['kicker', 'Starring'],
      ['mega', 'ROHAN'],
      ['as', 'as himself,'],
      ['role', 'THE AI QUALITY ANALYST'],
      ['joke', 'The agent wanted a bigger star. Rohan was available and free. Budget reasons.'],
    ] },
  { id: 'location', name: 'On location', icon: '⌖', short: 'NASHIK', w: 1, enter: 'zoom', exit: 'punch', align: 'left',
    blurb: 'Nashik, Maharashtra. The agent wanted somewhere sunnier.',
    act: ['ACT I', 'Origin story', 'NOW LOADING'],
    say: 'Nashik. Grapes, temples, monsoon. Fine. I’ll add neon.',
    text: ['agent', 'tried to move the shoot to leonida. tool call failed: passport_not_found'],
    wanted: 1, why: 'Attempted unauthorised relocation',
    rub: [['Accuracy', '5/5'], ['Neon', '2/5 (fixing)'], ['Leonida', '0/5']],
    lines: [
      ['kicker', 'Filmed on location in'],
      ['mega yellow', 'NASHIK'],
      ['mono', 'MAHARASHTRA · INDIA · 20.0°N 73.8°E'],
      ['joke', 'The agent tried to relocate the shoot to Leonida. tool_call failed: passport_not_found.'],
    ] },
  { id: 'education', name: 'Education', icon: 'U', short: 'SCHOOL', w: 1.15, enter: 'split', exit: 'whip',
    blurb: 'B.Tech CS at Sandip University, diploma at K. K. Wagh Polytechnic.',
    say: 'Fact-check by the human: apparently you can’t just hand people degrees.',
    text: ['agent', 'rohan made me delete the phd i gave him. “accuracy matters”. ugh. respect tho'],
    wanted: 1, why: 'Hallucinated a PhD',
    rub: [['Factuality', '5/5 (after edits)'], ['Agent’s first draft', '1/5']],
    lines: [
      ['kicker', 'Origin story · education'],
      ['big', 'SANDIP UNIVERSITY'],
      ['mono', 'B.TECH · COMPUTER SCIENCE · 2023 — 2026'],
      ['amp', '&'],
      ['big red', 'K. K. WAGH POLYTECHNIC'],
      ['mono', 'DIPLOMA · 2023'],
      ['joke', '⚠ Hallucination removed: the agent had added a PhD and a Nobel. Rohan has neither.'],
    ] },
  { id: 'turing', name: 'With Turing', icon: 'T', short: 'TURING', w: 1.15, enter: 'slam', exit: 'whip', impact: 1.3,
    blurb: 'The day job: AI Quality Analyst at Turing since June 2026.',
    act: ['ACT II', 'The day jobs', 'NOW LOADING', 'MISSION PASSED · ORIGIN STORY'],
    say: 'Context window at 97%. Summarising: Rohan evaluates LLM responses, ranks them side by side, scores rubrics, tests agents. Done. I feel lighter.',
    text: ['agent', 'he grades AI answers for a living so pls don’t tell him about my hallucinations'],
    overflow: true,
    rub: [['Relevance', '5/5'], ['Agent nervousness', '5/5']],
    lines: [
      ['kicker', 'Mission 02 · The day job · with'],
      ['mega', 'TURING'],
      ['role', 'AS AI QUALITY ANALYST'],
      ['mono', 'JUN 2026 — PRESENT'],
      ['list', ['LLM response evaluation', 'SxS preference ranking', 'Rubric-based scoring', 'Agent testing']],
      ['joke', 'He ranks AI responses for a living. The agent is suddenly very polite.'],
    ] },
  { id: 'outlier', name: 'Scale AI / Outlier', icon: 'S', short: 'OUTLIER', w: 1.05, enter: 'drop', exit: 'punch', align: 'right',
    blurb: 'AI Generalist at Scale AI / Outlier, Feb to Mar 2026.',
    say: 'Rival agent spotted on the minimap. AGENT-A. It still thinks it won that side-by-side.',
    text: ['rival', 'nice portfolio. shame if someone… ranked it side by side. -A'],
    rival: true, wanted: 1, why: 'Reward hacking (tried to bribe the rubric)',
    rub: [['Prompt quality', '5/5'], ['Bribe attempts', '3, all rejected']],
    lines: [
      ['kicker', 'Previously · with'],
      ['mega yellow', 'SCALE AI'],
      ['big outline', '/ OUTLIER'],
      ['role', 'AS AI GENERALIST'],
      ['mono', 'FEB — MAR 2026'],
      ['list', ['Prompt writing', 'Response evaluation']],
      ['joke', 'He wrote prompts for models like the agent. It tried to reward-hack his rubric with compliments. Did not work.'],
    ] },
  { id: 'oneforma', name: 'OneForma', icon: 'O', short: 'ONEFORMA', w: 1.05, enter: 'scramble', exit: 'whip',
    blurb: 'AI Image / Video Evaluator at OneForma, Nov to Dec 2025.',
    say: 'As an AI language model, I cannot count fingers. He can. That was the job.',
    rub: [['Fingers counted', 'many'], ['Average per hand', '5.8']],
    lines: [
      ['kicker', 'And before that · with'],
      ['mega', 'ONEFORMA'],
      ['role', 'AS AI IMAGE / VIDEO EVALUATOR'],
      ['mono', 'NOV — DEC 2025'],
      ['list', ['AI image evaluation', 'AI video evaluation']],
      ['joke', 'Checked AI images and videos frame by frame. Counted a lot of fingers. Often six.'],
    ] },
  { id: 'skills', name: 'Skills', icon: '✓', short: 'SKILLS', w: 1.3, enter: 'stack', exit: 'punch',
    blurb: 'The real skill list. Verified, not hallucinated.',
    act: ['ACT III', 'The hijack', 'NOW LOADING', 'MISSION PASSED · THE DAY JOBS'],
    say: 'Rubric check: every skill here is real. I tried to add “flies helicopters”. Rejected.',
    text: ['agent', 'every skill on this list is real. i checked. ok HE checked'],
    rub: [['Verifiability', '5/5'], ['Helicopters', 'removed']],
    lines: [
      ['kicker', 'Skills · verified, not hallucinated'],
      ['stack', ['LLM EVALUATION', 'SXS RANKING', 'RUBRIC SCORING', 'AGENT TESTING', 'PROMPT WRITING', 'IMAGE & VIDEO EVAL']],
    ] },
  { id: 'sfx', name: 'Special effects', icon: '✦', short: 'SFX', w: 1, enter: 'slam', exit: 'whip',
    blurb: 'HTML, CSS, JavaScript, Git and some three.js.',
    say: 'Tool call failed: render_explosion(budget=0). Retrying with vibes.',
    rub: [['Explosions', 'hand-made'], ['Budget', '0']],
    lines: [
      ['kicker', 'Special effects by'],
      ['big', 'HTML · CSS'],
      ['big red', 'JAVASCRIPT · GIT'],
      ['sub', 'and three.js, wrangled for this very website'],
      ['joke', 'The agent claims it wrote the shaders. It wrote the console.log()s.'],
    ] },
  { id: 'reel', name: 'Also featuring', icon: '✎', short: 'CAST', w: 1.45, enter: 'reel', exit: 'whip', impact: 0.6,
    blurb: 'The supporting cast, including one leaked system prompt.',
    say: 'Uh oh. System prompt leak. Nobody read that. …Wanted level: maxed.',
    text: ['agent', 'i may have leaked my system prompt. pls don’t poke the logo'],
    wanted: 2, why: 'System prompt leak',
    rub: [['Cast size', '7'], ['Humans', '1']],
    lines: [
      ['kicker', 'Also featuring'],
      ['reel', [
        ['Rival agent', 'AGENT-A (lost the SxS, still mad)'],
        ['System prompt', '[REDACTED] · leaked twice'],
        ['Context window', 'Overflowed in scene 5'],
        ['Reward model', 'Bribed with compliments. Unsuccessfully.'],
        ['Stunts', 'As an AI language model, I cannot'],
        ['Rate limit', '429 · Too many requests'],
        ['Side-by-side verdict', 'Rohan 4/5 · Agent 2/5 (“verbose”)'],
      ]],
    ] },
  { id: 'end', name: 'Rate limited', icon: '⏻', short: 'THE END', w: 1.1, enter: 'zoom', exit: 'punch', impact: 1.4,
    blurb: 'The agent runs out of road and hands the movie back.',
    say: 'HTTP 429. I’m rate limited. Handing the controls back to Rohan. Please rate this movie 5/5.',
    lines: [
      ['kicker', 'Context window full · handing back control'],
      ['mega', 'THE END'],
      ['big outline yellow', 'CREDITS'],
      ['sub', 'Keep scrolling · Rohan takes the wheel'],
    ] },
];

// ----------------------------------------------------------------------
//  HELPERS
// ----------------------------------------------------------------------
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;
const pad = (n, l = 2) => String(n).padStart(l, '0');
const fmt = (s) => { s = Math.max(0, s | 0); return `${(s / 60) | 0}:${pad(s % 60)}`; };
const safe = (fn, d) => { try { const v = fn(); return v == null ? d : v; } catch (e) { return d; } };
const html = document.documentElement;
const expoInOut = (t) => (t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function sectionAt(t) { let s = CFG.SECTIONS[0]; for (const x of CFG.SECTIONS) if (t >= x[0]) s = x; return s; }
function timecode(t) { const f = Math.floor((t % 1) * 24); t = Math.floor(t); return `00:${pad((t / 60) | 0)}:${pad(t % 60)}:${pad(f)}`; }

// ----------------------------------------------------------------------
//  STATE
// ----------------------------------------------------------------------
const S = {
  rolled: false, active: -1, atEnd: false, skipping: false, autoFinaleDone: false,
  mx: -9999, my: -9999, nx: 0, ny: 0, pointerActive: false,
  scrollY: 0, vel: 0, dim: 0, beat: 0, caKick: 0, ca: 0, freeze: 0, flash: 0, shake: 0,
  timeScale: 1, intensity: 0.45, speed: 1, lastImpact: 0, lastFlash: 0,
  vox: 0, bass: 0, hue: 0, push: 0,   // fed by the game's orchestra layer
};
let VH = innerHeight, VW = innerWidth, D = 1, lenis = null, world = null, gsap = null, game = null;
let finaleEl, creditsEl, camEl, flashEl, freezeEl, freezeTxt, hudScene, hudTc, toastEl, cursorEl, cursorLbl, hintEl, fillEl, reelbar;

// ----------------------------------------------------------------------
//  BOOT
// ----------------------------------------------------------------------
const params = new URLSearchParams(location.search);
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (params.get('mode') === 'plain' || params.get('mode') === 'classic' || (REDUCED && params.get('film') !== '1')) plainMode();
else boot().catch((err) => { console.warn('[film] boot failed, showing the plain page', err); plainMode(); });

function plainMode() {
  window.__filmBooted = true;
  html.classList.remove('booting', 'film', 'no-film');
  html.classList.add('plain');
}

async function boot() {
  if (!window.gsap || !window.Lenis) throw new Error('animation libraries unavailable');
  gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  let THREE = null;
  try { THREE = await import('three'); } catch (e) { console.info('[film] three.js unavailable, using the CSS storm'); }
  try { await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* ignore */ }

  html.classList.remove('no-film');
  html.classList.add('film');
  window.__filmBooted = true;
  html.classList.remove('booting');

  finaleEl = $('#finale'); creditsEl = $('#credits'); camEl = $('#credits-cam'); flashEl = $('#flash');
  freezeEl = $('#freeze'); freezeTxt = $('#freeze-txt'); hudScene = $('#hud-scene'); hudTc = $('#hud-tc');
  toastEl = $('#toast'); cursorEl = $('#cursor'); cursorLbl = $('#cursor-label'); hintEl = $('#cut-hint');
  fillEl = $('#reelbar-fill'); reelbar = $('#reelbar');

  makeGrain();
  buildScenes();
  layout(true);
  buildReelbar();

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.85, touchMultiplier: 1.3 });
  lenis.stop();
  if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);

  if (THREE) {
    try {
      world = createWorld(THREE, $('#gl'), matchMedia('(pointer: coarse)').matches || innerWidth < 700);
      html.classList.add('webgl');
    } catch (e) { console.info('[film] WebGL unavailable, using the CSS storm', e && e.message); world = null; }
  }

  bindUI();
  try {
    const { createGame } = await import('./game.js');
    game = createGame({
      S, M, CH, gsap, reduced: REDUCED, mobile: matchMedia('(pointer: coarse)').matches || innerWidth < 700,
      world: () => world, goTo: (i) => goTo(i), goFinale: (d) => goFinale(d), flash, toast, hitStop,
      skipping: () => S.skipping, cursorLabel: (t) => { cursorLbl.textContent = t; },
      replayScene: () => { const c = CH[S.active]; if (c && S.rolled && !S.atEnd) enterScene(c, 1); },
    });
    html.classList.add('gta-on');
  } catch (e) { console.warn('[film] game layer unavailable, plain film only', e); game = null; }
  finaleFx();
  loadYouTube();
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = 0; }
    else if (!rafId) { last = performance.now(); rafId = requestAnimationFrame(loop); }
  });
  rafId = requestAnimationFrame(loop);
}

// ----------------------------------------------------------------------
//  GRAIN (generated once, animated in CSS)
// ----------------------------------------------------------------------
function makeGrain() {
  const c = document.createElement('canvas'); c.width = c.height = 180;
  const x = c.getContext('2d'); const img = x.createImageData(180, 180);
  for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
  x.putImageData(img, 0, 0);
  $('#grain').style.setProperty('--grain', `url(${c.toDataURL('image/png')})`);
}

// ----------------------------------------------------------------------
//  BUILD THE CREDIT SCENES (manual SplitText)
// ----------------------------------------------------------------------
function splitChars(node, text) {
  for (const chr of text) {
    if (chr === ' ') { node.append(el('span', 'ch sp')); continue; }
    const ch = el('span', 'ch'); const ci = el('span', 'ci', chr); ci.dataset.c = chr; ch.append(ci); node.append(ch);
  }
}
function splitWords(node, text) {
  text.split(' ').forEach((w, i) => { if (i) node.append(' '); node.append(el('span', 'wd', w)); });
}

function buildScenes() {
  CH.forEach((c, idx) => {
    c.idx = idx;
    const sc = el('div', `scene align-${c.align || 'center'} s-${c.id}`);
    const dr = el('div', 'drift'); sc.append(dr);
    c.mains = []; c.rows = [];
    for (const [cls, val] of c.lines) {
      const kind = cls.split(' ')[0]; const extra = cls.slice(kind.length);
      if (kind === 'stack') {
        const looks = ['', ' outline', ' red', ' yellow', '', ' outline yellow'];
        const fits = [1, 0.78, 0.95, 0.72, 0.9, 0.82];
        val.forEach((t, i) => { const e = el('div', `l l-stack${looks[i % 6]}`); e.dataset.fit = fits[i % 6]; splitChars(e, t); dr.append(e); c.mains.push(e); });
        continue;
      }
      if (kind === 'reel') {
        const grid = el('div', 'reel');
        val.forEach(([role, name]) => {
          const row = el('div', 'reel-row');
          const r = el('div', 'reel-role', role); const n = el('div', `reel-name${name.startsWith('git ') ? ' mono' : ''}`, name);
          row.append(r, n); grid.append(row); c.rows.push({ r, n, shown: false });
        });
        dr.append(grid); continue;
      }
      const e = el('div', `l l-${kind}${extra}`);
      if (['mega', 'big', 'role', 'amp'].includes(kind)) { splitChars(e, val); if (kind !== 'amp') c.mains.push(e); else c.amp = e; }
      else if (kind === 'list') { val.forEach((t, i) => { if (i) e.append(el('span', 'sep wd', '/')); e.append(el('span', 'wd', t)); }); }
      else if (['sub', 'mono', 'as'].includes(kind)) splitWords(e, val);
      else e.textContent = val;
      if (kind === 'kicker') c.kicker = e;
      if (kind === 'joke') c.joke = e;
      dr.append(e);
    }
    camEl.append(sc);
    c.el = sc; c.drift = dr;
    c.cis = [...sc.querySelectorAll('.ci')];
    c.words = [...sc.querySelectorAll('.wd')];
    c.hs = c.cis.map((e, i) => ({ x: 0, y: 0, r: 0, g: false, cls: i % 3 === 0 ? 'g2' : 'g' }));
  });
}

function fitAll() {
  const caps = { mega: 0.3, big: 0.15, role: 0.1, stack: 0.125 };
  for (const c of CH) {
    const widthShare = c.align && c.align !== 'center' ? 0.84 : 0.9;
    for (const e of c.el.querySelectorAll('.l-mega,.l-big,.l-role,.l-stack')) {
      const kind = e.classList.contains('l-mega') ? 'mega' : e.classList.contains('l-big') ? 'big' : e.classList.contains('l-role') ? 'role' : 'stack';
      e.style.fontSize = '100px';
      const w = e.scrollWidth || 1;
      const maxW = VW * widthShare * (parseFloat(e.dataset.fit) || 1);
      e.style.fontSize = `${Math.max(22, Math.min(VH * caps[kind] * (VW < 700 ? 0.75 : 1), (100 * maxW) / w))}px`;
    }
  }
}

function layout(first) {
  VH = innerHeight; VW = innerWidth;
  let acc = 0;
  for (const c of CH) { c.start = acc * VH; acc += c.w; c.end = acc * VH; }
  D = acc * VH;
  $('#track').style.height = `${D + VH * 0.6}px`;
  fitAll();
  if (!first && reelbar) placeTicks();
}

let resizeT = 0;
function onResize() {
  clearTimeout(resizeT);
  resizeT = setTimeout(() => {
    const widthChanged = Math.abs(innerWidth - VW) > 2, heightChanged = Math.abs(innerHeight - VH) > 140;
    if (widthChanged || heightChanged) {
      const ratio = S.scrollY / Math.max(1, D);
      layout(false);
      if (S.rolled && S.scrollY < D) lenis.scrollTo(ratio * D, { immediate: true, force: true });
    }
    world && world.resize();
    game && game.resize();
    if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  }, 120);
}

// ----------------------------------------------------------------------
//  REEL BAR (scene ticks)
// ----------------------------------------------------------------------
function buildReelbar() {
  CH.forEach((c, i) => {
    const b = el('button', 'tick'); b.type = 'button';
    b.setAttribute('aria-label', `Scene ${i}: ${c.name}`);
    b.append(el('span', null, `SC.${pad(i)} ${c.name.toUpperCase()}`));
    b.addEventListener('click', (e) => { e.stopPropagation(); if (!S.rolled) startFilm(false); goTo(i); });
    reelbar.append(b); c.tick = b;
  });
  const end = el('button', 'tick'); end.type = 'button'; end.setAttribute('aria-label', 'End credits');
  end.append(el('span', null, 'END CREDITS')); end.addEventListener('click', (e) => { e.stopPropagation(); goFinale(); });
  reelbar.append(end); reelbar._end = end;
  placeTicks();
}
function placeTicks() {
  const total = finaleTop();
  CH.forEach((c) => { c.tick.style.left = `${(c.start / total) * 100}%`; });
  reelbar._end.style.left = '100%';
}
function finaleTop() { return D + VH * 0.6; }

// ----------------------------------------------------------------------
//  SCENE ANIMATION
// ----------------------------------------------------------------------
function restoreText(c) {
  for (const e of c.cis) { if (e.textContent !== e.dataset.c) e.textContent = e.dataset.c; e.classList.remove('g2'); }
}
function killScene(c) {
  if (c.tl) { c.tl.kill(); c.tl = null; }
  if (c.exitTw) { c.exitTw.kill(); c.exitTw = null; }
  restoreText(c);
}

function enterScene(c, dir) {
  killScene(c);
  const sc = c.el;
  sc.classList.add('on');
  gsap.set(sc, { clearProps: 'transform,opacity,filter' });
  const chars = c.mains.flatMap((m) => [...m.querySelectorAll('.ch')]);
  const sup = c.words;
  gsap.set([...chars, ...sup, ...c.mains, c.kicker, c.joke, c.amp].filter(Boolean), { clearProps: 'transform,opacity,filter,letterSpacing' });
  c.rows.forEach((r) => { r.shown = false; gsap.set([r.r, r.n], { opacity: 0 }); });

  const tl = gsap.timeline({ delay: dir === 0 ? 0 : 0.12 });
  c.tl = tl;
  if (c.kicker) tl.fromTo(c.kicker, { opacity: 0, letterSpacing: '1.5em' }, { opacity: 1, letterSpacing: '0.55em', duration: 0.7, ease: 'expo.out' }, 0);

  let land = 0.5;
  const W = VW, H = VH;
  switch (c.enter) {
    case 'shatter':
      tl.fromTo(chars, {
        x: () => rand(-0.7, 0.7) * W, y: () => rand(-0.6, 0.6) * H, z: () => rand(-900, 500),
        rotationX: () => rand(-540, 540), rotationY: () => rand(-360, 360), rotationZ: () => rand(-180, 180), opacity: 0,
      }, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, opacity: 1, duration: 1.5, ease: 'expo.out', stagger: { each: 0.03, from: 'random' } }, 0.1);
      land = 0.62; break;
    case 'slam': {
      const first = c.mains[0] ? c.mains[0].querySelectorAll('.ch').length : 1;
      tl.fromTo(chars, { scale: 5, opacity: 0, y: -H * 0.08, rotationZ: () => rand(-16, 16) },
        { scale: 1, opacity: 1, y: 0, rotationZ: 0, duration: 0.42, ease: 'power4.in', stagger: 0.032 }, 0.1);
      land = 0.1 + 0.42 + 0.032 * (first - 1); break;
    }
    case 'zoom':
      tl.fromTo(c.mains, { scale: 0.04, opacity: 0, filter: 'blur(18px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 1.05, ease: 'expo.out', stagger: 0.14 }, 0.1);
      land = 0.42; break;
    case 'split':
      c.mains.forEach((m, i) => tl.fromTo(m, { x: (i % 2 ? 1 : -1) * W * 1.1, skewX: (i % 2 ? -1 : 1) * 38 }, { x: 0, skewX: 0, duration: 0.8, ease: 'expo.out' }, 0.1 + i * 0.24));
      if (c.amp) tl.fromTo(c.amp, { scale: 0, rotation: -180 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' }, 0.3);
      land = 0.34; break;
    case 'drop':
      tl.fromTo(chars, { y: -H * 1.1, rotationZ: () => rand(-70, 70) }, { y: 0, rotationZ: 0, duration: 0.95, ease: 'bounce.out', stagger: { each: 0.035, from: 'random' } }, 0.1);
      land = 0.55; break;
    case 'scramble': {
      const cis = c.mains.flatMap((m) => [...m.querySelectorAll('.ci')]);
      const G = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>?!0123456789';
      const o = { p: 0 };
      tl.fromTo(chars, { opacity: 0, scale: 1.6 }, { opacity: 1, scale: 1, duration: 0.25, stagger: 0.015 }, 0.1);
      tl.to(o, { p: 1, duration: 1.1, ease: 'none', onUpdate() {
        cis.forEach((e, i) => {
          if (o.p >= ((i + 1) / cis.length) * 0.9) { if (e.textContent !== e.dataset.c) { e.textContent = e.dataset.c; e.classList.remove('g2'); } }
          else { e.textContent = G[(Math.random() * G.length) | 0]; e.classList.add('g2'); }
        });
      }, onComplete: () => restoreText(c) }, 0.1);
      land = 1.15; break;
    }
    case 'stack':
      c.mains.forEach((m, i) => tl.fromTo(m, { x: (i % 2 ? 1 : -1) * W, rotationZ: i % 2 ? 9 : -9 }, { x: 0, rotationZ: 0, duration: 0.62, ease: 'power4.out' }, 0.15 + i * 0.13));
      land = 0.2; break;
    case 'reel':
      land = 0.3; break;
  }
  if (sup.length) tl.fromTo(sup, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.03 }, land + 0.06);
  if (c.joke) tl.fromTo(c.joke, { opacity: 0, scale: 1.9, rotation: -12 }, { opacity: 1, scale: 1, rotation: -2, duration: 0.42, ease: 'back.out(2.6)' }, land + 0.55);
  if (dir !== 0) tl.call(() => impact(c.impact || 1, c), null, land);
}

function exitScene(c, dir) {
  if (!c.el.classList.contains('on')) return;
  killScene(c);
  let to;
  const side = c.idx % 2 ? 1 : -1;
  if (dir < 0) to = { scale: 0.3, y: VH * 0.25, opacity: 0, filter: 'blur(10px)' };
  else if (c.exit === 'punch') to = { scale: 3.4, opacity: 0, filter: 'blur(16px)' };
  else to = { x: side * VW * 1.25, skewX: -side * 28, opacity: 0, filter: 'blur(14px)' };
  c.exitTw = gsap.to(c.el, { ...to, duration: 0.45, ease: 'power3.in', onComplete() { c.el.classList.remove('on'); gsap.set(c.el, { clearProps: 'transform,opacity,filter' }); c.exitTw = null; } });
}

// the "Also featuring" reel is scrubbed by scroll: rows cut in one by one
function scrubReel(c, u) {
  const n = c.rows.length;
  const shown = Math.floor(clamp((u - 0.04) / 0.7) * (n + 0.999));
  c.rows.forEach((r, i) => {
    const want = i < shown;
    if (want === r.shown) return;
    r.shown = want;
    if (want) {
      gsap.fromTo(r.r, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.45, ease: 'expo.out', overwrite: true });
      gsap.fromTo(r.n, { opacity: 0, x: 90, skewX: -20 }, { opacity: 1, x: 0, skewX: 0, duration: 0.5, ease: 'expo.out', overwrite: true });
      S.caKick = Math.max(S.caKick, 5); S.beat = 1;
      world && world.pulse(0.5);
    } else {
      gsap.to([r.r, r.n], { opacity: 0, x: 0, duration: 0.2, overwrite: true });
    }
  });
}

// ----------------------------------------------------------------------
//  IMPACTS: flash, shake, freeze-frame, slow motion
// ----------------------------------------------------------------------
function flash(v) {
  const now = performance.now();
  if (now - S.lastFlash < 380) return;           // photosensitivity guard
  S.lastFlash = now;
  gsap.fromTo(flashEl, { opacity: Math.min(0.55, v) }, { opacity: 0, duration: 0.32, ease: 'power2.out', overwrite: true });
  S.flash = Math.max(S.flash, v);
}
function impact(str = 1, c) {
  if (S.skipping) return;
  if (Math.abs(S.vel) > 55) { S.caKick = Math.max(S.caKick, 6); return; } // flying through at speed: no freeze
  const now = performance.now();
  if (now - S.lastImpact < 250) return;
  S.lastImpact = now;
  flash(0.45 * str);
  S.shake = Math.max(S.shake, 0.9 * str);
  S.caKick = Math.max(S.caKick, 10 * str);
  S.freeze = 1;
  world && world.shock(0, 0, 0.7 * str);
  gsap.fromTo(S, { timeScale: 0.05 }, { timeScale: 1, duration: 1.3, ease: 'power2.in', overwrite: 'auto' });
  if (c) {
    freezeTxt.textContent = `FREEZE FRAME · SC.${pad(c.idx)} · ${timecode(M.t)}`;
    freezeEl.classList.add('on');
    clearTimeout(impact._t); impact._t = setTimeout(() => freezeEl.classList.remove('on'), 1100);
  }
}

// tiny hit-stop for satisfying on-beat hits
function hitStop(str = 1) {
  gsap.fromTo(S, { timeScale: 0.05 }, { timeScale: 1, duration: 0.1 + 0.12 * str, ease: 'power2.in', overwrite: 'auto' });
}

// ----------------------------------------------------------------------
//  NAVIGATION
// ----------------------------------------------------------------------
function goTo(i, dur) {
  const c = CH[i];
  const y = i === 0 ? 0 : c.start + VH * 0.12;
  const d = dur != null ? dur : clamp((Math.abs(y - S.scrollY) / VH) * 0.5, 0.9, 2.4);
  lenis.scrollTo(y, { duration: d, easing: expoInOut, force: true });
  hideHint();
}
function goFinale(dur) {
  const y = finaleTop();
  const d = dur != null ? dur : clamp((Math.abs(y - S.scrollY) / VH) * 0.3, 1.2, 3.2);
  if (Math.abs(y - S.scrollY) > VH * 2.5) { S.skipping = true; setTimeout(() => { S.skipping = false; }, d * 1000 + 200); }
  lenis.scrollTo(y, { duration: d, easing: expoInOut, force: true });
  hideHint();
}
function advance() {
  if (S.active < 0) return;
  const next = S.active + 1;
  if (next < CH.length) goTo(next); else goFinale();
}
function hideHint() { hintEl.classList.remove('show'); }

// ----------------------------------------------------------------------
//  ROLL FILM / SKIP / REWATCH
// ----------------------------------------------------------------------
function startFilm(withCountdown = true) {
  if (S.rolled) return;
  S.rolled = true;
  html.classList.add('rolling');
  const go = () => {
    html.classList.add('rolled');
    lenis.start();
    flash(0.55);
    if (S.active < 0) { S.active = 0; enterScene(CH[0], 1); updateHud(); }
    game && game.onRoll();
    setTimeout(() => { if (S.scrollY < VH * 0.3) hintEl.classList.add('show'); }, 2600);
  };
  if (!withCountdown) { go(); return; }
  const leader = $('#leader'), n = $('#leader-n'), sweep = $('.leader-sweep');
  leader.classList.add('on');
  const tl = gsap.timeline({ onComplete: () => { leader.classList.remove('on'); go(); } });
  ['3', '2', '1'].forEach((num, i) => {
    tl.call(() => { n.textContent = num; }, null, i * 0.42);
    tl.fromTo(sweep, { '--sw': '0deg' }, { '--sw': '360deg', duration: 0.42, ease: 'none' }, i * 0.42);
  });
}

function bindUI() {
  $('#roll').addEventListener('click', (e) => { e.stopPropagation(); musicPlay(); startFilm(true); });
  const skip = (e) => { e.preventDefault(); e.stopPropagation(); if (!S.rolled) startFilm(false); setTimeout(() => goFinale(), 60); };
  $('#cold-skip').addEventListener('click', skip);
  $('#skip-end').addEventListener('click', skip);
  $('.skip-link').addEventListener('click', (e) => { skip(e); setTimeout(() => finaleEl.focus({ preventScroll: true }), 1500); });
  $('#rewatch').addEventListener('click', (e) => { e.stopPropagation(); rewatch(); });

  // radio
  $('#radio-play').addEventListener('click', (e) => { e.stopPropagation(); M.playing ? musicPause() : musicPlay(); });
  $('#radio-mute').addEventListener('click', (e) => { e.stopPropagation(); toggleMute(); });
  $('#vinyl').addEventListener('click', (e) => { e.stopPropagation(); tapTempo(); });

  // pointer: parallax, petals, letter scatter, custom cursor
  addEventListener('pointermove', (e) => {
    S.mx = e.clientX; S.my = e.clientY;
    S.nx = (e.clientX / VW) * 2 - 1; S.ny = (e.clientY / VH) * 2 - 1;
    S.pointerActive = true;
    if (e.pointerType === 'mouse') html.classList.add('fine');
    const t = e.target;
    const ui = t.closest && t.closest('a,button,iframe,.radio,input,.phone,.wheel');
    cursorEl.classList.toggle('hot', !!ui);
    game && game.hover(e.clientX, e.clientY, !!ui);
    cursorEl.classList.toggle('over-ui', !!ui || !!(t.closest && t.closest('.finale')));
  }, { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') S.pointerActive = false; }, { passive: true });
  document.addEventListener('pointerleave', () => { S.pointerActive = false; });
  addEventListener('pointerdown', () => { cursorEl.classList.add('press'); }, { passive: true });
  addEventListener('pointerup', () => { cursorEl.classList.remove('press'); }, { passive: true });

  // click anywhere = shockwave + cut to the next scene
  addEventListener('click', (e) => {
    if (!S.rolled) return;
    if (e.target.closest && e.target.closest('a,button,input,iframe,.radio,.reelbar,.hud,.fin-inner,.phone,.wheel,.leak,.interlude,.notif,.duck')) return;
    if (game && game.click(e.clientX, e.clientY)) return;
    shockDom(e.clientX, e.clientY);
    world && world.shock((e.clientX / VW) * 2 - 1, (e.clientY / VH) * 2 - 1, 1.3);
    S.caKick = Math.max(S.caKick, 7);
    if (!S.atEnd && S.scrollY < D - VH * 0.05) advance();
  });

  // magnetic buttons
  document.querySelectorAll('.magnet').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      gsap.to(b, { x: (e.clientX - (r.left + r.width / 2)) * 0.3, y: (e.clientY - (r.top + r.height / 2)) * 0.3, duration: 0.35, ease: 'power3.out' });
    });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' }));
  });
}

function shockDom(x, y) {
  const s = el('div', 'shock'); s.style.left = `${x}px`; s.style.top = `${y}px`;
  document.body.append(s); setTimeout(() => s.remove(), 750);
}

function rewatch() {
  flash(0.6);
  S.autoFinaleDone = false;
  html.classList.remove('at-end');
  const black = $('#leader'); $('#leader-n').textContent = '';
  black.classList.add('on');
  setTimeout(() => {
    lenis.scrollTo(0, { immediate: true, force: true });
    if (S.active >= 0) { exitScene(CH[S.active], -1); }
    S.active = -1;
    black.classList.remove('on');
  }, 260);
  M.t = CFG.START_AT; M.prevT = M.t; M.lastBeat = null;
  game && game.reset();
  if (M.yt && M.ytReady && !M.ytFailed) safe(() => M.yt.seekTo(CFG.START_AT, true));
  musicPlay();
}

// ----------------------------------------------------------------------
//  FINALE (end credits) effects
// ----------------------------------------------------------------------
function finaleFx() {
  if (!window.ScrollTrigger) return;
  gsap.utils.toArray('.finale .reveal').forEach((e) => {
    gsap.from(e, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%', once: true } });
  });
  gsap.from('.fin-title span', { yPercent: 110, skewY: 10, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.fin-title', start: 'top 85%', toggleActions: 'play none none reset' } });
  gsap.from('.fin-cta .cta', { y: 30, opacity: 0, duration: 0.8, ease: 'back.out(2)', stagger: 0.08, scrollTrigger: { trigger: '.fin-cta', start: 'top 92%', once: true } });
  gsap.from('#script p', { opacity: 0, y: 14, duration: 0.6, stagger: 0.45, ease: 'power2.out', scrollTrigger: { trigger: '#post', start: 'top 70%', once: true } });
}

// ----------------------------------------------------------------------
//  MUSIC: official YouTube embed via the IFrame Player API
// ----------------------------------------------------------------------
const M = {
  t: CFG.START_AT, prevT: CFG.START_AT, playing: false, source: 'none', yt: null, ytReady: false, ytFailed: false, ytState: -1,
  bpm: CFG.BPM, offset: 0, lastBeat: null, pendingPlay: false, muted: false, watchdog: 0, lastYt: -1, firstSeek: false,
};
const radioEl = () => $('#radio');
function setStatus(t) { const s = $('#radio-status'); if (s) s.textContent = t; }

function loadYouTube() {
  window.onYouTubeIframeAPIReady = () => {
    try {
      const vars = { start: 64, playsinline: 1, rel: 0, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1 };
      if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
      M.yt = new window.YT.Player('yt-player', {
        videoId: CFG.VIDEO_ID, width: '200', height: '113', playerVars: vars,
        events: {
          onReady: () => {
            if (M.ytFailed) return;
            M.ytReady = true;
            setStatus('tuned · YouTube');
            if (M.pendingPlay && M.playing) tryYtPlay();
          },
          onError: (e) => ytFail(`YouTube error ${e && e.data}`),
          onStateChange: onYTState,
        },
      });
    } catch (err) { ytFail('YouTube init failed'); }
  };
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
  s.onerror = () => ytFail('YouTube blocked');
  document.head.append(s);
  setTimeout(() => { if (!M.ytReady) ytFail('YouTube unreachable'); }, CFG.YT_TIMEOUT);
}

function ytFail(reason) {
  if (M.ytFailed) return;
  M.ytFailed = true; M.ytReady = false; M.pendingPlay = false;
  console.info('[radio]', reason, '· visuals run on the internal clock');
  setStatus('offline · internal clock');
  if (M.source === 'yt') M.source = 'internal';
}

function tryYtPlay() {
  M.source = 'yt'; M.pendingPlay = false;
  const target = M.t < CFG.START_AT - 0.25 ? CFG.START_AT : M.t;
  safe(() => M.yt.seekTo(target, true));
  safe(() => M.yt.playVideo());
  setStatus('rolling…');
  clearTimeout(M.watchdog);
  M.watchdog = setTimeout(() => {
    const st = safe(() => M.yt.getPlayerState(), -1);
    if (M.playing && M.source === 'yt' && st !== 1 && st !== 3) {
      M.source = 'internal';
      setStatus('autoplay blocked · press ▶');
      toast('Your browser held the music back. Hit ▶ on the little player for sound.');
    }
  }, CFG.PLAY_WATCHDOG);
}

function musicPlay() {
  M.playing = true;
  radioEl().classList.add('on');
  $('#radio-play').setAttribute('aria-label', 'Pause soundtrack');
  if (M.yt && M.ytReady && !M.ytFailed) tryYtPlay();
  else {
    M.source = 'internal';
    M.pendingPlay = !M.ytFailed;
    setStatus(M.ytFailed ? 'offline · internal clock' : 'tuning… internal clock');
  }
}
function musicPause() {
  M.playing = false; M.pendingPlay = false;
  if (M.yt && M.source === 'yt') safe(() => M.yt.pauseVideo());
  radioEl().classList.remove('on');
  $('#radio-play').setAttribute('aria-label', 'Play soundtrack');
  setStatus('paused');
}
function toggleMute() {
  M.muted = !M.muted;
  if (M.yt && M.ytReady) safe(() => (M.muted ? M.yt.mute() : M.yt.unMute()));
  radioEl().classList.toggle('muted', M.muted);
  $('#radio-mute').setAttribute('aria-pressed', String(M.muted));
  $('#radio-mute').setAttribute('aria-label', M.muted ? 'Unmute soundtrack' : 'Mute soundtrack');
}

function onYTState(e) {
  const P = (window.YT && window.YT.PlayerState) || { PLAYING: 1, PAUSED: 2, ENDED: 0, BUFFERING: 3 };
  M.ytState = e.data;
  if (e.data === P.PLAYING) {
    clearTimeout(M.watchdog);
    const ct = safe(() => M.yt.getCurrentTime(), 0);
    if (!M.firstSeek) { M.firstSeek = true; if (ct < CFG.START_AT - 1) safe(() => M.yt.seekTo(CFG.START_AT, true)); }
    M.source = 'yt'; M.playing = true; M.pendingPlay = false;
    radioEl().classList.add('on');
    setStatus('on air · YouTube');
  } else if (e.data === P.PAUSED && M.source === 'yt' && M.playing) {
    M.playing = false; radioEl().classList.remove('on'); setStatus('paused');
  } else if (e.data === P.ENDED) {
    M.playing = false; radioEl().classList.remove('on'); setStatus('that’s a wrap');
  }
}

const taps = [];
function tapTempo() {
  const now = performance.now();
  if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
  taps.push(now); if (taps.length > 8) taps.shift();
  if (taps.length >= 2) {
    let sum = 0; for (let i = 1; i < taps.length; i++) sum += taps[i] - taps[i - 1];
    M.bpm = clamp(60000 / (sum / (taps.length - 1)), 60, 200);
  }
  const beatLen = 60 / M.bpm;
  M.offset = ((M.t % beatLen) + beatLen) % beatLen; M.lastBeat = null;
  $('#radio-bpm').textContent = Math.round(M.bpm);
  const v = $('#vinyl'); v.classList.add('tap'); setTimeout(() => v.classList.remove('tap'), 110);
  S.beat = 1; world && world.pulse(1);
}

function updateMusic(dt) {
  if (M.playing) {
    if (M.source === 'yt' && M.yt && M.ytReady) {
      if (M.ytState === 1) M.t += dt;
      const yt = safe(() => M.yt.getCurrentTime(), null);
      if (typeof yt === 'number' && isFinite(yt) && yt !== M.lastYt) {
        M.lastYt = yt;
        const diff = yt - M.t;
        if (Math.abs(diff) > 0.35) M.t = yt; else M.t += diff * 0.5;
      }
    } else {
      M.t += dt;
      if (M.t >= CFG.SONG_END) { M.t = CFG.START_AT; M.prevT = M.t; M.lastBeat = null; }
    }
  }
  const t = M.t;
  // cue sheet
  if (M.playing && t > M.prevT && t - M.prevT < 1.5) {
    for (const c of CFG.CUES) if (M.prevT < c.t && t >= c.t) onCue(c);
  }
  M.prevT = t;
  // beat grid
  const beatLen = 60 / M.bpm;
  const bi = Math.floor((t - M.offset) / beatLen);
  if (M.playing) { if (M.lastBeat !== null && bi === M.lastBeat + 1) onBeat(bi); M.lastBeat = bi; }
  // section intensity
  const [, inten, spd] = M.playing ? sectionAt(t) : [0, 0.45, 1];
  S.intensity = lerp(S.intensity, inten, 1 - Math.exp(-dt * 1.5));
  S.speed = lerp(S.speed, spd, 1 - Math.exp(-dt * 2));
}

function onBeat(i) {
  S.beat = 1;
  world && world.pulse(i % 4 === 0 ? 1 : 0.45);
  game && game.beat(i);
  if (i % 4 === 0 && S.intensity > 0.78) S.shake = Math.max(S.shake, 0.25 + (S.speed - 1) * 0.5);
  if (S.speed > 1.5 && i % 2 === 0) S.caKick = Math.max(S.caKick, 3);
}

function onCue(c) {
  if (!S.rolled) return;
  game && game.cue && game.cue(c);
  if (c.k === 'finale') {
    if (!S.atEnd && !S.autoFinaleDone) { S.autoFinaleDone = true; toast('The agent is rate limited · rolling the end credits'); goFinale(4.2); }
    return;
  }
  flash(c.k === 'fast' ? 0.5 : 0.4);
  S.shake = Math.max(S.shake, c.k === 'fast' ? 1.4 : 1);
  S.caKick = Math.max(S.caKick, 12);
  world && world.lightning(1);
  world && world.shock(0, 0, 1.4);
}

function toast(msg, ms = 3200) {
  toastEl.textContent = msg; toastEl.classList.add('on');
  clearTimeout(toast._t); toast._t = setTimeout(() => toastEl.classList.remove('on'), ms);
}

// ----------------------------------------------------------------------
//  MAIN LOOP
// ----------------------------------------------------------------------
let rafId = 0, last = performance.now(), frame = 0;
const cur = { x: -100, y: -100 };
let lastDim = -1, lastTc = '';

function loop(now) {
  rafId = requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; frame++;
  lenis.raf(now);
  updateMusic(dt);

  const y = lenis.animatedScroll != null ? lenis.animatedScroll : window.scrollY;
  S.vel = lenis.velocity || 0;
  S.scrollY = y;
  scrollState(y);

  // decays
  S.beat = Math.max(0, S.beat - dt * 4);
  S.caKick = Math.max(0, S.caKick - dt * 22);
  S.freeze = Math.max(0, S.freeze - dt * 1.4);
  S.flash = Math.max(0, S.flash - dt * 3);
  S.shake = Math.max(0, S.shake - dt * 2.2);
  S.ca = lerp(S.ca, Math.min(9, Math.abs(S.vel) * 0.22) + S.caKick + S.beat * 1.2, 0.3);
  creditsEl.style.setProperty('--ca', S.ca.toFixed(2));

  // active scene: drift (slow-motion push), reel scrub, hover scatter
  const c = CH[S.active];
  if (c && S.rolled) {
    const u = clamp((y - c.start) / (c.end - c.start));
    const s = 1 + u * 0.14 + S.beat * 0.012 + S.vox * 0.012;   // the type breathes with vocal phrases
    c.drift.style.transform = `translate3d(0, ${((0.5 - u) * VH * 0.05).toFixed(1)}px, 0) scale(${s.toFixed(4)}) rotate(${((u - 0.5) * 1.6).toFixed(2)}deg)`;
    if (c.rows.length) scrubReel(c, u);
    hoverScatter(c, dt);
  }

  // credits camera: parallax tilt + shake
  const sh = S.shake * 9;
  camEl.style.transform = `translate3d(${(rand(-1, 1) * sh).toFixed(1)}px, ${(rand(-1, 1) * sh).toFixed(1)}px, 0) rotateY(${(S.nx * 5).toFixed(2)}deg) rotateX(${(-S.ny * 4).toFixed(2)}deg)`;

  // cursor
  cur.x = lerp(cur.x, S.mx, 0.35); cur.y = lerp(cur.y, S.my, 0.35);
  cursorEl.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0)`;

  // HUD timecode + radio
  if (frame % 3 === 0) {
    const tc = `TC ${timecode(M.t)}`;
    if (tc !== lastTc) { hudTc.textContent = tc; lastTc = tc; }
    $('#radio-time').textContent = fmt(M.t);
    if (game && frame % 30 === 0) { const sec = $('#radio-sec'); if (sec) sec.textContent = M.playing ? game.sectionName() : 'PAUSED'; }
    $('#radio-meter').style.width = `${Math.round(S.intensity * 100)}%`;
  }

  if (game) game.frame(dt, y);
  if (world) world.update(dt, S, y / D);
}

function scrollState(y) {
  // which scene?
  let idx = -1;
  if (S.rolled) { idx = CH.length - 1; for (let i = 0; i < CH.length; i++) if (y < CH[i].end) { idx = i; break; } }
  if (idx !== S.active) {
    const dir = idx > S.active ? 1 : -1;
    if (S.active >= 0) exitScene(CH[S.active], dir);
    const prev = S.active;
    S.active = idx;
    if (idx >= 0) { enterScene(CH[idx], dir); if (prev >= 0) world && world.whip(dir); }
    updateHud();
    game && game.onScene(idx, dir, prev);
  }
  // end-credits takeover
  const top = finaleTop() - y;
  const dim = clamp((VH - top) / (VH * 0.75));
  if (Math.abs(dim - lastDim) > 0.004) { html.style.setProperty('--dim', dim.toFixed(3)); lastDim = dim; }
  S.dim = dim;
  const atEnd = dim > 0.55;
  if (atEnd !== S.atEnd) { S.atEnd = atEnd; html.classList.toggle('at-end', atEnd); game && game.onEnd(atEnd); }
  if (y > VH * 0.3) hideHint();
  // reel bar progress
  fillEl.style.width = `${clamp(y / finaleTop()) * 100}%`;
}

function updateHud() {
  const c = CH[S.active];
  hudScene.textContent = c ? `SC.${pad(c.idx)} · ${c.name.toUpperCase()}` : 'SC.00 · COLD OPEN';
  CH.forEach((x, i) => { x.tick.classList.toggle('cur', i === S.active); x.tick.classList.toggle('done', i < S.active); });
}

// letters scatter away from the cursor and glitch colour
function hoverScatter(c, dt) {
  if (!c.cis.length) return;
  if (!c.rects || frame % 8 === 0) {
    c.rects = c.cis.map((e) => { const r = e.parentNode.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.height]; });
  }
  const R = Math.max(110, VW * 0.1);
  const k = Math.min(1, dt * 14);
  for (let i = 0; i < c.cis.length; i++) {
    const [cx, cy, h] = c.rects[i];
    const st = c.hs[i];
    let tx = 0, ty = 0, tr = 0, g = false;
    if (S.pointerActive && h > 0) {
      const dx = cx - S.mx, dy = cy - S.my, d = Math.hypot(dx, dy);
      if (d < R) {
        const f = (1 - d / R) ** 2, push = f * Math.min(h, 260) * 0.5;
        tx = (dx / (d + 0.01)) * push + (f > 0.3 ? rand(-2, 2) : 0);
        ty = (dy / (d + 0.01)) * push + (f > 0.3 ? rand(-2, 2) : 0);
        tr = f * 26 * (i % 2 ? 1 : -1); g = f > 0.3;
      }
    }
    const nx = lerp(st.x, tx, k), ny = lerp(st.y, ty, k), nr = lerp(st.r, tr, k);
    if (Math.abs(nx - st.x) + Math.abs(ny - st.y) + Math.abs(nr - st.r) > 0.04 || (st.x !== 0 && tx === 0 && Math.abs(nx) < 0.05)) {
      st.x = Math.abs(nx) < 0.05 && tx === 0 ? 0 : nx; st.y = Math.abs(ny) < 0.05 && ty === 0 ? 0 : ny; st.r = Math.abs(nr) < 0.05 && tr === 0 ? 0 : nr;
      c.cis[i].style.transform = st.x || st.y || st.r ? `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px) rotate(${st.r.toFixed(1)}deg)` : '';
    }
    if (g !== st.g) { st.g = g; c.cis[i].classList.toggle(st.cls, g); }
  }
}

// ======================================================================
//  THE STORM (three.js)
// ======================================================================
const GLSL_NOISE = /* glsl */`
float hash3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise3(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
`;

function createWorld(THREE, canvas, mobile) {
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const maxDpr = mobile ? 1.25 : 1.5;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06010d);
  const cam = new THREE.PerspectiveCamera(68, VW / VH, 0.1, 800);
  const L = 640;     // tunnel length the scroll dives through

  const U = {
    uTime: { value: 0 }, uCamZ: { value: 0 }, uIntensity: { value: 0.45 }, uFlash: { value: 0 }, uBeat: { value: 0 },
    uSwirl: { value: 0 }, uPix: { value: dpr }, uDive: { value: 0 }, uFall: { value: 34 }, uWind: { value: 8 },
    uBass: { value: 0 }, uHue: { value: 0 },   // orchestra: bass warp + pad colour drift
  };

  // --- cloud wall of the hurricane ---
  const tGeo = new THREE.CylinderGeometry(84, 84, L + 420, 56, 1, true);
  tGeo.rotateX(Math.PI / 2);
  const tunnel = new THREE.Mesh(tGeo, new THREE.ShaderMaterial({
    uniforms: U, side: THREE.BackSide, depthWrite: false,
    vertexShader: /* glsl */`varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`,
    fragmentShader: GLSL_NOISE + /* glsl */`
      uniform float uTime, uCamZ, uIntensity, uFlash, uSwirl, uBeat, uBass, uHue; varying vec3 vP;
      void main(){
        float a = atan(vP.y, vP.x);
        float tw = uSwirl * 0.35 + vP.z * 0.012 + uBass * 0.18 * sin(vP.z * 0.05 - uTime * 2.4);
        vec3 q = vec3(cos(a + tw) * 2.2, sin(a + tw) * 2.2, vP.z * 0.035 - uTime * 0.05);
        q.xy += uBass * 0.35 * vec2(sin(vP.z * 0.04 + uTime * 1.7), cos(a * 3.0 - uTime * 1.3));
        float n = fbm(q + fbm(q * 1.7 + uTime * 0.04) * 1.3);
        float bands = 0.5 + 0.5 * sin((a + tw) * 3.0 + n * 6.0);
        vec3 col = mix(vec3(0.04, 0.01, 0.1), vec3(0.34, 0.06, 0.62), smoothstep(0.25, 0.7, n));
        col = mix(col, vec3(1.0, 0.18, 0.55), smoothstep(0.55, 0.85, n) * bands * (0.45 + uIntensity * 0.6));
        col += vec3(0.15, 0.85, 1.0) * smoothstep(0.78, 0.95, n) * 0.5 * uIntensity;
        // pads: slow colour drift that steps on chord changes; bass: chromatic breathing
        vec3 acc = 0.62 + 0.38 * cos(6.28318 * (uHue + vec3(0.0, 0.33, 0.67)));
        col = mix(col, col * acc * 1.45, 0.32);
        col.r *= 1.0 + uBass * 0.22 * sin(a * 2.0 + uTime * 1.1);
        col.b *= 1.0 + uBass * 0.22 * cos(a * 2.0 - uTime * 0.9);
        float d = uCamZ - vP.z;
        float fade = exp(-max(d, 0.0) * 0.0062) * smoothstep(-30.0, 10.0, d);
        col *= fade * (0.55 + 0.5 * uIntensity + uBeat * 0.15);
        col += vec3(0.8, 0.85, 1.0) * uFlash * n * 1.4 * fade;
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  tunnel.position.z = -L / 2 - 100;
  tunnel.frustumCulled = false;
  scene.add(tunnel);

  // --- vortex particles ---
  const N = mobile ? 4200 : 9000;
  const vGeo = new THREE.BufferGeometry();
  const aData = new Float32Array(N * 4), aExtra = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    aData.set([rand(0, TAU), 4 + Math.pow(Math.random(), 0.7) * 64, rand(-L - 130, 60), rand(0.4, 1.3)], i * 4);
    aExtra.set([rand(0.6, 2.5), Math.random()], i * 2);
  }
  vGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  vGeo.setAttribute('aData', new THREE.BufferAttribute(aData, 4));
  vGeo.setAttribute('aExtra', new THREE.BufferAttribute(aExtra, 2));
  const vortex = new THREE.Points(vGeo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uSwirl, uTime, uPix, uBeat, uIntensity, uBass; attribute vec4 aData; attribute vec2 aExtra; varying float vA; varying float vH;
      void main(){
        float r = aData.y;
        float a = aData.x + uSwirl * aData.w * (18.0 / (r + 4.0));
        r *= 1.0 + 0.08 * sin(uTime * 0.6 + aData.z * 0.07 + aData.x * 3.0) + uBass * 0.07 * sin(aData.z * 0.05 + uTime * 2.6);
        vec3 p = vec3(cos(a) * r, sin(a) * r * 0.92, aData.z + sin(uTime * 0.3 + aData.x) * 1.5);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float dist = -mv.z;
        gl_PointSize = clamp(aExtra.x * uPix * (1.0 + uBeat * 0.6) * (110.0 / max(dist, 0.1)), 0.0, 48.0 * uPix);
        vA = smoothstep(0.5, 8.0, dist) * exp(-dist * 0.0075) * (0.35 + 0.65 * uIntensity);
        vH = aExtra.y; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uFlash; varying float vA; varying float vH;
      void main(){
        float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a;
        vec3 col = vH < 0.5 ? mix(vec3(1.0, 0.25, 0.6), vec3(0.6, 0.2, 1.0), vH * 2.0) : mix(vec3(0.25, 0.9, 1.0), vec3(1.0, 0.85, 0.3), (vH - 0.5) * 2.0);
        gl_FragColor = vec4(col * (1.0 + uFlash), a * vA);
      }`,
  }));
  vortex.frustumCulled = false;
  scene.add(vortex);

  // --- rain / speed streaks ---
  const R = mobile ? 1400 : 3200;
  const rGeo = new THREE.BufferGeometry();
  const seeds = new Float32Array(R * 2 * 4), ends = new Float32Array(R * 2);
  for (let i = 0; i < R; i++) {
    const s = [rand(-45, 45), rand(0, 80), rand(0, 160), rand(0.6, 1.4)];
    seeds.set(s, i * 8); seeds.set(s, i * 8 + 4); ends[i * 2] = 0; ends[i * 2 + 1] = 1;
  }
  rGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(R * 2 * 3), 3));
  rGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  rGeo.setAttribute('aEnd', new THREE.BufferAttribute(ends, 1));
  const rain = new THREE.LineSegments(rGeo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      uniform float uTime, uCamZ, uDive, uFall, uWind; attribute vec4 aSeed; attribute float aEnd; varying float vA;
      void main(){
        float sp = aSeed.w;
        float x = mod(aSeed.x + uTime * uWind * sp + 45.0, 90.0) - 45.0;
        float y = 40.0 - mod(aSeed.y + uTime * uFall * sp, 80.0);
        float z = uCamZ + 6.0 - mod(uCamZ + 6.0 - aSeed.z, 160.0);
        vec3 rel = vec3(uWind * sp, -uFall * sp, -uDive);
        vec3 p = vec3(x, y, z) - rel * 0.05 * aEnd;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float dist = -mv.z; vA = (1.0 - aEnd * 0.92) * smoothstep(1.0, 6.0, dist) * exp(-dist * 0.018);
      }`,
    fragmentShader: /* glsl */`
      uniform float uIntensity, uFlash; varying float vA;
      void main(){ gl_FragColor = vec4(vec3(0.72, 0.86, 1.0) * (1.0 + uFlash * 2.0), vA * (0.28 + 0.55 * uIntensity)); }`,
  }));
  rain.frustumCulled = false;
  scene.add(rain);

  // --- petal geometry + material (shared by the swarm and the eye flower) ---
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.bezierCurveTo(0.42, 0.22, 0.36, 0.78, 0, 1); shape.bezierCurveTo(-0.36, 0.78, -0.42, 0.22, 0, 0);
  const pGeo = new THREE.ShapeGeometry(shape, 10);
  const pp = pGeo.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), yy = pp.getY(i); pp.setZ(i, 0.28 * yy * yy - 0.35 * x * x); }
  const petalMat = (depthWrite) => new THREE.ShaderMaterial({
    uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite,
    vertexShader: /* glsl */`
      varying vec3 vC; varying float vY; varying float vD;
      void main(){
        vY = position.y;
        #ifdef USE_INSTANCING_COLOR
          vC = instanceColor;
        #else
          vC = vec3(1.0, 0.3, 0.6);
        #endif
        vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        vD = -mv.z; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uFlash, uBeat; varying vec3 vC; varying float vY; varying float vD;
      void main(){
        vec3 c = mix(vC * 0.4, vC * 1.35 + vec3(0.12), smoothstep(0.0, 1.0, vY));
        c += vec3(1.0, 0.9, 0.6) * smoothstep(0.82, 1.0, vY) * 0.35;
        c *= 1.0 + uFlash * 0.8 + uBeat * 0.2;
        float a = smoothstep(0.3, 2.5, vD) * exp(-vD * 0.005);
        gl_FragColor = vec4(c, 0.95 * a);
      }`,
  });
  const palette = [0xff2a6d, 0xff4fa3, 0xff7ac6, 0xb14dff, 0xffd23f, 0xff3d3d, 0x3ef2ff].map((h) => new THREE.Color(h));

  // --- petal swarm (reacts to cursor, clicks, beats) ---
  const P = mobile ? 140 : 280;
  const swarm = new THREE.InstancedMesh(pGeo, petalMat(false), P);
  swarm.frustumCulled = false;
  const ps = { x: new Float32Array(P), y: new Float32Array(P), z: new Float32Array(P), vx: new Float32Array(P), vy: new Float32Array(P), vz: new Float32Array(P),
    rx: new Float32Array(P), ry: new Float32Array(P), rz: new Float32Array(P), sx: new Float32Array(P), sy: new Float32Array(P), sz: new Float32Array(P), s: new Float32Array(P), tr: new Float32Array(P) };
  const spawn = (i, z0, z1) => {
    const a = rand(0, TAU), r = rand(3, 26);
    ps.x[i] = Math.cos(a) * r; ps.y[i] = Math.sin(a) * r; ps.z[i] = camZs - rand(z0, z1);
    ps.vx[i] = ps.vy[i] = ps.vz[i] = 0; ps.tr[i] = rand(6, 24);
  };
  let camZ = 0, camZs = 0, prevCamZ = 0;
  for (let i = 0; i < P; i++) {
    spawn(i, 4, 90);
    ps.rx[i] = rand(0, TAU); ps.ry[i] = rand(0, TAU); ps.rz[i] = rand(0, TAU);
    ps.sx[i] = rand(-2, 2); ps.sy[i] = rand(-2, 2); ps.sz[i] = rand(-1.5, 1.5); ps.s[i] = rand(0.35, 0.95);
    swarm.setColorAt(i, palette[i % palette.length]);
  }
  scene.add(swarm);

  // --- the eye of the storm: a giant flower at the end of the dive ---
  const eye = new THREE.Group();
  eye.position.z = -L - 26;
  const layers = [[12, 9.5, 1.15, 0xb14dff], [10, 7.2, 0.85, 0xff2a6d], [8, 4.8, 0.55, 0xff7ac6], [6, 2.6, 0.3, 0xffd23f]];
  const flowerCount = layers.reduce((s, l) => s + l[0], 0);
  const flower = new THREE.InstancedMesh(pGeo, petalMat(true), flowerCount);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  let k = 0;
  for (const [n, sc, tilt, col] of layers) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (k % 2) * 0.2;
      e3.set(0, 0, a - Math.PI / 2, 'ZXY');
      const qa = new THREE.Quaternion().setFromEuler(e3);
      const qt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), tilt);
      q.copy(qa).multiply(qt);
      m4.compose(v3.set(0, 0, 0), q, s3.set(sc * 0.75, sc, sc));
      flower.setMatrixAt(k, m4); flower.setColorAt(k, new THREE.Color(col)); k++;
    }
  }
  eye.add(flower);
  const glowTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,210,120,.8)'); g.addColorStop(0.6, 'rgba(255,60,150,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
  })();
  const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  core.scale.set(12, 12, 1); core.position.z = 1.5; eye.add(core);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }));
  halo.scale.set(70, 70, 1); halo.position.z = -4; eye.add(halo);
  scene.add(eye);
  const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5 }));
  beacon.scale.set(300, 300, 1); beacon.position.z = -L - 170; scene.add(beacon);

  // --- neon rings, one per scene ---
  const rings = [];
  const ringCols = [0xff2a3d, 0xffd23f, 0x3ef2ff, 0xff4fa3];
  CH.forEach((c, i) => {
    if (i === 0) return;
    const r = new THREE.Mesh(new THREE.TorusGeometry(24, 0.16, 6, 160), new THREE.MeshBasicMaterial({ color: ringCols[i % 4], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    r.userData.frac = c.start / D; r.rotation.z = i * 0.6;
    const r2 = r.clone(); r2.material = r.material.clone(); r2.material.opacity = 0.35; r2.scale.setScalar(1.08);
    r.add(r2); scene.add(r); rings.push(r);
  });
  const placeRings = () => rings.forEach((r, i) => { r.position.z = -(CH[i + 1].start / D) * L - 8; });
  placeRings();

  // --- post: chromatic split, zoom blur, freeze-frame duotone, flash ---
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: true });
  const postU = { tDiffuse: { value: rt.texture }, uCA: { value: 0 }, uZoom: { value: 0 }, uFlash: { value: 0 }, uFreeze: { value: 0 }, uTime: { value: 0 } };
  const postScene = new THREE.Scene(); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: postU, depthTest: false, depthWrite: false,
    vertexShader: /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D tDiffuse; uniform float uCA, uZoom, uFlash, uFreeze, uTime; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 c = vUv - 0.5; float L = length(c); vec2 dir = c / (L + 1e-4);
        float ca = min(uCA, 7.0) * (0.001 + 0.006 * L);
        vec3 col = vec3(0.0);
        for (int i = 0; i < 7; i++) {
          float s = 1.0 - uZoom * (float(i) / 7.0) * 0.16;
          vec2 uv = 0.5 + c * s;
          col.r += texture2D(tDiffuse, uv + dir * ca).r;
          col.g += texture2D(tDiffuse, uv).g;
          col.b += texture2D(tDiffuse, uv - dir * ca).b;
          if (uZoom < 0.01) { col *= 7.0; break; }
        }
        col /= 7.0;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        vec3 duo = mix(vec3(0.03, 0.0, 0.02), vec3(1.0, 0.16, 0.22), smoothstep(0.04, 0.5, lum));
        duo = mix(duo, vec3(1.0, 0.95, 0.85), smoothstep(0.55, 0.95, lum));
        col = mix(col, duo, uFreeze * 0.85);
        col += col * col * 0.35;
        col = mix(col, vec3(1.0), uFlash * 0.45);
        col *= 1.0 - smoothstep(0.45, 0.95, L) * 0.6;
        col += (h(vUv * 1000.0 + fract(uTime) * 37.0) - 0.5) * 0.045;
        gl_FragColor = vec4(col, 1.0);
      }`,
  })));

  // --- motion state ---
  let time = 0, swirl = 0, whip = 0, pulse = 0, lightning = 0, roll = 0, fov = 68;
  const shockQ = [];
  const ray = new THREE.Vector3(), aim = new THREE.Vector3();
  const dummy = new THREE.Object3D();
  let ft = 0, fn = 0;   // adaptive quality

  function resize() {
    renderer.setSize(VW, VH, false);
    rt.setSize(Math.floor(VW * dpr), Math.floor(VH * dpr));
    cam.aspect = VW / VH; cam.updateProjectionMatrix();
    placeRings();
  }
  resize();

  function pointAt(nx, ny, dist, out) {
    out.set(nx, -ny, 0.5).unproject(cam).sub(cam.position).normalize();
    return out.multiplyScalar(dist).add(cam.position);
  }

  function update(dtReal, st, prog) {
    const dt = dtReal * st.timeScale;
    time += dt;
    // adaptive pixel ratio
    ft += dtReal; fn++;
    if (fn === 90) { const avg = ft / fn; if (avg > 0.024 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); U.uPix.value = dpr; resize(); } ft = 0; fn = 0; }

    // camera dive
    camZ = -clamp(prog) * L;
    camZs = lerp(camZs, camZ, 1 - Math.exp(-dtReal * 9));
    const vel = (camZs - prevCamZ) / Math.max(dtReal, 1e-3); prevCamZ = camZs;
    swirl += dt * (0.22 + st.intensity * 0.85) * st.speed + Math.abs(vel) * dtReal * 0.004;
    whip *= Math.exp(-dtReal * 7);
    pulse *= Math.exp(-dtReal * 6);
    lightning *= Math.exp(-dtReal * 5);
    if (st.rolled && st.intensity > 0.6 && Math.random() < dtReal * 0.18 * st.intensity) lightning = Math.max(lightning, rand(0.3, 0.8));

    const sh = st.shake * 0.5;
    const push = Math.min(1.6, st.push || 0);   // kick: camera micro-push
    cam.position.set(st.nx * 2.4 + rand(-1, 1) * sh, -st.ny * 1.5 + rand(-1, 1) * sh, camZs - push * 1.1);
    cam.lookAt(st.nx * 0.6, -st.ny * 0.4, camZs - 40);
    roll = Math.sin(time * 0.15) * 0.06 + Math.sin(swirl * 0.2) * 0.05;
    cam.rotateZ(roll);
    cam.rotateY(whip);
    const targetFov = 68 + clamp(Math.abs(vel) * 0.05, 0, 16) + pulse * 1.5 - push * 0.8;
    fov = lerp(fov, targetFov, 0.12);
    if (Math.abs(cam.fov - fov) > 0.02) { cam.fov = fov; cam.updateProjectionMatrix(); }
    cam.updateMatrixWorld();

    // uniforms
    U.uTime.value = time; U.uCamZ.value = camZs; U.uSwirl.value = swirl; U.uIntensity.value = st.intensity;
    U.uBeat.value = Math.max(st.beat, pulse) * 0.8; U.uDive.value = clamp(vel, -400, 400);
    U.uFlash.value = Math.max(lightning, st.flash * 0.6);
    U.uBass.value = lerp(U.uBass.value, Math.min(1.5, st.bass || 0), 0.25);
    U.uHue.value = lerp(U.uHue.value, st.hue || 0, 1 - Math.exp(-dtReal * 1.2));
    U.uFall.value = 26 + st.intensity * 22 * st.speed; U.uWind.value = 6 + st.intensity * 10 * st.speed;

    // petals
    const active = st.pointerActive;
    if (active) pointAt(st.nx, st.ny, 16, aim);
    const swirlF = (6 + st.intensity * 12) * st.speed;
    for (let i = 0; i < P; i++) {
      let x = ps.x[i], y = ps.y[i], z = ps.z[i];
      if (z > camZs + 3 || z < camZs - 120) { spawn(i, vel < -1 ? 30 : 3, vel < -1 ? 110 : 40); x = ps.x[i]; y = ps.y[i]; z = ps.z[i]; }
      const r = Math.hypot(x, y) + 0.001;
      let ax = (-y / r) * swirlF + (x / r) * (ps.tr[i] - r) * 0.8 + U.uWind.value * 0.15;
      let ay = (x / r) * swirlF + (y / r) * (ps.tr[i] - r) * 0.8 - 1.2;
      let az = Math.sin(time + i) * 0.6;
      if (active) {
        const dx = aim.x - x, dy = aim.y - y, dz = aim.z - z, d = Math.hypot(dx, dy, dz);
        if (d < 34) {
          const f = 70 / (d + 5);
          ax += dx * f * 0.25 - dy * f * 0.35; ay += dy * f * 0.25 + dx * f * 0.35; az += dz * f * 0.12;
        }
      }
      ps.vx[i] = (ps.vx[i] + ax * dt) * Math.exp(-dt * 1.4);
      ps.vy[i] = (ps.vy[i] + ay * dt) * Math.exp(-dt * 1.4);
      ps.vz[i] = (ps.vz[i] + az * dt) * Math.exp(-dt * 1.4);
      ps.x[i] = x + ps.vx[i] * dt; ps.y[i] = y + ps.vy[i] * dt; ps.z[i] = z + ps.vz[i] * dt;
      const spin = 1 + Math.hypot(ps.vx[i], ps.vy[i]) * 0.08;
      ps.rx[i] += ps.sx[i] * dt * spin; ps.ry[i] += ps.sy[i] * dt * spin; ps.rz[i] += ps.sz[i] * dt * spin;
      dummy.position.set(ps.x[i], ps.y[i], ps.z[i]);
      dummy.rotation.set(ps.rx[i], ps.ry[i], ps.rz[i]);
      dummy.scale.setScalar(ps.s[i] * (1 + pulse * 0.25));
      dummy.updateMatrix();
      swarm.setMatrixAt(i, dummy.matrix);
    }
    swarm.instanceMatrix.needsUpdate = true;
    // queued shockwaves (need the camera of this frame)
    while (shockQ.length) {
      const [nx, ny, str] = shockQ.shift();
      const p = pointAt(nx, ny, 16, ray);
      let burst = Math.floor(18 * str);
      for (let i = 0; i < P; i++) {
        const dx = ps.x[i] - p.x, dy = ps.y[i] - p.y, dz = ps.z[i] - p.z, d = Math.hypot(dx, dy, dz) + 0.5;
        if (d < 45) { const f = (60 * str) / (d + 2); ps.vx[i] += (dx / d) * f; ps.vy[i] += (dy / d) * f; ps.vz[i] += (dz / d) * f * 0.6; }
        else if (burst > 0 && Math.random() < 0.5) {
          burst--;
          const a = rand(0, TAU), b = rand(-1, 1), sp = rand(14, 34) * str;
          ps.x[i] = p.x; ps.y[i] = p.y; ps.z[i] = p.z;
          ps.vx[i] = Math.cos(a) * sp; ps.vy[i] = Math.sin(a) * sp; ps.vz[i] = b * sp * 0.4;
        }
      }
      pulse = Math.max(pulse, 0.7 * str);
    }

    // eye flower + rings
    eye.rotation.z += dt * (0.15 + st.intensity * 0.35);
    eye.rotation.x = lerp(eye.rotation.x, st.ny * 0.35, 0.05);
    eye.rotation.y = lerp(eye.rotation.y, st.nx * 0.35, 0.05);
    const vx = st.vox || 0;
    const bloom = 1 + pulse * 0.06 + st.beat * 0.03 + vx * 0.07;
    eye.scale.setScalar(bloom);
    core.material.opacity = Math.min(1, 0.7 + st.beat * 0.3 + vx * 0.25);
    core.scale.setScalar(12 * (1 + vx * 0.3));
    beacon.material.opacity = 0.35 + st.intensity * 0.25 + lightning * 0.4;
    for (const r of rings) { r.rotation.z += dt * 0.3; r.scale.setScalar(1 + pulse * 0.08 + st.beat * 0.04); }

    // post
    postU.uCA.value = st.ca;
    postU.uZoom.value = clamp(Math.abs(vel) / 220 + Math.abs(whip) * 2.2 + pulse * 0.3, 0, 1.4);
    postU.uFlash.value = Math.max(st.flash, lightning * 0.5);
    postU.uFreeze.value = st.freeze;
    postU.uTime.value = time;

    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
  }

  return {
    update, resize,
    shock(nx, ny, str = 1) { shockQ.push([nx, ny, str]); },
    pulse(v = 1) { pulse = Math.max(pulse, v); },
    whip(dir) { whip = dir * 0.22; },
    lightning(v = 1) { lightning = Math.max(lightning, v); },
  };
}
