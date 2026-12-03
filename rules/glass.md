# Glass 表面规则（rules/glass.md）

> 玻璃是「介质」，不是「贴纸」。一块物理成立的玻璃 = **有内容可折射的背景 + 六层配方 + 连续大圆角**。缺任何一层都会变成假玻璃：灰雾、塑料片或死白。

## 1. 背板契约（backdrop contract）——用 CSS 类，不用属性

本 skill 用 **CSS 类**声明玻璃表面：

- 基础：`.glass`（等同 `regular`）
- 变体：`.glass--regular`（常规）· `.glass--clear`（更透、几乎透明，适合大面积内容层）· `.glass--strong`（更厚更浊，适合需要高对比的浮层）
- React：`<Glass variant="regular|clear|strong">`（旧 `intensity="regular|strong"` 仍兼容）
- 组件自带玻璃：`.btn--glass` / `.field__control` / `.switch` / `.seg` / `.tabs__list` / `.dock` / `.nav` / `.mobilemenu` / `.lg-dialog`，**不需要**再叠 `.glass`。
- ⚠️ **禁止写 `data-lg-backdrop` 或 `data-lg-glass`**：本契约没有这两个属性，写了不生效。背板契约就是 `.glass` + `.glass--*` 类。

## 2. 六层配方（缺一层就是假玻璃）

| # | 层 | 作用 | 关键 token / 参数 |
|---|----|------|------------------|
| 1 | 背景内容 | 玻璃要有东西可折射 | 彩色渐变 / 照片 / 光斑（见第 3 节） |
| 2 | 半透明底色 tint | 让背后颜色透出 | `--lg-tint` / `--lg-tint-strong`；135° 白 `.34→.12→.06→.20` |
| 3 | 折射 / 模糊 | 位移背景，不是磨砂 | `--lg-frost`（默认 blur）+ 注入 defs 后 `var(--lg-refract)`；`--lg-sat-base` / `--lg-bright-base` |
| 4 | 镜面高光 | 玻璃反光感 | `--lg-rim`：radial 白 `.62` + 135° 白渐变，`::before` screen |
| 5 | 边缘光 rim | 厚度与轮廓 | `--lg-edge-width`：`inset 0 1px 1px` 白 `.96` + inset ring |
| 6 | 色散 + 颗粒 | 真实折射细节 | `--lg-dispersion`：inset ±px 冷暖分色 + 5% 噪点 |

全部已封装在 `assets/components.css` 的 `.glass / .card / .btn--glass / .field__control / .lg-dialog / .toast / .seg / .tabs__list / .dock / .nav` 中；小控件自动用 `--lg-refract-soft`。

## 3. 背景必须有内容（硬性）

- **纯白 / 纯灰底上任何玻璃都会发灰、发脏。** 页面必须铺彩色渐变、照片或 ≥2 个彩色光斑。
- 某个 section 若落在纯色区，先补多层 aurora / 网格，**不能靠调玻璃参数硬撑**。
- 背景可直接粘贴：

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

## 4. border-radius（连续大圆角）

- 大玻璃（卡片 / 面板 / 模态）圆角 **18–28px**；小控件 10–14px；胶囊 999px。
- 圆角必须**连续**且 `overflow:hidden`；内部子元素不能溢出破坏 rim / edge。
- 不要用直角或 <8px 的小圆角做大面板——边缘光会断、折射采样会出错。

## 5. `data-lg-refraction="off"`（性能 / 降级开关）

- 在玻璃元素或其**任意祖先**上加 `data-lg-refraction="off"`，该子树退回 `blur`，但**保留** frost / tint / rim（是降级，不是关掉玻璃）。
- 适用：低端设备、大面积滚动列表、密集表格、动画卡顿时。
- 用在 `.glass / .card / .btn--glass / .field__control / .lg-dialog` 等玻璃表面上的效果一致。

## 6. 不要把 controls 再包 Glass（最高频错误）

- Button / Input / Switch / Segmented / Tabs / Dock **本身就是玻璃**（各自带 `.btn--glass` / `.field__control` …）。
- 再套一层 `.glass` 会让白度叠加 → 死白、文字对比丢失、边框糊成一团。
- ✅ 正确：一个玻璃面板里**直接放**控件；控件用组件类，不要再 `.glass`。

## 7. CORS（照片 / 视频背景）

- CSS `backdrop-filter`（含 `url()` 滤镜）采样的是合成层，跨域图片一般可用。
- 但 **WebGL / drawn 光学引擎**（`createGlassBackdrop`）要读像素：跨域图片会**污染 canvas**，只能降级 `frost`。
- 跨域背景图要么同源、要么带 `Access-Control-Allow-Origin`，并设 `img.crossOrigin="anonymous"`；否则按 frost 处理，**不要假装有折射**。

## 8. 自查

- [ ] 背景有 ≥2 个彩色光斑或照片。
- [ ] 每块玻璃同时具备 1px 亮边 + 顶部内高光 + 折射（或 blur ≥24px 降级）。
- [ ] 圆角连续、无子元素溢出。
- [ ] 没有把 controls 包进第二层 `.glass`。
- [ ] 需要性能时用 `data-lg-refraction="off"`，而不是删掉玻璃。
