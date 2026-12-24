import { BOARD_CONFIG } from '../data/characters.js';
import { getDecorativeBorderMarkup } from './borders.js';
import { getIllustrationInnerMarkup } from './illustrations.js';
import { generateQrInnerSvg, getPublicArUrl } from './qrGenerator.js';

const { SVG_W, SVG_H, BOARD_CX, BOARD_CY, TARGET_SIZE_PX, DRAW_SIZE_PX } = BOARD_CONFIG;
const INK = '#1E1E24';

/**
 * Generates the standalone 744x744 monochrome tracking target SVG (outline border + 624x624 scene & character).
 * MindAR compiles this image into .mind feature descriptors so there are zero black square AR markers.
 */
export function buildTrackingTargetSvg(character, fillColorsMap = null) {
  const inset = (TARGET_SIZE_PX - DRAW_SIZE_PX) / 2; // 60 px
  const borderMarkup = getDecorativeBorderMarkup(character.id);
  const innerArt = getIllustrationInnerMarkup(character.id, fillColorsMap, {
    showInnerFrame: false,
    showBackdrop: true,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TARGET_SIZE_PX} ${TARGET_SIZE_PX}" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" style="background:#FFFFFF">
    <rect x="0" y="0" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" fill="#FFFFFF"/>
    ${borderMarkup}
    <rect x="${inset - 3}" y="${inset - 3}" width="${DRAW_SIZE_PX + 6}" height="${DRAW_SIZE_PX + 6}"
      rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
    <svg x="${inset}" y="${inset}" width="${DRAW_SIZE_PX}" height="${DRAW_SIZE_PX}" viewBox="0 0 456 456">
      ${innerArt}
    </svg>
  </svg>`;
}

/**
 * Generates the printable A4 coloring-book card SVG (800x1131) in crisp monochrome ink:
 * - Curved ribbon COLORALIVE AR header + bubble-outline Thai name + English subtitle + pill
 * - Camera viewfinder-bracketed QR code + phone scan pill (toggleable)
 * - Classic full-width person-icon student name line (toggleable)
 * - Giant 744x744 character-themed tracking border + 624x624 (~16.4 cm) full-scene coloring canvas
 * - Illustrated 3-step arrow footer + quiet caption
 */
export function buildColoringSheetSvg(
  character,
  fillColorsMap = null,
  options = { includeStudentHeader: true, includeQrCode: true }
) {
  const includeStudentHeader = options?.includeStudentHeader !== false;
  const includeQrCode = options?.includeQrCode !== false;
  const targetX = BOARD_CX - TARGET_SIZE_PX / 2; // 28
  const targetY = BOARD_CY - TARGET_SIZE_PX / 2; // 244
  const inset = (TARGET_SIZE_PX - DRAW_SIZE_PX) / 2; // 60

  const nameLen = (character.nameTh || '').length;
  const titleFontSz = nameLen <= 9 ? 43 : nameLen <= 12 ? 37 : 33;
  const step3Text =
    nameLen <= 9
      ? `3. ${character.nameTh}มีชีวิต! (Live 3D!)`
      : nameLen <= 12
        ? `3. ${character.nameTh}มีชีวิต! (3D!)`
        : `3. ${character.nameTh}มีชีวิต!`;
  const step3FontSz = nameLen <= 9 ? 12.2 : nameLen <= 12 ? 12.4 : 12.6;

  const ribbonHeaderMarkup = `
    <g class="title-ribbon">
      <!-- Graceful symmetrical V-notched ribbon tails -->
      <path d="M 36 53 L 84 44 L 82 77 L 42 86 L 54 68 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M 348 53 L 300 44 L 302 77 L 342 86 L 330 68 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Neat dark fold pleats under main banner -->
      <path d="M 82 77 L 68 68 L 84 65 Z" fill="${INK}"/>
      <path d="M 302 77 L 316 68 L 300 65 Z" fill="${INK}"/>
      <!-- Smooth concentric arched main ribbon banner -->
      <path d="M 64 38 Q 192 20 320 38 L 316 71 Q 192 54 68 71 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <!-- Arched brand wordmark following the ribbon curve -->
      <text font-family="Anuphan, sans-serif" font-size="18.2" font-weight="800" letter-spacing="0.8" fill="${INK}">
        <textPath href="#coloralive-ribbon-arc" startOffset="50%" text-anchor="middle">COLORALIVE AR</textPath>
      </text>
      <!-- Cute isometric 3D AR cube badge -->
      <g transform="translate(292,50) rotate(6)" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round">
        <polygon points="0,-11.5 10.5,-5.8 10.5,5.8 0,11.5 -10.5,5.8 -10.5,-5.8" fill="#FFFFFF"/>
        <polyline points="-10.5,-5.8 0,-0.4 10.5,-5.8" fill="none" stroke-width="1.15" opacity="0.45"/>
        <text x="0" y="3.8" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="8.2" font-weight="800" fill="${INK}" stroke="none">AR</text>
      </g>
      <!-- Twin delicate 4-point sparkles -->
      <path d="M 314 18 L 315.8 22.2 L 320 24 L 315.8 25.8 L 314 30 L 312.2 25.8 L 308 24 L 312.2 22.2 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>
      <path d="M 326 13 L 327.1 15.9 L 330 17 L 327.1 18.1 L 326 21 L 324.9 18.1 L 322 17 L 324.9 15.9 Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.0"/>
      <!-- Bubble-outline Thai title -->
      <text x="192" y="118" text-anchor="middle" font-family="Mali, Anuphan, sans-serif" font-size="${titleFontSz}" font-weight="800"
        fill="#FFFFFF" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round" paint-order="stroke fill">
        ${character.nameTh}
      </text>
      <!-- English subtitle -->
      <text x="192" y="148" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="20" font-weight="800" fill="${INK}">
        ${character.nameEn}
      </text>
      <!-- Subtitle outline pill -->
      <rect x="66" y="159" width="252" height="25" rx="12.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.9"/>
      <text x="192" y="175.5" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="11.2" font-weight="700" fill="${INK}">
        แผ่นระบายสี AR  •  AR Coloring Card
      </text>
    </g>
  `;

  let qrHeaderMarkup = '';
  if (includeQrCode) {
    const qrData = generateQrInnerSvg(getPublicArUrl(character.id));
    qrHeaderMarkup = `
      <g class="header-qr">
        <!-- Bold camera viewfinder brackets -->
        <g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 634 56 L 634 38 Q 634 28 644 28 L 662 28"/>
          <path d="M 734 28 L 752 28 Q 762 28 762 38 L 762 56"/>
          <path d="M 634 128 L 634 146 Q 634 156 644 156 L 662 156"/>
          <path d="M 734 156 L 752 156 Q 762 156 762 146 L 762 128"/>
        </g>
        <svg x="647" y="41" width="102" height="102" viewBox="0 0 ${qrData.viewBoxSize} ${qrData.viewBoxSize}">
          ${qrData.rectsMarkup}
        </svg>
        <rect x="634" y="164" width="128" height="26" rx="13" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
        <rect x="648" y="170" width="10" height="14" rx="2" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6"/>
        <circle cx="653" cy="181" r="1" fill="${INK}"/>
        <text x="706" y="181.5" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="11.5" font-weight="700" fill="${INK}">
          สแกนเล่น AR
        </text>
      </g>
    `;
  }

  const studentStripMarkup = includeStudentHeader
    ? `
      <g class="student-header">
        <!-- Crisp outline person icon -->
        <g transform="translate(32, 206)" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round">
          <circle cx="10" cy="6.5" r="5"/>
          <path d="M 1.5 22 C 1.5 15.5, 18.5 15.5, 18.5 22"/>
        </g>
        <text x="60" y="225" font-family="Anuphan, sans-serif" font-size="14.5" font-weight="700" fill="${INK}">
          ชื่อ ...........................................................................   ชั้น ..................   เลขที่ ...............
        </text>
      </g>
    `
    : '';

  const borderMarkup = getDecorativeBorderMarkup(character.id);
  const innerArt = getIllustrationInnerMarkup(character.id, fillColorsMap, {
    showInnerFrame: false,
    showBackdrop: true,
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SVG_W} ${SVG_H}" width="100%" height="100%" style="background:#FFFFFF">
    <defs>
      <path id="coloralive-ribbon-arc" d="M 74 59 Q 178 43 282 59"/>
    </defs>
    <rect x="0" y="0" width="${SVG_W}" height="${SVG_H}" fill="#FFFFFF"/>

    <!-- Playful Ribbon Title Header & Viewfinder QR -->
    ${ribbonHeaderMarkup}
    ${qrHeaderMarkup}

    <!-- Optional Person-Icon Student Line -->
    ${studentStripMarkup}

    <!-- Giant Monochrome Illustrated Tracking Frame + Full-Scene Coloring Canvas (744x744, inner 624x624) -->
    <svg x="${targetX}" y="${targetY}" width="${TARGET_SIZE_PX}" height="${TARGET_SIZE_PX}" viewBox="0 0 ${TARGET_SIZE_PX} ${TARGET_SIZE_PX}">
      ${borderMarkup}
      <rect x="${inset - 3}" y="${inset - 3}" width="${DRAW_SIZE_PX + 6}" height="${DRAW_SIZE_PX + 6}"
        rx="18" fill="#FFFFFF" stroke="${INK}" stroke-width="2.6"/>
      <svg x="${inset}" y="${inset}" width="${DRAW_SIZE_PX}" height="${DRAW_SIZE_PX}" viewBox="0 0 456 456">
        ${innerArt}
      </svg>
    </svg>

    <!-- 3-Step Illustrated Arrow Footer -->
    <g class="steps-footer">
      <!-- Step 1 -->
      <rect x="28" y="1008" width="214" height="42" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <text x="115" y="1034" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="13.5" font-weight="700" fill="${INK}">
        1. ระบายสี (Color)
      </text>
      <g transform="translate(206,1029)" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M -12 0 C -12 -9, 10 -12, 12 0 C 13 6, 8 10, 3 9 C 0 8.5, -1 11, -5 10 C -9.5 9, -12 5, -12 0 Z"/>
        <circle cx="-6" cy="-2" r="1.5"/><circle cx="-1" cy="-5" r="1.5"/><circle cx="5" cy="-3" r="1.5"/>
        <line x1="6" y1="9" x2="18" y2="-6" stroke-width="2"/>
      </g>

      <!-- Arrow 1 -->
      <g fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="250" y1="1029" x2="266" y2="1029"/>
        <polyline points="260,1023 266,1029 260,1035"/>
      </g>

      <!-- Step 2 -->
      <rect x="274" y="1008" width="214" height="42" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <text x="364" y="1034" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="13.5" font-weight="700" fill="${INK}">
        2. สแกน AR (Scan)
      </text>
      <g transform="translate(456,1029)" fill="#FFFFFF" stroke="${INK}" stroke-width="1.6" stroke-linecap="round">
        <rect x="-7" y="-11" width="14" height="22" rx="2.5"/>
        <line x1="-2.5" y1="7.5" x2="2.5" y2="7.5"/>
        <path d="M 10 -5 Q 13 0 10 5" fill="none"/><path d="M 13.5 -8 Q 18 0 13.5 8" fill="none"/>
      </g>

      <!-- Arrow 2 -->
      <g fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="496" y1="1029" x2="512" y2="1029"/>
        <polyline points="506,1023 512,1029 506,1035"/>
      </g>

      <!-- Step 3 -->
      <rect x="520" y="1008" width="252" height="42" rx="12" fill="#FFFFFF" stroke="${INK}" stroke-width="2"/>
      <text x="630" y="1034" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="${step3FontSz}" font-weight="700" fill="${INK}">
        ${step3Text}
      </text>
      <g transform="translate(744,1029)" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">
        <path d="M -6 -9 L -4 -2 L 3 0 L -4 2 L -6 9 L -8 2 L -15 0 L -8 -2 Z"/>
        <path d="M 8 -10 L 9.5 -5.5 L 14 -4 L 9.5 -2.5 L 8 2 L 6.5 -2.5 L 2 -4 L 6.5 -5.5 Z"/>
      </g>
    </g>

    <text x="${SVG_W / 2}" y="1086" text-anchor="middle" font-family="Anuphan, sans-serif" font-size="11.6" font-weight="500" fill="#3A3835">
      ColorAlive AR  •  แผ่นระบายสีสำหรับกิจกรรม AR  •  เว้นกรอบลวดลายรอบนอกไว้สำหรับสแกนนะ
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
