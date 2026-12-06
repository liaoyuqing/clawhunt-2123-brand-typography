#!/usr/bin/env node
/**
 * 在 Node 沙箱里用 mock figma API 运行 code.js，验证 24 个文字样式与 token 完全一致。
 * 用法：node tools/figma-text-styles/test-plugin.mjs
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const pluginCode = readFileSync(join(HERE, 'code.js'), 'utf8');
const tokens = JSON.parse(readFileSync(join(ROOT, 'tokens', 'typography.tokens.json'), 'utf8'));

let pass = 0;
let fail = 0;

function ok(name, fn) {
  try {
    fn();
    pass++;
    console.log('PASS  ' + name);
  } catch (err) {
    fail++;
    console.log('FAIL  ' + name + '  -> ' + (err && err.message ? err.message : err));
  }
}

async function okAsync(name, fn) {
  try {
    await fn();
    pass++;
    console.log('PASS  ' + name);
  } catch (err) {
    fail++;
    console.log('FAIL  ' + name + '  -> ' + (err && err.message ? err.message : err));
  }
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function loadPlugin(source) {
  const module = { exports: {} };
  const context = vm.createContext({
    module,
    exports: module.exports,
    console,
    JSON,
    Math,
    String,
    Number,
    Object,
    Array,
    isFinite,
    parseFloat,
    RegExp,
  });
  vm.runInContext(source, context, { filename: 'code.js' });
  return module.exports;
}

function makeFigma(families) {
  const store = new Map();
  let seq = 0;
  const api = {
    listAvailableFontsAsync: async () => {
      const out = [];
      for (const [family, styles] of Object.entries(families)) {
        for (const style of styles) out.push({ fontName: { family, style } });
      }
      return out;
    },
    loadFontAsync: async (fontName) => {
      const styles = families[fontName.family];
      if (!styles || !styles.includes(fontName.style)) {
        throw new Error('font not available: ' + fontName.family + ' ' + fontName.style);
      }
    },
    getLocalTextStylesAsync: async () => Array.from(store.values()),
    createTextStyle: () => {
      const style = { name: '', fontName: null, fontSize: null, lineHeight: null, letterSpacing: null, description: '' };
      store.set('s' + ++seq, style);
      return style;
    },
    notify: () => {},
    ui: { postMessage: () => {} },
  };
  return { api, store };
}

const api = loadPlugin(pluginCode);
const specs = api.buildSpecs(tokens);

const EXPECTED_NAMES = [];
const PREFIX = { workbench: 'Workbench', site: 'Site', miniApp: 'MiniApp' };
for (const group of Object.keys(PREFIX)) {
  for (const level of ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline']) {
    const label = { display: 'Display', 'body-lg': 'Body-Lg', body: 'Body', caption: 'Caption', overline: 'Overline' }[level] || level.toUpperCase();
    EXPECTED_NAMES.push(PREFIX[group] + '/' + label);
  }
}

ok('code.js 可被沙箱加载并导出接口', () => {
  assert(typeof api.buildSpecs === 'function', 'buildSpecs 缺失');
  assert(typeof api.createStyles === 'function', 'createStyles 缺失');
});

ok('生成 3 端 × 8 级 = 24 条样式规格', () => {
  assert(specs.length === 24, '期望 24 条，实际 ' + specs.length);
});

ok('样式名集合与预期 24 个完全一致且唯一', () => {
  const names = specs.map((s) => s.name);
  const unique = new Set(names);
  assert(unique.size === 24, '样式名重复：' + names.join(','));
  const missing = EXPECTED_NAMES.filter((n) => !unique.has(n));
  assert(missing.length === 0, '缺少样式名：' + missing.join(','));
});

ok('每条规格的字号/行高/字重/字间距与 token 数值一致', () => {
  const group = { workbench: 'workbench', site: 'site', miniApp: 'miniApp' };
  for (const spec of specs) {
    const lv = tokens[Object.keys(group)[0]];
    const setNames = { workbench: 'web-workbench', site: 'web-site', miniApp: 'mini-program' };
    const token = tokens[setNames[spec.groupName]].typography[spec.groupName][spec.level];
    assert(spec.fontSize === parseFloat(token.fontSize.value), spec.name + ' 字号不一致');
    assert(spec.lineHeight === parseFloat(token.lineHeight.value), spec.name + ' 行高不一致');
    assert(spec.fontWeight === String(token.fontWeight.value), spec.name + ' 字重不一致');
    assert(spec.letterSpacingEm === parseFloat(token.letterSpacing.value), spec.name + ' 字间距不一致');
  }
});

ok('token 缺失层级时 buildSpecs 必须抛错', () => {
  const broken = JSON.parse(JSON.stringify(tokens));
  delete broken['web-site'].typography.site.h2;
  let threw = false;
  try {
    api.buildSpecs(broken);
  } catch (err) {
    threw = /missing level h2/.test(err.message);
  }
  assert(threw, '缺层级没有抛错');
});

ok('样式名重复时 buildSpecs 必须抛错', () => {
  const broken = JSON.parse(JSON.stringify(tokens));
  broken['web-site'].typography.site.h1.styleName.value = 'Workbench/Display';
  let threw = false;
  try {
    api.buildSpecs(broken);
  } catch (err) {
    threw = /duplicated style name/.test(err.message);
  }
  assert(threw, '重复样式名没有抛错');
});

ok('缺 $metadata 时 buildSpecs 必须抛错', () => {
  let threw = false;
  try {
    api.buildSpecs({ core: {} });
  } catch (err) {
    threw = /tokenSetOrder/.test(err.message);
  }
  assert(threw, '缺 tokenSetOrder 没有抛错');
});

await okAsync('创建 24 个样式（Inter 提供 Regular + Semi Bold）', async () => {
  const { api: figma, store } = makeFigma({ Inter: ['Regular', 'Semi Bold'] });
  const result = await api.createStyles(figma, specs);
  assert(result.created === 24, '期望新建 24，实际 ' + result.created);
  assert(result.updated === 0, '期望更新 0，实际 ' + result.updated);
  assert(store.size === 24, '样式表数量应为 24，实际 ' + store.size);
  assert(result.family === 'Inter', '字体族应为 Inter，实际 ' + result.family);
  const h1 = Array.from(store.values()).find((s) => s.name === 'Workbench/H1');
  assert(h1, '缺少 Workbench/H1');
  assert(h1.fontSize === 32, 'H1 字号应为 32，实际 ' + h1.fontSize);
  assert(h1.lineHeight.unit === 'PIXELS' && h1.lineHeight.value === 40, 'H1 行高应为 40px');
  assert(h1.fontName.style === 'Semi Bold', 'H1 字重 600 应映射 Semi Bold');
  assert(h1.letterSpacing.unit === 'PERCENT' && h1.letterSpacing.value === -1, 'H1 字间距应为 -1%');
  assert(h1.description === 'token: typography.workbench.h1', 'description 应写入 token 路径');
});

await okAsync('重复运行幂等：更新 24 个，不新建', async () => {
  const { api: figma, store } = makeFigma({ Inter: ['Regular', 'Semi Bold'] });
  await api.createStyles(figma, specs);
  const second = await api.createStyles(figma, specs);
  assert(second.created === 0, '第二次不应新建，实际新建 ' + second.created);
  assert(second.updated === 24, '第二次应更新 24，实际 ' + second.updated);
  assert(store.size === 24, '样式表不应增长，实际 ' + store.size);
});

await okAsync('字体族回退：仅 PingFang SC 时选 PingFang SC，600 命中 Semibold', async () => {
  const { api: figma, store } = makeFigma({ 'PingFang SC': ['Regular', 'Medium', 'Semibold'] });
  const result = await api.createStyles(figma, specs);
  assert(result.family === 'PingFang SC', '应选择 PingFang SC，实际 ' + result.family);
  assert(result.created === 24, '应创建 24 个');
  const display = Array.from(store.values()).find((s) => s.name === 'Site/Display');
  assert(display.fontName.style === 'Semibold', '600 应命中 Semibold，实际 ' + display.fontName.style);
});

await okAsync('字体族只剩 Inter Regular 时回退 Regular 并仍创建 24 个', async () => {
  const { api: figma } = makeFigma({ Inter: ['Regular'] });
  const result = await api.createStyles(figma, specs);
  assert(result.created === 24, '应创建 24 个');
  assert(result.family === 'Inter', '应回退 Inter');
  assert(result.styles.every((s) => s.weight), '样式列表应带字重');
  const six = result.styles.filter((s) => s.weight === '600');
  assert(six.length === 15, '600 字重样式应为 15 个（display/h1/h2/h3/overline × 3 端），实际 ' + six.length);
});

await okAsync('无可用字体时抛错而不是静默跳过', async () => {
  const { api: figma } = makeFigma({ 'Comic Sans MS': ['Regular'] });
  let threw = false;
  try {
    await api.createStyles(figma, specs);
  } catch (err) {
    threw = /no usable font family/.test(err.message);
  }
  assert(threw, '无可用字体应抛错');
});

console.log('');
console.log('RESULT: ' + pass + ' passed, ' + fail + ' failed');
process.exitCode = fail === 0 ? 0 : 1;
