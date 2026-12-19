// Single source of truth for St. Peter's Open-Air Auditorium geometry,
// indicative Hyderabad budget plans, vendor callouts, and 42s camera choreography.
// Units: meters (Y up). Z = 0 is the stage back wall; open arch is at Z = 40.

export const VENUE = {
  width: 18.0,            // X: -9 to +9 (59 ft)
  halfW: 9.0,
  stageDepth: 8.0,        // Z: 0 to 8 (26.2 ft)
  stageHeight: 0.85,      // 2.8 ft (5 risers)
  lowerCourtEndZ: 23.0,   // Z: 8 to 23 (15 m / 49 ft)
  stepRise: 0.18,         // 18 cm (7 in) maroon mid-court step
  archZ: 40.0,            // Z: 23 to 40 (17 m / 56 ft)
  eaveH: 13.8,            // 4-story wing top (45.3 ft)
  apexH: 17.8,            // Curved truss apex (58.4 ft)
  floorH: 3.35,           // Per-story floor height
  rigWindowY: 5.52,       // Top bars of 1st-floor barred classroom windows (~18 ft) — keeps cloth ABOVE headline!
  winZs: [4.0, 9.6, 15.2, 20.8, 26.4, 31.6, 36.2], // Verified wing window centers (all rigging snaps here!)
  trussCount: 8,
  // Stage back-wall landmarks (verified from Panoee + real Nostalgia photos)
  jaaliHeight: 2.65,
  jaaliInnerX: 4.55,      // Left: -8.95..-4.55 | Right: +4.55..+8.95 (4.4 m span each)
  brickPanel: { w: 6.2, h: 3.0, centerY: 3.15 },
  greyDoor: { x: 3.88, w: 0.96, h: 2.15 }, // Verified: ONLY ONE door on RIGHT side, cleanly clear of backdrop!
  signs: [
    { x: -4.25, y: 7.3, w: 3.25, h: 3.45 },
    { x:  4.25, y: 7.3, w: 3.25, h: 3.45 },
  ],
  // Hero stage backdrop (20 × 9.5 ft matte star-flex — fills brick recess cleanly, zero door/sigWall collision!)
  heroBackdrop: { w: 6.10, h: 2.90, centerY: 3.15 },
  // Past setup flex size (smaller, swallowed by wall)
  pastBackdrop: { w: 4.60, h: 2.45, centerY: 3.05 },
  shedZ: 56.0,            // Low single-story yellow workshop building beyond open arch
};

export const BUDGET_CAP_MAX = 25000;
export const BUDGET_CAP_MIN = 20000;

export const BUDGET_PLANS = {
  cloth: {
    title: 'Cloth Swags (Primary Plan)',
    shortLabel: 'Cloth Primary',
    note: 'Zero bulbs needed. Engineered for 12 PM noon sun + 7 PM overhead 6500K stadium floods. All 6 swags snap directly to 1st-floor barred window grilles (~18 ft / 5.5 m) with no central pole & ~75% open gaps.',
    items: [
      { item: 'Overhead ivory/ecru & oxblood/terracotta muslin swags', spec: '6 crisp X/crest swags × 18.2 m ≈ 110 m sheer kora cloth (Begum Bazar wholesale)', cost: 6000 },
      { item: 'Hero stage backdrop (matte star flex)', spec: '20 × 9.5 ft (190 sq ft) anti-glare black-back print inside brick recess', cost: 4800 },
      { item: 'Alumni Signature Wall (covers right grey door)', spec: '4 × 8 ft (1.22 × 2.44 m) matte charcoal board + white chalk markers', cost: 1900 },
      { item: 'Center aisle runner (deep maroon/oxblood)', spec: '4 ft × 104 ft (416 sq ft) rented matte carpet (arch → stage steps)', cost: 3100 },
      { item: 'Entry photo-op / welcome arch (open-arch side)', spec: '8 × 8 ft matte frame + batch cutout + regrouped palms', cost: 3100 },
      { item: 'Rigging, safety tape & auto transport', spec: '6 mm nylon rope, window slings, zip/gaffer, radium step tape, pickup/drop', cost: 2200 },
      { item: 'Contingency buffer (~10%)', spec: 'Held for extra clips, tailors, or on-site fixes', cost: 2100 },
    ],
  },
  lanterns: {
    title: 'Monochrome Paper Lanterns (Fallback)',
    shortLabel: 'Lanterns Alt',
    note: 'Use only if wind gusts >25 km/h or volunteers have <2 hours to rig. Strictly ivory + charcoal + terracotta kept cleanly BELOW the red St. Peter’s signs (zero candy colors!).',
    items: [
      { item: 'Monochrome paper lanterns (ivory, terracotta, charcoal)', spec: '42 pcs wholesale Begum Bazar (14 in & 18 in, strictly matte palette)', cost: 1800 },
      { item: 'Hero stage backdrop (matte star flex)', spec: '20 × 9.5 ft (190 sq ft) anti-glare black-back print inside brick recess', cost: 4800 },
      { item: 'Alumni Signature Wall (covers right grey door)', spec: '4 × 8 ft (1.22 × 2.44 m) matte charcoal board + white chalk markers', cost: 1900 },
      { item: 'Center aisle runner (deep maroon/oxblood)', spec: '4 ft × 104 ft (416 sq ft) rented matte carpet (arch → stage steps)', cost: 3100 },
      { item: 'Entry photo-op / welcome arch + Batch Timeline boards', spec: '8 × 8 ft frame + 6 matte easel prints along wing palms', cost: 4200 },
      { item: 'Monofilament line, rigging, step tape & transport', spec: 'Clear nylon line, gaffer, radium step tape, auto transport', cost: 1900 },
      { item: 'Contingency buffer (~13%)', spec: 'Unspent buffer or extra photo-wall prints', cost: 2300 },
    ],
  },
  bulbsAddon: {
    title: 'Backup Add-On: Edison Festoons + Jaali PARs',
    items: [
      { item: 'BACKUP: 6× LED filament Edison festoon strings', spec: '20 m each (covers 18 m span + sag), 2–4 W LED ONLY — never incandescent', cost: 4200 },
      { item: 'BACKUP: 8× LED PAR cans (warm amber + 2 neutral)', spec: '4 behind terracotta jaali screens, 2 backdrop graze, 2 face-wash', cost: 3400 },
    ],
  },
  curtainAddon: {
    item: 'ADD-ON: Center wine-mesh partitions + WELCOME BACK / 16 photos',
    spec: '~28 m burgundy open-weave net + matte WELCOME BACK blade + B·A·C·K | H·O·M·E tiles + 16 A3 B&W prints & clips',
    cost: 2800,
  },
  walkwayAddon: {
    item: 'ADD-ON: Walkway-side vertical wine-red mesh dividers',
    spec: '~32 m burgundy open-weave net (6 spaced vertical panels/side along X=±1.14 m separating aisle from seating)',
    cost: 1800,
  },
  blueprint: {
    title: 'Engineering Blueprint (Theme Prototype)',
    shortLabel: 'Blueprint',
    note: 'Architectural drafting-room nostalgia. Zero bulbs required — high-contrast cobalt, drafting white & amber read razor-sharp under both 12 PM sun and 7 PM stadium floods.',
    items: [
      { item: '4× Blueprint drafting ribbons + 26 sunboard set-squares', spec: 'Printed cobalt/white cloth strips (~74 m) + foamcore triangle cutouts @ 1st-fl. windows', cost: 5800 },
      { item: 'Hero CAD-schematic stage backdrop (matte star flex)', spec: '20 × 9.5 ft (190 sq ft) anti-glare print w/ title block & dimension lines', cost: 4800 },
      { item: 'Revision-Log Patch Notes Wall + 2 wing drafting easels', spec: '4 × 8 ft board masking right grey door + 2 flanking blueprint easels', cost: 3100 },
      { item: 'Slate ruler-tick aisle runner', spec: '4 ft × 104 ft (416 sq ft) dark charcoal matte runner w/ white hairlines', cost: 3200 },
      { item: 'Blueprint Photo-Op bay (8 × 8 ft, left upper court)', spec: 'DWG-02 matte frame + regrouped campus palms', cost: 3000 },
      { item: 'Rigging, radium step tape & auto transport', spec: '6 mm nylon rope, slings, zip/gaffer, step tape, pickup/drop', cost: 2100 },
      { item: 'Contingency buffer (~8%)', spec: 'Extra foamcore clips, markers & on-site tweaks', cost: 1800 },
    ],
  },
  cinema: {
    title: '35mm Film Archive (Theme Prototype)',
    shortLabel: '35mm Film',
    note: 'Pure silver-halide premiere edition — closest sister to your Nostalgia website. Overhead perforated film strips + hanging B&W contact sheets look iconic even with zero Edison bulbs.',
    items: [
      { item: '5× 35mm sprocket film-strip ribbons + B&W contact plates', spec: 'Printed matte black/silver cloth (~91 m) + 12 foamcore film-frame plates @ 1st-fl. windows', cost: 6200 },
      { item: 'Hero 2.39:1 Premiere stage backdrop (matte star flex)', spec: '20 × 9.5 ft anti-glare obsidian print w/ sprocket borders & vermilion rule', cost: 4800 },
      { item: 'Cast & Crew End-Credits Signature Wall', spec: '4 × 8 ft matte charcoal board masking right grey door + silver markers', cost: 1900 },
      { item: 'Deep crimson premiere runner + 8 rented entry stanchions', spec: '4 ft × 104 ft matte crimson carpet + upper-court rope stanchion framing', cost: 4200 },
      { item: 'Clapperboard Photo-Op bay (8 × 8 ft, left upper court)', spec: 'Black/white angled clapper top + regrouped palms', cost: 3100 },
      { item: 'Rigging, radium step tape & auto transport', spec: '6 mm rope, slings, gaffer, step tape, pickup/drop', cost: 2200 },
      { item: 'Contingency buffer (~9%)', spec: 'Extra silver markers, prints & quick fixes', cost: 2000 },
    ],
  },
  campus: {
    title: 'Chalkboard & Canteen (Theme Prototype)',
    shortLabel: 'Chalkboard',
    note: 'Warmest college-life memory theme — green slate, notebook cream & kraft jute. Lowest cost themed build; Batch Timeline easels give alumni instant places to gather and take group photos.',
    items: [
      { item: '6× Matte cardstock pennant bunting lines (130+ flags)', spec: 'Cream, slate-green, terracotta & ochre pennants @ 1st-fl. windows (wind-friendly!)', cost: 2600 },
      { item: 'Hero Chalkboard stage backdrop (matte star flex)', spec: '20 × 9.5 ft blackboard-green anti-glare print w/ wood border', cost: 4800 },
      { item: 'Last Bench Confessions Wall + 4 Batch Timeline easels', spec: '4 × 8 ft chalkboard masking door + 4 era boards (’10–’26) along palms', cost: 4500 },
      { item: 'Natural kraft / jute aisle runner', spec: '4 ft × 104 ft warm woven mat w/ dark green border', cost: 3100 },
      { item: 'Ruled-Notebook Photo-Op bay (8 × 8 ft)', spec: 'Cream lined-page print w/ red margin + regrouped palms', cost: 3000 },
      { item: 'Cotton twine, chalk box, radium tape & transport', spec: 'Rigging twine, dustless chalk, gaffer, step tape, pickup/drop', cost: 2100 },
      { item: 'Contingency buffer (~12%)', spec: 'Extra polaroid clips, prints & last-minute supplies', cost: 2500 },
    ],
  },
  deccan: {
    title: 'Deccan Terracotta (Theme Prototype)',
    shortLabel: 'Deccan',
    note: 'Minimalist Hyderabad courtyard craft echoing the auditorium’s own terracotta jaali screens — zero cheap haldi yellow or hot pink. Reads rich and warm at both 12 PM and 7 PM.',
    items: [
      { item: '4× Kora-cream, ochre & terracotta swags + brass charms', spec: '74 m wholesale sheer cloth + 16 geometric hanging tassel drops @ 1st-fl. windows', cost: 5800 },
      { item: 'Hero Charminar-Arch stage backdrop (matte star flex)', spec: '20 × 9.5 ft matte terracotta, obsidian & ochre arch-framed print', cost: 4800 },
      { item: 'Mehfil Arch Guestbook Wall + 2 matte terracotta urns', spec: '4 × 8 ft arch-cutout board masking right grey door + 2 stage urns w/ brass rims', cost: 3400 },
      { item: 'Charcoal & ochre handloom-border aisle runner', spec: '4 ft × 104 ft matte rented runner echoing terracotta/ochre palette', cost: 3200 },
      { item: 'Deccan Arch Photo-Op bay (8 × 8 ft)', spec: 'Aadaab arch welcome frame + regrouped palms', cost: 3100 },
      { item: 'Rigging, radium step tape & auto transport', spec: '6 mm rope, slings, gaffer, step tape, pickup/drop', cost: 2100 },
      { item: 'Contingency buffer (~10%)', spec: 'Extra tassel cord, tape & contingency', cost: 2200 },
    ],
  },
  capsule: {
    title: 'Time Capsule 2031 (Wildcard Theme)',
    shortLabel: 'Time Capsule',
    note: 'Out-of-the-box yet 100% anchored in alumni memory: guests seal postcards for Nostalgia 2031. Twin vintage red Indian post-boxes + 36 hanging Air-Mail envelopes work equally well in noon sun & 7 PM floods.',
    items: [
      { item: '4× Twine lines + 36 hanging Air-Mail / kraft envelopes', spec: 'Heavy cardstock w/ wax-seal stickers @ 1st-fl. windows (breeze-friendly!)', cost: 2400 },
      { item: 'Hero 20 × 9.5 ft Vintage Postcard backdrop (matte star flex)', spec: 'SPEC → 2031 cancellation mark, air-mail border & postage stamp corner', cost: 4800 },
      { item: 'Time Capsule Pigeonhole Wall + 2 red Indian post-boxes', spec: '4 × 8 ft batch-slot door board + 2 painted drum post-boxes w/ mail slots', cost: 4600 },
      { item: 'Kraft parcel aisle runner w/ air-mail stitching', spec: '4 ft × 104 ft matte brown kraft mat w/ navy/red border ticks', cost: 3200 },
      { item: 'Stamped Photo-Op bay + 300 blank 2031 postcards & pens', spec: 'Oversized stamp frame + real takeaway memory cards for alumni', cost: 4100 },
      { item: 'Cotton twine, radium step tape & auto transport', spec: 'Rigging twine, gaffer, step tape, pickup/drop', cost: 2100 },
      { item: 'Contingency buffer (~9%)', spec: 'Extra wax seals, stamps & envelopes', cost: 2200 },
    ],
  },
};

export function computeBudget(overheadMode, bulbsEnabled, curtainMode = 'cross') {
  const base = BUDGET_PLANS[overheadMode] || BUDGET_PLANS.cloth;
  const items = [...base.items];
  const cm = curtainMode === true ? 'cross' : curtainMode === false ? 'off' : curtainMode;
  if (cm === 'cross' || cm === 'both') items.push(BUDGET_PLANS.curtainAddon);
  if (cm === 'walkway' || cm === 'both') items.push(BUDGET_PLANS.walkwayAddon);
  if (bulbsEnabled) items.push(...BUDGET_PLANS.bulbsAddon.items);
  const total = items.reduce((sum, x) => sum + x.cost, 0);
  const extras = [];
  if (cm === 'cross') extras.push('Mesh');
  else if (cm === 'walkway') extras.push('Walkway');
  else if (cm === 'both') extras.push('Mesh+Walk');
  if (bulbsEnabled) extras.push('Bulbs');
  const label = extras.length ? `${base.shortLabel} + ${extras.join('+')}` : base.shortLabel;
  const note = bulbsEnabled
    ? `Backup lighting rig added (+₹7,600) & stadium Floods auto-switched OFF for the real warm mood. Total exceeds ₹25k unless borrowed free or traded against runner/cloth.`
    : cm !== 'off'
      ? `${base.note} (Wine-red sheer mesh partition mode: "${cm}" — open-weave net stays breeze-safe with weighted hems.)`
      : base.note;
  return {
    title: extras.length ? `${base.title} + ${extras.join(' & ')}` : base.title,
    shortLabel: label,
    items,
    total,
    note,
  };
}

// Projected 3D Dimension Callout Pins (spaced so labels never overlap in Canopy/Hero views)
export const VENDOR_PINS = [
  { id: 'backdrop', pos: [0, 4.95, 0.25],   text: 'Backdrop: 20 × 9.5 ft matte star-flex' },
  { id: 'jaali',    pos: [-6.8, 2.35, 0.8], text: 'Bare Terracotta Jaali (no sarees!)' },
  { id: 'sigwall',  pos: [4.2, 2.55, 0.35], text: 'Sig. Wall masks grey door (4 × 8 ft)' },
  { id: 'rigline',  pos: [-8.65, 5.9, 15.2],text: '1st-Fl. Window Tie-Off (18 ft / 5.5 m)' },
  { id: 'span',     pos: [0, 5.75, 20.8],   text: 'Span: 59 ft (18 m) · Zero center pole' },
  { id: 'stage',    pos: [-2.2, 0.95, 7.95],text: 'Stage: 59 × 26 × 2.8 ft · Brick riser' },
  { id: 'step',     pos: [4.4, 0.45, 23.0], text: '18 cm Step — Radium Glow Tape' },
  { id: 'photoop',  pos: [-6.2, 3.1, 33.4], text: 'Photo-Op (8 × 8 ft) · Left wing' },
  { id: 'acmask',   pos: [8.2, 2.2, 12.6],  text: 'AC units hidden by palms' },
  { id: 'apex',     pos: [0, 17.4, 17.0],   text: 'Roof Apex: 58 ft (17.8 m) · No rigging' },
];

// Camera Presets
export const CAM_PRESETS = {
  hero:     { pos: [0.0, 4.1, 37.8],  target: [0.0, 3.2, 5.0] },
  stage:    { pos: [-4.2, 2.5, 17.5], target: [0.3, 3.0, 0.8] },
  canopy:   { pos: [6.8, 8.2, 28.5],  target: [-0.8, 4.6, 12.5] },
  portal:   { pos: [0.0, 2.55, 29.8], target: [0.0, 2.75, 11.5] },
  booth1:   { pos: [-0.6, 2.0, 30.8], target: [-5.6, 1.35, 27.1] },
  sunbooth: { pos: [0.2, 1.9, 37.8],  target: [-5.6, 1.35, 35.3] },
  food:     { pos: [0.6, 2.25, 27.6], target: [6.3, 1.25, 27.2] },
  entry:    { pos: [0.0, 2.8, 47.0],  target: [0.0, 1.8, 33.5] },
  walk:     { pos: [0.0, 1.72, 29.5], target: [0.0, 2.7, 2.0] },
  arch:     { pos: [0.6, 3.8, 12.5],  target: [-0.4, 2.9, 40.5] },
  top:      { pos: [0.0, 56.0, 21.5], target: [0.0, 0.0, 20.5] }, // Roof hides automatically in Plan preset!
};

// 42-second "Director's Cut" camera tour choreography
export const TOUR_DURATION = 42.0;

export const TOUR_SHOTS = [
  { start: 0,  end: 6,  label: '01 · COLD OPEN (12:30 PM)', title: 'Recognize St. Peter’s Open-Air Auditorium — Real Past Setup', time: 12.6, compare: 'past', wipe: 0.0 },
  { start: 6,  end: 13, label: '02 · PAST → NEW WIPE',     title: 'Same Space, Zero Bulbs — Clutter Cleared & Cloth Swags Added', time: 14.2, compare: 'split', wipeAnim: true },
  { start: 13, end: 21, label: '03 · HIGH VAULT SWEEP',    title: '59 ft Column-Free Span — Anchored to 1st-Floor Windows', time: 16.4, compare: 'new', wipe: 1.0 },
  { start: 21, end: 28, label: '04 · EYE-LEVEL WALK-IN',   title: '240 Alumni Sightlines & Maroon Aisle Past the 18 cm Step', time: 17.6, compare: 'new', wipe: 1.0 },
  { start: 28, end: 35, label: '05 · STAGE CRAFT DETAIL',  title: '20 × 9.5 ft Matte Backdrop · Bare Jaali · Door Masked Cleanly', time: 19.1, compare: 'new', wipe: 1.0 },
  { start: 35, end: 42, label: '06 · 7 PM STADIUM HERO',   title: 'Full Courtyard Under Top Stadium Lights', time: 19.2, compare: 'new', wipe: 1.0, showBudget: true },
];

export const TOUR_POS_KEYS = [
  [0.0, 2.2, 36.8],
  [0.5, 2.4, 32.5],
  [4.8, 3.6, 26.5],
  [6.4, 10.6, 24.0],
  [-4.6, 9.8, 18.0],
  [0.0, 1.75, 26.2],
  [0.0, 1.85, 19.5],
  [-3.8, 2.55, 13.8],
  [3.6, 2.65, 13.6],
  [0.0, 4.4, 36.6],
];

export const TOUR_TGT_KEYS = [
  [0.0, 3.2, 4.0],
  [0.0, 3.3, 3.0],
  [0.0, 3.4, 3.0],
  [-0.5, 4.2, 8.0],
  [0.4, 3.5, 6.0],
  [0.0, 2.4, 4.0],
  [0.0, 2.9, 2.5],
  [0.2, 3.2, 0.4],
  [1.8, 3.0, 0.6],
  [0.0, 3.4, 5.0],
];
