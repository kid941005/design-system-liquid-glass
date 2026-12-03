# 样式与 Token（rules/styling.md）

> 颜色 / 圆角 / 尺寸 / 光影一律走**语义 token**（tokens.css），禁止硬编码魔法值。主题切换、无障碍降级、tint 都靠这一层。

## 1. 语义 token（tokens.css 实有，分组）

### A. 内容 / 动作 / 状态语义
| token | 用途 |
|---|---|
| `--text-primary` | 主文字 / 图标前景 |
| `--text-secondary` | 次文字 / 说明 |
| `--accent` / `--accent-press` | 主强调 / 强调按下（主按钮、激活态、focus 环） |
| `--danger` | 危险动作（删除 / 错误 / 不可逆） |
| `--success` / `--warning` / `--info` | 状态色 |
| `--glass-bg` / `--glass-bg-strong` | 玻璃填充 / 强玻璃填充 |
| `--glass-border` / `--glass-hi` / `--glass-inner` / `--glass-shadow` | 玻璃描边 / 高光 / 内阴影 / 投影 |

> 删除按钮用 `--danger`，主按钮用 `--accent`+`--accent-press`，**不要写死 `#f00` / `#0A84FF`**。
> （task-1 计划中的 `--lg-fill/--lg-on/--lg-destructive/--lg-foreground` 别名当前 tokens.css 未落地；以 `--accent/--danger/--text-primary` 为准，若后续补别名可平滑替换。）

### B. 玻璃表面 / 光学语义（4.0 新层，组件内部用）
| token | 用途 |
|---|---|
| `--lg-surface` / `--lg-surface-strong` / `--lg-surface-clear` | 玻璃底（regular / strong / clear） |
| `--lg-tint` / `--lg-tint-strong` | 半透明底色（第 2 层） |
| `--lg-rim` / `--lg-rim-soft` | 镜面高光 / 柔和高光（第 4 层） |
| `--lg-edge-width` / `--lg-bezel-width` | 边缘光宽 / 斜面宽（第 5 层） |
| `--lg-frost` / `--lg-frost-strong` / `--lg-frost-solid` | 磨砂 / 强磨砂 / 无 backdrop 的实底兜底 |
| `--lg-blur-base` / `--lg-blur-soft` | 大面板 / 小控件模糊半径 |
| `--lg-sat-base` / `--lg-bright-base` | saturate / brightness |
| `--lg-radius` | 玻璃统一圆角 |
| `--lg-dispersion` / `--lg-refract-index` | 色散强度 / 折射指数 |
| `--lg-pointer-x` / `--lg-pointer-y`（及 `--lg-x` / `--lg-y`） | 指针高光坐标 |

**旧变量全部保留**（`--bg-base` / `--glass-bg` / `--accent` / `--dur-*` / `--ease-*` …），新代码优先用语义层。

## 2. `:where()` 低 specificity 主题层

主题变量放在 `:where(:root)` 里——`where()` 的 specificity 恒为 **0**，任何普通选择器都能覆盖，**主题切换不需要 `!important`**：

```css
/* 亮色：默认 */
:where(:root, [data-theme="light"]){ --lg-surface: …; --lg-tint: …; --text-primary: …; }
/* 暗色：显式属性 / .on-dark 覆盖，特异度高于 :where，自动生效 */
[data-theme="dark"], .on-dark{ --lg-surface: …; --lg-tint: …; --text-primary: …; }
```

- 禁止用 `!important` 覆盖玻璃背景/边框——先改 token。
- 组件内部用 `:where()` 降低自身特异度，让业务样式能覆盖。

## 3. 暗色跟随系统（三层回退）

```css
:where(:root, [data-theme="light"]){ …亮色 token… }
@media (prefers-color-scheme: dark){ :root:not([data-theme="light"]){ …暗色 token… } }
[data-theme="dark"], .on-dark{ …暗色 token… }
```
- `<body class="on-dark">` 或 `<html data-theme="dark">` 都能触发。
- dark 下玻璃、文字、表单、hover/focus 全部自动适配；**不要只改 body 背景**。

## 4. size：28 / 32 / 40

控件高度统一三档（Input / Switch / Segmented / Tabs）：
- `sm` = **28px**（密集工具栏） · `md` = **32px**（默认） · `lg` = **40px**（触控 / 主操作）
- Button 营销场景可到 32 / 40 / 48（`btn--sm/md/lg`），表单控件以 28/32/40 为准。
- 移动端视觉 28/32 时，用 padding 把可点区撑到 ≥44px。

## 5. tint（着色）

- `<Glass tint="rgba(10,132,255,.12)">` 或 CSS `--lg-tint` / `el.style.setProperty('--lg-tint', …)`。
- tint 是**叠加在底色上的语义色**，不是不透明填充；透明度控制 `.06–.20`，否则变实心。
- 语义色优先用 `--accent` / `--success` / `--warning` / `--danger` 派生，不新造色板。

## 6. 自查
- [ ] 无硬编码 `#hex` / `rgba` 出现在业务样式（token 内除外）。
- [ ] 主题用 `:where(:root)` + `[data-theme]` + `prefers-color-scheme` 三层。
- [ ] 控件 size 用 28/32/40 三档。
- [ ] 删除/危险用 `--danger`，主强调用 `--accent`。
