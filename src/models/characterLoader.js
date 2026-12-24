import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getDefaultColorsMap } from '../data/characters.js';
import { buildProceduralCharacter } from './proceduralCharacters.js';
import { createIronHeroLiveFx } from './ironHeroLiveFx.js';

const gltfLoader = new GLTFLoader();

async function checkGlbAvailable(url) {
  if (!url) return false;
  try {
    const res = await fetch(url, { method: 'HEAD' });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    // Vite dev/preview returns text/html for missing files via SPA fallback
    if (ct.includes('text/html')) return false;
    return true;
  } catch {
    return false;
  }
}

function addGlbShadowDisc(root, radius = 34) {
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
  root.add(disc);
  return disc;
}

/**
 * Loads a custom Blender/Sketchfab .glb model if present at character.glbUrl,
 * or seamlessly falls back to the articulated procedural 3D character.
 */
export async function loadCharacterModel(character, initialColors = null) {
  const colors = initialColors || getDefaultColorsMap(character);
  const hasGlb = await checkGlbAvailable(character.glbUrl);

  if (!hasGlb) {
    return buildProceduralCharacter(character, colors);
  }

  try {
    const gltf = await gltfLoader.loadAsync(character.glbUrl);
    const root = new THREE.Group();
    root.name = character.id;
    const shadow = addGlbShadowDisc(root, 34);

    const animPivot = new THREE.Group();
    root.add(animPivot);

    const model = gltf.scene;
    // Normalize scale to ~115mm tall resting at y = 0
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 115 / maxDim;
    model.scale.setScalar(scale);

    const scaledBox = new THREE.Box3().setFromObject(model);
    const center = new THREE.Vector3();
    scaledBox.getCenter(center);
    model.position.x -= center.x;
    model.position.z -= center.z;
    model.position.y -= scaledBox.min.y;
    animPivot.add(model);

    // Bind color zones using exact matchMaterials first, falling back to substring match
    const zoneMats = {};
    const zoneConfigs = {};
    for (const z of character.colorZones) {
      zoneMats[z.part] = new Set();
      zoneConfigs[z.part] = z;
    }

    model.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        const mName = (m.name || '').toLowerCase();
        const combined = `${mName} ${(obj.name || '').toLowerCase()}`;
        for (const z of character.colorZones) {
          if (Array.isArray(z.matchMaterials) && z.matchMaterials.length > 0) {
            const exact = z.matchMaterials.some((target) => mName === target.toLowerCase());
            if (exact) zoneMats[z.part].add(m);
          } else if (combined.includes(z.part.toLowerCase())) {
            zoneMats[z.part].add(m);
          }
        }
      }
    });

    const hasEmbeddedAnims = Boolean(gltf.animations?.length);
    const liveFx =
      character.id === 'iron-hero' ? createIronHeroLiveFx(root, model, zoneMats) : null;
    const mixer = hasEmbeddedAnims ? new THREE.AnimationMixer(model) : null;
    const actions = {};
    let idleClip = null;
    if (mixer) {
      for (const clip of gltf.animations) {
        const act = mixer.clipAction(clip);
        actions[clip.name.toLowerCase()] = act;
      }
      idleClip = actions.idle || Object.values(actions)[0] || null;
      if (idleClip) {
        idleClip.setLoop(THREE.LoopRepeat, Infinity);
        idleClip.play();
      }
      mixer.addEventListener('finished', () => {
        if (idleClip && currentAction && currentAction !== idleClip) {
          idleClip.reset().fadeIn(0.18).play();
          currentAction.fadeOut(0.18);
          currentAction = idleClip;
        }
      });
    }

    let currentAction = idleClip;
    const procState = { currentAnim: 'idle', animTime: 0 };

    let paperTex = null;
    const paperBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    paperBadge.position.set(0, 48, 26);
    paperBadge.visible = false;
    animPivot.add(paperBadge);

    function setPartColor(part, hex) {
      const list = zoneMats[part];
      const cfg = zoneConfigs[part];
      if (!list || !hex) return;
      for (const m of list) {
        if (m.color) m.color.set(hex);
        if (cfg?.tintEmissive && m.emissive) {
          m.emissive.set(hex);
        }
      }
      liveFx?.setZoneColor(part, hex);
    }

    function setAllColors(map) {
      if (!map) return;
      for (const [part, hex] of Object.entries(map)) {
        setPartColor(part, hex);
      }
    }

    function setPaperTexture(canvasOrNull) {
      if (paperTex) {
        paperTex.dispose();
        paperTex = null;
      }
      if (!canvasOrNull) {
        paperBadge.visible = false;
        return;
      }
      paperTex = new THREE.CanvasTexture(canvasOrNull);
      paperTex.colorSpace = THREE.SRGBColorSpace;
      paperBadge.material.map = paperTex;
      paperBadge.material.needsUpdate = true;
      paperBadge.visible = true;
    }

    function playAnimation(animId) {
      liveFx?.triggerAnimation(animId);
      if (mixer) {
        const key = (animId || '').toLowerCase();
        const target =
          actions[key] ||
          Object.entries(actions).find(([k]) => k.includes(key))?.[1] ||
          idleClip;
        if (!target) return;
        const isIdle = target === idleClip;
        target.setLoop(isIdle ? THREE.LoopRepeat : THREE.LoopOnce, isIdle ? Infinity : 1);
        target.clampWhenFinished = !isIdle;

        if (target === currentAction) {
          target.reset().play();
          return;
        }
        target.reset().fadeIn(0.16).play();
        if (currentAction) currentAction.fadeOut(0.16);
        currentAction = target;
        return;
      }
      procState.currentAnim = animId || 'idle';
      procState.animTime = 0;
    }

    function update(dt) {
      liveFx?.update(dt);
      if (mixer) {
        mixer.update(dt);
        return;
      }

      // Procedural whole-model animation for static .glb models
      procState.animTime += dt;
      const t = procState.animTime;
      const anim = procState.currentAnim.toLowerCase();

      let jumpY = 0;
      let scaleY = 1;
      let scaleXZ = 1;
      let rotY = 0;
      let tiltZ = 0;

      if (anim === 'idle') {
        jumpY = Math.sin(t * 2.6) * 1.4;
        scaleY = 1 + Math.sin(t * 2.6) * 0.02;
        scaleXZ = 1 - Math.sin(t * 2.6) * 0.012;
        rotY = Math.sin(t * 1.2) * 0.08;
      } else if (anim.includes('jump') || anim.includes('boost')) {
        const p = Math.min(1, t / 1.35);
        if (p < 0.16) {
          const k = p / 0.16;
          scaleY = 1 - 0.18 * Math.sin(k * Math.PI * 0.5);
          scaleXZ = 1 + 0.14 * Math.sin(k * Math.PI * 0.5);
        } else if (p < 0.74) {
          const k = (p - 0.16) / 0.58;
          jumpY = Math.sin(k * Math.PI) * 42;
          rotY = Math.sin(k * Math.PI) * 0.35;
          scaleY = 1 + 0.08 * Math.sin(k * Math.PI);
        } else if (p < 1) {
          const k = (p - 0.74) / 0.26;
          scaleY = 1 - 0.14 * Math.sin(k * Math.PI);
          scaleXZ = 1 + 0.12 * Math.sin(k * Math.PI);
        } else {
          procState.currentAnim = 'idle';
        }
      } else if (anim.includes('spin')) {
        const p = Math.min(1, t / 1.2);
        if (p < 1) {
          jumpY = Math.sin(p * Math.PI) * 30;
          rotY = p * Math.PI * 2;
        } else {
          procState.currentAnim = 'idle';
        }
      } else {
        const p = Math.min(1, t / 1.25);
        if (p < 1) {
          jumpY = Math.abs(Math.sin(p * Math.PI * 3)) * 18;
          tiltZ = Math.sin(p * Math.PI * 6) * 0.12;
        } else {
          procState.currentAnim = 'idle';
        }
      }

      animPivot.position.y = jumpY;
      animPivot.scale.set(scaleXZ, scaleY, scaleXZ);
      animPivot.rotation.set(0, rotY, tiltZ);
      shadow.scale.setScalar(Math.max(0.5, 1 - jumpY / 90));
    }

    function dispose() {
      liveFx?.dispose();
      if (paperTex) paperTex.dispose();
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    setAllColors(colors);

    return {
      group: root,
      isCustomGlb: true,
      setPartColor,
      setAllColors,
      setPaperTexture,
      playAnimation,
      update,
      dispose,
    };
  } catch (err) {
    console.warn(`[ColorAlive] Failed loading ${character.glbUrl}, using procedural fallback:`, err);
    return buildProceduralCharacter(character, colors);
  }
}
