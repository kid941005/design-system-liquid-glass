/**
 * Liquid Glass 4.0 — glass optics engine
 * Zero-dependency ESM. Three-tier progressive enhancement:
 *   'css'   -> CSS backdrop-filter (see assets/components.css)
 *   'drawn' -> WebGL texture refraction (rounded SDF + bezel pull + RGB dispersion + rim)
 *   'frost' -> opaque frosted fallback when neither is available
 *
 * The math helpers (roundRectSDF / edgeFalloff / bezelPull / dispersionSamples)
 * are pure and safe to import in Node or in tests.
 */

/** @typedef {'css'|'drawn'|'frost'} GlassEngine */

/** Shared default optical parameters. */
export const opticsDefaults = Object.freeze({
  radius: 20,                 // border radius, CSS px
  bevel: 14,                  // edge refraction band width, CSS px
  refraction: 1.5,            // virtual index of refraction (pull strength)
  dispersion: 0.14,           // chromatic aberration strength (0..1)
  tint: [1, 1, 1, 0.18],      // rgba tint overlay (0..1)
  rim: 0.9,                   // rim light intensity (0..1)
  edgePower: 2.2,             // how fast the bevel tightens toward the rim
  maxDpr: 2,                  // devicePixelRatio cap for the WebGL canvas
  blur: 0,                    // optional extra blur radius (CSS px)
  samples: 16,                // dispersion sample count for reference builds
  force: null,                // force 'css' | 'drawn' | 'frost'
  preferDrawn: false,         // prefer WebGL even if backdrop-filter exists
  reducedTransparency: false  // reduce transparency -> frost tier
});

function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function smoothstep(e0, e1, x) {
  const t = clamp((x - e0) / ((e1 - e0) || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Signed distance to an axis-aligned rounded rectangle (CSS px).
 * @param {number} px x relative to the rectangle center
 * @param {number} py y relative to the rectangle center
 * @param {number} w rectangle width (>0)
 * @param {number} h rectangle height (>0)
 * @param {number} r corner radius
 * @returns {number} signed distance (<0 inside, 0 on edge, >0 outside)
 */
export function roundRectSDF(px, py, w, h, r) {
  const hw = w * 0.5, hh = h * 0.5;
  const rr = Math.max(0, Math.min(r, Math.min(hw, hh)));
  const qx = Math.abs(px) - (hw - rr);
  const qy = Math.abs(py) - (hh - rr);
  const ox = Math.max(qx, 0), oy = Math.max(qy, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - rr;
}

/**
 * Edge proximity weight: 1 at/outside the boundary, decaying to 0 at
 * `bevel` px inside the surface.
 * @param {number} sdf signed distance from roundRectSDF()
 * @param {number} bevel bevel depth in CSS px
 * @returns {number} 0..1
 */
export function edgeFalloff(sdf, bevel) {
  const depth = -sdf;
  if (depth <= 0) return 1;
  return 1 - smoothstep(0, Math.max(bevel, 1e-6), depth);
}

/**
 * Bezel pull magnitude: how strongly the backdrop is displaced toward the rim
 * to fake the optical thickness of the glass edge.
 * @param {number} sdf signed distance from roundRectSDF()
 * @param {number} bevel bevel depth in CSS px
 * @param {number} [strength=1] overall strength
 * @returns {number} displacement magnitude (>=0)
 */
export function bezelPull(sdf, bevel, strength) {
  const s = strength == null ? 1 : strength;
  const f = edgeFalloff(sdf, bevel);
  return s * Math.pow(f, 1.6);
}

/**
 * Per-channel dispersion offsets sampled across the aperture.
 * Red refracts least, blue most (chromatic aberration across the bevel).
 * @param {number} [samples=16]
 * @param {number} [dispersion=0.14]
 * @returns {Float32Array} length samples*3, triples [dr,dg,db] scale deltas
 */
export function dispersionSamples(samples, dispersion) {
  const n = Math.max(1, (samples == null ? 16 : samples) | 0);
  const d = dispersion == null ? 0.14 : dispersion;
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0 : i / (n - 1);
    const base = d * t;
    out[i * 3] = -base * 0.5; // R inward
    out[i * 3 + 1] = 0;       // G neutral
    out[i * 3 + 2] = base;    // B outward
  }
  return out;
}

function globals() {
  return typeof globalThis !== 'undefined' ? globalThis : {};
}

function hasWebGL() {
  const g = globals();
  const doc = g.document;
  if (!doc || typeof doc.createElement !== 'function') return false;
  try {
    const c = doc.createElement('canvas');
    return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch (e) { return false; }
}

/**
 * Feature-detect CSS backdrop-filter.
 * @returns {boolean}
 */
export function supportsBackdropFilter() {
  const g = globals();
  const win = g.window;
  if (!win) return false;
  try {
    const CSS = win.CSS;
    if (CSS && typeof CSS.supports === 'function') {
      return CSS.supports('backdrop-filter', 'blur(1px)') ||
             CSS.supports('-webkit-backdrop-filter', 'blur(1px)');
    }
  } catch (e) { /* ignore */ }
  const doc = g.document;
  const style = doc && typeof doc.createElement === 'function' ? doc.createElement('div').style : null;
  return !!(style && ('backdropFilter' in style || 'WebkitBackdropFilter' in style));
}

/**
 * Pick the rendering tier for progressive enhancement.
 * @param {object} [options] see opticsDefaults
 * @returns {GlassEngine}
 */
export function resolveEngine(options) {
  const o = Object.assign({}, opticsDefaults, options || {});
  if (o.force === 'css' || o.force === 'drawn' || o.force === 'frost') return o.force;
  if (o.reducedTransparency) return 'frost';
  if (supportsBackdropFilter() && !o.preferDrawn) return 'css';
  if (hasWebGL()) return 'drawn';
  return 'frost';
}

const VERT = [
  'attribute vec2 a_pos;',
  'varying vec2 v_uv;',
  'void main(){',
  '  v_uv = a_pos * 0.5 + 0.5;',
  '  gl_Position = vec4(a_pos, 0.0, 1.0);',
  '}'
].join('\n');

const FRAG = [
  'precision mediump float;',
  'varying vec2 v_uv;',
  'uniform sampler2D u_tex;',
  'uniform vec2 u_size;',
  'uniform float u_radius;',
  'uniform float u_bevel;',
  'uniform float u_refraction;',
  'uniform float u_dispersion;',
  'uniform vec4 u_tint;',
  'uniform float u_rim;',
  'uniform float u_edgePower;',
  'uniform vec2 u_pointer;',
  'float sdRoundRect(vec2 p, vec2 halfSize, float r){',
  '  vec2 q = abs(p) - (halfSize - vec2(r));',
  '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
  '}',
  'void main(){',
  '  vec2 p = v_uv * u_size - u_size * 0.5;',
  '  float sdf = sdRoundRect(p, u_size * 0.5, u_radius);',
  '  float depth = -sdf;',
  '  float edge = (depth <= 0.0) ? 1.0 : 1.0 - smoothstep(0.0, u_bevel, depth);',
  '  vec2 nrm = normalize(p + vec2(0.0001));',
  '  float pull = pow(edge, u_edgePower) * (u_bevel / max(u_size.y, 1.0)) * u_refraction;',
  '  vec2 uv = v_uv + nrm * pull;',
  '  float disp = u_dispersion * edge;',
  '  vec3 col;',
  '  col.r = texture2D(u_tex, uv - nrm * disp * 0.5).r;',
  '  col.g = texture2D(u_tex, uv).g;',
  '  col.b = texture2D(u_tex, uv + nrm * disp * 0.5).b;',
  '  col = mix(col, u_tint.rgb, u_tint.a);',
  '  float rim = pow(edge, 3.0) * u_rim;',
  '  float topBias = smoothstep(0.0, 1.0, 1.0 - v_uv.y);',
  '  col += rim * (0.35 + 0.65 * topBias);',
  '  float ph = smoothstep(0.6, 0.0, distance(v_uv, u_pointer));',
  '  col += vec3(1.0) * ph * 0.15;',
  '  float alpha = smoothstep(1.5, -1.5, sdf);',
  '  gl_FragColor = vec4(col, alpha);',
  '}'
].join('\n');

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error('glass-optics shader compile failed: ' + log);
  }
  return sh;
}

/**
 * Build the WebGL backdrop for one glass surface. The caller supplies (or
 * points at) a canvas; `update(source)` uploads a backdrop texture — WebGL
 * cannot sample the live DOM behind an element, so pass a snapshot image /
 * canvas (for example an html2canvas capture) or a static texture.
 *
 * @param {HTMLCanvasElement|string|null} [target] canvas, or CSS selector
 * @param {object} [options] see opticsDefaults
 * @returns {GlassBackdropDrawn|GlassBackdropFrost} `{mode:'frost'}` when WebGL is unavailable
 */
export function createGlassBackdrop(target, options) {
  const o = Object.assign({}, opticsDefaults, options || {});
  const g = globals();
  const doc = g.document;

  let canvas = null;
  if (target && typeof target === 'object' && typeof target.getContext === 'function') canvas = target;
  else if (typeof target === 'string' && doc && typeof doc.querySelector === 'function') canvas = doc.querySelector(target);
  else if (o.canvas && typeof o.canvas.getContext === 'function') canvas = o.canvas;
  else if (doc && typeof doc.createElement === 'function') canvas = doc.createElement('canvas');

  if (!canvas || typeof canvas.getContext !== 'function') {
    return { mode: 'frost', engine: 'frost', reason: 'no-canvas' };
  }

  let gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, antialias: true }) ||
         canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: false, antialias: true });
  } catch (e) { gl = null; }
  if (!gl) return { mode: 'frost', engine: 'frost', reason: 'no-webgl' };

  let program, tex, quad;
  const u = {};
  try {
    program = gl.createProgram();
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error('glass-optics link failed: ' + gl.getProgramInfoLog(program));
    }
    gl.useProgram(program);

    quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    u.tex = gl.getUniformLocation(program, 'u_tex');
    u.size = gl.getUniformLocation(program, 'u_size');
    u.radius = gl.getUniformLocation(program, 'u_radius');
    u.bevel = gl.getUniformLocation(program, 'u_bevel');
    u.refraction = gl.getUniformLocation(program, 'u_refraction');
    u.dispersion = gl.getUniformLocation(program, 'u_dispersion');
    u.tint = gl.getUniformLocation(program, 'u_tint');
    u.rim = gl.getUniformLocation(program, 'u_rim');
    u.edgePower = gl.getUniformLocation(program, 'u_edgePower');
    u.pointer = gl.getUniformLocation(program, 'u_pointer');
  } catch (err) {
    return { mode: 'frost', engine: 'frost', reason: 'shader-error', error: String(err && err.message || err) };
  }

  const state = {
    mode: 'drawn',
    engine: 'drawn',
    canvas: canvas,
    gl: gl,
    params: o,
    width: 0,
    height: 0,
    dpr: 0,
    hasTexture: false,
    program: program
  };

  function resize(cssWidth, cssHeight, dpr) {
    const ratio = Math.min(dpr || (g.devicePixelRatio || 1), o.maxDpr);
    const w = Math.max(1, Math.round(cssWidth * ratio));
    const h = Math.max(1, Math.round(cssHeight * ratio));
    if (w === canvas.width && h === canvas.height && ratio === state.dpr) return;
    canvas.width = w;
    canvas.height = h;
    if (canvas.style) { canvas.style.width = cssWidth + 'px'; canvas.style.height = cssHeight + 'px'; }
    state.width = cssWidth;
    state.height = cssHeight;
    state.dpr = ratio;
    gl.viewport(0, 0, w, h);
  }

  function update(source) {
    if (!source) return false;
    try {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      state.hasTexture = true;
      return true;
    } catch (e) { return false; }
  }

  function render(extra) {
    const opts = Object.assign({}, o, extra || {});
    const cw = opts.width || state.width || (canvas.clientWidth || canvas.width) || 1;
    const ch = opts.height || state.height || (canvas.clientHeight || canvas.height) || 1;
    resize(cw, ch, opts.dpr);
    gl.useProgram(program);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(u.tex, 0);
    gl.uniform2f(u.size, cw, ch);
    gl.uniform1f(u.radius, opts.radius);
    gl.uniform1f(u.bevel, opts.bevel);
    gl.uniform1f(u.refraction, opts.refraction);
    gl.uniform1f(u.dispersion, opts.dispersion);
    const t = opts.tint || [1, 1, 1, 0.18];
    gl.uniform4f(u.tint, t[0], t[1], t[2], t[3]);
    gl.uniform1f(u.rim, opts.rim);
    gl.uniform1f(u.edgePower, opts.edgePower);
    const ptr = opts.pointer || [0.5, 0];
    gl.uniform2f(u.pointer, ptr[0], ptr[1]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    return state;
  }

  function destroy() {
    try {
      if (tex) gl.deleteTexture(tex);
      if (quad) gl.deleteBuffer(quad);
      if (program) gl.deleteProgram(program);
    } catch (e) { /* ignore */ }
    state.hasTexture = false;
  }

  state.resize = resize;
  state.update = update;
  state.render = render;
  state.destroy = destroy;
  return state;
}

export default {
  opticsDefaults,
  roundRectSDF,
  edgeFalloff,
  bezelPull,
  dispersionSamples,
  resolveEngine,
  supportsBackdropFilter,
  createGlassBackdrop
};
