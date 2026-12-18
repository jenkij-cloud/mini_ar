/**
 * Kid-friendly 456x456 vector coloring-book line art with data-zone attributes
 * aligned 1:1 with CHARACTERS[i].colorZones sample coordinates.
 */

function f(fillMap, zone, fallback = '#FFFFFF') {
  if (!fillMap || !fillMap[zone]) return fallback;
  return fillMap[zone];
}

export function getIllustrationInnerMarkup(characterId, fillMap = null) {
  const stroke = '#1E1E24';

  if (characterId === 'mini-dino') {
    const cHead = f(fillMap, 'head');
    const cBody = f(fillMap, 'body');
    const cBelly = f(fillMap, 'belly');
    const cTail = f(fillMap, 'tail');
    const cSpikes = f(fillMap, 'spikes');
    const cCrown = f(fillMap, 'crown');
    const cScarf = f(fillMap, 'scarf');

    return `
      <!-- Cute Chunky Dorsal Spikes along Head, Neck, Back, and Tail -->
      <path data-zone="spikes" d="M 168 106 C 140 94, 134 128, 160 138 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="spikes" d="M 166 172 C 130 168, 128 202, 160 208 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="spikes" d="M 158 222 C 114 220, 114 260, 154 262 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="spikes" d="M 152 268 C 106 266, 108 308, 150 308 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="spikes" d="M 118 308 C 96 280, 74 294, 84 322 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="spikes" d="M 80 306 C 64 276, 46 288, 56 312 Z" fill="${cSpikes}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>

      <!-- Fluttering Scarf Tails behind Neck -->
      <path data-zone="scarf" d="M 176 202 C 150 188, 130 194, 136 212 C 150 214, 162 212, 174 214 Z"
        fill="${cScarf}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path data-zone="scarf" d="M 172 214 C 144 216, 130 228, 142 238 C 156 234, 166 226, 174 224 Z"
        fill="${cScarf}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>

      <!-- Muscular Dino Tail (distinct coloring zone separated cleanly from hip!) -->
      <path data-zone="tail" d="M 164 310 C 122 316, 78 306, 44 282 C 34 276, 32 290, 42 308 C 68 352, 118 366, 164 358 Z"
        fill="${cTail}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>

      <!-- Back Leg & 3 Cute Claws -->
      <path data-zone="body" d="M 164 342 C 158 378, 160 402, 166 410 C 180 416, 210 416, 216 406 C 218 396, 206 392, 204 378 L 210 350 Z"
        fill="${cBody}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 206 404 L 222 408 L 208 413 Z M 192 408 L 206 414 L 190 416 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>

      <!-- Front Leg & 3 Cute Claws -->
      <path data-zone="body" d="M 244 346 C 244 378, 246 402, 250 410 C 266 416, 298 416, 304 404 C 304 394, 290 390, 286 376 L 288 344 Z"
        fill="${cBody}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path d="M 294 402 L 312 406 L 296 412 Z M 278 408 L 294 414 L 276 416 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="3.5" stroke-linejoin="round"/>

      <!-- Chubby Dino Body & Neck -->
      <path data-zone="body" d="M 176 206 C 154 240, 146 312, 166 354 C 186 378, 272 378, 296 346 C 314 316, 314 252, 282 212 Z"
        fill="${cBody}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>

      <!-- Big Easy-to-Color Ribbed Oval Belly -->
      <ellipse data-zone="belly" cx="266" cy="300" rx="46" ry="56"
        fill="${cBelly}" stroke="${stroke}" stroke-width="5.5"/>
      <path d="M 232 272 Q 266 280 300 272 M 224 300 Q 266 308 308 300 M 232 328 Q 266 336 300 328"
        fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round" opacity="0.65"/>

      <!-- Cute Tiny T-Rex Arm & Claws -->
      <path data-zone="body" d="M 288 248 C 318 244, 332 258, 326 270 C 318 280, 294 274, 284 266"
        fill="${cBody}" stroke="${stroke}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M 326 260 L 338 262 L 326 267 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>

      <!-- Cozy Explorer Scarf Collar & Triangle Bib -->
      <path data-zone="scarf" d="M 170 202 Q 228 214 288 200 L 292 224 Q 230 238 170 222 Z"
        fill="${cScarf}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="scarf" d="M 218 226 L 284 222 L 260 258 Q 254 264 248 258 Z"
        fill="${cScarf}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>

      <!-- Cute Tilted 3-Peak Royal Crown -->
      <polygon data-zone="crown" points="184,92 178,48 204,68 220,38 236,68 258,48 254,90"
        fill="${cCrown}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle data-zone="crown" cx="178" cy="46" r="6" fill="${cCrown}" stroke="${stroke}" stroke-width="4"/>
      <circle data-zone="crown" cx="220" cy="36" r="7" fill="${cCrown}" stroke="${stroke}" stroke-width="4"/>
      <circle data-zone="crown" cx="258" cy="46" r="6" fill="${cCrown}" stroke="${stroke}" stroke-width="4"/>
      <circle cx="220" cy="78" r="5" fill="#FFFFFF" stroke="${stroke}" stroke-width="3.5"/>

      <!-- Baby T-Rex Head & Rounded Jaw -->
      <path data-zone="head" d="M 160 144 C 154 96, 200 76, 252 84 C 316 92, 360 120, 354 148 C 350 164, 326 172, 294 172 L 336 174 C 338 188, 304 202, 254 204 C 194 206, 164 178, 160 144 Z"
        fill="${cHead}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>

      <!-- Big Sparkling Kawaii Dino Eye, Eyebrow, Cheek, Nostril & Teeth -->
      <circle cx="258" cy="128" r="17" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
      <circle cx="262" cy="127" r="10" fill="${stroke}"/>
      <circle cx="265" cy="122" r="4" fill="#FFFFFF"/>
      <circle cx="258" cy="132" r="2" fill="#FFFFFF"/>
      <path d="M 244 106 Q 258 100 272 106" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="336" cy="124" r="3.5" fill="${stroke}"/>
      <path d="M 264 170 Q 302 178 334 168" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Tiny cute dino teeth -->
      <polygon points="292,171 298,181 304,172" fill="#FFFFFF" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <polygon points="314,170 320,180 326,169" fill="#FFFFFF" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="228" cy="164" rx="11" ry="7" fill="none" stroke="${stroke}" stroke-width="3" stroke-dasharray="4 4"/>
    `;
  }

  if (characterId === 'astro-cat') {
    const cBody = f(fillMap, 'body');
    const cEars = f(fillMap, 'ears');
    const cSuit = f(fillMap, 'suit');
    const cJet = f(fillMap, 'jetpack');

    return `
      <!-- Jetpack Wings & Thrusters -->
      <path data-zone="jetpack" d="M 164 250 L 96 276 L 106 328 L 166 312 Z"
        fill="${cJet}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="jetpack" d="M 292 250 L 360 276 L 350 328 L 290 312 Z"
        fill="${cJet}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Flames -->
      <path d="M 124 326 Q 134 362 146 324 M 310 324 Q 322 362 332 326"
        fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Space Boots & Legs -->
      <path data-zone="suit" d="M 176 340 L 172 396 C 172 414, 214 414, 214 396 L 214 342 Z"
        fill="${cSuit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="suit" d="M 242 342 L 242 396 C 242 414, 284 414, 284 396 L 280 340 Z"
        fill="${cSuit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Space Arms -->
      <path data-zone="suit" d="M 164 246 C 130 242, 118 214, 134 196 C 148 184, 166 206, 174 228 Z"
        fill="${cSuit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="suit" d="M 292 246 C 326 242, 338 214, 322 196 C 308 184, 290 206, 282 228 Z"
        fill="${cSuit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Space Suit Torso -->
      <rect data-zone="suit" x="166" y="232" width="124" height="120" rx="44"
        fill="${cSuit}" stroke="${stroke}" stroke-width="6"/>
      <!-- Chest Star Control -->
      <rect x="198" y="266" width="60" height="40" rx="10" fill="#FFFFFF" stroke="${stroke}" stroke-width="4"/>
      <circle cx="215" cy="286" r="6" fill="${stroke}"/>
      <line x1="229" y1="280" x2="246" y2="280" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
      <line x1="229" y1="292" x2="246" y2="292" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
      <!-- Cat Ears -->
      <polygon data-zone="ears" points="146,126 144,64 194,100" fill="${cEars}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon data-zone="ears" points="310,126 312,64 262,100" fill="${cEars}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Helmet Outer Ring -->
      <circle cx="228" cy="154" r="88" fill="#FFFFFF" stroke="${stroke}" stroke-width="6"/>
      <!-- Cat Head Inside Helmet -->
      <circle data-zone="body" cx="228" cy="158" r="66" fill="${cBody}" stroke="${stroke}" stroke-width="5.5"/>
      <!-- Cat Face Features -->
      <circle cx="204" cy="150" r="10" fill="${stroke}"/>
      <circle cx="252" cy="150" r="10" fill="${stroke}"/>
      <circle cx="207" cy="146" r="3.5" fill="#FFFFFF"/>
      <circle cx="255" cy="146" r="3.5" fill="#FFFFFF"/>
      <polygon points="222,164 234,164 228,172" fill="${stroke}"/>
      <path d="M 212 178 Q 222 186 228 176 Q 234 186 244 178" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Whiskers -->
      <line x1="172" y1="158" x2="192" y2="162" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="170" y1="172" x2="192" y2="170" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="284" y1="158" x2="264" y2="162" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="286" y1="172" x2="264" y2="170" stroke="${stroke}" stroke-width="3.5" stroke-linecap="round"/>
      <!-- Helmet Collar Rim -->
      <rect x="172" y="216" width="112" height="22" rx="11" fill="#FFFFFF" stroke="${stroke}" stroke-width="5"/>
    `;
  }

  if (characterId === 'ghost-rider-cat') {
    const cHead = f(fillMap, 'head');
    const cOutfit = f(fillMap, 'outfit');
    const cFlame = f(fillMap, 'flame');

    return `
      <!-- Flaming Tail on Right -->
      <path data-zone="flame" d="M 294 342 C 334 342, 378 320, 380 278 C 382 248, 358 228, 344 216 C 354 240, 342 252, 326 244 C 334 268, 326 298, 294 316 Z"
        fill="${cFlame}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Flame Crown Above Head -->
      <path data-zone="flame" d="M 164 128 C 148 92, 166 58, 190 78 C 194 42, 224 22, 232 58 C 246 28, 276 42, 270 78 C 294 60, 310 92, 292 128 Z"
        fill="${cFlame}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Biker Boots & Legs -->
      <path data-zone="outfit" d="M 176 348 L 170 402 C 170 416, 212 416, 212 402 L 212 348 Z"
        fill="${cOutfit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="outfit" d="M 244 348 L 244 402 C 244 416, 286 416, 286 402 L 280 348 Z"
        fill="${cOutfit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Biker Sleeves & Gloves -->
      <path data-zone="outfit" d="M 166 250 L 116 292 L 136 330 L 174 298 Z"
        fill="${cOutfit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="122" cy="322" r="18" fill="#FFFFFF" stroke="${stroke}" stroke-width="5"/>
      <path data-zone="outfit" d="M 290 250 L 340 292 L 320 330 L 282 298 Z"
        fill="${cOutfit}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="334" cy="322" r="18" fill="#FFFFFF" stroke="${stroke}" stroke-width="5"/>
      <!-- Biker Jacket Torso -->
      <rect data-zone="outfit" x="164" y="238" width="128" height="122" rx="34"
        fill="${cOutfit}" stroke="${stroke}" stroke-width="6"/>
      <!-- Jacket Lapels & Belt -->
      <polygon points="196,240 228,274 260,240" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round"/>
      <rect x="164" y="324" width="128" height="16" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
      <rect x="214" y="320" width="28" height="24" rx="5" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
      <!-- Cat Ears -->
      <polygon data-zone="head" points="162,138 152,78 202,110" fill="${cHead}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon data-zone="head" points="294,138 304,78 254,110" fill="${cHead}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Cat Head -->
      <ellipse data-zone="head" cx="228" cy="164" rx="68" ry="58"
        fill="${cHead}" stroke="${stroke}" stroke-width="6"/>
      <!-- Cool Biker Shades -->
      <path d="M 166 156 L 216 156 L 210 182 Q 186 190 166 174 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 290 156 L 240 156 L 246 182 Q 270 190 290 174 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/>
      <line x1="216" y1="162" x2="240" y2="162" stroke="${stroke}" stroke-width="5"/>
      <!-- Nose & Confident Smirk -->
      <polygon points="222,188 234,188 228,196" fill="${stroke}"/>
      <path d="M 212 204 Q 228 214 244 202" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  if (characterId === 'happy-robot') {
    const cBody = f(fillMap, 'body');
    const cLimbs = f(fillMap, 'limbs');
    const cVisor = f(fillMap, 'visor');

    return `
      <!-- Antenna -->
      <line x1="228" y1="62" x2="228" y2="90" stroke="${stroke}" stroke-width="5.5" stroke-linecap="round"/>
      <circle data-zone="body" cx="228" cy="54" r="12" fill="${cBody}" stroke="${stroke}" stroke-width="5"/>
      <!-- Robot Legs & Boots -->
      <rect data-zone="limbs" x="174" y="346" width="38" height="62" rx="14" fill="${cLimbs}" stroke="${stroke}" stroke-width="5.5"/>
      <rect data-zone="limbs" x="244" y="346" width="38" height="62" rx="14" fill="${cLimbs}" stroke="${stroke}" stroke-width="5.5"/>
      <!-- Robot Arms & Claws -->
      <path data-zone="limbs" d="M 156 244 L 96 254 C 86 256, 86 292, 102 294 L 158 286 Z"
        fill="${cLimbs}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="94" cy="274" r="16" fill="#FFFFFF" stroke="${stroke}" stroke-width="5"/>
      <path data-zone="limbs" d="M 300 244 L 360 254 C 370 256, 370 292, 354 294 L 298 286 Z"
        fill="${cLimbs}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <circle cx="362" cy="274" r="16" fill="#FFFFFF" stroke="${stroke}" stroke-width="5"/>
      <!-- Robot Torso Armor -->
      <rect data-zone="body" x="156" y="226" width="144" height="128" rx="30"
        fill="${cBody}" stroke="${stroke}" stroke-width="6"/>
      <!-- Chest Gauge -->
      <rect x="192" y="256" width="72" height="46" rx="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
      <circle cx="212" cy="279" r="8" fill="${stroke}"/>
      <line x1="228" y1="273" x2="250" y2="273" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
      <line x1="228" y1="285" x2="250" y2="285" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>
      <!-- Neck -->
      <rect data-zone="limbs" x="206" y="202" width="44" height="28" rx="8" fill="${cLimbs}" stroke="${stroke}" stroke-width="5"/>
      <!-- Ear Bolts -->
      <rect data-zone="limbs" x="138" y="138" width="20" height="36" rx="8" fill="${cLimbs}" stroke="${stroke}" stroke-width="5"/>
      <rect data-zone="limbs" x="298" y="138" width="20" height="36" rx="8" fill="${cLimbs}" stroke="${stroke}" stroke-width="5"/>
      <!-- Robot Head Dome -->
      <rect data-zone="body" x="154" y="90" width="148" height="118" rx="38"
        fill="${cBody}" stroke="${stroke}" stroke-width="6"/>
      <!-- Face Visor Screen -->
      <rect data-zone="visor" x="174" y="132" width="108" height="58" rx="20"
        fill="${cVisor}" stroke="${stroke}" stroke-width="5"/>
      <!-- Cute Glowing Eyes inside Visor -->
      <circle cx="204" cy="158" r="10" fill="#FFFFFF"/>
      <circle cx="252" cy="158" r="10" fill="#FFFFFF"/>
      <path d="M 212 176 Q 228 186 244 176" fill="none" stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  if (characterId === 'clever-fox') {
    const cCoat = f(fillMap, 'coat');

    return `
      <!-- Fluffy Fox Tail on Right -->
      <path data-zone="coat" d="M 278 334 C 336 334, 384 300, 382 254 C 380 220, 348 214, 326 238 C 304 264, 294 298, 274 316 Z"
        fill="${cCoat}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M 352 224 C 368 228, 382 246, 378 272 C 360 272, 348 258, 340 246"
        fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Fox Legs -->
      <path data-zone="coat" d="M 182 340 L 178 402 C 178 414, 212 414, 212 402 L 214 342 Z"
        fill="${cCoat}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <path data-zone="coat" d="M 244 342 L 246 402 C 246 414, 280 414, 280 402 L 274 340 Z"
        fill="${cCoat}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Fox Body -->
      <ellipse data-zone="coat" cx="222" cy="300" rx="68" ry="70"
        fill="${cCoat}" stroke="${stroke}" stroke-width="6"/>
      <!-- White Chest Fur -->
      <path d="M 188 242 Q 222 256 256 242 C 254 290, 240 322, 222 332 C 204 322, 190 290, 188 242 Z"
        fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5" stroke-linejoin="round"/>
      <!-- Fox Ears -->
      <polygon data-zone="coat" points="164,132 146,62 206,102" fill="${cCoat}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <polygon data-zone="coat" points="292,132 310,62 250,102" fill="${cCoat}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
      <!-- Fox Head -->
      <path data-zone="coat" d="M 150 156 C 150 112, 186 94, 228 94 C 270 94, 306 112, 306 156 C 306 196, 264 226, 228 226 C 192 226, 150 196, 150 156 Z"
        fill="${cCoat}" stroke="${stroke}" stroke-width="6" stroke-linejoin="round"/>
      <!-- White Fox Cheeks -->
      <path d="M 152 162 Q 186 168 214 218 Q 168 206 152 162 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="4"/>
      <path d="M 304 162 Q 270 168 242 218 Q 288 206 304 162 Z" fill="#FFFFFF" stroke="${stroke}" stroke-width="4"/>
      <!-- Eyes, Nose & Smile -->
      <circle cx="198" cy="152" r="10" fill="${stroke}"/>
      <circle cx="258" cy="152" r="10" fill="${stroke}"/>
      <circle cx="201" cy="148" r="3.5" fill="#FFFFFF"/>
      <circle cx="261" cy="148" r="3.5" fill="#FFFFFF"/>
      <ellipse cx="228" cy="184" rx="11" ry="8" fill="${stroke}"/>
      <path d="M 214 198 Q 228 210 242 198" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
    `;
  }

  // Default: Power Dog (หมาจอมพลัง)
  const cBody = f(fillMap, 'body');
  const cEars = f(fillMap, 'ears');
  const cCollar = f(fillMap, 'collar');
  const cArms = f(fillMap, 'arms');

  return `
    <!-- Flowing Superhero Cape -->
    <path data-zone="collar" d="M 164 238 L 96 360 Q 150 388 182 362 Z"
      fill="${cCollar}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <path data-zone="collar" d="M 292 238 L 360 360 Q 306 388 274 362 Z"
      fill="${cCollar}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- Hero Legs & Boots -->
    <path data-zone="body" d="M 176 350 L 170 404 C 170 418, 212 418, 212 404 L 212 350 Z"
      fill="${cBody}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <path data-zone="body" d="M 244 350 L 244 404 C 244 418, 286 418, 286 404 L 280 350 Z"
      fill="${cBody}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <!-- Muscular Torso -->
    <ellipse data-zone="body" cx="228" cy="304" rx="74" ry="72"
      fill="${cBody}" stroke="${stroke}" stroke-width="6"/>
    <!-- Chest Star Emblem -->
    <polygon points="228,258 236,276 256,278 240,292 245,312 228,301 211,312 216,292 200,278 220,276"
      fill="#FFFFFF" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>
    <!-- Flexing Left Arm & Glove -->
    <path data-zone="arms" d="M 158 264 C 122 274, 88 258, 92 222 C 95 196, 118 190, 134 202 C 138 220, 140 232, 162 238 Z"
      fill="${cArms}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle data-zone="arms" cx="114" cy="192" r="22" fill="${cArms}" stroke="${stroke}" stroke-width="5.5"/>
    <!-- Flexing Right Arm & Glove -->
    <path data-zone="arms" d="M 298 264 C 334 274, 368 258, 364 222 C 361 196, 338 190, 322 202 C 318 220, 316 232, 294 238 Z"
      fill="${cArms}" stroke="${stroke}" stroke-width="5.5" stroke-linejoin="round"/>
    <circle data-zone="arms" cx="342" cy="192" r="22" fill="${cArms}" stroke="${stroke}" stroke-width="5.5"/>
    <!-- Superhero Collar -->
    <rect data-zone="collar" x="168" y="212" width="120" height="24" rx="12"
      fill="${cCollar}" stroke="${stroke}" stroke-width="5.5"/>
    <circle cx="228" cy="236" r="12" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
    <!-- Floppy Ears (colored via ears zone) -->
    <ellipse data-zone="ears" cx="144" cy="154" rx="28" ry="48" transform="rotate(14 144 154)"
      fill="${cEars}" stroke="${stroke}" stroke-width="6"/>
    <ellipse data-zone="ears" cx="312" cy="154" rx="28" ry="48" transform="rotate(-14 312 154)"
      fill="${cEars}" stroke="${stroke}" stroke-width="6"/>
    <!-- Dog Head -->
    <ellipse data-zone="body" cx="228" cy="146" rx="74" ry="66"
      fill="${cBody}" stroke="${stroke}" stroke-width="6"/>
    <!-- Hero Eye Patches -->
    <circle data-zone="ears" cx="196" cy="144" r="22" fill="${cEars}" stroke="${stroke}" stroke-width="4"/>
    <circle data-zone="ears" cx="260" cy="144" r="22" fill="${cEars}" stroke="${stroke}" stroke-width="4"/>
    <!-- Snout -->
    <ellipse cx="228" cy="174" rx="34" ry="23" fill="#FFFFFF" stroke="${stroke}" stroke-width="4.5"/>
    <!-- Eyes & Sparkles -->
    <circle cx="196" cy="144" r="10.5" fill="${stroke}"/>
    <circle cx="260" cy="144" r="10.5" fill="${stroke}"/>
    <circle cx="199" cy="140" r="3.8" fill="#FFFFFF"/>
    <circle cx="263" cy="140" r="3.8" fill="#FFFFFF"/>
    <!-- Big Nose & Happy Smile -->
    <ellipse cx="228" cy="166" rx="13" ry="9" fill="${stroke}"/>
    <path d="M 212 182 Q 228 196 244 182" fill="none" stroke="${stroke}" stroke-width="4.5" stroke-linecap="round"/>
  `;
}

export function buildIllustrationSvg(characterId, fillMap = null) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 456 456" width="456" height="456">
    <rect x="0" y="0" width="456" height="456" fill="#FFFFFF"/>
    ${getIllustrationInnerMarkup(characterId, fillMap)}
  </svg>`;
}
