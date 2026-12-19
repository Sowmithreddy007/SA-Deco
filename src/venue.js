import * as THREE from 'three';
import { VENUE } from './spec.js';

// Arch roof profile height for any X across [-halfW, +halfW]
export function archY(x) {
  const t = x / VENUE.halfW; // -1..1
  return VENUE.eaveH + (VENUE.apexH - VENUE.eaveH) * (1 - t * t);
}

// Shared palm assets so 22 palms reuse 4 materials & 3 geometries (zero memory/draw bloat!)
let sharedPalm = null;
function getPalmAssets() {
  if (sharedPalm) return sharedPalm;
  const potMat   = new THREE.MeshStandardMaterial({ color: 0xddd4c2, roughness: 0.9 });
  const soilMat  = new THREE.MeshStandardMaterial({ color: 0x3f3023, roughness: 1 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6f6148, roughness: 0.92 });
  const leafMat  = new THREE.MeshStandardMaterial({ color: 0x385e31, roughness: 0.72, side: THREE.DoubleSide });

  const potGeo   = new THREE.CylinderGeometry(0.26, 0.19, 0.44, 10);
  const soilGeo  = new THREE.CylinderGeometry(0.23, 0.23, 0.04, 10);
  const caneGeo  = new THREE.CylinderGeometry(0.028, 0.042, 1.0, 6);
  const frondGeo = new THREE.PlaneGeometry(0.32, 1.0, 1, 3);
  const pos = frondGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const norm = (y + 0.5);
    pos.setZ(i, -norm * norm * 0.36);
    pos.setX(i, pos.getX(i) * Math.sin(Math.min(1, norm * 1.15) * Math.PI * 0.92));
  }
  frondGeo.computeVertexNormals();
  sharedPalm = { potMat, soilMat, trunkMat, leafMat, potGeo, soilGeo, caneGeo, frondGeo };
  return sharedPalm;
}

export function createPalmPlant(scale = 1, bushy = false) {
  const A = getPalmAssets();
  const g = new THREE.Group();

  const pot = new THREE.Mesh(A.potGeo, A.potMat);
  pot.position.y = 0.22;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(A.soilGeo, A.soilMat);
  soil.position.y = 0.43;
  g.add(soil);

  const stemCount = bushy ? 4 : 3;
  for (let s = 0; s < stemCount; s++) {
    const ang = (s / stemCount) * Math.PI * 2 + 0.3;
    const h = bushy ? (0.72 + (s % 2) * 0.48) : (1.02 + (s % 2) * 0.26);
    const cane = new THREE.Mesh(A.caneGeo, A.trunkMat);
    cane.scale.y = h;
    cane.position.set(Math.cos(ang) * 0.07, 0.42 + h / 2, Math.sin(ang) * 0.07);
    cane.rotation.z = Math.cos(ang) * -0.1;
    cane.rotation.x = Math.sin(ang) * 0.1;
    g.add(cane);

    const frondCount = bushy ? 6 : 5;
    for (let f = 0; f < frondCount; f++) {
      const fa = (f / frondCount) * Math.PI * 2 + s * 0.8;
      const frond = new THREE.Mesh(A.frondGeo, A.leafMat);
      frond.position.set(Math.cos(ang) * 0.09, 0.42 + h, Math.sin(ang) * 0.09);
      frond.rotation.order = 'YXZ';
      frond.rotation.y = fa;
      frond.rotation.x = 0.62 + (f % 2) * 0.26;
      frond.scale.setScalar(bushy ? 1.15 : 0.96);
      frond.castShadow = true;
      g.add(frond);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

export function buildVenue(tex) {
  const root = new THREE.Group();
  root.name = 'venue-root';

  // Low metalness prevents black reflections without an HDR envMap on Intel/mobile GPUs!
  const mats = {
    stucco: new THREE.MeshStandardMaterial({ map: tex.stucco, roughness: 0.94, metalness: 0.0 }),
    maroonTrim: new THREE.MeshStandardMaterial({ color: 0x6e2a29, roughness: 0.78 }),
    windowGlass: new THREE.MeshStandardMaterial({
      color: 0x3b4856,
      roughness: 0.35,
      metalness: 0.12,
      emissive: 0x000000,
      emissiveIntensity: 0,
    }),
    windowGlassBlue: new THREE.MeshStandardMaterial({
      color: 0x4b7499,
      roughness: 0.35,
      metalness: 0.1,
      emissive: 0x2f5a87,
      emissiveIntensity: 0.08,
    }),
    grille: new THREE.MeshStandardMaterial({ color: 0xd9d4c9, roughness: 0.6, metalness: 0.15 }),
    steel: new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.55, metalness: 0.22 }),
    roof: new THREE.MeshStandardMaterial({
      map: tex.roofMap,
      bumpMap: tex.roofBump,
      bumpScale: 0.08,
      color: 0xd6dadd,
      roughness: 0.66,
      metalness: 0.14,
      side: THREE.DoubleSide,
    }),
    concrete: new THREE.MeshStandardMaterial({ map: tex.concrete, roughness: 0.9 }),
    riserBrick: new THREE.MeshStandardMaterial({ map: tex.riserBrick, bumpMap: tex.brickBump, bumpScale: 0.03, roughness: 0.92 }),
    panelBrick: new THREE.MeshStandardMaterial({ map: tex.brick, bumpMap: tex.brickBump, bumpScale: 0.04, roughness: 0.92 }),
    jaali: new THREE.MeshStandardMaterial({
      map: tex.jaaliMap,
      alphaMap: tex.jaaliAlpha,
      alphaTest: 0.42,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    greyDoor: new THREE.MeshStandardMaterial({ color: 0x969ca2, roughness: 0.58, metalness: 0.15 }),
    acBody: new THREE.MeshStandardMaterial({ color: 0xdcd9d1, roughness: 0.62, metalness: 0.1 }),
    pipe: new THREE.MeshStandardMaterial({ color: 0xc8bca2, roughness: 0.88 }),
    floodFixture: new THREE.MeshStandardMaterial({
      color: 0x222528,
      roughness: 0.45,
      emissive: 0xeaf2ff,
      emissiveIntensity: 1.5,
    }),
    skylightBlue: new THREE.MeshStandardMaterial({
      color: 0x3f6b9e,
      roughness: 0.4,
      metalness: 0.05,
      side: THREE.DoubleSide,
      emissive: 0x163864,
      emissiveIntensity: 0.18,
    }),
  };

  // --- 1. Ground & Courtyard Floors ---
  const campusGround = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    new THREE.MeshStandardMaterial({ color: 0xc8c2b8, roughness: 0.94 })
  );
  campusGround.rotation.x = -Math.PI / 2;
  campusGround.position.set(0, -0.02, 32);
  campusGround.receiveShadow = true;
  root.add(campusGround);

  // Lower courtyard concrete (Z: 8 -> 23) with properly proportioned badminton lines
  const lowerLen = VENUE.lowerCourtEndZ - VENUE.stageDepth;
  const lowerFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(VENUE.width, lowerLen),
    new THREE.MeshStandardMaterial({ map: tex.courtLower, roughness: 0.88 })
  );
  lowerFloor.rotation.x = -Math.PI / 2;
  lowerFloor.position.set(0, 0, VENUE.stageDepth + lowerLen / 2);
  lowerFloor.receiveShadow = true;
  root.add(lowerFloor);

  // Upper courtyard slab (clean concrete top, solid side material — no smeared lines!)
  const upperLen = VENUE.archZ - VENUE.lowerCourtEndZ;
  const upperSideMat = new THREE.MeshStandardMaterial({ color: 0xb9b2a7, roughness: 0.9 });
  const upperTopMat  = new THREE.MeshStandardMaterial({ map: tex.courtUpper, roughness: 0.88 });
  const upperBox = new THREE.Mesh(
    new THREE.BoxGeometry(VENUE.width, VENUE.stepRise, upperLen),
    [upperSideMat, upperSideMat, upperTopMat, upperSideMat, upperSideMat, upperSideMat]
  );
  upperBox.position.set(0, VENUE.stepRise / 2, VENUE.lowerCourtEndZ + upperLen / 2);
  upperBox.receiveShadow = true;
  root.add(upperBox);

  // Single mid-courtyard maroon riser (no duplicate Z-fighting!) + left/right curb caps with center gap
  const midRiser = new THREE.Mesh(new THREE.BoxGeometry(VENUE.width, VENUE.stepRise, 0.06), mats.maroonTrim);
  midRiser.position.set(0, VENUE.stepRise / 2, VENUE.lowerCourtEndZ - 0.015);
  root.add(midRiser);
  const midCurbGeo = new THREE.BoxGeometry(7.2, 0.015, 0.30);
  for (const side of [-1, 1]) {
    const curb = new THREE.Mesh(midCurbGeo, mats.maroonTrim);
    curb.position.set(side * 5.2, VENUE.stepRise + 0.005, VENUE.lowerCourtEndZ + 0.15);
    curb.receiveShadow = true;
    root.add(curb);
  }

  // --- 2. Full-Width Concrete Stage (red brick riser + maroon top band + 5 L/R steps) ---
  const stageDeck = new THREE.Mesh(
    new THREE.BoxGeometry(VENUE.width, VENUE.stageHeight, VENUE.stageDepth),
    mats.concrete
  );
  stageDeck.position.set(0, VENUE.stageHeight / 2, VENUE.stageDepth / 2);
  stageDeck.receiveShadow = true;
  stageDeck.castShadow = true;
  root.add(stageDeck);

  // Vertical exposed terracotta brick front face (verified in Nostalgia 2024 real photo!)
  const stageRiserFace = new THREE.Mesh(
    new THREE.PlaneGeometry(VENUE.width, VENUE.stageHeight - 0.05),
    mats.riserBrick
  );
  stageRiserFace.position.set(0, (VENUE.stageHeight - 0.05) / 2, VENUE.stageDepth + 0.012);
  stageRiserFace.receiveShadow = true;
  root.add(stageRiserFace);

  const stageLip = new THREE.Mesh(
    new THREE.BoxGeometry(VENUE.width, 0.016, 0.46),
    mats.maroonTrim
  );
  stageLip.position.set(0, VENUE.stageHeight + 0.005, VENUE.stageDepth - 0.23);
  stageLip.receiveShadow = true;
  root.add(stageLip);

  const stepMat = new THREE.MeshStandardMaterial({ color: 0x3b3d3b, roughness: 0.9 });
  const stepW = 1.65, stepRun = 0.34, steps = 5;
  for (const side of [-1, 1]) {
    for (let i = 0; i < steps; i++) {
      const sh = VENUE.stageHeight * ((steps - i) / steps);
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, sh, stepRun), stepMat);
      step.position.set(side * (VENUE.halfW - stepW / 2 - 0.02), sh / 2, VENUE.stageDepth + stepRun * (i + 0.5));
      step.castShadow = true;
      step.receiveShadow = true;
      root.add(step);
    }
  }

  // Recessed metal electrical floor box
  const outletBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.015, 0.28),
    new THREE.MeshStandardMaterial({ color: 0x9ea2a6, metalness: 0.35, roughness: 0.45 })
  );
  outletBox.position.set(-0.35, VENUE.stageHeight + 0.005, 6.2);
  root.add(outletBox);

  // --- 3. Wing Walls (4-Story Cream/Beige Stucco with Shared Barred-Window Instancing!) ---
  const wallH = VENUE.eaveH;
  const wingThick = 0.6;
  const wingWallGeo = new THREE.BoxGeometry(wingThick, wallH, VENUE.archZ);

  // Collect grille bar matrices globally → 1 single InstancedMesh draw call instead of ~700 meshes!
  const grilleMatrices = [];
  const gDummy = new THREE.Object3D();

  const addWindow = (parent, x, y, z, w, h, rotY = 0, useBlue = false) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, h + 0.2, 0.14), mats.maroonTrim);
    wg.add(frame);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), useBlue ? mats.windowGlassBlue : mats.windowGlass);
    glass.position.z = 0.075;
    wg.add(glass);
    parent.add(wg);

    // Transform grille bars into world space
    wg.updateMatrixWorld(true);
    const vBars = Math.max(2, Math.floor(w / 0.34));
    for (let i = 1; i < vBars; i++) {
      gDummy.position.set(-w / 2 + (w / vBars) * i, 0, 0.095);
      gDummy.rotation.set(0, 0, 0);
      gDummy.scale.set(0.025, h, 0.028);
      gDummy.updateMatrix();
      grilleMatrices.push(new THREE.Matrix4().multiplyMatrices(wg.matrixWorld, gDummy.matrix));
    }
    const hBars = Math.max(2, Math.floor(h / 0.36));
    for (let j = 1; j < hBars; j++) {
      gDummy.position.set(0, -h / 2 + (h / hBars) * j, 0.095);
      gDummy.rotation.set(0, 0, 0);
      gDummy.scale.set(w, 0.025, 0.028);
      gDummy.updateMatrix();
      grilleMatrices.push(new THREE.Matrix4().multiplyMatrices(wg.matrixWorld, gDummy.matrix));
    }
  };

  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(wingWallGeo, mats.stucco);
    wall.position.set(side * (VENUE.halfW + wingThick / 2), wallH / 2, VENUE.archZ / 2);
    wall.receiveShadow = true;
    wall.castShadow = true;
    root.add(wall);

    const winYs = [1.85, 5.0, 8.3, 11.6];
    const rotY = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    const faceX = side * (VENUE.halfW - 0.02);

    winYs.forEach((wy, fi) => {
      VENUE.winZs.forEach((wz, zi) => {
        if (fi === 0 && zi === VENUE.winZs.length - 1) return;
        const isBlueLit = (fi === 1 && zi === 0 && side === 1) || (fi === 2 && zi === 1 && side === 1);
        addWindow(root, faceX, wy, wz, 2.75, 1.28, rotY, isBlueLit);
      });
    });

    // Raised double entrance doors near far open end
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.65, 1.9), mats.grille);
    door.position.set(side * (VENUE.halfW - 0.06), VENUE.stepRise + 0.65 + 1.32, 36.2);
    root.add(door);
    const doorStep = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 2.2), mats.maroonTrim);
    doorStep.position.set(side * (VENUE.halfW - 0.55), VENUE.stepRise + 0.32, 36.2);
    root.add(doorStep);

    for (const pz of [2.0, 18.2, 34.0]) {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, wallH, 6), mats.pipe);
      pipe.position.set(side * (VENUE.halfW - 0.08), wallH / 2, pz);
      root.add(pipe);
    }

    // Split-AC outdoor units ONLY on RIGHT wing ground floor
    if (side === 1) {
      for (const az of [11.2, 13.8]) {
        const ac = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.88), mats.acBody);
        ac.position.set(VENUE.halfW - 0.24, 1.52, az);
        ac.castShadow = true;
        root.add(ac);
        const fan = new THREE.Mesh(
          new THREE.CylinderGeometry(0.21, 0.21, 0.04, 12),
          new THREE.MeshStandardMaterial({ color: 0x3b3e42, roughness: 0.7 })
        );
        fan.rotation.z = Math.PI / 2;
        fan.position.set(VENUE.halfW - 0.43, 1.52, az - 0.14);
        root.add(fan);
      }
    }
  }

  // --- 4. Stage Back Wall (Z = 0) — ZERO window/sign collisions! ---
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(VENUE.width + wingThick * 2, wallH, 0.6), mats.stucco);
  backWall.position.set(0, wallH / 2, -0.3);
  backWall.receiveShadow = true;
  root.add(backWall);

  // Curved gable skylight sealed flush to roof peak (archY(x) + 0.25!)
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-VENUE.halfW, VENUE.eaveH - 0.05);
  for (let i = 0; i <= 24; i++) {
    const x = -VENUE.halfW + (i / 24) * VENUE.width;
    gableShape.lineTo(x, archY(x) + 0.28);
  }
  gableShape.lineTo(VENUE.halfW, VENUE.eaveH - 0.05);
  gableShape.closePath();
  const gableWall = new THREE.Mesh(new THREE.ShapeGeometry(gableShape), mats.skylightBlue);
  gableWall.position.z = 0.02;
  root.add(gableWall);

  const midPier = new THREE.Mesh(new THREE.BoxGeometry(3.8, VENUE.apexH - VENUE.eaveH + 0.3, 0.25), mats.stucco);
  midPier.position.set(0, (VENUE.eaveH + VENUE.apexH + 0.25) / 2, 0.05);
  root.add(midPier);

  // Central brick-textured panel behind stage backdrop mount (matches 20×9.5 ft cleanly!)
  const brickPanel = new THREE.Mesh(
    new THREE.BoxGeometry(VENUE.brickPanel.w, VENUE.brickPanel.h, 0.06),
    mats.panelBrick
  );
  brickPanel.position.set(0, VENUE.brickPanel.centerY, 0.02);
  brickPanel.receiveShadow = true;
  root.add(brickPanel);

  // TWO large square maroon "St. PETER'S ENGINEERING COLLEGE" signs
  const signMat = new THREE.MeshStandardMaterial({ map: tex.collegeSign, roughness: 0.72 });
  for (const s of VENUE.signs) {
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), signMat);
    signMesh.position.set(s.x, s.y, 0.06);
    root.add(signMesh);
  }

  // Exact back-wall windows positioned cleanly CLEAR of both red college signs (signs: x ∈ [-5.88,-2.62] & [2.62,5.88], y ∈ [5.58,9.02])
  addWindow(root, -7.45, 6.2,  0.03, 1.9, 1.25, 0, false);
  addWindow(root, -7.2,  9.9,  0.03, 2.0, 1.25, 0, false);
  addWindow(root, -1.6,  8.15, 0.03, 1.2, 1.4,  0, false);
  addWindow(root,  0.85, 6.35, 0.03, 1.25, 1.15, 0, true);
  addWindow(root,  0.85, 9.75, 0.03, 1.25, 1.25, 0, true);
  addWindow(root,  3.35, 10.2, 0.03, 2.15, 1.15, 0, false);
  addWindow(root,  6.9,  10.1, 0.03, 2.15, 1.15, 0, false);
  addWindow(root,  7.45, 6.25, 0.03, 1.9, 1.25, 0, false);
  // High windows cleanly above signs
  addWindow(root, -4.5, 12.6, 0.03, 1.6, 1.15, 0, true);
  addWindow(root, -1.2, 12.9, 0.03, 1.5, 1.15, 0, true);
  addWindow(root,  2.8, 12.6, 0.03, 1.6, 1.15, 0, true);
  addWindow(root,  6.0, 12.5, 0.03, 1.5, 1.15, 0, false);
  addWindow(root, -1.6, 5.2,  0.03, 1.1, 0.48, 0, false);

  // Flush ALL window grille bars in 1 single InstancedMesh!
  const grilleInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mats.grille, grilleMatrices.length);
  grilleMatrices.forEach((mat, i) => grilleInst.setMatrixAt(i, mat));
  grilleInst.instanceMatrix.needsUpdate = true;
  root.add(grilleInst);

  // ONE light-grey steel utility door — RIGHT side ONLY (cleanly clear of 20 ft backdrop!)
  const gd = VENUE.greyDoor;
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(gd.w, gd.h, 0.07), mats.greyDoor);
  doorMesh.position.set(gd.x, VENUE.stageHeight + gd.h / 2, 0.045);
  root.add(doorMesh);
  const doorSlit = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.38), mats.windowGlass);
  doorSlit.position.set(gd.x, VENUE.stageHeight + 1.48, 0.085);
  root.add(doorSlit);

  // TWO perforated terracotta jaali screens + dark recess pocket behind them
  const cornerDarkMat = new THREE.MeshStandardMaterial({ color: 0x2b1d17, roughness: 0.96 });
  for (const side of [-1, 1]) {
    const jW = VENUE.halfW - VENUE.jaaliInnerX; // 4.45 m
    const jH = VENUE.jaaliHeight;
    const jaaliMesh = new THREE.Mesh(new THREE.PlaneGeometry(jW, jH), mats.jaali);
    jaaliMesh.position.set(side * (VENUE.jaaliInnerX + jW / 2), VENUE.stageHeight + jH / 2, 0.65);
    jaaliMesh.castShadow = true;
    root.add(jaaliMesh);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(jW, 0.08, 0.12), mats.maroonTrim);
    cap.position.set(side * (VENUE.jaaliInnerX + jW / 2), VENUE.stageHeight + jH + 0.02, 0.65);
    root.add(cap);
    const backPocket = new THREE.Mesh(new THREE.PlaneGeometry(jW, jH), cornerDarkMat);
    backPocket.position.set(side * (VENUE.jaaliInnerX + jW / 2), VENUE.stageHeight + jH / 2, 0.06);
    root.add(backPocket);
  }

  // --- 5. Removable Roof Group (auto-hides in top-down Plan preset!) ---
  const roofGroup = new THREE.Group();
  roofGroup.name = 'roof-cutaway-group';

  const segsX = 30;
  const roofGeo = new THREE.PlaneGeometry(VENUE.width, VENUE.archZ, segsX, 1);
  roofGeo.rotateX(Math.PI / 2);
  const rp = roofGeo.attributes.position;
  for (let i = 0; i < rp.count; i++) {
    rp.setY(i, archY(rp.getX(i)));
  }
  roofGeo.computeVertexNormals();
  const roofMesh = new THREE.Mesh(roofGeo, mats.roof);
  roofMesh.position.set(0, 0.25, VENUE.archZ / 2);
  roofMesh.castShadow = true;
  roofMesh.receiveShadow = true;
  roofGroup.add(roofMesh);

  // Curved steel lattice trusses — instanced into 1 draw call (was 448 meshes!)
  const trussZs = [0.6, 6.2, 11.8, 17.4, 23.0, 28.6, 34.2, 39.7];
  const trussDepth = 0.88;
  const trussSegs = 14;
  const strutMatrices = [];
  const sDummy = new THREE.Object3D();
  trussZs.forEach((tz) => {
    for (let i = 0; i < trussSegs; i++) {
      const x1 = -VENUE.halfW + (i / trussSegs) * VENUE.width;
      const x2 = -VENUE.halfW + ((i + 1) / trussSegs) * VENUE.width;
      const y1Top = archY(x1) + 0.14;
      const y2Top = archY(x2) + 0.14;
      const y1Bot = y1Top - trussDepth;
      const y2Bot = y2Top - trussDepth;
      const addStrut = (ax, ay, bx, by) => {
        const dx = bx - ax, dy = by - ay;
        sDummy.position.set((ax + bx) / 2, (ay + by) / 2, tz);
        sDummy.rotation.set(0, 0, Math.atan2(dy, dx));
        sDummy.scale.set(Math.hypot(dx, dy), 0.085, 0.095);
        sDummy.updateMatrix();
        strutMatrices.push(sDummy.matrix.clone());
      };
      addStrut(x1, y1Top, x2, y2Top);
      addStrut(x1, y1Bot, x2, y2Bot);
      addStrut(x1, y1Bot, x1, y1Top);
      addStrut(x1, y1Bot, x2, y2Top);
    }
  });
  const trussInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mats.steel, strutMatrices.length);
  strutMatrices.forEach((m, i) => trussInst.setMatrixAt(i, m));
  trussInst.instanceMatrix.needsUpdate = true;
  roofGroup.add(trussInst);

  // Longitudinal steel purlin runs (positioned cleanly below roof shell, no overlap!)
  for (let p = 0; p <= 8; p++) {
    const px = -VENUE.halfW + (p / 8) * VENUE.width;
    const py = archY(px) - 0.02;
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, VENUE.archZ), mats.steel);
    purlin.position.set(px, py, VENUE.archZ / 2);
    roofGroup.add(purlin);
  }
  root.add(roofGroup);

  // --- 6. Overhead 6500K Stadium Floodlight Fixtures (proper YXZ tilt downward!) ---
  const floodMeshes = [];
  const addFlood = (x, y, z, rotY = 0) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.16), mats.floodFixture);
    box.position.set(x, y, z);
    box.rotation.order = 'YXZ';
    box.rotation.y = rotY;
    box.rotation.x = 0.52;
    root.add(box);
    floodMeshes.push(box);
  };
  for (const fx of [-6.0, -2.5, 2.5, 6.0]) addFlood(fx, 13.5, 0.38, 0);
  for (const fz of [8.5, 19.5, 31.0]) {
    addFlood(-VENUE.halfW + 0.35, 13.35, fz, Math.PI / 2);
    addFlood( VENUE.halfW - 0.35, 13.35, fz, -Math.PI / 2);
  }

  // --- 7. Exterior Single-Story Yellow Workshop Building Beyond Open Arch ---
  const shed = new THREE.Group();
  shed.position.set(0, 0, VENUE.shedZ);
  const shedWall = new THREE.Mesh(
    new THREE.BoxGeometry(36, 4.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xe7d28a, roughness: 0.9 })
  );
  shedWall.position.y = 2.2;
  shed.add(shedWall);
  const shedRoof = new THREE.Mesh(
    new THREE.BoxGeometry(37, 0.4, 9.6),
    new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.68, metalness: 0.15 })
  );
  shedRoof.position.y = 4.9;
  shedRoof.rotation.x = 0.18;
  shed.add(shedRoof);
  for (let bx = -13; bx <= 13; bx += 5.2) {
    const sw = new THREE.Mesh(
      new THREE.PlaneGeometry(2.6, 1.9),
      new THREE.MeshStandardMaterial({ color: 0x4c5157, roughness: 0.72 })
    );
    sw.position.set(bx, 2.1, -4.02);
    sw.rotation.y = Math.PI;
    shed.add(sw);
  }
  root.add(shed);

  // --- 8. Dual-15" Black PA Speaker Stacks ---
  const spkMat = new THREE.MeshStandardMaterial({ color: 0x1e1f21, roughness: 0.7 });
  const spkGrille = new THREE.MeshStandardMaterial({ color: 0x333538, roughness: 0.85 });
  for (const side of [-1, 1]) {
    const stack = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.62), spkMat);
    base.position.y = 0.475;
    base.castShadow = true;
    stack.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.05, 0.48), spkMat);
    top.position.y = 1.48;
    top.castShadow = true;
    stack.add(top);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.96), spkGrille);
    face.position.set(0, 1.48, 0.245);
    stack.add(face);
    stack.position.set(side * 6.9, VENUE.stageHeight, 6.8);
    stack.rotation.y = side * -0.18;
    root.add(stack);
  }

  return { root, roofGroup, mats, floodMeshes };
}
