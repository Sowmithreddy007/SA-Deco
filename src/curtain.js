import * as THREE from 'three';
import { VENUE } from './spec.js';

// Center Vertical Wine-Red Sheer Mesh Partition System (Z = 23.0 m, 18 cm mid-courtyard step)
// NOT a full wall-to-wall curtain — sleek taut vertical burgundy diamond-mesh strips clustered
// strictly across the center zone (X ≈ ±1.55 → ±3.9 m), with wide open outer wings + a clear
// 3.1 m center walkway framed by shorter overhead header strips. Weighted bottom bars keep every
// vertical panel razor-straight & breeze-safe.

function createWineMeshTextures() {
  const w = 256, h = 512;
  const colC = document.createElement('canvas'); colC.width = w; colC.height = h;
  const cx = colC.getContext('2d');

  const alpC = document.createElement('canvas'); alpC.width = w; alpC.height = h;
  const ax = alpC.getContext('2d');

  // Rich burgundy / wine-red sheer fabric with soft vertical light sheen
  const g = cx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0.0, '#51111c');
  g.addColorStop(0.32, '#8b2133');
  g.addColorStop(0.55, '#681625');
  g.addColorStop(0.82, '#8e2437');
  g.addColorStop(1.0, '#4a0f19');
  cx.fillStyle = g;
  cx.fillRect(0, 0, w, h);

  // Subtle vertical pleated ridges
  for (let x = 0; x < w; x += 32) {
    const f = cx.createLinearGradient(x, 0, x + 32, 0);
    f.addColorStop(0, 'rgba(15,0,4,0.22)');
    f.addColorStop(0.45, 'rgba(255,175,190,0.14)');
    f.addColorStop(1, 'rgba(15,0,4,0.2)');
    cx.fillStyle = f;
    cx.fillRect(x, 0, 32, h);
  }

  // Open-weave diamond tulle alpha map (breathable & visibly sheer!)
  ax.fillStyle = '#999999';
  ax.fillRect(0, 0, w, h);

  const step = 16;
  ax.strokeStyle = '#f0f0f0';
  ax.lineWidth = 2.4;
  cx.strokeStyle = 'rgba(255,195,205,0.15)';
  cx.lineWidth = 1.2;
  for (let i = -h; i < w + h; i += step) {
    ax.beginPath(); ax.moveTo(i, 0); ax.lineTo(i + h, h); ax.stroke();
    ax.beginPath(); ax.moveTo(i, h); ax.lineTo(i + h, 0); ax.stroke();
    cx.beginPath(); cx.moveTo(i, 0); cx.lineTo(i + h, h); cx.stroke();
    cx.beginPath(); cx.moveTo(i, h); cx.lineTo(i + h, 0); cx.stroke();
  }
  ax.fillStyle = '#404040';
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const ox = (Math.floor(y / step) % 2) * (step / 2);
      ax.beginPath(); ax.arc(x + ox, y, 2.8, 0, Math.PI * 2); ax.fill();
    }
  }

  const map = new THREE.CanvasTexture(colC);
  map.wrapS = THREE.RepeatWrapping; map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 3); map.anisotropy = 4; map.colorSpace = THREE.SRGBColorSpace;

  const alphaMap = new THREE.CanvasTexture(alpC);
  alphaMap.wrapS = THREE.RepeatWrapping; alphaMap.wrapT = THREE.RepeatWrapping;
  alphaMap.repeat.set(1, 3); alphaMap.anisotropy = 4;
  return { map, alphaMap };
}

function createVerticalStrip(cx, width, topY, botY, z, mat, barMat, rotY = 0) {
  const height = topY - botY;
  const grp = new THREE.Group();
  grp.position.set(cx, 0, z);
  grp.rotation.y = rotY;

  const geo = new THREE.PlaneGeometry(width, height, 6, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) / width) + 0.5;
    pos.setZ(i, Math.sin(u * Math.PI * 5) * 0.025); // crisp micro-pleat keeps it taut & vertical
  }
  geo.computeVertexNormals();

  const panel = new THREE.Mesh(geo, mat);
  panel.position.y = botY + height / 2;
  panel.castShadow = false; // sheer diamond mesh — skips costly alpha shadow sampling!
  grp.add(panel);

  // Slim matte-charcoal top clamp bar & weighted bottom hem bar (real architectural hardware!)
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.055, 0.045), barMat);
  topBar.position.y = topY - 0.02;
  grp.add(topBar);

  const botBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, 0.06, 0.045), barMat);
  botBar.position.y = botY + 0.03;
  grp.add(botBar);

  return { grp, panel };
}

export function buildCurtain() {
  const root = new THREE.Group();
  root.name = 'wine-mesh-vertical-partitions';

  const { map, alphaMap } = createWineMeshTextures();

  const meshMat = new THREE.MeshStandardMaterial({
    map,
    alphaMap,
    color: 0xb8334a,
    emissive: 0x420b15,
    emissiveIntensity: 0.44,
    roughness: 0.85,
    metalness: 0.02,
    transparent: true,
    opacity: 0.86,
    alphaTest: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  const barMat = new THREE.MeshStandardMaterial({ color: 0x241e1d, roughness: 0.52, metalness: 0.25 });
  const cableMat = new THREE.MeshStandardMaterial({ color: 0x2a2624, roughness: 0.5, metalness: 0.35 });
  const goldAccentMat = new THREE.MeshStandardMaterial({ color: 0xd9a14c, roughness: 0.48, metalness: 0.3 });

  const Z = VENUE.lowerCourtEndZ;    // 23.0 m — exact 18 cm step dividing Court 1 ↔ Court 2
  const topY = VENUE.rigWindowY;      // 5.52 m — anchored directly to 1st-floor barred windows
  const botY = VENUE.stepRise + 0.04; // 0.22 m — floats cleanly above step deck with weighted hem!

  // 1. Minimalist overhead tension cable spanning wall-to-wall (zero heavy truss!)
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, VENUE.width - 0.1, 8), cableMat);
  cable.rotation.z = Math.PI / 2;
  cable.position.set(0, topY, Z);
  root.add(cable);

  // Subtle brass stop-collar marks flanking the central partition span
  const railSpan = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.065, 0.065), barMat);
  railSpan.position.set(0, topY, Z);
  root.add(railSpan);
  for (const sx of [-4.22, 4.22]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.09), goldAccentMat);
    cap.position.set(sx, topY, Z);
    root.add(cap);
  }

  // 2. Center Vertical Louvered Wine-Red Mesh Partitions (NOT wall-to-wall!)
  //    Left cluster: 4 tall slim vertical panels (-3.85 → -1.55 m, subtle angled louver twist for depth!)
  //    Right cluster: 4 tall slim vertical panels (+1.55 → +3.85 m)
  //    Center open walkway: X = -1.35 → +1.35 m (~9 ft wide unobstructed aisle right over the runner!)
  //    Outer wings: X = ±4.2 → ±9.0 m COMPLETELY OPEN (zero heavy curtain block!)
  const animated = [];
  const fullSpecs = [
    // Left flank cluster (height gently steps from outer slightly higher/shorter to tall inner frame!)
    { x: -3.85, w: 0.48, b: botY + 0.55, rot:  0.18 },
    { x: -3.12, w: 0.50, b: botY + 0.30, rot:  0.14 },
    { x: -2.38, w: 0.52, b: botY + 0.12, rot:  0.10 },
    { x: -1.62, w: 0.54, b: botY,        rot:  0.04 },
    // Right flank cluster (mirrored!)
    { x:  1.62, w: 0.54, b: botY,        rot: -0.04 },
    { x:  2.38, w: 0.52, b: botY + 0.12, rot: -0.10 },
    { x:  3.12, w: 0.50, b: botY + 0.30, rot: -0.14 },
    { x:  3.85, w: 0.48, b: botY + 0.55, rot: -0.18 },
  ];
  fullSpecs.forEach((s) => {
    const { grp, panel } = createVerticalStrip(s.x, s.w, topY - 0.03, s.b, Z, meshMat, barMat, s.rot);
    root.add(grp);
    animated.push(panel);
  });

  // 3. 3 Shorter Vertical Header Strips above the center walkway gap (X = -0.72, 0, +0.72, hanging 5.52 → 3.65 m)
  //    Clear walk-under height = 3.47 m (~11.4 ft!) — frames the center portal cleanly without blocking sightlines!
  [-0.78, 0, 0.78].forEach((hx, hi) => {
    const drop = hi === 1 ? 3.55 : 3.85;
    const { grp, panel } = createVerticalStrip(hx, 0.46, topY - 0.03, drop, Z, meshMat, barMat, 0);
    root.add(grp);
    animated.push(panel);
  });

  const crossGrp = new THREE.Group();
  crossGrp.name = 'curtain-cross-group';
  while (root.children.length > 0) crossGrp.add(root.children[0]);

  // 4. Option 4 Hybrid Winner Graphics (Strictly on Center crossGrp — keeps Walkway strips airy & clean!)
  //    a) Matte horizontal "WELCOME BACK" blade spanning the 3 center header strips
  //    b) Bold single-letter matte tiles: B A C K (left 4) | H O M E (right 4)
  //    c) 2 framed silver-halide B&W archival campus photo prints clipped under each letter (16 photos!)
  const makeGraphicTex = (w, h, fn) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    fn(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };

  // Horizontal "WELCOME BACK" header blade
  const wbTex = makeGraphicTex(1024, 224, (ctx, w, h) => {
    ctx.fillStyle = '#141312'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e6a14a'; ctx.lineWidth = 5; ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.strokeStyle = 'rgba(234,229,218,0.28)'; ctx.lineWidth = 2; ctx.strokeRect(24, 24, w - 48, h - 48);
    ctx.fillStyle = '#e6a14a'; ctx.textAlign = 'center';
    ctx.font = '600 20px "Space Grotesk", Arial, sans-serif';
    ctx.fillText('SPECANCIENS  ·  ST. PETER’S ALUMNI', w / 2, 62);
    ctx.fillStyle = '#f2ede3';
    ctx.font = '700 116px "Bebas Neue", Impact, "Arial Narrow", sans-serif';
    ctx.fillText('WELCOME BACK', w / 2, 168);
  });
  const bladeEdge = new THREE.MeshStandardMaterial({ color: 0x161413, roughness: 0.85 });
  const wbBlade = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 0.50, 0.045),
    [bladeEdge, bladeEdge, bladeEdge, bladeEdge, new THREE.MeshStandardMaterial({ map: wbTex, roughness: 0.86 }), bladeEdge]
  );
  wbBlade.position.set(0, 4.18, Z + 0.08);
  wbBlade.castShadow = true;
  crossGrp.add(wbBlade);

  // Subtle archival silver-halide B&W campus photo generator (16 unique graphic memories!)
  const captions = [
    'MAIN GATE', 'CANTEEN CHAI', 'QUAD STEPS', 'LAB BENCH',
    'LIBRARY', 'FIRST BELL', 'ARCH ROOF', 'FEST NIGHT',
    'BUS BAY', 'LAST BENCH', 'SUNSET WALK', 'GRAD TOSS',
    'CORRIDOR', 'OPEN MIC', 'RAIN DAY', 'SAME SQUAD',
  ];
  const makeArchivalPhoto = (idx) => makeGraphicTex(256, 310, (ctx, w, h) => {
    // Warm archival cream polaroid matte frame
    ctx.fillStyle = '#eee6d6'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1d1c1a'; ctx.fillRect(16, 16, w - 32, h - 72);
    // Silver-halide monochrome architectural photo composition (varied per card!)
    const px = 16, py = 16, pw = w - 32, ph = h - 72;
    const tone = ctx.createLinearGradient(px, py, px, py + ph);
    tone.addColorStop(0, idx % 2 === 0 ? '#5c5a56' : '#3a3936');
    tone.addColorStop(0.65, idx % 3 === 0 ? '#8e8a82' : '#69665f');
    tone.addColorStop(1, '#252422');
    ctx.fillStyle = tone; ctx.fillRect(px, py, pw, ph);
    ctx.save(); ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    const m = idx % 4;
    if (m === 0) { // Campus courtyard arches
      ctx.fillStyle = '#dcd7cc'; ctx.beginPath(); ctx.arc(w / 2, py + ph * 0.42, 68, Math.PI, 0); ctx.lineTo(w / 2 + 68, py + ph); ctx.lineTo(w / 2 - 68, py + ph); ctx.fill();
      ctx.fillStyle = '#2d2c29'; ctx.fillRect(px, py + ph * 0.72, pw, ph * 0.3);
    } else if (m === 1) { // Sunlit diagonal corridor beams
      ctx.fillStyle = 'rgba(244,238,226,0.58)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(px + i * 56, py); ctx.lineTo(px + i * 56 + 26, py); ctx.lineTo(px + i * 56 - 24, py + ph); ctx.lineTo(px + i * 56 - 50, py + ph); ctx.fill(); }
    } else if (m === 2) { // Squad silhouette line
      ctx.fillStyle = '#f0ebe0'; ctx.beginPath(); ctx.arc(w / 2, py + 74, 48, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#181715';
      [-58, -28, 0, 30, 58].forEach((ox, k) => {
        ctx.beginPath(); ctx.arc(w / 2 + ox, py + ph * 0.62 - (k % 2) * 8, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(w / 2 + ox - 11, py + ph * 0.67 - (k % 2) * 8, 22, 74);
      });
    } else { // Graduation / window grid + lantern bokeh
      ctx.strokeStyle = 'rgba(240,235,224,0.55)'; ctx.lineWidth = 4;
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) ctx.strokeRect(px + 28 + c * 60, py + 28 + r * 58, 44, 42);
      ctx.fillStyle = 'rgba(244,238,226,0.35)';
      ctx.beginPath(); ctx.arc(w * 0.35, py + 64, 24, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(w * 0.72, py + 112, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // Tiny grain border & archival caption
    ctx.fillStyle = '#2c2926'; ctx.textAlign = 'center';
    ctx.font = '600 18px "Space Grotesk", Arial, sans-serif';
    ctx.fillText(captions[idx % captions.length], w / 2, h - 22);
    // Tiny silver binder-clip top notch
    ctx.fillStyle = '#252422'; ctx.fillRect(w / 2 - 18, 2, 36, 10);
  });

  const letters = ['B', 'A', 'C', 'K', 'H', 'O', 'M', 'E'];
  const tileEdge = new THREE.MeshStandardMaterial({ color: 0x1e1b1a, roughness: 0.85 });
  const photoEdge = new THREE.MeshStandardMaterial({ color: 0xd9cfbc, roughness: 0.88 });
  const clipMat = new THREE.MeshStandardMaterial({ color: 0x201f1e, roughness: 0.4, metalness: 0.5 });

  fullSpecs.forEach((s, idx) => {
    const ch = letters[idx];
    const lTex = makeGraphicTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2ead9'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#5c1f24'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#1b1817'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '700 176px "Bebas Neue", Impact, sans-serif';
      ctx.fillText(ch, w / 2, h / 2 + 12);
    });
    const lMat = new THREE.MeshStandardMaterial({ map: lTex, roughness: 0.88 });
    const lTile = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.48, 0.025),
      [tileEdge, tileEdge, tileEdge, tileEdge, lMat, tileEdge]
    );
    lTile.position.set(s.x, 3.22, Z + 0.065);
    lTile.rotation.y = s.rot;
    lTile.castShadow = true;
    crossGrp.add(lTile);

    // 2 stacked archival B&W campus photo prints clipped below each letter!
    [2.32, 1.48].forEach((py, pi) => {
      const pTex = makeArchivalPhoto(idx * 2 + pi);
      const pMat = new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.86 });
      const pCard = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.51, 0.018),
        [photoEdge, photoEdge, photoEdge, photoEdge, pMat, photoEdge]
      );
      pCard.position.set(s.x, py, Z + 0.065);
      pCard.rotation.y = s.rot;
      pCard.rotation.z = (pi % 2 === 0 ? 0.03 : -0.035); // subtle lived-in polaroid tilt
      pCard.castShadow = true;
      crossGrp.add(pCard);

      const clip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.035, 0.035), clipMat);
      clip.position.set(s.x, py + 0.255, Z + 0.072);
      clip.rotation.y = s.rot;
      crossGrp.add(clip);
    });
  });

  // Two sleek weighted-base guide stanchions anchoring the innermost full-height strips subtly
  for (const sx of [-1.62, 1.62]) {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.05, 12), barMat);
    base.position.set(sx, VENUE.stepRise + 0.025, Z);
    crossGrp.add(base);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.12, 8), goldAccentMat);
    pin.position.set(sx, VENUE.stepRise + 0.08, Z);
    crossGrp.add(pin);
  }
  root.add(crossGrp);

  // 5. NEW OPTION: Walkway-Side Vertical Wine-Red Mesh Partitions (separating center aisle from seating!)
  //    Runs lengthwise along X = ±1.18 m from Z = 10.6 → 22.4 m (strictly Court 1, clear of chairs X=±1.45 & runner X=±0.61!)
  //    Spaced vertical sheer mesh louver strips (~0.52 m wide every ~2.2 m) so seating & stage stay visible through gaps!
  const walkwayGrp = new THREE.Group();
  walkwayGrp.name = 'curtain-walkway-group';
  const zStart = 9.6, zEnd = 23.0; // anchored cleanly from front 1st-fl. window line (9.6) to mid-court cable (23.0)!
  const walkZs = [11.2, 13.4, 15.6, 17.8, 20.0, 22.1];
  const walkAnimated = [];

  for (const side of [-1, 1]) {
    const wx = side * 1.14;
    // Longitudinal overhead tension cable connecting front Z=9.6 cross-rig to Z=23.0 portal rail!
    const runCable = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, zEnd - zStart, 8), cableMat);
    runCable.rotation.x = Math.PI / 2;
    runCable.position.set(wx, topY, (zStart + zEnd) / 2);
    walkwayGrp.add(runCable);

    // Subtle slim top rail spanning walkway strip zone
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, zEnd - zStart), barMat);
    rail.position.set(wx, topY, (zStart + zEnd) / 2);
    walkwayGrp.add(rail);

    // 6 spaced vertical wine-red sheer diamond-mesh strips per side (rotated 90° so faces run parallel to aisle!)
    walkZs.forEach((wz, idx) => {
      // Gentle height rhythm: taller near Z=22.1 portal, slightly shorter forward near stage for clean sightlines
      const stripBot = 0.08 + (idx < 2 ? 0.35 : 0.0);
      const { grp, panel } = createVerticalStrip(wx, 0.56, topY - 0.04, stripBot, wz, meshMat, barMat, Math.PI / 2);
      walkwayGrp.add(grp);
      walkAnimated.push(panel);
      // Small brass pin base on floor directly under outer walkway strips (keeps weighted hem calm in breeze)
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.03, 10), goldAccentMat);
      foot.position.set(wx, 0.015, wz);
      walkwayGrp.add(foot);
    });
  }
  // Anchor front cross-wire spanning X=-9..+9 at Z=9.6 (existing window line) so longitudinal cables visibly terminate!
  const frontWire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, VENUE.width - 0.1, 8), cableMat);
  frontWire.rotation.z = Math.PI / 2;
  frontWire.position.set(0, topY, zStart);
  walkwayGrp.add(frontWire);
  const backWire = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, VENUE.width - 0.1, 8), cableMat);
  backWire.rotation.z = Math.PI / 2;
  backWire.position.set(0, topY, zEnd);
  walkwayGrp.add(backWire);

  root.add(walkwayGrp);

  function setMode(mode) {
    // mode: 'off' | 'cross' | 'walkway' | 'both'
    crossGrp.visible = mode === 'cross' || mode === 'both';
    walkwayGrp.visible = mode === 'walkway' || mode === 'both';
    root.visible = crossGrp.visible || walkwayGrp.visible;
  }

  // Zero-buffer-upload breeze sway (subtle translation keeps top clamp bars locked to the cable!)
  function updateWind(elapsed) {
    if (!root.visible) return;
    if (crossGrp.visible) {
      animated.forEach((panel, idx) => {
        panel.position.z = Math.sin(elapsed * 1.1 + idx * 0.65) * 0.025;
      });
    }
    if (walkwayGrp.visible) {
      walkAnimated.forEach((panel, idx) => {
        panel.position.z = Math.sin(elapsed * 1.05 + idx * 0.55) * 0.02;
      });
    }
  }

  function updateGlow(darkness, floodsOn, bulbsOn) {
    if (bulbsOn && !floodsOn) {
      meshMat.emissive.setHex(0x731829);
      meshMat.emissiveIntensity = 0.65;
      meshMat.opacity = 0.85;
    } else if (floodsOn) {
      meshMat.emissive.setHex(0x460d18);
      meshMat.emissiveIntensity = 0.36;
      meshMat.opacity = 0.87;
    } else {
      meshMat.emissive.setHex(0x320912);
      meshMat.emissiveIntensity = 0.25 + (1 - darkness) * 0.3;
      meshMat.opacity = 0.86;
    }
  }

  setMode('cross');
  return { root, setMode, updateWind, updateGlow };
}
