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

  const lockerStand = toon('#263945');
  cube(3.2, .14, .55, lockerStand, 1.61, .10, -.72);
  cube(3.2, .065, .54, trim, 1.61, 2.03, -.72);
  for (let i = 0; i < 5; i++) {
    const x = .35 + i * .63;
    cube(.616, 1.86, .51, lockerStand, x, 1.08, -.73);
    cube(.553, 1.75, .064, surfaces.enamel, x, 1.08, -.443);
    for (const y of [1.71, 1.765, 1.82]) cube(.177, .016, .012, frame, x, y, -.405);
    for (const y of [.48, 1.59]) cube(.063, .105, .055, trim, x - .269, y, -.408);
    cube(.09, .187, .033, frame, x + .179, .99, -.397);
    cube(.059, .112, .039, trim, x + .179, .972, -.369);
    cube(.024, .023, .017, frame, x + .177, 1.044, -.374);
    cube(.015, .048, .052, i === 3 ? amber : metal, x + .246, 1.01, -.414);
    cube(.166, .095, .019, trim, x - .035, 1.49, -.402);
    sign(.149, .078, String(i + 1).padStart(2, '0'), x - .035, 1.49, -.39, '#293e47');
  }
  const archive = new THREE.Group();
  scene.add(archive);
  const casing = toon('#56665b'), foam = toon('#262d2a');
  cube(.50, .031, .356, casing, 0, .022, 0, archive);
  for (const x of [-.24, .24]) cube(.032, .205, .35, casing, x, .13, 0, archive);
  for (const z of [-.169, .169]) cube(.501, .203, .033, casing, 0, .13, z, archive);
  cube(.466, .071, .295, foam, 0, .069, 0, archive);
  for (const x of [-.223, .223]) for (const z of [-.158, .158]) {
    cube(.066, .062, .067, frame, x, .037, z, archive);
  }
  for (const x of [-.107, .107]) cube(.041, .052, .043, frame, x, .116, .190, archive);
  cube(.235, .043, .048, frame, 0, .116, .218, archive);
  const latch = cube(.078, .058, .026, trim, 0, .209, .185, archive);
  cube(.048, .025, .017, frame, 0, .206, .202, archive);
  const lid = new THREE.Group(); lid.position.set(0, .235, -.164); archive.add(lid);
  cube(.516, .041, .367, casing, 0, .011, .165, lid);
  cube(.459, .014, .297, foam, 0, -.009, .171, lid);
  for (const x of [-.17, .17]) cube(.058, .037, .059, trim, x, .001, -.003, lid);
  cube(.051, .012, .128, toon('#c69f54'), .154, .036, .258, lid);
  const tag = sign(.16, .08, '061', 0, 0, 0, '#dbd0aa', '#293331');
  lid.add(tag); tag.position.set(-.126, .035, .221); tag.rotation.x = -Math.PI / 2;
  const tape = new THREE.Group(); tape.position.set(0, .113, .006); archive.add(tape);
  cube(.149, .021, .091, frame, 0, 0, 0, tape);
  cube(.117, .007, .042, toon('#d3bc8c'), 0, .012, .008, tape);
  for (const x of [-.029, .029]) add(cyl(.012, .012, .008, 10), metal, x, .017, -.005, tape);
  archive.position.set(1.65, .56, .42);
  cube(.85, .56, .57, trim, 1.65, .28, .4);
  L.clues.archive = lid;
  L.clues.archiveLatch = latch;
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
  const gateLeaves = [-1, 1].map(side => {
    const leaf = new THREE.Group();
    leaf.position.set(3.88 + side * .386, 0, -3.015); scene.add(leaf);
    cube(.775, 2.28, .105, frame, 0, 1.17, 0, leaf);
    cube(.68, 2.14, .055, surfaces.enamel, 0, 1.17, .068, leaf);
    cube(.428, .51, .031, metal, 0, 1.64, .102, leaf);
    cube(.381, .466, .026, new THREE.MeshBasicMaterial({ color: '#426974' }), 0, 1.64, .123, leaf);
    cube(.047, .47, .019, trim, .09, 1.64, .141, leaf);
    cube(.57, .091, .105, trim, 0, 1.02, .112, leaf);
    cube(.70, .225, .071, metal, 0, .224, .104, leaf);
    return leaf;
  });
  for (const x of [3.04, 4.72]) cube(.115, 2.56, .35, trim, x, 1.28, -3.04);
  for (const x of [2.77, 5]) cube(.49, 2.49, .15, metal, x, 1.25, -2.91);
  cube(2.94, .216, .37, frame, 3.88, 2.445, -2.995);
  cube(1.73, .024, .29, trim, 3.88, .019, -2.975);
  sign(.82, .18, 'STAFF EXIT', 3.88, 2.6, -2.804, '#26452f');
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
  const release = new THREE.Group();
  release.position.set(4.69, 1.39, -2.77); scene.add(release);
  cube(.245, .365, .094, frame, 0, 0, 0, release);
  cube(.199, .309, .042, trim, 0, 0, .053, release);
  const releaseLabel = sign(.172, .066, 'EXIT', 0, 0, 0, '#263d3d');
  release.add(releaseLabel); releaseLabel.position.set(0, .071, .08);
  const unlocked = new THREE.MeshBasicMaterial({ color: '#9b6c37' });
  add(cyl(.057, .057, .031, 16), unlocked, 0, -.046, .078, release, { rot: [Math.PI / 2, 0, 0] });
  L.clues.exitRelease = release;
  for (const x of [-.45, .85]) cube(.083, .77, .51, frame, x, .385, 2.48);
  cube(1.82, .075, .66, surfaces.wood, .2, .794, 2.47);
  sign(1.36, .37, 'STAFF ONLY', .08, 2.59, 3.82).rotation.y = Math.PI;
  cube(3.6, .10, .4, lamp, .08, 3.23, 3.67);
  for (const x of [-.752, .912]) cube(.13, 2.24, .26, trim, x, 1.14, 3.93);
  cube(1.79, .124, .26, trim, .08, 2.27, 3.93);
  cube(1.68, .055, .39, metal, .08, .034, 3.93);
  cube(1.55, 2.12, .17, surfaces.enamel, .08, 1.13, 3.91);
  cube(.55, .44, .042, frame, -.005, 1.67, 3.81);
  cube(.464, .358, .032, metal, -.005, 1.67, 3.779);
  cube(.018, .357, .035, trim, .091, 1.67, 3.755);
  for (const y of [.37, 1.89]) cube(.123, .16, .055, metal, -.663, y, 3.797);
  cube(.107, .204, .052, frame, .644, 1.038, 3.80);
  cube(.19, .053, .089, amber, .573, 1.09, 3.748);
  add(cyl(.025, .025, .023, 12), trim, .644, .984, 3.765, statics, { rot: [Math.PI / 2, 0, 0] });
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
  let motionVersion = 0;
  let carrying = false;
  let presentingCase = false;
  const vertical = new THREE.Vector3(0, 1, 0);
  const handle = new THREE.Vector3(0, .116, .218);
  const tableCase = new THREE.Vector3(-.25, .825, 2.45);
  const carryPoint = new THREE.Vector3(-.31, .91, .36);
  const updateCarry = () => {
    const root = L.chars.neil?.o;
    if (!root) return;
    archive.rotation.y = root.rotation.y + Math.PI;
    root.localToWorld(archive.position.copy(carryPoint));
    poseCaseHand();
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  L.anims.push(() => {
    const now = performance.now();
    for (const [object, move] of moves) {
      const t = Math.min(1, (now - move.start) / move.duration);
      move.paint(move.smooth ? t * t * (3 - 2 * t) : t);
      if (t === 1) { moves.delete(object); move.resolve(); }
    }
    if (carrying) updateCarry();
    if (presentingCase) poseCaseHand();
  });
  const animate = (object, paint, duration, smooth = true) => {
    moves.get(object)?.resolve();
    if (L.restoring || still.matches || duration <= 0) { moves.delete(object); paint(1); return Promise.resolve(); }
    return new Promise(resolve => {
      moves.set(object, { paint, start: performance.now(), duration: duration * 1000, resolve, smooth });
    });
  };
  const slide = (object, x, y, z, duration, smooth) => {
    const from = object.position.clone(), to = new THREE.Vector3(x, y, z);
    return animate(object, t => object.position.lerpVectors(from, to, t), duration, smooth);
  };
  const walkNeil = async (x, z) => {
    const neil = L.chars.neil;
    if (!neil) return;
    const version = motionVersion;
    carrying = true;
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
    if (motionVersion === version) play('neil', 'carry');
  };
  // Keep the wrist above the handle while the case is lifted over the table edge.
  const boneAim = (bone, from, to) => {
    const turn = new THREE.Quaternion().setFromUnitVectors(from.normalize(), to.normalize());
    const world = bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(turn);
    bone.quaternion.copy(bone.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
  };
  const reachHandle = (upper, lower, hand, weight = 1) => {
    const shoulder = upper.getWorldPosition(new THREE.Vector3());
    const elbow = lower.getWorldPosition(new THREE.Vector3());
    const wrist = hand.getWorldPosition(new THREE.Vector3());
    const upperLength = shoulder.distanceTo(elbow);
    const lowerLength = elbow.distanceTo(wrist);
    const target = handle.clone().applyAxisAngle(vertical, archive.rotation.y).add(archive.position);
    target.y += .035;
    target.lerp(wrist, 1 - weight);
    const axis = target.sub(shoulder);
    const distance = THREE.MathUtils.clamp(axis.length(), Math.abs(upperLength - lowerLength) + .002, upperLength + lowerLength - .002);
    axis.normalize();
    const along = (upperLength ** 2 - lowerLength ** 2 + distance ** 2) / (2 * distance);
    const direction = new THREE.Vector3(.25, -1, .14);
    direction.addScaledVector(axis, -direction.dot(axis)).normalize();
    const goal = axis.clone().multiplyScalar(along).addScaledVector(direction, Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2)));
    boneAim(upper, elbow.sub(shoulder), goal.clone());
    const newElbow = lower.getWorldPosition(new THREE.Vector3());
    boneAim(lower, hand.getWorldPosition(wrist).sub(newElbow), axis.multiplyScalar(distance).sub(goal));
  };
  const poseCaseHand = (weight = 1) => {
    const root = L.chars.neil?.o;
    const upper = root?.getObjectByName('UpperArm.R');
    const lower = root?.getObjectByName('LowerArm.R');
    const hand = root?.getObjectByName('Hand.R');
    if (upper && lower && hand) reachHandle(upper, lower, hand, weight);
  };
  car.visible = false;
  L.fx.carArrives = place => {
    const x = place === 'service' ? 3.55 : -3.62;
    car.rotation.y = Math.PI / 2;
    car.position.set(x - 5.4, 0, -7.5); car.visible = true;
    return slide(car, x, 0, -7.5, .86);
  };
  L.fx.openGate = async () => {
    const version = motionVersion;
    await Promise.all(gateLeaves.map((leaf, i) => slide(leaf, 3.88 + (i ? 1 : -1) * 1.12, 0, -3.015, .62)));
    if (motionVersion === version) await walkNeil(3.82, -.51);
    if (motionVersion === version) await walkNeil(3.82, -4.13);
  };
  L.fx.deskLight = async () => {
    deskLamp.intensity = 9;
    deskIndicator.color.set('#ccba80');
    const reyes = L.chars.reyes;
    if (reyes) {
      reyes.o.position.set(-4.83, 0, .34);
      reyes.shadow.position.set(-4.83, .01, .34);
    }
    await walkNeil(-2.04, -.69);
  };
  L.fx.press = id => {
    if (id === 'porterBell') unlocked.color.set('#66cf91');
    if (id === 'exitRelease') unlocked.color.set('#a2ecc0');
  };
  L.fx.safeWitness = () => {
    const neil = L.chars.neil;
    const reyes = L.chars.reyes;
    for (const [id, ch, x] of [['neil', neil, -.52], ['reyes', reyes, .66]]) {
      if (!ch) continue;
      const z = id === 'neil' ? 2.95 : 3.24;
      ch.o.position.set(x, 0, z); ch.o.rotation.y = Math.PI; ch.shadow.position.set(x, .01, z);
      L.spots[id].ry = Math.PI;
      play(id, id === 'neil' ? 'carry' : 'idle');
    }
    carrying = false;
    presentingCase = true;
    archive.position.set(-.23, 1.015, 2.64);
    archive.rotation.y = 0;
  };
  L.fx.setCaseDown = async () => {
    const version = motionVersion;
    const from = archive.position.clone();
    carrying = false;
    presentingCase = false;
    await animate(archive, t => {
      archive.position.lerpVectors(from, tableCase, t);
      poseCaseHand();
    }, .64);
    if (motionVersion === version) {
      await animate(archive, t => poseCaseHand(1 - t), .24);
    }
    if (motionVersion === version) play('neil', 'idle');
  };
  L.fx.openArchive = () => animate(lid, t => { lid.rotation.x = -1.57 * t; }, .52);
  L.fx.reset = state => {
    motionVersion++;
    carrying = state?.witnessHasCase === true;
    presentingCase = false;
    car.visible = false; deskLamp.intensity = .5;
    for (const [i, leaf] of gateLeaves.entries()) leaf.position.x = 3.88 + (i ? 1 : -1) * .386;
    unlocked.color.set('#9b6c37');
    deskIndicator.color.set('#5e756b');
    for (const move of moves.values()) move.resolve();
    moves.clear();
    scene.add(archive);
    archive.position.set(1.65, .56, .42); archive.rotation.y = 0;
    lid.rotation.x = 0;
    for (const [id, spot] of Object.entries(initialSpots)) {
      const ch = L.chars[id]; if (!ch) continue;
      ch.o.position.set(...spot.pos); ch.o.rotation.y = spot.ry;
      ch.shadow.position.set(spot.pos[0], .01, spot.pos[2]); L.spots[id].ry = spot.ry;
      play(id, id === 'neil' && carrying ? 'carry' : spot.base);
    }
    if (carrying) updateCarry();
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
  L.followShots = new Set(['hall-follow']);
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
    'ferry-bow': shot([.52, 2.53, -3.92], [-.52, 1.78, -21.46], 74),
    wide: shot([.08, 2.24, 3.03], [.17, 1.37, -1.05], 60),
    lockers: shot([.72, 1.75, 3.27], [1.87, 1.28, .01], 49),
    archive: shot([1.04, 1.37, 1.48], [1.64, .78, .43], 43),
    main: shot([-3.12, 1.92, -.48], [-3.83, 1.38, -5.68], 51),
    service: shot([2.77, 1.99, -.58], [3.77, 1.36, -4.98], 54),
    'gate-panel': shot([3.9, 1.98, 1.11], [3.86, 1.29, -2.83], 54),
    'hall-panel': shot([-2.43, 1.84, .82], [-2.49, 1.12, -1.77], 44),
    'side-route': shot([4.76, 2.06, 2.4], [3.59, 1.43, -2.53], 60),
    'hall-route': shot([-.73, 2.19, 3.39], [-1.12, 1.27, -1.82], 60),
    'hall-follow': () => {
      const p = L.chars.neil?.o.position;
      const x = p?.x ?? 1.73, z = p?.z ?? 1.38;
      return { pos: [x - 1.27, 2.52, z - 1.7], at: [x - .10, 1.17, z - .12], fov: 60, fixed: true };
    },
    'staff-door': shot([1.52, 1.91, 2.47], [.08, 1.37, 3.82], 46),
    safe: shot([.07, 2.15, .55], [.04, 1.49, 3.12], 61),
    'archive-table': shot(
      [tableCase.x + 1.25, tableCase.y + 1.06, tableCase.z + .65],
      [tableCase.x, tableCase.y + .085, tableCase.z],
      50,
    ),
    tape: shot([.52, 1.79, 3.02], [-.25, 1.00, 2.44], 41),
    neil: face('neil'),
    reyes: face('reyes'),
  };
}
