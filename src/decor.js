import * as THREE from 'three';
import { VENUE } from './spec.js';
import { createPalmPlant } from './venue.js';

function createSwagMesh(a, b, sag, width, mat, segs = 22) {
  const geo = new THREE.PlaneGeometry(1, 1, segs, 4);
  const pos = geo.attributes.position;
  const dir = new THREE.Vector3().subVectors(b, a);
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = pos.getY(i);
    const droop = 4 * sag * u * (1 - u);
    const gather = 0.24 + 0.76 * Math.sin(u * Math.PI);
    const wave = Math.sin(v * Math.PI * 3) * 0.055 * gather;
    pos.setXYZ(
      i,
      a.x + dir.x * u + perp.x * v * width * gather,
      a.y + dir.y * u - droop + wave,
      a.z + dir.z * u + perp.z * v * width * gather
    );
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false; // sheer overhead fabric — avoids expensive shadow-pass flicker & lag
  mesh.receiveShadow = false;
  mesh.userData = { basePos: pos.array.slice() };
  return mesh;
}

function createRope(a, b, sag = 0.25, color = 0x3b352d) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    pts.push(new THREE.Vector3(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t - 4 * sag * t * (1 - t),
      a.z + (b.z - a.z) * t
    ));
  }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
}

function buildChairField(rowsSpec) {
  const count = rowsSpec.length;
  const g = new THREE.Group();
  const seatGeo = new THREE.BoxGeometry(0.45, 0.04, 0.43);
  const backGeo = new THREE.BoxGeometry(0.44, 0.42, 0.045);
  const legGeo  = new THREE.BoxGeometry(0.04, 0.44, 0.04);
  const chairMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd0, roughness: 0.62 });
  const legMat   = new THREE.MeshStandardMaterial({ color: 0xd8d0bf, roughness: 0.68 });

  const seats = new THREE.InstancedMesh(seatGeo, chairMat, count);
  const backs = new THREE.InstancedMesh(backGeo, chairMat, count);
  const legs  = new THREE.InstancedMesh(legGeo, legMat, count * 4);
  seats.castShadow = true; seats.receiveShadow = true;
  backs.castShadow = false; legs.castShadow = false;

  const dummy = new THREE.Object3D();
  dummy.rotation.order = 'YXZ';
  let li = 0;
  rowsSpec.forEach((c, i) => {
    const y0 = c.z >= VENUE.lowerCourtEndZ ? VENUE.stepRise : 0;
    const rot = Math.PI + (c.rot || 0); // face stage (-Z)

    dummy.position.set(c.x, y0 + 0.44, c.z);
    dummy.rotation.set(0, rot, 0);
    dummy.updateMatrix();
    seats.setMatrixAt(i, dummy.matrix);

    // Backrest positioned behind seat (+Z in world), leaning gently BACKWARD (+0.1 in YXZ -> top goes +Z)
    dummy.position.set(c.x, y0 + 0.67, c.z + 0.2);
    dummy.rotation.set(0.1, rot, 0);
    dummy.updateMatrix();
    backs.setMatrixAt(i, dummy.matrix);

    for (const [ox, oz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) {
      dummy.position.set(c.x + ox, y0 + 0.22, c.z + oz);
      dummy.rotation.set(0, rot, 0);
      dummy.updateMatrix();
      legs.setMatrixAt(li++, dummy.matrix);
    }
  });
  seats.instanceMatrix.needsUpdate = true;
  backs.instanceMatrix.needsUpdate = true;
  legs.instanceMatrix.needsUpdate = true;
  g.add(seats, backs, legs);
  return g;
}

function createSilhouettePerson(height = 1.70, color = 0x262626) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.04 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), mat);
  head.position.y = height - 0.11;
  g.add(head);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.145, 0.62, 10), mat);
  torso.position.y = height - 0.56;
  g.add(torso);
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, height - 0.84, 8), mat);
  legs.position.y = (height - 0.84) / 2;
  g.add(legs);
  return g;
}

export function buildDecor(tex) {
  const root = new THREE.Group();
  root.name = 'decor-root';

  // =========================================================================
  // 1. PAST SETUP (Models Sowmith's REAL 2024 & earlier daytime photos!)
  // =========================================================================
  const pastGroup = new THREE.Group();
  pastGroup.name = 'past-group';

  const pBack = new THREE.Mesh(
    new THREE.PlaneGeometry(VENUE.pastBackdrop.w, VENUE.pastBackdrop.h),
    new THREE.MeshStandardMaterial({ map: tex.pastBanner, roughness: 0.35 })
  );
  pBack.position.set(0, VENUE.pastBackdrop.centerY, 0.085);
  pastGroup.add(pBack);

  const pSkirt = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 0.78),
    new THREE.MeshStandardMaterial({ map: tex.pastSkirt, roughness: 0.45 })
  );
  pSkirt.position.set(0, 0.43, VENUE.stageDepth + 0.03);
  pastGroup.add(pSkirt);

  const sareeCols = [0x8b1e24, 0x1e3866, 0xe8e2d8, 0xc75c82, 0x5c1f24, 0xd8d0c0];
  for (const side of [-1, 1]) {
    const startX = side === -1 ? -8.8 : 4.65;
    for (let i = 0; i < 6; i++) {
      const drape = new THREE.Mesh(
        new THREE.PlaneGeometry(0.72, VENUE.jaaliHeight - 0.1, 2, 4),
        new THREE.MeshStandardMaterial({
          color: sareeCols[(i + (side === 1 ? 2 : 0)) % sareeCols.length],
          roughness: 0.55,
          side: THREE.DoubleSide,
        })
      );
      drape.position.set(startX + i * 0.7 + 0.35, VENUE.stageHeight + VENUE.jaaliHeight / 2 - 0.05, 0.72);
      pastGroup.add(drape);
    }
  }

  // Random green-cloth box blocking stage center
  const greenBox = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 2.25, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x20542d, roughness: 0.85 })
  );
  greenBox.position.set(-2.35, 1.125, 9.2);
  greenBox.castShadow = true;
  pastGroup.add(greenBox);
  const redStrip = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.32, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xcc2222, roughness: 0.4 })
  );
  redStrip.position.set(-2.35, 1.82, 9.54);
  pastGroup.add(redStrip);

  // Candy-colored 8-hue paper lanterns across 2nd & 3rd floor windows (real daytime photo!)
  const candyPalette = [0xd62828, 0xf6f6f6, 0x3b9be0, 0x8d52c7, 0xe86fa7, 0xf58220, 0xefe352, 0x76c24f];
  const candyLanterns = new THREE.InstancedMesh(new THREE.SphereGeometry(0.30, 12, 10), new THREE.MeshStandardMaterial({ roughness: 0.78 }), 54);
  const cDummy = new THREE.Object3D();
  const cColor = new THREE.Color();
  let ci = 0;
  for (let row = 0; row < 3; row++) {
    const ly = 5.4 + row * 2.2;
    const lz = 8.5 + row * 5.2;
    pastGroup.add(createRope(new THREE.Vector3(-8.9, ly + 0.3, lz), new THREE.Vector3(8.9, ly + 0.3, lz), 0.3, 0xc8c8c8));
    for (let k = 0; k < 18; k++) {
      const lx = -8.0 + (k / 17) * 16.0;
      cDummy.position.set(lx, ly - ((k % 3) * 0.45 + 0.2), lz + ((k % 2) - 0.5) * 0.5);
      cDummy.scale.setScalar(0.82 + (k % 3) * 0.14);
      cDummy.updateMatrix();
      candyLanterns.setMatrixAt(ci, cDummy.matrix);
      cColor.setHex(candyPalette[(ci * 3 + row) % candyPalette.length]);
      candyLanterns.setColorAt(ci, cColor);
      ci++;
    }
  }
  candyLanterns.instanceMatrix.needsUpdate = true;
  if (candyLanterns.instanceColor) candyLanterns.instanceColor.needsUpdate = true;
  pastGroup.add(candyLanterns);

  // Split past bright-red carpet across lower & upper slabs so it never disappears past Z = 23!
  const oldRedMat = new THREE.MeshStandardMaterial({ color: 0xc1272d, roughness: 0.85 });
  const oldRedLow = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 14.95), oldRedMat);
  oldRedLow.rotation.x = -Math.PI / 2;
  oldRedLow.position.set(0, 0.014, 15.5);
  pastGroup.add(oldRedLow);
  const oldRedUp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 14.0), oldRedMat);
  oldRedUp.rotation.x = -Math.PI / 2;
  oldRedUp.position.set(0, VENUE.stepRise + 0.014, 30.0);
  pastGroup.add(oldRedUp);

  const oldGreenMat = new THREE.Mesh(
    new THREE.PlaneGeometry(11.0, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x267542, roughness: 0.92 })
  );
  oldGreenMat.rotation.x = -Math.PI / 2;
  oldGreenMat.position.set(0, VENUE.stepRise + 0.016, 29.8);
  pastGroup.add(oldGreenMat);

  const poleMat = new THREE.MeshStandardMaterial({ color: 0x8b8f94, metalness: 0.25 });
  for (const pz of [10.0, 21.0, 28.0]) {
    const py = pz > 23 ? VENUE.stepRise : 0;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.55, 6), poleMat);
    pole.position.set(0, py + 0.775, pz);
    pastGroup.add(pole);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.14, 0.45), new THREE.MeshStandardMaterial({ color: 0x45494e }));
    base.position.set(0, py + 0.07, pz);
    pastGroup.add(base);
  }
  const noticeBoard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 1.1), new THREE.MeshStandardMaterial({ color: 0xcbd1d8, roughness: 0.5 }));
  noticeBoard.position.set(-8.3, 0.75, 16.5);
  noticeBoard.rotation.z = -0.15;
  pastGroup.add(noticeBoard);
  const redBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.36, 10), new THREE.MeshStandardMaterial({ color: 0xd02626, roughness: 0.45 }));
  redBucket.position.set(-7.6, 0.18, 9.2);
  pastGroup.add(redBucket);

  for (const pz of [10.5, 15.0, 19.8, 26.2, 31.0]) {
    const pl = createPalmPlant(0.95);
    pl.position.set(-8.35, pz >= 23 ? VENUE.stepRise : 0, pz);
    pastGroup.add(pl);
    if (pz !== 10.5 && pz !== 15.0) {
      const pr = createPalmPlant(0.95);
      pr.position.set(8.35, pz >= 23 ? VENUE.stepRise : 0, pz);
      pastGroup.add(pr);
    }
  }
  root.add(pastGroup);

  // =========================================================================
  // 2. NEW PLAN — SHARED CLEAN FOUNDATION (Zero Bulbs Required!)
  // =========================================================================
  const newBaseGroup = new THREE.Group();
  newBaseGroup.name = 'new-base-group';

  // Hero 20 × 9.5 ft Matte Star-Flex Backdrop (cleanly inside brick panel, ZERO door/sigWall collision!)
  const hb = VENUE.heroBackdrop;
  const heroBack = new THREE.Mesh(
    new THREE.PlaneGeometry(hb.w, hb.h),
    new THREE.MeshStandardMaterial({ map: tex.heroBackdrop, roughness: 0.94, metalness: 0.0 })
  );
  heroBack.position.set(0, hb.centerY, 0.095);
  newBaseGroup.add(heroBack);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x151413, roughness: 0.85 });
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(hb.w + 0.16, hb.h + 0.16, 0.05), frameMat);
  backFrame.position.set(0, hb.centerY, 0.062);
  newBaseGroup.add(backFrame);

  // Alumni Signature Wall (4 × 8 ft matte charcoal board cleanly covering RIGHT grey door, zero overlap!)
  const sigEdgeMat = new THREE.MeshStandardMaterial({ color: 0x191817, roughness: 0.88 });
  const sigFrontMat = new THREE.MeshStandardMaterial({ map: tex.signatureWall, roughness: 0.9 });
  const sigWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.44, 0.08),
    [sigEdgeMat, sigEdgeMat, sigEdgeMat, sigEdgeMat, sigFrontMat, sigEdgeMat]
  );
  sigWall.position.set(VENUE.greyDoor.x, VENUE.stageHeight + 1.22, 0.125);
  sigWall.castShadow = true;
  newBaseGroup.add(sigWall);

  // Deep Maroon / Oxblood Center Aisle Runner (4 ft / 1.22 m wide × ~104 ft total — matches ₹3,100 BOQ!)
  const runnerMat = new THREE.MeshStandardMaterial({ map: tex.runnerMaroon, roughness: 0.92 });
  const runnerLower = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 14.95), runnerMat);
  runnerLower.rotation.x = -Math.PI / 2;
  runnerLower.position.set(0, 0.012, 15.5);
  runnerLower.receiveShadow = true;
  newBaseGroup.add(runnerLower);
  const runnerUpper = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 16.5), runnerMat);
  runnerUpper.rotation.x = -Math.PI / 2;
  runnerUpper.position.set(0, VENUE.stepRise + 0.012, 31.35);
  runnerUpper.receiveShadow = true;
  newBaseGroup.add(runnerUpper);

  // Radium Glow Safety Tape along mid-court 18 cm step & all 5 L/R stage steps
  const radiumMat = new THREE.MeshStandardMaterial({
    color: 0xd9f08a,
    emissive: 0xaed455,
    emissiveIntensity: 0.75,
    roughness: 0.45,
  });
  const midTape = new THREE.Mesh(new THREE.BoxGeometry(VENUE.width - 0.8, 0.018, 0.055), radiumMat);
  midTape.position.set(0, VENUE.stepRise + 0.008, VENUE.lowerCourtEndZ + 0.02);
  newBaseGroup.add(midTape);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const sh = VENUE.stageHeight * ((5 - i) / 5);
      const t = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.015, 0.045), radiumMat);
      t.position.set(side * (VENUE.halfW - 0.84), sh + 0.005, VENUE.stageDepth + 0.34 * (i + 1) - 0.02);
      newBaseGroup.add(t);
    }
  }

  // Off-Center Entry Photo-Op (8 × 8 ft matte frame — front artwork only, clean solid sides/back!)
  const photoGrp = new THREE.Group();
  const opEdgeMat = new THREE.MeshStandardMaterial({ color: 0x3b181b, roughness: 0.9 });
  const opFrontMat = new THREE.MeshStandardMaterial({ map: tex.photoOp, roughness: 0.9 });
  const opFrame = new THREE.Mesh(
    new THREE.BoxGeometry(2.44, 2.44, 0.14),
    [opEdgeMat, opEdgeMat, opEdgeMat, opEdgeMat, opFrontMat, opEdgeMat]
  );
  opFrame.position.y = 1.22;
  opFrame.castShadow = true;
  photoGrp.add(opFrame);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0x261d1c, roughness: 0.85 });
  for (const sx of [-1.28, 1.28]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.52, 0.18), pillarMat);
    p.position.set(sx, 1.26, 0);
    photoGrp.add(p);
  }
  photoGrp.name = 'legacy-photo-op';
  photoGrp.position.set(-6.35, VENUE.stepRise, 33.4);
  photoGrp.rotation.y = 0.58;
  newBaseGroup.add(photoGrp);

  // Regrouped Potted Palms: clear of stage steps, BUSHY cluster hiding right AC units, framing Photo-Op!
  const palmSpots = [
    [-6.65, 0, 8.95, 1.12, false], [-8.28, 0, 10.35, 1.05, false],
    [ 6.65, 0, 8.95, 1.12, false], [ 8.28, 0, 10.2,  1.05, false],
    // Dense bushy palms directly concealing split-AC units at Z = 11.2, 13.8 (Y = 1.21..1.83)!
    [ 8.15, 0, 11.2, 1.26, true],  [ 8.15, 0, 12.4, 1.18, true],
    [ 8.15, 0, 13.7, 1.28, true],  [ 8.15, 0, 14.9, 1.12, true],
    [-8.3,  0, 16.0, 1.08, false], [-8.3,  0, 21.5, 1.04, false],
    [-7.9,  VENUE.stepRise, 24.4, 1.1, false], [ 7.9, VENUE.stepRise, 24.4, 1.1, false],
    [-7.55, VENUE.stepRise, 31.8, 1.12, true], [-4.85, VENUE.stepRise, 34.4, 1.1, true],
  ];
  for (const [px, py, pz, sc, bushy] of palmSpots) {
    const p = createPalmPlant(sc, bushy);
    p.position.set(px, py, pz);
    newBaseGroup.add(p);
  }
  root.add(newBaseGroup);

  // =========================================================================
  // 3. CLOTH SWAGS (PRIMARY — 6 Lush X/Crest Swags snapped to 1st-Fl. Windows!)
  //    Raised to Y = 5.52 m, sag 0.56–0.76 m → ZERO overlap with NOSTALGIA!
  //    Solid sheer muslin with gentle translucency emissive → ZERO black underside!
  // =========================================================================
  const clothGroup = new THREE.Group();
  clothGroup.name = 'cloth-group';
  const clothSwags = [];

  const matIvory = new THREE.MeshStandardMaterial({
    map: tex.muslinIvory,
    color: 0xf4ebd9,
    emissive: 0x453b2f,
    emissiveIntensity: 0.45,
    roughness: 0.94,
    side: THREE.DoubleSide,
  });
  const matOxblood = new THREE.MeshStandardMaterial({
    map: tex.muslinOxblood,
    color: 0x8a3136,
    emissive: 0x301012,
    emissiveIntensity: 0.4,
    roughness: 0.94,
    side: THREE.DoubleSide,
  });
  const matTerra = new THREE.MeshStandardMaterial({
    map: tex.muslinTerra,
    color: 0xc97352,
    emissive: 0x3a1c12,
    emissiveIntensity: 0.42,
    roughness: 0.94,
    side: THREE.DoubleSide,
  });

  // Anchored 100% directly to verified window bays: Z = 9.6, 15.2, 20.8, 26.4!
  const bayDef = [
    { za: 9.6,  zb: 9.6,  sag: 0.52, w: 1.35, mat: matIvory },   // Straight crest swag over stage front
    { za: 9.6,  zb: 15.2, sag: 0.72, w: 1.18, mat: matOxblood }, // Bay 1 X-diagonal A
    { za: 15.2, zb: 9.6,  sag: 0.62, w: 1.25, mat: matIvory },   // Bay 1 X-diagonal B
    { za: 15.2, zb: 20.8, sag: 0.74, w: 1.18, mat: matTerra },   // Bay 2 X-diagonal A
    { za: 20.8, zb: 15.2, sag: 0.60, w: 1.28, mat: matIvory },   // Bay 2 X-diagonal B
    { za: 20.8, zb: 26.4, sag: 0.68, w: 1.18, mat: matOxblood }, // Bay 3 accent
  ];
  bayDef.forEach((b, idx) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, b.za);
    const bPt = new THREE.Vector3(VENUE.halfW - 0.06, VENUE.rigWindowY, b.zb);
    const swag = createSwagMesh(a, bPt, b.sag, b.w, b.mat);
    swag.userData.phase = idx * 0.95;
    clothGroup.add(swag);
    clothSwags.push(swag);
    clothGroup.add(createRope(a, bPt, b.sag * 0.92, 0x4b4238));
  });
  // Perimeter tie-back runner lines linking window anchor grilles
  clothGroup.add(createRope(new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, 9.6), new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, 26.4), 0.08, 0x4b4238));
  clothGroup.add(createRope(new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, 9.6), new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, 26.4), 0.08, 0x4b4238));
  root.add(clothGroup);

  // =========================================================================
  // 4. MONOCHROME PAPER LANTERNS (ALT FALLBACK — True 14–18 in, BELOW red signs!)
  // =========================================================================
  const lanternsGroup = new THREE.Group();
  lanternsGroup.name = 'lanterns-group';
  const monoPalette = [0xf2e9d8, 0xb85d3e, 0x35322e, 0xeae0cd];
  const monoCount = 42;
  const monoMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.20, 14, 12), new THREE.MeshStandardMaterial({ roughness: 0.88 }), monoCount);
  const mDummy = new THREE.Object3D();
  const mCol = new THREE.Color();
  let mi = 0;
  for (let row = 0; row < 3; row++) {
    const lz = VENUE.winZs[row + 1]; // Snaps to 9.6, 15.2, 20.8!
    const ly = 5.15;
    lanternsGroup.add(createRope(new THREE.Vector3(-8.9, ly + 0.14, lz), new THREE.Vector3(8.9, ly + 0.14, lz), 0.2, 0xcac3b6));
    for (let k = 0; k < 14; k++) {
      const lx = -7.2 + (k / 13) * 14.4;
      const sag = 4 * 0.2 * (k / 13) * (1 - k / 13);
      const drop = (k % 2) * 0.24 + 0.18;
      mDummy.position.set(lx, ly - sag - drop, lz);
      mDummy.scale.setScalar(k % 3 === 0 ? 1.15 : 0.9); // ~14–18 in diameter!
      mDummy.updateMatrix();
      monoMesh.setMatrixAt(mi, mDummy.matrix);
      mCol.setHex(monoPalette[(k + row) % monoPalette.length]);
      monoMesh.setColorAt(mi, mCol);
      mi++;
    }
  }
  monoMesh.instanceMatrix.needsUpdate = true;
  if (monoMesh.instanceColor) monoMesh.instanceColor.needsUpdate = true;
  lanternsGroup.add(monoMesh);
  root.add(lanternsGroup);

  // =========================================================================
  // 5. BACKUP: EDISON FESTOON BULBS + BACKLIT JAALI PARs (Toggleable!)
  // =========================================================================
  const bulbsGroup = new THREE.Group();
  bulbsGroup.name = 'bulbs-group';
  const bulbPts = [];
  const bulbRowsZ = [9.6, 12.4, 15.2, 18.0, 20.8, 23.6];
  bulbRowsZ.forEach((bz) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY - 0.18, bz);
    const b = new THREE.Vector3(VENUE.halfW - 0.06, VENUE.rigWindowY - 0.18, bz);
    bulbsGroup.add(createRope(a, b, 0.56, 0x201e1c));
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      bulbPts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, a.y - 4 * 0.56 * t * (1 - t) - 0.08, bz));
    }
  });
  const bulbCores = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffefc9 }), bulbPts.length);
  // Single THREE.Points draw call for ALL 90 warm Edison glow halos (was 90 Sprite draw calls!)
  const bDummy = new THREE.Object3D();
  const haloPositions = new Float32Array(bulbPts.length * 3);
  bulbPts.forEach((pt, idx) => {
    bDummy.position.copy(pt);
    bDummy.updateMatrix();
    bulbCores.setMatrixAt(idx, bDummy.matrix);
    haloPositions[idx * 3]     = pt.x;
    haloPositions[idx * 3 + 1] = pt.y;
    haloPositions[idx * 3 + 2] = pt.z;
  });
  bulbCores.instanceMatrix.needsUpdate = true;
  bulbsGroup.add(bulbCores);

  const haloGeo = new THREE.BufferGeometry();
  haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPositions, 3));
  const haloMat = new THREE.PointsMaterial({
    map: tex.glowWarm,
    color: 0xffb861,
    size: 1.15,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const haloPoints = new THREE.Points(haloGeo, haloMat);
  bulbsGroup.add(haloPoints);

  // Backlit Terracotta Jaali amber glow panels + warm point lights BEHIND perforated screens
  const jaaliLights = [];
  const jaaliGlowPanels = [];
  for (const side of [-1, 1]) {
    const jx = side * (VENUE.jaaliInnerX + (VENUE.halfW - VENUE.jaaliInnerX) / 2);
    const pl = new THREE.PointLight(0xff9238, 0, 10, 1.8);
    pl.position.set(jx, VENUE.stageHeight + 1.2, 0.35);
    bulbsGroup.add(pl);
    jaaliLights.push(pl);

    const backGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.1, 2.3),
      new THREE.MeshBasicMaterial({
        color: 0xff9d4a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    backGlow.position.set(jx, VENUE.stageHeight + 1.25, 0.16);
    bulbsGroup.add(backGlow);
    jaaliGlowPanels.push(backGlow);
  }
  const stageWarm = new THREE.PointLight(0xffb463, 0, 16, 1.5);
  stageWarm.position.set(0, 4.8, 3.8);
  bulbsGroup.add(stageWarm);
  jaaliLights.push(stageWarm);

  root.add(bulbsGroup);

  // =========================================================================
  // 6. SEATING LAYOUTS (240 Formal Seated vs. Evening Mingling / DJ)
  // =========================================================================
  const makeFormalRows = () => {
    const list = [];
    for (let r = 0; r < 15; r++) {
      const z = 10.6 + r * 1.15 + (r >= 10 ? 2.4 : 0);
      for (let c = 0; c < 8; c++) {
        list.push({ x: -1.45 - c * 0.68, z });
        list.push({ x:  1.45 + c * 0.68, z });
      }
    }
    return list;
  };
  const seatingSeatedGroup = buildChairField(makeFormalRows());
  seatingSeatedGroup.name = 'seating-seated';
  root.add(seatingSeatedGroup);

  const seatingMinglingGroup = new THREE.Group();
  seatingMinglingGroup.name = 'seating-mingling';
  const frontRows = [];
  for (let r = 0; r < 7; r++) {
    const z = 10.6 + r * 1.2;
    for (let c = 0; c < 8; c++) {
      frontRows.push({ x: -1.45 - c * 0.68, z });
      frontRows.push({ x:  1.45 + c * 0.68, z });
    }
  }
  seatingMinglingGroup.add(buildChairField(frontRows));
  const tableMat = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.72 });
  const topClothMat = new THREE.MeshStandardMaterial({ color: 0xefe6d5, roughness: 0.9 });
  [[-4.2, 26.8], [4.2, 26.8], [-3.8, 30.8], [3.8, 30.8], [-2.5, 34.8], [2.5, 34.8]].forEach(([tx, tz]) => {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.24, 1.05, 10), tableMat);
    ped.position.set(tx, VENUE.stepRise + 0.525, tz);
    seatingMinglingGroup.add(ped);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 16), topClothMat);
    top.position.set(tx, VENUE.stepRise + 1.06, tz);
    seatingMinglingGroup.add(top);
  });
  const djBooth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.02, 0.75), tableMat);
  djBooth.position.set(4.5, VENUE.stageHeight + 0.51, 6.2);
  seatingMinglingGroup.add(djBooth);
  root.add(seatingMinglingGroup);

  // =========================================================================
  // 7. HUMAN SCALE SILHOUETTES (placed strictly in OPEN aisles/stage/gaps — ZERO chair clipping!)
  // =========================================================================
  const peopleGroup = new THREE.Group();
  peopleGroup.name = 'people-group';
  [
    [-1.1, VENUE.stageHeight, 4.4, 0x383430],
    [ 1.0, VENUE.stageHeight, 4.1, 0x5c2b2c],
    [ 0.12, 0, 14.2, 0x2f2d2a],
    [-0.18, 0, 20.6, 0x3a3530],
    [-2.4, VENUE.stepRise, 23.8, 0x2a2826],
    [ 2.8, VENUE.stepRise, 23.9, 0x523429],
    [-5.4, VENUE.stepRise, 32.0, 0x4b2f28],
    [ 0.35, VENUE.stepRise, 34.8, 0x38332e],
    [ 4.2, VENUE.stepRise, 33.4, 0x2e2e2c],
  ].forEach(([x, y, z, col]) => {
    const p = createSilhouettePerson(1.70, col);
    p.position.set(x, y, z);
    peopleGroup.add(p);
  });
  root.add(peopleGroup);

  // Zero-buffer-upload breeze sway (smooth transform breathing instead of per-frame CPU vertex uploads!)
  function updateWind(elapsed) {
    if (!clothGroup.visible) return;
    for (const swag of clothSwags) {
      const p = swag.userData.phase;
      swag.position.y = Math.cos(elapsed * 1.2 + p) * 0.028;
      swag.position.z = Math.sin(elapsed * 0.9 + p) * 0.04;
    }
  }

  function updateBulbIntensity(darkness) {
    haloMat.opacity = 0.1 + darkness * 0.86;
    haloMat.size = 0.45 + darkness * 0.95;
    jaaliGlowPanels.forEach((p) => { p.material.opacity = darkness * 0.72; });
    jaaliLights[0].intensity = darkness * 24;
    jaaliLights[1].intensity = darkness * 24;
    jaaliLights[2].intensity = darkness * 34;
    radiumMat.emissiveIntensity = 0.12 + darkness * 1.25;
  }

  function updateClothGlow(darkness, floodsOn) {
    const boost = floodsOn ? 0.42 : lerp01(0.45, 0.12, darkness);
    matIvory.emissiveIntensity = boost;
    matOxblood.emissiveIntensity = boost * 0.8;
    matTerra.emissiveIntensity = boost * 0.85;
  }

  function lerp01(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }

  // Default swappables (hidden ONLY when an additive themed prototype is active — zero disturbance to Cloth/Lanterns!)
  const baseSwappables = [heroBack, backFrame, sigWall, runnerLower, runnerUpper, photoGrp];

  return {
    root,
    pastGroup,
    newBaseGroup,
    baseSwappables,
    clothGroup,
    lanternsGroup,
    bulbsGroup,
    seatingSeatedGroup,
    seatingMinglingGroup,
    peopleGroup,
    updateWind,
    updateBulbIntensity,
    updateClothGlow,
  };
}
