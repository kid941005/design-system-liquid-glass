# 组合与组件 API（rules/composition.md）

> 本文件用大量 ❌ Incorrect / ✅ Correct 对照，讲清「怎么把组件拼起来才不塌」。所有组件来自 `assets/ui.tsx`；样式来自 `assets/components.css`。核心原则：**组件自带玻璃与状态，数据驱动、受控优先，别重复造视觉。**

## 0. 通用：受控 vs 非受控
```tsx
// ❌ 受控组件又传 defaultValue，状态来源不清
<Input value={name} defaultValue="x" onValueChange={setName} />

// ✅ 受控：value + onValueChange；非受控：只传 defaultValue
<Input value={name} onValueChange={setName} />
<Input defaultValue="x" onValueChange={(v)=>console.log(v)} />
```

## 1. Glass 容器
```tsx
// ❌ 玻璃里再套玻璃 → 白度叠加、死白
<Glass><Glass className="p-4"><Button>保存</Button></Glass></Glass>
// ✅ 一层玻璃，控件直接用组件类（不再叠 .glass）
<Glass variant="regular" className="p-4">
  <Button variant="primary">保存</Button>
</Glass>

// ❌ 用裸 div + 手写 blur 冒充玻璃
<div style={{background:'rgba(255,255,255,.1)', backdropFilter:'blur(8px)'}}>…</div>
// ✅ 用 Glass（六层配方已内置）
<Glass variant="clear" interactive>…</Glass>
```

## 2. Button
```tsx
// ❌ 又写一层玻璃 + 自定义背景，覆盖了按钮自己的玻璃
<Glass><Button style={{background:'#0a84ff'}}>提交</Button></Glass>
// ✅ 用 variant 表达语义；主操作 primary，次操作 glass，纯文字 ghost
<Button variant="primary">提交</Button>
<Button variant="glass">取消</Button>
<Button variant="ghost" aria-label="更多">⋯</Button>

// ❌ loading 时仍可点、无 busy 语义
<Button onClick={save}>保存</Button>
// ✅ loading 自动 disabled + aria-busy
<Button loading={saving} onClick={save}>保存</Button>
```

## 3. Input / Textarea
```tsx
// ❌ 用原生 input 自己写边框，和玻璃面板不协调
<input className="border" />
// ✅ 用 Input，尺寸 sm/md/lg，错误用 error 而非手改红边
<Input label="邮箱" size="md" error={err} hint="我们不会外泄" allowClear
       value={email} onValueChange={setEmail} />
<Input label="密码" type="password" size="md" value={pwd} onValueChange={setPwd} />

// ❌ 报错只改颜色，不给 aria
<Input error="必填" />
// ✅ error 自动 aria-invalid + aria-describedby
<Input error="必填" />
```

## 4. Switch
```tsx
// ❌ 用 onChange 又用 checked 却不更新，开关点不动
<Switch checked={on} />
// ✅ 受控：checked + onCheckedChange；非受控：defaultChecked
<Switch checked={on} onCheckedChange={setOn} label="启用通知" />
<Switch defaultChecked label="启用通知" />

// ❌ 无 label，屏幕阅读器不知道是什么
<Switch checked={on} onCheckedChange={setOn} />
// ✅ 必带 label（或 aria-label）
<Switch checked={on} onCheckedChange={setOn} label="启用通知" />
```

## 5. SegmentedControl
```tsx
// ❌ 硬编码三个 button，指示器不会动
<div><button>浅色</button><button>深色</button></div>
// ✅ items 数据驱动 + value/onValueChange（旧 options/onChange 兼容）
<SegmentedControl
  aria-label="主题"
  items={[{label:'浅色',value:'light'},{label:'深色',value:'dark'},{label:'跟随系统',value:'system'}]}
  value={theme} onValueChange={setTheme} size="md" />
```

## 6. Tabs
```tsx
// ❌ tab 面板一次性全渲染，切换只改视觉
<Tabs tabs={[{key:'a',label:'概览'}]}>{(k)=><div/>}</Tabs>
// ✅ children 是 render(active)，只渲染当前面板；onValueChange 与 value 对齐
<Tabs
  tabs={[{key:'overview',label:'概览'},{key:'activity',label:'动态'}]}
  value={tab} onValueChange={setTab}>
  {(active) => active === 'overview' ? <Overview/> : <Activity/>}
</Tabs>

// ❌ tab 内容里塞 <a href> 做「分页」，语义错乱
// ✅ 用 Tabs 切视图；真正的跳转链接用 <a href>（link）
```

## 7. Modal 与 Dialog
```tsx
// ❌ 用 div + 手动遮罩做模态：没有焦点陷阱、Esc 不工作、无 aria-modal
<div className="overlay"><div className="modal">…</div></div>
// ✅ 用 Dialog（原生 <dialog class="lg-dialog"> + showModal + ::backdrop）
<Dialog open={open} onClose={()=>setOpen(false)}
        title="删除项目" description="此操作不可撤销。"
        footer={<><Button variant="glass" onClick={()=>setOpen(false)}>取消</Button>
                  <Button variant="primary" onClick={del}>删除</Button></>}>
  确定要删除该项目吗？
</Dialog>

// ❌ 关闭按钮无 aria-label
<button onClick={close}>×</button>
// ✅ 图标按钮必须有 aria-label；标题用 title 绑 aria-labelledby
<button aria-label="关闭" onClick={close}>×</button>
```

## 8. Dock
```tsx
// ❌ 5 个按钮手写，active 状态自己算
<nav><button>首页</button><button>设置</button>…</nav>
// ✅ items 数据驱动 + current + onSelect
<Dock
  current={section}
  onSelect={(k)=>{ setSection(k); document.getElementById(k)?.scrollIntoView({behavior:'smooth'}); }}
  items={[
    {key:'home', icon:<HomeIcon/>, label:'首页'},
    {key:'work', icon:<GridIcon/>, label:'工作区'},
    {key:'settings', icon:<GearIcon/>, label:'设置'},
  ]} />

// ❌ Dock 里再包 Glass；Dock 自己就是玻璃
<Glass><Dock .../></Glass>
// ✅ 直接放 Dock；它会渲染 dock--refract 玻璃
<Dock .../>
```

## 9. Card
```tsx
// ❌ 可点击的卡片用 div + onClick，键盘不可达
<div className="card" onClick={open}>…</div>
// ✅ interactive 卡片自动 role=button + tabIndex + 焦点环
<Card interactive onClick={open}>…</Card>

// ❌ 卡片里再叠一层 .glass 做「内嵌面板」
<Card><div className="glass">…</div></Card>
// ✅ 用 .card 内部的普通分区 / 分隔线，不再叠玻璃
<Card><header>标题</header><section>内容</section></Card>
```

## 10. 数据驱动 + render/link
- 列表、菜单、Dock、Segmented、Tabs 一律用 **items 数组**驱动，不要在 JSX 里手抄 N 份。
- 需要 URL 跳转用真 `<a href>`（可 `target="_blank"` + `rel="noopener"`）；需要状态切换用组件回调。**不要**用 `<a href="#">` 冒充按钮。
- 渲染插槽：Tabs 用 `render(active)`；Dock 用 `icon` ReactNode；Toast 用命令式 `useToast().push()`。

```tsx
// ❌ 假链接当按钮
<a href="#" onClick={save}>保存</a>
// ✅ 用 Button
<Button variant="primary" onClick={save}>保存</Button>
```
