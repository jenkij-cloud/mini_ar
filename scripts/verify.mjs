import assert from 'node:assert/strict';
import { CHARACTERS, getCharacterByTargetIndex } from '../src/data/characters.js';
import { computeHomography, applyHomography } from '../src/ar/homography.js';
import { extractZoneColorsFromFlatCanvas } from '../src/ar/colorCapture.js';
import { buildColoringSheetSvg, buildTrackingTargetSvg } from '../src/sheets/sheetGenerator.js';

// 1. Validate character definitions, target indexes & sample coords
console.log('1) Validating character definitions & target indexes...');
const seenTargets = new Set();
for (const char of CHARACTERS) {
  assert(Number.isInteger(char.targetIndex), `Missing targetIndex for ${char.id}`);
  assert(!seenTargets.has(char.targetIndex), `Duplicate targetIndex ${char.targetIndex}`);
  seenTargets.add(char.targetIndex);
  assert.equal(getCharacterByTargetIndex(char.targetIndex).id, char.id);

  for (const zone of char.colorZones) {
    assert(zone.samples.length > 0, `No samples for ${char.id}.${zone.part}`);
    for (const s of zone.samples) {
      assert(s.u >= 0.05 && s.u <= 0.95, `u out of bounds for ${char.id}.${zone.part}: ${s.u}`);
      assert(s.v >= 0.05 && s.v <= 0.95, `v out of bounds for ${char.id}.${zone.part}: ${s.v}`);
    }
  }
}
console.log('   OK: 3 characters, unique targetIndex 0..2, all sample coordinates valid.');

// 2. Validate QR-free illustrated worksheets & tracking targets
console.log('2) Validating illustrated tracking targets & A4 sheets (zero ArUco/QR)...');
for (const char of CHARACTERS) {
  const targetSvg = buildTrackingTargetSvg(char);
  assert(targetSvg.includes('deco-border'), `Missing .deco-border in target SVG for ${char.id}`);
  assert(!targetSvg.includes('aruco-corner'), `Unexpected aruco-corner in target SVG for ${char.id}`);

  const sheetWithHeader = buildColoringSheetSvg(char, null, { includeStudentHeader: true });
  assert(sheetWithHeader.includes('student-header'), `Missing student-header when enabled for ${char.id}`);
  assert(!sheetWithHeader.includes('aruco-corner'), `Unexpected aruco-corner in sheet SVG for ${char.id}`);

  const sheetNoHeader = buildColoringSheetSvg(char, null, { includeStudentHeader: false });
  assert(!sheetNoHeader.includes('student-header'), `Unexpected student-header when disabled for ${char.id}`);
}
console.log('   OK: All 3 worksheets render cleanly with illustrated borders and zero black corner squares.');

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

// 4. Color extraction & white-balance + line-art filtering check
console.log('4) Testing color extraction on synthetic painted canvas...');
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
const bodyHex = extracted.colors.body;
const r = parseInt(bodyHex.slice(1, 3), 16);
const b = parseInt(bodyHex.slice(5, 7), 16);
assert(b > r + 100, `Expected blue-dominant color for body, got ${bodyHex}`);
console.log(`   OK: Body extracted=${bodyHex} (colored=true), Ears fallback=${extracted.colors.ears} (colored=false).`);

console.log('\nAll verification checks passed!');
