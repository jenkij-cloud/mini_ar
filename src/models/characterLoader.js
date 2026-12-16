import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { getDefaultColorsMap } from '../data/characters.js';
import { buildProceduralCharacter } from './proceduralCharacters.js';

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

/**
 * Loads a custom Blender .glb model if present at character.glbUrl,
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
    root.add(model);

    // Auto-bind color zones by material name or mesh name
    const zoneMats = {};
    for (const z of character.colorZones) {
      zoneMats[z.part] = [];
    }

    model.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        const key = `${m.name || ''} ${obj.name || ''}`.toLowerCase();
        for (const z of character.colorZones) {
          if (key.includes(z.part.toLowerCase())) {
            zoneMats[z.part].push(m);
          }
        }
      }
    });

    const mixer = gltf.animations?.length ? new THREE.AnimationMixer(model) : null;
    const actions = {};
    if (mixer) {
      for (const clip of gltf.animations) {
        actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
      }
      const idleClip = actions.idle || Object.values(actions)[0];
      if (idleClip) idleClip.play();
    }

    let currentAction = actions.idle || Object.values(actions)[0] || null;
    let paperTex = null;
    const paperBadge = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
    );
    paperBadge.position.set(0, 48, 26);
    paperBadge.visible = false;
    root.add(paperBadge);

    function setPartColor(part, hex) {
      const list = zoneMats[part] || [];
      for (const m of list) {
        if (m.color) m.color.set(hex);
      }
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
      if (!mixer) return;
      const target =
        actions[(animId || '').toLowerCase()] ||
        Object.entries(actions).find(([k]) => k.includes((animId || '').toLowerCase()))?.[1] ||
        Object.values(actions)[0];
      if (!target || target === currentAction) {
        if (target) target.reset().play();
        return;
      }
      target.reset().fadeIn(0.2).play();
      if (currentAction) currentAction.fadeOut(0.2);
      currentAction = target;
    }

    function update(dt) {
      if (mixer) mixer.update(dt);
    }

    function dispose() {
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
