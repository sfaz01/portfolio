// DepthWizard's demo town in 3D, with its flood analysis running live in the browser.
// assets/river-town.* is exported from the depth-wizard3D repo's "River Town" demo scene (synthetic, exact heights).
// flood() and report() mirror flood_mask() and flood_report() in that repo's src/analytics.py, so the numbers match.
// Loaded on demand by js/sections.js, together with three.js.
import * as THREE from "../vendor/three.module.min.js";

const N = 256, GSD = 2, SIZE = N * GSD, BASE = 8, FLOOR = 3.2; // cells, metres per cell, metres, river level, storey height

/* ---------- data ---------- */
export async function loadTown(root = "") {
  const [packed, list] = await Promise.all([fetch(root + "assets/river-town.bin.gz"), fetch(root + "assets/river-town.json")]);
  if (!packed.ok || !list.ok) throw new Error("The town data didn't load");
  const bytes = new Uint8Array(await packed.arrayBuffer());
  // some servers unpack .gz themselves; only unpack it here if it still starts with the gzip marker
  const raw = bytes[0] === 0x1f && bytes[1] === 0x8b
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
    : bytes.buffer;
  const cells = N * N;
  const metres = (offset) => { // centimetres rounded down, stored as differences along each row
    const d = new Int16Array(raw, offset, cells), out = new Float32Array(cells);
    for (let r = 0; r < N; r++) for (let c = 0, v = 0; c < N; c++) out[r * N + c] = (v = (v + d[r * N + c]) << 16 >> 16) / 100;
    return out;
  };
  return {
    dsm: metres(0), ground: metres(cells * 2),
    labels: new Uint8Array(raw, cells * 4, cells), water: new Uint8Array(raw, cells * 5, cells),
    buildings: (await list.json()).map(([id, row, col, r0, c0, r1, c1, height, base, floors, people]) => ({ id, row, col, r0, c0, r1, c1, height, base, floors, people })),
  };
}

/* ---------- analysis ---------- */
export function flood({ dsm, water }, level) {
  const wet = new Uint8Array(N * N), queue = new Int32Array(N * N);
  let head = 0, tail = 0;
  const seed = (i) => { if (!wet[i] && dsm[i] < level) { wet[i] = 1; queue[tail++] = i; } };
  for (let i = 0; i < N * N; i++) if (water[i]) seed(i);
  while (head < tail) {
    const i = queue[head++], x = i % N;
    if (x > 0) seed(i - 1);
    if (x < N - 1) seed(i + 1);
    if (i >= N) seed(i - N);
    if (i < N * N - N) seed(i + N);
  }
  return wet;
}
export function report(town, level) {
  const wet = flood(town, level);
  let cells = 0;
  const fresh = wet.map((v, i) => (v && !town.water[i] ? (cells++, 1) : 0));
  const touched = new Set();
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!fresh[r * N + c]) continue;
    for (let y = Math.max(0, r - 2); y <= Math.min(N - 1, r + 2); y++) for (let x = Math.max(0, c - 2); x <= Math.min(N - 1, c + 2); x++) {
      const l = town.labels[y * N + x];
      if (l) touched.add(l);
    }
  }
  const hit = new Map();
  let people = 0;
  for (const b of town.buildings) {
    const depth = level - b.base;
    if (!touched.has(b.id) || depth <= 0.05) continue;
    hit.set(b.id, depth);
    const under = Math.min(b.floors, Math.ceil(depth / FLOOR));
    people += roundHalfEven((b.people * under) / Math.max(b.floors, 1));
  }
  return { wet, area: cells * GSD * GSD, hit, people };
}
const roundHalfEven = (v) => { const f = Math.floor(v), d = v - f; return d > 0.5 || (d === 0.5 && f % 2) ? f + 1 : f; };

/* ---------- scene ---------- */
const RAMP = [[8, 0x3f8078], [12, 0x6f9455], [20, 0xa9ab62], [32, 0xd9b26f], [46, 0xcf7444], [60, 0xf4f1e8]].map(([m, c]) => [m, new THREE.Color(c)]);
function tint(m, out) {
  for (let i = 1; i < RAMP.length; i++) if (m <= RAMP[i][0] || i === RAMP.length - 1) {
    const [m0, c0] = RAMP[i - 1], [m1, c1] = RAMP[i];
    return out.copy(c0).lerp(c1, Math.min(1, Math.max(0, (m - m0) / (m1 - m0))));
  }
}

export function mountTown(host, town, { reduced = false, onReport } = {}) {
  const canvas = host.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 10, 4000);
  const world = new THREE.Group();
  scene.add(world);
  const LIFT = 1.5; // heights are drawn a little taller than life so the valley reads
  const y = (m) => (m - BASE) * LIFT;

  scene.add(new THREE.HemisphereLight(0xdfeaf0, 0x33422f, 1.5));
  const sun = new THREE.DirectionalLight(0xfff0d2, 3.4);
  sun.position.set(-330, 300, 160);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -380, right: 380, top: 380, bottom: -380, near: 50, far: 1100 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.2;
  world.add(sun, sun.target); // turns with the town, so shadows stay put on the ground

  // ground, with survey contours drawn into it every 4 metres
  const seg = N / 2 - 1, geo = new THREE.PlaneGeometry(SIZE, SIZE, seg, seg).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, colour = new Float32Array(pos.count * 3), elev = new Float32Array(pos.count), c = new THREE.Color();
  const sample = (r, q) => { // light blur so centimetre noise doesn't sparkle
    let s = 0, n = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const R = r + a, C = q + b; if (R >= 0 && C >= 0 && R < N && C < N) { s += town.ground[R * N + C]; n++; } }
    return s / n;
  };
  for (let i = 0; i < pos.count; i++) {
    const m = sample(Math.floor(i / (seg + 1)) * 2, (i % (seg + 1)) * 2);
    elev[i] = m; pos.setY(i, y(m)); tint(m, c).toArray(colour, i * 3);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colour, 3));
  geo.setAttribute("elev", new THREE.BufferAttribute(elev, 1));
  geo.computeVertexNormals();
  const groundMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
  groundMat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float elev; varying float vElev;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvElev=elev;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vElev;")
      .replace("#include <color_fragment>", `#include <color_fragment>
        float band=vElev/4.0; float line=abs(fract(band-0.5)-0.5)/fwidth(band);
        diffuseColor.rgb*=mix(0.6,1.0,smoothstep(0.4,1.4,line));`);
  };
  const ground = new THREE.Mesh(geo, groundMat);
  ground.receiveShadow = true;
  world.add(ground);

  // the cut sides of the block
  const side = [], floorY = -26, half = SIZE / 2, row = seg + 1;
  const edge = (a, b) => {
    const A = new THREE.Vector3().fromBufferAttribute(pos, a), B = new THREE.Vector3().fromBufferAttribute(pos, b);
    side.push(A.x, A.y, A.z, A.x, floorY, A.z, B.x, B.y, B.z, B.x, B.y, B.z, A.x, floorY, A.z, B.x, floorY, B.z);
  };
  for (let i = 0; i < seg; i++) { edge(seg * row + i, seg * row + i + 1); edge(i + 1, i); edge(i * row, (i + 1) * row); edge((i + 1) * row + seg, i * row + seg); }
  const sideGeo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(side, 3));
  sideGeo.computeVertexNormals();
  world.add(new THREE.Mesh(sideGeo, new THREE.MeshStandardMaterial({ color: 0x2b3f45, roughness: 1, side: THREE.DoubleSide })));

  // buildings
  const boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ roughness: 0.8 }), town.buildings.length);
  boxes.castShadow = boxes.receiveShadow = true;
  const m4 = new THREE.Matrix4(), dry = new THREE.Color(0xe9e6da), wetC = [0xf0c257, 0xe58a3c, 0xd4512f, 0xa8234a].map((h) => new THREE.Color(h));
  const at = (cell) => cell * GSD - half;
  town.buildings.forEach((b, i) => {
    const h = (b.height + 3) * LIFT;
    m4.makeScale((b.c1 - b.c0) * GSD, h, (b.r1 - b.r0) * GSD).setPosition(at((b.c0 + b.c1) / 2), y(b.base) - 3 * LIFT, at((b.r0 + b.r1) / 2));
    boxes.setMatrixAt(i, m4); boxes.setColorAt(i, dry);
  });
  world.add(boxes);

  // water: one sheet at the flood level, visible only where the flood has actually reached
  const maskData = new Uint8Array(N * N), mask = new THREE.DataTexture(maskData, N, N, THREE.RedFormat);
  mask.magFilter = mask.minFilter = THREE.LinearFilter; mask.unpackAlignment = 1;
  const waterMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { mask: { value: mask }, time: { value: 0 } },
    vertexShader: "varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader: `uniform sampler2D mask; uniform float time; varying vec2 vUv; varying vec3 vW;
      void main(){
        float a=texture2D(mask,vec2(vUv.x,1.0-vUv.y)).r; if(a<0.3) discard;
        vec2 p=vUv*70.0; float w=sin(p.x+time*1.1+sin(p.y*0.7+time))*0.5+sin(p.y*1.3-time*0.9+sin(p.x*0.6))*0.5;
        vec3 n=normalize(vec3(cos(p.x+time)*0.16,1.0,cos(p.y*1.3-time)*0.16)); vec3 v=normalize(cameraPosition-vW);
        float f=pow(1.0-max(dot(n,v),0.0),3.0);
        vec3 col=mix(vec3(0.05,0.34,0.42),vec3(0.55,0.80,0.82),f*0.8+w*0.05);
        float shore=1.0-smoothstep(0.3,0.75,a); col=mix(col,vec3(0.93,0.96,0.92),shore*0.75);
        gl_FragColor=vec4(pow(col,vec3(1.0/1.7)),mix(0.86,0.96,f));
      }`,
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE).rotateX(-Math.PI / 2), waterMat);
  world.add(sheet);

  /* ---------- state ---------- */
  let rise = 0, shown = -1, yaw = 0.62, pitch = 0.72, drag = null, visible = false, idle = true, last = 0, raf = 0;
  function apply(level) {
    const r = report(town, BASE + level);
    for (let i = 0; i < N * N; i++) maskData[i] = r.wet[i] || town.water[i] ? 255 : 0;
    mask.needsUpdate = true;
    town.buildings.forEach((b, i) => {
      const d = r.hit.get(b.id);
      boxes.setColorAt(i, d ? wetC[d < 0.3 ? 0 : d < 1 ? 1 : d < 2.5 ? 2 : 3] : dry); // same severity steps as DepthWizard
    });
    boxes.instanceColor.needsUpdate = true;
    onReport?.({ rise: level, area: r.area, buildings: r.hit.size, people: r.people });
  }
  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (idle && !drag && !reduced) yaw += dt * 0.07;
    if (rise !== shown) { shown = rise; apply(rise); }
    sheet.position.y = y(BASE + Math.max(rise, 0.25)) + 0.2;
    waterMat.uniforms.time.value = reduced ? 0 : now / 1000;
    world.rotation.y = yaw;
    const dist = 1120 / Math.min(1, camera.aspect * 0.86);
    camera.position.set(0, Math.sin(pitch) * dist, Math.cos(pitch) * dist);
    camera.lookAt(0, -6, 0);
    renderer.render(scene, camera);
    if (visible && !reduced) queue();
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(frame); };

  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, yaw, pitch }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    yaw = drag.yaw + (e.clientX - drag.x) * 0.008;
    pitch = Math.max(0.3, Math.min(1.35, drag.pitch + (e.clientY - drag.y) * 0.005));
    queue();
  });
  ["pointerup", "pointercancel"].forEach((t) => canvas.addEventListener(t, () => { drag = null; }));
  new ResizeObserver(() => { size(); queue(); }).observe(host);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = performance.now(); size(); queue(); } }).observe(host);
  size(); queue();

  return { setRise(v) { rise = v; queue(); }, get rise() { return rise; } };
}
