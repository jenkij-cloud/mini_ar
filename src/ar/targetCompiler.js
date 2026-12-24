import { Compiler } from 'mind-ar/dist/mindar-image.prod.js';
import { CHARACTERS } from '../data/characters.js';
import { buildTrackingTargetSvg } from '../sheets/sheetGenerator.js';

const DB_NAME = 'coloralive-ar-db';
const STORE_NAME = 'targets';
const CACHE_KEY = 'mind-targets-v36-ribbon-spiderweb-polish';
const STATIC_MIND_URL = './targets/coloralive.mind';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readCachedBuffer() {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(CACHE_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

async function writeCachedBuffer(uint8Array) {
  try {
    const db = await openDb();
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(uint8Array, CACHE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore cache write failures in private browsing
  }
}

async function tryFetchStaticTargets() {
  try {
    const res = await fetch(STATIC_MIND_URL);
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('text/html')) return null;
    const buf = await res.arrayBuffer();
    if (!buf || buf.byteLength < 64) return null;
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function renderSvgToImage(svgStr, size = 512) {
  const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  try {
    const svgImg = new Image();
    await new Promise((resolve, reject) => {
      svgImg.onload = resolve;
      svgImg.onerror = reject;
      svgImg.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);
    ctx.drawImage(svgImg, 0, 0, size, size);

    const pngUrl = canvas.toDataURL('image/png');
    const outImg = new Image();
    outImg.width = size;
    outImg.height = size;
    await new Promise((resolve, reject) => {
      outImg.onload = resolve;
      outImg.onerror = reject;
      outImg.src = pngUrl;
    });
    return outImg;
  } finally {
    URL.revokeObjectURL(url);
  }
}

let inMemoryPromise = null;

/**
 * Resolves the compiled .mind Uint8Array for all CHARACTERS using 3-tier fallback:
 * 1. Static ./targets/coloralive.mind if hosted
 * 2. IndexedDB cache
 * 3. On-the-fly compilation via MindAR Compiler (cached afterward)
 */
export async function getCompiledTargetsBuffer(onProgress = null) {
  if (inMemoryPromise) {
    return inMemoryPromise;
  }

  inMemoryPromise = (async () => {
    const staticBuf = await tryFetchStaticTargets();
    if (staticBuf) {
      onProgress?.(100);
      return staticBuf;
    }

    const cached = await readCachedBuffer();
    if (cached && cached.byteLength > 64) {
      onProgress?.(100);
      return cached instanceof Uint8Array ? cached : new Uint8Array(cached);
    }

    const images = [];
    for (const char of CHARACTERS) {
      const svg = buildTrackingTargetSvg(char, null);
      const img = await renderSvgToImage(svg, 512);
      images.push(img);
    }

    const compiler = new Compiler();
    await compiler.compileImageTargets(images, (pct) => {
      onProgress?.(Math.min(100, Math.round(pct)));
    });
    const exported = await compiler.exportData();
    const uint8 = exported instanceof Uint8Array ? exported : new Uint8Array(exported);

    await writeCachedBuffer(uint8);
    onProgress?.(100);
    return uint8;
  })();

  try {
    return await inMemoryPromise;
  } catch (err) {
    inMemoryPromise = null;
    throw err;
  }
}

export async function downloadCompiledTargetsMind(onProgress = null) {
  const buf = await getCompiledTargetsBuffer(onProgress);
  const blob = new Blob([buf], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'coloralive.mind';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
