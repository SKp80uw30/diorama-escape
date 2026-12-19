/**
 * Construction Site: a two-storey concrete frame with no walls, on a dirt lot.
 *   generator (back right, ground)    -> 'generator' zone: takes the battery
 *   battery                           hidden behind the portable toilet (front right)
 *   cement mixer (front left)         -> 'chute' zone: fills the bucket once powered
 *   upper floor (height 2)            a hole with formwork -> 'formwork' zone: takes the concrete
 *   tower crane (back left corner)    -> 'craneBolt' zone at its base: takes the wrench
 *   wrench                            on the upper floor
 *   site gate (right edge)            -> 'gate' zone: takes the key the crane lowers
 */
const C = {
  dirt: '#c2aa70', dirtDark: '#9e8858', edge: '#71452e', concrete: '#c9bda9', concreteDark: '#a89c88', wet: '#857f74',
  steel: '#7f8b90', steelDark: '#51575c', rebar: '#a8502f', yellow: '#f5e050', yellowDark: '#d0a82a', orange: '#e08a5c',
  red: '#d9503c', green: '#7fb84f', blue: '#3f6ea5', wood: '#d8b878', woodDark: '#a87b4a', white: '#f3eddf',
  ink: '#2c3237', sand: '#dcc890', brick: '#c96b42', loo: '#6fa0c9', gold: '#e3c832', goldDark: '#b08420', off: '#463f38',
};
const DECK = 2.0;                                  // upper floor level
const B = { x0: -6.0, x1: 0.6, z0: -4.8, z1: 0.8 }; // building footprint
const HOLE = { x0: -2.8, x1: -1.6, z0: -2.2, z1: -1.0 };
const CRANE = { x: -7.3, z: -4.7, top: 6.0 };

export function build(ctx) {
  const { THREE, box, cyl, item, zone, mat, group, physics, part, tween, burst } = ctx;
  const Box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const Cyl = (rt, rb, h, seg = 10) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const flat = { shadow: false, occlude: false };
  const open = { occlude: false };

  ctx.slab(8.5, 5.6, C.dirt, C.edge);
  for (const [x, z, w] of [[3.2, 1.6, 2.4], [5.6, -1.2, 1.6], [-4.4, 4.6, 2.2], [1.8, 4.4, 1.8], [6.4, 4.8, 1.2]]) {
    box(w, 0.02, 0.25, C.dirtDark, x, 0.012, z, flat);   // tyre tracks
  }

  // --- the building: ground pad, columns, upper floor with a hole ----------------------
  const cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2;
  box(B.x1 - B.x0 + 0.4, 0.08, B.z1 - B.z0 + 0.4, C.concreteDark, cx, 0.04, cz, flat);
  for (const x of [B.x0 + 0.2, -2.7, B.x1 - 0.2]) {
    for (const z of [B.z0 + 0.2, -2.0, B.z1 - 0.2]) box(0.32, DECK - 0.2, 0.32, C.concrete, x, (DECK - 0.2) / 2, z, { solid: true });
  }
  const slabPiece = (x0, x1, z0, z1) => box(x1 - x0, 0.2, z1 - z0, C.concrete, (x0 + x1) / 2, DECK - 0.1, (z0 + z1) / 2, { solid: true });
  slabPiece(B.x0, HOLE.x0, B.z0, B.z1);
  slabPiece(HOLE.x1, B.x1, B.z0, B.z1);
  slabPiece(HOLE.x0, HOLE.x1, B.z0, HOLE.z0);
  slabPiece(HOLE.x0, HOLE.x1, HOLE.z1, B.z1);
  box(B.x1 - B.x0, 0.04, 0.04, C.concreteDark, cx, DECK - 0.2, B.z1, flat);
  // formwork: plywood under the hole and boards round it
  const hx = (HOLE.x0 + HOLE.x1) / 2, hz = (HOLE.z0 + HOLE.z1) / 2, hw = HOLE.x1 - HOLE.x0, hd = HOLE.z1 - HOLE.z0;
  box(hw + 0.3, 0.06, hd + 0.3, C.wood, hx, DECK - 0.23, hz, { solid: true });
  for (const [w, d, x, z] of [[hw + 0.2, 0.06, hx, HOLE.z0 - 0.03], [hw + 0.2, 0.06, hx, HOLE.z1 + 0.03], [0.06, hd, HOLE.x0 - 0.03, hz], [0.06, hd, HOLE.x1 + 0.03, hz]]) {
    box(w, 0.16, d, C.woodDark, x, DECK + 0.08, z, open);
  }
  for (const [x, z] of [[hx - 0.75, HOLE.z1 + 0.4], [hx + 0.75, HOLE.z0 - 0.4]]) {   // warning cones by the hole
    cyl(0.04, 0.16, 0.42, C.orange, x, DECK + 0.21, z, { occlude: false });
  }
  const patch = box(hw, 0.2, hd, C.wet, hx, DECK - 0.1, hz, { shadow: false, occlude: false });
  patch.visible = false;
  zone('formwork', [HOLE.x0, DECK - 0.3, HOLE.z0], [HOLE.x1, DECK + 1.6, HOLE.z1]);
  // unfinished columns with rebar on the upper floor (back edge)
  for (const x of [B.x0 + 0.2, -2.7, B.x1 - 0.2]) {
    box(0.32, 1.0, 0.32, C.concrete, x, DECK + 0.5, B.z0 + 0.2, open);
    for (const [dx, dz] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) {
      cyl(0.02, 0.02, 0.6, C.rebar, x + dx, DECK + 1.3, B.z0 + 0.2 + dz, open);
    }
  }
  // stairs up the right side of the building (decor; you carry things up by hand)
  for (let i = 0; i < 8; i++) box(0.36, 0.25 * (i + 1), 0.9, C.concreteDark, B.x1 + 2.6 - i * 0.36, 0.125 * (i + 1), B.z1 - 0.6, { solid: true });

  // --- tower crane (back left) -----------------------------------------------------------
  box(1.5, 0.4, 1.5, C.concreteDark, CRANE.x, 0.2, CRANE.z, { solid: true });
  for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) {
    box(0.08, CRANE.top - 0.4, 0.08, C.yellow, CRANE.x + dx, CRANE.top / 2 + 0.2, CRANE.z + dz, open);
  }
  for (let y = 0.9; y < CRANE.top; y += 0.7) {
    for (const [w, d, dz, dx] of [[0.5, 0.05, -0.25, 0], [0.5, 0.05, 0.25, 0], [0.05, 0.5, 0, -0.25], [0.05, 0.5, 0, 0.25]]) {
      box(w, 0.05, d, C.yellowDark, CRANE.x + dx, y, CRANE.z + dz, open);
    }
  }
  ctx.solid(0.6, CRANE.top, 0.6, CRANE.x, CRANE.top / 2, CRANE.z);
  // the loose bolt at the base (faces the open ground)
  const boltLight = part(Box(0.14, 0.14, 0.08), C.red, CRANE.x + 0.79, 0.3, CRANE.z + 0.4, group, { emissive: 0x801010 });
  part(Cyl(0.1, 0.1, 0.2, 6), C.steelDark, CRANE.x + 0.82, 0.25, CRANE.z, group).rotation.z = Math.PI / 2;
  const fixedWrench = new THREE.Group();
  part(Box(0.6, 0.08, 0.12), C.steel, 0.3, 0, 0, fixedWrench);
  fixedWrench.position.set(CRANE.x + 0.95, 0.25, CRANE.z);
  fixedWrench.rotation.z = -0.4;
  fixedWrench.visible = false;
  group.add(fixedWrench);
  zone('craneBolt', [CRANE.x + 0.6, 0, CRANE.z - 0.6], [B.x0 - 0.05, 3.4, CRANE.z + 0.8]);
  // slewing jib with trolley, cable and hook holding the key
  const head = new THREE.Group();
  head.position.set(CRANE.x, CRANE.top, CRANE.z);
  group.add(head);
  part(Box(0.7, 0.5, 0.7), C.yellowDark, 0, 0.25, 0, head);
  part(Box(0.6, 0.45, 0.6), C.white, -0.15, 0.75, 0, head);                     // cab
  part(Box(0.5, 0.25, 0.05), C.blue, -0.15, 0.8, 0.31, head);
  part(Box(5.6, 0.18, 0.3), C.yellow, 2.8, 0.45, 0, head);                       // jib (+x of the head)
  part(Box(1.6, 0.18, 0.3), C.yellow, -1.0, 0.45, 0, head);                      // counter-jib
  part(Box(0.7, 0.5, 0.5), C.concreteDark, -1.6, 0.2, 0, head);                  // counterweight
  for (let i = 0; i < 7; i++) part(Box(0.05, 0.3, 0.05), C.yellowDark, 0.4 + i * 0.8, 0.7, 0, head);
  const trolley = new THREE.Group();
  head.add(trolley);
  part(Box(0.35, 0.15, 0.4), C.steelDark, 0, 0.3, 0, trolley);
  const cable = part(Cyl(0.02, 0.02, 1, 4), C.ink, 0, 0, 0, trolley);
  const hook = new THREE.Group();
  trolley.add(hook);
  part(Box(0.26, 0.2, 0.26), C.yellowDark, 0, 0.1, 0, hook);
  part(new THREE.TorusGeometry(0.1, 0.03, 4, 8, Math.PI * 1.4), C.steelDark, 0, -0.1, 0, hook);
  const keyMesh = () => {
    const k = new THREE.Group();
    part(new THREE.TorusGeometry(0.18, 0.07, 6, 10), C.gold, -0.28, 0, 0, k);
    part(Box(0.6, 0.11, 0.11), C.gold, 0.15, 0, 0, k);
    part(Box(0.12, 0.22, 0.11), C.goldDark, 0.38, -0.12, 0, k);
    part(Box(0.1, 0.16, 0.11), C.goldDark, 0.2, -0.1, 0, k);
    return k;
  };
  const hangingKey = keyMesh();
  hangingKey.rotation.z = Math.PI / 2;
  hangingKey.position.y = -0.55;
  hook.add(hangingKey);
  // pose: the jib's heading (radians about y), trolley distance along the jib, cable length
  const START = { yaw: -Math.PI / 2, reach: 4.2, drop: 1.4 };              // jib points at the front-left of the lot
  const target = new THREE.Vector3(-3.8, 0, -2.0);                           // over the upper floor, beside the hole
  // lower until the hanging key is just above the floor (it is let go there, so it lands on the slab, never inside it)
  const END = { yaw: -Math.atan2(target.z - CRANE.z, target.x - CRANE.x), reach: Math.hypot(target.x - CRANE.x, target.z - CRANE.z), drop: CRANE.top - DECK - 1.1 };
  const pose = { ...START };
  function applyPose() {
    head.rotation.y = pose.yaw;
    trolley.position.x = pose.reach;
    cable.scale.y = pose.drop;
    cable.position.y = 0.25 - pose.drop / 2;
    hook.position.y = 0.25 - pose.drop - 0.2;
  }
  applyPose();

  // --- generator (back right) and the battery behind the portable toilet ------------------------
  const G = { x: 4.6, z: -3.6 };
  box(1.4, 0.9, 0.9, C.yellow, G.x, 0.5, G.z, { solid: true });
  box(1.5, 0.1, 1.0, C.ink, G.x, 0.05, G.z);
  box(0.5, 0.06, 0.5, C.ink, G.x - 0.25, 0.98, G.z);                          // battery tray
  cyl(0.06, 0.06, 0.5, C.steelDark, G.x + 0.5, 1.2, G.z - 0.25);              // exhaust
  const genLight = part(Box(0.14, 0.14, 0.04), C.red, G.x + 0.4, 0.7, G.z + 0.46, group, { emissive: 0x801010 });
  const genBattery = part(Box(0.42, 0.3, 0.3), C.ink, G.x - 0.25, 1.16, G.z, group);
  genBattery.visible = false;
  zone('generator', [G.x - 0.75, 0.9, G.z - 0.5], [G.x + 0.75, 3.4, G.z + 0.5]);
  const L = { x: 5.4, z: 3.4 };
  box(1.1, 2.2, 1.1, C.loo, L.x, 1.1, L.z, { solid: true });
  box(1.2, 0.12, 1.2, C.white, L.x, 2.26, L.z);
  box(0.04, 1.7, 0.7, C.blue, L.x + 0.56, 0.95, L.z);                         // door (faces the camera)
  box(0.05, 0.1, 0.1, C.white, L.x + 0.58, 1.0, L.z + 0.25);
  const battery = new THREE.Group();
  part(Box(0.42, 0.3, 0.3), C.ink, 0, 0, 0, battery);
  part(Box(0.08, 0.06, 0.08), C.red, -0.12, 0.18, 0, battery);
  part(Box(0.08, 0.06, 0.08), C.steel, 0.12, 0.18, 0, battery);
  part(Box(0.43, 0.08, 0.31), C.yellow, 0, 0.02, 0, battery);
  battery.position.set(4.5, 0.16, 2.5);
  item(battery, { tag: 'battery', shape: { box: [0.42, 0.32, 0.3] }, mass: 1.2, soft: true });

  // power cable from the generator to the mixer (along the ground)
  ctx.rod([G.x - 0.7, 0.05, G.z + 0.3], [1.4, 0.05, 2.0], 0.03, C.ink);
  ctx.rod([1.4, 0.05, 2.0], [-3.0, 0.05, 2.6], 0.03, C.ink);

  // --- cement mixer (front left) --------------------------------------------------------------
  const M = { x: -3.9, z: 3.2 };
  box(1.4, 0.5, 0.9, C.red, M.x, 0.35, M.z, { solid: true });
  for (const dz of [-0.5, 0.5]) part(Cyl(0.28, 0.28, 0.12, 10), C.ink, M.x - 0.4, 0.28, M.z + dz, group).rotation.x = Math.PI / 2;
  const drum = new THREE.Group();
  drum.position.set(M.x, 1.25, M.z);
  drum.rotation.z = -0.55;                                                       // tilted toward the chute
  group.add(drum);
  part(Cyl(0.35, 0.6, 0.6, 12), C.orange, 0, 0.3, 0, drum);
  part(Cyl(0.6, 0.45, 0.5, 12), C.orange, 0, -0.25, 0, drum);
  for (let i = 0; i < 4; i++) {
    const fin = part(Box(0.05, 0.9, 0.08), C.red, 0, 0, 0, drum);
    const a = (i * Math.PI) / 2;
    fin.position.set(Math.cos(a) * 0.56, 0, Math.sin(a) * 0.56);
  }
  ctx.solid(1.2, 1.2, 1.2, M.x, 1.2, M.z);
  const chuteEnd = new THREE.Vector3(M.x + 1.35, 1.25, M.z);
  ctx.rod([M.x + 0.45, 1.75, M.z], [chuteEnd.x, chuteEnd.y, chuteEnd.z], 0.09, C.steelDark);
  zone('chute', [chuteEnd.x - 0.5, 0, M.z - 0.5], [chuteEnd.x + 0.5, 3.4, M.z + 0.5]);
  box(1.0, 0.02, 1.0, C.wet, chuteEnd.x, 0.02, M.z, flat);                     // splashes under the chute

  // --- the bucket and the wrench ----------------------------------------------------------------
  const bucket = new THREE.Group();
  part(Cyl(0.26, 0.2, 0.46, 10), C.steel, 0, 0, 0, bucket, undefined).material = mat(C.steel);
  const bucketIn = part(Cyl(0.23, 0.23, 0.04, 10), C.wet, 0, 0.18, 0, bucket);
  bucketIn.visible = false;
  part(new THREE.TorusGeometry(0.24, 0.025, 4, 10, Math.PI), C.steelDark, 0, 0.23, 0, bucket);
  bucket.position.set(-0.6, 0.31, 0.1);
  item(bucket, { tag: 'bucket', shape: { box: [0.5, 0.48, 0.5] }, mass: 0.8, soft: true, upright: true });

  const wrench = new THREE.Group();
  part(Box(0.7, 0.08, 0.13), C.steel, 0, 0, 0, wrench);
  part(Box(0.16, 0.09, 0.3), C.steel, 0.38, 0, 0, wrench);
  part(Box(0.24, 0.1, 0.15), C.red, -0.18, 0, 0, wrench);
  wrench.position.set(-0.9, DECK + 0.06, -3.7);
  wrench.rotation.y = 0.6;
  item(wrench, { tag: 'wrench', shape: { box: [0.7, 0.12, 0.3] }, mass: 0.6, soft: true });

  // --- site dressing --------------------------------------------------------------------------
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(0.5, 0.25, 0.25, C.brick, 1.6 + i * 0.52, 0.14 + j * 0.27, -4.4, { solid: j === 0 });
  box(1.7, 0.12, 0.6, C.woodDark, 2.1, 0.06, -4.4);
  ctx.sphere(1.0, C.sand, -0.6, 0.0, 4.2, { scale: [1.3, 0.5, 1], detail: 1 });          // sand pile
  for (const x of [2.6, 3.8]) box(0.08, 0.7, 0.9, C.woodDark, x, 0.35, 0.9, open);       // sawhorses + plank
  box(1.9, 0.08, 0.3, C.wood, 3.2, 0.74, 0.9, { solid: true });
  for (const [x, z, c] of [[1.2, 2.9, C.yellow], [6.6, 1.8, C.white]]) {                   // hard hats
    part(new THREE.SphereGeometry(0.2, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), c, x, 0.02, z, group);
    part(Cyl(0.26, 0.26, 0.03, 10), c, x, 0.03, z, group);
  }
  // a wheelbarrow
  box(0.9, 0.3, 0.6, C.green, -1.8, 0.45, 4.3, { solid: true });
  part(Cyl(0.18, 0.18, 0.08, 10), C.ink, -1.3, 0.18, 4.3, group).rotation.x = Math.PI / 2;
  for (const dz of [-0.2, 0.2]) box(0.6, 0.05, 0.05, C.steelDark, -2.45, 0.55, 4.3 + dz, open);

  // --- site fence along the back and the right, with the gate --------------------------------
  const fence = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 1.4)), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    for (let i = 0; i <= n; i++) box(0.08, 1.3, 0.08, C.steelDark, x0 + ((x1 - x0) * i) / n, 0.65, z0 + ((z1 - z0) * i) / n, open);
    for (const y of [0.25, 1.25]) box(alongX ? len : 0.04, 0.05, alongX ? 0.04 : len, C.steel, (x0 + x1) / 2, y, (z0 + z1) / 2, open);
    box(alongX ? len : 0.02, 0.9, alongX ? 0.02 : len, C.orange, (x0 + x1) / 2, 0.75, (z0 + z1) / 2, { shadow: false, occlude: false });
    ctx.solid(alongX ? len : 0.12, 1.3, alongX ? 0.12 : len, (x0 + x1) / 2, 0.65, (z0 + z1) / 2);
  };
  fence(-5.9, -5.35, 8.1, -5.35);
  fence(8.1, -5.35, 8.1, -1.1);
  fence(8.1, 1.1, 8.1, 5.3);
  const leaves = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(8.1, 0, side * 1.1);
    group.add(pivot);
    part(Box(0.06, 1.3, 1.05), C.steelDark, 0, 0.7, -side * 0.55, pivot);
    part(Box(0.05, 0.9, 0.95), C.yellow, 0, 0.75, -side * 0.55, pivot);
    return { pivot, side };
  });
  const gateBody = ctx.solid(0.2, 1.4, 2.2, 8.1, 0.7, 0);
  const padlock = part(Box(0.24, 0.32, 0.4), C.gold, 7.98, 0.85, 0, group);
  box(1.4, 0.02, 2.0, C.dirtDark, 7.3, 0.02, 0, flat);
  zone('gate', [6.5, 0, -1.0], [8.0, 3.4, 1.0]);

  // --- behaviour --------------------------------------------------------------------------------
  let powered = false, smoke = 0;
  const fx = {
    powerOn() {
      powered = true;
      genBattery.visible = true;
      genLight.material = mat(C.green, { emissive: 0x206010 });
      burst(G.x, 1.2, G.z, [C.yellow, C.white], 10, 0.8);
    },
    fill(_, __, ev) {
      ev.item.tag = 'concrete';                       // the same bucket, now full
      bucketIn.visible = true;
      burst(chuteEnd.x, 1.0, chuteEnd.z, [C.wet, C.concrete], 12, 0.6);
    },
    pour() {
      patch.visible = true;
      patch.scale.y = 0.05;
      tween(1.2, (e) => { patch.scale.y = Math.max(0.05, e); }, () => { patch.material = mat(C.concrete); });
      burst(hx, DECK + 0.2, hz, [C.wet, C.concrete], 14, 0.9);
    },
    fixCrane() {
      fixedWrench.visible = true;
      boltLight.material = mat(C.green, { emissive: 0x206010 });
      tween(0.6, (e, k) => { fixedWrench.rotation.z = -0.4 + Math.sin(k * Math.PI) * 0.8; });
    },
    craneDrop() {
      const from = { ...pose };
      let dYaw = END.yaw - from.yaw;
      dYaw = Math.atan2(Math.sin(dYaw), Math.cos(dYaw));
      // swing and run the trolley out, then lower the hook, let go of the key, raise the hook
      tween(2.4, (e) => { pose.yaw = from.yaw + dYaw * e; pose.reach = from.reach + (END.reach - from.reach) * e; applyPose(); }, () => {
        tween(1.4, (e) => { pose.drop = from.drop + (END.drop - from.drop) * e; applyPose(); }, () => {
          const p = new THREE.Vector3();
          hangingKey.getWorldPosition(p);
          hangingKey.visible = false;
          const key = keyMesh();
          key.position.copy(p);
          item(key, { tag: 'key', shape: { box: [0.75, 0.24, 0.24] }, mass: 0.5, soft: true, velocity: [0.3, 0.5, 0.3] });
          tween(1.4, (e) => { pose.drop = END.drop - (END.drop - 1.4) * e; applyPose(); }, null, 0.3);
        });
      }, 0.6);
    },
    openGate() {
      padlock.visible = false;
      physics.removeStatic(gateBody);
      tween(0.9, (e) => { for (const { pivot, side } of leaves) pivot.rotation.y = side * e * 1.75; });
    },
  };

  function update(dt, t) {
    if (powered) {
      drum.rotation.y += dt * 2.5;
      smoke += dt;
      if (smoke > 0.7) { smoke = 0; burst(G.x + 0.5, 1.5, G.z - 0.25, [C.steel, C.concreteDark], 3, 0.25); }
    }
    hook.rotation.y = Math.sin(t * 0.8) * 0.15;                // the hook turns a little in the wind
  }

  return { update, fx };
}
