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

console.log('\nAll verification checks passed!');
