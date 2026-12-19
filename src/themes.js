import * as THREE from 'three';
import { VENUE } from './spec.js';

// Additive themed prototypes — leaves Cloth & Lanterns 100% untouched!
// Zero bulbs required; all overhead rigs snap to verified 1st-floor barred windows (Y=5.52m, Z=9.6/15.2/20.8/26.4).

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function texFrom(canvas, { repeat = null, clamp = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  } else if (clamp) {
    t.wrapS = THREE.ClampToEdgeWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
  }
  return t;
}

function createRope(a, b, sag = 0.25, color = 0x3b352d) {
  const pts = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    pts.push(new THREE.Vector3(
      a.x + (b.x - a.x) * t,
      a.y + (b.y - a.y) * t - 4 * sag * t * (1 - t),
      a.z + (b.z - a.z) * t
    ));
  }
  return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color }));
}

function createCurvedRibbon(a, b, sag, width, mat, segs = 22) {
  const geo = new THREE.PlaneGeometry(1, 1, segs, 2);
  const pos = geo.attributes.position;
  const dir = new THREE.Vector3().subVectors(b, a);
  const perp = new THREE.Vector3(-dir.z, 0, dir.x).normalize();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5;
    const v = pos.getY(i);
    const droop = 4 * sag * u * (1 - u);
    pos.setXYZ(
      i,
      a.x + dir.x * u + perp.x * v * width,
      a.y + dir.y * u - droop,
      a.z + dir.z * u + perp.z * v * width
    );
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Helper: shared stage backdrop + sig wall + dual-slab runner + rotated photo-op at verified ZERO-collision coordinates!
function addThemeCore(grp, mats) {
  const hb = VENUE.heroBackdrop;
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(hb.w, hb.h), mats.hero);
  hero.position.set(0, hb.centerY, 0.095);
  grp.add(hero);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(hb.w + 0.16, hb.h + 0.16, 0.05), mats.frame);
  frame.position.set(0, hb.centerY, 0.062);
  grp.add(frame);

  const sig = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.44, 0.08),
    [mats.frame, mats.frame, mats.frame, mats.frame, mats.sig, mats.frame]
  );
  sig.position.set(VENUE.greyDoor.x, VENUE.stageHeight + 1.22, 0.125);
  sig.castShadow = true;
  grp.add(sig);

  const runLow = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 14.95), mats.runner);
  runLow.rotation.x = -Math.PI / 2;
  runLow.position.set(0, 0.012, 15.5);
  runLow.receiveShadow = true;
  grp.add(runLow);

  const runUp = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 16.5), mats.runner);
  runUp.rotation.x = -Math.PI / 2;
  runUp.position.set(0, VENUE.stepRise + 0.012, 31.35);
  runUp.receiveShadow = true;
  grp.add(runUp);

  const photoGrp = new THREE.Group();
  const op = new THREE.Mesh(
    new THREE.BoxGeometry(2.44, 2.44, 0.14),
    [mats.photoEdge, mats.photoEdge, mats.photoEdge, mats.photoEdge, mats.photo, mats.photoEdge]
  );
  op.position.y = 1.22;
  op.castShadow = true;
  photoGrp.add(op);
  for (const sx of [-1.28, 1.28]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.52, 0.18), mats.frame);
    p.position.set(sx, 1.26, 0);
    photoGrp.add(p);
  }
  photoGrp.name = 'legacy-photo-op';
  photoGrp.position.set(-6.35, VENUE.stepRise, 33.4);
  photoGrp.rotation.y = 0.58;
  grp.add(photoGrp);
}

export function buildThemes() {
  const root = new THREE.Group();
  root.name = 'themes-root';

  // Canvas contexts for redrawSignage() once webfonts settle
  const drawFns = [];
  const regTex = (w, h, opts, paintFn) => {
    const [c, ctx] = makeCanvas(w, h);
    const t = texFrom(c, opts);
    const redraw = () => { paintFn(ctx, w, h); t.needsUpdate = true; };
    redraw();
    drawFns.push(redraw);
    return t;
  };

  // =========================================================================
  // THEME 3 — ENGINEERING BLUEPRINT (Drafting Room Nostalgia)
  // =========================================================================
  const bpHero = regTex(1536, 730, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#14365f'; ctx.fillRect(0, 0, w, h);
    // Fine grid + major grid
    ctx.strokeStyle = 'rgba(165, 208, 248, 0.14)'; ctx.lineWidth = 1;
    for (let x = 0; x <= w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(195, 224, 252, 0.28)'; ctx.lineWidth = 1.6;
    for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 128) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // Drafting border & title block
    ctx.strokeStyle = '#f1eee6'; ctx.lineWidth = 3.5;
    ctx.strokeRect(36, 36, w - 72, h - 72);
    ctx.lineWidth = 1.5; ctx.strokeRect(48, 48, w - 96, h - 96);
    // Dimension arrows top & bottom
    ctx.fillStyle = '#8ec5f0'; ctx.font = '600 18px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('◄──────────────  SPAN: 20\'-0"  ·  REF: OPEN-AIR AUDITORIUM  ·  SCALE 1:1  ──────────────►', w / 2, 108);
    ctx.fillStyle = '#f5f2ea';
    ctx.font = '700 300px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 466);
    // Bottom CAD title block
    ctx.strokeStyle = '#f1eee6'; ctx.strokeRect(48, h - 152, w - 96, 104);
    ctx.beginPath(); ctx.moveTo(520, h - 152); ctx.lineTo(520, h - 48); ctx.moveTo(1060, h - 152); ctx.lineTo(1060, h - 48); ctx.stroke();
    ctx.fillStyle = '#e2a24b'; ctx.font = '600 16px "Space Grotesk", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('PROJECT / ORG', 74, h - 118); ctx.fillText('TAGLINE', 548, h - 118); ctx.fillText('SHEET / REV', 1088, h - 118);
    ctx.fillStyle = '#f1eee6'; ctx.font = '600 24px "Space Grotesk", sans-serif';
    ctx.fillText('SPECANCIENS · ST. PETER’S', 74, h - 80);
    ctx.fillText('WE GRADUATED. WE NEVER LEFT.', 548, h - 80);
    ctx.fillText('DWG-01 · ALUMNI REUNION', 1088, h - 80);
  });

  const bpSig = regTex(512, 1024, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#183f6e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(180,218,255,0.22)';
    for (let x = 0; x <= w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#f1eee6'; ctx.lineWidth = 3; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e2a24b';
    ctx.font = '600 18px "Space Grotesk", sans-serif'; ctx.fillText('REVISION LOG · SPEC', w / 2, 82);
    ctx.fillStyle = '#f5f2ea'; ctx.font = '700 72px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('PATCH', w / 2, 166); ctx.fillText('NOTES', w / 2, 236);
    ctx.strokeStyle = 'rgba(241,238,230,0.45)'; ctx.lineWidth = 2;
    for (let r = 0; r < 10; r++) {
      const y = 300 + r * 62;
      ctx.beginPath(); ctx.moveTo(46, y); ctx.lineTo(w - 46, y); ctx.stroke();
      ctx.fillStyle = 'rgba(142,197,240,0.75)'; ctx.font = '600 14px "Space Grotesk", sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`v'${14 + r}.0`, 52, y - 10);
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#f1eee6'; ctx.font = '500 15px "Space Grotesk", sans-serif';
    ctx.fillText('SIGN YOUR BATCH & NAME', w / 2, 974);
  });

  const bpPhoto = regTex(640, 640, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#14365f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(170,214,252,0.22)';
    for (let x = 0; x <= w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 32) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#f1eee6'; ctx.lineWidth = 4; ctx.strokeRect(38, 38, w - 76, h - 76);
    ctx.fillStyle = '#e2a24b'; ctx.textAlign = 'center'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('BUILT HERE · ST. PETER’S', w / 2, 198);
    ctx.fillStyle = '#f5f2ea'; ctx.font = '700 132px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 344);
    ctx.fillStyle = '#8ec5f0'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('DWG-02  ·  PHOTO BAY  ·  8\' × 8\'', w / 2, 424);
  });

  const bpRun = regTex(256, 512, { repeat: [1, 10] }, (ctx, w, h) => {
    ctx.fillStyle = '#253140'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(226, 236, 248, 0.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, h); ctx.moveTo(w - 14, 0); ctx.lineTo(w - 14, h); ctx.stroke();
    ctx.fillStyle = 'rgba(142,197,240,0.45)';
    for (let y = 0; y < h; y += 32) {
      ctx.fillRect(14, y, y % 128 === 0 ? 28 : 14, 2);
      ctx.fillRect(w - 14 - (y % 128 === 0 ? 28 : 14), y, y % 128 === 0 ? 28 : 14, 2);
    }
  });

  const bpRibbon = regTex(512, 128, { repeat: [2, 1] }, (ctx, w, h) => {
    ctx.fillStyle = '#194170'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(235,244,252,0.55)'; ctx.lineWidth = 3;
    ctx.strokeRect(2, 6, w - 4, h - 12);
    ctx.strokeStyle = 'rgba(142,197,240,0.32)'; ctx.lineWidth = 1.5;
    for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, h - 6); ctx.stroke(); }
    ctx.fillStyle = '#e2a24b'; ctx.font = '700 18px "Space Grotesk", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('18.0 m SPAN  ·  SPECANCIENS  ·  EST. ALUMNI', w / 2, 71);
  });

  const blueprintGrp = new THREE.Group();
  blueprintGrp.name = 'theme-blueprint';
  addThemeCore(blueprintGrp, {
    hero: new THREE.MeshStandardMaterial({ map: bpHero, roughness: 0.92 }),
    sig: new THREE.MeshStandardMaterial({ map: bpSig, roughness: 0.9 }),
    photo: new THREE.MeshStandardMaterial({ map: bpPhoto, roughness: 0.9 }),
    photoEdge: new THREE.MeshStandardMaterial({ color: 0x102847, roughness: 0.85 }),
    runner: new THREE.MeshStandardMaterial({ map: bpRun, roughness: 0.9 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x0f2542, roughness: 0.8 }),
  });

  // 5 taut parallel Blueprint drafting ribbons + suspended white set-square triangles!
  const bpRibbonMat = new THREE.MeshStandardMaterial({
    map: bpRibbon, roughness: 0.86, side: THREE.DoubleSide, emissive: 0x0d2138, emissiveIntensity: 0.35,
  });
  const bpWhiteTriMat = new THREE.MeshStandardMaterial({
    color: 0xeff2f6, roughness: 0.78, side: THREE.DoubleSide, emissive: 0x1d2d40, emissiveIntensity: 0.25,
  });
  const bpAmberTriMat = new THREE.MeshStandardMaterial({
    color: 0xe2a24b, roughness: 0.75, side: THREE.DoubleSide,
  });
  const triShape = new THREE.Shape();
  triShape.moveTo(0, 0.35); triShape.lineTo(-0.36, -0.35); triShape.lineTo(0.36, -0.35); triShape.closePath();
  const triHole = new THREE.Path();
  triHole.moveTo(0, 0.14); triHole.lineTo(-0.16, -0.2); triHole.lineTo(0.16, -0.2); triHole.closePath();
  triShape.holes.push(triHole);
  const triGeo = new THREE.ShapeGeometry(triShape);

  [9.6, 15.2, 20.8, 26.4].forEach((bz, bi) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, bz);
    const b = new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, bz);
    blueprintGrp.add(createCurvedRibbon(a, b, 0.42, 0.62, bpRibbonMat));
    blueprintGrp.add(createRope(a, b, 0.36, 0xd8e4f0));
    // Hanging architectural set-square triangles (sunboard cutouts!)
    for (let k = -6; k <= 6; k += 3) {
      if (bi === 0 && Math.abs(k) < 1) continue; // keep center sightline clean!
      const t = (k + 9) / 18;
      const yTop = VENUE.rigWindowY - 4 * 0.42 * t * (1 - t) - 0.25;
      const tri = new THREE.Mesh(triGeo, (k + bi) % 2 === 0 ? bpWhiteTriMat : bpAmberTriMat);
      tri.position.set(k, yTop - 0.48, bz);
      tri.rotation.z = (bi % 2 === 0 ? 0.22 : -0.22);
      blueprintGrp.add(tri);
      blueprintGrp.add(createRope(new THREE.Vector3(k, yTop, bz), new THREE.Vector3(k, yTop - 0.22, bz), 0, 0xd8e4f0));
    }
  });
  // Two crisp wing drafting-easel stands flanking the stage steps
  for (const side of [-1, 1]) {
    const easel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.45, 0.06), new THREE.MeshStandardMaterial({ map: bpSig, roughness: 0.85 }));
    easel.position.set(side * 5.15, VENUE.stageHeight + 1.05, 7.25);
    easel.rotation.y = side * -0.28;
    blueprintGrp.add(easel);
  }
  root.add(blueprintGrp);

  // =========================================================================
  // THEME 4 — 35MM FILM ARCHIVE (Monochrome Cinema Premiere)
  // =========================================================================
  const fmHero = regTex(1536, 730, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#0f0f0e'; ctx.fillRect(0, 0, w, h);
    // Film sprocket borders top & bottom
    ctx.fillStyle = '#eae5da';
    for (let x = 28; x < w - 20; x += 62) {
      ctx.fillRect(x, 22, 34, 24);
      ctx.fillRect(x, h - 46, 34, 24);
    }
    ctx.strokeStyle = 'rgba(234,229,218,0.28)'; ctx.lineWidth = 2;
    ctx.strokeRect(42, 74, w - 84, h - 148);
    // Red premiere accent line
    ctx.fillStyle = '#a82c2b'; ctx.fillRect(w / 2 - 220, 148, 440, 4);
    ctx.fillStyle = '#eae5da'; ctx.textAlign = 'center';
    ctx.font = '600 21px "Space Grotesk", sans-serif';
    ctx.fillText('NOW SHOWING  ·  35MM ALUMNI ARCHIVE  ·  SPECANCIENS', w / 2, 198);
    ctx.font = '700 310px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 486);
    ctx.fillStyle = 'rgba(234,229,218,0.86)'; ctx.font = '500 24px "Space Grotesk", sans-serif';
    ctx.fillText('DIRECTED BY TIME  ·  STARRING EVERY BATCH', w / 2, 558);
    ctx.fillStyle = '#a82c2b'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('ST. PETER’S ENGINEERING COLLEGE  ·  2.39 : 1', w / 2, 608);
  });

  const fmSig = regTex(512, 1024, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#141413'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#eae5da'; ctx.lineWidth = 3; ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#a82c2b'; ctx.fillRect(20, 20, w - 40, 62);
    ctx.fillStyle = '#f5f1ea'; ctx.textAlign = 'center'; ctx.font = '700 36px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('CAST & CREW', w / 2, 64);
    ctx.fillStyle = '#eae5da'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('SIGN THE END CREDITS', w / 2, 128);
    ctx.strokeStyle = 'rgba(234,229,218,0.25)';
    for (let i = 0; i < 12; i++) {
      const y = 185 + i * 62;
      ctx.beginPath(); ctx.moveTo(46, y); ctx.lineTo(w - 46, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(234,229,218,0.6)'; ctx.font = '600 15px "Space Grotesk", sans-serif';
    ctx.fillText('© SPECANCIENS ARCHIVE', w / 2, 974);
  });

  const fmPhoto = regTex(640, 640, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#111110'; ctx.fillRect(0, 0, w, h);
    // Clapperboard top stripes!
    ctx.fillStyle = '#eae5da';
    for (let x = 0; x < w; x += 90) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 45, 0); ctx.lineTo(x + 15, 110); ctx.lineTo(x - 30, 110); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = '#eae5da'; ctx.lineWidth = 4; ctx.strokeRect(24, 134, w - 48, h - 158);
    ctx.textAlign = 'center'; ctx.fillStyle = '#a82c2b'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('SCENE 01  ·  TAKE ∞', w / 2, 232);
    ctx.fillStyle = '#f5f2ea'; ctx.font = '700 132px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 376);
    ctx.fillStyle = 'rgba(234,229,218,0.78)'; ctx.font = '500 19px "Space Grotesk", sans-serif';
    ctx.fillText('CAMERA: MEMORIES  ·  DIR: US', w / 2, 466);
  });

  const fmRun = regTex(256, 512, { repeat: [1, 10] }, (ctx, w, h) => {
    ctx.fillStyle = '#7e1d1c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(234,229,218,0.5)';
    ctx.fillRect(10, 0, 5, h); ctx.fillRect(w - 15, 0, 5, h);
  });

  const fmStrip = regTex(512, 160, { repeat: [3, 1] }, (ctx, w, h) => {
    ctx.fillStyle = '#141413'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#eae5da';
    for (let x = 14; x < w; x += 42) {
      ctx.fillRect(x, 12, 22, 16);
      ctx.fillRect(x, h - 28, 22, 16);
    }
    // Silver-halide photo frames inside film strip
    for (let f = 0; f < 3; f++) {
      ctx.fillStyle = f % 2 === 0 ? '#5b5955' : '#858079';
      ctx.fillRect(14 + f * 166, 38, 150, 84);
      ctx.fillStyle = 'rgba(240,235,226,0.35)';
      ctx.fillRect(28 + f * 166, 52, 60, 56);
    }
  });

  const cinemaGrp = new THREE.Group();
  cinemaGrp.name = 'theme-cinema';
  addThemeCore(cinemaGrp, {
    hero: new THREE.MeshStandardMaterial({ map: fmHero, roughness: 0.94 }),
    sig: new THREE.MeshStandardMaterial({ map: fmSig, roughness: 0.9 }),
    photo: new THREE.MeshStandardMaterial({ map: fmPhoto, roughness: 0.9 }),
    photoEdge: new THREE.MeshStandardMaterial({ color: 0x161615, roughness: 0.85 }),
    runner: new THREE.MeshStandardMaterial({ map: fmRun, roughness: 0.9 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x121211, roughness: 0.85 }),
  });

  const fmRibbonMat = new THREE.MeshStandardMaterial({
    map: fmStrip, roughness: 0.88, side: THREE.DoubleSide, emissive: 0x1e1d1b, emissiveIntensity: 0.35,
  });
  // 5 perforated 35mm film-strip ribbons crossing front bays + hanging silver contact-sheet photo plates!
  const cardMatLight = new THREE.MeshStandardMaterial({ color: 0xddd7cb, roughness: 0.85, side: THREE.DoubleSide });
  const cardMatDark = new THREE.MeshStandardMaterial({ color: 0x2d2c29, roughness: 0.85, side: THREE.DoubleSide });
  [
    [9.6, 9.6, 0.45], [9.6, 15.2, 0.62], [15.2, 9.6, 0.56], [15.2, 20.8, 0.62], [20.8, 26.4, 0.55],
  ].forEach(([za, zb, sag], idx) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, za);
    const b = new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, zb);
    cinemaGrp.add(createCurvedRibbon(a, b, sag, 0.68, fmRibbonMat));
    // Hanging archival B&W contact-sheet frames along outer thirds (never blocking center NOSTALGIA!)
    if (idx % 2 === 0) {
      [-6.2, -4.0, 4.0, 6.2].forEach((kx, ki) => {
        const t = (kx + 9) / 18;
        const zHere = za + (zb - za) * t;
        const yTop = VENUE.rigWindowY - 4 * sag * t * (1 - t) - 0.25;
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.82), (ki + idx) % 2 === 0 ? cardMatLight : cardMatDark);
        plate.position.set(kx, yTop - 0.58, zHere);
        cinemaGrp.add(plate);
      });
    }
  });
  // Minimal stanchion posts flanking the premiere crimson carpet entry (lower court!)
  const postMat = new THREE.MeshStandardMaterial({ color: 0x22201d, roughness: 0.5, metalness: 0.2 });
  const ropeRed = new THREE.MeshStandardMaterial({ color: 0x8e1f22, roughness: 0.7 });
  for (const side of [-1, 1]) {
    [25.5, 29.0, 32.5, 36.0].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.92, 8), postMat);
      post.position.set(side * 0.92, VENUE.stepRise + 0.46, pz);
      cinemaGrp.add(post);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 10), postMat);
      base.position.set(side * 0.92, VENUE.stepRise + 0.025, pz);
      cinemaGrp.add(base);
    });
    for (let pz = 25.5; pz < 36.0; pz += 3.5) {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.5, 6), ropeRed);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * 0.92, VENUE.stepRise + 0.78, pz + 1.75);
      cinemaGrp.add(rail);
    }
  }
  root.add(cinemaGrp);

  // =========================================================================
  // THEME 5 — CHALKBOARD & CANTEEN (Warm College Notebook Nostalgia)
  // =========================================================================
  const cbHero = regTex(1536, 730, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#1e352b'; ctx.fillRect(0, 0, w, h);
    // Subtle chalk smudge clouds
    for (let i = 0; i < 65; i++) {
      ctx.fillStyle = `rgba(244,235,215,${0.015 + (i % 5) * 0.008})`;
      ctx.beginPath(); ctx.arc((i * 197) % w, (i * 131) % h, 45 + (i % 4) * 35, 0, Math.PI * 2); ctx.fill();
    }
    // Wooden chalkboard frame inside print
    ctx.strokeStyle = '#c89b68'; ctx.lineWidth = 18; ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = 'rgba(244,235,215,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(56, 56, w - 112, h - 112);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e5be7e';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.fillText('PERIOD 08  ·  LAST BENCH FOREVER  ·  SPECANCIENS', w / 2, 152);
    ctx.fillStyle = '#f4ebd7'; ctx.font = '700 300px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 466);
    ctx.strokeStyle = 'rgba(244,235,215,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(420, 504); ctx.lineTo(1116, 504); ctx.stroke();
    ctx.fillStyle = 'rgba(244,235,215,0.9)'; ctx.font = '500 26px "Space Grotesk", sans-serif';
    ctx.fillText('CHAI  ·  BACKBENCHES  ·  BUNKED LABS  ·  SAME SQUAD', w / 2, 566);
    ctx.fillStyle = '#d4825f'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('ATTENDANCE: PRESENT  ·  ST. PETER’S', w / 2, 620);
  });

  const cbSig = regTex(512, 1024, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#1e352b'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c89b68'; ctx.lineWidth = 14; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.textAlign = 'center'; ctx.fillStyle = '#e5be7e'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('ROLL CALL WALL', w / 2, 86);
    ctx.fillStyle = '#f4ebd7'; ctx.font = '700 66px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('LAST BENCH', w / 2, 166); ctx.fillText('CONFESSIONS', w / 2, 232);
    ctx.strokeStyle = 'rgba(244,235,215,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 10; i++) {
      const y = 300 + i * 62;
      ctx.beginPath(); ctx.moveTo(48, y); ctx.lineTo(w - 48, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244,235,215,0.72)'; ctx.font = '500 16px "Space Grotesk", sans-serif';
    ctx.fillText('WRITE WITH CHALK · STAY FOREVER', w / 2, 972);
  });

  const cbPhoto = regTex(640, 640, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#f4ebd7'; ctx.fillRect(0, 0, w, h);
    // Ruled notebook lines + red margin!
    ctx.strokeStyle = 'rgba(70,120,175,0.35)'; ctx.lineWidth = 2;
    for (let y = 76; y < h; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.strokeStyle = '#c44b45'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(96, 0); ctx.lineTo(96, h); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#1e352b'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('CLASS OF ALWAYS', 360, 206);
    ctx.font = '700 120px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', 360, 344);
    ctx.fillStyle = '#c86d4c'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('CANTEEN MEET  ·  ST. PETER’S', 360, 424);
  });

  const cbRun = regTex(256, 256, { repeat: [1, 14] }, (ctx, w, h) => {
    ctx.fillStyle = '#b4946c'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = y % 12 === 0 ? 'rgba(60,40,20,0.08)' : 'rgba(255,245,220,0.06)';
      ctx.fillRect(0, y, w, 3);
    }
    ctx.fillStyle = '#1e352b'; ctx.fillRect(10, 0, 10, h); ctx.fillRect(w - 20, 0, 10, h);
  });

  const campusGrp = new THREE.Group();
  campusGrp.name = 'theme-campus';
  addThemeCore(campusGrp, {
    hero: new THREE.MeshStandardMaterial({ map: cbHero, roughness: 0.94 }),
    sig: new THREE.MeshStandardMaterial({ map: cbSig, roughness: 0.92 }),
    photo: new THREE.MeshStandardMaterial({ map: cbPhoto, roughness: 0.9 }),
    photoEdge: new THREE.MeshStandardMaterial({ color: 0x1e352b, roughness: 0.85 }),
    runner: new THREE.MeshStandardMaterial({ map: cbRun, roughness: 0.95 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x5c4329, roughness: 0.85 }),
  });

  // Crisp cardstock pennant bunting across 1st-floor window bays (cream, sage-green, terracotta!)
  const penShape = new THREE.Shape();
  penShape.moveTo(-0.24, 0); penShape.lineTo(0.24, 0); penShape.lineTo(0, -0.52); penShape.closePath();
  const penGeo = new THREE.ShapeGeometry(penShape);
  const penCols = [0xf4ebd7, 0x1e352b, 0xc86d4c, 0xe5be7e];
  const penMats = penCols.map((hex) => new THREE.MeshStandardMaterial({
    color: hex, roughness: 0.85, side: THREE.DoubleSide, emissive: hex, emissiveIntensity: 0.12,
  }));
  [[9.6, 15.2], [15.2, 9.6], [15.2, 20.8], [20.8, 15.2], [20.8, 26.4], [26.4, 20.8]].forEach(([za, zb], li) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, za);
    const b = new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, zb);
    const sag = 0.56;
    campusGrp.add(createRope(a, b, sag, 0x5c4329));
    for (let k = 1; k < 22; k++) {
      const t = k / 22;
      const py = VENUE.rigWindowY - 4 * sag * t * (1 - t);
      const pen = new THREE.Mesh(penGeo, penMats[(k + li) % penMats.length]);
      pen.position.set(a.x + (b.x - a.x) * t, py, a.z + (b.z - a.z) * t);
      pen.rotation.y = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2;
      campusGrp.add(pen);
    }
  });
  // 4 Batch Timeline easel boards lining left & right palm edges!
  const easelMat = new THREE.MeshStandardMaterial({ color: 0xf4ebd7, roughness: 0.9 });
  const easelEdge = new THREE.MeshStandardMaterial({ color: 0x1e352b, roughness: 0.85 });
  [[-7.55, 15.2, "'10–'14"], [-7.55, 20.8, "'15–'18"], [7.55, 17.5, "'19–'22"], [7.55, 22.0, "'23–'26"]].forEach(([ex, ez, label]) => {
    const [ec, eCtx] = makeCanvas(256, 320);
    eCtx.fillStyle = '#f4ebd7'; eCtx.fillRect(0, 0, 256, 320);
    eCtx.strokeStyle = '#1e352b'; eCtx.lineWidth = 8; eCtx.strokeRect(10, 10, 236, 300);
    eCtx.fillStyle = '#c86d4c'; eCtx.font = '700 22px "Space Grotesk", sans-serif'; eCtx.textAlign = 'center';
    eCtx.fillText('BATCH ERA', 128, 72);
    eCtx.fillStyle = '#1e352b'; eCtx.font = '700 68px "Bebas Neue", Impact, sans-serif';
    eCtx.fillText(label, 128, 168);
    eCtx.fillStyle = '#5c4329'; eCtx.font = '500 18px "Space Grotesk", sans-serif';
    eCtx.fillText('MEMORY BOARD', 128, 224);
    eCtx.fillText('PIN PHOTOS HERE', 128, 260);
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.88, 1.12, 0.05),
      [easelEdge, easelEdge, easelEdge, easelEdge, new THREE.MeshStandardMaterial({ map: texFrom(ec), roughness: 0.9 }), easelMat]
    );
    board.position.set(ex, 1.25, ez);
    board.rotation.y = ex < 0 ? 0.65 : -0.65;
    campusGrp.add(board);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), easelEdge);
    leg.position.set(ex, 0.36, ez);
    campusGrp.add(leg);
  });
  root.add(campusGrp);

  // =========================================================================
  // THEME 6 — DECCAN TERRACOTTA (Minimalist Hyderabad Courtyard Craft)
  // =========================================================================
  const dcHero = regTex(1536, 730, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#261e1b'; ctx.fillRect(0, 0, w, h);
    // Warm terracotta inner border framed with Deccan / Charminar cusped arch!
    ctx.fillStyle = '#a84b30'; ctx.fillRect(42, 42, w - 84, h - 84);
    ctx.fillStyle = '#231d1a';
    ctx.beginPath();
    ctx.moveTo(140, h - 42);
    ctx.lineTo(140, 260);
    ctx.quadraticCurveTo(140, 96, w / 2, 72);
    ctx.quadraticCurveTo(w - 140, 96, w - 140, 260);
    ctx.lineTo(w - 140, h - 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#e0a23d'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#e0a23d';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.fillText('SPECANCIENS  ·  DECCAN EVENING  ·  HYDERABAD', w / 2, 186);
    ctx.fillStyle = '#f2e6cf'; ctx.font = '700 296px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 474);
    ctx.strokeStyle = 'rgba(224,162,61,0.55)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(430, 514); ctx.lineTo(1106, 514); ctx.stroke();
    ctx.fillStyle = 'rgba(242,230,207,0.9)'; ctx.font = '500 25px "Space Grotesk", sans-serif';
    ctx.fillText('ROOTED IN CAMPUS.  GATHERED AGAIN.', w / 2, 566);
    ctx.fillStyle = '#d49535'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('ST. PETER’S ENGINEERING COLLEGE', w / 2, 616);
  });

  const dcSig = regTex(512, 1024, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#9e452b'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#241e1b';
    ctx.beginPath();
    ctx.moveTo(38, h - 38); ctx.lineTo(38, 220);
    ctx.quadraticCurveTo(38, 66, w / 2, 46);
    ctx.quadraticCurveTo(w - 38, 66, w - 38, 220);
    ctx.lineTo(w - 38, h - 38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e0a23d'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#e0a23d'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('MEHFIL ARCHIVE', w / 2, 150);
    ctx.fillStyle = '#f2e6cf'; ctx.font = '700 68px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('GUEST', w / 2, 226); ctx.fillText('BOOK', w / 2, 294);
    ctx.strokeStyle = 'rgba(242,230,207,0.28)';
    for (let i = 0; i < 9; i++) {
      const y = 370 + i * 62;
      ctx.beginPath(); ctx.moveTo(68, y); ctx.lineTo(w - 68, y); ctx.stroke();
    }
  });

  const dcPhoto = regTex(640, 640, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#f0e4ce'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#a84b30';
    ctx.beginPath();
    ctx.moveTo(56, h - 48); ctx.lineTo(56, 230);
    ctx.quadraticCurveTo(56, 60, w / 2, 46);
    ctx.quadraticCurveTo(w - 56, 60, w - 56, 230);
    ctx.lineTo(w - 56, h - 48); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e0a23d'; ctx.lineWidth = 4; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#e0a23d'; ctx.font = '600 20px "Space Grotesk", sans-serif';
    ctx.fillText('AADAAB  ·  WELCOME BACK', w / 2, 224);
    ctx.fillStyle = '#f2e6cf'; ctx.font = '700 124px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 368);
    ctx.fillStyle = '#f0e4ce'; ctx.font = '600 19px "Space Grotesk", sans-serif';
    ctx.fillText('HYDERABAD  ·  ST. PETER’S', w / 2, 456);
  });

  const dcRun = regTex(256, 256, { repeat: [1, 14] }, (ctx, w, h) => {
    ctx.fillStyle = '#2a2625'; ctx.fillRect(0, 0, w, h);
    // Handloom ochre border + subtle geometric diamond weave
    ctx.fillStyle = '#d49535'; ctx.fillRect(10, 0, 12, h); ctx.fillRect(w - 22, 0, 12, h);
    ctx.fillStyle = '#b35235'; ctx.fillRect(28, 0, 6, h); ctx.fillRect(w - 34, 0, 6, h);
    ctx.strokeStyle = 'rgba(240,228,206,0.22)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w / 2, 16); ctx.lineTo(w / 2 + 34, 64); ctx.lineTo(w / 2, 112); ctx.lineTo(w / 2 - 34, 64); ctx.closePath();
    ctx.moveTo(w / 2, 144); ctx.lineTo(w / 2 + 34, 192); ctx.lineTo(w / 2, 240); ctx.lineTo(w / 2 - 34, 192); ctx.closePath();
    ctx.stroke();
  });

  const deccanGrp = new THREE.Group();
  deccanGrp.name = 'theme-deccan';
  addThemeCore(deccanGrp, {
    hero: new THREE.MeshStandardMaterial({ map: dcHero, roughness: 0.92 }),
    sig: new THREE.MeshStandardMaterial({ map: dcSig, roughness: 0.9 }),
    photo: new THREE.MeshStandardMaterial({ map: dcPhoto, roughness: 0.9 }),
    photoEdge: new THREE.MeshStandardMaterial({ color: 0x7b331e, roughness: 0.85 }),
    runner: new THREE.MeshStandardMaterial({ map: dcRun, roughness: 0.94 }),
    frame: new THREE.MeshStandardMaterial({ color: 0x241d1a, roughness: 0.86 }),
  });

  // Sculpted kora-cream & ochre parallel overhead swags with minimalist brass/terracotta tassel drops!
  const dcSwagMats = [
    new THREE.MeshStandardMaterial({ color: 0xf0e4ce, emissive: 0x3b3224, emissiveIntensity: 0.42, roughness: 0.92, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0xd49535, emissive: 0x3a2508, emissiveIntensity: 0.32, roughness: 0.9, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: 0xb35235, emissive: 0x33140b, emissiveIntensity: 0.35, roughness: 0.9, side: THREE.DoubleSide }),
  ];
  const tasselGeo = new THREE.OctahedronGeometry(0.11, 0);
  const tasselMat = new THREE.MeshStandardMaterial({ color: 0xe0a23d, roughness: 0.5, emissive: 0x3a2406, emissiveIntensity: 0.25 });
  const cordMat = new THREE.LineBasicMaterial({ color: 0x5c3822 });

  [9.6, 15.2, 20.8, 26.4].forEach((bz, bi) => {
    const a = new THREE.Vector3(-VENUE.halfW + 0.06, VENUE.rigWindowY, bz);
    const b = new THREE.Vector3( VENUE.halfW - 0.06, VENUE.rigWindowY, bz);
    const sag = 0.56 + (bi % 2) * 0.14;
    deccanGrp.add(createCurvedRibbon(a, b, sag, 1.05, dcSwagMats[bi % 3]));
    deccanGrp.add(createRope(a, b, sag * 0.92, 0x5c3822));
    // Vertical brass-ochre geometric drops along the outer thirds
    [-6.6, -4.4, 4.4, 6.6].forEach((dx) => {
      const t = (dx + 9) / 18;
      const yTop = VENUE.rigWindowY - 4 * sag * t * (1 - t);
      const dropLen = 0.55 + (Math.abs(dx) > 5 ? 0.25 : 0);
      deccanGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(dx, yTop, bz), new THREE.Vector3(dx, yTop - dropLen, bz),
      ]), cordMat));
      const charm = new THREE.Mesh(tasselGeo, tasselMat);
      charm.position.set(dx, yTop - dropLen, bz);
      charm.scale.set(0.85, 1.6, 0.85);
      deccanGrp.add(charm);
    });
  });

  // Two matte terracotta urns flanking the stage steps (zero clutter!)
  const urnMat = new THREE.MeshStandardMaterial({ color: 0xa84b30, roughness: 0.88 });
  const brassRim = new THREE.MeshStandardMaterial({ color: 0xd49535, roughness: 0.45, metalness: 0.35 });
  for (const side of [-1, 1]) {
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.2, 0.78, 14), urnMat);
    urn.position.set(side * 5.75, VENUE.stageHeight + 0.39, 7.25);
    deccanGrp.add(urn);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.035, 8, 18), brassRim);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(side * 5.75, VENUE.stageHeight + 0.78, 7.25);
    deccanGrp.add(rim);
  }
  root.add(deccanGrp);

  const groups = {
    blueprint: blueprintGrp,
    cinema: cinemaGrp,
    campus: campusGrp,
    deccan: deccanGrp,
  };

  function setActive(id) {
    Object.entries(groups).forEach(([key, g]) => {
      g.visible = key === id;
    });
  }

  function redrawSignage() {
    drawFns.forEach((fn) => fn());
  }

  setActive(null);
  return { root, groups, setActive, redrawSignage };
}
