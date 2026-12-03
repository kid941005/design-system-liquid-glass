# 组件说明（components.md）

> 全部组件在 `assets/ui.tsx`（React + 原生 CSS 变量，无外部依赖）。样式来自 `assets/components.css`，token 来自 `assets/tokens.css`。玻璃统一走 `Glass` 组件，不要手写 `<div class="glass">`。

## Glass

玻璃容器，所有玻璃面板的基座。

```tsx
<Glass intensity="regular" refract interactive className="hero">
  …
</Glass>
```

| prop | 类型 | 默认 | 说明 |
|---|---|---|---|
| `intensity` | `'regular' \| 'strong'` | `'regular'` | 输出 `class="glass"` 或 `class="glass glass--strong"` |
| `refract` | `boolean` | `false` | 启用折射（`--lg-refract` + `#lg-distort`） |
| `interactive` | `boolean` | `false` | 指针高光 `--lg-x/--lg-y` |
| `as` | 元素/tag | `'div'` | 语义标签（section/article/nav） |
| `className` / `style` | — | — | 透传 |

- ✅ 玻璃面板、Hero、Dock、卡片外层用 `<Glass>`。
- ❌ 不要再用 `<Glass>` 包 `.btn` / `.field__control` / 任何已自带玻璃的控件——会叠两层模糊，脏且慢。
- ❌ 不要写 `data-lg-backdrop` / `data-lg-glass`（不存在）。

## GlassDefs

SVG 滤镜定义（`#lg-distort` / `#lg-distort-soft`），页面里放**一次**即可，配合 `refract`。

```tsx
<GlassDefs />  // 挂在 App 根一次
```

## Button

```tsx
<Button variant="primary" size="md" loading={false} onClick={save}>保存</Button>
<Button variant="ghost" aria-label="关闭">×</Button>
```

| prop | 类型 | 默认 |
|---|---|---|
| `variant` | `'primary' \| 'glass' \| 'ghost'` | `'glass'` |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` |
| `loading` | `boolean` | `false`（显示 spinner，禁用点击） |

- 主操作用 `primary`（实心底 + `--lg-on` 前景），次要用 `glass`，弱操作用 `ghost`。
- 纯图标按钮必须 `aria-label`。

## Input / Textarea

```tsx
<Input label="邮箱" hint="我们不会外传" error={err} prefix="@" suffix="@qq.com"
       allowClear onValueChange={setV} defaultValue="" />
<Textarea label="备注" rows={4} />
```

支持**受控**（`value` + `onValueChange`）与**非受控**（`defaultValue`）；`error` 存在时变红并 `aria-invalid`。

## Card

```tsx
<Card interactive onClick={open}>…</Card>
```
`interactive` 时 hover 抬升 + 指针高光；容器的玻璃由 `.card` 自身提供，**不要再套 Glass**。

## Switch

```tsx
<Switch label="深色模式" checked={dark} onChange={setDark} />
<Switch label="通知" defaultChecked />
```
`role="switch"` + `aria-checked`；受控/非受控都可。

## SegmentedControl（受控）

```tsx
<SegmentedControl
  value={tab}
  onChange={setTab}
  items={[{value:'day',label:'日'},{value:'week',label:'周'},{value:'month',label:'月'}]}
/>
```
- `items` 传 `{value,label,icon?}`；`value`/`onChange` 受控。
- 也兼容老签名 `options`。键盘方向键切换，`aria-pressed`/`role="tab"` 由组件维护。

## Modal / Dialog

```tsx
<Modal open={open} onClose={close} title="删除项目" description="此操作不可撤销" footer={
  <><Button variant="ghost" onClick={close}>取消</Button>
    <Button variant="primary" onClick={del}>删除</Button></>
}>
  确认删除「草稿」？
</Modal>
```

- 内部渲染原生 `<dialog class="lg-dialog" aria-modal="true">` + `::backdrop`。
- `title` → `aria-labelledby`，`description` → `aria-describedby`。
- 焦点入框、Esc 关闭、关闭后焦点还原、portal 挂载。
- 删除类操作必须给出明确的破坏性主按钮（用 `--lg-destructive`）与取消。

## Toast / useToast

```tsx
<ToastProvider>
  <App />
</ToastProvider>
// 任意子组件：
const toast = useToast();
toast.push({ title: "已保存", tone: "success" });
```
`role="status"` `aria-live="polite"`；`tone`: `success | error | default`。

## Tabs

```tsx
<Tabs value={v} onChange={setV} tabs={[{key:'a',label:'概览'},{key:'b',label:'设置'}]}>
  {(key) => key === 'a' ? <Overview/> : <SettingsPanel/>}
</Tabs>
```
- 受控/非受控（`value`/`defaultValue` + `onChange`）；`children` 是 `(key) => ReactNode` 的 render prop。
- `role="tablist"` + roving tabIndex + 方向键。

## Dock

```tsx
<Dock items={[{key:'home',icon:<Home/>,label:'首页'},{key:'me',icon:<User/>,label:'我的'}]}
      current={key} onSelect={setKey} />
```
- 底部/侧边玻璃导航；`items` 每项 `{key,icon,label}`；`current`/`onSelect`。
- 内部含 `#dock-goo` 水滴/吸附动效（`dock__goo`/`dock__droplet`）。
- 移动端自动显示，桌面端可按需显示。

## 通用规则
1. 玻璃一律 `<Glass>`，控件自带玻璃的不要重复包。
2. 状态组件（Switch/Segmented/Tabs/Dialog）优先受控，方便与业务状态同步。
3. 每个交互组件都要能 keyboard 操作、有可读名称。
4. 删除/危险动作用 `--lg-destructive` + 二次确认 Dialog。
