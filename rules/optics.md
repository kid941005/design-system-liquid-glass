# 光学与渐进增强（rules/optics.md）

> 真折射不是每个环境都能跑。本系统做**三级渐进增强**，并对能力边界**诚实**：能画就画，不能画就 frost，绝不拿纯色冒充折射。

## 1. 三种引擎
| 级别 | 引擎 | 运行环境 | 视觉 | 由谁负责 |
|---|---|---|---|---|
| 1（最佳） | **css** | Chromium 支持 `backdrop-filter: url(#filter)` | 真位移折射 + 色散 + 镜面 | `var(--lg-refract)` + `#lg-distort` defs |
| 2（次佳） | **drawn** | 有 WebGL（Safari 等不支持 CSS url 滤镜） | WebGL 采样源纹理，圆角 SDF 边缘位移 + 色散 + rim | `assets/glass-optics.js` |
| 3（兜底） | **frost** | 无 WebGL / 无 backdrop-filter | 磨砂 + 边框 + rim（无位移） | CSS `--lg-frost` + `.lg-glass-backdrop`/`.lg-drawn` |

## 2. 引擎 API（glass-optics.js / .d.ts，已核对）
```js
import { resolveEngine, supportsBackdropFilter, createGlassBackdrop } from "./assets/glass-optics.js";

const engine = resolveEngine({ force: null, preferDrawn: false }); // 'css' | 'drawn' | 'frost'
supportsBackdropFilter(); // boolean

// 拿到 canvas 后创建绘制引擎
const bd = createGlassBackdrop(canvasEl, { radius: 22, dispersion: .6 });
if (bd.mode === "drawn") {
  bd.update(imageVideoOrCanvas);   // 传入高频彩色源
  bd.render();                    // 绘制一帧
  bd.resize(cssW, cssH, dpr);     // 尺寸变化时
  // bd.destroy()
} else {
  // bd.mode === "frost"；bd.reason 说明原因 → 用 CSS frost 兜底
}
```
- `resolveEngine(options?: OpticsOptions) → GlassEngine`：按 `force` / `preferDrawn` / `reducedTransparency` 等决定级别。
- `createGlassBackdrop(target?, options?) → drawn | frost`：
  - **drawn**：`{ mode:'drawn', engine:'drawn', canvas, gl, params, width, height, dpr, hasTexture, program, resize(), update(source), render(extra?), destroy() }`
  - **frost**：`{ mode:'frost', engine:'frost', reason, error? }`
- `OpticsOptions` 字段：`radius, bevel, refraction, dispersion, tint, rim, edgePower, maxDpr, blur, samples, force, preferDrawn, reducedTransparency, canvas, dpr, width, height, pointer`。
- 纯函数助手：`roundRectSDF(px,py,w,h,r)`、`edgeFalloff(sdf,bevel)`、`bezelPull(sdf,bevel,strength?)`、`dispersionSamples(samples?,dispersion?)→Float32Array`、`opticsDefaults`。

## 3. 能力矩阵（诚实版）
| 环境 | backdrop-filter: url() | WebGL | 结果 |
|---|---|---|---|
| Chrome / Edge | ✅ | ✅ | css（真折射） |
| Safari（未实测 url 滤镜） | 忽略 → blur 降级 | ✅ | drawn（WebGL 采样）或 frost |
| Firefox 103+ | blur 可用，url 未实测 | 视版本 | frost / blur |
| 老浏览器 / 无 GPU | ❌ | ❌ | frost（磨砂 + rim） |
- ⚠️ 官方口径：`backdrop-filter: url(#svg-filter)` 的**已在 Chromium 实测**；Safari/Firefox **未实测**，按「忽略 url、保留 blur」处理。不要对外宣称全平台真折射。

## 4. 性能
- `backdrop-filter` 是**重成本**：每块玻璃实时采样背景，**层数越少越好**。
- 列表 / 表格 / 每个 item **不要**各自真折射；用 `data-lg-refraction="off"` 降到 frost+blur，把真折射留给少数大面板（hero、Dock、主卡片）。
- `drawn` 引擎：按需重绘（resize / source 变化 / 交互时），`requestAnimationFrame` 节流，**不要每帧渲染**。
- 移动端减少玻璃层数，避免同时多层 `url()` 滤镜。

## 5. 降级必须诚实
- frost **不是**「没有玻璃」：第 2 层 tint、第 4 层 rim、第 5 层 edge 全部保留，只是第 3 层从「位移」变「模糊」。
- 禁止用纯 `rgba(255,255,255,.9)` 实心块冒充玻璃。
- 若某环境只能 frost，在 README / 页面注明「此环境为磨砂降级，非真折射」。

## 6. 自查
- [ ] `resolveEngine` 能返回 css / drawn / frost，`createGlassBackdrop` 无 WebGL 时返回 frost。
- [ ] 不支持 `backdrop-filter` 时布局不塌，frost + rim 仍在。
- [ ] 大列表用 `data-lg-refraction="off"`，真折射只留给少数面板。
- [ ] 没有把纯色块当玻璃交付。
