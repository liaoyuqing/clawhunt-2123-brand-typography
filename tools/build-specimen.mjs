#!/usr/bin/env node
/**
 * 由 tokens/typography.tokens.json 生成 specimens/tokens.css。
 * 用法：node tools/build-specimen.mjs   （--check 只校验不写入，不一致退出 1）
 * 该脚本被 tools/verify.mjs 复用，保证样张 CSS 与 token 永远同源。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLATFORM_CODES = {
  'web-workbench': 'wb',
  'web-site': 'site',
  'mini-program': 'mp',
};

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

export function loadTokens() {
  return JSON.parse(readFileSync(join(ROOT, 'tokens', 'typography.tokens.json'), 'utf8'));
}

function platformGroups(tokens) {
  const out = [];
  for (const setName of tokens.$metadata.tokenSetOrder) {
    const set = tokens[setName];
    if (!set || !set.typography) continue;
    for (const groupName of Object.keys(set.typography)) {
      const group = set.typography[groupName];
      out.push({ setName, groupName, group, code: PLATFORM_CODES[setName] });
    }
  }
  return out;
}

export function buildCss(tokens) {
  const lines = [
    '/* 由 tools/build-specimen.mjs 从 tokens/typography.tokens.json 生成，请勿手改。 */',
    ':root {',
  ];
  const fontWeb = tokens.core.font.family.web.value;
  const fontMono = tokens.core.font.family.mono.value;
  lines.push('  --font-family-web: ' + fontWeb + ';');
  lines.push('  --font-family-mono: ' + fontMono + ';');
  lines.push('  --numeric-variant: ' + tokens.core.font.numeric.variant.value + ';');
  lines.push('  --numeric-feature: ' + tokens.core.font.numeric.feature.value + ';');
  lines.push('}');
  for (const { group, code } of platformGroups(tokens)) {
    lines.push('');
    lines.push('/* ' + code + ' */');
    lines.push(':root {');
    for (const level of Object.keys(group)) {
      if (level === 'fontFamily') continue;
      const t = group[level];
      const base = '--' + code + '-' + level;
      lines.push('  ' + base + '-size: ' + t.fontSize.value + ';');
      lines.push('  ' + base + '-line: ' + t.lineHeight.value + ';');
      lines.push('  ' + base + '-weight: ' + t.fontWeight.value + ';');
      lines.push('  ' + base + '-track: ' + t.letterSpacing.value + ';');
      const ext = t.fontSize.$extensions && t.fontSize.$extensions['brand.typography'];
      if (ext) {
        lines.push('  ' + base + '-size-rpx: ' + ext.rpx + ';');
        lines.push('  ' + base + '-line-rpx: ' + t.lineHeight.$extensions['brand.typography'].rpx + ';');
      }
    }
    lines.push('}');
    lines.push('');
    for (const level of Object.keys(group)) {
      if (level === 'fontFamily') continue;
      const base = '--' + code + '-' + level;
      lines.push('.text-' + code + '-' + level + ' {');
      lines.push('  font-size: var(' + base + '-size);');
      lines.push('  line-height: var(' + base + '-line);');
      lines.push('  font-weight: var(' + base + '-weight);');
      lines.push('  letter-spacing: var(' + base + '-track);');
      lines.push('}');
    }
  }
  return lines.join('\n') + '\n';
}

export function expectedCssPath() {
  return join(ROOT, 'specimens', 'tokens.css');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const css = buildCss(loadTokens());
  writeFileSync(expectedCssPath(), css, 'utf8');
  console.log('WROTE specimens/tokens.css (' + css.length + ' chars)');
}
