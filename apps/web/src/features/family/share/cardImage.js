/**
 * La carte en PNG, dans le navigateur, sans dépendance : le SVG de la carte est sérialisé, ses images et ses polices
 * mises À L'INTÉRIEUR (un SVG lu comme image ne charge rien du dehors), puis dessiné sur un canvas.
 *
 * Les polices : celles de la page (Space Grotesk, Inter, chargées par index.html) sont relues et embarquées en base64,
 * jeux « latin » seulement. Si elles ne se lisent pas (hors ligne), la carte garde sa pile sûre (Helvetica, Arial,
 * sans-serif) : le texte se dessine toujours.
 */
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;

const SVG_NS = 'http://www.w3.org/2000/svg';
const KEEP = { 'Space Grotesk': ['700'], Inter: ['500', '700'] };
let fontCssPromise = null;

const asDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

async function fetchDataUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(String(res.status));
  return asDataUrl(await res.blob());
}

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((resolve) => setTimeout(() => resolve(null), ms))]);
}

/** Les @font-face utiles de la feuille Google de la page, leurs fichiers en base64. */
async function loadFontCss() {
  const link = [...document.querySelectorAll('link[href*="fonts.googleapis.com/css2"]')].find((l) => /Space\+Grotesk/.test(l.href));
  if (!link) return '';
  const css = await (await fetch(link.href)).text();
  const blocks = css.split(/(?=\/\*)/).filter((b) => /^\/\*\s*latin\s*\*\//.test(b));
  const rules = [];
  for (const block of blocks) {
    const family = block.match(/font-family:\s*'([^']+)'/)?.[1];
    const weight = block.match(/font-weight:\s*(\d+)/)?.[1];
    const src = block.match(/url\(([^)]+)\)/)?.[1];
    if (!family || !src || !KEEP[family]?.includes(weight)) continue;
    const data = await fetchDataUrl(src);
    rules.push(`@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};src:url(${data}) format('woff2');}`);
  }
  return rules.join('');
}

function fontCss() {
  if (!fontCssPromise) fontCssPromise = withTimeout(loadFontCss().catch(() => ''), 6000).then((css) => css || '');
  return fontCssPromise;
}

/** Le SVG de la carte, autonome : ses <image> en data URL, ses polices dans un <style>. */
async function standaloneSvg(svg) {
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', SVG_NS);
  clone.setAttribute('width', String(CARD_WIDTH));
  clone.setAttribute('height', String(CARD_HEIGHT));
  clone.removeAttribute('class');
  clone.removeAttribute('style');
  for (const image of clone.querySelectorAll('image')) {
    const href = image.getAttribute('href');
    if (!href || href.startsWith('data:')) continue;
    try {
      image.setAttribute('href', await fetchDataUrl(href));
    } catch {
      image.remove();
    }
  }
  const css = await fontCss();
  if (css) {
    const style = document.createElementNS(SVG_NS, 'style');
    style.textContent = css;
    clone.insertBefore(style, clone.firstChild);
  }
  return new XMLSerializer().serializeToString(clone);
}

/** @returns {Promise<Blob>} la carte en PNG, 1080 × 1350 */
export async function cardPng(svg) {
  const xml = await standaloneSvg(svg);
  const image = new Image();
  image.decoding = 'sync';
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error('card image'));
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  });
  // Une police embarquée se décode un instant après le chargement de l'image.
  await new Promise((r) => setTimeout(r, 120));
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, CARD_WIDTH, CARD_HEIGHT);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('card png'))), 'image/png'));
}
