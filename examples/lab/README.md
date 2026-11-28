# Glass Lab 交互演示站

零依赖的 Liquid Glass 3.0 演示站，只引 `../../assets/tokens.css` 与 `../../assets/components.css`，用来体验真折射、镜面高光、边缘色散和玻璃 Dock。

## 打开

```bash
# 仓库根目录
python -m http.server 8080
# 打开 http://localhost:8080/examples/lab/index.html
```

支持 `?theme=light` 直接以浅色主题打开（方便截图/对比）。

## 能玩什么

- **Hero 可拖动折射透镜**：136px 圆形透镜，指针移动时实时跟随；透镜内是 `url(#lg-distort)` 真折射，背景高频彩条会被弯折。
- **实时调参 Playground**：Blur / Saturation / Opacity / Radius / Brightness + 4 个 tint 色板；右侧玻璃预览和 CSS 片段同步更新，可复制或重置。
- **组件台**：Buttons、Input、Toggles（折射/色散开关会实时替换 `:root --lg-refract`）、Tabs（指示器弹簧）、Toast、Modal（焦点陷阱 / Esc / 邮箱校验）、Segmented、Switch。
- **滚动联动 Dock**：5 项固定底部 Dock，滚动时平滑高亮当前 section，hover 有指针水珠与 goo 融合，点击平滑滚动。
- **主题**：右上角切换 light/dark，写入 localStorage `glass-lab-theme`。
- **响应式**：1100 / 980 / 640 / 390 断点；390px 无横向溢出。

## 文件

- `index.html` — 页面结构、SVG defs（`#lg-distort` / `#lg-distort-soft` / `#lg-distort-nodisp` / `#dock-goo`）、图标 sprite。
- `lab.css` — 版面、fixed aurora、玻璃覆盖、Dock、Modal/Toast、响应式。
- `lab.js` — 主题、滚动进度、Dock 高亮、透镜、Tabs/Seg/Switch、Toast/Modal、剪贴板、Playground。

## 复用

把 `index.html` 顶部的 SVG defs 和 `:root{--lg-refract:...}` 两段搬进你的页面，再套 `.glass / .card / .btn--glass` 等类即可。详细参数见根目录 `SKILL.md` 与 `references/design-spec.md`。
