# Figma 文字样式插件（24 个 Text Style）

最小 Figma 插件：读取仓库里的 `tokens/typography.tokens.json`，一键创建三端共 24 个 Text Style。

## 为什么不是截图

Figma 文件本身无法在命令行里生成并被自动验收，因此本单选择「可复跑的插件 + 真实 token 输入」：插件逻辑在 Node 沙箱里用 mock `figma` API 跑单测（`test-plugin.mjs`），断言 24 个样式的名称、字号、行高、字重、字间距与 token 完全一致；到 Figma 里执行的是同一份 `code.js`。

## 安装与导入

1. 打开 Figma 桌面端（或浏览器版），进入任意文件。
2. 菜单 `Plugins → Development → Import plugin from manifest...`。
3. 选择本目录的 `manifest.json`（`tools/figma-text-styles/manifest.json`）。
4. 菜单 `Plugins → Development → Brand Typography - 24 Text Styles` 打开插件面板。
5. 在面板里点「选择文件」，选 `tokens/typography.tokens.json`；也可直接粘贴文件内容。
6. 点「创建 / 更新 24 个文字样式」。
7. 在右侧面板 `Local styles`（本地样式）中检查，应出现 `Workbench/*`、`Site/*`、`MiniApp/*` 三组共 24 个文字样式。

> 若 Figma 报 `manifest id` 非法（旧版本对 id 格式更严），把 `manifest.json` 的 `id` 换成你在 Figma 里新建插件时生成的 id，其余字段不要改。

## 命名与 token 的对应

| Figma 样式名 | token 路径 |
| --- | --- |
| `Workbench/H1` | `typography.workbench.h1.styleName` |
| `Site/Body-Lg` | `typography.site.body-lg.styleName` |
| `MiniApp/Caption` | `typography.miniApp.caption.styleName` |

完整 24 行见 `docs/brand-typography.md` 第 4 节的三张表，`tools/verify.mjs` 会校验 24 个名称与 token 一一对应。

## 字体映射（重要限制）

Figma 文字样式只能绑定一个字体族，而品牌规范用的是系统字体栈（macOS/Windows/Android 各不相同）。插件按下列优先级探测本机已安装字体：

`PingFang SC` → `Source Han Sans SC` → `Noto Sans SC` → `Inter` → `Roboto`

字重映射：400 → Regular，600 → Semi Bold / Semibold / Demi Bold（按字体族命名自适应），700 → Bold。未命中时回落到 Regular，并在返回结果里体现实际字体族。

因此 Figma 里看到的字形是**近似还原**，文字度量的最终依据仍是 CSS 字体栈（`docs/brand-typography.md` 3.1）。这也是设计交付与代码交付之间已知的差异，不视为缺陷。

## 幂等与更新

- 同名样式已存在时只更新属性，不新建，因此可以反复运行。
- 每次运行会打印新建 / 更新数量，并在样式 description 写入 `token: typography.<端>.<层级>`，便于反查。

## 单测

```bash
node tools/figma-text-styles/test-plugin.mjs
```

覆盖：24 条规格生成、名称唯一、字号/行高/字重/字间距与 token 一致、字重→字体样式映射、字体族回退、幂等更新、缺层级报错、重复样式名报错。
