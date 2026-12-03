import React, { useEffect, useState, useContext } from "react";
import {
  Glass,
  GlassDefs,
  Button,
  Input,
  Textarea,
  Switch,
  SegmentedControl,
  Tabs,
  Dialog,
  ToastProvider,
  useToast,
  Dock,
  Card,
} from "../../../assets/ui.tsx";
import { useSpring, usePress, useHold } from "../../../assets/motion.ts";
import { supportsBackdropFilter, resolveEngine } from "../../../assets/glass-optics.js";

/* ---------------------------------------------------------------- */
/* 章节 + 壁纸定义                                                   */
/* ---------------------------------------------------------------- */
const SECTIONS = [
  { key: "start", emoji: "🚀", label: "Getting started" },
  { key: "glass", emoji: "🧊", label: "Glass" },
  { key: "components", emoji: "🧩", label: "Components" },
  { key: "motion", emoji: "🌊", label: "Motion" },
  { key: "optics", emoji: "🔬", label: "Optics" },
  { key: "a11y", emoji: "♿", label: "Accessibility" },
];

const WALLPAPERS = [
  { key: "aurora", label: "Aurora", bg: "radial-gradient(circle at 30% 30%, #6a7cff, #121a3a)" },
  { key: "sunset", label: "Sunset", bg: "radial-gradient(circle at 30% 30%, #ff9a5a, #7a2a5a)" },
  { key: "ocean", label: "Ocean", bg: "radial-gradient(circle at 30% 30%, #3aa0ff, #0a2a4a)" },
  { key: "stripes", label: "Stripes", bg: "repeating-linear-gradient(135deg,#ff5a78 0 4px,#5a8cff 4px 8px,#3cdcc8 8px 12px,#ffbe50 12px 16px)" },
  { key: "plain", label: "Plain", bg: "linear-gradient(#dfe6f0,#aab6c6)" },
];

const WallpaperCtx = React.createContext("aurora");

/* ---------------------------------------------------------------- */
/* 代码片段（真实 jsx，可复制）                                       */
/* ---------------------------------------------------------------- */
const CODE = {
  hero: [
    '<Glass className="hero-card" variant="regular" refract>',
    '  <span className="hero-card__kicker">LIQUID GLASS 4.0</span>',
    '  <h2 className="hero-card__title">把光折进界面里</h2>',
    '  <p className="hero-card__sub">语义变体、真折射、按压高光与原生 dialog。</p>',
    '  <div className="row gap">',
    '    <Button variant="primary">开始构建</Button>',
    '    <Button variant="glass">查看组件</Button>',
    '  </div>',
    '</Glass>',
  ].join("\n"),
  stat: [
    '<Glass className="stat" variant="clear" refract interactive>',
    '  <span className="stat__label">活跃用户</span>',
    '  <span className="stat__value">128.4K</span>',
    '  <span className="stat__trend">▲ 12.6% vs 上周</span>',
    '</Glass>',
  ].join("\n"),
  settings: [
    '<Card className="settings">',
    '  <div className="setting-row">',
    '    <div className="setting-row__label">',
    '      <strong>Wi-Fi</strong>',
    '      <small>自动连接已知网络</small>',
    '    </div>',
    '    <Switch label="Wi-Fi" defaultChecked />',
    '  </div>',
    '</Card>',
  ].join("\n"),
  form: [
    '<div className="form-demo">',
    '  <Input label="邮箱" placeholder="you@example.com" allowClear />',
    '  <Input label="密码" type="password" hint="至少 8 位" />',
    '  <Textarea label="留言" rows={3} placeholder="说点什么…" />',
    '  <div className="row gap">',
    '    <Button variant="primary">提交</Button>',
    '    <Button variant="ghost">取消</Button>',
    '  </div>',
    '</div>',
  ].join("\n"),
  dialog: [
    'const [open, setOpen] = useState(false);',
    '',
    '<Button variant="primary" onClick={() => setOpen(true)}>删除项目</Button>',
    '',
    '<Dialog',
    '  open={open}',
    '  onClose={() => setOpen(false)}',
    '  title="删除这个项目？"',
    '  description="此操作不可撤销。"',
    '  footer={',
    '    <>',
    '      <Button variant="ghost" onClick={() => setOpen(false)}>取消</Button>',
    '      <Button variant="primary" onClick={() => setOpen(false)}>确认删除</Button>',
    '    </>',
    '  }',
    '/>',
  ].join("\n"),
  tabs: [
    '<Tabs',
    '  tabs={[',
    '    { key: "overview", label: "概览" },',
    '    { key: "tokens", label: "Tokens" },',
    '    { key: "usage", label: "用法" },',
    '  ]}',
    '  defaultValue="overview"',
    '>',
    '  {(active) => <div className="muted">{active} 面板</div>}',
    '</Tabs>',
  ].join("\n"),
  toast: [
    'const { push } = useToast();',
    '',
    '<Button onClick={() => push({ type: "success", title: "已保存", message: "设置已更新" })}>',
    '  成功',
    '</Button>',
  ].join("\n"),
  dock: [
    '<Dock',
    '  items={[',
    '    { key: "start", icon: "🚀", label: "Getting started" },',
    '    { key: "glass", icon: "🧊", label: "Glass" },',
    '  ]}',
    '  current={active}',
    '  onSelect={goto}',
    '/>',
  ].join("\n"),
  spring: [
    'const x = useSpring(target, { stiffness: 170, damping: 20 });',
    '',
    '<div className="spring-track">',
    '  <div className="spring-dot" style={{ left: 10 + x * 0.8 + "%" }} />',
    '</div>',
  ].join("\n"),
  optics: [
    '<Glass className="variant-panel" variant="strong" refract>',
    '  strong + refract',
    '</Glass>',
  ].join("\n"),
  variants: [
    '<div className="variants">',
    '  <Glass className="variant-panel" variant="regular" refract>regular</Glass>',
    '  <Glass className="variant-panel" variant="clear" refract>clear</Glass>',
    '  <Glass className="variant-panel" variant="strong" refract>strong</Glass>',
    '</div>',
  ].join("\n"),
  glass: [
    '<Glass variant="regular" refract interactive>',
    '  <div style={{ padding: 20 }}>Glass 容器</div>',
    '</Glass>',
  ].join("\n"),
};

const INSTALL = [
  'import "../assets/tokens.css";',
  'import "../assets/components.css";',
  'import { Glass, GlassDefs, Button } from "../assets/ui.tsx";',
  '',
  'export function App() {',
  '  return (',
  '    <>',
  '      <GlassDefs />',
  '      <Glass variant="regular" refract>',
  '        <Button>Hello Glass</Button>',
  '      </Glass>',
  '    </>',
  '  );',
  '}',
].join("\n");

/* ---------------------------------------------------------------- */
/* Demo：Preview / Code 切换 + 复制                                  */
/* ---------------------------------------------------------------- */
function Demo({ title, code, children }) {
  const wallpaper = useContext(WallpaperCtx);
  const [view, setView] = useState("preview");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  }

  return (
    <section className="demo">
      <div className="demo__bar">
        <div className="demo__title">{title}</div>
        <SegmentedControl
          size="sm"
          aria-label="预览或代码"
          items={[
            { label: "Preview", value: "preview" },
            { label: "Code", value: "code" },
          ]}
          value={view}
          onValueChange={setView}
        />
      </div>
      {view === "preview" ? (
        <div className="demo__stage">
          {wallpaper === "plain" && (
            <div className="demo__plain">
              plain 背景不可读 / 不适用 —— 玻璃折射在纯色背景上没有可折射的内容，此示例仅为视觉参考。
            </div>
          )}
          <div className="demo__inner">{children}</div>
        </div>
      ) : (
        <div className="demo__code">
          <button type="button" className="demo__copy" onClick={copy}>
            {copied ? "已复制" : "复制"}
          </button>
          <pre><code>{code}</code></pre>
        </div>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Sections                                                         */
/* ---------------------------------------------------------------- */
function SectionStart() {
  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Getting started</span>
        <h1 className="sec-title">Liquid Glass 4.0 文档</h1>
        <p className="sec-desc">
          一套零依赖的液态玻璃设计系统：设计 token、组件 CSS、React 组件、光学引擎与动效物理。
          下面所有示例都真实渲染本仓库的组件，可直接切换 Preview / Code。
        </p>
      </div>

      <Demo title="Hero card · Glass + Button" code={CODE.hero}>
        <Glass className="hero-card" variant="regular" refract>
          <span className="hero-card__kicker">LIQUID GLASS 4.0</span>
          <h2 className="hero-card__title">把光折进界面里</h2>
          <p className="hero-card__sub">
            语义变体、真折射、按压高光与原生 dialog —— 全部以 CSS 变量与 WebGL 分层实现。
          </p>
          <div className="row gap">
            <Button variant="primary">开始构建</Button>
            <Button variant="glass">查看组件</Button>
          </div>
        </Glass>
      </Demo>

      <div className="stack" style={{ gap: 10 }}>
        <h3 className="sec-title" style={{ fontSize: 20 }}>安装与引入</h3>
        <p className="lead">
          引入 tokens 与组件 CSS 后即可使用 CSS 类；React 组件位于 <code>assets/ui.tsx</code>，
          在应用根节点渲染一次 <code>&lt;GlassDefs /&gt;</code> 以启用真折射。
        </p>
        <div className="demo__code">
          <pre><code>{INSTALL}</code></pre>
        </div>
      </div>

      <Demo title="Stat card · Glass 数据卡" code={CODE.stat}>
        <Glass className="stat" variant="clear" refract interactive>
          <span className="stat__label">活跃用户</span>
          <span className="stat__value">128.4K</span>
          <span className="stat__trend">▲ 12.6% vs 上周</span>
        </Glass>
      </Demo>
    </div>
  );
}

function SectionGlass() {
  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Glass</span>
        <h2 className="sec-title">三种语义变体</h2>
        <p className="sec-desc">
          <code>regular</code> 常规、<code>clear</code> 通透、<code>strong</code> 厚重。
          由 <code>Glass</code> 的 <code>variant</code> 属性切换，对应 CSS 类 <code>.glass--regular / --clear / --strong</code>。
          加 <code>refract</code> 启用真折射。
        </p>
      </div>

      <div className="variants">
        <Glass className="variant-panel" variant="regular" refract>regular</Glass>
        <Glass className="variant-panel" variant="clear" refract>clear</Glass>
        <Glass className="variant-panel" variant="strong" refract>strong</Glass>
      </div>

      <Demo title="Glass 基本用法" code={CODE.glass}>
        <Glass variant="regular" refract interactive>
          <div style={{ padding: 20 }}>Glass 容器 · 鼠标移入有高光与抬升</div>
        </Glass>
      </Demo>

      <Demo title="变体对比代码" code={CODE.variants}>
        <div className="variants" style={{ width: "100%" }}>
          <Glass className="variant-panel" variant="regular" refract>regular</Glass>
          <Glass className="variant-panel" variant="clear" refract>clear</Glass>
          <Glass className="variant-panel" variant="strong" refract>strong</Glass>
        </div>
      </Demo>
    </div>
  );
}

function SettingsDemo() {
  const [wifi, setWifi] = useState(true);
  const [bt, setBt] = useState(false);
  const [big, setBig] = useState(true);
  return (
    <Demo title="Settings panel · Card + Switch" code={CODE.settings}>
      <Card className="settings">
        <div className="setting-row">
          <div className="setting-row__label">
            <strong>Wi-Fi</strong>
            <small>自动连接已知网络</small>
          </div>
          <Switch label="Wi-Fi" checked={wifi} onCheckedChange={setWifi} />
        </div>
        <div className="setting-row">
          <div className="setting-row__label">
            <strong>蓝牙</strong>
            <small>连接附近的设备</small>
          </div>
          <Switch label="蓝牙" checked={bt} onCheckedChange={setBt} />
        </div>
        <div className="setting-row">
          <div className="setting-row__label">
            <strong>大号文字</strong>
            <small>提高界面字号</small>
          </div>
          <Switch label="大号文字" checked={big} onCheckedChange={setBig} />
        </div>
      </Card>
    </Demo>
  );
}

function FormDemo() {
  return (
    <Demo title="Form · Input / Textarea / Button" code={CODE.form}>
      <div className="form-demo">
        <Input label="邮箱" placeholder="you@example.com" allowClear />
        <Input label="密码" type="password" hint="至少 8 位" />
        <Textarea label="留言" rows={3} placeholder="说点什么…" />
        <div className="row gap">
          <Button variant="primary">提交</Button>
          <Button variant="ghost">取消</Button>
        </div>
      </div>
    </Demo>
  );
}

function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Demo title="Delete Dialog · 原生 dialog" code={CODE.dialog}>
      <div className="row gap" style={{ flexWrap: "wrap" }}>
        <Button variant="primary" onClick={() => setOpen(true)}>删除项目</Button>
        <span className="muted">点击打开确认弹窗（支持 Esc / 点击遮罩关闭）</span>
      </div>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="删除这个项目？"
        description="此操作不可撤销。项目内的所有数据都会被永久删除。"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>取消</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>确认删除</Button>
          </>
        }
      >
        <p className="muted" style={{ margin: 0 }}>
          你将要删除 <strong>Liquid Glass 4.0</strong>。
        </p>
      </Dialog>
    </Demo>
  );
}

function TabsDemo() {
  return (
    <Demo title="Tabs · 键盘可导航" code={CODE.tabs}>
      <Tabs
        tabs={[
          { key: "overview", label: "概览" },
          { key: "tokens", label: "Tokens" },
          { key: "usage", label: "用法" },
        ]}
        defaultValue="overview"
      >
        {(active) => (
          <div className="muted">
            {active === "overview" && "概览面板：组件与 token 的总览。"}
            {active === "tokens" && "Tokens 面板：颜色、圆角、动效 token。"}
            {active === "usage" && "用法面板：CSS 类与 React 组件的引入方式。"}
          </div>
        )}
      </Tabs>
    </Demo>
  );
}

function ToastDemo() {
  const { push } = useToast();
  return (
    <Demo title="Toast · useToast()" code={CODE.toast}>
      <div className="row gap" style={{ flexWrap: "wrap" }}>
        <Button onClick={() => push({ type: "success", title: "已保存", message: "设置已更新" })}>成功</Button>
        <Button onClick={() => push({ type: "info", title: "提示", message: "这是一条信息" })}>信息</Button>
        <Button onClick={() => push({ type: "warning", title: "注意", message: "配额即将用尽" })}>警告</Button>
        <Button onClick={() => push({ type: "error", title: "失败", message: "网络异常，请重试" })}>错误</Button>
      </div>
    </Demo>
  );
}

function DockDemo() {
  const mock = [
    { icon: "🚀", label: "Home" },
    { icon: "🧊", label: "Glass" },
    { icon: "🧩", label: "Components" },
    { icon: "🔬", label: "Optics" },
  ];
  return (
    <Demo title="Dock · 底部导航（本页已启用）" code={CODE.dock}>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", padding: "8px 0" }}>
        {mock.map((m) => (
          <div
            key={m.label}
            style={{
              width: 48, height: 48, borderRadius: 14, display: "grid", placeItems: "center",
              fontSize: 20, background: "rgba(255,255,255,.14)", border: "1px solid rgba(255,255,255,.3)",
            }}
            title={m.label}
          >
            {m.icon}
          </div>
        ))}
      </div>
      <p className="muted" style={{ margin: 0 }}>真实 Dock 固定在页面底部，点击可切换章节；此处为视觉示意。</p>
    </Demo>
  );
}

function SectionComponents() {
  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Components</span>
        <h2 className="sec-title">常用组件</h2>
        <p className="sec-desc">
          全部来自 <code>assets/ui.tsx</code>：受控 / 非受控双模式，键盘与焦点可用。
        </p>
      </div>
      <SettingsDemo />
      <FormDemo />
      <DialogDemo />
      <TabsDemo />
      <ToastDemo />
      <DockDemo />
    </div>
  );
}

function SectionMotion() {
  const [target, setTarget] = useState(0);
  const x = useSpring(target * 100, { stiffness: 170, damping: 20 });
  const press = usePress();
  const hold = useHold(500);

  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Motion</span>
        <h2 className="sec-title">动效物理</h2>
        <p className="sec-desc">
          <code>assets/motion.ts</code> 提供弹簧物理、按压高光与长按；全部尊重 <code>prefers-reduced-motion</code>。
        </p>
      </div>

      <div className="motion-grid">
        <div className="motion-tile">
          <h4>Spring</h4>
          <small>useSpring(target)</small>
          <div className="spring-track">
            <div className="spring-dot" style={{ left: 10 + x * 0.8 + "%" }} />
          </div>
          <input type="range" min="0" max="100" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
          <small>target = {target}</small>
        </div>

        <div className="motion-tile">
          <h4>Press</h4>
          <small>usePress 指针高光</small>
          <button type="button" className="press-tile" {...press.handlers} style={press.style}>
            按住我
          </button>
          <small>{press.pressed ? "pressed = true" : "pressed = false"}</small>
        </div>

        <div className="motion-tile">
          <h4>Hold</h4>
          <small>useHold(500)</small>
          <button type="button" className="hold-tile" data-held={hold.held} {...hold.handlers}>
            {hold.held ? "已长按" : "长按我"}
          </button>
          <small>{hold.held ? "held = true" : "held = false"}</small>
        </div>
      </div>

      <Demo title="Motion · useSpring 代码" code={CODE.spring}>
        <p className="muted" style={{ margin: 0 }}>上面的 Spring 滑块驱动同一个 useSpring hook；源码见 Code 视图。</p>
      </Demo>
    </div>
  );
}

function SectionOptics() {
  const bf = supportsBackdropFilter();
  const eng = resolveEngine();
  const webgl = (() => {
    try {
      const c = document.createElement("canvas");
      return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
    } catch {
      return false;
    }
  })();

  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Optics</span>
        <h2 className="sec-title">光学引擎</h2>
        <p className="sec-desc">
          <code>assets/glass-optics.js</code> 按环境能力分层降级：CSS 滤镜 → WebGL 绘制 → 纯模糊兜底。
        </p>
      </div>

      <div className="detect">
        <span className={bf ? "badge badge--ok" : "badge badge--no"}>
          supportsBackdropFilter(): {String(bf)}
        </span>
        <span className={webgl ? "badge badge--ok" : "badge badge--no"}>
          WebGL: {webgl ? "可用" : "不可用"}
        </span>
        <span className="badge">resolveEngine() → {eng}</span>
      </div>

      <div className="optics-grid">
        <div className="engine-card">
          <div className="engine-card__tier"><span>css</span> · 原生合成</div>
          <p>直接用 <code>backdrop-filter: var(--lg-refract) saturate(200%) brightness(1.06)</code> + SVG feDisplacementMap，由浏览器合成，最省电。</p>
        </div>
        <div className="engine-card">
          <div className="engine-card__tier"><span>drawn</span> · WebGL</div>
          <p>用 <code>createGlassBackdrop()</code> 采样真实背景纹理做位移与色散，视觉最准，但开销最高。</p>
        </div>
        <div className="engine-card">
          <div className="engine-card__tier"><span>frost</span> · 兜底</div>
          <p>无折射，仅 blur + saturate 的降级方案，任何环境都能用，保证可读性。</p>
        </div>
      </div>

      <a className="lab-link" href="../../examples/optics-lab/index.html" target="_blank" rel="noreferrer">
        打开 Optics Lab →
      </a>

      <Demo title="Optics · 真折射面板（strong）" code={CODE.optics}>
        <Glass className="variant-panel" variant="strong" refract>
          strong + refract
        </Glass>
      </Demo>
    </div>
  );
}

function SectionA11y() {
  const reduced = typeof window !== "undefined" && window.matchMedia
    ? window.matchMedia("(prefers-reduced-transparency: reduce)").matches
    : false;
  return (
    <div className="stack">
      <div className="sec-head">
        <span className="sec-kicker">Accessibility</span>
        <h2 className="sec-title">无障碍与偏好</h2>
        <p className="sec-desc">
          组件与 token 已适配系统级偏好；透明度过高时可自动降级为不透明表面。
        </p>
      </div>

      <div className="a11y-list">
        <div className="a11y-item">
          <code>prefers-reduced-transparency</code>
          <span className="muted">请求降低透明度：玻璃表面切换到高不透明度纯色，折射关闭。当前匹配：{String(reduced)}。</span>
        </div>
        <div className="a11y-item">
          <code>prefers-contrast: more</code>
          <span className="muted">提高对比度：边框与文字对比加强，玻璃背景更实。</span>
        </div>
        <div className="a11y-item">
          <code>forced-colors: active</code>
          <span className="muted">强制颜色模式（Windows 高对比）：改用系统色，移除装饰性渐变与色散。</span>
        </div>
        <div className="a11y-item">
          <code>prefers-reduced-motion</code>
          <span className="muted">减少动态：弹簧动画立即落位，按压高光与升降过渡关闭。</span>
        </div>
      </div>
    </div>
  );
}

const SECTION_VIEW = {
  start: SectionStart,
  glass: SectionGlass,
  components: SectionComponents,
  motion: SectionMotion,
  optics: SectionOptics,
  a11y: SectionA11y,
};

/* ---------------------------------------------------------------- */
/* Shell + App                                                       */
/* ---------------------------------------------------------------- */
function initialTheme() {
  try {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("theme");
    if (t === "light" || t === "dark") return t;
    const s = localStorage.getItem("glass-lab-theme");
    if (s === "light" || s === "dark") return s;
  } catch (e) {}
  return "dark";
}
function initialWallpaper() {
  try {
    const s = localStorage.getItem("docs-glass-wallpaper");
    if (s) return s;
  } catch (e) {}
  return "aurora";
}

function Shell() {
  const [theme, setTheme] = useState(initialTheme);
  const [wallpaper, setWallpaper] = useState(initialWallpaper);
  const [active, setActive] = useState("start");
  const [navOpen, setNavOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.classList.toggle("dark", theme === "dark");
    try { localStorage.setItem("glass-lab-theme", theme); } catch (e) {}
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem("docs-glass-wallpaper", wallpaper); } catch (e) {}
  }, [wallpaper]);

  const goto = (key) => {
    setActive(key);
    setNavOpen(false);
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) {}
  };

  const filtered = SECTIONS.filter((s) => s.label.toLowerCase().indexOf(query.trim().toLowerCase()) !== -1);
  const View = SECTION_VIEW[active] || SectionStart;

  return (
    <WallpaperCtx.Provider value={wallpaper}>
      <GlassDefs />
      <div className="docs-root" data-theme={theme} data-wallpaper={wallpaper} data-nav={navOpen ? "open" : "closed"}>
        <div className="docs-wallpaper" aria-hidden="true" />

        <aside className="docs-sidebar" aria-label="章节导航">
          <Glass className="docs-sidebar__inner" variant="regular" refract>
            <div className="brand">
              <span className="brand__mark" aria-hidden="true" />
              <span className="brand__name">Liquid Glass <span>4.0</span></span>
            </div>

            <nav className="nav">
              {filtered.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className={"nav__item" + (s.key === active ? " nav__item--active" : "")}
                  aria-current={s.key === active ? "page" : undefined}
                  onClick={() => goto(s.key)}
                >
                  <span className="nav__emoji" aria-hidden="true">{s.emoji}</span>
                  {s.label}
                </button>
              ))}
              {filtered.length === 0 && <div className="nav__empty">没有匹配的章节</div>}
            </nav>

            <div className="side-card">
              <strong>版本 4.0</strong>
              <span>主题：{theme === "dark" ? "深色" : "浅色"}</span>
              <span>壁纸：{wallpaper}</span>
              <span>引擎：{resolveEngine()}</span>
            </div>
          </Glass>
        </aside>

        {navOpen && <div className="docs-scrim" onClick={() => setNavOpen(false)} />}

        <main className="docs-main">
          <Glass className="docs-toolbar" variant="regular" refract>
            <button
              type="button"
              className="toolbar__btn toolbar__menu"
              aria-label="打开章节菜单"
              onClick={() => setNavOpen((v) => !v)}
            >
              ☰
            </button>
            <div className="toolbar__search">
              <Input
                placeholder="搜索章节…"
                aria-label="搜索章节"
                allowClear
                value={query}
                onValueChange={setQuery}
              />
            </div>
            <div className="toolbar__spacer" />
            <div className="swatches" role="group" aria-label="背景壁纸">
              {WALLPAPERS.map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className="swatch"
                  title={w.label}
                  aria-label={w.label + " 壁纸"}
                  aria-pressed={wallpaper === w.key}
                  style={{ background: w.bg }}
                  onClick={() => setWallpaper(w.key)}
                />
              ))}
            </div>
            <button
              type="button"
              className="toolbar__btn"
              aria-label="切换主题"
              title="切换主题"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
          </Glass>

          <div className="docs-content">
            <View />
          </div>
        </main>

        <Dock
          items={SECTIONS.map((s) => ({ key: s.key, icon: s.emoji, label: s.label }))}
          current={active}
          onSelect={goto}
        />
      </div>
    </WallpaperCtx.Provider>
  );
}

export default function DocsApp() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
