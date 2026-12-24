import * as THREE from 'three';

/**
 * Real-time living energy & thruster particle FX for Iron Hero (and any armored flying hero).
 * Adds:
 *  - Breathing / surging Arc Reactor & glowing eyes emissive pulse
 *  - Dynamic thruster PointLight illuminating the metallic armor & paper beneath him
 *  - Live plasma spark particles erupting from PalmJet_L/R & BootJet_L/R bone positions
 *  - Expanding ground thrust shockwave ring on ignition takeoff & touchdown
 */
export function createIronHeroLiveFx(rootGroup, modelScene, zoneMats = {}) {
  const MAX_SPARKS = 54;
  const jetBoneNames = ['PalmJet_L', 'PalmJet_R', 'BootJet_L', 'BootJet_R'];
  const jetBones = [];

  modelScene.traverse((obj) => {
    if (jetBoneNames.includes(obj.name)) {
      jetBones.push(obj);
    }
  });

  // Dynamic thruster color synced to the user's colored A4 sheet
  const thrusterColor = new THREE.Color('#4CC9F0');
  const eyesColor = new THREE.Color('#72EFDD');

  // 1. Live thruster PointLight casting real-time reflections onto metallic armor & paper
  const coreLight = new THREE.PointLight(thrusterColor.getHex(), 0.28, 190, 1.8);
  coreLight.position.set(0, 56, 22);
  rootGroup.add(coreLight);

  const bootLight = new THREE.PointLight(thrusterColor.getHex(), 0.0, 150, 1.8);
  bootLight.position.set(0, 14, 4);
  rootGroup.add(bootLight);

  // 2. Plasma thruster spark emitter (world/root-local Points)
  const positions = new Float32Array(MAX_SPARKS * 3);
  const velocities = new Float32Array(MAX_SPARKS * 3);
  const ages = new Float32Array(MAX_SPARKS);
  const lifetimes = new Float32Array(MAX_SPARKS);
  for (let i = 0; i < MAX_SPARKS; i++) {
    positions[i * 3 + 1] = -999; // hidden at start
    ages[i] = 1;
    lifetimes[i] = 0.5;
  }

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const sparkMat = new THREE.PointsMaterial({
    color: thrusterColor.getHex(),
    size: 4.2,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  rootGroup.add(sparks);

  // 3. Expanding ground thrust shockwave ring at paper surface
  const ringGeo = new THREE.RingGeometry(10, 14.5, 48);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: thrusterColor.getHex(),
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shockRing = new THREE.Mesh(ringGeo, ringMat);
  shockRing.position.y = 1.2;
  rootGroup.add(shockRing);

  let elapsed = 0;
  let mode = 'idle';
  let modeTime = 0;
  let ringPhase = -1; // >=0 while expanding
  let nextSpark = 0;
  let spawnAccum = 0;

  const tmpWorld = new THREE.Vector3();
  const tmpLocal = new THREE.Vector3();
  const tmpQuat = new THREE.Quaternion();
  const tmpDir = new THREE.Vector3();

  function setZoneColor(part, hex) {
    if (!hex) return;
    if (part === 'thrusters') {
      thrusterColor.set(hex);
      coreLight.color.copy(thrusterColor);
      bootLight.color.copy(thrusterColor);
      sparkMat.color.copy(thrusterColor);
      ringMat.color.copy(thrusterColor);
    } else if (part === 'eyes') {
      eyesColor.set(hex);
    }
  }

  function triggerAnimation(animId) {
    const id = (animId || '').toLowerCase();
    if (id.includes('fly') || id.includes('takeoff')) {
      mode = 'fly';
      ringPhase = 0.0;
    } else if (id.includes('repulsor') || id.includes('blast')) {
      mode = 'blast';
      ringPhase = 0.0;
    } else if (id.includes('hover') || id.includes('spin')) {
      mode = 'hover';
      ringPhase = 0.0;
    } else {
      mode = 'idle';
    }
    modeTime = 0;
  }

  function spawnSparkFromBone(bone) {
    const i = nextSpark % MAX_SPARKS;
    nextSpark++;
    bone.getWorldPosition(tmpWorld);
    rootGroup.worldToLocal(tmpWorld);

    // Direction follows bone's +Y axis (pointing out along palm/boot jet plume!)
    bone.getWorldQuaternion(tmpQuat);
    tmpDir.set(0, 1, 0).applyQuaternion(tmpQuat).normalize();
    const rootInvQuat = rootGroup.getWorldQuaternion(new THREE.Quaternion()).invert();
    tmpDir.applyQuaternion(rootInvQuat).normalize();

    const spread = 16;
    positions[i * 3 + 0] = tmpWorld.x + (Math.random() - 0.5) * 3.0;
    positions[i * 3 + 1] = tmpWorld.y + (Math.random() - 0.5) * 3.0;
    positions[i * 3 + 2] = tmpWorld.z + (Math.random() - 0.5) * 3.0;

    const speed = 52 + Math.random() * 48;
    velocities[i * 3 + 0] = tmpDir.x * speed + (Math.random() - 0.5) * spread;
    velocities[i * 3 + 1] = tmpDir.y * speed + (Math.random() - 0.5) * spread;
    velocities[i * 3 + 2] = tmpDir.z * speed + (Math.random() - 0.5) * spread;

    ages[i] = 0;
    lifetimes[i] = 0.24 + Math.random() * 0.26;
  }

  function update(dt) {
    const cDt = Math.min(dt, 0.05);
    elapsed += cDt;
    modeTime += cDt;

    // Auto-return FX state when one-shot clip duration finishes
    if (mode === 'fly' && modeTime > 3.6) mode = 'idle';
    if (mode === 'blast' && modeTime > 2.55) mode = 'idle';
    if (mode === 'hover' && modeTime > 2.8) mode = 'idle';

    // 1. Living breathing pulse on Arc Reactor & glowing eyes (+ thruster plasma flicker!)
    const isActive = mode !== 'idle';
    const eyePulse = isActive
      ? 2.25 + 0.65 * Math.sin(elapsed * 22.0)
      : 1.45 + 0.38 * Math.sin(elapsed * 3.0);
    const thrusterFlicker = isActive
      ? 2.4 + 0.9 * Math.sin(elapsed * 38.0) * Math.cos(elapsed * 19.0)
      : 0.4;

    if (zoneMats.eyes) {
      for (const m of zoneMats.eyes) {
        if ('emissiveIntensity' in m) m.emissiveIntensity = eyePulse;
      }
    }
    if (zoneMats.thrusters) {
      for (const m of zoneMats.thrusters) {
        if ('emissiveIntensity' in m) m.emissiveIntensity = thrusterFlicker;
      }
    }

    // 2. Dynamic thruster lights illuminating armor & paper!
    const flicker = 0.85 + 0.3 * Math.sin(elapsed * 34.0);
    if (isActive) {
      coreLight.intensity = 1.65 * flicker;
      bootLight.intensity = (mode === 'blast' ? 1.4 : 2.6) * flicker;
      // Trigger secondary touchdown shockwave ring during landing of flyTakeoff
      if (mode === 'fly' && modeTime > 2.75 && modeTime < 2.82 && ringPhase < 0) {
        ringPhase = 0.0;
      }
    } else {
      coreLight.intensity = 0.28 + 0.14 * Math.sin(elapsed * 3.0);
      bootLight.intensity = 0.0;
    }

    // 3. Plasma spark particle emitter from live hand & boot thruster bone tips!
    if (isActive && jetBones.length > 0) {
      const rate = mode === 'fly' ? 115 : mode === 'blast' ? 95 : 100;
      spawnAccum += cDt * rate;
      while (spawnAccum >= 1) {
        spawnAccum -= 1;
        const b = jetBones[nextSpark % jetBones.length];
        spawnSparkFromBone(b);
      }
    }

    let anyAlive = false;
    for (let i = 0; i < MAX_SPARKS; i++) {
      if (ages[i] < lifetimes[i]) {
        ages[i] += cDt;
        const k = ages[i] / lifetimes[i];
        if (k >= 1) {
          positions[i * 3 + 1] = -999;
        } else {
          anyAlive = true;
          positions[i * 3 + 0] += velocities[i * 3 + 0] * cDt;
          positions[i * 3 + 1] += velocities[i * 3 + 1] * cDt;
          positions[i * 3 + 2] += velocities[i * 3 + 2] * cDt;
          // Bounce gently off paper surface (Y = 0.8) for realism!
          if (positions[i * 3 + 1] < 0.8) {
            positions[i * 3 + 1] = 0.8;
            velocities[i * 3 + 1] *= -0.35;
            velocities[i * 3 + 0] *= 1.25;
            velocities[i * 3 + 2] *= 1.25;
          }
        }
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkMat.opacity = anyAlive ? 0.9 : 0.0;

    // 4. Expanding ground thrust shockwave ring
    if (ringPhase >= 0) {
      ringPhase += cDt * 1.65;
      if (ringPhase >= 1.0) {
        ringPhase = -1;
        ringMat.opacity = 0.0;
      } else {
        const s = 0.8 + ringPhase * 4.4;
        shockRing.scale.set(s, 1, s);
        ringMat.opacity = (1.0 - ringPhase) * 0.72;
      }
    }

    void tmpLocal;
  }

  function dispose() {
    rootGroup.remove(coreLight);
    rootGroup.remove(bootLight);
    rootGroup.remove(sparks);
    rootGroup.remove(shockRing);
    sparkGeo.dispose();
    sparkMat.dispose();
    ringGeo.dispose();
    ringMat.dispose();
  }

  return { setZoneColor, triggerAnimation, update, dispose };
}
