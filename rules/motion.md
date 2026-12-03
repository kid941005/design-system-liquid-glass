# 动效（rules/motion.md）

> 动效来自 `assets/motion.ts`（零外部依赖）。原则：**交互用弹簧，进出用时长 token；永远尊重 reduced-motion。**

## 1. motion.ts 导出（已核对）
| 导出 | 签名 | 说明 |
|---|---|---|
| `springStep` | `springStep(current, target, velocity, opts?) → {value, velocity, done}` | 纯函数，单步弹簧积分，可测试 |
| `prefersReducedMotion` | `() → boolean` | SSR 安全读取 reduced-motion |
| `usePrefersReducedMotion` | `() → boolean` | 订阅变化 |
| `useSpring` | `useSpring(target, {stiffness,damping,mass,precision,immediate})` | 返回当前值；reduced 或 immediate 时立即落位 |
| `usePress` | `usePress() → {pressed, handlers, style, dataPress, 'data-press'}` | 按压 + 指针高光 |
| `useHold` | `useHold(ms = 150) → {held, handlers}` | 长按（context menu / 次要动作），默认 150ms |

默认弹簧参数：`stiffness 170 / damping 26 / mass 1 / precision .01 / dt 1/60`。

## 2. 弹簧 vs 时长
- **弹簧**（`--ease-spring` / `useSpring` / `springStep`）：按压回弹、开关滑动、Dock 水滴、卡片抬升——跟手反馈。
- **时长 token**（`--dur-fast 90ms` / `--dur-base 160ms` / `--dur-med 240ms` / `--dur-slow 320ms`）：进场/退场、指示器位移、淡入淡出。
- 页面级大位移用时长 token，不要用弹簧。

## 3. press（按压）
```tsx
const press = usePress();
<button {...press.handlers} style={press.style} data-press={press.dataPress || undefined}>…</button>
```
- 按下：`data-press="true"`；components.css 已有 `[data-press="true"]{ transform: scale(var(--lg-press-scale, .97)) }`，用 `--lg-press-scale` 调幅度（默认 .97）。
- 交互玻璃/卡片另有 `translateY(-1px) scale(.97)`。
- `usePress` 在 pointermove 时写 `--lg-x` / `--lg-y` 供指针高光。

## 4. 指针高光（pointer highlight）
- `usePress` 把指针相对坐标写入元素的 `--lg-x` / `--lg-y`。
- `.glass--interactive::after` 用 `radial-gradient(240px 180px at var(--lg-x,50%) var(--lg-y,0%), …)` 跟随指针。
- 只给**少量**交互玻璃加，列表项不加（性能）。

## 5. hold（长按）
- `const { held, handlers } = useHold(150)`：按住 150ms 触发次要动作（拖拽 / 上下文菜单）。
- 必须同时提供键盘/点击替代路径，长按不能是唯一入口。

## 6. prefers-reduced-motion（硬性）
```css
@media (prefers-reduced-motion: reduce){
  *, *::before, *::after{ animation-duration: .001ms !important; transition-duration: .001ms !important; }
  html{ scroll-behavior: auto; }
}
```
- JS 侧：`useSpring` 检测到 reduced-motion 时 **immediate 落位**（不启动 rAF）；components.css 已有 `[data-press="true"]{ transform:none !important }` 的 reduced-motion 分支。
- 平滑滚动改 `auto`；关闭视差、滚动进度动画、循环动效。
- 保留必要的**状态可感知**（聚焦环、开关结果），只是不做过渡动画。

## 7. 自查
- [ ] 交互反馈用弹簧，进出用 `--dur-*`。
- [ ] 按压有 `data-press` + `--lg-x/--lg-y` 指针高光（`--lg-press-scale` 调幅度）。
- [ ] 长按有 150ms `useHold` 且有点击替代。
- [ ] `prefers-reduced-motion` 下无位移/动画，滚动为 auto。
