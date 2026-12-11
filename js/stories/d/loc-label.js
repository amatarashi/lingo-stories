// Backstage: Tidewater Records in Soho. The lobby (reception, gold discs, a neon logo) with a corridor of studio doors behind it,
// and Studio 2's control room (mixing desk, monitors, a glass window into the live room).
import { toon, toonMap, canvasTex, glow, MOBILE } from '../stage.js';

const basicM = (THREE, o = {}) => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
const fixed = (pos, at, fov = 49) => () => ({ pos, at, fov, fixed: true });

function camdenOffice({ THREE, L, scene, add, box, cyl, mood }, showKit) {
  const basic = o => basicM(THREE, o);
  const press = mood === 'camden-press';
  L.cinematic = L.fastCamera = L.mobileBudget = true;
  // The desk begins at x=1.05. Keep Kit and his gestures clear of its left edge.
  L.spots.kit = { pos: [.44, 0, -.05], ry: .12, base: 'idle' };
  L.spots.dana = { pos: [3.04, 0, -.69], ry: -.24, base: 'idle', side: -1 };
  L.shots['kit-close'] = fixed([.30, 1.69, 1.92], [.44, 1.30, -.05]);
  L.shots.dana = fixed([2.48, 1.81, 1.64], [3.04, 1.29, -.69]);
  L.shots['sienna-office'] = fixed([-.48, 1.76, 3.2], [-1, 1.33, 1.55]);
  const reset = L.fx.reset;
  if (!press) {
    const sheetMap = (title, rows) => canvasTex(256, 320, (c, w, h) => {
        c.fillStyle = '#ece0cf'; c.fillRect(0, 0, w, h);
        c.fillStyle = '#56344f'; c.fillRect(0, 0, w, 62);
        c.fillStyle = '#fff2de'; c.font = 'bold 25px monospace'; c.fillText(title, 14, 38, w - 28);
        c.fillStyle = '#302736'; c.font = '19px monospace';
        rows.forEach((text, i) => c.fillText(text, 16, 120 + 51 * i, w - 32));
    });
    const sheet = (name, x, title, rows) => {
      L.clues[name] = add(new THREE.PlaneGeometry(.245, .30), basic({ map: sheetMap(title, rows) }), x, 1.123, .45, scene, { rot: [-Math.PI / 2, 0, -.12] });
      L.shots[name] = fixed([x - .09, 1.97, 1.04], [x, 1.08, .45], 42);
    };
    sheet('signedBrief', 2.88, 'ANNOUNCEMENT', ['LIVE · TIDEWATER', 'CHORUS: KIT + YOU', 'APPROVED · K. ROWE']);
    const note = new THREE.Group(); note.position.set(2.19, 1.123, .45); scene.add(note);
    add(new THREE.PlaneGeometry(.245, .30), basic({ map: sheetMap('TIDEWATER', ['SESSION NOTES']) }), 0, .002, 0, note, { rot: [-Math.PI / 2, 0, .12] });
    add(new THREE.PlaneGeometry(.245, .30), basic({ map: sheetMap('JUST US?', ['COFFEE?', '— K']) }), 0, -.002, 0, note, { rot: [Math.PI / 2, 0, -.12] });
    L.clues.coffeeNote = note;
    L.shots.coffeeNote = fixed([2.10, 1.97, 1.04], [2.19, 1.10, .45], 42);
    let turn = 0;
    const pose = t => { note.rotation.x = Math.PI * t; note.position.y = 1.123 + Math.sin(Math.PI * t) * .15; };
    L.fx.press = key => {
      if (key !== 'coffeeNote') return;
      if (L.restoring || matchMedia('(prefers-reduced-motion: reduce)').matches) pose(1);
      else turn = performance.now();
    };
    L.anims.push(() => {
      if (!turn) return;
      const t = Math.min(1, (performance.now() - turn) / 400);
      pose(t * t * (3 - 2 * t));
      if (t === 1) turn = 0;
    });
    L.fx.reset = state => {
      reset();
      turn = 0; pose(0);
      note.visible = state !== 'approval';
      L.clues.signedBrief.visible = state === 'approval';
    };
    return;
  }
  L.spots.host = { pos: [2.83, 0, -.69], ry: -.16, base: 'idle' };
  L.clues.brief.visible = false;
  add(box(.88, .009, .47), toon('#2a2534'), 2.35, 1.121, .46, scene);
  const mic = new THREE.Group(); mic.position.set(2.31, 1.13, .47); scene.add(mic);
  const indicator = basic({ color: '#663f45' });
  add(cyl(.071, .09, .034, 16), toon('#31313d'), 0, .017, 0, mic);
  add(cyl(.013, .018, .19, 12), toon('#40404c'), 0, .115, -.02, mic, { rot: [-.19, 0, 0] });
  const capsule = add(new THREE.SphereGeometry(.052, 16, 10), toon('#383846'), 0, .225, .005, mic);
  capsule.scale.set(.87, .87, 1.42);
  for (const z of [.02, .036, .052]) add(cyl(.038 - (z - .02) * .32, .038 - (z - .02) * .32, .004, 14),
    toon('#595966'), 0, .225, z, mic, { rot: [Math.PI / 2, 0, 0] });
  add(box(.049, .008, .016), indicator, 0, .035, .051, mic);
  let live = false;
  const lamp = () => indicator.color.set(live ? '#fa5159' : '#663f45');
  L.clues.mic = mic;
  L.fx.press = key => { if (key === 'mic') { live = !live; lamp(); } };
  L.fx.reset = () => { reset(); showKit(true); live = false; lamp(); };
  L.shots.mic = fixed([2.17, 1.99, 1.41], [2.31, 1.14, .47], 44);
  L.shots.host = fixed([2.62, 1.82, 1.65], [2.83, 1.34, -.69]);
  L.shots['press-wide'] = fixed([1.52, 2.08, 4.13], [1.63, 1.25, -.36], 66);
}

function camdenConsole({ THREE, L, add, box }, panel) {
  L.cinematic = L.fastCamera = L.mobileBudget = true;
  L.spots.sienna = { pos: [1.55, 0, .76], ry: -.2, base: 'idle' };
  const control = (id, label, x, y, color) => {
    const body = basicM(THREE, { color });
    const group = new THREE.Group(); group.position.set(x, y, .018); panel.add(group);
    add(box(.158, .116, .035), toon('#262336'), 0, 0, 0, group);
    add(box(.14, .096, .022), body, 0, 0, .019, group);
    const map = canvasTex(192, 112, (c, w, h) => {
      c.fillStyle = '#20192c'; c.font = 'bold 34px monospace';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2, w - 20);
    });
    add(new THREE.PlaneGeometry(.14, .087), basicM(THREE, { map, transparent: true }), 0, 0, .032, group);
    L.clues[id] = group;
    return { body, color };
  };
  const controls = {
    piano: control('piano', 'PIANO', -.20, -.10, '#91d9d4'),
    vocal: control('vocal', 'VOICE', .02, -.10, '#f3a5cc'),
    takeA: control('takeA', 'A', -.20, .10, '#e8b6ff'),
    takeB: control('takeB', 'B', .02, .10, '#eab675'),
  };
  const reset = L.fx.reset;
  L.fx.reset = () => {
    reset();
    for (const { body, color } of Object.values(controls)) body.color.set(color);
  };
  const press = L.fx.press;
  L.fx.press = key => {
    if (!controls[key]) { press(key); return; }
    const pair = key.startsWith('take') ? ['takeA', 'takeB'] : [key];
    for (const id of pair) {
      const { body, color } = controls[id];
      body.color.set(id === key ? '#fff1b1' : color);
    }
  };
  L.shots.desk = fixed([-.39, 1.92, -.03], [-.39, .87, -.99], 46);
  L.shots.takes = fixed([-.39, 1.91, -.12], [-.39, .92, -1.17], 44);
  L.shots.publicCut = L.shots.cleanCut = L.shots.markedCut = L.shots.takes;
  L.shots.shortMemo = L.shots.fullMemo = fixed([1.90, 1.77, 2.68], [1.55, 1.27, .76], 47);
  L.shots['sienna-booth'] = L.shots.fullMemo;
  L.shots['leo-record'] = fixed([.82, 1.81, 1.64], [.85, 1.28, -.35], 46);
  L.shots['kit-studio'] = fixed([1.65, 1.69, 3.0], [1.47, 1.27, 1.22]);
}
function neonTex(text, color, font = 'bold 64px sans-serif', w = 512, h = 128) {
  return canvasTex(w, h, (g) => { g.clearRect(0, 0, w, h); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = '#fff'; g.fillText(text, w / 2, h / 2); g.shadowBlur = 0; g.fillStyle = color; g.globalAlpha = 0.35; g.fillText(text, w / 2, h / 2); });
}
const discTex = canvasTex(128, 160, (g, w, h) => {
  g.fillStyle = '#1b1b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a24a'; g.fillRect(4, 4, w - 8, h - 8); g.fillStyle = '#1b1b22'; g.fillRect(10, 10, w - 20, h - 20);
  const gr = g.createRadialGradient(64, 66, 4, 64, 66, 46); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(0.3, '#e8c25a'); gr.addColorStop(1, '#9a7420');
  g.fillStyle = gr; g.beginPath(); g.arc(64, 66, 46, 0, 7); g.fill(); g.fillStyle = '#1b1b22'; g.beginPath(); g.arc(64, 66, 6, 0, 7); g.fill();
  g.fillStyle = '#e8d8b0'; g.fillRect(24, 128, 80, 6); g.fillRect(36, 138, 56, 4);
});

export function buildLabel(ctx) {
  const { THREE, L, scene, statics, add, place, box, cyl } = ctx;
  const basic = o => basicM(THREE, o);
  scene.background = new THREE.Color('#1a1820');
  scene.fog = new THREE.Fog('#1a1820', 12, 24);
  const W = 8, H = 3.2, front = 6.35, back = -1.2;   // lobby spans z back..front
  const CW = 2.4, CEnd = -8.5;                     // corridor: x ±CW/2, z back..CEnd

  // ------------------------------------------------ lobby: dark terrazzo, charcoal walls, warm wood slats
  const terr = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3a3640'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.45; for (let i = 0; i < 260; i++) { g.fillStyle = ['#c9a24a', '#6a6476', '#bdb2a4', '#4a4256'][(Math.random() * 4) | 0]; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); } }, { repeat: [3, 3] });
  const floorM = toonMap(terr);
  add(new THREE.PlaneGeometry(W, front - back), floorM, 0, 0, (front + back) / 2, statics, { rot: [-Math.PI / 2, 0, 0] });
  add(new THREE.PlaneGeometry(CW, back - CEnd), floorM, 0, 0, (back + CEnd) / 2, statics, { rot: [-Math.PI / 2, 0, 0] });
  const wall = toon('#2c2a34'), slatM = toon('#5e3e28');
  // back wall of the lobby with the corridor opening in the middle
  add(box(W / 2 - CW / 2, H, 0.2), wall, -(W / 2 + CW / 2) / 2, H / 2, back - 0.1);
  add(box(W / 2 - CW / 2, H, 0.2), wall, (W / 2 + CW / 2) / 2, H / 2, back - 0.1);
  add(box(CW, H - 2.5, 0.2), wall, 0, 2.5 + (H - 2.5) / 2, back - 0.1);
  add(box(0.2, H, front - back), wall, -W / 2 - 0.1, H / 2, (front + back) / 2);
  add(box(0.2, H, front - back), wall, W / 2 + 0.1, H / 2, (front + back) / 2);
  add(box(W + 0.2, H, 0.2), wall, 0, H / 2, front + 0.1);
  add(box(W + 0.4, 0.1, front - back + 0.4), toon('#1e1c24'), 0, H + 0.05, (front + back) / 2);
  // wood slats behind reception
  for (let x = 1.2; x < 3.9; x += 0.16) add(box(0.08, H - 0.2, 0.06), slatM, x, H / 2, back + 0.02);
  // neon logo
  const logo = add(new THREE.PlaneGeometry(2.6, 0.65), basic({ map: neonTex('TIDEWATER', '#ff7ab8'), transparent: true, depthWrite: false }), 2.55, 2.45, back + 0.08);
  add(new THREE.PlaneGeometry(1.6, 0.3), basic({ map: neonTex('R E C O R D S', '#7ad8ff', 'bold 40px sans-serif', 512, 96), transparent: true, depthWrite: false }), 2.55, 2.02, back + 0.08);
  const lg = glow('#ff7ab8', 3.2, 0.35); lg.position.set(2.55, 2.4, back + 0.3); scene.add(lg);
  // gold discs on the left wall
  for (let i = 0; i < 5; i++) add(new THREE.PlaneGeometry(0.42, 0.52), toonMap(discTex), -W / 2 + 0.01, 1.7, back + 0.7 + i * 0.75, statics, { rot: [0, Math.PI / 2, 0] });
  // reception desk with the coffee tray
  add(box(2.6, 1.05, 0.7), toon('#e8e2d8'), 2.4, 0.525, 0.3); add(box(2.7, 0.06, 0.8), toon('#c9a24a'), 2.4, 1.08, 0.3);
  add(box(0.5, 0.32, 0.04), toon('#1b1b22'), 3.2, 1.28, 0.25); // a monitor
  const tray = new THREE.Group(); tray.position.set(1.7, 1.11, 0.35); scene.add(tray);
  add(box(0.42, 0.02, 0.3), toon('#3a2e2a'), 0, 0, 0, tray);
  for (const [x, z] of [[-0.12, -0.07], [0.0, 0.07], [0.12, -0.07], [-0.04, -0.02]]) { add(cyl(0.04, 0.032, 0.13, 10), toon('#f4efe8'), x, 0.075, z, tray); add(cyl(0.042, 0.042, 0.015, 10), toon('#3a2e2a'), x, 0.145, z, tray); }
  L.clues.tray = tray;
  const paper = canvasTex(256, 320, (g, w, h) => {
    g.fillStyle = '#eee8d8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a2942'; g.fillRect(0, 0, w, 60);
    g.fillStyle = '#fff'; g.font = 'bold 26px monospace'; g.fillText('PRESS CALL', 38, 38);
    g.fillStyle = '#28232b'; g.font = '19px monospace';
    ['11:00', 'VELVET STATIC', 'MUSIC FIRST', 'PERSONAL: OPTIONAL'].forEach((text, i) => g.fillText(text, 22, 105 + i * 48));
  });
  L.clues.brief = add(new THREE.PlaneGeometry(0.29, 0.37), basic({ map: paper }), 2.51, 1.117, 0.46, scene, { rot: [-Math.PI / 2, 0, 0.13] });
  // waiting corner: a velvet sofa, a big plant, a low table with magazines
  const sofa = place('Couch_Medium1', -2.9, 0, 1.4, Math.PI / 2, 0.55); sofa.traverse(o => { if (o.isMesh) o.material = toon('#7a3a5a'); });
  L.clues.sofa = sofa;
  const plant = place('Houseplant_7', -3.4, 0, -0.6, 0, 0.75); L.clues.plant = plant;
  place('Table_RoundSmall2', -1.9, 0, 1.4, 0, 0.45);
  place('Light_Ceiling1', 0, H - 0.6, 1.2, 0, 0.5); place('Light_Ceiling1', -2.4, H - 0.6, 1.2, 0, 0.5);

  // ------------------------------------------------ corridor: doors on both sides, acoustic panels, a red "ON AIR" light
  add(box(0.2, H, back - CEnd), wall, -CW / 2 - 0.1, H / 2, (back + CEnd) / 2);
  add(box(0.2, H, back - CEnd), wall, CW / 2 + 0.1, H / 2, (back + CEnd) / 2);
  add(box(CW + 0.4, H, 0.2), wall, 0, H / 2, CEnd - 0.1);
  add(box(CW + 0.4, 0.1, back - CEnd), toon('#1e1c24'), 0, H + 0.05, (back + CEnd) / 2);
  const doorM = toon('#5a3a2a'), handleM = toon('#c9a24a');
  const doors = { dl1: [-1, -2.9, 1], dl2: [-1, -5.6, 2], dr1: [1, -2.4, 3], dr2: [1, -5.0, 4] };
  let studioDoor;
  for (const [k, [side, z, number]] of Object.entries(doors)) {
    const d = new THREE.Group(); d.position.set(side * (CW / 2 - 0.02), 0, z); scene.add(d);
    add(box(0.08, 2.18, 1.05), toon('#1b1b22'), side * 0.03, 1.09, 0, d);
    const leaf = new THREE.Group();
    leaf.position.z = -0.475; d.add(leaf);
    if (k === 'dl2') studioDoor = leaf;
    add(box(0.06, 2.1, 0.95), doorM, 0, 1.05, 0.475, leaf);
    add(box(0.1, 0.04, 0.14), handleM, -side * 0.05, 1.0, 0.805, leaf);
    const plate = canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#24242c'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#f5de9b'; g.font = 'bold 82px sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(number, w / 2, h / 2);
    });
    add(new THREE.PlaneGeometry(0.24, 0.24), basic({ map: plate }), -side * 0.04, 1.56, 0.475, leaf, { rot: [0, -side * Math.PI / 2, 0] });
    const lamp = glow('#7ad8ff', 0.35, 0.8); lamp.position.set(-side * 0.08, 2.35, 0); d.add(lamp);
    L.clues[k] = d;
  }
  for (let z = -1.8; z > CEnd + 0.5; z -= 0.9) for (const s of [-1, 1]) { if (Object.values(doors).some(([ds, dz]) => ds === s && Math.abs(dz - z) < 1.0)) continue; add(box(0.05, 0.8, 0.6), toon(z % 1.8 ? '#4a3a5a' : '#3a4a5a'), s * (CW / 2 - 0.03), 1.5, z); }
  for (let z = -2; z > CEnd; z -= 2) { const l = new THREE.PointLight('#ffd0a0', 1.2, 3.5, 1.6); l.position.set(0, H - 0.3, z); scene.add(l); }
  const onair = add(new THREE.PlaneGeometry(0.7, 0.2), basic({ map: neonTex('ON AIR', '#ff3a3a', 'bold 72px sans-serif', 384, 112), transparent: true, depthWrite: false }), 0, 2.6, CEnd + 0.02);

  // ------------------------------------------------ light
  scene.add(new THREE.HemisphereLight('#ffe6d6', '#2a2430', 1.3));
  const key = new THREE.DirectionalLight('#ffd9b8', 1.6); key.position.set(3, 5, 6); scene.add(key);
  if (!MOBILE) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 20 }); }
  const warm = new THREE.PointLight('#ffb070', 2.4, 6, 1.5); warm.position.set(2.4, 2.4, 1.0); scene.add(warm);
  const pink = new THREE.PointLight('#ff7ab8', 1.6, 5, 1.6); pink.position.set(2.5, 2.4, back + 0.5); scene.add(pink);

  // ------------------------------------------------ people and shots; Kit stays out of sight until he walks out of Studio 2
  L.spots = {
    dana: { pos: [3.0, 0, -0.35], ry: -0.4, base: 'phone', side: -1 },
    sienna: { pos: [-1.0, 0, 1.55], ry: 0.2, base: 'fold', side: 1 }, // clear of the low table; ry keeps "me" out of her close-up
    me: { pos: [-0.1, 0, 2.6], ry: Math.PI - 0.1, base: 'idle', side: 1 },
    kit: { pos: [-0.35, 0, -5.0], ry: 0.25, base: 'idle', side: 1 },
  };
  let doorAngle = 0;
  const showKit = visible => {
    const kit = L.chars.kit;
    if (kit) kit.o.visible = kit.shadow.visible = visible;
  };
  L.anims.push(dt => { studioDoor.rotation.y += (doorAngle - studioDoor.rotation.y) * Math.min(1, dt * 9); });
  L.fx.kit = () => { doorAngle = 1.1; showKit(true); };
  L.fx.reset = () => { doorAngle = studioDoor.rotation.y = 0; showKit(false); };
  L.pan = 1.4;
  L.shots = {
    establish: () => ({ pos: [-0.8, 2.0, 5.6], at: [0.8, 1.3, -0.8], portrait: { pos: [-0.3, 2.0, 6.0], at: [0.6, 1.1, -0.6], fov: 66 } }),
    wide: () => ({ pos: [-0.4, 2.2, 5.0], at: [0.2, 0.9, 0.4], portrait: { pos: [-0.2, 2.4, 5.6], at: [0.0, 0.8, 0.4], fov: 72 } }),
    reception: () => ({ pos: [-0.68, 2.25, 5.9], at: [-0.68, 0.6, 0.2], fov: 65, fixed: true, portrait: { pos: [-0.72, 2.55, 5.95], at: [-0.72, 0.36, 0.2], fov: 105 } }),
    corridor: () => ({ pos: [0, 1.7, 1.6], at: [0, 1.2, -6.5], portrait: { pos: [0, 1.7, 1.2], at: [0, 1.0, -6.5], fov: 70 } }),
    brief: () => ({ pos: [2.52, 1.95, 1.53], at: [2.51, 0.88, 0.43], fixed: true }),
    tray: () => ({ pos: [1.5, 1.6, 1.2], at: [1.7, 1.1, 0.35], fixed: true }),
  };
  if (ctx.mood === 'camden-office' || ctx.mood === 'camden-press') camdenOffice(ctx, showKit);
}

export function buildStudio(ctx) {
  const { THREE, L, scene, statics, add, place, box, cyl, mood } = ctx;
  const camden = mood === 'camden-session' || mood === 'camden-booth';
  const draft = mood === 'draft' || camden;
  const basic = o => basicM(THREE, o);
  scene.background = new THREE.Color('#14121c');
  scene.fog = new THREE.Fog('#14121c', 9, 18);
  const W = 6, H = 2.8, backZ = -2.5, frontZ = 4.05;
  const D = frontZ - backZ, zMid = (frontZ + backZ) / 2;

  // ------------------------------------------------ shell: carpet, fabric panels in plum and teal
  const carpet = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#2a2633'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, { repeat: [4, 4] });
  add(new THREE.PlaneGeometry(W, D), toonMap(carpet), 0, 0, zMid, statics, { rot: [-Math.PI / 2, 0, 0] });
  const wall = toon('#26222e');
  // back wall with the glass into the live room
  const gx0 = -2.2, gx1 = 1.6, gy0 = 1.05, gy1 = 2.3;
  const piece = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, 0.25), wall, (x0 + x1) / 2, (y0 + y1) / 2, backZ - 0.12);
  piece(-W / 2, gx0, 0, H); piece(gx1, W / 2, 0, H); piece(gx0, gx1, 0, gy0); piece(gx0, gx1, gy1, H);
  add(new THREE.PlaneGeometry(gx1 - gx0, gy1 - gy0), new THREE.MeshBasicMaterial({ color: '#9ad8ff', transparent: true, opacity: 0.08, depthWrite: false }), (gx0 + gx1) / 2, (gy0 + gy1) / 2, backZ);
  for (const y of [gy0, gy1]) add(box(gx1 - gx0 + 0.1, 0.06, 0.3), toon('#1b1b22'), (gx0 + gx1) / 2, y, backZ);
  add(box(0.2, H, D), wall, -W / 2 - 0.1, H / 2, zMid); add(box(0.2, H, D), wall, W / 2 + 0.1, H / 2, zMid);
  add(box(W + 0.2, H, 0.2), wall, 0, H / 2, frontZ + 0.1);
  add(box(W + 0.4, 0.1, D + 0.4), toon('#1a1820'), 0, H + 0.05, zMid);
  const panelCols = ['#5a2e4a', '#2e4a5a', '#4a2e5a'];
  for (let i = 0; i < 6; i++) { add(box(0.06, 0.9, 0.7), toon(panelCols[i % 3]), -W / 2 + 0.03, 1.5, -1.9 + i * 0.8); add(box(0.06, 0.9, 0.7), toon(panelCols[(i + 1) % 3]), W / 2 - 0.03, 1.5, -1.9 + i * 0.8); }
  // the live room behind the glass: a drum kit, a mic stand, a warm lamp
  const LZ = backZ - 2.2;
  add(new THREE.PlaneGeometry(W, 4), toon('#3a2e2a'), 0, 0, backZ - 2, statics, { rot: [-Math.PI / 2, 0, 0] });
  const liveWall = toon('#4a3a32');
  add(box(W, H, 0.2), liveWall, 0, H / 2, backZ - 4);
  for (const x of [-W / 2, W / 2]) add(box(0.2, H, 4), liveWall, x, H / 2, backZ - 2);
  add(box(W, 0.1, 4), liveWall, 0, H + 0.05, backZ - 2);
  for (const [x, r] of [[-1.2, 0.3], [-0.6, 0.18], [-1.7, 0.2]]) add(cyl(r, r, 0.3, 16), toon('#b02a3a'), x, 0.5, LZ);
  add(cyl(0.22, 0.22, 0.02, 16), toon('#e8c25a'), -1.9, 1.0, LZ - 0.2);
  add(cyl(0.012, 0.012, 1.5, 6), toon('#888'), 0.6, 0.75, LZ + 0.3); add(cyl(0.035, 0.03, 0.12, 8), toon('#2a2a2a'), 0.6, 1.55, LZ + 0.3);
  const lr = new THREE.PointLight('#ffb070', 2.0, 5, 1.5); lr.position.set(0, 2.2, LZ); scene.add(lr);

  // ------------------------------------------------ the mixing desk: faders, glowing meters, two monitors, a laptop
  // the console face is drawn large enough for the close-up: channel strips (LED, three knobs, a fader) and a master section
  const deskWidth = 2048, deskHeight = 688;
  const channels = 16, margin = 26, masterWidth = 300;
  const channelWidth = (deskWidth - margin * 2 - masterWidth) / channels;
  const deskTex = canvasTex(deskWidth, deskHeight, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#2b2c35'); bg.addColorStop(1, '#1b1c23'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const rr = (x, y, a, b, r) => { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); };
    const knob = (x, y, col, turn) => {
      g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 21, Math.PI * 0.75, Math.PI * 0.75 + turn * Math.PI * 1.5); g.stroke();
      const k = g.createRadialGradient(x - 5, y - 6, 2, x, y, 16); k.addColorStop(0, '#6a6c78'); k.addColorStop(1, '#25262e'); g.fillStyle = k; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill();
      const a = Math.PI * 0.75 + turn * Math.PI * 1.5; g.strokeStyle = '#f4f4f8'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); g.stroke();
    };
    const fader = (x, top, bot, val, cap, cw = 54) => {
      g.fillStyle = '#6a6c78'; for (let t = 0; t <= 10; t++) { const y = top + (bot - top) * t / 10; g.fillRect(x - 25, y - 1, t % 5 ? 8 : 13, 2); g.fillRect(x + (t % 5 ? 17 : 12), y - 1, t % 5 ? 8 : 13, 2); }
      g.fillStyle = '#08080c'; rr(x - 4, top, 8, bot - top, 4);
      if (!cap) return;
      const y = bot - (bot - top) * val; g.fillStyle = 'rgba(0,0,0,.45)'; rr(x - cw / 2 + 3, y - 15, cw, 38, 6);
      const c = g.createLinearGradient(0, y - 19, 0, y + 19); c.addColorStop(0, cap[0]); c.addColorStop(0.5, cap[1]); c.addColorStop(1, cap[0]); g.fillStyle = c; rr(x - cw / 2, y - 19, cw, 38, 6);
      g.fillStyle = '#17181f'; g.fillRect(x - cw / 2 + 5, y - 2, cw - 10, 4);
    };
    const cw = channelWidth;
    const cols = ['#7ad8ff', '#ff7ab8', '#f2c94c'];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < channels; i++) {
      const x = margin + cw * (i + 0.5), s = (i * 37 + 11) % 100 / 100;
      g.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,.06)'; rr(x - cw / 2 + 3, 12, cw - 6, h - 24, 8);
      g.fillStyle = s > 0.35 ? '#4ae08a' : '#3a4048'; g.beginPath(); g.arc(x, 36, 7, 0, 7); g.fill();
      cols.forEach((c, k) => knob(x, 90 + k * 66, c, ((i * 23 + k * 41) % 100) / 100));
      fader(x, 300, 625, 0.35 + s * 0.5, i ? ['#b9bbc6', '#f2f2f6'] : null);
      g.fillStyle = '#c9cad4'; g.font = 'bold 22px sans-serif'; g.fillText(String(i + 1), x, 656);
    }
    const mx = w - margin - masterWidth / 2;
    g.fillStyle = 'rgba(255,255,255,.08)'; rr(w - margin - masterWidth + 8, 12, masterWidth - 8, h - 24, 8);
    g.fillStyle = '#c9cad4'; g.font = 'bold 26px sans-serif'; g.fillText('MASTER', mx, 46);
    for (let b = 0; b < 2; b++) for (let i = 0; i < 16; i++) { g.fillStyle = i > 12 ? '#ff4a4a' : i > 9 ? '#f2c94c' : '#4ae08a'; g.globalAlpha = i < 11 + b ? 1 : 0.22; g.fillRect(mx - 34 + b * 40, 246 - i * 11, 28, 8); } g.globalAlpha = 1;
    fader(mx - 58, 300, 625, 0.72, ['#a83a4a', '#ff6a7a'], 66); fader(mx + 58, 300, 625, 0.72, ['#a83a4a', '#ff6a7a'], 66);
  });
  deskTex.anisotropy = 8;
  // the body is a wedge, so the sloped face lies flat on it instead of cutting into a box
  const deskShape = new THREE.Shape(); deskShape.moveTo(-0.65, 0); deskShape.lineTo(-0.65, 0.795); deskShape.lineTo(-1.55, 1.0); deskShape.lineTo(-1.55, 0); deskShape.closePath();
  add(new THREE.ExtrudeGeometry(deskShape, { depth: 2.6, bevelEnabled: false }), toon('#3a2e2a'), 1.0, 0, 0, statics, { rot: [0, -Math.PI / 2, 0] });
  const panel = new THREE.Group();
  panel.position.set(-0.3, 0.9015, -1.1);
  panel.rotation.x = -Math.PI / 2 + 0.2242; scene.add(panel);
  add(new THREE.PlaneGeometry(2.5, 0.84), basic({ map: deskTex }), 0, 0, 0, panel);
  const fader = add(box(0.072, 0.057, 0.033), basic({ color: '#ffcf76' }),
    ((margin + channelWidth / 2) / deskWidth - 0.5) * 2.5, -0.245, 0.019, panel);
  L.clues.fader = fader;
  let faderRaised = false;
  L.fx.press = key => { if (key === 'fader') faderRaised = true; };
  L.fx.reset = () => { faderRaised = false; fader.position.y = -0.245; };
  L.anims.push(dt => { fader.position.y += ((faderRaised ? 0.015 : -0.245) - fader.position.y) * Math.min(1, dt * 10); });
  for (const x of [-1.4, 0.8]) { add(box(0.28, 0.42, 0.28), toon('#1b1b22'), x, 1.06, -1.35); add(cyl(0.08, 0.08, 0.02, 14), toon('#c9a24a'), x, 1.0, -1.205, statics, { rot: [Math.PI / 2, 0, 0] }); }
  add(box(0.7, 0.42, 0.04), basic({ color: '#2a3a55' }), -0.3, 1.18, -1.45);
  const meter = canvasTex(1024, 512, (g) => { g.scale(4, 4); const w = 256, h = 128; g.fillStyle = '#0c1020'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { const bh = 20 + Math.random() * 90; const gr = g.createLinearGradient(0, h, 0, h - bh); gr.addColorStop(0, '#4ae08a'); gr.addColorStop(0.7, '#f2c94c'); gr.addColorStop(1, '#ff4a4a'); g.fillStyle = gr; g.fillRect(6 + i * 8.2, h - bh, 6, bh); } });
  add(new THREE.PlaneGeometry(0.66, 0.38), basic({ map: meter }), -0.3, 1.18, -1.425);
  place('Chair_4', 1.5, 0, -0.35, Math.PI, 0.5);
  if (draft) place('Couch_Small1', -2.4, 0, 1.35, Math.PI / 2, 0.55);
  else place('Couch_Small1', 2.4, 0, 1.2, -Math.PI / 2, 0.55);
  // LED strip and a neon note
  add(box(W, 0.03, 0.03), basic({ color: '#b07aff' }), 0, H - 0.08, backZ + 0.15);
  add(new THREE.PlaneGeometry(0.6, 0.6), basic({ map: neonTex('♪', '#b07aff', 'bold 100px sans-serif', 128, 128), transparent: true, depthWrite: false }), 2.4, 1.9, backZ + 0.02);

  scene.add(new THREE.HemisphereLight('#c8b8ff', '#201828', 1.0));
  const key = new THREE.PointLight('#ffd0a8', 3.2, 7, 1.4); key.position.set(0.5, 2.4, 1.2); scene.add(key);
  const purple = new THREE.PointLight(draft ? '#7ab8ef' : '#b07aff', 2.0, 6, 1.5); purple.position.set(-2, 2.5, -1.8); scene.add(purple);
  const deskGlow = glow('#7ad8ff', 1.4, 0.25); deskGlow.material.depthTest = false; deskGlow.position.set(-0.3, 1.0, -1.0); scene.add(deskGlow); // no depth test: the sprite would cut a hard line across the sloped desk

  if (draft) {
    const sheet = (title, rows, paperColor, header) => canvasTex(512, 384, (g, w, h) => {
      g.fillStyle = paperColor; g.fillRect(0, 0, w, h);
      g.fillStyle = header; g.fillRect(0, 0, w, 78);
      g.fillStyle = '#faf1dc'; g.font = 'bold 35px sans-serif'; g.fillText(title, 27, 50, w - 54);
      g.fillStyle = '#33313c'; g.font = '26px monospace';
      rows.forEach((row, i) => g.fillText(row, 27, 138 + i * 64, w - 54));
    });
    const notebook = new THREE.Group(); notebook.position.set(1.94, .831, .35); scene.add(notebook);
    add(box(.54, .028, .4), toon('#713e5f'), 0, -.01, 0, notebook);
    add(box(.61, .8, .52), toon('#473b49'), 1.94, .4, .35);
    add(new THREE.PlaneGeometry(.51, .36), basic({ map: sheet('WINDOW LIGHT', ['LEAVE THE LIGHT ON', 'VERSE TWO', '_____________'], '#eacfae', '#57374f') }),
      0, .007, 0, notebook, { rot: [-Math.PI / 2, 0, -.08] });
    L.clues.lyricbook = notebook;
    const session = add(new THREE.PlaneGeometry(.37, .29), basic({
      map: sheet('TRACK 04', ['09:12 · TAKE 1', '09:18 · REVIEW COPY', 'STUDIO TABLET'], '#dbe5d1', '#394f54'),
    }), .26, 1.11, -.85, scene, { rot: [-.22, 0, .05] });
    add(box(.42, .32, .042), toon('#34434d'), .26, 1.11, -.88, scene, { rot: [-.22, 0, .05] });
    L.clues.session = session;
    const indicator = add(new THREE.SphereGeometry(.054, 12, 8), basic({ color: '#253731' }), .17, 1.47, -1.42);
    let playing = 0;
    const resetFader = L.fx.reset;
    L.fx.reset = () => { resetFader(); playing = 0; indicator.material.color.set('#253731'); };
    L.fx.demo = L.fx['second-take'] = () => { playing = 1.35; };
    L.fx['window-light'] = () => { playing = 5.85; };
    L.anims.push(dt => {
      playing = Math.max(0, playing - dt);
      indicator.material.color.set(playing > 0 ? '#8dffc7' : '#253731');
    });
  }

  L.spots = {
    leo: { pos: [0.85, 0, -0.35], ry: -0.6, base: 'idle', side: -1 },
    me: { pos: [-0.85, 0, 0.35], ry: 0.65, base: 'idle', side: 1 },
    kit: { pos: [1.47, 0, 1.22], ry: -.22, base: 'idle' },
  };
  L.pan = 1.0;
  L.shots = {
    establish: () => ({ pos: [-0.4, 1.8, 3.4], at: [-0.2, 1.1, -1.8], portrait: { pos: [0.0, 1.9, 3.7], at: [0.0, 0.9, -1.6], fov: 70 } }),
    wide: () => ({ pos: [0.0, 1.7, 3.0], at: [0.0, 1.0, -0.6], portrait: { pos: [0.0, 1.8, 3.4], at: [0.0, 0.8, -0.6], fov: 72 } }),
    desk: () => ({ pos: [-1.15, 1.85, 0.38], at: [-1.4, 0.65, -1.0], fov: 55, fixed: true }),
    'search-notebook': () => ({ pos: [2.35, 1.62, 1.71], at: [1.94, .66, .34], fov: 62, fixed: true }),
    'search-session': () => ({ pos: [0.32, 1.63, 1.14], at: [.26, 1.04, -.85], fov: 62, fixed: true }),
    lyricbook: () => ({ pos: [2.14, 1.62, 1], at: [1.94, .65, .33], fov: 53, fixed: true }),
    session: () => ({ pos: [.26, 1.45, .11], at: [.26, .93, -.85], fov: 49, fixed: true }),
    'kit-studio': () => ({ pos: [1.36, 1.7, 3.08], at: [1.47, 1.31, 1.22], fov: 52, fixed: true }),
  };
  if (camden) camdenConsole(ctx, panel);
}
