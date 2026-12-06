import { canvasTex } from '../stage.js';

// Small shared maps with grain and joints painted in, so the set needs no normal maps or extra lights.
export function terminalMaterials(THREE) {
  const mapped = (width, height, paint, repeat) => {
    const map = canvasTex(width, height, paint, { repeat });
    return new THREE.MeshStandardMaterial({ map, roughness: .8 });
  };
  const grain = (c, w, h, count, color) => {
    c.fillStyle = color;
    for (let i = 0; i < count; i++) c.fillRect((i * 199 + (i * i % 53)) % w, (i * 101 + (i * i % 61)) % h, 1 + i % 3, 1);
  };
  const tile = mapped(256, 256, (c, w, h) => {
    c.fillStyle = '#303d44'; c.fillRect(0, 0, w, h);
    const chips = ['#7a8a91', '#584e48', '#bdc1b6', '#536c75', '#91877b'];
    c.fillStyle = '#687984'; c.fillRect(2, 2, w - 4, h - 4);
    for (let i = 0; i < 215; i++) {
      const x = 4 + (i * 197 + i * i % 73) % (w - 8);
      const y = 4 + (i * 137 + i * i % 47) % (h - 8);
      c.fillStyle = chips[i % chips.length];
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + 2 + i % 4, y - 1);
      c.lineTo(x + 1, y + 1 + i % 3); c.closePath(); c.fill();
    }
    c.fillStyle = '#a0a9a8'; c.fillRect(3, 3, w - 6, 1);
  }, [17, 15]);
  const enamel = mapped(256, 256, (c, w, h) => {
    const paint = c.createLinearGradient(0, 0, w, h);
    paint.addColorStop(0, '#667e86'); paint.addColorStop(.52, '#425c65'); paint.addColorStop(1, '#2b414c');
    c.fillStyle = paint; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#7b939b'; c.lineWidth = 2; c.strokeRect(4, 4, w - 8, h - 8);
    c.strokeStyle = '#2c404a'; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#b7bebe';
    for (const x of [13, w - 13]) for (const y of [13, h - 13]) {
      c.beginPath(); c.arc(x, y, 2, 0, Math.PI * 2); c.fill();
    }
    grain(c, w, h, 160, '#c8e2df18');
  });
  const brick = mapped(256, 128, (c, w, h) => {
    c.fillStyle = '#384449'; c.fillRect(0, 0, w, h);
    for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) {
      const x = col * 64 + row % 2 * 32;
      const tones = ['#415157', '#4b5c62', '#44575c', '#546268'];
      c.fillStyle = tones[(row * 5 + col + 4) % tones.length]; c.fillRect(x + 1, row * 16 + 1, 62, 14);
      c.fillStyle = '#83929838'; c.fillRect(x + 2, row * 16 + 1, 60, 1);
    }
    grain(c, w, h, 140, '#a0a9aa28');
  }, [3, 3]);
  const wood = mapped(384, 192, (c, w, h) => {
    const lacquer = c.createLinearGradient(0, 0, 0, h);
    lacquer.addColorStop(0, '#91644b'); lacquer.addColorStop(.38, '#674537'); lacquer.addColorStop(1, '#50372d');
    c.fillStyle = lacquer; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const y = i * 6.4;
      c.strokeStyle = i % 4 ? '#e5b29a26' : '#261e1a58';
      c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * .3, y - 10 + i % 7, w * .63, y + 9 - i % 5, w, y + 1); c.stroke();
    }
    c.strokeStyle = '#301e1790'; c.strokeRect(4, 4, w - 8, h - 8);
  });
  const asphalt = mapped(256, 128, (c, w, h) => {
    c.fillStyle = '#3e5160'; c.fillRect(0, 0, w, h);
    grain(c, w, h, 600, '#202d3b55');
    for (let i = 0; i < 7; i++) {
      const y = 9 + i * 15;
      const l = c.createLinearGradient(0, 0, w, 0);
      l.addColorStop(0, 'transparent'); l.addColorStop(.61, i % 2 ? '#f3bd7249' : '#b4d6e541'); l.addColorStop(1, 'transparent');
      c.fillStyle = l; c.fillRect(0, y, w, 2 + i % 3);
    }
  }, [3, 2]);
  const water = mapped(384, 128, (c, w, h) => {
    c.fillStyle = '#294252'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 38; i++) {
      const x = (35 + i * 121 + i * i % 53) % w;
      const y = (7 + i * 83) % h;
      const length = 20 + i * 13 % 75;
      const edge = c.createLinearGradient(x, y, x + length, y);
      edge.addColorStop(0, 'transparent'); edge.addColorStop(.46, i % 5 ? '#668ba150' : '#f3bd7566'); edge.addColorStop(1, 'transparent');
      c.fillStyle = edge; c.fillRect(x, y, length, 1 + i % 2);
    }
  }, [4, 3]);
  return { tile, enamel, brick, wood, asphalt, water };
}

export function buildFerry({ THREE, add, box, cyl, statics }, paint) {
  const hullBlue = paint('#243c50'), rust = paint('#612f35'), ivory = paint('#a9b5b3');
  const steel = paint('#536b74'), deck = paint('#2b434b'), mast = paint('#aeb6af');
  const rubber = paint('#1b282e');
  const glow = new THREE.MeshBasicMaterial({ color: '#ffc783' });
  const glass = new THREE.MeshBasicMaterial({ color: '#54737a' });
  const ferry = new THREE.Group();
  ferry.position.set(-.95, .18, -22.6);
  ferry.rotation.y = -.56;
  statics.add(ferry);
  const piece = (w, h, d, material, x, y, z) => add(box(w, h, d), material, x, y, z, ferry);
  // Widths at successive sections form the bluff stern, rounded beam and tapered bow.
  const sections = [
    [-6.15, .12, .01], [-5.91, 1.04, .01], [-5.45, 1.60, 0],
    [-4.54, 1.81, 0], [1.32, 1.86, 0], [3.15, 1.76, .03],
    [4.57, 1.53, .10], [5.66, 1.11, .23], [6.36, .61, .38], [6.64, .09, .49],
  ];
  const hullPoint = ([x, beam, rise], height, width, side) => [x, height + rise, side * beam * width];
  const quad = (vertices, a, b, c, d, flip = false) => {
    vertices.push(...(flip ? [a, d, c, a, c, b] : [a, b, c, a, c, d]).flat());
  };
  const surface = (vertices, material) => {
    const shape = new THREE.BufferGeometry();
    shape.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    shape.computeVertexNormals();
    add(shape, material, 0, 0, 0, ferry);
  };
  const bands = [
    [-.48, .63, -.17, .85, rubber],
    [-.17, .85, .06, .94, rust],
    [.06, .94, 1.1, 1, hullBlue],
    [1.10, 1, 1.19, 1, ivory],
  ];
  for (const [lo, lowerWidth, hi, upperWidth, material] of bands) {
    const vertices = [];
    for (const sign of [-1, 1]) for (let i = 1; i < sections.length; i++) {
      const a = sections[i - 1], b = sections[i];
      quad(vertices, hullPoint(a, lo, lowerWidth, sign), hullPoint(b, lo, lowerWidth, sign),
        hullPoint(b, hi, upperWidth, sign), hullPoint(a, hi, upperWidth, sign), sign < 0);
    }
    for (const [end, flip] of [[sections[0], true], [sections.at(-1), false]]) {
      quad(vertices, hullPoint(end, lo, lowerWidth, 1), hullPoint(end, lo, lowerWidth, -1),
        hullPoint(end, hi, upperWidth, -1), hullPoint(end, hi, upperWidth, 1), flip);
    }
    surface(vertices, material);
  }
  const decks = [];
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1], b = sections[i];
    quad(decks, hullPoint(a, 1.191, 1, -1), hullPoint(a, 1.191, 1, 1),
      hullPoint(b, 1.191, 1, 1), hullPoint(b, 1.191, 1, -1));
  }
  surface(decks, deck);
  piece(7.08, .96, 2.65, ivory, -.63, 1.72, 0);
  piece(7.42, .12, 2.89, steel, -.66, 2.23, 0);
  piece(7.45, .049, 2.92, rust, -.65, 2.305, 0);
  piece(2.88, .87, 2.34, steel, 1.51, 2.75, 0);
  piece(3.17, .14, 2.59, ivory, 1.49, 3.23, 0);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const x = -3.81 + i * .65;
      piece(.49, .48, .03, deck, x, 1.79, side * 1.331);
      piece(.39, .36, .03, i % 4 === 1 ? glass : glow, x, 1.81, side * 1.355);
      piece(.018, .36, .029, steel, x - .027, 1.81, side * 1.377);
    }
    for (const x of [.58, 1.16, 1.75, 2.33]) piece(.48, .36, .042, glass, x, 2.87, side * 1.191);
    for (const [start, end] of [[1, 4], [4, 9]]) {
      for (let i = start; i <= end; i++) {
        const [x, beam, rise] = sections[i];
        piece(.045, .49, .052, mast, x, 1.435 + rise, side * beam * .961);
        if (i === start) continue;
        const a = sections[i - 1];
        const from = new THREE.Vector3(...hullPoint(a, 1.64, .961, side));
        const to = new THREE.Vector3(...hullPoint(sections[i], 1.64, .961, side));
        const rail = piece(.047, from.distanceTo(to), .045, mast, 0, 0, 0);
        rail.position.copy(from.clone().lerp(to, .5));
        rail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
      }
    }
    for (const x of [-4.25, -.87, 2.73]) add(cyl(.19, .19, .17, 9), rubber,
      x, .58, side * 1.81, ferry, { rot: [Math.PI / 2, 0, 0] });
  }
  for (const z of [-.84, -.29, .29, .84]) piece(.045, .35, .43, glass, 2.966, 2.86, z);
  piece(1.2, .61, .87, rust, -2.62, 2.61, 0);
  piece(1.24, .17, .92, deck, -2.62, 2.99, 0);
  piece(.084, .94, .08, mast, 1.45, 3.77, -.03);
  piece(.073, .045, .9, mast, 1.45, 3.93, -.03);
  piece(.135, .09, .11, glow, 1.45, 4.27, -.03);
  for (const z of [-.46, .46]) {
    piece(.97, .09, .39, steel, 4.55, 1.37, z);
    add(cyl(.12, .13, .22, 10), deck, 4.89, 1.49, z, ferry);
    add(cyl(.16, .16, .06, 10), mast, 4.89, 1.62, z, ferry);
  }
  const ramp = piece(1.44, .54, 1.68, steel, 5.63, 1.5, 0);
  ramp.rotation.z = .13;
  for (const z of [-.63, .63]) piece(.9, .06, .07, rust, 5.55, 1.795, z);
  const lifeRing = new THREE.TorusGeometry(.146, .045, 6, 13);
  for (const side of [-1, 1]) add(lifeRing, paint('#c86143'), -4.55, 1.59, side * 1.76, ferry);
  const name = canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#e2e8e2'; c.font = 'bold 33px sans-serif'; c.textAlign = 'center';
    c.fillText('GREY HERON', w / 2, h * .69, w - 10);
  });
  add(new THREE.PlaneGeometry(2.36, .59), new THREE.MeshBasicMaterial({ map: name, transparent: true, depthWrite: false }),
    1.63, .77, 1.854, ferry);
}
