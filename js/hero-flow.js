// Hero: ~200k particles drifting through a curl-noise current, simulated on the GPU (WebGL2).
// They leave fading light trails. The cursor stirs a vortex; a click sends a shockwave.
// On load every particle bursts out from one point, then the current takes over.
// About two thirds of them can also be called into a 3D shape: HeroFlow.form("web" | "ai" | "3d"),
// HeroFlow.form(null) lets them go again. The words in the headline use this.
// Falls back to the contour map (terrain.js) when WebGL2 float rendering isn't available.
(function () {
  let canvas = document.getElementById("terrain");
  if (!canvas) return;
  const hero = canvas.parentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function fallback() {
    const fresh = canvas.cloneNode();
    canvas.replaceWith(fresh);
    const s = document.createElement("script");
    s.src = "js/terrain.js";
    document.body.appendChild(s);
  }

  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return fallback();

  const NOISE = `
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g;
      vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z);
      vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy;
      vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0;
      vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }`;

  const QUAD_VS = `#version 300 es
    in vec2 a; out vec2 uv;
    void main(){ uv=a*0.5+0.5; gl_Position=vec4(a,0.0,1.0); }`;

  const SIM_FS = `#version 300 es
    precision highp float;
    uniform sampler2D uPos;
    uniform float uTime, uDt, uAspect, uIntro, uSeed, uMouseOn;
    uniform vec2 uMouse, uMouseVel, uOrigin;
    uniform vec3 uPulse; // xy centre, z age in seconds (negative = none)
    uniform sampler2D uTarget; uniform float uForm, uScale; uniform mat3 uRot; uniform vec2 uCenter;
    in vec2 uv; out vec4 o;
    ${NOISE}
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec2 curl(vec3 p){
      float e=0.02;
      float a=snoise(p+vec3(0.0,e,0.0)), b=snoise(p-vec3(0.0,e,0.0));
      float c=snoise(p+vec3(e,0.0,0.0)), d=snoise(p-vec3(e,0.0,0.0));
      return vec2(a-b, -(c-d))/(2.0*e);
    }
    void main(){
      ivec2 id=ivec2(gl_FragCoord.xy);
      vec4 s=texelFetch(uPos,id,0);
      vec2 p=s.xy;

      vec2 v = curl(vec3(p*0.75, uTime*0.05))*0.16 + curl(vec3(p*2.1+11.0, uTime*0.09))*0.05;

      // cursor: a swirling vortex plus a push in the direction the cursor moves
      vec2 d=p-uMouse; float r2=dot(d,d);
      v += vec2(-d.y,d.x)*exp(-r2/0.06)*2.2*uMouseOn;
      v += uMouseVel*exp(-r2/0.035)*28.0*uMouseOn;

      // click: an expanding ring that throws particles outward
      if(uPulse.z>=0.0){
        vec2 q=p-uPulse.xy; float dist=length(q)+1e-4;
        float ring=dist-uPulse.z*1.1;
        v += (q/dist)*exp(-ring*ring/0.006)*exp(-uPulse.z*1.2)*2.6;
      }

      // intro: everything bursts out from one point before the current takes over
      vec2 fromO=p-uOrigin; float lo=length(fromO)+1e-4;
      v = mix((fromO/lo)*(0.25+1.6*(1.0-uIntro)), v, smoothstep(0.0,1.0,uIntro));

      // called into a shape: steer towards this particle's own point on it
      float join=uForm*step(hash(vec2(id)*0.73+5.0), 0.66);
      if(join>0.0){
        vec3 q=uRot*texelFetch(uTarget,id,0).xyz;
        vec2 goal=uCenter+q.xy*uScale/(1.0-q.z*0.26);
        vec2 to=goal-p; float far=length(to)+1e-4;
        vec2 pull=(to/far)*min(far*7.0, 2.6);
        v=mix(v, pull + v*0.16*smoothstep(0.0,0.3,far) + v*exp(-r2/0.05)*0.5*uMouseOn, join);
      }

      vec2 vel=mix(s.zw, v, 0.2);
      p += vel*uDt;

      float h=hash(vec2(id)+uSeed);
      bool outside = abs(p.x)>uAspect*1.04 || abs(p.y)>1.04;
      if(outside || h < 0.003*uIntro*uIntro*(1.0-join)){
        p=vec2((hash(vec2(id)*1.7+uSeed+3.1)*2.0-1.0)*uAspect, hash(vec2(id)*2.3+uSeed+7.7)*2.0-1.0);
        vel=vec2(0.0);
      }
      o=vec4(p,vel);
    }`;

  const DRAW_VS = `#version 300 es
    precision highp float;
    uniform sampler2D uPos, uTarget; uniform int uSize; uniform float uAspect, uPointSize, uGain, uForm, uFormGain;
    out vec3 col;
    float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    void main(){
      ivec2 id=ivec2(gl_VertexID % uSize, gl_VertexID / uSize);
      vec4 s=texelFetch(uPos,id,0);
      gl_Position=vec4(s.x/uAspect, s.y, 0.0, 1.0);
      gl_PointSize=uPointSize;
      float sp=clamp(length(s.zw)*2.2, 0.0, 1.0);
      vec3 teal=vec3(0.18,0.55,0.56), moss=vec3(0.49,0.62,0.33), sand=vec3(0.85,0.70,0.44), rust=vec3(0.81,0.45,0.27), snow=vec3(0.96,0.95,0.91);
      vec3 c=mix(teal,moss,smoothstep(0.08,0.28,sp));
      c=mix(c,sand,smoothstep(0.28,0.5,sp));
      c=mix(c,rust,smoothstep(0.5,0.75,sp));
      c=mix(c,snow,smoothstep(0.8,1.0,sp));
      col=c*uGain*(0.6+sp*1.6);
      // settled in a shape: take the shape's own colour, an elevation from teal up to snow
      float join=uForm*step(hash(vec2(id)*0.73+5.0), 0.66);
      if(join>0.0){
        float e=texelFetch(uTarget,id,0).w;
        vec3 k=mix(teal,moss,smoothstep(0.0,0.35,e)); k=mix(k,sand,smoothstep(0.35,0.6,e));
        k=mix(k,rust,smoothstep(0.6,0.8,e)); k=mix(k,snow,smoothstep(0.82,1.0,e));
        col=mix(col, k*uFormGain, join*(1.0-smoothstep(0.1,0.7,sp)));
      } else col*=mix(1.0,0.45,uForm); // the rest of the current steps back
    }`;

  const DRAW_FS = `#version 300 es
    precision highp float; in vec3 col; out vec4 o;
    void main(){ o=vec4(col,1.0); }`;

  const FADE_FS = `#version 300 es
    precision highp float; uniform float uKeep; out vec4 o;
    void main(){ o=vec4(0.0,0.0,0.0,uKeep); }`;

  const SHOW_FS = `#version 300 es
    precision highp float; uniform sampler2D uTrail; uniform float uForm; in vec2 uv; out vec4 o;
    void main(){
      vec3 t=texture(uTrail,uv).rgb;
      vec3 bg=vec3(12.0,24.0,32.0)/255.0;
      // bright areas roll off towards white in the open current, but keep their hue inside a shape
      float m=max(max(t.r,t.g),t.b)+1e-5;
      vec3 c=bg+mix(1.0-exp(-t*1.4), t*(1.0-exp(-m*1.4))/m, uForm*0.85);
      c*=mix(1.0,0.72,smoothstep(0.35,0.95,length(uv-0.5)*1.25)); // soft vignette
      o=vec4(c,1.0);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function program(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "a");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name; u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }

  let sim, draw, fade, show;
  try {
    sim = program(QUAD_VS, SIM_FS);
    draw = program(DRAW_VS, DRAW_FS);
    fade = program(QUAD_VS, FADE_FS);
    show = program(QUAD_VS, SHOW_FS);
  } catch (err) {
    console.warn("Hero flow fell back to the contour map:", err.message);
    return fallback();
  }

  // one oversized triangle covers the screen
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const empty = gl.createVertexArray();

  function texture(w, h, internal, format, type, filter, data = null) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function target(tex) {
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return fb;
  }

  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const N = small ? 256 : 448; // particles = N * N
  let W = 0, H = 0, dpr = 1, aspect = 1;
  const origin = { x: 0, y: 0 };

  // particle state: xy position, zw velocity
  const seedData = new Float32Array(N * N * 4);
  function resetParticles() {
    for (let i = 0; i < N * N; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 0.03;
      seedData[i * 4] = origin.x + Math.cos(a) * r;
      seedData[i * 4 + 1] = origin.y + Math.sin(a) * r;
      seedData[i * 4 + 2] = 0;
      seedData[i * 4 + 3] = 0;
    }
  }
  const state = [0, 1].map(() => {
    const tex = texture(N, N, gl.RGBA32F, gl.RGBA, gl.FLOAT, gl.NEAREST);
    return { tex, fb: target(tex) };
  });
  let cur = 0;

  let trail = null;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = hero.clientWidth;
    H = hero.clientHeight;
    aspect = W / H;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    if (trail) { gl.deleteTexture(trail.tex); gl.deleteFramebuffer(trail.fb); }
    const tex = texture(canvas.width, canvas.height, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, gl.LINEAR);
    trail = { tex, fb: target(tex) };
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }

  // the burst starts to the right of the name, where there's open space
  resize();
  origin.x = aspect * (W > 860 ? 0.32 : 0.0);
  origin.y = W > 860 ? 0.12 : 0.35;
  resetParticles();
  state.forEach((s) => {
    gl.bindTexture(gl.TEXTURE_2D, s.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, N, 0, gl.RGBA, gl.FLOAT, seedData);
  });

  /* ---------- shapes ---------- */
  // Each shape is a weighted list of samplers. A sampler returns [x, y, z, elevation colour 0..1].
  const R = Math.random, TAU = Math.PI * 2;
  const seg = (a, b, e) => () => { const k = R(); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, e]; };
  const fill = (x, y, w, h, z, e) => () => [x + R() * w, y + R() * h, z, e];
  const box = (x, y, w, h, z, e) => () => {
    let k = R() * 2 * (w + h);
    if (k < w) return [x + k, y, z, e];
    if ((k -= w) < w) return [x + k, y + h, z, e];
    if ((k -= w) < h) return [x, y + k, z, e];
    return [x + w, y + (k - h), z, e];
  };
  const ball = (x, y, z, r, e) => () => {
    const u = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - u * u);
    return [x + r * s * Math.cos(a), y + r * u, z + r * s * Math.sin(a), typeof e === "function" ? e(u) : e];
  };

  const SHAPES = {
    // a browser window and a phone, with the page's blocks floating at different depths
    web() {
      const S = [
        [9, box(-1.25, -0.8, 2.5, 1.6, 0, 1)], [3, seg([-1.25, 0.62, 0], [1.25, 0.62, 0], 1)],
        [0.8, ball(-1.14, 0.71, 0, 0.025, 0.7)], [0.8, ball(-1.04, 0.71, 0, 0.025, 0.55)], [0.8, ball(-0.94, 0.71, 0, 0.025, 0.3)],
        [1.6, box(-0.6, 0.67, 1.2, 0.08, 0, 0.2)],
        [5, fill(-1.08, 0.34, 0.95, 0.1, 0.2, 1)], [4, fill(-1.08, 0.18, 0.7, 0.1, 0.2, 1)],
        [1.4, fill(-1.08, 0.05, 0.85, 0.022, 0.16, 0.15)], [1.2, fill(-1.08, -0.02, 0.7, 0.022, 0.16, 0.15)],
        [3.6, fill(-1.08, -0.2, 0.36, 0.1, 0.32, 0.56)],
        [3, box(0.05, -0.2, 1.05, 0.68, 0.14, 0.5)], [2.2, ball(0.82, 0.27, 0.16, 0.1, 0.56)],
        [2.6, seg([0.05, -0.12, 0.15], [0.42, 0.22, 0.15], 0.72)], [2, seg([0.42, 0.22, 0.15], [0.62, 0, 0.15], 0.72)],
        [2, seg([0.62, 0, 0.15], [0.78, 0.12, 0.15], 0.35)], [2, seg([0.78, 0.12, 0.15], [1.1, -0.14, 0.15], 0.35)],
      ];
      [-1.08, -0.38, 0.32].forEach((x, i) => {
        S.push([2, box(x, -0.68, 0.6, 0.34, 0.1, [0.05, 0.3, 0.7][i])], [1.4, fill(x + 0.06, -0.48, 0.3, 0.05, 0.12, 0.95)], [0.8, fill(x + 0.06, -0.58, 0.44, 0.02, 0.12, 0.15)]);
      });
      S.push([5, box(0.96, -0.98, 0.42, 0.86, 0.5, 1)], [2.4, fill(1.02, -0.36, 0.3, 0.16, 0.52, 0.7)], [1.6, fill(1.02, -0.5, 0.26, 0.05, 0.52, 1)], [1.2, fill(1.02, -0.62, 0.3, 0.02, 0.52, 0.15)], [1.8, fill(1.02, -0.86, 0.3, 0.08, 0.56, 0.56)]);
      return S;
    },
    // a model in the middle, wired to the tools it can use
    ai() {
      const S = [[20, ball(0, 0, 0, 0.46, (u) => 0.5 + u * 0.5)], [8, ball(0, 0, 0, 0.2, 1)]];
      const n = 8;
      for (let i = 0; i < n; i++) {
        const y = 0.72 * (1 - (2 * (i + 0.5)) / n), a = i * 2.4, r = Math.sqrt(1.12 - y * y);
        const p = [Math.cos(a) * r, y, Math.sin(a) * r], e = [0.05, 0.56, 0.72, 0.3][i % 4];
        const b = ((i + 1) % n) * 2.4, yb = 0.72 * (1 - (2 * (((i + 1) % n) + 0.5)) / n), rb = Math.sqrt(1.12 - yb * yb);
        S.push([3.4, ball(...p, 0.12, e)], [2.6, seg([p[0] * 0.42, p[1] * 0.42, p[2] * 0.42], p, 0.95)], [1.2, seg(p, [Math.cos(b) * rb, yb, Math.sin(b) * rb], 0.1)]);
      }
      return S;
    },
    // a block of terrain drawn as a survey grid, coloured by height
    "3d"() {
      const { fbm } = window.Noise, L = 34;
      const h = (x, z) => {
        const edge = Math.min(1, Math.min(1.2 - Math.abs(x), 1.2 - Math.abs(z)) * 3 + 0.05);
        const peak = Math.exp(-((x - 0.15) ** 2 + (z + 0.1) ** 2) * 2.6);
        return Math.pow(fbm(x * 1.7 + 9, z * 1.7 + 4, 5), 1.3) * 0.75 * edge + peak * 0.62 * edge;
      };
      const pt = (x, z) => { const y = h(x, z); return [x, y - 0.42, z, Math.min(1, y * 1.12)]; };
      return [
        [1, () => pt((Math.floor(R() * (L + 1)) / L) * 2.4 - 1.2, R() * 2.4 - 1.2)],
        [1, () => pt(R() * 2.4 - 1.2, (Math.floor(R() * (L + 1)) / L) * 2.4 - 1.2)],
      ];
    },
  };
  // how each shape sits: scale, resting tilt, and how it turns
  const POSE = {
    web: { scale: 0.5, pitch: 0.1, yaw: (s) => -0.36 + Math.sin(s * 0.5) * 0.14 },
    ai: { scale: 0.62, pitch: 0.18, yaw: (s) => s * 0.24 },
    "3d": { scale: 0.6, pitch: 0.5, yaw: (s) => 0.6 + s * 0.15 },
  };
  const targetTex = texture(N, N, gl.RGBA32F, gl.RGBA, gl.FLOAT, gl.NEAREST);
  const pointCache = {};
  function pointsFor(kind) {
    if (pointCache[kind]) return pointCache[kind];
    const S = SHAPES[kind](), sum = S.reduce((a, [w]) => a + w, 0), out = new Float32Array(N * N * 4);
    for (let i = 0; i < N * N; i++) {
      let k = R() * sum, j = 0;
      while (j < S.length - 1 && (k -= S[j][0]) > 0) j++;
      out.set(S[j][1](), i * 4);
    }
    return (pointCache[kind] = out);
  }
  let shape = null, form = 0, formAt = 0;
  const rot = new Float32Array(9);
  function setForm(kind) {
    if (kind === shape) return;
    if (kind) {
      gl.bindTexture(gl.TEXTURE_2D, targetTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, N, 0, gl.RGBA, gl.FLOAT, pointsFor(kind));
      pose = POSE[kind];
      formAt = t;
    }
    shape = kind;
    if (reduced) { // no animation: jump straight to the settled picture
      form = kind ? 1 : 0;
      for (let i = 0; i < 200; i++) { t += 1 / 60; step(1 / 60, 1); if (i > 130) render(); }
    }
  }
  let pose = POSE.web;
  function applyForm(u) {
    const wide = W > 860;
    const yaw = pose.yaw(reduced ? 0.6 : t - formAt) + mouse.x * mouse.on * 0.16, pitch = pose.pitch - mouse.y * mouse.on * 0.12;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch);
    // column-major Rx(pitch) * Ry(yaw)
    rot.set([cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.uniformMatrix3fv(u.uRot, false, rot);
    const fit = wide ? Math.min(1.15, aspect / 1.6) : aspect * 1.3;
    gl.uniform1f(u.uScale, pose.scale * fit);
    gl.uniform2f(u.uCenter, wide ? aspect * 0.5 : 0, wide ? 0.06 : 0.47);
  }

  const mouse = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, on: 0, inside: false };
  let pulse = null;
  let t = 0, start = performance.now(), visible = true;
  const seed = Math.random() * 100;

  function step(dt, intro) {
    // simulate
    const src = state[cur], dst = state[1 - cur];
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
    gl.viewport(0, 0, N, N);
    gl.useProgram(sim.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(sim.u.uPos, 0);
    gl.uniform1f(sim.u.uTime, t);
    gl.uniform1f(sim.u.uDt, dt);
    gl.uniform1f(sim.u.uAspect, aspect);
    gl.uniform1f(sim.u.uIntro, intro);
    gl.uniform1f(sim.u.uSeed, (seed + t * 7.31) % 1000);
    gl.uniform1f(sim.u.uMouseOn, mouse.on);
    gl.uniform2f(sim.u.uMouse, mouse.x, mouse.y);
    gl.uniform2f(sim.u.uMouseVel, mouse.vx, mouse.vy);
    gl.uniform2f(sim.u.uOrigin, origin.x, origin.y);
    gl.uniform3f(sim.u.uPulse, pulse ? pulse.x : 0, pulse ? pulse.y : 0, pulse ? (performance.now() - pulse.t) / 1000 : -1);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targetTex);
    gl.uniform1i(sim.u.uTarget, 1);
    gl.uniform1f(sim.u.uForm, form);
    applyForm(sim.u);
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    cur = 1 - cur;
  }

  function render() {
    // fade the old trails, then add this frame's particles on top
    gl.bindFramebuffer(gl.FRAMEBUFFER, trail.fb);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ZERO, gl.SRC_ALPHA);
    gl.useProgram(fade.p);
    gl.uniform1f(fade.u.uKeep, 0.935 - form * 0.085); // shorter trails keep a turning shape crisp
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(draw.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, state[cur].tex);
    gl.uniform1i(draw.u.uPos, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, targetTex);
    gl.uniform1i(draw.u.uTarget, 1);
    gl.uniform1f(draw.u.uForm, form);
    gl.uniform1f(draw.u.uFormGain, small ? 0.11 : 0.062);
    gl.uniform1i(draw.u.uSize, N);
    gl.uniform1f(draw.u.uAspect, aspect);
    gl.uniform1f(draw.u.uPointSize, Math.max(1, dpr));
    gl.uniform1f(draw.u.uGain, small ? 0.05 : 0.026);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.POINTS, 0, N * N);
    gl.disable(gl.BLEND);

    // show it
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show.p);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, trail.tex);
    gl.uniform1i(show.u.uTrail, 0);
    gl.uniform1f(show.u.uForm, form);
    gl.bindVertexArray(quad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    const intro = Math.min(1, (now - start) / 2600);

    // cursor velocity in simulation units, eased so quick flicks feel smooth
    mouse.on += ((mouse.inside ? 1 : 0) - mouse.on) * 0.08;
    mouse.vx = mouse.vx * 0.8 + (mouse.x - mouse.px) * 0.2;
    mouse.vy = mouse.vy * 0.8 + (mouse.y - mouse.py) * 0.2;
    mouse.px = mouse.x; mouse.py = mouse.y;
    if (pulse && now - pulse.t > 3000) pulse = null;
    form += ((shape ? 1 : 0) - form) * (1 - Math.exp(-dt * (shape ? 5 : 2.2)));
    if (form < 0.004 && !shape) form = 0;

    step(dt, intro);
    render();
  }

  function toSim(e) {
    const r = hero.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width * 2 - 1) * aspect, -((e.clientY - r.top) / r.height * 2 - 1)];
  }
  hero.addEventListener("pointermove", (e) => {
    const [x, y] = toSim(e);
    if (!mouse.inside) { mouse.px = x; mouse.py = y; }
    mouse.x = x; mouse.y = y; mouse.inside = true;
  });
  hero.addEventListener("pointerleave", () => { mouse.inside = false; });
  hero.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    const [x, y] = toSim(e);
    pulse = { x, y, t: performance.now() };
  });

  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); visible = false; });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);
  window.addEventListener("resize", () => { resize(); });

  if (reduced) {
    // settle the flow off-screen, then show one still frame
    for (let i = 0; i < 360; i++) { t += 1 / 60; step(1 / 60, 1); if (i > 300) render(); }
    render();
  } else {
    requestAnimationFrame(loop);
  }
  window.HeroFlow = { form: setForm };
})();
