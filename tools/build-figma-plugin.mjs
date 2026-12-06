#!/usr/bin/env node
/**
 * 由 tokens/typography.tokens.json 生成 Figma 插件 code.js。
 * Figma 插件沙箱读不到仓库文件，因此把排版 token 子集内联进插件；
 * 本脚本保证「token 是唯一数据源」，避免手工抄写数据漂移。
 *
 * 用法：
 *   node tools/build-figma-plugin.mjs          # 生成 code.js
 *   node tools/build-figma-plugin.mjs --check  # 只校验 code.js 是否与 token 同步（不写文件）
 * 退出码：0 成功/已同步，1 失败/不同步。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..');
const PLATFORMS = [
  { set: 'web-workbench', group: 'workbench' },
  { set: 'web-site', group: 'site' },
  { set: 'mini-program', group: 'miniApp' },
];
const LEVELS = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline'];
const KEEP = ['styleName', 'fontSize', 'lineHeight', 'fontWeight', 'letterSpacing'];

export function trimTokens(tokens) {
  const out = {};
  for (const p of PLATFORMS) {
    const src = tokens[p.set] && tokens[p.set].typography && tokens[p.set].typography[p.group];
    if (!src) throw new Error('缺少 token 组 ' + p.set + '.typography.' + p.group);
    const group = {};
    for (const lv of LEVELS) {
      const node = src[lv];
      if (!node) throw new Error('缺少 token ' + p.set + '/' + lv);
      const kept = {};
      for (const k of KEEP) {
        if (!node[k]) throw new Error('token ' + p.set + '/' + lv + ' 缺字段 ' + k);
        kept[k] = { value: node[k].value };
      }
      group[lv] = kept;
    }
    out[p.set] = { typography: {} };
    out[p.set].typography[p.group] = group;
  }
  return out;
}

export function render(tokens) {
  const tpl = readFileSync(join(HERE, 'figma-text-styles', 'code.tpl.js'), 'utf8');
  if (!tpl.includes('__TOKENS__')) throw new Error('code.tpl.js 缺少 __TOKENS__ 占位符');
  const data = JSON.stringify(trimTokens(tokens), null, 2);
  return tpl.replace('__TOKENS__', data);
}

function main() {
  const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens', 'typography.tokens.json'), 'utf8'));
  const next = render(tokens);
  const target = join(HERE, 'figma-text-styles', 'code.js');
  const check = process.argv.includes('--check');
  if (check) {
    const current = readFileSync(target, 'utf8').replace(/\r\n/g, '\n');
    if (current !== next.replace(/\r\n/g, '\n')) {
      console.error('STALE: tools/figma-text-styles/code.js 与 token 不同步，请运行 node tools/build-figma-plugin.mjs');
      process.exitCode = 1;
      return;
    }
    console.log('OK: code.js 与 tokens/typography.tokens.json 同步（24 条样式数据）');
    return;
  }
  writeFileSync(target, next, 'utf8');
  console.log('generated tools/figma-text-styles/code.js  (' + next.length + ' chars, 24 specs)');
}

if (process.argv[1] && process.argv[1].endsWith('build-figma-plugin.mjs')) main();
