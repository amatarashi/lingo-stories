import { toon, canvasTex, rainLines, MOBILE } from '../stage.js';

export function buildTerminal({ THREE, L, scene, statics, add, box, cyl, head, play }) {
  L.cinematic = true;
  L.mobileBudget = true;
  scene.background = new THREE.Color('#172935');
  scene.fog = new THREE.Fog('#172935', 13, 35);

  const metal = toon('#344853');
  const trim = toon('#71868d');
  const frame = toon('#202d37');
  const concrete = toon('#556572');
  const amber = new THREE.MeshBasicMaterial({ color: '#ffc987' });
  const lamp = new THREE.MeshBasicMaterial({ color: '#d8eaf2' });
  const cube = (w, h, d, mat, x, y, z, group = statics) => add(box(w, h, d), mat, x, y, z, group);

  const sign = (w, h, text, x, y, z, background = '#172836', color = '#eff4ee') => {
    const tex = canvasTex(w > 2 ? 768 : 384, 160, (c, a, b) => {
      c.fillStyle = background; c.fillRect(0, 0, a, b);
      c.fillStyle = color; c.fillRect(0, b - 8, a, 8);
      c.font = 'bold 53px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(text, a / 2, b / 2, a - 32);
    });
    return add(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), x, y, z, scene);
  };

  const tiles = canvasTex(256, 256, (c, w, h) => {
    c.fillStyle = '#303d49'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#4c5961'; c.fillRect(1, 1, w - 3, h - 3);
    c.fillStyle = '#566370';
    for (let i = 0; i < 7; i++) c.fillRect(18 + i * 33, 22 + (i * 43) % 205, 11, 1);
  }, { repeat: [16, 11] });
  add(new THREE.PlaneGeometry(13, 11), new THREE.MeshStandardMaterial({ map: tiles, roughness: .8 }),
    0, 0, 0, statics, { rot: [-Math.PI / 2, 0, 0] });
  cube(13, .18, 11, frame, 0, 3.64, 0);
  for (const x of [-6.4, 6.4]) cube(.18, 3.6, 11, metal, x, 1.8, 0);
  cube(13, 3.6, .18, metal, 0, 1.8, 5.45);
  cube(19, .13, 6, toon('#26323d'), 0, -.05, -8);
  cube(17, .08, .125, trim, 0, .02, -6.15);
  for (const x of [-5, -2.5, 0, 2.5, 5]) {
    cube(.075, .025, 2.6, toon('#b49361'), x, -.01, -8.7);
    cube(.15, 3.5, .15, frame, x + 1.25, 1.8, -5.35);
  }
  cube(13, .75, .2, metal, 0, 3.22, -5.35);
  cube(13, .22, .18, trim, 0, 1.1, -5.33);
  for (const x of [-4.3, 0, 4.3]) {
    cube(2.4, .11, .38, frame, x, 3.41, -.3);
    cube(2.1, .035, .19, lamp, x, 3.34, -.3);
  }
  sign(4.5, .71, 'DOCK 09   /   DEPARTURES', 0, 2.72, -3.49);
  sign(2.8, .38, '19:10   DELAYED', 0, 2.15, -3.48, '#25292b', '#ffd08a');
  sign(1.7, .36, 'MAIN DOORS', -3.66, 2.68, -5.17);
  sign(1.7, .36, 'SERVICE', 3.65, 2.68, -5.17);
  const glazing = new THREE.MeshBasicMaterial({ color: '#8ec2df', transparent: true, opacity: .13, depthWrite: false });
  for (const x of [-3.65, 3.65]) {
    cube(.05, 2.43, .14, trim, x, 1.32, -5.24);
    cube(2.25, 2.4, .025, glazing, x, 1.3, -5.27, scene);
    for (const dx of [-.14, .14]) cube(.045, .19, .08, amber, x + dx, 1.04, -5.18);
  }
  L.anims.push(rainLines(scene, { count: MOBILE ? 63 : 120, x0: -9, x1: 9, z0: -10, z1: -5.55, y1: 4.8, opacity: .42 }));
  for (const x of [-7.8, -5.4, 5.5, 8]) {
    cube(.1, 3.3, .12, frame, x, 1.65, -9.5);
    cube(.29, .1, .33, amber, x, 3.3, -9.5);
  }

  for (let i = 0; i < 5; i++) {
    const x = .35 + i * .63;
    cube(.59, 1.93, .41, i === 3 ? trim : metal, x, 1.05, -.72);
    cube(.031, .22, .045, frame, x + .21, .91, -.49);
    sign(.27, .16, String(i + 1).padStart(2, '0'), x, 1.64, -.49);
  }
  const archive = new THREE.Group();
  scene.add(archive);
  cube(.51, .28, .34, toon('#917052'), 0, .14, 0, archive);
  const lid = cube(.54, .045, .37, toon('#b29369'), 0, .293, 0, archive);
  cube(.11, .19, .014, toon('#e5d7af'), .08, .145, .179, archive);
  const tape = cube(.25, .026, .15, frame, 0, .286, 0, archive);
  cube(.19, .007, .069, lamp, 0, .301, .007, tape.parent);
  tape.visible = false;
  const tapeLabel = archive.children.at(-1);
  tapeLabel.visible = false;
  archive.position.set(1.65, .56, .42);
  cube(.85, .56, .57, trim, 1.65, .28, .4);
  L.clues.archive = lid;
  L.clues.tape = tape;

  for (const [x, z] of [[-4.1, -.6], [-4.1, 1.45]]) {
    cube(1.7, .1, .57, metal, x, .48, z);
    cube(1.7, .36, .12, trim, x, .69, z - .24);
    for (const dx of [-.67, .67]) cube(.1, .44, .42, frame, x + dx, .22, z);
  }
  cube(1.72, .94, .64, metal, -2.48, .47, -2.2);
  cube(1.86, .08, .77, trim, -2.48, .97, -2.19);
  const deskLamp = new THREE.PointLight('#ffc380', .5, 3.4, 2);
  deskLamp.position.set(-2.45, 1.7, -1.78); scene.add(deskLamp);
  L.clues.helpBell = sign(.4, .32, 'HELP', -2.97, 1.21, -1.79, '#234d57');
  L.clues.vanSign = sign(.6, .33, 'PICKUP', -1.99, 1.21, -1.79, '#333d4b');
  cube(.15, 3, 1.6, frame, 4.82, 1.5, -2.31);
  const gate = cube(1.5, 2.35, .13, metal, 3.88, 1.18, -2.95, scene);
  for (const dx of [-.51, 0, .51]) cube(.041, 2.29, .023, trim, dx, 0, .078, gate);
  L.clues.porterBell = sign(.42, .34, 'CALL', 3.53, 1.38, -2.83, '#234d57');
  L.clues.serviceSign = sign(.6, .32, 'EXIT', 4.22, 1.4, -2.83, '#333d4b');
  cube(1.69, .77, .59, metal, .2, .385, 2.48);
  cube(1.82, .075, .66, trim, .2, .794, 2.47);
  sign(1.36, .37, 'STAFF ONLY', .08, 2.59, 3.82).rotation.y = Math.PI;
  cube(3.6, .10, .4, lamp, .08, 3.23, 3.67);
  cube(1.77, 2.22, .18, trim, .08, 1.14, 3.98);
  cube(1.6, 2.1, .16, toon('#436067'), .08, 1.12, 3.87);
  cube(.17, .08, .10, amber, .67, 1.13, 3.74);
  for (const x of [-2, 2.15]) cube(.12, 3.57, .13, trim, x, 1.8, 4.12);

  const car = new THREE.Group();
  scene.add(car);
  const body = toon('#2e4050');
  cube(1.61, .52, 3.48, body, 0, .55, 0, car);
  cube(1.46, .52, 1.71, toon('#142231'), 0, .97, .04, car);
  cube(1.49, .08, 1.62, body, 0, 1.24, .04, car);
  for (const x of [-.78, .78]) {
    for (const z of [-1.17, 1.15]) add(cyl(.31, .31, .2, 10), frame, x, .31, z, car, { rot: [0, 0, Math.PI / 2] });
    cube(.42, .135, .055, lamp, x * .79, .64, 1.754, car);
  }
  const beams = new THREE.PointLight('#c2dcff', 16, 8.5, 2);
  beams.position.set(0, .65, 1.95); car.add(beams);
  const moves = new Map();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  L.anims.push(dt => {
    for (const [object, move] of moves) {
      move.elapsed += dt;
      const t = Math.min(1, move.elapsed / move.duration);
      object.position.lerpVectors(move.from, move.to, move.smooth ? t * t * (3 - 2 * t) : t);
      if (t === 1) { moves.delete(object); move.resolve(); }
    }
  });
  const slide = (object, x, y, z, duration, smooth = true) => {
    moves.get(object)?.resolve();
    if (still.matches) { object.position.set(x, y, z); return Promise.resolve(); }
    return new Promise(resolve => {
      moves.set(object, { from: object.position.clone(), to: new THREE.Vector3(x, y, z), elapsed: 0, duration, resolve, smooth });
    });
  };
  const walkNeil = async (x, z) => {
    const neil = L.chars.neil;
    if (!neil) return;
    const dx = x - neil.o.position.x;
    const dz = z - neil.o.position.z;
    const yaw = Math.atan2(dx, dz);
    neil.o.rotation.y = yaw;
    const distance = Math.hypot(dx, dz);
    play('neil', 'walk');
    await Promise.all([
      slide(neil.o, x, 0, z, distance / 1.5, false),
      slide(neil.shadow, x, .01, z, distance / 1.5, false),
    ]);
    play('neil', 'idle');
  };
  car.visible = false;
  L.fx.carArrives = place => {
    const x = place === 'service' ? 3.55 : -3.62;
    car.rotation.y = Math.PI / 2;
    car.position.set(x - 5.4, 0, -7.5); car.visible = true;
    return slide(car, x, 0, -7.5, 1.25);
  };
  L.fx.openGate = async () => {
    await slide(gate, 4.98, 1.18, -2.95, .65);
    await walkNeil(3.78, -.55);
    await walkNeil(3.78, -3.58);
  };
  L.fx.deskLight = async () => {
    deskLamp.intensity = 9;
    await walkNeil(-2.39, -.78);
  };
  L.fx.safeWitness = () => {
    const neil = L.chars.neil;
    const reyes = L.chars.reyes;
    for (const [id, ch, x] of [['neil', neil, -.52], ['reyes', reyes, .66]]) {
      if (!ch) continue;
      ch.o.position.set(x, 0, 3.24); ch.o.rotation.y = Math.PI; ch.shadow.position.set(x, .01, 3.24);
      L.spots[id].ry = Math.PI;
      play(id, 'idle');
    }
    archive.position.set(.13, .831, 2.34);
  };
  L.fx.openArchive = () => {
    lid.rotation.x = -.87; lid.position.set(0, .379, -.13);
    tape.visible = true; tapeLabel.visible = true;
  };
  L.fx.reset = () => {
    car.visible = false; gate.position.x = 3.88; deskLamp.intensity = .5;
    for (const move of moves.values()) move.resolve();
    moves.clear();
    archive.position.set(1.65, .56, .42);
    lid.position.set(0, .293, 0); lid.rotation.x = 0; tape.visible = false; tapeLabel.visible = false;
    for (const [id, spot] of Object.entries(initialSpots)) {
      const ch = L.chars[id]; if (!ch) continue;
      ch.o.position.set(...spot.pos); ch.o.rotation.y = spot.ry;
      ch.shadow.position.set(spot.pos[0], .01, spot.pos[2]); L.spots[id].ry = spot.ry;
    }
  };

  scene.add(new THREE.HemisphereLight('#abc3df', '#5a4445', 1.65));
  const overhead = new THREE.DirectionalLight('#cbdcf1', 1.65);
  overhead.position.set(.5, 4, 3.8); scene.add(overhead);
  const warm = new THREE.PointLight('#ffbb7a', 14, 7, 2);
  warm.position.set(2.5, 2.6, 1.5); scene.add(warm);

  const initialSpots = {
    reyes: { pos: [-1.34, 0, 1.3], ry: .12, base: 'fold', side: -1 },
    neil: { pos: [1.73, 0, 1.38], ry: -.24, base: 'idle', side: 1 },
  };
  L.spots = Object.fromEntries(Object.entries(initialSpots).map(([id, spot]) => [id, { ...spot }]));
  L.pan = 2.1;
  const shot = (pos, at, fov = 52) => () => ({ pos, at, fov, fixed: true });
  const face = id => () => {
    const h = head(id);
    const d = L.spots[id].ry === Math.PI ? -1 : 1;
    return { pos: [h.x + .26 * d, h.y + .06, h.z + 2.12 * d], at: [h.x, h.y - .26, h.z], fov: 47, fixed: true };
  };
  L.shots = {
    establish: shot([.8, 2.42, 4.8], [-.24, 1.55, -3.34], 57),
    wide: shot([.4, 2.2, 4.8], [.03, 1.36, -.78], 57),
    lockers: shot([.72, 1.75, 3.27], [1.87, 1.28, .01], 49),
    archive: shot([1.37, 1.45, 1.32], [1.64, .79, .4], 44),
    main: shot([-3.12, 1.92, -.48], [-3.83, 1.38, -5.68], 51),
    service: shot([2.77, 1.99, -.58], [3.77, 1.36, -4.98], 54),
    'gate-panel': shot([3.84, 1.95, -.24], [3.86, 1.26, -2.78], 44),
    'hall-panel': shot([-2.43, 1.84, .82], [-2.49, 1.12, -1.77], 44),
    'side-route': shot([3.83, 2.18, 2.24], [3.45, 1.32, -2.62], 57),
    'hall-route': shot([-.73, 2.19, 3.39], [-1.12, 1.27, -1.82], 60),
    safe: shot([.08, 1.99, -.65], [.05, 1.47, 3.12], 59),
    tape: shot([.18, 1.48, 1.58], [.12, 1.02, 2.38], 44),
    neil: face('neil'),
    reyes: face('reyes'),
  };
}
