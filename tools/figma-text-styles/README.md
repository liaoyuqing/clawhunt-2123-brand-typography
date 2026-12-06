# Figma 文字样式构建插件（ClawForge 2123）

在任意 Figma 设计文件里一键生成 24 条本地 Text Style（三端 × 8 级），并生成一页 24 行样张。样式名与 `tokens/typography.tokens.json` 的 `styleName` 逐字一致，不出现客户名称。

## 文件

| 文件 | 作用 |
| --- | --- |
| `code.tpl.js` | 插件逻辑模板，样式数据处留 `__TOKENS__` 占位符。**改逻辑改这里**。 |
| `code.js` | 由 `node tools/build-figma-plugin.mjs` 用 token 数据填充模板生成，Figma 实际加载的文件。**不要手改**。 |
| `manifest.json` | 开发插件清单：`main: code.js`、`documentAccess: dynamic-page`、`networkAccess.allowedDomains: ["none"]`（不联网）。 |
| `test-plugin.mjs` | Node 沙箱测试（无 figma 全局时插件只导出纯函数），11 项断言。 |

## 生成（token 变更后必做）

```bash
node tools/build-figma-plugin.mjs          # 重新生成 code.js
node tools/build-figma-plugin.mjs --check  # 只校验 code.js 是否过期（CI 友好）
```

## 导入与运行

1. Figma 桌面版 → 打开任意文件或新建空白文件。
2. 菜单 **Figma → Plugins → Development → Import plugin from manifest…**，选择本目录 `manifest.json`。
3. **Plugins → Development → ClawForge 2123 Typography Styles** 运行。
4. 成功提示：`样式 24 条（删除旧同名 24 条）· 样张 24/24 行`；右侧 **Text styles** 面板出现 Workbench / Site / MiniApp 三个分组，各 8 条。

插件行为：先删同名旧样式（`Workbench/`、`Site/`、`MiniApp/` 前缀）再重建，因此可反复运行；每次运行会清空并重画 `Typography Spec 2123` 页。

## 字体近似说明

插件按 `Inter → Roboto → Arial` 的可用性挑选字体族，本次实测为 **Inter**。Inter 不覆盖中文，中文由系统回退渲染（macOS 上是 PingFang SC，Windows 上是微软雅黑），所以样式证明的是层级/字号/行高/字重/字间距与命名，**不等于中文字体已交付**。中文落地请按 `docs/brand-typography.md` 第 3 节的字体栈与自托管子集方案，把样式的字体族替换为具备授权的字体后复查字宽与换行。

## 已知限制

- 插件不读网络、不读仓库文件，token 数据在生成阶段内联进 `code.js`；因此 token 改了必须重新生成，否则 `verify.mjs` 会报 `code.js 已过期`。
- 在 Figma 里文字样式只能绑定一个具体字体（family + style），无法表达 CSS 字体栈；三端回退顺序由 `docs/brand-typography.md` 与 CSS 变量负责，Figma 样式只固定层级尺寸。

