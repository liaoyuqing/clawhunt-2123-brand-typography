# 品牌规范 · 字体与排版（三端修订版）

| 项 | 内容 |
| --- | --- |
| 文档编号 | BRAND-TYPO-002 |
| 版本 | v2.0（替代旧版第 4 章「字体与排版」） |
| 适用范围 | 工作台（React + TypeScript + TDesign）、微信小程序会员端（原生 + TypeScript）、官网（静态站） |
| 事实源 | `tokens/typography.tokens.json`；本文所有数值与该文件由 `tools/verify.mjs` 机器对齐 |
| 状态 | 待与 S6-BRAND-001 偏差清单合并复核（见第 2 节） |

## 1 适用范围与硬约束

1. 本文件是三端字体与排版的唯一规范来源。组件库、页面、营销落地页不得自行定义字号、行高、字重、字间距。
2. 不引入任何需要从境外加载的在线字体（Google Fonts、Adobe Fonts、公共 CDN 字体包、第三方字体 SaaS）。字体二进制不进入本仓库。
3. 字体尺寸只允许两种单位：Web 端 `px`，小程序端 `rpx`（750 设计宽）。小程序代码中禁止出现字号 px 字面量。
4. 金额只规定显示格式；数值由系统以「分」为单位提供整数，前端不参与计算，也不做除法后的浮点四舍五入展示。
5. 三端共 24 个文字样式（3 端 × 8 级），样式名与 token 路径一一对应；Figma 侧已在自建草稿中建出这 24 条样式并导出本地副本 `figma/2123-brand-typography.fig`（内含 24 行样张页），插件 `tools/figma-text-styles` 可在任何 Figma 文件里一键复现。

## 2 假设基线（S6-BRAND-001 偏差清单缺失）

本单要求依据 S6-BRAND-001 的偏差清单修订，但该清单未随本单下发，且其产物不在交付范围内。为保证本章节能被独立评审与回滚，旧版取值采用**假设基线**：取值虚构但内部自洽，覆盖旧规范最可能的写法。

| 编号 | 条目 | 假设的旧值 | 推定的偏差 | 本版处理 |
| --- | --- | --- | --- | --- |
| B1 | Web 字体栈 | `Arial, "Microsoft YaHei", sans-serif` | 缺 macOS 中文字族，Windows 雅黑西文字形偏宽 | 西文系统族优先、中文族回退的 8 级栈 |
| B2 | 小程序字体 | 显式声明 `font-family: "PingFang SC"` | Android 无此字族，命中失败后回落不可控 | 改为继承渲染器默认系统字体 |
| B3 | 字号层级 | 5 级（H1/H2/正文/辅助/说明） | 缺 display 与 overline，营销页与标签无级可用 | 扩为 8 级并固定命名 |
| B4 | 工作台正文 | 13px / 20px | 低于 14px 的可读下限，行高比 1.54 偏紧 | 14px / 22px（1.57） |
| B5 | 官网 H1 | 36px / 44px | 首屏层级与 H2（32px）差距过小 | 40px / 48px |
| B6 | 小程序单位 | px 与 rpx 混用，出现 13px 字面量 | 750 设计宽下不同机型缩放不一致 | 全量 rpx，token 双值（rpx + px@375） |
| B7 | 字重 | 仅 regular / bold | 标题过重、次级标题无层级 | 400 / 600 两档 |
| B8 | 字间距 | 未定义 | 大字号标题发散、overline 无辨识度 | 按层级给定 em 值 |
| B9 | 金额格式 | 千分位不统一，负数仅靠红色 | 复制到 Excel 后不可计算，色盲不可辨 | 符号 + 千分位 + 两位小数，负数带符号或括号 |
| B10 | 截断 | 仅单行省略 | 卡片标题被截成半句 | 1 / 2 / 3 行分级规则 |
| B11 | 中英混排 | 未规定 | 中英文粘连、半角标点混入中文句 | 空格与标点规则成文 |
| B12 | Token / Figma | 无 token，无 Figma 样式 | 设计稿与代码各写一套 | 128 个 token + 24 个 Figma 文字样式 |

> 说明：B1–B12 的旧值不是从 S6-BRAND-001 实际产物读出的，而是为满足「修订前后对照」可评审而设定的自洽基线。拿到偏差清单后，只需替换本表第 3 列与第 8 节对照表的「旧值」列，第 1、3–7 节的结构与取值不变。

## 3 字体栈

### 3.1 Web 端（工作台与官网）

```css
font-family:
  -apple-system, BlinkMacSystemFont, "Segoe UI",
  "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei",
  "Helvetica Neue", Arial, sans-serif;
```

回退顺序即匹配优先级，浏览器按字符集逐族回落：拉丁字符命中前序西文族，汉字落到中文字族。

| 顺序 | 字体族 | 覆盖平台 | 承担字符 | 许可 |
| --- | --- | --- | --- | --- |
| 1 | `-apple-system` | iOS / macOS Safari | 西文与符号 | 系统自带 |
| 2 | `BlinkMacSystemFont` | macOS Chrome / Edge | 西文与符号（旧内核别名） | 系统自带 |
| 3 | `Segoe UI` | Windows 10 / 11 | 西文与符号 | 系统自带 |
| 4 | `PingFang SC` | macOS 10.11+ / iOS 9+ | 汉字 | 系统自带，不可再分发 |
| 5 | `Hiragino Sans GB` | 旧版 macOS | 汉字兜底 | 系统自带 |
| 6 | `Microsoft YaHei` | Windows 中文版 | 汉字兜底 | 系统自带，不可再分发 |
| 7 | `Helvetica Neue` | 低版本 Android / 旧设备 | 西文兜底 | 系统自带 |
| 8 | `Arial` / `sans-serif` | 其余 | 全字符兜底 | 系统自带 / 浏览器默认 |

落地要求：

- 工作台通过 TDesign 主题变量 `--td-font-family` 注入一次，页面与组件不得局部覆盖；官网在 `:root` 注入一次。
- 不写 `font-family: inherit` 之外的字体族覆盖；不使用 `@import url(...)` 引字体。
- 字体族名含空格必须加引号，禁止写成 `PingFangSC`。
- 数字场景追加 `font-variant-numeric: tabular-nums`（见 3.4）。

### 3.2 小程序端

- 不声明 `font-family`，token 值固定为 `inherit`，由微信渲染器给出系统默认字体：iOS 为 PingFang SC，Android 为系统无衬线体（Roboto 或厂商替代）。
- 禁止 `wx.loadFontFace` 加载网络字体；禁止在 `app.wxss` 里写 `font-family`。
- 原因是自绘渲染层对自定义字体支持不一致，加载失败会静默回落，导致同一页面两种字形。

### 3.3 在线字体禁令与自托管方案

| 渠道 | 结论 | 理由 |
| --- | --- | --- |
| Google Fonts / Adobe Fonts | 禁止 | 境外域加载，弱网与合规双重风险 |
| jsDelivr / unpkg 等 CDN 字体包 | 禁止 | 供应链不可控，且部分包许可证不明 |
| 系统字体 | 允许（默认方案） | 零请求、零体积、许可证由操作系统承担 |
| 自托管 woff2（仓库或客户内网静态资源） | 允许，需满足下列四条 | 数据不出境、可审计 |

自托管四条准入：

1. 许可证允许再分发与子集化，且随包保留版权声明文件。
2. 只加载子集，按 `unicode-range` 分片，首屏片 gzip 后 ≤ 120KB。
3. 字体文件存放于客户内网静态资源或本仓库 `assets/fonts/`（本单不携带二进制）。
4. 回退链完整：`@font-face` 的 `font-display: swap`，缺字时回落到 3.1 的系统栈，不出现空白字。

| 候选字体 | 许可证 | 允许自托管 | 允许子集化 | 备注 |
| --- | --- | --- | --- | --- |
| 思源黑体 Source Han Sans SC / Noto Sans SC | SIL OFL 1.1 | 是 | 是 | 保留版权与许可文本；衍生字体不得使用保留字体名 |
| 思源宋体 Source Han Serif SC / Noto Serif SC | SIL OFL 1.1 | 是 | 是 | 同上 |
| 阿里巴巴普惠体 | 免费商用授权（自有条款） | 需法务确认 | 需法务确认 | 不得修改字形后再分发 |
| HarmonyOS Sans | 华为自有许可 | 需法务确认 | 需法务确认 | 仅限其条款允许的场景 |
| 微软雅黑 / 苹方 PingFang | 商用系统字体 | 否 | 否 | 系统内使用可以，禁止再分发与子集化 |

子集化流程（工具 fonttools，命令可直接执行）：

```bash
pip install fonttools brotli
pyftsubset SourceHanSansSC-Regular.otf \
  --text-file=chars.txt \
  --flavor=woff2 \
  --layout-features="kern,liga,tnum" \
  --desubroutinize \
  --output-file=SourceHanSansSC-Regular.subset.woff2
```

- `chars.txt` 取值：ASCII 可打印字符 + 中文标点 + 常用汉字 3500 + GB2312 二级汉字，合计约 7000 字。
- 分片：`latin`（西文数字）/ `cjk-common`（3500 常用字）/ `cjk-ext`（其余），三片总量 ≤ 350KB。
- 动态文案（企业名、备注）不保证在子集内，因此 `@font-face` 必须同时声明系统栈回退。
- 验收指标：缺字率 < 0.1%（5000 条业务文案采样）、首屏字体请求 ≤ 2 个、CLS 不劣化。

### 3.4 等宽数字

```css
font-variant-numeric: tabular-nums;
font-feature-settings: "tnum" 1, "lnum" 1; /* 旧内核回退 */
```

- 必须启用：金额、数量、比例、日期时间、编号、进度、排行榜数值。
- 不启用：正文段落、标题——等宽数字会破坏正常字距。
- 表格数值列同时右对齐，金额表头可标注「单位：元」后省略符号。

## 4 三端 8 级字号层级

命名规则：token 路径 `typography.<端>.<层级>.<属性>`，端为 `workbench` / `site` / `miniApp`，属性为 `styleName` / `fontFamily` / `fontSize` / `lineHeight` / `fontWeight` / `letterSpacing`；Figma 文字样式名为 `<端前缀>/<层级标签>`，由 token 的 `styleName` 字段给定并与路径一一对应。

### 4.1 工作台（web-workbench，px）

| 层级 | token 名 | Figma 样式 | 字号 | 行高 | 字重 | 字间距 |
| --- | --- | --- | --- | --- | --- | --- |
| display | `typography.workbench.display` | Workbench/Display | 40px | 48px | 600 | -0.02em |
| h1 | `typography.workbench.h1` | Workbench/H1 | 32px | 40px | 600 | -0.01em |
| h2 | `typography.workbench.h2` | Workbench/H2 | 24px | 32px | 600 | 0em |
| h3 | `typography.workbench.h3` | Workbench/H3 | 20px | 28px | 600 | 0em |
| body-lg | `typography.workbench.body-lg` | Workbench/Body-Lg | 16px | 26px | 400 | 0em |
| body | `typography.workbench.body` | Workbench/Body | 14px | 22px | 400 | 0em |
| caption | `typography.workbench.caption` | Workbench/Caption | 12px | 20px | 400 | 0.01em |
| overline | `typography.workbench.overline` | Workbench/Overline | 12px | 16px | 600 | 0.08em |

### 4.2 官网（web-site，px）

| 层级 | token 名 | Figma 样式 | 字号 | 行高 | 字重 | 字间距 |
| --- | --- | --- | --- | --- | --- | --- |
| display | `typography.site.display` | Site/Display | 56px | 64px | 600 | -0.02em |
| h1 | `typography.site.h1` | Site/H1 | 40px | 48px | 600 | -0.01em |
| h2 | `typography.site.h2` | Site/H2 | 32px | 40px | 600 | -0.005em |
| h3 | `typography.site.h3` | Site/H3 | 24px | 32px | 600 | 0em |
| body-lg | `typography.site.body-lg` | Site/Body-Lg | 18px | 30px | 400 | 0em |
| body | `typography.site.body` | Site/Body | 16px | 28px | 400 | 0em |
| caption | `typography.site.caption` | Site/Caption | 14px | 22px | 400 | 0.01em |
| overline | `typography.site.overline` | Site/Overline | 12px | 18px | 600 | 0.1em |

### 4.3 小程序（mini-program，rpx 为主值，px 为 375 屏宽等效值）

| 层级 | token 名 | Figma 样式 | 字号 | 行高 | 字重 | 字间距 |
| --- | --- | --- | --- | --- | --- | --- |
| display | `typography.miniApp.display` | MiniApp/Display | 72rpx（36px） | 88rpx（44px） | 600 | -0.02em |
| h1 | `typography.miniApp.h1` | MiniApp/H1 | 56rpx（28px） | 72rpx（36px） | 600 | -0.01em |
| h2 | `typography.miniApp.h2` | MiniApp/H2 | 44rpx（22px） | 60rpx（30px） | 600 | 0em |
| h3 | `typography.miniApp.h3` | MiniApp/H3 | 36rpx（18px） | 52rpx（26px） | 600 | 0em |
| body-lg | `typography.miniApp.body-lg` | MiniApp/Body-Lg | 32rpx（16px） | 48rpx（24px） | 400 | 0em |
| body | `typography.miniApp.body` | MiniApp/Body | 28rpx（14px） | 44rpx（22px） | 400 | 0em |
| caption | `typography.miniApp.caption` | MiniApp/Caption | 24rpx（12px） | 36rpx（18px） | 400 | 0.01em |
| overline | `typography.miniApp.overline` | MiniApp/Overline | 22rpx（11px） | 32rpx（16px） | 600 | 0.08em |

换算公式与三档屏宽的完整数值表见 `docs/rpx-conversion.md`。

层级使用约束：

- 每屏只允许一个 display；h1 用于页面标题，h2 用于分区标题，h3 用于卡片标题。
- `body` 是默认正文，`body-lg` 只用于引导语与表单大字段；`caption` 用于辅助说明，`overline` 只用于标签与表头（配大写或加粗，不叠加字间距以外的装饰）。
- 小程序 `overline` 的 11px 是 375 屏宽等效值，仅在 375 以下机型需注意可读性，禁止再降到 20rpx 以下。
## 5 数字与金额的显示格式

数值来源：业务表以「分」存整数（统一技术约定），接口返回 `amount_fen: number` 整数；前端只做格式化，不做除法的浮点累加，也不做四舍五入到整数或角。

| 场景 | 规则 | 示例 |
| --- | --- | --- |
| 表格、卡片、列表金额 | `¥` 前缀，无空格，千分位，固定两位小数 | ¥1,234.56 |
| 正文、合同、提示语（需读出「元」） | 数字 + 一个半角空格 + `元` | 1,234.56 元 |
| 负数（默认） | 减号紧贴货币符号之前 | -¥1,234.56 |
| 负数（对账、差额列） | 全角？否，半角括号包裹，括号内不带负号 | (¥1,234.56) |
| 零值 | 不显示负号、不显示「-」，不带小数尾零省略 | ¥0.00 |
| 驾驶舱紧凑值（≥ 1 万元） | 万元保留两位小数 + 半角空格 + `万元` | 123.46 万元 |
| 驾驶舱紧凑值（≥ 1 亿元） | 亿元保留两位小数 + 半角空格 + `亿元` | 1.00 亿元 |
| 输入、编辑、导出 | 只接受整数分；导出为纯数字列，不带符号与千分位 | 123456 |

实现细则：

- 单位位置：`¥` 永远是前缀且紧贴数字；`元` 永远是后缀且与数字之间留一个半角空格（与第 6 节中英混排规则一致，数字属西文、`元` 属汉字）。
- 金额单元格右对齐并启用等宽数字（3.4 节），使同列小数点对齐；列表若在表头标注「单位：元」，单元格内可省略 `¥`，但不得同时省略符号又混用万元/亿元。
- 负数颜色只作辅助：语义色由 S1-BRAND 提供，本单不定义色值；颜色缺失时符号必须仍能独立表达负值。
- 紧凑值只用于展示密度受限的驾驶舱卡片，明细页一律用标准格式；同一页面不得混用两种口径。
- 金额与单位不得换行断开：`white-space: nowrap`。

参考实现（本仓库 `tools/money-format.mjs`，与本章表格逐条对应，单测 5 组）：

```js
import { formatCents } from './tools/money-format.mjs';

formatCents(123456);                                  // '¥1,234.56'
formatCents(-123456);                                 // '-¥1,234.56'
formatCents(-123456, { negative: 'paren' });          // '(¥1,234.56)'
formatCents(123456, { style: 'suffix' });             // '1,234.56 元'
formatCents(123456789, { style: 'compact' });         // '123.46 万元'
```

## 6 中英文混排规则

| 规则 | 正确 | 错误 |
| --- | --- | --- |
| 汉字与西文字母之间加一个半角空格 | 使用 Figma 输出文字样式 | 使用Figma输出文字样式 |
| 汉字与阿拉伯数字之间加一个半角空格 | 共 24 个样式、耗时 3 天 | 共24个样式 |
| 数字与百分号、摄氏度、货币符号之间不加空格 | 12%、36.5℃、¥1,234.56 | 12 %、¥ 1,234.56 |
| 汉字与「元」「万元」等单位之间加一个半角空格 | 1,234.56 元 | 1,234.56元 |
| 中文语句使用全角标点 | 已完成，待复核。 | 已完成,待复核. |
| 英文单词、代码、URL、文件路径内部保持半角 | 见 docs/brand-typography.md | 见 docs／brand-typography.md |
| 中文语句中的括号用全角，括号内是英文或代码时用半角 | （详见 3.4 节）、使用 `tabular-nums`（见下） | 使用tabular-nums(见下) |
| 省略号用六点「……」；截断由 CSS 生成的省略号除外 | 待补充说明…… | 待补充说明... |
| 区间用 en dash 且不空格 | 10–20 个字符 | 10 - 20 个字符 |
| 中文句子内不出现半角逗号、句号、分号、冒号 | 优先级：高、中、低 | 优先级: 高,中,低 |
| 例外：代码块、JSON、表格数值列、等宽环境不适用上述空格规则 | `{"amount_fen":123456}` | —— |

落地方式：

- 文案侧由内容编辑按本表自查；工作台提供开发期 lint（`/[一-龥][A-Za-z0-9]/` 命中提示），只在开发环境告警，不阻断构建。
- 不在运行时用脚本自动插空格：会把 URL、代码片段、版本号改坏。
- 中英文混排的空格是普通 U+0020，不得使用全角空格 U+3000 或窄空格 U+2009。

## 7 长文本截断与多行省略

| 场景 | 行数 | 方式 | 交互 |
| --- | --- | --- | --- |
| 表格单元格、列表项标题 | 1 行 | `overflow: hidden; white-space: nowrap; text-overflow: ellipsis` | 悬停或聚焦显示全文（title / tooltip） |
| 卡片标题 | 2 行 | `display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden` | 点击进入详情 |
| 摘要、描述、备注 | 3 行 | 同上，`-webkit-line-clamp: 3` | 提供「展开」切换全文 |
| 正文段落 | 不截断 | 自然换行 | 无 |
| 金额、编号、日期、状态 | 不截断 | 容器自适应，必要时横向滚动 | 禁止用省略号吃掉数值 |
| 小程序卡片标题 | 2 行 | 同上，`overflow: hidden` 必须显式声明 | 点击进入详情 |

```css
.truncate-1 {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.truncate-2, .truncate-3 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.truncate-2 { -webkit-line-clamp: 2; }
.truncate-3 { -webkit-line-clamp: 3; }
```

约束：

- 容器高度必须是 token 行高的整数倍（2 行标题容器高度 = 2 × 行高），否则会出现半行被裁的缺口。
- 不使用 JavaScript 测量高度实现省略，避免字体加载与缩放导致抖动。
- CSS 生成的省略号固定为半角「…」（浏览器行为），与正文写作的「……」不同，属预期差异。
- 截断只发生在文本容器，不作用于按钮、标签、金额。

## 8 修订前后对照表

| 编号 | 条目 | 修订前（假设基线，见第 2 节） | 修订后 | 影响端 | 变更类型 |
| --- | --- | --- | --- | --- | --- |
| C1 | Web 字体栈 | Arial, Microsoft YaHei, sans-serif | 8 级系统栈，西文优先、中文回退 | 工作台、官网 | 替换 |
| C2 | 小程序字体 | 显式 PingFang SC | `inherit`，系统默认字体 | 小程序 | 替换 |
| C3 | 层级数量 | 5 级 | 8 级（display/h1/h2/h3/body-lg/body/caption/overline） | 三端 | 扩展 |
| C4 | 工作台正文 | 13px / 20px / 400 | 14px / 22px / 400 | 工作台 | 调整 |
| C5 | 官网 H1 | 36px / 44px | 40px / 48px | 官网 | 调整 |
| C6 | 小程序单位 | px、rpx 混用 | 全量 rpx + px@375 双值 | 小程序 | 替换 |
| C7 | 字重档位 | regular / bold | 400 / 600 | 三端 | 收窄 |
| C8 | 字间距 | 未定义 | -0.02em ~ 0.1em 按层级定义 | 三端 | 新增 |
| C9 | 金额显示 | 千分位不统一、负数靠颜色 | 符号 + 千分位 + 两位小数，负数减号或括号 | 三端 | 新增 |
| C10 | 截断规则 | 仅单行省略 | 1 / 2 / 3 行分级 + 不截断白名单 | 三端 | 细化 |
| C11 | 中英混排 | 未规定 | 空格与标点规则成文（第 6 节） | 三端 | 新增 |
| C12 | Token / Figma | 无 token、无样式 | 128 个 token + 24 个 Figma 文字样式 | 三端 + 设计 | 新增 |

## 9 对接点与接口桩

| 依赖 | 状态 | 本单做法 |
| --- | --- | --- |
| S6-BRAND-001 偏差清单 | 未下发 | 第 2 节假设基线；结构预留，替换旧值即可 |
| S1-BRAND 品牌定位与色彩 | 未下发 | 只消费字体相关字段，色值不定义；桩数据见 `docs/mocks/s1-brand.json`，契约：`{brand.name, brand.primary_color, brand.font_license_contact, brand.voice}` |
| 工作台 TDesign 主题 | 已有 | 将 `specimens/tokens.css` 的变量映射到 `--td-font-family`、`--td-font-size-*`，映射表见 README |
| 小程序 TDesign 组件主题 | 已有 | `app.wxss` 注入同名变量；TDesign 小程序主题变量读取 `--td-font-size-*` |
| 官网静态站 | 已有 | 引入 `tokens.css`，`body` 使用 `--font-family-web` |
| 目标 Figma 文件（样式落地） | 需设计侧权限 | 24 条样式已在本单自建 Figma 草稿中真实建出并导出 `.fig`；迁入客户团队库需对方在自己文件里按 `tools/figma-text-styles/README.md` 运行一次插件（删同名旧样式后重建） |

接口桩约定：本单不调用任何后端接口；若后续由数据中台下发金额，字段名固定为 `amount_fen`（整数，单位分），前端只调用 `formatCents`。

## 10 验收对照

| AC | 本文件落点 | 机器校验 |
| --- | --- | --- |
| AC1 三端各 8 级、每级含字号/行高/字重/字间距/token 名 | 4.1–4.3 三张表，24 行齐全 | `tools/verify.mjs` 校验 3×8×5 属性与 styleName 映射 |
| AC2 小程序 rpx 换算表与 Web px 一一对应 | 4.3 表 + `docs/rpx-conversion.md` | verify 解析换算表并按 375/390/414 重算比对 |
| AC3 字体栈无境外在线字体并附许可证 | 3.1–3.3 | verify 检查 token 字体栈无 `url(` 与外域，文档含许可证表 |
| AC4 Figma 文字样式与 token 名一致 | 4.1–4.3 的 Figma 样式列 | `node tools/figma-text-styles/test-plugin.mjs`（11 项）断言 24 条规格与 token 逐字一致；`node tools/verify.mjs` 校验 `.fig` 容器、`docs/figma-styles.md` 24 行表与四张截图。证据：Figma 草稿内运行插件提示「样式 24 条（删除旧同名 24 条）· 样张 24/24 行」，面板三组各 8 条截图 + 样张页截图，`.fig` 随 public 仓库匿名可取 |
