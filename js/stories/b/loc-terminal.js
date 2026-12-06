import { toon, canvasTex, rainLines, MOBILE } from '../stage.js';
import { buildFerry, terminalMaterials } from './harbor-materials.js';

export function buildTerminal({ THREE, L, scene, statics, add, box, cyl, head, play }) {
  L.cinematic = true;
  L.fastCamera = true;
  L.mobileBudget = true;
  scene.background = new THREE.Color('#152a3a');
  scene.fog = new THREE.Fog('#203747', 17, 44);
  const surfaces = terminalMaterials(THREE);

  const metal = toon('#344853');
  const trim = toon('#71868d');
  const frame = toon('#202d37');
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

  add(new THREE.PlaneGeometry(13, 11), surfaces.tile,
    0, 0, 0, statics, { rot: [-Math.PI / 2, 0, 0] });
  cube(13, .18, 11, frame, 0, 3.64, 0);
  for (const x of [-6.4, 6.4]) {
    cube(.18, 3.6, 11, surfaces.brick, x, 1.8, 0);
    cube(.19, .94, 11, metal, x * .997, .47, 0);
  }
  cube(13, 3.6, .18, surfaces.brick, 0, 1.8, 5.45);
  add(new THREE.PlaneGeometry(24, 6.6), surfaces.asphalt, 0, .009, -8.67, statics, { rot: [-Math.PI / 2, 0, 0] });
  cube(23, .36, .34, surfaces.enamel, 0, -.10, -11.88);
  add(new THREE.PlaneGeometry(52, 23), surfaces.water, 0, -.34, -23.15, statics, { rot: [-Math.PI / 2, 0, 0] });
  if (!MOBILE) L.anims.push(dt => { surfaces.water.map.offset.x += dt * .012; });
  const skyline = toon('#304c58');
  for (const [x, h, w] of [[-14,4.2,4.3],[-9.3,2.4,4.8],[-4.8,3.3,3.8],[.9,2.72,7.1],[7.3,4.45,3.2],[11.3,3.15,4.2]]) {
    cube(w, h, 1.2, skyline, x, h / 2 - .35, -30.4);
    for (let i = 0; i < Math.floor(w); i++) cube(.21, .29, .026, amber, x - w / 2 + .61 + i, h - 1.24, -29.79);
  }
  buildFerry({ THREE, add, box, cyl, statics }, toon);
  const railing = toon('#70848c');
  for (const x of [-9, -6.5, -4, 3.3, 5.8, 8.3, 10.8]) {
    cube(.064, .86, .064, railing, x, .43, -11.6);
  }
  for (const y of [.39, .87]) {
    cube(5.15, .043, .048, railing, -6.5, y, -11.6);
    cube(7.6, .043, .048, railing, 7.05, y, -11.6);
  }
  cube(17, .08, .125, trim, 0, .02, -6.15);
  for (const x of [-5, -2.5, 0, 2.5, 5]) {
    cube(.075, .025, 2.6, toon('#b49361'), x, -.01, -8.7);
    cube(.15, 3.5, .15, frame, x + 1.25, 1.8, -5.35);
  }
  cube(13, .75, .2, metal, 0, 3.22, -5.35);
  for (const x of [-5.43, -1.78, 0, 1.78, 5.43]) cube(x === 0 ? 1.48 : 1.06, .16, .15, trim, x, 1.11, -5.29);
  for (const x of [-4.3, 0, 4.3]) {
    cube(2.4, .11, .38, frame, x, 3.41, -.3);
    cube(2.1, .035, .19, lamp, x, 3.34, -.3);
  }
  sign(4.5, .71, 'DOCK 09   /   DEPARTURES', 0, 2.72, -3.49);
  sign(2.8, .38, '19:10   DELAYED', 0, 2.15, -3.48, '#25292b', '#ffd08a');
  sign(1.7, .36, 'MAIN DOORS', -3.66, 2.68, -5.17);
  sign(1.7, .36, 'SERVICE', 3.65, 2.68, -5.17);
  const glazing = new THREE.MeshBasicMaterial({ color: '#8ec2df', transparent: true, opacity: .09, depthWrite: false });
  for (const x of [-3.65, 3.65]) {
    for (const dx of [-1.12, -.046, .046, 1.12]) cube(.055, 2.22, .17, trim, x + dx, 1.35, -5.24);
    for (const dx of [-.58, .58]) {
      cube(1.05, 2.16, .025, glazing, x + dx, 1.36, -5.27, scene);
      cube(1.05, .27, .075, surfaces.enamel, x + dx, .25, -5.24);
    }
    cube(2.33, .13, .19, frame, x, 2.46, -5.22);
    cube(2.21, .085, .072, trim, x, 1.12, -5.2);
    for (const dx of [-.14, .14]) cube(.051, .19, .09, trim, x + dx, 1.11, -5.15);
  }
  L.anims.push(rainLines(scene, { count: MOBILE ? 63 : 120, x0: -9, x1: 9, z0: -10, z1: -5.55, y1: 4.8, opacity: .42 }));
  for (const x of [-7.8, -5.4, 5.5, 8]) {
    cube(.1, 3.3, .12, frame, x, 1.65, -9.5);
    cube(.29, .1, .33, amber, x, 3.3, -9.5);
  }

  for (let i = 0; i < 5; i++) {
    const x = .35 + i * .63;
    cube(.59, 1.93, .41, frame, x, 1.05, -.72);
    cube(.553, 1.81, .058, surfaces.enamel, x, 1.05, -.49);
    cube(.031, .22, .045, i === 3 ? amber : trim, x + .21, .91, -.446);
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
    cube(1.78, .074, .57, surfaces.wood, x, .48, z);
    for (const y of [.62, .8]) cube(1.78, .14, .09, surfaces.wood, x, y, z - .24);
    for (const dx of [-.68, .68]) cube(.055, .39, .06, frame, x + dx, .65, z - .23);
    for (const dx of [-.67, .67]) cube(.1, .44, .42, frame, x + dx, .22, z);
  }
  cube(1.72, .94, .64, surfaces.enamel, -2.48, .47, -2.2);
  cube(1.89, .106, .79, surfaces.wood, -2.48, .97, -2.19);
  const deskLamp = new THREE.PointLight('#ffc380', .5, 3.4, 2);
  deskLamp.position.set(-2.45, 1.7, -1.78); if (!MOBILE) scene.add(deskLamp);
  const deskIndicator = new THREE.MeshBasicMaterial({ color: '#5e756b' });
  cube(.97, .035, .044, deskIndicator, -2.48, 1.029, -1.78);
  L.clues.helpBell = sign(.4, .32, 'HELP', -2.97, 1.21, -1.79, '#234d57');
  L.clues.vanSign = sign(.6, .33, 'PICKUP', -1.99, 1.21, -1.79, '#333d4b');
  cube(.15, 3, 1.6, frame, 4.82, 1.5, -2.31);
  const gate = cube(1.5, 2.32, .13, surfaces.enamel, 3.88, 1.18, -2.95, scene);
  for (const dx of [-.57, 0, .57]) cube(.037, 2.22, .024, trim, dx, 0, .079, gate);
  cube(1.63, .075, .19, frame, 3.96, 2.39, -2.93);
  cube(.132, .055, .15, amber, .58, .07, .11, gate);
  const intercom = new THREE.Group();
  intercom.position.set(2.99, 1.35, -2.84);
  scene.add(intercom);
  cube(.35, .46, .10, frame, 0, 0, 0, intercom);
  cube(.3, .41, .042, trim, 0, 0, .057, intercom);
  for (const y of [.116, .14, .164]) cube(.147, .01, .012, frame, 0, y, .085, intercom);
  add(cyl(.062, .065, .021, 16), amber, .0, -.125, .087, intercom, { rot: [Math.PI / 2, 0, 0] });
  const label = sign(.227, .086, 'CALL', 0, 0, 0, '#28424a');
  intercom.add(label); label.position.set(0, -.005, .092);
  L.clues.porterBell = intercom;
  L.clues.serviceSign = sign(.44, .21, 'EXIT', 4.16, 1.46, -2.83, '#29454a');
  for (const x of [-.45, .85]) cube(.083, .77, .51, frame, x, .385, 2.48);
  cube(1.82, .075, .66, surfaces.wood, .2, .794, 2.47);
  sign(1.36, .37, 'STAFF ONLY', .08, 2.59, 3.82).rotation.y = Math.PI;
  cube(3.6, .10, .4, lamp, .08, 3.23, 3.67);
  cube(1.77, 2.22, .18, trim, .08, 1.14, 3.98);
  cube(1.6, 2.1, .16, surfaces.enamel, .08, 1.12, 3.87);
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
  const beams = new THREE.PointLight('#c2dcff', 12, 6.5, 2);
  beams.position.set(0, .65, 1.95);
  if (!MOBILE) car.add(beams);
  const moves = new Map();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  L.anims.push(() => {
    const now = performance.now();
    for (const [object, move] of moves) {
      const t = Math.min(1, (now - move.start) / move.duration);
      object.position.lerpVectors(move.from, move.to, move.smooth ? t * t * (3 - 2 * t) : t);
      if (t === 1) { moves.delete(object); move.resolve(); }
    }
  });
  const slide = (object, x, y, z, duration, smooth = true) => {
    moves.get(object)?.resolve();
    if (still.matches) { object.position.set(x, y, z); return Promise.resolve(); }
    return new Promise(resolve => {
      moves.set(object, { from: object.position.clone(), to: new THREE.Vector3(x, y, z), start: performance.now(), duration: duration * 1000, resolve, smooth });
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
      slide(neil.o, x, 0, z, distance / 2.1, false),
      slide(neil.shadow, x, .01, z, distance / 2.1, false),
    ]);
    play('neil', 'idle');
  };
  car.visible = false;
  L.fx.carArrives = place => {
    const x = place === 'service' ? 3.55 : -3.62;
    car.rotation.y = Math.PI / 2;
    car.position.set(x - 5.4, 0, -7.5); car.visible = true;
    return slide(car, x, 0, -7.5, .86);
  };
  L.fx.openGate = async () => {
    await slide(gate, 4.98, 1.18, -2.95, .4);
    await walkNeil(3.78, -.55);
    await walkNeil(3.78, -3.58);
  };
  L.fx.deskLight = async () => {
    deskLamp.intensity = 9;
    deskIndicator.color.set('#ccba80');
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
    deskIndicator.color.set('#5e756b');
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

  scene.add(new THREE.HemisphereLight('#abc3df', '#75665a', 1.65));
  const overhead = new THREE.DirectionalLight('#cbdcf1', 1.65);
  overhead.position.set(.5, 4, 3.8); scene.add(overhead);
  const warm = new THREE.PointLight('#ffbb7a', 14, 7, 2);
  warm.position.set(2.5, 2.6, 1.5); if (!MOBILE) scene.add(warm);

  const bounds = (x, y, z, w, h, d) => new THREE.Box3().setFromCenterAndSize(
    new THREE.Vector3(x, y, z), new THREE.Vector3(w, h, d));
  L.cameraBounds = [
    bounds(-2.48, .49, -2.2, 1.89, 1.02, .79),
    bounds(.2, .42, 2.47, 1.82, .86, .66),
    bounds(1.58, 1, -.7, 3.12, 2, .53),
    bounds(4.26, 1.18, -2.95, 2.42, 2.35, .23),
    bounds(.08, 1.14, 3.93, 1.79, 2.28, .23),
  ];

  const initialSpots = {
    reyes: { pos: [-1.34, 0, 1.3], ry: .12, base: MOBILE ? 'idle' : 'fold', side: -1 },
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
    ferry: shot([-.65, 2.42, -4.28], [-1.17, 1.77, -22.05], 68),
    'ferry-bow': shot([.52, 2.53, -3.92], [-.16, 1.78, -21.46], 71),
    wide: shot([.08, 2.24, 3.03], [.17, 1.37, -1.05], 60),
    lockers: shot([.72, 1.75, 3.27], [1.87, 1.28, .01], 49),
    archive: shot([1.37, 1.45, 1.32], [1.64, .79, .4], 44),
    main: shot([-3.12, 1.92, -.48], [-3.83, 1.38, -5.68], 51),
    service: shot([2.77, 1.99, -.58], [3.77, 1.36, -4.98], 54),
    'gate-panel': shot([3.82, 1.94, .64], [3.57, 1.23, -2.83], 49),
    'hall-panel': shot([-2.43, 1.84, .82], [-2.49, 1.12, -1.77], 44),
    'side-route': shot([4.76, 2.06, 2.4], [3.59, 1.43, -2.53], 60),
    'hall-route': shot([-.73, 2.19, 3.39], [-1.12, 1.27, -1.82], 60),
    safe: shot([.07, 2.15, .55], [.04, 1.49, 3.12], 61),
    tape: shot([.18, 1.48, 1.58], [.12, 1.02, 2.38], 44),
    neil: face('neil'),
    reyes: face('reyes'),
  };
}
