# Figma 文字样式落盘记录（24 条）

本文件说明 AC4「Figma 文字样式」的实际落盘物：一份可导入的 `.fig` 源文件、一套可复现的构建插件、三张样式面板截图，以及样式名与 token 的逐条对应表。所有样式名与 `tokens/typography.tokens.json` 的 `styleName` 逐字一致，界面里不出现客户名称。

## 1. 交付内容

| 文件 | 说明 |
| --- | --- |
| `figma/2123-brand-typography.fig` | Figma 本地副本（本地草稿导出，ZIP 容器，103,202 字节）。内含 24 条本地 Text Style 与一页 24 行样张「Typography Spec 2123」。 |
| `tools/figma-text-styles/code.tpl.js` | 插件逻辑模板（唯一的逻辑源，样式数据由占位符注入）。 |
| `tools/figma-text-styles/code.js` | 由 `tools/build-figma-plugin.mjs` 从 token 生成的插件产物，已内联 24 条样式数据。 |
| `tools/build-figma-plugin.mjs` | token → 插件代码生成器；`--check` 模式校验产物是否过期。 |
| `tools/figma-text-styles/manifest.json` | 开发插件清单（`documentAccess: dynamic-page`，`networkAccess` 仅 `none`，不联网）。 |
| `tools/figma-text-styles/test-plugin.mjs` | 沙箱测试：样式名、属性值、命名规则、rpx 自洽共 11 项断言。 |
| `docs/screenshots/figma-styles-workbench.png` | 运行后 Figma 右侧 Text styles 面板：Workbench 组 8 条。 |
| `docs/screenshots/figma-styles-site.png` | 同面板 Site 组 8 条。 |
| `docs/screenshots/figma-styles-miniapp.png` | 同面板 MiniApp 组 8 条。 |
| `docs/screenshots/figma-spec-page.png` | 样张页全景（24 行，左为样式实样，右为 token 路径）。 |

## 2. 导入并复现（Figma 桌面版，约 1 分钟）

1. 打开 Figma 桌面版 → 任意文件（或新建空白文件）。
2. 菜单 **Figma → Plugins → Development → Import plugin from manifest…**，选择本仓库 `tools/figma-text-styles/manifest.json`。
3. 再次 **Plugins → Development → ClawForge 2123 Typography Styles** 运行；插件会先删除同名的旧样式（Workbench/、Site/、MiniApp/ 前缀），再重建 24 条，并生成/刷新 `Typography Spec 2123` 页。
4. 运行成功的提示为：`样式 24 条（删除旧同名 24 条）· 样张 24/24 行`。右侧 **Text styles** 面板可见三个分组，每组 8 条。

直接查看成品：在 Figma 中 **File → Open** 选择 `figma/2123-brand-typography.fig`（或把文件拖入 Figma 窗口）即可看到同样的 24 条样式与样张页，无需重新运行插件。

> 修改了 token 之后请执行 `node tools/build-figma-plugin.mjs` 重新生成 `code.js`，再在 Figma 里重新运行插件；`node tools/build-figma-plugin.mjs --check` 可判断当前 `code.js` 是否过期。

## 3. 样式名 ↔ token 逐条对应（24 条）

| 鏍峰紡鍚嶏紙Figma锛?| token 璺緞 | 绔?| 瀛楀彿 | 琛岄珮 | 瀛楅噸 | 瀛楅棿璺濓紙token锛?| 瀛楅棿璺濓紙Figma px锛?| 鐢ㄩ€?|
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Workbench/Display | typography.workbench.display | Web px | 40px | 48px | 600 | -0.02em | -0.8 | 鏍囬 |
| Workbench/H1 | typography.workbench.h1 | Web px | 32px | 40px | 600 | -0.01em | -0.32 | 鏍囬 |
| Workbench/H2 | typography.workbench.h2 | Web px | 24px | 32px | 600 | 0em | 0 | 杈呭姪 |
| Workbench/H3 | typography.workbench.h3 | Web px | 20px | 28px | 600 | 0em | 0 | 杈呭姪 |
| Workbench/Body-Lg | typography.workbench.body-lg | Web px | 16px | 26px | 400 | 0em | 0 | 姝ｆ枃 |
| Workbench/Body | typography.workbench.body | Web px | 14px | 22px | 400 | 0em | 0 | 姝ｆ枃 |
| Workbench/Caption | typography.workbench.caption | Web px | 12px | 20px | 400 | 0.01em | 0.12 | 杈呭姪 |
| Workbench/Overline | typography.workbench.overline | Web px | 12px | 16px | 600 | 0.08em | 0.96 | 杈呭姪 |
| Site/Display | typography.site.display | Web px | 56px | 64px | 600 | -0.02em | -1.12 | 鏍囬 |
| Site/H1 | typography.site.h1 | Web px | 40px | 48px | 600 | -0.01em | -0.4 | 鏍囬 |
| Site/H2 | typography.site.h2 | Web px | 32px | 40px | 600 | -0.005em | -0.16 | 杈呭姪 |
| Site/H3 | typography.site.h3 | Web px | 24px | 32px | 600 | 0em | 0 | 杈呭姪 |
| Site/Body-Lg | typography.site.body-lg | Web px | 18px | 30px | 400 | 0em | 0 | 姝ｆ枃 |
| Site/Body | typography.site.body | Web px | 16px | 28px | 400 | 0em | 0 | 姝ｆ枃 |
| Site/Caption | typography.site.caption | Web px | 14px | 22px | 400 | 0.01em | 0.14 | 杈呭姪 |
| Site/Overline | typography.site.overline | Web px | 12px | 18px | 600 | 0.1em | 1.2 | 杈呭姪 |
| MiniApp/Display | typography.miniApp.display | 灏忕▼搴?rpx | 36px | 44px | 600 | -0.02em | -0.72 | 鏍囬 |
| MiniApp/H1 | typography.miniApp.h1 | 灏忕▼搴?rpx | 28px | 36px | 600 | -0.01em | -0.28 | 鏍囬 |
| MiniApp/H2 | typography.miniApp.h2 | 灏忕▼搴?rpx | 22px | 30px | 600 | 0em | 0 | 杈呭姪 |
| MiniApp/H3 | typography.miniApp.h3 | 灏忕▼搴?rpx | 18px | 26px | 600 | 0em | 0 | 杈呭姪 |
| MiniApp/Body-Lg | typography.miniApp.body-lg | 灏忕▼搴?rpx | 16px | 24px | 400 | 0em | 0 | 姝ｆ枃 |
| MiniApp/Body | typography.miniApp.body | 灏忕▼搴?rpx | 14px | 22px | 400 | 0em | 0 | 姝ｆ枃 |
| MiniApp/Caption | typography.miniApp.caption | 灏忕▼搴?rpx | 12px | 18px | 400 | 0.01em | 0.12 | 杈呭姪 |
| MiniApp/Overline | typography.miniApp.overline | 灏忕▼搴?rpx | 11px | 16px | 600 | 0.08em | 0.88 | 杈呭姪 |

## 4. 与验收要求的对照

| 要求 | 落点 | 判据 |
| --- | --- | --- |
| 24 条文字样式、名称与 token 的 styleName 逐字一致 | `tools/figma-text-styles/code.js` 的 `buildSpecs()`；`figma/2123-brand-typography.fig` | `node tools/figma-text-styles/test-plugin.mjs` 第 4、11 项；`node tools/build-figma-plugin.mjs --check` |
| 每级含字号/行高/字重/字间距 | `.fig` 内 Text Style 属性；上表 5 列 | `test-plugin.mjs` 第 6 项（24 × 5 属性逐条比对 token） |
| 三端分组 | 样式名前缀 Workbench / Site / MiniApp | 面板截图三张；`test-plugin.mjs` 第 2、5 项 |
| 可匿名访问 | 本仓库为 public；`.fig` 随仓库分发，无需 Figma 账号权限 | `README.md` 的匿名访问核验段 |

## 5. 字体说明（重要，别当成已交付字体）

样式里写入的字体族由插件按可用性回退选择：`Inter → Roboto → Arial`（本次实测落在 **Inter**）。Inter 只覆盖西文与数字，中文实际由系统回退字体渲染，因此本 `.fig` 证明的是**层级、字号、行高、字重、字间距与命名**落地，不等于中文字体已交付。中文正式落地仍以 `docs/brand-typography.md` 第 3 节的字体栈与自托管子集方案为准，需在具备授权字体的环境里把样式的字体族改为该字体并复查字宽。

## 6. 已知限制

- `.fig` 来自本机 Figma 桌面版草稿（文件名为 `Untitled`，导出时间见 `.fig` 内 `meta.json`），不含任何客户品牌资产、真实业务数据或客户可识别信息。
- 未提供 Figma 云端分享链接：分享链接需要把文件移入团队/项目，而当前账号的团队可见性无法保证「匿名可访问」，因此以 `.fig` 源文件随仓库 public 分发的方式交付，任何人下载后即可在 Figma 打开。
- 小程序端在 Figma 里只能用 px 表达：`.fig` 使用 375 屏宽下的 px 值，rpx 原值与换算见 `docs/rpx-conversion.md`。
- 插件重建样式是「删同名再建」，若使用方已在同名样式上挂接了覆盖修改，会被重置；正常使用应当改 token → 重新生成 → 重新运行。

