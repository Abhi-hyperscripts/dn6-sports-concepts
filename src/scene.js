// DN6 Sports — "Match ball": a cinematic scroll-driven scene (three r160, bundled with esbuild).
// One floodlit ball in a dark dressing room re-skins from cricket to football to basketball as you scroll.
// DN6's catalogue renders appear as plates that always face the lens and flip to show name and number.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';


const touch = matchMedia('(hover: none)').matches;
function gpuTier() {
  const q = new URLSearchParams(location.search).get('q'); if (q) return Math.max(0, Math.min(2, +q));
  try {
    const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return 2;
    const ext = gl.getExtension('WEBGL_debug_renderer_info'), r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    let t = 2;
    if (/Apple M\d|RTX|GTX 1[6-9]\d\d|GTX 10[6-8]0|RX [5-7]\d\d\d|Radeon Pro|Arc A\d/i.test(r)) t = 0;
    else if (/Apple GPU|Iris\(R\) Xe|Iris Xe|Adreno \(TM\) [6-9]\d\d|Mali-G7\d|Radeon/i.test(r)) t = 1;
    if (/SwiftShader|llvmpipe|Software|Basic Render/i.test(r)) t = 2;
    if (touch || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4) t = Math.max(t, 1);
    return t;
  } catch (e) { return 1; }
}
let TIER = gpuTier();

const DPR_BY_TIER = [1.5, 1.25, 1], SHADOW_BY_TIER = [2048, 1024, 512];

// camera language: one angle and one move per chapter (degrees; d = x fit distance; ly = look height x subject height)
const DEF = { az: 0, el: 8, d: 1, fov: 28, roll: 0, ly: 0.5 };
const INTRO = { az: -46, el: 5, d: 0.36, fov: 20, roll: -5, ly: 0.5 };
export const SHOTS = {
  hero: [{ az: -24, el: 3, d: 1.3 }, { az: 18, el: 10, d: 0.92 }],                                   // low three-quarter, push in
  cricket: [{ az: -52, el: 11, d: 2.0, fov: 32 }, { az: -14, el: 5, d: 1.65, fov: 32 }],              // wide orbit as the kits rise
  name: [{ az: 58, el: 3, d: 1.8 }, { az: 6, el: 6, d: 1.5, ly: 0.56 }],                             // profile glide to head-on
  football: [{ az: 26, el: 62, d: 1.9 }, { az: 44, el: 15, d: 1.5 }],                                 // bird's-eye, crane down
  basket: [{ az: -72, el: -9, d: 1.3, fov: 38, roll: -5 }, { az: -18, el: 2, d: 1.55, fov: 34 }],     // worm's-eye
  parade: [{ az: 0, el: 3, d: 2.3 }, { az: 12, el: 6, d: 2.3 }],                                      // locked off while kits sweep the lens
  squad: [{ az: 2, el: 52, d: 3.1, fov: 36 }, { az: -14, el: 5, d: 2.35, fov: 36, ly: 0.62 }],        // high team-photo, crane down
  proof: [{ az: 60, el: 18, d: 1.05, roll: 8 }, { az: -30, el: 7, d: 0.8, roll: -5 }],                // Dutch orbit, macro on the seam
};
export const MOODS = {
  hero: ['#eef2ff', '#6f8cff'], cricket: ['#fff1dc', '#7f97ff'], name: ['#eef2ff', '#8aa2ff'], football: ['#ffffff', '#5f7dff'],
  basket: ['#ffe0b0', '#ff9c3a'], parade: ['#ffffff', '#5f7dff'], squad: ['#ffe3ae', '#f0a91b'], proof: ['#fff0d6', '#7f97ff'],
};
// which skin the ball wears per chapter: cricket, football, basketball
const SKIN = { hero: 0, cricket: 0, name: 0, football: 1, basket: 2, parade: 2, squad: 0, proof: 0 };

const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

export async function createScene(canvas, { designs, onFirstFrame, onReady } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  let DPR = Math.min(devicePixelRatio || 1, DPR_BY_TIER[TIER]); renderer.setPixelRatio(DPR);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = TIER < 2 ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; let shadowFrames = 30;

  const BG = '#03051a';
  const scene = new THREE.Scene(); scene.background = new THREE.Color(BG); scene.fog = new THREE.FogExp2(BG, 0.045);
  scene.environment = studioEnvironment(renderer);
  const camera = new THREE.PerspectiveCamera(28, innerWidth / innerHeight, 0.1, 90); scene.add(camera);

  scene.add(new THREE.HemisphereLight('#cfd9ff', '#05071c', 0.2));
  const key = new THREE.SpotLight('#eef2ff', 0, 0, 0.42, 0.95, 1.1); key.position.set(2.6, 8.4, 5.2); key.castShadow = true;
  key.shadow.mapSize.setScalar(SHADOW_BY_TIER[TIER]); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.03; key.shadow.radius = 7;
  scene.add(key, key.target); key.target.position.set(0, 1.2, 0);
  const rim = new THREE.SpotLight('#6f8cff', 60, 0, 0.7, 0.9, 1.1); rim.position.set(-4.5, 5, -2.6); scene.add(rim, rim.target); rim.target.position.set(0, 1.5, 0);
  const kick = new THREE.PointLight('#f0a91b', 6, 9, 1.4); kick.position.set(2.4, 0.5, 2.2); scene.add(kick);

  // ---------- the room: gloss floor and lacquered lockers falling into the dark ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshPhysicalMaterial({ color: '#070b2c', roughness: 0.2, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.25 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const lacquer = new THREE.MeshPhysicalMaterial({ color: '#050d44', roughness: 0.3, clearcoat: TIER < 2 ? 1 : 0, clearcoatRoughness: 0.18 });
  const brass = new THREE.MeshPhysicalMaterial({ color: '#d39a2c', metalness: 1, roughness: 0.26 });
  // Lockers built like the real thing: a dark steel carcass, an inset door with a shadow gap, louvred vents made of
  // actual slats, hinges, a lock, a pull and a stamped number plate. Tall and narrow, as lockers are.
  lacquer.roughness = 0.42; lacquer.clearcoat = TIER < 2 ? 0.35 : 0; lacquer.clearcoatRoughness = 0.4; lacquer.metalness = 0.25;
  const carcassM = new THREE.MeshStandardMaterial({ color: '#02041a', roughness: 0.7, metalness: 0.3 }), voidM = new THREE.MeshBasicMaterial({ color: '#010210' });
  const steel = new THREE.MeshPhysicalMaterial({ color: '#9aa3c4', metalness: 1, roughness: 0.32 });
  const LW = 0.9, LH = 4.5, LZ = -5.2, NL = 14, PITCH = LW + 0.035;
  const carcass = new THREE.Mesh(new THREE.BoxGeometry(PITCH * (NL * 2 + 1) + 0.1, LH + 0.5, 0.5), carcassM); carcass.position.set(0, LH / 2 + 0.1, LZ - 0.2); carcass.receiveShadow = true; scene.add(carcass);
  const cap = new THREE.Mesh(new RoundedBoxGeometry(PITCH * (NL * 2 + 1) + 0.2, 0.16, 0.66, 3, 0.03), lacquer); cap.position.set(0, LH + 0.36, LZ - 0.14); scene.add(cap);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(PITCH * (NL * 2 + 1) + 0.1, 0.24, 0.5), carcassM); plinth.position.set(0, 0.12, LZ - 0.16); scene.add(plinth);
  const doorG = new RoundedBoxGeometry(LW, LH, 0.07, 4, 0.025), pullG = new RoundedBoxGeometry(0.035, 0.34, 0.05, 3, 0.015), ventG = new THREE.PlaneGeometry(LW * 0.62, 0.56);
  const hingeG = new THREE.CylinderGeometry(0.022, 0.022, 0.2, 12), lockG = new THREE.CylinderGeometry(0.035, 0.035, 0.03, 20), plateG2 = new RoundedBoxGeometry(0.24, 0.12, 0.016, 2, 0.008);
  const louvreG = new RoundedBoxGeometry(LW * 0.62, 0.038, 0.012, 1, 0.004), SL = 7;
  const count = NL * 2 + 1, slats = new THREE.InstancedMesh(louvreG, lacquer, count * SL * 2), dm = new THREE.Object3D(); let si = 0;
  const tint = new THREE.Color();
  for (let i = -NL; i <= NL; i++) {
    const x = i * PITCH, dz = LZ + 0.07, mat = lacquer.clone(); tint.set('#050d44').offsetHSL(0, 0, (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.012); mat.color.copy(tint);
    const door = new THREE.Mesh(doorG, mat); door.position.set(x, LH / 2 + 0.26, dz); door.rotation.y = (Math.sin(i * 7.3) * 0.5) * 0.012; door.receiveShadow = true; scene.add(door);
    for (const vy of [LH * 0.84, LH * 0.14]) {
      const v = new THREE.Mesh(ventG, voidM); v.position.set(x, vy + 0.26, dz + 0.036); scene.add(v);
      for (let k = 0; k < SL; k++) { dm.position.set(x, vy + 0.26 + (k - (SL - 1) / 2) * 0.075, dz + 0.046); dm.rotation.set(-0.7, 0, 0); dm.updateMatrix(); slats.setMatrixAt(si++, dm.matrix); }
    }
    const pull = new THREE.Mesh(pullG, brass); pull.position.set(x + LW * 0.36, LH * 0.5 + 0.26, dz + 0.06); scene.add(pull);
    const lock = new THREE.Mesh(lockG, steel); lock.rotation.x = Math.PI / 2; lock.position.set(x + LW * 0.36, LH * 0.5 + 0.56, dz + 0.045); scene.add(lock);
    for (const hy of [LH * 0.2, LH * 0.8]) { const h = new THREE.Mesh(hingeG, steel); h.position.set(x - LW / 2 + 0.01, hy + 0.26, dz + 0.04); scene.add(h); }
    const nc = document.createElement('canvas'); nc.width = 128; nc.height = 64; const nx = nc.getContext('2d'); nx.fillStyle = '#c8922a'; nx.fillRect(0, 0, 128, 64);
    nx.fillStyle = '#3a2606'; nx.font = '900 44px "Big Shoulders Display", Impact, sans-serif'; nx.textAlign = 'center'; nx.textBaseline = 'middle'; nx.fillText(String(i + NL + 1).padStart(2, '0'), 64, 35);
    const nt = new THREE.CanvasTexture(nc); nt.colorSpace = THREE.SRGBColorSpace;
    const np = new THREE.Mesh(plateG2, [brass, brass, brass, brass, new THREE.MeshPhysicalMaterial({ map: nt, metalness: 1, roughness: 0.3 }), brass]); np.position.set(x, LH * 0.7 + 0.26, dz + 0.04); scene.add(np);
  }
  slats.instanceMatrix.needsUpdate = true; scene.add(slats);
  const walnut = new THREE.MeshPhysicalMaterial({ color: '#3a2114', roughness: 0.46, clearcoat: TIER < 2 ? 0.5 : 0, clearcoatRoughness: 0.35 });
  { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#6b3f24'; x.fillRect(0, 0, 512, 64);
    for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${20 + Math.random() * 30},${8 + Math.random() * 14},4,${0.12 + Math.random() * 0.25})`; x.lineWidth = 0.6 + Math.random() * 1.6; const y = Math.random() * 64; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(170, y + Math.random() * 8 - 4, 340, y + Math.random() * 8 - 4, 512, y + Math.random() * 6 - 3); x.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; walnut.map = t; walnut.color.set('#8a6a55'); walnut.bumpMap = t; walnut.bumpScale = 0.6; }
  const slatG = new RoundedBoxGeometry(5.6, 0.07, 0.2, 3, 0.02), legG = new RoundedBoxGeometry(0.06, 0.5, 0.52, 2, 0.02);
  for (const bx of [-6.4, 0, 6.4]) { const bench = new THREE.Group(); bench.position.set(bx, 0, -3.9);
    for (let k = 0; k < 2; k++) { const sl = new THREE.Mesh(slatG, walnut); sl.position.set(0, 0.54, (k - 0.5) * 0.25); sl.castShadow = sl.receiveShadow = true; bench.add(sl); }
    for (const lx of [-2.3, 2.3]) { const lg = new THREE.Mesh(legG, brass); lg.position.set(lx, 0.25, 0); lg.castShadow = true; bench.add(lg); }
    scene.add(bench); }
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color('#9db2ff') } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vY = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform float uK; uniform vec3 uC; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float a = pow(abs(dot(normalize(vN), normalize(vV))), 2.4) * smoothstep(0., .25, vY) * smoothstep(1.05, .35, vY); gl_FragColor = vec4(uC * a * uK * .08, 1.); }' });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(2.3, 9, 48, 1, true), beamMat); beam.position.set(0.6, 4.7, -1.4); beam.rotation.set(0.1, 0, -0.14); if (TIER < 2) scene.add(beam);

  // ---------- the ball: one sphere, three skins computed per pixel (colour and relief) ----------
  const R = 0.62, cen = [];
  { const ico = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = new Set(), v = new THREE.Vector3(), faces = [];
    for (let i = 0; i < ico.count; i += 3) { const c = new THREE.Vector3(); for (let k = 0; k < 3; k++) { v.fromBufferAttribute(ico, i + k); c.add(v); const id = v.toArray().map((n) => n.toFixed(3)).join(); if (!seen.has(id)) { seen.add(id); cen.push(v.clone().normalize()); } } faces.push(c.normalize()); }
    cen.push(...faces); }
  const BU = { uW: { value: new THREE.Vector3(1, 0, 0) }, uCen: { value: cen }, uBump: { value: 0.02 }, uDisp: { value: 0.02 } };
  const one = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); one.needsUpdate = true;
  const ballMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.34, clearcoat: 0.8, clearcoatRoughness: 0.38, bumpMap: one, bumpScale: 0, envMapIntensity: 0.6 });
  const BALL_GLSL = `uniform vec3 uW; uniform vec3 uCen[32];
      float hsh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(mix(hsh(i),hsh(i+vec3(1,0,0)),f.x),mix(hsh(i+vec3(0,1,0)),hsh(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hsh(i+vec3(0,0,1)),hsh(i+vec3(1,0,1)),f.x),mix(hsh(i+vec3(0,1,1)),hsh(i+vec3(1,1,1)),f.x),f.y),f.z); }
      // colour, height (0..1, drives real displacement and the fine relief) and a roughness offset, per skin
      void ballSurf(in vec3 p, out vec3 col, out float h, out float rg){
        // cricket: lacquered cherry leather, a proud seam of six stitched rows, the faint quarter seam
        float ay = abs(p.y), phi = atan(p.z, p.x), sg = p.y < 0. ? -1. : 1.;
        float ridge = smoothstep(.1, .028, ay), rows = 0.;
        for (int k = 0; k < 3; k++){ float ry = .013 + float(k)*.026;
          float st = fract(phi*46./3.14159 + float(k)*.5 + sg*(ay-ry)*30.);
          rows = max(rows, smoothstep(.0095, .004, abs(ay-ry)) * smoothstep(.3, .42, st) * smoothstep(1., .88, st)); }
        float grain = vn(p*60.)*.5 + vn(p*170.)*.3 + vn(p*420.)*.2, scuff = smoothstep(.55, .9, vn(p*3.4 + 7.));
        vec3 cA = mix(vec3(.25,.006,.012), vec3(.13,.004,.008), vn(p*4.)); cA *= .8 + .2*grain; cA = mix(cA, cA*1.5 + .02, scuff*.25);
        cA = mix(cA, vec3(.8,.74,.6) * (.8 + .2*vn(p*300.)), rows);
        float hA = ridge*.62 + rows*.38 + grain*.035 - smoothstep(.006, 0., abs(p.x))*(1.-ridge)*.22;
        float rA = rows*.45 + scuff*.22 + (grain-.5)*.16;
        // football: 32 puffed panels with stitched valleys
        float d1 = -2., d2 = -2.; int i1 = 0;
        for (int i = 0; i < 32; i++){ float d = dot(p, uCen[i]) - (i < 12 ? .014 : 0.); if (d > d1){ d2 = d1; d1 = d; i1 = i; } else if (d > d2) d2 = d; }
        float e = d1 - d2, puff = smoothstep(0., .075, e), seam = smoothstep(.012, .003, e), lg = vn(p*110.)*.6 + vn(p*300.)*.4;
        vec3 cB = mix(vec3(.6,.6,.62), vec3(.02,.04,.24), i1 < 12 ? 1. : 0.) * (.86 + .14*lg); cB = mix(cB, vec3(.05,.05,.07), seam*.8);
        float hB = puff*.85 + lg*.04, rB = seam*.3 + (lg-.5)*.14;
        // basketball: pebbled composite, sunken black channels
        float l = min(min(abs(p.z), abs(p.y)), abs(abs(p.x) - (.6 + .22*p.y*p.y)));
        float ch = smoothstep(.03, .014, l), pv = vn(p*95.), peb = smoothstep(.25, .8, pv) * (1.-ch);
        vec3 cC = mix(vec3(.5,.15,.028) * (.72 + .34*peb), vec3(.02,.018,.018), ch);
        float hC = .6*(1.-ch) + peb*.2, rC = -peb*.12 + ch*.1;
        col = cA*uW.x + cB*uW.y + cC*uW.z; h = hA*uW.x + hB*uW.y + hC*uW.z; rg = rA*uW.x + rB*uW.y + rC*uW.z; }
      `;
  ballMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, BU);
    s.vertexShader = 'varying vec3 vOP; uniform float uDisp;\n' + BALL_GLSL + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        vOP = position; { vec3 c0; float h0; float r0; vec3 n0 = normalize(position); ballSurf(n0, c0, h0, r0); transformed += n0 * (h0 * uDisp); }`);
    s.fragmentShader = 'uniform float uBump; varying vec3 vOP;\n' + BALL_GLSL + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n vec3 bCol; float bH; float bR; ballSurf(normalize(vOP), bCol, bH, bR); diffuseColor.rgb = bCol;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + bR, .06, 1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = perturbNormalArb(-vViewPosition, normal, vec2(dFdx(bH), dFdy(bH)) * uBump, faceDirection);');
  };
  const ballTilt = new THREE.Group(), ball = new THREE.Mesh(new THREE.SphereGeometry(R, TIER === 2 ? 96 : 256, TIER === 2 ? 72 : 192), ballMat);
  ball.castShadow = true; ballTilt.add(ball); ballTilt.rotation.set(0.25, 0, 1.12); ballTilt.position.set(0, 1.5, 0); scene.add(ballTilt);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false, opacity: 0.8 }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.004; scene.add(blob);

  // ---------- kit plates: DN6's catalogue renders, always square to the lens ----------
  const tex = {}, N = 12, PW = 1.3, PH = 1.72;
  const getTex = async (k) => { if (tex[k]) return tex[k]; const t = new THREE.Texture(await loadImg(`../assets/img/${k}.webp`)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return (tex[k] = t); };
  await Promise.all(designs.flatMap((c) => [getTex('f' + c), getTex('b' + c)]));
  const plateG = new THREE.PlaneGeometry(PW, PH), plates = [];
  for (let i = 0; i < N; i++) {
    const m = new THREE.MeshBasicMaterial({ map: tex['f' + designs[i % designs.length]], alphaTest: 0.5, fog: false, color: new THREE.Color(1.5, 1.5, 1.5) });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float pl = dot(diffuseColor.rgb, vec3(.299,.587,.114)); diffuseColor.rgb = max(vec3(0.), mix(vec3(pl), diffuseColor.rgb, 1.28));'); };
    m.alphaToCoverage = TIER === 0;
    const mesh = new THREE.Mesh(plateG, m); mesh.castShadow = true; mesh.visible = false; scene.add(mesh);
    plates.push({ mesh, m, key: 'f' + designs[i % designs.length], want: 'f' + designs[i % designs.length], flip: 1, pos: new THREE.Vector3(0, -2, -2), s: 0, ph: i * 1.7 });
  }
  const subject = { height: R * 2, baseY: 1.5 - R, radius: R };

  // ---------- post ----------
  const rt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, { type: THREE.HalfFloatType, samples: TIER === 0 ? 4 : 0 });
  const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(DPR);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 8, aperture: 0.0005, maxblur: 0.006 }); bokeh.enabled = TIER === 0; composer.addPass(bokeh);
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.2, 0.5, 0.96); bloom.enabled = TIER < 2; composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const film = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uFade: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform float uFade; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime*7.)*43758.5453); }
      void main(){ vec3 c = texture2D(tDiffuse, vUv).rgb; c = pow(c, vec3(1.02, 1., .96)); c = mix(c, c*c*(3.-2.*c), .2);
        c *= mix(.5, 1., smoothstep(1.1, .25, length((vUv-.5)*vec2(1.25, 1.)))); c += (h(vUv*vec2(1920.,1080.)) - .5) * .03 * smoothstep(0., .25, dot(c, vec3(.33)) + .05);
        gl_FragColor = vec4(c * uFade, 1.); }` });
  composer.addPass(film);
  const shade = document.createElement('div'); shade.style.cssText = 'position:fixed;inset:0;z-index:0;pointer-events:none;background:#000;opacity:0'; canvas.after(shade);

  // warm-compile everything behind the dark opening (row jerseys included)
  plates.forEach((P) => { P.mesh.visible = true; }); renderer.compile(scene, camera); Object.values(tex).forEach((t) => renderer.initTexture(t)); composer.render(); plates.forEach((P) => { P.mesh.visible = false; });

  function applyTier(t) {
    TIER = t; DPR = Math.min(devicePixelRatio || 1, DPR_BY_TIER[t]); renderer.setPixelRatio(DPR); composer.setPixelRatio(DPR);
    bokeh.enabled = t === 0; bloom.enabled = t < 2;
    [composer.renderTarget1, composer.renderTarget2].forEach((r) => { if (r.samples) { r.samples = 0; r.dispose(); } });
    key.shadow.mapSize.setScalar(SHADOW_BY_TIER[t]); if (key.shadow.map) { key.shadow.map.dispose(); key.shadow.map = null; } shadowFrames = 3;
    composer.setSize(innerWidth, innerHeight);
  }
  function resize() { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight); }
  addEventListener('resize', resize); resize();


  // ---------- state driven by the page ----------
  let shot = 'hero', shotP = 0, side = 1, dipGoal = 0, dipK = 0, active = true, mx = 0, my = 0;
  const cam = { ...DEF, ...INTRO, ox: 0, oy: 0 }, look = new THREE.Vector3(), moodKey = new THREE.Color('#eef2ff'), moodRim = new THREE.Color('#6f8cff');
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; } }, { passive: true });
  const clamp = (x) => Math.min(1, Math.max(0, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const W = new THREE.Vector3(1, 0, 0), ballGoal = new THREE.Vector3(0, 1.5, 0), T = new THREE.Vector3(), spinV = { v: 0.5 };
  const TRIO = [[-1.55, 1.62, -1.5], [0.15, 1.86, -2.3], [1.75, 1.58, -1.3]];
  const SETS = { cricket: [0, 2, 1], name: [0, 2, 1], football: [7, 3, 6], basket: [5, 4, 8] };   // indexes into designs
  // where each plate should be for this chapter: [x, y, z, scale, artwork key, cameraSpace]
  function layout(i, p) {
    const d = (n) => designs[n % designs.length];
    if (SETS[shot]) {
      if (i > 2) return null; const e = ss(0.08 + i * 0.07, 0.4 + i * 0.07, p), q = [TRIO[i][0] * 0.74, TRIO[i][1], TRIO[i][2]];
      if (shot === 'name' && i === 0) { const f = ss(0.12, 0.45, p); return [q[0] + (0.1 - q[0]) * f, q[1] + (1.52 - q[1]) * f, q[2] + (1.0 - q[2]) * f, 1 + 0.12 * f, (p > 0.5 ? 'b' : 'f') + d(SETS.name[0])]; }
      const rise = shot === 'cricket' ? e : 1;
      return [q[0], q[1] - (1 - rise) * 2.6, q[2], shot === 'name' ? 0.9 : rise, 'f' + d(SETS[shot][i])];
    }
    if (shot === 'parade') { const a = (i / N) * Math.PI * 2 + p * Math.PI * 1.7; return [Math.sin(a) * 5.4, Math.sin(a * 2 + i) * 0.16, -7.4 + Math.cos(a) * 3.2, 1.15, 'f' + d(i), true]; }
    if (shot === 'squad') { if (i > 10) return null; const back = i < 6, k = back ? i - 2.5 : i - 6 - 2, e = ss(0.02 + Math.abs(k) * 0.04, 0.34 + Math.abs(k) * 0.04, p);
      return [k * (back ? 1.22 : 1.3), (back ? 2.22 : 1.2) - (1 - e) * 3, back ? -1.9 : -0.7, e, (p > 0.5 + Math.abs(k) * 0.03 ? 'b' : 'f') + d(i)]; }
    return null;
  }

  let last = performance.now(), time = 0, start = -1, readyFired = false, perfSince = 0, perfSum = 0, perfN = 0;
  function frame() {
    requestAnimationFrame(frame);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    if (!active || document.hidden) return;
    if (start < 0) { start = now; onFirstFrame && onFirstFrame(); }
    const it = (now - start) / 1000;
    if (it > 5 && TIER < 2) { if (!perfSince) perfSince = now; perfSum += dt; perfN++; if (now - perfSince > 2500) { if (perfSum / perfN > 0.024) applyTier(TIER + 1); perfSince = now; perfSum = perfN = 0; } }
    const lamp = it < 0.5 ? 0 : it < 0.62 ? 0.7 : it < 0.74 ? 0.08 : it < 0.9 ? 0.95 : Math.min(1, 0.9 + (it - 0.9) * 0.3);
    key.intensity = 100 * lamp; kick.intensity = 6 * lamp; beamMat.uniforms.uK.value = lamp; beamMat.uniforms.uC.value.lerp(moodRim, Math.min(1, dt * 1.4));
    if (!readyFired && it > 2.0) { readyFired = true; onReady && onReady(); }

    // the ball: skin, place, spin
    const p = shotP, k3 = Math.min(1, dt * 3), sk = SKIN[shot] ?? 0;
    T.set(sk === 0 ? 1 : 0, sk === 1 ? 1 : 0, sk === 2 ? 1 : 0); W.lerp(T, Math.min(1, dt * 2.6));
    const sum = W.x + W.y + W.z; BU.uW.value.copy(W).divideScalar(sum);
    const morph = 1 - Math.max(W.x, W.y, W.z) / sum;                       // 0 settled, up to .5 mid change
    ballMat.roughness = 0.5 * W.x + 0.5 * W.y + 0.8 * W.z; ballMat.clearcoat = 0.32 * W.x + 0.2 * W.y + 0.0 * W.z;
    if (shot === 'name') ballGoal.set(-1.25, R, 0.5); else if (shot === 'parade') ballGoal.set(0, R, -2.6); else if (shot === 'squad') ballGoal.set(0, R, 0.9); else if (SETS[shot]) ballGoal.set(0, 1.42, 0.5); else ballGoal.set(0, 1.5, 0);
    const drop = it < 2.4 ? (1 - ss(0.3, 2.4, it)) * 2.2 : 0;
    ballTilt.position.lerp(ballGoal, k3); const by = ballTilt.position.y + drop + Math.sin(time * 0.9) * 0.03 * clamp(ballTilt.position.y - R);
    spinV.v += ((0.45 + morph * 22) - spinV.v) * Math.min(1, dt * 5); ball.rotation.y += dt * spinV.v;
    const rest = ballTilt.position.y; ballTilt.position.y = by; ballTilt.updateMatrixWorld();
    blob.position.x = ballTilt.position.x; blob.position.z = ballTilt.position.z; const bh = Math.max(0, by - R); blob.scale.setScalar(1.5 + bh * 1.1); blob.material.opacity = 0.75 / (1 + bh * 1.6);

    // the shot list, scrubbed by scroll, damped, framed beside the copy
    const narrow = camera.aspect < 0.8, SH = SHOTS[shot] || SHOTS.hero, k = shotP * shotP * (3 - 2 * shotP), goal = {};
    for (const q of Object.keys(DEF)) { const a = SH[0][q] ?? DEF[q], b = SH[1][q] ?? DEF[q]; goal[q] = a + (b - a) * k; }
    goal.ox = narrow ? 0 : side * 0.17; goal.oy = narrow ? 0.18 : 0;
    const intro = clamp((it - 0.4) / 3.8), ie = 1 - Math.pow(1 - intro, 3);
    if (ie < 1) for (const q in INTRO) goal[q] = INTRO[q] + (goal[q] - INTRO[q]) * ie;
    const damp = ie < 1 ? 1 : Math.min(1, dt * 1.6);
    for (const q in goal) { let d = goal[q] - (cam[q] ?? 0); if (q === 'az') d = ((d + 540) % 360) - 180; cam[q] = (cam[q] ?? 0) + d * damp; }
    const H = subject.height, fit = Math.max(H * 0.5 + 0.3, subject.radius * 1.05 + 0.2), fov = cam.fov * (narrow ? 1.3 : 1);
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const dist = fit / Math.tan(fov * Math.PI / 360) * cam.d * (narrow ? 1.35 : 1);
    const az = (cam.az + mx * 7 + Math.sin(time * 0.7) * 0.5 + Math.sin(time * 1.9) * 0.2) * Math.PI / 180, el = (cam.el - my * 5 + Math.sin(time * 0.5 + 1) * 0.35) * Math.PI / 180;
    look.set(0, subject.baseY + H * cam.ly, 0);
    camera.position.set(Math.sin(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist);
    camera.position.y = Math.max(camera.position.y, 0.22); camera.lookAt(look); camera.rotateZ(cam.roll * Math.PI / 180);
    camera.setViewOffset(innerWidth, innerHeight, -cam.ox * innerWidth, cam.oy * innerHeight, innerWidth, innerHeight); camera.updateMatrixWorld();

    // plates: glide to their marks, stay square to the lens, turn over when their artwork changes
    let moving = morph > 0.01 || drop > 0;
    for (let i = 0; i < N; i++) {
      const P = plates[i], L = layout(i, p), kk = Math.min(1, dt * (L && L[5] ? 9 : 3.2));
      if (L) { T.set(L[0], L[1], L[2]); if (L[5]) camera.localToWorld(T); else if (!narrow) { const me = camera.matrixWorld.elements, rl = Math.hypot(me[0], me[2]) || 1, sh = side * (shot === 'squad' ? 1.7 : 1.05); T.x += me[0] / rl * sh; T.z += me[2] / rl * sh; } P.pos.lerp(T, kk); P.s += (L[3] - P.s) * kk; P.want = L[4]; } else P.s += (0 - P.s) * kk;
      const vis = P.s > 0.02; P.mesh.visible = vis; if (!vis) continue;
      const fg = P.want === P.key ? 1 : 0; P.flip += (fg - P.flip) * Math.min(1, dt * 9);
      if (!fg && P.flip < 0.06) { P.key = P.want; P.m.map = tex[P.key]; }
      if (Math.abs(P.s - (L ? L[3] : 0)) > 0.01 || P.flip < 0.98) moving = true;
      P.mesh.position.copy(P.pos); P.mesh.position.y += Math.sin(time * 0.8 + P.ph) * 0.025;
      P.mesh.quaternion.copy(camera.quaternion); P.mesh.scale.set(Math.max(0.02, P.flip) * P.s, P.s, 1);
    }
    if (moving || shot === 'parade') shadowFrames = 2;
    if (shadowFrames > 0) { renderer.shadowMap.needsUpdate = true; shadowFrames--; }

    key.color.lerp(moodKey, Math.min(1, dt * 1.4)); rim.color.lerp(moodRim, Math.min(1, dt * 1.4));
    if (bokeh.enabled) bokeh.uniforms.focus.value = camera.position.distanceTo(shot === 'parade' ? T.set(0, 0, -4.4).applyMatrix4(camera.matrixWorld) : shot === 'squad' ? T.set(0, 1.6, -1.2) : shot === 'name' ? T.set(0.1, 1.5, 1) : ballTilt.position);
    dipK += (Math.max(dipGoal, morph * 0.6) - dipK) * Math.min(1, dt * 4);
    film.uniforms.uFade.value = Math.min(1, it / 0.5) * (1 - dipK); film.uniforms.uTime.value = time;
    if (TIER === 2) { renderer.render(scene, camera); shade.style.opacity = (1 - film.uniforms.uFade.value).toFixed(3); }
    else { shade.style.opacity = '0'; composer.render(); }
    ballTilt.position.y = rest;
  }
  requestAnimationFrame(frame);

  return {
    setShot(name, p) { shot = name; shotP = clamp(p || 0); const m = MOODS[name]; if (m) { moodKey.set(m[0]); moodRim.set(m[1]); } },
    setSide(s) { side = s; }, setDip(k) { dipGoal = Math.min(0.85, Math.max(0, k)); }, setActive(a) { active = a; },
    get tier() { return TIER; },
  };
}


// a dark room with cool softboxes and one gold strip: what makes fabric sheen, lacquer and brass read as real
function studioEnvironment(renderer) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer);
  s.add(new THREE.Mesh(new THREE.BoxGeometry(24, 12, 24), new THREE.MeshBasicMaterial({ color: '#05081f', side: THREE.BackSide })));
  const panel = (w, h, col, k, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 1, 0); s.add(m); };
  panel(5, 3.5, '#f2f5ff', 7, [3.5, 7, 4]); panel(1.2, 7, '#ffd9a0', 2.6, [-7, 3, 2]); panel(1.2, 7, '#9db2ff', 2.4, [5, 3, -6]); panel(12, 1.4, '#8fa6ff', 0.7, [0, -0.6, 8]);
  const tex = pm.fromScene(s, 0.03).texture; pm.dispose(); return tex;
}


// soft contact shadow under the ball
function blobTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(0.5, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
