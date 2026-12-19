import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function finalize(canvas, { repeat = [1, 1], color = true, clamp = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  if (clamp) {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  } else {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createTextures() {
  const rng = mulberry(20261219);

  // 1. Cream/pale-beige college stucco
  const [stuccoC, sCtx] = makeCanvas(512, 512);
  sCtx.fillStyle = '#ddd0b2';
  sCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    sCtx.fillStyle = rng() > 0.5 ? 'rgba(255,248,230,0.06)' : 'rgba(130,112,84,0.055)';
    sCtx.fillRect(rng() * 512, rng() * 512, 1 + rng() * 5, 1 + rng() * 5);
  }
  for (let i = 0; i < 36; i++) {
    const x = rng() * 512;
    const g = sCtx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, 'rgba(110,95,72,0.06)');
    g.addColorStop(0.5, 'rgba(110,95,72,0.01)');
    g.addColorStop(1, 'rgba(110,95,72,0.05)');
    sCtx.fillStyle = g;
    sCtx.fillRect(x, 0, 4 + rng() * 14, 512);
  }
  const stucco = finalize(stuccoC, { repeat: [4, 2] });

  // 2. Terracotta brick (running bond + bump)
  const [brickC, bCtx] = makeCanvas(512, 256);
  const [brickBumpC, bbCtx] = makeCanvas(512, 256);
  bCtx.fillStyle = '#b49e8a';
  bCtx.fillRect(0, 0, 512, 256);
  bbCtx.fillStyle = '#303030';
  bbCtx.fillRect(0, 0, 512, 256);
  const rows = 8, cols = 8;
  const bh = 256 / rows, bw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * bw + offset + 2;
      const y = r * bh + 2;
      const shade = Math.floor((rng() - 0.5) * 26);
      bCtx.fillStyle = `rgb(${152 + shade}, ${82 + Math.floor(shade * 0.6)}, ${60 + Math.floor(shade * 0.5)})`;
      bCtx.fillRect(x, y, bw - 4, bh - 4);
      bbCtx.fillStyle = `rgb(${180 + shade}, ${180 + shade}, ${180 + shade})`;
      bbCtx.fillRect(x, y, bw - 4, bh - 4);
    }
  }
  const brick = finalize(brickC, { repeat: [3, 1.5] });
  const brickBump = finalize(brickBumpC, { repeat: [3, 1.5], color: false });
  const riserBrick = finalize(brickC, { repeat: [9, 0.85] });

  // 3. Perforated terracotta jaali screen (color + crisp alpha cutout)
  const [jCol, jc] = makeCanvas(256, 256);
  const [jAlpha, ja] = makeCanvas(256, 256);
  jc.fillStyle = '#8d4732';
  jc.fillRect(0, 0, 256, 256);
  ja.fillStyle = '#ffffff';
  ja.fillRect(0, 0, 256, 256);
  const cells = 2, cw = 128;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const cx = c * cw + cw / 2;
      const cy = r * cw + cw / 2;
      jc.strokeStyle = '#6f3422';
      jc.lineWidth = 6;
      jc.strokeRect(c * cw + 5, r * cw + 5, cw - 10, cw - 10);
      jc.strokeStyle = '#a85a41';
      jc.lineWidth = 3;
      jc.strokeRect(c * cw + 12, r * cw + 12, cw - 24, cw - 24);
      ja.fillStyle = '#000000';
      ja.beginPath();
      ja.moveTo(cx, cy - 28); ja.lineTo(cx + 28, cy); ja.lineTo(cx, cy + 28); ja.lineTo(cx - 28, cy);
      ja.closePath(); ja.fill();
      for (const [ox, oy] of [[-32, -32], [32, -32], [32, 32], [-32, 32]]) {
        ja.beginPath(); ja.arc(cx + ox, cy + oy, 13, 0, Math.PI * 2); ja.fill();
      }
      ja.fillStyle = '#ffffff';
      ja.fillRect(cx - 4, cy - 30, 8, 60);
      ja.fillRect(cx - 30, cy - 4, 60, 8);
      ja.beginPath(); ja.arc(cx, cy, 8, 0, Math.PI * 2); ja.fill();
    }
  }
  const jaaliMap = finalize(jCol, { repeat: [7, 4] });
  const jaaliAlpha = finalize(jAlpha, { repeat: [7, 4], color: false });

  // 4. Corrugated galvanized metal roof
  const [roofC, rCtx] = makeCanvas(512, 512);
  const [roofBC, rbCtx] = makeCanvas(512, 512);
  for (let x = 0; x < 512; x++) {
    const wave = 0.5 + 0.5 * Math.sin((x / 512) * Math.PI * 2 * 24);
    const v = Math.floor(172 + wave * 36);
    rCtx.fillStyle = `rgb(${v}, ${v + 3}, ${v + 5})`;
    rCtx.fillRect(x, 0, 1, 512);
    const bv = Math.floor(40 + wave * 200);
    rbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    rbCtx.fillRect(x, 0, 1, 512);
  }
  rCtx.fillStyle = 'rgba(70,76,82,0.22)';
  for (let y = 0; y < 512; y += 128) rCtx.fillRect(0, y, 512, 3);
  const roofMap = finalize(roofC, { repeat: [12, 10] });
  const roofBump = finalize(roofBC, { repeat: [12, 10], color: false });

  // 5. Lower Concrete Courtyard (true 18×15m aspect + real 6.1×13.4m badminton court lines!)
  const [courtC, cc] = makeCanvas(1024, 854);
  cc.fillStyle = '#c6c0b6';
  cc.fillRect(0, 0, 1024, 854);
  for (let i = 0; i < 10000; i++) {
    cc.fillStyle = rng() > 0.5 ? 'rgba(255,252,245,0.055)' : 'rgba(90,84,76,0.05)';
    cc.fillRect(rng() * 1024, rng() * 854, 3 + rng() * 7, 3 + rng() * 7);
  }
  cc.strokeStyle = 'rgba(85,78,70,0.28)';
  cc.lineWidth = 2;
  for (let i = 1; i < 6; i++) { cc.beginPath(); cc.moveTo((1024 / 6) * i, 0); cc.lineTo((1024 / 6) * i, 854); cc.stroke(); }
  for (let j = 1; j < 5; j++) { cc.beginPath(); cc.moveTo(0, (854 / 5) * j); cc.lineTo(1024, (854 / 5) * j); cc.stroke(); }
  const cwPx = 6.1 * (1024 / 18), chPx = 13.4 * (854 / 15), cxPx = 512, cyPx = 427;
  cc.strokeStyle = '#7e3633';
  cc.lineWidth = 5;
  cc.strokeRect(cxPx - cwPx / 2, cyPx - chPx / 2, cwPx, chPx);
  cc.lineWidth = 3.5;
  cc.beginPath();
  cc.moveTo(cxPx - cwPx * 0.42, cyPx - chPx / 2); cc.lineTo(cxPx - cwPx * 0.42, cyPx + chPx / 2);
  cc.moveTo(cxPx + cwPx * 0.42, cyPx - chPx / 2); cc.lineTo(cxPx + cwPx * 0.42, cyPx + chPx / 2);
  cc.moveTo(cxPx - cwPx / 2, cyPx - chPx * 0.145); cc.lineTo(cxPx + cwPx / 2, cyPx - chPx * 0.145);
  cc.moveTo(cxPx - cwPx / 2, cyPx + chPx * 0.145); cc.lineTo(cxPx + cwPx / 2, cyPx + chPx * 0.145);
  cc.moveTo(cxPx - cwPx / 2, cyPx - chPx * 0.44); cc.lineTo(cxPx + cwPx / 2, cyPx - chPx * 0.44);
  cc.moveTo(cxPx - cwPx / 2, cyPx + chPx * 0.44); cc.lineTo(cxPx + cwPx / 2, cyPx + chPx * 0.44);
  cc.moveTo(cxPx, cyPx - chPx / 2); cc.lineTo(cxPx, cyPx - chPx * 0.145);
  cc.moveTo(cxPx, cyPx + chPx * 0.145); cc.lineTo(cxPx, cyPx + chPx / 2);
  cc.stroke();
  const courtLower = finalize(courtC, { clamp: true });

  // Upper concrete court (clean sun-bleached troweled slab — no duplicate smeared court!)
  const [upperC, uc] = makeCanvas(512, 512);
  uc.fillStyle = '#cfc9be';
  uc.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    uc.fillStyle = rng() > 0.5 ? 'rgba(255,252,245,0.06)' : 'rgba(90,84,76,0.045)';
    uc.fillRect(rng() * 512, rng() * 512, 3 + rng() * 5, 3 + rng() * 5);
  }
  uc.strokeStyle = 'rgba(85,78,70,0.22)';
  uc.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    uc.beginPath(); uc.moveTo((512 / 4) * i, 0); uc.lineTo((512 / 4) * i, 512); uc.stroke();
    uc.beginPath(); uc.moveTo(0, (512 / 4) * i); uc.lineTo(512, (512 / 4) * i); uc.stroke();
  }
  const courtUpper = finalize(upperC, { clamp: true });

  const [concC, c2] = makeCanvas(512, 512);
  c2.fillStyle = '#bfb9b0';
  c2.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    c2.fillStyle = rng() > 0.5 ? 'rgba(255,255,250,0.045)' : 'rgba(80,74,66,0.045)';
    c2.fillRect(rng() * 512, rng() * 512, 4, 4);
  }
  c2.strokeStyle = 'rgba(80,75,68,0.22)';
  c2.lineWidth = 2;
  c2.strokeRect(1, 1, 510, 510);
  const concrete = finalize(concC, { repeat: [4, 2] });

  // 6. St. PETER'S ENGINEERING COLLEGE maroon sign
  const [signC, sg] = makeCanvas(512, 540);
  sg.fillStyle = '#8b1f29';
  sg.fillRect(0, 0, 512, 540);
  sg.strokeStyle = '#efe9df';
  sg.lineWidth = 8;
  sg.strokeRect(10, 10, 492, 520);
  sg.save();
  sg.translate(256, 175);
  sg.fillStyle = '#f5f1ea';
  sg.beginPath();
  sg.moveTo(-26, 20); sg.lineTo(-140, -68); sg.lineTo(-92, -52); sg.lineTo(-18, -8); sg.closePath(); sg.fill();
  sg.beginPath();
  sg.moveTo(26, 20); sg.lineTo(140, -68); sg.lineTo(92, -52); sg.lineTo(18, -8); sg.closePath(); sg.fill();
  sg.beginPath(); sg.arc(0, 12, 54, 0, Math.PI * 2); sg.fill();
  for (let i = 0; i < 10; i++) {
    sg.save(); sg.translate(0, 12); sg.rotate((i / 10) * Math.PI * 2);
    sg.fillRect(-10, -66, 20, 16); sg.restore();
  }
  sg.fillStyle = '#8b1f29';
  sg.beginPath(); sg.arc(0, 12, 26, 0, Math.PI * 2); sg.fill();
  sg.fillStyle = '#f5f1ea';
  sg.font = 'italic 600 18px Georgia, serif';
  sg.textAlign = 'center';
  sg.fillText('Giving Wings to Thoughts', 0, 118);
  sg.restore();
  sg.fillStyle = '#f5f1ea';
  sg.textAlign = 'center';
  sg.font = '700 66px Georgia, serif';
  sg.fillText("St. PETER'S", 256, 392);
  sg.font = '600 32px Georgia, serif';
  sg.fillText('ENGINEERING COLLEGE', 256, 444);
  const collegeSign = finalize(signC, { clamp: true });

  // 7–10. Typography-driven signage canvases (re-drawn automatically after webfonts finish loading!)
  const [heroC, hc] = makeCanvas(1536, 730);
  const [sigC, sc]  = makeCanvas(512, 1024);
  const [phC, pc]   = makeCanvas(640, 640);
  const [skC, sk]   = makeCanvas(1024, 160);
  const heroBackdrop = finalize(heroC, { clamp: true });
  const signatureWall = finalize(sigC, { clamp: true });
  const photoOp = finalize(phC, { clamp: true });
  const pastSkirt = finalize(skC, { clamp: true });

  const redrawSignage = () => {
    // Hero Backdrop (20 × 9.5 ft matte star-flex)
    const hRng = mulberry(1337);
    hc.fillStyle = '#151413';
    hc.fillRect(0, 0, 1536, 730);
    for (let i = 0; i < 12000; i++) {
      const a = 0.015 + hRng() * 0.03;
      hc.fillStyle = hRng() > 0.5 ? `rgba(240,234,222,${a})` : `rgba(0,0,0,${a * 1.4})`;
      hc.fillRect(hRng() * 1536, hRng() * 730, 2, 2);
    }
    const bm = hc.createLinearGradient(0, 0, 1536, 730);
    bm.addColorStop(0, 'rgba(234,229,218,0.03)');
    bm.addColorStop(0.45, 'rgba(234,229,218,0.10)');
    bm.addColorStop(0.6, 'rgba(234,229,218,0.02)');
    bm.addColorStop(1, 'rgba(184,93,62,0.09)');
    hc.fillStyle = bm;
    hc.fillRect(0, 0, 1536, 730);
    hc.strokeStyle = 'rgba(234,229,218,0.36)';
    hc.lineWidth = 2.5;
    hc.strokeRect(44, 42, 1448, 646);
    hc.fillStyle = '#e6a14a';
    hc.font = '600 24px "Space Grotesk", Arial, sans-serif';
    hc.textAlign = 'center';
    hc.fillText('SPECANCIENS  ·  ST. PETER’S ENGINEERING COLLEGE', 768, 154);
    hc.strokeStyle = 'rgba(234,229,218,0.3)';
    hc.beginPath(); hc.moveTo(450, 186); hc.lineTo(1086, 186); hc.stroke();
    hc.fillStyle = '#eee9de';
    hc.font = '700 300px "Bebas Neue", Impact, "Arial Narrow", sans-serif';
    hc.fillText('NOSTALGIA', 768, 466);
    hc.strokeStyle = 'rgba(234,229,218,0.3)';
    hc.beginPath(); hc.moveTo(390, 514); hc.lineTo(1146, 514); hc.stroke();
    hc.fillStyle = 'rgba(234,229,218,0.92)';
    hc.font = '500 28px "Space Grotesk", Arial, sans-serif';
    hc.fillText('WE GRADUATED.   WE NEVER LEFT.', 768, 568);
    hc.fillStyle = 'rgba(230,161,74,0.88)';
    hc.font = '600 19px "Space Grotesk", Arial, sans-serif';
    hc.fillText('ANNUAL ALUMNI REUNION  ·  HYDERABAD', 768, 616);
    heroBackdrop.needsUpdate = true;

    // Signature Wall (4 × 8 ft matte charcoal board masking right grey door)
    const sRng = mulberry(9911);
    sc.fillStyle = '#181615';
    sc.fillRect(0, 0, 512, 1024);
    sc.strokeStyle = 'rgba(234,229,218,0.42)';
    sc.lineWidth = 3;
    sc.strokeRect(20, 20, 472, 984);
    sc.fillStyle = '#e6a14a';
    sc.textAlign = 'center';
    sc.font = '600 20px "Space Grotesk", Arial, sans-serif';
    sc.fillText('SPECANCIENS ARCHIVE', 256, 86);
    sc.fillStyle = '#eee9de';
    sc.font = '700 80px "Bebas Neue", Impact, sans-serif';
    sc.fillText('LEAVE YOUR', 256, 174);
    sc.fillText('MARK', 256, 250);
    sc.strokeStyle = 'rgba(234,229,218,0.3)';
    sc.beginPath(); sc.moveTo(86, 282); sc.lineTo(426, 282); sc.stroke();
    sc.strokeStyle = 'rgba(234,229,218,0.54)';
    sc.lineWidth = 2.4;
    const batches = ["'12", "'15", "'18", "'19", "'20", "'22", "'23", "'24", "'25"];
    for (let i = 0; i < 26; i++) {
      const sx = 64 + sRng() * 340;
      const sy = 326 + sRng() * 580;
      sc.beginPath(); sc.moveTo(sx, sy);
      for (let k = 1; k <= 5; k++) sc.quadraticCurveTo(sx + k * 14, sy + (sRng() - 0.5) * 28, sx + k * 18, sy + (sRng() - 0.5) * 14);
      sc.stroke();
      if (i < batches.length) {
        sc.fillStyle = 'rgba(230,161,74,0.75)';
        sc.font = '600 15px "Space Grotesk", sans-serif';
        sc.fillText(batches[i], sx + 45, sy + 20);
      }
    }
    sc.fillStyle = 'rgba(234,229,218,0.68)';
    sc.font = '500 17px "Space Grotesk", Arial, sans-serif';
    sc.fillText('BATCH  ·  SIGN HERE  ·  FOREVER', 256, 962);
    signatureWall.needsUpdate = true;

    // Entry Photo-Op (8 × 8 ft)
    pc.fillStyle = '#ede3d2';
    pc.fillRect(0, 0, 640, 640);
    pc.fillStyle = '#4e1f22';
    pc.fillRect(46, 46, 548, 548);
    pc.strokeStyle = '#e6a14a';
    pc.lineWidth = 3;
    pc.strokeRect(66, 66, 508, 508);
    pc.fillStyle = '#f2e9da';
    pc.textAlign = 'center';
    pc.font = '600 20px "Space Grotesk", Arial, sans-serif';
    pc.fillText('WELCOME HOME', 320, 206);
    pc.font = '700 132px "Bebas Neue", Impact, sans-serif';
    pc.fillText('NOSTALGIA', 320, 348);
    pc.fillStyle = '#e6a14a';
    pc.font = '600 20px "Space Grotesk", Arial, sans-serif';
    pc.fillText('SPECANCIENS  ·  ST. PETER’S', 320, 412);
    pc.fillStyle = 'rgba(242,233,218,0.75)';
    pc.font = '500 17px "Space Grotesk", Arial, sans-serif';
    pc.fillText('#WeNeverLeft', 320, 472);
    photoOp.needsUpdate = true;

    // Past skirt banner
    sk.fillStyle = '#e7e4dc';
    sk.fillRect(0, 0, 1024, 160);
    for (let x = 0; x < 1024; x += 28) {
      sk.fillStyle = 'rgba(0,0,0,0.06)';
      sk.fillRect(x, 0, 8, 160);
    }
    sk.fillStyle = '#1d1d1c';
    sk.textAlign = 'center';
    sk.font = '700 68px "Bebas Neue", Impact, sans-serif';
    sk.fillText('WELCOME HOME, ALUMNI!!', 512, 106);
    pastSkirt.needsUpdate = true;
  };
  redrawSignage();

  // Past dark Nostalgia 2024 flex banner
  const [pastC, pa] = makeCanvas(1024, 520);
  pa.fillStyle = '#252932';
  pa.fillRect(0, 0, 1024, 520);
  const pg = pa.createRadialGradient(512, 220, 30, 512, 260, 480);
  pg.addColorStop(0, 'rgba(130,140,165,0.45)');
  pg.addColorStop(1, 'rgba(24,26,34,0.92)');
  pa.fillStyle = pg;
  pa.fillRect(0, 0, 1024, 520);
  for (let i = 0; i < 48; i++) {
    pa.fillStyle = `rgba(255,236,190,${0.08 + rng() * 0.25})`;
    pa.beginPath(); pa.arc(rng() * 1024, rng() * 240, 4 + rng() * 14, 0, Math.PI * 2); pa.fill();
  }
  pa.fillStyle = '#ebe8e0';
  pa.textAlign = 'center';
  pa.font = 'italic 600 128px Georgia, serif';
  pa.fillText('Nostalgia', 512, 290);
  pa.font = '600 44px Georgia, serif';
  pa.fillText('2024', 690, 360);
  const pastBanner = finalize(pastC, { clamp: true });

  const makeFabric = (hex, stripeHex) => {
    const [fc, fx] = makeCanvas(256, 256);
    fx.fillStyle = hex;
    fx.fillRect(0, 0, 256, 256);
    for (let x = 0; x < 256; x += 8) {
      fx.fillStyle = x % 16 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.06)';
      fx.fillRect(x, 0, 4, 256);
    }
    fx.fillStyle = stripeHex;
    fx.fillRect(0, 0, 256, 10);
    fx.fillRect(0, 246, 256, 10);
    return finalize(fc, { repeat: [1, 4] });
  };
  const muslinIvory = makeFabric('#efe6d5', 'rgba(140,120,90,0.14)');
  const muslinOxblood = makeFabric('#6e272b', 'rgba(35,10,12,0.22)');
  const muslinTerra = makeFabric('#b86445', 'rgba(85,35,20,0.18)');

  const [rpC, rp] = makeCanvas(256, 256);
  rp.fillStyle = '#5c1f24';
  rp.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    rp.fillStyle = rng() > 0.5 ? 'rgba(255,190,175,0.04)' : 'rgba(20,4,6,0.08)';
    rp.fillRect(rng() * 256, rng() * 256, 2, 2);
  }
  rp.fillStyle = 'rgba(230,161,74,0.32)';
  rp.fillRect(10, 0, 5, 256);
  rp.fillRect(241, 0, 5, 256);
  const runnerMaroon = finalize(rpC, { repeat: [1, 14] });

  const [glC, gx] = makeCanvas(128, 128);
  const gl = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gl.addColorStop(0.0, 'rgba(255,244,214,1.0)');
  gl.addColorStop(0.18, 'rgba(255,206,120,0.75)');
  gl.addColorStop(0.5, 'rgba(230,150,60,0.18)');
  gl.addColorStop(1.0, 'rgba(230,150,60,0.0)');
  gx.fillStyle = gl; gx.fillRect(0, 0, 128, 128);
  const glowWarm = finalize(glC, { clamp: true });

  const [gcC, gcx] = makeCanvas(128, 128);
  const glc = gcx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glc.addColorStop(0.0, 'rgba(240,248,255,1.0)');
  glc.addColorStop(0.22, 'rgba(205,226,255,0.55)');
  glc.addColorStop(0.6, 'rgba(170,200,245,0.12)');
  glc.addColorStop(1.0, 'rgba(170,200,245,0.0)');
  gcx.fillStyle = glc; gcx.fillRect(0, 0, 128, 128);
  const glowCool = finalize(gcC, { clamp: true });

  return {
    stucco, brick, brickBump, riserBrick,
    jaaliMap, jaaliAlpha, roofMap, roofBump,
    courtLower, courtUpper, concrete, collegeSign,
    heroBackdrop, signatureWall, photoOp, pastBanner, pastSkirt,
    muslinIvory, muslinOxblood, muslinTerra,
    runnerMaroon, glowWarm, glowCool,
    redrawSignage,
  };
}
