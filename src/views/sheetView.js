import { CHARACTERS, getCharacterById } from '../data/characters.js';
import {
  buildColoringSheetSvg,
  downloadSheetPng,
  downloadSheetSvg,
  printSheet,
} from '../sheets/sheetGenerator.js';
import { icon } from '../ui/icons.js';

const CRAYON_PALETTE = [
  '#FFFFFF',
  '#E26348',
  '#E8A838',
  '#3E8E72',
  '#4EA8DE',
  '#7B61FF',
  '#F4A261',
  '#8D5524',
];

export function mountSheetView(container, characterId) {
  const character = getCharacterById(characterId);
  let fillColors = {};
  let includeStudentHeader = true;
  let includeQrCode = true;
  let testerOpen = false;

  function render() {
    const switcherHtml = CHARACTERS.map(
      (c) => `
      <button type="button" class="switcher-btn ${c.id === character.id ? 'active' : ''}" data-char="${c.id}">
        ${c.nameTh}
      </button>`
    ).join('');

    const crayonRowsHtml = character.colorZones
      .map((zone) => {
        const current = fillColors[zone.part] || '#FFFFFF';
        const swatches = CRAYON_PALETTE.map(
          (hex) => `
          <button
            type="button"
            class="swatch-btn ${current.toUpperCase() === hex ? 'selected' : ''}"
            style="background:${hex}"
            data-part="${zone.part}"
            data-hex="${hex}"
            title="${zone.labelTh}: ${hex}"
          ></button>`
        ).join('');
        return `
          <div class="crayon-row">
            <span><strong>${zone.labelTh}</strong></span>
            <div class="swatch-group">${swatches}</div>
          </div>
        `;
      })
      .join('');

    const sheetOptions = { includeStudentHeader, includeQrCode };
    const sheetSvg = buildColoringSheetSvg(
      character,
      Object.keys(fillColors).length > 0 ? fillColors : null,
      sheetOptions
    );

    container.innerHTML = `
      <div class="container">
        <div class="sheet-studio">
          <aside class="sheet-controls no-print">
            <div>
              <span class="hero-kicker" style="margin-bottom:8px">
                ${icon('sheets', 14)} จัดเตรียมใบงาน A4
              </span>
              <h2 style="margin:0 0 4px;font-size:1.35rem">${character.nameTh}</h2>
              <p style="margin:0;font-size:0.86rem;color:var(--ink-muted)">
                ${character.learningGoalTh || character.descriptionTh}
              </p>
            </div>

            <div>
              <div style="font-weight:600;font-size:0.86rem;margin-bottom:8px;color:var(--ink-muted)">
                เลือกแบบใบงาน
              </div>
              <div class="char-switcher">${switcherHtml}</div>
            </div>

            <label class="toggle-row">
              <span>ใส่ช่องชื่อ-ชั้นนักเรียนบนใบงาน</span>
              <span class="toggle-switch">
                <input type="checkbox" id="toggle-student-header" ${includeStudentHeader ? 'checked' : ''} />
                <span class="toggle-slider"></span>
              </span>
            </label>

            <label class="toggle-row">
              <span>แสดง QR ลิงก์เปิดกล้องบนหัวใบงาน</span>
              <span class="toggle-switch">
                <input type="checkbox" id="toggle-qr-header" ${includeQrCode ? 'checked' : ''} />
                <span class="toggle-slider"></span>
              </span>
            </label>

            <div style="display:flex;flex-direction:column;gap:8px">
              <button id="btn-print" type="button" class="btn btn-primary">
                ${icon('printer', 18)} สั่งพิมพ์กระดาษ A4
              </button>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <button id="btn-dl-png" type="button" class="btn btn-soft btn-sm">
                  ${icon('download', 15)} ไฟล์ PNG
                </button>
                <button id="btn-dl-svg" type="button" class="btn btn-outline btn-sm">
                  ${icon('file', 15)} ไฟล์ SVG
                </button>
              </div>
              <a href="#ar/${character.id}" class="btn btn-sage">
                ${icon('camera', 18)} เปิดหน้าสแกน AR
              </a>
            </div>

            <details class="crayon-accordion" ${testerOpen ? 'open' : ''}>
              <summary>
                <span style="display:inline-flex;align-items:center;gap:7px">
                  ${icon('sliders', 16)} ทดลองลงสีบนหน้าจอ (ทดสอบสแกน)
                </span>
                ${icon('chevronRight', 16)}
              </summary>
              <div class="crayon-tester">
                <small style="color:var(--ink-muted);font-size:0.8rem">
                  คุณครูสามารถลองลงสีบนหน้าจอคอมแล้วนำมือถือมาส่องหน้าจอเพื่อทดสอบระบบดูดสีได้ทันที
                </small>
                ${crayonRowsHtml}
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px">
                  <button id="btn-fill-demo" type="button" class="btn btn-soft btn-sm">
                    ${icon('palette', 14)} ลงสีตัวอย่าง
                  </button>
                  <button id="btn-reset-blank" type="button" class="btn btn-outline btn-sm">
                    ${icon('refresh', 14)} ล้างเป็นขาว-ดำ
                  </button>
                </div>
                <button id="btn-export-mind" type="button" class="btn btn-outline btn-sm" style="margin-top:4px">
                  ${icon('download', 14)} สร้างไฟล์ coloralive.mind
                </button>
              </div>
            </details>
          </aside>

          <div class="print-sheet-container" id="sheet-preview-box">
            ${sheetSvg}
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('.switcher-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.char;
        window.location.hash = `#sheet/${nextId}`;
      });
    });

    const headerToggle = container.querySelector('#toggle-student-header');
    headerToggle.addEventListener('change', (e) => {
      includeStudentHeader = e.target.checked;
      render();
    });

    const qrToggle = container.querySelector('#toggle-qr-header');
    qrToggle.addEventListener('change', (e) => {
      includeQrCode = e.target.checked;
      render();
    });

    const accordion = container.querySelector('.crayon-accordion');
    accordion.addEventListener('toggle', () => {
      testerOpen = accordion.open;
    });

    container.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        testerOpen = true;
        const part = btn.dataset.part;
        const hex = btn.dataset.hex;
        if (hex === '#FFFFFF') delete fillColors[part];
        else fillColors[part] = hex;
        render();
      });
    });

    container.querySelector('#btn-reset-blank').addEventListener('click', () => {
      testerOpen = true;
      fillColors = {};
      render();
    });

    container.querySelector('#btn-fill-demo').addEventListener('click', () => {
      testerOpen = true;
      fillColors = {};
      for (const z of character.colorZones) {
        fillColors[z.part] = z.defaultHex;
      }
      render();
    });

    container.querySelector('#btn-print').addEventListener('click', () => printSheet());
    container.querySelector('#btn-dl-png').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const oldHtml = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'กำลังสร้าง PNG...';
      try {
        await downloadSheetPng(
          character,
          Object.keys(fillColors).length ? fillColors : null,
          sheetOptions
        );
      } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    });
    container.querySelector('#btn-dl-svg').addEventListener('click', () => {
      downloadSheetSvg(
        character,
        Object.keys(fillColors).length ? fillColors : null,
        sheetOptions
      );
    });

    container.querySelector('#btn-export-mind').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const oldHtml = btn.innerHTML;
      btn.disabled = true;
      try {
        const { downloadCompiledTargetsMind } = await import('../ar/targetCompiler.js');
        await downloadCompiledTargetsMind((pct) => {
          btn.textContent = `กำลังสร้างไฟล์ .mind (${pct}%)...`;
        });
      } finally {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    });
  }

  render();

  return {
    destroy() {},
  };
}
