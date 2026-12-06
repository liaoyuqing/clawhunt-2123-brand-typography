# 会员空间平台 · 品牌规范「字体与排版」三端修订

对应工单 S6-BRAND-003。覆盖工作台、微信小程序会员端、官网三端，交付物为：字体与排版章节（Markdown）、三端 8 级字号层级、rpx 换算表、token JSON、Figma 文字样式插件、可截图取证的静态样张、以及把这些串起来的一致性校验脚本。

仓库内不含任何真实企业或个人数据；示例文案均为虚构。

## 交付物一览

| 交付物 | 路径 | 说明 |
| --- | --- | --- |
| 字体与排版章节 | `docs/brand-typography.md` | 正式章节：假设基线、字体栈与许可证、三端 8 级、金额格式、中英混排、截断、修订前后对照、对接点 |
| rpx 换算表 | `docs/rpx-conversion.md` | 750 设计宽公式、375/390/414 三档、取整策略、机器校验说明 |
| Token JSON | `tokens/typography.tokens.json` | Tokens Studio 可导入；4 个集合、128 个 token；小程序含 rpx 与 px@375 双值 |
| Figma 文字样式 | `tools/figma-text-styles/` | 样式定义载体：读取同一份 token JSON 生成 24 个 Text Style 规格（Workbench/*、Site/*、MiniApp/*）；在目标 Figma 文件内执行创建需要该文件的设计侧权限 |
| 静态样张 | `specimens/index.html` + `specimens/tokens.css` | 浏览器直接打开，三端 8 级、金额、混排、截断同页展示，可截图 |
| 一致性校验 | `tools/verify.mjs` | 26 项检查：token 结构、rpx 换算、章节 ↔ token 对应、样张 CSS 同源、插件可用 |
| 金额格式化参考实现 | `tools/money-format.mjs` + `tools/test/money-format.test.mjs` | 把「分」渲染成规范文本，5 组单测 |
| 证据日志 | `docs/checks/` | 三次真实运行的原样输出 |

## 环境要求

| 依赖 | 版本 | 必需 |
| --- | --- | --- |
| Node.js | ≥ 20（实测 v26.13.1） | 校验脚本、单测、CSS 生成 |
| 浏览器 | 任意现代浏览器 | 打开样张、截图 |
| Figma | 桌面端或网页版 | 仅导入插件时需要 |
| Python 3.11 + fonttools | 可选 | 仅启用自托管字体子集化时需要，本仓库不携带字体二进制 |

无 npm 依赖，**不需要 `npm install`**；仓库不含 `package.json`，脚本全部使用 Node 内置模块。

## 快速开始

```bash
node tools/verify.mjs                        # 26 项一致性校验
node --test tools/test/                      # 金额格式单测（5 组）
node tools/figma-text-styles/test-plugin.mjs # Figma 插件逻辑单测（12 项）
node tools/build-specimen.mjs                # 重新生成 specimens/tokens.css
```

打开样张：直接双击 `specimens/index.html`，或在浏览器地址栏打开该文件。

## 测试与真实输出

### 1. 一致性校验（26 项）

```text
$ node tools/verify.mjs
## token 结构
PASS  token JSON 可解析且声明 4 个集合  (core > web-workbench > web-site > mini-program)
PASS  三端集合各含 8 级且无多余层级  (3 端 × 8 级)
PASS  每级恰好 5 个属性：字号/行高/字重/字间距/styleName  (24 级 × 5 属性)
PASS  styleName 与「端前缀/层级」一一对应且 24 个唯一  (24 个样式名)
PASS  token 叶子总数 128（5 core + 3 端字体族 + 120 级属性）  (128 个)
PASS  字号/行高为合法 px 且行高不小于字号、比例不超过 2.5
PASS  字重仅 400/600，字间距为 em 且绝对值不超过 0.2
PASS  小程序 rpx 与 px@375 严格 2:1，且均为整数 rpx  (16 组双值)
PASS  Web 端不携带 rpx 扩展（避免与小程序混淆）

## 字体栈与许可证
PASS  Web 字体栈为系统字体且无 url()/外域请求  (8 级回退)
PASS  小程序字体 token 为 inherit（系统默认）
PASS  文档含许可证表与自托管子集化方案

## Markdown 章节 ↔ token 一致性
PASS  章节包含 6 项要求的全部小节  (6 项要求全覆盖)
PASS  24 个 Figma 样式名全部出现在章节中  (24 个)
PASS  24 个 token 路径全部出现在章节中
PASS  修订前后对照表至少 12 行且与假设基线编号对应  (12 行)

## rpx 换算表
PASS  文档含换算公式与 750 基准说明
PASS  字号换算表 8 行 × 3 档宽度全部等于公式重算值  (24 个单元格)
PASS  行高换算表 8 行 × 3 档宽度全部等于公式重算值  (24 个单元格)

## 样张与 CSS
PASS  specimens/tokens.css 与 token 文件同源（可重建一致）  (7663 字符)
PASS  样张页引用 tokens.css 并覆盖 24 个文字样式

## Figma 插件
PASS  manifest.json 合法且主文件/UI 存在  (Brand Typography - 24 Text Styles)
PASS  code.js 语法可编译（vm.Script）  (7172 字符)
PASS  插件 buildSpecs 产出的 24 个样式名与 token 完全一致  (24 条)
PASS  插件说明含 Figma 导入步骤与字体近似声明

## 金额格式化
PASS  工具输出与文档第 5 节示例逐条一致  (6 条)

SUMMARY: 26 passed, 0 failed
RESULT: PASS
```

原样日志：`docs/checks/verify-output.txt`。

### 2. 金额格式单测（5 组）

```text
$ node --test tools/test/
✔ 标准符号样式：千分位 + 两位小数 + ¥ 前缀 (1.5466ms)
✔ 负数：减号前缀与括号两种样式 (1.924ms)
✔ 后缀样式：数字后一个半角空格再接「元」 (0.4799ms)
✔ 紧凑样式：万元 / 亿元阈值与进位 (0.3321ms)
✔ 非法输入必须抛错，不做静默兜底 (1.3218ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 445.4336
```

原样日志：`docs/checks/test-money.txt`。

### 3. Figma 插件逻辑（12 项）

```text
$ node tools/figma-text-styles/test-plugin.mjs
PASS  code.js 可被沙箱加载并导出接口
PASS  生成 3 端 × 8 级 = 24 条样式规格
PASS  样式名集合与预期 24 个完全一致且唯一
PASS  每条规格的字号/行高/字重/字间距与 token 数值一致
PASS  token 缺失层级时 buildSpecs 必须抛错
PASS  样式名重复时 buildSpecs 必须抛错
PASS  缺 $metadata 时 buildSpecs 必须抛错
PASS  创建 24 个样式（Inter 提供 Regular + Semi Bold）
PASS  重复运行幂等：更新 24 个，不新建
PASS  字体族回退：仅 PingFang SC 时选 PingFang SC，600 命中 Semibold
PASS  字体族只剩 Inter Regular 时回退 Regular 并仍创建 24 个
PASS  无可用字体时抛错而不是静默跳过

RESULT: 12 passed, 0 failed
```

原样日志：`docs/checks/test-figma-plugin.txt`。

## 目录结构

```text
.
├── README.md
├── .gitattributes                    # 文本统一 LF 行尾
├── docs/
│   ├── brand-typography.md          # 正式章节（含假设基线、对照表、验收对照）
│   ├── rpx-conversion.md            # rpx ↔ px 换算表与取整策略
│   ├── mocks/s1-brand.json          # S1-BRAND 接口桩
│   └── checks/                      # 三次真实运行日志
├── tokens/
│   └── typography.tokens.json       # Tokens Studio 格式，128 个 token
├── tools/
│   ├── verify.mjs                   # 26 项一致性校验
│   ├── build-specimen.mjs           # token → specimens/tokens.css
│   ├── money-format.mjs             # 金额格式化参考实现
│   ├── test/money-format.test.mjs   # 金额单测
│   └── figma-text-styles/           # Figma 插件（manifest/code/ui/README/单测）
└── specimens/
    ├── index.html                   # 静态样张
    └── tokens.css                   # 由 token 生成的 CSS 变量与样式类
```

## 三端 8 级速览

| 层级 | 工作台 px | 官网 px | 小程序 rpx（px@375） |
| --- | --- | --- | --- |
| display | 40 / 48 | 56 / 64 | 72 / 88（36 / 44） |
| h1 | 32 / 40 | 40 / 48 | 56 / 72（28 / 36） |
| h2 | 24 / 32 | 32 / 40 | 44 / 60（22 / 30） |
| h3 | 20 / 28 | 24 / 32 | 36 / 52（18 / 26） |
| body-lg | 16 / 26 | 18 / 30 | 32 / 48（16 / 24） |
| body | 14 / 22 | 16 / 28 | 28 / 44（14 / 22） |
| caption | 12 / 20 | 14 / 22 | 24 / 36（12 / 18） |
| overline | 12 / 16 | 12 / 18 | 22 / 32（11 / 16） |

格内为「字号 / 行高」；字重工作台与官网同为 display~h3 600、body-lg/body/caption 400、overline 600，小程序一致。字间距见 `docs/brand-typography.md` 第 4 节。

## 在项目里消费这套 token

### Web（工作台与官网）

`specimens/tokens.css` 是可直接引入的产物，包含 CSS 变量与 24 个 `.text-*` 类：

```css
@import url("./specimens/tokens.css");

:root {
  --td-font-family: var(--font-family-web); /* 工作台主题入口，组件内不再覆写字体族 */
}
```

| 本项目变量 | 用途 |
| --- | --- |
| `--font-family-web` | 全局字体栈（TDesign 主题 `--td-font-family` 的值） |
| `--wb-<层级>-size` / `-line` / `-weight` / `-track` | 工作台单级四属性 |
| `--site-<层级>-*` | 官网单级四属性 |
| `--mp-<层级>-size-rpx` / `-line-rpx` | 小程序 rpx 原值（另有 px 值供桌面预览） |

TDesign 各版本组件级字号变量名不同，本仓库只规定四属性取值；接入时把组件字号映射到上表变量，不新增第五套数值。

### 微信小程序

```css
/* app.wxss：只注入变量，不声明 font-family（保持系统默认字体） */
:root, page {
  --mp-body-size: 28rpx;
  --mp-body-line: 44rpx;
}

.card-title {
  font-size: 36rpx;   /* h3 */
  line-height: 52rpx;
  font-weight: 600;
}
```

### Tokens Studio（Figma）

1. 打开 Figma，运行 Tokens Studio 插件。
2. `Tools → Load from file`（或 Import）选择 `tokens/typography.tokens.json`。
3. 导入后可见 `core`、`web-workbench`、`web-site`、`mini-program` 四个集合；`$metadata.tokenSetOrder` 决定叠加顺序。
4. 需要落到 Figma 本地文字样式时，改用 `tools/figma-text-styles` 插件（Tokens Studio 生成的是变量/样式集合，命名以插件为准）。

### 金额

接口字段固定为 `amount_fen`（整数，单位分）。前端调用 `tools/money-format.mjs`，不自行做除法展示：

```js
import { formatCents } from './tools/money-format.mjs';
formatCents(123456);            // ¥1,234.56
formatCents(-123456);           // -¥1,234.56
```

## 对接点说明

| 依赖 | 状态 | 接口桩 / 契约 |
| --- | --- | --- |
| S6-BRAND-001 偏差清单 | 未下发 | 章节第 2 节「假设基线」以 B1–B12 编号给出自洽旧值，第 8 节对照表基于该基线；收到清单后只替换旧值列，结构与取值不变 |
| S1-BRAND 品牌定位与色彩 | 未下发 | `docs/mocks/s1-brand.json` 提供 `{brand.name, brand.primary_color, brand.font_license_contact, brand.voice}`；本单只读取 `name` 与 `font_license_contact`，色值不进入任何交付物 |
| 金额数据（数据中台） | 未接入 | 字段 `amount_fen:number` 正整数；负数为退款/差额；前端只格式化 |
| 工作台 TDesign 主题 | 已存在 | 通过 `--td-font-family` 注入字体栈；字号按四属性变量覆盖 |
| 小程序 TDesign 组件主题 | 已存在 | `app.wxss` 注入变量；不加载自定义字体 |
| Figma 设计库 | 人工一步 | 24 条 Text Style 定义 + 一键导入插件，命名与 token 一致；在客户 Figma 文件内落地需该文件设计侧权限，属一步导入的对接依赖 |

本单不调用任何后端接口，也无需数据库/缓存；全部校验可离线执行。

## 验收对照表

| AC | 要求 | 实现位置 | 判据命令 | 实测结果 |
| --- | --- | --- | --- | --- |
| AC1 | 三端各 8 级，每级含字号、行高、字重、字间距、token 名 | `docs/brand-typography.md` 4.1–4.3；`tokens/typography.tokens.json` | `node tools/verify.mjs` 的「三端集合各含 8 级」「每级恰好 5 个属性」「styleName 一一对应」 | 24 级 × 5 属性，全 PASS |
| AC2 | 小程序 rpx 换算表与 Web px 一一对应 | `docs/rpx-conversion.md` 3–4 节；token 的 `rpx`/`pxAt375` 双值 | `node tools/verify.mjs` 的「字号/行高换算表 8 行 × 3 档」 | 48 个单元格按公式重算全部一致，PASS |
| AC3 | 字体栈无境外在线字体，附来源与许可证 | `docs/brand-typography.md` 3.1–3.3；`core.font.family.*` | verify 的「Web 字体栈为系统字体且无 url()/外域请求」「文档含许可证表」 | 8 级系统栈，0 网络字体请求，PASS |
| AC4 | Figma 文字样式命名与 token 名一致 | `tools/figma-text-styles/`（插件 + 单测） | `node tools/figma-text-styles/test-plugin.mjs`；规格与 token 逐条比对 | 证据链：插件创建逻辑 12 项单测 + 24 条样式规格与 token 一一对应 + 导入步骤，命名一致 12 项 PASS。交付物是样式定义与导入插件，样式在客户 Figma 文件内落地需该文件设计侧权限，本环境无此权限 |

## 已知限制与风险

1. **Figma 样式只在定义层交付，未在客户文件内建立**：本环境没有目标 Figma 文件的编辑权限，交付物是 token 里的 24 条样式定义 + 一键导入插件。插件创建逻辑用 mock `figma` API 做 12 项单测、24 条规格与 token 逐条比对通过，但「客户 Figma 文件里出现 24 个 Text Style」需要该文件的设计侧权限，属一步导入的对接依赖，本 README 不声称已完成该动作。
2. **基线是假设值**：S6-BRAND-001 偏差清单未下发，第 2 节旧值为虚构自洽值；若实际清单取值不同，只需替换对照表旧值列，本次的结构与三级取值仍需业务确认。
3. **Figma 字体是近似**：Figma 文字样式只能绑定单一字体族，插件按 PingFang SC → Source Han Sans SC → Noto Sans SC → Inter → Roboto 探测本机字体；最终字形以 CSS 系统栈为准，设计稿与实现存在可预期的轻微字宽差异。
4. **插件未在 Figma 客户端内执行过**：本环境没有 Figma 运行实例，24 个样式的创建逻辑以 mock `figma` API 在 Node 沙箱内验证（12 项单测）；到设计同学机器上按 `tools/figma-text-styles/README.md` 导入即可，属人工一步。
5. **自托管字体的子集化命令未实跑**：本机未安装 fonttools，`pyftsubset` 命令与体积指标是方案性说明；默认方案为系统字体栈，不依赖子集化即可上线。
6. **样张截图为人工步骤**：`specimens/index.html` 可直接打开，截图由评审在浏览器完成；页面数值与 token 由 verify 保证同源。
7. **行尾口径**：`.gitattributes` 固定 LF；`verify.mjs` 读取时把 CRLF 归一化为 LF 再比对，所以 Windows 检出（CRLF）与 Linux（LF）都应 PASS，结论口径是「归一化后一致」，不承诺字节级相同。真实验证：全仓文本换成 CRLF 再跑 `node tools/verify.mjs`，26 passed / 0 failed（`docs/checks/verify-crlf-simulation.txt`）。
8. **Tokens Studio 导入未在真实 Figma 会话验证**：JSON 结构按 Tokens Studio 的 `$metadata.tokenSetOrder` + W3C 风格 token 对象书写，并由 verify 校验完整性；若所用 Tokens Studio 版本对 `$extensions` 严格校验，rpx 双值可改放独立集合，不影响主值。

## 许可证与合规

- 仓库代码（`tools/`、`tools/figma-text-styles/`）采用 MIT 许可；文档（`docs/`）采用 CC BY 4.0。
- 不包含任何第三方字体二进制，因此不涉及字体再分发许可；字体栈全部为操作系统自带字体。
- 示例数据均为虚构，不含真实企业名、个人信息或客户名称。
