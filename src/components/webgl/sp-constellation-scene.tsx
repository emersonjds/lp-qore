"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/motion-preferences";
import { SP_ASPECT, SP_MUNICIPALITY_POINTS, SP_POINT_GRID } from "./sp-points";

const MATCH_COUNT = 24;
const PUBLISH_EVERY_S = 0.6;
const PULSE_S = 1.6;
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
varying float vCore;
varying float vPulse;
varying float vMatch;
varying float vAlpha;

void main() {
  float scale = 1.0 + uScroll * 0.35;
  vec2 center = uFrame.xy + uFrame.zw * 0.5;
  vec2 position = center + (aPosition - 0.5) * uFrame.zw * scale + uPointer * (0.5 + aSeed);
  vec2 clip = position / uResolution * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);

  float age = uTime - aPulseStart;
  vPulse = age >= 0.0 && age < ${PULSE_S.toFixed(1)} ? age / ${PULSE_S.toFixed(1)} : -1.0;
  vMatch = aMatch;
  vAlpha = aMatch > 0.5 ? 1.0 : mix(1.0, 0.15, uScroll);
  float base = (2.0 + aSeed * 2.0) * uPixelRatio;
  float size = vPulse >= 0.0 ? base * 4.0 : aMatch > 0.5 ? base * 3.0 : base;
  vCore = base / size;
  gl_PointSize = size;
}
`;

const FRAGMENT_SHADER = `
precision mediump float;
varying float vCore;
varying float vPulse;
varying float vMatch;
varying float vAlpha;

void main() {
  float distanceToCenter = length(gl_PointCoord - 0.5);
  float coreRadius = vCore * 0.5;
  float core = 1.0 - smoothstep(coreRadius * 0.55, coreRadius, distanceToCenter);
  vec3 coreColor = mix(vec3(0.91, 0.94, 0.98) * 0.35, vec3(0.75, 0.95, 0.39), vMatch);
  vec3 color = coreColor * core;
  float alpha = core * mix(0.35, 1.0, vMatch);
  float glow = vMatch * exp(-distanceToCenter * distanceToCenter * 24.0) * 0.45;
  color += vec3(0.75, 0.95, 0.39) * glow;
  alpha += glow;
  if (vPulse >= 0.0) {
    float ringRadius = mix(coreRadius, 0.48, vPulse);
    float ring = (1.0 - smoothstep(0.0, 0.06, abs(distanceToCenter - ringRadius))) * (1.0 - vPulse);
    color += vec3(0.2, 0.83, 0.6) * ring;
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
  const positions = new Float32Array(count * 2);
  const seeds = new Float32Array(count);
  const matches = new Float32Array(count);
  SP_MUNICIPALITY_POINTS.forEach((value, index) => {
    positions[index] = value / SP_POINT_GRID;
  });
  seeds.forEach((_, index) => {
    seeds[index] = random();
  });
  let lit = 0;
  while (lit < MATCH_COUNT) {
    const index = Math.floor(random() * count);
    if (matches[index] === 0) {
      matches[index] = 1;
      lit += 1;
    }
  }
  return { positions, seeds, matches, pulseStarts: new Float32Array(count).fill(-100) };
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

    const count = SP_MUNICIPALITY_POINTS.length / 2;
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
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);

    const pixelRatio = Math.min(window.devicePixelRatio, 1.25);
    canvas.style.cssText = "width:100%;height:100%;opacity:0;transition:opacity 1.6s ease";
    container.appendChild(canvas);

    const layout = () => {
      const { clientWidth: width, clientHeight: height } = container;
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      const fitsHeight = canvas.width / canvas.height > SP_ASPECT;
      const frameWidth = fitsHeight ? canvas.height * 0.8 * SP_ASPECT : canvas.width * 0.86;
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
        nextPublish = time + PUBLISH_EVERY_S;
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
