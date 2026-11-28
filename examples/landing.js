/* Aura landing interactions — vanilla, no dependencies */
(function () {
  var root = document.documentElement;
  var body = document.body;
  body.classList.add("js-ready");

  /* ---------- theme ---------- */
  var themeBtn = document.getElementById("themeBtn");
  var saved = null;
  try { saved = localStorage.getItem("aura-theme"); } catch (e) {}
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  function syncThemeLabel() {
    if (!themeBtn) return;
    var dark = root.getAttribute("data-theme") === "dark";
    themeBtn.setAttribute("aria-label", dark ? "切换到浅色主题" : "切换到深色主题");
  }
  syncThemeLabel();
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var dark = root.getAttribute("data-theme") === "dark";
      root.setAttribute("data-theme", dark ? "light" : "dark");
      try { localStorage.setItem("aura-theme", dark ? "light" : "dark"); } catch (e) {}
      syncThemeLabel();
    });
  }

  /* ---------- nav ---------- */
  var nav = document.getElementById("nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var menuBtn = document.getElementById("menuBtn");
  var mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", function () {
      mobileMenu.hidden = !mobileMenu.hidden;
      menuBtn.setAttribute("aria-expanded", String(!mobileMenu.hidden));
    });
    mobileMenu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") mobileMenu.hidden = true;
    });
  }

  /* ---------- reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = Math.min(i % 3, 2) * 55 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- workflow tabs ---------- */
  var workflow = document.getElementById("workflowTabs");
  if (workflow) {
    var list = workflow.querySelector(".tabs__list");
    var indicator = workflow.querySelector(".tabs__indicator");
    var tabs = Array.prototype.slice.call(workflow.querySelectorAll(".tabs__tab"));
    var panels = Array.prototype.slice.call(workflow.querySelectorAll(".panel"));
    function moveIndicator() {
      var active = workflow.querySelector('.tabs__tab[aria-selected="true"]');
      if (active && indicator) {
        indicator.style.transform = "translateX(" + active.offsetLeft + "px)";
        indicator.style.width = active.offsetWidth + "px";
      }
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); });
        panels.forEach(function (p, j) { p.hidden = j !== i; });
        moveIndicator();
      });
    });
    moveIndicator();
    window.addEventListener("resize", moveIndicator);
  }

  /* ---------- billing segmented control ---------- */
  var seg = document.getElementById("billingSeg");
  if (seg) {
    var items = Array.prototype.slice.call(seg.querySelectorAll(".seg__item"));
    var sInd = seg.querySelector(".seg__indicator");
    function moveSeg() {
      var active = seg.querySelector('.seg__item[aria-selected="true"]');
      if (active && sInd) {
        sInd.style.transform = "translateX(" + active.offsetLeft + "px)";
        sInd.style.width = active.offsetWidth + "px";
      }
    }
    items.forEach(function (it, i) {
      it.addEventListener("click", function () {
        items.forEach(function (t, j) { t.setAttribute("aria-selected", j === i ? "true" : "false"); });
        var mode = it.getAttribute("data-bill");
        seg.style.setProperty("--i", i);
        document.querySelectorAll(".amount").forEach(function (a) {
          a.textContent = "$" + a.getAttribute("data-" + mode);
        });
        moveSeg();
      });
    });
    moveSeg();
    window.addEventListener("resize", moveSeg);
  }

  /* ---------- switch ---------- */
  document.querySelectorAll(".switch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var on = sw.getAttribute("data-on") === "true";
      sw.setAttribute("data-on", on ? "false" : "true");
      sw.setAttribute("aria-checked", on ? "false" : "true");
    });
  });

  /* ---------- modal ---------- */
  var modal = document.getElementById("demoModal");
  function openModal() {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    var em = document.getElementById("em");
    if (em) setTimeout(function () { em.focus(); }, 60);
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }
  document.querySelectorAll("[data-open]").forEach(function (b) { b.addEventListener("click", openModal); });
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal || e.target.hasAttribute("data-close")) closeModal();
    });
    var submit = document.getElementById("submitDemo");
    if (submit) submit.addEventListener("click", function () {
      closeModal();
      toast("success", "已提交", "我们会在 1 个工作日内联系你。");
    });
  }
  var demoBtn = document.getElementById("demoBtn");
  if (demoBtn) demoBtn.addEventListener("click", openModal);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });

  /* ---------- toast ---------- */
  var region = document.getElementById("toastRegion");
  var ICONS = { info: "i", success: "✓", warning: "!", error: "✕" };
  function toast(type, title, message, duration) {
    if (!region) return;
    duration = duration || 3200;
    var el = document.createElement("div");
    el.className = "toast toast--" + (type || "info");
    el.setAttribute("role", "status");
    el.innerHTML = '<span class="toast__icon" aria-hidden>' + (ICONS[type] || "i") + "</span>" +
      '<div style="display:grid;gap:2px">' +
        (title ? '<span class="toast__title">' + title + "</span>" : "") +
        (message ? '<span class="toast__msg">' + message + "</span>" : "") +
      "</div>" +
      '<span class="toast__bar" style="animation-duration:' + duration + 'ms"></span>';
    region.appendChild(el);
    setTimeout(function () { el.classList.add("toast--leave"); }, Math.max(0, duration - 180));
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, duration);
  }
  var toastBtn = document.getElementById("toastBtn");
  if (toastBtn) toastBtn.addEventListener("click", function () {
    toast("success", "通知已送达", "这条消息来自液态玻璃 Toast。");
  });
  var dockBell = document.getElementById("dockBell");
  if (dockBell) dockBell.addEventListener("click", function () {
    toast("info", "新通知", "你有 3 条未读消息。");
  });

  /* ---------- dock ---------- */
  var dock = document.getElementById("dock");
  if (dock) {
    var dockItems = Array.prototype.slice.call(dock.querySelectorAll(".dock__item"));
    var activeBlob = dock.querySelector(".dock__active");
    var droplet = dock.querySelector(".dock__droplet");
    var activeW = activeBlob ? activeBlob.offsetWidth : 38;
    var dropW = droplet ? droplet.offsetWidth : 40;
    function setDockActive(i) {
      var item = dockItems[i];
      if (!item || !activeBlob) return;
      dock.style.setProperty("--dock-active-x", (item.offsetLeft + item.offsetWidth / 2 - activeW / 2) + "px");
    }
    dock.addEventListener("pointermove", function (e) {
      var r = dock.getBoundingClientRect();
      var x = Math.min(r.width, Math.max(0, e.clientX - r.left));
      dock.style.setProperty("--dock-x", (x - dropW / 2) + "px");
      dock.classList.add("is-hovering");
    });
    dock.addEventListener("pointerleave", function () { dock.classList.remove("is-hovering"); });
    dockItems.forEach(function (b, i) {
      b.addEventListener("click", function () {
        dockItems.forEach(function (x) { x.removeAttribute("aria-current"); });
        b.setAttribute("aria-current", "true");
        setDockActive(i);
      });
    });
    setDockActive(0);
    var dockLastY = window.scrollY;
    function dockOnScroll() {
      var y = window.scrollY;
      if (y < 120) dock.classList.remove("is-hidden");
      else if (y > dockLastY + 6) dock.classList.add("is-hidden");
      else if (y < dockLastY - 6) dock.classList.remove("is-hidden");
      dockLastY = y;
    }
    window.addEventListener("scroll", dockOnScroll, { passive: true });
    dockOnScroll();
    window.addEventListener("resize", function () { setDockActive(dockItems.findIndex(function (x) { return x.getAttribute("aria-current") === "true"; }) || 0); });
  }

  window.__toast = toast;
})();
