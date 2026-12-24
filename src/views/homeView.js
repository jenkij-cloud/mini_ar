import { CHARACTERS, getDefaultColorsMap } from '../data/characters.js';
import { buildIllustrationSvg } from '../sheets/illustrations.js';
import { icon } from '../ui/icons.js';

export function mountHomeView(container) {
  let activeCategory = 'all';
  let deskCharId = CHARACTERS[0].id;
  let deskColored = true;

  function renderGalleryCards() {
    const filtered =
      activeCategory === 'all'
        ? CHARACTERS
        : CHARACTERS.filter((c) => c.category === activeCategory);

    return filtered
      .map((char) => {
        const lineSvg = buildIllustrationSvg(char.id, null);
        const coloredSvg = buildIllustrationSvg(char.id, getDefaultColorsMap(char));
        const zoneChips = char.colorZones
          .map(
            (z) => `
            <span class="zone-chip">
              <span class="zone-dot" style="background:${z.defaultHex}"></span>
              ${z.labelTh}
            </span>`
          )
          .join('');

        return `
          <article class="worksheet-card">
            <div class="worksheet-thumb" style="background:${char.tintBg || '#FAF7F2'}">
              <span class="thumb-corner-tag">${char.categoryLabelTh}</span>
              <div class="thumb-lineart">${lineSvg}</div>
              <div class="thumb-colored">${coloredSvg}</div>
              <span class="thumb-hover-hint">ชี้เพื่อดูตัวอย่างสี</span>
            </div>

            <div>
              <div class="worksheet-head">
                <h3>${char.nameTh}</h3>
                <span class="worksheet-en">${char.nameEn}</span>
              </div>
              <div class="worksheet-meta" style="margin-top:6px">
                <span>${icon('teacher', 13)} ${char.ageRangeTh}</span>
                <span>${icon('clock', 13)} ${char.durationTh}</span>
              </div>
            </div>

            <p class="worksheet-desc">${char.descriptionTh}</p>
            <div class="zone-dots">${zoneChips}</div>

            <div class="card-actions">
              <a href="#sheet/${char.id}" class="btn btn-soft btn-sm">
                ${icon('printer', 15)} พิมพ์ใบงาน
              </a>
              <a href="#ar/${char.id}" class="btn btn-primary btn-sm">
                ${icon('camera', 15)} สแกน / 3D
              </a>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function updateDeskPreview() {
    const deskChar = CHARACTERS.find((c) => c.id === deskCharId) || CHARACTERS[0];
    const stage = container.querySelector('#desk-stage-svg');
    const titleEl = container.querySelector('#desk-char-title');
    const toggleBtn = container.querySelector('#desk-color-toggle');
    if (stage) {
      stage.innerHTML = buildIllustrationSvg(
        deskChar.id,
        deskColored ? getDefaultColorsMap(deskChar) : null
      );
    }
    if (titleEl) {
      titleEl.textContent = `${deskChar.nameTh} (${deskChar.ageRangeTh})`;
    }
    if (toggleBtn) {
      toggleBtn.innerHTML = deskColored
        ? `${icon('palette', 14)} ดูลายเส้น`
        : `${icon('sparkles', 14)} ดูแบบลงสี`;
    }
    container.querySelectorAll('.mini-switch-pill').forEach((b) => {
      b.classList.toggle('active', b.dataset.deskChar === deskCharId);
    });
  }

  container.innerHTML = `
    <div class="container">
      <section class="hero-editorial">
        <div>
          <span class="hero-kicker">
            ${icon('teacher', 15)} สื่อการสอน AR สำหรับครูและนักเรียน
          </span>
          <h1>
            เปลี่ยนใบงานระบายสี<br/>
            ให้กลายเป็น<span class="hero-highlight">ตัวละคร 3 มิติ</span>มีชีวิต
          </h1>
          <p class="hero-lead">
            พิมพ์ใบงานขนาด A4 ให้นักเรียนระบายสีด้วยดินสอสีหรือสีไม้ตามจินตนาการ แล้วส่องกล้องผ่านเว็บเบราว์เซอร์
            โมเดล 3 มิติจะยืนขึ้นบนกระดาษพร้อมสีที่เด็กระบายเอง โดยไม่ต้องติดตั้งแอปเพิ่มเติม
          </p>

          <div class="hero-meta-row">
            <span class="meta-pill">${icon('printer', 14)} พิมพ์ขาว-ดำเครื่องถ่ายเอกสารได้</span>
            <span class="meta-pill">${icon('camera', 14)} ใช้กล้องมือถือหรือแท็บเล็ต</span>
            <span class="meta-pill">${icon('cube', 14)} มีโหมด 3D จำลองเมื่อไม่มีกล้อง</span>
          </div>

          <div class="hero-actions">
            <a href="#sheet/power-dog" class="btn btn-primary">
              ${icon('printer', 18)} เลือกพิมพ์ใบงาน A4
            </a>
            <a href="#ar/power-dog" class="btn btn-sage">
              ${icon('camera', 18)} เปิดกล้องสแกน AR
            </a>
            <button id="open-blender-guide" class="btn btn-outline" type="button">
              ${icon('book', 17)} คู่มือใส่โมเดล (.glb)
            </button>
          </div>
        </div>

        <div class="hero-desk-wrap">
          <div class="desk-sheet-card">
            <div class="washi-tape"></div>
            <div class="desk-sheet-header">
              <span id="desk-char-title">หมาจอมพลัง (อนุบาล - ป.3)</span>
              <span>ใบงาน A4</span>
            </div>
            <div class="desk-sheet-stage" id="desk-stage-svg">
              ${buildIllustrationSvg(CHARACTERS[0].id, getDefaultColorsMap(CHARACTERS[0]))}
            </div>
            <div class="desk-char-dots">
              <div class="desk-char-pills">
                ${CHARACTERS.map(
                  (c, idx) => `
                  <button type="button" class="mini-switch-pill ${idx === 0 ? 'active' : ''}" data-desk-char="${c.id}">
                    ${c.nameTh}
                  </button>`
                ).join('')}
              </div>
              <button type="button" class="desk-color-toggle" id="desk-color-toggle">
                ${icon('palette', 14)} ดูลายเส้น
              </button>
            </div>
          </div>
        </div>
      </section>

      <section class="section-block">
        <div class="section-header">
          <div>
            <h2>คลังใบงานระบายสี AR</h2>
            <p class="section-sub">เลือกตัวละครที่เหมาะกับหน่วยการเรียนรู้ แล้วพิมพ์แจกนักเรียนได้ทันที</p>
          </div>

          <div class="filter-tabs" role="tablist" aria-label="หมวดหมู่ใบงาน">
            <button type="button" class="filter-tab active" data-filter="all">ทั้งหมด (${CHARACTERS.length})</button>
            <button type="button" class="filter-tab" data-filter="animals">สัตว์น่ารัก</button>
            <button type="button" class="filter-tab" data-filter="adventure">ผจญภัยและอวกาศ</button>
          </div>
        </div>

        <div class="worksheet-grid" id="worksheet-grid">
          ${renderGalleryCards()}
        </div>
      </section>

      <section class="teacher-section" aria-label="คู่มือสำหรับคุณครู">
        <div>
          <span class="hero-kicker" style="background:#FFFFFF;border:1px solid var(--border)">
            ${icon('teacher', 15)} สำหรับคุณครูและผู้จัดกิจกรรม
          </span>
          <h2 style="margin:0 0 6px;font-size:1.45rem">3 ขั้นตอนจัดกิจกรรมในห้องเรียน</h2>
          <p class="section-sub">ออกแบบให้กรอบลวดลายน่ารักอยู่นอกภาพวาด ไม่มีสี่เหลี่ยม QR กวนสายตา เด็กระบายสีเข้มแค่ไหนโมเดลก็ไม่หลุด</p>

          <div class="teacher-steps">
            <div class="teacher-step">
              <div class="step-badge">1</div>
              <div>
                <h4>พิมพ์ใบงาน A4 แจกนักเรียน</h4>
                <p>มีช่องเขียนชื่อ-ชั้น-เลขที่บนหัวกระดาษ พร้อมใช้กับเครื่องถ่ายเอกสารขาว-ดำทั่วไปในโรงเรียน</p>
              </div>
            </div>
            <div class="teacher-step">
              <div class="step-badge">2</div>
              <div>
                <h4>ระบายสีอย่างอิสระในกรอบกลาง</h4>
                <p>นักเรียนเลือกจับคู่สีไม้หรือสีเทียนได้เต็มที่ เพียงเว้นกรอบลวดลายน่ารักที่ขอบกระดาษไว้ให้กล้องสแกน</p>
              </div>
            </div>
            <div class="teacher-step">
              <div class="step-badge">3</div>
              <div>
                <h4>สแกนขึ้นจอ &amp; แตะเล่นท่าทาง</h4>
                <p>ใช้ iPad หรือมือถือครูส่องใบงาน กด "ดูดสีจากกระดาษ" แล้วให้เด็กแตะตัวการ์ตูนให้กระโดดโชว์เพื่อนหน้าชั้น</p>
              </div>
            </div>
          </div>
        </div>

        <aside class="teacher-tips-card">
          <h3>${icon('sparkles', 19)} เคล็ดลับใช้งานในชั้นเรียนให้ลื่นไหล</h3>
          <ul class="checklist">
            <li>
              <span class="checklist-icon">${icon('check', 16)}</span>
              <span>วางใบงานบนโต๊ะที่มีแสงสว่างสม่ำเสมอ ส่องกล้องให้เห็นกรอบลวดลายรอบตัวการ์ตูนครบทั้ง 4 ด้าน</span>
            </li>
            <li>
              <span class="checklist-icon">${icon('check', 16)}</span>
              <span>หากห้องเรียนไม่มีกล้องหรืออินเทอร์เน็ตไม่แรง กดสลับไปที่ <strong>โหมด 3D จำลอง</strong> เพื่อสาธิตขึ้นโปรเจกเตอร์ได้เลย</span>
            </li>
            <li>
              <span class="checklist-icon">${icon('check', 16)}</span>
              <span>คุณครูหรือนักเรียนที่ปั้นโมเดลจาก Blender สามารถนำไฟล์ <code>.glb</code> มาใส่แทนได้อัตโนมัติ</span>
            </li>
          </ul>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
            <a href="#sheet/power-dog" class="btn btn-soft btn-sm">${icon('sheets', 15)} ไปคลังพิมพ์ใบงาน</a>
            <a href="#tester" class="btn btn-outline btn-sm">${icon('upload', 15)} ลากวางทดสอบ .glb</a>
            <button type="button" class="btn btn-outline btn-sm" id="open-blender-guide-2">
              ${icon('book', 15)} คู่มือ Blender
            </button>
          </div>
        </aside>
      </section>
    </div>

    <div id="blender-modal" class="modal-backdrop" style="display:none">
      <div class="modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h3 style="margin:0;display:flex;align-items:center;gap:8px">
            ${icon('cube', 20)} คู่มือนำโมเดลจาก Blender (.glb) มาใช้งาน
          </h3>
          <button id="close-blender-modal" class="btn btn-outline btn-sm" type="button">
            ${icon('close', 16)} ปิด
          </button>
        </div>
        <p style="font-size:0.92rem;color:#6a645b">
          เมื่อปั้นโมเดลเสร็จแล้ว ให้ Export เป็นไฟล์ <code>.glb</code> แล้วนำไปวางในโฟลเดอร์
          <code>public/models/</code> ระบบจะสลับมาใช้โมเดลของคุณแทนโมเดลตัวอย่างให้อัตโนมัติ
        </p>
        <ul style="font-size:0.9rem;padding-left:20px;color:#262320">
          <li><strong>ชื่อไฟล์:</strong> <code>power-dog.glb</code>, <code>mini-dino.glb</code>, <code>astro-cat.glb</code></li>
          <li><strong>จุด Origin:</strong> ตั้งไว้ที่พื้นเท้า (<code>Z = 0</code> ใน Blender) และหันหน้าไปทางแกน <code>-Y</code></li>
          <li><strong>ชื่อ Material / Mesh สำหรับดูดสี:</strong>
            <ul>
              <li>หมาจอมพลัง: <code>body</code>, <code>ears</code>, <code>collar</code>, <code>arms</code></li>
              <li>ไดโนน้อย: <code>body</code>, <code>belly</code>, <code>spikes</code>, <code>accessories</code></li>
              <li>แมวอวกาศ: <code>body</code>, <code>ears</code>, <code>suit</code>, <code>jetpack</code></li>
            </ul>
          </li>
          <li><strong>ชื่อ Animation Clips:</strong> <code>idle</code>, <code>jumpFlex</code>, <code>spin</code>, <code>happy</code></li>
        </ul>
        <pre>public/models/power-dog.glb       → หมาจอมพลัง (Target 0)
public/models/mini-dino.glb       → ไดโนน้อย (Target 1)
public/models/astro-cat.glb       → แมวอวกาศ (Target 2)
public/models/ghost-rider-cat.glb → แมวซิ่งไฟลุก (Target 3)
public/models/happy-robot.glb     → หุ่นยนต์จอมซน (Target 4)
public/models/clever-fox.glb      → จิ้งจอกน้อย (Target 5)
public/models/spider-hero.glb     → ฮีโร่แมงมุม (Target 6)
public/models/iron-hero.glb       → เกราะเหล็กไอรอน (Target 7)</pre>
        <div style="margin-top:14px;display:flex;justify-content:flex-end">
          <a href="#tester" class="btn btn-primary btn-sm" id="modal-to-tester">
            ${icon('upload', 15)} เปิดหน้าลากวางทดสอบไฟล์ .glb ทันที
          </a>
        </div>
      </div>
    </div>
  `;

  // Hero Desk interactive switcher
  container.querySelectorAll('.mini-switch-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      deskCharId = btn.dataset.deskChar;
      updateDeskPreview();
    });
  });

  const colorToggleBtn = container.querySelector('#desk-color-toggle');
  colorToggleBtn.addEventListener('click', () => {
    deskColored = !deskColored;
    updateDeskPreview();
  });

  // Gallery Filter Tabs
  const gridEl = container.querySelector('#worksheet-grid');
  container.querySelectorAll('.filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.dataset.filter;
      container.querySelectorAll('.filter-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      gridEl.innerHTML = renderGalleryCards();
    });
  });

  // Blender Modal
  const modal = container.querySelector('#blender-modal');
  const openBtn1 = container.querySelector('#open-blender-guide');
  const openBtn2 = container.querySelector('#open-blender-guide-2');
  const closeBtn = container.querySelector('#close-blender-modal');

  const openModal = () => {
    modal.style.display = 'grid';
  };
  const closeModal = () => {
    modal.style.display = 'none';
  };

  openBtn1.addEventListener('click', openModal);
  openBtn2.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  return {
    destroy() {
      openBtn1.removeEventListener('click', openModal);
      openBtn2.removeEventListener('click', openModal);
      closeBtn.removeEventListener('click', closeModal);
    },
  };
}
