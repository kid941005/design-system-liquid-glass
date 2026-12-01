import React, { useEffect, useState } from "react";
import {
  Button,
  Card,
  Dock,
  Glass,
  GlassDefs,
  Input,
  Modal,
  SegmentedControl,
  Switch,
  Tabs,
  Textarea,
  ToastProvider,
  useToast
} from "../../../assets/ui.tsx";

function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

function Icon({ name, size = 18 }) {
  const p = {
    width: size, height: size, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round",
    strokeLinejoin: "round", "aria-hidden": true
  };
  switch (name) {
    case "grid":
      return <svg {...p}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></svg>;
    case "folder":
      return <svg {...p}><path d="M3.5 7.5A2.5 2.5 0 0 1 6 5h3l2 2h7A2.5 2.5 0 0 1 20.5 9.5v7A2.5 2.5 0 0 1 18 19H6a2.5 2.5 0 0 1-2.5-2.5z" /></svg>;
    case "chart":
      return <svg {...p}><path d="M4 19V5" /><path d="M4 19h16" /><path d="m7 15 3-4 3 2 4-6" /></svg>;
    case "users":
      return <svg {...p}><circle cx="9" cy="8" r="3" /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" /><path d="M16 5.5a3 3 0 0 1 0 5.8" /><path d="M17 14a4 4 0 0 1 3.5 4" /></svg>;
    case "settings":
      return <svg {...p}><path d="M4 6h10" /><path d="M18 6h2" /><circle cx="16" cy="6" r="2" /><path d="M4 12h2" /><path d="M10 12h10" /><circle cx="8" cy="12" r="2" /><path d="M4 18h8" /><path d="M16 18h4" /><circle cx="14" cy="18" r="2" /></svg>;
    case "search":
      return <svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>;
    case "bell":
      return <svg {...p}><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>;
    case "sun":
      return <svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
    case "moon":
      return <svg {...p}><path d="M20 15.2A8.2 8.2 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z" /></svg>;
    case "plus":
      return <svg {...p}><path d="M12 5v14M5 12h14" /></svg>;
    case "arrow":
      return <svg {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "check":
      return <svg {...p}><path d="m5 12 4 4L19 6" /></svg>;
    case "mail":
      return <svg {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
    case "spark":
      return <svg {...p}><path d="m12 3 1.5 5.5L19 10l-5.5 1.5L12 17l-1.5-5.5L5 10l5.5-1.5z" /></svg>;
    default:
      return <svg {...p}><circle cx="12" cy="12" r="8" /></svg>;
  }
}

const navItems = [
  { key: "overview", label: "概览", icon: "grid" },
  { key: "projects", label: "项目", icon: "folder" },
  { key: "insights", label: "洞察", icon: "chart" },
  { key: "team", label: "团队", icon: "users" },
  { key: "settings", label: "设置", icon: "settings" }
];

const projects = [
  { name: "Orbit Design System", meta: "12 个组件 · 2 小时前更新", progress: 82, tag: "进行中", color: "#409CFF" },
  { name: "Nova Mobile", meta: "8 个页面 · 昨天更新", progress: 64, tag: "评审中", color: "#FF5FA2" },
  { name: "Atlas Analytics", meta: "24 个图表 · 3 天前更新", progress: 38, tag: "规划中", color: "#30D158" }
];

const activity = [
  { name: "Mina", action: "把 Orbit 的按钮升级为玻璃材质", time: "刚刚", color: "#409CFF" },
  { name: "Rui", action: "提交了 Nova Mobile 的首页评审", time: "18 分钟前", color: "#FF5FA2" },
  { name: "Chen", action: "调整了工作区的主色与圆角", time: "1 小时前", color: "#30D158" },
  { name: "Lin", action: "创建了 Atlas Analytics 工作区", time: "昨天", color: "#FF9F0A" }
];

function Avatar({ name, color = "#409CFF", size = 34 }) {
  return <span className="avatar" style={{ "--avatar": color, width: size, height: size }}>{name.slice(0, 1)}</span>;
}

function Shell() {
  const [theme, setTheme] = useState(() => (new URLSearchParams(window.location.search).get("theme") === "light" ? "light" : "dark"));
  const [tab, setTab] = useState("overview");
  const [section, setSection] = useState("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [prefs, setPrefs] = useState({ email: true, motion: false, sync: true, publicWs: false });
  const toast = useToast();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setPref = (key) => (value) => setPrefs((prev) => ({ ...prev, [key]: value }));

  const glare = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", (e.clientX - r.left) + "px");
    e.currentTarget.style.setProperty("--my", (e.clientY - r.top) + "px");
  };

  const go = (key) => {
    setSection(key);
    if (key === "settings") setTab("settings");
    else if (["overview", "projects", "team"].includes(key)) setTab("overview");
    window.setTimeout(() => {
      const target = document.getElementById(key === "settings" ? "workspace" : key);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const sendInvite = () => {
    if (!inviteEmail.includes("@")) {
      toast.push({ type: "warning", title: "邮箱格式不对", message: "请输入有效的邀请邮箱。" });
      return;
    }
    setModalOpen(false);
    setInviteEmail("");
    toast.push({ type: "success", title: "邀请已发送", message: "我们已把工作区邀请发到 " + inviteEmail + "。" });
  };

  const saveSettings = () => {
    toast.push({ type: "success", title: "设置已保存", message: "工作区偏好已同步到这台设备。" });
  };

  return (
    <div className="pilot">
      <div className="pilot-aurora" aria-hidden="true">
        <span className="pilot-blob pilot-blob--a" />
        <span className="pilot-blob pilot-blob--b" />
        <span className="pilot-blob pilot-blob--c" />
        <span className="pilot-grid" />
      </div>

      <GlassDefs />

      <div className="pilot-shell">
        <header className="pilot-top">
          <Glass className="pilot-top__inner" intensity="strong" refract>
            <div className="brand">
              <span className="brand__orb">N</span>
              <span>
                <strong className="brand__name">Nova</strong>
                <small className="brand__tag">Design workspace</small>
              </span>
            </div>
            <div className="pilot-search">
              <Input
                aria-label="搜索工作区"
                placeholder="搜索项目、成员、文件…"
                prefix={<Icon name="search" size={15} />}
                allowClear
              />
            </div>
            <div className="pilot-top__actions">
              <Button variant="glass" size="sm" className="icon-btn" aria-label="通知">
                <Icon name="bell" size={17} />
              </Button>
              <Button variant="glass" size="sm" className="icon-btn" aria-label="切换主题" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
              </Button>
              <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                <Icon name="plus" size={16} /> 邀请
              </Button>
            </div>
          </Glass>
        </header>

        <div className="pilot-body">
          <aside className="pilot-side">
            <Glass className="pilot-side__glass" intensity="regular" refract>
              <div className="workspace">
                <span className="workspace__mark">N</span>
                <span className="workspace__copy">
                  <strong>Nova Studio</strong>
                  <small>Pro workspace</small>
                </span>
                <span className="workspace__badge">PRO</span>
              </div>

              <nav className="sidenav" aria-label="工作区导航">
                {navItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={cx("sidenav__item", section === item.key && "is-active")}
                    aria-current={section === item.key ? "page" : undefined}
                    onClick={() => go(item.key)}
                  >
                    <Icon name={item.icon} size={17} />
                    <span>{item.label}</span>
                    {section === item.key && <span className="sidenav__dot" aria-hidden="true" />}
                  </button>
                ))}
              </nav>

              <div className="side-meter">
                <div className="side-meter__head"><span>本月用量</span><b>74%</b></div>
                <div className="meter"><span style={{ width: "74%" }} /></div>
                <small>还剩 26% 的渲染额度</small>
              </div>

              <div className="profile">
                <Avatar name="Lin" color="#9B5CFF" size={38} />
                <span><strong>Lin Chen</strong><small>Owner</small></span>
                <button type="button" className="profile__more" aria-label="账户菜单">⋯</button>
              </div>
            </Glass>
          </aside>

          <main className="pilot-main">
            <section id="overview" className="pilot-anchor">
              <Glass className="pilot-hero" intensity="strong" refract interactive onPointerMove={glare}>
                <div className="pilot-hero__copy">
                  <span className="eyebrow"><Icon name="spark" size={13} /> NOVA / 2026</span>
                  <h1>把玻璃，装进<br />你的工作流。</h1>
                  <p>一个可点击、可滚动、可继续扩展的 Liquid Glass 工作区。导航、卡片、表单、模态和底部 Dock 全部来自同一套组件。</p>
                  <div className="pilot-hero__actions">
                    <Button variant="primary" onClick={() => toast.push({ type: "success", title: "项目已创建", message: "新项目草稿已经放进了你的工作区。" })}>
                      <Icon name="plus" size={16} /> 创建项目
                    </Button>
                    <Button variant="glass" onClick={() => go("projects")}>查看项目 <Icon name="arrow" size={15} /></Button>
                  </div>
                </div>
                <div className="pilot-hero__visual" aria-hidden="true">
                  <span className="hero-orb hero-orb--a" />
                  <span className="hero-orb hero-orb--b" />
                  <Glass className="hero-chip" intensity="regular" refract>
                    <span className="hero-chip__icon"><Icon name="spark" size={16} /></span>
                    <span><b>Refraction 98%</b><small>Live WebGL fallback ready</small></span>
                  </Glass>
                  <div className="hero-tabbar">
                    <span className="hero-tabbar__item is-active"><Icon name="grid" size={17} />首页</span>
                    <span className="hero-tabbar__item"><Icon name="search" size={17} />搜索</span>
                    <span className="hero-tabbar__item"><Icon name="folder" size={17} />组件</span>
                  </div>
                  <span className="hero-ring hero-ring--a" />
                  <span className="hero-ring hero-ring--b" />
                </div>
              </Glass>
            </section>

            <section id="insights" className="pilot-stats pilot-anchor" aria-label="工作区数据">
              <Glass className="stat" intensity="regular" refract>
                <span className="stat__icon stat__icon--blue"><Icon name="folder" size={18} /></span>
                <span><b>24</b><small>进行中的项目</small></span>
                <span className="stat__trend">+12%</span>
              </Glass>
              <Glass className="stat" intensity="regular" refract>
                <span className="stat__icon stat__icon--pink"><Icon name="users" size={18} /></span>
                <span><b>12</b><small>团队成员</small></span>
                <span className="stat__trend">+3</span>
              </Glass>
              <Glass className="stat" intensity="regular" refract>
                <span className="stat__icon stat__icon--green"><Icon name="check" size={18} /></span>
                <span><b>98%</b><small>玻璃覆盖率</small></span>
                <span className="stat__trend">达标</span>
              </Glass>
            </section>

            <section id="workspace" className="pilot-workspace pilot-anchor">
              <div className="pilot-section-head">
                <div>
                  <span className="eyebrow">WORKSPACE</span>
                  <h2>今天要做的事</h2>
                </div>
              </div>

              <Tabs
                tabs={[{ key: "overview", label: "概览" }, { key: "activity", label: "活动" }, { key: "settings", label: "设置" }]}
                value={tab}
                onChange={setTab}
              >
                {(active) => active === "overview" ? <Overview /> : active === "activity" ? <Activity /> : <Settings theme={theme} setTheme={setTheme} prefs={prefs} setPref={setPref} onSave={saveSettings} onInvite={() => setModalOpen(true)} />}
              </Tabs>
            </section>
          </main>
        </div>

        <Dock
          items={navItems.map((item) => ({ key: item.key, label: item.label, icon: <Icon name={item.icon} size={21} /> }))}
          current={section}
          onSelect={go}
        />

        <Modal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          title="邀请协作者"
          description="邀请一位成员加入 Nova Studio，一起维护这套玻璃工作区。"
          footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>取消</Button><Button variant="primary" onClick={sendInvite}>发送邀请</Button></>}
        >
          <Input label="邮箱地址" type="email" placeholder="name@studio.com" value={inviteEmail} onValueChange={setInviteEmail} prefix={<Icon name="mail" size={16} />} />
          <div className="modal-field">
            <span className="field__label">权限</span>
            <SegmentedControl options={[{ label: "可编辑", value: "editor" }, { label: "只读", value: "viewer" }]} value={role} onChange={setRole} />
          </div>
        </Modal>
      </div>
    </div>
  );
}

function Overview() {
  return (
    <div className="pilot-overview">
      <div className="pilot-list" id="projects">
        <div className="pilot-list__head">
          <h3>进行中的项目</h3>
          <span>3 个项目</span>
        </div>
        {projects.map((project) => (
          <Card key={project.name} className="project-row">
            <span className="project-row__mark" style={{ "--project": project.color }}><Icon name="folder" size={17} /></span>
            <span className="project-row__copy">
              <strong>{project.name}</strong>
              <small>{project.meta}</small>
              <span className="meter meter--sm"><span style={{ width: project.progress + "%" }} /></span>
            </span>
            <span className="tag">{project.tag}</span>
            <span className="project-row__arrow"><Icon name="arrow" size={15} /></span>
          </Card>
        ))}
      </div>

      <div className="pilot-sidecol" id="team">
        <Card className="team-card">
          <div className="pilot-list__head"><h3>团队</h3><span>12 人</span></div>
          <div className="avatar-stack">
            <Avatar name="Mina" color="#409CFF" /><Avatar name="Rui" color="#FF5FA2" /><Avatar name="Chen" color="#30D158" /><Avatar name="Lin" color="#9B5CFF" />
            <span className="avatar avatar--more">+8</span>
          </div>
          <div className="team-card__row">
            <span className="live-dot" /> 4 人在线
            <Button variant="ghost" size="sm">管理团队</Button>
          </div>
        </Card>

        <Card className="status-card">
          <div className="pilot-list__head"><h3>系统状态</h3><span className="status-ok">正常</span></div>
          <div className="status-row"><span>折射滤镜</span><b>Chromium / WebGL</b></div>
          <div className="status-row"><span>降级策略</span><b>blur fallback</b></div>
          <div className="status-row"><span>最近构建</span><b>2 分钟前</b></div>
        </Card>
      </div>
    </div>
  );
}

function Activity() {
  return (
    <Card className="activity">
      <div className="pilot-list__head"><h3>最近活动</h3><span>实时</span></div>
      {activity.map((item) => (
        <div className="activity__row" key={item.name + item.action}>
          <Avatar name={item.name} color={item.color} size={30} />
          <span className="activity__copy"><b>{item.name}</b> {item.action}</span>
          <time>{item.time}</time>
        </div>
      ))}
    </Card>
  );
}

function Settings({ theme, setTheme, prefs, setPref, onSave, onInvite }) {
  return (
    <div className="settings-grid">
      <Card className="settings-card">
        <h3>工作区资料</h3>
        <p className="settings-card__hint">这些信息会出现在邀请邮件和共享链接里。</p>
        <Input label="工作区名称" defaultValue="Nova Studio" />
        <Input label="联系邮箱" type="email" defaultValue="hello@nova.design" />
        <Textarea label="工作区描述" defaultValue="一个以液态玻璃为视觉语言的设计协作空间。" />
        <div className="settings-actions"><Button variant="primary" onClick={onSave}>保存更改</Button><Button variant="ghost" onClick={onInvite}>邀请成员</Button></div>
      </Card>

      <Card className="settings-card">
        <h3>外观与偏好</h3>
        <p className="settings-card__hint">玻璃会读取页面背景，偏好会影响这套工作区的呈现。</p>
        <div className="pref-row">
          <span><b>主题</b><small>切换后立即生效</small></span>
          <SegmentedControl options={[{ label: "深色", value: "dark" }, { label: "浅色", value: "light" }]} value={theme} onChange={setTheme} />
        </div>
        <div className="pref-row"><span><b>邮件通知</b><small>项目更新和邀请提醒</small></span><Switch checked={prefs.email} onChange={setPref("email")} label="邮件通知" /></div>
        <div className="pref-row"><span><b>减少动效</b><small>降低折射流动与过渡</small></span><Switch checked={prefs.motion} onChange={setPref("motion")} label="减少动效" /></div>
        <div className="pref-row"><span><b>自动同步</b><small>跨设备同步工作区设置</small></span><Switch checked={prefs.sync} onChange={setPref("sync")} label="自动同步" /></div>
        <div className="pref-row"><span><b>公开工作区</b><small>允许任何人查看只读页面</small></span><Switch checked={prefs.publicWs} onChange={setPref("publicWs")} label="公开工作区" /></div>
      </Card>
    </div>
  );
}

export default function PilotApp() {
  return (
    <ToastProvider>
      <Shell />
    </ToastProvider>
  );
}
