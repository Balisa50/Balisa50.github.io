"use client";

import { useEffect, useRef } from "react";

/**
 * My photograph with a light behind it. The rays are worked out, not painted:
 * from every point on the page a line is walked back to the light, and my
 * outline blocks it where it passes. They are drawn small, then enlarged.
 * On each page the light is set differently. Plain WebGL, off when out of view.
 */
const FULL_V = `attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const RAYS_F = `precision highp float;varying vec2 v;uniform sampler2D photo;uniform vec4 box;uniform vec2 lamp;uniform vec2 core;uniform float aspect,t,power,size,mode;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float body(vec2 c){vec2 q=(c-box.xy)/box.zw;q.y=1.-q.y;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return 0.;return texture2D(photo,q).a*(mode>1.5?1.:smoothstep(1.,.75,q.y));}
float cloud(vec2 q){return noise(q)*.5+noise(q*2.1+3.)*.27+noise(q*4.3+7.)*.15+noise(q*8.7)*.08;}
void main(){
  vec2 c=v*2.-1.,s=vec2(1./aspect,1.);float j=hash(gl_FragCoord.xy),glow=0.;
  if(mode>1.5){
    // The letters throw light away from the lamp.
    float sum=0.;for(int i=0;i<44;i++){float f=(float(i)+j)/44.;sum+=body(mix(c,lamp,f*.86))*pow(1.-f,1.1);}
    glow=pow(sum/44.,1.1)*(.7+cloud(c/s*2.4+vec2(0.,-t*.25))*1.1)*exp(-length((c-lamp)/s)*.4)*5.4*power;
    glow=1.-exp(-glow*1.3);
  }else{
    float sum=0.;for(int i=0;i<30;i++)sum+=1.-body(mix(c,lamp,(float(i)+j)/30.*.8));
    float open=sum/30.;
    if(mode>.5){
      // A lamp out of frame, falling through still air on to one side of the face.
      vec2 d=(c-lamp)/s/size,to=normalize((core-lamp)/s);float far=length(d),cone=smoothstep(.55,1.,dot(d/max(far,.001),to));
      float air=.72+.56*cloud(d*.9+vec2(t*.03,-t*.02)),calm=smoothstep(1.35,.45,(c.x-core.x)*aspect/size);
      glow=1.-exp(-(cone*exp(-far*.75)*1.9)*air*mix(.12,1.,open)*calm*power);
    }else{
      vec2 d=(c-lamp)/s/size;float far=length(d),turn=atan(d.y,d.x);
      float smoke=noise(d*1.5+vec2(t*.05,-t*.09))*.6+noise(d*3.7-vec2(t*.08,t*.13))*.4;
      float streak=noise(vec2(turn*5.,t*.12))*.6+noise(vec2(turn*13.,-t*.17))*.4;
      glow=(exp(-far*far*1.15)*1.05+exp(-far*1.5)*.34*mix(.35,1.45,streak))*mix(.3,1.,open)*(.55+smoke*.75)*power;
    }
  }
  gl_FragColor=vec4(vec3(sqrt(clamp(glow,0.,1.))),1.);
}`;
// My outline, blurred once at two widths, so the light can wrap round every edge evenly.
const SOFT_F = `precision highp float;varying vec2 v;uniform sampler2D photo;
float at(vec2 q){return q.x<0.||q.x>1.||q.y>1.?1.:q.y<0.?0.:texture2D(photo,q).a;}
void main(){float a=0.,b=0.;for(int i=0;i<90;i++){float f=float(i)+.5,r=sqrt(f/90.),n=f*2.39996;vec2 o=vec2(cos(n)*1.26,sin(n))*r;a+=at(v+o*.011);b+=at(v+o*.05);}
gl_FragColor=vec4(a/90.,b/90.,0.,1.);}`;
const HAZE_F = `precision highp float;varying vec2 v;uniform sampler2D rays;uniform float plain;
float hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){float g=texture2D(rays,v).r;g*=g;
  vec3 c=mix(mix(vec3(.91,.66,.32),vec3(1.,.93,.80),smoothstep(.10,.75,g)),vec3(.95,.93,.90),plain)*pow(g,1.25)+(hash(gl_FragCoord.xy)-.5)/110.;
  gl_FragColor=vec4(c,1.);}`;
const ME_V = `attribute vec2 p;uniform vec4 box;varying vec2 uv;void main(){uv=vec2(p.x,1.-p.y);gl_Position=vec4(box.xy+p*box.zw,0.,1.);}`;
const ME_F = `precision highp float;varying vec2 uv;uniform sampler2D photo,soft;uniform vec2 light;uniform float t,face,rim,side,turn,hard;
void main(){
  vec4 c=texture2D(photo,uv);if(c.a<.01)discard;
  float g=dot(c.rgb,vec3(.34,.50,.16));vec2 at=vec2(.5+light.x*.42,.36-light.y*.25);
  float warm=smoothstep(.52,.06,length((uv-at)*vec2(.8,1.)));
  vec3 skin=mix(vec3(pow(g,.96)*1.05),pow(c.rgb,vec3(.95))*1.18,warm*(1.-hard));
  float x=(uv.x-.5)*2.;
  float key=.62+.38*warm+.34*x*light.x-.26*abs(x)+.06*light.y;
  float lit=x*turn;key*=mix(1.,smoothstep(-.42,.5,lit)*1.35+.05,side);key=mix(key,smoothstep(-.34,.42,lit)*1.75+.025,hard);
  vec3 col=skin*key*face*mix(1.,.5,smoothstep(.55,.92,uv.y));
  float breath=.92+.08*sin(t*.9);
  vec2 m=texture2D(soft,uv).rg;
  float thin=smoothstep(.96,.42,m.x),wide=smoothstep(.99,.45,m.y);
  float lean=mix(1.+x*light.x*.5,smoothstep(-.05,.7,lit)*.6,hard);
  col+=(thin*thin*vec3(1.,.93,.80)*1.15+wide*wide*mix(vec3(1.,.74,.42),vec3(.95,.93,.90),hard)*(.10+g*.95))*lean*breath*rim*smoothstep(.98,.72,uv.y);
  // The photo is cut at the shoulders, so it dissolves into the dark before it gets there.
  float a=c.a*smoothstep(1.,.70,uv.y)*mix(1.,smoothstep(0.,.17,min(uv.x,1.-uv.x)),smoothstep(.55,.74,uv.y));
  gl_FragColor=vec4(col*a,a);
}`;

type Scene = "home" | "about" | "contact";
interface Light { mode: number; at: (aspect: number, wide: boolean) => [number, number, number]; power: number; rim: number; face: number; lift: number; side: number }
const SCENES: Record<Scene, Light> = {
  // One lamp, black and white, half the face left in the dark. The lamp follows the pointer slowly.
  home: { mode: 1, at: (a, wide) => (wide ? [-a * 0.5, -0.06, Math.min(0.98, a * 0.56)] : [0, 0.4, Math.min(0.48, a * 0.96)]), power: 0.62, rim: 0.7, face: 1.3, lift: 1.75, side: 0 },
  // Close and quiet, a halo behind.
  about: { mode: 0, at: (a, wide) => (wide ? [-a * 0.6, -0.2, 1.08] : [0, 0.42, Math.min(0.5, a * 1.05)]), power: 0.8, rim: 1, face: 1.1, lift: 0.3, side: 0.85 },
  // No photograph: the address itself throws the light.
  contact: { mode: 2, at: () => [0, 0, 1], power: 1, rim: 0, face: 0.62, lift: 0, side: 0 }
};

const WIDE = 0.7937;

export function Portrait({ scene = "home" }: { scene?: Scene }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = SCENES[scene];
    const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    let raf = 0, off = false, shown = true;
    const undo: (() => void)[] = [];
    const photo = new Image();
    photo.onload = () => {
      if (off) return;
      const program = (vs: string, fs: string) => {
        const p = gl.createProgram()!;
        for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
          const o = gl.createShader(type)!;
          gl.shaderSource(o, src);
          gl.compileShader(o);
          gl.attachShader(p, o);
        }
        gl.linkProgram(p);
        return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
      };
      const me = program(ME_V, ME_F), raysP = program(FULL_V, RAYS_F), haze = program(FULL_V, HAZE_F), softP = program(FULL_V, SOFT_F);
      if (!me || !raysP || !haze || !softP) return;

      const store = (d: Float32Array<ArrayBuffer>) => {
        const b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW);
        return b;
      };
      const quad = store(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
      const texture = () => {
        const x = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, x);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
        return x;
      };
      const mine = texture();
      const words = set.mode > 1 ? cv.parentElement!.querySelector<HTMLElement>("[data-beam]") : null;
      // Shrunk to the size it is shown at, so the outline stays smooth on a phone.
      const tall = 2 * set.at(cv.clientWidth / cv.clientHeight, cv.clientWidth >= 1024)[2] * (cv.clientHeight / 2) * Math.min(devicePixelRatio || 1, 1.75);
      const copy = document.createElement("canvas");
      copy.height = Math.min(photo.naturalHeight, Math.round(tall * 1.05));
      copy.width = Math.round((copy.height * photo.naturalWidth) / photo.naturalHeight);
      const pen = copy.getContext("2d")!;
      pen.imageSmoothingQuality = "high";
      pen.drawImage(photo, 0, 0, copy.width, copy.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy);
      const small = texture(), target = gl.createFramebuffer();
      const U = (p: WebGLProgram, k: string) => gl.getUniformLocation(p, k);
      const mu = { box: U(me, "box"), light: U(me, "light"), t: U(me, "t"), face: U(me, "face"), rim: U(me, "rim"), side: U(me, "side"), turn: U(me, "turn"), hard: U(me, "hard") };
      const ru = { box: U(raysP, "box"), lamp: U(raysP, "lamp"), aspect: U(raysP, "aspect"), t: U(raysP, "t"), power: U(raysP, "power"), size: U(raysP, "size"), core: U(raysP, "core"), mode: U(raysP, "mode") };
      const plain = U(haze, "plain");
      const draw = (p: WebGLProgram, x: WebGLTexture | null) => {
        gl.useProgram(p);
        gl.bindTexture(gl.TEXTURE_2D, x);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        const at = gl.getAttribLocation(p, "p");
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      };
      /** The address, drawn where it stands on the page, for the light to pass through. */
      let row = 0;
      const letters = () => {
        if (!words) return;
        const b = words.getBoundingClientRect(), o = cv.getBoundingClientRect(), f = getComputedStyle(words), z = Math.min(1, 1400 / w);
        copy.width = Math.round(w * z);
        copy.height = Math.round(h * z);
        pen.scale(z, z);
        pen.font = `${f.fontWeight} ${f.fontSize} ${f.fontFamily}`;
        pen.letterSpacing = f.letterSpacing;
        pen.textBaseline = "middle";
        pen.fillStyle = "#fff";
        const y = b.top - o.top + b.height / 2;
        pen.fillText(words.textContent!, b.left - o.left, y);
        row = 1 - (y / h) * 2;
        gl.bindTexture(gl.TEXTURE_2D, mine);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, copy);
      };
      const soft = texture();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 440, 554, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, soft, 0);
      gl.viewport(0, 0, 440, 554);
      draw(softP, mine);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(me);
      gl.uniform1i(U(me, "soft"), 1);
      gl.uniform1f(mu.side, set.side);
      gl.uniform1f(mu.hard, set.mode === 1 ? 1 : 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, soft);
      gl.activeTexture(gl.TEXTURE0);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      let w = 1, h = 1, rw = 1, rh = 1, up = set.face, dpr = 1, sharp = 1, slow = 0, since = 0, frames = 0;
      const size = () => {
        w = cv.clientWidth;
        h = cv.clientHeight;
        dpr = Math.min(devicePixelRatio || 1, 1.75) * sharp;
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
        letters();
        // About a hundred thousand points of light, whatever the shape of the screen.
        const fine = Math.sqrt((set.mode === 2 ? 150000 : 100000) / (w * h));
        rh = Math.round(h * fine);
        rw = Math.round(w * fine);
        gl.bindTexture(gl.TEXTURE_2D, small);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, small, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        wake();
      };
      const ptr = { lx: set.mode === 1 ? -0.85 : 0.5, ly: 0.3, gx: 0.5, gy: 0.3, last: -9e9 };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const b = cv.getBoundingClientRect();
        ptr.gx = set.mode === 1 ? Math.max(-1, Math.min(1, ((e.clientX - b.left) / w - 0.27) * 2.6)) : (((e.clientX - b.left) / w) * 2 - 1) * 0.8;
        ptr.gy = (1 - ((e.clientY - b.top) / h) * 2) * 0.6;
        ptr.last = performance.now();
      };
      const t0 = performance.now();
      const frame = (ms: number) => {
        raf = 0;
        if (ms - since > 1500) { since = ms; frames = 0; }
        frames++;
        if (ms - since > 600) {
          slow = (frames * 1000) / (ms - since) < 32 ? slow + 1 : 0;
          since = ms;
          frames = 0;
          if (slow > 2 && sharp > 0.5) { sharp *= 0.8; slow = 0; size(); }
        }
        const t = (ms - t0) / 1000 + 20;
        if (ms - ptr.last > 2500) { ptr.gx = set.mode === 1 ? -0.85 + Math.sin(t * 0.4) * 0.12 : Math.sin(t * 0.5) * 0.75; ptr.gy = 0.3; }
        ptr.lx += (ptr.gx - ptr.lx) * (set.mode === 1 ? 0.025 : 0.05);
        ptr.ly += (ptr.gy - ptr.ly) * 0.05;
        const aspect = w / h, at = set.at(aspect, w >= 1024);
        const age = still ? 9 : (ms - t0) / 1000;
        const ease = (from: number, long: number) => { const k = Math.min(1, Math.max(0, (age - from) / long)); return k * k * (3 - 2 * k); };
        // Someone is reaching for a link that lights the scene.
        up += ((cv.parentElement!.dataset.lit ? 1 : set.face) - up) * (still ? 1 : 0.06);
        const half = (at[2] * WIDE) / aspect;
        const box = words ? ([-1, -1, 2, 2] as const) : ([at[0] / aspect - half, at[1] - at[2], half * 2, at[2] * 2] as const);
        const turn = Math.max(-1, Math.min(1, ptr.lx * 2));

        gl.disable(gl.BLEND);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target);
        gl.viewport(0, 0, rw, rh);
        draw(raysP, mine);
        gl.uniform4f(ru.box, ...box);
        if (words) gl.uniform2f(ru.lamp, ptr.lx * 0.85, row - 0.5 + ptr.ly * 0.3);
        else gl.uniform2f(ru.lamp, (at[0] + ptr.lx * (set.mode ? 1.7 : 0.16) * at[2]) / aspect, at[1] + at[2] * (set.lift + ptr.ly * 0.12));
        gl.uniform2f(ru.core, at[0] / aspect, at[1] + at[2] * 0.3);
        gl.uniform1f(ru.mode, set.mode);
        gl.uniform1f(ru.aspect, aspect);
        gl.uniform1f(ru.size, at[2]);
        gl.uniform1f(ru.t, t);
        gl.uniform1f(ru.power, set.power * (words ? up : 1) * ease(0, 1.6));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, cv.width, cv.height);
        draw(haze, small);
        gl.uniform1f(plain, set.mode === 1 ? 1 : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        if (words) {
          if (!still) wake();
          return;
        }
        gl.enable(gl.BLEND);
        draw(me, mine);
        gl.uniform1f(mu.turn, set.mode ? turn : 1);
        gl.uniform4f(mu.box, ...box);
        gl.uniform2f(mu.light, ptr.lx, ptr.ly);
        gl.uniform1f(mu.t, t);
        gl.uniform1f(mu.face, up * ease(0.6, 1.5));
        gl.uniform1f(mu.rim, set.rim * ease(0.1, 1.2));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!still) wake();
      };
      const wake = () => {
        if (!raf && shown && !document.hidden && !off) raf = requestAnimationFrame(frame);
      };
      size();
      document.fonts.ready.then(() => !off && size());
      const view = new IntersectionObserver(([e]) => {
        shown = e.isIntersecting;
        wake();
      });
      view.observe(cv);
      addEventListener("pointermove", move, { passive: true });
      addEventListener("resize", size);
      document.addEventListener("visibilitychange", wake);
      undo.push(() => {
        view.disconnect();
        removeEventListener("pointermove", move);
        removeEventListener("resize", size);
        document.removeEventListener("visibilitychange", wake);
      });
      cv.parentElement!.dataset.live = "true";
      wake();
    };
    // The page itself comes first. Until this starts, the plain photo is showing.
    const begin = () => { if (!off) photo.src = "/img/abdoulie.webp"; };
    if (document.readyState === "complete") begin();
    else addEventListener("load", begin, { once: true });
    return () => {
      off = true;
      cancelAnimationFrame(raf);
      undo.forEach((f) => f());
    };
  }, [scene]);

  return <canvas ref={canvas} aria-hidden="true" className="open-light" />;
}
