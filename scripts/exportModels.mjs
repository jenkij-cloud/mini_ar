import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { CHARACTERS, getDefaultColorsMap } from '../src/data/characters.js';
import { buildProceduralCharacter } from '../src/models/proceduralCharacters.js';

// Shim FileReader for GLTFExporter binary export in Node.js
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf;
        this.onloadend?.();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = `data:application/octet-stream;base64,${Buffer.from(buf).toString('base64')}`;
        this.onloadend?.();
      });
    }
  };
}

function quatTrack(nodeName, times, eulers) {
  const values = [];
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (const [rx, ry, rz] of eulers) {
    e.set(rx, ry, rz, 'XYZ');
    q.setFromEuler(e);
    values.push(q.x, q.y, q.z, q.w);
  }
  return new THREE.QuaternionKeyframeTrack(`${nodeName}.quaternion`, times, values);
}

function vecTrack(nodeName, prop, times, vecs) {
  const values = [];
  for (const v of vecs) values.push(v[0], v[1], v[2]);
  return new THREE.VectorKeyframeTrack(`${nodeName}.${prop}`, times, values);
}

function buildDogAnimations() {
  const idle = new THREE.AnimationClip('idle', 1.6, [
    vecTrack('bodyGroup', 'position', [0, 0.8, 1.6], [[0, 0, 0], [0, 1.8, 0], [0, 0, 0]]),
    quatTrack('tailPivot', [0, 0.4, 0.8, 1.2, 1.6], [[0, 0, 0], [0, 0, 0.4], [0, 0, 0], [0, 0, -0.4], [0, 0, 0]]),
    quatTrack('leftArmPivot', [0, 0.8, 1.6], [[0, 0, -0.22], [0, 0, -0.3], [0, 0, -0.22]]),
    quatTrack('rightArmPivot', [0, 0.8, 1.6], [[0, 0, 0.22], [0, 0, 0.3], [0, 0, 0.22]]),
  ]);

  const jumpFlex = new THREE.AnimationClip('jumpFlex', 1.45, [
    vecTrack('bodyGroup', 'position', [0, 0.22, 0.65, 1.05, 1.28, 1.45], [
      [0, 0, 0], [0, -2, 0], [0, 44, 0], [0, 0, 0], [0, -1, 0], [0, 0, 0],
    ]),
    vecTrack('bodyGroup', 'scale', [0, 0.22, 0.65, 1.05, 1.22, 1.45], [
      [1, 1, 1], [1.16, 0.8, 1.16], [0.96, 1.06, 0.96], [1, 1, 1], [1.14, 0.85, 1.14], [1, 1, 1],
    ]),
    quatTrack('leftArmPivot', [0, 0.22, 0.55, 0.95, 1.45], [
      [0, 0, -0.25], [0, 0, 0.2], [0, 0, -1.45], [0, 0, -1.45], [0, 0, -0.25],
    ]),
    quatTrack('rightArmPivot', [0, 0.22, 0.55, 0.95, 1.45], [
      [0, 0, 0.25], [0, 0, -0.2], [0, 0, 1.45], [0, 0, 1.45], [0, 0, 0.25],
    ]),
    quatTrack('leftForearmPivot', [0, 0.45, 0.95, 1.45], [
      [0, 0, -0.3], [0, 0, -1.65], [0, 0, -1.65], [0, 0, -0.3],
    ]),
    quatTrack('rightForearmPivot', [0, 0.45, 0.95, 1.45], [
      [0, 0, 0.3], [0, 0, 1.65], [0, 0, 1.65], [0, 0, 0.3],
    ]),
    vecTrack('leftBicep', 'scale', [0, 0.65, 1.45], [[1, 1, 1], [1.45, 1.45, 1.45], [1, 1, 1]]),
    vecTrack('rightBicep', 'scale', [0, 0.65, 1.45], [[1, 1, 1], [1.45, 1.45, 1.45], [1, 1, 1]]),
    quatTrack('capePivot', [0, 0.65, 1.45], [[0.15, 0, 0], [0.8, 0, 0], [0.15, 0, 0]]),
  ]);

  const spin = new THREE.AnimationClip('spin', 1.2, [
    vecTrack('bodyGroup', 'position', [0, 0.6, 1.2], [[0, 0, 0], [0, 32, 0], [0, 0, 0]]),
    quatTrack('bodyGroup', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, 0], [0, Math.PI * 0.5, 0], [0, Math.PI, 0], [0, Math.PI * 1.5, 0], [0, Math.PI * 2, 0],
    ]),
    quatTrack('leftArmPivot', [0, 0.6, 1.2], [[0, 0, -0.25], [0, 0, -1.2], [0, 0, -0.25]]),
    quatTrack('rightArmPivot', [0, 0.6, 1.2], [[0, 0, 0.25], [0, 0, 1.2], [0, 0, 0.25]]),
  ]);

  const happy = new THREE.AnimationClip('happy', 1.2, [
    vecTrack('bodyGroup', 'position', [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [
      [0, 0, 0], [0, 18, 0], [0, 0, 0], [0, 18, 0], [0, 0, 0], [0, 18, 0], [0, 0, 0],
    ]),
    quatTrack('tailPivot', [0, 0.2, 0.4, 0.6, 0.8, 1.0, 1.2], [
      [0, 0, 0], [0, 0, 0.55], [0, 0, -0.55], [0, 0, 0.55], [0, 0, -0.55], [0, 0, 0.55], [0, 0, 0],
    ]),
  ]);

  return [idle, jumpFlex, spin, happy];
}

function buildDinoAnimations() {
  const idle = new THREE.AnimationClip('idle', 1.6, [
    vecTrack('bodyGroup', 'position', [0, 0.8, 1.6], [[0, 0, 0], [0, 1.6, 0], [0, 0, 0]]),
    quatTrack('tailPivot', [0, 0.4, 0.8, 1.2, 1.6], [[0, 0, 0], [0, 0.35, 0], [0, 0, 0], [0, -0.35, 0], [0, 0, 0]]),
  ]);

  const roarJump = new THREE.AnimationClip('roarJump', 1.3, [
    vecTrack('bodyGroup', 'position', [0, 0.65, 1.3], [[0, 0, 0], [0, 38, 0], [0, 0, 0]]),
    quatTrack('headGroup', [0, 0.4, 0.85, 1.3], [[0, 0, 0], [-0.35, 0, 0], [-0.25, 0, 0], [0, 0, 0]]),
  ]);

  const tailDance = new THREE.AnimationClip('tailDance', 1.4, [
    vecTrack('bodyGroup', 'position', [0, 0.35, 0.7, 1.05, 1.4], [
      [0, 0, 0], [0, 12, 0], [0, 0, 0], [0, 12, 0], [0, 0, 0],
    ]),
    quatTrack('bodyGroup', [0, 0.35, 0.7, 1.05, 1.4], [
      [0, 0, 0], [0, 0.35, 0], [0, 0, 0], [0, -0.35, 0], [0, 0, 0],
    ]),
    quatTrack('tailPivot', [0, 0.35, 0.7, 1.05, 1.4], [
      [0, 0, 0], [0, 0.55, 0], [0, -0.55, 0], [0, 0.55, 0], [0, 0, 0],
    ]),
  ]);

  const spin = new THREE.AnimationClip('spin', 1.2, [
    vecTrack('bodyGroup', 'position', [0, 0.6, 1.2], [[0, 0, 0], [0, 28, 0], [0, 0, 0]]),
    quatTrack('bodyGroup', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, 0], [0, Math.PI * 0.5, 0], [0, Math.PI, 0], [0, Math.PI * 1.5, 0], [0, Math.PI * 2, 0],
    ]),
  ]);

  return [idle, roarJump, tailDance, spin];
}

function buildCatAnimations() {
  const idle = new THREE.AnimationClip('idle', 1.8, [
    vecTrack('bodyGroup', 'position', [0, 0.9, 1.8], [[0, 2, 0], [0, 5.5, 0], [0, 2, 0]]),
  ]);

  const rocketBoost = new THREE.AnimationClip('rocketBoost', 1.4, [
    vecTrack('bodyGroup', 'position', [0, 0.7, 1.4], [[0, 3, 0], [0, 54, 0], [0, 3, 0]]),
    quatTrack('bodyGroup', [0, 0.35, 0.7, 1.05, 1.4], [
      [0, 0, 0], [0, Math.PI * 0.5, 0], [0, Math.PI, 0], [0, Math.PI * 1.5, 0], [0, Math.PI * 2, 0],
    ]),
  ]);

  const zeroGSpin = new THREE.AnimationClip('zeroGSpin', 1.3, [
    vecTrack('bodyGroup', 'position', [0, 0.65, 1.3], [[0, 12, 0], [0, 42, 0], [0, 12, 0]]),
    quatTrack('bodyGroup', [0, 0.325, 0.65, 0.975, 1.3], [
      [0, 0, 0], [Math.PI * 0.5, 0, 0], [Math.PI, 0, 0], [Math.PI * 1.5, 0, 0], [Math.PI * 2, 0, 0],
    ]),
  ]);

  const happy = new THREE.AnimationClip('happy', 1.2, [
    vecTrack('bodyGroup', 'position', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 4, 0], [0, 20, 0], [0, 4, 0], [0, 20, 0], [0, 4, 0],
    ]),
    quatTrack('rightArm', [0, 0.3, 0.6, 0.9, 1.2], [
      [0, 0, -0.5], [0, 0, -2.3], [0, 0, -1.7], [0, 0, -2.3], [0, 0, -0.5],
    ]),
  ]);

  return [idle, rocketBoost, zeroGSpin, happy];
}

async function run() {
  const exporter = new GLTFExporter();
  const outDir = path.resolve('public/models');
  fs.mkdirSync(outDir, { recursive: true });

  const targets = [
    { id: 'power-dog', getAnims: buildDogAnimations },
    { id: 'mini-dino', getAnims: buildDinoAnimations },
    { id: 'astro-cat', getAnims: buildCatAnimations },
  ];

  for (const t of targets) {
    const char = CHARACTERS.find((c) => c.id === t.id);
    const built = buildProceduralCharacter(char, getDefaultColorsMap(char));
    const root = built.group;

    // Strip runtime helper meshes (ground_shadow & paper_shield) before exporting clean .glb
    const toRemove = [];
    root.traverse((obj) => {
      if (obj.name === 'ground_shadow' || obj.name === 'paper_shield') {
        toRemove.push(obj);
      }
    });
    toRemove.forEach((obj) => obj.parent?.remove(obj));

    const animations = t.getAnims();
    const arrayBuffer = await exporter.parseAsync(root, {
      binary: true,
      animations,
    });

    const outPath = path.join(outDir, `${t.id}.glb`);
    fs.writeFileSync(outPath, Buffer.from(arrayBuffer));
    console.log(`Exported ${outPath} (${arrayBuffer.byteLength} bytes, ${animations.length} animations)`);
    built.dispose?.();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
