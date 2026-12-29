import * as THREE from 'three';
import { BOARD_CONFIG } from '../data/characters.js';
import { STORYBOOK_CARD_ART } from '../sheets/cardArtData.js';
import { getFullSceneLineartUri } from '../sheets/fullSceneArt.js';
import { warpQuadToCanvas } from './homography.js';

const { INNER_HALF_NORM } = BOARD_CONFIG;

const MASK_SIZE = 256;
const TARGET_WHITE_SRGB = 248;
const EDGE_REF_NORM = 0.457;
const EDGE_REF_OFFSETS = [-0.262, 0, 0.262];

const SRGB_TO_LINEAR = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  SRGB_TO_LINEAR[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}
const TARGET_WHITE_LIN = SRGB_TO_LINEAR[TARGET_WHITE_SRGB];

function linearToSrgb255(lin) {
  const c = Math.max(0, Math.min(1, lin));
  const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
  return Math.max(0, Math.min(255, s * 255));
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

let sharedCaptureCanvas = null;

function getCaptureCanvas(sourceMedia, maxWidth = 960) {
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
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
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

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 1e-6) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

function hsvToRgb(h, s, v) {
  const hh = ((h % 360) + 360) % 360;
  const c = v * s;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = v - c;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (hh < 60) [r1, g1, b1] = [c, x, 0];
  else if (hh < 120) [r1, g1, b1] = [x, c, 0];
  else if (hh < 180) [r1, g1, b1] = [0, c, x];
  else if (hh < 240) [r1, g1, b1] = [0, x, c];
  else if (hh < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: (r1 + m) * 255,
    g: (g1 + m) * 255,
    b: (b1 + m) * 255,
  };
}

function circularHueDiffDeg(a, b) {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
}

function dilateBinaryMask(mask, size, radius) {
  if (radius <= 0) return mask;
  const out = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    const yMin = Math.max(0, y - radius);
    const yMax = Math.min(size - 1, y + radius);
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      if (mask[idx]) {
        out[idx] = 1;
        continue;
      }
      const xMin = Math.max(0, x - radius);
      const xMax = Math.min(size - 1, x + radius);
      let hit = 0;
      for (let ny = yMin; ny <= yMax && !hit; ny++) {
        const row = ny * size;
        for (let nx = xMin; nx <= xMax; nx++) {
          if (mask[row + nx]) {
            hit = 1;
            break;
          }
        }
      }
      out[idx] = hit;
    }
  }
  return out;
}

function erodeBinaryMask(mask, size, radius) {
  if (radius <= 0) return mask;
  const out = new Uint8Array(size * size);
  for (let y = radius; y < size - radius; y++) {
    for (let x = radius; x < size - radius; x++) {
      let ok = 1;
      for (let dy = -radius; dy <= radius && ok; dy++) {
        const row = (y + dy) * size;
        for (let dx = -radius; dx <= radius; dx++) {
          if (!mask[row + x + dx]) {
            ok = 0;
            break;
          }
        }
      }
      out[y * size + x] = ok;
    }
  }
  return out;
}

// Per-character lineart ink mask (dilated by 2 px) and rasterized zone masks
const lineartInkCache = new Map(); // id -> Uint8Array | 'loading' | 'none'
const zoneMaskCache = new Map(); // id -> { hasFullLineart: boolean, masks: Record<string, Int32Array> }

function rasterizePathsToMask(paths, size = MASK_SIZE) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.scale(size / 456, size / 456);
  ctx.fillStyle = '#000000';
  for (const d of paths) {
    const p = new Path2D(d);
    ctx.fill(p, 'evenodd');
  }
  const img = ctx.getImageData(0, 0, size, size).data;
  const mask = new Uint8Array(size * size);
  for (let i = 0; i < size * size; i++) {
    if (img[i * 4 + 3] > 128) mask[i] = 1;
  }
  return mask;
}

/**
 * Asynchronously decodes a character's full-scene lineart PNG so black outlines
 * and camera-blur halos are excluded cleanly during color sampling.
 */
export function preloadCharacterLineartMask(characterId) {
  if (typeof document === 'undefined' || typeof Image === 'undefined') return;
  if (lineartInkCache.has(characterId)) return;
  const uri = getFullSceneLineartUri(characterId);
  if (!uri) {
    lineartInkCache.set(characterId, 'none');
    return;
  }
  lineartInkCache.set(characterId, 'loading');
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement('canvas');
      c.width = MASK_SIZE;
      c.height = MASK_SIZE;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, MASK_SIZE, MASK_SIZE);
      const data = ctx.getImageData(0, 0, MASK_SIZE, MASK_SIZE).data;
      const rawInk = new Uint8Array(MASK_SIZE * MASK_SIZE);
      for (let i = 0; i < MASK_SIZE * MASK_SIZE; i++) {
        if (data[i * 4 + 3] > 80) rawInk[i] = 1;
      }
      lineartInkCache.set(characterId, rawInk);
      zoneMaskCache.delete(characterId); // force rebuild with full lineart excluded
    } catch {
      lineartInkCache.set(characterId, 'none');
    }
  };
  img.onerror = () => {
    lineartInkCache.set(characterId, 'none');
  };
  img.src = uri;
}

function getZonePixelMasks(characterId, size = MASK_SIZE) {
  if (size !== MASK_SIZE) return null;
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return null;

  const art = STORYBOOK_CARD_ART[characterId];
  if (!art || !Array.isArray(art.zones)) return null;

  if (!lineartInkCache.has(characterId)) {
    preloadCharacterLineartMask(characterId);
  }
  const lineartEntry = lineartInkCache.get(characterId);
  const hasFullLineart = lineartEntry instanceof Uint8Array;

  const cached = zoneMaskCache.get(characterId);
  if (cached && cached.hasFullLineart === hasFullLineart) {
    return cached.masks;
  }

  // Build combined ink mask from _ink paths + decoded full-scene lineart
  const rawInk = new Uint8Array(size * size);
  for (const entry of art.zones) {
    if (entry.zone !== '_ink') continue;
    const m = rasterizePathsToMask(entry.paths, size);
    for (let i = 0; i < m.length; i++) {
      if (m[i]) rawInk[i] = 1;
    }
  }
  if (hasFullLineart) {
    for (let i = 0; i < lineartEntry.length; i++) {
      if (lineartEntry[i]) rawInk[i] = 1;
    }
  }
  const dilatedInk = dilateBinaryMask(rawInk, size, 2);

  // Painter's-order label map matching illustrations.js SVG draw order so foreground zones
  // (eyes, visor, snout, badge, belly, faceplate) cleanly occlude background silhouettes.
  const labelMap = new Int16Array(size * size);
  const zoneIdByName = new Map();
  const zoneNames = [];
  for (const entry of art.zones) {
    if (entry.zone === '_ink') continue;
    let zid = zoneIdByName.get(entry.zone);
    if (!zid) {
      zid = zoneNames.length + 1;
      zoneIdByName.set(entry.zone, zid);
      zoneNames.push(entry.zone);
    }
    const painted = rasterizePathsToMask(entry.paths, size);
    for (let i = 0; i < painted.length; i++) {
      if (painted[i]) labelMap[i] = zid;
    }
  }

  const masks = {};
  for (let idx = 0; idx < zoneNames.length; idx++) {
    const zoneName = zoneNames[idx];
    const zid = idx + 1;
    const visibleZone = new Uint8Array(size * size);
    for (let i = 0; i < labelMap.length; i++) {
      if (labelMap[i] === zid) visibleZone[i] = 1;
    }
    let chosen = null;

    for (const [radius, minCount] of [
      [2, 36],
      [1, 20],
      [0, 1],
    ]) {
      const eroded = erodeBinaryMask(visibleZone, size, radius);
      const list = [];
      for (let i = 0; i < eroded.length; i++) {
        if (eroded[i] && !dilatedInk[i]) list.push(i);
      }
      if (list.length >= minCount || radius === 0) {
        chosen = list;
        break;
      }
    }

    if (chosen && chosen.length > 0) {
      masks[zoneName] = Int32Array.from(chosen);
    }
  }

  zoneMaskCache.set(characterId, { hasFullLineart, masks });
  return masks;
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

function averageSamplePoints(samples) {
  if (!samples.length) return null;
  let r = 0;
  let g = 0;
  let b = 0;
  for (const s of samples) {
    r += s.r;
    g += s.g;
    b += s.b;
  }
  const n = samples.length;
  return {
    r: Math.max(115, r / n),
    g: Math.max(115, g / n),
    b: Math.max(115, b / n),
  };
}

/**
 * Samples 12 guaranteed blank-paper margin windows around the border to estimate
 * a spatially varying 4-corner white balance field (handles warm lamps & shadows).
 */
function estimatePaperWhiteField(procCanvas, boardMatrix, camera) {
  const w = procCanvas.width;
  const h = procCanvas.height;
  const ctx = procCanvas.getContext('2d', { willReadFrequently: true });
  const img = ctx.getImageData(0, 0, w, h).data;

  const refPts = [];
  for (const o of EDGE_REF_OFFSETS) {
    refPts.push([o, EDGE_REF_NORM]); // Top
    refPts.push([EDGE_REF_NORM, o]); // Right
    refPts.push([o, -EDGE_REF_NORM]); // Bottom
    refPts.push([-EDGE_REF_NORM, o]); // Left
  }

  const valid = [];
  for (const [bx, by] of refPts) {
    const pt = projectTargetPoint(bx, by, boardMatrix, camera, w, h);
    const cx = Math.round(pt.x);
    const cy = Math.round(pt.y);
    const candidates = [];

    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const px = cx + dx;
        const py = cy + dy;
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const idx = (py * w + px) * 4;
        const r = img[idx];
        const g = img[idx + 1];
        const b = img[idx + 2];
        const lum = rgbToLuminance(r, g, b);
        const sat = rgbToSaturation(r, g, b);
        if (lum > 105 && sat < 0.28) {
          candidates.push({ r, g, b, lum });
        }
      }
    }

    if (candidates.length < 10) continue;
    candidates.sort((a, b) => a.lum - b.lum);
    const start = Math.floor(candidates.length * 0.8);
    const end = Math.max(start + 1, Math.ceil(candidates.length * 0.95));
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    for (let i = start; i < end; i++) {
      rSum += candidates[i].r;
      gSum += candidates[i].g;
      bSum += candidates[i].b;
    }
    const n = end - start;
    valid.push({ bx, by, r: rSum / n, g: gSum / n, b: bSum / n });
  }

  if (valid.length < 2) {
    const neutral = { r: 255, g: 255, b: 255 };
    return { tl: neutral, tr: neutral, bl: neutral, br: neutral };
  }

  const globalMean = averageSamplePoints(valid);
  const cornerRef = (pred) => {
    const subset = valid.filter(pred);
    return averageSamplePoints(subset) || globalMean;
  };

  return {
    tl: cornerRef((p) => p.bx <= 0 && p.by >= 0),
    tr: cornerRef((p) => p.bx >= 0 && p.by >= 0),
    bl: cornerRef((p) => p.bx <= 0 && p.by <= 0),
    br: cornerRef((p) => p.bx >= 0 && p.by <= 0),
  };
}

function toLinearColor(c) {
  return {
    r: SRGB_TO_LINEAR[clamp(Math.round(c.r), 0, 255)],
    g: SRGB_TO_LINEAR[clamp(Math.round(c.g), 0, 255)],
    b: SRGB_TO_LINEAR[clamp(Math.round(c.b), 0, 255)],
  };
}

function createWhiteNormalizer(whiteRef) {
  const isField = Boolean(whiteRef && whiteRef.tl && whiteRef.tr && whiteRef.bl && whiteRef.br);
  if (!isField) {
    const lin = toLinearColor(whiteRef || { r: 255, g: 255, b: 255 });
    const gR = clamp(TARGET_WHITE_LIN / Math.max(0.08, lin.r), 0.75, 4.8);
    const gG = clamp(TARGET_WHITE_LIN / Math.max(0.08, lin.g), 0.75, 4.8);
    const gB = clamp(TARGET_WHITE_LIN / Math.max(0.08, lin.b), 0.75, 4.8);
    return (rByte, gByte, bByte) => ({
      r: linearToSrgb255(SRGB_TO_LINEAR[rByte] * gR),
      g: linearToSrgb255(SRGB_TO_LINEAR[gByte] * gG),
      b: linearToSrgb255(SRGB_TO_LINEAR[bByte] * gB),
    });
  }

  const tl = toLinearColor(whiteRef.tl);
  const tr = toLinearColor(whiteRef.tr);
  const bl = toLinearColor(whiteRef.bl);
  const br = toLinearColor(whiteRef.br);

  return (rByte, gByte, bByte, u, v) => {
    const topR = tl.r + (tr.r - tl.r) * u;
    const botR = bl.r + (br.r - bl.r) * u;
    const wR = topR + (botR - topR) * v;

    const topG = tl.g + (tr.g - tl.g) * u;
    const botG = bl.g + (br.g - bl.g) * u;
    const wG = topG + (botG - topG) * v;

    const topB = tl.b + (tr.b - tl.b) * u;
    const botB = bl.b + (br.b - bl.b) * u;
    const wB = topB + (botB - topB) * v;

    const gR = clamp(TARGET_WHITE_LIN / Math.max(0.08, wR), 0.75, 4.8);
    const gG = clamp(TARGET_WHITE_LIN / Math.max(0.08, wG), 0.75, 4.8);
    const gB = clamp(TARGET_WHITE_LIN / Math.max(0.08, wB), 0.75, 4.8);

    return {
      r: linearToSrgb255(SRGB_TO_LINEAR[rByte] * gR),
      g: linearToSrgb255(SRGB_TO_LINEAR[gByte] * gG),
      b: linearToSrgb255(SRGB_TO_LINEAR[bByte] * gB),
    };
  };
}

function extractDominantPigment(chromatic, achromatic) {
  const totalColored = chromatic.length + achromatic.length;

  if (chromatic.length >= 6 && chromatic.length >= totalColored * 0.28) {
    // 24-bin circular hue histogram weighted by chroma (15 deg per bin)
    const hist = new Float32Array(24);
    for (const p of chromatic) {
      const bin = Math.floor(p.hue / 15) % 24;
      hist[bin] += p.chroma;
    }

    let bestBin = 0;
    let bestScore = -1;
    for (let b = 0; b < 24; b++) {
      const score = hist[(b + 23) % 24] + hist[b] + hist[(b + 1) % 24];
      if (score > bestScore) {
        bestScore = score;
        bestBin = b;
      }
    }

    // Circular weighted mean hue across the winning 3-bin window
    let sinSum = 0;
    let cosSum = 0;
    const winSet = new Set([(bestBin + 23) % 24, bestBin, (bestBin + 1) % 24]);
    for (const p of chromatic) {
      const bin = Math.floor(p.hue / 15) % 24;
      if (!winSet.has(bin)) continue;
      const rad = (p.hue * Math.PI) / 180;
      sinSum += Math.sin(rad) * p.chroma;
      cosSum += Math.cos(rad) * p.chroma;
    }
    const domHue =
      sinSum === 0 && cosSum === 0
        ? bestBin * 15 + 7.5
        : ((Math.atan2(sinSum, cosSum) * 180) / Math.PI + 360) % 360;

    let kept = chromatic.filter((p) => circularHueDiffDeg(p.hue, domHue) <= 34);
    if (kept.length < 4) kept = chromatic;

    // Sort by pigment strength so white paper grain peeking through strokes is rejected
    kept.sort((a, b) => a.strength - b.strength);
    const start = Math.floor(kept.length * 0.55);
    const end = Math.max(start + 1, Math.ceil(kept.length * 0.88));
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    for (let i = start; i < end; i++) {
      rSum += kept[i].r;
      gSum += kept[i].g;
      bSum += kept[i].b;
    }
    const n = end - start;
    const hsv = rgbToHsv(rSum / n, gSum / n, bSum / n);
    // Subtle hue-preserving saturation restore for matte paper reflectance loss
    hsv.s = Math.min(0.96, hsv.s * 1.08);
    return hsvToRgb(hsv.h, hsv.s, hsv.v);
  }

  // Achromatic dark pigment (black, charcoal, dark gray)
  achromatic.sort((a, b) => b.lum - a.lum);
  const start = Math.floor(achromatic.length * 0.5);
  const end = Math.max(start + 1, Math.ceil(achromatic.length * 0.82));
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  for (let i = start; i < end; i++) {
    rSum += achromatic[i].r;
    gSum += achromatic[i].g;
    bSum += achromatic[i].b;
  }
  const n = end - start;
  return { r: rSum / n, g: gSum / n, b: bSum / n };
}

/**
 * Extracts accurate pigment color for each colorZone from a flat 256x256 drawing canvas
 * using full-zone polygon masks (with dilated lineart exclusion), linear-light 2D white balance,
 * and dominant-hue correlated pigment clustering.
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

  const normalizePixel = createWhiteNormalizer(whiteRef);
  const zoneMasks = w === MASK_SIZE && h === MASK_SIZE ? getZonePixelMasks(character.id, w) : null;
  const invW = w > 1 ? 1 / (w - 1) : 1;
  const invH = h > 1 ? 1 / (h - 1) : 1;

  const colors = {};
  const zoneDetails = {};
  let coloredCount = 0;

  for (const zone of character.colorZones) {
    const chromatic = [];
    const achromatic = [];
    let nonLinePixels = 0;

    const processPixel = (pxIdx, u, v, usingFullMask) => {
      const i = pxIdx * 4;
      const { r, g, b } = normalizePixel(data[i], data[i + 1], data[i + 2], u, v);
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const chroma = max - min;
      const lum = rgbToLuminance(r, g, b);

      // Without lineart-excluded polygon mask, skip near-pure printed black outlines
      if (!usingFullMask && lum < 32 && chroma < 24) return;

      nonLinePixels++;
      if (chroma >= 18) {
        const hsv = rgbToHsv(r, g, b);
        chromatic.push({
          r,
          g,
          b,
          lum,
          chroma,
          hue: hsv.h,
          strength: chroma + (255 - lum) * 0.4,
        });
      } else if (lum < 185) {
        achromatic.push({ r, g, b, lum });
      }
    };

    const fullIdxList = zoneMasks?.[zone.part];
    if (fullIdxList && fullIdxList.length > 0) {
      for (let k = 0; k < fullIdxList.length; k++) {
        const pxIdx = fullIdxList[k];
        const y = (pxIdx / w) | 0;
        const x = pxIdx - y * w;
        processPixel(pxIdx, x * invW, y * invH, true);
      }
    } else {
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
            processPixel(y * w + x, x * invW, y * invH, false);
          }
        }
      }
    }

    const totalColored = chromatic.length + achromatic.length;
    const ratio = nonLinePixels > 0 ? totalColored / nonLinePixels : 0;

    if (totalColored >= 8 && (ratio >= 0.1 || (totalColored >= 32 && ratio >= 0.06))) {
      const rgb = extractDominantPigment(chromatic, achromatic);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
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
 * perspective-warps it to a crisp 256x256 square, and extracts zone colors with 2D white balance.
 */
export function extractColorsFromBoard({ sourceMedia, boardMatrix, camera, character }) {
  const procCanvas = getCaptureCanvas(sourceMedia, 960);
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

  const whiteRef = estimatePaperWhiteField(procCanvas, boardMatrix, camera);
  const warpedCanvas = warpQuadToCanvas(procCanvas, innerQuad, MASK_SIZE);
  const extracted = extractZoneColorsFromFlatCanvas(warpedCanvas, character, whiteRef);

  return {
    ...extracted,
    warpedCanvas,
    whiteRef,
  };
}
