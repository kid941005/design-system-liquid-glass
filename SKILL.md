---
name: design-system-liquid-glass
description: 当需要构建或美化 Web 界面并采用 iOS Liquid Glass（液态玻璃）风格时使用。提供可直接落地的配色/排版/间距/圆角/阴影 token、强液态玻璃配方与 CSS，以及 Button/Input/Card/Switch/SegmentedControl/Modal/Toast/Tabs/Dock 等 React 组件代码。默认 React + 原生 CSS 变量（非 Tailwind），Vue/原生含替换说明；附经核查许可证的开源资源清单。
---

# Liquid Glass 设计系统（Design Skill）

一套可直接落地的 iOS 液态玻璃风格 Web 设计系统，供 AI 编码助手在「美化界面 / 液态玻璃 / iOS 风格 / 出设计规范」类任务中使用。

## 何时使用
- 用户要求把现有 Web 界面做得更美观，或指定 iOS Liquid Glass / 液态玻璃 / glassmorphism 风格。
- 需要一套具体到色值、字号、圆角、阴影、缓动曲线的设计规范。
- 需要可直接复制的玻璃效果 CSS 与常见交互组件。

## 工作流（照做即可产出强液态玻璃，不要跳步）
1. 读 `references/design-spec.md`，确认配色 / 字号 / 间距 / 圆角 / 阴影 / 动效 token。
2. 样式引入顺序：`assets/tokens.css` → `assets/components.css` → 业务样式。components.css 末尾的「Liquid Glass 3.0」层已内置真折射 + 镜面 + 边缘光 + 色散，**不要再用旧的 rgba+blur 手写玻璃覆盖它**。
3. **页面背景必须有内容**：高饱和渐变 / 照片 / 彩色光斑。纯白或纯灰底上任何玻璃都会发灰、显脏。
4. 在页面根节点渲染一次 `#lg-distort` / `#lg-distort-soft` 滤镜（React 用 `<GlassDefs/>`，HTML 用下方内联 SVG），并在 `:root` 把 `--lg-refract` 指向它们（见下方变量）。缺 defs 时**不要**设这两个变量，默认 `blur()` 会自动降级。
5. 所有浮层（导航、卡片、面板、模态、Toast、Dock、按钮、输入框、分段、Tabs）统一加 `.glass` / `.card` / 对应组件类，3.0 已让它们全部走 `var(--lg-refract)`，不需要逐个加 `.glass--refract`；`.glass--refract` 仅用于强制某个元素折射。
6. 组件优先用 `assets/ui.tsx`；Vue / 原生按 design-spec 末节替换。

### 背景示例（直接粘）
```css
body{
  background:
    radial-gradient(60% 50% at 15% 8%,  #7ac7ff 0%, transparent 60%),
    radial-gradient(52% 46% at 86% 18%, #b18cff 0%, transparent 60%),
    radial-gradient(60% 60% at 50% 100%, #6ef0c8 0%, transparent 55%),
    linear-gradient(160deg, #0b1220 0%, #111a2e 100%);
  min-height:100vh;
}
```

### 启用真折射（两行变量，必须配合 defs）
```css
:root{
  --lg-refract: url(#lg-distort);        /* 大面板 */
  --lg-refract-soft: url(#lg-distort-soft); /* 小控件，位移更弱 */
}
```
不写这两行 = 默认 `blur(30px)/blur(18px)`，安全降级。

### 真折射 defs（React 用 `<GlassDefs/>`；HTML 内联）
```html
<svg class="lg-defs" aria-hidden="true" focusable="false">
  <defs>
    <filter id="lg-distort" x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.009 0.013" numOctaves="2" seed="7" result="turb"/>
      <feGaussianBlur in="turb" stdDeviation="2.2" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="26" xChannelSelector="R" yChannelSelector="G" result="disp"/>
      <feColorMatrix in="disp" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>
      <feOffset in="r" dx="1.2" dy="0" result="r2"/>
      <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>
      <feColorMatrix in="disp" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>
      <feOffset in="b" dx="-1.2" dy="0" result="b2"/>
      <feBlend in="r2" in2="g" mode="screen" result="rg"/>
      <feBlend in="rg" in2="b2" mode="screen"/>
    </filter>
    <filter id="lg-distort-soft" x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.014 0.018" numOctaves="2" seed="5" result="turb"/>
      <feGaussianBlur in="turb" stdDeviation="1.4" result="noise"/>
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </defs>
</svg>
```

## 强液态玻璃配方（必须 5 层，缺一层就是"假玻璃"）
| # | 层 | 作用 | 关键参数 |
|---|----|------|---------|
| 1 | 半透明底色 | 让背后颜色透出 | 135° 白渐变 rgba(255,255,255,.34→.12→.06→.20) |
| 2 | 真折射 / 模糊 | 位移背景，不是磨砂 | `var(--lg-refract) saturate(200%) brightness(1.06)`，默认 blur(30px) |
| 3 | 镜面高光 | 玻璃反光感 | radial 130% 100% at 16% -12% 白 .62 + 135° 白 .30→.06→.16；::before screen opacity .62 |
| 4 | 边缘光 | 厚度与轮廓 | inset 0 1px 1px rgba(255,255,255,.96) + inset 0 0 0 1px rgba(255,255,255,.28) |
| 5 | 内反射/色散/颗粒 | 真实折射细节 | inset ±1.2px rgba(255,70,120,.12)/rgba(0,170,255,.14) + 底部 inset 白光 + 5% 噪点 |
| + | 彩色背景 | 玻璃"有东西可折射" | 见上方背景示例 |

全部已封装在 `assets/components.css` 的 `.glass / .card / .btn--glass / .field__control / .modal / .toast / .seg / .tabs__list / .dock / .nav / .mobilemenu` 中；小控件自动用 `--lg-refract-soft`。Dock 另有底色 .14、蓝/粉内晕、蓝色外光晕、112° 斜向镜面与冷暖色散边，参数见 `references/design-spec.md` 第 10 节。

深色页面给 `<body>` 加 `.on-dark`：tokens.css 的暗色 token 已把 `.on-dark` 纳入作用域，玻璃、文字、表单、hover/focus 全部自动适配，**禁止页面再用 `!important` 覆盖玻璃背景/边框**。

## 反面清单（自查是否踩坑）
- 纯白背景 + 只 `backdrop-filter: blur` → 灰雾，不像玻璃。
- 只有 `border-radius` + `background: rgba(255,255,255,.1)`，没有 inset 高光/边缘光 → 塑料片。
- 用大面积 `rgba(255,255,255,.9)` 不透明 → 直接不是玻璃。
- 所有玻璃同一固定高光，不随指针/滚动变化 → 死板。
- 忘了 defs 却写 `url(#lg-distort)` → 该元素背景完全不模糊。
- 把玻璃放在同色背景上 → 对比不足，看不出层次。

## 验收检查表（交付前逐条自检）
- [ ] 页面背景为彩色/图像/渐变，且至少 2 个彩色光斑。
- [ ] 可见玻璃表面 ≥3 处；每处同时具备：真折射（或 blur ≥24px 降级）、1px 亮边、顶部 1px 内高光。
- [ ] 页面 `:root` 已设 `--lg-refract`，且 defs 存在；gallery 中每个组件的 computed backdrop-filter 是 `url(...)` 而不是 `blur(...)`。
- [ ] 暗色模式下玻璃仍可读，边框与高光不消失。
- [ ] hover / active / focus-visible 三态可感知，时长取 `--dur-*`、曲线取 `--ease-*`。
- [ ] 不支持 backdrop-filter 时降级为半透明纯色，不塌陷。
- [ ] `prefers-reduced-motion` 下关闭位移/动画。

## Glass Lab 演示站标准（用户要“演示网站 / 能点能滚”时照做）

当需求是“做一个演示网站，把这套玻璃效果和 Dock 都用上，能点能滚”时，不要只交一张静态首屏。按以下标准产出一个**零依赖单页 demo**；可直接以 `examples/lab/` 为母版。

### 1. 页面骨架（必须齐全）
- **固定玻璃 header**：品牌 / Liquid Glass 3.0 标记 / light-dark 切换 / GitHub；页面顶部有 2px 滚动进度条。
- **Hero**：左侧大标题 + 说明 + 两个 CTA + 3 个参数指标；右侧玻璃 stage，内部包含一个 136px 可拖动折射透镜 `#lens` 与 2–3 张 LIVE 玻璃卡。
- **Ticker 跑马灯**：REAL REFRACTION · SPECULAR HIGHLIGHT · EDGE DISPERSION · POINTER DROPLET · GLASS DOCK。
- **#components 组件台**：Buttons / Input / Toggles（折射、色散两个开关）/ Tabs / Feedback（Toast + Modal）/ Segmented / Dock 说明 / 统计卡，至少 9 个 tile。
- **#playground 实时调参**：blur / saturation / opacity / radius / brightness 五个滑杆 + 4 个 tint 色板 + 玻璃预览 + 实时 CSS 片段 + 复制/重置。
- **#motion 动效**：HOVER / PRESS / FOCUS 三态示例 + 4 个时间 token 卡（fast/base/med/slow）。
- **#about 使用说明**：按 defs → 变量 → 组件三层写清接入步骤，并放 GitHub / gallery / Aura 三个外链。
- **收尾**：footer + 固定 5 项玻璃 Dock + Modal + Toast region + 顶部 SVG defs。

### 2. 交互标准（每个都要真能用）
- **可拖动折射透镜**：监听 stage 的 pointermove，按 clamp(指针 - half - 6, half + 6, 宽 - half - 6) 更新 left/top；pointerleave 回中心；透镜内必须是 url(#lg-distort) 真折射，不能只 blur。
- **Tabs**：点击和左右方向键都可切换；.tabs__indicator 用 width = tab.offsetWidth、translateX(tab.offsetLeft) 平滑移动；面板用 hidden 切换。
- **Segmented**：点击写容器 style="--i:n"，指示器由 CSS 变量驱动；按钮同步 aria-selected。
- **Switch / Toggles**：折射开关切换 :root --lg-refract 为 url(#lg-distort) / blur(30px)；色散开关切到 #lg-distort-nodisp；状态写 data-on 与 aria-checked。
- **Modal**：打开加 .overlay.is-open、aria-hidden=false、body.modal-open；焦点自动进首个输入框；支持 Esc、点遮罩、关闭按钮；提交做邮箱格式校验后 Toast 反馈。
- **Toast**：最多同时 4 条，自动消失 + 进度条 + 点击关闭；#toastRegion 保持 aria-live="polite"。
- **Dock**：5 个 button.dock__item[data-target]；点击 scrollIntoView({behavior, block:'start'})；滚动用 #top/#components/#playground/#motion/#about 的 getBoundingClientRect().top + scrollY 判断当前 section，同步 aria-current 与 --dock-active-x；hover 时指针水珠跟随（--dock-x）。
- **Playground**：滑杆 input 事件实时写 --p-blur/--p-sat/--p-alpha/--p-radius/--p-bright/--p-tint 并更新右侧 CSS 文本；复制 CSS 优先 navigator.clipboard.writeText，被拒时自动选中 #cssOut 文本并提示按 Ctrl+C；重置恢复默认值。
- **主题**：light/dark 写入 localStorage（如 glass-lab-theme）；所有玻璃、文字、表单、Dock、hover/focus 都要有暗色/浅色两套，不能只改 body 背景。
- **滚动**：进度条按 window.scrollY / (scrollHeight - innerHeight) 更新；区块进入视口用 IntersectionObserver 加 .is-in，尊重 prefers-reduced-motion（该模式下平滑滚动改 auto、动画关闭）。

### 3. 视觉标准（缺一即不合格）
- 页面必须是 **fixed 多层 aurora**（蓝/粉/青/紫 radial + 网格），保证每个 section 的玻璃背后都有彩色可折射；不能只有 hero 有背景、下面全是黑底。
- 所有可见玻璃的 computed backdrop-filter 必须是 url("#lg-distort") 或 url("#lg-distort-soft")，不是 blur(...)；小控件走 soft。
- Dock 必须同时具备：.dock__active 选中水珠、.dock__droplet 指针水珠、--dock-active-x/--dock-x 跟手、顶部 1px 高光、±1.2px 冷暖色散边；不能只是普通半透明长条。
- Hero 的透镜在彩色条纹/光斑上必须能看见弯折与色散；若透镜区域发黑，先补 stage 内高频彩条（repeating-linear-gradient + blur + 椭圆 mask），不要用纯黑背景硬撑。
- 浅色主题下标题、正文、按钮、输入框、Dock 图标都要可读；玻璃不能变成灰白塑料片。
- 390px 宽必须无横向溢出；Dock 宽度控制在 ~248px，不能遮挡主要操作按钮到无法点击。

### 4. 验收清单（交付前逐条跑）
- [ ] node --check examples/lab/lab.js 通过（若交付 JS）。
- [ ] 浏览器 computed 检查：玻璃 tile / Dock 的 backdrop-filter 是 url(...)；Dock 阴影含 1.2px 与 -1.2px。
- [ ] 实际点击 Tabs / Seg / Switch / Modal / Toast / 复制 / 重置 / 主题切换 / Dock 5 项，行为与状态正确。
- [ ] Dock 点击后 scrollY 改变，且 aria-current 落在对应 section。
- [ ] 390x844 下 innerWidth === scrollWidth，无横向滚动；Dock 固定底部且可点。
- [ ] 页面首屏、组件区、Playground、浅色主题、手机端各截一张图复核。

> 参考实现：`examples/lab/index.html`、`lab.css`、`lab.js`；接入只需拷贝顶部 SVG defs + `:root{--lg-refract/--lg-refract-soft}` 两段，再套用 `.glass/.card/.btn--glass` 等类，无需构建步骤。

## 关键约束
- 颜色 / 圆角 / 阴影一律用 CSS 变量（tokens.css），禁止硬编码魔法值。
- 交互三态齐全：hover / active / focus-visible；尊重 `prefers-reduced-motion`。
- 不支持 `backdrop-filter` 时降级为半透明纯色（components.css 已内置 `@supports`）。
- 真折射需 SVG `feDisplacementMap`；纯 `backdrop-filter` 只能模糊+提亮，不能位移背景。
- `backdrop-filter: url()` 已实测 Chromium；Safari/Firefox 未实测，预期忽略并走 `-webkit-backdrop-filter: blur()` 降级（**待核实**）。

## 执行效率（减少 round trip）

**原则：一次程序做尽可能多的事。** 把互不依赖的操作放进同一个 `Promise.all`；有依赖的调用作为同一程序里的第二个 `await`；不要为每个独立操作单独跑一个程序——那会被记为一次 round trip，浪费上下文与时间。

- **并行**：独立的读文件 / 检查 / 截图 / 构建可以 `Promise.all([...])` 一起发；一次取回全部结果。
- **串行**：有依赖的步骤仍在同一程序里顺序 `await`（先 `ops_stat` 拿 revision → 再 `ops_edit_file`；先写文件 → 再读回验证）。
- **循环 / map 只算一个 dispatch site**：批量截图、批量扫描时在 plan 行写清预期形状（例：“并行截 4 个 section，再串行汇总”），不要用多次单操作程序堆出来。
- **例外**：强依赖链、需要看结果决定下一步的操作、易失败的安装/推送，保持独立执行，便于定位失败点。

## 文件结构
```
design-system-liquid-glass/
├─ SKILL.md
├─ README.md
├─ references/
│  ├─ design-spec.md
│  └─ resources.md
├─ assets/
│  ├─ tokens.css        # 亮/暗色变量 + Liquid Glass 3.0 参数
│  ├─ components.css    # 玻璃/按钮/输入/卡片/开关/分段/模态/Toast/Tabs/Dock + 强玻璃增强层
│  └─ ui.tsx            # React 组件（含 GlassDefs/Dock）
├─ examples/            # 静态 demo（HTML/CSS/JS，开箱即看）
│  ├─ index.html / landing.css / landing.js / README.md   # Aura 落地页
│  ├─ lab/              # Glass Lab 交互演示站（透镜/调参/Dock）
│  └─ skill-smoke/      # 最小强玻璃样板 + gallery 审计页
└─ examples-react/      # React + Vite + framer-motion 真折射交互 demo + 应用型 Pilot
   ├─ pilot.html / src/pilot.jsx / src/pilot/{PilotApp.jsx,pilot.css}
   └─ src/… / README.md
```

## 示例 Demo
- `examples/`：零依赖 dark-first Aurora 落地页（真折射 Dock、滚动自动隐藏、light 主题），直接打开 `index.html`；`examples/lab/` 是能点能滚的 Glass Lab 演示站（可拖动折射透镜、实时调参、滚动联动 Dock）；`examples/skill-smoke/index.html` 是仅用 tokens+components 拼出的最小强玻璃样板，可直接对照。
- `examples-react/`：React + Vite + framer-motion 交互版，含真实折射、可拖动透镜、Dock 水滴融合、模态/Toast/Tabs/价格切换；`npm i && npm run dev`，详见其 README。
- `examples-react/pilot.html`：应用型 Pilot（Nova 工作区），把玻璃组件放进真实 app 外壳——玻璃顶栏/侧栏导航/主区 Hero+统计+项目列表/Tabs 工作区/团队卡/底部 Dock/邀请 Modal/Toast，支持亮暗切换、导航点击平滑滚动、390px 响应式；是“落地到项目”时最接近成品的参考。
