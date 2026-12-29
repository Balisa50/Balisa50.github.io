"use client";

import { useEffect, useRef, useState } from "react";
import names from "@/lib/viz/surahs.json";

/**
 * The Qur'an's 6,236 verses, placed by meaning: the coordinates AYAT uses.
 *
 * Plain WebGL. public/data/ayat.bin holds, for every verse, three signed shorts
 * of position, its surah, ayah and place of revelation, and its five nearest
 * verses in meaning. The points turn on the GPU; finding the one under the
 * pointer is a pass over the same matrix here, which takes well under a
 * millisecond for this many. It only runs while it is on screen.
 */
const N = 6236;
const VERT = `attribute vec3 p;attribute float t;uniform vec2 r;uniform vec2 s;uniform float d;varying float v;varying float z;
void main(){float cy=cos(r.x),sy=sin(r.x),cx=cos(r.y),sx=sin(r.y);
vec3 a=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);vec3 b=vec3(a.x,a.y*cx-a.z*sx,a.y*sx+a.z*cx);
float w=1.0/(2.6-b.z);gl_Position=vec4(b.x*w*s.x,b.y*w*s.y,0.0,1.0);gl_PointSize=d*w*2.6;v=t;z=b.z;}`;
const FRAG = `precision mediump float;varying float v;varying float z;uniform vec3 a;uniform vec3 b;uniform float q;
void main(){if(q>0.5){vec2 c=gl_PointCoord-0.5;if(dot(c,c)>0.25)discard;}
float f=0.38+0.62*smoothstep(-0.9,0.9,z);gl_FragColor=vec4((v>0.5?b:a)*f,1.0)*1.0;}`;

interface Verse {
  i: number;
  near: number[];
}

export function VerseMap() {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const api = useRef<{ random: () => void } | null>(null);
  const [verse, setVerse] = useState<Verse | null>(null);
  const [data, setData] = useState<{ ref: (i: number) => string } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = host.current;
    const cv = canvas.current;
    if (!box || !cv) return;
    let stop = false;
    let cleanup = () => {};

    const start = async () => {
      const gl = cv.getContext("webgl", { antialias: true, alpha: false });
      if (!gl) return setFailed(true);
      let buf: ArrayBuffer;
      try {
        const r = await fetch("/data/ayat.bin");
        if (!r.ok) throw 0;
        buf = await r.arrayBuffer();
      } catch {
        return setFailed(true);
      }
      if (stop) return;
      const pos = new Int16Array(buf, 0, N * 3);
      const meta = new Uint16Array(buf, N * 6, N * 2);
      const near = new Uint16Array(buf, N * 10, N * 5);
      const kind = new Float32Array(N).map((_, i) => meta[i * 2] & 1);
      setData({ ref: (i) => `${names[(meta[i * 2] >> 1) - 1]} ${meta[i * 2] >> 1}:${meta[i * 2 + 1]}` });

      const sh = (type: number, src: string) => {
        const o = gl.createShader(type)!;
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
      };
      const pr = gl.createProgram()!;
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return setFailed(true);
      gl.useProgram(pr);
      const ap = gl.getAttribLocation(pr, "p");
      const at = gl.getAttribLocation(pr, "t");
      const u = (n: string) => gl.getUniformLocation(pr, n);
      const [ur, us, ud, ua, ub, uq] = ["r", "s", "d", "a", "b", "q"].map(u);
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      const tb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, tb);
      gl.bufferData(gl.ARRAY_BUFFER, kind, gl.STATIC_DRAW);
      const lb = gl.createBuffer();
      gl.enableVertexAttribArray(ap);

      const css = getComputedStyle(box);
      const col = (n: string) => css.getPropertyValue(n).trim().split(/\s+/).map((c) => Number(c) / 255) as [number, number, number];
      const [bg, here, there, ink] = ["--bg", "--here", "--elsewhere", "--ink"].map(col);

      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let ry = 0.5;
      let rx = -0.25;
      let vy = still ? 0 : 0.0016;
      let sel = -1;
      let sx = 1;
      let sy = 1;
      let w = 1;
      let h = 1;
      let dpr = 1;
      const project = (i: number) => {
        const [a, b, c] = [pos[i * 3] / 32767, pos[i * 3 + 1] / 32767, pos[i * 3 + 2] / 32767];
        const cy = Math.cos(ry), sY = Math.sin(ry), cx = Math.cos(rx), sX = Math.sin(rx);
        const x1 = a * cy + c * sY;
        const z1 = -a * sY + c * cy;
        const y2 = b * cx - z1 * sX;
        const z2 = b * sX + z1 * cx;
        const k = 1 / (2.6 - z2);
        return [(x1 * k * sx * 0.5 + 0.5) * w, (0.5 - y2 * k * sy * 0.5) * h, z2];
      };
      const size = () => {
        dpr = Math.min(devicePixelRatio || 1, 2);
        w = box.clientWidth;
        h = box.clientHeight;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        const m = Math.min(w, h * 1.5) * 2.1;
        sx = (m / w) * 2.5;
        sy = (m / h) * 2.5;
      };
      const pick = (i: number) => {
        sel = i;
        const ns = [...near.subarray(i * 5, i * 5 + 5)].filter((n) => n < N);
        setVerse({ i, near: ns });
        const l = new Float32Array(ns.length * 6);
        ns.forEach((n, k) => {
          for (let d = 0; d < 3; d++) {
            l[k * 6 + d] = pos[i * 3 + d] / 32767;
            l[k * 6 + 3 + d] = pos[n * 3 + d] / 32767;
          }
        });
        gl.bindBuffer(gl.ARRAY_BUFFER, lb);
        gl.bufferData(gl.ARRAY_BUFFER, l, gl.DYNAMIC_DRAW);
        wake();
      };
      const draw = () => {
        gl.clearColor(bg[0], bg[1], bg[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(ur, ry, rx);
        gl.uniform2f(us, sx, sy);
        gl.uniform1f(ud, (w < 640 ? 3 : 4.6) * dpr);
        gl.uniform3fv(ua, here);
        gl.uniform3fv(ub, there);
        gl.uniform1f(uq, 1);
        gl.bindBuffer(gl.ARRAY_BUFFER, vb);
        gl.vertexAttribPointer(ap, 3, gl.SHORT, true, 0, 0);
        gl.enableVertexAttribArray(at);
        gl.bindBuffer(gl.ARRAY_BUFFER, tb);
        gl.vertexAttribPointer(at, 1, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.POINTS, 0, N);
        if (sel >= 0) {
          gl.disableVertexAttribArray(at);
          gl.vertexAttrib1f(at, 0);
          gl.uniform3fv(ua, ink);
          gl.bindBuffer(gl.ARRAY_BUFFER, lb);
          gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 0, 0);
          gl.uniform1f(uq, 0);
          gl.drawArrays(gl.LINES, 0, 10);
          gl.uniform1f(uq, 1);
          gl.uniform1f(ud, (w < 640 ? 7 : 9) * dpr);
          gl.drawArrays(gl.POINTS, 0, 10);
          const [px, py] = project(sel);
          if (tag.current) {
            const left = px > w * 0.62;
            tag.current.style.transform = `translate(${Math.max(8, Math.min(w - 8, px + (left ? -14 : 14)))}px,${Math.max(8, py - 14)}px) translate(${left ? "-100%" : "0"},0)`;
          }
        }
      };

      let raf = 0;
      let seen = false;
      let drag = false;
      const loop = () => {
        raf = 0;
        if (!seen || document.hidden) return;
        if (!drag) ry += vy;
        draw();
        if (vy || drag) raf = requestAnimationFrame(loop);
      };
      function wake() {
        if (!raf) raf = requestAnimationFrame(loop);
      }
      const io = new IntersectionObserver(([e]) => {
        seen = e.isIntersecting;
        if (seen) wake();
      });
      io.observe(box);
      const ro = new ResizeObserver(() => {
        size();
        wake();
      });
      ro.observe(box);
      size();

      let lx = 0;
      let ly = 0;
      let moved = 0;
      const nearest = (cx: number, cy: number, reach: number) => {
        const r = cv.getBoundingClientRect();
        let best = -1;
        let bd = reach * reach;
        for (let i = 0; i < N; i++) {
          const [px, py, z] = project(i);
          const d = (px - (cx - r.left)) ** 2 + (py - (cy - r.top)) ** 2 - z * 12;
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        return best;
      };
      const down = (e: PointerEvent) => {
        drag = true;
        moved = 0;
        lx = e.clientX;
        ly = e.clientY;
        cv.setPointerCapture(e.pointerId);
        wake();
      };
      let last = 0;
      const move = (e: PointerEvent) => {
        if (drag) {
          moved += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly);
          ry += (e.clientX - lx) * 0.006;
          if (e.pointerType === "mouse") rx = Math.max(-1.3, Math.min(1.3, rx + (e.clientY - ly) * 0.005));
          lx = e.clientX;
          ly = e.clientY;
          wake();
        } else if (e.pointerType === "mouse" && e.timeStamp - last > 60) {
          last = e.timeStamp;
          const i = nearest(e.clientX, e.clientY, 14);
          if (i >= 0 && i !== sel) pick(i);
        }
      };
      const up = (e: PointerEvent) => {
        if (drag && moved < 6) {
          const i = nearest(e.clientX, e.clientY, 28);
          if (i >= 0) pick(i);
        }
        drag = false;
      };
      cv.addEventListener("pointerdown", down);
      cv.addEventListener("pointermove", move);
      cv.addEventListener("pointerup", up);
      cv.addEventListener("pointercancel", up);
      api.current = { random: () => pick(Math.floor(Math.random() * N)) };
      // Open on the Verse of the Throne, 2:255.
      for (let i = 0; i < N; i++) if (meta[i * 2] >> 1 === 2 && meta[i * 2 + 1] === 255) pick(i);

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        cv.removeEventListener("pointerdown", down);
        cv.removeEventListener("pointermove", move);
        cv.removeEventListener("pointerup", up);
        cv.removeEventListener("pointercancel", up);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      };
    };

    // Nothing is fetched until the map is close.
    const gate = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        gate.disconnect();
        start();
      },
      { rootMargin: "600px" }
    );
    gate.observe(box);
    return () => {
      stop = true;
      gate.disconnect();
      cleanup();
    };
  }, []);

  return (
    <figure>
      <div ref={host} className="relative h-[24rem] sm:h-[min(78svh,46rem)] sm:min-h-[24rem] touch-pan-y overflow-hidden">
        {failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/figures/ayat-cloud.png" alt="The verses as a cloud of points, coloured by place of revelation" className="h-full w-full object-contain" />
        ) : (
          <>
            <canvas ref={canvas} className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" role="img" aria-label="The 6,236 verses of the Qur'an as points in three dimensions, near one another when their meaning is close" />
            {verse && data && (
              <div ref={tag} aria-hidden="true" className="ui pointer-events-none absolute left-0 top-0 whitespace-nowrap bg-ink px-2 py-1 text-[0.9375rem] font-semibold text-background">
                {data.ref(verse.i)}
              </div>
            )}
          </>
        )}
      </div>
      <figcaption className="mx-auto grid w-full max-w-shell grid-cols-1 gap-x-12 gap-y-3 px-5 sm:px-10 lg:grid-cols-12">
        <p className="min-h-[3.2em] text-[1.0625rem] text-text-secondary lg:col-span-8" aria-live="polite">
          {verse && data ? (
            <>Closest in meaning to <span className="ui font-semibold text-ink">{data.ref(verse.i)}</span>: {verse.near.map(data.ref).join(", ")}.</>
          ) : (
            "Drag to turn it. Point at a verse to see the five closest to it in meaning."
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 lg:col-span-4 lg:justify-end">
          <span className="ui flex items-center gap-2 text-[0.9375rem]"><span className="h-3 w-3 rounded-full bg-here" />Meccan</span>
          <span className="ui flex items-center gap-2 text-[0.9375rem]"><span className="h-3 w-3 rounded-full bg-elsewhere" />Medinan</span>
          <button type="button" className="seg" onClick={() => api.current?.random()}>Another verse</button>
        </div>
      </figcaption>
    </figure>
  );
}
