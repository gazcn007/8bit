import type { PerspectiveCamera, WebGLRenderer, WebGLRenderTarget } from 'three';

export const doorstep: { x: number; z: number };

export function createStreets(renderer: WebGLRenderer): {
  allowed(x: number, z: number): boolean;
  render(camera: PerspectiveCamera, time: number, daylight: boolean, pane?: WebGLRenderTarget): void;
  dispose(): void;
};
