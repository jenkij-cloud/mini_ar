export const BOARD_CONFIG = {
  SVG_W: 800,
  SVG_H: 1131,
  BOARD_CX: 400,
  BOARD_CY: 620,
  PX_PER_MM: 3.8,
  // 680x680 px illustrated tracking square centered at (400, 620)
  TARGET_SIZE_PX: 680,
  // 456x456 px inner coloring frame centered inside the 680x680 target
  DRAW_SIZE_PX: 456,
  // Physical width of 680 px at 3.8 px/mm (~178.95 mm)
  TARGET_WIDTH_MM: 680 / 3.8,
  // Normalized MindAR coordinate extent of the inner coloring box (target width = 1.0, [-0.5, +0.5])
  INNER_HALF_NORM: (456 / 680) * 0.5,
  // Clean white margin midpoint between inner box border (0.3353) and outer decorative border (0.365)
  WHITE_REF_NORM: 0.352,
};

export const CHARACTERS = [
  {
    id: 'power-dog',
    targetIndex: 0,
    nameTh: 'หมาจอมพลัง',
    nameEn: 'Power Dog',
    speechTh: 'หมาจอมพลัง',
    speechEn: 'Power Dog',
    badge: 'ใบงานแนะนำ',
    category: 'animals',
    categoryLabelTh: 'สัตว์น่ารัก',
    ageRangeTh: 'อนุบาล - ป.3',
    durationTh: '15-20 นาที',
    learningGoalTh: 'ฝึกกล้ามเนื้อมัดเล็กและจินตนาการการจับคู่สี',
    tintBg: '#FDF1ED',
    descriptionTh:
      'ซูเปอร์ฮีโร่สี่ขาจอมพลัง! ระบายสีละเอียดครบ 9 ส่วน (หัว หู ช่วงปาก ตัว ดาว ปลอกคอ ผ้าคลุม แขน ถุงมือ) แล้วส่องกล้องปลุกพลังกระโดด!',
    glbUrl: './models/power-dog.glb',
    accentColor: '#E26348',
    animations: [
      { id: 'jumpFlex', labelTh: 'กระโดดเบ่งกล้าม', emoji: '💪', shoutTh: 'พลังหมาจอมพลัง!' },
      { id: 'spin', labelTh: 'หมุนตัวกลางอากาศ', emoji: '🌀', shoutTh: 'ฟิ้ววว หมุนติ้ว!' },
      { id: 'happy', labelTh: 'กระดิกหางดีใจ', emoji: '🐾', shoutTh: 'โฮ่ง! สนุกจังเลย!' },
    ],
    colorZones: [
      {
        part: 'head',
        labelTh: 'หัวและหน้า',
        defaultHex: '#F4A261',
        matchMaterials: ['head'],
        samples: [{ u: 0.485, v: 0.241, r: 0.019 }],
      },
      {
        part: 'ears',
        labelTh: 'หูและรอบตา',
        defaultHex: '#8D5524',
        matchMaterials: ['ears'],
        samples: [
          { u: 0.314, v: 0.386, r: 0.019 },
          { u: 0.682, v: 0.371, r: 0.018 },
        ],
      },
      {
        part: 'snout',
        labelTh: 'ช่วงปาก',
        defaultHex: '#FFF3DC',
        matchMaterials: ['snout'],
        samples: [
          { u: 0.445, v: 0.393, r: 0.016 },
          { u: 0.568, v: 0.395, r: 0.012 },
        ],
      },
      {
        part: 'body',
        labelTh: 'ลำตัวและขา',
        defaultHex: '#E76F51',
        matchMaterials: ['body'],
        samples: [
          { u: 0.476, v: 0.7, r: 0.027 },
          { u: 0.57, v: 0.796, r: 0.028 },
        ],
      },
      {
        part: 'star',
        labelTh: 'ดาวและเหรียญ',
        defaultHex: '#FFD166',
        matchMaterials: ['star'],
        samples: [{ u: 0.498, v: 0.605, r: 0.013 }],
      },
      {
        part: 'collar',
        labelTh: 'ปลอกคอ',
        defaultHex: '#E63946',
        matchMaterials: ['collar'],
        samples: [
          { u: 0.419, v: 0.491, r: 0.012 },
          { u: 0.577, v: 0.491, r: 0.012 },
        ],
      },
      {
        part: 'cape',
        labelTh: 'ผ้าคลุมฮีโร่',
        defaultHex: '#B51724',
        matchMaterials: ['cape'],
        samples: [
          { u: 0.355, v: 0.68, r: 0.012 },
          { u: 0.64, v: 0.68, r: 0.012 },
        ],
      },
      {
        part: 'arms',
        labelTh: 'แขนช่วงบน',
        defaultHex: '#457B9D',
        matchMaterials: ['arms'],
        samples: [
          { u: 0.346, v: 0.531, r: 0.016 },
          { u: 0.651, v: 0.533, r: 0.016 },
        ],
      },
      {
        part: 'gloves',
        labelTh: 'ถุงมือและหมัด',
        defaultHex: '#2B5B84',
        matchMaterials: ['gloves'],
        samples: [
          { u: 0.23, v: 0.513, r: 0.021 },
          { u: 0.763, v: 0.513, r: 0.021 },
        ],
      },
    ],
  },
  {
    id: 'mini-dino',
    targetIndex: 1,
    nameTh: 'ไดโนน้อย',
    nameEn: 'Mini Dino',
    speechTh: 'ไดโนน้อย',
    speechEn: 'Mini Dino',
    badge: 'ยอดนิยม',
    category: 'animals',
    categoryLabelTh: 'สัตว์น่ารัก',
    ageRangeTh: 'อนุบาล - ป.4',
    durationTh: '15-25 นาที',
    learningGoalTh: 'เรียนรู้เรื่องสัตว์ดึกดำบรรพ์และการระบายสีตามขอบเขต',
    tintBg: '#ECF6F2',
    descriptionTh:
      'ไดโนเสาร์ตัวจิ๋วสุดน่ารัก! แยกส่วนระบายสีมากถึง 7 จุด (หัว ลำตัว ท้อง หาง หนาม มงกุฎ ผ้าพันคอ) ส่องกล้องแล้วแตะให้อ้าปากคำรามกระโดด!',
    glbUrl: './models/mini-dino.glb',
    accentColor: '#3E8E72',
    animations: [
      { id: 'roarJump', labelTh: 'กระโดดอ้าปากคำราม', emoji: '🦖', shoutTh: 'แง่มมม! ก๊าซซ!' },
      { id: 'tailDance', labelTh: 'ส่ายหางเต้นรำ', emoji: '🎵', shoutTh: 'แดนซ์กันเถอะ!' },
      { id: 'spin', labelTh: 'หมุนตัวจอมซน', emoji: '✨', shoutTh: 'ว้าววว!' },
    ],
    colorZones: [
      {
        part: 'head',
        labelTh: 'หัวและใบหน้า',
        defaultHex: '#52B788',
        matchMaterials: ['head'],
        samples: [{ u: 0.441, v: 0.305, r: 0.037 }],
      },
      {
        part: 'body',
        labelTh: 'ลำตัวและขา',
        defaultHex: '#40A876',
        matchMaterials: ['body'],
        samples: [
          { u: 0.575, v: 0.757, r: 0.024 },
          { u: 0.399, v: 0.783, r: 0.016 },
        ],
      },
      {
        part: 'belly',
        labelTh: 'หน้าท้อง',
        defaultHex: '#FFE066',
        matchMaterials: ['belly'],
        samples: [{ u: 0.445, v: 0.647, r: 0.033 }],
      },
      {
        part: 'tail',
        labelTh: 'หางไดโน',
        defaultHex: '#62C398',
        matchMaterials: ['tail'],
        samples: [{ u: 0.673, v: 0.682, r: 0.021 }],
      },
      {
        part: 'spikes',
        labelTh: 'หนามหลัง',
        defaultHex: '#FF7B00',
        matchMaterials: ['spikes'],
        samples: [
          { u: 0.592, v: 0.542, r: 0.012 },
          { u: 0.621, v: 0.597, r: 0.012 },
        ],
      },
      {
        part: 'crown',
        labelTh: 'มงกุฎน้อย',
        defaultHex: '#FFD166',
        matchMaterials: ['crown'],
        samples: [{ u: 0.434, v: 0.221, r: 0.012 }],
      },
      {
        part: 'scarf',
        labelTh: 'ผ้าพันคอ',
        defaultHex: '#8338EC',
        matchMaterials: ['scarf'],
        samples: [{ u: 0.461, v: 0.537, r: 0.021 }],
      },
    ],
  },
  {
    id: 'astro-cat',
    targetIndex: 2,
    nameTh: 'แมวอวกาศ',
    nameEn: 'Astro Cat',
    speechTh: 'แมวอวกาศ',
    speechEn: 'Astro Cat',
    badge: 'STEM / อวกาศ',
    category: 'adventure',
    categoryLabelTh: 'ผจญภัยและอวกาศ',
    ageRangeTh: 'ป.1 - ป.6',
    durationTh: '20-30 นาที',
    learningGoalTh: 'จุดประกายความสนใจเรื่องอวกาศและเทคโนโลยี AR',
    tintBg: '#FEF7E6',
    descriptionTh:
      'เหมียวจอมซนในชุดนักบินอวกาศพร้อมเจ็ตแพ็ก! ระบายสีชุดอวกาศและไอพ่นแล้วแตะเพื่อให้เหมียวพุ่งทะยานขึ้นฟ้า',
    glbUrl: './models/astro-cat.glb',
    accentColor: '#E8A838',
    animations: [
      { id: 'rocketBoost', labelTh: 'จุดไอพ่นพุ่งทะยาน', emoji: '🚀', shoutTh: 'เมี้ยว! ทะยานสู่ดวงดาว!' },
      { id: 'zeroGSpin', labelTh: 'ตีลังกาไร้แรงโน้มถ่วง', emoji: '🪐', shoutTh: 'ลอยตุ๊บป่อง~' },
      { id: 'happy', labelTh: 'โบกมือทักทาย', emoji: '⭐', shoutTh: 'สวัสดีชาวโลก!' },
    ],
    colorZones: [
      {
        part: 'body',
        labelTh: 'หน้าและตัวเหมียว',
        defaultHex: '#FFD166',
        samples: [
          { u: 0.412, v: 0.364, r: 0.032 },
          { u: 0.5, v: 0.281, r: 0.038 },
        ],
      },
      {
        part: 'ears',
        labelTh: 'หูแมวเหมียว',
        defaultHex: '#FF6B6B',
        samples: [
          { u: 0.36, v: 0.202, r: 0.026 },
          { u: 0.64, v: 0.202, r: 0.026 },
        ],
      },
      {
        part: 'suit',
        labelTh: 'ชุดนักบินอวกาศ',
        defaultHex: '#4EA8DE',
        samples: [
          { u: 0.5, v: 0.636, r: 0.055 },
          { u: 0.421, v: 0.846, r: 0.032 },
        ],
      },
      {
        part: 'jetpack',
        labelTh: 'ปีกและเจ็ตแพ็ก',
        defaultHex: '#7209B7',
        samples: [
          { u: 0.298, v: 0.627, r: 0.038 },
          { u: 0.702, v: 0.627, r: 0.038 },
        ],
      },
    ],
  },
  {
    id: 'ghost-rider-cat',
    targetIndex: 3,
    nameTh: 'แมวซิ่งไฟลุก',
    nameEn: 'Ghost Rider Cat',
    speechTh: 'แมวซิ่งไฟลุก',
    speechEn: 'Ghost Rider Cat',
    badge: 'โมเดล 3D จริง',
    category: 'adventure',
    categoryLabelTh: 'ผจญภัยและอวกาศ',
    ageRangeTh: 'ป.1 - ป.6',
    durationTh: '20-30 นาที',
    learningGoalTh: 'ออกแบบสีสันตัวละคร 3 มิติพร้อมเอฟเฟกต์เปลวไฟเรืองแสง',
    tintBg: '#FEF0EC',
    descriptionTh:
      'เจ้าเหมียวซิ่งพลังไฟ! โมเดล 3D จริงพร้อมเปลวไฟเรืองแสง ระบายสีหัว ชุดแจ็กเก็ต และเปลวไฟแล้วส่องกล้องปลุกพลังได้เลย',
    glbUrl: './models/ghost-rider-cat.glb',
    accentColor: '#E26348',
    animations: [
      { id: 'flameJump', labelTh: 'กระโดดไฟลุก', emoji: '🔥', shoutTh: 'บรื้นน! แมวซิ่งไฟลุก!' },
      { id: 'spin', labelTh: 'หมุนตัวดริฟต์', emoji: '🌀', shoutTh: 'ดริฟต์ 360 องศา!' },
      { id: 'happy', labelTh: 'เด้งตัวโชว์เท่', emoji: '⚡', shoutTh: 'เท่สุดๆ ไปเลย!' },
    ],
    colorZones: [
      {
        part: 'head',
        labelTh: 'หัวและหน้าแมว',
        defaultHex: '#FFFFFF',
        matchMaterials: ['material_2'],
        samples: [{ u: 0.5, v: 0.34, r: 0.055 }],
      },
      {
        part: 'outfit',
        labelTh: 'ชุดแจ็กเก็ตและตัว',
        defaultHex: '#FFFFFF',
        matchMaterials: ['material'],
        samples: [
          { u: 0.5, v: 0.67, r: 0.065 },
          { u: 0.32, v: 0.66, r: 0.035 },
          { u: 0.68, v: 0.66, r: 0.035 },
        ],
      },
      {
        part: 'flame',
        labelTh: 'เปลวไฟเรืองแสง',
        defaultHex: '#FF7B29',
        matchMaterials: ['light'],
        tintEmissive: true,
        samples: [
          { u: 0.5, v: 0.14, r: 0.045 },
          { u: 0.77, v: 0.58, r: 0.04 },
        ],
      },
    ],
  },
  {
    id: 'happy-robot',
    targetIndex: 4,
    nameTh: 'หุ่นยนต์จอมซน',
    nameEn: 'Happy Robot',
    speechTh: 'หุ่นยนต์จอมซน',
    speechEn: 'Happy Robot',
    badge: 'แอนิเมชัน 3D จริง',
    category: 'adventure',
    categoryLabelTh: 'ผจญภัยและอวกาศ',
    ageRangeTh: 'อนุบาล - ป.6',
    durationTh: '15-20 นาที',
    learningGoalTh: 'จุดประกายความสนใจด้านหุ่นยนต์และการเคลื่อนไหว 3 มิติ',
    tintBg: '#EEF6FB',
    descriptionTh:
      'หุ่นยนต์สุดน่ารักพร้อมท่าเต้น กระโดด และโบกมือมากถึง 14 ท่า! ระบายสีเกราะ แขนขา และหน้าจอแล้วแตะเพื่อเล่นท่าทางได้ทันที',
    glbUrl: './models/happy-robot.glb',
    accentColor: '#4EA8DE',
    animations: [
      { id: 'Jump', labelTh: 'กระโดดดีใจ', emoji: '🤖', shoutTh: 'บี๊บๆ! กระโดดสูง!' },
      { id: 'Dance', labelTh: 'เต้นรำสุดมันส์', emoji: '🎵', shoutTh: 'แดนซ์กันเถอะ!' },
      { id: 'Wave', labelTh: 'โบกมือทักทาย', emoji: '👋', shoutTh: 'สวัสดีเพื่อนๆ!' },
      { id: 'ThumbsUp', labelTh: 'ยกนิ้วเยี่ยม', emoji: '👍', shoutTh: 'เยี่ยมไปเลย!' },
    ],
    colorZones: [
      {
        part: 'body',
        labelTh: 'เกราะและลำตัว',
        defaultHex: '#F4A236',
        matchMaterials: ['Main'],
        samples: [
          { u: 0.5, v: 0.62, r: 0.06 },
          { u: 0.5, v: 0.25, r: 0.042 },
        ],
      },
      {
        part: 'limbs',
        labelTh: 'แขน ขา และข้อต่อ',
        defaultHex: '#9E9B93',
        matchMaterials: ['Grey'],
        samples: [
          { u: 0.24, v: 0.58, r: 0.038 },
          { u: 0.76, v: 0.58, r: 0.038 },
          { u: 0.42, v: 0.85, r: 0.032 },
        ],
      },
      {
        part: 'visor',
        labelTh: 'หน้าจอและรายละเอียด',
        defaultHex: '#2B2B30',
        matchMaterials: ['Black'],
        samples: [{ u: 0.5, v: 0.36, r: 0.032 }],
      },
    ],
  },
  {
    id: 'clever-fox',
    targetIndex: 5,
    nameTh: 'จิ้งจอกน้อย',
    nameEn: 'Clever Fox',
    speechTh: 'จิ้งจอกน้อย',
    speechEn: 'Clever Fox',
    badge: 'แอนิเมชัน 3D จริง',
    category: 'animals',
    categoryLabelTh: 'สัตว์น่ารัก',
    ageRangeTh: 'อนุบาล - ป.4',
    durationTh: '15-20 นาที',
    learningGoalTh: 'เรียนรู้เรื่องสัตว์ป่าและการจับคู่สีขนธรรมชาติ',
    tintBg: '#FFF4E6',
    descriptionTh:
      'เจ้าจิ้งจอกหางฟูแสนฉลาดพร้อมท่าวิ่งและเดินสำรวจป่า ระบายสีขนตามจินตนาการแล้วส่องกล้องดูมันวิ่งบนโต๊ะ!',
    glbUrl: './models/clever-fox.glb',
    accentColor: '#E26348',
    animations: [
      { id: 'Run', labelTh: 'วิ่งซนกลางป่า', emoji: '🦊', shoutTh: 'ฟิ้วว! วิ่งปรู๊ด!' },
      { id: 'Walk', labelTh: 'เดินสำรวจป่า', emoji: '🐾', shoutTh: 'ต๊อกแต๊ก~' },
      { id: 'Survey', labelTh: 'เหลียวซ้ายแลขวา', emoji: '👀', shoutTh: 'เอ๊ะ นั่นอะไรนะ?' },
    ],
    colorZones: [
      {
        part: 'coat',
        labelTh: 'ขนลำตัวและหางจิ้งจอก',
        defaultHex: '#FFFFFF',
        matchMaterials: ['fox_material'],
        samples: [
          { u: 0.5, v: 0.34, r: 0.05 },
          { u: 0.48, v: 0.65, r: 0.06 },
          { u: 0.74, v: 0.62, r: 0.04 },
        ],
      },
    ],
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

export function getCharacterByTargetIndex(targetIndex) {
  return CHARACTERS.find((c) => c.targetIndex === targetIndex) || null;
}

export function getDefaultColorsMap(character) {
  const map = {};
  for (const z of character.colorZones) {
    map[z.part] = z.defaultHex;
  }
  return map;
}
