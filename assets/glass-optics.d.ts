// Type definitions for glass-optics.js — Liquid Glass 4.0 optics engine
export type GlassEngine = 'css' | 'drawn' | 'frost';

export interface OpticsOptions {
  radius?: number;
  bevel?: number;
  refraction?: number;
  dispersion?: number;
  tint?: [number, number, number, number];
  rim?: number;
  edgePower?: number;
  maxDpr?: number;
  blur?: number;
  samples?: number;
  force?: GlassEngine | null;
  preferDrawn?: boolean;
  reducedTransparency?: boolean;
  canvas?: HTMLCanvasElement | null;
  dpr?: number;
  width?: number;
  height?: number;
  pointer?: [number, number];
}

export interface OpticsDefaults {
  radius: number;
  bevel: number;
  refraction: number;
  dispersion: number;
  tint: [number, number, number, number];
  rim: number;
  edgePower: number;
  maxDpr: number;
  blur: number;
  samples: number;
  force: GlassEngine | null;
  preferDrawn: boolean;
  reducedTransparency: boolean;
}

export const opticsDefaults: Readonly<OpticsDefaults>;

export function roundRectSDF(px: number, py: number, w: number, h: number, r: number): number;
export function edgeFalloff(sdf: number, bevel: number): number;
export function bezelPull(sdf: number, bevel: number, strength?: number): number;
export function dispersionSamples(samples?: number, dispersion?: number): Float32Array;
export function resolveEngine(options?: OpticsOptions): GlassEngine;
export function supportsBackdropFilter(): boolean;

export interface GlassBackdropFrost {
  mode: 'frost';
  engine: 'frost';
  reason: string;
  error?: string;
}

export interface GlassBackdropDrawn {
  mode: 'drawn';
  engine: 'drawn';
  canvas: HTMLCanvasElement;
  gl: WebGLRenderingContext;
  params: OpticsOptions;
  width: number;
  height: number;
  dpr: number;
  hasTexture: boolean;
  program: WebGLProgram;
  resize(cssWidth: number, cssHeight: number, dpr?: number): void;
  update(source: TexImageSource): boolean;
  render(extra?: OpticsOptions): GlassBackdropDrawn;
  destroy(): void;
}

export type GlassBackdrop = GlassBackdropDrawn | GlassBackdropFrost;

export function createGlassBackdrop(
  target?: HTMLCanvasElement | string | null,
  options?: OpticsOptions
): GlassBackdrop;

declare const _default: {
  opticsDefaults: typeof opticsDefaults;
  roundRectSDF: typeof roundRectSDF;
  edgeFalloff: typeof edgeFalloff;
  bezelPull: typeof bezelPull;
  dispersionSamples: typeof dispersionSamples;
  resolveEngine: typeof resolveEngine;
  supportsBackdropFilter: typeof supportsBackdropFilter;
  createGlassBackdrop: typeof createGlassBackdrop;
};
export default _default;
