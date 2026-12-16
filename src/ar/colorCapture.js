import * as THREE from 'three';
import { BOARD_CONFIG } from '../data/characters.js';
import { warpQuadToCanvas } from './homography.js';

const { INNER_HALF_NORM, WHITE_REF_NORM } = BOARD_CONFIG;

let sharedCaptureCanvas = null;

function getCaptureCanvas(sourceMedia, maxWidth = 640) {
  const srcW = sourceMedia.videoWidth || sourceMedia.naturalWidth || sourceMedia.width;
  const srcH = sourceMedia.videoHeight || sourceMedia.naturalHeight || sourceMedia.height;
  if (!srcW || !srcH) return null;

  const scale = Math.min(1, maxWidth / srcW);
  const w = Math.max(160, Math.round(srcW * scale));
  const h = Math.max(120, Math.round(srcH * scale));

  if (!sharedCaptureCanvas && typeof document !== 'undefined') {
    sharedCaptureCanvas = document.createElement('canvas');
  }
  sharedCaptureCanvas.width = w;
  sharedCaptureCanvas.height = h;
  const ctx = sharedCaptureCanvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(sourceMedia, 0, 0, w, h);
  return sharedCaptureCanvas;
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToSaturation(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === 0) return 0;
  return (max - min) / max;
}

function rgbToLuminance(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Projects a normalized target-local point (in [-0.5, +0.5]) into 2D pixel coords on procCanvas.
 */
function projectTargetPoint(localX, localY, boardMatrix, camera, width, height) {
  const p = new THREE.Vector3(localX, localY, 0).applyMatrix4(boardMatrix);
  p.project(camera);
  return {
    x: (p.x * 0.5 + 0.5) * width,
    y: (-p.y * 0.5 + 0.5) * height,
  };
}

/**
 * Samples white-margin reference pixels from the clean paper gap between the inner coloring box
 * and the outer decorative border to normalize warm/cool classroom lighting.
 */
function estimatePaperWhiteReference(procCanvas, boardMatrix, camera) {
  const w = procCanvas.width;
  const h = procCanvas.height;
  const ctx = procCanvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, w, h).data;

  const refPts = [
    [0, WHITE_REF_NORM],
    [WHITE_REF_NORM, 0],
    [0, -WHITE_REF_NORM],
    [-WHITE_REF_NORM, 0],
  ];

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;

  for (const [bx, by] of refPts) {
    const pt = projectTargetPoint(bx, by, boardMatrix, camera, w, h);
    const cx = Math.round(pt.x);
    const cy = Math.round(pt.y);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const idx = (py * w + px) * 4;
        const r = img[idx];
        const g = img[idx + 1];
        const b = img[idx + 2];
        if (rgbToLuminance(r, g, b) > 130) {
          rSum += r;
          gSum += g;
          bSum += b;
          count++;
        }
      }
    }
  }

  if (count < 8) return { r: 255, g: 255, b: 255 };
  return {
    r: Math.max(140, rSum / count),
    g: Math.max(140, gSum / count),
    b: Math.max(140, bSum / count),
  };
}

/**
 * Computes a robust trimmed-median RGB color for each colorZone from a flat 256x256 drawing canvas.
 * Shared by both live WebAR camera capture and the 3D Sandbox virtual coloring pad.
 */
export function extractZoneColorsFromFlatCanvas(
  flatCanvas,
  character,
  whiteRef = { r: 255, g: 255, b: 255 }
) {
  const w = flatCanvas.width;
  const h = flatCanvas.height;
  const ctx = flatCanvas.getContext('2d', { willReadFrequently: true });
  const data = ctx.getImageData(0, 0, w, h).data;

  const gainR = 250 / Math.max(120, whiteRef.r);
  const gainG = 250 / Math.max(120, whiteRef.g);
  const gainB = 250 / Math.max(120, whiteRef.b);

  const colors = {};
  const zoneDetails = {};
  let coloredCount = 0;

  for (const zone of character.colorZones) {
    const samplesR = [];
    const samplesG = [];
    const samplesB = [];
    let nonLinePixels = 0;

    for (const s of zone.samples) {
      const cx = s.u * w;
      const cy = s.v * h;
      const rad = Math.max(3, s.r * w);
      const radSq = rad * rad;

      const xMin = Math.max(0, Math.floor(cx - rad));
      const xMax = Math.min(w - 1, Math.ceil(cx + rad));
      const yMin = Math.max(0, Math.floor(cy - rad));
      const yMax = Math.min(h - 1, Math.ceil(cy + rad));

      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy > radSq) continue;

          const idx = (y * w + x) * 4;
          const r = Math.min(255, data[idx] * gainR);
          const g = Math.min(255, data[idx + 1] * gainG);
          const b = Math.min(255, data[idx + 2] * gainB);

          const lum = rgbToLuminance(r, g, b);
          if (lum < 55) continue;

          nonLinePixels++;
          const sat = rgbToSaturation(r, g, b);
          if (sat > 0.16 || lum < 222) {
            samplesR.push(r);
            samplesG.push(g);
            samplesB.push(b);
          }
        }
      }
    }

    const ratio = nonLinePixels > 0 ? samplesR.length / nonLinePixels : 0;
    if (samplesR.length >= 6 && ratio >= 0.12) {
      samplesR.sort((a, b) => a - b);
      samplesG.sort((a, b) => a - b);
      samplesB.sort((a, b) => a - b);

      const start = Math.floor(samplesR.length * 0.25);
      const end = Math.max(start + 1, Math.ceil(samplesR.length * 0.75));
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      for (let i = start; i < end; i++) {
        rSum += samplesR[i];
        gSum += samplesG[i];
        bSum += samplesB[i];
      }
      const n = end - start;
      let r = rSum / n;
      let g = gSum / n;
      let b = bSum / n;

      const mean = (r + g + b) / 3;
      r = Math.max(0, Math.min(255, mean + (r - mean) * 1.15));
      g = Math.max(0, Math.min(255, mean + (g - mean) * 1.15));
      b = Math.max(0, Math.min(255, mean + (b - mean) * 1.15));

      const hex = rgbToHex(r, g, b);
      colors[zone.part] = hex;
      zoneDetails[zone.part] = { hex, isColored: true, coverage: ratio };
      coloredCount++;
    } else {
      colors[zone.part] = zone.defaultHex;
      zoneDetails[zone.part] = { hex: zone.defaultHex, isColored: false, coverage: ratio };
    }
  }

  return {
    colors,
    zoneDetails,
    coloredCount,
    totalZones: character.colorZones.length,
  };
}

/**
 * Projects the inner coloring zone from the tracked MindAR target onto the camera frame,
 * perspective-warps it to a crisp 256x256 square, and extracts zone colors.
 */
export function extractColorsFromBoard({ sourceMedia, boardMatrix, camera, character }) {
  const procCanvas = getCaptureCanvas(sourceMedia);
  if (!procCanvas) {
    throw new Error('Camera/photo frame not ready');
  }
  const w = procCanvas.width;
  const h = procCanvas.height;

  const innerQuad = [
    projectTargetPoint(-INNER_HALF_NORM, INNER_HALF_NORM, boardMatrix, camera, w, h),
    projectTargetPoint(INNER_HALF_NORM, INNER_HALF_NORM, boardMatrix, camera, w, h),
    projectTargetPoint(INNER_HALF_NORM, -INNER_HALF_NORM, boardMatrix, camera, w, h),
    projectTargetPoint(-INNER_HALF_NORM, -INNER_HALF_NORM, boardMatrix, camera, w, h),
  ];

  const whiteRef = estimatePaperWhiteReference(procCanvas, boardMatrix, camera);
  const warpedCanvas = warpQuadToCanvas(procCanvas, innerQuad, 256);
  const extracted = extractZoneColorsFromFlatCanvas(warpedCanvas, character, whiteRef);

  return {
    ...extracted,
    warpedCanvas,
    whiteRef,
  };
}
