// Draws the landscape artwork in images/scene/ in the style of the app icon.
// Run from the repository root: node design/make-scene.mjs
// (images/scene/figure.svg is traced from the icon and isn't generated here.)
import { writeFileSync } from "node:fs";

const out = (name, viewBox, body, extra = "") =>
  writeFileSync(`images/scene/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${extra}>${body}</svg>\n`);
const n = (v) => +v.toFixed(1);
const grad = (id, a, b, attrs = 'x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${attrs}><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;

// Smooth curve through points.
function smooth(p, start = "M") {
  let d = `${start}${n(p[0][0])} ${n(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
}

// A rounded, wavy frond like the ones in the icon's corners.
function frond(x, y, h, w, lean, wave, phase, fill, vein) {
  const spine = Array.from({ length: 10 }, (_, i) => {
    const t = i / 9;
    return [x + lean * t * t + wave * Math.sin(phase + t * 5.2) * Math.min(1, t * 2), y - h * t];
  });
  const left = [], right = [];
  let cap = [];
  spine.forEach(([cx, cy], i) => {
    const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(9, i + 1)]];
    const along = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const half = (w / 2) * (0.6 + 0.3 * (i / 9) + 0.14 * Math.sin(phase * 1.7 + i * 0.67));
    const at = (turn) => [cx + half * Math.cos(along + turn), cy + half * Math.sin(along + turn)];
    left.push(at(-Math.PI / 2)); right.unshift(at(Math.PI / 2));
    if (i === 9) cap = [-1, -0.5, 0, 0.5, 1].map((k) => at(k * Math.PI / 3));
  });
  return `<path fill="${fill}" d="${smooth([...left, ...cap, ...right])}Z"/>` +
    (vein ? `<path fill="none" stroke="${vein}" stroke-width="${n(w * 0.11)}" stroke-linecap="round" d="${smooth(spine.slice(1, 8))}"/>` : "");
}

const leaf = "M0 0C-13 -10 -16 -28 0 -48C16 -28 13 -10 0 0Z";
function sprig(x, y, s, fill, pairs = 2, tilt = 0) {
  let b = `<path fill="none" stroke="${fill}" stroke-width="6" stroke-linecap="round" d="M0 0V${-pairs * 40 - 10}"/><path d="${leaf}" transform="translate(0 ${-pairs * 40 - 6}) scale(1.1)"/>`;
  for (let i = 0; i < pairs; i++) {
    const ly = -18 - i * 40;
    b += `<path d="${leaf}" transform="translate(-1 ${ly}) rotate(-58)"/><path d="${leaf}" transform="translate(1 ${ly}) rotate(58)"/>`;
  }
  return `<g fill="${fill}" transform="translate(${x} ${y}) rotate(${tilt}) scale(${s})">${b}</g>`;
}
const tuft = (x, y, s, fill) =>
  `<g fill="${fill}" transform="translate(${x} ${y}) scale(${s})">${[-55, -28, 0, 28, 55].map((r, i) => `<path d="${leaf}" transform="rotate(${r}) scale(.7 ${[0.7, 0.9, 1.15, 0.9, 0.7][i]})"/>`).join("")}</g>`;

// Hills: a crest line filled to the bottom, with plants standing on it.
// Tall enough that a very wide screen only ever crops the bottom.
function hill(name, crest, top, bottom, plants = "", fold = "") {
  out(name, "0 -120 2400 640", `<defs>${grad("g", top, bottom)}</defs>${plants}<path fill="url(#g)" d="${smooth(crest)}V520H0Z"/>${fold}`, ' width="2400" height="640"');
}
hill("hill-far", [[0, 60], [300, 110], [640, 215], [940, 235], [1200, 262], [1450, 235], [1760, 205], [2080, 95], [2400, 50]], "#4fb3bd", "#8fd3cf",
  sprig(700, 232, 1.5, "#3b9fae") + sprig(1690, 226, 1.35, "#3b9fae") + sprig(260, 112, 1.2, "#3b9fae") + sprig(2130, 96, 1.3, "#3b9fae") + tuft(905, 238, .9, "#3b9fae") + tuft(1520, 234, .8, "#3b9fae"));
hill("hill-mid", [[0, 190], [260, 120], [560, 150], [860, 265], [1200, 300], [1540, 258], [1850, 140], [2140, 100], [2400, 170]], "#2387a0", "#3aa7a6",
  sprig(480, 142, 1.15, "#1e7890", 2, -4) + sprig(1905, 132, 1.25, "#1e7890", 2, 5) + tuft(800, 248, .9, "#1e7890"),
  `<path fill="#1d7791" opacity=".55" d="${smooth([[0, 300], [260, 210], [520, 240], [800, 400], [900, 520]])}H0Z"/><path fill="#1d7791" opacity=".55" d="${smooth([[1560, 520], [1700, 330], [1960, 200], [2200, 190], [2400, 260]])}V520Z"/>`);
hill("hill-near", [[0, 70], [280, 40], [600, 105], [900, 120], [1200, 60], [1500, 118], [1820, 105], [2130, 35], [2400, 80]], "#a5de8f", "#a5de8f",
  tuft(640, 112, 1, "#7ccb86") + tuft(1740, 115, 1, "#7ccb86") + sprig(420, 72, 1, "#4aa98f") + sprig(1980, 72, 1, "#4aa98f"));
hill("hill-teal", [[0, 150], [320, 80], [700, 130], [1080, 60], [1450, 120], [1850, 50], [2150, 90], [2400, 140]], "#1f7f99", "#1f7f99",
  sprig(250, 100, 1.4, "#2a8f9f") + sprig(1130, 70, 1.2, "#2a8f9f") + sprig(1900, 60, 1.1, "#2a8f9f") + tuft(760, 125, 1.1, "#4aa98f") + tuft(1560, 112, 1, "#4aa98f"));
hill("hill-mint", [[0, 90], [380, 150], [760, 70], [1160, 130], [1560, 60], [1980, 140], [2400, 70]], "#6cc596", "#46a893", tuft(420, 152, 1, "#4aa98f") + tuft(1300, 112, 1, "#4aa98f"));
hill("hill-night", [[0, 60], [340, 130], [760, 90], [1200, 150], [1640, 85], [2060, 130], [2400, 70]], "#0f3547", "#0f3547",
  sprig(180, 100, 1.4, "#14495e") + sprig(1980, 126, 1.5, "#14495e") + tuft(900, 108, 1.2, "#14495e") + tuft(1500, 104, 1.1, "#14495e"));

// The nearest ground, in front of the fronds. Same colour as the section below it.
hill("hill-front", [[0, 90], [300, 48], [640, 62], [1000, 118], [1400, 118], [1760, 62], [2100, 48], [2400, 90]], "#b9e89b", "#b9e89b");
hill("hill-ground", [[0, 40], [300, 34], [640, 74], [1000, 112], [1400, 112], [1760, 74], [2100, 34], [2400, 40]], "#0f3547", "#0f3547");
// Soft folds of land behind the lower sections.
hill("fold-green", [[0, 60], [420, 170], [900, 70], [1400, 190], [1900, 60], [2400, 130]], "#c4eda2", "#9adba0", sprig(330, 165, 1.4, "#8fd39a") + sprig(2040, 78, 1.6, "#8fd39a") + tuft(2220, 98, 1.2, "#8fd39a"));
hill("fold-teal", [[0, 140], [440, 50], [980, 170], [1500, 60], [2000, 160], [2400, 80]], "#196a83", "#1b7089", sprig(300, 74, 1.3, "#196a83") + sprig(2080, 156, 1.7, "#196a83"));

// Corner fronds (drawn for the left; the page mirrors them for the right).
const ink = "#0f3547";
out("fronds", "0 0 460 560",
  `<defs>${grad("a", "#9adf8d", "#1f7088")}${grad("b", "#4f8f6c", "#1a5062")}${grad("c", "#2b8a9f", "#14506a")}</defs>` +
  frond(70, 560, 470, 74, -20, 26, 0.4, "url(#b)") + frond(165, 560, 440, 62, 18, 24, 2.2, "url(#a)", ink) +
  frond(215, 560, 330, 58, 90, 22, 0.8, "url(#a)", ink) + frond(20, 560, 330, 70, 30, 22, 3.4, ink) +
  frond(120, 560, 280, 56, -30, 20, 1.2, ink) + frond(300, 560, 210, 48, 40, 16, 2.6, "url(#c)", ink) +
  frond(240, 560, 230, 52, 40, 18, 4.1, ink) + frond(350, 560, 130, 42, 26, 10, 1.1, ink) +
  `<path fill="${ink}" d="M0 470C90 462 150 500 230 505C320 505 400 520 460 560H0Z"/>`);

// Clouds: flat bottoms and round tops, solid at the base.
const cloud = (name, d, w, h, a, b) =>
  out(name, `0 0 ${w} ${h}`, `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="${a}"/><stop offset="1" stop-color="#fff" stop-opacity="${b}"/></linearGradient></defs><path fill="url(#g)" d="${d}"/>`);
cloud("cloud-a", "M0 180C8 140 48 122 84 130C96 60 150 0 226 0C300 0 342 44 354 92C400 58 474 78 488 140C534 132 574 150 584 180Z", 584, 180, 0.55, 0.95);
cloud("cloud-b", "M0 120C10 94 46 84 76 90C94 40 136 16 176 24C204 -4 276 -6 306 44C348 40 382 76 388 120Z", 388, 120, 0.5, 0.85);

// Sun with tapering rays, and the soap bubble around it.
const rays = Array.from({ length: 16 }, (_, i) => {
  const long = i % 2 ? 330 : 395;
  return `<path d="M-13 -245L0 ${-long}L13 -245Z" transform="rotate(${i * 22.5})"/>`;
}).join("");
out("sun", "-500 -500 1000 1000",
  `<defs><radialGradient id="h"><stop offset=".3" stop-color="#fdf6bd" stop-opacity=".95"/><stop offset=".62" stop-color="#f4fbd6" stop-opacity=".5"/><stop offset="1" stop-color="#e6fbf0" stop-opacity="0"/></radialGradient><radialGradient id="s"><stop stop-color="#fffbd2"/><stop offset="1" stop-color="#fffef0"/></radialGradient></defs><circle r="500" fill="url(#h)"/><g fill="#fffce0" opacity=".75">${rays}</g><circle r="225" fill="url(#s)"/>`);
out("bubble", "-500 -500 1000 1000",
  `<defs><radialGradient id="r"><stop offset=".78" stop-color="#fff" stop-opacity="0"/><stop offset=".9" stop-color="#fff" stop-opacity=".12"/><stop offset=".962" stop-color="#eaffff" stop-opacity=".62"/><stop offset=".963" stop-color="#eaffff" stop-opacity=".34"/><stop offset="1" stop-color="#eaffff" stop-opacity="0"/></radialGradient></defs><circle r="500" fill="url(#r)"/><circle r="474" fill="none" stroke="#fff" stroke-width="13" opacity=".92"/><path fill="none" stroke="#fff" stroke-width="34" stroke-linecap="round" opacity=".5" d="M-392 -70A398 398 0 0 1 -120 -380"/>`);
