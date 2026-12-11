// Fresh Start: The Puffin, Fiona's café on Harbour Street (bright autumn afternoon), and your little room upstairs.
import { toon, toonMap, canvasTex, glow, MOBILE } from '../stage.js';

const lighthouseX = 372;
const basicM = (THREE, o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
// the harbour seen through a window: sky, sea, boats, the far shore
function harbourTex(evening = false) {
  return canvasTex(512, 256, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.55);
    if (evening) { sky.addColorStop(0, '#3a4a78'); sky.addColorStop(1, '#f0a07a'); } else { sky.addColorStop(0, '#9cc0dc'); sky.addColorStop(1, '#f4dcc0'); }
    g.fillStyle = sky; g.fillRect(0, 0, w, h * 0.55);
    g.fillStyle = evening ? '#4d5866' : '#7d8f8a'; g.beginPath(); g.moveTo(0, h * 0.55); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * 0.55 - 14 - Math.sin(x / 70) * 10); g.lineTo(w, h * 0.55); g.fill();
    if (evening) {
      g.fillStyle = '#393844';
      g.fillRect(lighthouseX - 4, h * 0.55 - 41, 8, 28 - Math.sin(lighthouseX / 70) * 10);
      g.fillRect(lighthouseX - 6, h * 0.55 - 44, 12, 4);
    }
    const sea = g.createLinearGradient(0, h * 0.55, 0, h); sea.addColorStop(0, evening ? '#7a7f96' : '#7fa6b8'); sea.addColorStop(1, evening ? '#2e3a4c' : '#3f6478'); g.fillStyle = sea; g.fillRect(0, h * 0.55, w, h);
    for (const [x, c] of [[90, '#c9473a'], [300, '#f2c230'], [420, '#2f6f8a']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, h * 0.72); g.lineTo(x + 46, h * 0.72); g.lineTo(x + 38, h * 0.79); g.lineTo(x + 6, h * 0.79); g.fill(); g.fillStyle = '#f2ece0'; g.fillRect(x + 20, h * 0.6, 3, 34); g.beginPath(); g.moveTo(x + 23, h * 0.6); g.lineTo(x + 40, h * 0.69); g.lineTo(x + 23, h * 0.69); g.fill(); }
    g.fillStyle = '#6b6258'; g.fillRect(0, h * 0.86, w, h * 0.14); // the quay
  });
}

export function buildPuffin(ctx) {
  const { THREE, L, scene, statics, add, place, box, cyl, head, mood } = ctx;
  const evening = mood === 'evening' || mood === 'party';
  const basic = o => basicM(THREE, o);
  scene.background = new THREE.Color('#e9dcc8');
  scene.fog = new THREE.Fog('#efe2cf', 12, 26);
  const W = 9, D = 7, H = 3.0, backZ = -D / 2;

  // ------------------------------------------------ shell: honey planks, cream walls, sage wainscot
  const floorTex = canvasTex(256, 256, (g, w, h) => {
    for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 ? -60 : 0; x < w; x += 120) { g.fillStyle = `hsl(32,${45 + Math.random() * 10}%,${52 + Math.random() * 8}%)`; g.fillRect(x, y, 118, 30); g.fillStyle = 'rgba(90,55,25,.3)'; g.fillRect(x, y + 30, 120, 2); }
  }, { repeat: [3, 3] });
  const wallTex = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f1e6d2'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,170,130,.12)'; for (let i = 0; i < 40; i++) g.fillRect(Math.random() * w, Math.random() * h, 30, 2); }, { repeat: [3, 1] });
  const wainTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#8fa58c'; g.fillRect(0, 0, w, h); g.fillStyle = '#7b9178'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h); g.fillStyle = '#f2ece0'; g.fillRect(0, 0, w, 10); }, { repeat: [5, 1] });
  add(new THREE.PlaneGeometry(W, D), toonMap(floorTex), 0, 0, 0, statics, { rot: [-Math.PI / 2, 0, 0] });
  const wallMat = toonMap(wallTex), wainMat = toonMap(wainTex);
  // back wall with a big window onto the harbour
  const wx0 = -3.6, wx1 = -0.4, wy0 = 0.9, wy1 = 2.4;
  const piece = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, 0.2), wallMat, (x0 + x1) / 2, (y0 + y1) / 2, backZ - 0.1);
  piece(-W / 2, wx0, 0, H); piece(wx1, W / 2, 0, H); piece(wx0, wx1, 0, wy0); piece(wx0, wx1, wy1, H);
  add(box(0.2, H, D), wallMat, -W / 2 - 0.1, H / 2, 0); add(box(0.2, H, D), wallMat, W / 2 + 0.1, H / 2, 0);
  add(box(W, 0.9, 0.05), wainMat, 0, 0.45, backZ + 0.03); add(box(0.05, 0.9, D), wainMat, -W / 2 + 0.03, 0.45, 0); add(box(0.05, 0.9, D), wainMat, W / 2 - 0.03, 0.45, 0);
  add(box(W + 0.2, H, 0.2), wallMat, 0, H / 2, D / 2 + 0.1);
  add(box(W + 0.4, 0.1, D + 0.4), toon('#f2ece0'), 0, H + 0.05, 0);
  for (let x = -3.5; x <= 3.5; x += 1.75) add(box(0.16, 0.16, D), toon('#8a6040'), x, H - 0.08, 0);
  add(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), basic({ map: harbourTex(evening) }), (wx0 + wx1) / 2, (wy0 + wy1) / 2, backZ - 0.3);
  if (evening) {
    const lamp = glow('#fff2c0', 0.28, 0);
    lamp.position.set(wx0 + (wx1 - wx0) * lighthouseX / 512, wy1 - (wy1 - wy0) * 0.389, backZ - 0.26);
    scene.add(lamp);
    let pulse = 0;
    L.fx.lighthouse = () => { pulse = 2.8; };
    L.fx.reset = () => { pulse = lamp.material.opacity = 0; };
    L.anims.push(dt => {
      pulse = Math.max(0, pulse - dt);
      lamp.material.opacity = Math.min(1, pulse, (2.8 - pulse) * 2);
    });
  }
  const frame = toon('#f2ece0');
  for (const y of [wy0, wy1]) add(box(wx1 - wx0 + 0.16, 0.1, 0.22), frame, (wx0 + wx1) / 2, y, backZ);
  for (let x = wx0; x <= wx1 + 0.01; x += (wx1 - wx0) / 3) add(box(0.07, wy1 - wy0, 0.16), frame, x, (wy0 + wy1) / 2, backZ);
  add(box(wx1 - wx0 + 0.2, 0.05, 0.3), frame, (wx0 + wx1) / 2, wy0 + 0.02, backZ + 0.12);
  // window lettering, seen from inside (mirrored)
  const letTex = canvasTex(512, 96, (g, w, h) => { g.translate(w, 0); g.scale(-1, 1); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'italic bold 52px Georgia'; g.textAlign = 'center'; g.fillText('The Puffin', w / 2, 62); });
  add(new THREE.PlaneGeometry(1.9, 0.36), basic({ map: letTex, transparent: true, depthWrite: false }), (wx0 + wx1) / 2, 2.05, backZ - 0.02);

  // ------------------------------------------------ counter with a cake stand, till, tea pots; shelves behind
  const CX = 2.4, CZ = -1.7;
  add(box(3.4, 1.0, 0.7), toon('#7a5236'), CX, 0.5, CZ);
  add(box(3.5, 0.06, 0.8), toon('#e9e2d4'), CX, 1.02, CZ);
  add(box(3.4, 0.12, 0.05), toon('#8fa58c'), CX, 0.85, CZ + 0.36);
  const dome = add(new THREE.SphereGeometry(0.28, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: '#dff0ff', transparent: true, opacity: 0.35, gradientMap: null }), CX - 0.9, 1.08, CZ + 0.05);
  for (const [dx, c] of [[-0.1, '#c46a3a'], [0.08, '#f2d7a0'], [0.0, '#8a4a2a']]) add(cyl(0.11, 0.11, 0.08, 12), toon(c), CX - 0.9 + dx, 1.12 + (c === '#8a4a2a' ? 0.08 : 0), CZ + 0.05 + dx);
  for (const [dx, c] of [[0.1, '#2f6f8a'], [0.45, '#c9473a']]) { add(new THREE.SphereGeometry(0.1, 12, 8), toon(c), CX + dx, 1.13, CZ); add(cyl(0.02, 0.02, 0.07, 6), toon(c), CX + dx + 0.1, 1.15, CZ); }
  add(box(0.32, 0.22, 0.26), toon('#3d4a52'), CX + 1.1, 1.16, CZ);
  add(box(4.0, 0.05, 0.3), toon('#7a5236'), 2.4, 1.55, backZ + 0.18); add(box(4.0, 0.05, 0.3), toon('#7a5236'), 2.4, 1.95, backZ + 0.18);
  const jarCols = ['#e9b44c', '#c9473a', '#8fa58c', '#f2ece0', '#2f6f8a', '#d98a5a'];
  for (const y of [1.58, 1.98]) for (let x = 0.7; x < 4.2; x += 0.3) { add(cyl(0.07, 0.07, 0.2, 8), toon(jarCols[(Math.random() * 6) | 0]), x, y + 0.11, backZ + 0.18); }
  const menuTex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#2d3a35'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2ece0'; g.font = 'bold 22px Georgia'; g.fillText('THE PUFFIN', 54, 32); g.font = '16px Georgia'; [['Tea', '£2.20'], ['Coffee', '£2.80'], ['Hot chocolate', '£3.00'], ['Scone & jam', '£2.50'], ['Soup of the day', '£4.50']].forEach(([a, b], i) => { g.fillText(a, 20, 66 + i * 26); g.fillText(b, 190, 66 + i * 26); }); });
  add(new THREE.PlaneGeometry(1.07, 0.8), toonMap(menuTex), 1.3, 2.57, backZ + 0.02);
  // ------------------------------------------------ tables, a sofa corner, books, plants, a guitar case
  let windowTable;
  for (const [x, z] of [[-2.6, -1.2], [-1.2, 0.6], [-3.2, 1.6]]) {
    const table = place('Table_RoundSmall', x, 0, z, 0, 0.5);
    if (x === -2.6) windowTable = table;
    place('Chair_2', x + 0.6, 0, z, -Math.PI / 2, 0.5);
    place('Chair_2', x - 0.6, 0, z, Math.PI / 2, 0.5);
  }
  place('Couch_Small1', 3.9, 0, 1.4, -Math.PI / 2, 0.55); place('Carpet_Round', 3.2, 0.005, 1.4, 0, 0.5);
  place('Bookshelf', -4.3, 0, 0.1, Math.PI / 2, 0.55);
  const bookCols = ['#7a2e2e', '#2e4a6a', '#c9a24a', '#3e6b52', '#5a3e6a', '#b8b0a0'];
  for (const y of [0.42, 0.95, 1.48]) { let z = -0.45; while (z < 0.65) { const wd = 0.05 + Math.random() * 0.05, hh = 0.26 + Math.random() * 0.12; add(box(0.22, hh, wd), toon(bookCols[(Math.random() * 6) | 0]), -4.3, y + hh / 2, z); z += wd + 0.005; } }
  place('Houseplant_3', 4.1, 0, -2.9, 0, 0.6); place('Houseplant_7', -4.0, 0, -3.0, 0, 0.6); place('Houseplant_1', -0.15, 0, -3.1, 0, 0.5);
  place('Light_Ceiling2', -2.0, H - 0.7, -0.4, 0, 0.5); place('Light_Ceiling2', 0.6, H - 0.7, 0.4, 0, 0.5);
  const guitar = new THREE.Group(); guitar.position.set(0.9, 0, -2.1); guitar.rotation.z = -0.25; scene.add(guitar);
  add(new THREE.CylinderGeometry(0.22, 0.28, 0.08, 14), toon('#1d2226'), 0, 0.45, 0, guitar, { rot: [Math.PI / 2, 0, 0] });
  add(box(0.09, 0.75, 0.07), toon('#1d2226'), 0, 0.95, 0, guitar);
  const key = new THREE.Group(); key.position.set(CX - 0.3, 1.06, CZ + 0.25); scene.add(key);
  add(new THREE.TorusGeometry(0.03, 0.008, 6, 14), toon('#c9a24a'), 0, 0.005, 0, key, { rot: [Math.PI / 2, 0, 0] });
  add(box(0.09, 0.008, 0.016), toon('#c9a24a'), 0.07, 0.005, 0, key);
  add(box(0.05, 0.004, 0.08), toon('#c9473a'), -0.07, 0.003, 0.02, key);
  L.clues.key = key;

  // ------------------------------------------------ warm daylight from the harbour window
  scene.add(new THREE.HemisphereLight('#fff3e0', '#8a7058', mood === 'party' ? 1.25 : 1.7));
  const sun = new THREE.DirectionalLight(mood === 'party' ? '#c6caff' : '#ffe2b8', mood === 'party' ? .74 : 2.2); sun.position.set(-2.5, 4, -8); sun.target.position.set(0, 0, 1); scene.add(sun, sun.target);
  if (!MOBILE) { sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0008; Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); }
  for (const x of [-2.0, 0.6]) { const l = new THREE.PointLight('#ffc98a', mood === 'party' ? 1.15 : 2.2, 5, 1.6); l.position.set(x, H - 0.9, -0.5); scene.add(l); const gl = glow('#ffd9a0', 0.8, 0.35); gl.position.set(x, H - 0.85, -0.5); scene.add(gl); }
  const DUST = MOBILE ? 40 : 90;
  const dp = new Float32Array(DUST * 3); for (let i = 0; i < DUST; i++) dp.set([-3.6 + Math.random() * 3.4, 0.5 + Math.random() * 2, -3.2 + Math.random() * 3], i * 3);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: '#fff3d6', size: 0.02, transparent: true, opacity: 0.6, depthWrite: false })));
  L.anims.push((dt, t) => { const p = dustGeo.attributes.position.array; for (let i = 0; i < DUST; i++) p[i * 3 + 1] += Math.sin(t * 0.5 + i) * 0.0006; dustGeo.attributes.position.needsUpdate = true; });

  // ------------------------------------------------ people and shots
  L.spots = {
    kai: { pos: [2.6, 0, -2.45], ry: 0.15, base: 'idle', side: -1 },
    fiona: { pos: [0.7, 0, -0.6], ry: 0.55, base: 'idle', side: 1 },
  };
  L.pan = 1.8;
  L.shots = {
    establish: () => ({ pos: [-1.0, 1.9, 3.2], at: [0.6, 1.2, -2.0], portrait: { pos: [-0.2, 1.9, 3.4], at: [0.8, 1.0, -2.0], fov: 66 } }),
    wide: () => ({ pos: [-0.4, 1.9, 3.2], at: [0.8, 1.0, -1.6], portrait: { pos: [0.2, 2.0, 3.4], at: [0.9, 0.8, -1.6], fov: 70 } }),
    window: () => ({ pos: [-1.6, 1.5, 0.4], at: [-2.0, 1.6, -5], fixed: true }),
    key: () => ({ pos: [2.0, 1.55, -0.9], at: [2.1, 1.05, -1.45], fixed: true, portrait: { pos: [2.0, 1.5, -0.6], at: [2.1, 0.7, -1.6], fixed: true } }),
    'over-kai': () => { const f = head('fiona'), k = head('kai'); return { pos: [f.x + 0.4, f.y + 0.15, f.z + 0.75], at: [k.x, k.y - 0.2, k.z] }; },
  };
  if (mood === 'coffee') dressCoffee(ctx, windowTable);
  if (mood === 'party') dressParty(ctx, windowTable);
}

const fixed = (pos, at, fov = 52) => () => ({ pos, at, fov, fixed: true });

function cupAt(ctx, x, y, z, ceramic) {
  const { THREE, scene, add, cyl } = ctx;
  const cup = new THREE.Group();
  scene.add(cup);
  cup.position.set(x, y, z);
  const clay = toon(ceramic);
  clay.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(.078, .058, .092, 16, 1, true), clay, 0, .058, 0, cup);
  add(new THREE.TorusGeometry(.076, .004, 6, 18), clay, 0, .104, 0, cup, { rot: [Math.PI / 2, 0, 0] });
  add(cyl(.108, .108, .014), clay, 0, .008, 0, cup);
  add(new THREE.TorusGeometry(.031, .009, 6, 14), clay, .079, .062, 0, cup);
  const liquid = add(cyl(.073, .073, .005), toon('#38221a'), 0, .091, 0, cup);
  return { cup, liquid };
}

function dressCoffee(ctx, windowTable) {
  const { THREE, L, scene, add, box, cyl } = ctx;
  L.fastCamera = L.mobileBudget = true;
  L.spots.kai = { pos: [-2.32, 0, -2.22], ry: .27, base: 'idle' };
  L.spots.fiona = { pos: [1.32, 0, -2.36], ry: -.22, base: 'idle' };

  const menu = new THREE.Group();
  scene.add(menu);
  menu.position.set(1.86, 1.075, -1.39);
  menu.rotation.x = -.12;
  add(box(.49, .37, .032), toon('#756047'), 0, .18, 0, menu);
  const print = canvasTex(512, 384, (g, w, h) => {
    g.fillStyle = '#ede0c5'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#94704e'; g.lineWidth = 5; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#38453e'; g.font = 'bold 55px Georgia'; g.fillText('The Puffin', 36, 82);
    g.font = '33px Georgia';
    ['Tea                        £2.20', 'Coffee                   £2.80', 'Hot chocolate        £3.00'].forEach((row, i) => g.fillText(row, 34, 157 + 74 * i));
  });
  add(new THREE.PlaneGeometry(.46, .344), basicM(THREE, { map: print }), 0, .183, .017, menu);
  L.clues.coffeeMenu = menu;
  L.shots.coffeeMenu = fixed([1.98, 1.57, -.52], [1.86, 1.22, -1.39], 43);

  const top = new THREE.Box3().setFromObject(windowTable).max.y;
  const { cup, liquid } = cupAt(ctx, -2.47, top, -1.14, '#e8d0a6');
  const { cup: samsCup } = cupAt(ctx, -2.78, top, -1.26, '#b8c5a5');
  const initial = canvasTex(96, 96, (g) => {
    g.font = 'bold 74px Georgia'; g.textAlign = 'center'; g.fillStyle = '#534335'; g.fillText('S', 48, 76);
  });
  add(new THREE.PlaneGeometry(.056, .056), basicM(THREE, { map: initial, transparent: true, depthWrite: false }),
    .018, .059, .076, samsCup);
  const drinkColors = { coffee: '#3b2218', tea: '#955525', chocolate: '#b78458' };
  const cream = add(new THREE.SphereGeometry(.039, 10, 8), toon('#f3e5c7'), 0, .095, 0, cup);
  cream.scale.y = .55;
  const milk = new THREE.Group();
  scene.add(milk); milk.position.set(-2.51, top, -1.42);
  add(box(.086, .11, .073), toon('#e4dfce'), 0, .057, 0, milk);
  add(cyl(.023, .023, .013), toon('#759181'), .01, .117, 0, milk);
  L.fx.serveDrink = kind => {
    liquid.material.color.set(drinkColors[kind]);
    cream.visible = kind === 'chocolate';
    cup.visible = true;
  };
  L.fx.reset = () => { cup.visible = false; };
  L.shots.cup = fixed([-2.63, top + .81, -.12], [-2.62, top + .005, -1.23], 48);
  L.shots.establish = fixed([-1.85, 1.92, 3.13], [-.75, 1.14, -1.76], 61);
}

function dressParty(ctx, windowTable) {
  const { THREE, L, scene, add, box } = ctx;
  L.fastCamera = L.mobileBudget = true;
  const top = new THREE.Box3().setFromObject(windowTable).max.y;
  L.spots.kai = { pos: [-1.95, 0, -2.31], ry: .27, base: 'idle' };
  L.spots.priya = { pos: [-.66, 0, -2.05], ry: -.1, base: 'idle' };
  L.spots.fiona = { pos: [.30, 0, -1.72], ry: -.13, base: 'idle' };
  L.shots.partyWide = fixed([-.83, 1.93, 3.24], [-.83, 1.31, -1.98], 66);

  const dark = new THREE.Color('#a5a9c2');
  scene.background.copy(dark);
  scene.fog.color.copy(dark);
  const lamps = new THREE.Group();
  scene.add(lamps);
  const wire = [];
  for (let i = 0; i < 13; i++) {
    const x = -3.72 + i * .29;
    const y = 2.63 - .38 * Math.sin(i / 12 * Math.PI);
    const bulb = glow(i % 3 === 0 ? '#f5ae68' : '#ffe3a2', .19, .8);
    bulb.position.set(x, y, -3.26);
    lamps.add(bulb);
    wire.push(new THREE.Vector3(x, y + .032, -3.27));
  }
  lamps.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(wire),
    new THREE.LineBasicMaterial({ color: '#584a3c' }),
  ));
  const warm = new THREE.PointLight('#ffbb7a', 1.8, 6, 1.6);
  warm.position.set(-1.85, 2.33, -2.44); scene.add(warm);
  const cards = toon('#d4aa6e');
  for (const [x, z, ry] of [[-2.73, -1.1, .2], [-2.58, -1.3, -.35], [-2.47, -1.17, .11]]) {
    add(box(.08, .008, .112), cards, x, top + .004, z, scene, { rot: [0, ry, 0] });
  }
  cupAt(ctx, -2.68, top, -1.28, '#a4b899');
  const reset = L.fx.reset;
  let warmGoal = 1.8;
  L.fx.reset = () => { reset?.(); warm.intensity = warmGoal = 1.8; };
  L.fx.closeParty = () => { warmGoal = 3.4; if (L.restoring) warm.intensity = warmGoal; };
  L.anims.push(dt => { warm.intensity = Math.min(warmGoal, warm.intensity + dt * 3); });
}

// your room upstairs: sloped ceiling, bed, desk, a round window, and a loose floorboard
export function buildRoom(ctx) {
  const { THREE, L, scene, statics, add, place, box, mood } = ctx;
  const basic = o => basicM(THREE, o);
  scene.background = new THREE.Color('#2a2430');
  scene.fog = new THREE.Fog('#2a2430', 8, 18);
  const W = 4.4, D = 4.0, H = 2.6;
  const floorTex = canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 32) { g.fillStyle = `hsl(28,${35 + Math.random() * 10}%,${36 + Math.random() * 6}%)`; g.fillRect(x, 0, 30, h); g.fillStyle = 'rgba(40,20,10,.4)'; g.fillRect(x + 30, 0, 2, h); } }, { repeat: [2, 2] });
  add(new THREE.PlaneGeometry(W, D), toonMap(floorTex), 0, 0, 0, statics, { rot: [-Math.PI / 2, 0, 0] });
  const paper = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9c9a8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,110,80,.35)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { g.beginPath(); g.arc(x + 16, y + 16, 3, 0, 7); g.fill(); } }, { repeat: [3, 2] });
  const wm = toonMap(paper);
  add(box(W, H, 0.15), wm, 0, H / 2, -D / 2 - 0.07); add(box(0.15, H, D), wm, -W / 2 - 0.07, H / 2, 0); add(box(0.15, H, D), wm, W / 2 + 0.07, H / 2, 0);
  add(box(W + 0.15, H, 0.15), wm, 0, H / 2, D / 2 + 0.07);
  add(box(W + 0.15, 0.1, D + 0.15), wm, 0, H + 0.45, 0);
  const slope = add(box(W + 0.3, 0.12, 2.6), toon('#bfae8e'), 0, H + 0.4, -0.6); slope.rotation.x = 0.55;
  // round window with the evening harbour
  add(new THREE.CircleGeometry(0.45, 24), basic({ map: harbourTex(true) }), 0.6, 1.65, -D / 2 + 0.01);
  add(new THREE.TorusGeometry(0.47, 0.05, 8, 28), toon('#f2ece0'), 0.6, 1.65, -D / 2 + 0.03);
  // bed with a patchwork quilt, a desk with a lamp, a chair, a small rug
  const quilt = canvasTex(128, 128, (g) => { const c = ['#c9473a', '#e9b44c', '#2f6f8a', '#8fa58c', '#f2ece0']; for (let x = 0; x < 128; x += 32) for (let y = 0; y < 128; y += 32) { g.fillStyle = c[(Math.random() * 5) | 0]; g.fillRect(x, y, 32, 32); } });
  add(box(1.0, 0.35, 2.0), toon('#6b4a30'), -1.5, 0.18, -0.7); add(box(0.95, 0.15, 1.95), toonMap(quilt), -1.5, 0.43, -0.7); add(box(0.6, 0.12, 0.35), toon('#f2ece0'), -1.5, 0.55, -1.5);
  add(box(1.1, 0.05, 0.55), toon('#7a5236'), 1.4, 0.75, -1.65); for (const [dx, dz] of [[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]]) add(box(0.05, 0.75, 0.05), toon('#5c3d27'), 1.4 + dx, 0.375, -1.65 + dz);
  place('Light_Desk', 1.75, 0.775, -1.75, -0.6, 0.45); place('Chair_1', 1.4, 0, -1.05, Math.PI, 0.5);
  add(new THREE.CircleGeometry(0.7, 20), toon('#8fa58c'), 0.1, 0.006, 0.3, statics, { rot: [-Math.PI / 2, 0, 0] });
  // the loose floorboard, lifted, and the diary in the gap
  const board = new THREE.Group(); board.position.set(0.3, 0.02, 0.9); scene.add(board);
  add(box(0.3, 0.025, 0.9), toon('#7a5236'), 0.12, 0.08, 0, board).rotation.z = 0.35;
  add(box(0.26, 0.02, 0.86), basic({ color: '#120c08' }), -0.1, 0.0, 0, board);
  const diary = new THREE.Group(); diary.position.set(-0.1, 0.03, 0.05); diary.rotation.y = 0.3; board.add(diary);
  add(box(0.18, 0.035, 0.24), toon('#3a5a7a'), 0, 0, 0, diary); add(box(0.17, 0.03, 0.005), toon('#f2ece0'), 0, 0, 0.12, diary);
  L.clues.diary = board;

  scene.add(new THREE.HemisphereLight('#ffd9b0', '#3a2a30', 1.1));
  const lamp = new THREE.PointLight('#ffb36a', 3.2, 5, 1.5); lamp.position.set(1.6, 1.3, -1.6); scene.add(lamp);
  const win = new THREE.DirectionalLight('#9fb6ff', 1.0); win.position.set(0.6, 2, -5); scene.add(win);
  const gl = glow('#ffcf8a', 0.9, 0.4); gl.position.set(1.75, 1.15, -1.7); scene.add(gl);

  L.spots = {}; L.pan = 0.6;
  L.shots = {
    establish: () => ({ pos: [0.9, 1.7, 1.8], at: [-0.2, 0.8, -1.2], portrait: { pos: [0.05, 1.8, 1.9], at: [0.05, 0.77, -1.35], fov: 82 } }),
    wide: () => L.shots.establish(),
    diary: () => ({ pos: [0.95, 1.45, 1.82], at: [0.15, -0.2, 0.75], fixed: true, portrait: { pos: [0.75, 1.55, 1.82], at: [0.15, -0.35, 0.6], fixed: true } }),
  };
  if (mood === 'photograph') dressPhotograph(ctx);
}

function dressPhotograph(ctx) {
  const { THREE, L, scene, add, box } = ctx;
  L.fastCamera = L.mobileBudget = true;
  const card = new THREE.Group();
  card.position.set(1.075, .78, -1.62); card.rotation.y = .17; scene.add(card);
  const face = (width, depth, texture, parent, y, rotation) =>
    add(new THREE.PlaneGeometry(width, depth), basicM(THREE, { map: texture }), 0, y, 0, parent, { rot: [rotation, 0, 0] });
  const print = canvasTex(384, 240, (g, w, h) => {
    g.fillStyle = '#e1c49b'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9b624c'; g.lineWidth = 5; g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = '#614a39'; g.font = 'bold 39px Georgia'; g.textAlign = 'center'; g.fillText('HARBOUR VOICES', w / 2, 92);
    g.font = '22px Georgia'; g.fillText('COLLEGE PROJECT', w / 2, 148); g.fillText('LAST AUTUMN', w / 2, 182);
  });
  face(.27, .18, print, card, .003, -Math.PI / 2);

  const book = new THREE.Group();
  book.position.set(1.48, .788, -1.61); book.rotation.y = -.12; scene.add(book);
  add(box(.31, .035, .395), toon('#e4caa7'), 0, .02, 0, book);
  const binding = toon('#833e3a');
  for (const y of [.006, .043]) add(box(.332, .011, .412), binding, 0, y, 0, book);
  add(box(.028, .05, .412), binding, -.153, .026, 0, book);
  const cover = canvasTex(256, 320, (g,w,h) => {
    g.fillStyle = '#833e3a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#bb8570'; g.lineWidth = 4; g.strokeRect(18, 16, w - 36, h - 32);
    g.fillStyle = '#e5c494'; g.font = 'italic 54px Georgia'; g.fillText('S.', 104, 170);
  });
  face(.306, .38, cover, book, .05, -Math.PI / 2);

  const photograph = new THREE.Group();
  const photoX = 1.36, photoY = .845;
  photograph.position.set(photoX, photoY, -1.575); scene.add(photograph);
  const front = new THREE.TextureLoader().load(new URL('../../../assets/posters/kinloch-photograph.png', import.meta.url).href);
  front.colorSpace = THREE.SRGBColorSpace;
  add(box(.47, .006, .341), toon('#ecdfca'), 0, 0, 0, photograph);
  face(.47, .341, front, photograph, .0035, -Math.PI / 2);
  const back = canvasTex(640, 464, (g, w, h) => {
    g.fillStyle = '#e7d8ba'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#b7a688'; g.lineWidth = 4; g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = '#475268'; g.font = 'italic 43px Georgia';
    ['Friday.', 'If the light is on,', 'wait by the side door.', 'Bring the original.', 'S.'].forEach((row, i) => g.fillText(row, 58, 84 + 76 * i));
  });
  face(.47, .341, back, photograph, -.0035, Math.PI / 2).rotateZ(Math.PI);
  Object.assign(L.clues, { festivalCard: card, redBook: book, photograph, photoBack: photograph });
  L.shots.desk = fixed([1.38, 1.52, -.65], [1.30, .68, -1.60], 49);
  L.shots.festivalCard = fixed([1.04, 1.23, -1.07], [1.075, .78, -1.62], 44);
  L.shots.redBook = fixed([1.55, 1.47, -.90], [1.48, .79, -1.61], 42);
  L.shots.photograph = L.shots.photoBack = fixed([1.36, 1.57, -1.06], [1.36, .86, -1.62], 40);
  L.shots.flipPhoto = fixed([1.36, 1.61, -.86], [1.36, .615, -1.55], 48);

  let angle = 0;
  L.fx.reset = () => {
    photograph.visible = false;
    photograph.rotation.z = angle = 0;
    photograph.position.set(photoX, photoY, -1.575);
  };
  L.fx.showPhoto = () => {
    photograph.visible = true;
    photograph.position.x = L.restoring ? photoX : photoX + .16;
  };
  L.fx.press = key => {
    if (key !== 'photograph') return;
    angle = Math.PI;
    if (L.restoring) photograph.rotation.z = angle;
  };
  L.anims.push(dt => {
    photograph.position.x = Math.max(photoX, photograph.position.x - dt * .55);
    const r = photograph.rotation.z;
    if (r === angle) return;
    photograph.rotation.z = Math.min(angle, r + dt * 10);
    photograph.position.y = photoY + Math.sin(photograph.rotation.z) * .245;
  });
}
