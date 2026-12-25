// The page plays the app's own rules: hold the button and the athlete does push-ups, with the real recorded voices.
import { RepCounter } from './counter.js';
import { Match } from './match.js';
import { LINES, VOICES, stockId } from './lines.js';
import { INK, athlete, dissolve, idleBend, pixelHeadings, scene } from './pixel.js';

const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, TARGET = 8, AUDIO = '/play/audio/';
const player = new Audio();
const play = (src) => { player.pause(); player.src = src; return player.play().catch(() => {}); };

/* ---------- the playable scene: the crowd of pixels leaps on every push-up ---------- */
let match, counter, bend = 170, held = false, played = false, last = 0, painted = 0, quietUntil = 0, used = {}, jumpAt = -1e9, jump = 0;
const c = $('scene'), x = c.getContext('2d');
function reset() { match = new Match(TARGET); counter = new RepCounter(); $('reps').textContent = 0; }
let ground = 0; // the floor's height on the canvas
function fit() { // the athlete is as big as the space under the buttons allows
  const row = document.querySelector(innerWidth < 860 ? '#count' : '.try'), H = c.clientHeight, W = c.clientWidth, below = Math.max(84, H * 0.12), room = H - below - row.offsetTop - row.offsetHeight - 30;
  const s = Math.max(2, Math.min(5, Math.floor(Math.min(room / 66, W / 160)))); c.width = Math.ceil(W / s); c.height = Math.ceil(H / s); painted = 0; ground = Math.round((H - below) / s);
  c.parentNode.parentNode.style.setProperty('--half', `${74 * s}px`); c.parentNode.parentNode.style.setProperty('--floor', `${below}px`); c.parentNode.parentNode.style.setProperty('--tall', `${68 * s}px`);
  for (const e of document.querySelectorAll('.edge')) { const flip = 'flip' in e.dataset, k = innerWidth < 860 ? 6 : 8; e.width = Math.ceil(e.clientWidth / k); e.height = Math.ceil(e.clientHeight / k); dissolve(e.getContext('2d'), 0, 0, e.width, e.height, { to: INK, time: flip ? 1 : 9000, flip }); }
}
function say(event, t) {
  const minor = ['rep', 'extra', 'story', 'half'].includes(event); if (minor && t < quietUntil) return;
  const list = LINES.en[event], i = used[event] = ((used[event] ?? -1) + 1) % list.length, [who, text] = list[i];
  $('line').hidden = false; $('line').textContent = text; $('line').className = who.toLowerCase(); quietUntil = t + (minor ? 1900 : 2900); play(`${AUDIO}${stockId('en', event, i)}.mp3`);
}
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last); last = t;
  if (played) {
    bend = held ? Math.max(68, bend - dt * 0.24) : Math.min(172, bend + dt * 0.24);
    const e = counter.update({ elbow: bend, flat: true }, t); let ev = [];
    if (e?.type === 'ready' && match.started === null) ev = match.ready(t); else if (e?.type === 'rep') { ev = match.rep(t); jumpAt = t; jump = ev[0] === 'win' ? 1 : ev.length > 1 ? 0.8 : 0.55; } else if (e?.type === 'half') ev = match.half(); else ev = match.tick(t);
    if (ev.length) say(ev[0], t);
    $('reps').textContent = match.runs;
    if (match.over) { played = false; held = false; $('push').textContent = 'Go again'; }
  } else if (!still) { bend = idleBend(t); const p = t % 2600; if (p > 1500 && t - jumpAt > 1600) { jumpAt = t; jump = 0.45; } }
  if (scrollY > innerHeight || t - painted < (played ? 30 : 60) || (still && !played && painted)) return; painted = t;
  const floor = ground, energy = still ? 0 : jump * Math.max(0, 1 - (t - jumpAt) / 900);
  scene(x, c.width, c.height, floor, still ? 1 : t, energy); athlete(x, Math.round(c.width / 2 - 70), floor, bend);
}
const button = $('push');
function down() { if (match.over) { reset(); button.textContent = 'Hold to go down'; } if (!played) { played = true; bend = 172; } held = true; button.classList.add('on'); }
const up = () => { held = false; button.classList.remove('on'); };
button.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); button.focus({ preventScroll: true }); button.setPointerCapture(e.pointerId); down(); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) button.addEventListener(n, up);
button.addEventListener('contextmenu', (e) => e.preventDefault());
button.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } }); button.addEventListener('keyup', up);
document.addEventListener('visibilitychange', () => { if (!document.hidden && match.lastRep !== null) match.lastRep = performance.now(); });
document.querySelector('video').addEventListener('play', () => player.pause());

/* ---------- the verdict in six languages, written by Sarvam 105B and voiced by Bulbul ---------- */
const loaded = {};
async function show(lang) {
  for (const b of $('langs').children) b.setAttribute('aria-pressed', b.dataset.l === lang);
  try {
    const d = await (loaded[lang] ??= fetch(`${AUDIO}demo-${lang}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    document.querySelector('video').pause(); $('excuse').textContent = d.said; $('said').textContent = d.verdict.text; $('excuse').lang = $('said').lang = lang; play(`data:audio/mpeg;base64,${d.verdict.audio}`);
  } catch { delete loaded[lang]; $('said').textContent = 'That voice did not load. Check your connection and tap it again.'; }
}
$('langs').innerHTML = Object.entries(VOICES).map(([l, v]) => `<button type="button" data-l="${l}" aria-pressed="false">${v.english}</button>`).join('');
$('langs').onclick = (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.l); };
$('excuse').textContent = 'I ate four plates of biryani at a wedding, so today I have to settle the score.';

reset(); fit(); pixelHeadings().then(fit); new ResizeObserver(fit).observe(c); requestAnimationFrame(frame);
