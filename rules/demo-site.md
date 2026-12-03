# 演示站点标准（rules/demo-site.md）

> 用户要「演示网站 / 能点能滚 / 把这套玻璃和 Dock 用上」时，照此产出**零依赖单页 demo**，可直接以 `examples/lab/` 为母版。不是只交一张静态首屏。

## 1. 页面骨架（必须齐全）
- **固定玻璃 header**：品牌 / Liquid Glass 标记 / light-dark 切换 / GitHub；顶部 2px 滚动进度条。
- **Hero**：左大标题 + 说明 + 两个 CTA + 3 个指标；右玻璃 stage，内含 136px 可拖动折射透镜 `#lens` 与 2–3 张 LIVE 玻璃卡。
- **Ticker 跑马灯**：REAL REFRACTION · SPECULAR HIGHLIGHT · EDGE DISPERSION · POINTER DROPLET · GLASS DOCK。
- **#components 组件台**：Buttons / Input / Toggles（折射、色散开关）/ Tabs / Feedback（Toast + Modal）/ Segmented / Dock 说明 / 统计卡，≥9 tile。
- **#playground 实时调参**：blur / saturation / opacity / radius / brightness 五滑杆 + 4 tint 色板 + 玻璃预览 + 实时 CSS 片段 + 复制/重置。
- **#motion 动效**：HOVER / PRESS / FOCUS 三态 + 4 时间 token 卡（fast/base/med/slow）。
- **#about 说明**：按 defs → 变量 → 组件三层写接入步骤 + 3 外链。
- **收尾**：footer + 固定 5 项玻璃 Dock + Modal + Toast region + 顶部 SVG defs。

## 2. 交互标准（每个都要真能用）
- **可拖动折射透镜**：监听 stage pointermove，按 clamp(指针−half−6, half+6, 宽−half−6) 更新 left/top；pointerleave 回中心；透镜内必须 `url(#lg-distort)` 真折射，不能只 blur。
- **Tabs**：点击 + 左右方向键切换；`.tabs__indicator` 用 width=tab.offsetWidth、translateX(tab.offsetLeft) 平滑；面板 hidden 切换。
- **Segmented**：点击写容器 `style="--i:n"`，指示器由 CSS 变量驱动；按钮同步 aria-selected。
- **Switch / Toggles**：折射开关切 `:root --lg-refract` 为 `url(#lg-distort)`/`blur(30px)`；色散开关切 #lg-distort-nodisp；状态写 data-on 与 aria-checked。
- **Modal/Dialog**：打开加 `.overlay.is-open`、aria-hidden=false、body.modal-open；焦点进首个输入；支持 Esc / 点遮罩 / 关闭按钮；提交校验后 Toast。
- **Toast**：最多 4 条，自动消失 + 进度条 + 点击关闭；`#toastRegion` 保持 aria-live="polite"。
- **Dock**：5 个 `button.dock__item[data-target]`；点击 scrollIntoView；滚动用各 section getBoundingClientRect().top+scrollY 判断当前项，同步 aria-current 与 --dock-active-x；hover 指针水珠 --dock-x。
- **Playground**：滑杆 input 实时写 --p-blur/--p-sat/--p-alpha/--p-radius/--p-bright/--p-tint 并更新 CSS 文本；复制优先 clipboard.writeText，被拒则选中 #cssOut 提示 Ctrl+C；重置恢复默认。
- **主题**：light/dark 写 localStorage；所有玻璃、文字、表单、Dock、hover/focus 两套都要有，不能只改 body。
- **滚动**：进度条按 scrollY/(scrollHeight−innerHeight)；进场用 IntersectionObserver 加 .is-in；尊重 prefers-reduced-motion（平滑滚动改 auto、动画关闭）。

## 3. 视觉标准（缺一即不合格）
- **fixed 多层 aurora**（蓝/粉/青/紫 radial + 网格），保证每 section 玻璃背后都有彩色可折射；不能只有 hero 有背景。
- 所有可见玻璃 computed backdrop-filter 必须 `url("#lg-distort")` 或 `url("#lg-distort-soft")`，不是 blur(...)；小控件走 soft。
- Dock 同时具备：.dock__active 选中水珠、.dock__droplet 指针水珠、--dock-active-x/--dock-x 跟手、顶部 1px 高光、±1.2px 冷暖色散边。
- Hero 透镜在彩条/光斑上能看见弯折与色散；若发黑先补 stage 高频彩条（repeating-linear-gradient + blur + 椭圆 mask）。
- 浅色主题下标题/正文/按钮/输入/Dock 图标都可读，玻璃不能变灰白塑料片。
- 390px 无横向溢出；Dock 宽 ~248px，不遮主要按钮到不可点。

## 4. 验收清单
- [ ] `node --check examples/lab/lab.js` 通过（若交付 JS）。
- [ ] computed 检查：玻璃 tile / Dock backdrop-filter 是 url(...)；Dock 阴影含 1.2px 与 −1.2px。
- [ ] 实际点击 Tabs / Seg / Switch / Modal / Toast / 复制 / 重置 / 主题 / Dock 5 项，行为正确。
- [ ] Dock 点击后 scrollY 改变，aria-current 落在对应 section。
- [ ] 390x844 下 innerWidth===scrollWidth；Dock 固定底部可点。
- [ ] 首屏/组件区/Playground/浅色/手机端各截一张图复核。

> 参考实现：`examples/lab/index.html`、`lab.css`、`lab.js`。
