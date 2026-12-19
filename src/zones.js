import * as THREE from 'three';
import { VENUE } from './spec.js';
import { createPalmPlant } from './venue.js';

// Dedicated 3-Court Event Zoning Module (Court 1 Seating · Court 2 Food + Booth #1 · Court 3 Registration + Sun-Kissed Booth #2 + Entry Arch)
// Keeps original `240 Seated` / `Mingling` / `Cloth` / `Lanterns` / 4 themes 100% untouched!

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function finalize(canvas, clamp = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  if (clamp) {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  }
  return t;
}

export function buildZones() {
  const root = new THREE.Group();
  root.name = 'zones-3court-root';
  const yFloor = VENUE.stepRise; // Courts 2 & 3 sit cleanly on upper concrete slab (Y = 0.18 m)

  const redrawFns = [];
  const regTex = (w, h, fn) => {
    const [c, ctx] = makeCanvas(w, h);
    const t = finalize(c, true);
    const draw = () => { fn(ctx, w, h); t.needsUpdate = true; };
    draw();
    redrawFns.push(draw);
    return t;
  };

  // --- Shared signage textures ---
  const entryHeaderTex = regTex(1024, 160, (ctx, w, h) => {
    ctx.fillStyle = '#151413'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(230,161,74,0.75)'; ctx.lineWidth = 4; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#e6a14a'; ctx.textAlign = 'center';
    ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('SPECANCIENS  ·  ST. PETER’S ENGINEERING COLLEGE', w / 2, 50);
    ctx.fillStyle = '#eee9de'; ctx.font = '700 72px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('WELCOME HOME  ·  NOSTALGIA', w / 2, 126);
  });

  const foodFasciaTex = regTex(1024, 140, (ctx, w, h) => {
    ctx.fillStyle = '#5c1f24'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e6a14a'; ctx.lineWidth = 4; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#f4ebd7'; ctx.textAlign = 'center';
    ctx.font = '700 76px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('FOOD COURT  ·  CHAI & BITES', w / 2, 92);
    ctx.fillStyle = '#e6a14a'; ctx.font = '600 16px "Space Grotesk", sans-serif';
    ctx.fillText('COURT 02  ·  ALUMNI LOUNGE & REFRESHMENTS', w / 2, 122);
  });

  const regFrontTex = regTex(768, 256, (ctx, w, h) => {
    ctx.fillStyle = '#181615'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(234,229,218,0.4)'; ctx.lineWidth = 4; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#e6a14a'; ctx.textAlign = 'center';
    ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('COURT 03  ·  START HERE', w / 2, 68);
    ctx.fillStyle = '#eee9de'; ctx.font = '700 84px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('REGISTRATION', w / 2, 158);
    ctx.fillStyle = 'rgba(234,229,218,0.78)'; ctx.font = '500 20px "Space Grotesk", sans-serif';
    ctx.fillText('CHECK-IN  ·  BATCH BADGES  ·  WELCOME KIT', w / 2, 206);
  });

  const booth1Tex = regTex(768, 640, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d5'; ctx.fillRect(0, 0, w, h);
    // Warm architectural oxblood arch backdrop
    ctx.fillStyle = '#5c1f24';
    ctx.beginPath();
    ctx.moveTo(86, h); ctx.lineTo(86, 220);
    ctx.arc(w / 2, 220, w / 2 - 86, Math.PI, 0, false);
    ctx.lineTo(w - 86, h); ctx.closePath(); ctx.fill();
    // Hairline inner gold-amber arch
    ctx.strokeStyle = '#e6a14a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(116, h); ctx.lineTo(116, 226);
    ctx.arc(w / 2, 226, w / 2 - 116, Math.PI, 0, false);
    ctx.lineTo(w - 116, h); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#e6a14a';
    ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('COURT 02  ·  SIGNATURE BOOTH', w / 2, 198);
    ctx.fillStyle = '#f5efe2'; ctx.font = '700 132px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 342);
    ctx.fillStyle = 'rgba(245,239,226,0.88)'; ctx.font = '500 22px "Space Grotesk", sans-serif';
    ctx.fillText('WE GRADUATED. WE NEVER LEFT.', w / 2, 398);
    ctx.fillStyle = '#e6a14a'; ctx.font = '600 16px "Space Grotesk", sans-serif';
    ctx.fillText('SPECANCIENS  ·  ST. PETER’S  ·  EST. ALUMNI', w / 2, 444);
  });

  const booth2SignTex = regTex(640, 140, (ctx, w, h) => {
    ctx.fillStyle = '#f2e8d6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5c4329'; ctx.lineWidth = 5; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#4e1f22'; ctx.textAlign = 'center';
    ctx.font = '700 66px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('CLASS OF ALWAYS', w / 2, 86);
    ctx.fillStyle = '#9c5132'; ctx.font = '600 17px "Space Grotesk", sans-serif';
    ctx.fillText('SUN-KISSED BOOTH  ·  #WeNeverLeft', w / 2, 118);
  });

  // Subtle painted floor zone plaques (tiny, editorial — makes Court 1 / 2 / 3 instantly readable!)
  const makeFloorLabel = (text, sub, wM, hM) => {
    const t = regTex(512, 128, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(24,22,20,0.72)'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#e6a14a'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#f2ece0'; ctx.textAlign = 'center';
      ctx.font = '700 44px "Bebas Neue", Impact, sans-serif'; ctx.fillText(text, w / 2, 62);
      ctx.fillStyle = '#e6a14a'; ctx.font = '600 20px "Space Grotesk", sans-serif'; ctx.fillText(sub, w / 2, 102);
    });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(wM, hM),
      new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    return m;
  };

  // Floor court divider strips between Court 2 & Court 3 (Z = 31.5)
  const divStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(VENUE.width - 1.2, 0.08),
    new THREE.MeshBasicMaterial({ color: 0x6e2a29 })
  );
  divStrip.rotation.x = -Math.PI / 2;
  divStrip.position.set(0, yFloor + 0.008, 31.5);
  root.add(divStrip);

  // Subtle court zone labels on concrete floor
  const l1 = makeFloorLabel('COURT 01 · SEATING', 'FACING STAGE · ~160 SEATS', 3.4, 0.85);
  l1.position.set(0, 0.015, 22.15);
  root.add(l1);
  const l2 = makeFloorLabel('COURT 02 · SOCIAL HUB', '← BOOTH #1  |  FOOD COURT →', 3.4, 0.85);
  l2.position.set(0, yFloor + 0.016, 24.3);
  root.add(l2);
  const l3 = makeFloorLabel('COURT 03 · SUNLIT ENTRY', '← SUN-KISSED  |  REGISTRATION →', 3.4, 0.85);
  l3.position.set(0, yFloor + 0.016, 32.8);
  root.add(l3);

  // =========================================================================
  // 1. COURT 1 — COMPACT SEATING (~160 chairs strictly inside Court 1, Z=10.6..21.0!)
  // =========================================================================
  const seatGeo = new THREE.BoxGeometry(0.45, 0.04, 0.43);
  const backGeo = new THREE.BoxGeometry(0.44, 0.42, 0.045);
  const legGeo  = new THREE.BoxGeometry(0.04, 0.44, 0.04);
  const cMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.62 });
  const lMat = new THREE.MeshStandardMaterial({ color: 0xd8d0bf, roughness: 0.68 });
  const rowsSpec = [];
  for (let r = 0; r < 10; r++) {
    const z = 10.4 + r * 1.12;
    for (let c = 0; c < 8; c++) {
      rowsSpec.push({ x: -1.45 - c * 0.68, z });
      rowsSpec.push({ x:  1.45 + c * 0.68, z });
    }
  }
  const cCount = rowsSpec.length; // 160 chairs strictly inside Court 1!
  const seats = new THREE.InstancedMesh(seatGeo, cMat, cCount);
  const backs = new THREE.InstancedMesh(backGeo, cMat, cCount);
  const legs  = new THREE.InstancedMesh(legGeo, lMat, cCount * 4);
  seats.castShadow = true; seats.receiveShadow = true; backs.castShadow = true;
  const dm = new THREE.Object3D();
  dm.rotation.order = 'YXZ';
  let li = 0;
  rowsSpec.forEach((c, i) => {
    dm.position.set(c.x, 0.44, c.z); dm.rotation.set(0, Math.PI, 0); dm.updateMatrix();
    seats.setMatrixAt(i, dm.matrix);
    dm.position.set(c.x, 0.67, c.z + 0.2); dm.rotation.set(0.1, Math.PI, 0); dm.updateMatrix();
    backs.setMatrixAt(i, dm.matrix);
    for (const [ox, oz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
      dm.position.set(c.x + ox, 0.22, c.z + oz); dm.rotation.set(0, Math.PI, 0); dm.updateMatrix();
      legs.setMatrixAt(li++, dm.matrix);
    }
  });
  seats.instanceMatrix.needsUpdate = true;
  backs.instanceMatrix.needsUpdate = true;
  legs.instanceMatrix.needsUpdate = true;
  root.add(seats, backs, legs);

  // =========================================================================
  // 2. COURT 2 (LEFT) — PHOTO BOOTH #1: "SIGNATURE ARCH BOOTH" (10 × 8 ft)
  // =========================================================================
  const b1 = new THREE.Group();
  b1.name = 'photo-booth-1';
  const darkFrame = new THREE.MeshStandardMaterial({ color: 0x201b19, roughness: 0.8 });
  const warmWood  = new THREE.MeshStandardMaterial({ color: 0x9b6e42, roughness: 0.78 });
  const terraMat  = new THREE.MeshStandardMaterial({ color: 0xa84f34, roughness: 0.88 });
  const ivoryMat  = new THREE.MeshStandardMaterial({ color: 0xefe6d5, roughness: 0.9 });

  // Main curved-arch printed board (2.5m × 2.4m)
  const b1Board = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 2.42, 0.12),
    [ivoryMat, ivoryMat, ivoryMat, ivoryMat, new THREE.MeshStandardMaterial({ map: booth1Tex, roughness: 0.9 }), ivoryMat]
  );
  b1Board.position.y = 1.21;
  b1Board.castShadow = true;
  b1.add(b1Board);

  // Offset fluted terracotta side wing (creates layered boutique depth in photos!)
  const wingBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.05, 0.08), terraMat);
  wingBase.position.set(-1.55, 1.025, 0.24);
  wingBase.rotation.y = 0.22;
  wingBase.castShadow = true;
  b1.add(wingBase);
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.02, 0.07), darkFrame);
    slat.position.set(-1.9 + s * 0.17, 1.02, 0.30 + s * 0.01);
    b1.add(slat);
  }
  // Low wooden bench seat (so 4–6 alumni layer seated + standing!)
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.06, 0.42), warmWood);
  benchTop.position.set(0.05, 0.46, 0.48);
  benchTop.castShadow = true;
  b1.add(benchTop);
  for (const bx of [-0.66, 0.76]) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.36), darkFrame);
    bl.position.set(bx, 0.22, 0.48);
    b1.add(bl);
  }
  // Ground rug mat under Booth #1
  const b1Mat = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.1), new THREE.MeshStandardMaterial({ color: 0x3b2625, roughness: 0.96 }));
  b1Mat.rotation.x = -Math.PI / 2;
  b1Mat.position.set(-0.1, 0.012, 0.72);
  b1.add(b1Mat);
  // Twin flanking palms
  const bp1 = createPalmPlant(0.95, true); bp1.position.set(1.68, 0, 0.28); b1.add(bp1);
  const bp2 = createPalmPlant(0.88, false); bp2.position.set(-1.82, 0, 0.85); b1.add(bp2);

  b1.position.set(-5.7, yFloor, 27.2);
  b1.rotation.y = 0.62; // Angled smoothly toward center aisle!
  root.add(b1);

  // =========================================================================
  // 3. COURT 2 (RIGHT) — FOOD COURT (Buffet Tables + Chafing Dishes + Fascia)
  // =========================================================================
  const food = new THREE.Group();
  food.name = 'food-court';
  const linenSkirt = new THREE.MeshStandardMaterial({ color: 0x5c1f24, roughness: 0.92 });
  const linenTop   = new THREE.MeshStandardMaterial({ color: 0xf1e8d6, roughness: 0.88 });
  const steelMat   = new THREE.MeshStandardMaterial({ color: 0xbfc5cb, roughness: 0.35, metalness: 0.45 });

  // Two long buffet counters aligned cleanly along the right wing wall
  [25.8, 28.9].forEach((tz) => {
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.88, 2.65), linenSkirt);
    tbl.position.set(7.15, 0.44, tz);
    tbl.castShadow = true; tbl.receiveShadow = true;
    food.add(tbl);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.04, 2.72), linenTop);
    top.position.set(7.15, 0.90, tz);
    food.add(top);
    // 3 stainless chafing dish warmers per table
    [-0.82, 0, 0.82].forEach((dz) => {
      const pan = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.62), steelMat);
      pan.position.set(7.15, 1.0, tz + dz);
      food.add(pan);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.46, 10, 1, false, 0, Math.PI), steelMat);
      lid.rotation.z = Math.PI / 2;
      lid.rotation.x = Math.PI / 2;
      lid.position.set(7.15, 1.08, tz + dz);
      food.add(lid);
    });
  });

  // Beverage / Chai counter facing the aisle at north end of food zone
  const bev = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.88, 0.72), linenSkirt);
  bev.position.set(5.4, 0.44, 24.75);
  food.add(bev);
  const bevTop = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.04, 0.78), linenTop);
  bevTop.position.set(5.4, 0.90, 24.75);
  food.add(bevTop);
  // Twin tea/juice dispensers
  for (const dx of [-0.42, 0.42]) {
    const disp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.44, 12), steelMat);
    disp.position.set(5.4 + dx, 1.14, 24.75);
    food.add(disp);
  }

  // Overhead crisp Food Court fascia beam on 2 slim matte poles (well below 1st-fl. windows!)
  for (const pz of [24.25, 30.55]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.72, 0.09), darkFrame);
    post.position.set(4.35, 1.36, pz);
    food.add(post);
  }
  const fascia = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.56, 6.4),
    [new THREE.MeshStandardMaterial({ map: foodFasciaTex, roughness: 0.85 }), new THREE.MeshStandardMaterial({ map: foodFasciaTex, roughness: 0.85 }), darkFrame, darkFrame, darkFrame, darkFrame]
  );
  fascia.position.set(4.35, 2.55, 27.4);
  food.add(fascia);

  // Subtle floor mat + twin bin station tucked at corner
  const binMat = new THREE.MeshStandardMaterial({ color: 0x2d3a2f, roughness: 0.65 });
  for (const bz of [30.15, 30.6]) {
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.52, 10), binMat);
    bin.position.set(8.25, 0.26, bz);
    food.add(bin);
  }
  // 2 small standing cocktail/eating tables inside Food Court queue area
  [[4.5, 26.3], [4.5, 28.6]].forEach(([tx, tz]) => {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.22, 1.0, 10), darkFrame);
    ped.position.set(tx, 0.5, tz); food.add(ped);
    const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.04, 14), linenTop);
    tp.position.set(tx, 1.02, tz); food.add(tp);
  });

  food.position.y = yFloor;
  root.add(food);

  // =========================================================================
  // 4. COURT 3 (LEFT — SUNLIT!) — PHOTO BOOTH #2: "SUN-KISSED LINEN ARCH"
  //    Open-frame wooden gantry + translucent kora linen + wooden shadow slats
  //    Angled directly into open-arch sunlight streaming from +Z!
  // =========================================================================
  const b2 = new THREE.Group();
  b2.name = 'photo-booth-2-sunkissed';

  const linenSheer = new THREE.MeshStandardMaterial({
    color: 0xf6eedf,
    emissive: 0x5c4b32,
    emissiveIntensity: 0.42, // glowing sun-kissed rim translucency!
    roughness: 0.92,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  // Open timber rectangular gantry (3.0 m W × 2.55 m H — NO solid dark wall blocking sunlight!)
  for (const sx of [-1.45, 1.45]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.58, 0.11), warmWood);
    col.position.set(sx, 1.29, 0);
    col.castShadow = true;
    b2.add(col);
  }
  const topBeam = new THREE.Mesh(new THREE.BoxGeometry(3.08, 0.12, 0.14), warmWood);
  topBeam.position.set(0, 2.58, 0);
  topBeam.castShadow = true;
  b2.add(topBeam);
  // Subtle stabilizing base skids
  for (const sx of [-1.45, 1.45]) {
    const skid = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.95), darkFrame);
    skid.position.set(sx, 0.03, 0);
    b2.add(skid);
  }

  // Gathered translucent ivory kora linen drape flowing off LEFT half (sun pours right through!)
  const drapeGeo = new THREE.PlaneGeometry(1.55, 2.48, 12, 4);
  const dp = drapeGeo.attributes.position;
  for (let i = 0; i < dp.count; i++) {
    const x = dp.getX(i);
    dp.setZ(i, Math.sin((x / 1.55) * Math.PI * 6) * 0.06);
  }
  drapeGeo.computeVertexNormals();
  const drapeMesh = new THREE.Mesh(drapeGeo, linenSheer);
  drapeMesh.position.set(-0.62, 1.28, -0.02);
  b2.add(drapeMesh);

  // Vertical wooden shadow-slat screen on RIGHT third (casts iconic striped golden-hour shadows!)
  for (let i = 0; i < 7; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.48, 0.05), warmWood);
    slat.position.set(0.38 + i * 0.165, 1.28, -0.01);
    slat.castShadow = true;
    b2.add(slat);
  }

  // Hanging crisp header sign ("CLASS OF ALWAYS · SUN-KISSED BOOTH")
  const b2Sign = new THREE.Mesh(
    new THREE.BoxGeometry(1.95, 0.44, 0.05),
    [ivoryMat, ivoryMat, ivoryMat, ivoryMat, new THREE.MeshStandardMaterial({ map: booth2SignTex, roughness: 0.88 }), ivoryMat]
  );
  b2Sign.position.set(0, 2.34, 0.09);
  b2.add(b2Sign);

  // Low wooden slatted photo bench + sunlit palms
  const b2Bench = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.40), warmWood);
  b2Bench.position.set(0, 0.45, 0.56);
  b2Bench.castShadow = true;
  b2.add(b2Bench);
  for (const bx of [-0.55, 0.55]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.43, 0.34), warmWood);
    leg.position.set(bx, 0.215, 0.56);
    b2.add(leg);
  }
  const sp1 = createPalmPlant(1.08, true); sp1.position.set(-1.75, 0, 0.55); b2.add(sp1);
  const sp2 = createPalmPlant(0.96, false); sp2.position.set(1.98, 0, 0.62); b2.add(sp2);

  // Positioned cleanly in sunlit Court 3 opposite Registration, facing open-arch daylight!
  b2.position.set(-5.7, yFloor, 35.4);
  b2.rotation.y = 0.95; // Faces incoming sun from +Z AND camera coming down center aisle!
  root.add(b2);

  // =========================================================================
  // 5. COURT 3 (RIGHT) — REGISTRATION & CHECK-IN DESK (faces incoming alumni at Z=40!)
  // =========================================================================
  const reg = new THREE.Group();
  reg.name = 'registration-desk';

  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 1.02, 0.72),
    [darkFrame, darkFrame, ivoryMat, darkFrame, new THREE.MeshStandardMaterial({ map: regFrontTex, roughness: 0.88 }), darkFrame]
  );
  desk.position.set(0, 0.51, 0);
  desk.castShadow = true;
  reg.add(desk);

  // Badge trays & welcome kit stacks on top
  for (const bx of [-0.85, 0, 0.85]) {
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.28), terraMat);
    tray.position.set(bx, 1.04, 0.04);
    reg.add(tray);
  }
  // 2 volunteer chairs tucked behind registration desk
  for (const cx of [-0.72, 0.72]) {
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.45, 0.44), cMat);
    ch.position.set(cx, 0.225, -0.78);
    reg.add(ch);
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.42, 0.05), cMat);
    cb.position.set(cx, 0.66, -0.98);
    reg.add(cb);
  }
  // Side potted palm greeting incoming alumni
  const rp = createPalmPlant(0.95, true); rp.position.set(-1.82, 0, 0.15); reg.add(rp);

  reg.position.set(5.5, yFloor, 35.4);
  reg.rotation.y = -0.35; // Faces incoming alumni walking in from open arch (+Z)!
  root.add(reg);

  // =========================================================================
  // 6. OPEN ARCH ENTRY PORTAL (Z = 39.2 — frames welcome sightline straight to stage!)
  // =========================================================================
  const arch = new THREE.Group();
  arch.name = 'entry-portal';
  for (const sx of [-2.45, 2.45]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.65, 0.24), darkFrame);
    col.position.set(sx, 1.825, 0);
    col.castShadow = true;
    arch.add(col);
  }
  const header = new THREE.Mesh(
    new THREE.BoxGeometry(5.16, 0.76, 0.22),
    [darkFrame, darkFrame, darkFrame, darkFrame, new THREE.MeshStandardMaterial({ map: entryHeaderTex, roughness: 0.85 }), new THREE.MeshStandardMaterial({ map: entryHeaderTex, roughness: 0.85 })]
  );
  header.position.set(0, 3.42, 0);
  arch.add(header);
  arch.position.set(0, yFloor, 39.15);
  root.add(arch);

  return {
    root,
    redrawSignage: () => redrawFns.forEach((f) => f()),
  };
}
