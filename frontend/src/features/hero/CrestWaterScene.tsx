import { useEffect, useRef } from 'react';
import type { CrestPalette } from './palettes';

const MAX_RIPPLES = 8;

const VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_motion;
uniform vec3 u_skyTop;
uniform vec3 u_skyMid;
uniform vec3 u_skyHorizon;
uniform vec3 u_waterDeep;
uniform vec3 u_waterShallow;
uniform vec3 u_ringColor;
uniform vec4 u_ripples[${MAX_RIPPLES}]; // xy = uv pos, z = start time, w = strength

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

vec3 evalSky(vec2 uv, float horizonY) {
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  float h = clamp((uv.y - horizonY) / max(1.0 - horizonY, 0.001), 0.0, 1.0);

  vec3 col = mix(u_skyHorizon, u_skyMid, smoothstep(0.0, 0.38, h));
  col = mix(col, u_skyTop, smoothstep(0.28, 0.96, h));

  // Soft sunset haze along horizon
  vec2 sunUv = vec2((uv.x - 0.5) * aspect, uv.y - horizonY);
  float sunDist = length(sunUv);
  col += u_ringColor * 0.24 * exp(-sunDist * 3.4);
  col += u_skyHorizon * 0.32 * exp(-abs(uv.y - horizonY) * 18.0);

  // Subtle wispy horizon clouds
  float cloud = noise(vec2(uv.x * 4.5 + u_time * 0.012 * u_motion, uv.y * 11.0));
  cloud *= smoothstep(0.02, 0.22, h) * (1.0 - smoothstep(0.32, 0.72, h));
  col += u_ringColor * cloud * 0.08;

  // Thin luminous ring centered on the horizon
  float ringRadius = min(0.30, 0.22 * aspect + 0.08);
  float ringDist = abs(length(sunUv) - ringRadius);
  float ringCore = exp(-ringDist * 260.0);
  float ringGlow = exp(-ringDist * 28.0) * 0.42;
  float ringFade = smoothstep(-0.02, 0.04, uv.y - horizonY);
  col += u_ringColor * (ringCore * 1.15 + ringGlow) * ringFade;

  return col;
}

void main() {
  float horizonY = 0.44;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 uv = v_uv;

  if (uv.y >= horizonY) {
    vec3 sky = evalSky(uv, horizonY);
    // Subtle atmospheric vignette
    float vig = 1.0 - 0.28 * pow(length((uv - 0.5) * vec2(1.05, 0.95)), 2.0);
    gl_FragColor = vec4(sky * vig, 1.0);
    return;
  }

  // Water region below horizon
  float depth = clamp((horizonY - uv.y) / max(horizonY, 0.001), 0.0, 1.0);
  float persp = 1.0 / (depth + 0.075);

  vec2 wCoord = vec2((uv.x - 0.5) * aspect * persp * 0.65, persp * 0.55);

  // Slow ambient concentric ripples radiating from center
  float centerDist = length(vec2((uv.x - 0.5) * aspect, (horizonY - uv.y) * 2.1));
  float ambientRing = sin(centerDist * 26.0 - u_time * 1.25 * u_motion) * exp(-centerDist * 1.8) * 0.014;

  // Procedural multi-layer waves
  float waveA = noise(wCoord * vec2(2.6, 5.2) + vec2(0.0, u_time * 0.16 * u_motion));
  float waveB = noise(wCoord * vec2(5.4, 9.8) - vec2(u_time * 0.10 * u_motion, u_time * 0.22 * u_motion));
  float wave = (waveA * 0.6 + waveB * 0.4 - 0.5) * 0.028 * (0.35 + depth * 0.85);

  // Interactive pointer/click wakes
  float wake = 0.0;
  float wakeHighlight = 0.0;
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 rp = u_ripples[i];
    if (rp.w > 0.001) {
      float age = u_time - rp.z;
      if (age >= 0.0 && age < 4.5) {
        vec2 dp = (uv - rp.xy) * vec2(aspect, 1.9);
        float d = length(dp);
        float front = age * 0.26;
        float envelope = exp(-pow((d - front) * 14.0, 2.0)) * exp(-age * 0.85) * rp.w;
        float osc = sin((d - front) * 58.0);
        wake += osc * envelope * 0.028;
        wakeHighlight += max(0.0, osc) * envelope * 0.36;
      }
    }
  }

  float dispX = (wave + ambientRing + wake) * 0.72;
  float dispY = (wave * 1.1 + ambientRing * 1.4 + wake * 1.25) * 0.58;

  // Planar mirrored sky reflection
  vec2 reflUv = vec2(clamp(uv.x + dispX, 0.0, 1.0), clamp(horizonY + (horizonY - uv.y) + dispY, horizonY + 0.001, 0.999));
  vec3 refl = evalSky(reflUv, horizonY);

  // Subtle reflected card glow sitting at center horizon
  vec2 cardReflUv = vec2((uv.x - 0.5 + dispX * 1.8) * aspect, (horizonY - uv.y) * 1.55);
  float cardGlow = exp(-length(cardReflUv * vec2(1.8, 2.3)) * 3.8);
  refl += u_ringColor * cardGlow * 0.20 * (1.0 - depth * 0.5);

  // Fresnel blending between deep water and sky reflection
  float fresnel = pow(1.0 - depth, 2.2) * 0.76 + 0.16;
  vec3 waterBase = mix(u_waterShallow, u_waterDeep, smoothstep(0.0, 0.78, depth));
  vec3 col = mix(waterBase, refl, fresnel);

  // Fine horizontal shimmer glints on crests
  float shimmer = smoothstep(0.60, 0.95, waveA * 0.55 + waveB * 0.45);
  float sunAlign = exp(-abs(uv.x - 0.5) * aspect * 3.2);
  col += u_ringColor * shimmer * sunAlign * (0.28 * (1.0 - depth * 0.65));

  // Crisp glowing horizon waterline
  float horizonLine = exp(-abs(uv.y - horizonY) * 165.0);
  col += u_ringColor * horizonLine * 0.65;

  // Interactive wake specular highlight
  col += u_ringColor * wakeHighlight;

  // Atmospheric vignette
  float vig = 1.0 - 0.34 * pow(length((uv - 0.5) * vec2(1.05, 1.0)), 2.0);
  gl_FragColor = vec4(col * vig, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function lerpVec3(a: [number, number, number], b: [number, number, number], t: number): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

interface Ripple {
  x: number;
  y: number;
  start: number;
  strength: number;
}

export function CrestWaterScene({ palette }: { palette: CrestPalette }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetPaletteRef = useRef<CrestPalette>(palette);
  const ripplesRef = useRef<Ripple[]>([]);
  const lastMoveRippleRef = useRef(0);
  const timeRef = useRef(0);

  useEffect(() => {
    targetPaletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      res: gl.getUniformLocation(program, 'u_resolution'),
      time: gl.getUniformLocation(program, 'u_time'),
      motion: gl.getUniformLocation(program, 'u_motion'),
      skyTop: gl.getUniformLocation(program, 'u_skyTop'),
      skyMid: gl.getUniformLocation(program, 'u_skyMid'),
      skyHorizon: gl.getUniformLocation(program, 'u_skyHorizon'),
      waterDeep: gl.getUniformLocation(program, 'u_waterDeep'),
      waterShallow: gl.getUniformLocation(program, 'u_waterShallow'),
      ringColor: gl.getUniformLocation(program, 'u_ringColor'),
      ripples: gl.getUniformLocation(program, 'u_ripples'),
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motionFactor = reducedMotion ? 0.15 : 1.0;

    // Smoothly interpolated color state
    let curSkyTop: [number, number, number] = [...targetPaletteRef.current.skyTop];
    let curSkyMid: [number, number, number] = [...targetPaletteRef.current.skyMid];
    let curSkyHorizon: [number, number, number] = [...targetPaletteRef.current.skyHorizon];
    let curWaterDeep: [number, number, number] = [...targetPaletteRef.current.waterDeep];
    let curWaterShallow: [number, number, number] = [...targetPaletteRef.current.waterShallow];
    let curRingColor: [number, number, number] = [...targetPaletteRef.current.ringColor];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const rippleArray = new Float32Array(MAX_RIPPLES * 4);
    let rafId = 0;
    const startMs = performance.now();

    const render = (now: number) => {
      const t = (now - startMs) / 1000;
      timeRef.current = t;

      const target = targetPaletteRef.current;
      const blend = 0.055;
      curSkyTop = lerpVec3(curSkyTop, target.skyTop, blend);
      curSkyMid = lerpVec3(curSkyMid, target.skyMid, blend);
      curSkyHorizon = lerpVec3(curSkyHorizon, target.skyHorizon, blend);
      curWaterDeep = lerpVec3(curWaterDeep, target.waterDeep, blend);
      curWaterShallow = lerpVec3(curWaterShallow, target.waterShallow, blend);
      curRingColor = lerpVec3(curRingColor, target.ringColor, blend);

      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, t);
      gl.uniform1f(uniforms.motion, motionFactor);
      gl.uniform3fv(uniforms.skyTop, curSkyTop);
      gl.uniform3fv(uniforms.skyMid, curSkyMid);
      gl.uniform3fv(uniforms.skyHorizon, curSkyHorizon);
      gl.uniform3fv(uniforms.waterDeep, curWaterDeep);
      gl.uniform3fv(uniforms.waterShallow, curWaterShallow);
      gl.uniform3fv(uniforms.ringColor, curRingColor);

      const ripples = ripplesRef.current;
      rippleArray.fill(0);
      for (let i = 0; i < MAX_RIPPLES && i < ripples.length; i += 1) {
        const r = ripples[i];
        rippleArray[i * 4] = r.x;
        rippleArray[i * 4 + 1] = r.y;
        rippleArray[i * 4 + 2] = r.start;
        rippleArray[i * 4 + 3] = r.strength;
      }
      gl.uniform4fv(uniforms.ripples, rippleArray);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const spawnRipple = (clientX: number, clientY: number, strength: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) / Math.max(rect.width, 1);
    const y = 1.0 - (clientY - rect.top) / Math.max(rect.height, 1);
    if (y > 0.45) return; // ripples only appear on water surface

    const list = ripplesRef.current;
    list.unshift({ x, y, start: timeRef.current, strength });
    if (list.length > MAX_RIPPLES) {
      list.length = MAX_RIPPLES;
    }
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastMoveRippleRef.current < 160) return;
      lastMoveRippleRef.current = now;
      spawnRipple(e.clientX, e.clientY, 0.55);
    };
    const handleDown = (e: PointerEvent) => {
      spawnRipple(e.clientX, e.clientY, 1.05);
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block"
      style={{
        background: `linear-gradient(180deg, rgb(${palette.skyTop.map((v) => Math.round(v * 255)).join(',')}) 0%, rgb(${palette.skyHorizon.map((v) => Math.round(v * 255)).join(',')}) 56%, rgb(${palette.waterDeep.map((v) => Math.round(v * 255)).join(',')}) 100%)`,
      }}
    />
  );
}
