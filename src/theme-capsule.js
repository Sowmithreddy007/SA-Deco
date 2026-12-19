import * as THREE from 'three';
import { VENUE } from './spec.js';

// Standalone additive prototype: 07 Time Capsule 2031 (Air-Mail / Vintage Indian Post-Office Memory Archive)
// Leaves prototypes 01–06 completely untouched!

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
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  } else if (clamp) {
    t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  }
  return t;
}

function drawAirMailBorder(ctx, w, h, thickness = 22) {
  const stripeW = 36;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, thickness);
  ctx.rect(0, h - thickness, w, thickness);
  ctx.rect(0, 0, thickness, h);
  ctx.rect(w - thickness, 0, thickness, h);
  ctx.clip();
  ctx.fillStyle = '#f3eada'; ctx.fillRect(0, 0, w, h);
  for (let i = -h; i < w + h; i += stripeW * 2) {
    ctx.fillStyle = '#b33a32';
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + stripeW, 0); ctx.lineTo(i + stripeW - h, h); ctx.lineTo(i - h, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b283a';
    ctx.beginPath(); ctx.moveTo(i + stripeW, 0); ctx.lineTo(i + stripeW * 1.65, 0); ctx.lineTo(i + stripeW * 1.65 - h, h); ctx.lineTo(i + stripeW - h, h); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function buildCapsuleTheme() {
  const root = new THREE.Group();
  root.name = 'theme-capsule-root';

  const drawFns = [];
  const regTex = (w, h, opts, fn) => {
    const [c, ctx] = makeCanvas(w, h);
    const t = texFrom(c, opts);
    const draw = () => { fn(ctx, w, h); t.needsUpdate = true; };
    draw();
    drawFns.push(draw);
    return t;
  };

  // 1. Hero 20×9.5 ft Vintage Air-Mail Postcard Backdrop
  const heroTex = regTex(1536, 730, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#f3eada'; ctx.fillRect(0, 0, w, h);
    drawAirMailBorder(ctx, w, h, 28);
    ctx.strokeStyle = 'rgba(27,40,58,0.28)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(48, 48, w - 96, h - 96);

    // Subtle vintage postage stamp in top-right corner
    ctx.fillStyle = '#b33a32'; ctx.fillRect(w - 246, 86, 152, 178);
    ctx.strokeStyle = '#f3eada'; ctx.lineWidth = 6; ctx.setLineDash([8, 8]);
    ctx.strokeRect(w - 246, 86, 152, 178); ctx.setLineDash([]);
    ctx.fillStyle = '#f3eada'; ctx.textAlign = 'center';
    ctx.font = '700 26px "Space Grotesk", sans-serif'; ctx.fillText('2026', w - 170, 146);
    ctx.font = '600 18px "Space Grotesk", sans-serif'; ctx.fillText('TO', w - 170, 180);
    ctx.font = '700 32px "Space Grotesk", sans-serif'; ctx.fillText('2031', w - 170, 224);

    // Circular cancellation postmark + wavy cancel lines
    ctx.strokeStyle = 'rgba(27,40,58,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(w - 315, 165, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(w - 315, 165, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(27,40,58,0.65)'; ctx.font = '700 14px "Space Grotesk", sans-serif';
    ctx.fillText('SPECANCIENS', w - 315, 162); ctx.fillText('HYD · DEC 26', w - 315, 180);

    // Top kicker
    ctx.textAlign = 'left'; ctx.fillStyle = '#b33a32';
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText('AIR MAIL  ·  TIME CAPSULE EDITION  ·  ST. PETER’S', 98, 138);

    // Single-line bold NOSTALGIA display wordmark
    ctx.textAlign = 'center'; ctx.fillStyle = '#1b283a';
    ctx.font = '700 300px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('NOSTALGIA', w / 2, 468);

    // Handwritten-style bottom rule & tagline
    ctx.strokeStyle = 'rgba(27,40,58,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(290, 514); ctx.lineTo(1246, 514); ctx.stroke();
    ctx.fillStyle = '#b33a32'; ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.fillText('SEAL IT TODAY.   OPEN IT IN 2031.', w / 2, 566);
    ctx.fillStyle = 'rgba(27,40,58,0.75)'; ctx.font = '500 18px "Space Grotesk", sans-serif';
    ctx.fillText('LEAVE A LETTER FOR YOUR FUTURE SELF  ·  DELIVERED AT THE NEXT REUNION', w / 2, 616);
  });

  // 2. Right Utility Door → Post-Office Pigeonhole Locker Wall (4 × 8 ft)
  const sigTex = regTex(512, 1024, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#1b283a'; ctx.fillRect(0, 0, w, h);
    drawAirMailBorder(ctx, w, h, 16);
    ctx.fillStyle = '#f3eada'; ctx.textAlign = 'center';
    ctx.font = '700 66px "Bebas Neue", Impact, sans-serif';
    ctx.fillText('TIME CAPSULE', w / 2, 108);
    ctx.fillStyle = '#c98e38'; ctx.font = '600 18px "Space Grotesk", sans-serif';
    ctx.fillText('DROP LETTERS BY BATCH · OPEN 2031', w / 2, 146);
    // 3×4 vintage post-box pigeonhole slots
    const batches = ["'10–'11", "'12–'13", "'14–'15", "'16–'17", "'18–'19", "'20–'21", "'22", "'23", "'24", "'25", "'26", "FACULTY"];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const bx = 42 + c * 148, by = 186 + r * 184;
        ctx.fillStyle = '#24354c'; ctx.fillRect(bx, by, 132, 158);
        ctx.strokeStyle = '#c98e38'; ctx.lineWidth = 2.5; ctx.strokeRect(bx, by, 132, 158);
        ctx.fillStyle = '#0e1622'; ctx.fillRect(bx + 20, by + 44, 92, 14); // mail slot!
        ctx.fillStyle = '#f3eada'; ctx.font = '700 22px "Space Grotesk", sans-serif';
        ctx.fillText(batches[r * 3 + c], bx + 66, by + 114);
      }
    }
    ctx.fillStyle = 'rgba(243,234,218,0.72)'; ctx.font = '600 16px "Space Grotesk", sans-serif';
    ctx.fillText('POSTMARK: DEC 2026  →  DEC 2031', w / 2, 976);
  });

  // 3. Legacy Photo-Op (8 × 8 ft giant postage stamp — hidden automatically in 3-Court mode!)
  const photoTex = regTex(640, 640, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#f3eada'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b33a32'; ctx.fillRect(46, 46, w - 92, h - 92);
    ctx.strokeStyle = '#f3eada'; ctx.lineWidth = 10; ctx.setLineDash([16, 14]);
    ctx.strokeRect(46, 46, w - 92, h - 92); ctx.setLineDash([]);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f3eada';
    ctx.font = '600 22px "Space Grotesk", sans-serif'; ctx.fillText('STAMP OF MEMORY · SPEC', w / 2, 198);
    ctx.font = '700 128px "Bebas Neue", Impact, sans-serif'; ctx.fillText('NOSTALGIA', w / 2, 344);
    ctx.fillStyle = '#f0d8a8'; ctx.font = '700 26px "Space Grotesk", sans-serif'; ctx.fillText('2026  →  2031', w / 2, 424);
  });

  // 4. Kraft-Parcel Center Aisle Runner w/ Air-Mail Border Stitching
  const runTex = regTex(256, 512, { repeat: [1, 10] }, (ctx, w, h) => {
    ctx.fillStyle = '#a07c53'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b33a32';
    for (let y = 0; y < h; y += 64) {
      ctx.fillRect(8, y, 10, 32); ctx.fillRect(w - 18, y, 10, 32);
    }
    ctx.fillStyle = '#1b283a';
    for (let y = 32; y < h; y += 64) {
      ctx.fillRect(8, y, 10, 32); ctx.fillRect(w - 18, y, 10, 32);
    }
    ctx.strokeStyle = 'rgba(243,234,218,0.45)'; ctx.lineWidth = 3; ctx.setLineDash([16, 14]);
    ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.setLineDash([]);
  });

  // 5. Giant Air-Mail Hanging Envelope Texture (suspended overhead!)
  const envTex = regTex(512, 340, { clamp: true }, (ctx, w, h) => {
    ctx.fillStyle = '#f3eada'; ctx.fillRect(0, 0, w, h);
    drawAirMailBorder(ctx, w, h, 14);
    ctx.strokeStyle = 'rgba(27,40,58,0.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(14, 14); ctx.lineTo(w / 2, h * 0.56); ctx.lineTo(w - 14, 14); ctx.stroke();
    // Vermilion & brass wax seal dot at flap tip
    ctx.fillStyle = '#b33a32'; ctx.beginPath(); ctx.arc(w / 2, h * 0.56, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d49d46'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#f3eada'; ctx.textAlign = 'center'; ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText('’31', w / 2, h * 0.56 + 6);
  });

  // Shared core meshes (exact ZERO-collision coordinates!)
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b283a, roughness: 0.85 });
  const hb = VENUE.heroBackdrop;
  const hero = new THREE.Mesh(new THREE.PlaneGeometry(hb.w, hb.h), new THREE.MeshStandardMaterial({ map: heroTex, roughness: 0.92 }));
  hero.position.set(0, hb.centerY, 0.095);
  root.add(hero);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(hb.w + 0.16, hb.h + 0.16, 0.05), frameMat);
  frame.position.set(0, hb.centerY, 0.062);
  root.add(frame);

  const sig = new THREE.Mesh(
    new THREE.BoxGeometry(1.22, 2.44, 0.08),
    [frameMat, frameMat, frameMat, frameMat, new THREE.MeshStandardMaterial({ map: sigTex, roughness: 0.88 }), frameMat]
  );
  sig.position.set(VENUE.greyDoor.x, VENUE.stageHeight + 1.22, 0.125);
  sig.castShadow = true;
  root.add(sig);

  const runMat = new THREE.MeshStandardMaterial({ map: runTex, roughness: 0.94 });
  const rLow = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 14.95), runMat);
  rLow.rotation.x = -Math.PI / 2; rLow.position.set(0, 0.012, 15.5); rLow.receiveShadow = true; root.add(rLow);
  const rUp = new THREE.Mesh(new THREE.PlaneGeometry(1.22, 16.5), runMat);
  rUp.rotation.x = -Math.PI / 2; rUp.position.set(0, VENUE.stepRise + 0.012, 31.35); rUp.receiveShadow = true; root.add(rUp);

  const photoGrp = new THREE.Group();
  photoGrp.name = 'legacy-photo-op';
  const opEdge = new THREE.MeshStandardMaterial({ color: 0xb33a32, roughness: 0.85 });
  const op = new THREE.Mesh(new THREE.BoxGeometry(2.44, 2.44, 0.14), [opEdge, opEdge, opEdge, opEdge, new THREE.MeshStandardMaterial({ map: photoTex, roughness: 0.9 }), opEdge]);
  op.position.y = 1.22; op.castShadow = true; photoGrp.add(op);
  for (const sx of [-1.28, 1.28]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.52, 0.18), frameMat);
    p.position.set(sx, 1.26, 0); photoGrp.add(p);
  }
  photoGrp.position.set(-6.35, VENUE.stepRise, 33.4);
  photoGrp.rotation.y = 0.58;
  root.add(photoGrp);

  // Overhead Postal Twine + Hanging Giant Air-Mail Envelopes (zero central pole, 1st-fl. windows!)
  const envMat = new THREE.MeshStandardMaterial({ map: envTex, roughness: 0.86, side: THREE.DoubleSide, emissive: 0x3b3228, emissiveIntensity: 0.25 });
  const kraftMat = new THREE.MeshStandardMaterial({ color: 0xa48056, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2b1e10, emissiveIntensity: 0.2 });
  const envGeo = new THREE.BoxGeometry(0.76, 0.50, 0.02);
  const twineMat = new THREE.LineBasicMaterial({ color: 0x735b3d });
  const envMeshes = [];

  [9.6, 15.2, 20.8, 26.4].forEach((bz, bi) => {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      pts.push(new THREE.Vector3(-VENUE.halfW + 0.06 + t * (VENUE.width - 0.12), VENUE.rigWindowY - 4 * 0.45 * t * (1 - t), bz));
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), twineMat));

    const cols = 9;
    for (let k = 0; k < cols; k++) {
      const t = (k + 0.5) / cols;
      const x = -7.6 + t * 15.2;
      const yLine = VENUE.rigWindowY - 4 * 0.45 * ((x + 9) / 18) * (1 - (x + 9) / 18);
      const drop = (k % 2 === 0 ? 0.24 : 0.42);
      const env = new THREE.Mesh(envGeo, (k + bi) % 3 === 1 ? kraftMat : envMat);
      env.position.set(x, yLine - drop - 0.24, bz);
      env.rotation.z = ((k % 2 === 0 ? 1 : -1) * 0.08);
      env.rotation.y = ((bi % 2 === 0 ? 1 : -1) * 0.08);
      env.userData.phase = bi * 1.1 + k * 0.65;
      root.add(env);
      envMeshes.push(env);
    }
  });

  // ICONIC Stage-Wing Props: Twin Vintage Vermilion-Red Indian Post-Box Pillars!
  const postRed = new THREE.MeshStandardMaterial({ color: 0xa62624, roughness: 0.48, metalness: 0.15 });
  const postDark = new THREE.MeshStandardMaterial({ color: 0x161616, roughness: 0.55, metalness: 0.25 });
  const postGold = new THREE.MeshStandardMaterial({ color: 0xd49d46, roughness: 0.4, metalness: 0.35 });
  for (const side of [-1, 1]) {
    const pb = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.34, 0.34, 16), postDark);
    base.position.y = 0.17; pb.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.05, 16), postRed);
    body.position.y = 0.86; body.castShadow = true; pb.add(body);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.29, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), postRed);
    dome.position.y = 1.38; pb.add(dome);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.022, 8, 20), postGold);
    band.rotation.x = Math.PI / 2; band.position.y = 1.34; pb.add(band);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.08), postDark);
    slot.position.set(0, 1.12, 0.26); pb.add(slot);
    pb.position.set(side * 5.2, VENUE.stageHeight, 7.25);
    root.add(pb);
  }

  function updateSway(elapsed) {
    if (!root.visible) return;
    envMeshes.forEach((e) => {
      e.rotation.x = Math.sin(elapsed * 1.15 + e.userData.phase) * 0.07;
    });
  }

  return {
    root,
    redrawSignage: () => drawFns.forEach((f) => f()),
    updateSway,
  };
}
