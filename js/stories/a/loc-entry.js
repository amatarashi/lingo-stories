import { toon, canvasTex, glow, rainLines } from '../stage.js';

function hardware({ THREE, L, scene, add, box }) {
  L.mobileBudget = true;
  L.cutShots = true;
  L.pan = 0;
  const panel = toon('#273b47'), steel = toon('#69838a'), dark = toon('#182732');
  const trim = toon('#ad8154'), seal = toon('#131e24'), rust = toon('#7a3d37');
  const lit = color => new THREE.MeshBasicMaterial({ color });
  const sign = (label, sub, style = 'blue') => new THREE.MeshBasicMaterial({
    map: canvasTex(512, 192, (g, width, height) => {
      const warning = style === 'warning';
      g.fillStyle = warning ? '#d9af66' : '#203746'; g.fillRect(0, 0, width, height);
      g.fillStyle = warning ? '#272923' : '#d6e8e4'; g.fillRect(20, 20, 7, height - 40);
      g.textBaseline = 'middle'; g.font = 'bold 46px sans-serif'; g.fillText(label, 43, 69, width - 65);
      g.fillStyle = warning ? '#493a26' : '#a9bec4';
      g.font = '26px sans-serif'; g.fillText(sub, 43, 133, width - 65);
    }),
  });
  const fixture = (x, y, z, color, intensity) => {
    add(box(.86, .11, .33), seal, x, y + .07, z);
    const lens = add(box(.70, .041, .23), lit(color), x, y, z);
    const light = new THREE.PointLight(color, intensity, 7, 1.8);
    light.position.set(x, y - .11, z); scene.add(light);
    const set = on => { light.intensity = on ? intensity : 0; lens.material.color.set(on ? color : '#465056'); };
    return set;
  };
  scene.add(new THREE.HemisphereLight('#a9c5d3', '#3f2a21', 1.6));
  return { panel, steel, dark, trim, seal, rust, lit, sign, fixture };
}

const firstTeam = ['scout', 'medic', 'tech'];
const lateTeam = ['ranger', 'surveyor', 'engineer'];
const shot = (pos, at, fov = 58) => () => ({ pos, at, fov, fixed: true });

export function buildEntry(ctx) {
  const { THREE, L, scene, add, box, cyl, mood } = ctx;
  const south = mood === 'south';
  const { panel, steel, dark, trim, seal, rust, lit, sign, fixture } = hardware(ctx);
  scene.background = new THREE.Color('#132735');
  const wallZ = -2.52;
  add(box(6.6, .16, 8), dark, 0, -.09, 1.05);
  add(box(6.6, .15, 8), panel, 0, 3.09, 1.05);
  add(box(6.6, 3, .15), panel, 0, 1.5, 5);
  for (const x of [-3.22, 3.22]) {
    add(box(.14, 3, 8), panel, x, 1.5, 1.05);
    add(box(.17, .55, 8), dark, x, .29, 1.05);
    add(box(.22, .06, 8), trim, x, .59, 1.05);
    for (const z of [-2.45, -.8, .88, 2.56, 4.2]) {
      add(box(.21, 3, .12), steel, x, 1.5, z);
      add(box(.12, .12, 1.12), dark, Math.sign(x) * 3.13, 2.55, z + .59);
    }
    for (const z of [-.7, 2.42]) {
      add(box(.58, .13, 1.3), steel, Math.sign(x) * 2.76, .50, z);
      for (const leg of [-.41, .41]) add(box(.14, .47, .12), dark, Math.sign(x) * 2.76, .225, z + leg);
    }
  }
  for (const z of [-2.25, -1.32, -.38, .56, 1.5, 2.44, 3.38, 4.32]) {
    add(box(6.26, .009, .021), steel, 0, .002, z);
    for (const x of [-1.32, 1.32]) add(box(.028, .009, .31), trim, x, .006, z + .22);
  }
  for (const x of [-1.3, 1.3]) add(box(.12, .04, 4), steel, x, 2.96, -.4);
  fixture(-.86, 2.89, -.84, '#ffd4a2', 17);
  fixture(.78, 2.89, 2.13, '#adcddd', 16);
  add(box(9, .18, 5), steel, 0, -.10, -5.17);
  add(box(9, 3.7, .14), panel, 0, 1.6, -7.52);
  if (!south) {
    L.anims.push(rainLines(scene, { count: ctx.MOBILE ? 45 : 85, x0: -2.7, x1: 2.7, y1: 3, z0: -7.45, z1: -2.89, speed: 3.5, opacity: .20 }));
    add(box(2.28, .10, 4.65), seal, 0, -.048, -5.08);
    for (const x of [-1.04, 1.04]) add(box(.055, .028, 4.02), steel, x, .015, -5.1);
  }
  // The door fits into the opening; its moving slab parks behind the right jamb.
  for (const x of [-2.18, 2.18]) add(box(2.26, 3.05, .26), panel, x, 1.51, wallZ);
  for (const x of [-1.08, 1.08]) {
    add(box(.17, 2.57, .33), seal, x, 1.28, wallZ + .06);
    add(box(.07, 2.43, .036), steel, x, 1.32, wallZ + .243);
  }
  add(box(2.36, .51, .38), seal, 0, 2.80, wallZ + .035);
  add(box(2.38, .07, .36), trim, 0, .055, wallZ + .04);
  for (let x = -.96; x <= .99; x += .24) add(box(.105, .011, .28), dark, x, .094, wallZ + .045);
  add(box(1.11, .355, .035), sign(south ? 'S2 · SOUTH' : 'N1 · NORTH', south ? 'SERVICE LOCK' : 'FIELD AIRLOCK'), 0, 2.79, wallZ + .244);
  const slab = new THREE.Group(); slab.name = 'airlock-door'; slab.position.z = wallZ - .15; scene.add(slab);
  add(box(2.13, 2.45, .13), lit(south ? '#713d39' : '#55707e'), 0, 1.24, 0, slab);
  const enamel = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = south ? '#643a35' : '#3f5967'; g.fillRect(0, 0, w, h);
    g.strokeStyle = south ? '#825049' : '#607984'; g.lineWidth = 3; g.strokeRect(11, 11, w - 22, h - 22);
    g.fillStyle = '#07141b16';
    for (let y = 16; y < h - 10; y += 5) g.fillRect(10 + y % 11, y, w - 29 - y % 13, 1);
    g.fillStyle = '#c9d5d4'; g.font = 'bold 24px sans-serif'; g.fillText(south ? 'S2' : 'N1', 29, 221);
  });
  const doorSkin = new THREE.MeshBasicMaterial({ map: enamel, toneMapped: false });
  add(box(1.89, 2.15, .043), doorSkin, 0, 1.23, .068, slab);
  for (const y of [.37, 1.04, 2.11]) add(box(1.91, .062, .07), steel, 0, y, .085, slab);
  add(box(2.28, .10, .20), steel, 0, .057, wallZ - .085);
  add(box(2.28, .026, .057), seal, 0, .112, wallZ - .09);
  add(box(2.29, .07, .19), steel, 0, 2.49, wallZ - .06);
  add(box(.69, .47, .095), seal, .12, 1.68, .10, slab);
  add(box(.59, .37, .035), lit('#375060'), .12, 1.68, .165, slab);
  add(box(.59, .034, .018), lit('#6490a2'), .12, 1.78, .192, slab);
  add(box(.1, .32, .14), trim, -.75, 1.08, .133, slab);
  for (const x of [-.87, .87]) for (const y of [.25, 2.23]) add(cyl(.021, .021, .013, 6), seal, x, y, .111, slab, { rot: [Math.PI / 2, 0, 0] });

  const control = new THREE.Group(); control.position.set(1.57, 1.29, wallZ + .2); scene.add(control);
  add(box(.46, .71, .12), seal, 0, 0, 0, control);
  add(box(.41, .64, .02), steel, 0, 0, .069, control);
  add(box(.36, .14, .024), sign(south ? 'BEACON' : 'AIRLOCK', south ? 'S2 · PAD' : 'N1 · DOOR'), 0, .216, .09, control);
  add(box(.34, .113, .026), dark, 0, .045, .087, control);
  const statusMap = canvasTex(176, 64, () => {});
  add(box(.26, .086, .022), new THREE.MeshBasicMaterial({ map: statusMap, toneMapped: false }), 0, .05, .106, control);
  const displayContext = statusMap.image.getContext('2d');
  add(cyl(.123, .123, .025, 16), seal, 0, -.145, .087, control, { rot: [Math.PI / 2, 0, 0] });
  const switchFace = lit(south ? '#ffc168' : '#8edfc9');
  const button = add(cyl(.094, .094, .035, 16), switchFace, 0, -.145, .111, control, { rot: [Math.PI / 2, 0, 0] });
  L.clues[south ? 'beaconSwitch' : 'northLatch'] = button;
  add(box(.068, .71, .06), steel, 1.57, .59, wallZ + .16);
  if (south) {
    L.clues.safetyNotice = add(box(.94, .36, .035), sign('PAD CLOSED', 'PLATFORM DAMAGED', 'warning'), -1.78, 1.67, wallZ + .16);
    L.clues.powerLog = add(box(.98, .36, .035), sign('08:14 · GEN ON', '08:14 · BEACON ON'), 2.43, 1.97, wallZ + .16);
  } else {
    const map = canvasTex(512, 320, (g) => {
      g.fillStyle = '#dae1d0'; g.fillRect(0, 0, 512, 320);
      g.strokeStyle = '#a4b7aa'; g.lineWidth = 2;
      for (let x = 20; x < 512; x += 38) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 320); g.stroke(); }
      for (let y = 16; y < 320; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
      g.fillStyle = '#2c4951'; g.fillRect(190, 94, 210, 149);
      g.fillStyle = '#dae1d0'; g.font = 'bold 24px sans-serif'; g.fillText('AURORA-7', 221, 175);
      g.strokeStyle = '#a4483e'; g.lineWidth = 9; g.setLineDash([12, 8]);
      g.beginPath(); g.moveTo(445, 247); g.lineTo(430, 70); g.lineTo(275, 70); g.stroke();
      g.fillStyle = '#293f47'; g.font = 'bold 23px sans-serif';
      g.fillText('N1', 231, 67); g.fillText('S2', 434, 278);
    });
    add(box(1.04, .69, .05), seal, -1.86, 1.64, wallZ + .16);
    add(box(.98, .62, .025), new THREE.MeshBasicMaterial({ map }), -1.86, 1.64, wallZ + .2);
  }

  L.spots.scout = { pos: [-1.21, 0, -1.02], ry: .27 };
  L.spots.medic = { pos: [-.57, 0, -1.69], ry: .12 };
  L.spots.tech = { pos: [.24, 0, -1.76], ry: -.11 };
  L.spots.eliHere = { pos: [1.32, 0, -.71], ry: -.24 };
  L.spots.ranger = { pos: [-.71, 0, .44], ry: .13 };
  L.spots.surveyor = { pos: [.00, 0, .20], ry: -.1 };
  L.spots.engineer = { pos: [.73, 0, .17], ry: -.23 };

  let open = false, first = false, late = false, eli = false, lightOn = south, buttonTime = 0;
  let arrival = null;
  function show(id, visible, move = 1) {
    const ch = L.chars[id]; if (!ch) return;
    const [x, y, z] = L.spots[id].pos;
    ch.o.visible = ch.shadow.visible = visible;
    ch.o.position.set(x * (.34 + .66 * move), y, -3.48 + (z + 3.48) * move);
    ch.shadow.position.x = ch.o.position.x; ch.shadow.position.z = ch.o.position.z;
  }
  function showTeam() {
    show('eliHere', eli);
    for (const ids of [firstTeam, lateTeam]) {
      const visible = ids === firstTeam ? first : late;
      for (const [i, id] of ids.entries()) {
        const move = arrival?.ids === ids ? THREE.MathUtils.smoothstep(arrival.time, .12 + i * .15, .95 + i * .15) : 1;
        show(id, visible && move > (ids === firstTeam ? .39 : .12), move);
      }
    }
  }
  function display() {
    displayContext.fillStyle = '#18292e'; displayContext.fillRect(0, 0, 176, 64);
    displayContext.fillStyle = south ? (lightOn ? '#ffd59b' : '#bed1ce') : (open ? '#a9e3ce' : '#ffd19a');
    displayContext.textAlign = 'center'; displayContext.textBaseline = 'middle';
    displayContext.font = 'bold 37px sans-serif';
    displayContext.fillText(south ? (lightOn ? 'ON' : 'OFF') : (open ? 'OPEN' : 'CLOSED'), 88, 34);
    statusMap.needsUpdate = true;
    switchFace.color.set(south && !lightOn ? '#70918b' : south ? '#ffc168' : '#8edfc9');
  }
  L.fx.reset = state => {
    open = state === 'first-arrived' || state === 'awaiting-group';
    first = open || south;
    eli = state === 'awaiting-group';
    late = false; lightOn = south; buttonTime = 0; arrival = null;
    slab.position.x = open ? 2.15 : 0;
    for (const id of [...firstTeam, ...lateTeam]) ctx.play(id, 'idle');
    showTeam(); display();
  };
  L.fx.press = key => {
    buttonTime = .2;
    if (key === 'beaconSwitch') lightOn = false;
    if (key === 'northLatch') {
      open = !open;
      if (open && !first) { first = true; arrival = { ids: firstTeam, time: 0, start: performance.now() }; }
      if (arrival) for (const id of arrival.ids) ctx.play(id, 'walk');
    }
    display();
  };
  function finishArrival(current) {
    if (arrival === current) {
      for (const id of current.ids) ctx.play(id, 'idle');
      arrival = null;
      showTeam();
    }
    current.complete?.();
  }
  L.fx['team-arrives'] = () => {
    late = true;
    const current = { ids: lateTeam, time: 0, start: performance.now() };
    arrival = current;
    for (const id of lateTeam) ctx.play(id, 'walk');
    return new Promise(resolve => {
      const fallback = setTimeout(() => finishArrival(current), 1600);
      current.complete = () => { clearTimeout(fallback); resolve(); };
    });
  };
  L.anims.push(dt => {
    slab.position.x += ((open ? 2.15 : 0) - slab.position.x) * Math.min(1, dt * 6);
    buttonTime = Math.max(0, buttonTime - dt);
    button.position.z = .111 - Math.sin(Math.PI * buttonTime / .2) * .023;
    if (arrival) {
      arrival.time = (performance.now() - arrival.start) / 1000;
      showTeam();
      if (arrival.time >= 1.35) finishArrival(arrival);
    }
  });
  L.shots = {
    wide: shot([.08, 1.66, 4.13], [0, 1.22, -2.45], 57),
    'first-group': shot([-.43, 1.66, 3.17], [-.44, 1.22, -1.32], 61),
    reunion: shot([.025, 1.8, 4.57], [0, 1.15, -.78], 70),
    threshold: shot([.08, 1.59, -2.04], [.10, 1.38, -5.2], 53),
    scout: shot([-.85, 1.73, 1.06], [-1.21, 1.42, -1.02], 48),
    medic: shot([-.38, 1.65, .34], [-.57, 1.43, -1.69], 48),
    ranger: shot([-.25, 1.65, 2.38], [-.71, 1.43, .44], 48),
    eliHere: shot([.93, 1.68, 1.14], [1.32, 1.42, -.71], 48),
    beacon: shot([1.62, 1.66, .05], [1.57, 1.15, -2.26], 52),
    latch: shot([2.31, 1.71, -.42], [1.62, 1.15, -2.26], 56),
    safetyNotice: shot([-1.73, 1.80, -.13], [-1.77, 1.36, -2.36], 50),
    powerLog: shot([2.4, 2.15, -.10], [2.41, 1.65, -2.36], 52),
    map: shot([-1.73, 1.87, -.22], [-1.83, 1.42, -2.36], 50),
  };
}

export function buildPad(ctx) {
  const { THREE, L, scene, add, box } = ctx;
  const { panel, steel, dark, trim, rust, lit, sign } = hardware(ctx);
  scene.background = new THREE.Color('#1d2e40');
  scene.fog = new THREE.Fog('#24374a', 11, 42);
  L.anims.push(rainLines(scene, { count: ctx.MOBILE ? 125 : 240, x0: -9, x1: 9, y1: 7, z0: -24, z1: 1, speed: 5.2, opacity: .31, color: '#b7d5eb' }));
  add(box(40, .15, 44), toon('#6a879d'), 0, -.09, -12);
  for (const [x, y, z, width] of [[-8, .65, -21, 12], [3, .32, -20, 13], [11, .8, -23, 16]]) {
    add(new THREE.SphereGeometry(1, 16, 8), toon('#627b98'), x, y - .38, z).scale.set(width, 1.15, 2.4);
  }
  for (const x of [-2.52, 2.52]) {
    add(box(.29, 2.08, .33), panel, x, 1.03, -3.25);
    for (const y of [.26, 1.32]) add(box(.34, .10, .36), trim, x, y, -3.25);
  }
  for (const x of [-1.255, 1.255]) {
    add(box(2.19, .73, .13), rust, x, .51, -3.26);
    for (const y of [.12, .88, 1.43]) add(box(2.26, .076, .075), dark, x, y, -3.19);
    for (const dx of [-.95, -.57, -.19, .19, .57, .95]) add(box(.046, .6, .05), rust, x + dx, 1.14, -3.24);
    add(box(2.19, .072, .07), steel, x, .50, -3.17, undefined, { rot: [0, 0, x < 0 ? -.26 : .26] });
  }
  add(box(.76, .28, .04), sign('S2', 'KEEP CLEAR', 'warning'), 1.21, 1.03, -3.13);
  add(box(6.9, .064, 5), panel, .55, .033, -9.1);
  for (const x of [-2.32, 3.42]) add(box(.068, .02, 4.1), trim, x, .071, -9.12);
  add(box(1.18, .023, .16), trim, .58, .07, -9.1);
  // A break in the deck confirms the warning posted inside the station.
  for (const [x, z, angle, width] of [[-1.6, -8.13, -.34, 1.6], [-.36, -8.27, .47, 1.4], [.7, -8.01, -.29, 1.2]]) {
    add(box(width, .017, .085), dark, x, .077, z, undefined, { rot: [0, angle, 0] });
  }
  for (const x of [.03, 1.13]) add(box(.16, .025, 1.25), trim, x, .071, -9.1);
  for (const x of [.42, 1.12]) add(box(.11, 3.55, .13), steel, x, 1.78, -8.13);
  for (const y of [.43, 1.33, 2.22, 3.11]) {
    add(box(.81, .10, .16), trim, .77, y, -8.13);
    add(box(.92, .048, .11), panel, .77, y + .44, -8.13, undefined, { rot: [0, 0, .73] });
  }
  add(box(.67, .11, .52), dark, .77, 3.46, -8.1);
  const beacon = add(box(.27, .16, .22), lit('#e4ede4'), .77, 3.58, -8.1);
  const halo = glow('#ece8c7', 1.15, .65); halo.position.copy(beacon.position); scene.add(halo);
  const flight = new THREE.Group(); scene.add(flight);
  const body = add(new THREE.SphereGeometry(1, 12, 7), dark, 0, 0, 0, flight); body.scale.set(.55, .26, .23);
  add(box(.19, .15, .13), panel, -.41, .085, .083, flight);
  add(box(.70, .075, .082), dark, .68, .03, -.01, flight, { rot: [0, 0, .15] });
  add(box(.105, .28, .09), panel, .95, .15, -.01, flight);
  add(box(.46, .042, .42), panel, 0, -.26, 0, flight);
  const rotor = new THREE.Group(); rotor.position.y = .3; flight.add(rotor);
  add(box(1.82, .02, .055), dark, 0, 0, 0, rotor);
  add(box(.055, .02, 1.82), dark, 0, 0, 0, rotor);
  const glowFlight = glow('#c4ddf8', 1.32, .75); glowFlight.position.set(-.37, -.06, .25); flight.add(glowFlight);
  const nav = add(box(.055, .056, .04), lit('#e97767'), .7, .04, .06, flight);
  let mode, time;
  function placeFlight() {
    const leaving = mode === 'dark';
    flight.position.set(leaving ? -.7 - time * .53 : -3.98 + time * .44, leaving ? 4.2 + time * .15 : 4.8 - time * .14, leaving ? -17 - time * .38 : -22 + time * .60);
    flight.rotation.y = leaving ? Math.atan2(-.38, .53) : Math.atan2(.60, -.44);
  }
  L.fx.reset = state => {
    mode = state || 'approach'; time = 0; placeFlight();
    halo.visible = mode !== 'dark';
    beacon.material.color.set(halo.visible ? '#e4ede4' : '#4c5961');
  };
  L.fx.reset();
  L.anims.push(dt => {
    time = Math.min(7, time + dt);
    placeFlight();
    rotor.rotation.y += dt * 40;
    nav.visible = Math.sin(time * 8) > .3;
  });
  L.shots.wide = shot([.05, 2.05, 1.0], [.05, 2.0, -9.2], 59);
}

export function buildStairs(ctx) {
  const { THREE, L, scene, add, box } = ctx;
  const { panel, steel, dark, trim, seal, lit, sign, fixture } = hardware(ctx);
  scene.background = new THREE.Color('#101922');
  scene.fog = new THREE.Fog('#111d26', 6, 22);
  add(box(4.5, .15, 15), dark, 0, -1.94, -5.2);
  add(box(4.5, .15, 15), panel, 0, 3, -5.2);
  add(box(4.5, 3.8, .15), panel, 0, .78, 2.2);
  for (const x of [-2.18, 2.18]) {
    const edge = Math.sign(x);
    add(box(.14, 4.8, 15), panel, x, .5, -5.2);
    add(box(.08, .71, 15), steel, x - edge * .084, -1.37, -5.2);
    add(box(.036, .10, 15), trim, x - edge * .125, -.974, -5.2);
    add(box(.095, .09, 12.7), steel, edge * 1.98, 1.68, -5.53);
    add(box(.11, .14, 12.7), seal, edge * 1.91, 1.72, -5.53);
  }
  add(box(2.9, .16, 1.27), steel, 0, -.12, 1.55);
  for (let i = 0; i < 12; i++) {
    const y = -.16 - i * .147, z = .8 - i * .30;
    add(box(2.7, .16, .33), i % 2 ? panel : steel, 0, y, z);
    add(box(2.64, .023, .054), trim, 0, y + .083, z + .133);
    for (const x of [-.87, .87]) add(box(.52, .023, .12), seal, x, y + .083, z + .045);
    if (i % 3 === 0 || i === 11) for (const x of [-1.26, 1.26]) add(box(.055, .85, .061), steel, x, y + .42, z);
  }
  for (const x of [-1.26, 1.26]) add(box(.074, .075, 3.72), trim, x, -.07, -.76, undefined, { rot: [-.455, 0, 0] });
  for (const z of [-3.58, -6.21, -8.82, -11.54]) {
    for (const x of [-1.98, 1.98]) {
      add(box(.24, 3.52, .23), seal, x, -.10, z);
      add(box(.063, 3.21, .033), steel, x, -.12, z + .133);
      add(box(.30, .30, .26), trim, x, -1.58, z);
    }
    add(box(4.16, .24, .26), seal, 0, 1.66, z);
    add(box(4.11, .06, .038), steel, 0, 1.59, z + .14);
    for (const x of [-1.12, 1.12]) add(box(.055, .017, 1.28), trim, x, -1.855, z - .63);
  }
  for (const [x, z] of [[-2.06, -5.42], [2.06, -8.21]]) {
    const edge = Math.sign(x);
    add(box(.085, 2.58, 1.51), seal, x, -.55, z);
    add(box(.062, 2.45, 1.35), steel, x - edge * .055, -.59, z);
    add(box(.10, .065, .31), trim, x - edge * .11, -.44, z + .49);
    for (const y of [-1.32, .27]) add(box(.09, .11, 1.36), panel, x - edge * .087, y, z);
  }
  const backZ = -12.02;
  add(box(4.25, 4.41, .19), panel, 0, .27, backZ);
  add(box(1.66, 2.59, .14), seal, 0, -.55, backZ + .15);
  for (const x of [-.37, .37]) {
    add(box(.724, 2.44, .1), steel, x, -.59, backZ + .24);
    add(box(.57, .48, .036), dark, x, .17, backZ + .31);
    add(box(.56, .05, .039), lit('#5a8194'), x, .34, backZ + .345);
  }
  add(box(1.55, .33, .058), sign('LOWER STATION', 'ARCHIVE  /  DISPATCH'), 0, 1.21, backZ + .23);
  for (const [x, z] of [[-1.6, -7.21], [1.54, -10.20]]) {
    add(box(.62, .85, .94), trim, x, -1.41, z);
    add(box(.57, .51, .039), panel, x, -1.42, z + .485);
    for (const dz of [-.3, .3]) add(box(.64, .055, .075), steel, x, -.965, z + dz);
  }
  fixture(0, 2.05, -.41, '#ffb980', 14);
  const light1 = fixture(0, 1.42, -4.46, '#a2ccd1', 16);
  const light2 = fixture(0, 1.42, -9.84, '#a2ccd1', 20);
  let lightingTime;
  L.fx.reset = () => { lightingTime = null; light1(false); light2(false); };
  L.fx.reset();
  L.fx['lower-lamps'] = () => { lightingTime = 0; };
  L.anims.push(dt => {
    if (lightingTime === null) return;
    lightingTime += dt;
    if (lightingTime >= .2) light1(true);
    if (lightingTime >= .78) { light2(true); lightingTime = null; }
  });
  L.shots = {
    wide: shot([.05, 1.57, 1.85], [.02, -.36, -4.75], 65),
    corridor: shot([.28, .82, -.54], [0, -.57, -10.7], 63),
  };
}
