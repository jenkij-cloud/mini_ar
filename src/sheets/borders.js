/**
 * High-contrast, asymmetric illustrated stationery frames (680x680) for MindAR Image Tracking.
 * Motifs sit strictly in the outer frame band (0..92 and 588..680) so the central 456x456
 * coloring region (112..568) stays clean and uncolored by markers.
 */

const INK = '#262320';

function drawStar(cx, cy, r, fill = INK, rot = 0) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / 5 - Math.PI / 2 + rot;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
}

function drawPaw(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <ellipse cx="0" cy="6" rx="11" ry="9" fill="${INK}"/>
      <circle cx="-11" cy="-7" r="4.5" fill="${INK}"/>
      <circle cx="-3.8" cy="-12" r="4.5" fill="${INK}"/>
      <circle cx="4.2" cy="-12" r="4.5" fill="${INK}"/>
      <circle cx="11.5" cy="-7" r="4.5" fill="${INK}"/>
    </g>
  `;
}

function drawBone(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <rect x="-15" y="-4.5" width="30" height="9" fill="#FAF7F2" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="-16" cy="-5" r="5.5" fill="#FAF7F2" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="-16" cy="5" r="5.5" fill="#FAF7F2" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="16" cy="-5" r="5.5" fill="#FAF7F2" stroke="${INK}" stroke-width="2.8"/>
      <circle cx="16" cy="5" r="5.5" fill="#FAF7F2" stroke="${INK}" stroke-width="2.8"/>
      <rect x="-15" y="-3.2" width="30" height="6.4" fill="#FAF7F2"/>
    </g>
  `;
}

function drawBolt(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <polygon points="3,-18 -11,2 -1,2 -5,18 11,-3 1,-3" fill="#E8A838" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
  `;
}

function drawShield(cx, cy, s = 1) {
  return `
    <g transform="translate(${cx},${cy}) scale(${s})">
      <path d="M 0 -18 L 16 -12 L 14 4 C 12 13, 0 19, 0 19 C 0 19, -12 13, -14 4 L -16 -12 Z" fill="#E26348" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="0,-8 3,-2 9,-1 4,3 6,9 0,6 -6,9 -4,3 -9,-1 -3,-2" fill="#FFFFFF"/>
    </g>
  `;
}

function drawLeaf(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -18 C 14 -10, 14 8, 0 18 C -14 8, -14 -10, 0 -18 Z" fill="#3E8E72" stroke="${INK}" stroke-width="2.5"/>
      <line x1="0" y1="-13" x2="0" y2="17" stroke="${INK}" stroke-width="2"/>
      <line x1="0" y1="-3" x2="6" y2="-7" stroke="${INK}" stroke-width="1.8"/>
      <line x1="0" y1="4" x2="-6" y2="0" stroke="${INK}" stroke-width="1.8"/>
    </g>
  `;
}

function drawDinoEgg(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -18 C 11 -18, 15 -2, 14 8 C 13 16, 7 19, 0 19 C -7 19, -13 16, -14 8 C -15 -2, -11 -18, 0 -18 Z" fill="#FEF7E6" stroke="${INK}" stroke-width="2.6"/>
      <polyline points="-13,1 -6,-4 0,2 7,-4 13,1" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="-5" cy="10" r="2.5" fill="${INK}"/>
      <circle cx="6" cy="11" r="2" fill="${INK}"/>
    </g>
  `;
}

function drawDinoTrack(cx, cy, s = 1, rotDeg = 0) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -16 L 4 -3 L 14 -11 L 8 3 C 10 11, 5 16, 0 16 C -5 16, -10 11, -8 3 L -14 -11 L -4 -3 Z" fill="${INK}"/>
    </g>
  `;
}

function drawPlanet(cx, cy, s = 1, rotDeg = -18) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <circle cx="0" cy="0" r="12" fill="#E8A838" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="0" cy="0" rx="22" ry="6" fill="none" stroke="${INK}" stroke-width="2.8"/>
    </g>
  `;
}

function drawMoon(cx, cy, s = 1, rotDeg = 15) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 5 -16 A 16 16 0 1 0 15 10 A 12 12 0 1 1 5 -16 Z" fill="#FEF7E6" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    </g>
  `;
}

function drawRocket(cx, cy, s = 1, rotDeg = 25) {
  return `
    <g transform="translate(${cx},${cy}) rotate(${rotDeg}) scale(${s})">
      <path d="M 0 -20 C 9 -10, 9 6, 6 14 L -6 14 C -9 6, -9 -10, 0 -20 Z" fill="#E26348" stroke="${INK}" stroke-width="2.4"/>
      <polygon points="-6,6 -13,15 -5,14" fill="${INK}"/>
      <polygon points="6,6 13,15 5,14" fill="${INK}"/>
      <circle cx="0" cy="-3" r="4" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
    </g>
  `;
}

function drawSharedFrameBase() {
  return `
    <rect x="6" y="6" width="668" height="668" rx="34" fill="#FFFFFF" stroke="${INK}" stroke-width="4.5"/>
    <rect x="16" y="16" width="648" height="648" rx="26" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="10 7"/>
    <!-- Inner clear boundary around the 456x456 coloring box (112..568) -->
    <rect x="96" y="96" width="488" height="488" rx="22" fill="#FFFFFF" stroke="#D4CAB9" stroke-width="2"/>
  `;
}

export function getDecorativeBorderMarkup(characterId) {
  const base = drawSharedFrameBase();

  if (characterId === 'mini-dino') {
    const items = [
      // Top band (y = 48)
      drawDinoTrack(58, 52, 1.15, -20),
      drawLeaf(132, 48, 1.05, 32),
      drawDinoEgg(212, 50, 1.05, -8),
      drawStar(288, 46, 13, '#E8A838', 0.2),
      drawDinoTrack(368, 50, 1.05, 18),
      drawLeaf(446, 48, 1.1, -35),
      drawDinoEgg(530, 50, 1.0, 12),
      drawDinoTrack(620, 52, 1.2, 24),
      // Bottom band (y = 632)
      drawDinoEgg(58, 628, 1.1, 14),
      drawLeaf(142, 632, 1.1, -24),
      drawDinoTrack(224, 630, 1.0, -12),
      drawDinoEgg(306, 632, 1.05, 6),
      drawLeaf(388, 630, 1.05, 42),
      drawStar(464, 632, 14, '#3E8E72', 0.4),
      drawDinoTrack(542, 630, 1.1, 15),
      drawLeaf(622, 628, 1.15, -28),
      // Left band (x = 48)
      drawLeaf(48, 136, 1.05, -55),
      drawDinoEgg(50, 218, 1.0, -10),
      drawDinoTrack(48, 302, 1.1, 80),
      drawStar(48, 382, 13, '#E26348', 0.1),
      drawLeaf(50, 462, 1.05, 55),
      drawDinoTrack(48, 544, 1.05, 105),
      // Right band (x = 632)
      drawDinoEgg(630, 140, 1.05, 10),
      drawDinoTrack(632, 224, 1.1, -78),
      drawLeaf(630, 308, 1.05, -40),
      drawDinoEgg(632, 392, 1.0, -14),
      drawStar(632, 470, 13, '#E8A838', 0.5),
      drawLeaf(630, 548, 1.05, 35),
    ].join('');

    return `<g class="deco-border" data-theme="mini-dino">${base}${items}</g>`;
  }

  if (characterId === 'astro-cat') {
    const items = [
      // Top band
      drawPlanet(58, 52, 1.05, -22),
      drawStar(132, 46, 12, '#E8A838', 0.1),
      drawRocket(204, 50, 1.0, 45),
      drawMoon(286, 50, 1.0, -15),
      drawStar(362, 48, 15, INK, 0.3),
      drawPlanet(444, 50, 0.95, 16),
      drawRocket(530, 50, 1.0, -30),
      drawMoon(622, 52, 1.05, 22),
      // Bottom band
      drawRocket(60, 628, 1.05, 30),
      drawMoon(144, 632, 0.95, 18),
      drawPlanet(228, 632, 1.0, -14),
      drawStar(308, 630, 14, '#E26348', 0.2),
      drawRocket(386, 632, 1.0, 65),
      drawMoon(468, 630, 1.0, -25),
      drawStar(544, 632, 12, INK, 0.4),
      drawPlanet(620, 628, 1.1, 20),
      // Left band
      drawMoon(48, 136, 0.95, 25),
      drawRocket(50, 220, 1.0, 10),
      drawStar(48, 302, 14, '#E8A838', 0.25),
      drawPlanet(50, 384, 0.95, -35),
      drawMoon(48, 468, 1.0, -12),
      drawStar(50, 546, 13, INK, 0.15),
      // Right band
      drawStar(632, 138, 14, '#E26348', 0.1),
      drawPlanet(630, 222, 1.0, 28),
      drawMoon(632, 306, 0.95, -20),
      drawRocket(630, 390, 1.0, -15),
      drawStar(632, 470, 13, '#E8A838', 0.35),
      drawRocket(630, 548, 0.95, 20),
    ].join('');

    return `<g class="deco-border" data-theme="astro-cat">${base}${items}</g>`;
  }

  // Default: Power Dog (stars, bones, paws, shields, lightning bolts)
  const items = [
    // Top band
    drawShield(56, 52, 1.1),
    drawBone(136, 48, 1.0, -12),
    drawPaw(218, 50, 0.95, 16),
    drawBolt(292, 48, 1.0, 10),
    drawStar(366, 48, 14, '#E8A838', 0.2),
    drawBone(446, 50, 1.05, 14),
    drawPaw(532, 48, 0.95, -18),
    drawShield(622, 52, 1.1),
    // Bottom band
    drawPaw(58, 628, 1.05, -22),
    drawBolt(138, 630, 1.0, -15),
    drawBone(222, 632, 1.05, 8),
    drawShield(304, 630, 1.0),
    drawPaw(384, 630, 0.95, 20),
    drawStar(464, 630, 14, '#E26348', 0.35),
    drawBone(544, 632, 1.0, -14),
    drawBolt(622, 628, 1.05, 12),
    // Left band
    drawBone(48, 138, 1.0, 78),
    drawPaw(50, 222, 0.95, 24),
    drawBolt(48, 302, 1.05, -8),
    drawStar(48, 382, 13, INK, 0.15),
    drawShield(50, 464, 0.98),
    drawBone(48, 546, 1.0, -76),
    // Right band
    drawPaw(630, 140, 1.0, -25),
    drawShield(632, 222, 1.0),
    drawBone(630, 306, 1.0, 82),
    drawBolt(632, 388, 1.05, 14),
    drawStar(632, 468, 14, '#E8A838', 0.4),
    drawPaw(630, 548, 0.95, 18),
  ].join('');

  return `<g class="deco-border" data-theme="power-dog">${base}${items}</g>`;
}
