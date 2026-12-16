import { BOARD_CONFIG } from '../data/characters.js';
import { getDecorativeBorderMarkup } from './borders.js';
import { getIllustrationInnerMarkup } from './illustrations.js';

const { SVG_W, SVG_H, BOARD_CX, BOARD_CY, TARGET_SIZE_PX, DRAW_SIZE_PX } = BOARD_CONFIG;

/**
 * Generates the standalone 680x680 tracking target SVG (illustrated outer frame + 456x456 line art).
 * MindAR compiles this image into .mind feature descriptors so there are zero black QR/ArUco squares.
 */
export function buildTrackingTargetSvg(character, fillColorsMap = null) {
  const inset = (TARGET_SIZE_PX - DRAW_SIZE_PX) / 2; // 112 px
  const borderMarkup = getDecorativeBorderMarkup(character.id);
  const innerArt = getIllustrationInnerMarkup(character.id, fillColorsMap);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TARGET_SIZE_PX} ${TARGET_SIZE_PX}" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" style="background:#FFFFFF">
    <rect x="0" y="0" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" fill="#FFFFFF"/>
    ${borderMarkup}
    <rect x="${inset - 4}" y="${inset - 4}" width="${DRAW_SIZE_PX + 8}" height="${DRAW_SIZE_PX + 8}"
      rx="16" fill="#FFFFFF" stroke="#262320" stroke-width="3.5"/>
    <svg x="${inset}" y="${inset}" width="${DRAW_SIZE_PX}" height="${DRAW_SIZE_PX}" viewBox="0 0 456 456">
      <rect x="0" y="0" width="456" height="456" fill="#FFFFFF"/>
      ${innerArt}
    </svg>
  </svg>`;
}

/**
 * Generates the complete A4 printable SVG (800x1131) containing:
 * - Clean classroom header + optional Student Name/Class/Number strip
 * - 680x680 illustrated stationery tracking frame + 456x456 central coloring illustration
 * - Color zone legend at bottom
 */
export function buildColoringSheetSvg(
  character,
  fillColorsMap = null,
  options = { includeStudentHeader: true }
) {
  const includeStudentHeader = options?.includeStudentHeader !== false;
  const targetX = BOARD_CX - TARGET_SIZE_PX / 2; // 60
  const targetY = BOARD_CY - TARGET_SIZE_PX / 2; // 280
  const inset = (TARGET_SIZE_PX - DRAW_SIZE_PX) / 2; // 112

  // Bottom color legend chips
  const legendCount = character.colorZones.length;
  const chipW = 162;
  const gap = 14;
  const totalLegendW = legendCount * chipW + (legendCount - 1) * gap;
  const startX = (SVG_W - totalLegendW) / 2;
  let legendMarkup = '';

  character.colorZones.forEach((zone, idx) => {
    const x = startX + idx * (chipW + gap);
    const y = 994;
    const fillHex = fillColorsMap && fillColorsMap[zone.part] ? fillColorsMap[zone.part] : '#FFFFFF';
    legendMarkup += `
      <g>
        <rect x="${x}" y="${y}" width="${chipW}" height="46" rx="12" fill="#FAF7F2" stroke="#CBD5E1" stroke-width="1.8"/>
        <circle cx="${x + 23}" cy="${y + 23}" r="11" fill="${fillHex}" stroke="#262320" stroke-width="2"/>
        <text x="${x + 42}" y="${y + 28}" font-family="Anuphan, sans-serif" font-size="12.5" font-weight="600" fill="#262320">
          ${zone.labelTh}
        </text>
      </g>
    `;
  });

  const studentStripMarkup = includeStudentHeader
    ? `
      <g class="student-header">
        <rect x="44" y="164" width="${SVG_W - 88}" height="48" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.8"/>
        <text x="64" y="194" font-family="Anuphan, sans-serif" font-size="14.5" font-weight="600" fill="#262320">
          ชื่อ-นามสกุล ...........................................................   ชั้น ...................   เลขที่ ...........
        </text>
      </g>
    `
    : '';

  const borderMarkup = getDecorativeBorderMarkup(character.id);
  const innerArt = getIllustrationInnerMarkup(character.id, fillColorsMap);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="100%" height="100%" style="background:#FFFFFF">
    <!-- Outer Page Frame -->
    <rect x="0" y="0" width="${SVG_W}" height="${SVG_H}" fill="#FFFFFF"/>
    <rect x="20" y="20" width="${SVG_W - 40}" height="${SVG_H - 40}" rx="22" fill="none" stroke="#E6DFD3" stroke-width="2.5"/>

    <!-- Classroom Worksheet Header Banner -->
    <rect x="44" y="38" width="${SVG_W - 88}" height="114" rx="18" fill="#FAF7F2" stroke="#E6DFD3" stroke-width="2.2"/>
    <text x="68" y="82" font-family="Mali, Anuphan, sans-serif" font-size="27" font-weight="700" fill="#E26348">
      ColorAlive AR
    </text>
    <text x="260" y="82" font-family="Anuphan, sans-serif" font-size="21" font-weight="700" fill="#262320">
      ใบงานระบายสี 3 มิติ • ${character.nameTh} (${character.nameEn})
    </text>
    <text x="68" y="114" font-family="Anuphan, sans-serif" font-size="13.8" fill="#6A645B">
      1. ระบายสีรูปตรงกลางให้สวยงาม  2. เปิดเว็บส่องกล้องให้เห็นกรอบลวดลายรอบใบงาน  3. กดดูดสีได้เลย!
    </text>
    <rect x="530" y="100" width="206" height="30" rx="15" fill="#ECF6F2" stroke="#3E8E72" stroke-width="1.2"/>
    <text x="633" y="120" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="12.5" font-weight="600" fill="#2C6E57">
      เว้นกรอบลวดลายรอบนอกไว้สแกนนะ
    </text>

    <!-- Optional Student Name / Class / Number Bar -->
    ${studentStripMarkup}

    <!-- Illustrated Tracking Frame + Central Coloring Zone (680x680) -->
    <svg x="${targetX}" y="${targetY}" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" viewBox="0 0 ${TARGET_SIZE_PX} ${TARGET_SIZE_PX}">
      ${borderMarkup}
      <rect x="${inset - 4}" y="${inset - 4}" width="${DRAW_SIZE_PX + 8}" height="${DRAW_SIZE_PX + 8}"
        rx="16" fill="#FFFFFF" stroke="#262320" stroke-width="3.5"/>
      <svg x="${inset}" y="${inset}" width="${DRAW_SIZE_PX}" height="${DRAW_SIZE_PX}" viewBox="0 0 456 456">
        <rect x="0" y="0" width="456" height="456" fill="#FFFFFF"/>
        ${innerArt}
      </svg>
    </svg>

    <!-- Bottom Legend & Tips -->
    <text x="${SVG_W / 2}" y="980" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="14" font-weight="600" fill="#262320">
      ส่วนที่เปลี่ยนสีเป็น 3 มิติ (${character.nameTh})
    </text>
    ${legendMarkup}

    <text x="${SVG_W / 2}" y="1078" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="12.5" fill="#6A645B">
      วางใบงานบนโต๊ะที่มีแสงสว่างสม่ำเสมอ แล้วส่องกล้องให้เห็นกรอบลวดลายรอบรูปครบทั้ง 4 ด้าน
    </text>
  </svg>`;
}

export async function downloadSheetPng(
  character,
  fillColorsMap = null,
  options = { includeStudentHeader: true }
) {
  const svgStr = buildColoringSheetSvg(character, fillColorsMap, options);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 1654;
    canvas.height = 2339;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const pngBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(pngBlob);
    a.download = `ColorAlive-${character.id}-A4.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function downloadSheetSvg(
  character,
  fillColorsMap = null,
  options = { includeStudentHeader: true }
) {
  const svgStr = buildColoringSheetSvg(character, fillColorsMap, options);
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ColorAlive-${character.id}-A4.svg`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function printSheet() {
  window.print();
}
