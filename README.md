# Liquid Glass 设计系统（Design Skill for AI Coding Agents）

一套**可直接落地**的 iOS 液态玻璃（Liquid Glass / glassmorphism）Web 设计系统，打包为 Agent Skill 格式，供 Claude Code、Codex、Cursor 等 AI 编码助手在「美化界面 / 液态玻璃 / 出设计规范」任务中直接调用；同时附带静态落地页、交互演示站与 React 三套可运行示例。

## 特性
- **设计规范 token 化**：配色 / 字号 / 字重 / 间距 / 栅格 / 圆角 / 边框 / 阴影 / 动效曲线全部为 CSS 变量。
- **玻璃效果分层**：`@supports` 降级（不支持 backdrop-filter 时退半透明纯色）；进阶「真折射」用 SVG `feTurbulence + feDisplacementMap` 扭曲背后画面，非单纯模糊。
- **Dock 液态玻璃**：`.dock` 统一为液态玻璃 + goo 水滴融合（每图标水珠、选中水珠、指针水珠），支持真折射与降级；React 组件与原生示例行为一致。
- **组件代码**：React（顶部含 "use client"）实现 Button / Input / Card / Switch / SegmentedControl / Modal / Toast / Tabs / Dock；另附 Vue / 原生替换说明。
- **六套 Demo**：静态落地页（零依赖，dark-first Aurora，含真折射 Dock）+ **Glass Lab 交互演示站**（可拖动折射透镜、实时调参、滚动联动 Dock）+ React + Vite + framer-motion 交互版（真实折射 + 水滴融合 Dock）+ **React 应用型 Pilot 工作区**（Nova 工作台：侧栏+Dock 导航、Tabs、设置、邀请 Modal、Toast、亮暗切换）+ **React 文档站（dogfood）** + **Optics Lab 三引擎实验台**。
- **资源清单**：references/resources.md 汇总经核查许可证的开源 UI 库 / 模板 / design skill，标注许可证与「待核实」项。

## 目录结构
```
design-system-liquid-glass/
├─ SKILL.md                     # Agent Skill 入口（YAML frontmatter: name / description）
├─ README.md                    # 本文件
├─ .gitignore
├─ references/
│  ├─ design-spec.md            # 配色/字号/间距/圆角/阴影/动效/玻璃参数/跨框架/兼容性
│  └─ resources.md              # 开源资源清单（项目/链接/技术栈/许可证/适用场景/移植难度）
├─ assets/
│  ├─ tokens.css                # 亮/暗色 token、4.0 语义 token、--dur-* / --ease-*
│  ├─ components.css            # .glass/.btn/.field/.card/.switch/.seg/.overlay.modal/.toast/.tabs/.dock + 4.0 光学层 + 无障碍降级
│  ├─ ui.tsx                    # React 组件源码（含 Dialog / 语义 variant）
│  ├─ motion.ts                 # spring / usePress / useHold 动效物理
│  ├─ glass-optics.js / .d.ts   # 三级光学引擎（css / WebGL drawn / frost）
│  └─ index.ts / styles.css     # 包入口与聚合样式（tokens + components）
├─ examples/                    # 静态 demo（HTML/CSS/JS，开箱即看）
│  ├─ index.html / landing.css / landing.js / README.md   # Aura 落地页
│  ├─ lab/                      # Glass Lab 交互演示站（透镜/调参/Dock）
│  ├─ optics-lab/               # 4.0 三引擎实验台（CSS / WebGL Drawn / Frost 并排）
│  └─ skill-smoke/              # 最小强玻璃样板 + gallery 审计页
└─ examples-react/              # React + Vite + framer-motion 交互 demo
   ├─ index.html / pilot.html / docs.html / package.json / vite.config.js
   ├─ src/
   │  ├─ main.jsx / App.jsx / styles/liquid.css
   │  ├─ pilot.jsx / pilot/{PilotApp.jsx, pilot.css}   # Nova 应用型 Pilot 工作区
   │  ├─ state/app-state.jsx
   │  ├─ liquid/{GlassFilterDefs,LiquidGlass}.jsx, useLiquidSupport.js
   │  └─ components/{Nav,Hero,RefractionDemo,Features,WorkflowTabs,Pricing,CTA,Footer,Dock,Modal,Toasts}.jsx, ui/{Segmented,Switch}.jsx
   ├─ README.md
   └─ _preview-*.png
```

## 作为 Agent Skill 使用
本目录遵循 Agent Skills 约定（根目录 `SKILL.md` + YAML frontmatter 的 `name` / `description`）。把它放到运行时的 skills 目录即可被识别：

```bash
# 方式一：克隆到用户级 skills 目录（以 Claude Code 为例）
git clone https://github.com/<你的账号>/design-system-liquid-glass.git \
  ~/.claude/skills/design-system-liquid-glass

# 方式二：放进项目内（团队共享）
git clone https://github.com/<你的账号>/design-system-liquid-glass.git \
  .agents/skills/design-system-liquid-glass
```
> 不同运行时目录名可能为 `~/.claude/skills` / `.agents/skills` / `.codex/skills` 等，以其文档为准；只要保留 `SKILL.md` 即可。

## 在页面中使用（React）
1. 引入 `assets/tokens.css`（含亮/暗 CSS 变量）到根样式；
2. 引入 `assets/components.css`；
3. 从 `assets/ui.tsx` 拷贝所需组件，或直接参考 `examples-react/` 的用法；
4. 选择其它开源库时先读 `references/resources.md`，注意许可证与「待核实」项。
Vue / 原生栈：按 `references/design-spec.md` 末节把 CSS 变量与组件类名平移到对应框架。

## 运行示例
```bash
# 静态版：直接打开，或起个静态服务器
cd examples && python -m http.server 8080     # 浏览器访问 http://localhost:8080
# Glass Lab: http://localhost:8080/lab/index.html

# React 交互版
cd examples-react
npm install
npm run dev        # http://localhost:5173（Pilot: /pilot.html）
npm run build      # 产物 dist/
npm run preview    # http://localhost:4173（Pilot: /pilot.html，Docs: /docs.html）

# 4.0 文档站 / 光学实验台
# docs:       http://localhost:4173/docs.html（build/preview 后）
# optics lab: http://localhost:8080/optics-lab/index.html（examples 静态服务器）
```

## 预览
桌面端（React 版）与 Dock 水滴融合特写：

![桌面端预览](examples-react/_preview-desktop.png)
![Dock 水滴融合](examples-react/_preview-dock.png)

移动端预览见 [examples-react/_preview-mobile.png](examples-react/_preview-mobile.png)；真折射演示见 [examples-react/_preview-refraction.png](examples-react/_preview-refraction.png)。

## 静态落地页（Aura，dark-first）
`examples/index.html` 是 3.0 的完整落地页示范，不是通用模板：
- **dark-first + aurora**：默认暗色，4 个彩色光斑 + 网格铺底；玻璃卡片、Console、Dock 都叠在彩色背景上，真折射/镜面/色散可见；右上角可切 light。
- **Hero**：左文案 + 右 Aura Console 玻璃面板；底部 SCROLL 指示线，避免大屏 hero 下方空。
- **Dock**：桌面端固定底部，向下滚动自动下滑隐藏、向上滚/回顶部再出现；<=980px 隐藏，避免遮挡正文。5 个渐变 icon + goo 水滴 + 指针水珠。
- **组件修正**：暗色下 `.field__control` 改为暗玻璃底，`.seg__indicator` / `.tabs__indicator` 改半透明白，解决白底白字；`.price--hot` 允许 badge 溢出不被裁切。
- 细节与断点见 `examples/README.md`。

## 交互演示站（Glass Lab）
`examples/lab/index.html` 是一个零依赖、能点能滚的完整演示站，专门用来体验这套玻璃与 Dock：
- **可拖动折射透镜**：Hero 右侧 136px 圆形透镜，指针移动时实时改变 `left/top`，玻璃内部用 `url(#lg-distort)` 真折射，背景高频彩条随透镜弯折。
- **实时调参 Playground**：blur / saturation / opacity / radius / brightness 五个滑杆 + 4 个 tint 色板，右侧玻璃预览与 CSS 片段同步更新，可一键复制/重置。
- **可点组件台**：Buttons / Input / Toggles（折射与色散开关直接改 `:root --lg-refract`）/ Tabs（指示器滑动）/ Toast / Modal（焦点陷阱、Esc、邮箱校验）/ Segmented / Switch。
- **滚动联动 Dock**：5 项固定底部 Dock，滚动时高亮当前 section（`--dock-active-x` 平滑跟手），hover 有指针水珠与 goo 融合，点击平滑滚动。
- **主题与响应式**：右上角切换 light/dark（写入 localStorage），支持 `?theme=light` 截图；1100/980/640/390 断点，移动端单列且无横向溢出。
- 细节见 `examples/lab/README.md`。

## React 应用型 Pilot（Nova 工作区）
`examples-react/pilot.html` 把组件放进一个真实的 app 外壳，用来验证玻璃系统在「工作台」场景里是否成立：
- **桌面三栏**：玻璃顶栏（搜索/通知/主题/邀请）+ 左侧工作区导航 + 主区 Hero/统计/项目列表/Tabs 工作区 + 右侧团队/状态卡；底部固定 5 项 Dock。
- **能点**：侧栏与 Dock 导航切换并平滑滚动、Tabs 概览/活动/设置、开关与 SegmentedControl、邀请 Modal（邮箱校验 + 权限选择 + 成功 Toast）、创建项目 Toast、系统外观亮暗切换。
- **能滚**：导航点击滚动到 `#overview / #projects / #insights / #team / #workspace`，sticky 顶栏偏移由 `.pilot-anchor{scroll-margin-top:92px}` 处理；Dock 当前项高亮。
- **光学玻璃观感（对照 `0kzh/glisse`）**：Hero 改为「壁纸舞台 + 漂浮玻璃板」——`#overview` 铺高对比暖色壁纸并留 14px 壁纸边框，内层 `.pilot-hero.glass` 用烟灰填充 + 亮 rim（.58/.98）+ inset bevel + ±2px 冷暖色散 + `var(--lg-refract)`；右下新增悬浮玻璃 tabbar（`.hero-tabbar`，`#lg-distort-soft` + 顶部白 rim），像 glisse 的悬浮玻璃控件。全局玻璃去掉噪点纹理、统一中性烟灰填充和更清晰顶缘。
- **双主题**：`?theme=light` 即 glisse 式亮色工作台（白壳 + 灰玻璃 + 暖壁纸），默认暗色；两套都用同一批 SVG 滤镜，不额外依赖。
- **响应式**：≤1120px 左侧栏变横向导航；≤900px hero/内容单列；≤640px 隐藏 workspace 块与搜索框、压紧 Dock 导航并单列统计，Hero 标题自动断行（隐藏强制 `<br>`），390px 无横向溢出。
- 文件：`examples-react/pilot.html`、`src/pilot.jsx`、`src/pilot/PilotApp.jsx`、`src/pilot/pilot.css`；复用 `assets/tokens.css`、`assets/components.css`、`assets/ui.tsx`。

![Pilot 工作区 · 暗色](examples-react/_preview-pilot.png)
![Pilot 工作区 · 亮色](examples-react/_preview-pilot-light.png)
![Pilot 工作区 · 移动端](examples-react/_preview-pilot-mobile.png)

## 文档站与光学实验台（4.0 dogfood）
- **文档站** `examples-react/docs.html`：玻璃 Sidebar + 悬浮 Toolbar，6 个章节真实渲染本仓库组件；每个 demo 可切 Preview / Code 并复制，5 种壁纸（aurora/sunset/ocean/stripes/plain）实时切换，plain 会明确提示「纯色背景不可读」，支持 `?theme=light`。
- **光学实验台** `examples/optics-lab/index.html`：canvas 高频彩条背景上并排 CSS / Drawn(WebGL) / Frost 三块面板，可拖动、可切背景，HUD 显示 engine / backdrop-filter / WebGL / FPS；CSS 面板是 `backdrop-filter:url(#lg-distort)` 真折射，Drawn 是 WebGL 采样源纹理，Frost 是无折射兜底。
- 两者都只引 `assets/tokens.css` + `assets/components.css` + 4.0 源码，没有额外运行时依赖。

## 浏览器兼容与降级
- 支持 `backdrop-filter`（Chrome / Edge / Safari 16+）：启用玻璃模糊 / 折射。
- 老版 Firefox / 不支持 `backdrop-filter`：`@supports` 自动退化为半透明纯色，布局不塌陷。
- 真实折射（`backdrop-filter: url(#filter)`）已实测于 Chromium（headless Chrome）；Safari/Firefox 未实测，预期忽略该值并保留 `-webkit-backdrop-filter: blur(...)` 磨砂降级（**待核实**），布局不变。
- 全部动效遵循 `prefers-reduced-motion`。

## 资源与致谢
`references/resources.md` 列出参考的开源 UI 组件库 / 模板 / design skill，逐条注明仓库、技术栈、许可证、适用场景与移植成本。**这些是参考链接，不是本仓库打包的代码**；其许可证以各自仓库为准，商用前请复核（尤其标注「待核实」项）。

## 许可证
本仓库暂未内置 LICENSE。若要开源并被其他 agent / 团队复用，建议添加 `LICENSE`：
- **MIT（推荐）**：最宽松、最易被其他 agent 与团队集成；
- **Apache-2.0**：需保留专利授权条款时使用。
确定后在根目录加入 `LICENSE` 文件，并把本节改为对应许可证名称。

## 维护约定
- 颜色 / 圆角 / 阴影一律引用 `tokens.css` 变量。
- 新增组件请同时补 `assets/ui.tsx` 实现与 `assets/components.css` 样式，并更新本 README 的组件清单。
- 修改 design token 时同步 `references/design-spec.md`。

## Liquid Glass 3.0（真折射 / 镜面 / 色散）
- `assets/components.css` 末尾 3.0 层：`.glass / .card / .btn--glass / .field__control / .modal / .toast / .seg / .tabs__list / .dock / .nav / .mobilemenu` 全部统一走 `var(--lg-refract)`，小控件走 `var(--lg-refract-soft)`；不再需要逐个加 `.glass--refract`。
- 页面启用只需两步：① 渲染 `#lg-distort` + `#lg-distort-soft` defs（React `<GlassDefs/>`）；② `:root{--lg-refract:url(#lg-distort);--lg-refract-soft:url(#lg-distort-soft)}`。缺 defs 时不设变量，默认 `blur()` 安全降级。
- 色散：位移结果按 R/G/B 分离，R `+1.2px`、B `-1.2px`，`feBlend screen` 合成；soft 滤镜只位移不色散。
- 暗色：`.on-dark` 已纳入 tokens 暗色作用域，组件层另有暗色 specular / hover / focus 覆盖。
- Dock 单独强化：底色 `rgba(255,255,255,.14)` + 蓝/粉内晕 + 蓝色外光晕 + 112° 斜向镜面 + 冷暖色散边；落地页 Dock 另加滚动自动隐藏；详见 `references/design-spec.md` 第 10 节。
- 逐组件审计：`examples/skill-smoke/gallery.html`（14 个组件，computed backdrop 写入页面标题）；隔离折射证明：`examples/skill-smoke/_refract-check.html`（彩条 + 大字，对比真折射/soft/blur）。

## Liquid Glass 4.0（可执行 Skill：类契约 / 三级光学 / 规则与 eval）
- **SKILL.md 瘦身 + 规则拆分**：SKILL.md 只保留 4 条原则 + Critical Rules 表 + 最短工作流 + 验收清单；细节拆到 `rules/{glass,composition,styling,accessibility,motion,optics,demo-site}.md`，组件逐节说明在 `components.md`。
- **背板契约 = CSS 类**：`.glass` / `.glass--regular` / `.glass--clear` / `.glass--strong`；不再有 `data-lg-backdrop` / `data-lg-glass`（写了不生效）。React `<Glass variant="regular|clear|strong">`（旧 `intensity` 兼容）。
- **4.0 语义 token 层**：`--lg-surface* / --lg-tint* / --lg-rim* / --lg-frost* / --lg-blur-* / --lg-sat-base / --lg-bright-base / --lg-radius / --lg-bezel-width / --lg-edge-width / --lg-dispersion / --lg-refract-index / --lg-pointer-x/-y`，放在 `:where(:root)` 低 specificity 层，主题覆盖无需 `!important`。
- **三级光学引擎**（`assets/glass-optics.js` + `.d.ts`）：`css`（backdrop-filter url 滤镜，Chromium 实测）→ `drawn`（WebGL 采样源纹理，Safari 等）→ `frost`（磨砂兜底）。`resolveEngine()` 返回 `'css'|'drawn'|'frost'`，`createGlassBackdrop()` 无 WebGL 时返回 frost。性能降级用 `data-lg-refraction="off"`。
- **动效**（`assets/motion.ts`）：`springStep / useSpring / usePress / useHold / prefersReducedMotion`；按压 `[data-press="true"]` + `--lg-press-scale` + `--lg-x/--lg-y` 指针高光；reduced-motion 立即落位。
- **Modal → 原生 `<dialog>`**：`.lg-dialog` + `::backdrop` + `.lg-glass-backdrop/.lg-drawn`；React `<Dialog title description>`（`aria-labelledby/describedby` + 焦点陷阱 + Esc + 焦点还原）。
- **可执行 eval**：`evals/evals.json` 含 6 个（hero 页 / settings 面板 / 删除 Dialog / dashboard+Dock / glass over image / 移动端），每个有 `prompt / expected_output / expectations`。
- **dogfood 文档站 + 光学实验台**：`examples-react/docs.html`（glass Sidebar/Toolbar、Preview/Code、5 壁纸）与 `examples/optics-lab/index.html`（CSS/Drawn/Frost 三面板、canvas 高频背景、HUD/FPS）。
- **可发布打包**：`package.json` 4.0.0（ESM+CJS+d.ts，exports `.` / `./ui` / 三份 CSS），`tsdown.config.ts` 双入口，`npm test` 12 项、`npm run check` 契约检查、`npm run build` 通过；`files` 含 dist/assets/rules/evals/SKILL.md/components.md/README.md。