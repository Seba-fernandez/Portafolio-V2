// Genera los PDF del CV a partir de cv/es.html y cv/en.html, con Chrome sin ventana.
// Sin dependencias: solo Node y un Chrome o Chromium instalado.
// Falla si un CV no entra en una sola página, para no publicar una segunda hoja casi vacía.
//
// Lo corre la acción "CV" de GitHub cuando cambia el CV en main. A mano:
//   node scripts/build-cv.mjs            (o CHROME=/ruta/a/chrome node scripts/build-cv.mjs)

import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CV = join(dirname(fileURLToPath(import.meta.url)), '..', 'cv');
const CANDIDATOS = [
  process.env.CHROME, 'google-chrome', 'chromium', 'chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const chrome = CANDIDATOS.find((c) => spawnSync(c, ['--version']).status === 0);
if (!chrome) {
  console.error('No encontré Chrome. Indicá la ruta con CHROME=/ruta/a/chrome');
  process.exit(1);
}

const tmp = mkdtempSync(join(tmpdir(), 'cv-'));
let fallo = false;
const listos = [];
for (const idioma of ['es', 'en']) {
  const nombre = `Juan-Sebastian-Fernandez-CV-${idioma.toUpperCase()}.pdf`;
  const salida = join(tmp, nombre);
  const r = spawnSync(chrome, [
    '--headless', '--no-sandbox', '--disable-gpu', '--no-pdf-header-footer',
    `--user-data-dir=${join(tmp, 'perfil')}`, `--print-to-pdf=${salida}`,
    pathToFileURL(join(CV, `${idioma}.html`)).href,
  ], { encoding: 'utf8', timeout: 60000 });
  if (r.status !== 0) {
    console.error(`${nombre}: Chrome falló\n${r.error || r.stderr}`);
    fallo = true;
    continue;
  }
  const paginas = (readFileSync(salida, 'latin1').match(/\/Type\s*\/Page\b/g) || []).length;
  if (paginas !== 1) {
    console.error(`${nombre}: tiene ${paginas} páginas y tiene que ser 1. Acortá el texto o ajustá @media print en cv/cv.css`);
    fallo = true;
    continue;
  }
  listos.push([salida, join(CV, nombre)]);
}
// Se copian recién si los dos salieron bien: nunca queda uno nuevo y otro viejo.
if (!fallo) for (const [de, a] of listos) { copyFileSync(de, a); console.log(`OK · ${a}`); }
rmSync(tmp, { recursive: true, force: true });
process.exit(fallo ? 1 : 0);
