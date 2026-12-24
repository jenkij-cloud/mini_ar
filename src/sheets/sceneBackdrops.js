/**
 * Bespoke monochrome-ink coloring-book backdrop scenery (456x456) for each of the 8 characters.
 * Rendered BEHIND the character zone fills so the character cleanly masks out any touching lines
 * and zero backdrop ink enters any color-sampling region.
 */

const INK = '#1E1E24';

function smilingSun(cx, cy, r = 20) {
  const rays = [];
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI * 2) / 10;
    const a1 = a - 0.16;
    const a2 = a + 0.16;
    const rIn = r + 5;
    const rOut = r + 14;
    const p1 = `${(cx + Math.cos(a1) * rIn).toFixed(1)},${(cy + Math.sin(a1) * rIn).toFixed(1)}`;
    const p2 = `${(cx + Math.cos(a) * rOut).toFixed(1)},${(cy + Math.sin(a) * rOut).toFixed(1)}`;
    const p3 = `${(cx + Math.cos(a2) * rIn).toFixed(1)},${(cy + Math.sin(a2) * rIn).toFixed(1)}`;
    rays.push(`<polygon points="${p1} ${p2} ${p3}" fill="#FFFFFF"/>`);
  }
  return `
    <g>
      ${rays.join('')}
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#FFFFFF"/>
      <path d="M ${cx - 8} ${cy - 2} Q ${cx - 5.5} ${cy - 6} ${cx - 3} ${cy - 2}" fill="none"/>
      <path d="M ${cx + 3} ${cy - 2} Q ${cx + 5.5} ${cy - 6} ${cx + 8} ${cy - 2}" fill="none"/>
      <path d="M ${cx - 5} ${cy + 5} Q ${cx} ${cy + 10} ${cx + 5} ${cy + 5}" fill="none"/>
      <ellipse cx="${cx - 10}" cy="${cy + 3.5}" rx="3" ry="1.8" fill="none" stroke-width="1.4"/>
      <ellipse cx="${cx + 10}" cy="${cy + 3.5}" rx="3" ry="1.8" fill="none" stroke-width="1.4"/>
    </g>
  `;
}

function twinkleStar(cx, cy, r = 7) {
  return `<path d="M ${cx} ${cy - r} Q ${cx} ${cy} ${cx + r} ${cy} Q ${cx} ${cy} ${cx} ${cy + r} Q ${cx} ${cy} ${cx - r} ${cy} Q ${cx} ${cy} ${cx} ${cy - r} Z" fill="#FFFFFF"/>`;
}

function crescentMoon(cx, cy, r = 18, rot = -18) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rot})">
      <path d="M 4 ${-r} A ${r} ${r} 0 1 0 ${r * 0.85} ${r * 0.55} A ${r * 0.72} ${r * 0.72} 0 1 1 4 ${-r} Z" fill="#FFFFFF"/>
      <circle cx="-4" cy="-2" r="1.4" fill="${INK}" stroke="none"/>
      <path d="M -5 5 Q -1 8 3 4" fill="none" stroke-width="1.6"/>
    </g>
  `;
}

function palmTree(bx, by, lean = 1, h = 115, scale = 1) {
  const tx = bx + lean * 18 * scale;
  const ty = by - h * scale;
  const cx1 = bx + lean * 8 * scale;
  const cy1 = by - h * 0.45 * scale;
  return `
    <g>
      <path d="M ${bx - 5 * scale} ${by} Q ${cx1 - 3 * scale} ${cy1} ${tx - 2.5 * scale} ${ty} L ${tx + 2.5 * scale} ${ty} Q ${cx1 + 5 * scale} ${cy1} ${bx + 5 * scale} ${by} Z" fill="#FFFFFF"/>
      <path d="M ${bx - 3 * scale} ${by - 22 * scale} Q ${bx + 2 * scale} ${by - 25 * scale} ${bx + 5 * scale} ${by - 21 * scale}" fill="none" stroke-width="1.4"/>
      <path d="M ${bx + 1 * scale} ${by - 48 * scale} Q ${bx + 6 * scale} ${by - 51 * scale} ${bx + 9 * scale} ${by - 47 * scale}" fill="none" stroke-width="1.4"/>
      <path d="M ${cx1 + 2 * scale} ${cy1 - 24 * scale} Q ${cx1 + 7 * scale} ${cy1 - 27 * scale} ${tx + 2 * scale} ${ty + 24 * scale}" fill="none" stroke-width="1.4"/>
      <path d="M ${tx} ${ty} Q ${tx - 26 * scale} ${ty - 20 * scale} ${tx - 46 * scale} ${ty - 4 * scale} Q ${tx - 24 * scale} ${ty - 2 * scale} ${tx} ${ty} Z" fill="#FFFFFF"/>
      <path d="M ${tx} ${ty} Q ${tx - 30 * scale} ${ty + 6 * scale} ${tx - 38 * scale} ${ty + 26 * scale} Q ${tx - 16 * scale} ${ty + 14 * scale} ${tx} ${ty} Z" fill="#FFFFFF"/>
      <path d="M ${tx} ${ty} Q ${tx + 26 * scale} ${ty - 22 * scale} ${tx + 46 * scale} ${ty - 5 * scale} Q ${tx + 24 * scale} ${ty - 3 * scale} ${tx} ${ty} Z" fill="#FFFFFF"/>
      <path d="M ${tx} ${ty} Q ${tx + 28 * scale} ${ty + 8 * scale} ${tx + 36 * scale} ${ty + 26 * scale} Q ${tx + 14 * scale} ${ty + 12 * scale} ${tx} ${ty} Z" fill="#FFFFFF"/>
      <path d="M ${tx} ${ty} Q ${tx - 6 * scale} ${ty - 28 * scale} ${tx + 8 * scale} ${ty - 34 * scale} Q ${tx + 12 * scale} ${ty - 14 * scale} ${tx} ${ty} Z" fill="#FFFFFF"/>
      <circle cx="${tx - 4 * scale}" cy="${ty + 5 * scale}" r="${3.5 * scale}" fill="#FFFFFF"/>
      <circle cx="${tx + 4 * scale}" cy="${ty + 5 * scale}" r="${3.5 * scale}" fill="#FFFFFF"/>
    </g>
  `;
}

function fernCluster(cx, cy, s = 1, flip = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s * flip},${s})">
      <path d="M 0 0 Q -18 -26 -30 -44 Q -10 -32 0 0 Z" fill="#FFFFFF"/>
      <path d="M 0 0 Q -4 -30 4 -52 Q 10 -30 0 0 Z" fill="#FFFFFF"/>
      <path d="M 0 0 Q 20 -24 34 -34 Q 16 -14 0 0 Z" fill="#FFFFFF"/>
      <line x1="0" y1="0" x2="-22" y2="-32" stroke-width="1.4"/>
      <line x1="0" y1="0" x2="3" y2="-38" stroke-width="1.4"/>
      <line x1="0" y1="0" x2="24" y2="-24" stroke-width="1.4"/>
    </g>
  `;
}

function pineTree(cx, by, h = 76, w = 28) {
  return `
    <g>
      <rect x="${cx - 4.5}" y="${by - 14}" width="9" height="16" fill="#FFFFFF"/>
      <polygon points="${cx},${by - h} ${cx - w * 0.56},${by - h * 0.54} ${cx - w * 0.25},${by - h * 0.54} ${cx - w * 0.8},${by - h * 0.28} ${cx - w * 0.35},${by - h * 0.28} ${cx - w},${by - 12} ${cx + w},${by - 12} ${cx + w * 0.35},${by - h * 0.28} ${cx + w * 0.8},${by - h * 0.28} ${cx + w * 0.25},${by - h * 0.54} ${cx + w * 0.56},${by - h * 0.54}" fill="#FFFFFF"/>
    </g>
  `;
}

function miniFlower(cx, cy, r = 5) {
  return `
    <g transform="translate(${cx},${cy})">
      <circle cx="0" cy="${-r * 1.15}" r="${r * 0.68}" fill="#FFFFFF"/>
      <circle cx="${r * 1.05}" cy="${-r * 0.35}" r="${r * 0.68}" fill="#FFFFFF"/>
      <circle cx="${r * 0.65}" cy="${r * 0.92}" r="${r * 0.68}" fill="#FFFFFF"/>
      <circle cx="${-r * 0.65}" cy="${r * 0.92}" r="${r * 0.68}" fill="#FFFFFF"/>
      <circle cx="${-r * 1.05}" cy="${-r * 0.35}" r="${r * 0.68}" fill="#FFFFFF"/>
      <circle cx="0" cy="0" r="${r * 0.62}" fill="#FFFFFF"/>
    </g>
  `;
}

function cornerWeb(cornerX, cornerY, dx, dy, rMax = 82) {
  const angles = [0.06, 0.32, 0.58, 0.84, 1.12, 1.48];
  const spokes = angles
    .map((a) => {
      const ex = cornerX + Math.cos(a) * rMax * dx;
      const ey = cornerY + Math.sin(a) * rMax * dy;
      return `<line x1="${cornerX}" y1="${cornerY}" x2="${ex.toFixed(1)}" y2="${ey.toFixed(1)}"/>`;
    })
    .join('');
  const rings = [24, 46, 68]
    .map((rr) => {
      const pts = angles.map((a) => ({
        x: cornerX + Math.cos(a) * rr * dx,
        y: cornerY + Math.sin(a) * rr * dy,
      }));
      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const mx = (pts[i - 1].x + pts[i].x) / 2 - (pts[i].x - cornerX) * 0.08;
        const my = (pts[i - 1].y + pts[i].y) / 2 - (pts[i].y - cornerY) * 0.08;
        d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      }
      return `<path d="${d}" fill="none"/>`;
    })
    .join('');
  return `<g stroke-width="1.6">${spokes}${rings}</g>`;
}

export function getSceneBackdropMarkup(characterId) {
  let content = '';

  if (characterId === 'mini-dino') {
    content = `
      <!-- Smiling sun top-left -->
      ${smilingSun(66, 68, 22)}
      <!-- Flying pterodactyl top-right -->
      <g transform="translate(376,72) scale(0.95)">
        <path d="M -6 0 Q -22 -24 -42 -8 Q -28 -2 -18 4 Q -10 2 -6 4 Z" fill="#FFFFFF"/>
        <path d="M 6 -2 Q 20 -26 42 -12 Q 28 -2 18 4 Q 10 2 6 4 Z" fill="#FFFFFF"/>
        <ellipse cx="0" cy="4" rx="10" ry="5.5" fill="#FFFFFF"/>
        <path d="M -9 2 L -26 -2 L -11 8 Z" fill="#FFFFFF"/>
        <path d="M 5 -1 L 17 -14 L 11 0 Z" fill="#FFFFFF"/>
        <circle cx="-11" cy="2" r="1.4" fill="${INK}" stroke="none"/>
        <path d="M 9 8 L 16 15 M 6 9 L 11 17" fill="none" stroke-width="1.5"/>
      </g>
      <!-- Far-left twin palm trees grounded on hill -->
      ${palmTree(24, 368, 0.72, 128, 0.85)}
      ${palmTree(64, 362, -0.4, 96, 0.68)}
      <!-- Far-right cute puffing volcano grounded seamlessly behind hill -->
      <g>
        <path d="M 326 352 Q 354 300 374 246 L 408 246 Q 428 298 452 350" fill="#FFFFFF"/>
        <path d="M 374 246 Q 380 262 386 252 Q 392 270 399 254 Q 405 263 408 246" fill="none"/>
        <path d="M 366 290 Q 374 306 369 324 M 404 286 Q 416 304 412 322" fill="none" stroke-width="1.5"/>
        <path d="M 392 234 Q 386 220 400 214 Q 402 200 418 202 Q 430 188 446 198 Q 452 214 436 222 Q 420 228 408 220 Q 398 228 392 234 Z" fill="#FFFFFF"/>
        <ellipse cx="378" cy="224" rx="6" ry="4" fill="#FFFFFF"/>
        <ellipse cx="426" cy="234" rx="5" ry="3.2" fill="#FFFFFF"/>
      </g>
      <!-- Bottom-left tropical fern & big leaf -->
      ${fernCluster(28, 434, 1.0, 1)}
      <path d="M 60 444 Q 44 414 68 404 Q 86 412 74 444 Z" fill="#FFFFFF"/>
      <line x1="68" y1="410" x2="68" y2="440" stroke-width="1.4"/>
      <!-- Bottom-right baby dino hatching from egg & ferns -->
      <g transform="translate(388,376)">
        <ellipse cx="0" cy="-6" rx="14" ry="12" fill="#FFFFFF"/>
        <path d="M -8 -20 L -2 -26 L 2 -18 L 8 -24 L 8 -14" fill="#FFFFFF"/>
        <circle cx="-5" cy="-9" r="1.5" fill="${INK}" stroke="none"/>
        <circle cx="4" cy="-9" r="1.5" fill="${INK}" stroke="none"/>
        <path d="M -4 -3 Q 0 1 4 -3" fill="none" stroke-width="1.5"/>
        <path d="M -18 0 L -11 -7 L -4 1 L 2 -7 L 9 1 L 17 -6 C 18 10, 12 20, 0 20 C -12 20, -18 10, -18 0 Z" fill="#FFFFFF"/>
      </g>
      ${fernCluster(430, 444, 0.9, -1)}
    `;
  } else if (characterId === 'power-dog') {
    content = `
      ${smilingSun(60, 52, 16)}
      <!-- Flying happy bird top-right -->
      <g transform="translate(396,62)">
        <path d="M -14 0 Q -6 -10 0 -2 Q 6 -10 14 0" fill="none"/>
        <path d="M 8 14 Q 13 8 17 13 Q 21 8 26 14" fill="none" stroke-width="1.6"/>
      </g>
      ${twinkleStar(124, 48, 7)}
      ${twinkleStar(352, 44, 8)}
      <!-- Far-left picket fence & classic doghouse grounded to hill -->
      <g>
        <path d="M 8 366 L 8 318 L 15 308 L 22 318 L 22 366" fill="#FFFFFF"/>
        <path d="M 24 362 L 24 318 L 31 308 L 38 318 L 38 362" fill="#FFFFFF"/>
        <path d="M 28 358 L 28 290 L 94 290 L 94 352" fill="#FFFFFF"/>
        <polygon points="18,294 61,256 104,294" fill="#FFFFFF"/>
        <path d="M 48 352 L 48 318 A 13 13 0 0 1 74 318 L 74 352" fill="#FFFFFF"/>
        <rect x="52" y="298" width="18" height="5" rx="2" fill="#FFFFFF"/>
        <circle cx="52" cy="300.5" r="2.6" fill="#FFFFFF"/>
        <circle cx="70" cy="300.5" r="2.6" fill="#FFFFFF"/>
      </g>
      <!-- Far-right fire hydrant & dog bowl -->
      <g>
        <rect x="394" y="308" width="22" height="44" rx="4" fill="#FFFFFF"/>
        <path d="M 390 308 A 15 15 0 0 1 420 308 Z" fill="#FFFFFF"/>
        <circle cx="405" cy="290" r="4" fill="#FFFFFF"/>
        <rect x="384" y="320" width="10" height="8" rx="2" fill="#FFFFFF"/>
        <rect x="416" y="320" width="10" height="8" rx="2" fill="#FFFFFF"/>
        <rect x="390" y="348" width="30" height="7" rx="3" fill="#FFFFFF"/>
        <!-- Dog bowl clear of mushrooms -->
        <path d="M 384 422 L 390 402 L 426 402 L 432 422 Z" fill="#FFFFFF"/>
        <ellipse cx="408" cy="402" rx="18" ry="4.5" fill="#FFFFFF"/>
      </g>
      <!-- Bottom corner daisies (clean, non-overlapping) -->
      ${miniFlower(46, 408, 6.5)}
      ${fernCluster(20, 444, 0.85, 1)}
      ${fernCluster(442, 444, 0.72, -1)}
    `;
  } else if (characterId === 'astro-cat') {
    content = `
      <!-- Ringed Saturn top-left -->
      <g transform="translate(66,70) rotate(-18)">
        <ellipse cx="0" cy="0" rx="34" ry="9" fill="none"/>
        <circle cx="0" cy="0" r="17" fill="#FFFFFF"/>
        <path d="M -32 0 A 34 9 0 0 0 32 0" fill="none"/>
      </g>
      <!-- Smiling crescent moon top-right -->
      ${crescentMoon(392, 68, 20, -14)}
      ${twinkleStar(124, 46, 7)}
      ${twinkleStar(342, 42, 6.5)}
      <!-- Shooting star left -->
      <g transform="translate(56,144) rotate(22)">
        <path d="M -28 -6 Q -10 -2 4 0 M -26 2 Q -10 2 4 2" fill="none" stroke-width="1.6"/>
        ${twinkleStar(10, 0, 8)}
      </g>
      <!-- Retro rocket blasting off far-left -->
      <g transform="translate(52,318) rotate(-20)">
        <path d="M 0 -30 C 12 -14, 12 10, 8 22 L -8 22 C -12 10, -12 -14, 0 -30 Z" fill="#FFFFFF"/>
        <polygon points="-8,10 -18,24 -7,22" fill="#FFFFFF"/>
        <polygon points="8,10 18,24 7,22" fill="#FFFFFF"/>
        <circle cx="0" cy="-6" r="5.5" fill="#FFFFFF"/>
        <path d="M -5 24 L 0 38 L 5 24" fill="#FFFFFF"/>
      </g>
      <!-- Cute UFO saucer upper-right -->
      <g transform="translate(396,158) rotate(12)">
        <path d="M -14 0 A 14 12 0 0 1 14 0 Z" fill="#FFFFFF"/>
        <ellipse cx="0" cy="2" rx="28" ry="8" fill="#FFFFFF"/>
        <circle cx="-14" cy="4" r="2.2" fill="#FFFFFF"/>
        <circle cx="0" cy="6" r="2.2" fill="#FFFFFF"/>
        <circle cx="14" cy="4" r="2.2" fill="#FFFFFF"/>
      </g>
      <!-- Floating asteroids -->
      <circle cx="408" cy="222" r="10" fill="#FFFFFF"/>
      <circle cx="405" cy="220" r="2.2" fill="none" stroke-width="1.4"/>
      <circle cx="412" cy="225" r="1.8" fill="none" stroke-width="1.4"/>
      <!-- Grounded lunar hills & planted flag -->
      <path d="M 4 406 Q 58 378 122 406" fill="none"/>
      <ellipse cx="48" cy="414" rx="12" ry="4.5" fill="#FFFFFF"/>
      <ellipse cx="86" cy="426" rx="8" ry="3.2" fill="#FFFFFF"/>
      <path d="M 334 406 Q 396 376 452 406" fill="none"/>
      <ellipse cx="386" cy="420" rx="14" ry="5" fill="#FFFFFF"/>
      <ellipse cx="422" cy="408" rx="8" ry="3" fill="#FFFFFF"/>
      <line x1="414" y1="391" x2="414" y2="342" stroke-width="2.2"/>
      <path d="M 414 344 L 442 350 L 414 360 Z" fill="#FFFFFF"/>
      ${twinkleStar(424, 351, 3.8)}
    `;
  } else if (characterId === 'ghost-rider-cat') {
    content = `
      <!-- Checkered racing flag top-left -->
      <g transform="translate(56,64) rotate(-14)">
        <line x1="-18" y1="26" x2="-18" y2="-22" stroke-width="2.4"/>
        <path d="M -18 -20 L 22 -14 L 18 12 L -18 6 Z" fill="#FFFFFF"/>
        <path d="M -18 -11 L 20 -5 M -18 -2 L 19 4 M -6 -18 L -7 8 M 6 -16 L 5 10" fill="none" stroke-width="1.4"/>
        <rect x="-17" y="-19" width="10" height="8" fill="${INK}" stroke="none"/>
        <rect x="6" y="-15" width="11" height="8" fill="${INK}" stroke="none"/>
        <rect x="-7" y="-9" width="12" height="8" fill="${INK}" stroke="none"/>
        <rect x="-17" y="-2" width="10" height="7" fill="${INK}" stroke="none"/>
        <rect x="6" y="2" width="11" height="8" fill="${INK}" stroke="none"/>
      </g>
      <!-- Crescent moon & racing sparks top-right -->
      ${crescentMoon(398, 62, 17, -18)}
      ${twinkleStar(344, 48, 6.5)}
      ${twinkleStar(430, 118, 6)}
      <!-- Desert saguaro cactus far-left (keeps right flaming tail wide open!) -->
      <g>
        <path d="M 40 388 L 40 282 A 9 9 0 0 1 58 282 L 58 388 Z" fill="#FFFFFF"/>
        <path d="M 40 330 L 26 330 Q 18 330 18 320 L 18 302 A 6 6 0 0 1 30 302 L 30 318 L 40 318" fill="#FFFFFF"/>
        <path d="M 58 318 L 70 318 Q 78 318 78 308 L 78 294 A 6 6 0 0 1 66 294 L 66 306 L 58 306" fill="#FFFFFF"/>
        <line x1="46" y1="286" x2="46" y2="378" stroke-width="1.2"/>
        <line x1="52" y1="286" x2="52" y2="378" stroke-width="1.2"/>
      </g>
      <!-- Highway 66 shield sign bottom-left -->
      <g transform="translate(96,356)">
        <line x1="0" y1="22" x2="0" y2="54" stroke-width="2.4"/>
        <path d="M -18 -14 Q -10 -10 0 -16 Q 10 -10 18 -14 L 16 6 Q 12 18 0 23 Q -12 18 -16 6 Z" fill="#FFFFFF"/>
        <text x="0" y="9" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="13.5" font-weight="800" fill="${INK}" stroke="none">66</text>
      </g>
      <!-- Desert rocks bottom-left & bottom-right -->
      <path d="M 10 416 Q 28 394 52 406 Q 66 410 68 424 L 8 424 Z" fill="#FFFFFF"/>
      <path d="M 382 426 Q 402 400 426 412 Q 440 418 444 430 L 380 430 Z" fill="#FFFFFF"/>
      <!-- Tiny speed streaks bottom-left -->
      <line x1="16" y1="364" x2="32" y2="364" stroke-width="1.8"/>
      <line x1="12" y1="372" x2="28" y2="372" stroke-width="1.6"/>
      <!-- Small flame pennant far bottom-right -->
      <g transform="translate(420,378)">
        <line x1="0" y1="38" x2="0" y2="-8" stroke-width="2"/>
        <path d="M 0 -6 L 26 2 L 0 12 Z" fill="#FFFFFF"/>
      </g>
    `;
  } else if (characterId === 'happy-robot') {
    content = `
      <!-- Interlocking gears top-left -->
      <g transform="translate(56,66)">
        <circle cx="0" cy="0" r="19" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="22" fill="none" stroke-width="5" stroke-dasharray="6 7"/>
        <circle cx="0" cy="0" r="7" fill="#FFFFFF"/>
      </g>
      <g transform="translate(94,42)">
        <circle cx="0" cy="0" r="12" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="14.5" fill="none" stroke-width="3.6" stroke-dasharray="4.5 5"/>
        <circle cx="0" cy="0" r="4.5" fill="#FFFFFF"/>
      </g>
      <!-- Idea lightbulb upper-left -->
      <g transform="translate(46,136)">
        <path d="M -9 0 A 11 11 0 1 1 9 0 Q 6 6 5 11 L -5 11 Q -6 6 -9 0 Z" fill="#FFFFFF"/>
        <rect x="-5" y="11" width="10" height="6" rx="2" fill="#FFFFFF"/>
        <line x1="0" y1="-22" x2="0" y2="-17" stroke-width="1.8"/>
        <line x1="-18" y1="-12" x2="-14" y2="-9" stroke-width="1.8"/>
        <line x1="18" y1="-12" x2="14" y2="-9" stroke-width="1.8"/>
      </g>
      <!-- Flying mini drone top-right -->
      <g transform="translate(392,70)">
        <rect x="-14" y="-6" width="28" height="14" rx="6" fill="#FFFFFF"/>
        <circle cx="-5" cy="1" r="2.6" fill="#FFFFFF"/>
        <circle cx="5" cy="1" r="2.6" fill="#FFFFFF"/>
        <line x1="-14" y1="-2" x2="-24" y2="-8" stroke-width="2"/>
        <line x1="14" y1="-2" x2="24" y2="-8" stroke-width="2"/>
        <ellipse cx="-24" cy="-10" rx="10" ry="2.6" fill="#FFFFFF"/>
        <ellipse cx="24" cy="-10" rx="10" ry="2.6" fill="#FFFFFF"/>
        <path d="M -8 14 Q 0 20 8 14 M -14 20 Q 0 28 14 20" fill="none" stroke-width="1.6"/>
      </g>
      <!-- Retro computer monitor far-left bottom -->
      <g transform="translate(50,352)">
        <rect x="-28" y="-22" width="56" height="40" rx="5" fill="#FFFFFF"/>
        <rect x="-22" y="-16" width="44" height="28" rx="3" fill="#FFFFFF"/>
        <path d="M -12 2 L -6 -6 L 2 4 L 10 -8 L 16 -2" fill="none" stroke-width="1.8"/>
        <rect x="-10" y="18" width="20" height="6" fill="#FFFFFF"/>
        <rect x="-18" y="24" width="36" height="5" rx="2" fill="#FFFFFF"/>
      </g>
      <!-- Nuts & bolts bottom-left -->
      <g transform="translate(46,418)">
        <polygon points="0,-10 9,-5 9,5 0,10 -9,5 -9,-5" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="3.6" fill="#FFFFFF"/>
      </g>
      <!-- Charging battery tower far-right bottom -->
      <g transform="translate(408,348)">
        <rect x="-18" y="-34" width="36" height="62" rx="6" fill="#FFFFFF"/>
        <rect x="-8" y="-42" width="16" height="8" rx="2" fill="#FFFFFF"/>
        <rect x="-12" y="10" width="24" height="11" rx="2" fill="#FFFFFF"/>
        <rect x="-12" y="-5" width="24" height="11" rx="2" fill="#FFFFFF"/>
        <rect x="-12" y="-20" width="24" height="11" rx="2" fill="#FFFFFF"/>
        <polygon points="2,-14 -5,-2 0,-2 -2,9 6,-4 1,-4" fill="#FFFFFF"/>
      </g>
      <!-- Circuit lines & sparkles -->
      <path d="M 392 190 L 424 190 L 434 180" fill="none" stroke-width="1.6"/>
      <circle cx="436" cy="178" r="3" fill="#FFFFFF"/>
      <path d="M 16 250 L 38 250 L 48 260" fill="none" stroke-width="1.6"/>
      <circle cx="50" cy="262" r="3" fill="#FFFFFF"/>
      ${twinkleStar(422, 420, 7)}
    `;
  } else if (characterId === 'clever-fox') {
    content = `
      <!-- Clear fluttering butterflies & sparkles top-left (zero cloud collision!) -->
      <g transform="translate(52,58) rotate(-14)">
        <ellipse cx="-10" cy="-5" rx="9" ry="6" fill="#FFFFFF"/>
        <ellipse cx="-8" cy="5" rx="6" ry="4.8" fill="#FFFFFF"/>
        <ellipse cx="10" cy="-5" rx="9" ry="6" fill="#FFFFFF"/>
        <ellipse cx="8" cy="5" rx="6" ry="4.8" fill="#FFFFFF"/>
        <ellipse cx="0" cy="0" rx="2.6" ry="8.5" fill="${INK}" stroke="none"/>
      </g>
      <g transform="translate(96,42) rotate(18) scale(0.68)">
        <ellipse cx="-10" cy="-5" rx="9" ry="6" fill="#FFFFFF"/>
        <ellipse cx="-8" cy="5" rx="6" ry="4.8" fill="#FFFFFF"/>
        <ellipse cx="10" cy="-5" rx="9" ry="6" fill="#FFFFFF"/>
        <ellipse cx="8" cy="5" rx="6" ry="4.8" fill="#FFFFFF"/>
        <ellipse cx="0" cy="0" rx="2.6" ry="8.5" fill="${INK}" stroke="none"/>
      </g>
      <!-- Little woodland bird above right cloud (clean, zero overlap!) -->
      <g transform="translate(404,48)">
        <ellipse cx="0" cy="0" rx="12" ry="8.5" fill="#FFFFFF"/>
        <circle cx="-6" cy="-3" r="1.5" fill="${INK}" stroke="none"/>
        <polygon points="-12,-1 -19,2 -12,5" fill="#FFFFFF"/>
        <path d="M 11 -1 L 22 -8 L 18 4 Z" fill="#FFFFFF"/>
      </g>
      <!-- Tall pine trees grounded cleanly far-left -->
      ${pineTree(24, 376, 132, 30)}
      ${pineTree(60, 370, 92, 24)}
      <!-- Cozy tree stump bottom-left -->
      <g transform="translate(50,404)">
        <path d="M -15 14 L -11 -8 L 11 -8 L 15 14 Z" fill="#FFFFFF"/>
        <ellipse cx="0" cy="-8" rx="11" ry="4.2" fill="#FFFFFF"/>
        <ellipse cx="0" cy="-8" rx="5.5" ry="2" fill="none" stroke-width="1.2"/>
      </g>
      <!-- Acorn clear of flower bottom-right -->
      <g transform="translate(426,386) rotate(16)">
        <ellipse cx="0" cy="4" rx="7.5" ry="9.5" fill="#FFFFFF"/>
        <path d="M -8.5 -1 A 8.5 5.5 0 0 1 8.5 -1 Z" fill="#FFFFFF"/>
        <line x1="0" y1="-6.5" x2="0" y2="-12" stroke-width="2"/>
      </g>
      <!-- Small distant pine far right (above big fox tail!) -->
      ${pineTree(424, 178, 56, 16)}
      ${miniFlower(410, 434, 5.5)}
      ${fernCluster(22, 444, 0.82, 1)}
    `;
  } else if (characterId === 'spider-hero') {
    content = `
      <!-- Corner spiderwebs -->
      ${cornerWeb(2, 2, 1, 1, 96)}
      ${cornerWeb(454, 2, -1, 1, 96)}
      <!-- Twin sparkles clear of top-right spiderweb (character art already has a moon!) -->
      ${twinkleStar(318, 60, 8)}
      ${twinkleStar(342, 44, 5)}
      <!-- Comic city skyline far-left & bottom-left -->
      <g>
        <rect x="6" y="256" width="44" height="196" fill="#FFFFFF"/>
        <rect x="18" y="236" width="20" height="20" fill="#FFFFFF"/>
        <line x1="28" y1="212" x2="28" y2="236" stroke-width="2"/>
        <rect x="14" y="270" width="8" height="10" fill="#FFFFFF"/>
        <rect x="30" y="270" width="8" height="10" fill="#FFFFFF"/>
        <rect x="14" y="290" width="8" height="10" fill="#FFFFFF"/>
        <rect x="30" y="290" width="8" height="10" fill="#FFFFFF"/>
        <rect x="14" y="310" width="8" height="10" fill="#FFFFFF"/>
        <rect x="30" y="310" width="8" height="10" fill="#FFFFFF"/>
        <rect x="50" y="330" width="48" height="122" fill="#FFFFFF"/>
        <rect x="58" y="344" width="10" height="10" fill="#FFFFFF"/>
        <rect x="76" y="344" width="10" height="10" fill="#FFFFFF"/>
        <rect x="58" y="366" width="10" height="10" fill="#FFFFFF"/>
        <rect x="76" y="366" width="10" height="10" fill="#FFFFFF"/>
        <rect x="98" y="388" width="52" height="64" fill="#FFFFFF"/>
        <rect x="108" y="402" width="10" height="10" fill="#FFFFFF"/>
        <rect x="128" y="402" width="10" height="10" fill="#FFFFFF"/>
      </g>
      <!-- Comic city skyline far-right & bottom-right -->
      <g>
        <rect x="404" y="246" width="46" height="206" fill="#FFFFFF"/>
        <polygon points="414,246 427,210 440,246" fill="#FFFFFF"/>
        <rect x="414" y="264" width="8" height="10" fill="#FFFFFF"/>
        <rect x="430" y="264" width="8" height="10" fill="#FFFFFF"/>
        <rect x="414" y="286" width="8" height="10" fill="#FFFFFF"/>
        <rect x="430" y="286" width="8" height="10" fill="#FFFFFF"/>
        <rect x="414" y="308" width="8" height="10" fill="#FFFFFF"/>
        <rect x="430" y="308" width="8" height="10" fill="#FFFFFF"/>
        <rect x="356" y="336" width="48" height="116" fill="#FFFFFF"/>
        <rect x="364" y="352" width="10" height="10" fill="#FFFFFF"/>
        <rect x="382" y="352" width="10" height="10" fill="#FFFFFF"/>
        <rect x="364" y="374" width="10" height="10" fill="#FFFFFF"/>
        <rect x="382" y="374" width="10" height="10" fill="#FFFFFF"/>
        <rect x="306" y="392" width="50" height="60" fill="#FFFFFF"/>
        <rect x="316" y="406" width="9" height="9" fill="#FFFFFF"/>
        <rect x="334" y="406" width="9" height="9" fill="#FFFFFF"/>
        <path d="M 150 426 Q 228 408 306 426" fill="none" stroke-width="1.8"/>
        <line x1="150" y1="436" x2="306" y2="436" stroke-width="2"/>
      </g>
      ${twinkleStar(102, 74, 6.5)}
      ${twinkleStar(358, 128, 6)}
    `;
  } else if (characterId === 'iron-hero') {
    content = `
      <!-- High-tech HUD reticle top-left clear of cloud -->
      <g transform="translate(52,50)" stroke-width="1.7" fill="none">
        <circle cx="0" cy="0" r="15"/>
        <circle cx="0" cy="0" r="9" stroke-dasharray="4 3.5"/>
        <circle cx="0" cy="0" r="2.5" fill="${INK}" stroke="none"/>
        <line x1="-22" y1="0" x2="-11" y2="0"/>
        <line x1="11" y1="0" x2="22" y2="0"/>
        <line x1="0" y1="-22" x2="0" y2="-11"/>
        <line x1="0" y1="11" x2="0" y2="22"/>
      </g>
      <!-- Sleek futuristic Stark-style tower spire grounded behind right city -->
      <g>
        <path d="M 380 392 L 392 140 L 408 118 L 424 140 L 436 392" fill="#FFFFFF"/>
        <line x1="408" y1="78" x2="408" y2="118" stroke-width="2"/>
        <circle cx="408" cy="76" r="3.5" fill="#FFFFFF"/>
        <circle cx="408" cy="148" r="8" fill="#FFFFFF"/>
        <line x1="392" y1="172" x2="424" y2="172" stroke-width="1.5"/>
        <line x1="390" y1="192" x2="426" y2="192" stroke-width="1.5"/>
        <line x1="388" y1="216" x2="428" y2="216" stroke-width="1.5"/>
        <line x1="386" y1="242" x2="430" y2="242" stroke-width="1.5"/>
      </g>
      <!-- Radar wave arcs upper-right -->
      <g transform="translate(408,76)" fill="none" stroke-width="1.5">
        <path d="M -18 -8 A 20 20 0 0 1 18 -8"/>
        <path d="M -28 -14 A 32 32 0 0 1 28 -14"/>
      </g>
      <!-- Futuristic tech gantry grounded behind left city -->
      <g>
        <path d="M 14 404 L 14 256 L 42 256 L 42 404" fill="#FFFFFF"/>
        <path d="M 14 276 L 42 296 M 42 276 L 14 296 M 14 316 L 42 336 M 42 316 L 14 336" fill="none" stroke-width="1.5"/>
        <line x1="28" y1="226" x2="28" y2="256" stroke-width="2"/>
        <circle cx="28" cy="222" r="4" fill="#FFFFFF"/>
      </g>
      <!-- Supersonic speed streaks left/right -->
      <g stroke-width="1.6" fill="none">
        <line x1="26" y1="186" x2="74" y2="186"/>
        <line x1="38" y1="196" x2="68" y2="196"/>
        <line x1="348" y1="214" x2="380" y2="214"/>
        <line x1="358" y1="224" x2="384" y2="224"/>
      </g>
      <!-- Thruster wind puffs at bottom -->
      <path d="M 122 414 Q 146 402 168 416 Q 186 426 170 432" fill="none" stroke-width="1.8"/>
      <path d="M 334 414 Q 310 402 288 416 Q 270 426 286 432" fill="none" stroke-width="1.8"/>
      ${twinkleStar(118, 42, 6)}
      ${twinkleStar(350, 44, 6.5)}
    `;
  }

  if (!content) return '';
  return `<g class="scene-backdrop" data-scene="${characterId}" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" fill="none">${content}</g>`;
}
