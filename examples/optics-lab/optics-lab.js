import {
  createGlassBackdrop,
  resolveEngine,
  supportsBackdropFilter,
  opticsDefaults,
} from "../../assets/glass-optics.js";

const bgCanvas = document.getElementById("bg");
const bgCtx = bgCanvas.getContext("2d");
const hudEngine = document.getElementById("hud-engine");
const hudDrawn = document.getElementById("hud-drawn");
const hudFps = document.getElementById("hud-fps");
const hudBackdrop = document.getElementById("hud-backdrop");
const hudWebgl = document.getElementById("hud-webgl");

const state = {
  bg: "stripes",
  refraction: true,
  dpr: Math.min(window.devicePixelRatio || 1, 2),
  w: 0,
  h: 0,
};

function resizeBg() {
  state.w = window.innerWidth;
  state.h = window.innerHeight;
  bgCanvas.width = Math.floor(state.w * state.dpr);
  bgCanvas.height = Math.floor(state.h * state.dpr);
  bgCanvas.style.width = state.w + "px";
  bgCanvas.style.height = state.h + "px";
  bgCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
}
window.addEventListener("resize", resizeBg);
resizeBg();

function hsl(h, s, l, a) {
  return "hsla(" + h + "," + s + "%," + l + "%," + a + ")";
}

function drawStripes(t) {
  bgCtx.fillStyle = "#0a0f1c";
  bgCtx.fillRect(0, 0, state.w, state.h);
  const step = 24;
  const off = (t * 40) % step;
  const skew = state.h * 0.35;
  for (let x = -state.h; x < state.w + state.h; x += step) {
    const hue = ((x * 2) + t * 70) % 360;
    bgCtx.fillStyle = hsl(hue, 88, 60, 1);
    bgCtx.beginPath();
    bgCtx.moveTo(x + off, 0);
    bgCtx.lineTo(x + off + 12, 0);
    bgCtx.lineTo(x + off + 12 + skew, state.h);
    bgCtx.lineTo(x + off + skew, state.h);
    bgCtx.closePath();
    bgCtx.fill();
  }
}

function drawChecker(t) {
  const cell = 42;
  const ox = (t * 14) % (cell * 2);
  const oy = (t * 9) % (cell * 2);
  bgCtx.fillStyle = "#0a0f1c";
  bgCtx.fillRect(0, 0, state.w, state.h);
  for (let y = -cell; y < state.h + cell; y += cell) {
    for (let x = -cell; x < state.w + cell; x += cell) {
      const col = Math.round(x / cell);
      const row = Math.round(y / cell);
      const hue = (((col + row) * 37) + t * 60) % 360;
      bgCtx.fillStyle = ((col + row) % 2 === 0)
        ? hsl(hue, 90, 58, 1)
        : hsl((hue + 170) % 360, 90, 50, 1);
      bgCtx.fillRect(x + ox, y + oy, cell - 2, cell - 2);
    }
  }
}

function drawAurora(t) {
  bgCtx.fillStyle = "#05070d";
  bgCtx.fillRect(0, 0, state.w, state.h);
  const blobs = [
    { x: 0.30, y: 0.35, h: 210, s: 0.8 },
    { x: 0.72, y: 0.62, h: 300, s: 0.9 },
    { x: 0.50, y: 0.18, h: 120, s: 0.6 },
  ];
  const r = Math.max(state.w, state.h) * 0.55;
  for (let i = 0; i < blobs.length; i++) {
    const b = blobs[i];
    const cx = (b.x + 0.15 * Math.sin(t * 0.4 + i * 2)) * state.w;
    const cy = (b.y + 0.15 * Math.cos(t * 0.35 + i)) * state.h;
    const g = bgCtx.createRadialGradient(cx, cy, 0, cx, cy, r);
    const hue = (b.h + t * 30) % 360;
    g.addColorStop(0, hsl(hue, 92, 60, 0.95));
    g.addColorStop(0.4, hsl((hue + 50) % 360, 90, 50, 0.5));
    g.addColorStop(1, "rgba(5,7,13,0)");
    bgCtx.fillStyle = g;
    bgCtx.fillRect(0, 0, state.w, state.h);
  }
}

function drawBg(t) {
  if (state.bg === "checker") drawChecker(t);
  else if (state.bg === "aurora") drawAurora(t);
  else drawStripes(t);
}

/* ---------------- panels + drag ---------------- */
const panels = Array.prototype.slice.call(document.querySelectorAll(".panel"));
const starts = [[0.08, 0.22], [0.37, 0.42], [0.65, 0.18]];
function placePanels() {
  panels.forEach(function (p, i) {
    const s = starts[i] || [0.3, 0.3];
    p.style.left = Math.round(state.w * s[0]) + "px";
    p.style.top = Math.round(state.h * s[1]) + "px";
  });
}
placePanels();

let drag = null;
panels.forEach(function (p) {
  const handle = p.querySelector(".panel__handle");
  handle.addEventListener("pointerdown", function (e) {
    drag = { p: p, dx: e.clientX - p.offsetLeft, dy: e.clientY - p.offsetTop };
    try { handle.setPointerCapture(e.pointerId); } catch (err) {}
    p.classList.add("is-drag");
    e.preventDefault();
  });
});
window.addEventListener("pointermove", function (e) {
  if (!drag) return;
  drag.p.style.left = (e.clientX - drag.dx) + "px";
  drag.p.style.top = (e.clientY - drag.dy) + "px";
});
window.addEventListener("pointerup", function () {
  if (drag) { drag.p.classList.remove("is-drag"); drag = null; }
});

/* ---------------- drawn (WebGL) panel ---------------- */
const drawnPanel = panels.filter(function (p) { return p.dataset.engine === "drawn"; })[0];
const drawnCanvas = drawnPanel.querySelector(".drawn-canvas");
const drawnFallback = drawnPanel.querySelector(".panel__fallback");
const drawn = createGlassBackdrop(drawnCanvas, { preferDrawn: true });
const drawnSrc = document.createElement("canvas");
const drawnSrcCtx = drawnSrc.getContext("2d");
hudDrawn.textContent = drawn.mode;
if (drawn.mode !== "drawn") {
  drawnFallback.hidden = false;
  drawnFallback.textContent = "WebGL 不可用（" + (drawn.reason || "unknown") + "），此面板降级为 frost 兜底。";
}

function renderDrawn() {
  if (drawn.mode !== "drawn") return;
  const rect = drawnPanel.getBoundingClientRect();
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  const pw = Math.round(w * state.dpr);
  const ph = Math.round(h * state.dpr);
  if (drawnSrc.width !== pw || drawnSrc.height !== ph) { drawnSrc.width = pw; drawnSrc.height = ph; }
  drawnSrcCtx.clearRect(0, 0, pw, ph);
  drawnSrcCtx.drawImage(
    bgCanvas,
    Math.round(rect.left * state.dpr), Math.round(rect.top * state.dpr), pw, ph,
    0, 0, pw, ph
  );
  drawn.update(drawnSrc);
  drawn.render({
    width: w,
    height: h,
    dpr: state.dpr,
    pointer: [0.5, 0.18],
    refraction: state.refraction ? opticsDefaults.refraction : 0,
    dispersion: state.refraction ? opticsDefaults.dispersion : 0,
  });
}

/* ---------------- CSS panel refraction toggle ---------------- */
const cssPanel = panels.filter(function (p) { return p.dataset.engine === "css"; })[0];
const refractToggle = document.getElementById("refract-toggle");
function applyRefraction() {
  if (state.refraction) cssPanel.classList.remove("panel--norefract");
  else cssPanel.classList.add("panel--norefract");
  document.documentElement.setAttribute("data-lg-refraction", state.refraction ? "on" : "off");
  refractToggle.textContent = "Refraction: " + (state.refraction ? "on" : "off");
  refractToggle.classList.toggle("is-on", state.refraction);
}
applyRefraction();

/* ---------------- controls ---------------- */
const bgBtns = Array.prototype.slice.call(document.querySelectorAll("#bg-switch .hud__btn"));
bgBtns.forEach(function (b) {
  b.addEventListener("click", function () {
    state.bg = b.dataset.bg;
    bgBtns.forEach(function (x) { x.classList.toggle("is-on", x === b); });
  });
});
refractToggle.addEventListener("click", function () {
  state.refraction = !state.refraction;
  applyRefraction();
});
document.getElementById("reset").addEventListener("click", function () {
  placePanels();
  state.refraction = true;
  applyRefraction();
});

/* ---------------- feature detection HUD ---------------- */
const webglOK = (function () {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl") || c.getContext("experimental-webgl"));
  } catch (e) { return false; }
})();
const bfOK = supportsBackdropFilter();
hudEngine.textContent = resolveEngine();
hudBackdrop.textContent = "backdrop-filter: " + (bfOK ? "支持" : "不支持");
hudWebgl.textContent = "WebGL: " + (webglOK ? "可用" : "不可用");

/* ---------------- loop ---------------- */
let lastT = performance.now();
let frames = 0;
let acc = 0;
function loop(now) {
  const t = now / 1000;
  drawBg(t);
  renderDrawn();
  frames++;
  acc += now - lastT;
  lastT = now;
  if (acc >= 500) {
    hudFps.textContent = Math.round(frames * 1000 / acc) + " fps";
    frames = 0;
    acc = 0;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(function (now) { lastT = now; requestAnimationFrame(loop); });
