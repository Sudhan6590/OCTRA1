const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const INK = '#1a1a1a';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const L = (d, w = 4) => `<path d="${d}" stroke="${INK}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

// ---------------- hair (head-local coords; cranium top ≈ -139) ----------------
function hair(style, c) {
  if (style === 'bowl') return `<path d="M-124 -6 C-142 -150 -60 -204 10 -200 C92 -198 148 -140 124 -6 C116 -30 108 -46 98 -56 L70 -40 L52 -62 L22 -42 L-6 -64 L-34 -42 L-62 -62 L-84 -40 L-104 -50 C-112 -36 -118 -22 -124 -6Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + [-60,-20,20,60].map(x => `<path d="M${x} -180 Q${x - 4} -120 ${x + 6} -64" stroke="#444" stroke-width="3" fill="none"/>`).join('');
  const s = `fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
  const tex = (n, col = '#000') => Array.from({ length: n }, (_, i) => {
    const x = -90 + i * (180 / (n - 1)); return `<path d="M${x} ${-150 + Math.abs(x) * 0.35} q 12 18 ${x < 0 ? -6 : 10} 40" stroke="${col}" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  }).join('');
  switch (style) {
    case 'swept': return `<path d="M-120 -24 C-140 -130 -80 -196 10 -192 C96 -188 146 -128 124 -24 C116 -76 86 -100 46 -104 C20 -86 -30 -98 -60 -100 C-90 -94 -112 -66 -120 -24Z" ${s}/>
      <path d="M-60 -100 C-30 -130 30 -140 80 -120" stroke="${INK}" stroke-width="3" fill="none" opacity=".5"/>` + tex(9);
    case 'messy': return `<path d="M-122 -20 C-150 -80 -120 -120 -110 -150 L-92 -140 C-86 -180 -50 -196 -30 -180 C-14 -206 30 -206 44 -184 C70 -200 106 -180 104 -150 C130 -140 140 -96 126 -20 C114 -70 90 -94 60 -100 C40 -88 -20 -86 -50 -100 C-84 -96 -112 -70 -122 -20Z" ${s}/>` + tex(10);
    case 'curly': return Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1.0 + i * 0.0715); return `<circle cx="${(Math.cos(a) * 112).toFixed(1)}" cy="${(Math.sin(a) * 128 - 34).toFixed(1)}" r="26" ${s}/>`; }).join('') +
      `<path d="M-104 -60 C-80 -140 80 -140 104 -60 L100 -110 L-100 -110Z" fill="${c}"/>` +
      Array.from({ length: 8 }, (_, i) => `<path d="M${-80 + i * 23} -120 q8 -10 16 0" stroke="${INK}" stroke-width="2.5" fill="none" opacity=".45"/>`).join('');
    case 'back': return `<path d="M-120 -30 C-136 -150 -70 -208 10 -206 C100 -204 142 -140 124 -30 C118 -90 96 -118 50 -126 C10 -130 -30 -128 -70 -118 C-100 -104 -114 -70 -120 -30Z" ${s}/>
      ${[-70, -40, -10, 20, 50, 80].map(x => `<path d="M${x} -126 C${x - 6} -160 ${x + 10} -190 ${x + 30} -198" stroke="#444" stroke-width="3" fill="none" opacity=".6"/>`).join('')}`;
    case 'short': return `<path d="M-120 -36 C-128 -168 128 -170 122 -36 C112 -86 70 -110 0 -110 C-70 -110 -110 -86 -120 -36Z" ${s}/>` + tex(8);
    case 'part': return `<path d="M-120 -30 C-132 -166 128 -172 122 -30 C116 -80 96 -100 70 -106 C30 -112 -20 -96 -70 -70 C-96 -60 -114 -48 -120 -30Z" ${s}/>
      <path d="M-40 -150 C-30 -126 -10 -112 30 -106" stroke="${INK}" stroke-width="3" fill="none" opacity=".55"/>`;
    case 'bald': return `<path d="M-60 -118 Q-30 -136 10 -132" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round"/>
      <path d="M-118 -30 C-124 -60 -118 -74 -112 -80 L-108 -30Z M118 -30 C124 -60 118 -74 112 -80 L108 -30Z" fill="#8a8a8a" stroke="${INK}" stroke-width="3"/>`;
  }
  return '';
}

// ---------------- expressions ----------------
const almond = (x, px = 6, lid = 0) => `<path d="M${x - 22} -10 Q${x} -26 ${x + 22} -10 Q${x} 4 ${x - 22} -10Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="${x + px}" cy="-11" r="7" fill="${INK}"/>${lid ? L(`M${x - 24} -14 Q${x} -${22 - lid} ${x + 24} -14`, 5) : ''}`;
function face(e) {
  if (typeof extraFace !== 'undefined' && extraFace[e]) return extraFace[e];
  switch (e) {
    case 'smug': return almond(-45, 8, 4) + almond(45, 8, 6) +
      L('M-72 -42 Q-50 -52 -22 -42') + L('M22 -50 Q50 -66 74 -46') + L('M-64 4 Q-48 12 -30 6', 2.5) + L('M30 6 Q48 12 64 4', 2.5) +
      L('M-40 86 Q2 108 48 76') + L('M48 76 q8 -2 10 -10', 3) + L('M-70 50 Q-60 70 -50 76', 2.5);
    case 'grin': return almond(-45, 4) + almond(45, 4) + L('M-72 -46 Q-48 -58 -22 -46') + L('M22 -46 Q48 -58 72 -46') +
      `<path d="M-54 74 Q0 122 54 74 Q0 94 -54 74Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` +
      L('M-30 84 L-28 100 M-10 88 L-10 106 M10 88 L10 106 M30 84 L28 100', 2.5) + L('M-70 50 Q-66 72 -58 78', 2.5) + L('M70 50 Q66 72 58 78', 2.5);
    case 'blank': return `<circle cx="-45" cy="-10" r="17" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="45" cy="-10" r="17" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="-45" cy="-10" r="5" fill="${INK}"/><circle cx="45" cy="-10" r="5" fill="${INK}"/>` +
      L('M-70 -44 L-22 -44') + L('M22 -44 L70 -44') + L('M-30 92 L30 92');
    case 'laugh': return L('M-68 -8 Q-46 -30 -24 -8', 5) + L('M24 -8 Q46 -30 68 -8', 5) + L('M-72 -50 Q-48 -64 -22 -52') + L('M22 -52 Q48 -64 72 -50') +
      `<path d="M-60 64 Q0 150 60 64Z" fill="#3a1d1d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-56 66 H56 L50 80 H-50Z" fill="#fff"/>
       <path d="M-22 118 Q0 102 22 118 Q0 132 -22 118Z" fill="#e88"/>` + L('M-76 40 Q-74 66 -62 72', 3) + L('M76 40 Q74 66 62 72', 3) + L('M-64 4 Q-48 12 -30 6', 2.5) + L('M30 6 Q48 12 64 4', 2.5);
    case 'gentle': return L('M-66 -8 Q-45 -24 -24 -8', 4.5) + L('M24 -8 Q45 -24 66 -8', 4.5) + L('M-70 -44 Q-46 -54 -22 -46') + L('M22 -46 Q46 -54 70 -44') +
      L('M-40 82 Q0 108 40 82') + L('M-64 4 Q-48 12 -30 6', 2.5) + L('M30 6 Q48 12 64 4', 2.5);
    case 'tired': return almond(-45, 0, 10) + almond(45, 0, 10) + L('M-72 -36 L-24 -46') + L('M24 -46 L72 -36') +
      L('M-66 8 Q-46 20 -26 8', 3) + L('M26 8 Q46 20 66 8', 3) + L('M-62 16 Q-46 26 -30 16', 2) + L('M30 16 Q46 26 62 16', 2) +
      L('M-34 96 Q0 82 34 96');
    case 'content': return almond(-45, 2, 12) + almond(45, 2, 12) + L('M-70 -44 Q-46 -52 -22 -44') + L('M22 -44 Q46 -52 70 -44') +
      L('M-38 92 Q0 112 38 92');
  }
  return '';
}

function headSvg(o) {
  const hc = o.hairColor ?? '#6b4a2e';
  return `<g transform="translate(${o.hx ?? 540} ${o.hy ?? 470}) rotate(${o.tilt ?? 0})">
    <path d="M-62 120 L-69 206 L69 206 L62 120Z" fill="#fff"/>
    ${L('M-62 120 L-69 204')}${L('M62 120 L69 204')}${L('M-26 168 Q-12 184 -30 200', 3)}${L('M24 172 Q14 186 30 200', 3)}
    <path d="M-114 -16 C-150 -30 -152 34 -110 44" fill="#fff" stroke="${INK}" stroke-width="4"/>${L('M-118 -4 Q-134 8 -120 26', 2.5)}
    <path d="M116 -16 C152 -30 154 34 112 44" fill="#fff" stroke="${INK}" stroke-width="4"/>${L('M120 -4 Q136 8 122 26', 2.5)}
    <path d="M-115 -40 C-120 -170 110 -175 118 -40 C122 20 112 80 90 115 C70 145 40 160 5 160 C-40 158 -75 140 -95 105 C-110 80 -116 20 -115 -40Z" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${o.noWrinkles ? '' : L('M-60 -84 Q-10 -96 50 -86', 2.5) + L('M-46 -70 Q0 -80 40 -72', 2.5)}
    ${o.mustache ? `<path d="M0 64 C-16 56 -40 58 -52 70 C-40 66 -20 72 0 70 C20 72 40 66 52 70 C40 58 16 56 0 64Z" fill="${hc}" stroke="${INK}" stroke-width="3"/>` : ''}
    ${L('M8 0 Q-16 36 -4 50 Q8 56 18 46')}${L('M-12 40 q-6 4 -2 10', 2.5)}
    ${face(o.expr)}
    ${o.stubble ? Array.from({ length: 50 }, (_, i) => { const a = Math.PI * (0.12 + 0.76 * ((i * 37) % 50) / 50), r = 104 + (i * 13 % 26); return `<circle cx="${(Math.cos(a) * r * 0.8).toFixed(1)}" cy="${(Math.sin(a) * r * 0.95 + 40).toFixed(1)}" r="2" fill="${INK}" opacity=".35"/>`; }).join('') : ''}
    ${hair(o.hair, hc)}
    ${o.glasses ? `<rect x="-80" y="-34" width="66" height="46" rx="12" fill="#fff" fill-opacity=".15" stroke="${INK}" stroke-width="4"/><rect x="14" y="-34" width="66" height="46" rx="12" fill="#fff" fill-opacity=".15" stroke="${INK}" stroke-width="4"/>${L('M-14 -14 Q0 -22 14 -14 M-80 -16 L-116 -24 M80 -16 L116 -24')}` : ''}
    ${o.hat ?? ''}
  </g>`;
}

const extraFace = {
  zombie: `<circle cx="-45" cy="-10" r="20" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="45" cy="-10" r="20" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="-45" cy="-8" r="4" fill="${INK}"/><circle cx="45" cy="-8" r="4" fill="${INK}"/>
    <path d="M-70 10 Q-45 30 -20 10 Q-45 22 -70 10Z M20 10 Q45 30 70 10 Q45 22 20 10Z" fill="#8a7d9a" stroke="${INK}" stroke-width="2.5"/>
    ${L('M-72 22 Q-45 40 -18 22', 2)}${L('M18 22 Q45 40 72 22', 2)}${L('M-70 -44 L-22 -40')}${L('M22 -40 L70 -44')}
    <ellipse cx="0" cy="94" rx="16" ry="9" fill="#3a1d1d" stroke="${INK}" stroke-width="3.5"/>`,
  angry: `<path d="M-68 -14 Q-45 -24 -22 -8 Q-45 2 -68 -14Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M68 -14 Q45 -24 22 -8 Q45 2 68 -14Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="-40" cy="-11" r="6" fill="${INK}"/><circle cx="40" cy="-11" r="6" fill="${INK}"/>
    ${L('M-74 -48 L-20 -26', 6)}${L('M20 -26 L74 -48', 6)}${L('M-14 -40 L-10 -30 M14 -40 L10 -30', 3)}
    <path d="M-38 90 Q0 72 38 90 L36 104 Q0 92 -36 104Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${L('M-36 97 Q0 84 36 97 M-18 84 L-18 100 M0 82 L0 98 M18 84 L18 100', 2.5)}
    <g transform="translate(70 -104)">${L('M-12 -4 Q-4 -4 -4 -12 M4 -12 Q4 -4 12 -4 M12 4 Q4 4 4 12 M-4 12 Q-4 4 -12 4', 4).replace(INK, '#e5484d')}</g>`,
};

extraFace.nervous = `<path d="M-67 -10 Q-45 -26 -23 -10 Q-45 4 -67 -10Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M23 -10 Q45 -26 67 -10 Q45 4 23 -10Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="-42" cy="-10" r="5" fill="${INK}"/><circle cx="48" cy="-10" r="5" fill="${INK}"/>
  ${L('M-70 -34 L-22 -50', 5)}${L('M22 -50 L70 -34', 5)}
  <path d="M-42 80 Q0 94 42 80 L40 100 Q0 110 -40 100Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${L('M-40 90 Q0 100 40 90 M-20 84 L-20 106 M0 86 L0 108 M20 84 L20 106', 2.2)}
  <ellipse cx="-66" cy="36" rx="18" ry="9" fill="#ff8fa3" opacity=".5"/><ellipse cx="66" cy="36" rx="18" ry="9" fill="#ff8fa3" opacity=".5"/>`;
const spiral = x => `<path d="M${x} -10 m-14 0 a14 14 0 1 1 28 0 a10 10 0 1 1 -20 0 a6 6 0 1 1 12 0 a3 3 0 1 1 -6 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
extraFace.dizzy = `<circle cx="-45" cy="-10" r="20" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="45" cy="-10" r="20" fill="#fff" stroke="${INK}" stroke-width="3.5"/>${spiral(-45)}${spiral(45)}
  ${L('M-70 -46 Q-46 -36 -22 -46')}${L('M22 -52 Q46 -60 70 -48')}${L('M-34 92 q8.5 -10 17 0 t17 0 t17 0 t17 0', 4)}`;
extraFace.determined = `<path d="M-68 -10 Q-45 -22 -22 -8 Q-45 2 -68 -10Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/><path d="M68 -10 Q45 -22 22 -8 Q45 2 68 -10Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="-42" cy="-9" r="6" fill="${INK}"/><circle cx="42" cy="-9" r="6" fill="${INK}"/>${L('M-74 -40 L-20 -26', 6)}${L('M20 -26 L74 -40', 6)}
  <path d="M-36 86 Q4 100 40 78 Q8 108 -36 86Z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
extraFace.starstruck = (() => { const star = x => `<path transform="translate(${x} -10)" d="M0 -20 L6 -6 L21 -6 L9 4 L13 19 L0 10 L-13 19 L-9 4 L-21 -6 L-6 -6Z" fill="#ffcc33" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  return star(-45) + star(45) + L('M-70 -48 Q-46 -62 -22 -50') + L('M22 -50 Q46 -62 70 -48') +
  `<path d="M-50 66 Q0 140 50 66Z" fill="#3a1d1d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M-46 68 H46 L42 80 H-42Z" fill="#fff"/><path d="M-18 112 Q0 98 18 112 Q0 124 -18 112Z" fill="#e88"/>`; })();

const T = (x, y, s, txt, col = INK, w = 700, anchor = 'middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Inter" font-weight="${w}" font-size="${s}" fill="${col}">${esc(txt)}</text>`;
const sweat = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 C -10 14 -12 21 0 28 C 12 21 10 14 0 0Z" fill="#a8dcff" stroke="${INK}" stroke-width="2.5"/>`;
const sparkle = (x, y, s, c = '#ffcc33') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
const flame = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0 C-22 -10 -20 -36 -6 -52 C-4 -38 6 -36 8 -46 C22 -30 24 -8 0 0Z" fill="#ff7a1a" stroke="${INK}" stroke-width="3"/><path transform="translate(${x} ${y}) scale(${s})" d="M0 -6 C-10 -10 -8 -24 0 -30 C2 -22 10 -20 8 -12 C8 -8 4 -6 0 -6Z" fill="#ffd23f"/>`;
const crown = `<path d="M-64 -128 L-70 -186 L-34 -156 L0 -200 L34 -156 L70 -186 L64 -128Z" fill="#ffcc33" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="0" cy="-150" r="8" fill="#e5484d" stroke="${INK}" stroke-width="2"/><circle cx="-36" cy="-144" r="6" fill="#10a37f" stroke="${INK}" stroke-width="2"/><circle cx="36" cy="-144" r="6" fill="#10a37f" stroke="${INK}" stroke-width="2"/>`;
const beret = `<ellipse cx="0" cy="-118" rx="112" ry="28" fill="#1f2a44" stroke="${INK}" stroke-width="4" transform="rotate(8)"/><path d="M14 -144 l3 -18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

function ticker(o) {
  const up = o.pct > 0.5, down = o.pct < -0.5, col = up ? '#16a34a' : down ? '#e5484d' : '#8a8a8a';
  const pts = o.chart.map((v, i) => `${20 + i * (220 / (o.chart.length - 1))},${100 - v * 0.7}`).join(' ');
  return `<g transform="translate(436 628) rotate(${o.trot ?? 3})">
    <rect x="6" y="6" width="260" height="170" rx="16" fill="${INK}" opacity=".18"/>
    <rect width="260" height="170" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${T(18, 34, o.tick.length > 7 ? 17 : 22, o.tick, INK, 900, 'start')}${T(242, 34, 22, (up ? '▲ +' : down ? '▼ ' : '▬ ') + o.pct + '%', col, 900, 'end')}
    <polyline points="${pts}" transform="translate(0 40)" fill="none" stroke="${col}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    ${T(18, 160, 15, o.mood, '#666', 700, 'start')}</g>`;
}

const ICON = n => fs.readFileSync(path.join(__dirname, 'si/package/icons', n + '.svg'), 'utf8').match(/ d="([^"]+)"/)[1];
const logo = (o, cx, cy, size, col) => o.icon
  ? `<g transform="translate(${cx - size / 2} ${cy - size / 2}) scale(${size / 24})"><path d="${ICON(o.icon)}" fill="${col}"/></g>`
  : T(cx, cy + size * 0.36, size, '★', col, 900);
function hand(x, y, flip) {
  const f = flip ? -1 : 1;
  return `<g transform="translate(${x} ${y}) scale(${f} 1)">
    <path d="M-34 -24 C-20 -44 26 -44 40 -26 C52 -10 50 26 32 38 C10 50 -26 46 -38 28 C-48 12 -46 -10 -34 -24Z" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${L('M-30 -6 Q4 -14 38 -6', 3)}${L('M-30 12 Q4 4 40 12', 3)}${L('M-26 28 Q4 22 34 28', 3)}
    <path d="M30 -30 C52 -46 70 -40 66 -26 C62 -14 46 -10 36 -12" fill="#fff" stroke="${INK}" stroke-width="4"/></g>`;
}
// ---------------- outfits (V neckline matches the mascot's neck) ----------------
const SRC = 'data:image/jpeg;base64,' + fs.readFileSync('/root/.claude/uploads/70130eac-86c7-5509-af11-6f9e6505863c/e3b3d3fc-image.jpg').toString('base64');
const torsoPath = `M80 1040 C84 770 112 650 182 596 L266 522 L365 600 L414 568 L528 592 C604 626 632 730 640 1040Z`;
const darken = (hex, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
const base = c => `<path d="${torsoPath}" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
const band = (c, w = 24) => `<path d="M262 519 L365 603 L418 565" fill="none" stroke="${INK}" stroke-width="${w + 8}" stroke-linejoin="round" stroke-linecap="round"/><path d="M262 519 L365 603 L418 565" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const outfits = {
  hoodie: c => ({ back: base(c), front: band(darken(c, .82), 30) + L('M330 620 L326 760 M398 612 L402 750', 3, '#eee') + `<circle cx="326" cy="764" r="5" fill="#eee" stroke="${INK}" stroke-width="2"/><circle cx="402" cy="754" r="5" fill="#eee" stroke="${INK}" stroke-width="2"/>` }),
  tee: c => ({ back: base(c), front: band(darken(c, .85), 14) }),
  suit: c => ({ back: base(c), front: `<path d="M266 522 L300 650 L365 720 L430 650 L414 568 L365 600Z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M266 522 L292 610 L352 606 Z M414 568 L432 640 L378 606Z" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M352 604 L378 604 L382 624 L370 636 L360 636 L348 624Z" fill="#2c4f9e" stroke="${INK}" stroke-width="3"/><path d="M360 636 L370 636 L386 860 L366 886 L346 860Z" fill="#2c4f9e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M266 522 L236 640 L284 676 L262 712 L350 940 M414 568 L446 660 L404 692 L426 724 L372 940" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${[960, 1010].map(y => `<circle cx="372" cy="${y}" r="7" fill="${darken(c, .7)}" stroke="${INK}" stroke-width="2.5"/>`).join('')}` }),
  leather: c => ({ back: base(c) + `<path d="M266 522 L365 600 L414 568 L452 1040 L270 1040Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`,
    front: L('M272 534 L365 612 L410 582', 2.5) + `<path d="M266 522 L210 600 L252 630 L222 680 L274 1040 L262 1040" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M414 568 L476 640 L436 668 L466 714 L446 1040 L458 1040" fill="${c}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      ${[[240, 614], [452, 652], [236, 672], [460, 704]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#888" stroke="${INK}" stroke-width="2"/>`).join('')}` }),
  cardigan: c => ({ back: base(c) + `<path d="M266 522 L365 780 L414 568 L365 600Z" fill="#f4efe6" stroke="${INK}" stroke-width="3.5"/>`,
    front: L('M266 522 L365 780 L414 568', 4) + L('M365 780 L365 1040', 3) + [830, 900, 970].map(y => `<circle cx="379" cy="${y}" r="7" fill="#e9dcc3" stroke="${INK}" stroke-width="2.5"/>`).join('') }),
  stripes: c => ({ back: `<clipPath id="tor"><path d="${torsoPath}"/></clipPath><path d="${torsoPath}" fill="#fff"/><g clip-path="url(#tor)">${Array.from({ length: 18 }, (_, i) => `<rect x="60" y="${620 + i * 26}" width="600" height="12" fill="${c}"/>`).join('')}</g><path d="${torsoPath}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    front: band(c, 12) }),
};

// ---------------- arms & hands ----------------
const armStroke = (d, c) => `<path d="${d}" stroke="${INK}" stroke-width="86" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${c}" stroke-width="78" stroke-linecap="round" fill="none"/>`;
function openPalm(x, y) {
  return `<g transform="translate(${x} ${y}) rotate(-20)">
    ${[-30, -10, 10, 30].map((dx, i) => `<rect x="${dx - 9}" y="${-78 + Math.abs(i - 1.5) * 8}" width="19" height="70" rx="9.5" fill="#fff" stroke="${INK}" stroke-width="3.5"/>`).join('')}
    <path d="M-44 -20 C-48 30 -20 52 10 50 C40 48 50 20 44 -24Z" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    <path d="M-44 0 C-70 -10 -84 -34 -70 -44 C-58 -50 -46 -30 -40 -20" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
    ${L('M-20 20 Q0 30 24 18', 2)}</g>`;
}
function bodyArms(o) {
  const sc = o.sleeve ?? o.shirt;
  if (o.pose === 'phone') return {
    arms: armStroke('M180 680 Q110 900 230 900 L250 860', sc) + armStroke('M570 690 Q630 900 500 900 L480 860', sc),
    hands: openPalm(245, 826) + hand(476, 846, true),
  };
  return {
    arms: armStroke(`M180 680 Q120 930 ${o.lh?.[0] ?? 270} ${(o.lh?.[1] ?? 870) + 30}`, sc) + armStroke(`M570 690 Q630 930 ${o.rh?.[0] ?? 450} ${(o.rh?.[1] ?? 870) + 30}`, sc),
    hands: hand(o.lh?.[0] ?? 270, o.lh?.[1] ?? 870, false) + hand(o.rh?.[0] ?? 450, o.rh?.[1] ?? 870, true),
  };
}

// ---------------- props ----------------
const props = {
  trophy: `<g transform="translate(360 800)"><path d="M-80 -110 H80 L70 -30 Q60 30 0 40 Q-60 30 -70 -30Z" fill="#ffcc33" stroke="${INK}" stroke-width="4"/>
    <path d="M-80 -96 C-130 -96 -126 -20 -64 -24 M80 -96 C130 -96 126 -20 64 -24" fill="none" stroke="${INK}" stroke-width="10"/><path d="M-80 -96 C-130 -96 -126 -20 -64 -24 M80 -96 C130 -96 126 -20 64 -24" fill="none" stroke="#ffcc33" stroke-width="5"/>
    <rect x="-14" y="38" width="28" height="40" fill="#e0a800" stroke="${INK}" stroke-width="3.5"/><rect x="-80" y="76" width="160" height="56" rx="6" fill="#5a3a22" stroke="${INK}" stroke-width="4"/>
    ${T(0, -46, 54, '#1', '#7a5200', 900)}${T(0, 104, 14, 'on our own leaderboard', '#ffcc33', 800)}${L('M-56 -96 Q-50 -60 -40 -40', 5, '#fff3b0')}</g>`,
  bench: `<g transform="translate(360 800) rotate(-4)"><rect x="-150" y="-130" width="300" height="250" rx="8" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${T(0, -96, 20, 'BENCHMARK RESULTS', INK, 900)}
    <rect x="-100" y="-60" width="80" height="140" fill="#10a37f" stroke="${INK}" stroke-width="3"/><rect x="20" y="-57" width="80" height="137" fill="#d97757" stroke="${INK}" stroke-width="3"/>
    ${T(-60, -70, 18, '91.3', INK, 900)}${T(60, -67, 18, '91.0', INK, 900)}${T(-60, 104, 16, 'Astra', '#555', 800)}${T(60, 104, 16, 'us', '#555', 800)}</g>`,
  tags: `<g transform="translate(360 800)">${[['Bard', -10, -120], ['Gemini Ultra', 7, -30], ['Gemini 3.5 Flash', -4, 60]].map(([t, r, dy]) => `<g transform="translate(0 ${dy}) rotate(${r})">
    <rect x="-150" y="-44" width="300" height="88" rx="10" fill="#fff" stroke="${INK}" stroke-width="3.5"/><rect x="-150" y="-44" width="300" height="26" rx="10" fill="#e5484d"/><rect x="-150" y="-26" width="300" height="8" fill="#e5484d"/>
    ${T(0, -25, 14, 'HELLO my name is', '#fff', 800)}${T(0, 26, t.length > 14 ? 24 : 30, t, '#5b7cf5', 900, 'middle')}${t === 'Bard' ? L('M-50 16 L50 16', 4, '#e5484d') : ''}</g>`).join('')}</g>`,
  phone: `<g transform="translate(482 760) rotate(10)"><rect x="-58" y="-104" width="116" height="208" rx="16" fill="#1a1a1a" stroke="${INK}" stroke-width="4"/>
    <rect x="-48" y="-90" width="96" height="176" rx="8" fill="#fff"/>${T(0, -56, 13, 'roasting astra', '#555', 700)}${T(0, -20, 34, '🔥', INK, 400)}${T(0, 30, 13, '1,204 replies', '#e5484d', 800)}${T(0, 56, 13, 'ratio\'d', INK, 900)}</g>`,
  jar: `<g transform="translate(360 790)"><path d="M-90 -90 H90 V100 Q90 130 60 130 H-60 Q-90 130 -90 100Z" fill="#e8f4ff" fill-opacity=".7" stroke="${INK}" stroke-width="4"/>
    <rect x="-100" y="-120" width="200" height="34" rx="8" fill="#b0b8c4" stroke="${INK}" stroke-width="4"/>
    ${[[-40, 110], [-6, 114], [30, 108], [10, 96]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="8" fill="#ffcc33" stroke="${INK}" stroke-width="2.5"/>`).join('')}
    <rect x="-80" y="-50" width="160" height="70" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${T(0, -22, 16, 'TRAINING', INK, 900)}${T(0, 4, 16, 'BUDGET', INK, 900)}</g>`,
  box: `<g transform="translate(360 820)">${[[-60, -150], [0, -180], [60, -150]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(1.1)" d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#ffcc33" stroke="${INK}" stroke-width="2"/>`).join('')}
    <path d="M-130 -60 L-180 -110 L-60 -110 L0 -60Z M130 -60 L180 -110 L60 -110 L0 -60Z" fill="#d9b27c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <rect x="-130" y="-60" width="260" height="170" fill="#c99a5e" stroke="${INK}" stroke-width="4"/>
    ${T(0, 0, 28, 'OPEN', '#4a2c0a', 900)}${T(0, 36, 28, 'WEIGHTS', '#4a2c0a', 900)}${T(0, 74, 14, 'free download · no bill', '#4a2c0a', 700)}</g>`,
  form: `<g transform="translate(360 800) rotate(3)"><rect x="-140" y="-130" width="280" height="250" rx="6" fill="#fff" stroke="${INK}" stroke-width="4"/>
    ${T(0, -92, 20, 'Is Llama open source?', INK, 900)}
    ${[['yes', false], ['no', false], ["it's complicated", true]].map(([t, c], i) => `<rect x="-110" y="${-60 + i * 50}" width="26" height="26" fill="#fff" stroke="${INK}" stroke-width="3"/>${c ? L(`M-106 ${-48 + i * 50} l8 10 l16 -22`, 4, '#0668e1') : ''}${T(-70, -40 + i * 50, 20, t, '#333', 700, 'start')}`).join('')}</g>`,
  baguette: `<g transform="translate(360 840) rotate(-12)"><rect x="-200" y="-24" width="400" height="48" rx="24" fill="#e2ac62" stroke="${INK}" stroke-width="4"/>
    ${[-140, -80, -20, 40, 100, 160].map(x => L(`M${x} -14 l22 26`, 5, '#b97d33')).join('')}
    <g transform="translate(60 -40) rotate(12)"><rect x="-80" y="-60" width="170" height="48" rx="6" fill="#fff" stroke="${INK}" stroke-width="3"/>${T(5, -30, 15, 'magnet:?xt=urn:btih', '#3355cc', 700)}</g></g>`,
  gpu: `<g transform="translate(360 800) rotate(-3)"><rect x="-190" y="-80" width="380" height="160" rx="14" fill="#2e2e2e" stroke="${INK}" stroke-width="4"/>
    ${[-90, 90].map(x => `<circle cx="${x}" cy="0" r="58" fill="#1a1a1a" stroke="#777" stroke-width="4"/><circle cx="${x}" cy="0" r="14" fill="#555"/>` + [0, 60, 120, 180, 240, 300].map(a => L(`M${x} 0 Q${x + 32 * Math.cos((a + 30) * Math.PI / 180)} ${32 * Math.sin((a + 30) * Math.PI / 180)} ${x + 50 * Math.cos(a * Math.PI / 180)} ${50 * Math.sin(a * Math.PI / 180)}`, 5, '#888')).join('')).join('')}
    <rect x="-160" y="80" width="240" height="16" fill="#d9a520" stroke="${INK}" stroke-width="3"/>
    <g transform="rotate(8)"><rect x="60" y="-130" width="150" height="50" rx="6" fill="#76b900" stroke="${INK}" stroke-width="3"/>${T(135, -96, 26, '$40,000', '#fff', 900)}</g></g>`,
};

function chip(o) {
  const up = o.pct > 0.5, down = o.pct < -0.5, col = up ? '#16a34a' : down ? '#e5484d' : '#888';
  const txt = `${up ? '▲' : down ? '▼' : '▬'} ${o.tick} ${o.pct > 0 ? '+' : ''}${o.pct}%`;
  const w = txt.length * 13 + 30;
  return `<g transform="translate(${690 - w} 176) rotate(3)"><rect width="${w}" height="46" rx="23" fill="#fff" stroke="${col}" stroke-width="3.5"/>${T(w / 2, 31, 20, txt, col, 900)}</g>`;
}

function card(o) {
  const out = outfits[o.outfit](o.shirt);
  const { arms, hands } = bodyArms(o);
  const titleW = o.name.length * 31 + 80, x0 = 360 - titleW / 2;
  const logoSvg = o.icon ? `<g transform="translate(${x0} 82) scale(${64 / 24})"><path d="${ICON(o.icon)}" fill="${o.logoCol}"/></g>`
    : `<rect x="${x0}" y="82" width="64" height="64" rx="14" fill="#111"/><path transform="translate(${x0 + 32} 114) scale(1.6)" d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#ffcc33"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280">
  <rect width="720" height="1280" fill="#fff"/>
  <rect x="10" y="10" width="700" height="1260" rx="26" fill="#fff" stroke="#9a9a9a" stroke-width="2"/>
  ${logoSvg}
  <text x="${x0 + 82}" y="134" font-family="Inter" font-weight="800" font-size="54" letter-spacing="-1" fill="#0d0d0d">${esc(o.name)}</text>
  <clipPath id="scene"><rect x="10" y="170" width="700" height="870"/></clipPath>
  <g clip-path="url(#scene)">
    ${out.back}
    <clipPath id="keep"><path d="M24 172 H696 V555 H415 L412 572 L365 600 L268 524 H24Z"/></clipPath><image href="${SRC}" x="0" y="0" width="720" height="1280" clip-path="url(#keep)"/>
    ${out.front}
    ${o.extra ?? ''}
    ${arms}
    ${props[o.prop]}
    ${hands}
  </g>
  ${chip(o)}
  ${o.caption.map((l, i) => T(360, 1094 + i * 48, 30, l, '#111', 700)).join('')}
</svg>`;
}

const C = [
  { file: '01-gpt-6-3-astra', name: 'GPT-6.3 Astra', expr: 'smug', hair: 'swept', hairColor: '#5a4230', outfit: 'tee', shirt: '#2b2b2b', prop: 'trophy', lh: [300, 830], rh: [420, 830],
    tick: '$ASTRA', pct: 420, extra: sparkle(150, 300, 1.5) + sparkle(580, 340, 1.2) + sparkle(560, 560, 1),
    caption: ['6.3 is out. 6.4 already teased.', 'agi? next version. promise.'] },
  { file: '02-claude', name: 'Claude', icon: 'claude', logoCol: '#d97757', expr: 'nervous', hair: 'part', hairColor: '#4a3626', glasses: true, outfit: 'cardigan', shirt: '#c98a62', prop: 'bench', lh: [222, 900], rh: [500, 900],
    tick: '$CLAUDE', pct: -3.2, extra: sweat(540, 360, 1.2),
    caption: ["you're absolutely right.", 'it is better. by 0.3%.'] },
  { file: '03-gemini', name: 'Gemini', icon: 'googlegemini', logoCol: '#5b7cf5', expr: 'dizzy', hair: 'curly', hairColor: '#6b4423', outfit: 'hoodie', shirt: '#5b7cf5', prop: 'tags', lh: [200, 870], rh: [520, 870], tilt: 6,
    tick: '$GEMINI', pct: -6.1, extra: T(560, 330, 60, '?', '#9b72f6', 900) + T(596, 380, 40, '?', '#9b72f6', 900),
    caption: ['astra launched. we replied', 'with three new names.'] },
  { file: '04-grok', name: 'Grok', icon: 'x', logoCol: '#111', expr: 'laugh', hair: 'short', hairColor: '#3a2a1e', outfit: 'leather', shirt: '#1d1d1f', prop: 'phone', pose: 'phone', tilt: -4,
    tick: '$GROK', pct: -8.4,
    caption: ['astra is boring.', 'mine roasts you for free.'] },
  { file: '05-deepseek', name: 'DeepSeek', icon: 'deepseek', logoCol: '#4d6bfe', expr: 'smug', hair: 'bowl', hairColor: '#111', outfit: 'suit', shirt: '#1f2f55', prop: 'jar', lh: [270, 900], rh: [450, 900],
    tick: '$DEEPSEEK', pct: 12.4,
    caption: ['they spent billions on astra.', 'we matched it with this jar.'] },
  { file: '06-qwen', name: 'Qwen', icon: 'qwen', logoCol: '#6b3cf0', expr: 'determined', hair: 'messy', hairColor: '#a0522d', outfit: 'hoodie', shirt: '#8a8a8a', prop: 'box', lh: [214, 910], rh: [506, 910],
    tick: '$QWEN', pct: 7.8,
    caption: ['astra: closed weights.', 'us: download link in bio.'] },
  { file: '07-llama', name: 'Llama', icon: 'meta', logoCol: '#0668e1', expr: 'blank', hair: 'curly', hairColor: '#7a5a3c', outfit: 'tee', shirt: '#9a9a9a', prop: 'form', lh: [222, 900], rh: [498, 900], noWrinkles: true,
    tick: '$LLAMA', pct: 0.0,
    caption: ['astra dropped. we are still', 'deciding if we are open source.'] },
  { file: '08-mistral', name: 'Mistral', icon: 'mistralai', logoCol: '#fa520f', expr: 'content', hair: 'short', hairColor: '#5a3a22', mustache: true, hat: beret, outfit: 'stripes', shirt: '#1f2a44', sleeve: '#f4f4f4', prop: 'baguette', lh: [200, 880], rh: [520, 830],
    tick: '$MISTRAL', pct: 2.1,
    caption: ['astra got a keynote.', 'we got a magnet link.'] },
  { file: '09-nvidia', name: 'NVIDIA', icon: 'nvidia', logoCol: '#76b900', expr: 'grin', hair: 'back', hairColor: '#8a8a8a', outfit: 'leather', shirt: '#1d1d1f', prop: 'gpu', lh: [180, 830], rh: [540, 830],
    tick: '$NVDA', pct: 18.6,
    caption: ['every model on this page', 'is my customer.'] },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 720, height: 1280 }, deviceScaleFactor: 1.5 });
  for (const o of C) {
    await page.setContent(`<html><body style="margin:0">${card(o)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(OUT, o.file + '.png'), clip: { x: 0, y: 0, width: 720, height: 1280 } });
  }
  const order = [1, 2, 3, 4, 0, 5, 6, 7, 8].map(i => C[i]);
  const imgs = order.map(o => `<img style="width:360px;height:640px" src="data:image/png;base64,${fs.readFileSync(path.join(OUT, o.file + '.png')).toString('base64')}">`).join('');
  await page.setViewportSize({ width: 1170, height: 2200 });
  await page.setContent(`<html><body style="margin:0;background:#fff;font-family:Inter"><div style="width:1170px;padding:26px 15px;box-sizing:border-box">
    <div style="text-align:center;font-weight:600;font-size:34px;color:#555">How other AI models see</div>
    <div style="text-align:center;font-weight:900;font-size:76px;letter-spacing:-2px;line-height:1.05;margin-bottom:22px">GPT-6.3 Astra <span style="color:#d9a520">★</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,360px);gap:20px;justify-content:center">${imgs}</div>
    <div style="text-align:right;font-size:16px;color:#aaa;margin:12px 20px 0">parody · fake meme-market tickers, not real stock data</div></div></body></html>`);
  await page.evaluate(() => document.fonts.ready);
  const h = await page.evaluate(() => document.body.scrollHeight);
  await page.screenshot({ path: path.join(OUT, '00-grid-how-ai-models-see-astra.png'), clip: { x: 0, y: 0, width: 1170, height: h } });
  await browser.close();
  console.log('done');
})();
