import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import puppeteer from 'puppeteer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const mdPath = resolve(__dirname, '../docs/ENTREGA.md');
const pdfPath = resolve(__dirname, '../docs/ENTREGA.pdf');

const template = (content) => `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8" />
    <title>ENTREGA – Sistema de reservas</title>
    <style>
      body { font-family: "Inter", system-ui, sans-serif; margin: 40px; color: #111827; }
      h1, h2, h3 { color: #0f172a; }
      pre { background: #f8fafc; padding: 12px; border-radius: 8px; }
      code { font-family: "Fira Code", monospace; }
      ul { padding-left: 18px; }
      blockquote { border-left: 4px solid #3b82f6; padding-left: 12px; color: #475569; }
      img { max-width: 100%; border-radius: 12px; border: 1px solid #e2e8f0; }
    </style>
  </head>
  <body>
    ${content}
  </body>
</html>`;

try {
  const markdown = await readFile(mdPath, 'utf8');
  const html = template(marked.parse(markdown));
  const browser = await puppeteer.launch({ headless: true });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: pdfPath, format: 'A4', printBackground: true });
  await browser.close();
  console.log(`✅ PDF generado en ${pdfPath}`);
} catch (error) {
  console.error('No se pudo generar el PDF:', error);
  process.exit(1);
}
