# 落地页 Demo（Aura）

用本技能 design-system-liquid-glass 的 `assets/tokens.css` 与 `assets/components.css` 构建的 dark-first 响应式落地页示例。背景是 aurora 光斑 + 网格，玻璃组件叠在彩色背景上，真折射/镜面/色散能直接看出来。

> 交互演示站（可拖动折射透镜、实时调参、滚动联动 Dock）见 [`lab/README.md`](lab/README.md)。

## 打开方式
- 直接双击 index.html；或在本目录起静态服务器：
  ```bash
  python -m http.server 8080
  ```
  然后访问 http://localhost:8080/index.html

## 设计要点
- **Dark-first**：默认 `data-theme="dark"`，右上角月/日图标切换 light/dark，写入 localStorage `aura-theme`。
- **Aurora 背景**：4 个彩色 blob + 网格 + 顶部渐隐；玻璃面板有真实彩色可折射。
- **Hero**：左文案 + 右 Aura Console 玻璃面板；底部 SCROLL 指示线。
- **Dock**：桌面端（>980px）固定底部，滚动向下自动下滑隐藏、向上/回到顶部再出现；<=980px 隐藏，避免遮挡内容。
- **响应式**：1080px 收起 bento/workflow 双栏；980px 收起 nav 链接、hero 单栏、隐藏 Dock；720px 单列 + 移动菜单。

## 可用交互
- 右上角月/日图标：切换亮色 / 暗色主题
- 「工作方式」Tabs：切换三个面板（指示器滑动）
- 定价「按月 / 按年·省20%」：切换价格（SegmentedControl）
- 「需要加急支持」：Switch 开关
- 「免费开始 / 观看演示」：打开模态（含输入框 / Esc 关闭 / 点遮罩关闭）
- 「收到一条通知试试」/ Dock 铃铛：触发 Toast 通知
- 底部 Dock：液态玻璃 + 水滴融合（鼠标移动时指针水珠跟随/吸附，点击切换选中；滚动自动隐藏）

## 文件
- index.html  页面结构（语义化 + 玻璃组件类）
- landing.css 版面、aurora 背景、玻璃参数覆盖、响应式（断点 1080 / 980 / 720）
- landing.js  原生交互（主题/Tabs/计费/开关/模态/Toast/Dock 自动隐藏）
