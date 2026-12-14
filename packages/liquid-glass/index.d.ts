// SPDX-License-Identifier: MIT
// Types for liquid-glass-renderer. Copyright (c) 2026 CleverEAde Tangarife Zäch.

export type ShapeKind = 'rect' | 'pill' | 'circle' | 'squircle';

/** A glass shape in CSS pixels. x, y is the centre. */
export interface Shape {
  x: number;
  y: number;
  w: number;
  h: number;
  shape?: ShapeKind;
  /** Corner radius in px (rect). */
  radius?: number;
  /** Rotation in degrees. */
  rotation?: number;
}

/** All glass parameters. Every key is optional; missing keys use DEFAULTS. See the README parameter table for ranges. */
export interface Params {
  superN?: number; merge?: number; profile?: 'arc' | 'squircle' | 'bevel' | 'dome'; bezel?: number; thickness?: number;
  ior?: number; abbe?: number; frost?: number; tint?: string; tintStrength?: number; saturation?: number; brightness?: number;
  gap?: number; dispersion?: number; prismOrigin?: 'entry' | 'rim' | 'uniform'; prismRun?: number; prismGrowth?: number; wedge?: number; samples?: number;
  lightAngle?: number; lightElevation?: number; specular?: number; hardness?: number; rim?: number; fresnel?: number; backLight?: number;
  wave?: number; grain?: number; time?: number;
  tileSize?: number; tileGap?: number; tileBulge?: number; tileShape?: 'square' | 'round';
  flutes?: number; flutePeriod?: number; fluteAngle?: number; fluteProfile?: 'round' | 'sharp';
  pixelate?: number; scratches?: number; scratchDensity?: number; scratchClusters?: number; scratchSpread?: number; scratchFade?: number; scratchBlur?: number;
  fog?: number; fogPatches?: number;
  drops?: number; dropSize?: number; dropDensity?: number; dropClusters?: number;
  shadow?: number; shadowSoft?: number; caustic?: number; dim?: number;
  [key: string]: unknown;
}

/** Anything CanvasRenderingContext2D.drawImage or texImage2D accepts. */
export type BackgroundSource = HTMLCanvasElement | HTMLImageElement | ImageBitmap | OffscreenCanvas | HTMLVideoElement;

export interface Renderer {
  setBackground(source: BackgroundSource): void;
  render(shapes: Shape[], params?: Params, dpr?: number): void;
  destroy(): void;
}

export interface MountOptions {
  /** A picture of what lies behind the glass, or a function that draws one at the canvas size in device pixels. */
  background?: BackgroundSource | ((widthPx: number, heightPx: number, dpr: number) => BackgroundSource);
  /** Up to four shapes, or a function that returns them for the canvas size in CSS px. */
  shapes?: Shape[] | ((width: number, height: number) => Shape[]);
  params?: Params;
}

export interface Mounted {
  renderer: Renderer;
  update(next: MountOptions): void;
  redraw(): void;
  refreshBackground(): void;
  drawNow(): void;
  destroy(): void;
}

export declare function create(canvas: HTMLCanvasElement): Renderer | null;
export declare function mount(canvas: HTMLCanvasElement, options?: MountOptions): Mounted | null;
export declare function cssFallback(params: Params, shape: Partial<Shape>): string;
export declare const DEFAULTS: Readonly<Required<Omit<Params, never>>>;
export declare const VERSION: string;
/** The runtime as a classic script string, for embedding into exported HTML. */
export declare const SOURCE: string;

declare const LiquidGlass: {
  create: typeof create;
  mount: typeof mount;
  cssFallback: typeof cssFallback;
  DEFAULTS: typeof DEFAULTS;
  VERSION: string;
  SOURCE: string;
};
export default LiquidGlass;
