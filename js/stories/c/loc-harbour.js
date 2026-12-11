import { glow } from '../stage.js';

const seaY = -.52;
const skyZ = -48;

function makeSky({ THREE, add, scene }, dusk) {
  const geo = new THREE.PlaneGeometry(116, 22, 1, 8);
  const position = geo.attributes.position;
  const colors = [];
  const low = new THREE.Color(dusk ? '#f5bc8e' : '#f0dbc2');
  const high = new THREE.Color(dusk ? '#525c8f' : '#84abc7');
  for (let i = 0; i < position.count; i++) {
    const mix = THREE.MathUtils.smoothstep(position.getY(i) + 5, 0, 12);
    const shade = low.clone().lerp(high, mix);
    colors.push(shade.r, shade.g, shade.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  add(geo, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false }), -1, 7, skyZ, scene);

  const sunX = dusk ? -12 : 13;
  const sunY = dusk ? 4.5 : 8;
  const halo = glow(dusk ? '#ffc58f' : '#fff1cb', dusk ? 4.4 : 5, .48);
  halo.position.set(sunX, sunY, skyZ + .18);
  scene.add(halo);
  add(new THREE.CircleGeometry(dusk ? 1.18 : .86, 28), new THREE.MeshBasicMaterial({
    color: dusk ? '#ffe4ae' : '#fff4d5', toneMapped: false, fog: false,
  }), sunX, sunY, skyZ + .27, scene);
  return sunX;
}

function makeWater({ THREE, L, add, scene }, dusk, sunX) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      nearColor: { value: new THREE.Color(dusk ? '#3d6175' : '#3f7d8d') },
      farColor: { value: new THREE.Color(dusk ? '#a597aa' : '#a9bdc6') },
      foamColor: { value: new THREE.Color(dusk ? '#e5c4ba' : '#d6e7dc') },
      lightX: { value: sunX * .65 },
    },
    vertexShader: `
      varying vec2 surface;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        surface = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      varying vec2 surface;
      uniform float time;
      uniform float lightX;
      uniform vec3 nearColor;
      uniform vec3 farColor;
      uniform vec3 foamColor;
      void main() {
        float distanceFade = smoothstep(7.0, 45.0, -surface.y);
        float drift = sin(surface.x * 2.1 + time * .58) * .44;
        float ripples = sin(surface.y * 10.0 + drift + time * 1.48)
                      * sin(surface.x * 3.8 - surface.y * 1.35 - time * .46);
        float detail = smoothstep(.58, .98, ripples) * (1.0 - distanceFade * .7);
        float light = 1.0 - smoothstep(.3, 5.3, abs(surface.x - lightX + drift));
        vec3 color = mix(nearColor, farColor, distanceFade);
        color = mix(color, foamColor, detail * (.19 + light * .33));
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const sea = new THREE.PlaneGeometry(110, 44);
  add(sea, material, -1, seaY, -27, scene, { rot: [-Math.PI / 2, 0, 0] });
  L.anims.push((_, time) => { material.uniforms.time.value = time; });
}

function makeBoats({ THREE, L, scene, add, box, cyl }, material) {
  // A low-poly hull with a tapered bow and visible front and side faces.
  const contour = new THREE.Shape();
  contour.moveTo(-1.06, -.31);
  contour.lineTo(.18, -.35);
  contour.quadraticCurveTo(.8, -.32, 1.23, 0);
  contour.quadraticCurveTo(.8, .32, .18, .35);
  contour.lineTo(-1.06, .31);
  contour.closePath();
  const hull = new THREE.ExtrudeGeometry(contour, { depth: .23, bevelEnabled: false, curveSegments: 3 });
  hull.rotateX(-Math.PI / 2);

  const mastMaterial = material('#dacdb6');
  const deckMaterial = material('#98816d');
  const sail = (points, color, group) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    add(geo, material(color, THREE.DoubleSide), 0, 0, 0, group);
  };
  const makeBoat = (x, z, turn, scale, color, phase, hasSail) => {
    const boat = new THREE.Group();
    scene.add(boat);
    boat.position.set(x, seaY - .1, z);
    boat.rotation.y = turn;
    boat.scale.setScalar(scale);
    add(hull, material(color), 0, 0, 0, boat);
    add(box(1.48, .036, .535), deckMaterial, -.14, .247, 0, boat);
    if (hasSail) {
      add(cyl(.025, .03, 1.66, 6), mastMaterial, -.02, .99, 0, boat);
      sail([-.05,.36,0, -.05,1.79,0, -.91,.40,.09], '#efe0c2', boat);
      sail([.04,.39,0, .04,1.61,0, .89,.39,-.07], '#fff0d6', boat);
    } else {
      add(box(.59, .39, .51), material('#e9dbbd'), -.43, .43, 0, boat);
      add(box(.65, .075, .58), material('#455965'), -.43, .65, 0, boat);
      add(box(.31, .135, .016), material('#55727e'), -.43, .50, .262, boat);
      add(cyl(.023, .027, .79, 6), mastMaterial, -.57, .70, 0, boat);
    }
    L.anims.push((_, t) => {
      boat.position.y = seaY - .1 + Math.sin(t * 1.2 + phase) * .035;
      boat.rotation.x = Math.sin(t * 1.05 + phase) * .033;
      boat.position.x = x + Math.sin(t * .31 + phase) * .18;
    });
  };
  makeBoat(-5.65, -12.9, -.40, .78, '#ac5e4d', 2.0, true);
  makeBoat(-2.2, -15.6, .29, .94, '#29596a', .9, false);
  makeBoat(.75, -19.3, -.18, .95, '#bd884b', 3.8, true);
}

export function buildHarbour(ctx, dusk) {
  const { THREE, L, scene, add, box, cyl } = ctx;
  const surfaces = new Map();
  const material = (color, side = THREE.FrontSide) => {
    const key = color + ':' + side;
    if (!surfaces.has(key)) surfaces.set(key, new THREE.MeshBasicMaterial({
      color, side, fog: false, toneMapped: false,
    }));
    return surfaces.get(key);
  };
  const mesh = (geometry, color, x, y, z, rotation) =>
    add(geometry, material(color), x, y, z, undefined, { rot: rotation });
  const slab = (w, h, d, color, x, y, z, rotation) => mesh(box(w, h, d), color, x, y, z, rotation);

  const sunX = makeSky(ctx, dusk);
  makeWater(ctx, dusk, sunX);

  // The headlands have their own depth, so the far shoreline shifts behind the quay as the player turns.
  const headlands = [
    [-16, -42, 12.8, 3.6, 8, '#786f86', '#879ca1'],
    [1, -43, 12.0, 3.2, 7, '#64697e', '#829a9b'],
    [-7.8, -35, 10.3, 2.5, 5, '#656969', '#6d8881'],
    [9, -34, 8.1, 2.9, 6, '#646b71', '#778573'],
  ];
  for (const [x, z, w, h, d, night, day] of headlands) {
    const hill = mesh(new THREE.IcosahedronGeometry(1, 1), dusk ? night : day, x, seaY - .8, z);
    hill.scale.set(w, h, d);
  }

  const head = mesh(new THREE.IcosahedronGeometry(1, 1), dusk ? '#565a5c' : '#717663', -4.85, seaY - .38, -22.1);
  head.scale.set(3.35, 1.36, 2.1);
  const towerX = -4.35, towerZ = -22.35;
  const plaster = dusk ? '#d5b8a4' : '#e5d6bd';
  const red = dusk ? '#934c51' : '#b25c4c';
  mesh(cyl(.225, .31, 1.67, 10), plaster, towerX, 1.11, towerZ);
  mesh(cyl(.25, .266, .26, 10), red, towerX, 1.36, towerZ);
  mesh(cyl(.33, .3, .11, 12), '#545b63', towerX, 1.98, towerZ);
  mesh(cyl(.212, .212, .34, 10), dusk ? '#967478' : '#a1afac', towerX, 2.185, towerZ);
  mesh(cyl(0, .29, .21, 12), red, towerX, 2.455, towerZ);
  for (const dx of [-.149, 0, .149]) slab(.019, .34, .028, '#54565b', towerX + dx, 2.185, towerZ + .207);
  const beacon = glow('#ffdfa3', .81, dusk ? .32 : .18);
  beacon.position.set(towerX, 2.185, towerZ + .24);
  scene.add(beacon);
  let pulse = 0;
  L.fx.lighthouse = () => { pulse = 2.8; };
  L.fx.reset = () => { pulse = 0; beacon.material.opacity = dusk ? .32 : .18; };
  L.anims.push((dt, t) => {
    pulse = Math.max(0, pulse - dt);
    const idle = (dusk ? .35 : .18) + .1 * Math.sin(t * 1.7);
    beacon.material.opacity = Math.max(idle, Math.min(1, pulse, (2.8 - pulse) * 2));
  });

  // Fishing village on the far side of the inlet.
  const homes = [
    [-11.4, -26.4, '#a27864'], [-10, -27.1, '#c6a988'], [-8.65, -26.6, '#949094'],
    [1.5, -25.8, '#b58667'], [2.83, -26.6, '#d3b798'], [4.15, -27.3, '#9a979a'],
  ];
  for (const [x, z, color] of homes) {
    slab(1.2, .4, 1.36, dusk ? '#566062' : '#6f7c74', x, seaY + .15, z);
    slab(.83, .67, .72, color, x, .28, z);
    mesh(cyl(0, .61, .38, 4), dusk ? '#514f60' : '#66686c', x, .80, z, [0, Math.PI * .25, 0]);
    for (const dx of [-.22, .21]) slab(.13, .15, .02, dusk ? '#efbf80' : '#626f78', x + dx, .38, z + .369);
  }

  const quay = dusk ? '#635b59' : '#8c8173';
  const cap = dusk ? '#907a6c' : '#b3a28b';
  slab(17.2, .9, 1.75, quay, -3.4, -.16, -7.65);
  slab(17.2, .12, 1.83, cap, -3.4, .34, -7.65);
  for (const x of [-9.3, -6.7, -4.1, -1.5, 1.1, 3.7]) {
    mesh(cyl(.065, .088, .49, 8), '#514e4d', x, .635, -8.13);
    mesh(cyl(.092, .074, .054, 8), '#6f6259', x, .895, -8.13);
  }
  makeBoats(ctx, material);
}
