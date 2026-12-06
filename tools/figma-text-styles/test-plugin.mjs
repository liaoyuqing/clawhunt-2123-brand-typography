#!/usr/bin/env node
/**
 * 在 Node 沙箱里加载插件 code.js（无 figma 全局时只导出纯函数），
 * 校验 24 条样式定义与 tokens/typography.tokens.json 完全一致。
 * 用法：node tools/figma-text-styles/test-plugin.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const source = readFileSync(join(HERE, 'code.js'), 'utf8');
const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens', 'typography.tokens.json'), 'utf8'));

const sandbox = { module: { exports: {} }, console, JSON, Math, String, Number, Object, Array, Set, isFinite, parseFloat, parseInt, RegExp };
sandbox.exports = sandbox.module.exports;
vm.runInContext(source, vm.createContext(sandbox), { filename: 'code.js' });
const api = sandbox.module.exports;

let pass = 0;
let fail = 0;
function ok(name, fn) {
  try {
    const detail = fn();
    pass++;
    console.log('PASS  ' + name + (detail ? '  (' + detail + ')' : ''));
  } catch (err) {
    fail++;
    console.log('FAIL  ' + name + '  -> ' + (err && err.message ? err.message : err));
  }
}
function assert(cond, msg) { if (!cond) throw new Error(msg); }

const PLATFORMS = [
  { set: 'web-workbench', group: 'workbench', prefix: 'Workbench' },
  { set: 'web-site', group: 'site', prefix: 'Site' },
  { set: 'mini-program', group: 'miniApp', prefix: 'MiniApp' },
];
const LEVELS = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline'];
const LABEL = { display: 'Display', h1: 'H1', h2: 'H2', h3: 'H3', 'body-lg': 'Body-Lg', body: 'Body', caption: 'Caption', overline: 'Overline' };
const expected = [];
for (const p of PLATFORMS) for (const lv of LEVELS) expected.push(p.prefix + '/' + LABEL[lv]);

ok('插件导出 buildSpecs / SPECS / lsPx', () => {
  assert(typeof api.buildSpecs === 'function', 'buildSpecs 不是函数');
  assert(Array.isArray(api.SPECS), 'SPECS 不是数组');
  assert(typeof api.lsPx === 'function', 'lsPx 不是函数');
  return 'ok';
});

ok('内联 token 恰好 3 端，无多余集合', () => {
  const sets = Object.keys(api.TOKENS);
  assert(sets.length === 3, '集合数 ' + sets.length);
  for (const p of PLATFORMS) assert(sets.includes(p.set), '缺集合 ' + p.set);
  return sets.join(',');
});

ok('样式总数 24（3 端 × 8 级）', () => {
  assert(api.SPECS.length === 24, '实际 ' + api.SPECS.length);
  return '24';
});

ok('样式名与预期 24 个逐字一致且无重复', () => {
  const got = api.SPECS.map((s) => s.name);
  for (const name of expected) assert(got.includes(name), '缺 ' + name);
  const uniq = new Set(got);
  assert(uniq.size === 24, '重复：' + (24 - uniq.size));
  return '24/24';
});

ok('每端 8 级顺序与 token 层级一致', () => {
  for (const p of PLATFORMS) {
    const names = api.SPECS.filter((s) => s.group === p.set).map((s) => s.key);
    assert(names.join(',') === LEVELS.join(','), p.set + ' 层级顺序不符：' + names.join(','));
  }
  return 'display→overline';
});

ok('字号/行高/字重/字间距逐条等于 token 值', () => {
  for (const p of PLATFORMS) {
    const group = tokens[p.set].typography[p.group];
    for (const lv of LEVELS) {
      const spec = api.SPECS.find((s) => s.group === p.set && s.key === lv);
      const node = group[lv];
      assert(spec.size === node.fontSize.value, p.set + '/' + lv + ' 字号 ' + spec.size);
      assert(spec.lh === node.lineHeight.value, p.set + '/' + lv + ' 行高 ' + spec.lh);
      assert(spec.w === node.fontWeight.value, p.set + '/' + lv + ' 字重 ' + spec.w);
      assert(spec.ls === node.letterSpacing.value, p.set + '/' + lv + ' 字间距 ' + spec.ls);
    }
  }
  return '24 × 5 属性';
});

ok('buildSpecs(仓库 token) 与内联 SPECS 完全一致（防数据漂移）', () => {
  const live = api.buildSpecs(tokens);
  assert(live.length === 24, '仓库 token 产出 ' + live.length);
  for (let i = 0; i < 24; i++) {
    const a = JSON.stringify(live[i]);
    const b = JSON.stringify(api.SPECS[i]);
    assert(a === b, '第 ' + (i + 1) + ' 条不一致：' + a + ' vs ' + b);
  }
  return '24 条一致';
});

ok('字号字符串解析为像素数值', () => {
  assert(api.px('40px') === 40, 'px(40px)');
  assert(api.px('11px') === 11, 'px(11px)');
  return '40px→40';
});

ok('em 字间距换算为像素（Figma PIXELS 单位）', () => {
  assert(api.lsPx('0.08em', 12) === 0.96, 'lsPx(0.08em,12)=' + api.lsPx('0.08em', 12));
  assert(api.lsPx('-0.02em', 40) === -0.8, 'lsPx(-0.02em,40)=' + api.lsPx('-0.02em', 40));
  assert(api.lsPx('0em', 14) === 0, 'lsPx(0em,14)=' + api.lsPx('0em', 14));
  return '0.08em@12=0.96px';
});

ok('小程序 rpx 与插件 px 值换算自洽（rpx = px × 2，375 屏宽）', () => {
  const group = tokens['mini-program'].typography.miniApp;
  for (const lv of LEVELS) {
    const ext = group[lv].fontSize.$extensions['brand.typography'];
    const rpx = parseInt(ext.rpx.replace('rpx', ''), 10);
    const px = api.px(group[lv].fontSize.value);
    assert(rpx === px * 2, lv + '：' + rpx + 'rpx != ' + px + 'px×2');
  }
  return '8 级一致';
});

ok('样式名命名规则统一（端/层级，无空格）', () => {
  for (const spec of api.SPECS) {
    assert(/^(Workbench|Site|MiniApp)\/(Display|H1|H2|H3|Body-Lg|Body|Caption|Overline)$/.test(spec.name), '命名不符：' + spec.name);
  }
  return '24/24';
});

console.log('');
console.log('SUMMARY: ' + pass + ' passed, ' + fail + ' failed');
process.exitCode = fail === 0 ? 0 : 1;
