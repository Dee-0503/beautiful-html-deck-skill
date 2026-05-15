#!/usr/bin/env node
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../..', import.meta.url)).replace(/\/$/, '');
const validateScript = join(root, 'scripts', 'validate-deck.mjs');

function runValidate(deckPath, options = {}) {
  return spawnSync(process.execPath, [validateScript, deckPath, ...options.args ?? []], {
    cwd: root,
    encoding: 'utf8'
  });
}

function makeDeck({ lang = 'zh-CN', title = '人工智能产品路线图', body = '第一阶段：验证用户价值。', template = 'soft-editorial' } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'beautiful-html-deck-e2e-'));
  const runtimeDir = join(dir, 'runtime');
  mkdirSync(runtimeDir);
  writeFileSync(join(runtimeDir, 'deck.js'), 'console.log("deck runtime");\n', 'utf8');
  const deck = join(dir, 'deck.html');
  writeFileSync(deck, `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <meta name="template-slug" content="${template}">
  <script src="runtime/deck.js"></script>
</head>
<body>
  <main class="deck" data-template-slug="${template}">
    <section class="slide title-slide"><h1>${title}</h1><p>${body}</p></section>
    <section class="slide"><h2>执行计划</h2><p>${body}</p></section>
  </main>
  <nav aria-label="Slide navigation"><button>上一页</button><button>下一页</button></nav>
</body>
</html>
`, 'utf8');
  return { dir, deck };
}

test('validates a Chinese deck generated with the default language policy', () => {
  const { dir, deck } = makeDeck();
  try {
    const result = runValidate(deck, { args: ['--language=zh-CN', '--template=soft-editorial'] });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /PASS/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('validates an English deck when the user explicitly requests English', () => {
  const { dir, deck } = makeDeck({ lang: 'en', title: 'AI Product Roadmap', body: 'Phase one validates user value.' });
  try {
    const result = runValidate(deck, { args: ['--language=en', '--template=soft-editorial'] });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /PASS/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects decks with unresolved placeholders', () => {
  const { dir, deck } = makeDeck({ title: '{{TITLE}}', body: '第一阶段：{{CONTENT}}。' });
  try {
    const result = runValidate(deck, { args: ['--language=zh-CN', '--template=soft-editorial'] });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /placeholder/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects decks with missing runtime assets', () => {
  const { dir, deck } = makeDeck();
  rmSync(join(dir, 'runtime'), { recursive: true, force: true });
  try {
    const result = runValidate(deck, { args: ['--language=zh-CN', '--template=soft-editorial'] });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /missing asset/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('rejects template slugs that are not present in the bundled index', () => {
  const { dir, deck } = makeDeck({ template: 'not-a-real-template' });
  try {
    const result = runValidate(deck, { args: ['--language=zh-CN', '--template=not-a-real-template'] });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /template/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
