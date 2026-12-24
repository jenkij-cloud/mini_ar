import { STORYBOOK_CARD_ART } from './cardArtData.js';
import { getFullSceneLineartUri } from './fullSceneArt.js';

/**
 * Kid-friendly 456x456 coloring-book art with data-zone fill masks
 * aligned 1:1 with CHARACTERS[i].colorZones sample coordinates.
 */

function renderStorybookArt(characterId, fillMap) {
  const art = STORYBOOK_CARD_ART[characterId];
  if (!art) return '';
  const activeLineartUri = getFullSceneLineartUri(characterId);
  const fillsMarkup = art.zones
    .map(({ zone, paths }) => {
      const hex = zone === '_ink' ? '#262320' : f(fillMap, zone);
      return paths
        .map((d) => `<path data-zone="${zone}" d="${d}" fill="${hex}" fill-rule="evenodd" stroke="none"/>`)
        .join('');
    })
    .join('\n');
  return `
    ${fillsMarkup}
    ${activeLineartUri ? `<image href="${activeLineartUri}" x="0" y="0" width="456" height="456" preserveAspectRatio="xMidYMid meet"/>` : ''}
  `;
}

function f(fillMap, zone, fallback = '#FFFFFF') {
  if (!fillMap || !fillMap[zone]) return fallback;
  return fillMap[zone];
}

export function getIllustrationInnerMarkup(characterId, fillMap = null) {
  const id = STORYBOOK_CARD_ART[characterId] ? characterId : 'power-dog';
  return renderStorybookArt(id, fillMap);
}

export function buildIllustrationSvg(characterId, fillMap = null) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 456 456" width="456" height="456">
    <rect x="0" y="0" width="456" height="456" fill="#FFFFFF"/>
    ${getIllustrationInnerMarkup(characterId, fillMap)}
  </svg>`;
}
