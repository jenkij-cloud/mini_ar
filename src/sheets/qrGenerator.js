import qrcode from 'qrcode-generator';

const DEFAULT_PUBLIC_BASE = 'https://jenkij-cloud.github.io/mini_ar/';

/**
 * Resolves a shareable HTTPS URL for the QR code printed on the A4 worksheet.
 */
export function getPublicArUrl(characterId = 'power-dog') {
  if (typeof window !== 'undefined' && window.location) {
    const { protocol, hostname, origin, pathname } = window.location;
    if (protocol === 'https:' && hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `${origin}${pathname}#ar/${characterId}`;
    }
  }
  return `${DEFAULT_PUBLIC_BASE}#ar/${characterId}`;
}

/**
 * Generates crisp vector QR code rectangles inside a quiet-zone viewBox.
 */
export function generateQrInnerSvg(text, darkColor = '#262320') {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();

  const count = qr.getModuleCount();
  const quiet = 2;
  const viewBoxSize = count + quiet * 2;
  let rects = `<rect x="0" y="0" width="${viewBoxSize}" height="${viewBoxSize}" fill="#FFFFFF"/>`;

  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) {
        rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1.03" height="1.03" fill="${darkColor}"/>`;
      }
    }
  }

  return {
    modulesCount: count,
    viewBoxSize,
    rectsMarkup: rects,
  };
}
