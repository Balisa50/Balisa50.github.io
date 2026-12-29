"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import pop from "@/lib/viz/pop.json";

/**
 * The opening picture, drawn live.
 *
 * Twenty-four thousand points travel from 1962 to 2074. Up to the 2024 census
 * they share one path, The Gambia's estimated population. After it each one
 * takes its own future out of the thousand simulated in the projection
 * repository (public/data/futures.bin). They pass behind a
 * photograph that is lit in the same shader, from a map of which way every part
 * of the face points, by a light that follows the pointer.
 *
 * Without WebGL, or with reduced motion, the still picture underneath stays.
 */
export const COUNT = 24000;
export const MOST = 120000;

/** What the "Look inside" panel can change while it runs, and what it reads back. */
export interface Engine {
  points: number;
  view: 0 | 1 | 2;
  fps: number;
  running: boolean;
}
const FROM = 1962;
const SPLIT = 2024;
const TO = 2074;

const FLOW_V = `
precision highp float;
attribute vec4 a;attribute vec4 b;attribute vec4 c;attribute float seed;
uniform float past[12];uniform float time;uniform vec2 size;uniform vec2 ptr;uniform float dpr;uniform float open;
varying float glow;varying float heat;
float pick(float i){
  float h[12];h[0]=a.x;h[1]=a.y;h[2]=a.z;h[3]=a.w;h[4]=b.x;h[5]=b.y;h[6]=b.z;h[7]=b.w;h[8]=c.x;h[9]=c.y;h[10]=c.z;h[11]=c.z;
  float v=0.;for(int k=0;k<11;k++){float f=clamp(1.-abs(i-float(k)),0.,1.);v+=f*h[k];}return v;}
float before(float i){float v=0.;for(int k=0;k<12;k++){float f=clamp(1.-abs(i-float(k)),0.,1.);v+=f*past[k];}return v;}
void main(){
  float speed=.018+.022*fract(seed*7.31);
  float t=fract(c.w+time*speed);
  float s=${((SPLIT - FROM) / (TO - FROM)).toFixed(4)};
  float v=t<s?before(t/s*11.):pick((t-s)/(1.-s)*10.);
  float spread=t<s?.05+.12*(1.-t/s):.05;
  v+=(fract(seed*13.7)-.5)*(fract(seed*3.1)-.2)*spread*3.;
  vec2 p=vec2(t*2.-1.,v*.50-1.62);
  vec2 q=(p-ptr)*vec2(size.x/size.y,1.);float d=length(q);
  p+=normalize(q+.0001)*.10*exp(-d*d*14.)*vec2(size.y/size.x,1.);
  gl_Position=vec4(p,0.,1.);
  float near=smoothstep(.55,0.,d);
  float shown=smoothstep(open+.02,open-.06,t);
  heat=smoothstep(s-.02,s+.10,t)*step(.30,fract(seed*11.3));
  glow=(.24+.6*pow(fract(seed*9.17),6.)+.35*near)*shown*(t<s?.9:1.);
  gl_PointSize=dpr*(1.1+2.3*pow(fract(seed*9.17),5.)+near*.8);
}`;
const FLOW_F = `precision mediump float;varying float glow;varying float heat;void main(){vec2 c=gl_PointCoord-.5;float r=length(c)*2.;if(r>1.)discard;vec3 tint=mix(vec3(1.,.985,.96),vec3(1.55,.10,.09),heat);gl_FragColor=vec4(tint*glow*(1.-r*r),1.);}`;

const FACE_V = `attribute vec2 p;uniform vec4 box;varying vec2 uv;void main(){uv=vec2(p.x,1.-p.y);gl_Position=vec4(box.xy+p*box.zw,0.,1.);}`;
const FACE_F = `precision highp float;varying vec2 uv;uniform sampler2D photo;uniform sampler2D dir;uniform vec3 light;uniform float up;uniform float view;
void main(){
  vec4 t=texture2D(photo,uv);if(t.a<.004)discard;
  vec3 g=vec3(t.r);vec3 n=normalize(texture2D(dir,uv).rgb*vec3(2.,2.,1.)-vec3(1.,1.,0.));
  vec2 here=vec2(uv.x-.5,.5-uv.y);
  vec3 l=normalize(vec3(light.xy-here,light.z));
  float key=max(dot(n,l),0.);float reach=1./(1.+1.1*dot(light.xy-here,light.xy-here));
  vec3 back=normalize(vec3(1.,.35,.12));float edge=pow(1.-n.z,1.7)*max(dot(n,back),0.);
  vec3 col=g*(.10+1.75*key*reach)+edge*vec3(1.25,.05,.07)*(.42+1.3*g);
  if(view>1.5)col=texture2D(dir,uv).rgb*vec3(1.,1.,.8);else if(view>.5)col=vec3(.10+1.5*key*reach)+edge*vec3(1.25,.05,.07);
  col*=up;gl_FragColor=vec4(col*t.a+vec3(.0353,.0353,.0392)*t.a,t.a);
}`;

export function Aura({ engine }: { engine: RefObject<Engine> }) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const box = host.current;
    const cv = canvas.current;
    if (!box || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let off = false;
    let stop = () => {};

    (async () => {
      const gl = cv.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
      if (!gl) return;
      const image = (src: string) =>
        new Promise<HTMLImageElement>((ok, no) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = src;
        });
      let photo: HTMLImageElement, dir: HTMLImageElement, raw: ArrayBuffer;
      try {
        [photo, dir, raw] = await Promise.all([
          image("/img/portrait.webp"),
          image("/img/portrait-normal.webp"),
          fetch("/data/futures.bin").then((r) => (r.ok ? r.arrayBuffer() : Promise.reject()))
        ]);
      } catch {
        return;
      }
      if (off) return;

      const program = (vs: string, fs: string) => {
        const p = gl.createProgram()!;
        for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
          const o = gl.createShader(t)!;
          gl.shaderSource(o, s);
          gl.compileShader(o);
          gl.attachShader(p, o);
        }
        gl.linkProgram(p);
        return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
      };
      const flow = program(FLOW_V, FLOW_F);
      const face = program(FACE_V, FACE_F);
      if (!flow || !face) return;

      // One row per point: its eleven future values, where it starts, a seed.
      const futures = new Uint16Array(raw);
      const crowd = (n: number) => {
        const rows = new Float32Array(n * 13);
        for (let i = 0; i < n; i++) {
          const path = i % 1000;
          for (let k = 0; k < 11; k++) rows[i * 13 + k] = futures[path * 11 + k] / 10000;
          rows[i * 13 + 11] = Math.random();
          rows[i * 13 + 12] = Math.random() * 97 + 1;
        }
        return rows;
      };
      let held = COUNT;
      const hist = new Map(pop.hist as [number, number][]);
      const past = Float32Array.from({ length: 12 }, (_, k) => {
        const y = FROM + (k / 11) * (SPLIT - FROM);
        return k === 11 ? pop.med[0] : hist.get(Math.round(y)) ?? pop.med[0];
      });
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, crowd(held), gl.STATIC_DRAW);
      const quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);

      const texture = (unit: number, img: HTMLImageElement) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
        for (const f of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, f, gl.LINEAR);
      };
      texture(0, photo);
      texture(1, dir);

      const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
      const A = (p: WebGLProgram, n: string) => gl.getAttribLocation(p, n);
      gl.useProgram(flow);
      gl.uniform1fv(U(flow, "past"), past);
      gl.useProgram(face);
      gl.uniform1i(U(face, "photo"), 0);
      gl.uniform1i(U(face, "dir"), 1);
      const fu = { time: U(flow, "time"), size: U(flow, "size"), ptr: U(flow, "ptr"), dpr: U(flow, "dpr"), open: U(flow, "open") };
      const fa = [A(flow, "a"), A(flow, "b"), A(flow, "c"), A(flow, "seed")];
      const pu = { box: U(face, "box"), light: U(face, "light"), up: U(face, "up"), view: U(face, "view") };
      const pa = A(face, "p");

      let w = 1, h = 1, dpr = 1, rect = [0, 0, 1, 1];
      // Drops in steps on machines that cannot keep up, so the motion stays smooth.
      let sharp = 1;
      let slow = 0;
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 1.75) * sharp;
        w = box.clientWidth;
        h = box.clientHeight;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        // The photograph stands on the lower part of the screen, centred.
        const ph = w < 640 ? Math.min(h * 0.72, (w * 1.3 * 1386) / 1100) : h * 0.9;
        const pw = (ph * 1100) / 1386;
        const top = w < 640 ? h * 0.13 : h * 0.085;
        rect = [-pw / w, 1 - (2 * (top + ph)) / h, (2 * pw) / w, (2 * ph) / h];
      };
      size();
      const ro = new ResizeObserver(size);
      ro.observe(box);

      let tx = 0.55, ty = 0.42, lx = 1.2, ly = 0.7, px = 9, py = 9, touched = false;
      const move = (e: PointerEvent) => {
        const r = box.getBoundingClientRect();
        if (e.clientY > r.bottom) return;
        touched = true;
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2.1;
        ty = (0.42 - (e.clientY - r.top) / r.height) * 1.9;
        px = ((e.clientX - r.left) / r.width) * 2 - 1;
        py = 1 - ((e.clientY - r.top) / r.height) * 2;
      };
      addEventListener("pointermove", move, { passive: true });

      const particles = (now: number, open: number) => {
        gl.useProgram(flow);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        // The full crowd is only built if someone asks for it.
        if (engine.current.points > held) {
          held = MOST;
          gl.bufferData(gl.ARRAY_BUFFER, crowd(held), gl.STATIC_DRAW);
        }
        fa.forEach((l, i) => {
          gl.enableVertexAttribArray(l);
          gl.vertexAttribPointer(l, i === 3 ? 1 : 4, gl.FLOAT, false, 52, i * 16);
        });
        gl.uniform1f(fu.time, now);
        gl.uniform2f(fu.size, w, h);
        gl.uniform2f(fu.ptr, px, py);
        gl.uniform1f(fu.dpr, dpr);
        gl.uniform1f(fu.open, open);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.drawArrays(gl.POINTS, 0, Math.min(held, engine.current.points));
        fa.forEach((l) => gl.disableVertexAttribArray(l));
      };

      let raf = 0;
      let seen = true;
      const t0 = performance.now();
      let since = t0;
      let frames = 0;
      const frame = (ms: number) => {
        raf = 0;
        if (!seen || document.hidden) return;
        const now = (ms - t0) / 1000;
        // Coming back from another tab or further down the page is not slowness.
        if (ms - since > 1500) {
          since = ms;
          frames = 0;
        }
        frames++;
        if (ms - since > 500) {
          engine.current.fps = Math.round((frames * 1000) / (ms - since));
          slow = engine.current.fps < 28 && engine.current.points <= COUNT ? slow + 1 : 0;
          if (slow > 2 && sharp > 0.45) {
            sharp *= 0.75;
            slow = 0;
            size();
          }
          since = ms;
          frames = 0;
        }
        // Until someone moves, the light drifts by itself.
        if (!touched) {
          tx = 0.75 * Math.cos(now * 0.45 + 0.4);
          ty = 0.3 + 0.18 * Math.sin(now * 0.6);
        }
        lx += (tx - lx) * 0.06;
        ly += (ty - ly) * 0.06;
        const ease = (a: number, b: number) => {
          const k = Math.max(0, Math.min(1, (now - a) / b));
          return 1 - Math.pow(1 - k, 3);
        };
        const open = ease(0, 3) * 1.08;
        gl.clearColor(0.0353, 0.0353, 0.0392, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        particles(now, open);
        gl.useProgram(face);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.enableVertexAttribArray(pa);
        gl.vertexAttribPointer(pa, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4f(pu.box, rect[0], rect[1], rect[2], rect[3]);
        gl.uniform3f(pu.light, lx, ly, 0.62);
        gl.uniform1f(pu.view, engine.current.view);
        gl.uniform1f(pu.up, ease(0.15, 1.8));
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.disableVertexAttribArray(pa);
        raf = requestAnimationFrame(frame);
      };
      const wake = () => {
        if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame);
      };
      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        wake();
      });
      io.observe(box);
      document.addEventListener("visibilitychange", wake);
      setLive(true);
      engine.current.running = true;
      wake();
      stop = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        removeEventListener("pointermove", move);
        document.removeEventListener("visibilitychange", wake);
      };
    })();

    return () => {
      off = true;
      stop();
    };
  }, [engine]);

  return (
    <div ref={host} className="absolute inset-0">
      {/* The still version: first paint, and all there is without WebGL. */}
      <div className={`absolute inset-0 transition-opacity duration-500 ${live ? "opacity-0" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/portrait.webp" alt="" fetchPriority="high" className="absolute left-1/2 top-[13%] h-[72%] w-auto max-w-none -translate-x-1/2 sm:top-[8.5%] sm:h-[90%]" />
      </div>
      <canvas ref={canvas} role="img" aria-label="Abdoulie Balisa, with the population of The Gambia flowing past as points that split into a thousand simulated futures" className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${live ? "" : "opacity-0"}`} />
    </div>
  );
}
