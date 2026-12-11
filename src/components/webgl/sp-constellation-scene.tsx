"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion-preferences";
import { SP_ASPECT, SP_POINT_GRID, SP_POINTS } from "./sp-points";

const MATCH_SHARE = 0.025;
const PUBLISH_MIN_S = 0.2;
const PUBLISH_SPREAD_S = 0.1;
const PULSE_S = 1.8;
const AFTERGLOW_S = 5.0;
const RIPPLE_PX = 56;
const PARALLAX_PX = 8;

const VERTEX_SHADER = `
attribute vec2 aPosition;
attribute float aSeed;
attribute float aMatch;
attribute float aPulseStart;
uniform vec2 uResolution;
uniform vec4 uFrame;
uniform vec2 uPointer;
uniform float uPixelRatio;
uniform float uScroll;
uniform float uTime;
uniform mediump float uLight;
varying float vShade;
varying float vCore;
varying float vPulse;
varying float vMatch;
varying float vLit;
varying float vAlpha;

void main() {
  float scale = 1.0 + uScroll * 0.35;
  vec2 center = uFrame.xy + uFrame.zw * 0.5;
  vec2 position = center + (aPosition - 0.5) * uFrame.zw * scale + uPointer * (0.5 + aSeed);
  vec2 clip = position / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

  float age = uTime - aPulseStart;
  vPulse = age >= 0.0 && age < ${PULSE_S.toFixed(1)} ? age / ${PULSE_S.toFixed(1)} : -1.0;
  float afterglow = age >= 0.0 && age < ${AFTERGLOW_S.toFixed(1)} ? 1.0 - age / ${AFTERGLOW_S.toFixed(1)} : 0.0;
  vec2 region = floor(aPosition * vec2(7.0, 5.0));
  vShade = fract(sin(dot(region, vec2(12.9898, 78.233))) * 43758.5453) * 0.75 + aSeed * 0.25;
  vMatch = aMatch;
  vLit = max(aMatch, afterglow);
  vAlpha = mix(1.0, 0.2, uScroll * (1.0 - vLit));
  float core = (2.4 + aSeed * 1.6) * uPixelRatio * (1.0 + 0.5 * vLit) * (1.0 + 0.35 * uLight);
  float size = vPulse >= 0.0 ? ${RIPPLE_PX.toFixed(1)} * uPixelRatio : vLit > 0.0 ? core * 4.0 : core;
  vCore = core / size;
  gl_PointSize = size;
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
uniform float uLight;
varying float vShade;
varying float vCore;
varying float vPulse;
varying float vMatch;
varying float vLit;
varying float vAlpha;

void main() {
  float distanceToCenter = length(gl_PointCoord - 0.5);
  float coreRadius = vCore * 0.5;
  float core = 1.0 - smoothstep(coreRadius * 0.5, coreRadius, distanceToCenter);
  vec3 litColor = mix(vec3(0.2, 0.83, 0.6), vec3(0.75, 0.95, 0.39), vMatch);
  vec3 baseColor = vec3(0.91, 0.94, 0.98) * 0.6;
  float baseAlpha = 0.6;
  if (uLight > 0.5) {
    litColor = mix(vec3(0.0, 0.365, 0.259), vec3(0.024, 0.373, 0.275), vMatch);
    baseColor = mix(vec3(0.431, 0.906, 0.718), vec3(0.016, 0.471, 0.341), vShade);
    baseAlpha = 0.9;
  }
  vec3 color = mix(baseColor, litColor, vLit) * core;
  float alpha = core * mix(baseAlpha, 1.0, vLit);
  float halo = distanceToCenter / max(coreRadius * 2.4, 0.001);
  float glow = vLit * exp(-halo * halo) * (1.0 - smoothstep(0.38, 0.5, distanceToCenter)) * mix(0.6, 0.3, uLight);
  color += (uLight > 0.5 ? vec3(0.204, 0.827, 0.6) : litColor) * glow;
  alpha += glow;
  if (vPulse >= 0.0) {
    float ringRadius = mix(coreRadius, 0.47, vPulse);
    float fade = (1.0 - vPulse) * (1.0 - vPulse);
    float ring = (1.0 - smoothstep(0.0, 0.05, abs(distanceToCenter - ringRadius))) * fade;
    color += (uLight > 0.5 ? vec3(0.016, 0.471, 0.341) : vec3(0.43, 0.91, 0.72)) * ring;
    alpha += ring;
  }
  gl_FragColor = vec4(color * vAlpha, min(alpha, 1.0) * vAlpha);
}
`;

const seededRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
};

const compile = (gl: WebGLRenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
};

const createProgram = (gl: WebGLRenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

const buildAttributes = (count: number) => {
  const random = seededRandom(35);
  const positions = Float32Array.from(SP_POINTS, (value) => value / SP_POINT_GRID);
  const seeds = Float32Array.from({ length: count }, () => random());
  const matches = Float32Array.from({ length: count }, () => (random() < MATCH_SHARE ? 1 : 0));
  // The first frame already shows a state mid-publication: pulses at every stage of their afterglow.
  const pulseStarts = Float32Array.from({ length: count }, () =>
    random() < AFTERGLOW_S / (PUBLISH_MIN_S + PUBLISH_SPREAD_S / 2) / count
      ? -random() * AFTERGLOW_S
      : -100
  );
  return { positions, seeds, matches, pulseStarts };
};

export const SpConstellationScene = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false });
    if (!gl) return;
    const program = createProgram(gl);
    if (!program) return;

    const count = SP_POINTS.length / 2;
    const attributes = buildAttributes(count);
    const buffers: WebGLBuffer[] = [];
    const bind = (name: string, data: Float32Array, size: number, usage: number) => {
      const buffer = gl.createBuffer();
      const location = gl.getAttribLocation(program, name);
      if (!buffer || location < 0) return null;
      buffers.push(buffer);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    gl.useProgram(program);
    bind("aPosition", attributes.positions, 2, gl.STATIC_DRAW);
    bind("aSeed", attributes.seeds, 1, gl.STATIC_DRAW);
    bind("aMatch", attributes.matches, 1, gl.STATIC_DRAW);
    const pulseBuffer = bind("aPulseStart", attributes.pulseStarts, 1, gl.DYNAMIC_DRAW);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      resolution: uniform("uResolution"),
      frame: uniform("uFrame"),
      pointer: uniform("uPointer"),
      pixelRatio: uniform("uPixelRatio"),
      scroll: uniform("uScroll"),
      time: uniform("uTime"),
      light: uniform("uLight"),
    };
    const hero = container.closest("[data-search-variant]");
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    const pixelRatio = Math.min(window.devicePixelRatio, 1.25);
    canvas.style.cssText = "width:100%;height:100%;opacity:0;transition:opacity 0.6s ease";
    container.appendChild(canvas);

    const layout = () => {
      const { clientWidth: width, clientHeight: height } = container;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const fitsHeight = canvas.width / canvas.height > SP_ASPECT;
      const frameWidth = fitsHeight ? canvas.height * 0.9 * SP_ASPECT : canvas.width * 0.92;
      const frameHeight = frameWidth / SP_ASPECT;
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform4f(
        uniforms.frame,
        (canvas.width - frameWidth) / 2,
        (canvas.height - frameHeight) / 2,
        frameWidth,
        frameHeight
      );
      gl.uniform1f(uniforms.pixelRatio, pixelRatio);
    };

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    const onPointerMove = (event: PointerEvent) => {
      target.x = ((event.clientX / window.innerWidth) * 2 - 1) * PARALLAX_PX * pixelRatio;
      target.y = ((event.clientY / window.innerHeight) * 2 - 1) * PARALLAX_PX * pixelRatio;
    };

    const random = seededRandom(Date.now());
    const start = performance.now();
    let nextPublish = 0;
    const render = () => {
      const time = (performance.now() - start) / 1000;
      if (time >= nextPublish && pulseBuffer) {
        nextPublish = time + PUBLISH_MIN_S + random() * PUBLISH_SPREAD_S;
        gl.bindBuffer(gl.ARRAY_BUFFER, pulseBuffer);
        gl.bufferSubData(
          gl.ARRAY_BUFFER,
          Math.floor(random() * count) * 4,
          new Float32Array([time])
        );
      }
      pointer.x += (target.x - pointer.x) * 0.05;
      pointer.y += (target.y - pointer.y) * 0.05;
      gl.uniform2f(uniforms.pointer, pointer.x, pointer.y);
      gl.uniform1f(uniforms.scroll, Math.min(window.scrollY / window.innerHeight, 1));
      gl.uniform1f(uniforms.time, time);
      const isLight = hero?.getAttribute("data-search-variant") === "b";
      gl.uniform1f(uniforms.light, isLight ? 1 : 0);
      gl.blendFunc(gl.ONE, isLight ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);
    };

    let frame = 0;
    let visible = true;
    let lost = false;
    const reducedMotion = prefersReducedMotion();
    let lastFrame = 0;
    const loop = (now: number) => {
      if (now - lastFrame >= 32) {
        lastFrame = now;
        render();
      }
      if (visible && !document.hidden) frame = requestAnimationFrame(loop);
    };
    const resume = () => {
      cancelAnimationFrame(frame);
      if (!lost && !reducedMotion && visible && !document.hidden)
        frame = requestAnimationFrame(loop);
    };
    const onContextLost = () => {
      lost = true;
      cancelAnimationFrame(frame);
      canvas.remove();
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      resume();
    });
    visibility.observe(container);
    const resize = new ResizeObserver(() => {
      layout();
      if (reducedMotion) render();
    });
    resize.observe(container);

    layout();
    render();
    requestAnimationFrame(() => {
      canvas.style.opacity = "1";
    });
    resume();
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", resume);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", resume);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0" />;
};
