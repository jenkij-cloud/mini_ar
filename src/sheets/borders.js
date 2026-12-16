/**
 * High-contrast, structurally distinct illustrated stationery frames (680x680) for MindAR Image Tracking.
 * Each of the 6 characters has a unique outer frame geometry and corner stamp silhouette
 * so MindAR distinguishes worksheets reliably without false-matching Target 0,
 * while leaving the central 456x456 coloring region (112..568) clean and QR-free.
 */

const INK = '#262320';

function cornerIconMarkup(shapeType, fill = INK) {
  if (shapeType === 'star') {
    return `<polygon points="0,-13 3.8,-4.5 13,-3.5 6,3 8,12 0,7.5 -8,12 -6,3 -13,-3.5 -3.8,-4.5" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'paw') {
    return `
      <ellipse cx="0" cy="4" rx="7.5" ry="6" fill="#FFFFFF"/>
      <circle cx="-8" cy="-4.5" r="3.2" fill="#FFFFFF"/>
      <circle cx="-2.8" cy="-8.5" r="3.2" fill="#FFFFFF"/>
      <circle cx="3.2" cy="-8.5" r="3.2" fill="#FFFFFF"/>
      <circle cx="8.2" cy="-4.5" r="3.2" fill="#FFFFFF"/>
    `;
  }
  if (shapeType === 'bolt') {
    return `<polygon points="3,-13 -8,1 -1,1 -4,13 8,-2 1,-2" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'heart') {
    return `<path d="M 0 11 C -12 3, -13 -9, -5 -10 C -1 -10.5, 0 -6, 0 -6 C 0 -6, 1 -10.5, 5 -10 C 13 -9, 12 3, 0 11 Z" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'track') {
    return `<path d="M 0 -12 L 3 -2 L 10 -8 L 6 2 C 7 8, 3 12, 0 12 C -3 12, -7 8, -6 2 L -10 -8 L -3 -2 Z" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'leaf') {
    return `<path d="M 0 -12 C 10 -6, 10 6, 0 12 C -10 6, -10 -6, 0 -12 Z" fill="#FFFFFF"/><line x1="0" y1="-8" x2="0" y2="11" stroke="${fill}" stroke-width="2.5"/>`;
  }
  if (shapeType === 'planet') {
    return `<circle cx="0" cy="0" r="7.5" fill="#FFFFFF"/><ellipse cx="0" cy="0" rx="14" ry="4" fill="none" stroke="#FFFFFF" stroke-width="2.5" transform="rotate(-18)"/>`;
  }
  if (shapeType === 'moon') {
    return `<path d="M 3 -11 A 11 11 0 1 0 10 7 A 8.5 8.5 0 1 1 3 -11 Z" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'flame') {
    return `<path d="M 1 -13 C 6 -7, 10 -2, 9 5 C 8 11, 4 14, 0 14 C -5 14, -9 10, -9 4 C -9 -1, -5 -4, -3 -8 C -1 -5, 1 -8, 1 -13 Z" fill="#FFFFFF"/>`;
  }
  if (shapeType === 'gear') {
    return `<circle cx="0" cy="0" r="10" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-dasharray="4 3"/><circle cx="0" cy="0" r="4.5" fill="#FFFFFF"/>`;
  }
  return `<polygon points="0,-13 -11,4 -4,4 -11,12 11,12 4,4 11,4" fill="#FFFFFF"/>`;
}

function drawCornerBadge(cx, cy, shapeType, fill = INK, badgeShape = 'square') {
  const inner = cornerIconMarkup(shapeType, fill);
  let frame = '';
  if (badgeShape === 'circle') {
    frame = `<circle cx="0" cy="0" r="26" fill="${fill}" stroke="${INK}" stroke-width="3.5"/><circle cx="0" cy="0" r="21" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="5 3"/>`;
  } else if (badgeShape === 'diamond') {
    frame = `<rect x="-22" y="-22" width="44" height="44" rx="8" transform="rotate(45)" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>`;
  } else if (badgeShape === 'hex') {
    frame = `<polygon points="0,-27 24,-13.5 24,13.5 0,27 -24,13.5 -24,-13.5" fill="${fill}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else if (badgeShape === 'octagon') {
    frame = `<polygon points="-14,-25 14,-25 25,-14 25,14 14,25 -14,25 -25,14 -25,-14" fill="${fill}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else if (badgeShape === 'triangle') {
    frame = `<polygon points="0,-28 27,20 -27,20" fill="${fill}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  } else {
    frame = `<rect x="-24" y="-24" width="48" height="48" rx="14" fill="${fill}" stroke="${INK}" stroke-width="3.5"/><rect x="-20" y="-20" width="40" height="40" rx="10" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  }
  return `<g transform="translate(${cx},${cy})">${frame}${inner}</g>`;
}

function drawStar(cx, cy, r, fill = INK, rot = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
}

function drawPaw(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <ellipse cx="0" cy="6" rx="13" ry="10.5" fill="${INK}"/>
      <circle cx="-13" cy="-8" r="5.2" fill="${INK}"/>
      <circle cx="-4.5" cy="-14" r="5.2" fill="${INK}"/>
      <circle cx="4.8" cy="-14" r="5.2" fill="${INK}"/>
      <circle cx="13.5" cy="-8" r="5.2" fill="${INK}"/>
    </g>
  `;
}

function drawBone(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <rect x="-17" y="-5.5" width="34" height="11" fill="#FAF7F2" stroke="${INK}" stroke-width="4"/>
      <circle cx="-18" cy="-6" r="6.5" fill="#FAF7F2" stroke="${INK}" stroke-width="4"/>
      <circle cx="-18" cy="6" r="6.5" fill="#FAF7F2" stroke="${INK}" stroke-width="4"/>
      <circle cx="18" cy="-6" r="6.5" fill="#FAF7F2" stroke="${INK}" stroke-width="4"/>
      <circle cx="18" cy="6" r="6.5" fill="#FAF7F2" stroke="${INK}" stroke-width="4"/>
      <rect x="-17" y="-3.8" width="34" height="7.6" fill="#FAF7F2"/>
    </g>
  `;
}

function drawBolt(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <polygon points="4,-20 -13,2 -1,2 -6,20 13,-3 1,-3" fill="#E8A838" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
    </g>
  `;
}

function drawShield(cx, cy, s = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M 0 -20 L 18 -13 L 16 5 C 14 15, 0 21, 0 21 C 0 21, -14 15, -16 5 L -18 -13 Z" fill="#E26348" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
      <polygon points="0,-9 3.5,-2 10,-1 5,4 7,11 0,7 -7,11 -5,4 -10,-1 -3.5,-2" fill="#FFFFFF"/>
    </g>
  `;
}

function drawLeaf(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -20 C 16 -11, 16 9, 0 20 C -16 9, -16 -11, 0 -20 Z" fill="#3E8E72" stroke="${INK}" stroke-width="3.6"/>
      <line x1="0" y1="-14" x2="0" y2="18" stroke="#FFFFFF" stroke-width="2.6"/>
      <line x1="0" y1="-3" x2="7" y2="-8" stroke="#FFFFFF" stroke-width="2.2"/>
      <line x1="0" y1="5" x2="-7" y2="0" stroke="#FFFFFF" stroke-width="2.2"/>
    </g>
  `;
}

function drawDinoEgg(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -20 C 12 -20, 17 -2, 16 9 C 14 18, 8 21, 0 21 C -8 21, -14 18, -16 9 C -17 -2, -12 -20, 0 -20 Z" fill="#FEF7E6" stroke="${INK}" stroke-width="3.8"/>
      <polyline points="-14,1 -7,-5 0,2 7,-5 14,1" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <circle cx="-5.5" cy="11" r="3" fill="${INK}"/>
      <circle cx="6.5" cy="12" r="2.6" fill="${INK}"/>
    </g>
  `;
}

function drawDinoTrack(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -19 L 5 -3 L 16 -13 L 9 4 C 11 13, 6 18, 0 18 C -6 18, -11 13, -9 4 L -16 -13 L -5 -3 Z" fill="${INK}"/>
    </g>
  `;
}

function drawPlanet(cx, cy, s = 1, rotDeg = -18) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <circle cx="0" cy="0" r="13.5" fill="#E8A838" stroke="${INK}" stroke-width="3.6"/>
      <ellipse cx="0" cy="0" rx="24" ry="7" fill="none" stroke="${INK}" stroke-width="3.8"/>
    </g>
  `;
}

function drawMoon(cx, cy, s = 1, rotDeg = 15) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 5 -18 A 18 18 0 1 0 16 11 A 13 13 0 1 1 5 -18 Z" fill="#262320" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
  `;
}

function drawRocket(cx, cy, s = 1, rotDeg = 25) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -22 C 10 -11, 10 7, 7 16 L -7 16 C -10 7, -10 -11, 0 -22 Z" fill="#E26348" stroke="${INK}" stroke-width="3.6"/>
      <polygon points="-7,7 -15,17 -6,16" fill="${INK}"/>
      <polygon points="7,7 15,17 6,16" fill="${INK}"/>
      <circle cx="0" cy="-3" r="4.8" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>
    </g>
  `;
}

function drawFlameIcon(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 2 -21 C 10 -11, 16 -3, 14 8 C 12 17, 6 21, 0 21 C -8 21, -14 15, -14 6 C -14 -2, -8 -7, -5 -13 C -2 -8, 1 -13, 2 -21 Z"
        fill="#E26348" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M 0 0 C 5 4, 6 12, 0 15 C -6 12, -5 4, 0 0 Z" fill="#FEF7E6"/>
    </g>
  `;
}

function drawWheel(cx, cy, s = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <circle cx="0" cy="0" r="16" fill="${INK}"/>
      <circle cx="0" cy="0" r="9.5" fill="#FFFFFF"/>
      <circle cx="0" cy="0" r="4" fill="#E26348"/>
      <line x1="-9" y1="0" x2="9" y2="0" stroke="${INK}" stroke-width="2.4"/>
      <line x1="0" y1="-9" x2="0" y2="9" stroke="${INK}" stroke-width="2.4"/>
    </g>
  `;
}

function drawGearIcon(cx, cy, s = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <circle cx="0" cy="0" r="14" fill="#4EA8DE" stroke="${INK}" stroke-width="3.6"/>
      <circle cx="0" cy="0" r="17" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="6 6"/>
      <circle cx="0" cy="0" r="6" fill="#FFFFFF" stroke="${INK}" stroke-width="2.5"/>
    </g>
  `;
}

function drawPineTree(cx, cy, s = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <polygon points="0,-21 -14,-1 -6,-1 -16,13 16,13 6,-1 14,-1" fill="#3E8E72" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
      <rect x="-4" y="13" width="8" height="7" fill="#8D5524" stroke="${INK}" stroke-width="2.4"/>
    </g>
  `;
}

function drawInnerClearZone(rx = 22) {
  return `<rect x="94" y="94" width="492" height="492" rx="${rx}" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/>`;
}

export function getDecorativeBorderMarkup(characterId) {
  if (characterId === 'mini-dino') {
    const base = `
      <polygon points="40,6 640,6 674,40 674,640 640,674 40,674 6,640 6,40" fill="#FFFFFF" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <rect x="20" y="20" width="640" height="640" rx="14" fill="none" stroke="#3E8E72" stroke-width="4" stroke-dasharray="22 10 6 10"/>
      ${drawInnerClearZone(16)}
    `;
    const items = [
      drawCornerBadge(50, 50, 'track', INK, 'triangle'),
      drawCornerBadge(630, 50, 'leaf', '#3E8E72', 'triangle'),
      drawCornerBadge(630, 630, 'star', INK, 'triangle'),
      drawCornerBadge(50, 630, 'heart', '#E26348', 'triangle'),
      drawLeaf(140, 50, 1.15, 32),
      drawDinoEgg(224, 50, 1.1, -8),
      drawStar(304, 50, 15, '#E8A838', 0.2),
      drawDinoTrack(384, 50, 1.15, 18),
      drawLeaf(462, 50, 1.15, -35),
      drawDinoEgg(542, 50, 1.1, 12),
      drawLeaf(142, 630, 1.15, -24),
      drawDinoTrack(224, 630, 1.1, -12),
      drawDinoEgg(306, 630, 1.1, 6),
      drawLeaf(388, 630, 1.15, 42),
      drawStar(464, 630, 15, '#3E8E72', 0.4),
      drawDinoTrack(544, 630, 1.15, 15),
      drawLeaf(50, 142, 1.15, -55),
      drawDinoEgg(50, 224, 1.1, -10),
      drawDinoTrack(50, 306, 1.15, 80),
      drawStar(50, 386, 15, '#E26348', 0.1),
      drawLeaf(50, 466, 1.15, 55),
      drawDinoTrack(50, 546, 1.15, 105),
      drawDinoEgg(630, 142, 1.1, 10),
      drawDinoTrack(630, 224, 1.15, -78),
      drawLeaf(630, 308, 1.15, -40),
      drawDinoEgg(630, 392, 1.1, -14),
      drawStar(630, 470, 15, '#E8A838', 0.5),
      drawLeaf(630, 548, 1.15, 35),
    ].join('');
    return `<g class="deco-border" data-theme="mini-dino">${base}${items}</g>`;
  }

  if (characterId === 'astro-cat') {
    const base = `
      <rect x="6" y="6" width="668" height="668" rx="70" fill="#FFFFFF" stroke="${INK}" stroke-width="6.5"/>
      <rect x="18" y="18" width="644" height="644" rx="58" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="4 10"/>
      ${drawInnerClearZone(26)}
    `;
    const items = [
      drawCornerBadge(50, 50, 'planet', INK, 'circle'),
      drawCornerBadge(630, 50, 'moon', '#262320', 'circle'),
      drawCornerBadge(630, 630, 'star', '#E26348', 'circle'),
      drawCornerBadge(50, 630, 'bolt', INK, 'circle'),
      drawStar(138, 50, 14, '#E8A838', 0.1),
      drawRocket(214, 50, 1.1, 45),
      drawMoon(296, 50, 1.05, -15),
      drawStar(374, 50, 16, INK, 0.3),
      drawPlanet(456, 50, 1.05, 16),
      drawRocket(540, 50, 1.1, -30),
      drawMoon(144, 630, 1.05, 18),
      drawPlanet(228, 630, 1.1, -14),
      drawStar(308, 630, 15, '#E26348', 0.2),
      drawRocket(388, 630, 1.1, 65),
      drawMoon(468, 630, 1.05, -25),
      drawStar(544, 630, 15, INK, 0.4),
      drawMoon(50, 140, 1.05, 25),
      drawRocket(50, 222, 1.1, 10),
      drawStar(50, 304, 15, '#E8A838', 0.25),
      drawPlanet(50, 386, 1.05, -35),
      drawMoon(50, 468, 1.05, -12),
      drawStar(50, 546, 15, INK, 0.15),
      drawStar(630, 140, 15, '#E26348', 0.1),
      drawPlanet(630, 224, 1.05, 28),
      drawMoon(630, 306, 1.05, -20),
      drawRocket(630, 390, 1.1, -15),
      drawStar(630, 470, 15, '#E8A838', 0.35),
      drawRocket(630, 548, 1.05, 20),
    ].join('');
    return `<g class="deco-border" data-theme="astro-cat">${base}${items}</g>`;
  }

  if (characterId === 'ghost-rider-cat') {
    const base = `
      <polygon points="88,6 592,6 674,88 674,592 592,674 88,674 6,592 6,88" fill="#FFFFFF" stroke="${INK}" stroke-width="8"/>
      <polygon points="94,18 586,18 662,94 662,586 586,662 94,662 18,586 18,94" fill="none" stroke="#E26348" stroke-width="4.5" stroke-dasharray="28 12"/>
      ${drawInnerClearZone(18)}
    `;
    const items = [
      drawCornerBadge(54, 54, 'flame', '#E26348', 'octagon'),
      drawCornerBadge(626, 54, 'bolt', INK, 'octagon'),
      drawCornerBadge(626, 626, 'paw', INK, 'octagon'),
      drawCornerBadge(54, 626, 'star', '#E26348', 'octagon'),
      drawWheel(146, 50, 1.05),
      drawFlameIcon(226, 50, 1.05, 8),
      drawBolt(304, 50, 1.1, -12),
      drawStar(382, 50, 15, '#E8A838', 0.25),
      drawWheel(462, 50, 1.05),
      drawFlameIcon(540, 50, 1.05, -10),
      drawBolt(144, 630, 1.1, 14),
      drawWheel(224, 630, 1.05),
      drawFlameIcon(304, 630, 1.05, -6),
      drawPaw(384, 630, 1.05, 18),
      drawStar(464, 630, 15, INK, 0.35),
      drawWheel(540, 630, 1.05),
      drawFlameIcon(50, 146, 1.05, 12),
      drawWheel(50, 224, 1.05),
      drawBolt(50, 304, 1.1, -10),
      drawPaw(50, 386, 1.05, 22),
      drawFlameIcon(50, 468, 1.05, -14),
      drawWheel(50, 544, 1.05),
      drawWheel(630, 146, 1.05),
      drawFlameIcon(630, 224, 1.05, -10),
      drawStar(630, 306, 15, '#E8A838', 0.15),
      drawBolt(630, 388, 1.1, 16),
      drawWheel(630, 468, 1.05),
      drawFlameIcon(630, 544, 1.05, 8),
    ].join('');
    return `<g class="deco-border" data-theme="ghost-rider-cat">${base}${items}</g>`;
  }

  if (characterId === 'happy-robot') {
    const base = `
      <rect x="6" y="6" width="668" height="668" rx="4" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>
      <rect x="18" y="18" width="644" height="644" rx="2" fill="none" stroke="#4EA8DE" stroke-width="4" stroke-dasharray="18 6 6 6"/>
      <path d="M 88 22 L 88 88 L 22 88 M 592 22 L 592 88 L 658 88 M 88 658 L 88 592 L 22 592 M 592 658 L 592 592 L 658 592" fill="none" stroke="${INK}" stroke-width="3.5"/>
      ${drawInnerClearZone(8)}
    `;
    const items = [
      drawCornerBadge(50, 50, 'gear', '#4EA8DE', 'hex'),
      drawCornerBadge(630, 50, 'bolt', INK, 'hex'),
      drawCornerBadge(630, 630, 'star', '#E26348', 'hex'),
      drawCornerBadge(50, 630, 'heart', INK, 'hex'),
      drawBolt(140, 50, 1.1, 10),
      drawGearIcon(224, 50, 1.0),
      drawStar(304, 50, 15, '#E8A838', 0.2),
      drawGearIcon(384, 50, 0.95),
      drawBolt(464, 50, 1.1, -15),
      drawStar(544, 50, 15, INK, 0.35),
      drawStar(142, 630, 15, '#E8A838', 0.1),
      drawGearIcon(224, 630, 1.0),
      drawBolt(304, 630, 1.1, 18),
      drawGearIcon(384, 630, 1.0),
      drawStar(464, 630, 15, INK, 0.4),
      drawBolt(544, 630, 1.1, -10),
      drawGearIcon(50, 142, 1.0),
      drawBolt(50, 224, 1.1, 12),
      drawStar(50, 304, 15, INK, 0.2),
      drawGearIcon(50, 386, 0.95),
      drawBolt(50, 468, 1.1, -12),
      drawStar(50, 548, 15, '#E26348', 0.3),
      drawStar(630, 142, 15, INK, 0.15),
      drawGearIcon(630, 224, 1.0),
      drawBolt(630, 306, 1.1, -14),
      drawStar(630, 388, 15, '#E8A838', 0.25),
      drawGearIcon(630, 468, 1.0),
      drawBolt(630, 548, 1.1, 14),
    ].join('');
    return `<g class="deco-border" data-theme="happy-robot">${base}${items}</g>`;
  }

  if (characterId === 'clever-fox') {
    const base = `
      <rect x="6" y="6" width="668" height="668" rx="28" fill="#FFFFFF" stroke="${INK}" stroke-width="6"/>
      <rect x="16" y="16" width="648" height="648" rx="22" fill="none" stroke="${INK}" stroke-width="2.5"/>
      <rect x="24" y="24" width="632" height="632" rx="18" fill="none" stroke="#E26348" stroke-width="3.5" stroke-dasharray="10 14"/>
      ${drawInnerClearZone(24)}
    `;
    const items = [
      drawCornerBadge(50, 50, 'pine', '#3E8E72', 'diamond'),
      drawCornerBadge(630, 50, 'paw', INK, 'diamond'),
      drawCornerBadge(630, 630, 'leaf', '#E26348', 'diamond'),
      drawCornerBadge(50, 630, 'star', INK, 'diamond'),
      drawLeaf(142, 50, 1.1, 28),
      drawPaw(224, 50, 1.05, 16),
      drawPineTree(304, 50, 1.0),
      drawStar(384, 50, 15, '#E8A838', 0.2),
      drawLeaf(464, 50, 1.1, -30),
      drawPaw(544, 50, 1.05, -18),
      drawPaw(142, 630, 1.05, -20),
      drawPineTree(224, 630, 1.0),
      drawLeaf(304, 630, 1.1, 35),
      drawStar(384, 630, 15, '#E26348', 0.3),
      drawPaw(464, 630, 1.05, 15),
      drawPineTree(544, 630, 1.0),
      drawLeaf(50, 142, 1.1, -45),
      drawPaw(50, 224, 1.05, 22),
      drawPineTree(50, 306, 1.0),
      drawStar(50, 386, 15, INK, 0.15),
      drawLeaf(50, 468, 1.1, 50),
      drawPaw(50, 548, 1.05, -16),
      drawPineTree(630, 142, 1.0),
      drawLeaf(630, 224, 1.1, -38),
      drawPaw(630, 306, 1.05, -24),
      drawStar(630, 388, 15, '#E8A838', 0.4),
      drawPineTree(630, 468, 1.0),
      drawLeaf(630, 548, 1.1, 32),
    ].join('');
    return `<g class="deco-border" data-theme="clever-fox">${base}${items}</g>`;
  }

  // Default: Power Dog (classic rounded double-frame + square corner stamps)
  const base = `
    <rect x="6" y="6" width="668" height="668" rx="34" fill="#FFFFFF" stroke="${INK}" stroke-width="7"/>
    <rect x="18" y="18" width="644" height="644" rx="24" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="14 9"/>
    ${drawInnerClearZone(22)}
  `;
  const items = [
    drawCornerBadge(50, 50, 'paw', INK, 'square'),
    drawCornerBadge(630, 50, 'star', '#E26348', 'square'),
    drawCornerBadge(630, 630, 'bolt', INK, 'square'),
    drawCornerBadge(50, 630, 'heart', INK, 'square'),
    drawBone(142, 50, 1.1, -12),
    drawPaw(222, 50, 1.05, 16),
    drawBolt(296, 50, 1.1, 10),
    drawStar(372, 50, 16, '#E8A838', 0.2),
    drawBone(452, 50, 1.1, 14),
    drawShield(538, 50, 1.05),
    drawBolt(140, 630, 1.1, -15),
    drawBone(222, 630, 1.1, 8),
    drawShield(304, 630, 1.05),
    drawPaw(384, 630, 1.05, 20),
    drawStar(464, 630, 16, '#E26348', 0.35),
    drawBone(544, 630, 1.1, -14),
    drawBone(50, 142, 1.1, 78),
    drawPaw(50, 224, 1.05, 24),
    drawBolt(50, 304, 1.1, -8),
    drawStar(50, 384, 16, INK, 0.15),
    drawShield(50, 466, 1.05),
    drawBone(50, 546, 1.1, -76),
    drawPaw(630, 142, 1.05, -25),
    drawShield(630, 224, 1.05),
    drawBone(630, 308, 1.1, 82),
    drawBolt(630, 388, 1.1, 14),
    drawStar(630, 468, 16, '#E8A838', 0.4),
    drawPaw(630, 548, 1.05, 18),
  ].join('');
  return `<g class="deco-border" data-theme="power-dog">${base}${items}</g>`;
}
