---
name: design-system-liquid-glass
description: 当需要构建或美化 Web 界面并采用 iOS Liquid Glass（液态玻璃）风格时使用。提供可直接落地的语义 token、六层玻璃配方与 CSS、三级光学渐进增强（css/drawn/frost）、以及 Button/Input/Card/Switch/SegmentedControl/Dialog/Toast/Tabs/Dock 等 React 组件代码；规则拆分到 rules/，含 6 个可执行 eval。默认 React + 原生 CSS 变量（非 Tailwind），Vue/原生含替换说明。
version: 4.0.0
---

# Liquid Glass 设计系统 4.0（可执行 Skill）

把 iOS Liquid Glass 落成**可执行的规则 + 组件 API + 验收 eval**。核心不是「一段好看的 CSS」，而是「照着做就不会塌」的约束。

## 4 条原则
1. **玻璃是介质，不是贴纸**：背后必须有内容可折射（彩色/照片/光斑），否则再调参数也是灰雾。
2. **用类与 token，不硬编码**：玻璃用 `.glass / .glass--*`，样式用语义 token；禁止 `rgba+blur` 手写冒充。
3. **组件自带玻璃与状态**：控件不再包 `Glass`；语义靠 `variant / size / items / onValueChange` 表达。
4. **渐进增强 + 诚实降级**：`css → drawn → frost` 三级；能画就画，不能画就明确说「磨砂降级」，不假装折射。

## Critical Rules（硬性，违反即返工）
| 规则 | 必须 | 禁止 | 详见 |
|---|---|---|---|
| 背板契约 | `.glass` / `.glass--regular|clear|strong` | `data-lg-backdrop` / `data-lg-glass` | [rules/glass.md](rules/glass.md) |
| 背景有内容 | ≥2 彩色光斑或照片 | 纯白/纯灰底上做玻璃 | [rules/glass.md](rules/glass.md) |
| 六层配方 | 缺一层即假玻璃 | 只 `rgba+blur` | [rules/glass.md](rules/glass.md) |
| 不重复包 Glass | 控件用组件类 | `.glass` 套 `.glass` | [rules/composition.md](rules/composition.md) |
| 性能开关 | `data-lg-refraction="off"` | 列表每项真折射 | [rules/optics.md](rules/optics.md) |
| 语义 token | `--accent/--danger/--text-primary/--lg-*` | 硬编码 `#hex` | [rules/styling.md](rules/styling.md) |
| 受控优先 | `value`+`onValueChange` | 受控又传 `defaultValue` | [rules/composition.md](rules/composition.md) |
| Dialog | 原生 `<dialog>`+title+焦点 | `div` 假模态 | [rules/accessibility.md](rules/accessibility.md) |
| 图标按钮 | `aria-label` | 只有 `×` 无可读名 | [rules/accessibility.md](rules/accessibility.md) |
| 无障碍降级 | reduced-motion/transparency/contrast 有分支 | 忽略系统偏好 | [rules/motion.md](rules/motion.md) · [rules/accessibility.md](rules/accessibility.md) |
| 引擎降级 | `css→drawn→frost` | 纯色冒充折射 | [rules/optics.md](rules/optics.md) |

## 最短工作流（照做即可）
1. 读 [references/design-spec.md](references/design-spec.md) 取 token；样式顺序 `assets/tokens.css` → `assets/components.css` → 业务样式。
2. 页面铺**彩色背景**（≥2 彩色光斑，见 [rules/glass.md](rules/glass.md)）。
3. 根节点渲染一次 `<GlassDefs/>`（或内联 SVG），`:root` 设 `--lg-refract: url(#lg-distort); --lg-refract-soft: url(#lg-distort-soft)`；缺 defs 则不设，默认 `blur()` 安全降级。
4. 浮层用 `<Glass variant="regular|clear|strong">`；控件用 `assets/ui.tsx` 组件（**不再包 Glass**）；交互契约见 [rules/composition.md](rules/composition.md)。
5. 性能：大列表/表格用 `data-lg-refraction="off"`；跨域/无 WebGL 场景按 [rules/optics.md](rules/optics.md) 降 frost。
6. 无障碍与动效：按 [rules/accessibility.md](rules/accessibility.md)、[rules/motion.md](rules/motion.md)。
7. 交付前跑下方「验收清单」。
8. （可选）做演示站：见 [rules/demo-site.md](rules/demo-site.md) + `examples/lab/`。

## 规则索引
- [rules/glass.md](rules/glass.md) — 背板契约、regular/clear/strong、六层配方、背景、CORS、圆角、不重复包 Glass、性能开关
- [rules/composition.md](rules/composition.md) — 组件拼接 Incorrect/Correct（Glass/Button/Input/Switch/Segmented/Tabs/Dialog/Dock/Card、受控/items/render/link）
- [rules/styling.md](rules/styling.md) — 语义 token、`:where`、dark、size 28/32/40、tint
- [rules/accessibility.md](rules/accessibility.md) — aria、dialog title、焦点、reduced transparency/contrast/motion
- [rules/motion.md](rules/motion.md) — spring/press/hold + reduced-motion
- [rules/optics.md](rules/optics.md) — 三级渐进增强、性能、诚实降级
- [rules/demo-site.md](rules/demo-site.md) — 演示站点标准
- [components.md](components.md) — 现有组件逐节说明
- [references/design-spec.md](references/design-spec.md) · [references/resources.md](references/resources.md)
- [evals/evals.json](evals/evals.json) — 6 个可执行 eval（hero / settings / 删除 Dialog / dashboard+Dock / glass over image / 移动端）

## 资产
`assets/tokens.css`（语义 token）· `assets/components.css`（六层玻璃 + 组件 + 无障碍降级）· `assets/ui.tsx`（React 组件）· `assets/motion.ts`（spring/press/hold）· `assets/glass-optics.js`（三级光学引擎，含 `.d.ts`）。

## 验收清单（交付前逐条自检）
- [ ] 背景 ≥2 彩色光斑；无纯白/纯灰底玻璃。
- [ ] 每块玻璃 computed `backdrop-filter` 是 `url(...)` 或 `blur ≥24px` 降级；同时有 1px 亮边 + 顶部 1px 内高光。
- [ ] 无 `.glass` 套 `.glass`；无 `data-lg-backdrop` / `data-lg-glass`。
- [ ] 样式无硬编码 `#hex`（token 除外）；dark 用 `:where` + `[data-theme]` + `prefers-color-scheme`。
- [ ] Dialog 用原生 `<dialog>`、有 title/aria-labelledby、焦点入框与还原；图标按钮有 `aria-label`。
- [ ] `prefers-reduced-motion / reduced-transparency / contrast` 均有分支。
- [ ] 大列表用 `data-lg-refraction="off"`；无 WebGL 时 frost 降级不塌、rim 仍在。
- [ ] 390px 宽无横向溢出；Dock 可点。
