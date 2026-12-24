/**
 * Pure monochrome-ink coloring-book borders (744x744) for MindAR Image Tracking.
 * Matches the clean black-and-white activity-card aesthetic (#1E1E24 on #FFFFFF) with zero colored ink waste.
 * Each of the 8 characters has a unique outer silhouette, high-contrast corner stamp shape,
 * and uniform pure-outline edge icons ([128, 226, 324, 420, 518, 616] centered at 29 px from edge).
 *
 * Midpoint 372 stays open & clean so WHITE_REF_NORM = 0.435 (~48.4 px from outer edge)
 * always samples pure blank paper between the edge icons (~17..41 px) and inner box stroke (55.7 px).
 */

const INK = '#1E1E24';

function cornerTriforceBadge(cx, cy, s = 1, rot = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rot}) scale(${s})">
      <polygon points="0,-16 17,13 -17,13" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="0,-13 7.5,-0.5 -7.5,-0.5" fill="${INK}"/>
      <polygon points="-7.5,0 -15,11.5 -0.5,11.5" fill="${INK}"/>
      <polygon points="7.5,0 0.5,11.5 15,11.5" fill="${INK}"/>
    </g>
  `;
}

function cornerIconWhite(shapeType) {
  if (shapeType === 'paw') {
    return `<g transform="scale(0.64)">
      <ellipse cx="0" cy="4" rx="7.5" ry="6" fill="#FFFFFF"/>
      <circle cx="-8" cy="-4.5" r="3" fill="#FFFFFF"/>
      <circle cx="-2.8" cy="-8.5" r="3" fill="#FFFFFF"/>
      <circle cx="3.2" cy="-8.5" r="3" fill="#FFFFFF"/>
      <circle cx="8.2" cy="-4.5" r="3" fill="#FFFFFF"/>
    </g>`;
  }
  if (shapeType === 'star') {
    return `<g transform="scale(0.64)"><polygon points="0,-13 3.8,-4.5 13,-3.5 6,3 8,12 0,7.5 -8,12 -6,3 -13,-3.5 -3.8,-4.5" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'bolt') {
    return `<g transform="scale(0.64)"><polygon points="3,-13 -8,1 -1,1 -4,13 8,-2 1,-2" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'flame') {
    return `<g transform="scale(0.64)"><path d="M 1 -13 C 6 -7, 10 -2, 9 5 C 8 11, 4 14, 0 14 C -5 14, -9 10, -9 4 C -9 -1, -5 -4, -3 -8 C -1 -5, 1 -8, 1 -13 Z" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'gear') {
    return `<g transform="scale(0.64)"><circle cx="0" cy="0" r="9.5" fill="none" stroke="#FFFFFF" stroke-width="4.2" stroke-dasharray="4 3"/><circle cx="0" cy="0" r="4" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'planet') {
    return `<g transform="scale(0.64)"><circle cx="0" cy="0" r="7" fill="#FFFFFF"/><ellipse cx="0" cy="0" rx="14" ry="4" fill="none" stroke="#FFFFFF" stroke-width="2.4" transform="rotate(-18)"/></g>`;
  }
  if (shapeType === 'moon') {
    return `<g transform="scale(0.64)"><path d="M 3 -11 A 11 11 0 1 0 10 7 A 8.5 8.5 0 1 1 3 -11 Z" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'pine') {
    return `<g transform="scale(0.64)"><polygon points="0,-13 -11,4 -4,4 -11,12 11,12 4,4 11,4" fill="#FFFFFF"/></g>`;
  }
  if (shapeType === 'leaf') {
    return `<g transform="scale(0.64)"><path d="M 0 -12 C 10 -6, 10 6, 0 12 C -10 6, -10 -6, 0 -12 Z" fill="#FFFFFF"/><line x1="0" y1="-8" x2="0" y2="11" stroke="${INK}" stroke-width="2.2"/></g>`;
  }
  if (shapeType === 'web') {
    return `<g stroke="#FFFFFF" stroke-width="1.4" fill="none">
      <line x1="-8" y1="0" x2="8" y2="0"/><line x1="0" y1="-8" x2="0" y2="8"/>
      <line x1="-6" y1="-6" x2="6" y2="6"/><line x1="-6" y1="6" x2="6" y2="-6"/>
      <circle cx="0" cy="0" r="4.5"/><circle cx="0" cy="0" r="8"/>
    </g>`;
  }
  return `<g transform="scale(0.64)"><path d="M 0 11 C -12 3, -13 -9, -5 -10 C -1 -10.5, 0 -6, 0 -6 C 0 -6, 1 -10.5, 5 -10 C 13 -9, 12 3, 0 11 Z" fill="#FFFFFF"/></g>`;
}

function drawCornerBadge(cx, cy, shapeType, badgeShape = 'square', s = 1) {
  let frame = '';
  if (badgeShape === 'circle') {
    frame = `<circle cx="0" cy="0" r="15.5" fill="${INK}" stroke="${INK}" stroke-width="1.8"/><circle cx="0" cy="0" r="12.5" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-dasharray="3.5 2"/>`;
  } else if (badgeShape === 'diamond') {
    frame = `<rect x="-12" y="-12" width="24" height="24" rx="4" transform="rotate(45)" fill="${INK}" stroke="${INK}" stroke-width="1.8"/>`;
  } else if (badgeShape === 'hex') {
    frame = `<polygon points="0,-16 14.5,-8 14.5,8 0,16 -14.5,8 -14.5,-8" fill="${INK}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  } else if (badgeShape === 'octagon') {
    frame = `<polygon points="-8.5,-15 8.5,-15 15,-8.5 15,8.5 8.5,15 -8.5,15 -15,8.5 -15,-8.5" fill="${INK}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  } else {
    frame = `<rect x="-14.5" y="-14.5" width="29" height="29" rx="7" fill="${INK}" stroke="${INK}" stroke-width="1.8"/><rect x="-11.5" y="-11.5" width="23" height="23" rx="5" fill="none" stroke="#FFFFFF" stroke-width="1.1" stroke-dasharray="3 2"/>`;
  }
  return `<g transform="translate(${cx},${cy}) scale(${s})">${frame}${cornerIconWhite(shapeType)}</g>`;
}

// Pure-outline monochrome edge icons (kids can even color them!)
function icoLeaf(cx, cy, rot = 22) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 0 -10.5 C 8.5 -5, 8.5 4.5, 0 10.5 C -8.5 4.5, -8.5 -5, 0 -10.5 Z"/>
    <line x1="0" y1="-7" x2="0" y2="10"/>
    <line x1="0" y1="-1" x2="4" y2="-4.2"/><line x1="0" y1="3" x2="-4" y2="0"/>
  </g>`;
}

function icoHappyEgg(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
    <ellipse cx="0" cy="0.5" rx="8.5" ry="10.2"/>
    <path d="M -4 -1 Q -2.6 -3.2 -1.2 -1" fill="none" stroke-width="1.4"/>
    <path d="M 1.2 -1 Q 2.6 -3.2 4 -1" fill="none" stroke-width="1.4"/>
    <path d="M -2.5 3 Q 0 5.5 2.5 3" fill="none" stroke-width="1.4"/>
    <path d="M -7.5 -2.5 L -4 -6 L -1 -3 L 3 -6.5 L 7 -3" fill="none" stroke-width="1.1" opacity="0.5"/>
  </g>`;
}

function icoSpotEgg(cx, cy, rot = -10) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linecap="round">
    <ellipse cx="0" cy="0.5" rx="8" ry="10"/>
    <circle cx="-3" cy="-3" r="1.9"/><circle cx="3" cy="2" r="2.2"/><circle cx="-2.5" cy="5.5" r="1.4"/>
  </g>`;
}

function icoDinoTrack(cx, cy, rot = 12) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">
    <path d="M 0 -10.5 L 3 -1.5 L 9.5 -7 L 5.5 2.5 C 7 8, 3.5 10.5, 0 10.5 C -3.5 10.5, -7 8, -5.5 2.5 L -9.5 -7 L -3 -1.5 Z"/>
  </g>`;
}

function icoBone(cx, cy, rot = -20) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <path d="M -7 -2.6 L 7 -2.6 A 2.8 2.8 0 1 1 9.8 0 A 2.8 2.8 0 1 1 7 2.6 L -7 2.6 A 2.8 2.8 0 1 1 -9.8 0 A 2.8 2.8 0 1 1 -7 -2.6 Z"/>
  </g>`;
}

function icoCrystal(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <polygon points="0,-10.5 4.2,-4 4.2,8.5 -4.2,8.5 -4.2,-4"/>
    <polygon points="-4.2,-1 -8.5,1.5 -7.5,8.5 -4.2,8.5"/>
    <polygon points="4.2,-2 8.5,1 7.5,8.5 4.2,8.5"/>
    <line x1="0" y1="-10.5" x2="0" y2="8.5" stroke-width="1.1"/>
  </g>`;
}

function icoStar(cx, cy, r = 9.5, rot = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
}

function icoPaw(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7">
    <ellipse cx="0" cy="4" rx="5.8" ry="4.8"/>
    <circle cx="-6" cy="-2.2" r="2.3"/><circle cx="-2.2" cy="-5.5" r="2.3"/><circle cx="2.2" cy="-5.5" r="2.3"/><circle cx="6" cy="-2.2" r="2.3"/>
  </g>`;
}

function icoShield(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">
    <path d="M 0 -10 L 9 -6.5 L 8 2.5 C 7 7.5, 0 10.5, 0 10.5 C 0 10.5, -7 7.5, -8 2.5 L -9 -6.5 Z"/>
    <polygon points="0,-4 1.6,-0.5 5,0 2.4,2.2 3.2,5.5 0,3.6 -3.2,5.5 -2.4,2.2 -5,0 -1.6,-0.5" fill="none" stroke-width="1.2"/>
  </g>`;
}

function icoBolt(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">
    <polygon points="2,-10.5 -6.5,1 -0.5,1 -3,10.5 6.5,-1.5 0.5,-1.5"/>
  </g>`;
}

function icoPlanet(cx, cy, rot = -18) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7">
    <ellipse cx="0" cy="0" rx="11.5" ry="3.4" fill="none"/>
    <circle cx="0" cy="0" r="6.2"/>
    <path d="M -11 0 A 11.5 3.4 0 0 0 11 0" fill="none"/>
  </g>`;
}

function icoMoon(cx, cy, rot = 12) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">
    <path d="M 2.5 -9.5 A 9.5 9.5 0 1 0 8 5.5 A 6.8 6.8 0 1 1 2.5 -9.5 Z"/>
  </g>`;
}

function icoRocket(cx, cy, rot = 28) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <path d="M 0 -11 C 5 -5, 5 3.5, 3.6 7.8 L -3.6 7.8 C -5 3.5, -5 -5, 0 -11 Z"/>
    <polygon points="-3.6,3.5 -7.5,8.2 -3.2,7.8"/><polygon points="3.6,3.5 7.5,8.2 3.2,7.8"/>
    <circle cx="0" cy="-2" r="2.1"/>
  </g>`;
}

function icoFlame(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round">
    <path d="M 1 -10.5 C 5 -5.5, 8.2 -1, 7 4 C 6 8.8, 3 10.5, 0 10.5 C -4 10.5, -7 7.5, -7 3 C -7 -1, -4 -3.5, -2.5 -6.5 C -1 -4, 0.5 -6.5, 1 -10.5 Z"/>
    <path d="M 0 0 C 2.2 2, 2.6 5.5, 0 7 C -2.6 5.5, -2.2 2, 0 0 Z" stroke-width="1.2"/>
  </g>`;
}

function icoWheel(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.8">
    <circle cx="0" cy="0" r="9.5"/>
    <circle cx="0" cy="0" r="5.6"/>
    <circle cx="0" cy="0" r="2"/>
    <line x1="-5.5" y1="0" x2="5.5" y2="0" stroke-width="1.3"/>
    <line x1="0" y1="-5.5" x2="0" y2="5.5" stroke-width="1.3"/>
  </g>`;
}

function icoGear(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7">
    <circle cx="0" cy="0" r="7.5"/>
    <circle cx="0" cy="0" r="9.2" fill="none" stroke-width="3.2" stroke-dasharray="3.2 3.4"/>
    <circle cx="0" cy="0" r="3.1"/>
  </g>`;
}

function icoChip(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linecap="round">
    <rect x="-6.5" y="-6.5" width="13" height="13" rx="2"/>
    <rect x="-3" y="-3" width="6" height="6" rx="1"/>
    <line x1="-3.5" y1="-9.5" x2="-3.5" y2="-6.5"/><line x1="3.5" y1="-9.5" x2="3.5" y2="-6.5"/>
    <line x1="-3.5" y1="6.5" x2="-3.5" y2="9.5"/><line x1="3.5" y1="6.5" x2="3.5" y2="9.5"/>
    <line x1="-9.5" y1="-3.5" x2="-6.5" y2="-3.5"/><line x1="-9.5" y1="3.5" x2="-6.5" y2="3.5"/>
    <line x1="6.5" y1="-3.5" x2="9.5" y2="-3.5"/><line x1="6.5" y1="3.5" x2="9.5" y2="3.5"/>
  </g>`;
}

function icoPine(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <polygon points="0,-10.5 -7,-1 -3,-1 -8,6 8,6 3,-1 7,-1"/>
    <rect x="-2" y="6" width="4" height="4"/>
  </g>`;
}

function icoAcorn(cx, cy, rot = 12) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linecap="round">
    <ellipse cx="0" cy="2" rx="6" ry="7.2"/>
    <path d="M -6.8 -1.2 A 6.8 4.4 0 0 1 6.8 -1.2 Z"/>
    <line x1="0" y1="-5.5" x2="0" y2="-9"/>
  </g>`;
}

function icoWeb(cx, cy, r = 9.5) {
  return `<g transform="translate(${cx},${cy})" stroke="${INK}" stroke-width="1.4" fill="none" stroke-linecap="round">
    <line x1="-${r}" y1="0" x2="${r}" y2="0"/><line x1="0" y1="-${r}" x2="0" y2="${r}"/>
    <line x1="-6.8" y1="-6.8" x2="6.8" y2="6.8"/><line x1="-6.8" y1="6.8" x2="6.8" y2="-6.8"/>
    <circle cx="0" cy="0" r="${(r * 0.5).toFixed(1)}"/><circle cx="0" cy="0" r="${r}"/>
  </g>`;
}

function icoCity(cx, cy) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">
    <rect x="-8.5" y="-2" width="5.5" height="10"/><rect x="-3" y="-8" width="6.5" height="16"/><rect x="3.5" y="-4" width="5.5" height="12"/>
  </g>`;
}

function icoArcCore(cx, cy, r = 9.5) {
  return `<g transform="translate(${cx},${cy})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <polygon points="0,-${r} ${(r * 0.87).toFixed(1)},-${(r * 0.5).toFixed(1)} ${(r * 0.87).toFixed(1)},${(r * 0.5).toFixed(1)} 0,${r} -${(r * 0.87).toFixed(1)},${(r * 0.5).toFixed(1)} -${(r * 0.87).toFixed(1)},-${(r * 0.5).toFixed(1)}"/>
    <polygon points="0,-5 4.8,3.6 -4.8,3.6" stroke-width="1.4"/>
  </g>`;
}

function icoReticle(cx, cy, r = 9) {
  return `<g transform="translate(${cx},${cy})" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round">
    <circle cx="0" cy="0" r="${(r * 0.65).toFixed(1)}"/><circle cx="0" cy="0" r="1.8" fill="${INK}" stroke="none"/>
    <line x1="-${r}" y1="0" x2="-4" y2="0"/><line x1="4" y1="0" x2="${r}" y2="0"/>
    <line x1="0" y1="-${r}" x2="0" y2="-4"/><line x1="0" y1="4" x2="0" y2="${r}"/>
  </g>`;
}

function icoThruster(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" fill="#FFFFFF" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round">
    <polygon points="0,-9.5 6.5,2 2.5,2 2.5,6.5 -2.5,6.5 -2.5,2 -6.5,2"/>
    <polygon points="-2,6.5 2,6.5 0,10.5"/>
  </g>`;
}

function icoCircuit(cx, cy, rot = 0) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot})" stroke="${INK}" stroke-width="1.6" fill="#FFFFFF" stroke-linecap="round">
    <polyline points="-10,-3 -3,-3 0,0 9,0" fill="none"/>
    <polyline points="-8,4 -1,4 2,1.5 8,1.5" fill="none"/>
    <circle cx="-10" cy="-3" r="1.8"/><circle cx="9" cy="0" r="1.8"/>
  </g>`;
}

export function getDecorativeBorderMarkup(characterId) {
  // Uniform coordinates along all 4 sides of the 744x744 frame
  // Top/bottom y=29, 715; left/right x=29, 715; midpoint 372 open for WHITE_REF_NORM=0.435
  if (characterId === 'mini-dino') {
    const base = `
      <polygon points="30,4 714,4 740,30 740,714 714,740 30,740 4,714 4,30" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <rect x="11" y="11" width="722" height="722" rx="14" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="9 6"/>
    `;
    const items = [
      cornerTriforceBadge(32, 32, 0.96, 0),
      cornerTriforceBadge(712, 32, 0.96, 0),
      cornerTriforceBadge(712, 712, 0.96, 0),
      cornerTriforceBadge(32, 712, 0.96, 0),
      // Top
      icoLeaf(128, 29, 28),
      icoHappyEgg(226, 29, -8),
      icoDinoTrack(324, 29, 14),
      icoStar(420, 29, 9.5, 0.15),
      icoLeaf(518, 29, -28),
      icoHappyEgg(616, 29, 8),
      // Bottom
      icoHappyEgg(128, 715, 6),
      icoLeaf(226, 715, -24),
      icoDinoTrack(324, 715, -10),
      icoStar(420, 715, 9.5, 0.35),
      icoHappyEgg(518, 715, -6),
      icoLeaf(616, 715, 28),
      // Left
      icoLeaf(29, 128, -42),
      icoHappyEgg(29, 226, -8),
      icoDinoTrack(29, 324, 78),
      icoStar(29, 420, 9.5, 0.1),
      icoSpotEgg(29, 518, -12),
      icoBone(29, 616, -24),
      // Right
      icoHappyEgg(715, 128, 10),
      icoDinoTrack(715, 226, -78),
      icoLeaf(715, 324, -36),
      icoHappyEgg(715, 420, -10),
      icoCrystal(715, 518, 6),
      icoBone(715, 616, 26),
    ].join('');
    return `<g class="deco-border" data-theme="mini-dino">${base}${items}</g>`;
  }

  if (characterId === 'astro-cat') {
    const base = `
      <rect x="4" y="4" width="736" height="736" rx="34" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
      <rect x="11" y="11" width="722" height="722" rx="28" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="3 7"/>
    `;
    const items = [
      drawCornerBadge(32, 32, 'planet', 'circle'),
      drawCornerBadge(712, 32, 'moon', 'circle'),
      drawCornerBadge(712, 712, 'star', 'circle'),
      drawCornerBadge(32, 712, 'bolt', 'circle'),
      icoStar(128, 29, 9, 0.1), icoRocket(226, 29, 40), icoMoon(324, 29, -14), icoStar(420, 29, 9.5, 0.3), icoPlanet(518, 29, 14), icoRocket(616, 29, -28),
      icoMoon(128, 715, 16), icoPlanet(226, 715, -14), icoStar(324, 715, 9.5, 0.2), icoRocket(420, 715, 56), icoMoon(518, 715, -22), icoStar(616, 715, 9, 0.4),
      icoMoon(29, 128, 22), icoRocket(29, 226, 8), icoStar(29, 324, 9.5, 0.25), icoPlanet(29, 420, -30), icoMoon(29, 518, -12), icoStar(29, 616, 9, 0.15),
      icoStar(715, 128, 9.5, 0.1), icoPlanet(715, 226, 24), icoMoon(715, 324, -18), icoRocket(715, 420, -14), icoStar(715, 518, 9, 0.35), icoRocket(715, 616, 20),
    ].join('');
    return `<g class="deco-border" data-theme="astro-cat">${base}${items}</g>`;
  }

  if (characterId === 'ghost-rider-cat') {
    const base = `
      <polygon points="38,4 706,4 740,38 740,706 706,740 38,740 4,706 4,38" fill="#FFFFFF" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <polygon points="41,11 703,11 733,41 733,703 703,733 41,733 11,703 11,41" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="14 7"/>
    `;
    const items = [
      drawCornerBadge(35, 35, 'flame', 'octagon', 0.94),
      drawCornerBadge(709, 35, 'bolt', 'octagon', 0.94),
      drawCornerBadge(709, 709, 'paw', 'octagon', 0.94),
      drawCornerBadge(35, 709, 'star', 'octagon', 0.94),
      icoWheel(128, 29), icoFlame(226, 29, 8), icoBolt(324, 29, -12), icoStar(420, 29, 9.5, 0.25), icoWheel(518, 29), icoFlame(616, 29, -10),
      icoBolt(128, 715, 14), icoWheel(226, 715), icoFlame(324, 715, -6), icoPaw(420, 715, 18), icoStar(518, 715, 9.5, 0.35), icoWheel(616, 715),
      icoFlame(29, 128, 12), icoWheel(29, 226), icoBolt(29, 324, -10), icoPaw(29, 420, 20), icoFlame(29, 518, -14), icoWheel(29, 616),
      icoWheel(715, 128), icoFlame(715, 226, -10), icoStar(715, 324, 9.5, 0.15), icoBolt(715, 420, 16), icoWheel(715, 518), icoFlame(715, 616, 8),
    ].join('');
    return `<g class="deco-border" data-theme="ghost-rider-cat">${base}${items}</g>`;
  }

  if (characterId === 'happy-robot') {
    const base = `
      <rect x="4" y="4" width="736" height="736" rx="6" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
      <rect x="11" y="11" width="722" height="722" rx="3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="12 5 4 5"/>
      <path d="M 52 11 L 52 52 L 11 52 M 692 11 L 692 52 L 733 52 M 52 733 L 52 692 L 11 692 M 692 733 L 692 692 L 733 692" fill="none" stroke="${INK}" stroke-width="1.5"/>
    `;
    const items = [
      drawCornerBadge(32, 32, 'gear', 'hex'),
      drawCornerBadge(712, 32, 'bolt', 'hex'),
      drawCornerBadge(712, 712, 'star', 'hex'),
      drawCornerBadge(32, 712, 'heart', 'hex'),
      icoBolt(128, 29, 10), icoGear(226, 29), icoChip(324, 29), icoGear(420, 29), icoBolt(518, 29, -14), icoStar(616, 29, 9.5, 0.35),
      icoStar(128, 715, 9.5, 0.1), icoGear(226, 715), icoBolt(324, 715, 16), icoChip(420, 715), icoStar(518, 715, 9.5, 0.4), icoBolt(616, 715, -10),
      icoGear(29, 128), icoBolt(29, 226, 12), icoChip(29, 324), icoGear(29, 420), icoBolt(29, 518, -12), icoStar(29, 616, 9.5, 0.3),
      icoStar(715, 128, 9.5, 0.15), icoGear(715, 226), icoBolt(715, 324, -14), icoChip(715, 420), icoGear(715, 518), icoBolt(715, 616, 14),
    ].join('');
    return `<g class="deco-border" data-theme="happy-robot">${base}${items}</g>`;
  }

  if (characterId === 'clever-fox') {
    const base = `
      <rect x="4" y="4" width="736" height="736" rx="20" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
      <rect x="11" y="11" width="722" height="722" rx="15" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="8 7"/>
    `;
    const items = [
      drawCornerBadge(32, 32, 'pine', 'diamond'),
      drawCornerBadge(712, 32, 'paw', 'diamond'),
      drawCornerBadge(712, 712, 'leaf', 'diamond'),
      drawCornerBadge(32, 712, 'star', 'diamond'),
      icoLeaf(128, 29, 26), icoPaw(226, 29, 14), icoPine(324, 29), icoStar(420, 29, 9.5, 0.2), icoAcorn(518, 29, 14), icoPaw(616, 29, -18),
      icoPaw(128, 715, -18), icoPine(226, 715), icoLeaf(324, 715, 30), icoAcorn(420, 715, -12), icoPaw(518, 715, 14), icoPine(616, 715),
      icoLeaf(29, 128, -42), icoPaw(29, 226, 20), icoPine(29, 324), icoStar(29, 420, 9.5, 0.15), icoAcorn(29, 518, -14), icoPaw(29, 616, -16),
      icoPine(715, 128), icoLeaf(715, 226, -36), icoPaw(715, 324, -22), icoStar(715, 420, 9.5, 0.4), icoAcorn(715, 518, 12), icoLeaf(715, 616, 28),
    ].join('');
    return `<g class="deco-border" data-theme="clever-fox">${base}${items}</g>`;
  }

  if (characterId === 'spider-hero') {
    const base = `
      <rect x="4" y="4" width="736" height="736" rx="16" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
      <rect x="11" y="11" width="722" height="722" rx="12" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="12 6"/>
    `;
    const items = [
      drawCornerBadge(32, 32, 'web', 'hex'),
      drawCornerBadge(712, 32, 'bolt', 'hex'),
      drawCornerBadge(712, 712, 'web', 'hex'),
      drawCornerBadge(32, 712, 'star', 'hex'),
      icoWeb(128, 29), icoCity(226, 29), icoBolt(324, 29, 10), icoWeb(420, 29), icoCity(518, 29), icoBolt(616, 29, -12),
      icoBolt(128, 715, -14), icoWeb(226, 715), icoCity(324, 715), icoStar(420, 715, 9.5, 0.25), icoWeb(518, 715), icoCity(616, 715),
      icoCity(29, 128), icoWeb(29, 226), icoBolt(29, 324, -10), icoWeb(29, 420), icoStar(29, 518, 9.5, 0.15), icoCity(29, 616),
      icoWeb(715, 128), icoBolt(715, 226, 12), icoCity(715, 324), icoWeb(715, 420), icoBolt(715, 518, -8), icoStar(715, 616, 9.5, 0.3),
    ].join('');
    return `<g class="deco-border" data-theme="spider-hero">${base}${items}</g>`;
  }

  if (characterId === 'iron-hero') {
    const base = `
      <rect x="4" y="4" width="736" height="736" rx="14" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
      <rect x="11" y="11" width="722" height="722" rx="10" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="14 6 4 6"/>
    `;
    const items = [
      // Asymmetric monochrome high-tech corner stamps for strong MindAR discrimination
      `<g transform="translate(32,32)">${icoArcCore(0, 0, 14)}</g>`,
      `<g transform="translate(712,32)">${icoReticle(0, 0, 13.5)}</g>`,
      `<g transform="translate(712,712)">${icoThruster(0, 0, -35)}</g>`,
      `<g transform="translate(32,712)">${icoShield(0, 0)}</g>`,
      icoCircuit(128, 29, 0), icoThruster(226, 29, 0), icoReticle(324, 29), icoArcCore(420, 29), icoCircuit(518, 29, 180), icoShield(616, 29),
      icoReticle(128, 715), icoCircuit(226, 715, 180), icoShield(324, 715), icoThruster(420, 715, 180), icoCircuit(518, 715, 0), icoArcCore(616, 715),
      icoCircuit(29, 128, 90), icoArcCore(29, 226), icoThruster(29, 324, -90), icoReticle(29, 420), icoCircuit(29, 518, 270), icoBolt(29, 616, -10),
      icoShield(715, 128), icoCircuit(715, 226, 270), icoArcCore(715, 324), icoBolt(715, 420, 12), icoReticle(715, 518), icoCircuit(715, 616, 90),
    ].join('');
    return `<g class="deco-border" data-theme="iron-hero">${base}${items}</g>`;
  }

  // Default: Power Dog
  const base = `
    <rect x="4" y="4" width="736" height="736" rx="24" fill="#FFFFFF" stroke="${INK}" stroke-width="3.6"/>
    <rect x="11" y="11" width="722" height="722" rx="19" fill="none" stroke="${INK}" stroke-width="1.5" stroke-dasharray="10 6"/>
  `;
  const items = [
    drawCornerBadge(32, 32, 'paw', 'square'),
    drawCornerBadge(712, 32, 'star', 'square'),
    drawCornerBadge(712, 712, 'bolt', 'square'),
    drawCornerBadge(32, 712, 'heart', 'square'),
    icoBone(128, 29, -12), icoPaw(226, 29, 16), icoBolt(324, 29, 10), icoStar(420, 29, 9.5, 0.2), icoBone(518, 29, 14), icoShield(616, 29),
    icoBolt(128, 715, -14), icoBone(226, 715, 8), icoShield(324, 715), icoPaw(420, 715, 20), icoStar(518, 715, 9.5, 0.35), icoBone(616, 715, -14),
    icoBone(29, 128, 78), icoPaw(29, 226, 24), icoBolt(29, 324, -8), icoStar(29, 420, 9.5, 0.15), icoShield(29, 518), icoBone(29, 616, -76),
    icoPaw(715, 128, -24), icoShield(715, 226), icoBone(715, 324, 82), icoBolt(715, 420, 14), icoStar(715, 518, 9.5, 0.4), icoPaw(715, 616, 18),
  ].join('');
  return `<g class="deco-border" data-theme="power-dog">${base}${items}</g>`;
}
