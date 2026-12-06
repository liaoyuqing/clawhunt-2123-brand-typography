/* global figma, __html__ */
/**
 * 品牌规范 · 字体与排版：一键创建 24 个 Figma 文字样式。
 * 输入：仓库里的 tokens/typography.tokens.json（与文档同源，不复制第二份）。
 * 输出：Workbench/*、Site/*、MiniApp/* 共 3 端 × 8 级 = 24 个 Text Style。
 * 本文件同时被 test-plugin.mjs 在 Node 沙箱里以 mock figma 运行。
 */

var LEVEL_ORDER = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline'];

/* Figma 端可用的近似字体族，按优先级探测；最终网页字体仍以 CSS 字体栈为准。 */
var FONT_PREFERENCE = ['PingFang SC', 'Source Han Sans SC', 'Noto Sans SC', 'Inter', 'Roboto'];

/* 字重 -> 字体样式名候选（不同字体族命名不一致：Semi Bold / Semibold / Demi Bold）。 */
var WEIGHT_STYLE_HINTS = {
  '400': ['Regular', 'Normal', 'Book'],
  '500': ['Medium', 'Regular'],
  '600': ['Semi Bold', 'Semibold', 'SemiBold', 'Demi Bold', 'Medium', 'Bold', 'Regular'],
  '700': ['Bold', 'Semi Bold', 'Semibold', 'Regular']
};

function normalizeFontStyle(name) {
  return String(name).toLowerCase().replace(/[\s_-]/g, '');
}

function parsePx(value) {
  var n = parseFloat(String(value));
  if (!isFinite(n) || n <= 0) throw new Error('invalid px value: ' + String(value));
  return n;
}

function parseEm(value) {
  var n = parseFloat(String(value));
  if (!isFinite(n)) throw new Error('invalid letterSpacing value: ' + String(value));
  return n;
}

function assertToken(token, path) {
  if (!token || typeof token !== 'object' || !('value' in token)) {
    throw new Error('token missing or malformed: ' + path);
  }
  return token.value;
}

/* 遍历 token 集合，产出 24 条样式规格（纯函数，不碰 figma）。 */
function buildSpecs(tokens) {
  if (!tokens || !tokens.$metadata || !Array.isArray(tokens.$metadata.tokenSetOrder)) {
    throw new Error('token file must declare $metadata.tokenSetOrder');
  }
  var specs = [];
  for (var s = 0; s < tokens.$metadata.tokenSetOrder.length; s++) {
    var setName = tokens.$metadata.tokenSetOrder[s];
    var set = tokens[setName];
    if (!set || !set.typography) continue;
    var groupNames = Object.keys(set.typography);
    for (var g = 0; g < groupNames.length; g++) {
      var groupName = groupNames[g];
      var group = set.typography[groupName];
      for (var i = 0; i < LEVEL_ORDER.length; i++) {
        var level = LEVEL_ORDER[i];
        var lv = group[level];
        if (!lv) throw new Error('missing level ' + level + ' in ' + setName + '/' + groupName);
        var prefix = 'typography.' + groupName + '.' + level + '.';
        var styleName = assertToken(lv.styleName, prefix + 'styleName');
        if (typeof styleName !== 'string' || styleName.indexOf('/') < 0) {
          throw new Error('styleName must look like "Workbench/H1": ' + String(styleName));
        }
        specs.push({
          name: styleName,
          level: level,
          setName: setName,
          groupName: groupName,
          tokenPath: 'typography.' + groupName + '.' + level,
          fontSize: parsePx(assertToken(lv.fontSize, prefix + 'fontSize')),
          lineHeight: parsePx(assertToken(lv.lineHeight, prefix + 'lineHeight')),
          fontWeight: String(assertToken(lv.fontWeight, prefix + 'fontWeight')),
          letterSpacingEm: parseEm(assertToken(lv.letterSpacing, prefix + 'letterSpacing'))
        });
      }
    }
  }
  var names = {};
  for (var k = 0; k < specs.length; k++) {
    if (names[specs[k].name]) throw new Error('duplicated style name: ' + specs[k].name);
    names[specs[k].name] = true;
  }
  return specs;
}

function pickStyleForWeight(availableStyles, weight) {
  var hints = WEIGHT_STYLE_HINTS[String(weight)] || ['Regular'];
  var upright = availableStyles.filter(function (name) {
    return !/italic|oblique/i.test(String(name));
  });
  var pool = upright.length ? upright : availableStyles;
  for (var h = 0; h < hints.length; h++) {
    for (var i = 0; i < pool.length; i++) {
      if (normalizeFontStyle(pool[i]) === normalizeFontStyle(hints[h])) return pool[i];
    }
  }
  for (var j = 0; j < pool.length; j++) {
    if (normalizeFontStyle(pool[j]) === 'regular') return pool[j];
  }
  return pool[0];
}

function pickFontFamily(fonts) {
  for (var f = 0; f < FONT_PREFERENCE.length; f++) {
    var family = FONT_PREFERENCE[f];
    var styles = [];
    for (var i = 0; i < fonts.length; i++) {
      if (fonts[i].fontName && fonts[i].fontName.family === family) styles.push(fonts[i].fontName.style);
    }
    if (styles.length) return { family: family, styles: styles };
  }
  return null;
}

async function getLocalStyles(figmaApi) {
  if (typeof figmaApi.getLocalTextStylesAsync === 'function') {
    return await figmaApi.getLocalTextStylesAsync();
  }
  return figmaApi.getLocalTextStyles();
}

/* 创建或更新样式；同名样式幂等更新，不产生重复。 */
async function createStyles(figmaApi, specs) {
  var fonts = await figmaApi.listAvailableFontsAsync();
  var picked = pickFontFamily(fonts);
  if (!picked) throw new Error('no usable font family among: ' + FONT_PREFERENCE.join(', '));
  var existing = await getLocalStyles(figmaApi);
  var byName = {};
  for (var e = 0; e < existing.length; e++) byName[existing[e].name] = existing[e];
  var created = 0;
  var updated = 0;
  var createdNames = [];
  for (var i = 0; i < specs.length; i++) {
    var spec = specs[i];
    var styleName = pickStyleForWeight(picked.styles, spec.fontWeight);
    var fontName = { family: picked.family, style: styleName };
    await figmaApi.loadFontAsync(fontName);
    var style = byName[spec.name];
    if (style) {
      updated++;
    } else {
      style = figmaApi.createTextStyle();
      style.name = spec.name;
      byName[spec.name] = style;
      created++;
      createdNames.push(spec.name);
    }
    style.fontName = fontName;
    style.fontSize = spec.fontSize;
    style.lineHeight = { unit: 'PIXELS', value: spec.lineHeight };
    style.letterSpacing = { unit: 'PERCENT', value: Math.round(spec.letterSpacingEm * 100) };
    if ('description' in style) style.description = 'token: ' + spec.tokenPath;
  }
  return {
    created: created,
    updated: updated,
    total: specs.length,
    family: picked.family,
    createdNames: createdNames,
    styles: specs.map(function (s) { return { name: s.name, size: s.fontSize, line: s.lineHeight, weight: s.fontWeight, token: s.tokenPath }; })
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    buildSpecs: buildSpecs,
    createStyles: createStyles,
    pickFontFamily: pickFontFamily,
    pickStyleForWeight: pickStyleForWeight,
    normalizeFontStyle: normalizeFontStyle,
    LEVEL_ORDER: LEVEL_ORDER,
    FONT_PREFERENCE: FONT_PREFERENCE
  };
} else {
  figma.showUI(__html__, { width: 460, height: 620, themeColors: true });

  figma.ui.onmessage = async function (msg) {
    if (!msg) return;
    if (msg.type === 'create') {
      try {
        var tokens = JSON.parse(msg.payload);
        var specs = buildSpecs(tokens);
        var result = await createStyles(figma, specs);
        figma.ui.postMessage({ type: 'done', result: result });
        figma.notify('文字样式完成：新建 ' + result.created + ' 个，更新 ' + result.updated + ' 个');
      } catch (err) {
        figma.ui.postMessage({ type: 'error', message: String(err && err.message ? err.message : err) });
      }
    } else if (msg.type === 'cancel') {
      figma.closePlugin();
    }
  };
}
