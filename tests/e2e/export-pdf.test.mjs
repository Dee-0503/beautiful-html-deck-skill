#!/usr/bin/env node
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const exportScript = join(root, 'scripts', 'export-pdf.mjs');

function makeDeck() {
  const dir = mkdtempSync(join(tmpdir(), 'beautiful-html-deck-pdf-e2e-'));
  const deck = join(dir, 'deck.html');
  const out = join(dir, 'deck.pdf');
  writeFileSync(deck, `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <title>人工智能产品路线图</title>
  <style>
    @page { size: 16in 9in; margin: 0; }
    body { margin: 0; font-family: Arial, sans-serif; }
    section { box-sizing: border-box; width: 16in; height: 9in; padding: 0.8in; break-after: page; background: #fff7ed; color: #111827; }
    h1 { font-size: 54pt; margin: 0 0 24pt; }
    p { font-size: 28pt; }
  </style>
</head>
<body>
  <section><h1>人工智能产品路线图</h1><p>第一阶段：验证用户价值。</p></section>
  <section><h1>执行计划</h1><p>第二阶段：规模化交付。</p></section>
</body>
</html>
`, 'utf8');
  return { dir, deck, out };
}

test('exports a deck HTML file to a non-empty PDF when Chrome writes output', () => {
  const { dir, deck, out } = makeDeck();
  const fakeChrome = join(dir, 'fake-chrome-success');
  writeFileSync(fakeChrome, [
    '#!/bin/sh',
    'for arg in "$@"; do',
    '  case "$arg" in',
    '    --print-to-pdf=*) out="$(printf %s "$arg" | sed "s/^--print-to-pdf=//")" ;;',
    '  esac',
    'done',
    'printf "%s\\n" "%PDF-1.4" "1 0 obj <<>> endobj" "%%EOF" > "$out"',
    ''
  ].join('\n'), 'utf8');
  chmodSync(fakeChrome, 0o755);
  try {
    const result = spawnSync(process.execPath, [exportScript, deck, '--out', out], {
      cwd: root,
      encoding: 'utf8',
      timeout: 3000,
      env: {
        ...process.env,
        CHROME_PATH: fakeChrome
      }
    });
    assert.equal(result.status, 0, result.stderr || result.stdout || result.error?.message);
    assert.equal(existsSync(out), true);
    assert.ok(statSync(out).size > 20, `PDF should not be empty: ${statSync(out).size}`);
    assert.match(readFileSync(out, 'utf8').slice(0, 8), /^%PDF-/);
    assert.match(result.stdout, /Wrote/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('reports a clear error when Chrome is unavailable', () => {
  const { dir, deck, out } = makeDeck();
  try {
    const result = spawnSync(process.execPath, [exportScript, deck, '--out', out], {
      cwd: root,
      encoding: 'utf8',
      env: {
        ...process.env,
        CHROME_PATH: join(dir, 'missing-chrome'),
        EXPORT_PDF_SKIP_CHROME_DISCOVERY: '1'
      }
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Chrome or Chromium not found/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});


test('rejects an empty PDF written by Chrome', () => {
  const { dir, deck, out } = makeDeck();
  const fakeChrome = join(dir, 'fake-chrome-empty');
  writeFileSync(fakeChrome, [
    '#!/bin/sh',
    'for arg in "$@"; do',
    '  case "$arg" in',
    '    --print-to-pdf=*) out="$(printf %s "$arg" | sed "s/^--print-to-pdf=//")" ;;',
    '  esac',
    'done',
    ': > "$out"',
    ''
  ].join('\n'), 'utf8');
  chmodSync(fakeChrome, 0o755);
  try {
    const result = spawnSync(process.execPath, [exportScript, deck, '--out', out], {
      cwd: root,
      encoding: 'utf8',
      timeout: 3000,
      env: {
        ...process.env,
        CHROME_PATH: fakeChrome
      }
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /PDF output is empty/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('times out and reports a clear error when Chrome hangs', () => {
  const { dir, deck, out } = makeDeck();
  const fakeChrome = join(dir, 'fake-chrome');
  writeFileSync(fakeChrome, '#!/bin/sh\nsleep 5\n', 'utf8');
  chmodSync(fakeChrome, 0o755);
  try {
    const result = spawnSync(process.execPath, [exportScript, deck, '--out', out, '--timeout-ms', '100'], {
      cwd: root,
      encoding: 'utf8',
      timeout: 3000,
      env: {
        ...process.env,
        CHROME_PATH: fakeChrome
      }
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Chrome PDF export timed out after 100ms/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

