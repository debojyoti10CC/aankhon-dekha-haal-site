// The page plays the app's own rules: hold the button and the athlete does push-ups, with the real recorded voices.
import { RepCounter } from './counter.js';
import { Match } from './match.js';
import { LINES, VOICES, stockId } from './lines.js';
import { INK, athlete, idleBend, pixelText, scene } from './pixel.js';

const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches, TARGET = 8, AUDIO = '/play/audio/';
const player = new Audio();
const play = (src) => { player.pause(); player.src = src; return player.play().catch(() => {}); };

/* ---------- the playable scene ---------- */
let title = null, floor = 0, match, counter, bend = 170, held = false, played = false, last = 0, painted = 0, quietUntil = 0, used = {};
const c = $('scene'), x = c.getContext('2d');
function reset() { match = new Match(TARGET); counter = new RepCounter(); $('count').textContent = 0; $('count').parentElement.classList.remove('won'); }
async function fit() {
  await document.fonts.load('700 40px Khand', 'आ').catch(() => {});
  const w = c.clientWidth, h = c.clientHeight, board = document.querySelector('.board').offsetHeight, s = Math.max(3, Math.floor(Math.min(w / 100, (h - board) / 62)));
  c.width = Math.ceil(w / s); c.height = Math.ceil(h / s); floor = c.height - Math.ceil(board / s) - 7;
  title = ['आँखों', 'देखा हाल'].map((t) => pixelText(t, `700 ${Math.max(11, Math.min(26, Math.floor(c.width / 4.6), Math.floor((floor - 26) / 2.2)))}px Khand`, INK)); painted = 0;
}
function say(event, t) {
  const small = ['rep', 'extra', 'story', 'half'].includes(event); if (small && t < quietUntil) return;
  const list = LINES.en[event], i = used[event] = ((used[event] ?? -1) + 1) % list.length, [who, text] = list[i];
  $('bubble').hidden = false; $('bubble').textContent = text; $('bubble').className = who === 'B' ? 'b' : ''; quietUntil = t + (small ? 1900 : 2900); play(`${AUDIO}${stockId('en', event, i)}.mp3`);
}
function frame(t) {
  requestAnimationFrame(frame); const dt = Math.min(50, t - last); last = t;
  if (played) {
    bend = held ? Math.max(68, bend - dt * 0.24) : Math.min(172, bend + dt * 0.24);
    const e = counter.update({ elbow: bend, flat: true }, t); let ev = [];
    if (e?.type === 'ready' && match.started === null) ev = match.ready(t); else if (e?.type === 'rep') ev = match.rep(t); else if (e?.type === 'half') ev = match.half(); else ev = match.tick(t);
    if (ev.length) say(ev[0], t);
    $('count').textContent = match.runs; $('count').parentElement.classList.toggle('won', match.won);
    if (match.over) { played = false; held = false; $('push').textContent = 'Go again'; }
  } else if (!still) bend = idleBend(t);
  if (!title || scrollY > innerHeight || t - painted < (played ? 30 : 66) || (still && !played && painted)) return; painted = t;
  scene(x, c.width, c.height, floor, still ? 0 : t);
  let y = Math.max(2, Math.round((floor - 32 - title[0].height - title[1].height) / 2)); for (const l of title) { x.drawImage(l, Math.round(c.width * 0.05), y); y += l.height - 3; }
  athlete(x, Math.round(c.width * (c.width > 130 ? 0.6 : 0.5) - 26), floor + 4, bend);
}
const button = $('push');
function down() { if (match.over) { reset(); button.textContent = 'Hold to go down'; } if (!played) { played = true; bend = 172; } held = true; button.classList.add('on'); }
const up = () => { held = false; button.classList.remove('on'); };
button.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); button.focus({ preventScroll: true }); button.setPointerCapture(e.pointerId); down(); });
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) button.addEventListener(n, up);
button.addEventListener('contextmenu', (e) => e.preventDefault());
button.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) down(); } }); button.addEventListener('keyup', up);
document.addEventListener('visibilitychange', () => { if (!document.hidden && match.lastRep !== null) match.lastRep = performance.now(); });
document.querySelector('.clip video').addEventListener('play', () => player.pause());

/* ---------- the verdict in six languages, written by Sarvam 105B and voiced by Bulbul ---------- */
const show = async (lang, speak) => {
  for (const b of $('langs').children) b.setAttribute('aria-pressed', b.dataset.l === lang && speak);
  try {
    const d = await (show[lang] ??= fetch(`${AUDIO}demo-${lang}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }));
    $('excuse').textContent = d.said; $('excuse').lang = lang; if (speak) { document.querySelector('.clip video').pause(); $('said').textContent = d.verdict.text; $('said').lang = lang; play(`data:audio/mpeg;base64,${d.verdict.audio}`); }
  } catch { delete show[lang]; $('said').textContent = 'That voice did not load. Check your connection and tap it again.'; }
};
$('langs').innerHTML = Object.entries(VOICES).map(([l, v]) => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="false">${v.name}</button>`).join('');
$('langs').onclick = (e) => { const b = e.target.closest('button'); if (b) show(b.dataset.l, true); };
$('excuse').textContent = 'I ate four plates of biryani at a wedding, so today I have to settle the score';

/* ---------- the closing strip ---------- */
function strip() { const f = $('floor'), s = 4; f.width = Math.ceil(f.clientWidth / s); f.height = 75; const y = f.getContext('2d'); scene(y, f.width, f.height, 60, 9000); for (let i = 0; i * 84 < f.width - 40; i++) athlete(y, 12 + i * 84, 64, [168, 120, 72, 110][i % 4]); }
reset(); fit(); strip(); addEventListener('resize', () => { fit(); strip(); }); requestAnimationFrame(frame);
