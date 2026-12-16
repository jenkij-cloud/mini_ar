import { BOARD_CONFIG } from '../data/characters.js';
import { getDecorativeBorderMarkup } from './borders.js';
import { getIllustrationInnerMarkup } from './illustrations.js';
import { generateQrInnerSvg, getPublicArUrl } from './qrGenerator.js';

const { SVG_W, SVG_H, BOARD_CX, BOARD_CY, TARGET_SIZE_PX, DRAW_SIZE_PX } = BOARD_CONFIG;

/**
 * Generates the standalone 680x680 tracking target SVG (illustrated outer frame + 456x456 line art).
 * MindAR compiles this image into .mind feature descriptors so there are zero black tracking squares.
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
 * - Clean classroom header + optional scannable web-link QR code + optional Student Name strip
 * - 680x680 illustrated stationery tracking frame + 456x456 central coloring illustration
 * - Color zone legend at bottom
 */
export function buildColoringSheetSvg(
  character,
  fillColorsMap = null,
  options = { includeStudentHeader: true, includeQrCode: true }
) {
  const includeStudentHeader = options?.includeStudentHeader !== false;
  const includeQrCode = options?.includeQrCode !== false;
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
        <rect x="44" y="166" width="${SVG_W - 88}" height="46" rx="12" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.8"/>
        <text x="64" y="195" font-family="Anuphan, sans-serif" font-size="14.5" font-weight="600" fill="#262320">
          ชื่อ-นามสกุล ...........................................................   ชั้น ...................   เลขที่ ...........
        </text>
      </g>
    `
    : '';

  let qrHeaderMarkup = '';
  if (includeQrCode) {
    const qrData = generateQrInnerSvg(getPublicArUrl(character.id));
    qrHeaderMarkup = `
      <g class="header-qr">
        <rect x="646" y="45" width="96" height="104" rx="12" fill="#FFFFFF" stroke="#D4CAB9" stroke-width="1.5"/>
        <svg x="657" y="50" width="74" height="74" viewBox="0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}">
          ${qrData.rectsMarkup}
        </svg>
        <text x="694" y="140" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="9.5" font-weight="600" fill="#262320">
          สแกนเปิดเว็บ AR
        </text>
      </g>
    `;
  }

  const borderMarkup = getDecorativeBorderMarkup(character.id);
  const innerArt = getIllustrationInnerMarkup(character.id, fillColorsMap);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="100%" height="100%" style="background:#FFFFFF">
    <!-- Outer Page Frame -->
    <rect x="0" y="0" width="${SVG_W}" height="${SVG_H}" fill="#FFFFFF"/>
    <rect x="20" y="20" width="${SVG_W - 40}" height="${SVG_H - 40}" rx="22" fill="none" stroke="#E6DFD3" stroke-width="2.5"/>

    <!-- Classroom Worksheet Header Banner -->
    <rect x="44" y="38" width="${SVG_W - 88}" height="118" rx="18" fill="#FAF7F2" stroke="#E6DFD3" stroke-width="2.2"/>
    <text x="66" y="75" font-family="Mali, Anuphan, sans-serif" font-size="25" font-weight="700" fill="#E26348">
      ColorAlive AR
    </text>
    <text x="246" y="75" font-family="Anuphan, sans-serif" font-size="19.5" font-weight="700" fill="#262320">
      ใบงานระบายสี 3 มิติ • ${character.nameTh} (${character.nameEn})
    </text>
    <text x="66" y="103" font-family="Anuphan, sans-serif" font-size="13.2" fill="#6A645B">
      1. ระบายสีภาพตรงกลาง   2. ส่องกล้องผ่านเว็บ   3. กดดูดสีและแตะเล่นท่า
    </text>
    <rect x="66" y="117" width="222" height="27" rx="13.5" fill="#ECF6F2" stroke="#3E8E72" stroke-width="1.2"/>
    <text x="177" y="135" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="12" font-weight="600" fill="#2C6E57">
      เว้นกรอบลวดลายรอบนอกไว้สแกนนะ
    </text>
    ${
      includeQrCode
        ? `<text x="302" y="135" font-family="Anuphan, sans-serif" font-size="11.5" fill="#6A645B">
            สแกน QR มุมขวาเพื่อเปิดกล้อง AR บนมือถือ
          </text>`
        : ''
    }
    ${qrHeaderMarkup}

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
  options = { includeStudentHeader: true, includeQrCode: true }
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
  options = { includeStudentHeader: true, includeQrCode: true }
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
