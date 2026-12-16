/**
 * Handcrafted rounded-stroke inline SVG icon set for ColorAlive AR.
 * Replaces raw emoji clutter across navigation, buttons, and HUD controls.
 */

const ICON_PATHS = {
  home: '<path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20z"/>',
  sheets:
    '<path d="M7 3h7l5 5v12a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 6 20V4.5A1.5 1.5 0 0 1 7.5 3z"/><path d="M14 3v5h5"/><path d="M9.5 13h5"/><path d="M9.5 16.5h3.5"/>',
  camera:
    '<path d="M4 7.5A2 2 0 0 1 6 5.5h2l1.4-2h5.2l1.4 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>',
  cube: '<path d="M12 2.5L20.5 7.2v9.6L12 21.5l-8.5-4.7V7.2z"/><path d="M12 12l8.5-4.8"/><path d="M12 12v9.5"/><path d="M12 12L3.5 7.2"/>',
  printer:
    '<path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  download:
    '<path d="M12 4v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4.5 19.5h15"/>',
  file: '<path d="M7 3h7l5 5v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 20.5V4.5A1.5 1.5 0 0 1 6.5 3z"/><path d="M14 3v5h5"/>',
  sparkles:
    '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="M18.5 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
  palette:
    '<path d="M12 3a9 9 0 0 0-9 9c0 4.5 3.4 7.5 6.8 7.5 1.3 0 2.2-.8 2.2-2 0-.6-.2-1.1-.5-1.5-.3-.4-.2-1 .3-1.2.4-.2 1-.3 1.7-.3 4.2 0 7.5-2.7 7.5-6.5A6 6 0 0 0 12 3z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="9.5" cy="7.5" r="1"/><circle cx="14.5" cy="7.5" r="1"/><circle cx="16.5" cy="11" r="1"/>',
  brush:
    '<path d="M18.5 3.5l2 2-9.8 9.8-2.6.6.6-2.6z"/><path d="M7.8 14.2c-1.8.4-2.8 1.8-3 3.4-.2 1.2-1 2.2-1.8 2.6 1.8.6 4.2.4 5.7-1.1 1-1 1.2-2.5.4-3.7"/>',
  volumeOn:
    '<path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z"/><path d="M16 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a8.5 8.5 0 0 1 0 12"/>',
  volumeOff:
    '<path d="M4.5 9.5H8l4.5-4v13L8 14.5H4.5z"/><path d="M16 9.5l5 5"/><path d="M21 9.5l-5 5"/>',
  arrowLeft: '<path d="M15 5l-7 7 7 7"/><path d="M8 12h11"/>',
  photo:
    '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.8" cy="10" r="1.5"/><path d="M4.5 17l4.5-4.5 3.5 3 3.2-2.8 4.3 4.3"/>',
  layers:
    '<path d="M12 3.5L3.5 8 12 12.5 20.5 8z"/><path d="M3.5 12.5L12 17l8.5-4.5"/><path d="M3.5 16.5L12 21l8.5-4.5"/>',
  check: '<path d="M5 12.5l4.5 4.5 9.5-9.5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6l-12 12"/>',
  teacher:
    '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M8 20h8"/><path d="M12 16.5V20"/><path d="M7.5 10.5l3 2.5 6-5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5l3.2 2"/>',
  book: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16.5H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 19.5V5.5"/><path d="M9 7.5h6.5"/>',
  refresh:
    '<path d="M19.5 8A8 8 0 0 0 5.3 6.5L3.5 8.5"/><path d="M3.5 4.5v4h4"/><path d="M4.5 16a8 8 0 0 0 14.2 1.5l1.8-2"/><path d="M20.5 19.5v-4h-4"/>',
  sliders:
    '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/><circle cx="9" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="17" r="2" fill="currentColor"/>',
  chevronRight: '<path d="M9 6l6 6-6 6"/>',
  pin: '<path d="M12 17v5"/><path d="M8 4h8l-1.5 5 2.5 3.5v1.5H7v-1.5L9.5 9z"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="3"/>',
  shutter: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5" fill="currentColor"/>',
  speech: '<path d="M5 17.5L3.5 21l4.2-1.2A8.5 8.5 0 1 0 5 17.5z"/><path d="M9 11.5h6"/><path d="M9 8.5h4"/>',
  share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.3 10.8l7.4-4.1"/><path d="M8.3 13.2l7.4 4.1"/>',
  upload: '<path d="M12 16V5"/><path d="M7.5 9.5L12 5l4.5 4.5"/><path d="M4.5 19.5h15"/>',
};

export function icon(name, size = 18, className = '') {
  const path = ICON_PATHS[name] || ICON_PATHS.sparkles;
  const cls = className ? `class="ui-icon ${className}"` : 'class="ui-icon"';
  return `<svg ${cls} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function brandLogoSvg() {
  return `
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="32" height="32" rx="10" fill="#FDF1ED" stroke="#E26348" stroke-width="1.8"/>
      <path d="M11 23.5L20.8 10.6a1.8 1.8 0 0 1 2.9-.2l1.8 1.8a1.8 1.8 0 0 1-.2 2.9L15.5 25l-4.8 1.2z" fill="#E26348"/>
      <path d="M19.3 12.6l4.1 4.1" stroke="#FAF7F2" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="12.5" cy="12" r="2.2" fill="#E8A838"/>
      <path d="M25.5 22l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" fill="#3E8E72"/>
    </svg>
  `;
}
