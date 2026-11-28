/* Glass Lab — zero-dependency interactions for the Liquid Glass 3.0 demo */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  const store = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode */ } }
  };

  /* ---------------- theme ---------------- */
  const root = document.documentElement;
  const themeBtn = $('#themeBtn');
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  const queryTheme = new URLSearchParams(location.search).get('theme');
  const savedTheme = queryTheme === 'light' || queryTheme === 'dark' ? queryTheme : store.get('glass-lab-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') root.dataset.theme = savedTheme;

  function syncTheme() {
    const light = root.dataset.theme === 'light';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(light));
      themeBtn.setAttribute('aria-label', light ? '切换到深色主题' : '切换到浅色主题');
    }
    if (metaTheme) metaTheme.setAttribute('content', light ? '#eef2f8' : '#05070d');
  }
  syncTheme();

  themeBtn?.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    store.set('glass-lab-theme', next);
    syncTheme();
    toast({
      type: 'info',
      title: next === 'light' ? '浅色玻璃' : '深色玻璃',
      message: next === 'light' ? '底色降到 34% 白，边框与高光同步' : '暗色层使用独立 specular 与描边',
      duration: 2600
    });
  });

  /* ---------------- reveal on scroll ---------------- */
  const reveals = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------------- progress + dock spy ---------------- */
  const progressBar = $('#progressBar');
  const dock = $('#dock');
  const dockItems = dock ? $$('.dock__item', dock) : [];
  const dockActive = dock ? $('.dock__active', dock) : null;
  const dockDroplet = dock ? $('.dock__droplet', dock) : null;
  const spySections = ['#top', '#components', '#playground', '#motion', '#about'].map((selector) => {
    const el = selector === '#top' ? document.body : document.querySelector(selector);
    return { selector, el };
  });
  let currentDock = -1;

  function setDock(index) {
    if (!dock || !dockItems[index]) return;
    currentDock = index;
    dockItems.forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    });
    const activeW = dockActive ? dockActive.offsetWidth || 34 : 34;
    const dropW = dockDroplet ? dockDroplet.offsetWidth || 40 : 40;
    const item = dockItems[index];
    const center = item.offsetLeft + item.offsetWidth / 2;
    dock.style.setProperty('--dock-active-x', (center - activeW / 2) + 'px');
    dock.style.setProperty('--dock-x', (center - dropW / 2) + 'px');
  }

  function updateProgress() {
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? clamp(window.scrollY / max, 0, 1) * 100 : 0) + '%';
  }

  function spyDock() {
    if (!dockItems.length) return;
    const probe = window.scrollY + 170;
    let index = 0;
    spySections.forEach((section, i) => {
      if (!section.el) return;
      const top = section.el.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) index = i;
    });
    if (index !== currentDock) setDock(index);
  }

  let scrollQueued = false;
  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      updateProgress();
      spyDock();
      scrollQueued = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    updateProgress();
    if (currentDock >= 0) setDock(currentDock);
    positionTabs(true);
  });

  dockItems.forEach((item, index) => {
    item.addEventListener('click', () => {
      const target = item.dataset.target;
      setDock(index);
      if (target === '#top') {
        window.scrollTo({ top: 0, behavior: scrollBehavior });
      } else {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: scrollBehavior, block: 'start' });
      }
    });
  });

  if (dock) {
    dock.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch' || !dockItems.length) return;
      dock.classList.add('is-hovering');
      let best = 0;
      let bestDistance = Infinity;
      dockItems.forEach((item, i) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(event.clientX - (rect.left + rect.width / 2));
        if (distance < bestDistance) { bestDistance = distance; best = i; }
      });
      const item = dockItems[best];
      const dropW = dockDroplet ? dockDroplet.offsetWidth || 40 : 40;
      dock.style.setProperty('--dock-x', (item.offsetLeft + item.offsetWidth / 2 - dropW / 2) + 'px');
    });
    dock.addEventListener('pointerleave', () => dock.classList.remove('is-hovering'));
  }

  /* ---------------- hero lens ---------------- */
  const stage = $('#stage');
  const lens = $('#lens');
  if (stage && lens) {
    const centerLens = () => {
      lens.style.left = '50%';
      lens.style.top = '50%';
    };
    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      const rect = stage.getBoundingClientRect();
      const half = lens.offsetWidth / 2;
      const x = clamp(event.clientX - rect.left, half + 6, rect.width - half - 6);
      const y = clamp(event.clientY - rect.top, half + 6, rect.height - half - 6);
      lens.style.left = x + 'px';
      lens.style.top = y + 'px';
    });
    stage.addEventListener('pointerleave', centerLens);
    centerLens();
  }

  /* ---------------- tabs ---------------- */
  function initTabs(container) {
    const tabs = $$('.tabs__tab', container);
    const indicator = $('.tabs__indicator', container);
    const panels = $$('.tab-body', container);
    if (!tabs.length) return;

    function position() {
      const active = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      if (!indicator || active < 0) return;
      const tab = tabs[active];
      indicator.style.width = tab.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
    }

    function select(index, focus = false) {
      tabs.forEach((tab, i) => {
        const on = i === index;
        tab.setAttribute('aria-selected', String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      panels.forEach((panel, i) => { panel.hidden = i !== index; });
      requestAnimationFrame(position);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        select((index + delta + tabs.length) % tabs.length, true);
      });
    });

    select(0);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(() => position());
      ro.observe(container);
    }
    window.addEventListener('load', () => {
      const active = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
      if (active >= 0) select(active);
    });
  }

  const labTabs = $('#labTabs');
  if (labTabs) initTabs(labTabs);
  function positionTabs(force) {
    if (!labTabs || !force) return;
    const tabs = $$('.tabs__tab', labTabs);
    const indicator = $('.tabs__indicator', labTabs);
    const active = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
    if (indicator && active >= 0) {
      indicator.style.width = tabs[active].offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + tabs[active].offsetLeft + 'px)';
    }
  }

  /* ---------------- segmented controls ---------------- */
  function initSeg(container) {
    const items = $$('.seg__item', container);
    if (!items.length) return;
    const initial = parseInt(container.style.getPropertyValue('--i') || '0', 10) || 0;
    const select = (index) => {
      container.style.setProperty('--i', String(index));
      items.forEach((item, i) => item.setAttribute('aria-selected', String(i === index)));
    };
    items.forEach((item, index) => {
      item.addEventListener('click', () => select(index));
      item.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        event.preventDefault();
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const next = (index + delta + items.length) % items.length;
        select(next);
        items[next].focus();
      });
    });
    select(clamp(initial, 0, items.length - 1));
  }
  $$('.seg').forEach(initSeg);

  /* ---------------- switches + filter state ---------------- */
  const filterState = { refraction: true, dispersion: true };
  function applyFilters() {
    const hard = filterState.refraction
      ? (filterState.dispersion ? 'url(#lg-distort)' : 'url(#lg-distort-nodisp)')
      : 'blur(30px)';
    const soft = filterState.refraction ? 'url(#lg-distort-soft)' : 'blur(18px)';
    root.style.setProperty('--lg-refract', hard);
    root.style.setProperty('--lg-refract-soft', soft);
  }
  applyFilters();

  $$('.switch').forEach((sw) => {
    const key = sw.dataset.toggle;
    if (key && key in filterState) filterState[key] = sw.dataset.on === 'true';
    sw.addEventListener('click', () => {
      const on = sw.dataset.on !== 'true';
      sw.dataset.on = String(on);
      sw.setAttribute('aria-checked', String(on));
      sw.setAttribute('aria-label', (on ? '关闭' : '开启') + (key === 'dispersion' ? '边缘色散' : '真折射'));
      if (key && key in filterState) {
        filterState[key] = on;
        applyFilters();
        toast({
          type: on ? 'success' : 'warning',
          title: (key === 'dispersion' ? '边缘色散' : '真折射') + (on ? ' 已开启' : ' 已关闭'),
          message: key === 'dispersion'
            ? (on ? 'RGB 通道 ±1.2px 分离已接入 #lg-distort' : '已切到 #lg-distort-nodisp，仅保留位移')
            : (on ? 'backdrop-filter 使用 url(#lg-distort)' : '已降级为 blur(30px)，无位移'),
          duration: 2800
        });
      }
    });
  });

  /* ---------------- toast ---------------- */
  const toastRegion = $('#toastRegion');
  const toastIcons = { info: 'i', success: '✓', warning: '!', error: '✕' };
  let toastSeq = 0;

  function toast(options = {}) {
    if (!toastRegion) return null;
    const type = options.type || 'info';
    const duration = options.duration || 3200;
    const el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', 'status');
    el.dataset.toastId = String(++toastSeq);
    el.innerHTML = '<span class="toast__icon" aria-hidden="true"></span>'
      + '<div><span class="toast__title"></span><span class="toast__msg"></span></div>'
      + '<span class="toast__bar" aria-hidden="true"></span>';
    el.querySelector('.toast__icon').textContent = toastIcons[type] || 'i';
    el.querySelector('.toast__title').textContent = options.title || '';
    el.querySelector('.toast__msg').textContent = options.message || '';
    const bar = el.querySelector('.toast__bar');
    bar.style.animationDuration = duration + 'ms';
    toastRegion.appendChild(el);
    while (toastRegion.children.length > 4) toastRegion.firstElementChild.remove();

    let removed = false;
    const remove = () => {
      if (removed) return;
      removed = true;
      el.classList.add('toast--leave');
      window.setTimeout(() => el.remove(), 260);
    };
    const timer = window.setTimeout(remove, duration);
    el.addEventListener('click', () => {
      window.clearTimeout(timer);
      remove();
    });
    return el;
  }

  const toastSamples = [
    { type: 'success', title: '玻璃已同步', message: '14 个组件共享同一层折射与色散' },
    { type: 'info', title: 'Dock 已就位', message: '点击底部图标，滚动高亮会跟着走' },
    { type: 'warning', title: '注意对比度', message: '浅色页面上玻璃底色建议不超过 34% 白' },
    { type: 'success', title: '参数已记录', message: '去 02 调参区拖动滑杆试试' }
  ];
  let sampleIndex = 0;
  $('#toastBtn')?.addEventListener('click', () => {
    const sample = toastSamples[sampleIndex % toastSamples.length];
    sampleIndex += 1;
    toast({ ...sample, duration: 3600 });
  });

  /* ---------------- modal ---------------- */
  const modal = $('#labModal');
  const modalEmail = $('#modalEmail');
  let lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    window.setTimeout(() => modalEmail?.focus(), 90);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  $$('[data-open]').forEach((btn) => btn.addEventListener('click', openModal));
  $$('[data-close]').forEach((btn) => btn.addEventListener('click', closeModal));
  modal?.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal?.classList.contains('is-open')) closeModal();
  });
  modal?.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const focusable = $$('button, input, [href], select, textarea', modal)
      .filter((el) => !el.disabled && el.getAttribute('aria-hidden') !== 'true' && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const emailOk = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  $('#modalOk')?.addEventListener('click', () => {
    const value = (modalEmail?.value || '').trim();
    if (!emailOk(value)) {
      toast({ type: 'error', title: '邮箱格式不对', message: '示例：you@studio.com', duration: 3000 });
      modalEmail?.focus();
      return;
    }
    const format = $('#modalSeg .seg__item[aria-selected="true"]')?.textContent?.trim() || 'CSS';
    toast({ type: 'success', title: '设置已应用', message: format + ' 片段已生成 · ' + value, duration: 3600 });
    closeModal();
  });

  /* ---------------- clipboard ---------------- */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch { /* fall through */ }
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }

  /* ---------------- playground ---------------- */
  const preview = $('#previewGlass');
  const cssOut = $('#cssOut');
  const inputs = {
    blur: $('#pBlur'),
    sat: $('#pSat'),
    alpha: $('#pAlpha'),
    radius: $('#pRadius'),
    bright: $('#pBright')
  };
  const outputs = {
    blur: $('#vBlur'),
    sat: $('#vSat'),
    alpha: $('#vAlpha'),
    radius: $('#vRadius'),
    bright: $('#vBright')
  };
  const defaults = { blur: 14, sat: 200, alpha: 0.18, radius: 28, bright: 1.06 };
  let tint = '91,140,255';

  function fillTrack(input) {
    if (!input) return;
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    const value = parseFloat(input.value);
    const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
    input.style.setProperty('--fill', pct + '%');
  }

  function buildSnippet(state) {
    const filter = 'url(#lg-distort) blur(' + state.blur + 'px) saturate(' + state.sat + '%) brightness(' + state.bright.toFixed(2) + ')';
    return '.glass-lab {\n'
      + '  --p-blur: ' + state.blur + 'px;\n'
      + '  --p-sat: ' + state.sat + '%;\n'
      + '  --p-alpha: ' + state.alpha.toFixed(2) + ';\n'
      + '  --p-radius: ' + state.radius + 'px;\n'
      + '  --p-bright: ' + state.bright.toFixed(2) + ';\n'
      + '  --p-tint: ' + tint + ';\n\n'
      + '  border-radius: ' + state.radius + 'px;\n'
      + '  background-color: rgba(255, 255, 255, ' + state.alpha.toFixed(2) + ');\n'
      + '  background-image:\n'
      + '    radial-gradient(120% 110% at 16% -10%, rgba(' + tint + ', .42), transparent 58%),\n'
      + '    linear-gradient(155deg, rgba(255,255,255,.25), rgba(255,255,255,.045) 56%, rgba(255,255,255,.13));\n'
      + '  -webkit-backdrop-filter: ' + filter + ';\n'
      + '          backdrop-filter: ' + filter + ';\n'
      + '  border: 1px solid rgba(255,255,255,.58);\n'
      + '  box-shadow:\n'
      + '    inset 0 1px 1px rgba(255,255,255,.96),\n'
      + '    inset 0 0 0 1px rgba(255,255,255,.2),\n'
      + '    inset 1.2px 0 0 rgba(255,70,120,.14),\n'
      + '    inset -1.2px 0 0 rgba(0,170,255,.18),\n'
      + '    0 32px 70px -20px rgba(0,0,0,.6);\n'
      + '}';
  }

  function syncPlayground() {
    if (!preview || !inputs.blur) return;
    const state = {
      blur: parseFloat(inputs.blur.value),
      sat: parseFloat(inputs.sat.value),
      alpha: parseFloat(inputs.alpha.value),
      radius: parseFloat(inputs.radius.value),
      bright: parseFloat(inputs.bright.value)
    };
    preview.style.setProperty('--p-blur', state.blur + 'px');
    preview.style.setProperty('--p-sat', state.sat + '%');
    preview.style.setProperty('--p-alpha', state.alpha.toFixed(2));
    preview.style.setProperty('--p-radius', state.radius + 'px');
    preview.style.setProperty('--p-bright', state.bright.toFixed(2));
    preview.style.setProperty('--p-tint', tint);
    if (outputs.blur) outputs.blur.textContent = state.blur + ' px';
    if (outputs.sat) outputs.sat.textContent = state.sat + ' %';
    if (outputs.alpha) outputs.alpha.textContent = state.alpha.toFixed(2);
    if (outputs.radius) outputs.radius.textContent = state.radius + ' px';
    if (outputs.bright) outputs.bright.textContent = state.bright.toFixed(2);
    Object.values(inputs).forEach(fillTrack);
    if (cssOut) cssOut.textContent = buildSnippet(state);
  }

  Object.values(inputs).forEach((input) => input?.addEventListener('input', syncPlayground));

  $$('.tint').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.tint').forEach((item) => item.classList.toggle('is-active', item === button));
      tint = button.dataset.tint || tint;
      syncPlayground();
    });
  });

  $('#copyCss')?.addEventListener('click', async () => {
    if (!cssOut) return;
    const ok = await copyText(cssOut.textContent || '');
    if (!ok) {
      const range = document.createRange();
      range.selectNodeContents(cssOut);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
    toast({
      type: ok ? 'success' : 'info',
      title: ok ? 'CSS 已复制' : '已选中 CSS',
      message: ok ? '粘到你的样式表即可复用当前参数' : '浏览器拒绝剪贴板写入，已自动选中，按 Ctrl+C 复制',
      duration: ok ? 3000 : 4200
    });
  });

  $('#resetCss')?.addEventListener('click', () => {
    if (inputs.blur) inputs.blur.value = String(defaults.blur);
    if (inputs.sat) inputs.sat.value = String(defaults.sat);
    if (inputs.alpha) inputs.alpha.value = String(defaults.alpha);
    if (inputs.radius) inputs.radius.value = String(defaults.radius);
    if (inputs.bright) inputs.bright.value = String(defaults.bright);
    tint = '91,140,255';
    $$('.tint').forEach((item) => item.classList.toggle('is-active', item.dataset.tint === tint));
    syncPlayground();
    toast({ type: 'info', title: '参数已重置', message: 'blur 14 · sat 200% · alpha .18 · radius 28', duration: 2600 });
  });

  syncPlayground();

  /* ---------------- motion timing copy ---------------- */
  $$('.timing__item').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.dataset.copy || '';
      const ok = await copyText(value);
      toast({
        type: ok ? 'success' : 'warning',
        title: ok ? '已复制 ' + value : '复制失败',
        message: ok ? '可直接用于 transition-duration' : '请手动选择值',
        duration: 2200
      });
    });
  });

  /* ---------------- boot ---------------- */
  window.addEventListener('load', () => {
    updateProgress();
    spyDock();
    positionTabs(true);
    if (currentDock < 0) setDock(0);
  });
  updateProgress();
  spyDock();
  if (currentDock < 0) setDock(0);
})();
