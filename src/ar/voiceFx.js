/**
 * Bilingual (Thai + English) SpeechSynthesis engine and kid-friendly color naming.
 */

const COLOR_DICT = [
  { nameTh: 'สีแดง', nameEn: 'Red', rgb: [226, 65, 65] },
  { nameTh: 'สีส้ม', nameEn: 'Orange', rgb: [244, 145, 58] },
  { nameTh: 'สีเหลือง', nameEn: 'Yellow', rgb: [245, 206, 66] },
  { nameTh: 'สีเขียว', nameEn: 'Green', rgb: [62, 168, 108] },
  { nameTh: 'สีฟ้า', nameEn: 'Blue', rgb: [64, 152, 224] },
  { nameTh: 'สีม่วง', nameEn: 'Purple', rgb: [130, 72, 214] },
  { nameTh: 'สีชมพู', nameEn: 'Pink', rgb: [238, 118, 168] },
  { nameTh: 'สีน้ำตาล', nameEn: 'Brown', rgb: [141, 85, 36] },
  { nameTh: 'สีขาว', nameEn: 'White', rgb: [248, 248, 248] },
  { nameTh: 'สีดำ', nameEn: 'Black', rgb: [34, 34, 38] },
];

function parseHex(hex) {
  const clean = (hex || '#FFFFFF').replace('#', '');
  if (clean.length !== 6) return [255, 255, 255];
  return [
    parseInt(clean.slice(0, 2), 16) || 0,
    parseInt(clean.slice(2, 4), 16) || 0,
    parseInt(clean.slice(4, 6), 16) || 0,
  ];
}

/**
 * Maps any #RRGGBB hex string to the closest kid-friendly Thai & English color name.
 */
export function getColorNameBilingual(hex) {
  const [r, g, b] = parseHex(hex);
  let best = COLOR_DICT[0];
  let bestDist = Infinity;

  for (const entry of COLOR_DICT) {
    const dr = r - entry.rgb[0];
    const dg = g - entry.rgb[1];
    const db = b - entry.rgb[2];
    const d = dr * dr + dg * dg + db * db;
    if (d < bestDist) {
      bestDist = d;
      best = entry;
    }
  }
  return { nameTh: best.nameTh, nameEn: best.nameEn };
}

class VoiceFx {
  constructor() {
    this.enabled = true;
    this.lastSpeakAt = 0;
  }

  isSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  setEnabled(val) {
    this.enabled = !!val;
    if (!this.enabled) this.stop();
  }

  isEnabled() {
    return this.enabled;
  }

  stop() {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  _speakQueue(items) {
    if (!this.enabled || !this.isSupported()) return;
    const now = performance.now();
    if (now - this.lastSpeakAt < 450) return;
    this.lastSpeakAt = now;

    const synth = window.speechSynthesis;
    synth.cancel();

    for (const item of items) {
      const utt = new SpeechSynthesisUtterance(item.text);
      utt.lang = item.lang;
      utt.rate = item.rate ?? 0.95;
      utt.pitch = item.pitch ?? 1.08;
      synth.speak(utt);
    }
  }

  speakCharacter(character) {
    if (!character) return;
    const en = character.speechEn || character.nameEn;
    const th = character.speechTh || character.nameTh;
    this._speakQueue([
      { text: en, lang: 'en-US', rate: 0.95, pitch: 1.1 },
      { text: th, lang: 'th-TH', rate: 0.96, pitch: 1.08 },
    ]);
  }

  speakCapturedColor(hex) {
    const { nameTh, nameEn } = getColorNameBilingual(hex);
    this._speakQueue([
      { text: nameTh, lang: 'th-TH', rate: 0.98, pitch: 1.08 },
      { text: nameEn, lang: 'en-US', rate: 0.92, pitch: 1.1 },
    ]);
    return { nameTh, nameEn };
  }
}

export const voiceFx = new VoiceFx();
