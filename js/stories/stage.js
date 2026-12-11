// Shared 3D stage for a story: ONE renderer (phones dislike several WebGL contexts), any number of locations.
// A location is built once by a builder (loc-cafe.js, loc-office.js…) and kept; switching fades through black.
// Look: toon shading with soft bands, colour grading, glow sprites instead of bloom, CC0 Quaternius models.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { retarget, vrmMap } from '../engine/retarget.js';
import { makeFace } from '../engine/face.js';

export const MOBILE = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const M_URL = new URL('../../assets/models/', import.meta.url).href;

// ---------------------------------------------------------------- shared look (also used by the location builders)
export const GRAD = (() => { // 4 soft light bands
  const d = new Uint8Array([70, 140, 205, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const matCache = new Map();
export function toon(color, o = {}) {
  const c = new THREE.Color(color);
  const key = c.getHexString() + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshToonMaterial({ color: c, gradientMap: GRAD, ...o }));
  return matCache.get(key);
}
// VRoid faces and hair are already painted with their shading: a high floor keeps the toon bands from cutting across them
const GRAD_SOFT = (() => {
  const d = new Uint8Array([178, 214, 240, 255]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
const GRAD_CAST = (() => {
  const d = new Uint8Array([105, 161, 218, 254]);
  const t = new THREE.DataTexture(d, 4, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
export const toonMap = (map, o = {}) => new THREE.MeshToonMaterial({ map, gradientMap: GRAD, ...o });
// a little colour grading so every model sits in the same palette (warm interior, slightly desaturated)
function grade(c) {
  const hsl = {}; c.getHSL(hsl);
  return new THREE.Color().setHSL(hsl.h, hsl.s * 0.82, Math.min(0.92, hsl.l * 1.04 + 0.015)).lerp(new THREE.Color('#ffb070'), 0.06);
}
function softenNormals(geometry) {
  const pos = geometry.attributes.position, normals = geometry.attributes.normal;
  if (!pos || !normals) return;
  const buckets = new Map(), smoothed = new Float32Array(normals.count * 3);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), sum = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    const key = [pos.getX(i), pos.getY(i), pos.getZ(i)].map(x => Math.round(x * 1e5)).join(',');
    let group = buckets.get(key);
    if (!group) buckets.set(key, group = []);
    group.push(i);
  }
  for (const group of buckets.values()) {
    for (const i of group) {
      a.fromBufferAttribute(normals, i); sum.copy(a);
      for (const j of group) {
        if (j === i) continue;
        b.fromBufferAttribute(normals, j);
        if (a.dot(b) > .40) sum.add(b);
      }
      sum.normalize().toArray(smoothed, i * 3);
    }
  }
  geometry.setAttribute('normal', new THREE.BufferAttribute(smoothed, 3));
}
export function toonify(root, { skinned = false, tint = {}, meshTint = {}, dark = false, painted = false, soft = false } = {}) {
  root.traverse(o => {
    if (!o.isMesh) return;
    if (soft && !Array.isArray(o.material) && /^(Skin|Hair)/i.test(o.material.name)) {
      o.geometry = o.geometry.clone();
      softenNormals(o.geometry);
    }
    const conv = m => {
      const color = (meshTint[o.name] || meshTint[o.parent?.name])?.[m.name] || tint[m.name];
      let base = color ? new THREE.Color(color) : grade(m.color.clone());
      if (dark) base = new THREE.Color('#0c0e14');
      // textured characters (image-to-3D, Backstage): keep the painted texture, only toon-shade it
      // VRoid recolours (Shader Color) live in the material colour, not in the texture, so painted models keep it
      if (skinned && m.map && !dark) return new THREE.MeshToonMaterial({ map: m.map, color: color ? new THREE.Color(color) : painted ? m.color.clone() : new THREE.Color('#ffffff'), gradientMap: painted ? GRAD_SOFT : GRAD, name: m.name, transparent: m.transparent, alphaTest: m.alphaTest, side: m.side, depthWrite: m.depthWrite });
      return skinned ? new THREE.MeshToonMaterial({ color: base, gradientMap: soft ? GRAD_CAST : GRAD, name: m.name }) : toon(base);
    };
    o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
  });
}
export function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = 4; return t;
}
const glowTex = canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
export function glow(color, size, opacity = 0.6) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  s.scale.setScalar(size); return s;
}
// rain falling behind windows: a box of line segments
export function rainLines(parent, { count, x0, x1, y1 = 4.2, z0, z1, speed = 8.5, opacity = 0.45, color = '#8fb0e0' }) {
  const p = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) { const x = x0 + Math.random() * (x1 - x0), y = Math.random() * y1, z = z0 + Math.random() * (z1 - z0); p.set([x, y, z, x - 0.02, y - 0.3, z], i * 6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  parent.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity, fog: false })));
  return dt => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < count; i++) { const j = i * 6; let y = a[j + 1] - dt * speed; if (y < 0) y += y1; a[j + 1] = y; a[j + 4] = y - 0.3; }
    geo.attributes.position.needsUpdate = true;
  };
}
export function streakTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = Math.random() * w, y = Math.random() * h, l = 10 + Math.random() * 40; g.strokeStyle = `rgba(200,220,255,${0.15 + Math.random() * 0.3})`; g.lineWidth = 1 + Math.random() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.random() * 2 - 1, y + l); g.stroke(); g.fillStyle = 'rgba(220,235,255,.5)'; g.beginPath(); g.arc(x, y + l, 1.6, 0, 7); g.fill(); }
  }, { repeat: [1, 1] });
}

// static props merged by material: a whole room in a few dozen draw calls
function mergeStatics(scene, statics) {
  statics.updateMatrixWorld(true);
  const groups = new Map();
  statics.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const k = o.material.uuid + (o.receiveShadow ? 'r' : '') + (o.castShadow ? 'c' : '');
    if (!groups.has(k)) groups.set(k, { m: o.material, list: [], recv: o.receiveShadow, cast: o.castShadow });
    groups.get(k).list.push(o);
  });
  const merged = new THREE.Group();
  for (const g of groups.values()) {
    const geos = g.list.map(o => {
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(n)) geo.deleteAttribute(n);
      if (!geo.attributes.normal) geo.computeVertexNormals();
      if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
      for (const n of ['position', 'normal', 'uv']) {
        const a = geo.attributes[n];
        if (!(a.array instanceof Float32Array) || a.normalized || a.isInterleavedBufferAttribute) {
          const f = new Float32Array(a.count * a.itemSize);
          for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) f[i * a.itemSize + c] = a.getComponent(i, c);
          geo.setAttribute(n, new THREE.BufferAttribute(f, a.itemSize));
        }
      }
      geo.applyMatrix4(o.matrixWorld);
      return geo;
    });
    const mg = mergeGeometries(geos, false);
    if (!mg) continue;
    const mesh = new THREE.Mesh(mg, g.m); mesh.receiveShadow = g.recv; mesh.castShadow = g.cast; mesh.matrixAutoUpdate = false;
    merged.add(mesh);
  }
  scene.remove(statics); scene.add(merged);
}

const CLIP = { idle: 'Idle_Loop', carry: 'Idle_Loop', talk: 'Idle_Talking_Loop', fold: 'Idle_FoldArms_Loop', no: 'Idle_No_Loop', yes: 'Yes', hit: 'Hit_Chest', phone: 'Idle_TalkingPhone_Loop', think: 'Idle_FoldArms_Loop', point: 'Interact', walk: 'Walk_Formal_Loop', sit: 'Sitting_Idle_Loop' };
const ONESHOT = new Set(['yes', 'hit', 'point']);

// ---------------------------------------------------------------- stage
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const maxDpr = MOBILE ? 1.75 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDpr));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = !MOBILE;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 60);

  // -------- assets shared by every location
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = {};
  const loadOnce = f => cache[f] ||= loader.loadAsync(M_URL + f + '?v=20261120').catch(error => {
    delete cache[f];
    throw error;
  });
  function checkContext() {
    if (renderer.getContext().isContextLost()) throw new Error('The 3D rendering context was lost');
  }
  const baseModels = ['props_interior.glb', 'anim_ual1.glb', 'anim_ual2.glb'];
  const modelFile = def => (MOBILE && def.mobileModel ? 'mobile/' : '') + 'm_' + def.model + '.glb';
  async function preloadAssets(defs, onProgress) {
    const files = new Set(baseModels);
    for (const def of Object.values(defs)) if (def.model) files.add(modelFile(def));
    let loaded = 0;
    await Promise.all([...files].map(async file => {
      await loadOnce(file);
      onProgress?.(++loaded / files.size);
    }));
  }
  let lib = null;
  async function base() {
    const [props, a1, a2] = await Promise.all(baseModels.map(loadOnce));
    if (!lib) {
      const all = [...a1.animations, ...a2.animations];
      lib = { src: a1.scene, rest: all.find(c => c.name === 'A_TPose'), clips: all.filter(c => Object.values(CLIP).includes(c.name)), props: {} };
      for (const c of props.scene.children) lib.props[c.name] = c;
    }
    return lib;
  }
  // Fit the mouth to the head's skin surface. It follows the head bone and
  // opens slightly with the speaking animation.
  const mouthPaint = new THREE.MeshBasicMaterial({ color: '#643934', side: THREE.DoubleSide });
  function makeMouth(root, headBone) {
    let skin, moustache;
    root.traverse(m => {
      if (!m.isSkinnedMesh || !/Head/i.test(m.parent?.name + ' ' + m.name)) return;
      if (m.material.name === 'Skin') skin = m;
      if (m.material.name === 'Moustache') moustache = m;
    });
    if (!skin || !headBone) return null;
    const point = new THREE.Vector3();
    function boundsOf(mesh) {
      mesh.skeleton.update();
      const bounds = new THREE.Box3();
      const index = mesh.geometry.index;
      const count = index?.count ?? mesh.geometry.attributes.position.count;
      for (let i = 0; i < count; i++) {
        mesh.getVertexPosition(index ? index.getX(i) : i, point).applyMatrix4(mesh.matrixWorld);
        bounds.expandByPoint(point);
      }
      return bounds;
    }
    const bounds = boundsOf(skin);
    const facialHair = moustache && boundsOf(moustache);
    const size = bounds.getSize(new THREE.Vector3());
    if (size.x < .06 || size.y < .10 || size.y > .55) return null;
    const center = bounds.getCenter(new THREE.Vector3());
    const ray = new THREE.Raycaster();
    const front = new THREE.Vector3(0, 0, -1);
    const surface = (x, y) => {
      ray.set(new THREE.Vector3(center.x + x, center.y + y, bounds.max.z + .16), front);
      const hit = ray.intersectObject(skin, false)[0];
      return hit && hit.point.add(new THREE.Vector3(0, 0, .003));
    };
    let middle, positions;
    const indices = [];
    // The exported head meshes include different amounts of neck. Choose
    // the lowest position that supports the full mouth on the face.
    const heights = facialHair
      ? [-.008, -.005, -.002].map(offset => facialHair.min.y + offset)
      : [.24, .29, .33, .38, .42].map(fraction => bounds.min.y + size.y * fraction);
    if (facialHair) center.x = (facialHair.min.x + facialHair.max.x) * .5;
    for (const height of heights) {
      center.y = height;
      const origin = surface(0, 0);
      if (!origin) continue;
      const samples = [];
      for (let i = 0; i < 5; i++) {
        const t = i / 2 - 1, shape = Math.max(.18, 1 - t * t);
        for (const sign of [-1, 1]) {
          const sample = surface(t * (facialHair ? (facialHair.max.x - facialHair.min.x) * .29 : size.x * .135), sign * .0032 * shape);
          if (sample) samples.push(sample.x - origin.x, sample.y - origin.y, sample.z - origin.z);
        }
      }
      if (samples.length === 30) { middle = origin; positions = samples; break; }
    }
    if (!positions) return null;
    for (let i = 0; i < 8; i += 2) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices);
    const mouth = new THREE.Mesh(geometry, mouthPaint);
    const fit = new THREE.Group();
    headBone.add(fit);
    fit.position.copy(headBone.worldToLocal(middle));
    fit.quaternion.copy(headBone.getWorldQuaternion(new THREE.Quaternion()).invert());
    fit.scale.setScalar(1 / headBone.getWorldScale(new THREE.Vector3()).x);
    fit.add(mouth);
    return mouth;
  }

  const clipCache = {};
  async function makeChar(def, fittedMouth = false) {
    const g = await loadOnce(modelFile(def));
    let o = SkeletonUtils.clone(g.scene);
    const vrm = o.userData.vrm;
    toonify(o, { skinned: true, tint: def.tint, meshTint: def.meshTint, dark: def.silhouette, painted: !!vrm, soft: !!def.meshTint && !vrm });
    o.traverse(m => { if (m.isMesh) { m.castShadow = !MOBILE; m.frustumCulled = false; } });
    if (vrm?.flip) { const w = new THREE.Group(); o.rotation.y = Math.PI; w.add(o); o = w; }
    clipCache[def.model] ||= retarget(o, lib.src, lib.clips, lib.rest, vrm ? { map: vrmMap(vrm.bones), mappedOnly: true } : undefined);
    const mixer = new THREE.AnimationMixer(o);
    const acts = {}; for (const c of clipCache[def.model]) acts[c.name] = mixer.clipAction(c);
    let headBone = null, neck = null; const headName = vrm?.bones.head || 'Head', neckName = vrm?.bones.neck || 'Neck';
    o.traverse(b => { if (b.name === headName) headBone = b; if (b.name === neckName) neck = b; });
    // an accessory the story needs to be visible (Fiona's red scarf): a knitted ring round the neck + a hanging end
    if (def.scarf && neck) {
      const g = new THREE.Group(), m = new THREE.MeshToonMaterial({ color: def.scarf, gradientMap: GRAD });
      const ws = neck.getWorldScale(new THREE.Vector3()).x || 1;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.035, 8, 16), m); ring.rotation.x = Math.PI / 2; g.add(ring);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.03), m); tail.position.set(0.05, -0.13, 0.08); tail.rotation.z = 0.15; g.add(tail);
      g.scale.setScalar(1 / ws); g.position.y = 0.02 / ws; neck.add(g);
    }
    // small things the VRoid catalogue has no preset for
    if (vrm && (def.glasses || def.headphones)) {
      o.updateMatrixWorld(true);
      const mount = (bone, g, at) => { bone.add(g); g.position.copy(bone.worldToLocal(at.clone())); g.quaternion.copy(bone.getWorldQuaternion(new THREE.Quaternion()).invert()); };
      const m = new THREE.MeshToonMaterial({ color: '#17181f', gradientMap: GRAD });
      if (def.glasses && headBone) {
        // measure the eyes as they are painted: the eye bones sit much closer together than the irises
        const points = re => { const out = []; o.traverse(x => { if (!x.isSkinnedMesh || !re.test(x.material.name)) return; const n = x.geometry.attributes.position.count; for (let i = 0; i < n; i++) out.push(x.getVertexPosition(i, new THREE.Vector3()).applyMatrix4(x.matrixWorld)); }); return out; };
        const iris = points(/EyeIris/), white = points(/EyeWhite/), skin = points(/Face_00_SKIN/);
        const right = iris.filter(p => p.x > 0);
        const c = right.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(right.length);
        const wb = new THREE.Box3().setFromPoints(white.filter(p => p.x > 0));
        const r = Math.max(wb.max.x - wb.min.x, wb.max.y - wb.min.y) * 0.56, half = c.x;
        // sit on the bridge of the nose, just in front of the skin at eye level, so the frames do not slide when the head turns
        const front = skin.filter(p => Math.abs(p.y - c.y) < r && Math.abs(p.x) < half).reduce((z, p) => Math.max(z, p.z), c.z) + 0.003;
        const g = new THREE.Group(), lensZ = 0;
        for (const sx of [-1, 1]) {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0016, 8, 32), m); ring.position.set(sx * half, 0, lensZ); g.add(ring);
          const arm = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.0028, 0.11), m); arm.position.set(sx * (half + r), 0, -0.055); g.add(arm);
        }
        const bridge = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.004, half * 2 - r * 2), 0.0028, 0.0028), m); g.add(bridge);
        mount(headBone, g, new THREE.Vector3(0, c.y, front));
      }
      if (def.headphones && neck) {
        const g = new THREE.Group();
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.008, 8, 28, Math.PI), m); band.rotation.x = Math.PI / 2 + 0.2; band.rotation.z = Math.PI; g.add(band);
        for (const sx of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.032, 20), m); cup.scale.set(0.72, 1.2, 0.72); cup.rotation.set(Math.PI / 2 - 0.15, 0, sx * -0.75); cup.position.set(sx * 0.112, -0.012, 0.07); g.add(cup); }
        mount(neck, g, neck.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.005, 0.025)));
      }
    }
    // a VRM head bone may have its own rest rotation: remember it so "look at" starts from the real forward direction
    o.updateMatrixWorld(true);
    const headRest = vrm ? headBone.getWorldQuaternion(new THREE.Quaternion()) : null;
    const mouth = fittedMouth && def.voice && def.meshTint ? makeMouth(o, headBone) : null;
    return { o, mixer, acts, head: headBone, headRest, def, mouth, cur: null, lookAt: null, face: vrm && !def.silhouette ? makeFace(o, vrm.faces) : null };
  }

  // The idle expedition cast uses one posed mesh per person. Keep the rig for
  // speaking and walking so there is no skinning cost for people in the background.
  const uniformMaterial = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD_CAST });
  function bakeIdleUniform(root) {
    root.updateMatrixWorld(true);
    const pieces = [];
    root.traverse(m => { if (m.isSkinnedMesh) pieces.push(m); });
    if (pieces.length < 2 || pieces.some(m => Array.isArray(m.material) || m.material.map)) return;
    const inverseRoot = root.matrixWorld.clone().invert();
    const point = new THREE.Vector3();
    const geos = pieces.map(m => {
      m.skeleton.update();
      const transform = inverseRoot.clone().multiply(m.matrixWorld);
      const index = m.geometry.index;
      const count = index?.count ?? m.geometry.attributes.position.count;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        m.getVertexPosition(index ? index.getX(i) : i, point).applyMatrix4(transform).toArray(positions, i * 3);
        m.material.color.toArray(colors, i * 3);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.computeVertexNormals();
      if (/^(Skin|Hair)/i.test(m.material.name)) softenNormals(geometry);
      return geometry;
    });
    const geometry = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();
    if (!geometry) return;
    const shell = new THREE.Mesh(geometry, uniformMaterial);
    shell.visible = false;
    root.add(shell);
    return { shell, pieces, idle: false };
  }

  // -------- locations
  const locs = {};
  let loc = null; // active location
  // build(ctx) creates the room; ctx gives helpers and receives clues / shots / spots
  async function load(key, build, { chars = {}, cast = [], mood } = {}, onProgress) {
    checkContext();
    if (locs[key]) { onProgress?.(1); return locs[key]; }
    let done = 0; const steps = 3 + cast.length;
    const tick = () => onProgress?.(Math.min(1, ++done / steps));
    await Promise.all(baseModels.map(file => loadOnce(file).then(tick)));
    await base();
    const scene = new THREE.Scene(), statics = new THREE.Group(); scene.add(statics);
    const L = { key, scene, statics, clues: {}, shots: {}, spots: {}, anims: [], chars: {}, markers: {}, fx: {}, wide: 'wide', pan: 3.6 };
    const add = (geo, mat, x, y, z, parent = statics, o = {}) => {
      const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
      if (o.rot) m.rotation.set(...o.rot);
      m.receiveShadow = o.recv ?? true; m.castShadow = o.cast ?? false;
      parent.add(m); return m;
    };
    const place = (name, x, y, z, ry = 0, s = 0.5, parent = statics) => {
      const o = lib.props[name].clone(true); o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s);
      toonify(o); parent.add(o); return o;
    };
    const ctx = {
      THREE, L, scene, statics, add, place, mood, MOBILE,
      box: (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl: (rt, rb, h, s = 12) => new THREE.CylinderGeometry(rt, rb, h, s),
      head: id => head(L, id), play: (id, name) => play(id, name, .24, L), portrait,
    };
    build(ctx);
    for (const id of cast) {
      const def = chars[id], spot = L.spots[id]; if (!def?.model || !spot) { tick(); continue; }
      const ch = await makeChar(def, L.cinematic);
      ch.o.position.set(...spot.pos); ch.o.rotation.y = spot.ry; ch.base = spot.base || 'idle';
      scene.add(ch.o); L.chars[id] = ch;
      if (L.charTargets?.includes(id)) L.clues[id] = ch.o; // people the player can tap ("find Fiona")
      play(id, ch.base, 0, L);
      if (MOBILE && L.mobileBudget) {
        ch.mixer.update(.32);
        ch.idleUniform = bakeIdleUniform(ch.o);
      }
      ch.shadow = add(new THREE.CircleGeometry(0.42, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false }), spot.pos[0], 0.01, spot.pos[2], scene, { rot: [-Math.PI / 2, 0, 0] });
      tick();
    }
    L.actors = Object.values(L.chars);
    mergeStatics(scene, statics);
    if (L.cinematic && !L.cameraBounds) {
      const castRoots = new Set(Object.values(L.chars).flatMap(ch => [ch.o, ch.shadow]));
      L.cameraSolids = [];
      scene.traverse(o => {
        if (!o.isMesh || o.material.transparent || Array.isArray(o.material)) return;
        for (let parent = o; parent; parent = parent.parent) if (castRoots.has(parent)) return;
        L.cameraSolids.push(o);
      });
    }
    checkContext();
    renderer.compile(scene, camera);
    checkContext();
    locs[key] = L;
    return L;
  }

  // The expedition uses a photographed frame when rooms cannot share a camera
  // path. The old picture blends directly into the next rendered view.
  const fade = document.createElement('div');
  fade.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:4;transition:opacity .45s ease';
  const previousFrame = document.createElement('canvas');
  previousFrame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4';
  previousFrame.hidden = true;
  previousFrame.setAttribute('aria-hidden', 'true');
  document.body.append(fade, previousFrame);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let viewTransition, sceneChange = 0;
  function endView(view = viewTransition) {
    if (!view || view !== viewTransition) return;
    viewTransition = null;
    view.animation?.cancel();
    previousFrame.hidden = true;
    view.resolve();
  }
  function dissolveView(commit, fast = false) {
    endView();
    if (reduceMotion.matches || renderer.getContext().isContextLost()) { commit(); return; }
    fade.style.opacity = '0';
    previousFrame.width = fast ? canvas.clientWidth : canvas.width;
    previousFrame.height = fast ? canvas.clientHeight : canvas.height;
    const picture = previousFrame.getContext('2d');
    if (!picture) { commit(); return; }
    renderer.render(loc.scene, camera);
    picture.drawImage(canvas, 0, 0, previousFrame.width, previousFrame.height);
    commit();
    if (!fast) renderer.render(loc.scene, camera);
    previousFrame.hidden = false;
    return new Promise(resolve => {
      const animation = previousFrame.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: fast ? 520 : 650, easing: 'ease-in-out', fill: 'forwards',
      });
      const view = { animation, resolve };
      viewTransition = view;
      animation.finished.then(() => endView(view), () => endView(view));
    });
  }
  async function enter(key, startShot = 'wide', instant = false, reset) {
    const L = locs[key];
    if (!L) return;
    const change = ++sceneChange;
    if (L === loc) {
      if (reset) L.fx.reset?.(reset === true ? undefined : reset);
      await shot(startShot, instant);
      return;
    }
    endView();
    function switchLocation() {
      if (loc) { setExplore(null); loc.exploring = null; }
      loc = L; panGoal = panCur = savedPan = 0;
      if (reset) L.fx.reset?.(reset === true ? undefined : reset);
      updateRenderBudget();
      shot(startShot, true);
    }
    if (loc && !instant && (L.cinematic || loc.cinematic)) {
      await dissolveView(switchLocation, L.fastCamera || loc.fastCamera);
      return;
    }
    if (loc && !instant) { fade.style.opacity = '1'; await new Promise(r => setTimeout(r, 480)); }
    if (change !== sceneChange) return;
    switchLocation();
    if (!instant) await new Promise(r => setTimeout(r, 42));
    if (change === sceneChange) fade.style.opacity = '0';
  }

  // -------- animation control
  function play(id, name, fade = 0.35, L = loc) {
    const ch = L?.chars[id]; if (!ch) return;
    const act = ch.acts[CLIP[name] || CLIP.idle] || ch.acts[CLIP.idle];
    if (ch.cur === act && !ONESHOT.has(name)) { ch.curName = name; return; }
    act.reset(); act.enabled = true; act.setEffectiveWeight(1);
    if (ONESHOT.has(name)) { act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; }
    else act.setLoop(THREE.LoopRepeat, Infinity);
    act.play();
    if (ch.cur && ch.cur !== act) ch.cur.crossFadeTo(act, fade, false);
    ch.cur = act; ch.curName = name;
    clearTimeout(ch.back);
    if (ONESHOT.has(name)) ch.back = setTimeout(() => { if (ch.cur === act) play(id, ch.talking ? 'talk' : ch.base, 0.4, L); }, act.getClip().duration * 1000 - 250);
  }
  function setBase(id, name) { const ch = loc?.chars[id]; if (ch) ch.base = name; }

  // -------- camera
  function head(L, id) {
    const ch = L.chars[id];
    if (!ch?.head) return new THREE.Vector3(...(L.spots[id]?.pos || [0, 0, 0])).setY(1.6);
    return ch.head.getWorldPosition(new THREE.Vector3());
  }
  const portrait = () => innerWidth / innerHeight < 0.8;
  // Telegram fullscreen draws its own Back / menu buttons over the top of the page
  const safeTop = () => { const s = getComputedStyle(document.documentElement); return (parseFloat(s.getPropertyValue('--tg-safe-area-inset-top')) || 0) + (parseFloat(s.getPropertyValue('--tg-content-safe-area-inset-top')) || 0); };
  // face shot for any character: from the side given by the spot (side: +1 camera to their right), framed lower on phones
  function faceShot(L, id, close = false) {
    const h = head(L, id), sp = L.spots[id] || {}, p = portrait();
    const ry = sp.ry || 0, side = sp.side ?? 1, d = close ? (p ? 1.2 : 0.95) : (p ? 2.4 : 2.0);
    const fx = Math.sin(ry), fz = Math.cos(ry);           // facing direction
    const rx = Math.cos(ry), rz = -Math.sin(ry);          // their right
    const off = (p ? 0.12 : 0.4) * side * (close ? 0.6 : 1);
    return { pos: [h.x + fx * d + rx * off, h.y + 0.05, h.z + fz * d + rz * off], at: [h.x, h.y - (p ? (close ? 0.25 : 0.45) : 0.06), h.z] };
  }
  const cur = { pos: new THREE.Vector3(5, 2.6, 6.6), at: new THREE.Vector3(0, 1.3, -1.6) };
  const goal = { pos: cur.pos.clone(), at: cur.at.clone() };
  let fovGoal = 42;
  const baseFov = () => portrait() ? 55 : 42;
  let shotName = 'wide', panGoal = 0, panCur = 0, savedPan = 0, shakeT = 0;
  function aimCamera(cam, target, pan) {
    if (loc.turnToExplore && shotName === loc.wide) {
      _v.copy(target).sub(cam.position).applyAxisAngle(_up, -pan);
      cam.lookAt(_v.add(cam.position));
    } else {
      cam.position.x += pan;
      cam.lookAt(target.x + pan, target.y, target.z);
    }
  }
  // Check a corridor around the lens and the space occupied by the cast
  // before moving between two authored shots.
  const cameraRay = new THREE.Raycaster();
  const cameraIntersection = new THREE.Vector3();
  function clearCameraPath(from, to) {
    const direction = to.clone().sub(from);
    const length = direction.length();
    if (length < .035) return true;
    const horizontal = new THREE.Vector2(direction.x, direction.z);
    const span = horizontal.lengthSq();
    for (const { o } of Object.values(loc.chars)) {
      if (!o.visible) continue;
      const dx = o.position.x - from.x, dz = o.position.z - from.z;
      const part = span ? THREE.MathUtils.clamp((dx * horizontal.x + dz * horizontal.y) / span, 0, 1) : 0;
      const y = from.y + direction.y * part - o.position.y;
      if (y > -.10 && y < 2.03 &&
          Math.hypot(dx - horizontal.x * part, dz - horizontal.y * part) < .37) return false;
    }
    const side = new THREE.Vector3(-direction.z, 0, direction.x).normalize().multiplyScalar(.14);
    direction.divideScalar(length);
    cameraRay.near = .012; cameraRay.far = length;
    if (!loc.cameraBounds) loc.scene.updateMatrixWorld(true);
    for (const offset of [-1, 0, 1]) {
      cameraRay.set(from.clone().addScaledVector(side, offset), direction);
      if (loc.cameraBounds) {
        const ray = cameraRay.ray;
        if (loc.cameraBounds.some(bounds => bounds.containsPoint(ray.origin) ||
            (ray.intersectBox(bounds, cameraIntersection) !== null && ray.origin.distanceToSquared(cameraIntersection) < length * length))) return false;
      } else if (cameraRay.intersectObjects(loc.cameraSolids, false).length) return false;
    }
    return true;
  }
  function shot(name, instant = false) {
    if (!loc) return;
    let raw;
    if (loc.shots[name]) raw = loc.shots[name]();
    else if (name.endsWith('-close') && loc.chars[name.slice(0, -6)]) raw = faceShot(loc, name.slice(0, -6), true);
    else if (loc.chars[name]) raw = faceShot(loc, name);
    if (!raw) return;
    let s = raw; if (portrait() && raw.portrait) s = { ...raw.portrait, portrait: true };
    if (name === loc.wide) panGoal = savedPan; else { if (shotName === loc.wide) savedPan = panGoal; panGoal = 0; }
    const changed = shotName !== name;
    shotName = name;
    fovGoal = s.fov || baseFov();
    goal.at.set(...s.at); goal.pos.set(...s.pos);
    if (portrait() && !s.portrait && !s.fixed && !loc.chars[name] && !loc.chars[name.replace('-close', '')]) goal.pos.sub(goal.at).multiplyScalar(1.25).add(goal.at);
    function settle() {
      cur.pos.copy(goal.pos); cur.at.copy(goal.at); panCur = panGoal;
      camera.position.copy(cur.pos); aimCamera(camera, cur.at, panCur);
      camera.fov = fovGoal; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    }
    if (instant) { settle(); return; }
    if (!loc.cinematic || !changed) return;
    endView();
    if (reduceMotion.matches) { settle(); return; }
    const from = camera.position.clone();
    const to = goal.pos.clone().add(new THREE.Vector3(panGoal, 0, 0));
    const finalCamera = camera.clone();
    finalCamera.position.copy(goal.pos); aimCamera(finalCamera, goal.at, panGoal);
    const distance = from.distanceTo(to);
    if (!clearCameraPath(from, to)) return dissolveView(settle, loc.fastCamera);
    const duration = loc.fastCamera
      ? THREE.MathUtils.clamp(460 + distance * 110, 460, 920)
      : THREE.MathUtils.clamp(540 + distance * 145, 540, 1200);
    return new Promise(resolve => {
      viewTransition = {
        resolve, start: performance.now(), duration, from, to,
        before: camera.quaternion.clone(), after: finalCamera.quaternion.clone(),
        fov: camera.fov, settle,
      };
    });
  }

  // -------- tapping clues
  const markerTex = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62); gr.addColorStop(0, 'rgba(255,214,120,1)'); gr.addColorStop(0.5, 'rgba(255,190,90,.5)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.fillStyle = '#2a1a05'; g.font = 'bold 56px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 64, 68);
  });
  const checkTex = canvasTex(128, 128, (g) => { g.fillStyle = 'rgba(120,220,160,.95)'; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill(); g.fillStyle = '#063'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✓', 64, 67); });
  const dotTex = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(120,255,200,0)'); gr.addColorStop(0.3, 'rgba(120,255,200,0)'); gr.addColorStop(0.42, 'rgba(120,255,200,.55)'); gr.addColorStop(1, 'rgba(120,255,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(220,255,240,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 22, 0, 7); g.stroke();
  });
  let tapHandler = null, turnHandler = null;
  function makeMarkers() {
    for (const [k, o] of Object.entries(loc.clues)) {
      if (loc.markers[k]) continue;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: markerTex, depthTest: false, transparent: true, fog: false }));
      sp.scale.setScalar(0.42); sp.renderOrder = 10; sp.visible = false; loc.scene.add(sp);
      sp.userData.top = new THREE.Vector3();
      sp.userData.mid = new THREE.Vector3();
      locateMarker(sp, o);
      loc.markers[k] = sp;
    }
  }
  function locateMarker(marker, target) {
    // A clue can move with its furniture or be carried between interactions.
    target.updateWorldMatrix(true, false);
    const bounds = new THREE.Box3().setFromObject(target);
    const center = bounds.getCenter(marker.userData.mid);
    marker.userData.top.set(center.x, bounds.max.y + .28, center.z);
  }
  // style 'dot': a plain ring (instructions — the player has to read which one), otherwise a '?'
  function setExplore(list, found, style) {
    if (!loc) return;
    makeMarkers();
    loc.exploring = list; if (!list) panGoal = savedPan = 0;
    for (const [k, sp] of Object.entries(loc.markers)) {
      sp.visible = !!list?.includes(k);
      if (!sp.visible) continue;
      locateMarker(sp, loc.clues[k]);
      sp.material.map = found?.has(k) ? checkTex : style === 'dot' ? dotTex : markerTex;
      sp.userData.small = style === 'dot';
      sp.position.copy(sp.userData.small ? sp.userData.mid : sp.userData.top);
    }
  }
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null, dragX = null;
  canvas.addEventListener('pointerdown', e => {
    down = [e.clientX, e.clientY]; dragX = e.clientX; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => { if (dragX == null || turnHandler || !loc?.exploring || shotName !== loc.wide) return; panGoal = Math.max(-loc.pan, Math.min(loc.pan, panGoal - (e.clientX - dragX) * 0.012)); dragX = e.clientX; });
  addEventListener('pointerup', () => { dragX = null; });
  canvas.addEventListener('pointercancel', () => { down = null; dragX = null; });
  canvas.addEventListener('pointerup', e => {
    if (!down || viewTransition || !loc?.exploring?.length || !tapHandler) return;
    const dx = e.clientX - down[0], dy = e.clientY - down[1];
    down = null;
    if (turnHandler && Math.abs(dx) >= 28 && Math.abs(dx) > Math.abs(dy)) {
      turnHandler(dx > 0 ? -1 : 1);
      return;
    }
    if (Math.hypot(dx, dy) > 12) return;
    ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    let best = null, bestD = 1e9;
    for (const k of loc.exploring) { const hits = ray.intersectObjects([loc.markers[k], loc.clues[k]].filter(Boolean), true); if (hits.length && hits[0].distance < bestD) { bestD = hits[0].distance; best = k; } }
    if (best) tapHandler(best);
  });

  // -------- portraits for the dialogue box (rendered once per character, in a tiny studio)
  const portraits = {};
  function iconPortrait(def) {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const gr = g.createRadialGradient(128, 110, 10, 128, 128, 180); gr.addColorStop(0, def.color || '#556'); gr.addColorStop(1, '#0b0f18');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.globalAlpha = 0.18; g.fillStyle = '#000'; for (let y = 0; y < 256; y += 6) g.fillRect(0, y, 256, 2); g.globalAlpha = 1;
    g.font = '120px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(def.icon, 128, 136);
    return c.toDataURL('image/jpeg', 0.85);
  }
  async function makePortraits(defs) {
    checkContext();
    const missing = Object.entries(defs).filter(([id, def]) => !portraits[id] && def.portrait !== false && (def.icon || def.model));
    if (!missing.length) return portraits;
    await base();
    const studio = new THREE.Scene();
    studio.add(new THREE.HemisphereLight('#ffe2c4', '#2a3550', 2.2));
    const kl = new THREE.DirectionalLight('#ffd2a0', 2.2); kl.position.set(1.5, 2, 2); studio.add(kl);
    const rim = new THREE.DirectionalLight('#7fb2ff', 2.0); rim.position.set(-2, 1.5, -1.5); studio.add(rim);
    const cam = new THREE.PerspectiveCamera(26, 1, 0.05, 10);
    const rt = new THREE.WebGLRenderTarget(256, 256, { samples: MOBILE ? 0 : 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
    const px = new Uint8Array(256 * 256 * 4);
    for (const [id, def] of missing) {
      if (!def.model) { if (def.icon) portraits[id] = iconPortrait(def); continue; }
      const ch = await makeChar(def);
      ch.o.rotation.set(0, 0.25, 0); studio.add(ch.o);
      ch.acts[CLIP[def.portraitPose || 'idle']].play(); ch.mixer.setTime(def.portraitPose === 'phone' ? 1.2 : 0.8);
      ch.o.updateMatrixWorld(true);
      const hp = ch.head.getWorldPosition(new THREE.Vector3());
      cam.position.set(hp.x + 0.18, hp.y + 0.05, hp.z + 0.95); cam.lookAt(hp.x, hp.y - 0.02, hp.z);
      studio.background = new THREE.Color(def.color || '#445').multiplyScalar(def.silhouette ? 0.6 : 0.35);
      rim.intensity = def.silhouette ? 5 : 2;
      renderer.setRenderTarget(rt); renderer.render(studio, cam); renderer.setRenderTarget(null);
      if (renderer.getContext().isContextLost()) break;
      renderer.readRenderTargetPixels(rt, 0, 0, 256, 256, px);
      const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
      const img = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) img.data.set(px.subarray((255 - y) * 1024, (256 - y) * 1024), y * 1024);
      g.putImageData(img, 0, 0);
      portraits[id] = c.toDataURL('image/jpeg', 0.85);
      studio.remove(ch.o);
    }
    rt.dispose();
    checkContext();
    return portraits;
  }

  // -------- look-at: heads turn toward whoever is speaking
  const _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _v = new THREE.Vector3(), _p = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
  function applyLook(ch, k) {
    if (!ch.head || !ch.lookAt) return;
    const hp = ch.head.getWorldPosition(_v);
    _m.lookAt(ch.lookAt, hp, _up);
    const want = _q.setFromRotationMatrix(_m);
    if (ch.headRest) want.multiply(ch.headRest);
    const parentQ = ch.head.parent.getWorldQuaternion(_p);
    const local = parentQ.clone().invert().multiply(want);
    ch.lookW = Math.min(1, (ch.lookW || 0) + k);
    ch.head.quaternion.slerp(local, 0.5 * ch.lookW);
  }
  function setSpeaker(who) {
    if (!loc) return;
    for (const [id, ch] of Object.entries(loc.chars)) {
      if (id === who || !who || !loc.chars[who]) ch.lookAt = goal.pos.clone();
      else ch.lookAt = head(loc, who).clone();
    }
  }
  function talk(who, on, voiceTime) {
    const ch = loc?.chars[who]; if (!ch) return;
    ch.talking = on;
    ch.voiceTime = on ? voiceTime : undefined;
    if (!on && ch.mouth) ch.mouth.scale.y = .55;
    if (on && !ONESHOT.has(ch.curName) && !['fold', 'phone', 'no', 'sit'].includes(ch.curName)) play(who, 'talk');
    if (!on && ch.curName === 'talk') play(who, ch.base);
  }

  // -------- resize + adaptive quality + loop
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; if (!loc) camera.fov = fovGoal = baseFov(); camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  let frames = 0, acc = 0, slowFrames = 0, stable = 0, ratio = renderer.getPixelRatio();
  const topDpr = Math.min(devicePixelRatio, maxDpr);
  const lowDpr = Math.min(topDpr, MOBILE ? 1 : 1.25);
  let ceiling = topDpr;
  function applyRenderScale() {
    const next = Math.min(ceiling, ratio);
    if (renderer.getPixelRatio() === next) return;
    renderer.setPixelRatio(next);
  }
  function adapt(dt) {
    frames++; acc += dt;
    if (dt > .021) slowFrames++;
    if (acc < 2) return;
    const fps = frames / acc;
    if (fps < 57 || slowFrames / frames > .15) {
      ratio = Math.max(lowDpr, Math.min(ceiling, ratio) - .125);
      stable = 0;
    } else if (fps >= 58 && slowFrames / frames < .03) {
      stable += acc;
      if (stable >= 8 && ratio < ceiling) {
        ratio = Math.min(ceiling, ratio + .125);
        stable = 0;
      }
    } else stable = 0;
    frames = acc = slowFrames = 0;
    applyRenderScale();
  }
  function updateRenderBudget() {
    ceiling = MOBILE && loc?.mobileBudget ? Math.min(topDpr, loc.fastCamera ? 1.5 : 1.625) : topDpr;
    frames = acc = slowFrames = stable = 0;
    lastFrame = 0;
    applyRenderScale();
  }
  let t = 0, paused = false, lastFrame = 0;
  const viewFrustum = new THREE.Frustum(), viewProjection = new THREE.Matrix4();
  const actorBounds = new THREE.Box3();
  const actorMin = new THREE.Vector3(-1, -.25, -1), actorMax = new THREE.Vector3(1, 2.45, 1);
  const culled = [];
  document.addEventListener('visibilitychange', () => { lastFrame = 0; frames = acc = slowFrames = stable = 0; });
  renderer.setAnimationLoop(now => {
    if (document.hidden || paused || !loc || renderer.getContext().isContextLost()) return;
    const elapsed = lastFrame ? Math.min(.25, (now - lastFrame) / 1000) : 1 / 60;
    lastFrame = now;
    const dt = Math.min(.05, elapsed); t += dt;
    adapt(elapsed);
    for (const ch of loc.actors) {
      if (!ch.o.visible) continue;
      if (ch.idleUniform) {
        const idle = !ch.talking && ch.curName === 'idle';
        if (idle !== ch.idleUniform.idle) {
          ch.idleUniform.idle = idle;
          ch.idleUniform.shell.visible = idle;
          for (const m of ch.idleUniform.pieces) m.visible = !idle;
        }
        if (ch.mouth) ch.mouth.visible = !idle;
        if (idle) continue;
      }
      if (ch.mouth) {
        const seconds = ch.voiceTime?.();
        ch.mouth.scale.y = seconds == null ? .55 : .55 + .88 * Math.abs(Math.sin(seconds * 19) * Math.sin(seconds * 11));
      }
      ch.mixer.update(dt);
      applyLook(ch, dt * 1.5);
      ch.face?.update(dt, ch.talking);
    }
    for (const f of loc.anims) f(dt, t);
    const moving = viewTransition?.settle && viewTransition;
    if (moving) {
      const time = Math.min(1, (performance.now() - moving.start) / moving.duration);
      const ease = time * time * (3 - 2 * time);
      camera.position.lerpVectors(moving.from, moving.to, ease);
      cur.pos.copy(camera.position);
      camera.quaternion.slerpQuaternions(moving.before, moving.after, ease);
      camera.fov = THREE.MathUtils.lerp(moving.fov, fovGoal, ease);
      camera.updateProjectionMatrix();
      if (time === 1) { moving.settle(); endView(moving); }
    } else {
      const follow = loc.followShots?.has(shotName) ? loc.shots[shotName]() : null;
      if (follow) {
        goal.pos.set(...follow.pos);
        goal.at.set(...follow.at);
      }
      const k = follow ? 1 : 1 - Math.pow(loc.cinematic ? .09 : .02, dt);
      cur.pos.lerp(goal.pos, k); cur.at.lerp(goal.at, k);
      panCur += (panGoal - panCur) * k;
      if (Math.abs(camera.fov - fovGoal) > .05) {
        camera.fov += (fovGoal - camera.fov) * k;
        camera.updateProjectionMatrix();
      }
      shakeT = Math.max(0, shakeT - dt);
      const sh = shakeT * .12;
      const drift = loc.cinematic ? 0 : 1;
      camera.position.set(cur.pos.x + drift * Math.sin(t * .31) * .03 + (Math.random() - .5) * sh, cur.pos.y + drift * Math.sin(t * .23) * .02 + (Math.random() - .5) * sh, cur.pos.z);
      aimCamera(camera, cur.at, panCur);
    }
    // far markers grow, so a '?' across the room is still as easy to see and tap as a near one
    for (const sp of Object.values(loc.markers)) if (sp.visible) { const d = Math.max(1, camera.position.distanceTo(sp.position) / 3.2); sp.scale.setScalar(((sp.userData.small ? 0.2 : 0.4) + Math.sin(t * 4) * (sp.userData.small ? 0.02 : 0.04)) * d); }
    if (MOBILE && loc.actors.length) {
      camera.updateMatrixWorld();
      viewFrustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      for (const { o, shadow } of loc.actors) {
        if (!o.visible) continue;
        // A whole-character bound includes gestures and accessories. Individual skinned meshes may move outside their rest bounds.
        actorBounds.min.copy(o.position).add(actorMin);
        actorBounds.max.copy(o.position).add(actorMax);
        if (viewFrustum.intersectsBox(actorBounds)) continue;
        o.visible = false;
        culled.push(o);
        if (shadow.visible) {
          shadow.visible = false;
          culled.push(shadow);
        }
      }
    }
    try {
      renderer.render(loc.scene, camera);
    } catch (error) {
      if (!renderer.getContext().isContextLost()) throw error;
    } finally {
      for (const object of culled) object.visible = true;
      culled.length = 0;
    }
  });

  return {
    MOBILE, load, enter, checkContext,
    get location() { return loc?.key; },
    present: id => loc?.chars[id]?.o.visible === true,
    mood: (id, name) => loc?.chars[id]?.face?.setMood(name),
    shot, setSpeaker, talk, play: (id, n, f) => play(id, n, f), setBase, setExplore,
    onTap: (tap, turn = null) => { tapHandler = tap; turnHandler = turn; },
    tapClue: k => { if (loc?.exploring?.includes(k)) tapHandler?.(k); },
    shake: (s = 0.5) => { shakeT = s; },
    preloadAssets, makePortraits, portraits,
    pause: v => {
      paused = v;
      if (v) { sceneChange++; endView(); fade.style.opacity = '0'; }
      lastFrame = 0;
    },
    get info() { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr: renderer.getPixelRatio(), loc: loc?.key }; },
    get loc() { return loc; },
    fx: (name, v) => loc?.fx[name]?.(v),
    async restoreEffect(name, value) {
      const location = loc;
      if (!location?.fx[name]) return;
      location.restoring = true;
      try { await location.fx[name](value); }
      finally { location.restoring = false; }
    },
    // markers that are off screen, under Telegram's own buttons (fullscreen) or under the dialogue box
    hidden: keys => {
      if (!loc) return [];
      makeMarkers();
      const cam = camera.clone(); cam.position.copy(goal.pos); cam.fov = fovGoal; cam.updateProjectionMatrix();
      aimCamera(cam, goal.at, panGoal); cam.updateMatrixWorld();
      const top = safeTop() + 56, bottom = innerHeight * (portrait() ? 0.6 : 0.68);
      return keys.filter(k => {
        const m = loc.markers[k]; if (!m) return false;
        const v = m.userData.mid.clone().project(cam);
        const x = (v.x + 1) / 2 * innerWidth, y = (1 - v.y) / 2 * innerHeight;
        return v.z > 1 || x < 24 || x > innerWidth - 24 || y < top || y > bottom;
      });
    },
    // turn the camera so all these objects sit in the free part of the screen
    frame: keys => {
      const ms = keys.map(k => loc?.markers[k]).filter(Boolean); if (!ms.length) return;
      const c = new THREE.Vector3(); for (const m of ms) c.add(m.userData.mid); c.divideScalar(ms.length);
      const ys = ms.map(m => m.userData.mid.y);
      // a bit above the middle: the dialogue box covers the bottom of the screen
      goal.at.set(c.x, c.y - (Math.max(...ys) - Math.min(...ys)) * 0.15 - 0.15, c.z); panGoal = 0;
      fovGoal = Math.max(fovGoal, portrait() ? 74 : 56);
    },
    // look straight at one object (hint)
    peek: k => { const m = loc?.markers[k]; if (!m) return; goal.at.copy(m.userData.mid); goal.at.y -= 0.12; panGoal = 0; },
  };
}
