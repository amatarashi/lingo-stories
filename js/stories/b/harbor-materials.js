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
  const glow = new THREE.MeshBasicMaterial({ color: '#ffc783' });
  const glass = new THREE.MeshBasicMaterial({ color: '#54737a' });
  const ferry = new THREE.Group();
  ferry.position.set(-.6, .18, -23.7);
  ferry.rotation.y = -.13;
  statics.add(ferry);
  const piece = (w, h, d, material, x, y, z) => add(box(w, h, d), material, x, y, z, ferry);
  const outline = new THREE.Shape();
  outline.moveTo(-6.25, .6); outline.lineTo(-5.65, -.5);
  outline.lineTo(4.72, -.5); outline.quadraticCurveTo(5.58, -.28, 6.32, .55);
  outline.lineTo(6.65, 1.15); outline.lineTo(-6.22, 1.15); outline.closePath();
  add(new THREE.ExtrudeGeometry(outline, { depth: 2.85, steps: 1, bevelEnabled: false, curveSegments: 5 }),
    hullBlue, 0, 0, -1.32, ferry);
  piece(10.43, .22, .05, rust, -.13, -.15, 1.544);
  piece(12, .13, 2.98, ivory, -.03, 1.14, .06);
  piece(11.45, .08, 2.66, deck, -.13, 1.26, .08);
  piece(7.25, 1.2, 2.43, ivory, -.43, 1.86, .05);
  piece(7.94, .08, 2.59, rust, -.3, 2.47, .05);
  piece(3.21, .85, 2.12, steel, 2.47, 2.88, .04);
  piece(3.46, .10, 2.32, ivory, 2.45, 3.32, .03);
  for (let i = 0; i < 10; i++) {
    const x = -3.48 + i * .65;
    piece(.49, .49, .035, deck, x, 1.96, 1.282);
    piece(.38, .36, .02, i % 4 === 1 ? glass : glow, x, 2, 1.308);
    piece(.017, .37, .024, steel, x - .03, 2, 1.327);
  }
  for (const x of [1.32, 1.96, 2.6, 3.24, 3.88]) piece(.49, .36, .042, glass, x, 2.94, 1.123);
  for (const x of [-5.62, -4.92, -4.25, 4.07, 4.78, 5.41, 5.96]) {
    piece(.043, .5, .052, mast, x, 1.51, 1.48);
  }
  for (const y of [1.51, 1.76]) {
    piece(1.63, .042, .049, mast, -4.96, y, 1.48);
    piece(2.04, .042, .049, mast, 5.02, y, 1.48);
  }
  piece(1.14, .61, .8, rust, -2.94, 2.78, .02);
  piece(1.21, .16, .86, deck, -2.94, 3.12, .02);
  piece(.085, 1.18, .085, mast, 2.2, 3.89, -.03);
  piece(.93, .047, .073, mast, 2.2, 4.09, -.03);
  piece(.14, .09, .11, glow, 2.2, 4.49, -.03);
  add(cyl(.17, .17, .04, 12), new THREE.MeshBasicMaterial({ color: '#8e3841' }), -5.38, 1.5, 1.51, ferry, { rot: [Math.PI / 2, 0, 0] });
  const name = canvasTex(256, 64, (c, w, h) => {
    c.fillStyle = '#e2e8e2'; c.font = 'bold 33px sans-serif'; c.textAlign = 'center';
    c.fillText('GREY HERON', w / 2, h * .69, w - 10);
  });
  add(new THREE.PlaneGeometry(2.62, .655), new THREE.MeshBasicMaterial({ map: name, transparent: true, depthWrite: false }),
    3.64, .79, 1.57, ferry);
}
