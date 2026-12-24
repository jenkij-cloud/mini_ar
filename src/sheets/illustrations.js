import { STORYBOOK_CARD_ART, STORYBOOK_INNER_FRAME_SVG } from './cardArtData.js';
import { getSceneBackdropMarkup } from './sceneBackdrops.js';
import { getFullSceneLineartUri } from './fullSceneArt.js';

/**
 * Kid-friendly 456x456 vector coloring-book line art with data-zone attributes
 * aligned 1:1 with CHARACTERS[i].colorZones sample coordinates.
 */

function renderStorybookArt(characterId, fillMap, showInnerFrame = true, showBackdrop = false) {
  const art = STORYBOOK_CARD_ART[characterId];
  if (!art) return '';
  const fullSceneUri = showBackdrop ? getFullSceneLineartUri(characterId) : '';
  const backdropMarkup = showBackdrop && !fullSceneUri ? getSceneBackdropMarkup(characterId) : '';
  const activeLineartUri = fullSceneUri || art.lineartUri;
  const fillsMarkup = art.zones
    .map(({ zone, paths }) => {
      const hex = zone === '_ink' ? '#262320' : f(fillMap, zone);
      return paths
        .map((d) => `<path data-zone="${zone}" d="${d}" fill="${hex}" fill-rule="evenodd" stroke="none"/>`)
        .join('');
    })
    .join('\n');
  return `
    ${backdropMarkup}
    ${fillsMarkup}
    <image href="${activeLineartUri}" x="0" y="0" width="456" height="456" preserveAspectRatio="xMidYMid meet"/>
    ${showInnerFrame ? STORYBOOK_INNER_FRAME_SVG : ''}
  `;
}

function f(fillMap, zone, fallback = '#FFFFFF') {
  if (!fillMap || !fillMap[zone]) return fallback;
  return fillMap[zone];
}

export function getIllustrationInnerMarkup(characterId, fillMap = null, options = null) {
  const showInnerFrame = options?.showInnerFrame !== false;
  const showBackdrop = Boolean(options?.showBackdrop);

  if (characterId === 'mini-dino') {
    return renderStorybookArt('mini-dino', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'astro-cat') {
    return renderStorybookArt('astro-cat', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'spider-hero') {
    return renderStorybookArt('spider-hero', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'iron-hero') {
    return renderStorybookArt('iron-hero', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'ghost-rider-cat') {
    return renderStorybookArt('ghost-rider-cat', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'happy-robot') {
    return renderStorybookArt('happy-robot', fillMap, showInnerFrame, showBackdrop);
  }

  if (characterId === 'clever-fox') {
    return renderStorybookArt('clever-fox', fillMap, showInnerFrame, showBackdrop);
  }

  // Default: Power Dog (หมาจอมพลัง)
  return renderStorybookArt('power-dog', fillMap, showInnerFrame, showBackdrop);
}

export function buildIllustrationSvg(
  characterId,
  fillMap = null,
  options = { showInnerFrame: false, showBackdrop: true }
) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 456 456" width="456" height="456">
    <rect x="0" y="0" width="456" height="456" fill="#FFFFFF"/>
    ${getIllustrationInnerMarkup(characterId, fillMap, options)}
  </svg>`;
}
