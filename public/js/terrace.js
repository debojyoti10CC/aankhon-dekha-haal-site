/** The picture at the top of the page: a rooftop at sunset, with neighbours who jump at every push-up. All drawn in code. */
import { INK, PAPER, PINK, SUN, WHITE, athlete, small } from './pixel.js';
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], SKY = ['#C2185F', '#DE3A6B', '#F2637A', '#FF9372', '#FFB866', '#FFD98A'], FAR = '#D9547C', MID = '#96205C', NEAR = '#4E1140', LIT = '#FFD36B', WALL = '#FBDCC8', WALLD = '#E5A88F', TILE = '#B9503F', TILED = '#963A36';
const SKINS = ['#8A4F30', '#A5603A', '#6F3D26', '#BB7548'], CLOTHES = [SUN, PINK, '#2F9C95', WHITE, '#6C3FA0', '#F2637A', '#2B6CB0'];
const rand = (n) => { let t = Math.imul(n + 1, 0x6D2B79F5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const R = (x, c, l, t, w, h) => { x.fillStyle = c; x.fillRect(Math.round(l), Math.round(t), Math.round(w), Math.round(h)); };

/** Buildings along a line, with water tanks and aerials on some roofs. */
function street(x, w, base, colour, seed, low, high, lit) {
  for (let l = -8, n = seed; l < w; n++) {
    const b = 16 + Math.round(rand(n) * 20), h = low + Math.round(rand(n + 50) * (high - low)), t = base - h, extra = rand(n + 99); R(x, colour, l, t, b, h); R(x, colour, l - 1, t, b + 2, 2);
    if (extra < 0.35) { R(x, colour, l + 4, t - 9, 9, 7); R(x, colour, l + 5, t - 2, 1, 2); R(x, colour, l + 11, t - 2, 1, 2); R(x, colour, l + 7, t - 10, 3, 1); } else if (extra < 0.6) { R(x, colour, l + b - 6, t - 12, 1, 12); R(x, colour, l + b - 9, t - 11, 7, 1); R(x, colour, l + b - 8, t - 8, 5, 1); }
    if (lit) for (let i = l + 3; i < l + b - 4; i += 6) for (let j = t + 5; j < base - 4; j += 8) if (rand(i * 31 + j) < 0.42) R(x, LIT, i, j, 3, 4);
    l += b + (rand(n + 7) < 0.3 ? 3 : 0);
  }
}
/** A tall house at the side of the picture, framing it. */
function house(x, l, t, w, base, seed) {
  R(x, NEAR, l, t, w, base - t); R(x, '#6B1B52', l - 2, t, w + 4, 4); R(x, '#380B30', l - 2, t + 4, w + 4, 1);
  for (let j = t + 12, r = 0; j < base - 12; j += 22, r++) for (let i = l + 7; i < l + w - 10; i += 19) { const on = rand(seed + i + j) < 0.6; R(x, '#2A0A20', i - 1, j - 1, 12, 15); R(x, on ? LIT : '#6B1B52', i, j, 10, 13); R(x, '#2A0A20', i + 4, j, 1, 13); if (on) R(x, '#F2A03D', i, j + 9, 10, 4); R(x, '#8A2A66', i - 2, j + 14, 14, 2); }
  R(x, '#1F0618', l + 8, t - 15, 16, 12); R(x, '#380B30', l + 8, t - 11, 16, 1); R(x, '#1F0618', l + 13, t - 17, 6, 2); R(x, '#1F0618', l + 10, t - 3, 2, 3); R(x, '#1F0618', l + 20, t - 3, 2, 3);
}
function washing(x, l, r, y, seed) { for (let i = l; i <= r; i++) R(x, INK, i, y + Math.sin((i - l) / (r - l) * Math.PI) * 4, 1, 1); for (let i = l + 5, n = seed; i < r - 9; n++) { const w = 6 + Math.round(rand(n) * 6), h = 9 + Math.round(rand(n + 3) * 8), top = y + Math.sin((i - l) / (r - l) * Math.PI) * 4; R(x, CLOTHES[Math.floor(rand(n + 9) * CLOTHES.length)], i, top + 1, w, h); x.globalAlpha = 0.25; R(x, INK, i + w - 2, top + 1, 2, h); x.globalAlpha = 1; i += w + 3; } }

export class Terrace {
  constructor(w, h) {
    this.w = w; this.h = h; this.floor = Math.round(h * 0.8); this.wall = 25; const x = (this.back = small(w, h)), top = this.floor - this.wall, wide = w > 300, d = x.createImageData(w, top), rgb = SKY.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
    for (let j = 0; j < top; j++) for (let i = 0; i < w; i++) { const v = j / top * (SKY.length - 1), n = Math.min(SKY.length - 1, Math.floor(v) + (v % 1 > (BAYER[(j % 4) * 4 + i % 4] + 0.5) / 16 ? 1 : 0)), o = (j * w + i) * 4; [d.data[o], d.data[o + 1], d.data[o + 2]] = rgb[n]; d.data[o + 3] = 255; }
    x.putImageData(d, 0, 0);
    const sun = Math.round(w * (wide ? 0.69 : 0.75)), sr = Math.round(h * 0.13); x.fillStyle = '#FFF0B8'; for (let j = -sr; j <= sr; j++) { const r = Math.round(Math.sqrt(sr * sr - j * j)); x.fillRect(sun - r, top - 26 + j, r * 2, 1); }
    for (let n = 0; n < (wide ? 9 : 4); n++) { const l = rand(n + 200) * w, t = 14 + rand(n + 220) * h * 0.3, b = 22 + rand(n + 240) * 34; x.globalAlpha = 0.55; R(x, '#FFC2B0', l, t, b, 3); R(x, '#FFC2B0', l + 7, t - 3, b * 0.55, 3); R(x, '#FFC2B0', l - 8, t + 3, b * 0.7, 2); x.globalAlpha = 1; }
    street(x, w, top, FAR, 11, 16, 38, false); street(x, w, top, MID, 70, 8, 24, true);
    const hw = wide ? 74 : 34; house(x, -6, h * 0.24, hw, top, 5); house(x, w - hw + 6, h * 0.17, hw, top, 9);
    if (wide) { house(x, hw + 2, h * 0.44, 46, top, 21); house(x, w - hw - 44, h * 0.4, 44, top, 33); washing(x, hw + 48, hw + 48 + w * 0.13, top - 26, 40); washing(x, w - hw - 46 - w * 0.12, w - hw - 46, top - 28, 61); }
    // The low wall with its cut-out pattern, and the tiled floor, go in front of the crowd.
    const f = (this.front = small(w, h)), fl = this.floor; R(f, WALL, 0, top, w, this.wall); R(f, '#FFF1E6', 0, top, w, 3); R(f, WALLD, 0, top + 3, w, 1); R(f, WALLD, 0, fl - 3, w, 3);
    for (let i = 4; i < w; i += 14) for (const [a, b, s] of [[3, 0, 3], [0, 3, 9], [3, 6, 3]]) R(f, WALLD, i + a, top + 8 + b + (s === 9 ? 0 : 0), s, 3);
    R(f, TILE, 0, fl, w, h - fl); for (let j = fl, n = 0, g = 5; j < h; j += g, g += 3, n++) { R(f, TILED, 0, j, w, 1); for (let i = (n % 2) * 14; i < w; i += 28) R(f, TILED, i, j, 1, g); } R(f, INK, 0, fl, w, 1);
    const c = Math.round(w / 2); if (wide) { this.#plant(f, c - 172, fl); this.#plant(f, c + 150, fl); this.#phone(f, c - 112, fl); }
    this.people = []; for (let i = 6, n = 0; i < w - 8; n++) { if (!wide || Math.abs(i - c) > 84) this.people.push({ at: i, skin: SKINS[n * 7 % 4], cloth: CLOTHES[Math.floor(rand(n + 300) * CLOTHES.length)], tall: Math.round(rand(n + 320) * 5), far: rand(n + 340), long: rand(n + 360) < 0.4 }); i += 12 + Math.round(rand(n + 380) * 9); }
    this.#edges();
  }
  #plant(x, l, b) { R(x, INK, l - 1, b - 13, 18, 14); R(x, '#D9693F', l, b - 12, 16, 12); R(x, '#F08A55', l, b - 12, 16, 3); for (let n = 0; n < 26; n++) { const a = rand(n + 400) * 6.28, r = 3 + rand(n + 430) * 9; R(x, ['#1F7A5C', '#2F9C6B', '#14573F'][n % 3], l + 6 + Math.cos(a) * r, b - 24 + Math.sin(a) * r * 0.9, 5, 5); } }
  #phone(x, l, b) { R(x, INK, l, b - 14, 20, 3); R(x, INK, l + 2, b - 11, 2, 11); R(x, INK, l + 16, b - 11, 2, 11); R(x, INK, l + 7, b - 28, 8, 14); R(x, PINK, l + 13, b - 26, 2, 10); }
  /** The picture breaks into blocks at its edges: deeper in the middle, thinner at the sides. */
  #edges() {
    const { w, h } = this, m = (this.mask = small(w, h)), b = Math.max(8, Math.round(w / 46)), n = Math.ceil(w / b), deep = h * 0.1;
    for (let i = 0; i < n; i++) for (const under of [0, 1]) {
      const u = Math.abs((i + 0.5) / n - 0.5) * 2, step = Math.round((u > 0.86 ? 0 : u > 0.72 ? 0.35 : u > 0.6 ? 0.7 : 1) * deep / 5) * 5 * (under ? 0.7 : 1), pale = 4 + Math.round(rand(i + under * 90) * 3); m.fillStyle = PAPER; m.globalAlpha = 1; m.fillRect(i * b, under ? h - step : 0, b, step);
      if (rand(i + 500 + under * 60) < 0.62) { m.globalAlpha = 0.55; m.fillRect(i * b, under ? h - step - pale : step, b, pale); }
    }
    for (let j = 0; j < h; j += 9) for (const side of [0, 1]) if (rand(j + side * 700) < 0.38) { m.globalAlpha = 0.5; m.fillStyle = PAPER; m.fillRect(side ? w - 6 : 0, j, 6, 9); } m.globalAlpha = 1;
  }
  #person(x, p, top, energy, t) {
    const up = energy > 0.03, hop = Math.round(Math.abs(Math.sin(t / 95 + p.far * 6)) * energy * (6 + p.far * 9)), y = top - 7 - p.tall - hop, l = p.at;
    if (up) { R(x, p.skin, l - 2, y - 7, 2, 9); R(x, p.skin, l + 9, y - 7, 2, 9); } R(x, p.cloth, l - 1, y, 11, 24); R(x, p.skin, l + 3, y - 2, 3, 3); R(x, INK, l + 1, y - 9, 7, p.long ? 9 : 4); R(x, p.skin, l + 2, y - 7, 5, 6); R(x, INK, l + 3, y - 5, 1, 1); R(x, INK, l + 5, y - 5, 1, 1); if (up) R(x, WHITE, l + 3, y - 3, 3, 1);
  }
  #kite(x, l, t, c, d) { for (let j = -5; j <= 5; j++) { const r = 5 - Math.abs(j); R(x, j < 0 ? c : d, l - r, t + j, r * 2 + 1, 1); } R(x, INK, l, t - 5, 1, 11); for (let i = 0; i < 9; i++) R(x, i % 3 ? INK : c, l + 1 + Math.sin(i / 1.6) * 2, t + 6 + i * 2, 1, 2); }
  draw(x, bend, energy, t) {
    const { w, h, floor } = this, top = floor - this.wall; x.drawImage(this.back.canvas, 0, 0);
    this.#kite(x, Math.round(w * (w > 300 ? 0.16 : 0.12) + Math.sin(t / 1900) * 5), Math.round(h * 0.2 + Math.sin(t / 1300) * 3), SUN, PINK); this.#kite(x, Math.round(w * 0.82 + Math.sin(t / 2300) * 6), Math.round(h * 0.14 + 8 + Math.cos(t / 1500) * 3), WHITE, '#2F9C95');
    for (const p of this.people) this.#person(x, p, top, energy, t);
    x.drawImage(this.front.canvas, 0, 0); x.globalAlpha = 0.28; R(x, INK, w / 2 - 58, floor + 2, 122, 3); x.globalAlpha = 1; athlete(x, Math.round(w / 2 - 70), floor + 1, bend); x.drawImage(this.mask.canvas, 0, 0);
  }
}
