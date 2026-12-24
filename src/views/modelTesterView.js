import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  CHARACTERS,
  getCharacterById,
  getDefaultColorsMap,
} from '../data/characters.js';
import { buildProceduralCharacter } from '../models/proceduralCharacters.js';
import { createIronHeroLiveFx } from '../models/ironHeroLiveFx.js';
import { buildColoringSheetSvg } from '../sheets/sheetGenerator.js';
import { soundFx } from '../ar/soundFx.js';
import { icon } from '../ui/icons.js';

export function mountModelTesterView(container) {
  let targetCharacter = CHARACTERS[0];
  let destroyed = false;
  let rafId = 0;

  let loadedRoot = null;
  let loadedMixer = null;
  let loadedClips = [];
  let activeAction = null;
  let liveFx = null;
  let zoneMaterials = {};
  let currentColors = getDefaultColorsMap(targetCharacter);
  let proceduralFallback = null;
  let currentObjectUrl = null;
  let lastReport = null;

  const loader = new GLTFLoader();
  const clock = new THREE.Clock();

  container.innerHTML = `
    <div class="container">
      <div class="section-header" style="margin-bottom:18px">
        <div>
          <span class="hero-kicker" style="margin-bottom:6px">
            ${icon('cube', 14)} เครื่องมือสำหรับผู้สร้างโมเดล
          </span>
          <h2>ทดสอบไฟล์โมเดล Blender (.glb)</h2>
          <p class="section-sub">
            ลากไฟล์ <code>.glb</code> ที่ Export จาก Blender มาวางเพื่อเช็กสเกล จุดเท้า (Origin) ชื่อ Material เปลี่ยนสี และ Animation ก่อนนำไปใส่ในโปรเจกต์
          </p>
        </div>
        <a href="#home" class="btn btn-outline btn-sm">${icon('arrowLeft', 15)} กลับหน้าหลัก</a>
      </div>

      <div class="tester-layout">
        <aside class="tester-sidebar">
          <div>
            <label style="display:block;font-weight:600;font-size:0.86rem;margin-bottom:6px;color:var(--ink-muted)">
              เทียบสเปคตามตัวละคร
            </label>
            <div class="char-switcher" id="tester-char-switcher">
              ${CHARACTERS.map(
                (c, i) => `
                <button type="button" class="switcher-btn ${i === 0 ? 'active' : ''}" data-char="${c.id}">
                  ${c.nameTh}
                </button>`
              ).join('')}
            </div>
          </div>

          <label class="dropzone" id="glb-dropzone">
            <input type="file" accept=".glb,.gltf" id="glb-file-input" hidden />
            <div class="dropzone-icon">${icon('upload', 26)}</div>
            <strong id="dropzone-title">ลากไฟล์ .glb มาวางที่นี่</strong>
            <small>หรือคลิกเพื่อเลือกไฟล์จากเครื่อง (แนะนำไฟล์ไม่เกิน 15 MB)</small>
          </label>

          <button type="button" class="btn btn-soft btn-sm" id="load-sample-btn">
            ${icon('sparkles', 15)} โหลดโมเดลตัวอย่างในเว็บเพื่อเทียบสัดส่วน
          </button>

          <div class="diag-card" id="diag-panel">
            <p style="margin:0;font-size:0.86rem;color:var(--ink-muted)">
              กำลังแสดงโมเดลตัวอย่างของ <strong>${targetCharacter.nameTh}</strong> — ลองลากไฟล์ <code>.glb</code> ของคุณมาวางด้านบนได้เลย
            </p>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <label class="toggle-row" style="flex:1">
              <span>แสดงใบงาน A4</span>
              <span class="toggle-switch">
                <input type="checkbox" id="toggle-ref-sheet" checked />
                <span class="toggle-slider"></span>
              </span>
            </label>
            <label class="toggle-row" style="flex:1">
              <span>แกน XYZ</span>
              <span class="toggle-switch">
                <input type="checkbox" id="toggle-axes" checked />
                <span class="toggle-slider"></span>
              </span>
            </label>
          </div>
        </aside>

        <div class="tester-viewport-wrap">
          <canvas id="tester-canvas" class="tester-canvas"></canvas>
          <div class="tester-viewport-hint">
            ลากเพื่อหมุนมุมมอง • เลื่อนลูกกลิ้งเพื่อซูม • พื้นกระดาษ A4 ยืนที่ Y = 0
          </div>
        </div>
      </div>
    </div>
  `;

  const dropzone = container.querySelector('#glb-dropzone');
  const fileInput = container.querySelector('#glb-file-input');
  const diagPanel = container.querySelector('#diag-panel');
  const canvasEl = container.querySelector('#tester-canvas');
  const toggleSheet = container.querySelector('#toggle-ref-sheet');
  const toggleAxes = container.querySelector('#toggle-axes');

  // Setup Three.js Viewport with Cinema Studio PBR Reflections
  const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.85;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(45, 4 / 3, 1, 3000);
  camera.position.set(110, 140, 210);

  const controls = new OrbitControls(camera, canvasEl);
  controls.enableDamping = true;
  controls.target.set(0, 52, 0);
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x94a3b8, 0.95));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(140, 260, 200);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.85);
  rimLight.position.set(-120, 180, -220);
  scene.add(rimLight);

  const deskMesh = new THREE.Mesh(
    new THREE.CircleGeometry(240, 48).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.95 })
  );
  deskMesh.position.y = -1.2;
  scene.add(deskMesh);

  const sheetMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(210, 297).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 })
  );
  sheetMesh.position.set(0, -0.3, -14);
  scene.add(sheetMesh);

  const axesHelper = new THREE.AxesHelper(90);
  axesHelper.position.y = 0.2;
  scene.add(axesHelper);

  const modelContainer = new THREE.Group();
  scene.add(modelContainer);

  async function updateSheetTexture(char) {
    const svgStr = buildColoringSheetSvg(char, null, { includeStudentHeader: true, includeQrCode: false });
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      const c = document.createElement('canvas');
      c.width = 800;
      c.height = 1131;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, 800, 1131);
      ctx.drawImage(img, 0, 0, 800, 1131);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      if (sheetMesh.material.map) sheetMesh.material.map.dispose();
      sheetMesh.material.map = tex;
      sheetMesh.material.needsUpdate = true;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function clearCurrentModel() {
    if (liveFx) {
      liveFx.dispose();
      liveFx = null;
    }
    if (loadedRoot) {
      modelContainer.remove(loadedRoot);
      loadedRoot.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      loadedRoot = null;
    }
    if (proceduralFallback) {
      modelContainer.remove(proceduralFallback.group);
      proceduralFallback.dispose?.();
      proceduralFallback = null;
    }
    loadedMixer = null;
    loadedClips = [];
    activeAction = null;
    zoneMaterials = {};
  }

  async function loadProceduralSample() {
    currentColors = getDefaultColorsMap(targetCharacter);
    if (targetCharacter.glbUrl) {
      const ok = await inspectGlbFromUrl(
        targetCharacter.glbUrl,
        `${targetCharacter.glbUrl.split('/').pop()} (${targetCharacter.nameTh})`,
        true
      );
      if (ok) return;
    }
    clearCurrentModel();
    proceduralFallback = buildProceduralCharacter(targetCharacter, currentColors);
    modelContainer.add(proceduralFallback.group);
    lastReport = {
      fileName: `โมเดลตัวอย่าง (${targetCharacter.nameTh})`,
      isSample: true,
      rawBox: { minY: 0, maxY: 118, width: 72, height: 118 },
      zoneMatches: Object.fromEntries(targetCharacter.colorZones.map((z) => [z.part, [z.part]])),
      allMaterials: targetCharacter.colorZones.map((z) => z.part),
      clips: targetCharacter.animations.map((a) => a.id),
    };
    renderDiagnostics();
  }

  async function inspectGlbFromUrl(url, displayName, isSample = false) {
    try {
      const gltf = await loader.loadAsync(url);
      if (destroyed) return false;
      clearCurrentModel();

      const rawScene = gltf.scene;
      const rawBox = new THREE.Box3().setFromObject(rawScene);
      const rawSize = new THREE.Vector3();
      rawBox.getSize(rawSize);

      // Normalize exactly like characterLoader.js does
      const root = new THREE.Group();
      const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
      const scale = 115 / maxDim;
      rawScene.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(rawScene);
      const center = new THREE.Vector3();
      scaledBox.getCenter(center);
      rawScene.position.x -= center.x;
      rawScene.position.z -= center.z;
      rawScene.position.y -= scaledBox.min.y;
      root.add(rawScene);
      modelContainer.add(root);
      loadedRoot = root;

      // Inspect materials & meshes
      const matSet = new Set();
      const zoneMatches = {};
      const zoneConfigs = {};
      zoneMaterials = {};
      for (const z of targetCharacter.colorZones) {
        zoneMatches[z.part] = new Set();
        zoneMaterials[z.part] = new Set();
        zoneConfigs[z.part] = z;
      }

      rawScene.traverse((obj) => {
        if (!obj.isMesh || !obj.material) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          const matLabel = m.name || `(mesh:${obj.name || 'unnamed'})`;
          matSet.add(matLabel);
          const mName = (m.name || '').toLowerCase();
          const key = `${mName} ${(obj.name || '').toLowerCase()}`;
          for (const z of targetCharacter.colorZones) {
            if (Array.isArray(z.matchMaterials) && z.matchMaterials.length > 0) {
              if (z.matchMaterials.some((t) => mName === t.toLowerCase())) {
                zoneMatches[z.part].add(matLabel);
                zoneMaterials[z.part].add(m);
              }
            } else if (key.includes(z.part.toLowerCase())) {
              zoneMatches[z.part].add(matLabel);
              zoneMaterials[z.part].add(m);
            }
          }
        }
      });

      loadedClips = gltf.animations || [];
      if (targetCharacter.id === 'iron-hero') {
        liveFx = createIronHeroLiveFx(root, rawScene, zoneMaterials);
        for (const [p, h] of Object.entries(currentColors)) {
          liveFx.setZoneColor(p, h);
        }
      }
      if (loadedClips.length > 0) {
        loadedMixer = new THREE.AnimationMixer(rawScene);
        const idle = loadedClips.find((c) => c.name.toLowerCase() === 'idle') || loadedClips[0];
        activeAction = loadedMixer.clipAction(idle);
        activeAction.play();
      }

      lastReport = {
        fileName: displayName,
        isSample,
        rawBox: {
          minY: rawBox.min.y,
          height: rawSize.y,
          width: rawSize.x,
          depth: rawSize.z,
        },
        zoneMatches: Object.fromEntries(Object.entries(zoneMatches).map(([k, v]) => [k, [...v]])),
        allMaterials: [...matSet],
        clips: loadedClips.map((c) => c.name || 'unnamed'),
      };
      renderDiagnostics();
      return true;
    } catch (err) {
      if (!isSample) {
        diagPanel.innerHTML = `
          <div class="diag-warn">
            <strong>ไม่สามารถเปิดไฟล์นี้ได้</strong><br/>
            <small>${err.message || 'กรุณาตรวจสอบว่าไฟล์ Export เป็น glTF Binary (.glb) ถูกต้อง'}</small>
          </div>
        `;
      }
      return false;
    }
  }

  async function inspectGlbFile(file) {
    if (!file) return;
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    currentObjectUrl = URL.createObjectURL(file);
    await inspectGlbFromUrl(currentObjectUrl, file.name, false);
  }

  function renderDiagnostics() {
    if (!lastReport) return;

    const originOk = Math.abs(lastReport.rawBox.minY) < 0.08;
    const zoneHtml = targetCharacter.colorZones
      .map((z) => {
        const matched = lastReport.zoneMatches[z.part] || [];
        const ok = matched.length > 0;
        const colorVal = currentColors[z.part] || z.defaultHex;
        return `
          <div class="diag-row">
            <div>
              <span class="diag-badge ${ok ? 'ok' : 'warn'}">${ok ? 'พบ' : 'ไม่พบ'}</span>
              <strong><code>${z.part}</code></strong>
              <small style="color:var(--ink-muted)">(${z.labelTh})</small>
            </div>
            <input type="color" data-test-color="${z.part}" value="${colorVal}"
              ${ok ? '' : 'disabled'} title="ลองเปลี่ยนสีส่วน ${z.part}"
              style="width:36px;height:26px;border:none;background:none;cursor:pointer" />
          </div>
        `;
      })
      .join('');

    const clipsHtml =
      lastReport.clips.length > 0
        ? lastReport.clips
            .map(
              (name, i) => `
            <button type="button" class="switcher-btn ${i === 0 ? 'active' : ''}" data-play-clip="${name}">
              ${icon('sparkles', 13)} ${name}
            </button>`
            )
            .join('')
        : '<small style="color:var(--ink-muted)">ไม่พบ Animation Clip ในไฟล์ (เช็กว่าติ๊ก Animations ตอน Export แล้ว)</small>';

    diagPanel.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px">
        <strong style="font-size:0.92rem;word-break:break-all">${lastReport.fileName}</strong>
      </div>

      ${
        !lastReport.isSample
          ? `<div class="diag-meta">
              <span>ขนาดดิบ: ${lastReport.rawBox.width.toFixed(2)} × ${lastReport.rawBox.height.toFixed(2)} × ${lastReport.rawBox.depth.toFixed(2)}</span>
              <span>จุดต่ำสุด min.y: <strong>${lastReport.rawBox.minY.toFixed(3)}</strong> ${
                originOk ? '(อยู่ระดับพื้นดีมาก)' : '(ระบบปรับวางพื้น Y=0 ให้อัตโนมัติ)'
              }</span>
            </div>`
          : ''
      }

      <div style="font-weight:600;font-size:0.84rem;margin:10px 0 6px">
        1. ชื่อ Material / Mesh สำหรับดูดสี (${targetCharacter.nameTh})
      </div>
      <div class="diag-list">${zoneHtml}</div>

      <div style="font-weight:600;font-size:0.84rem;margin:12px 0 6px">
        2. แอนิเมชันที่พบ (${lastReport.clips.length} ท่า)
      </div>
      <div class="char-switcher" id="tester-clips-row">${clipsHtml}</div>

      ${
        lastReport.allMaterials.length > 0
          ? `<details style="margin-top:10px;font-size:0.8rem;color:var(--ink-muted)">
              <summary style="cursor:pointer">ดูรายชื่อ Material ทั้งหมดในไฟล์ (${lastReport.allMaterials.length})</summary>
              <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:4px">
                ${lastReport.allMaterials.map((m) => `<code>${m}</code>`).join(', ')}
              </div>
            </details>`
          : ''
      }
    `;

    diagPanel.querySelectorAll('[data-test-color]').forEach((input) => {
      input.addEventListener('input', (e) => {
        const part = e.target.dataset.testColor;
        const hex = e.target.value;
        currentColors[part] = hex;
        if (proceduralFallback) {
          proceduralFallback.setPartColor(part, hex);
        } else {
          const cfg = targetCharacter.colorZones.find((z) => z.part === part);
          for (const m of zoneMaterials[part] || []) {
            if (m.color) m.color.set(hex);
            if (cfg?.tintEmissive && m.emissive) m.emissive.set(hex);
          }
          liveFx?.setZoneColor(part, hex);
        }
      });
    });

    diagPanel.querySelectorAll('[data-play-clip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clipName = btn.dataset.playClip;
        diagPanel.querySelectorAll('[data-play-clip]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        if (proceduralFallback) {
          proceduralFallback.playAnimation(clipName);
        } else if (loadedMixer) {
          const clip = loadedClips.find((c) => c.name === clipName);
          if (clip) {
            const nextAct = loadedMixer.clipAction(clip);
            nextAct.reset().fadeIn(0.2).play();
            if (activeAction && activeAction !== nextAct) activeAction.fadeOut(0.2);
            activeAction = nextAct;
          }
        }
        liveFx?.triggerAnimation(clipName);
        const cid = clipName.toLowerCase();
        if (cid.includes('fly') || cid.includes('takeoff') || cid.includes('hover') || cid.includes('rocket') || cid.includes('jet')) {
          soundFx.playJetTakeoff();
        } else if (cid.includes('repulsor') || cid.includes('blast') || cid.includes('beam')) {
          soundFx.playRepulsorBlast();
        } else if (cid.includes('spin')) {
          soundFx.playSpin();
        } else if (cid.includes('jump') || cid.includes('boost')) {
          soundFx.playJumpFlex();
        } else {
          soundFx.playTap();
        }
      });
    });
  }

  function resizeViewport() {
    const wrap = canvasEl.parentElement;
    if (!wrap) return;
    const w = wrap.clientWidth || 640;
    const h = wrap.clientHeight || 480;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  // Events
  container.querySelectorAll('#tester-char-switcher .switcher-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      targetCharacter = getCharacterById(btn.dataset.char);
      container.querySelectorAll('#tester-char-switcher .switcher-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      updateSheetTexture(targetCharacter);
      if (lastReport?.isSample) {
        loadProceduralSample();
      } else {
        // Re-evaluate zone matches against newly selected targetCharacter
        inspectGlbFile(fileInput.files?.[0]);
      }
    });
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) inspectGlbFile(file);
  });

  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    const file = e.dataTransfer?.files?.[0];
    if (file) inspectGlbFile(file);
  });

  container.querySelector('#load-sample-btn').addEventListener('click', loadProceduralSample);

  toggleSheet.addEventListener('change', (e) => {
    sheetMesh.visible = e.target.checked;
  });
  toggleAxes.addEventListener('change', (e) => {
    axesHelper.visible = e.target.checked;
  });

  window.addEventListener('resize', resizeViewport);
  resizeViewport();
  updateSheetTexture(targetCharacter);
  loadProceduralSample();

  function animate() {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    controls.update();
    if (loadedMixer) loadedMixer.update(dt);
    if (liveFx) liveFx.update(dt);
    if (proceduralFallback) proceduralFallback.update(dt);
    renderer.render(scene, camera);
  }
  animate();

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeViewport);
      if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
      clearCurrentModel();
      controls.dispose();
      deskMesh.geometry.dispose();
      deskMesh.material.dispose();
      sheetMesh.geometry.dispose();
      sheetMesh.material.map?.dispose();
      sheetMesh.material.dispose();
      axesHelper.dispose();
      envTex.dispose();
      renderer.dispose();
    },
  };
}
