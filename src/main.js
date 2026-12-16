import './style.css';
import { icon, brandLogoSvg } from './ui/icons.js';
import { mountHomeView } from './views/homeView.js';
import { mountSheetView } from './views/sheetView.js';

const app = document.getElementById('app');

let currentHandle = null;
let navSeq = 0;

function parseRoute() {
  const raw = (window.location.hash || '#home').replace(/^#/, '');
  const parts = raw.split('/').filter(Boolean);
  const page = parts[0] || 'home';
  const param = parts[1] || 'power-dog';
  return { page, param };
}

function renderShell(activePage) {
  if (activePage === 'ar') {
    app.innerHTML = `<main id="view-root"></main>`;
    return;
  }

  app.innerHTML = `
    <header class="topbar no-print">
      <div class="topbar-inner">
        <a href="#home" class="brand">
          ${brandLogoSvg()}
          <span>
            ColorAlive AR
            <span class="brand-sub">สมุดระบายสีมีชีวิตเพื่อห้องเรียน</span>
          </span>
        </a>

        <nav class="nav-links" aria-label="เมนูหลัก">
          <a href="#home" class="nav-link ${activePage === 'home' ? 'active' : ''}">
            ${icon('home', 17)} หน้าหลัก
          </a>
          <a href="#sheet/power-dog" class="nav-link ${activePage === 'sheet' ? 'active' : ''}">
            ${icon('sheets', 17)} คลังใบงาน A4
          </a>
          <a href="#ar/power-dog" class="nav-link ${activePage === 'ar' ? 'active' : ''}">
            ${icon('cube', 17)} โหมดสแกน / 3D
          </a>
          <a href="#tester" class="nav-link ${activePage === 'tester' ? 'active' : ''}">
            ${icon('upload', 17)} ทดสอบ .glb
          </a>
        </nav>

        <a href="#ar/power-dog" class="topbar-cta">
          ${icon('camera', 17)} เปิดกล้องสแกน
        </a>
      </div>
    </header>

    <main id="view-root"></main>

    <footer class="site-footer no-print">
      <span>ColorAlive AR — สื่อการเรียนรู้ WebAR สำหรับคุณครูและนักเรียน</span>
      <span style="display:flex;gap:14px;flex-wrap:wrap">
        <a href="#tester" style="text-decoration:underline">เครื่องมือทดสอบโมเดล Blender (.glb)</a>
        <span>พิมพ์ใบงาน A4 และใช้งานผ่านเบราว์เซอร์ได้ทันที</span>
      </span>
    </footer>

    <nav class="mobile-tabbar no-print" aria-label="เมนูด่วนบนมือถือ">
      <a href="#home" class="mobile-tab ${activePage === 'home' ? 'active' : ''}">
        ${icon('home', 20)}
        <span>หน้าหลัก</span>
      </a>
      <a href="#sheet/power-dog" class="mobile-tab ${activePage === 'sheet' ? 'active' : ''}">
        ${icon('sheets', 20)}
        <span>คลังใบงาน</span>
      </a>
      <a href="#ar/power-dog" class="mobile-tab ${activePage === 'ar' ? 'active' : ''}">
        ${icon('camera', 20)}
        <span>สแกน AR</span>
      </a>
    </nav>
  `;
}

async function navigate() {
  const seq = ++navSeq;
  if (currentHandle && typeof currentHandle.destroy === 'function') {
    currentHandle.destroy();
    currentHandle = null;
  }

  const { page, param } = parseRoute();
  renderShell(page);
  const root = document.getElementById('view-root');

  if (page === 'sheet') {
    currentHandle = mountSheetView(root, param);
  } else if (page === 'ar') {
    root.innerHTML = `
      <div class="lazy-loading">
        <div class="lazy-spinner"></div>
        <p>กำลังเปิดหน้ากล้องและโมเดล 3 มิติ...</p>
      </div>
    `;
    const { mountArView } = await import('./views/arView.js');
    if (seq !== navSeq) return;
    currentHandle = mountArView(root, param);
  } else if (page === 'tester') {
    root.innerHTML = `
      <div class="lazy-loading">
        <div class="lazy-spinner"></div>
        <p>กำลังเปิดเครื่องมือทดสอบโมเดล 3 มิติ...</p>
      </div>
    `;
    const { mountModelTesterView } = await import('./views/modelTesterView.js');
    if (seq !== navSeq) return;
    currentHandle = mountModelTesterView(root);
  } else {
    currentHandle = mountHomeView(root);
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

window.addEventListener('hashchange', navigate);
navigate();
