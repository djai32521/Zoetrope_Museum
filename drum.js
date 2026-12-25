/* 3D 전시실 + 조에트로프 드럼.
 * 드럼 바깥 벽은 셰이더에서 "시선 → 앞쪽 벽 슬릿 → 맞은편 벽 그림" 광선을 직접 풀고,
 * 방금 지나간 슬릿들이 남긴 상을 잔상 시간(tau)으로 합성한다. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const TAU = Math.PI * 2, R = 1, H = 1.16, DRUM_Y = 1.62;
export const STRIP = [0.05, 0.52], SLIT = [0.62, 1.05], SEG = TAU / 12;

function canvasTex(w, h, fn, rx = 1, ry = 1) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t;
}
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const wood = (base, dark) => canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) { const x = rnd() * w; c.strokeStyle = dark; c.globalAlpha = 0.05 + rnd() * 0.17; c.lineWidth = 0.6 + rnd() * 3; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + rnd() * 24 - 12, h * 0.3, x + rnd() * 24 - 12, h * 0.7, x, h); c.stroke(); }
});
function damask(c, w, h) {
  c.fillStyle = "#1f3b34"; c.fillRect(0, 0, w, h);
  const motif = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#2b4f45"; c.strokeStyle = "#2b4f45"; c.lineWidth = 3;
    for (const d of [-1, 1]) { c.save(); c.scale(d, 1); c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(28, -44, 26, -14, 0, 4); c.fill(); c.beginPath(); c.moveTo(4, 10); c.bezierCurveTo(44, -10, 56, 18, 34, 34); c.bezierCurveTo(26, 38, 20, 28, 28, 22); c.bezierCurveTo(20, 16, 10, 24, 0, 52); c.fill(); c.beginPath(); c.arc(40, -26, 5, 0, TAU); c.fill(); c.restore(); }
    c.beginPath(); c.arc(0, 66, 5, 0, TAU); c.fill(); c.restore(); };
  motif(w / 4, h / 4, 0.82); motif((w * 3) / 4, (h * 3) / 4, 0.82);
}

export function createHall(host, { onSlit, onSpin } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  host.append(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0f1714"); scene.fog = new THREE.Fog("#0f1714", 9, 20);
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = 2.1; ctl.maxDistance = 8.2; ctl.minPolarAngle = 0.35; ctl.maxPolarAngle = 1.62; ctl.rotateSpeed = 0.6;

  /* ---- 방 ---- */
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.65, ...o });
  const brass = std({ color: "#c79a45", metalness: 0.85, roughness: 0.32, emissive: "#3a2508", emissiveIntensity: 0.5 });
  const walnut = std({ map: wood("#5a3420", "#1d0d05"), roughness: 0.45 }), darkwood = std({ map: wood("#3c2216", "#120703"), roughness: 0.5 });
  const add = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m; };
  const tile = canvasTex(256, 256, (c) => { for (const [x, y, k] of [[0, 0, 0], [128, 0, 1], [0, 128, 1], [128, 128, 0]]) { c.fillStyle = k ? "#cfc3a6" : "#26302d"; c.fillRect(x, y, 128, 128); c.globalAlpha = 0.12; c.strokeStyle = k ? "#6b5b3b" : "#9fb0a8"; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x + rnd() * 128, y); c.lineTo(x + rnd() * 128, y + 128); c.stroke(); } c.globalAlpha = 1; } }, 11, 11);
  add(new THREE.PlaneGeometry(16, 16), std({ map: tile, roughness: 0.28 }), 0, 0, 0, false).rotation.x = -Math.PI / 2;
  const paper = canvasTex(256, 256, damask, 14, 5);
  for (const [x, z, ry] of [[0, -4.4, 0], [-6, 0, Math.PI / 2], [6, 0, -Math.PI / 2], [0, 7.5, Math.PI]]) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    const put = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.receiveShadow = true; g.add(m); return m; };
    put(new THREE.PlaneGeometry(16, 5.6), std({ map: paper, roughness: 0.9 }), 0, 2.8, 0);
    put(new THREE.BoxGeometry(16, 1.15, 0.08), darkwood, 0, 0.57, 0.04); put(new THREE.BoxGeometry(16, 0.09, 0.17), walnut, 0, 1.18, 0.08); put(new THREE.BoxGeometry(16, 0.2, 0.15), walnut, 0, 0.1, 0.08);
    for (let i = -7; i <= 7; i++) put(new THREE.BoxGeometry(0.78, 0.68, 0.05), walnut, i * 1.02, 0.64, 0.08);
    put(new THREE.BoxGeometry(16, 0.16, 0.26), walnut, 0, 4.75, 0.12);
  }
  /* 벽 액자: 가운데 = 지금 드럼에 든 그림의 재생 화면, 양옆 = 낱장 */
  const frameTexs = [];
  const picture = (x, y, w, h, tex) => {
    add(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.1), brass, x, y, -4.33); add(new THREE.BoxGeometry(w + 0.16, h + 0.16, 0.12), darkwood, x, y, -4.32);
    const m = add(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.34 }), x, y, -4.25, false); return m;
  };
  /* 가스등 */
  for (const x of [-3.5, 3.5]) {
    add(new THREE.CylinderGeometry(0.1, 0.14, 0.05, 20), brass, x, 2.7, -4.3).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 10), brass, x, 2.7, -4.12).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.06, 0.03, 0.16, 14), brass, x, 2.78, -3.94);
    add(new THREE.SphereGeometry(0.17, 24, 18), new THREE.MeshStandardMaterial({ color: "#fff1cf", emissive: "#ffc56b", emissiveIntensity: 2.2 }), x, 2.98, -3.94, false);
    const l = new THREE.PointLight("#ffb765", 9, 8, 1.8); l.position.set(x, 3, -3.5); scene.add(l);
  }
  scene.add(new THREE.HemisphereLight("#cfe0d8", "#4a3320", 0.75));
  const key = new THREE.SpotLight("#ffe2b0", 85, 14, 0.52, 0.6, 1.7); key.position.set(2.2, 6.2, 3.6); key.target.position.set(0, 1.6, 0); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; scene.add(key, key.target);
  const fill = new THREE.PointLight("#ffd9a0", 7, 9, 1.6); fill.position.set(-2.6, 3, 4); scene.add(fill);

  /* 받침대 */
  add(new THREE.CylinderGeometry(1.12, 1.26, 0.16, 8), walnut, 0, 0.08, 0); add(new THREE.CylinderGeometry(0.92, 1.02, 0.86, 8), darkwood, 0, 0.58, 0);
  add(new THREE.CylinderGeometry(1.2, 1.06, 0.13, 8), walnut, 0, 1.07, 0); add(new THREE.CylinderGeometry(1.0, 1.0, 0.02, 48), std({ color: "#5d1a22", roughness: 1 }), 0, 1.143, 0);
  add(new THREE.LatheGeometry([[0, 0], [0.52, 0], [0.54, 0.05], [0.34, 0.09], [0.16, 0.13], [0.11, 0.2], [0.16, 0.26], [0.13, 0.31], [0.07, 0.35], [0.07, 0.45]].map((p) => new THREE.Vector2(...p)), 48), walnut, 0, 1.15, 0);
  add(new THREE.TorusGeometry(0.15, 0.022, 10, 36), brass, 0, 1.41, 0).rotation.x = Math.PI / 2;
  /* 안내판 */
  const plate = add(new THREE.BoxGeometry(0.78, 0.26, 0.025), brass, 0, 0.62, 0.965);
  const plateC = document.createElement("canvas"); plateC.width = 768; plateC.height = 256; const plateT = new THREE.CanvasTexture(plateC); plateT.colorSpace = THREE.SRGBColorSpace;
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.22), new THREE.MeshStandardMaterial({ map: plateT, roughness: 0.5, metalness: 0.2 })); pf.position.z = 0.0135; plate.add(pf);
  for (const m of [plate]) { m.rotation.x = -0.05; }

  /* ---- 드럼 ---- */
  const stripC = document.createElement("canvas"); stripC.width = 3840; stripC.height = 320;
  const strip = new THREE.CanvasTexture(stripC); strip.colorSpace = THREE.SRGBColorSpace; strip.wrapS = THREE.RepeatWrapping; strip.anisotropy = 8; strip.generateMipmaps = true; strip.minFilter = THREE.LinearMipmapLinearFilter;
  const rawC = document.createElement("canvas"); rawC.width = 3840; rawC.height = 320;
  const raw = new THREE.CanvasTexture(rawC); raw.colorSpace = THREE.SRGBColorSpace; raw.wrapS = THREE.RepeatWrapping;
  const loopTex = raw.clone(); loopTex.repeat.set(1 / 12, 1); loopTex.needsUpdate = true;
  picture(0, 2.95, 1.5, 1.5, loopTex);
  [-2.25, 2.25].forEach((x, i) => { const tx = raw.clone(); tx.repeat.set(1 / 12, 1); tx.offset.x = (i ? 7 : 3) / 12; frameTexs.push(tx); picture(x, 2.85, 0.82, 0.82, tx); });

  const drum = new THREE.Group(); drum.position.y = DRUM_Y; scene.add(drum);
  const U = { strip: { value: strip }, theta: { value: 0 }, omega: { value: 0 }, tau: { value: 0.075 }, slitW: { value: 0.05 }, camL: { value: new THREE.Vector3() }, strobe: { value: 0 }, lamp: { value: 1 } };
  const common = `
    #define TAU 6.28318530718
    #define SEG (TAU/12.)
    uniform sampler2D strip; uniform float theta,omega,tau,slitW,strobe,lamp; uniform vec3 camL; varying vec3 vP;
    vec3 stripAt(float a,float y){ float u=fract(a/TAU+1./24.); return textureLod(strip,vec2(u,(y-${STRIP[0]})/${(STRIP[1] - STRIP[0]).toFixed(3)}), 1.2).rgb; }
    float slitMask(float a,float w){ float d=mod(a+SEG*.5,SEG)-SEG*.5; return 1.-smoothstep(w*.5-.006,w*.5+.006,abs(d)); }`;
  const vs = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 144, 1, true).translate(0, H / 2, 0), new THREE.ShaderMaterial({
    uniforms: U, vertexShader: vs, fragmentShader: common + `
    vec3 wall(float a,float y){ // 겉면: 짙은 칠 + 금색 띠
      vec3 c=mix(vec3(.135,.02,.026),vec3(.2,.034,.04),.5+.5*sin(y*9.));
      float b=0.; for(int i=0;i<4;i++){ float yy=i==0?.045:i==1?.565:i==2?.60:1.115; b+=1.-smoothstep(.006,.010,abs(y-yy)); }
      float k=mod(a+SEG*.5,SEG)-SEG*.5; vec2 q=vec2(k*1.0,(y-.305)); float dia=abs(q.x)*1.25+abs(q.y);
      b+=(1.-smoothstep(.005,.010,abs(dia-.16)))+(1.-smoothstep(.0,.008,dia-.055));
      float k2=mod(a,SEG)-SEG*.5; b+=1.-smoothstep(.0,.008,length(vec2(k2,y-.305))-.022);
      float d=mod(a+SEG*.5,SEG)-SEG*.5; float bx=max(abs(d)-slitW*.5,max(${SLIT[0]}-y,y-${SLIT[1]})); b+=1.-smoothstep(.004,.009,abs(bx-.014));
      return mix(c,vec3(.72,.49,.17),clamp(b,0.,1.)); }
    void main(){
      vec3 rd=normalize(vP-camL); vec2 n=normalize(vP.xz); float an=atan(vP.z,vP.x), y=vP.y;
      vec3 L=normalize(vec3(.45,.55,.75)); vec3 N=vec3(n.x,0.,n.y);
      float dif=.42+.95*max(dot(N,L),0.); float sp=pow(max(dot(reflect(rd,N),L),0.),26.)*.35;
      vec3 col=wall(an-theta,y)*dif+sp*vec3(1.,.85,.6);
      float inSlit=smoothstep(${SLIT[0]},${SLIT[0] + 0.012},y)*(1.-smoothstep(${SLIT[1] - 0.012},${SLIT[1]},y));
      if(inSlit>0.){
        vec2 p=vP.xz,d=rd.xz; float t=-2.*dot(p,d)/max(dot(d,d),1e-5); vec3 F=vP+rd*t; float af=atan(F.z,F.x);
        float off=an-theta, w=abs(omega), sg=omega<0.?-1.:1.;
        vec3 acc=vec3(0.); float sum=0., cs=0.; // sum=밝기(잔상 시간), cs=색(가장 최근 상이 지배)
        // (1) 지금 열려 있는 슬릿
        float now=slitMask(off,slitW)*mix(1.,1.-smoothstep(.6,2.6,w),1.-strobe);
        // (2) 방금 지나간 슬릿 6개가 남긴 잔상 — 슬릿 폭만큼의 번짐까지 3점 적분
        for(int j=0;j<7;j++){
          float b,wt; if(j==0){ b=0.; wt=now*3.; } else { if(strobe>.5||w<.02) break; b=mod(-sg*off,SEG)+float(j-1)*SEG; wt=exp(-b/w/tau); }
          if(wt<.004) continue;
          for(int s=-1;s<=1;s++){
            float th=theta-sg*b+(j==0?0.:float(s)*slitW*.33); vec3 c; float a=af-th;
            if(F.y<0.) c=vec3(.10,.055,.03); else if(F.y<${STRIP[0]}) c=vec3(.07,.04,.02); else if(F.y<${STRIP[1]}) c=stripAt(a,F.y)*.95*lamp; else if(F.y<${H}) c=vec3(.045,.028,.02); else c=vec3(.03,.055,.045);
            acc+=c*wt*wt/3.; }
          sum+=wt; cs+=wt*wt; }
        float al=clamp(1.-exp(-sum*2.2),0.,1.)*inSlit; col=mix(col,acc/max(cs,1e-4),al);
      }
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }` }));
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.985, R * 0.985, H, 144, 1, true).translate(0, H / 2, 0), new THREE.ShaderMaterial({
    uniforms: U, vertexShader: vs, side: THREE.BackSide, fragmentShader: common + `
    void main(){ float a=atan(vP.z,vP.x), y=vP.y; vec3 c=vec3(.05,.03,.022)+.02*vec3(1.,.8,.5)*y;
      if(y>${STRIP[0]}&&y<${STRIP[1]}){ // 직접 보이는 띠: 회전 번짐(슬릿이 없으면 뭉개진다)
        float sm=strobe>.5?0.:clamp(abs(omega)*.045,0.,1.2); c=vec3(0.); for(int i=0;i<9;i++) c+=stripAt(a-theta+sm*(float(i)/8.-.5),y); c*=.92*lamp/9.; }
      else if(y>${SLIT[0]}&&y<${SLIT[1]}){ float m=slitMask(a-theta,slitW); if(strobe<.5) m=mix(m,slitW/SEG,smoothstep(.8,4.,abs(omega))); c=mix(c,vec3(.34,.25,.13),m); }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  drum.add(outer, inner);
  const spin = new THREE.Group(); drum.add(spin);
  const sm = (geo, mat, y) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; m.castShadow = true; m.receiveShadow = true; spin.add(m); return m; };
  sm(new THREE.CylinderGeometry(R * 1.02, R * 0.9, 0.07, 96), walnut, -0.035);
  sm(new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.012, 96), std({ map: wood("#4a2b1b", "#160903") }), 0.006);
  for (const y of [0, H]) sm(new THREE.TorusGeometry(R * 1.003, 0.017, 10, 144), brass, y).rotation.x = Math.PI / 2;
  sm(new THREE.CylinderGeometry(0.03, 0.05, 0.2, 18), brass, 0.1); sm(new THREE.SphereGeometry(0.055, 20, 14), brass, 0.23);
  const shadowRing = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 48, 1, true).translate(0, H / 2, 0), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); shadowRing.castShadow = true; drum.add(shadowRing);

  /* ---- 회전 물리 ---- */
  const S = { theta: 0, omega: 0, target: 0, motor: true, strobe: false, disp: 0, slits: 0 };
  const VIEWS = { slit: [[0, 3.2, 3.42], [0, 2.24, 0]], top: [[0, 5.05, 3.0], [0, 1.95, 0]], hall: [[1.8, 3.6, 4.9], [0, 2.15, -0.7]] };
  let fly = null;
  const view = (k, ms = 1100) => { const [p, q] = VIEWS[k]; const wide = Math.max(1, 1.18 / cam.aspect); const P = new THREE.Vector3(...p), Q = new THREE.Vector3(...q); P.sub(Q).multiplyScalar(wide).add(Q); P.z = Math.min(P.z, 7.3);
    if (!ms) { fly = null; cam.position.copy(P); ctl.target.copy(Q); ctl.update(); return; } fly = { t: 0, ms, p0: cam.position.clone(), q0: ctl.target.clone(), P, Q }; };

  /* 드럼을 직접 잡고 돌리기 */
  const ray = new THREE.Raycaster(), hitDrum = (e) => { const b = renderer.domElement.getBoundingClientRect(); ray.setFromCamera({ x: ((e.clientX - b.x) / b.width) * 2 - 1, y: 1 - ((e.clientY - b.y) / b.height) * 2 }, cam); return ray.intersectObject(shadowRing).length > 0; };
  let grab = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { fly = null; if (hitDrum(e)) { ctl.enabled = false; grab = { x: e.clientX, t: performance.now(), v: 0 }; S.motor = false; renderer.domElement.setPointerCapture(e.pointerId); } }, { capture: true });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (!grab) { renderer.domElement.style.cursor = hitDrum(e) ? "grab" : "default"; return; }
    const now = performance.now(), dx = e.clientX - grab.x, dt = Math.max(4, now - grab.t) / 1000, k = 3.1 / renderer.domElement.clientHeight; // 화면 픽셀 → 라디안(θ+는 앞면이 왼쪽으로)
    S.theta -= dx * k; grab.v = grab.v * 0.6 + ((-dx * k) / dt) * 0.4; grab.x = e.clientX; grab.t = now;
  });
  const drop = () => { if (!grab) return; S.omega = performance.now() - grab.t > 140 ? 0 : THREE.MathUtils.clamp(grab.v, -13, 13); grab = null; ctl.enabled = true; onSpin?.("flick"); };
  renderer.domElement.addEventListener("pointerup", drop); renderer.domElement.addEventListener("pointercancel", drop);

  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(host); size(); view("slit", 0);
  let last = performance.now(), lastSeg = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!grab) { if (S.motor) S.omega += (S.target - S.omega) * (1 - Math.exp(-dt * 2.2)); else { S.omega *= Math.exp(-dt * 0.16); if (Math.abs(S.omega) < 0.04) S.omega = 0; } S.theta += S.omega * dt; }
    const seg = Math.floor(S.theta / SEG); if (seg !== lastSeg) { S.slits += Math.abs(seg - lastSeg); lastSeg = seg; onSlit?.(S.omega); }
    S.disp = S.strobe ? seg * SEG : S.theta;
    U.theta.value = S.disp; U.omega.value = grab ? 0 : S.omega; U.strobe.value = S.strobe ? 1 : 0; spin.rotation.y = -S.disp;
    loopTex.offset.x = (11 - (((seg % 12) + 12) % 12)) / 12; // 띠에는 역순으로 붙어 있어 θ+ 회전이 정방향 재생
    if (fly) { fly.t += dt * 1000; const k = Math.min(1, fly.t / fly.ms), e = k * k * (3 - 2 * k); cam.position.lerpVectors(fly.p0, fly.P, e); ctl.target.lerpVectors(fly.q0, fly.Q, e); if (k >= 1) fly = null; }
    ctl.update(); U.camL.value.copy(cam.position).sub(drum.position); renderer.render(scene, cam);
  }
  requestAnimationFrame(tick);

  return {
    S, U, cam, view, stripC, rawC,
    setRPM(r) { S.target = (r / 60) * TAU; S.motor = true; },
    push(v = 1) { S.motor = false; S.omega = THREE.MathUtils.clamp(S.omega + 2.2 * v, -13, 13); },
    stop() { S.motor = true; S.target = 0; },
    updateStrip() { strip.needsUpdate = true; loopTex.needsUpdate = true; frameTexs.forEach((x) => (x.needsUpdate = true)); },
    setPlate(a, b) { const c = plateC.getContext("2d"); c.fillStyle = "#e4cf9a"; c.fillRect(0, 0, 768, 256); c.strokeStyle = "#4b2d14"; c.lineWidth = 6; c.strokeRect(14, 14, 740, 228); c.fillStyle = "#3a2210"; c.textAlign = "center"; let f = 84; do c.font = `700 ${f--}px Georgia,"Nanum Myeongjo","Batang",serif`; while (c.measureText(a).width > 680); c.fillText(a, 384, 132); c.font = `italic 40px Georgia,"Batang",serif`; c.fillText(b, 384, 200); plateT.needsUpdate = true; },
    snapshot() { return renderer.domElement.toDataURL("image/png"); },
  };
}
