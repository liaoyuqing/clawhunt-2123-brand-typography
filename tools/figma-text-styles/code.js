// ClawForge 2123 — 品牌规范文字样式构建插件（模板，勿直接改 code.js）
// 数据源：仓库 tokens/typography.tokens.json；构建：node tools/build-figma-plugin.mjs
// 运行效果：在 Figma 中重建 24 个本地文字样式（同名先删后建），并生成一页 24 行样张。
// 说明：Figma 插件沙箱不能读仓库文件，故把 token 的排版子集内联进 code.js；
//       tools/verify.mjs 会在每次运行校验 code.js 与 tokens/typography.tokens.json 是否同步。
const TOKENS = {
  "web-workbench": {
    "typography": {
      "workbench": {
        "display": {
          "styleName": {
            "value": "Workbench/Display"
          },
          "fontSize": {
            "value": "40px"
          },
          "lineHeight": {
            "value": "48px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.02em"
          }
        },
        "h1": {
          "styleName": {
            "value": "Workbench/H1"
          },
          "fontSize": {
            "value": "32px"
          },
          "lineHeight": {
            "value": "40px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.01em"
          }
        },
        "h2": {
          "styleName": {
            "value": "Workbench/H2"
          },
          "fontSize": {
            "value": "24px"
          },
          "lineHeight": {
            "value": "32px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "h3": {
          "styleName": {
            "value": "Workbench/H3"
          },
          "fontSize": {
            "value": "20px"
          },
          "lineHeight": {
            "value": "28px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body-lg": {
          "styleName": {
            "value": "Workbench/Body-Lg"
          },
          "fontSize": {
            "value": "16px"
          },
          "lineHeight": {
            "value": "26px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body": {
          "styleName": {
            "value": "Workbench/Body"
          },
          "fontSize": {
            "value": "14px"
          },
          "lineHeight": {
            "value": "22px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "caption": {
          "styleName": {
            "value": "Workbench/Caption"
          },
          "fontSize": {
            "value": "12px"
          },
          "lineHeight": {
            "value": "20px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0.01em"
          }
        },
        "overline": {
          "styleName": {
            "value": "Workbench/Overline"
          },
          "fontSize": {
            "value": "12px"
          },
          "lineHeight": {
            "value": "16px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0.08em"
          }
        }
      }
    }
  },
  "web-site": {
    "typography": {
      "site": {
        "display": {
          "styleName": {
            "value": "Site/Display"
          },
          "fontSize": {
            "value": "56px"
          },
          "lineHeight": {
            "value": "64px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.02em"
          }
        },
        "h1": {
          "styleName": {
            "value": "Site/H1"
          },
          "fontSize": {
            "value": "40px"
          },
          "lineHeight": {
            "value": "48px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.01em"
          }
        },
        "h2": {
          "styleName": {
            "value": "Site/H2"
          },
          "fontSize": {
            "value": "32px"
          },
          "lineHeight": {
            "value": "40px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.005em"
          }
        },
        "h3": {
          "styleName": {
            "value": "Site/H3"
          },
          "fontSize": {
            "value": "24px"
          },
          "lineHeight": {
            "value": "32px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body-lg": {
          "styleName": {
            "value": "Site/Body-Lg"
          },
          "fontSize": {
            "value": "18px"
          },
          "lineHeight": {
            "value": "30px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body": {
          "styleName": {
            "value": "Site/Body"
          },
          "fontSize": {
            "value": "16px"
          },
          "lineHeight": {
            "value": "28px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "caption": {
          "styleName": {
            "value": "Site/Caption"
          },
          "fontSize": {
            "value": "14px"
          },
          "lineHeight": {
            "value": "22px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0.01em"
          }
        },
        "overline": {
          "styleName": {
            "value": "Site/Overline"
          },
          "fontSize": {
            "value": "12px"
          },
          "lineHeight": {
            "value": "18px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0.1em"
          }
        }
      }
    }
  },
  "mini-program": {
    "typography": {
      "miniApp": {
        "display": {
          "styleName": {
            "value": "MiniApp/Display"
          },
          "fontSize": {
            "value": "36px"
          },
          "lineHeight": {
            "value": "44px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.02em"
          }
        },
        "h1": {
          "styleName": {
            "value": "MiniApp/H1"
          },
          "fontSize": {
            "value": "28px"
          },
          "lineHeight": {
            "value": "36px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "-0.01em"
          }
        },
        "h2": {
          "styleName": {
            "value": "MiniApp/H2"
          },
          "fontSize": {
            "value": "22px"
          },
          "lineHeight": {
            "value": "30px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "h3": {
          "styleName": {
            "value": "MiniApp/H3"
          },
          "fontSize": {
            "value": "18px"
          },
          "lineHeight": {
            "value": "26px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body-lg": {
          "styleName": {
            "value": "MiniApp/Body-Lg"
          },
          "fontSize": {
            "value": "16px"
          },
          "lineHeight": {
            "value": "24px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "body": {
          "styleName": {
            "value": "MiniApp/Body"
          },
          "fontSize": {
            "value": "14px"
          },
          "lineHeight": {
            "value": "22px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0em"
          }
        },
        "caption": {
          "styleName": {
            "value": "MiniApp/Caption"
          },
          "fontSize": {
            "value": "12px"
          },
          "lineHeight": {
            "value": "18px"
          },
          "fontWeight": {
            "value": "400"
          },
          "letterSpacing": {
            "value": "0.01em"
          }
        },
        "overline": {
          "styleName": {
            "value": "MiniApp/Overline"
          },
          "fontSize": {
            "value": "11px"
          },
          "lineHeight": {
            "value": "16px"
          },
          "fontWeight": {
            "value": "600"
          },
          "letterSpacing": {
            "value": "0.08em"
          }
        }
      }
    }
  }
};

const PLATFORMS = [
  { set: 'web-workbench', group: 'workbench', prefix: 'Workbench' },
  { set: 'web-site', group: 'site', prefix: 'Site' },
  { set: 'mini-program', group: 'miniApp', prefix: 'MiniApp' },
];
const LEVELS = ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'overline'];
const LEVEL_LABEL = { display: 'Display', h1: 'H1', h2: 'H2', h3: 'H3', 'body-lg': 'Body-Lg', body: 'Body', caption: 'Caption', overline: 'Overline' };
const WEIGHT_TO_STYLE = { '400': 'Regular', '500': 'Medium', '600': 'Semi Bold', '700': 'Bold' };
const FAMILY_PREF = ['Inter', 'Roboto', 'Arial'];
const PAGE_NAME = 'Typography Spec 2123';
const CANVAS_W = 1180;

// 从 token 推导 24 条样式定义；样式名逐字取自 styleName token，并在缺失/漂移时直接抛错。
function buildSpecs(tokens) {
  const specs = [];
  for (const p of PLATFORMS) {
    const group = tokens[p.set] && tokens[p.set].typography && tokens[p.set].typography[p.group];
    if (!group) throw new Error('缺少 token 组 ' + p.set + '.typography.' + p.group);
    for (const lv of LEVELS) {
      const node = group[lv];
      if (!node) throw new Error('缺少 token ' + p.set + '/' + lv);
      const name = node.styleName && node.styleName.value;
      const expected = p.prefix + '/' + LEVEL_LABEL[lv];
      if (name !== expected) throw new Error('样式名漂移：' + name + ' != ' + expected);
      specs.push({
        group: p.set,
        groupLabel: p.group,
        key: lv,
        name: name,
        size: node.fontSize.value,
        lh: node.lineHeight.value,
        w: node.fontWeight.value,
        ls: node.letterSpacing.value,
      });
    }
  }
  return specs;
}

const SPECS = buildSpecs(TOKENS);

function px(v) { return parseFloat(String(v).replace('px', '')); }

// em / % 字间距换算成 Figma 需要的像素值（Figma 的 PIXELS 单位）。
function lsPx(ls, fontSize) {
  if (!ls) return 0;
  if (String(ls).endsWith('em')) return Math.round(parseFloat(ls) * fontSize * 100) / 100;
  if (String(ls).endsWith('%')) return Math.round(parseFloat(ls) / 100 * fontSize * 100) / 100;
  return parseFloat(ls) || 0;
}

async function pickFonts() {
  const available = await figma.listAvailableFontsAsync();
  const byFamily = {};
  for (const f of available) { (byFamily[f.fontName.family] = byFamily[f.fontName.family] || new Set()).add(f.fontName.style); }
  const family = FAMILY_PREF.find((f) => byFamily[f] && byFamily[f].has('Regular')) || Object.keys(byFamily).find((f) => byFamily[f].has('Regular'));
  if (!family) throw new Error('没有可用字体族');
  const styleFor = (w) => {
    const want = WEIGHT_TO_STYLE[String(w)] || 'Regular';
    if (byFamily[family].has(want)) return want;
    return ['Semi Bold', 'Medium', 'Bold', 'Regular'].find((s) => byFamily[family].has(s)) || 'Regular';
  };
  return { family: family, styleFor: styleFor };
}

function removeManagedStyles() {
  let removed = 0;
  for (const s of figma.getLocalTextStyles()) {
    if (/^(Workbench|Site|MiniApp)\//.test(s.name)) { s.remove(); removed++; }
  }
  return removed;
}

function preparePage() {
  let page = figma.root.children.find((p) => p.name === PAGE_NAME);
  if (!page) { page = figma.createPage(); page.name = PAGE_NAME; }
  for (const child of Array.from(page.children)) child.remove();
  figma.currentPage = page;
  return page;
}

async function main() {
  const fonts = await pickFonts();
  const family = fonts.family;
  const styleFor = fonts.styleFor;
  const combos = new Set(SPECS.map((s) => family + '|' + styleFor(s.w)));
  for (const c of combos) { const parts = c.split('|'); await figma.loadFontAsync({ family: parts[0], style: parts[1] }); }
  const removed = removeManagedStyles();

  const styles = {};
  for (const spec of SPECS) {
    const st = figma.createTextStyle();
    st.name = spec.name;
    st.fontName = { family: family, style: styleFor(spec.w) };
    st.fontSize = px(spec.size);
    st.lineHeight = { unit: 'PIXELS', value: px(spec.lh) };
    st.letterSpacing = { unit: 'PIXELS', value: lsPx(spec.ls, px(spec.size)) };
    st.description = 'token: typography.' + spec.group + '.' + spec.key + ' · weight ' + spec.w + ' · letter-spacing ' + spec.ls;
    styles[spec.name] = st;
  }

  preparePage();
  const frame = figma.createFrame();
  frame.name = '品牌文字样式样张（24 条）';
  frame.resize(CANVAS_W, 10);
  frame.x = 0;
  frame.y = 0;
  frame.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  frame.layoutMode = 'VERTICAL';
  frame.counterAxisSizingMode = 'FIXED';
  frame.primaryAxisSizingMode = 'AUTO';
  frame.paddingTop = 40;
  frame.paddingBottom = 40;
  frame.paddingLeft = 48;
  frame.paddingRight = 48;
  frame.itemSpacing = 22;

  function addText(parent, chars, size, weight, fill) {
    const t = figma.createText();
    t.fontName = { family: family, style: styleFor(weight) };
    t.characters = chars;
    t.fontSize = size;
    if (fill) t.fills = [{ type: 'SOLID', color: fill }];
    parent.appendChild(t);
    return t;
  }

  addText(frame, '会员空间平台 · 品牌文字样式（24 条）', 24, 600);
  addText(frame, '样式名与 tokens/typography.tokens.json 的 styleName 逐字一致；每行右侧为 token 路径。', 13, 400, { r: 0.42, g: 0.45, b: 0.5 });

  let rowOk = 0;
  const rowErr = [];
  for (const spec of SPECS) {
    try {
      const row = figma.createFrame();
      row.name = spec.name;
      row.resize(CANVAS_W - 96, 8);
      row.fills = [];
      row.layoutMode = 'HORIZONTAL';
      row.counterAxisSizingMode = 'AUTO';
      row.primaryAxisSizingMode = 'FIXED';
      row.itemSpacing = 20;
      row.counterAxisAlignItems = 'CENTER';
      const sample = figma.createText();
      sample.fontName = { family: family, style: styleFor(spec.w) };
      sample.characters = '会员空间平台 Membership 0123456789';
      sample.textStyleId = styles[spec.name].id;
      row.appendChild(sample);
      sample.layoutSizingHorizontal = 'FILL';
      const tag = figma.createText();
      tag.fontName = { family: family, style: 'Regular' };
      tag.characters = spec.name + '  ·  typography.' + spec.group + '.' + spec.key;
      tag.fontSize = 11;
      tag.fills = [{ type: 'SOLID', color: { r: 0.5, g: 0.53, b: 0.58 } }];
      row.appendChild(tag);
      tag.layoutSizingHorizontal = 'FIXED';
      tag.resize(320, tag.height);
      frame.appendChild(row);
      rowOk++;
    } catch (e) {
      rowErr.push(spec.name + ': ' + e.message);
    }
  }

  figma.viewport.scrollAndZoomIntoView([frame]);
  const summary = '样式 ' + Object.keys(styles).length + ' 条（删除旧同名 ' + removed + ' 条）· 样张 ' + rowOk + '/24 行' + (rowErr.length ? ' · 错误 ' + rowErr.length + '：' + rowErr.slice(0, 3).join(' | ') : '');
  figma.notify(summary, { error: rowErr.length > 0 });
  figma.closePlugin(summary);
}

// Figma 沙箱里 figma 是全局对象；Node 测试环境没有 figma，只导出纯函数。
if (typeof figma !== 'undefined' && figma && typeof figma.createTextStyle === 'function') {
  main().catch((e) => { figma.notify('构建失败：' + e.message, { error: true }); figma.closePlugin('失败：' + e.message); });
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { buildSpecs: buildSpecs, SPECS: SPECS, TOKENS: TOKENS, lsPx: lsPx, px: px, PLATFORMS: PLATFORMS, LEVELS: LEVELS, LEVEL_LABEL: LEVEL_LABEL };
}
