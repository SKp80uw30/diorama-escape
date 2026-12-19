/**
 * Elevator Escape: a freight lift car, cut away at the front and right.
 *   left wall (-x)   four coloured buttons ('btn-<colour>' zones) and the note
 *                    with the code; a row of lamps shows progress
 *   back wall (-z)   the doors, then to their right the override keyswitch
 *                    ('override' zone) and a screwed-on service panel
 *   floor            'floor' zone: a removed panel dropped here reveals the key
 *   rubber mallet    on the floor, used to press the buttons
 */
import { BUTTONS, CODE } from './puzzle.js';

const C = {
  floor: '#51575c', floorLine: '#3b4449', edge: '#2c3237', wall: '#9ba7ab', wallDark: '#7f8b90', trim: '#c7d3d8',
  steel: '#c7d3d8', steelDark: '#606b70', ink: '#20282c', white: '#f3eddf', warm: '#fff3a8', off: '#463f38',
  red: '#d9503c', yellow: '#f5e050', green: '#7fb84f', blue: '#6fa0c9', wood: '#b97d55', rubber: '#2c3237',
  gold: '#e3c832', goldDark: '#b08420', hall: '#efe0b8', cable: '#2c231e',
};
const HX = 3.8, HZ = 3.0, WALL = 3.6, T = 0.5;      // car half-size, wall height, back-wall thickness
const BACK = -HZ + T;                                // inner face of the back wall
const LEFT = -HX + 0.2;                              // inner face of the left wall
const DOOR = { x0: -1.1, x1: 1.1, h: 2.6 };
const HOLE = { x0: 2.5, x1: 3.5, y0: 0.7, y1: 1.7 };    // the loose panel's opening (right of the doors, in the light)
const KEYSWITCH = { x: 1.75, y: 1.35 };

export function build(ctx) {
  const { THREE, box, cyl, item, zone, mat, group, physics, part, tween, burst } = ctx;
  const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cyl = (rt, rb, h, seg = 12) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const flat = { shadow: false, occlude: false };
  const open = { occlude: false };

  ctx.slab(HX, HZ, C.floor, C.edge);
  for (let x = -HX + 0.8; x < HX; x += 0.8) box(0.03, 0.01, HZ * 2, C.floorLine, x, 0.005, 0, flat);
  for (let z = -HZ + 0.8; z < HZ; z += 0.8) box(HX * 2, 0.01, 0.03, C.floorLine, 0, 0.005, z, flat);
  box(HX * 2, 0.06, 0.08, C.trim, 0, 0.03, HZ - 0.04, flat);              // threshold strips on the open sides
  box(0.08, 0.06, HZ * 2, C.trim, HX - 0.04, 0.03, 0, flat);

  // --- back wall, built round the doorway and the panel opening ------------------------------
  const bz = -HZ + T / 2;
  const wallPiece = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, T, C.wall, (x0 + x1) / 2, (y0 + y1) / 2, bz, { solid: true });
  wallPiece(-HX, DOOR.x0, 0, WALL);
  wallPiece(DOOR.x0, DOOR.x1, DOOR.h, WALL);
  wallPiece(DOOR.x1, HOLE.x0, 0, WALL);
  wallPiece(HOLE.x0, HOLE.x1, 0, HOLE.y0);
  wallPiece(HOLE.x0, HOLE.x1, HOLE.y1, WALL);
  wallPiece(HOLE.x1, HX, 0, WALL);
  box(HOLE.x1 - HOLE.x0, HOLE.y1 - HOLE.y0, 0.05, C.ink, (HOLE.x0 + HOLE.x1) / 2, (HOLE.y0 + HOLE.y1) / 2, -HZ + 0.03, flat); // dark cavity
  box(DOOR.x1 - DOOR.x0 + 0.3, 0.12, 0.08, C.steelDark, 0, DOOR.h + 0.06, BACK + 0.04, open);
  for (const x of [DOOR.x0 - 0.06, DOOR.x1 + 0.06]) box(0.12, DOOR.h, 0.08, C.steelDark, x, DOOR.h / 2, BACK + 0.04, open);
  // the landing beyond the doors (seen once they open)
  box(DOOR.x1 - DOOR.x0, DOOR.h, 0.05, C.hall, 0, DOOR.h / 2, -HZ + 0.03, { mat: mat(C.hall, { emissive: 0x403820 }), shadow: false, occlude: false });
  const leaves = [-1, 1].map((side) => {
    const g = new THREE.Group();
    g.position.set(side * 0.55, DOOR.h / 2, BACK - 0.1);
    group.add(g);
    part(Box(1.1, DOOR.h, 0.08), C.steel, 0, 0, 0, g);
    part(Box(0.04, DOOR.h, 0.09), C.steelDark, -side * 0.53, 0, 0.01, g);
    return { g, side };
  });
  const doorBody = ctx.solid(DOOR.x1 - DOOR.x0, DOOR.h, T, 0, DOOR.h / 2, bz);
  // floor indicator above the doors
  box(1.2, 0.3, 0.05, C.ink, 0, DOOR.h + 0.45, BACK + 0.03, open);
  const indicator = [0, 1, 2, 3, 4].map((i) => part(Box(0.14, 0.14, 0.04), C.off, -0.4 + i * 0.2, DOOR.h + 0.45, BACK + 0.06, group));
  indicator[2].material = mat(C.red, { emissive: 0x801010 });

  // override keyswitch to the right of the doors
  box(0.6, 0.8, 0.05, C.steel, KEYSWITCH.x, KEYSWITCH.y, BACK + 0.03, open);
  part(Cyl(0.13, 0.13, 0.06), C.goldDark, KEYSWITCH.x, KEYSWITCH.y + 0.1, BACK + 0.07, group).rotation.x = Math.PI / 2;
  part(Box(0.04, 0.12, 0.04), C.ink, KEYSWITCH.x, KEYSWITCH.y + 0.1, BACK + 0.1, group);
  const overrideLamp = part(Box(0.2, 0.1, 0.04), C.red, KEYSWITCH.x, KEYSWITCH.y - 0.22, BACK + 0.07, group, { emissive: 0x801010 });
  const turnedKey = new THREE.Group();
  turnedKey.position.set(KEYSWITCH.x, KEYSWITCH.y + 0.1, BACK + 0.2);
  part(Box(0.12, 0.12, 0.25), C.gold, 0, 0, 0, turnedKey);
  part(new THREE.TorusGeometry(0.12, 0.04, 5, 10), C.gold, 0, 0, 0.2, turnedKey);
  turnedKey.visible = false;
  group.add(turnedKey);
  zone('override', [KEYSWITCH.x - 0.6, 0.1, BACK], [KEYSWITCH.x + 0.6, 3.4, BACK + 0.9]);

  // the screwed-on panel to the left of the doors
  const pw = HOLE.x1 - HOLE.x0, ph = HOLE.y1 - HOLE.y0, px = (HOLE.x0 + HOLE.x1) / 2, py = (HOLE.y0 + HOLE.y1) / 2;
  // a yellow-and-black hazard frame so the service panel stands out
  for (const [w, h, x, y] of [[pw + 0.24, 0.1, px, HOLE.y1 + 0.05], [pw + 0.24, 0.1, px, HOLE.y0 - 0.05], [0.1, ph, HOLE.x0 - 0.07, py], [0.1, ph, HOLE.x1 + 0.07, py]]) {
    box(w, h, 0.04, C.yellow, x, y, BACK + 0.02, open);
  }
  for (let i = 0; i < 4; i++) box(0.12, 0.1, 0.05, C.ink, HOLE.x0 - 0.02 + i * 0.36, HOLE.y1 + 0.05, BACK + 0.025, open);
  const panelMesh = () => {
    const g = new THREE.Group();
    part(Box(pw - 0.04, ph - 0.04, 0.1), C.wallDark, 0, 0, 0, g);
    for (const y of [-0.25, 0, 0.25]) part(Box(pw - 0.3, 0.04, 0.11), C.wall, 0, y, 0, g);   // vent slots
    return g;
  };
  const screwed = panelMesh();
  screwed.position.set(px, py, BACK - 0.06);
  group.add(screwed);
  const screws = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) =>
    part(Cyl(0.04, 0.04, 0.05, 6), C.steelDark, px + sx * (pw / 2 - 0.1), py + sy * (ph / 2 - 0.1), BACK, group));
  screws.forEach((s) => { s.rotation.x = Math.PI / 2; });
  const screwedBody = ctx.solid(pw, ph, 0.12, px, py, BACK - 0.06);
  zone('floor', [-HX + 0.4, 0, BACK + 0.2], [HX - 0.2, 0.6, HZ - 0.2]);

  // --- left wall: buttons, note, progress lamps, phone -----------------------------------
  box(0.2, WALL, HZ * 2, C.wall, -HX + 0.1, WALL / 2, 0, { solid: true });
  for (const y of [0.95, 1.0]) box(0.06, 0.04, HZ * 2 - 1.2, y === 1.0 ? C.steel : C.steelDark, LEFT + 0.08, y, 0.4, open);   // handrail
  const BZ = (i) => -1.95 + i * 0.95;                // button z positions (right to left as seen from the room)
  box(0.05, 0.75, 4.0, C.steel, LEFT + 0.03, 1.5, BZ(1.5), open);
  const buttons = {};
  BUTTONS.forEach((color, i) => {
    const b = part(Cyl(0.2, 0.2, 0.12), C[color], LEFT + 0.11, 1.5, BZ(i), group);
    b.rotation.z = Math.PI / 2;
    part(Cyl(0.25, 0.25, 0.04), C.steelDark, LEFT + 0.06, 1.5, BZ(i), group).rotation.z = Math.PI / 2;
    buttons[color] = b;
    // reaches below the floor so a landing bounce never leaves and re-enters it
    zone(`btn-${color}`, [LEFT, -0.5, BZ(i) - 0.4], [LEFT + 1.4, 3.4, BZ(i) + 0.4]);
  });
  // the note: three coloured squares in order, on a white card above the buttons
  box(0.03, 0.55, 1.2, C.white, LEFT + 0.03, 2.45, BZ(1.5), open);
  // seen from the room, z runs right-to-left on this wall, so the first colour sits at the highest z
  const readZ = (i) => BZ(1.5) + 0.36 - i * 0.36;
  CODE.forEach((color, i) => box(0.04, 0.26, 0.26, C[color], LEFT + 0.05, 2.45, readZ(i), open));
  box(0.04, 0.06, 0.12, C.red, LEFT + 0.04, 2.76, BZ(1.5) + 0.5, open);       // a bit of tape
  // progress lamps under the note
  const lamps = CODE.map((_, i) => part(Box(0.05, 0.12, 0.2), C.off, LEFT + 0.05, 2.0, readZ(i), group));
  // emergency phone box
  box(0.12, 0.6, 0.45, C.red, LEFT + 0.06, 1.7, 2.2, open);
  box(0.13, 0.2, 0.3, C.ink, LEFT + 0.08, 1.75, 2.2, open);

  // ceiling strip and the cables of the shaft above
  box(HX * 2, 0.12, 0.6, C.steelDark, 0, WALL + 0.06, BACK + 0.3, open);
  const strip = box(3.0, 0.06, 0.2, C.warm, 0, WALL - 0.03, BACK + 0.45, { mat: mat(C.warm, { emissive: 0x605530 }), shadow: false, occlude: false });
  for (const x of [-0.5, 0, 0.5]) cyl(0.03, 0.03, 1.6, C.cable, x, WALL + 0.9, BACK + 0.3, open);
  box(1.6, 0.2, 0.3, C.steelDark, 0, WALL + 0.2, BACK + 0.3, open);

  // --- the rubber mallet ---------------------------------------------------------------------
  const mallet = new THREE.Group();
  part(Box(0.7, 0.08, 0.08), C.wood, 0, 0, 0, mallet);
  part(Cyl(0.15, 0.15, 0.42, 10), C.rubber, 0.36, 0, 0, mallet);
  mallet.position.set(1.8, 0.16, 1.6);
  mallet.rotation.y = 0.5;
  item(mallet, { tag: 'mallet', shape: { box: [0.8, 0.3, 0.42] }, mass: 0.8, soft: true });

  // --- behaviour ------------------------------------------------------------------------------
  const keyMesh = () => {
    const k = new THREE.Group();
    part(new THREE.TorusGeometry(0.17, 0.07, 6, 10), C.gold, -0.28, 0, 0, k);
    part(Box(0.6, 0.11, 0.11), C.gold, 0.15, 0, 0, k);
    part(Box(0.12, 0.22, 0.11), C.goldDark, 0.38, -0.12, 0, k);
    part(Box(0.3, 0.14, 0.12), C.red, -0.28, 0.0, 0, k);   // red OVERRIDE tag
    return k;
  };
  let flicker = 0;
  const fx = {
    press(color, state) {
      const b = buttons[color];
      b.material = mat(C[color], { emissive: 0x606060 });
      tween(0.35, (e, k) => { b.position.x = LEFT + 0.11 - Math.sin(k * Math.PI) * 0.06; }, () => { b.material = mat(C[color]); });
      lamps.forEach((l, i) => { l.material = state.flags[`s${i + 1}`] ? mat(C.warm, { emissive: 0x806a20 }) : mat(C.off); });
    },
    buzz(color) {
      const b = buttons[color];
      tween(0.35, (e, k) => { b.position.x = LEFT + 0.11 - Math.sin(k * Math.PI) * 0.06; });
      lamps.forEach((l) => { l.material = mat(C.red, { emissive: 0x801010 }); });
      tween(0, null, () => lamps.forEach((l) => { l.material = mat(C.off); }), 0.6);
    },
    unlock() {
      // the four screws pop out and the panel can be lifted out of its opening
      for (const s of screws) {
        const p = s.position.clone();
        tween(0.5, (e, k) => { s.position.set(p.x, p.y + Math.sin(k * Math.PI) * 0.2 - k * p.y, p.z + e * 0.6); }, () => ctx.remove(s));
      }
      ctx.remove(screwed);
      physics.removeStatic(screwedBody);
      const loose = panelMesh();
      loose.position.set(px, py + 0.02, BACK - 0.06);
      item(loose, { tag: 'panel', shape: { box: [pw - 0.04, ph - 0.04, 0.1] }, mass: 1, soft: true, upright: true });
    },
    panelOff() {
      const key = keyMesh();
      key.position.set(px, HOLE.y0 + 0.12, -HZ + 0.25);
      item(key, { tag: 'key', shape: { box: [0.75, 0.24, 0.24] }, mass: 0.4, soft: true, velocity: [0, 0.4, 0.8] });
      burst(px, py, BACK, [C.steel, C.white], 8, 0.5);
    },
    openDoors() {
      turnedKey.visible = true;
      tween(0.4, (e) => { turnedKey.rotation.z = -e * Math.PI / 2; });
      overrideLamp.material = mat(C.green, { emissive: 0x206010 });
      indicator.forEach((l) => { l.material = mat(C.green, { emissive: 0x206010 }); });
      physics.removeStatic(doorBody);
      tween(1.2, (e) => { for (const { g, side } of leaves) g.position.x = side * (0.55 + e * 1.05); }, null, 0.5);
    },
  };

  function update(dt, t) {
    // the stuck lift: the ceiling light flickers now and then
    flicker += dt;
    strip.visible = !(Math.sin(t * 7.3) > 0.97 || (flicker % 5 > 4.6 && flicker % 5 < 4.75));
  }

  return { update, fx };
}
