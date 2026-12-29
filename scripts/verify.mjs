import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHARACTERS, getCharacterByTargetIndex } from '../src/data/characters.js';
import { computeHomography, applyHomography } from '../src/ar/homography.js';
import { extractZoneColorsFromFlatCanvas } from '../src/ar/colorCapture.js';
import { buildColoringSheetSvg, buildTrackingTargetSvg } from '../src/sheets/sheetGenerator.js';
import { generateQrInnerSvg, getPublicArUrl } from '../src/sheets/qrGenerator.js';
import { getColorNameBilingual } from '../src/ar/voiceFx.js';

// 1. Validate character definitions, target indexes & sample coords
console.log('1) Validating character definitions & target indexes...');
const seenTargets = new Set();
for (const char of CHARACTERS) {
  assert(Number.isInteger(char.targetIndex), `Missing targetIndex for ${char.id}`);
  assert(!seenTargets.has(char.targetIndex), `Duplicate targetIndex ${char.targetIndex}`);
  seenTargets.add(char.targetIndex);
  assert.equal(getCharacterByTargetIndex(char.targetIndex).id, char.id);
  assert(char.speechEn && char.speechTh, `Missing speech fields for ${char.id}`);

  for (const zone of char.colorZones) {
    assert(zone.samples.length > 0, `No samples for ${char.id}.${zone.part}`);
    for (const s of zone.samples) {
      assert(s.u >= 0.05 && s.u <= 0.95, `u out of bounds for ${char.id}.${zone.part}: ${s.u}`);
      assert(s.v >= 0.05 && s.v <= 0.95, `v out of bounds for ${char.id}.${zone.part}: ${s.v}`);
    }
  }
}
console.log(`   OK: ${CHARACTERS.length} characters, unique targetIndex 0..${CHARACTERS.length - 1}, speech + sample coordinates valid.`);
for (const char of CHARACTERS) {
  const relPath = char.glbUrl.replace(/^\.\//, 'public/');
  assert(fs.existsSync(relPath), `Missing model file: ${relPath}`);
  const glbBuf = fs.readFileSync(relPath);
  assert.equal(glbBuf.toString('utf8', 0, 4), 'glTF', `Invalid glTF magic header in ${relPath}`);
  const jsonLen = glbBuf.readUInt32LE(12);
  const gltfJson = JSON.parse(glbBuf.toString('utf8', 20, 20 + jsonLen));
  const matNames = new Set((gltfJson.materials || []).map((m) => (m.name || '').toLowerCase()));
  for (const z of char.colorZones) {
    const expected = (z.matchMaterials || [z.part]).map((x) => x.toLowerCase());
    assert(
      expected.some((name) => matNames.has(name)),
      `Model ${relPath} missing material for zone ${z.part} (expected: ${expected.join(',')})`
    );
  }
}
console.log(`   OK: All ${CHARACTERS.length} .glb files present in public/models/ with matching color-zone materials.`);

// 2. Validate QR-free illustrated worksheets, header QR code, & tracking targets
console.log('2) Validating illustrated tracking targets, header QR, and A4 sheets...');
for (const char of CHARACTERS) {
  const targetSvg = buildTrackingTargetSvg(char);
  assert(targetSvg.includes('deco-border'), `Missing .deco-border in target SVG for ${char.id}`);
  assert(!targetSvg.includes('aruco-corner'), `Unexpected aruco-corner in target SVG for ${char.id}`);

  const url = getPublicArUrl(char.id);
  const qr = generateQrInnerSvg(url);
  assert(qr.modulesCount >= 21 && qr.rectsMarkup.includes('<rect'), `Invalid QR for ${char.id}`);

  const sheetFull = buildColoringSheetSvg(char, null, { includeStudentHeader: true, includeQrCode: true });
  assert(sheetFull.includes('student-header'), `Missing student-header for ${char.id}`);
  assert(sheetFull.includes('header-qr'), `Missing header-qr for ${char.id}`);
  assert(!sheetFull.includes('aruco-corner'), `Unexpected aruco-corner in sheet SVG for ${char.id}`);

  const sheetMinimal = buildColoringSheetSvg(char, null, { includeStudentHeader: false, includeQrCode: false });
  assert(!sheetMinimal.includes('student-header'), `Unexpected student-header when disabled for ${char.id}`);
  assert(!sheetMinimal.includes('header-qr'), `Unexpected header-qr when disabled for ${char.id}`);
}
console.log('   OK: Illustrated borders, header QR toggles, and student-bar toggles verified.');

// 3. Homography perspective accuracy check
console.log('3) Testing 4-point homography solver...');
const srcPts = [
  { x: 0, y: 0 },
  { x: 255, y: 0 },
  { x: 255, y: 255 },
  { x: 0, y: 255 },
];
const dstPts = [
  { x: 82, y: 45 },
  { x: 320, y: 68 },
  { x: 355, y: 290 },
  { x: 54, y: 270 },
];
const H = computeHomography(srcPts, dstPts);
for (let i = 0; i < 4; i++) {
  const mapped = applyHomography(H, srcPts[i].x, srcPts[i].y);
  const err = Math.hypot(mapped.x - dstPts[i].x, mapped.y - dstPts[i].y);
  assert(err < 1e-4, `Homography error too high: ${err}`);
}
console.log('   OK: Homography mapping error < 1e-4 px.');

// 4. Color extraction & bilingual color naming check
console.log('4) Testing color extraction & bilingual color naming...');
const W = 256;
const Hc = 256;
const buf = new Uint8ClampedArray(W * Hc * 4);
buf.fill(255);

const cx = Math.round(0.5 * W);
const cy = Math.round(0.67 * Hc);
for (let y = cy - 16; y <= cy + 16; y++) {
  for (let x = cx - 16; x <= cx + 16; x++) {
    const idx = (y * W + x) * 4;
    if (y === cy) {
      buf[idx] = 20;
      buf[idx + 1] = 20;
      buf[idx + 2] = 20;
    } else {
      buf[idx] = 30;
      buf[idx + 1] = 136;
      buf[idx + 2] = 229;
    }
    buf[idx + 3] = 255;
  }
}

const mockCanvas = {
  width: W,
  height: Hc,
  getContext: () => ({
    getImageData: () => ({ data: buf }),
  }),
};

const extracted = extractZoneColorsFromFlatCanvas(mockCanvas, CHARACTERS[0]);
assert.equal(extracted.zoneDetails.body.isColored, true, 'Body zone should be detected as colored');
assert.equal(extracted.zoneDetails.ears.isColored, false, 'Unpainted ears zone should remain uncolored');
assert.equal(getColorNameBilingual('#E23B3B').nameEn, 'Red');
assert.equal(getColorNameBilingual('#2B8BE6').nameEn, 'Blue');
assert.equal(getColorNameBilingual('#3FA86B').nameEn, 'Green');
assert.equal(getColorNameBilingual('#F5D042').nameEn, 'Yellow');
console.log(`   OK: Body extracted=${extracted.colors.body}, bilingual color naming verified.`);

// 5. Realistic lighting, paper-grain, shadowed white, and dark pigment accuracy tests
console.log('5) Testing linear 2D white balance, paper-grain, shadow rejection & dark pigment...');
function hexToRgbTuple(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function srgbLin(c) {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}
function linSrgb(l) {
  const c = Math.max(0, Math.min(1, l));
  return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255);
}
function makeCanvasFromFill(paintFn) {
  const arr = new Uint8ClampedArray(W * Hc * 4);
  for (let y = 0; y < Hc; y++) {
    for (let x = 0; x < W; x++) {
      const [r, g, b] = paintFn(x, y);
      const i = (y * W + x) * 4;
      arr[i] = r;
      arr[i + 1] = g;
      arr[i + 2] = b;
      arr[i + 3] = 255;
    }
  }
  return { width: W, height: Hc, getContext: () => ({ getImageData: () => ({ data: arr }) }) };
}
function maxChannelDiff(hexA, rgbB) {
  const [r, g, b] = hexToRgbTuple(hexA);
  return Math.max(Math.abs(r - rgbB[0]), Math.abs(g - rgbB[1]), Math.abs(b - rgbB[2]));
}
function paintZone(x, y, zone, rgb) {
  return zone.samples.some((s) => Math.hypot(x - s.u * W, y - s.v * Hc) <= Math.max(4, s.r * W));
}

// 5a. Uneven warm lamp (top-left) to cool shadow (bottom-right) gradient
const pd = CHARACTERS[0];
const zHead = pd.colorZones.find((z) => z.part === 'head');
const zLegs = pd.colorZones.find((z) => z.part === 'legs');
const zStar = pd.colorZones.find((z) => z.part === 'star');
const zCollar = pd.colorZones.find((z) => z.part === 'collar');
const zGloves = pd.colorZones.find((z) => z.part === 'gloves');
const zCape = pd.colorZones.find((z) => z.part === 'cape');
const zSnout = pd.colorZones.find((z) => z.part === 'snout');

const whiteField = {
  tl: { r: 255, g: 222, b: 180 }, // warm lamp
  tr: { r: 242, g: 228, b: 205 },
  bl: { r: 200, g: 205, b: 215 },
  br: { r: 170, g: 180, b: 198 }, // cool shadow
};
const trueRed = [225, 52, 52];
const trueBlue = [42, 128, 224];
const truePastelYellow = [245, 224, 125];
const trueGreen = [46, 178, 92];
const trueCharcoal = [48, 52, 58];

const litCanvas = makeCanvasFromFill((x, y) => {
  const u = x / (W - 1);
  const v = y / (Hc - 1);
  let base = [248, 248, 248];
  if (paintZone(x, y, zHead, trueRed)) base = trueRed;
  else if (paintZone(x, y, zLegs, trueBlue)) base = trueBlue;
  else if (paintZone(x, y, zStar, truePastelYellow)) base = truePastelYellow;
  else if (paintZone(x, y, zCollar, trueGreen)) {
    // Colored-pencil paper-grain texture: ~45% blank white paper peeking through strokes
    base = (x + y * 3) % 9 < 4 ? [248, 248, 248] : trueGreen;
  } else if (paintZone(x, y, zGloves, trueCharcoal)) base = trueCharcoal;
  // Apply bilinear light tint matching whiteField
  const topR = srgbLin(whiteField.tl.r) + (srgbLin(whiteField.tr.r) - srgbLin(whiteField.tl.r)) * u;
  const botR = srgbLin(whiteField.bl.r) + (srgbLin(whiteField.br.r) - srgbLin(whiteField.bl.r)) * u;
  const topG = srgbLin(whiteField.tl.g) + (srgbLin(whiteField.tr.g) - srgbLin(whiteField.tl.g)) * u;
  const botG = srgbLin(whiteField.bl.g) + (srgbLin(whiteField.br.g) - srgbLin(whiteField.bl.g)) * u;
  const topB = srgbLin(whiteField.tl.b) + (srgbLin(whiteField.tr.b) - srgbLin(whiteField.tl.b)) * u;
  const botB = srgbLin(whiteField.bl.b) + (srgbLin(whiteField.br.b) - srgbLin(whiteField.bl.b)) * u;
  const wR = topR + (botR - topR) * v;
  const wG = topG + (botG - topG) * v;
  const wB = topB + (botB - topB) * v;
  const norm = srgbLin(248);
  return [
    linSrgb((srgbLin(base[0]) * wR) / norm),
    linSrgb((srgbLin(base[1]) * wG) / norm),
    linSrgb((srgbLin(base[2]) * wB) / norm),
  ];
});

const sim = extractZoneColorsFromFlatCanvas(litCanvas, pd, whiteField);
assert.equal(sim.zoneDetails.head.isColored, true, 'Warm-lit red head must be detected');
assert.equal(sim.zoneDetails.legs.isColored, true, 'Shadowed blue legs must be detected');
assert.equal(sim.zoneDetails.star.isColored, true, 'Pastel yellow star must be detected');
assert.equal(sim.zoneDetails.collar.isColored, true, 'Grainy green collar must be detected');
assert.equal(sim.zoneDetails.gloves.isColored, true, 'Dark charcoal gloves must be detected');
assert.equal(sim.zoneDetails.cape.isColored, false, 'Blank cape must stay uncolored');

// 5b. Shadowed blank paper under neutral white balance must NOT trigger as gray
const shadowBlankCanvas = makeCanvasFromFill((x, y) =>
  paintZone(x, y, zSnout, [0, 0, 0]) ? [198, 198, 195] : [250, 250, 250]
);
const simShadow = extractZoneColorsFromFlatCanvas(shadowBlankCanvas, pd, { r: 255, g: 255, b: 255 });
assert.equal(simShadow.zoneDetails.snout.isColored, false, 'Shadowed blank paper snout must stay uncolored');

const errRed = maxChannelDiff(sim.colors.head, trueRed);
const errBlue = maxChannelDiff(sim.colors.legs, trueBlue);
const errYellow = maxChannelDiff(sim.colors.star, truePastelYellow);
const errGreen = maxChannelDiff(sim.colors.collar, trueGreen);
const errCharcoal = maxChannelDiff(sim.colors.gloves, trueCharcoal);
console.log(
  `   OK: red=${sim.colors.head}(d=${errRed}), blue=${sim.colors.legs}(d=${errBlue}), yellow=${sim.colors.star}(d=${errYellow}), grainyGreen=${sim.colors.collar}(d=${errGreen}), charcoal=${sim.colors.gloves}(d=${errCharcoal})`
);
assert(errRed <= 28, `Warm-lit red error too high: ${errRed}`);
assert(errBlue <= 28, `Shadowed blue error too high: ${errBlue}`);
assert(errYellow <= 28, `Pastel yellow error too high: ${errYellow}`);
assert(errGreen <= 30, `Grainy green error too high: ${errGreen}`);
assert(errCharcoal <= 22, `Dark charcoal error too high: ${errCharcoal}`);

console.log('\nAll verification checks passed!');
