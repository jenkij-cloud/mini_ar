import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BOARD_CONFIG,
  CHARACTERS,
  getCharacterById,
  getDefaultColorsMap,
} from '../data/characters.js';
import { MindArTracker } from '../ar/mindArTracker.js';
import { getCompiledTargetsBuffer } from '../ar/targetCompiler.js';
import {
  extractColorsFromBoard,
  extractZoneColorsFromFlatCanvas,
  preloadCharacterLineartMask,
} from '../ar/colorCapture.js';
import { soundFx } from '../ar/soundFx.js';
import { voiceFx } from '../ar/voiceFx.js';
import { loadCharacterModel } from '../models/characterLoader.js';
import { createStarBurst } from '../models/proceduralCharacters.js';
import { buildColoringSheetSvg } from '../sheets/sheetGenerator.js';
import { buildIllustrationSvg } from '../sheets/illustrations.js';
import { icon } from '../ui/icons.js';

const BRUSH_COLORS = [
  '#E26348',
  '#E8A838',
  '#3E8E72',
  '#4EA8DE',
  '#7B61FF',
  '#F4A261',
  '#8D5524',
  '#FFFFFF',
];

export function mountArView(container, initialCharId) {
  let currentCharacter = getCharacterById(initialCharId);
  let mode = 'camera'; // 'camera' | 'sandbox' | 'photo'
  let autoDetect = false;
  let tiltMode = 'popup'; // 'popup' (~66 deg face-forward) | 'upright' (90 deg)
  let isPinned = false;
  let destroyed = false;
  let rafId = 0;

  let activeModel = null;
  let modelLoadingId = null;
  let currentColors = getDefaultColorsMap(currentCharacter);
  let animIndex = 0;
  let showPaperTexture = false;
  let lastWarpedCanvas = null;
  let isTargetVisible = false;
  let hasRawBoardMatrix = false;
  const latestRawBoardMatrix = new THREE.Matrix4();
  let photoImageEl = null;

  let videoStream = null;
  let mindArTracker = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let sandboxControls = null;
  let boardGroup = null;
  let modelPivot = null;
  let sandboxPaperMesh = null;
  let sandboxDeskMesh = null;
  let starBurst = null;

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const clock = new THREE.Clock();

  container.innerHTML = `
    <div class="ar-shell" id="ar-shell">
      <header class="ar-topbar">
        <div class="ar-topbar-left">
          <a href="#home" class="hud-pill" id="ar-back-btn">
            ${icon('arrowLeft', 16)} กลับหน้าหลัก
          </a>
          <select id="ar-char-select" class="hud-pill ar-char-select" aria-label="เลือกตัวละคร">
            ${CHARACTERS.map(
              (c) => `<option value="${c.id}" ${c.id === currentCharacter.id ? 'selected' : ''}>${c.nameTh}</option>`
            ).join('')}
            <option value="auto">สแกนอัตโนมัติ (ทุกใบงาน)</option>
          </select>
        </div>
        <div class="ar-topbar-right">
          <button type="button" class="hud-pill active" id="mode-camera-btn">
            ${icon('camera', 15)} กล้อง AR
          </button>
          <button type="button" class="hud-pill" id="mode-sandbox-btn">
            ${icon('cube', 15)} โหมด 3D จำลอง
          </button>
          <button type="button" class="hud-pill ${voiceFx.isEnabled() ? 'active' : ''}" id="voice-toggle-btn" title="อ่านคำศัพท์ 2 ภาษา TH/EN">
            ${icon('speech', 15)} <span class="hide-xs">คำศัพท์</span>
          </button>
          <button type="button" class="hud-pill" id="sound-toggle-btn" title="เปิด/ปิดเสียง" aria-label="เปิด/ปิดเสียง">
            ${soundFx.isMuted() ? icon('volumeOff', 16) : icon('volumeOn', 16)}
          </button>
        </div>
      </header>

      <div class="ar-stage" id="ar-stage">
        <video class="ar-video" id="ar-video" playsinline autoplay muted></video>
        <img class="ar-video" id="ar-photo-img" alt="" style="display:none;object-fit:contain" />
        <canvas class="ar-canvas" id="ar-canvas"></canvas>

        <div class="shutter-flash" id="shutter-flash"></div>

        <div class="ar-status-floating" id="ar-status-pill">กำลังเตรียมกล้อง AR...</div>

        <div class="ar-guide-box" id="ar-guide-box">
          <div class="ar-guide-frame">
            <span>ส่องกล้องให้เห็นกรอบลวดลายรอบใบงานครบทั้ง 4 ด้าน</span>
          </div>
        </div>

        <div class="comic-shout" id="comic-shout">พลังหมาจอมพลัง!</div>
        <canvas class="warped-thumb" id="warped-thumb" width="256" height="256" title="ภาพที่สแกนได้จากกระดาษ"></canvas>

        <div class="camera-error-card" id="camera-error-card" style="display:none">
          <div class="camera-error-inner">
            <div style="display:inline-flex;padding:12px;border-radius:16px;background:var(--coral-soft);color:var(--coral);margin-bottom:10px">
              ${icon('camera', 28)}
            </div>
            <h3 style="margin:0 0 8px">ไม่สามารถเปิดกล้องได้</h3>
            <p id="camera-error-msg" style="font-size:0.9rem;color:var(--ink-muted);margin:0 0 18px"></p>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button type="button" class="btn btn-primary" id="err-to-sandbox">
                ${icon('cube', 18)} เล่นในโหมด 3D จำลองแทน (ไม่ต้องใช้กล้อง)
              </button>
              <label class="btn btn-soft" style="cursor:pointer">
                ${icon('photo', 18)} ทดสอบด้วยรูปถ่ายใบงาน
                <input type="file" accept="image/*" id="err-photo-input" hidden />
              </label>
              <button type="button" class="btn btn-outline" id="err-retry-cam">
                ${icon('refresh', 16)} ลองเปิดกล้องอีกครั้ง
              </button>
            </div>
          </div>
        </div>

        <div class="ar-drawer" id="ar-drawer" style="display:none"></div>
      </div>

      <footer class="ar-bottom-hud">
        <div class="ar-controls-row" id="ar-controls-row"></div>
      </footer>

      <div class="modal-backdrop" id="snapshot-modal" style="display:none">
        <div class="modal-card snapshot-modal">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
            <h3 style="margin:0;display:flex;align-items:center;gap:8px">
              ${icon('shutter', 20)} ภาพผลงาน AR ของหนู
            </h3>
            <button type="button" class="btn btn-outline btn-sm" id="snap-close-btn">
              ${icon('close', 15)} ปิด
            </button>
          </div>
          <img id="snapshot-preview-img" class="snapshot-preview-img" alt="AR Snapshot" />
          <div class="snapshot-actions">
            <button type="button" class="btn btn-primary" id="snap-save-btn">
              ${icon('download', 17)} บันทึกรูป PNG
            </button>
            <button type="button" class="btn btn-sage" id="snap-share-btn" style="display:none">
              ${icon('share', 17)} แชร์รูป
            </button>
            <button type="button" class="btn btn-outline" id="snap-retake-btn">
              ${icon('refresh', 16)} ถ่ายใหม่
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  const shellEl = container.querySelector('#ar-shell');
  const stageEl = container.querySelector('#ar-stage');
  const videoEl = container.querySelector('#ar-video');
  const photoImgEl = container.querySelector('#ar-photo-img');
  const canvasEl = container.querySelector('#ar-canvas');
  const flashEl = container.querySelector('#shutter-flash');
  const statusPill = container.querySelector('#ar-status-pill');
  const guideBox = container.querySelector('#ar-guide-box');
  const shoutEl = container.querySelector('#comic-shout');
  const warpedThumb = container.querySelector('#warped-thumb');
  const errCard = container.querySelector('#camera-error-card');
  const errMsg = container.querySelector('#camera-error-msg');
  const drawerEl = container.querySelector('#ar-drawer');
  const controlsRow = container.querySelector('#ar-controls-row');
  const charSelect = container.querySelector('#ar-char-select');
  const modeCamBtn = container.querySelector('#mode-camera-btn');
  const modeSandboxBtn = container.querySelector('#mode-sandbox-btn');
  const voiceBtn = container.querySelector('#voice-toggle-btn');
  const soundBtn = container.querySelector('#sound-toggle-btn');

  const snapModal = container.querySelector('#snapshot-modal');
  const snapPreviewImg = container.querySelector('#snapshot-preview-img');
  const snapSaveBtn = container.querySelector('#snap-save-btn');
  const snapShareBtn = container.querySelector('#snap-share-btn');
  const snapCloseBtn = container.querySelector('#snap-close-btn');
  const snapRetakeBtn = container.querySelector('#snap-retake-btn');

  let lastSnapshotDataUrl = null;
  let envTex = null;
  let shoutTimer = 0;

  function showShout(text) {
    shoutEl.textContent = text;
    shoutEl.classList.add('show');
    clearTimeout(shoutTimer);
    shoutTimer = setTimeout(() => {
      shoutEl.classList.remove('show');
    }, 1350);
  }

  function applyTiltOrientation() {
    if (!modelPivot) return;
    if (mode === 'sandbox' || isPinned) {
      modelPivot.rotation.x = 0;
      modelPivot.rotation.z = 0;
      return;
    }
    modelPivot.rotation.y = 0;
    modelPivot.rotation.z = 0;
    modelPivot.rotation.x = tiltMode === 'popup' ? Math.PI / 2 - 0.42 : Math.PI / 2;
  }

  function triggerModelAnimation(specificAnim = null, speakVocab = true) {
    if (!activeModel) return;
    const anims = currentCharacter.animations;
    const anim = specificAnim || anims[animIndex % anims.length];
    if (!specificAnim) animIndex++;

    activeModel.playAnimation(anim.id);
    starBurst?.trigger(68);
    showShout(anim.shoutTh);

    const aid = anim.id.toLowerCase();
    if (aid.includes('fly') || aid.includes('takeoff') || aid.includes('hover') || aid.includes('rocket') || aid.includes('jet')) {
      soundFx.playJetTakeoff();
    } else if (aid.includes('repulsor') || aid.includes('blast') || aid.includes('beam')) {
      soundFx.playRepulsorBlast();
    } else if (aid.includes('spin')) {
      soundFx.playSpin();
    } else if (aid.includes('jump') || aid.includes('boost')) {
      soundFx.playJumpFlex();
    } else {
      soundFx.playTap();
    }

    if (speakVocab && !soundFx.isMuted() && voiceFx.isEnabled()) {
      voiceFx.speakCharacter(currentCharacter);
    }
  }

  async function ensureCharacterModel(character, forceResetColors = false) {
    if (modelLoadingId === character.id && activeModel) return;
    const isSame = currentCharacter.id === character.id && activeModel;
    if (isSame) return;

    currentCharacter = character;
    preloadCharacterLineartMask(character.id);
    if (!autoDetect) {
      charSelect.value = character.id;
    }
    modelLoadingId = character.id;

    if (forceResetColors || !isSame) {
      currentColors = getDefaultColorsMap(character);
    }

    const loaded = await loadCharacterModel(character, currentColors);
    if (destroyed || modelLoadingId !== character.id) {
      loaded.dispose?.();
      return;
    }

    if (activeModel) {
      modelPivot.remove(activeModel.group);
      activeModel.dispose?.();
    }

    activeModel = loaded;
    activeModel.setAllColors(currentColors);
    if (showPaperTexture && lastWarpedCanvas) {
      activeModel.setPaperTexture(lastWarpedCanvas);
    }
    modelPivot.add(activeModel.group);

    if (mode === 'sandbox') {
      await updateSandboxPaperTexture(character);
    }
    renderBottomControls();
    if (drawerEl.style.display !== 'none') {
      openColorDrawer(drawerEl.dataset.tab || 'palette');
    }
  }

  function initThree() {
    renderer = new THREE.WebGLRenderer({
      canvas: canvasEl,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.02;

    scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.65;
    pmrem.dispose();

    camera = new THREE.PerspectiveCamera(45, 4 / 3, 1, 10000);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe2e8f0, 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.38);
    keyLight.position.set(120, 260, 220);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfcfaf6, 0.48);
    fillLight.position.set(-160, 120, -140);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf1f5f9, 0.58);
    rimLight.position.set(-100, 180, -220);
    scene.add(rimLight);

    boardGroup = new THREE.Group();
    boardGroup.matrixAutoUpdate = false;
    boardGroup.visible = false;
    scene.add(boardGroup);

    modelPivot = new THREE.Group();
    boardGroup.add(modelPivot);

    starBurst = createStarBurst();
    modelPivot.add(starBurst.group);
  }

  async function updateSandboxPaperTexture(character) {
    if (!scene || !sandboxPaperMesh) return;
    const svgStr = buildColoringSheetSvg(character, null, { includeStudentHeader: true, includeQrCode: false });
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
      if (sandboxPaperMesh.material.map) sandboxPaperMesh.material.map.dispose();
      sandboxPaperMesh.material.map = tex;
      sandboxPaperMesh.material.needsUpdate = true;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function setupSandboxScene() {
    isPinned = false;
    if (!sandboxDeskMesh) {
      const deskGeo = new THREE.CircleGeometry(290, 48);
      deskGeo.rotateX(-Math.PI / 2);
      const deskMat = new THREE.MeshStandardMaterial({
        color: 0xe6dfd3,
        roughness: 0.95,
        metalness: 0.0,
      });
      sandboxDeskMesh = new THREE.Mesh(deskGeo, deskMat);
      sandboxDeskMesh.position.set(0, -1.5, -14);
      scene.add(sandboxDeskMesh);
    }
    sandboxDeskMesh.visible = true;

    if (!sandboxPaperMesh) {
      const planeGeo = new THREE.PlaneGeometry(210, 297);
      planeGeo.rotateX(-Math.PI / 2);
      const planeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.85,
        metalness: 0.02,
      });
      sandboxPaperMesh = new THREE.Mesh(planeGeo, planeMat);
      sandboxPaperMesh.position.set(0, -0.5, -14);
      scene.add(sandboxPaperMesh);
    }
    sandboxPaperMesh.visible = true;

    boardGroup.matrixAutoUpdate = true;
    boardGroup.position.set(0, 0, 0);
    boardGroup.rotation.set(0, 0, 0);
    boardGroup.scale.set(1, 1, 1);
    boardGroup.visible = true;
    modelPivot.scale.set(1, 1, 1);
    modelPivot.rotation.set(0, 0, 0);

    camera.fov = 45;
    camera.near = 1;
    camera.far = 4000;
    camera.position.set(0, 145, 225);
    camera.lookAt(0, 48, 0);
    camera.updateProjectionMatrix();

    if (!sandboxControls) {
      sandboxControls = new OrbitControls(camera, canvasEl);
      sandboxControls.enableDamping = true;
      sandboxControls.target.set(0, 48, 0);
      sandboxControls.minDistance = 110;
      sandboxControls.maxDistance = 420;
      sandboxControls.maxPolarAngle = Math.PI / 2 - 0.04;
    }
    sandboxControls.enabled = true;
    sandboxControls.update();
    updateSandboxPaperTexture(currentCharacter);
  }

  function setupCameraBoardOrientation() {
    isPinned = false;
    if (sandboxPaperMesh) sandboxPaperMesh.visible = false;
    if (sandboxDeskMesh) sandboxDeskMesh.visible = false;
    if (sandboxControls) sandboxControls.enabled = false;
    boardGroup.matrixAutoUpdate = false;
    boardGroup.visible = false;
    isTargetVisible = false;
    modelPivot.scale.setScalar(1 / BOARD_CONFIG.TARGET_WIDTH_MM);
    applyTiltOrientation();
  }

  function togglePinMode() {
    if (mode !== 'camera') return;
    isPinned = !isPinned;

    if (isPinned) {
      guideBox.style.display = 'none';
      boardGroup.matrixAutoUpdate = true;
      boardGroup.position.set(0, -150, -860);
      boardGroup.rotation.set(0.16, 0, 0);
      boardGroup.scale.set(520, 520, 520);
      boardGroup.visible = true;
      modelPivot.scale.setScalar(1 / BOARD_CONFIG.TARGET_WIDTH_MM);
      modelPivot.rotation.set(0, 0, 0);
      statusPill.classList.add('found');
      statusPill.textContent = `ปักหมุด ${currentCharacter.nameTh} แล้ว • ลากเพื่อหมุน หรือแตะเล่นท่าได้!`;
      showShout('ปักหมุดไว้บนจอแล้ว!');
    } else {
      boardGroup.matrixAutoUpdate = false;
      boardGroup.scale.set(1, 1, 1);
      modelPivot.scale.setScalar(1 / BOARD_CONFIG.TARGET_WIDTH_MM);
      applyTiltOrientation();
      if (!isTargetVisible) {
        boardGroup.visible = false;
        guideBox.style.display = 'grid';
        statusPill.classList.remove('found');
        statusPill.textContent = 'กำลังค้นหากรอบลวดลายรอบใบงาน...';
      } else {
        statusPill.classList.add('found');
        statusPill.textContent = `เจอ ${currentCharacter.nameTh} แล้ว • แตะตัวละครเลย!`;
      }
    }
    renderBottomControls();
  }

  function syncViewportSizes() {
    if (!renderer || !stageEl) return;
    const stageW = stageEl.clientWidth || window.innerWidth;
    const stageH = stageEl.clientHeight || window.innerHeight;

    if (mode === 'sandbox') {
      canvasEl.style.left = '0px';
      canvasEl.style.top = '0px';
      canvasEl.style.width = `${stageW}px`;
      canvasEl.style.height = `${stageH}px`;
      renderer.setSize(stageW, stageH, false);
      camera.aspect = stageW / stageH;
      camera.updateProjectionMatrix();
      return;
    }

    const mediaW =
      mode === 'photo'
        ? photoImageEl?.naturalWidth || 640
        : videoEl?.videoWidth || 640;
    const mediaH =
      mode === 'photo'
        ? photoImageEl?.naturalHeight || 480
        : videoEl?.videoHeight || 480;

    const scale =
      mode === 'photo'
        ? Math.min(stageW / mediaW, stageH / mediaH)
        : Math.max(stageW / mediaW, stageH / mediaH);

    const dispW = Math.round(mediaW * scale);
    const dispH = Math.round(mediaH * scale);
    const left = Math.round((stageW - dispW) / 2);
    const top = Math.round((stageH - dispH) / 2);

    const targetMedia = mode === 'photo' ? photoImgEl : videoEl;
    targetMedia.style.left = `${left}px`;
    targetMedia.style.top = `${top}px`;
    targetMedia.style.width = `${dispW}px`;
    targetMedia.style.height = `${dispH}px`;

    canvasEl.style.left = `${left}px`;
    canvasEl.style.top = `${top}px`;
    canvasEl.style.width = `${dispW}px`;
    canvasEl.style.height = `${dispH}px`;

    renderer.setSize(dispW, dispH, false);

    const proj = mindArTracker?.getProjectionMatrix();
    if (proj) {
      camera.projectionMatrix.fromArray(proj);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    } else {
      camera.fov = 45;
      camera.near = 10;
      camera.far = 100000;
      camera.aspect = mediaW / mediaH;
      camera.updateProjectionMatrix();
    }
  }

  function stopCameraStream() {
    mindArTracker?.stopVideo();
    if (videoStream) {
      videoStream.getTracks().forEach((t) => t.stop());
      videoStream = null;
    }
    videoEl.srcObject = null;
  }

  async function initTrackerForMedia(width, height) {
    statusPill.classList.remove('found');
    statusPill.textContent = 'กำลังเตรียมระบบจดจำภาพใบงาน...';

    const targetsBuffer = await getCompiledTargetsBuffer((pct) => {
      if (!destroyed && mode !== 'sandbox') {
        statusPill.textContent = `กำลังเตรียมระบบสแกนใบงาน... ${pct}%`;
      }
    });
    if (destroyed) return;

    if (!mindArTracker) {
      mindArTracker = new MindArTracker();
    }

    mindArTracker.init({
      inputWidth: width,
      inputHeight: height,
      targetsBuffer,
      interestedTargetIndex: autoDetect ? -1 : currentCharacter.targetIndex,
      onUpdate: ({ found, character, boardMatrix, rawBoardMatrix }) => {
        if (destroyed || mode !== 'camera') return;
        isTargetVisible = found;
        if (isPinned) return;

        if (found) {
          latestRawBoardMatrix.copy(rawBoardMatrix || boardMatrix);
          hasRawBoardMatrix = true;
          guideBox.style.display = 'none';
          boardGroup.visible = true;
          boardGroup.matrix.copy(boardMatrix);
          statusPill.classList.add('found');
          statusPill.textContent = `เจอ ${character.nameTh} แล้ว • แตะตัวละครเลย!`;
          if (character.id !== currentCharacter.id) {
            ensureCharacterModel(character);
          }
        } else {
          hasRawBoardMatrix = false;
          boardGroup.visible = false;
          guideBox.style.display = 'grid';
          statusPill.classList.remove('found');
          statusPill.textContent = 'กำลังค้นหากรอบลวดลายรอบใบงาน...';
        }
      },
    });
  }

  async function startCameraMode() {
    mode = 'camera';
    shellEl.classList.remove('mode-sandbox');
    modeCamBtn.classList.add('active');
    modeSandboxBtn.classList.remove('active');
    errCard.style.display = 'none';
    photoImgEl.style.display = 'none';
    videoEl.style.display = 'block';
    guideBox.style.display = 'grid';
    statusPill.classList.remove('found');
    statusPill.textContent = 'กำลังขออนุญาตใช้กล้อง...';

    setupCameraBoardOrientation();
    renderBottomControls();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showCameraError(
        'เบราว์เซอร์นี้ไม่รองรับการเปิดกล้อง หรือไม่ได้เปิดผ่าน HTTPS (บนมือถือต้องใช้ HTTPS หรือ localhost)'
      );
      return;
    }

    try {
      stopCameraStream();
      videoStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (destroyed || mode !== 'camera') {
        stopCameraStream();
        return;
      }
      videoEl.srcObject = videoStream;
      await videoEl.play();
      if (videoEl.videoWidth === 0) {
        await new Promise((resolve) => {
          videoEl.addEventListener('loadedmetadata', resolve, { once: true });
        });
      }
      if (destroyed || mode !== 'camera') return;

      await initTrackerForMedia(videoEl.videoWidth, videoEl.videoHeight);
      if (destroyed || mode !== 'camera') return;

      syncViewportSizes();
      await mindArTracker.startVideo(videoEl);
      statusPill.textContent = `ส่องไปที่ใบงาน (${currentCharacter.nameTh})`;
    } catch (err) {
      showCameraError(
        `ไม่สามารถเปิดกล้องหรือโหลดระบบสแกน (${err.message || err.name || 'Error'}) — คุณสามารถสลับไปเล่นโหมด 3D จำลอง หรืออัปโหลดรูปถ่ายใบงานได้ทันที`
      );
    }
  }

  function showCameraError(message) {
    videoEl.style.display = 'none';
    guideBox.style.display = 'none';
    statusPill.textContent = 'เลือกโหมดการใช้งานด้านล่าง';
    errMsg.textContent = message;
    errCard.style.display = 'grid';
  }

  function startSandboxMode() {
    mode = 'sandbox';
    shellEl.classList.add('mode-sandbox');
    stopCameraStream();
    modeCamBtn.classList.remove('active');
    modeSandboxBtn.classList.add('active');
    errCard.style.display = 'none';
    videoEl.style.display = 'none';
    photoImgEl.style.display = 'none';
    guideBox.style.display = 'none';
    warpedThumb.style.display = 'none';
    statusPill.classList.add('found');
    statusPill.textContent = `โหมด 3D จำลอง • แตะตัว ${currentCharacter.nameTh} เพื่อเล่นท่าทาง`;

    setupSandboxScene();
    syncViewportSizes();
    renderBottomControls();
  }

  async function runPhotoTest(file) {
    if (!file) return;
    stopCameraStream();
    mode = 'photo';
    shellEl.classList.remove('mode-sandbox');
    modeCamBtn.classList.remove('active');
    modeSandboxBtn.classList.remove('active');
    errCard.style.display = 'none';
    videoEl.style.display = 'none';
    photoImgEl.style.display = 'block';
    guideBox.style.display = 'none';

    setupCameraBoardOrientation();

    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = url;
      });
      photoImageEl = img;
      photoImgEl.src = url;

      await initTrackerForMedia(img.naturalWidth, img.naturalHeight);
      syncViewportSizes();

      statusPill.textContent = 'กำลังค้นหาใบงานในรูปถ่าย...';
      const res = await mindArTracker.detectStaticImage(
        img,
        autoDetect ? -1 : currentCharacter.targetIndex
      );
      if (res.found) {
        isTargetVisible = true;
        latestRawBoardMatrix.copy(res.rawBoardMatrix || res.boardMatrix);
        hasRawBoardMatrix = true;
        await ensureCharacterModel(res.character);
        boardGroup.matrix.copy(res.boardMatrix);
        boardGroup.visible = true;
        statusPill.classList.add('found');
        statusPill.textContent = `เจอ ${res.character.nameTh} จากรูปถ่าย!`;
        captureColorsFromCurrentTrack();
      } else {
        isTargetVisible = false;
        hasRawBoardMatrix = false;
        boardGroup.visible = false;
        statusPill.classList.remove('found');
        statusPill.textContent = 'ไม่พบกรอบลวดลายใบงานในรูปถ่าย ลองถ่ายให้เห็นครบทั้งกรอบนะ';
      }
      renderBottomControls();
    } catch {
      statusPill.textContent = 'ไม่สามารถอ่านหรือสแกนไฟล์รูปภาพนี้ได้';
    }
  }

  function captureColorsFromCurrentTrack() {
    if (isPinned) {
      showShout('กด "เลิกปักหมุด" เพื่อส่องใบงานก่อนดูดสีนะ');
      return;
    }
    if (!isTargetVisible || !boardGroup?.visible || !activeModel) {
      showShout('ส่องให้เห็นกรอบลวดลายใบงานก่อนนะ!');
      return;
    }
    const sourceMedia = mode === 'photo' ? photoImageEl : videoEl;
    const res = extractColorsFromBoard({
      sourceMedia,
      boardMatrix: hasRawBoardMatrix ? latestRawBoardMatrix : boardGroup.matrix,
      camera,
      character: currentCharacter,
    });

    lastWarpedCanvas = res.warpedCanvas;
    const thumbCtx = warpedThumb.getContext('2d');
    thumbCtx.drawImage(res.warpedCanvas, 0, 0, warpedThumb.width, warpedThumb.height);
    warpedThumb.style.display = 'block';

    currentColors = { ...currentColors, ...res.colors };
    activeModel.setAllColors(currentColors);
    if (showPaperTexture) {
      activeModel.setPaperTexture(lastWarpedCanvas);
    }

    starBurst?.trigger(70);
    soundFx.playCapture();

    if (res.coloredCount > 0) {
      const firstColoredZone = currentCharacter.colorZones.find(
        (z) => res.zoneDetails?.[z.part]?.isColored
      );
      let spokenInfo = '';
      if (firstColoredZone && !soundFx.isMuted() && voiceFx.isEnabled()) {
        const c = voiceFx.speakCapturedColor(res.colors[firstColoredZone.part]);
        spokenInfo = ` (${c.nameTh} • ${c.nameEn})`;
      }
      showShout(`ดูดสีสำเร็จ ${res.coloredCount}/${res.totalZones} ส่วน${spokenInfo}!`);
      triggerModelAnimation(currentCharacter.animations[0], false);
    } else {
      showShout('กระดาษยังขาวอยู่ ลองระบายสีเพิ่มนะ');
    }
  }

  function captureSnapshot() {
    if (!renderer || !stageEl) return;

    // Trigger crisp shutter flash & sound
    soundFx.playShutter();
    flashEl.classList.remove('active');
    void flashEl.offsetWidth;
    flashEl.classList.add('active');

    renderer.render(scene, camera);

    const stageW = Math.max(320, stageEl.clientWidth || 720);
    const stageH = Math.max(240, stageEl.clientHeight || 540);
    const scaleFactor = Math.min(2, 1280 / stageW);
    const outW = Math.round(stageW * scaleFactor);
    const outH = Math.round(stageH * scaleFactor);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d');

    if (mode === 'sandbox') {
      const grad = ctx.createRadialGradient(outW * 0.5, outH * 0.35, 20, outW * 0.5, outH * 0.5, outW * 0.8);
      grad.addColorStop(0, '#FAF6EE');
      grad.addColorStop(1, '#E9E1D2');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outW, outH);
    } else {
      ctx.fillStyle = '#141210';
      ctx.fillRect(0, 0, outW, outH);

      const mediaEl = mode === 'photo' ? photoImgEl : videoEl;
      if (mediaEl && (mediaEl.videoWidth || mediaEl.naturalWidth)) {
        const left = parseFloat(mediaEl.style.left || '0') * scaleFactor;
        const top = parseFloat(mediaEl.style.top || '0') * scaleFactor;
        const w = parseFloat(mediaEl.style.width || String(stageW)) * scaleFactor;
        const h = parseFloat(mediaEl.style.height || String(stageH)) * scaleFactor;
        ctx.drawImage(mediaEl, left, top, w, h);
      }
    }

    // Draw WebGL 3D layer at its exact CSS position
    const glLeft = parseFloat(canvasEl.style.left || '0') * scaleFactor;
    const glTop = parseFloat(canvasEl.style.top || '0') * scaleFactor;
    const glW = parseFloat(canvasEl.style.width || String(stageW)) * scaleFactor;
    const glH = parseFloat(canvasEl.style.height || String(stageH)) * scaleFactor;
    ctx.drawImage(canvasEl, glLeft, glTop, glW, glH);

    // Subtle bottom-right watermark badge
    const badgeText = `ColorAlive AR • ${currentCharacter.nameTh} (${currentCharacter.nameEn})`;
    ctx.font = `600 ${Math.round(14 * scaleFactor)}px Anuphan, sans-serif`;
    const textW = ctx.measureText(badgeText).width;
    const padX = Math.round(14 * scaleFactor);
    const pillH = Math.round(30 * scaleFactor);
    const pillW = textW + padX * 2;
    const pillX = outW - pillW - Math.round(14 * scaleFactor);
    const pillY = outH - pillH - Math.round(14 * scaleFactor);

    ctx.fillStyle = 'rgba(38, 35, 32, 0.78)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.fillStyle = '#FAF7F2';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, pillX + padX, pillY + pillH / 2);

    lastSnapshotDataUrl = outCanvas.toDataURL('image/png');
    snapPreviewImg.src = lastSnapshotDataUrl;

    // Show share button if Web Share API supports file sharing
    if (navigator.canShare) {
      snapShareBtn.style.display = 'inline-flex';
    } else {
      snapShareBtn.style.display = 'none';
    }
    snapModal.style.display = 'grid';
  }

  function openColorDrawer(tab = 'palette') {
    drawerEl.dataset.tab = tab;
    drawerEl.style.display = 'block';

    if (tab === 'pad') {
      let activeBrush = BRUSH_COLORS[0];
      const brushSize = 18;
      drawerEl.innerHTML = `
        <h4>
          <span style="display:inline-flex;align-items:center;gap:6px">
            ${icon('brush', 17)} ระบายสีทดสอบดูดสี
          </span>
          <button type="button" class="btn btn-outline btn-sm" id="close-drawer-btn">
            ${icon('close', 14)} ปิด
          </button>
        </h4>
        <div class="sandbox-pad">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${BRUSH_COLORS.map(
              (c, i) => `
              <button type="button" class="swatch-btn ${i === 0 ? 'selected' : ''}" data-brush="${c}" style="background:${c}"></button>`
            ).join('')}
          </div>
          <canvas id="pad-canvas" width="256" height="256"></canvas>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <button type="button" class="btn btn-primary btn-sm" id="pad-extract-btn">
              ${icon('palette', 15)} ดูดสีเข้าโมเดล
            </button>
            <button type="button" class="btn btn-outline btn-sm" id="pad-clear-btn">
              ${icon('refresh', 14)} ล้างกระดาษ
            </button>
          </div>
        </div>
      `;

      const padCanvas = drawerEl.querySelector('#pad-canvas');
      const padCtx = padCanvas.getContext('2d', { willReadFrequently: true });
      const lineArtOverlay = new Image();

      const drawBlankPad = async () => {
        padCtx.fillStyle = '#FFFFFF';
        padCtx.fillRect(0, 0, 256, 256);
        const svgStr = buildIllustrationSvg(currentCharacter.id, null);
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        await new Promise((resolve) => {
          lineArtOverlay.onload = () => {
            padCtx.drawImage(lineArtOverlay, 0, 0, 256, 256);
            URL.revokeObjectURL(url);
            resolve();
          };
          lineArtOverlay.src = url;
        });
      };
      drawBlankPad();

      let drawing = false;
      let lastPt = null;
      const getPt = (e) => {
        const rect = padCanvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * 256,
          y: ((e.clientY - rect.top) / rect.height) * 256,
        };
      };

      const paintAt = (pt) => {
        padCtx.strokeStyle = activeBrush;
        padCtx.fillStyle = activeBrush;
        padCtx.lineWidth = brushSize;
        padCtx.lineCap = 'round';
        padCtx.beginPath();
        if (lastPt) {
          padCtx.moveTo(lastPt.x, lastPt.y);
          padCtx.lineTo(pt.x, pt.y);
          padCtx.stroke();
        } else {
          padCtx.arc(pt.x, pt.y, brushSize / 2, 0, Math.PI * 2);
          padCtx.fill();
        }
        lastPt = pt;
        if (lineArtOverlay.complete) {
          padCtx.globalCompositeOperation = 'multiply';
          padCtx.drawImage(lineArtOverlay, 0, 0, 256, 256);
          padCtx.globalCompositeOperation = 'source-over';
        }
      };

      padCanvas.addEventListener('pointerdown', (e) => {
        drawing = true;
        lastPt = null;
        padCanvas.setPointerCapture(e.pointerId);
        paintAt(getPt(e));
      });
      padCanvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        paintAt(getPt(e));
      });
      padCanvas.addEventListener('pointerup', () => {
        drawing = false;
        lastPt = null;
      });

      drawerEl.querySelectorAll('[data-brush]').forEach((btn) => {
        btn.addEventListener('click', () => {
          drawerEl.querySelectorAll('[data-brush]').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
          activeBrush = btn.dataset.brush;
        });
      });

      drawerEl.querySelector('#pad-clear-btn').addEventListener('click', drawBlankPad);
      drawerEl.querySelector('#pad-extract-btn').addEventListener('click', () => {
        const extracted = extractZoneColorsFromFlatCanvas(padCanvas, currentCharacter);
        currentColors = { ...currentColors, ...extracted.colors };
        activeModel?.setAllColors(currentColors);
        lastWarpedCanvas = padCanvas;
        if (showPaperTexture) activeModel?.setPaperTexture(padCanvas);
        starBurst?.trigger(70);
        soundFx.playCapture();

        const firstColoredZone = currentCharacter.colorZones.find(
          (z) => extracted.zoneDetails?.[z.part]?.isColored
        );
        let spokenInfo = '';
        if (firstColoredZone && !soundFx.isMuted() && voiceFx.isEnabled()) {
          const c = voiceFx.speakCapturedColor(extracted.colors[firstColoredZone.part]);
          spokenInfo = ` (${c.nameTh} • ${c.nameEn})`;
        }
        showShout(`ดูดสีแล้ว ${extracted.coloredCount}/${extracted.totalZones} ส่วน${spokenInfo}`);
        triggerModelAnimation(currentCharacter.animations[0], false);
      });
    } else {
      drawerEl.innerHTML = `
        <h4>
          <span style="display:inline-flex;align-items:center;gap:6px">
            ${icon('palette', 17)} ปรับสีชิ้นส่วน (${currentCharacter.nameTh})
          </span>
          <button type="button" class="btn btn-outline btn-sm" id="close-drawer-btn">
            ${icon('close', 14)} ปิด
          </button>
        </h4>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${currentCharacter.colorZones
            .map(
              (z) => `
            <label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:0.9rem">
              <span>${z.labelTh}</span>
              <input type="color" data-zone-color="${z.part}" value="${currentColors[z.part] || z.defaultHex}"
                style="width:48px;height:32px;border:none;background:none;cursor:pointer" />
            </label>`
            )
            .join('')}
          <button type="button" class="btn btn-outline btn-sm" id="reset-colors-btn">
            ${icon('refresh', 14)} คืนค่าสีเริ่มต้น
          </button>
        </div>
      `;

      drawerEl.querySelectorAll('[data-zone-color]').forEach((input) => {
        input.addEventListener('input', (e) => {
          const part = e.target.dataset.zoneColor;
          currentColors[part] = e.target.value;
          activeModel?.setPartColor(part, e.target.value);
        });
      });

      drawerEl.querySelector('#reset-colors-btn').addEventListener('click', () => {
        currentColors = getDefaultColorsMap(currentCharacter);
        activeModel?.setAllColors(currentColors);
        openColorDrawer('palette');
      });
    }

    drawerEl.querySelector('#close-drawer-btn').addEventListener('click', () => {
      drawerEl.style.display = 'none';
    });
  }

  function renderBottomControls() {
    const firstAnim = currentCharacter.animations[0];
    const animButtonsHtml = currentCharacter.animations
      .map(
        (a) =>
          `<button type="button" class="hud-pill" data-anim="${a.id}">${icon('sparkles', 14)} ${a.labelTh}</button>`
      )
      .join('');

    controlsRow.innerHTML = `
      ${
        mode === 'camera' || mode === 'photo'
          ? `<button type="button" class="btn btn-primary btn-sm" id="btn-capture-colors">${icon('palette', 15)} ดูดสีจากกระดาษ</button>`
          : `<button type="button" class="btn btn-primary btn-sm" id="btn-open-pad">${icon('brush', 15)} ระบายสีทดสอบ</button>`
      }
      <button type="button" class="btn btn-sage btn-sm" id="btn-snapshot">
        ${icon('shutter', 15)} ถ่ายรูป
      </button>
      ${
        mode === 'camera'
          ? `<button type="button" class="hud-pill ${isPinned ? 'active' : ''}" id="btn-pin-model">
              ${icon('pin', 14)} ${isPinned ? 'เลิกปักหมุด' : 'ปักหมุดโมเดล'}
            </button>
            <button type="button" class="hud-pill ${tiltMode === 'popup' ? 'active' : ''}" id="btn-tilt-mode" title="สลับมุมเอียงตัวละคร">
              ${icon('eye', 14)} ${tiltMode === 'popup' ? 'มุมเงยหน้า' : 'ยืนตรง'}
            </button>`
          : ''
      }
      ${animButtonsHtml}
      <button type="button" class="hud-pill ${showPaperTexture ? 'active' : ''}" id="btn-paper-tex">
        ${icon('layers', 14)} แปะลายเส้น
      </button>
      <button type="button" class="hud-pill" id="btn-palette">
        ${icon('palette', 14)} จานสี
      </button>
      <label class="hud-pill" style="cursor:pointer">
        ${icon('photo', 14)} ทดสอบรูปถ่าย
        <input type="file" accept="image/*" id="hud-photo-input" hidden />
      </label>
    `;

    controlsRow.querySelectorAll('[data-anim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const anim = currentCharacter.animations.find((a) => a.id === btn.dataset.anim) || firstAnim;
        triggerModelAnimation(anim);
      });
    });

    const captureBtn = controlsRow.querySelector('#btn-capture-colors');
    if (captureBtn) {
      captureBtn.addEventListener('click', captureColorsFromCurrentTrack);
    }

    controlsRow.querySelector('#btn-snapshot').addEventListener('click', captureSnapshot);

    const pinBtn = controlsRow.querySelector('#btn-pin-model');
    if (pinBtn) {
      pinBtn.addEventListener('click', togglePinMode);
    }

    const tiltBtn = controlsRow.querySelector('#btn-tilt-mode');
    if (tiltBtn) {
      tiltBtn.addEventListener('click', () => {
        tiltMode = tiltMode === 'popup' ? 'upright' : 'popup';
        applyTiltOrientation();
        renderBottomControls();
      });
    }

    const padBtn = controlsRow.querySelector('#btn-open-pad');
    if (padBtn) {
      padBtn.addEventListener('click', () => {
        if (drawerEl.style.display !== 'none' && drawerEl.dataset.tab === 'pad') {
          drawerEl.style.display = 'none';
        } else {
          openColorDrawer('pad');
        }
      });
    }

    controlsRow.querySelector('#btn-paper-tex').addEventListener('click', (e) => {
      showPaperTexture = !showPaperTexture;
      e.currentTarget.classList.toggle('active', showPaperTexture);
      activeModel?.setPaperTexture(showPaperTexture ? lastWarpedCanvas : null);
    });

    controlsRow.querySelector('#btn-palette').addEventListener('click', () => {
      if (drawerEl.style.display !== 'none' && drawerEl.dataset.tab === 'palette') {
        drawerEl.style.display = 'none';
      } else {
        openColorDrawer('palette');
      }
    });

    controlsRow.querySelector('#hud-photo-input').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (file) runPhotoTest(file);
    });
  }

  // Snapshot modal actions
  const closeSnapModal = () => {
    snapModal.style.display = 'none';
  };
  snapCloseBtn.addEventListener('click', closeSnapModal);
  snapRetakeBtn.addEventListener('click', closeSnapModal);
  snapModal.addEventListener('click', (e) => {
    if (e.target === snapModal) closeSnapModal();
  });

  snapSaveBtn.addEventListener('click', () => {
    if (!lastSnapshotDataUrl) return;
    const a = document.createElement('a');
    a.href = lastSnapshotDataUrl;
    a.download = `ColorAlive-${currentCharacter.id}-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  snapShareBtn.addEventListener('click', async () => {
    if (!lastSnapshotDataUrl || !navigator.share) return;
    try {
      const res = await fetch(lastSnapshotDataUrl);
      const blob = await res.blob();
      const file = new File([blob], `ColorAlive-${currentCharacter.id}.png`, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `ColorAlive AR — ${currentCharacter.nameTh}`,
          text: `มาดูผลงานระบายสี 3 มิติ ${currentCharacter.nameTh} (${currentCharacter.nameEn}) ของหนูสิ!`,
          files: [file],
        });
      }
    } catch {
      // User cancelled share
    }
  });

  let downPos = null;
  let lastDragX = 0;
  let draggingPin = false;

  const onPointerDown = (e) => {
    downPos = { x: e.clientX, y: e.clientY };
    lastDragX = e.clientX;
    if (isPinned && mode === 'camera') {
      draggingPin = true;
    }
  };
  const onPointerMove = (e) => {
    if (!draggingPin || !isPinned || mode !== 'camera' || !modelPivot) return;
    const dx = e.clientX - lastDragX;
    lastDragX = e.clientX;
    modelPivot.rotation.y += dx * 0.012;
  };
  const onPointerUp = (e) => {
    draggingPin = false;
    if (!downPos || !activeModel || !boardGroup?.visible) return;
    const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
    if (dist > 14) return;

    const rect = canvasEl.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(activeModel.group.children, true);
    if (hits.length > 0) {
      triggerModelAnimation();
    }
  };
  canvasEl.addEventListener('pointerdown', onPointerDown);
  canvasEl.addEventListener('pointermove', onPointerMove);
  canvasEl.addEventListener('pointerup', onPointerUp);

  charSelect.addEventListener('change', (e) => {
    if (e.target.value === 'auto') {
      autoDetect = true;
      mindArTracker?.setInterestedTarget(-1);
      if (mode === 'camera' && !isPinned) {
        statusPill.classList.remove('found');
        statusPill.textContent = 'โหมดสแกนอัตโนมัติ • ส่องใบงานไหนก็ได้เลย';
      }
      return;
    }
    autoDetect = false;
    const nextChar = getCharacterById(e.target.value);
    mindArTracker?.setInterestedTarget(nextChar.targetIndex);
    if (mode === 'camera' && !isPinned) {
      isTargetVisible = false;
      boardGroup.visible = false;
      guideBox.style.display = 'grid';
      statusPill.classList.remove('found');
      statusPill.textContent = `ส่องไปที่ใบงาน (${nextChar.nameTh})`;
    }
    ensureCharacterModel(nextChar, true);
  });
  modeCamBtn.addEventListener('click', () => startCameraMode());
  modeSandboxBtn.addEventListener('click', () => startSandboxMode());
  voiceBtn.addEventListener('click', () => {
    const next = !voiceFx.isEnabled();
    voiceFx.setEnabled(next);
    voiceBtn.classList.toggle('active', next);
    if (next && !soundFx.isMuted()) {
      voiceFx.speakCharacter(currentCharacter);
    }
  });
  soundBtn.addEventListener('click', () => {
    const nextMuted = !soundFx.isMuted();
    soundFx.setMuted(nextMuted);
    if (nextMuted) voiceFx.stop();
    soundBtn.innerHTML = nextMuted ? icon('volumeOff', 16) : icon('volumeOn', 16);
  });

  container.querySelector('#err-to-sandbox').addEventListener('click', () => startSandboxMode());
  container.querySelector('#err-retry-cam').addEventListener('click', () => startCameraMode());
  container.querySelector('#err-photo-input').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) runPhotoTest(file);
  });

  const onResize = () => syncViewportSizes();
  window.addEventListener('resize', onResize);

  function animate() {
    if (destroyed) return;
    rafId = requestAnimationFrame(animate);

    const dt = Math.min(0.05, clock.getDelta());
    if (mode === 'sandbox' && sandboxControls) {
      sandboxControls.update();
    }

    activeModel?.update(dt);
    starBurst?.update(dt);
    renderer.render(scene, camera);
  }

  initThree();
  ensureCharacterModel(currentCharacter).then(() => {
    if (destroyed) return;
    animate();
    startCameraMode();
  });

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(shoutTimer);
      voiceFx.stop();
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerup', onPointerUp);
      stopCameraStream();
      mindArTracker?.dispose();
      sandboxControls?.dispose();
      activeModel?.dispose?.();
      starBurst?.dispose?.();
      if (sandboxPaperMesh) {
        sandboxPaperMesh.geometry?.dispose();
        sandboxPaperMesh.material?.map?.dispose();
        sandboxPaperMesh.material?.dispose();
      }
      if (sandboxDeskMesh) {
        sandboxDeskMesh.geometry?.dispose();
        sandboxDeskMesh.material?.dispose();
      }
      envTex?.dispose();
      renderer?.dispose();
    },
  };
}
