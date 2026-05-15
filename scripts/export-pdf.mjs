#!/usr/bin/env node
import { existsSync, mkdtempSync, rmSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const input = args.find(arg => !arg.startsWith('--'));

function readOption(name, fallback) {
  const flagIndex = args.indexOf(`--${name}`);
  if (flagIndex !== -1) return args[flagIndex + 1];
  const inline = args.find(arg => arg.startsWith(`--${name}=`));
  return inline ? inline.slice(name.length + 3) : fallback;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function findChrome() {
  if (process.env.EXPORT_PDF_SKIP_CHROME_DISCOVERY === '1') return null;

  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }

  for (const command of ['google-chrome', 'chromium', 'chromium-browser']) {
    const found = spawnSync('sh', ['-lc', `command -v ${command}`], { encoding: 'utf8' });
    if (found.status === 0 && found.stdout.trim()) return found.stdout.trim();
  }

  return null;
}

function runChrome(chrome, chromeArgs, timeoutMs, cwd) {
  return new Promise((resolveResult) => {
    const child = spawn(chrome, chromeArgs, { cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let settled = false;

    function settle(result) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolveResult(result);
    }

    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      setTimeout(() => child.kill('SIGKILL'), 1000).unref();
      settle({ status: 1, stdout, stderr, timedOut: true });
    }, timeoutMs);

    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', error => {
      settle({ status: 1, stdout, stderr: error.message, timedOut: false });
    });
    child.on('close', status => {
      settle({ status, stdout, stderr, timedOut: false });
    });
  });
}

if (!input) fail('Usage: export-pdf.mjs <deck.html> --out <deck.pdf>');

const deckPath = resolve(input);
if (!existsSync(deckPath)) fail(`Deck file not found: ${deckPath}`);

const outPath = resolve(readOption('out', deckPath.replace(/\.html?$/i, '.pdf')));
const timeoutMs = Number(readOption('timeout-ms', process.env.EXPORT_PDF_TIMEOUT_MS ?? '30000'));
if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) fail('Invalid --timeout-ms value.');

const chrome = findChrome();
if (!chrome) fail('Chrome or Chromium not found. Set CHROME_PATH or install Chrome/Chromium.');

const profileDir = mkdtempSync(resolve(tmpdir(), 'beautiful-html-deck-chrome-'));
try {
  const result = await runChrome(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profileDir}`,
    '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=3000',
    `--print-to-pdf=${outPath}`,
    `file://${deckPath}`
  ], timeoutMs, dirname(deckPath));

  if (result.timedOut) fail(`Chrome PDF export timed out after ${timeoutMs}ms`);
  if (result.status !== 0) fail(result.stderr || result.stdout || `Chrome exited with status ${result.status}`);
  if (!existsSync(outPath)) fail(`PDF was not created: ${outPath}`);
  if (statSync(outPath).size === 0) fail(`PDF output is empty: ${outPath}`);
  console.log(`Wrote ${outPath}`);
} finally {
  rmSync(profileDir, { recursive: true, force: true });
}
