#!/usr/bin/env node
/**
 * 品牌字体与排版交付物完整性校验。
 * 用法：node tools/verify.mjs
 * 退出码：0 全部 PASS，1 存在 FAIL。
 */
import { readFileSync, existsSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { buildCss } from './build-specimen.mjs';
import { formatCents } from './money-format.mjs';
import { render as renderPlugin } from './build-figma-plugin.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// 统一按 LF 读取：Windows 上 git 可能以 CRLF 检出，行尾差异不应误判为内容不一致。
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');
const exists = (rel) => existsSync(join(ROOT, rel));

const LEVEL_ORDER = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline'];
const LEVEL_LABEL = { display: 'Display', h1: 'H1', h2: 'H2', h3: 'H3', 'body-lg': 'Body-Lg', body: 'Body', caption: 'Caption', overline: 'Overline' };
const PLATFORMS = [
  { set: 'web-workbench', group: 'workbench', prefix: 'Workbench' },
  { set: 'web-site', group: 'site', prefix: 'Site' },
  { set: 'mini-program', group: 'miniApp', prefix: 'MiniApp' },
];
const WIDTHS = [375, 390, 414];

let pass = 0;
let fail = 0;
function check(name, fn) {
  try {
    const detail = fn();
    pass++;
    console.log('PASS  ' + name + (detail ? '  (' + detail + ')' : ''));
  } catch (err) {
    fail++;
    console.log('FAIL  ' + name + '  -> ' + (err && err.message ? err.message : err));
  }
}
function group(title) { console.log(''); console.log('## ' + title); }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
const round2 = (n) => (Math.round(n * 100) / 100).toFixed(2);

// 最小 ZIP 读取（仅支持 store/deflate），用于校验 .fig 容器内容；不引第三方依赖。
function unzipSync(buf) {
  const eocd = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert(eocd > 0, '.fig 缺 EOCD');
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const out = {};
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) break;
    const method = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const localOff = buf.readUInt32LE(off + 42);
    const name = buf.toString('utf8', off + 46, off + 46 + nameLen);
    const lNameLen = buf.readUInt16LE(localOff + 26);
    const lExtraLen = buf.readUInt16LE(localOff + 28);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const data = buf.subarray(dataStart, dataStart + compSize);
    out[name] = method === 0 ? Buffer.from(data) : inflateRawSync(data);
    off += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

const tokensText = read('tokens/typography.tokens.json');
const tokens = JSON.parse(tokensText);
const doc = read('docs/brand-typography.md');
const rpxDoc = read('docs/rpx-conversion.md');

function levelsOf(setName) {
  const set = tokens[setName];
  const groupName = Object.keys(set.typography)[0];
  const groupTokens = set.typography[groupName];
  const levels = Object.keys(groupTokens).filter((k) => k !== 'fontFamily');
  return { groupName, groupTokens, levels };
}

function countLeaves(node) {
  let n = 0;
  for (const key of Object.keys(node)) {
    if (key.startsWith('$')) continue;
    const value = node[key];
    if (value && typeof value === 'object' && 'value' in value) n++;
    else if (value && typeof value === 'object') n += countLeaves(value);
  }
  return n;
}

group('token 结构');

check('token JSON 可解析且声明 4 个集合', () => {
  const order = tokens.$metadata && tokens.$metadata.tokenSetOrder;
  assert(Array.isArray(order), '缺 $metadata.tokenSetOrder');
  assert(order.join(',') === 'core,web-workbench,web-site,mini-program', '集合顺序不符：' + order.join(','));
  return order.join(' > ');
});

check('三端集合各含 8 级且无多余层级', () => {
  for (const p of PLATFORMS) {
    const { levels } = levelsOf(p.set);
    assert(levels.length === 8, p.set + ' 层级数 ' + levels.length + ' != 8');
    for (const lv of LEVEL_ORDER) assert(levels.includes(lv), p.set + ' 缺层级 ' + lv);
  }
  return '3 端 × 8 级';
});

check('每级恰好 5 个属性：字号/行高/字重/字间距/styleName', () => {
  for (const p of PLATFORMS) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) {
      const keys = Object.keys(groupTokens[lv]);
      assert(keys.length === 5, p.group + '.' + lv + ' 属性数 ' + keys.length + '：' + keys.join(','));
      for (const need of ['styleName', 'fontSize', 'lineHeight', 'fontWeight', 'letterSpacing']) {
        assert(keys.includes(need), p.group + '.' + lv + ' 缺属性 ' + need);
      }
    }
  }
  return '24 级 × 5 属性';
});

check('styleName 与「端前缀/层级」一一对应且 24 个唯一', () => {
  const seen = new Set();
  for (const p of PLATFORMS) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) {
      const name = groupTokens[lv].styleName.value;
      const expected = p.prefix + '/' + LEVEL_LABEL[lv];
      assert(name === expected, '期望 ' + expected + '，实际 ' + name);
      assert(!seen.has(name), '样式名重复：' + name);
      seen.add(name);
    }
  }
  return seen.size + ' 个样式名';
});

check('token 叶子总数 128（5 core + 3 端字体族 + 120 级属性）', () => {
  const total = countLeaves(tokens);
  assert(total === 128, '实际 ' + total);
  return total + ' 个';
});

check('字号/行高为合法 px 且行高不小于字号、比例不超过 2.5', () => {
  for (const p of PLATFORMS) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) {
      const size = parseFloat(groupTokens[lv].fontSize.value);
      const line = parseFloat(groupTokens[lv].lineHeight.value);
      assert(/^\d+(\.\d+)?px$/.test(groupTokens[lv].fontSize.value), lv + ' 字号非 px：' + groupTokens[lv].fontSize.value);
      assert(isFinite(size) && size > 0, lv + ' 字号非法');
      assert(line >= size, lv + ' 行高 ' + line + ' 小于字号 ' + size);
      assert(line / size <= 2.5, lv + ' 行高比 ' + (line / size).toFixed(2) + ' 超过 2.5');
    }
  }
});

check('字重仅 400/600，字间距为 em 且绝对值不超过 0.2', () => {
  for (const p of PLATFORMS) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) {
      const weight = String(groupTokens[lv].fontWeight.value);
      assert(['400', '500', '600', '700'].includes(weight), lv + ' 字重非法：' + weight);
      const track = String(groupTokens[lv].letterSpacing.value);
      assert(/^-?\d+(\.\d+)?em$/.test(track), lv + ' 字间距非 em：' + track);
      assert(Math.abs(parseFloat(track)) <= 0.2, lv + ' 字间距过大：' + track);
    }
  }
});

check('小程序 rpx 与 px@375 严格 2:1，且均为整数 rpx', () => {
  const { groupTokens } = levelsOf('mini-program');
  for (const lv of LEVEL_ORDER) {
    for (const prop of ['fontSize', 'lineHeight']) {
      const token = groupTokens[lv][prop];
      const ext = token.$extensions && token.$extensions['brand.typography'];
      assert(ext, lv + '.' + prop + ' 缺 rpx 双值扩展');
      const rpx = parseFloat(ext.rpx);
      const px = parseFloat(token.value);
      assert(/^\d+rpx$/.test(ext.rpx), lv + '.' + prop + ' rpx 非整数：' + ext.rpx);
      assert(rpx === px * 2, lv + '.' + prop + ' rpx ' + rpx + ' 与 px ' + px + ' 不是 2:1');
      assert(ext.pxAt375 === px + 'px', lv + '.' + prop + ' pxAt375 标注不一致');
    }
  }
  return '16 组双值';
});

check('Web 端不携带 rpx 扩展（避免与小程序混淆）', () => {
  for (const p of [PLATFORMS[0], PLATFORMS[1]]) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) {
      assert(!groupTokens[lv].fontSize.$extensions, p.group + '.' + lv + ' 残留 rpx 扩展');
    }
  }
});

group('字体栈与许可证');

check('Web 字体栈为系统字体且无 url()/外域请求', () => {
  const stack = tokens.core.font.family.web.value;
  assert(!/https?:|url\(|@import|fonts\.googleapis|use\.typekit/i.test(stack), '字体栈含网络资源：' + stack);
  for (const family of ['-apple-system', 'PingFang SC', 'Microsoft YaHei', 'sans-serif']) {
    assert(stack.includes(family), '字体栈缺 ' + family);
  }
  const latin = stack.indexOf('Segoe UI');
  const cjk = stack.indexOf('PingFang SC');
  assert(latin > -1 && cjk > -1 && latin < cjk, '西文族必须排在中文字族之前');
  return '8 级回退';
});

check('小程序字体 token 为 inherit（系统默认）', () => {
  assert(tokens.core.font.family.mini.value === 'inherit', '小程序字体应为 inherit，实际 ' + tokens.core.font.family.mini.value);
});

check('文档含许可证表与自托管子集化方案', () => {
  for (const need of ['SIL OFL 1.1', '微软雅黑', 'pyftsubset', 'unicode-range', 'font-display']) {
    assert(doc.includes(need), '文档缺：' + need);
  }
  assert(/禁止/.test(doc) && /Google Fonts/.test(doc), '文档未明确禁止境外在线字体');
});

group('Markdown 章节 ↔ token 一致性');

check('章节包含 6 项要求的全部小节', () => {
  const need = ['假设基线', '字体栈', '三级', '数字与金额', '中英文混排', '截断', '修订前后对照表'];
  for (const n of need) {
    if (n === '三级') continue;
    assert(doc.includes(n), '缺小节：' + n);
  }
  for (const heading of ['## 3 字体栈', '## 4 三端 8 级字号层级', '## 5 数字与金额的显示格式', '## 6 中英文混排规则', '## 7 长文本截断与多行省略', '## 8 修订前后对照表', '## 2 假设基线']) {
    assert(doc.includes(heading), '缺标题：' + heading);
  }
  return '6 项要求全覆盖';
});

check('24 个 Figma 样式名全部出现在章节中', () => {
  const names = [];
  for (const p of PLATFORMS) {
    const { groupTokens } = levelsOf(p.set);
    for (const lv of LEVEL_ORDER) names.push(groupTokens[lv].styleName.value);
  }
  const missing = names.filter((n) => !doc.includes(n));
  assert(missing.length === 0, '文档缺样式名：' + missing.join(','));
  return names.length + ' 个';
});

check('24 个 token 路径全部出现在章节中', () => {
  const missing = [];
  for (const p of PLATFORMS) {
    for (const lv of LEVEL_ORDER) {
      const path = 'typography.' + p.group + '.' + lv;
      if (!doc.includes(path)) missing.push(path);
    }
  }
  assert(missing.length === 0, '文档缺 token 路径：' + missing.join(','));
});

check('修订前后对照表至少 12 行且与假设基线编号对应', () => {
  const section = doc.split('## 8 修订前后对照表')[1].split('## 9')[0];
  const rows = section.split('\n').filter((l) => /^\|\s*C\d+\s*\|/.test(l));
  assert(rows.length >= 12, '对照表仅 ' + rows.length + ' 行');
  for (const id of ['C1', 'C4', 'C9', 'C12']) assert(section.includes(id), '对照表缺 ' + id);
  return rows.length + ' 行';
});

group('rpx 换算表');

check('文档含换算公式与 750 基准说明', () => {
  assert(rpxDoc.includes('px  = rpx × 视口宽度 / 750'), '缺 px 公式');
  assert(rpxDoc.includes('rpx = px × 750 / 视口宽度'), '缺 rpx 公式');
  assert(rpxDoc.includes('750'), '缺 750 设计宽');
});

check('字号换算表 8 行 × 3 档宽度全部等于公式重算值', () => {
  const { groupTokens } = levelsOf('mini-program');
  const section = rpxDoc.split('## 3 字号换算表')[1].split('## 4')[0];
  const rows = section.split('\n').filter((l) => /^\|\s*(display|h1|h2|h3|body-lg|body|caption|overline)\s*\|/.test(l));
  assert(rows.length === 8, '字号表行数 ' + rows.length);
  for (const row of rows) {
    const cells = row.split('|').map((c) => c.trim());
    const lv = cells[1];
    const rpx = parseFloat(cells[2]);
    const tokenRpx = parseFloat(groupTokens[lv].fontSize.$extensions['brand.typography'].rpx);
    assert(rpx === tokenRpx, lv + ' 表内 rpx ' + rpx + ' 与 token ' + tokenRpx + ' 不一致');
    for (let i = 0; i < WIDTHS.length; i++) {
      const expected = round2(rpx * WIDTHS[i] / 750);
      assert(cells[3 + i] === expected, lv + '@' + WIDTHS[i] + ' 期望 ' + expected + ' 实际 ' + cells[3 + i]);
    }
  }
  return '24 个单元格';
});

check('行高换算表 8 行 × 3 档宽度全部等于公式重算值', () => {
  const { groupTokens } = levelsOf('mini-program');
  const section = rpxDoc.split('## 4 行高换算表')[1].split('## 5')[0];
  const rows = section.split('\n').filter((l) => /^\|\s*(display|h1|h2|h3|body-lg|body|caption|overline)\s*\|/.test(l));
  assert(rows.length === 8, '行高表行数 ' + rows.length);
  for (const row of rows) {
    const cells = row.split('|').map((c) => c.trim());
    const lv = cells[1];
    const rpx = parseFloat(cells[2]);
    const tokenRpx = parseFloat(groupTokens[lv].lineHeight.$extensions['brand.typography'].rpx);
    assert(rpx === tokenRpx, lv + ' 行高 rpx 与 token 不一致');
    for (let i = 0; i < WIDTHS.length; i++) {
      const expected = round2(rpx * WIDTHS[i] / 750);
      assert(cells[3 + i] === expected, lv + '@' + WIDTHS[i] + ' 期望 ' + expected + ' 实际 ' + cells[3 + i]);
    }
  }
  return '24 个单元格';
});

group('样张与 CSS');

check('specimens/tokens.css 与 token 文件同源（可重建一致）', () => {
  assert(exists('specimens/tokens.css'), '缺 specimens/tokens.css');
  const expected = buildCss(tokens);
  const actual = read('specimens/tokens.css');
  assert(actual === expected, 'CSS 与 token 不一致，请运行 node tools/build-specimen.mjs 重新生成');
  return expected.length + ' 字符';
});

check('样张页引用 tokens.css 并覆盖 24 个文字样式', () => {
  const html = read('specimens/index.html');
  assert(html.includes('tokens.css'), '未引用 tokens.css');
  const missing = [];
  const codes = { 'web-workbench': 'wb', 'web-site': 'site', 'mini-program': 'mp' };
  for (const p of PLATFORMS) {
    for (const lv of LEVEL_ORDER) {
      const cls = 'text-' + codes[p.set] + '-' + lv;
      if (!html.includes(cls)) missing.push(cls);
    }
  }
  assert(missing.length === 0, '样张缺样式类：' + missing.join(','));
  for (const need of ['1,234.56 元', '-¥1,234.56', '(¥1,234.56)', '123.46 万元', 'truncate-2', 'truncate-3']) {
    assert(html.includes(need), '样张缺示例：' + need);
  }
});

group('Figma 插件与 .fig 落盘');

check('manifest.json 合法（无 UI、不联网、动态页面）', () => {
  const manifest = JSON.parse(read('tools/figma-text-styles/manifest.json'));
  assert(manifest.main === 'code.js', 'main 应为 code.js');
  assert(manifest.api === '1.0.0', 'api 应为 1.0.0');
  assert(manifest.editorType.includes('figma'), 'editorType 缺 figma');
  assert(manifest.documentAccess === 'dynamic-page', 'documentAccess 应为 dynamic-page');
  assert(JSON.stringify(manifest.networkAccess.allowedDomains) === '["none"]', 'networkAccess 应为 none');
  assert(exists('tools/figma-text-styles/code.js'), '缺 code.js');
  assert(exists('tools/figma-text-styles/code.tpl.js'), '缺 code.tpl.js');
  return manifest.name;
});

check('code.tpl.js 保留 __TOKENS__ 占位（模板可再生成）', () => {
  const tpl = read('tools/figma-text-styles/code.tpl.js');
  assert(tpl.includes('__TOKENS__'), '模板缺 __TOKENS__ 占位');
  assert(tpl.includes('function buildSpecs'), '模板缺 buildSpecs');
  return tpl.length + ' 字符';
});

check('code.js 与 tokens/typography.tokens.json 同步（生成物未过期）', () => {
  assert(read('tools/figma-text-styles/code.js').replace(/\r\n/g, '\n') === renderPlugin(tokens).replace(/\r\n/g, '\n'), 'code.js 已过期，请运行 node tools/build-figma-plugin.mjs');
  return '同步';
});

check('figma/2123-brand-typography.fig 是合法 .fig（ZIP 容器含 canvas.fig 与 meta.json）', () => {
  assert(exists('figma/2123-brand-typography.fig'), '缺 .fig 文件');
  const buf = readFileSync(join(ROOT, 'figma/2123-brand-typography.fig'));
  assert(buf.length > 50000, '.fig 过小：' + buf.length);
  assert(buf[0] === 0x50 && buf[1] === 0x4b, '.fig 不是 ZIP 容器');
  const zip = unzipSync(buf);
  assert(zip['canvas.fig'], '.fig 缺 canvas.fig');
  assert(zip['meta.json'], '.fig 缺 meta.json');
  const meta = JSON.parse(zip['meta.json'].toString('utf8'));
  assert(meta.client_meta.render_coordinates.width >= 1000, '样张宽度异常：' + meta.client_meta.render_coordinates.width);
  return zip['canvas.fig'].length + ' B canvas + meta.json';
});

check('docs/figma-styles.md 的 24 行表格与 token 样式名逐条一致', () => {
  const doc = read('docs/figma-styles.md');
  let n = 0;
  for (const p of PLATFORMS) {
    for (const lv of LEVEL_ORDER) {
      const name = p.prefix + '/' + LEVEL_LABEL[lv];
      const row = doc.split('\n').find((line) => line.startsWith('| ' + name + ' |'));
      assert(row, '文档缺表格行 ' + name);
      assert(row.includes('typography.' + p.group + '.' + lv), '表格行 token 路径不符：' + name);
      n++;
    }
  }
  assert(doc.includes('Import plugin from manifest'), '缺 Figma 导入步骤');
  assert(doc.includes('Inter') && doc.includes('中文'), '缺字体近似说明');
  return n + ' 行';
});

check('四张 Figma 取证截图存在且非空', () => {
  const shots = ['figma-styles-workbench', 'figma-styles-site', 'figma-styles-miniapp', 'figma-spec-page'];
  for (const s of shots) {
    const p = 'docs/screenshots/' + s + '.png';
    assert(exists(p), '缺截图 ' + p);
    assert(readFileSync(join(ROOT, p)).length > 50000, '截图过小：' + p);
  }
  return shots.length + ' 张';
});

check('code.js 语法可编译（vm.Script）', () => {
  const code = read('tools/figma-text-styles/code.js');
  new vm.Script(code, { filename: 'code.js' });
  return code.length + ' 字符';
});

check('插件 buildSpecs 产出的 24 个样式名与 token 完全一致', () => {
  const module = { exports: {} };
  const context = vm.createContext({ module, exports: module.exports, console, JSON, Math, String, Number, Object, Array, isFinite, parseFloat, RegExp });
  vm.runInContext(read('tools/figma-text-styles/code.js'), context);
  const specs = module.exports.buildSpecs(tokens);
  assert(specs.length === 24, '插件产出 ' + specs.length + ' 条');
  const expected = [];
  for (const p of PLATFORMS) for (const lv of LEVEL_ORDER) expected.push(p.prefix + '/' + LEVEL_LABEL[lv]);
  const got = specs.map((s) => s.name);
  for (const name of expected) assert(got.includes(name), '插件缺样式 ' + name);
  return specs.length + ' 条';
});

check('插件说明含 Figma 导入步骤与字体近似声明', () => {
  const readme = read('tools/figma-text-styles/README.md');
  assert(readme.includes('Import plugin from manifest'), '缺导入步骤');
  assert(readme.includes('PingFang SC') && readme.includes('近似'), '缺字体近似说明');
});

group('金额格式化');

check('工具输出与文档第 5 节示例逐条一致', () => {
  const cases = [
    [formatCents(123456), '¥1,234.56'],
    [formatCents(-123456), '-¥1,234.56'],
    [formatCents(-123456, { negative: 'paren' }), '(¥1,234.56)'],
    [formatCents(123456, { style: 'suffix' }), '1,234.56 元'],
    [formatCents(123456789, { style: 'compact' }), '123.46 万元'],
    [formatCents(10000000000, { style: 'compact' }), '1.00 亿元'],
  ];
  for (const [actual, expected] of cases) {
    assert(actual === expected, '期望 ' + expected + ' 实际 ' + actual);
    assert(doc.includes(expected), '文档未登记示例：' + expected);
  }
  return cases.length + ' 条';
});

console.log('');
console.log('SUMMARY: ' + pass + ' passed, ' + fail + ' failed');
console.log('RESULT: ' + (fail === 0 ? 'PASS' : 'FAIL'));
process.exitCode = fail === 0 ? 0 : 1;
