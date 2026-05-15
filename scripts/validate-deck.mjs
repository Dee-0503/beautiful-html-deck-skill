#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const skillRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const deckArg = args.find(arg => !arg.startsWith('--'));
const options = Object.fromEntries(
  args
    .filter(arg => arg.startsWith('--'))
    .map(arg => {
      const [key, value = 'true'] = arg.slice(2).split('=');
      return [key, value];
    })
);

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!deckArg) fail('Usage: validate-deck.mjs <deck.html> [--language=zh-CN|en] [--template=<slug>]');

const deckPath = resolve(deckArg);
if (!existsSync(deckPath)) fail(`Deck file not found: ${deckPath}`);

const html = readFileSync(deckPath, 'utf8');
const checks = [];

function check(condition, message) {
  if (!condition) fail(message);
  checks.push(message);
}

check(/<!doctype html>|<html[\s>]/i.test(html), 'html structure present');
check(/<section\b[^>]*class="[^"]*slide/i.test(html), 'slide sections present');
check(/<nav\b|aria-label="[^"]*Slide navigation/i.test(html), 'navigation present');
check(!/{{[^}]+}}|\bTODO\b|\bTBD\b/i.test(html), 'no unresolved placeholders');

const assetRefs = [...html.matchAll(/(?:src|href)="([^"]+)"/gi)]
  .map(match => match[1])
  .filter(ref => !/^(https?:|data:|#|mailto:)/i.test(ref));
for (const ref of assetRefs) {
  const assetPath = resolve(dirname(deckPath), ref);
  if (!existsSync(assetPath)) fail(`missing asset: ${ref}`);
  checks.push(`asset exists: ${ref}`);
}

const indexPath = resolve(skillRoot, 'assets/library/index.json');
check(existsSync(indexPath), 'bundled index exists');
const index = JSON.parse(readFileSync(indexPath, 'utf8'));
const knownTemplates = new Set((index.templates ?? []).map(template => template.slug));
const templateSlug = options.template ?? html.match(/(?:data-template-slug|name="template-slug" content)="([^"]+)"/)?.[1];
check(Boolean(templateSlug), 'template slug present');
check(knownTemplates.has(templateSlug), `template slug is present in bundled index: ${templateSlug}`);

if (options.language) {
  const lang = html.match(/<html\b[^>]*\blang="([^"]+)"/i)?.[1]?.toLowerCase() ?? '';
  if (options.language.toLowerCase().startsWith('zh')) {
    check(lang.startsWith('zh'), 'Chinese language marker present');
    check(/[一-鿿]/.test(html), 'Chinese deck content present');
  } else if (options.language.toLowerCase().startsWith('en')) {
    check(lang.startsWith('en'), 'English language marker present');
  }
}

console.log(`PASS ${checks.length} checks for ${deckPath}`);
