import { toon, canvasTex, glow, rainLines } from '../stage.js';

function hardware({ THREE, scene, add, box }) {
  const panel = toon('#2d3f4e');
  const steel = toon('#698393');
  const dark = toon('#141e28');
  const trim = toon('#b18141');
  const lit = color => new THREE.MeshBasicMaterial({ color });
  const sign = (label, sub) => new THREE.MeshBasicMaterial({
    map: canvasTex(512, 160, (g, width, height) => {
      g.fillStyle = '#1c3038'; g.fillRect(0, 0, width, height);
      g.strokeStyle = '#739298'; g.lineWidth = 6; g.strokeRect(10, 10, width - 20, height - 20);
      g.fillStyle = '#e5e9d8'; g.textAlign = 'center'; g.font = 'bold 42px monospace';
      g.fillText(label, width / 2, 70, width - 45);
      g.fillStyle = '#edbb76'; g.font = '23px monospace'; g.fillText(sub, width / 2, 121, width - 35);
    }),
  });
  const lamp = (x, y, z, color, intensity) => {
    const light = new THREE.PointLight(color, intensity, 7, 1.7);
    light.position.set(x, y, z); scene.add(light);
    const halo = glow(color, .6, .3); halo.position.copy(light.position); scene.add(halo);
    return { light, halo };
  };
  scene.add(new THREE.HemisphereLight('#a9c5e1', '#443329', 1.65));
  return { panel, steel, dark, trim, lit, sign, lamp };
}

export function buildEntry(ctx) {
  const { THREE, L, scene, add, box, cyl, mood } = ctx;
  const south = mood === 'south';
  const { panel, steel, dark, trim, lit, sign, lamp } = hardware(ctx);
  scene.background = new THREE.Color('#111d2a');
  add(box(5.8, .13, 7), dark, 0, -.07, .35);
  add(box(5.8, .15, 7), panel, 0, 3.03, .35);
  for (const x of [-2.85, 2.85]) {
    add(box(.14, 3, 7), panel, x, 1.5, .35);
    add(box(.19, .13, 7), steel, x, .08, .35);
    for (const z of [-2.65, -1.35, 0, 1.35, 2.7]) add(box(.22, 3.08, .14), steel, x, 1.5, z);
  }
  for (const x of [-2, 2]) add(box(1.7, 3, .24), panel, x, 1.5, -2.72);
  add(box(2.4, .45, .26), steel, 0, 2.78, -2.71);
  add(box(1.13, .33, .05), sign(south ? 'SOUTH ACCESS' : 'NORTH ENTRY', south ? 'BEACON CONTROL' : 'AURORA-7'), 0, 2.73, -2.53);
  if (!south) add(box(8, 4, .1), lit('#112238'), 0, 1, -6.5);
  add(box(south ? 22 : 9, .18, south ? 23 : 5), toon('#9daebe'), 0, -.11, south ? -13.6 : -4.7);
  const towerBeacon = south ? lamp(.68, 3.18, -9.32, '#f2f1e7', 9) : null;
  let flight = null, towerBulb = null, approachTime = 0;
  if (south) {
    scene.fog = new THREE.Fog('#1b2c40', 8, 35);
    L.anims.push(rainLines(scene, { count: 260, x0: -9, x1: 9, y1: 7, z0: -23, z1: -3, speed: 5.2, opacity: .31, color: '#b7d5eb' }));
    for (const [x, y, z, width] of [[-8, .65, -21, 12], [3, .32, -20, 13], [11, .8, -23, 16]]) {
      add(new THREE.SphereGeometry(1, 16, 8), toon('#6c859e'), x, y - .38, z).scale.set(width, 1.15, 2.4);
    }
    const redGate = toon('#70383b');
    for (const x of [-2.8, 2.8]) add(box(.38, 2.2, .4), redGate, x, 1.1, -6.4);
    for (const x of [-1.4, 1.4]) {
      add(box(2.6, .62, .14), redGate, x, .78, -6.45);
      for (const offset of [-.89, -.44, 0, .44, .89]) add(box(.06, 1.4, .11), redGate, x + offset, .78, -6.46);
    }
    for (const x of [.30, 1.06]) add(box(.14, 3.2, .17), steel, x, 1.59, -9.32);
    for (const y of [.5, 1.38, 2.26, 2.98]) add(box(.9, .12, .17), trim, .68, y, -9.32);
    towerBulb = add(box(.29, .15, .16), lit('#eef2df'), .68, 3.07, -9.23);
    add(box(7.7, .055, 4.1), panel, 1.5, .034, -11.9);
    for (const x of [-1.8, 4.8]) add(box(.05, .025, 3.5), trim, x, .072, -11.95);
    flight = glow('#b9deff', 1.0, .56);
    scene.add(flight);
    flight.visible = false;
  }
  for (const z of [-4.7, -3.4, -2, -.55, .9, 2.3]) add(box(5.6, .013, .021), steel, 0, .008, z);
  for (const x of [-2.17, 2.17]) {
    add(box(.55, .34, 1.22), steel, x, .46, -1);
    add(box(.62, .05, 1.35), trim, x, .66, -1);
    add(box(.43, .23, .6), toon('#98564a'), x, .8, -.95);
  }
  const door = new THREE.Group(); door.position.set(-1.09, 0, -2.56); scene.add(door);
  add(box(2.18, 2.46, .14), toon(south ? '#804247' : '#425f70'), 1.09, 1.25, 0, door);
  for (const y of [.48, 1.19, 1.92]) add(box(2.17, .06, .17), steel, 1.09, y, .018, door);
  add(box(.23, .11, .13), trim, 1.84, 1.1, .12, door);
  L.clues.northLatch = add(box(.25, .16, .08), steel, 1.85, 1.17, .17, door);
  const control = new THREE.Group(); control.position.set(1.63, 1.34, -2.46); scene.add(control);
  add(box(.47, .56, .13), dark, 0, 0, 0, control);
  add(box(.29, .12, .02), sign('SOUTH', 'BEACON'), 0, .17, .077, control);
  const face = lit('#ffc273');
  L.clues.beaconSwitch = add(cyl(.081, .081, .044), face, 0, -.045, .12, control, { rot: [Math.PI / 2, 0, 0] });
  const beacon = lamp(1.55, 2.32, -2.31, '#eb8d40', 8);
  beacon.halo.visible = south; beacon.light.visible = south;
  lamp(-1.75, 2.54, -.1, '#a9d8ff', 13);
  lamp(.1, 2.7, -3.75, '#80bfff', 12);
  if (south) {
    L.clues.safetyNotice = add(box(.81, .39, .03), sign('SOUTH PAD CLOSED', 'PLATFORM DAMAGED'), -1.78, 1.66, -2.52);
    L.clues.powerLog = add(box(.81, .39, .03), sign('08:14 · POWER ON', '08:14 · SOUTH BEACON ON'), 1.83, 2.08, -2.52);
  }
  L.spots.scout = { pos: [-1.46, 0, -.62], ry: .24 };
  L.spots.eli = { pos: [1.50, 0, -.62], ry: -.34 };
  let open = false;
  function beaconOn(on) {
    face.color.set(on ? '#ffc273' : '#364752');
    beacon.halo.visible = on; beacon.light.visible = on;
    if (towerBeacon) {
      towerBeacon.halo.visible = towerBeacon.light.visible = on;
      towerBulb.material.color.set(on ? '#eef2df' : '#354854');
    }
  }
  L.fx.reset = () => {
    open = false; door.rotation.y = 0; beaconOn(south);
    if (flight) flight.visible = false;
  };
  if (flight) {
    L.fx.approach = () => { flight.visible = true; approachTime = 0; flight.position.set(-3.8, 5.2, -24); };
  }
  L.fx.press = key => {
    if (key === 'beaconSwitch') beaconOn(false);
    if (key === 'northLatch') open = true;
  };
  L.anims.push(dt => {
    const blend = Math.min(1, dt * 5);
    door.rotation.y += ((open ? 1.62 : 0) - door.rotation.y) * blend;
    if (flight?.visible) {
      approachTime = Math.min(7, approachTime + dt);
      flight.position.set(-3.8 + .46 * approachTime, 5.2 - .19 * approachTime, -24 + .7 * approachTime);
      flight.material.opacity = .44 + Math.sin(approachTime * 2.6) * .11;
    }
    if (mood === 'north' && L.chars.scout) {
      L.chars.scout.o.visible = open && door.rotation.y > .65;
    }
  });
  L.shots = {
    wide: () => ({ pos: [.18, 1.65, 2.9], at: [0, 1.33, -2.56], fov: 63, fixed: true }),
    approach: () => ({ pos: [.18, 1.8, -3.32], at: [.25, 2.05, -11.9], fov: 61, fixed: true }),
    beacon: () => ({ pos: [1.50, 1.62, .11], at: [1.62, 1.04, -2.44], fov: 55, fixed: true }),
    latch: () => ({ pos: [.88, 1.5, .22], at: [.65, .74, -2.50], fov: 59, fixed: true }),
    safetyNotice: () => ({ pos: [-1.75, 1.9, -.1], at: [-1.78, 1.22, -2.52], fov: 54, fixed: true }),
    powerLog: () => ({ pos: [1.79, 2.24, -.1], at: [1.83, 1.75, -2.52], fov: 54, fixed: true }),
  };
}

export function buildStairs(ctx) {
  const { THREE, L, scene, add, box } = ctx;
  const { panel, steel, dark, trim, lit, sign, lamp } = hardware(ctx);
  scene.background = new THREE.Color('#111b22');
  add(box(4.4, .15, 12), dark, 0, -1.26, -4.3);
  add(box(4.4, .15, 12), panel, 0, 3.02, -4.3);
  for (const x of [-2.17, 2.17]) {
    add(box(.12, 4.2, 12), panel, x, .9, -4.3);
    add(box(.2, .07, 6), trim, x, .45, -1.5);
  }
  for (let i = 0; i < 10; i++) {
    const y = -.12 - i * .112, z = .72 - i * .32;
    add(box(2.79, .13, .35), steel, 0, y, z);
    add(box(2.77, .025, .049), trim, 0, y + .068, z + .147);
    for (const x of [-1.34, 1.34]) add(box(.052, .81, .052), trim, x, y + .44, z);
  }
  for (const x of [-1.34, 1.34]) add(box(.063, .063, 3.15), trim, x, .27, -.72, undefined, { rot: [-.337, 0, 0] });
  for (const z of [-3.6, -6.2, -8.8]) {
    for (const x of [-1.95, 1.95]) add(box(.22, 3.3, .2), steel, x, .43, z);
    add(box(4.1, .22, .2), steel, 0, 1.94, z);
    add(box(.69, .047, .105), lit('#a4d5dc'), 0, 1.78, z);
  }
  add(box(4.2, 3.4, .19), steel, 0, .45, -9.93);
  add(box(1.25, .36, .05), sign('LOWER STATION', 'ARCHIVE · DISPATCH'), 0, 1.8, -9.79);
  add(box(1.22, 2.32, .06), dark, 0, -.04, -9.79);
  for (const x of [-1.6, 1.56]) {
    add(box(.53, .84, .93), trim, x, -.72, -7.52);
    for (const z of [-7.79, -7.26]) add(box(.55, .047, .055), steel, x, -.29, z);
    add(box(.25, .085, .021), dark, x, -.53, -7.047);
    add(box(.055, 2.3, .1), steel, Math.sign(x) * .63, -.04, -9.72);
    add(box(.052, .018, 6), trim, Math.sign(x) * 1.02, -1.172, -6.73);
  }
  add(box(1.35, .065, .1), steel, 0, 1.13, -9.72);
  const lamps = [
    lamp(0, 1.9, -.41, '#ffb364', 16),
    lamp(0, 1.42, -4.1, '#84d6df', 15),
    lamp(0, 1.42, -7.8, '#84d6df', 10),
  ];
  let lightingTime = null;
  L.fx.reset = () => {
    lightingTime = null;
    for (const item of lamps.slice(1)) item.light.visible = item.halo.visible = false;
  };
  L.fx.reset();
  L.fx['lower-lamps'] = () => { lightingTime = 0; };
  L.anims.push(dt => {
    if (lightingTime === null) return;
    lightingTime += dt;
    lamps[1].light.visible = lamps[1].halo.visible = lightingTime >= .2;
    lamps[2].light.visible = lamps[2].halo.visible = lightingTime >= .72;
    if (lightingTime >= .72) lightingTime = null;
  });
  L.shots = {
    wide: () => ({ pos: [.05, 1.58, 1.25], at: [0, .34, -5.8], fov: 64, fixed: true }),
    corridor: () => ({ pos: [.02, .44, -2.45], at: [.02, .45, -9.55], fov: 65, fixed: true }),
  };
}
