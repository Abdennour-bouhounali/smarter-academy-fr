/**
 * THE SHEETS TO PRINT of the free pages (docs/architecture/FREE_CONTENT.md): prints each one from the application itself, so
 * the paper says what the page says.
 *
 *   npm run dev            (another terminal)
 *   node scripts/free-content/make-pdf.mjs [http://localhost:5173] [part of a name]
 *
 * Writes apps/web/public/pdf/<name>.pdf, and <name>.webp, the picture of its first page; a mock exam, whose first page is a
 * cover, also has <name>-page-2.webp. To run again after any change of
 * features/free/content or Sheets.jsx. The two reference papers (`sujet-de-reference-…`) are the ministry's own files: they
 * are not made here, and never changed.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { SERIES_COUNT } from '../../apps/web/src/features/free/content/automatismes.js';
import { TESTS } from '../../apps/web/src/features/free/content/tests.js';
import { EXAM_COUNT, SHEET } from '../../apps/web/src/features/free/links.js';

const [, , BASE = 'http://localhost:5173', ONLY = ''] = process.argv;
const OUT = fileURLToPath(new URL('../../apps/web/public/pdf/', import.meta.url));
const MM = 96 / 25.4; // pixels
const to = (count) => Array.from({ length: count }, (_, i) => i + 1);
const NAMES = [
  ...[1, 2].map(SHEET.referenceFix),
  ...to(EXAM_COUNT).flatMap((n) => [SHEET.paper(n), SHEET.fix(n)]),
  ...to(SERIES_COUNT).map(SHEET.series),
  ...Object.keys(TESTS).map(SHEET.test),
  SHEET.formulas(),
].filter((name) => name.includes(ONLY));
const browser = await chromium.launch();

for (const name of NAMES) {
  const page = await browser.newPage({ viewport: { width: Math.round(182 * MM), height: 1000 }, deviceScaleFactor: 1 });
  await page.goto(`${BASE}/__qa/feuille/${name}`);
  await page.waitForSelector('.sheet');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  writeFileSync(`${OUT}${name}.pdf`, pdf);

  // the first page as a picture: the same print styles, on a page with its margins
  await page.emulateMedia({ media: 'print' });
  const second = (await page.locator('.sheet.cover').count()) > 0;
  for (const [n, file] of [
    [1, name],
    [2, `${name}-page-2`],
  ].slice(0, second ? 2 : 1)) {
    await page.evaluate((shown) => {
      document
        .querySelectorAll('.sheet')
        .forEach((sheet, i) => sheet.style.setProperty('display', i + 1 === shown ? 'block' : 'none', 'important'));
    }, n);
    const shot = await page.screenshot({ clip: { x: 0, y: 0, width: 182 * MM, height: 271 * MM } });
    const webp = await page.evaluate(async (png) => {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 905;
      const c = canvas.getContext('2d');
      c.fillStyle = '#fff';
      c.fillRect(0, 0, 640, 905);
      c.imageSmoothingQuality = 'high';
      const w = (640 * 182) / 210;
      c.drawImage(image, (640 - w) / 2, (640 * 13) / 210, w, (w * image.height) / image.width);
      return canvas.toDataURL('image/webp', 0.86).split(',')[1];
    }, shot.toString('base64'));
    writeFileSync(`${OUT}${file}.webp`, Buffer.from(webp, 'base64'));
  }
  console.log(
    name,
    (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length,
    'page(s)',
    Math.round(pdf.length / 1024),
    'Ko',
  );
  await page.close();
}
await browser.close();
