import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  BUDGET_CAP_MAX,
  CAM_PRESETS,
  VENDOR_PINS,
  computeBudget,
} from './spec.js';
import { createTextures } from './textures.js';
import { buildVenue } from './venue.js';
import { buildDecor } from './decor.js';
import { buildThemes } from './themes.js';
import { buildCapsuleTheme } from './theme-capsule.js';
import { buildZones } from './zones.js';
import { buildCurtain } from './curtain.js';
import { setupLighting } from './lighting.js';
import { createTourController } from './tour.js';

const state = {
  compare: 'new',        // 'past' | 'split' | 'new'
  wipe: 0.5,             // 0..1
  overhead: 'cloth',     // 'cloth' | 'lanterns' | 'blueprint' | 'cinema' | 'campus' | 'deccan'
  curtain: 'cross',      // 'off' | 'cross' (Center default) | 'walkway' | 'both'
  bulbs: false,          // backup Edison bulbs + backlit jaali PARs (auto-links Floods!)
  layout: 'courts',      // 'courts' (3-court default) | 'seated' | 'mingling'
  hour: 16.5,            // 4:30 PM golden-hour daylight highlighting the Sun-Kissed Booth!
  floods: true,          // overhead 6500K stadium floods ON by default
  people: false,         // optional scale silhouettes
  pins: false,           // 3D ft/m vendor dimension callouts
  activePreset: 'hero',
  tourPlaying: false,
  tourSec: 0,
  recording: false,
};

let savedBeforeTour = null;

// DOM Hooks
const canvas = document.getElementById('scene-canvas');
const elLoader = document.getElementById('loader');
const elWipeLine = document.getElementById('wipe-line');
const elWipeHandle = document.getElementById('wipe-handle');
const elCallouts = document.getElementById('callout-layer');
const elBudgetPill = document.getElementById('live-budget-pill');
const elDrawer = document.getElementById('spec-drawer');
const elDrawerTitle = document.getElementById('drawer-title');
const elDrawerTotal = document.getElementById('drawer-total');
const elDrawerBar = document.getElementById('drawer-bar');
const elDrawerNote = document.getElementById('drawer-note');
const elBudgetTable = document.getElementById('budget-table');
const elTimeSlider = document.getElementById('time-slider');
const elClock = document.getElementById('clock-readout');
const elTourCaption = document.getElementById('tour-caption');
const elTourLabel = document.getElementById('tour-shot-label');
const elTourTitle = document.getElementById('tour-shot-title');
const elTourFill = document.getElementById('tour-progress-fill');
const elBtnTour = document.getElementById('btn-tour');
const elBtnBulbs = document.getElementById('btn-bulbs');
const elBtnFloods = document.getElementById('btn-floods');
const elBtnPeople = document.getElementById('btn-people');
const elBtnPins = document.getElementById('btn-pins');
const elRecBadge = document.getElementById('rec-badge');
const elRecPct = document.getElementById('rec-pct');
const elExportStatus = document.getElementById('export-status');
const elOrbitHint = document.getElementById('orbit-hint');
const elGuideCard = document.getElementById('guide-card');
const elBtnGuide = document.getElementById('btn-guide');
const GUIDE_KEY = 'nostalgia_3d_guide_seen_v1';

let renderer, scene, camera, controls, tex, venue, decor, themes, capsule, zones, curtain, lighting, tour;
let camLerp = null;
let shadowDirty = true;
let lastShadowHour = -1;
let lastBudgetKey = '';
let lastSceneKey = '';
let lastRenderTime = 0;
let interactionActiveUntil = 0;
let recorder = null;
const tmpVec = new THREE.Vector3();
const bumpActive = (ms = 650) => { interactionActiveUntil = Math.max(interactionActiveUntil, performance.now() + ms); };

try {
  renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'default', // avoids macOS discrete/integrated switch hitch on Intel Macs
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // cuts HiDPI fragment cost ~44% w/ razor-sharp UI
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // faster than PCFSoftShadowMap with crisp architectural shadows
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.25, 220);
  camera.position.set(...CAM_PRESETS.hero.pos);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 4;
  controls.maxDistance = 68;
  controls.target.set(...CAM_PRESETS.hero.target);
  controls.update();

  tex = createTextures();
  venue = buildVenue(tex);
  scene.add(venue.root);

  decor = buildDecor(tex);
  scene.add(decor.root);

  themes = buildThemes();
  scene.add(themes.root);

  capsule = buildCapsuleTheme();
  scene.add(capsule.root);

  zones = buildZones();
  scene.add(zones.root);

  curtain = buildCurtain();
  scene.add(curtain.root);

  lighting = setupLighting(scene, tex, venue.mats, venue.floodMeshes);
  tour = createTourController();

  // Pre-compile WebGL shaders upfront so switching 01–07 prototypes / Bulbs has zero first-click hitch!
  renderer.compile(scene, camera);

  // Re-bake signage canvases cleanly once Google Fonts finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      tex.redrawSignage();
      themes.redrawSignage();
      capsule.redrawSignage();
      zones.redrawSignage();
    }).catch(() => {});
  }
} catch (err) {
  elLoader.innerHTML = `<div class="loader-word">WEBGL</div><div class="loader-sub">Unable to initialize 3D view (${String(err.message || err)}). Try Chrome or Safari with hardware acceleration enabled.</div>`;
  throw err;
}

// Projected Vendor Callout Pins
const pinEls = VENDOR_PINS.map((p) => {
  const div = document.createElement('div');
  div.className = 'dim-pin';
  div.textContent = p.text;
  elCallouts.appendChild(div);
  return { ...p, el: div, vec: new THREE.Vector3(...p.pos) };
});

// =========================================================================
// HELPERS
// =========================================================================
function formatINR(num) {
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

// Rounds total minutes first so 12.999 renders "1:00 PM", never "13:00 PM"
function formatClock(hour) {
  const totalMin = Math.round(hour * 60) % (24 * 60);
  const h24 = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  const hh = h24 > 12 ? h24 - 12 : h24 === 0 ? 12 : h24;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  return `${hh}:${String(mins).padStart(2, '0')} ${ampm}`;
}

function setDrawerOpen(open) {
  elDrawer.classList.toggle('hidden', !open);
  document.body.classList.toggle('drawer-open', open);
}

function syncUI() {
  document.querySelectorAll('[data-compare]').forEach((b) => {
    b.classList.toggle('active', b.dataset.compare === state.compare);
  });
  document.querySelectorAll('[data-overhead]').forEach((b) => {
    b.classList.toggle('active', b.dataset.overhead === state.overhead);
  });
  document.querySelectorAll('[data-curtain]').forEach((b) => {
    b.classList.toggle('active', b.dataset.curtain === state.curtain);
  });
  elBtnBulbs.classList.toggle('active', state.bulbs);
  document.querySelectorAll('[data-layout]').forEach((b) => {
    b.classList.toggle('active', b.dataset.layout === state.layout);
  });
  document.querySelectorAll('[data-time]').forEach((b) => {
    b.classList.toggle('active', Math.abs(parseFloat(b.dataset.time) - state.hour) < 0.18);
  });
  document.querySelectorAll('.cam-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.cam === state.activePreset);
  });

  elTimeSlider.value = String(state.hour);
  elClock.textContent = formatClock(state.hour);
  elBtnFloods.classList.toggle('active', state.floods);
  elBtnPeople.classList.toggle('active', state.people);
  elBtnPins.classList.toggle('active', state.pins);
  elCallouts.classList.toggle('hidden', !state.pins || state.compare === 'past');

  // Auto-hide opaque roof in top-down Plan view so layout is fully visible!
  venue.roofGroup.visible = state.activePreset !== 'top';

  const showWipe = state.compare === 'split';
  elWipeLine.classList.toggle('hidden', !showWipe);
  if (showWipe) elWipeLine.style.left = `${(state.wipe * 100).toFixed(2)}%`;

  elBtnTour.textContent = state.tourPlaying ? '■ Stop' : '▶ Tour 42s';
  elBtnTour.classList.toggle('playing', state.tourPlaying);
  elTourCaption.classList.toggle('hidden', !state.tourPlaying);

  const budgetKey = `${state.overhead}|${state.bulbs}|${state.curtain}`;
  if (budgetKey !== lastBudgetKey) {
    lastBudgetKey = budgetKey;
    const b = computeBudget(state.overhead, state.bulbs, state.curtain);
    elBudgetPill.textContent = `${formatINR(b.total)} · ${b.shortLabel}`;
    elBudgetPill.style.borderColor = b.total <= BUDGET_CAP_MAX ? 'rgba(230, 161, 74, 0.55)' : '#d96459';
    elDrawerTitle.textContent = b.title;
    elDrawerTotal.textContent = formatINR(b.total);
    const pct = Math.min(100, (b.total / BUDGET_CAP_MAX) * 100);
    elDrawerBar.style.width = `${pct}%`;
    elDrawerBar.style.background = b.total <= 23800 ? '#88b884' : b.total <= BUDGET_CAP_MAX ? '#e09a48' : '#d96459';
    elDrawerNote.textContent = b.note;

    elBudgetTable.innerHTML = b.items
      .map(
        (row) => `
        <div class="b-row">
          <div>
            <span class="b-item">${row.item}</span>
            <span class="b-sub">${row.spec}</span>
          </div>
          <div class="b-cost">${formatINR(row.cost)}</div>
        </div>`
      )
      .join('');
    shadowDirty = true;
  }
  const sceneKey = `${state.compare}|${state.layout}|${state.overhead}|${state.curtain}|${state.bulbs}|${state.floods}`;
  if (sceneKey !== lastSceneKey) {
    lastSceneKey = sceneKey;
    shadowDirty = true;
  } else if (Math.abs(state.hour - lastShadowHour) > 0.15) {
    shadowDirty = true;
  }
  bumpActive(750);
}

function applyDecorMode(which) {
  const showPast = which === 'past';
  const isCustomTheme = ['blueprint', 'cinema', 'campus', 'deccan', 'capsule'].includes(state.overhead);
  const useCourts = !showPast && state.layout === 'courts';

  decor.pastGroup.visible = showPast;
  decor.newBaseGroup.visible = !showPast;
  if (decor.baseSwappables) {
    decor.baseSwappables.forEach((m) => {
      const isLegacyPhoto = m.name === 'legacy-photo-op';
      m.visible = !showPast && !isCustomTheme && !(useCourts && isLegacyPhoto);
    });
  }
  decor.clothGroup.visible = !showPast && state.overhead === 'cloth';
  decor.lanternsGroup.visible = !showPast && state.overhead === 'lanterns';
  themes.setActive(!showPast && ['blueprint', 'cinema', 'campus', 'deccan'].includes(state.overhead) ? state.overhead : null);
  capsule.root.visible = !showPast && state.overhead === 'capsule';
  // Hide legacy standalone photo-op inside active custom themes whenever 3-Court 2-booth layout is on!
  Object.values(themes.groups).forEach((g) => {
    const lp = g.getObjectByName('legacy-photo-op');
    if (lp) lp.visible = !useCourts;
  });
  const capPhoto = capsule.root.getObjectByName('legacy-photo-op');
  if (capPhoto) capPhoto.visible = !useCourts;

  decor.bulbsGroup.visible = !showPast && state.bulbs;
  curtain.setMode(showPast ? 'off' : state.curtain);
  zones.root.visible = useCourts;
  decor.seatingSeatedGroup.visible = state.layout === 'seated' || (showPast && state.layout === 'courts');
  decor.seatingMinglingGroup.visible = state.layout === 'mingling';
  decor.peopleGroup.visible = state.people;
}

function updatePins() {
  if (!state.pins || state.compare === 'past') return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  for (const p of pinEls) {
    tmpVec.copy(p.vec).project(camera);
    const onScreen = tmpVec.z > -1 && tmpVec.z < 1 && Math.abs(tmpVec.x) <= 1.02 && Math.abs(tmpVec.y) <= 1.02;
    if (!onScreen) {
      p.el.style.opacity = '0';
      continue;
    }
    p.el.style.left = `${(tmpVec.x * 0.5 + 0.5) * w}px`;
    p.el.style.top = `${(-tmpVec.y * 0.5 + 0.5) * h}px`;
    p.el.style.opacity = '1';
  }
}

function flyToPreset(name) {
  const p = CAM_PRESETS[name];
  if (!p) return;
  stopTour();
  state.activePreset = name;
  camLerp = {
    startPos: camera.position.clone(),
    startTgt: controls.target.clone(),
    endPos: new THREE.Vector3(...p.pos),
    endTgt: new THREE.Vector3(...p.target),
    t: 0,
  };
  syncUI();
}

function startTour(forRecording = false) {
  camLerp = null;
  savedBeforeTour = {
    people: state.people,
    pins: state.pins,
    hour: state.hour,
    compare: state.compare,
    wipe: state.wipe,
    activePreset: state.activePreset,
  };
  state.tourPlaying = true;
  state.tourSec = 0;
  state.activePreset = '';
  state.people = true;
  state.pins = false;
  setDrawerOpen(false);
  elGuideCard.classList.add('hidden');
  if (!forRecording) elOrbitHint.style.opacity = '0';
  syncUI();
}

function stopTour() {
  if (!state.tourPlaying && !state.recording) return;
  state.tourPlaying = false;
  if (recorder && recorder.state !== 'inactive') {
    try { recorder.stop(); } catch (_) {}
  }
  if (savedBeforeTour) {
    state.people = savedBeforeTour.people;
    state.pins = savedBeforeTour.pins;
    state.hour = savedBeforeTour.hour;
    state.compare = 'new';
    state.wipe = 0.5;
    state.activePreset = savedBeforeTour.activePreset || 'hero';
    savedBeforeTour = null;
  } else {
    state.compare = 'new';
  }
  controls.update();
  syncUI();
}

// =========================================================================
// RESIZE (includes adaptive portrait FOV so mobile phones never crop walls!)
// =========================================================================
function resize() {
  const w = Math.max(1, canvas.parentElement.clientWidth);
  const h = Math.max(1, canvas.parentElement.clientHeight);
  const aspect = w / h;
  const maxDpr = w <= 820 ? 1.35 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  camera.aspect = aspect;
  // On portrait phones (aspect < 1), widen vertical FOV smoothly so horizontal view stays roomy (zero cropped booths!)
  camera.fov = aspect < 1 ? Math.min(76, 48 + (1 - aspect) * 52) : 48;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  bumpActive(400);
}
window.addEventListener('resize', resize);
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(resize).observe(canvas.parentElement);
resize();

// =========================================================================
// CONTROLS & INTERACTIONS
// =========================================================================
document.querySelectorAll('[data-compare]').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopTour();
    state.compare = btn.dataset.compare;
    syncUI();
  });
});

document.querySelectorAll('[data-overhead]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.overhead = btn.dataset.overhead;
    if (state.compare === 'past') state.compare = 'new';
    syncUI();
  });
});

document.querySelectorAll('[data-curtain]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.curtain = btn.dataset.curtain;
    if (state.curtain !== 'off' && state.compare === 'past') state.compare = 'new';
    syncUI();
  });
});

elBtnBulbs.addEventListener('click', () => {
  state.bulbs = !state.bulbs;
  if (state.bulbs) {
    // Auto-link rule: WITH bulbs → stadium floods OFF (+ jump to 7:12 PM if daytime so mood reads instantly!)
    state.floods = false;
    if (state.compare === 'past') state.compare = 'new';
    if (state.hour < 17) state.hour = 19.2;
  } else {
    // Auto-link rule: WITHOUT bulbs → stadium floods ON!
    state.floods = true;
  }
  syncUI();
});

document.querySelectorAll('[data-layout]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.layout = btn.dataset.layout;
    syncUI();
  });
});

elTimeSlider.addEventListener('input', () => {
  stopTour();
  state.hour = parseFloat(elTimeSlider.value);
  syncUI();
});

document.querySelectorAll('[data-time]').forEach((btn) => {
  btn.addEventListener('click', () => {
    stopTour();
    state.hour = parseFloat(btn.dataset.time);
    syncUI();
  });
});

elBtnFloods.addEventListener('click', () => { state.floods = !state.floods; syncUI(); });
elBtnPeople.addEventListener('click', () => { state.people = !state.people; syncUI(); });
elBtnPins.addEventListener('click', () => { state.pins = !state.pins; syncUI(); });

elBtnTour.addEventListener('click', () => {
  if (state.tourPlaying) stopTour();
  else startTour(false);
});

document.querySelectorAll('.cam-btn').forEach((btn) => {
  btn.addEventListener('click', () => flyToPreset(btn.dataset.cam));
});

function dismissGuide() {
  elGuideCard.classList.add('hidden');
  try { localStorage.setItem(GUIDE_KEY, '1'); } catch (_) {}
}

elBtnGuide.addEventListener('click', () => {
  elGuideCard.classList.toggle('hidden');
});
document.getElementById('btn-guide-close').addEventListener('click', dismissGuide);
document.getElementById('btn-guide-ok').addEventListener('click', dismissGuide);
document.getElementById('btn-guide-tour').addEventListener('click', () => {
  dismissGuide();
  startTour(false);
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !elGuideCard.classList.contains('hidden')) dismissGuide();
});

// Show compact non-blocking guide automatically ONLY on a visitor's first open
let guideSeen = false;
try { guideSeen = localStorage.getItem(GUIDE_KEY) === '1'; } catch (_) {}
if (!guideSeen) elGuideCard.classList.remove('hidden');

const toggleDrawer = () => setDrawerOpen(elDrawer.classList.contains('hidden'));
document.getElementById('btn-drawer').addEventListener('click', toggleDrawer);
elBudgetPill.addEventListener('click', toggleDrawer);
document.getElementById('btn-close-drawer').addEventListener('click', () => setDrawerOpen(false));

let draggingWipe = false;
const setWipeFromClientX = (clientX) => {
  const rect = canvas.getBoundingClientRect();
  state.wipe = Math.max(0.04, Math.min(0.96, (clientX - rect.left) / rect.width));
  elWipeLine.style.left = `${(state.wipe * 100).toFixed(2)}%`;
};
elWipeHandle.addEventListener('pointerdown', (e) => {
  draggingWipe = true;
  elWipeHandle.setPointerCapture(e.pointerId);
  stopTour();
  e.stopPropagation();
});
window.addEventListener('pointermove', (e) => { if (draggingWipe) { setWipeFromClientX(e.clientX); bumpActive(300); } });
window.addEventListener('pointerup', () => { draggingWipe = false; });
controls.addEventListener('change', () => bumpActive(450));

controls.addEventListener('start', () => {
  camLerp = null;
  if (state.activePreset && state.activePreset !== 'top') {
    state.activePreset = '';
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
  } else if (state.activePreset === 'top') {
    state.activePreset = '';
    venue.roofGroup.visible = true;
    document.querySelectorAll('.cam-btn').forEach((b) => b.classList.remove('active'));
  }
  if (state.tourPlaying && !state.recording) stopTour();
  elOrbitHint.style.opacity = '0';
});

// =========================================================================
// EXPORTS (PNG Still · Centered Vendor Plan PNG · Escaped CSV · 42s WebM)
// =========================================================================
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function setStatus(msg) {
  elExportStatus.textContent = msg;
  setTimeout(() => { if (elExportStatus.textContent === msg) elExportStatus.textContent = ''; }, 5500);
}

const csvCell = (val) => `"${String(val).replace(/"/g, '""')}"`;
const suffix = () => `${state.overhead}${state.curtain !== 'off' ? '-' + state.curtain : ''}${state.bulbs ? '-bulbs' : ''}`;

document.getElementById('exp-still').addEventListener('click', () => {
  renderFrame(clock.elapsedTime);
  canvas.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `nostalgia-auditorium-${suffix()}-${Math.round(state.hour)}h.png`);
      setStatus('Saved viewport PNG still.');
    }
  }, 'image/png');
});

document.getElementById('exp-csv').addEventListener('click', () => {
  const b = computeBudget(state.overhead, state.bulbs, state.curtain);
  const lines = ['Item,Vendor Spec,Indicative INR'];
  b.items.forEach((x) => {
    lines.push(`${csvCell(x.item)},${csvCell(x.spec)},${x.cost}`);
  });
  lines.push(`${csvCell(`TOTAL (${b.shortLabel})`)},${csvCell('Indicative estimate — verify written vendor quotes')},${b.total}`);
  downloadBlob(new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' }), `nostalgia-boq-${suffix()}.csv`);
  setStatus('Exported Vendor BOQ CSV.');
});

// Centered Top-Down Annotated Vendor Floor & Rigging Plan PNG
document.getElementById('exp-plan').addEventListener('click', () => {
  const W = 1200, H = 1600;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const b = computeBudget(state.overhead, state.bulbs, state.curtain);

  ctx.fillStyle = '#f6f2ea';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#1a1918';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.fillStyle = '#1a1918';
  ctx.font = '700 40px sans-serif';
  ctx.fillText('NOSTALGIA — VENDOR FLOOR & RIGGING PLAN', 70, 96);
  ctx.font = '500 19px sans-serif';
  ctx.fillStyle = '#5c554c';
  ctx.fillText(`St. Peter's Open-Air Auditorium  |  ${b.shortLabel}  |  Est. ${formatINR(b.total)}  |  Verify w/ tape`, 70, 128);

  const scale = 32;
  const ox = (W - 18 * scale) / 2; // Dead-center courtyard horizontally!
  const oy = 190;
  const mx = (x) => ox + (x + 9) * scale;
  const mz = (z) => oy + z * scale;

  ctx.fillStyle = '#e5dfd3';
  ctx.fillRect(mx(-9), mz(0), 18 * scale, 40 * scale);
  ctx.strokeStyle = '#2c2926';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(mx(-9), mz(40)); ctx.lineTo(mx(-9), mz(0)); ctx.lineTo(mx(9), mz(0)); ctx.lineTo(mx(9), mz(40));
  ctx.stroke();

  // Stage slab + L/R steps
  ctx.fillStyle = '#d1c8b9';
  ctx.fillRect(mx(-9), mz(0), 18 * scale, 8 * scale);
  ctx.strokeStyle = '#7e2f2c'; ctx.lineWidth = 3;
  ctx.strokeRect(mx(-9), mz(0), 18 * scale, 8 * scale);
  ctx.fillStyle = '#555';
  ctx.fillRect(mx(-9), mz(8), 1.65 * scale, 1.7 * scale);
  ctx.fillRect(mx(7.35), mz(8), 1.65 * scale, 1.7 * scale);

  // PA speakers
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(mx(-7.25), mz(6.5), 0.7 * scale, 0.65 * scale);
  ctx.fillRect(mx(6.55), mz(6.5), 0.7 * scale, 0.65 * scale);

  // 4 ft Center aisle runner
  ctx.fillStyle = '#6c2429';
  ctx.fillRect(mx(-0.61), mz(8.0), 1.22 * scale, 31.6 * scale);

  // Hero 20 × 9.5 ft backdrop (NO overlap with grey door/sigWall!)
  ctx.fillStyle = '#151413';
  ctx.fillRect(mx(-3.05), mz(0.05), 6.10 * scale, 0.45 * scale);
  ctx.fillStyle = '#151413';
  ctx.font = '700 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('20 × 9.5 ft MATTE STAR-FLEX', mx(0), mz(1.25));

  // Bare Jaali screens
  ctx.fillStyle = '#a8533a';
  ctx.fillRect(mx(-8.95), mz(0.55), 4.4 * scale, 0.3 * scale);
  ctx.fillRect(mx(4.55), mz(0.55), 4.4 * scale, 0.3 * scale);
  ctx.fillStyle = '#7e2f2c'; ctx.font = '600 13px sans-serif';
  ctx.fillText('BARE JAALI', mx(-6.75), mz(1.55));
  ctx.fillText('BARE JAALI', mx(6.75), mz(1.55));

  // Single RIGHT grey door + 4 × 8 ft Signature Wall
  ctx.fillStyle = '#777';
  ctx.fillRect(mx(3.40), mz(0.0), 0.96 * scale, 0.16 * scale);
  ctx.fillStyle = '#201f1e';
  ctx.fillRect(mx(3.27), mz(0.18), 1.22 * scale, 0.34 * scale);
  ctx.font = '600 12px sans-serif';
  ctx.fillText('SIG. WALL (4×8 ft)', mx(3.88), mz(2.3));

  // 1st-floor window anchor ticks
  ctx.fillStyle = '#b85d3e';
  [9.6, 15.2, 20.8, 26.4].forEach((wz) => {
    ctx.fillRect(mx(-9.25), mz(wz - 0.18), 0.5 * scale, 0.36 * scale);
    ctx.fillRect(mx(8.75), mz(wz - 0.18), 0.5 * scale, 0.36 * scale);
  });

  // Overhead zone footprint
  const PLAN_OVERHEAD_LABELS = {
    cloth: 'OVERHEAD: 6 X/CREST MUSLIN SWAGS (~110 m @ 1st-FL WINDOWS)',
    lanterns: 'OVERHEAD: 42 MONOCHROME LANTERNS (3 ROWS BELOW SIGNS)',
    blueprint: 'OVERHEAD: 4 BLUEPRINT RIBBONS + 26 SET-SQUARE TRIANGLES',
    cinema: 'OVERHEAD: 5 × 35mm FILM STRIPS + B&W CONTACT PLATES',
    campus: 'OVERHEAD: 6 CARDSTOCK PENNANT LINES + 4 BATCH EASELS',
    deccan: 'OVERHEAD: 4 KORA/OCHRE SWAGS + 16 BRASS CHARM DROPS',
    capsule: 'OVERHEAD: 4 TWINE LINES + 36 HANGING AIR-MAIL ENVELOPES + 2 POST-BOXES',
  };
  ctx.setLineDash([10, 8]);
  ctx.strokeStyle = state.overhead === 'blueprint' ? '#14365f' : state.overhead === 'campus' ? '#1e352b' : state.overhead === 'cloth' || state.overhead === 'deccan' ? '#b85d3e' : '#4a4742';
  ctx.lineWidth = 3;
  ctx.strokeRect(mx(-8.9), mz(9.6), 17.8 * scale, 16.8 * scale);
  ctx.setLineDash([]);
  ctx.fillStyle = '#222'; ctx.font = '700 17px sans-serif';
  ctx.fillText(PLAN_OVERHEAD_LABELS[state.overhead] || PLAN_OVERHEAD_LABELS.cloth, mx(0), mz(17.5));
  if (state.bulbs) {
    ctx.fillStyle = '#b86b14';
    ctx.fillText('+ BACKUP: 6 × 20 m LED EDISON SPANS + JAALI PARs', mx(0), mz(18.6));
  }

  // Mid-court 18 cm step
  ctx.strokeStyle = '#8ea11d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(mx(-9), mz(23)); ctx.lineTo(mx(9), mz(23)); ctx.stroke();
  if (state.curtain === 'cross' || state.curtain === 'both') {
    ctx.fillStyle = '#7a1c2b';
    [-3.85, -3.12, -2.38, -1.62, 1.62, 2.38, 3.12, 3.85].forEach((px) => {
      ctx.fillRect(mx(px - 0.25), mz(22.84), 0.5 * scale, 0.32 * scale);
    });
    ctx.fillStyle = '#7a1c2b'; ctx.font = '700 13px sans-serif';
    ctx.fillText('CENTER VERTICAL MESH PARTITIONS (9 ft AISLE OPEN)', mx(0), mz(23.58));
  }
  if (state.curtain === 'walkway' || state.curtain === 'both') {
    ctx.fillStyle = '#7a1c2b';
    [11.2, 13.4, 15.6, 17.8, 20.0, 22.1].forEach((wz) => {
      ctx.fillRect(mx(-1.25), mz(wz - 0.28), 0.22 * scale, 0.56 * scale);
      ctx.fillRect(mx(1.03), mz(wz - 0.28), 0.22 * scale, 0.56 * scale);
    });
  }
  ctx.fillStyle = '#222'; ctx.font = '600 15px sans-serif';
  ctx.fillText('18 cm STEP — RADIUM GLOW TAPE (59 ft)', mx(0), mz(22.55));

  // Chairs & 3-Court Event Zones
  if (state.layout === 'courts') {
    ctx.fillStyle = 'rgba(70,64,58,0.28)';
    for (let r = 0; r < 10; r++) {
      const z = 10.4 + r * 1.12;
      for (let k = 0; k < 8; k++) {
        ctx.fillRect(mx(-1.68 - k * 0.68), mz(z - 0.2), 14, 14);
        ctx.fillRect(mx(1.24 + k * 0.68), mz(z - 0.2), 14, 14);
      }
    }
    ctx.fillStyle = '#222'; ctx.font = '700 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('COURT 01 · SEATING (~160)', mx(-5.2), mz(22.2));
    // Court 2/3 Divider
    ctx.strokeStyle = '#6e2a29'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx(-9), mz(31.5)); ctx.lineTo(mx(9), mz(31.5)); ctx.stroke();
    // Court 2 Left: Photo Booth #1
    ctx.save(); ctx.translate(mx(-5.7), mz(27.2)); ctx.rotate(-0.62);
    ctx.fillStyle = '#5c1f24'; ctx.fillRect(-1.3 * scale, -0.15 * scale, 2.6 * scale, 0.3 * scale);
    ctx.fillStyle = '#9b6e42'; ctx.fillRect(-0.85 * scale, 0.35 * scale, 1.7 * scale, 0.38 * scale);
    ctx.fillStyle = '#222'; ctx.font = '700 13px sans-serif'; ctx.fillText('BOOTH #1 (10×8 ft)', 0, 1.25 * scale);
    ctx.restore();
    // Court 2 Right: Food Court
    ctx.fillStyle = '#5c1f24';
    ctx.fillRect(mx(6.65), mz(24.5), 0.95 * scale, 2.65 * scale);
    ctx.fillRect(mx(6.65), mz(27.6), 0.95 * scale, 2.65 * scale);
    ctx.fillRect(mx(4.5), mz(24.4), 1.8 * scale, 0.72 * scale);
    ctx.fillStyle = '#5c1f24'; ctx.font = '700 14px sans-serif';
    ctx.fillText('FOOD COURT', mx(5.3), mz(27.2));
    // Court 3 Left: Sun-Kissed Booth #2
    ctx.save(); ctx.translate(mx(-5.7), mz(35.4)); ctx.rotate(-0.95);
    ctx.fillStyle = '#9b6e42'; ctx.fillRect(-1.5 * scale, -0.09 * scale, 3.0 * scale, 0.18 * scale);
    ctx.fillStyle = '#7b542f'; ctx.font = '700 13px sans-serif'; ctx.fillText('SUN-KISSED BOOTH #2', 0, 1.0 * scale);
    ctx.restore();
    // Court 3 Right: Registration Desk
    ctx.save(); ctx.translate(mx(5.5), mz(35.4)); ctx.rotate(0.35);
    ctx.fillStyle = '#181615'; ctx.fillRect(-1.42 * scale, -0.36 * scale, 2.84 * scale, 0.72 * scale);
    ctx.fillStyle = '#181615'; ctx.font = '700 13px sans-serif'; ctx.fillText('REGISTRATION DESK', 0, -0.6 * scale);
    ctx.restore();
    // Entry Portal Arch
    ctx.fillStyle = '#151413'; ctx.fillRect(mx(-2.55), mz(39.0), 5.1 * scale, 0.3 * scale);
    ctx.fillStyle = '#151413'; ctx.font = '700 13px sans-serif'; ctx.fillText('WELCOME ENTRY ARCH', mx(0), mz(38.6));
  } else {
    ctx.fillStyle = 'rgba(70,64,58,0.28)';
    const rows = state.layout === 'seated' ? 15 : 7;
    for (let r = 0; r < rows; r++) {
      const z = 10.6 + r * 1.15 + (r >= 10 ? 2.4 : 0);
      for (let k = 0; k < 8; k++) {
        ctx.fillRect(mx(-1.68 - k * 0.68), mz(z - 0.2), 14, 14);
        ctx.fillRect(mx(1.24 + k * 0.68), mz(z - 0.2), 14, 14);
      }
    }
    ctx.save();
    ctx.translate(mx(-6.35), mz(33.4));
    ctx.rotate(-0.58);
    ctx.fillStyle = '#4e1f22';
    ctx.fillRect(-1.22 * scale, -0.15 * scale, 2.44 * scale, 0.3 * scale);
    ctx.fillText('PHOTO-OP (8×8 ft)', 0, 0.9 * scale);
    ctx.restore();
  }

  // AC units hidden by bushy palms
  ctx.fillStyle = '#395e33';
  ctx.fillRect(mx(7.65), mz(10.8), 1.1 * scale, 4.6 * scale);
  ctx.fillStyle = '#203b1c'; ctx.font = '600 13px sans-serif';
  ctx.save(); ctx.translate(mx(7.35), mz(13.2)); ctx.rotate(-Math.PI / 2);
  ctx.fillText('PALMS HIDE AC UNITS', 0, 0); ctx.restore();

  // Arch label
  ctx.fillStyle = '#1a1918'; ctx.font = '700 19px sans-serif';
  ctx.fillText('▲ OPEN ARCH ENTRY (FACING YELLOW WORKSHOP SHED) ▲', mx(0), mz(39.3));

  ctx.font = '700 20px sans-serif';
  ctx.fillText('WIDTH: 59 ft (18.0 m)', mx(0), mz(-0.65));
  ctx.save(); ctx.translate(mx(-10.1), mz(20)); ctx.rotate(-Math.PI / 2);
  ctx.fillText('DEPTH: 131 ft (40 m)  |  STAGE 26 ft  |  LOWER 49 ft  |  UPPER 56 ft', 0, 0);
  ctx.restore();

  ctx.textAlign = 'left'; ctx.font = '500 15px sans-serif'; ctx.fillStyle = '#5c554c';
  ctx.fillText('Rigging strictly at 1st-floor barred windows (5.5 m / 18 ft). Confirm all spans with a tape before printing or cutting.', 70, H - 56);

  c.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, `nostalgia-vendor-plan-${suffix()}.png`);
      setStatus('Exported Top-Down Vendor Plan PNG.');
    }
  }, 'image/png');
});

// Photo Booth Build Sheet PNG (2 architectural front elevations + materials + shoot guide!)
document.getElementById('exp-booths').addEventListener('click', () => {
  const W = 1600, H = 980;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f2ea'; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = '#1a1918'; ctx.lineWidth = 2; ctx.strokeRect(32, 32, W - 64, H - 64);

  ctx.fillStyle = '#1a1918'; ctx.font = '700 38px sans-serif';
  ctx.fillText('NOSTALGIA — PHOTO BOOTH BUILD SHEET (2 BOOTHS)', 64, 92);
  ctx.fillStyle = '#5c554c'; ctx.font = '500 18px sans-serif';
  ctx.fillText('St. Peter’s Open-Air Auditorium  |  Court 2 (Shaded Signature) & Court 3 (Sun-Kissed Daylight)', 64, 124);

  // Panel 1 — Booth #1
  ctx.strokeStyle = '#2d2825'; ctx.lineWidth = 1.5; ctx.strokeRect(64, 158, 710, 756);
  ctx.fillStyle = '#5c1f24'; ctx.font = '700 22px sans-serif';
  ctx.fillText('BOOTH #1 · SIGNATURE ARCH (COURT 2, LEFT)', 94, 200);
  ctx.fillStyle = '#5c554c'; ctx.font = '500 16px sans-serif';
  ctx.fillText('10 ft W × 8 ft H × 4 ft D  |  Works 12 PM shade & 7 PM stadium lights', 94, 226);

  // Elevation drawing Booth #1
  ctx.fillStyle = '#a84f34'; ctx.fillRect(118, 336, 130, 310); // fluted side wing
  ctx.fillStyle = '#201b19';
  for (let i = 0; i < 5; i++) ctx.fillRect(128 + i * 24, 342, 8, 298);
  ctx.fillStyle = '#efe6d5'; ctx.fillRect(248, 290, 340, 356);
  ctx.fillStyle = '#5c1f24';
  ctx.beginPath(); ctx.moveTo(278, 646); ctx.lineTo(278, 430);
  ctx.arc(418, 430, 140, Math.PI, 0, false); ctx.lineTo(558, 646); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#e6a14a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(294, 646); ctx.lineTo(294, 434);
  ctx.arc(418, 434, 124, Math.PI, 0, false); ctx.lineTo(542, 646); ctx.stroke();
  ctx.fillStyle = '#f5efe2'; ctx.textAlign = 'center'; ctx.font = '700 44px sans-serif';
  ctx.fillText('NOSTALGIA', 418, 466);
  ctx.fillStyle = '#9b6e42'; ctx.fillRect(306, 588, 224, 14); // wooden bench
  ctx.fillStyle = '#201b19'; ctx.fillRect(318, 602, 10, 44); ctx.fillRect(508, 602, 10, 44);
  ctx.fillStyle = '#395e33'; ctx.beginPath(); ctx.arc(628, 560, 44, 0, Math.PI * 2); ctx.fill();
  ctx.textAlign = 'left'; ctx.fillStyle = '#1a1918'; ctx.font = '700 15px sans-serif';
  ctx.fillText('MATERIALS & NOTES (~₹2,800–₹3,500 Hyd est.):', 94, 708);
  ctx.font = '500 15px sans-serif'; ctx.fillStyle = '#3f3a35';
  ctx.fillText('• 8×8 ft matte star-flex arch print on wood/MS frame (zero glare)', 94, 738);
  ctx.fillText('• 3×6.8 ft fluted terracotta sunboard/painted plywood side wing', 94, 764);
  ctx.fillText('• 5.5 ft low wooden bench (layers 4–6 alumni seated + standing)', 94, 790);
  ctx.fillText('• 2 campus potted palms (free!) + dark floor mat hiding concrete', 94, 816);
  ctx.fillStyle = '#5c1f24'; ctx.font = '600 14px sans-serif';
  ctx.fillText('TIP: Angle ~35° toward center aisle so queues stay clear of Food Court.', 94, 862);

  // Panel 2 — Booth #2 (Sun-Kissed!)
  ctx.strokeStyle = '#2d2825'; ctx.lineWidth = 1.5; ctx.strokeRect(826, 158, 710, 756);
  ctx.fillStyle = '#8b4e24'; ctx.font = '700 22px sans-serif';
  ctx.fillText('BOOTH #2 · SUN-KISSED LINEN ARCH (COURT 3, LEFT)', 856, 200);
  ctx.fillStyle = '#5c554c'; ctx.font = '500 16px sans-serif';
  ctx.fillText('10 ft W × 8.4 ft H × 3 ft D  |  Open frame faces sunlit open arch (+Z)', 856, 226);

  // Elevation drawing Booth #2
  ctx.fillStyle = '#b9d6ee'; ctx.fillRect(920, 290, 420, 356); // sky/sunlight pouring through!
  ctx.fillStyle = 'rgba(246,238,223,0.82)'; ctx.fillRect(932, 304, 214, 342); // sheer kora drape
  ctx.fillStyle = '#9b6e42';
  for (let i = 0; i < 7; i++) ctx.fillRect(1170 + i * 24, 304, 10, 342); // shadow slats
  ctx.fillStyle = '#9b6e42';
  ctx.fillRect(916, 286, 428, 18); ctx.fillRect(916, 286, 18, 360); ctx.fillRect(1326, 286, 18, 360);
  ctx.fillStyle = '#f2e8d6'; ctx.fillRect(994, 314, 272, 62);
  ctx.strokeStyle = '#5c4329'; ctx.lineWidth = 3; ctx.strokeRect(994, 314, 272, 62);
  ctx.fillStyle = '#4e1f22'; ctx.textAlign = 'center'; ctx.font = '700 32px sans-serif';
  ctx.fillText('CLASS OF ALWAYS', 1130, 354);
  ctx.fillStyle = '#9b6e42'; ctx.fillRect(1024, 588, 212, 14);
  ctx.fillRect(1038, 602, 10, 44); ctx.fillRect(1212, 602, 10, 44);
  ctx.textAlign = 'left'; ctx.fillStyle = '#1a1918'; ctx.font = '700 15px sans-serif';
  ctx.fillText('MATERIALS & NOTES (~₹2,500–₹3,200 Hyd est.):', 856, 708);
  ctx.font = '500 15px sans-serif'; ctx.fillStyle = '#3f3a35';
  ctx.fillText('• Open 10×8.4 ft teak/bamboo gantry (ballasted skids, NO solid wall)', 856, 738);
  ctx.fillText('• 4–5 m sheer unbleached ivory kora cotton drape (sun pours through!)', 856, 764);
  ctx.fillText('• 7 vertical timber slats (creates crisp golden-hour striped shadows)', 856, 790);
  ctx.fillText('• Sunboard hanging header + slatted wooden bench + 2 backlit palms', 856, 816);
  ctx.fillStyle = '#8b4e24'; ctx.font = '600 14px sans-serif';
  ctx.fillText('TIP: Best sun-kissed window: 12:30–4:30 PM side-lit, 4:30–5:30 PM golden rim!', 856, 862);

  c.toBlob((blob) => {
    if (blob) {
      downloadBlob(blob, 'nostalgia-photo-booth-build-sheet.png');
      setStatus('Exported Photo Booth Build Sheet PNG.');
    }
  }, 'image/png');
});

// Record live 42s Tour Video (.WebM via native MediaRecorder)
document.getElementById('exp-video').addEventListener('click', () => {
  if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
    setStatus('This browser does not support WebM export — use Chrome or QuickTime screen recording.');
    return;
  }
  if (state.recording) {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    return;
  }
  const stream = canvas.captureStream(30);
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
  const chunks = [];
  recorder = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 4500000 } : undefined);
  recorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
  recorder.onstop = () => {
    state.recording = false;
    elRecBadge.classList.add('hidden');
    if (chunks.length) {
      downloadBlob(new Blob(chunks, { type: mime || 'video/webm' }), `nostalgia-tour-${suffix()}.webm`);
      setStatus('Saved tour video (.WebM). Note: canvas export excludes HUD text.');
    }
  };
  state.recording = true;
  elRecBadge.classList.remove('hidden');
  setDrawerOpen(false);
  startTour(true);
  recorder.start(250);
  setStatus('Recording 42s tour…');
});

window.__NOSTALGIA__ = {
  state,
  stats: () => ({
    calls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
    pixelRatio: renderer.getPixelRatio(),
  }),
  setView: (opts = {}) => {
    if (opts.stopTour !== false) stopTour();
    if (opts.compare !== undefined) state.compare = opts.compare;
    if (opts.wipe !== undefined) state.wipe = opts.wipe;
    if (opts.overhead !== undefined) state.overhead = opts.overhead;
    if (opts.curtain !== undefined) state.curtain = opts.curtain;
    if (opts.bulbs !== undefined) {
      state.bulbs = opts.bulbs;
      if (opts.floods === undefined) state.floods = !opts.bulbs;
    }
    if (opts.layout !== undefined) state.layout = opts.layout;
    if (opts.hour !== undefined) state.hour = opts.hour;
    if (opts.floods !== undefined) state.floods = opts.floods;
    if (opts.people !== undefined) state.people = opts.people;
    if (opts.pins !== undefined) state.pins = opts.pins;
    if (opts.drawer !== undefined) setDrawerOpen(!!opts.drawer);
    if (opts.preset && CAM_PRESETS[opts.preset]) {
      state.activePreset = opts.preset;
      camera.position.set(...CAM_PRESETS[opts.preset].pos);
      controls.target.set(...CAM_PRESETS[opts.preset].target);
      controls.update();
      camLerp = null;
    }
    syncUI();
    renderFrame(clock.elapsedTime);
  },
};

// =========================================================================
// MAIN RENDER LOOP
// =========================================================================
function renderFrame(elapsed) {
  const { darkness } = lighting.apply(state.hour, state.floods);
  decor.updateBulbIntensity(darkness);
  decor.updateClothGlow(darkness, state.floods);
  decor.updateWind(elapsed);
  capsule.updateSway(elapsed);
  curtain.updateGlow(darkness, state.floods, state.bulbs);
  curtain.updateWind(elapsed);

  const w = canvas.clientWidth;
  const h = canvas.clientHeight;

  if (shadowDirty) {
    renderer.shadowMap.needsUpdate = true;
    shadowDirty = false;
    lastShadowHour = state.hour;
  }

  if (state.compare === 'split') {
    const splitPx = Math.floor(w * state.wipe);
    renderer.setScissorTest(true);
    renderer.setViewport(0, 0, w, h);

    applyDecorMode('past');
    renderer.setScissor(0, 0, splitPx, h);
    renderer.render(scene, camera);

    applyDecorMode('new');
    renderer.setScissor(splitPx, 0, w - splitPx, h);
    renderer.render(scene, camera);

    renderer.setScissorTest(false);
  } else {
    applyDecorMode(state.compare === 'past' ? 'past' : 'new');
    renderer.setViewport(0, 0, w, h);
    renderer.render(scene, camera);
  }

  updatePins();
}

const clock = new THREE.Clock();
let firstFrameDone = false;

function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min(state.recording ? 0.1 : 0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  const active = state.tourPlaying || state.recording || camLerp !== null || now < interactionActiveUntil;
  // Smart idle pacing: locked 60 fps while orbiting/interacting/touring, calm ~12 fps breeze while totally idle (zero fan roar!)
  if (!active && now - lastRenderTime < 82) return;
  lastRenderTime = now;

  if (state.tourPlaying) {
    state.tourSec += dt;
    const sample = tour.sample(state.tourSec);
    camera.position.copy(sample.pos);
    controls.target.copy(sample.target);
    controls.update();

    state.compare = sample.compare;
    state.wipe = sample.wipe;
    state.hour = sample.time;
    if (Math.abs(state.hour - lastShadowHour) > 0.22) shadowDirty = true;
    elTimeSlider.value = String(state.hour);
    elClock.textContent = formatClock(state.hour);
    elWipeLine.classList.toggle('hidden', state.compare !== 'split');
    elWipeLine.style.left = `${(state.wipe * 100).toFixed(2)}%`;
    elTourLabel.textContent = sample.shot.label;
    elTourTitle.textContent = sample.shot.showBudget
      ? `${sample.shot.title} (${formatINR(computeBudget(state.overhead, state.bulbs, state.curtain).total)} Est.)`
      : sample.shot.title;
    elTourFill.style.width = `${(sample.progress * 100).toFixed(1)}%`;
    if (state.recording) elRecPct.textContent = `${Math.min(100, Math.round(sample.progress * 100))}%`;

    if (sample.done) {
      stopTour();
      flyToPreset('hero');
    }
  } else if (camLerp) {
    camLerp.t = Math.min(1, camLerp.t + dt * 1.4);
    const e = 1 - Math.pow(1 - camLerp.t, 3);
    camera.position.lerpVectors(camLerp.startPos, camLerp.endPos, e);
    controls.target.lerpVectors(camLerp.startTgt, camLerp.endTgt, e);
    if (camLerp.t >= 1) camLerp = null;
    controls.update();
  } else {
    controls.update();
  }

  renderFrame(elapsed);

  if (!firstFrameDone) {
    firstFrameDone = true;
    elLoader.classList.add('fade');
    setTimeout(() => elLoader.classList.add('hidden'), 500);
  }
}

syncUI();
animate();
