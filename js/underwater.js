// Sunlight through water, behind the "Below the surface" section. One small fragment shader, paused off screen.
(function () {
  const cv = document.getElementById("caustics");
  if (!cv) return;
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl) return; // the section's own gradient stays
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const VS = "attribute vec2 a; void main(){ gl_Position=vec4(a,0.0,1.0); }";
  const FS = `precision highp float; uniform vec2 r; uniform float t;
    float web(vec2 p){ // folded sines give the bright, moving net of light
      vec2 i=p; float c=1.0; const float k=0.005;
      for(int n=0;n<4;n++){ float s=t*(1.0-(3.0/float(n+1)));
        i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
        c+=1.0/length(vec2(p.x/(sin(i.x+s)/k),p.y/(cos(i.y+s)/k))); }
      c=1.17-pow(c/4.0,1.4); return pow(abs(c),8.0);
    }
    void main(){
      vec2 uv=gl_FragCoord.xy/r; float d=1.0-uv.y; // 0 at the surface
      vec2 q=(gl_FragCoord.xy/r.x-vec2(0.5,0.0));
      vec3 col=mix(vec3(0.030,0.150,0.175),vec3(0.012,0.050,0.070),smoothstep(0.0,0.9,d));
      float net=web(vec2(q.x*(9.0+d*5.0),d*r.y/r.x*17.0+3.0)*1.0-250.0);
      col+=vec3(0.25,0.62,0.60)*min(net,1.5)*0.34*exp(-d*5.5);
      float x=q.x+0.28*d; float ray=pow(0.5+0.5*sin(x*21.0+t*0.35)*sin(x*8.0-t*0.22),3.0);
      col+=vec3(0.10,0.30,0.30)*ray*exp(-d*2.4)*0.55;
      gl_FragColor=vec4(col,1.0);
    }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return;
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t");
  let on = false;
  function paint(now) {
    gl.uniform1f(uT, now / 2600 + 12);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function size() {
    cv.width = Math.max(1, cv.clientWidth * 0.6); cv.height = Math.max(1, cv.clientHeight * 0.6); // soft light needs few pixels
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(uR, cv.width, cv.height);
    paint(performance.now());
  }
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(([e]) => {
    const start = e.isIntersecting && !on && !reduced;
    on = e.isIntersecting && !reduced;
    if (start) requestAnimationFrame(function tick(now) { if (!on) return; paint(now); requestAnimationFrame(tick); });
  }).observe(cv);
  size();
})();
