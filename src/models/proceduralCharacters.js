import * as THREE from 'three';

function makeMat(hex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    name: opts.name || '',
    color: new THREE.Color(hex),
    roughness: opts.roughness ?? 0.52,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
  });
}

function addShadowDisc(root, radius = 34) {
  const geo = new THREE.CircleGeometry(radius, 32);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: 0x1a1c2c,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const disc = new THREE.Mesh(geo, mat);
  disc.position.y = 0.4;
  disc.name = 'ground_shadow';
  root.add(disc);
  return disc;
}

function createStarBadgeMesh(size = 16) {
  const shape = new THREE.Shape();
  const outer = size;
  const inner = size * 0.45;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 2.5, bevelEnabled: true, bevelThickness: 0.8, bevelSize: 0.8 });
  geo.center();
  return new THREE.Mesh(geo, makeMat('#FFD166', { roughness: 0.3, metalness: 0.25 }));
}

function attachSharedController(root, partMaterials, badgeMesh, updateFn, defaultColors) {
  for (const [part, mat] of Object.entries(partMaterials)) {
    if (mat && !mat.name) mat.name = part;
  }
  if (badgeMesh) badgeMesh.name = 'paper_shield';
  const state = {
    currentAnim: 'idle',
    animTime: 0,
    animDuration: 1.4,
    paperTexture: null,
  };

  function setPartColor(part, hex) {
    const mat = partMaterials[part];
    if (mat && hex) {
      mat.color.set(hex);
    }
  }

  function setAllColors(colorsMap) {
    if (!colorsMap) return;
    for (const [part, hex] of Object.entries(colorsMap)) {
      setPartColor(part, hex);
    }
  }

  function setPaperTexture(canvasOrNull) {
    if (!badgeMesh) return;
    if (state.paperTexture) {
      state.paperTexture.dispose();
      state.paperTexture = null;
    }
    if (!canvasOrNull) {
      badgeMesh.visible = false;
      return;
    }
    const tex = new THREE.CanvasTexture(canvasOrNull);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    state.paperTexture = tex;
    badgeMesh.material.map = tex;
    badgeMesh.material.needsUpdate = true;
    badgeMesh.visible = true;
  }

  function playAnimation(animId) {
    state.currentAnim = animId || 'idle';
    state.animTime = 0;
  }

  function update(dt) {
    state.animTime += dt;
    updateFn(dt, state);
  }

  function dispose() {
    if (state.paperTexture) state.paperTexture.dispose();
    root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  }

  setAllColors(defaultColors);

  return {
    group: root,
    isCustomGlb: false,
    setPartColor,
    setAllColors,
    setPaperTexture,
    playAnimation,
    update,
    dispose,
  };
}

/**
 * Builds the hero character: Power Dog (หมาจอมพลัง), ~118 units tall standing on y = 0.
 */
export function buildPowerDog(defaultColors) {
  const root = new THREE.Group();
  root.name = 'power-dog';
  const shadow = addShadowDisc(root, 36);

  const mats = {
    body: makeMat(defaultColors.body || '#F4A261'),
    ears: makeMat(defaultColors.ears || '#8D5524'),
    collar: makeMat(defaultColors.collar || '#E63946'),
    arms: makeMat(defaultColors.arms || '#457B9D'),
  };
  const muzzleMat = makeMat('#FFF1E0', { roughness: 0.65 });
  const darkMat = makeMat('#1E1E24', { roughness: 0.25 });
  const eyeWhiteMat = makeMat('#FFFFFF', { roughness: 0.2 });
  const goldMat = makeMat('#FFD166', { roughness: 0.3, metalness: 0.25 });

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  // Legs + Boots
  const legGeo = new THREE.CapsuleGeometry(8.5, 14, 8, 16);
  const footGeo = new THREE.SphereGeometry(10.5, 16, 12);
  footGeo.scale(1.1, 0.72, 1.35);

  const leftLeg = new THREE.Group();
  leftLeg.position.set(-14, 18, 0);
  const leftLegMesh = new THREE.Mesh(legGeo, mats.body);
  const leftFoot = new THREE.Mesh(footGeo, mats.arms);
  leftFoot.position.set(0, -11, 3);
  leftLeg.add(leftLegMesh, leftFoot);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(14, 18, 0);
  const rightLegMesh = new THREE.Mesh(legGeo, mats.body);
  const rightFoot = new THREE.Mesh(footGeo, mats.arms);
  rightFoot.position.set(0, -11, 3);
  rightLeg.add(rightLegMesh, rightFoot);
  bodyGroup.add(leftLeg, rightLeg);

  // Heroic Torso
  const torsoGeo = new THREE.SphereGeometry(24, 24, 20);
  torsoGeo.scale(1.06, 1.15, 0.92);
  const torso = new THREE.Mesh(torsoGeo, mats.body);
  torso.position.set(0, 44, 0);
  bodyGroup.add(torso);

  // Muscular Chest Pad
  const chestGeo = new THREE.SphereGeometry(18, 20, 16);
  chestGeo.scale(1.05, 0.95, 0.55);
  const chest = new THREE.Mesh(chestGeo, muzzleMat);
  chest.position.set(0, 47, 15);
  bodyGroup.add(chest);

  // Star Emblem on chest
  const starBadge = createStarBadgeMesh(7.5);
  starBadge.position.set(0, 49, 25);
  bodyGroup.add(starBadge);

  // Optional Paper Drawing Projection Shield (toggled by user)
  const paperShield = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  paperShield.position.set(0, 48, 26.8);
  paperShield.visible = false;
  bodyGroup.add(paperShield);

  // Collar + Gold Pendant
  const collar = new THREE.Mesh(new THREE.TorusGeometry(19, 4.2, 12, 28), mats.collar);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 67, 1);
  bodyGroup.add(collar);

  const tag = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 2.5, 18), goldMat);
  tag.rotation.x = Math.PI / 2;
  tag.position.set(0, 63, 21);
  bodyGroup.add(tag);

  // Flowing Hero Cape
  const capePivot = new THREE.Group();
  capePivot.name = 'capePivot';
  capePivot.position.set(0, 66, -15);
  const capeGeo = new THREE.BoxGeometry(38, 44, 2.5);
  const capeMesh = new THREE.Mesh(capeGeo, mats.collar);
  capeMesh.position.set(0, -22, -4);
  capeMesh.rotation.x = 0.24;
  capePivot.add(capeMesh);
  bodyGroup.add(capePivot);

  // Wagging Tail
  const tailPivot = new THREE.Group();
  tailPivot.name = 'tailPivot';
  tailPivot.position.set(0, 32, -21);
  const tailGeo = new THREE.CapsuleGeometry(4.5, 16, 6, 12);
  const tailMesh = new THREE.Mesh(tailGeo, mats.ears);
  tailMesh.position.set(0, 8, -5);
  tailMesh.rotation.x = -0.65;
  tailPivot.add(tailMesh);
  bodyGroup.add(tailPivot);

  // Flexing Hero Arms (with bicep bulge!)
  function createArm(side) {
    const prefix = side < 0 ? 'left' : 'right';
    const pivot = new THREE.Group();
    pivot.name = `${prefix}ArmPivot`;
    pivot.position.set(side * 25, 57, 2);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(6.5, 11, 8, 12), mats.arms);
    upperArm.position.set(side * 6, -5, 0);
    upperArm.rotation.z = side * 0.45;
    pivot.add(upperArm);

    const bicep = new THREE.Mesh(new THREE.SphereGeometry(8.5, 16, 14), mats.arms);
    bicep.name = `${prefix}Bicep`;
    bicep.position.set(side * 8, -2, 2);
    pivot.add(bicep);

    const forearmPivot = new THREE.Group();
    forearmPivot.name = `${prefix}ForearmPivot`;
    forearmPivot.position.set(side * 12, -11, 2);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(6.5, 10, 8, 12), mats.arms);
    forearm.position.set(0, -7, 3);
    forearm.rotation.x = -0.45;
    forearmPivot.add(forearm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(9.5, 16, 14), mats.collar);
    glove.position.set(0, -14, 7);
    forearmPivot.add(glove);

    pivot.add(forearmPivot);
    return { pivot, bicep, forearmPivot };
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);
  bodyGroup.add(leftArm.pivot, rightArm.pivot);

  // Cute Expressive Head
  const headGroup = new THREE.Group();
  headGroup.name = 'headGroup';
  headGroup.position.set(0, 88, 3);
  bodyGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(24.5, 24, 20);
  headGeo.scale(1.08, 0.96, 1.0);
  const headMesh = new THREE.Mesh(headGeo, mats.body);
  headGroup.add(headMesh);

  // Snout
  const snoutGeo = new THREE.SphereGeometry(13.5, 18, 14);
  snoutGeo.scale(1.2, 0.82, 0.95);
  const snout = new THREE.Mesh(snoutGeo, muzzleMat);
  snout.position.set(0, -5, 20);
  headGroup.add(snout);

  // Nose
  const noseGeo = new THREE.SphereGeometry(5.5, 14, 12);
  noseGeo.scale(1.25, 0.85, 0.9);
  const nose = new THREE.Mesh(noseGeo, darkMat);
  nose.position.set(0, -1, 31.5);
  headGroup.add(nose);

  // Hero Eye Patches + Eyes + Highlights
  for (const side of [-1, 1]) {
    const patch = new THREE.Mesh(new THREE.SphereGeometry(8.5, 16, 12), mats.ears);
    patch.scale.set(1.05, 1.15, 0.45);
    patch.position.set(side * 10, 5, 20.5);
    headGroup.add(patch);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(4.6, 14, 12), darkMat);
    eye.position.set(side * 10, 5, 23.5);
    headGroup.add(eye);

    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), eyeWhiteMat);
    sparkle.position.set(side * 10 + 1.4, 6.6, 27.3);
    headGroup.add(sparkle);
  }

  // Floppy Ears
  const earGeo = new THREE.CapsuleGeometry(7.2, 16, 8, 14);
  earGeo.scale(1.15, 1.0, 0.55);

  const leftEarPivot = new THREE.Group();
  leftEarPivot.name = 'leftEarPivot';
  leftEarPivot.position.set(-22, 11, 0);
  const leftEar = new THREE.Mesh(earGeo, mats.ears);
  leftEar.position.set(-4, -10, 0);
  leftEar.rotation.z = -0.32;
  leftEarPivot.add(leftEar);

  const rightEarPivot = new THREE.Group();
  rightEarPivot.name = 'rightEarPivot';
  rightEarPivot.position.set(22, 11, 0);
  const rightEar = new THREE.Mesh(earGeo, mats.ears);
  rightEar.position.set(4, -10, 0);
  rightEar.rotation.z = 0.32;
  rightEarPivot.add(rightEar);

  headGroup.add(leftEarPivot, rightEarPivot);

  // Animation Update Loop
  const updateFn = (_dt, state) => {
    const t = state.animTime;
    const anim = state.currentAnim;

    // Reset base transforms smoothly
    let jumpY = 0;
    let bodyScaleX = 1;
    let bodyScaleY = 1;
    let rotY = 0;
    let armRaise = 0.25 + Math.sin(t * 3) * 0.08;
    let forearmCurl = 0.3;
    let bicepScale = 1;
    let earFlop = Math.sin(t * 3) * 0.06;
    let capeAngle = 0.15 + Math.sin(t * 3.5) * 0.06;
    let tailSpeed = 6;

    if (anim === 'idle') {
      jumpY = Math.sin(t * 2.8) * 1.6;
      bodyScaleY = 1 + Math.sin(t * 2.8) * 0.025;
      bodyScaleX = 1 - Math.sin(t * 2.8) * 0.015;
    } else if (anim === 'jumpFlex') {
      const dur = 1.45;
      const p = Math.min(1, t / dur);
      if (p < 0.18) {
        // Squat anticipation
        const k = p / 0.18;
        bodyScaleY = 1 - 0.22 * Math.sin(k * Math.PI * 0.5);
        bodyScaleX = 1 + 0.18 * Math.sin(k * Math.PI * 0.5);
        armRaise = -0.2;
      } else if (p < 0.72) {
        // High heroic jump + double bicep flex!
        const k = (p - 0.18) / 0.54;
        jumpY = Math.sin(k * Math.PI) * 44;
        armRaise = 1.45;
        forearmCurl = 1.65;
        bicepScale = 1 + 0.45 * Math.sin(k * Math.PI);
        earFlop = 0.45 * Math.sin(k * Math.PI);
        capeAngle = 0.7 + 0.25 * Math.sin(k * Math.PI * 2);
        tailSpeed = 16;
      } else if (p < 1) {
        // Joyful landing squash & bounce
        const k = (p - 0.72) / 0.28;
        bodyScaleY = 1 - 0.16 * Math.sin(k * Math.PI);
        bodyScaleX = 1 + 0.14 * Math.sin(k * Math.PI);
        armRaise = 1.45 * (1 - k) + 0.25 * k;
        forearmCurl = 1.65 * (1 - k) + 0.3 * k;
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'spin') {
      const dur = 1.25;
      const p = Math.min(1, t / dur);
      if (p < 1) {
        jumpY = Math.sin(p * Math.PI) * 32;
        rotY = p * Math.PI * 2;
        armRaise = 1.2;
        capeAngle = 0.85;
        earFlop = 0.35;
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'happy') {
      const dur = 1.3;
      const p = Math.min(1, t / dur);
      if (p < 1) {
        jumpY = Math.abs(Math.sin(p * Math.PI * 3)) * 18;
        tailSpeed = 24;
        earFlop = Math.sin(p * Math.PI * 6) * 0.28;
        armRaise = 0.8 + Math.sin(p * Math.PI * 6) * 0.4;
      } else {
        state.currentAnim = 'idle';
      }
    }

    bodyGroup.position.y = jumpY;
    bodyGroup.scale.set(bodyScaleX, bodyScaleY, bodyScaleX);
    bodyGroup.rotation.y = rotY;

    // Shadow shrinks gently as character jumps higher
    const shadowScale = Math.max(0.5, 1 - jumpY / 90);
    shadow.scale.set(shadowScale, shadowScale, 1);

    // Arms & Biceps
    leftArm.pivot.rotation.z = -armRaise;
    rightArm.pivot.rotation.z = armRaise;
    leftArm.forearmPivot.rotation.z = -forearmCurl;
    rightArm.forearmPivot.rotation.z = forearmCurl;
    leftArm.bicep.scale.setScalar(bicepScale);
    rightArm.bicep.scale.setScalar(bicepScale);

    // Ears, Cape, Tail, Head tilt
    leftEarPivot.rotation.z = -earFlop;
    rightEarPivot.rotation.z = earFlop;
    capePivot.rotation.x = capeAngle;
    tailPivot.rotation.z = Math.sin(t * tailSpeed) * 0.45;
    headGroup.rotation.z = Math.sin(t * 2.1) * 0.05;
  };

  return attachSharedController(root, mats, paperShield, updateFn, defaultColors);
}

/**
 * Builds Mini Dino (ไดโนน้อย), ~115 units tall standing on y = 0.
 */
export function buildMiniDino(defaultColors) {
  const root = new THREE.Group();
  root.name = 'mini-dino';
  const shadow = addShadowDisc(root, 36);

  const mats = {
    body: makeMat(defaultColors.body || '#52B788'),
    belly: makeMat(defaultColors.belly || '#FFE066'),
    spikes: makeMat(defaultColors.spikes || '#FF7B00'),
    accessories: makeMat(defaultColors.accessories || '#8338EC'),
  };
  const darkMat = makeMat('#1E1E24', { roughness: 0.25 });
  const eyeWhiteMat = makeMat('#FFFFFF', { roughness: 0.2 });

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  // Chubby Legs
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(9, 12, 8, 14), mats.body);
    leg.position.set(side * 14, 16, 0);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(11, 14, 12), mats.body);
    foot.scale.set(1.1, 0.7, 1.35);
    foot.position.set(side * 14, 7, 5);
    bodyGroup.add(leg, foot);
  }

  // Round Body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(26, 24, 20), mats.body);
  torso.scale.set(1.0, 1.15, 1.05);
  torso.position.set(0, 44, -2);
  bodyGroup.add(torso);

  // Belly Patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(20, 20, 16), mats.belly);
  belly.scale.set(0.95, 1.05, 0.55);
  belly.position.set(0, 42, 16);
  bodyGroup.add(belly);

  // Paper Texture Badge
  const paperBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  paperBadge.position.set(0, 43, 28);
  paperBadge.visible = false;
  bodyGroup.add(paperBadge);

  // Bandana around neck
  const bandana = new THREE.Mesh(new THREE.TorusGeometry(19, 4.5, 10, 24), mats.accessories);
  bandana.rotation.x = Math.PI / 2;
  bandana.position.set(0, 67, 2);
  bodyGroup.add(bandana);

  // Tail
  const tailPivot = new THREE.Group();
  tailPivot.name = 'tailPivot';
  tailPivot.position.set(0, 28, -22);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(13, 38, 16), mats.body);
  tail.rotation.x = -Math.PI / 2 + 0.35;
  tail.position.set(0, 4, -14);
  tailPivot.add(tail);
  bodyGroup.add(tailPivot);

  // Cute Little T-Rex Arms
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(5, 10, 6, 10), mats.body);
  leftArm.position.set(-22, 52, 14);
  leftArm.rotation.set(0.6, 0, 0.5);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(5, 10, 6, 10), mats.body);
  rightArm.position.set(22, 52, 14);
  rightArm.rotation.set(0.6, 0, -0.5);
  bodyGroup.add(leftArm, rightArm);

  // Head
  const headGroup = new THREE.Group();
  headGroup.name = 'headGroup';
  headGroup.position.set(0, 86, 6);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(23, 22, 18), mats.body);
  head.scale.set(1.0, 0.95, 1.25);
  headGroup.add(head);

  // Eyes
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(4.5, 14, 12), darkMat);
    eye.position.set(side * 12, 6, 21);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 8), eyeWhiteMat);
    sparkle.position.set(side * 12 + 1.2, 7.5, 24.8);
    headGroup.add(eye, sparkle);
  }

  // Cute Crown
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 22, 2);
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(11, 9, 8, 12), mats.accessories);
  crownGroup.add(crownBase);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(3.2, 7, 8), mats.accessories);
    tip.position.set(Math.cos(a) * 8, 6.5, Math.sin(a) * 8);
    crownGroup.add(tip);
  }
  headGroup.add(crownGroup);

  // Back & Head Spikes
  const spikePositions = [
    [0, 17, -14, -0.7],
    [0, 5, -24, -1.1],
    [0, -14, -26, -1.35],
    [0, -32, -25, -1.55],
  ];
  for (const [x, y, z, rx] of spikePositions) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(6, 14, 10), mats.spikes);
    spike.position.set(x, y, z);
    spike.rotation.x = rx;
    headGroup.add(spike);
  }

  const updateFn = (_dt, state) => {
    const t = state.animTime;
    const anim = state.currentAnim;
    let jumpY = 0;
    let rotY = 0;
    let headPitch = 0;

    if (anim === 'idle') {
      jumpY = Math.sin(t * 2.5) * 1.5;
    } else if (anim === 'roarJump') {
      const p = Math.min(1, t / 1.3);
      if (p < 1) {
        jumpY = Math.sin(p * Math.PI) * 38;
        headPitch = -0.35 * Math.sin(p * Math.PI * 2);
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'tailDance') {
      const p = Math.min(1, t / 1.4);
      if (p < 1) {
        jumpY = Math.abs(Math.sin(p * Math.PI * 4)) * 12;
        rotY = Math.sin(p * Math.PI * 4) * 0.35;
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'spin') {
      const p = Math.min(1, t / 1.2);
      if (p < 1) {
        jumpY = Math.sin(p * Math.PI) * 28;
        rotY = p * Math.PI * 2;
      } else {
        state.currentAnim = 'idle';
      }
    }

    bodyGroup.position.y = jumpY;
    bodyGroup.rotation.y = rotY;
    headGroup.rotation.x = headPitch;
    tailPivot.rotation.y = Math.sin(t * (anim === 'tailDance' ? 14 : 4)) * 0.4;
    shadow.scale.setScalar(Math.max(0.5, 1 - jumpY / 90));
  };

  return attachSharedController(root, mats, paperBadge, updateFn, defaultColors);
}

/**
 * Builds Astro Cat (แมวอวกาศ), ~118 units tall standing on y = 0.
 */
export function buildAstroCat(defaultColors) {
  const root = new THREE.Group();
  root.name = 'astro-cat';
  const shadow = addShadowDisc(root, 34);

  const mats = {
    body: makeMat(defaultColors.body || '#FFD166'),
    ears: makeMat(defaultColors.ears || '#FF6B6B'),
    suit: makeMat(defaultColors.suit || '#4EA8DE'),
    jetpack: makeMat(defaultColors.jetpack || '#7209B7'),
  };
  const darkMat = makeMat('#1E1E24', { roughness: 0.25 });
  const eyeWhiteMat = makeMat('#FFFFFF', { roughness: 0.2 });
  const visorMat = makeMat('#BEE9E8', { roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.28 });
  const flameMat = makeMat('#FF9F1C', { emissive: '#FF5400', emissiveIntensity: 0.9 });

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'bodyGroup';
  root.add(bodyGroup);

  // Space Boots
  for (const side of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(7.5, 14, 8, 12), mats.suit);
    leg.position.set(side * 12, 16, 0);
    const boot = new THREE.Mesh(new THREE.SphereGeometry(10, 14, 12), mats.jetpack);
    boot.scale.set(1.05, 0.72, 1.3);
    boot.position.set(side * 12, 7, 3);
    bodyGroup.add(leg, boot);
  }

  // Suit Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(19, 20, 12, 20), mats.suit);
  torso.position.set(0, 44, 0);
  bodyGroup.add(torso);

  // Paper Texture Chest Panel
  const paperPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  paperPanel.position.set(0, 45, 21);
  paperPanel.visible = false;
  bodyGroup.add(paperPanel);

  // Jetpack + Wings + Flames
  const jetpack = new THREE.Group();
  jetpack.position.set(0, 47, -18);
  for (const side of [-1, 1]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 24, 14), mats.jetpack);
    tank.position.set(side * 9, 0, 0);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(16, 14, 3), mats.jetpack);
    wing.position.set(side * 18, 2, -2);
    wing.rotation.z = side * -0.35;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(5, 14, 12), flameMat);
    flame.rotation.x = Math.PI;
    flame.position.set(side * 9, -18, 0);
    jetpack.add(tank, wing, flame);
  }
  bodyGroup.add(jetpack);

  // Space Arms
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(6, 16, 8, 12), mats.suit);
  leftArm.name = 'leftArm';
  leftArm.position.set(-24, 48, 3);
  leftArm.rotation.z = 0.5;
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(6, 16, 8, 12), mats.suit);
  rightArm.name = 'rightArm';
  rightArm.position.set(24, 48, 3);
  rightArm.rotation.z = -0.5;
  bodyGroup.add(leftArm, rightArm);

  // Cat Head + Helmet
  const headGroup = new THREE.Group();
  headGroup.name = 'headGroup';
  headGroup.position.set(0, 86, 0);
  bodyGroup.add(headGroup);

  const catHead = new THREE.Mesh(new THREE.SphereGeometry(21, 22, 18), mats.body);
  headGroup.add(catHead);

  // Cute Cat Ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(8.5, 17, 12), mats.ears);
    ear.position.set(side * 14, 21, 0);
    ear.rotation.z = -side * 0.3;
    headGroup.add(ear);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(4, 12, 10), darkMat);
    eye.position.set(side * 8.5, 3, 18.5);
    const sparkle = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), eyeWhiteMat);
    sparkle.position.set(side * 8.5 + 1.1, 4.3, 21.8);
    headGroup.add(eye, sparkle);
  }

  const catNose = new THREE.Mesh(new THREE.SphereGeometry(2.8, 10, 8), mats.ears);
  catNose.position.set(0, -2, 20.5);
  headGroup.add(catNose);

  // Clear Space Helmet Bubble
  const visor = new THREE.Mesh(new THREE.SphereGeometry(27.5, 24, 20), visorMat);
  headGroup.add(visor);

  const updateFn = (_dt, state) => {
    const t = state.animTime;
    const anim = state.currentAnim;
    let jumpY = 3 + Math.sin(t * 2.4) * 2.5; // gentle zero-G float
    let rotX = 0;
    let rotY = 0;
    let flameScale = 0.65 + Math.sin(t * 18) * 0.15;

    if (anim === 'rocketBoost') {
      const p = Math.min(1, t / 1.4);
      if (p < 1) {
        jumpY = 3 + Math.sin(p * Math.PI) * 52;
        flameScale = 1.6 + Math.sin(t * 30) * 0.35;
        rotY = p * Math.PI * 2;
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'zeroGSpin') {
      const p = Math.min(1, t / 1.3);
      if (p < 1) {
        jumpY = 16 + Math.sin(p * Math.PI) * 28;
        rotX = p * Math.PI * 2;
      } else {
        state.currentAnim = 'idle';
      }
    } else if (anim === 'happy') {
      const p = Math.min(1, t / 1.2);
      if (p < 1) {
        jumpY = 6 + Math.abs(Math.sin(p * Math.PI * 3)) * 16;
        rightArm.rotation.z = -2.2 + Math.sin(p * Math.PI * 6) * 0.45;
      } else {
        rightArm.rotation.z = -0.5;
        state.currentAnim = 'idle';
      }
    }

    bodyGroup.position.y = jumpY;
    bodyGroup.rotation.x = rotX;
    bodyGroup.rotation.y = rotY;
    jetpack.children.forEach((c) => {
      if (c.geometry && c.geometry.type === 'ConeGeometry') {
        c.scale.set(1, flameScale, 1);
      }
    });
    shadow.scale.setScalar(Math.max(0.45, 1 - jumpY / 95));
  };

  return attachSharedController(root, mats, paperPanel, updateFn, defaultColors);
}

export function buildProceduralCharacter(character, colorsMap) {
  switch (character.id) {
    case 'mini-dino':
      return buildMiniDino(colorsMap);
    case 'astro-cat':
      return buildAstroCat(colorsMap);
    case 'power-dog':
    default:
      return buildPowerDog(colorsMap);
  }
}

/**
 * 3D Star Burst particle effect triggered when tapping a character or capturing paper colors.
 */
export function createStarBurst() {
  const group = new THREE.Group();
  const particles = [];
  const palette = ['#FFD166', '#FF6B6B', '#4ECDC4', '#5E60CE', '#FF9F1C'];
  const starGeo = new THREE.OctahedronGeometry(4.2, 0);

  for (let i = 0; i < 14; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: palette[i % palette.length],
      transparent: true,
      opacity: 0,
    });
    const mesh = new THREE.Mesh(starGeo, mat);
    mesh.visible = false;
    group.add(mesh);
    particles.push({
      mesh,
      vel: new THREE.Vector3(),
      life: 0,
      maxLife: 0.75,
    });
  }

  function trigger(originY = 65) {
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const angle = (i / particles.length) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 45 + Math.random() * 45;
      p.mesh.position.set(0, originY, 0);
      p.vel.set(Math.cos(angle) * speed, 35 + Math.random() * 55, Math.sin(angle) * speed);
      p.life = 0;
      p.mesh.visible = true;
      p.mesh.material.opacity = 1;
      p.mesh.scale.setScalar(1);
    }
  }

  function update(dt) {
    for (const p of particles) {
      if (!p.mesh.visible) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= 110 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 7;
      const k = 1 - p.life / p.maxLife;
      p.mesh.material.opacity = k;
      p.mesh.scale.setScalar(0.5 + k * 0.7);
    }
  }

  function dispose() {
    starGeo.dispose();
    for (const p of particles) p.mesh.material.dispose();
  }

  return { group, trigger, update, dispose };
}
