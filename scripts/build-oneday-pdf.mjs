import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join, basename } from 'node:path';
import { chromium } from 'playwright';

/**
 * Builds the one-day book: one subject, must topics only, sized to a single
 * day of reading. It reuses the same subject registry as the master PDFs.
 */

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = join(root, 'dist-pdf');
const registryPath = join(outDir, 'registry.mjs');
const manifestPath = join(outDir, 'oneday-manifest.json');

const SUBJECT_CODE = process.env.ONEDAY_SUBJECT ?? '21MEO104T';

const slug = (value) =>
  String(value)
    .replace(/&/g, ' ')
    .replace(/[^A-Za-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function run(command, args) {
  console.log(`\n$ ${command} ${args.join(' ')}`);
  execFileSync(command, args, { cwd: root, stdio: 'inherit' });
}

function countPdfPages(buffer) {
  const text = buffer.toString('latin1');
  return (text.match(/\/Type\s*\/Page(?![s])/g) || []).length;
}

console.log('Building the subject registry with Vite SSR...');
run(process.execPath, [
  join('node_modules', 'vite', 'bin', 'vite.js'),
  'build',
  '--config',
  'scripts/vite.data.config.ts',
]);

if (!existsSync(registryPath)) {
  throw new Error(`Registry build did not produce ${registryPath}`);
}

const { SUBJECTS, renderOneDayHtml } = await import(pathToFileURL(registryPath).href + '?t=' + Date.now());
const spec = SUBJECTS.find((subject) => subject.code === SUBJECT_CODE);
if (!spec) {
  throw new Error(`Subject ${SUBJECT_CODE} is not in the registry.`);
}

mkdirSync(outDir, { recursive: true });

function chromiumExecutable() {
  if (existsSync(chromium.executablePath())) return undefined;
  const base = join(process.env.LOCALAPPDATA || process.env.HOME || '', 'ms-playwright');
  if (!existsSync(base)) return undefined;
  const candidates = [];
  for (const dir of readdirSync(base)) {
    if (dir.startsWith('chromium-')) {
      for (const rel of [
        ['chrome-win64', 'chrome.exe'],
        ['chrome-win', 'chrome.exe'],
        ['chrome-linux', 'chrome'],
      ]) {
        const candidate = join(base, dir, ...rel);
        if (existsSync(candidate)) candidates.push(candidate);
      }
    }
    if (dir.startsWith('chromium_headless_shell-')) {
      for (const rel of [
        ['chrome-headless-shell-win64', 'chrome-headless-shell.exe'],
        ['chrome-headless-shell-win', 'chrome-headless-shell.exe'],
        ['chrome-headless-shell-linux64', 'chrome-headless-shell'],
      ]) {
        const candidate = join(base, dir, ...rel);
        if (existsSync(candidate)) candidates.push(candidate);
      }
    }
  }
  return candidates.sort().pop();
}

const executablePath = chromiumExecutable();
if (executablePath) {
  console.log(`Using installed Chromium at ${executablePath}`);
}

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const page = await browser.newPage();
const file = `${spec.code}-${slug(spec.shortTitle)}-One-Day-Book.pdf`;
const outFile = join(outDir, file);

try {
  const html = renderOneDayHtml(spec);
  await page.setContent(html, { waitUntil: 'load' });
  await page.pdf({
    path: outFile,
    format: 'A4',
    margin: { top: '13mm', bottom: '13mm', left: '11mm', right: '11mm' },
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="font-size:8px;color:#888;width:100%;padding:0 11mm">21MEO104T — TQM &amp; Reliability — one-day book</div>',
    footerTemplate:
      '<div style="font-size:8px;color:#888;width:100%;padding:0 11mm;text-align:right"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  });
} finally {
  await browser.close();
}

const bytes = readFileSync(outFile);
const pages = countPdfPages(bytes);
console.log(`\n${spec.code}: ${file} — ${pages} pages (${(bytes.length / 1024).toFixed(0)} KB)`);

writeFileSync(manifestPath, JSON.stringify({ [spec.code]: { file: basename(outFile), pages } }, null, 2) + '\n');

const publicDir = join(root, 'public', 'master-pdfs');
mkdirSync(publicDir, { recursive: true });
copyFileSync(outFile, join(publicDir, file));
console.log(`Copied into public/master-pdfs/${file}`);

// Keep the page count in the subject data honest, the same way publish-pdfs.mjs
// keeps the master PDF links fresh.
const subjectFile = join(root, 'src', 'data', 'subjects', `${spec.code.toLowerCase()}.ts`);
if (existsSync(subjectFile)) {
  const before = readFileSync(subjectFile, 'utf8');
  const after = before.replace(/(oneDayPdf:\s*\{[\s\S]*?pages:\s*)\d+/, `$1${pages}`);
  if (after !== before) {
    writeFileSync(subjectFile, after);
    console.log(`Updated oneDayPdf.pages to ${pages}`);
  }
}
