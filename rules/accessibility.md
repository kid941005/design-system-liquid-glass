# 可访问性（rules/accessibility.md）

> 玻璃再好看，不可用等于零。可访问性是硬门槛，验收逐条过。

## 1. 图标按钮必须有 aria-label
```tsx
// ❌ 只有图标的按钮，屏幕阅读器读不出
<button onClick={close}>×</button>
// ✅
<button aria-label="关闭" onClick={close}>×</button>
```
- 所有 `.field__clear` / `.field__reveal` / `.modal__close` / Dock 项都要可读名称（组件已内建，二开别丢）。

## 2. Dialog 标题与描述
- 用 `<Dialog title description>`；内部渲染原生 `<dialog class="lg-dialog" aria-modal="true">`。
- `title` 自动绑 `aria-labelledby`，`description` 自动绑 `aria-describedby`。
- 自建模态也必须：`role="dialog"`、`aria-modal="true"`、`aria-labelledby`、`aria-describedby`、`::backdrop`。

## 3. 焦点管理
- **打开**：焦点进入 dialog 内首个可聚焦元素（`data-autofocus` / `autofocus`）。
- **陷阱**：Tab / Shift+Tab 在容器内循环，不能跑到背景。
- **关闭**：焦点还原到**触发按钮**（记录 `document.activeElement`）。
- **Esc**：关闭最上层模态。
- **focus-visible**：键盘聚焦必须有 2px 轮廓 + 光环，不能用 `outline:none` 抹掉。
- 页面切换视图（Tabs）时，`tabIndex` 用 roving（当前 tab=0，其余 -1），方向键切换。

## 4. prefers-reduced-transparency（降低透明）
```css
@media (prefers-reduced-transparency: reduce){
  .glass, .card, .field__control{
    backdrop-filter: none;
    background: var(--lg-frost-solid); /* 近实底 */
  }
}
```
- 用户开启「降低透明度」时，把玻璃换成近实底 + 保留 rim，避免文字被背景干扰。

## 5. prefers-contrast（更高对比）
```css
@media (prefers-contrast: more){
  :where(:root){ --lg-edge-width: 2px; --text-primary: #000; --lg-rim: rgba(0,0,0,.55); }
  .glass, .card{ border-width: 2px; }
}
```
- 提高边框宽度与文字对比，glass 底更实。

## 6. forced-colors（强制颜色模式）
```css
@media (forced-colors: active){
  .glass, .card, .btn, .field__control{ border: 1px solid ButtonText; }
  .btn:focus-visible{ outline: 2px solid Highlight; }
}
```
- 高对比模式下 `backdrop-filter` 常被系统禁用，靠边框与系统色保持可见。

## 7. 对比度
- 玻璃上的正文对比度 ≥ **4.5:1**（大字号 ≥3:1）；不够就加 scrim / 暗化渐变，**不要靠调亮玻璃硬撑**。
- 状态色（success/warning/danger）不单独承载信息，配文字或图标。

## 8. 自查
- [ ] 每个图标按钮有 aria-label。
- [ ] Dialog 有 title、aria-labelledby/describedby、焦点入框与还原。
- [ ] Tab 键可走完，focus-visible 可见。
- [ ] `prefers-reduced-transparency` / `prefers-contrast` / `forced-colors` 有分支。
- [ ] 文字对比 ≥4.5:1。
