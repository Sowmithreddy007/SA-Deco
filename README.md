# NOSTALGIA — St. Peter's Open-Air Auditorium 3D Decor Planner

Interactive, buildless **Three.js** architectural twin of St. Peter's Engineering College **Open-Air Auditorium** for **SPECANCIENS Nostalgia**. Three.js v0.169 is vendored locally in `vendor/` (only `Bebas Neue` & `Space Grotesk` load from Google Fonts with crisp system fallbacks offline).

## Quick Start (Local)
```bash
cd /Users/sowmithgachula/.gemini/antigravity/scratch/nostalgia-venue-3d
python3 -m http.server 8080
```
Open `http://localhost:8080` in Chrome or Safari.

## What's Inside
- **Compare (`Past` | `Wipe` | `New`):** Real-time split-screen scissor wipe contrasting the past setup (small 2024 banner, mismatched sarees hiding the terracotta *jaali*, green box blocking stage, candy lanterns) directly against the upgraded **₹23,200** plan.
- **7 Prototypes (`01 Cloth` → `07 Capsule`) + Add-Ons:**
  - `01 Cloth` *(Original Primary · ₹23,200)*: 6 sheer ivory/ecru + oxblood/terracotta muslin X/crest swags (`~110 m`) snapped directly to **1st-floor barred windows (~5.5 m / 18 ft)**, zero central pole, gentle wind sway.
  - `02 Lanterns` *(Original Fallback · ₹20,000)*: 42 strictly monochrome lanterns (ivory + terracotta + charcoal, 14″ & 18″) cleanly **below** the red `"St. PETER'S"` signs.
  - `03 Blueprint` *(Theme · ₹23,800)*: Engineering drafting-room nostalgia — CAD-schematic backdrop, cobalt ribbons + sunboard set-squares, Patch Notes door wall, slate ruler runner, wing drafting easels.
  - `04 35mm Film` *(Theme · ₹24,400)*: Monochrome cinema premiere — widescreen sprocket backdrop, 5 perforated 35mm film-strip ribbons + contact-sheet plates, Cast & Crew credits wall, crimson runner + stanchion posts, clapperboard Photo-Op.
  - `05 Chalkboard` *(Theme · ₹22,600)*: College canteen nostalgia — blackboard-green slate backdrop, 6 cardstock pennant bunting lines, Last Bench Confessions wall, 4 Batch Timeline easels (`'10–'26`), jute runner, ruled-notebook Photo-Op.
  - `06 Deccan` *(Theme · ₹24,600)*: Minimalist Hyderabad courtyard — Charminar-arch terracotta backdrop, kora-cream/ochre/terracotta swags + brass charm drops, Mehfil guestbook wall, 2 terracotta urns, handloom-bordered runner.
  - `07 Capsule` *(Out-of-the-Box Memory Theme · ₹23,400)*: **Time Capsule 2031** — vintage Air-Mail postcard backdrop (`SPEC → 2031`), 36 hanging wax-sealed envelopes @ 1st-fl. windows, twin red Indian post-boxes flanking stage, batch pigeonhole locker wall, kraft air-mail aisle runner, and stamped Photo-Op.
  - **`Partitions` (`Off` | `Center` | `Walkway` | `Both`):**
    - **`Center`** *(default · +₹1,600)*: 8 angled vertical wine-red diamond-mesh strips (`Z = 23 m` center zone only, leaving outer wings wide open!) + 3 shorter header strips over the 9 ft center aisle.
    - **`Walkway`** *(+₹1,800)*: 6 spaced vertical wine-red mesh strips per side (`X = ±1.14 m`, `Z = 11.2 → 22.1 m`) separating the center walkway from both seating blocks without blocking sightlines.
    - **`Both`** *(+₹3,400)*: Combines Center + Walkway partitions together.
  - **`Bulbs` (Backup · +₹7,600):** Layers 6 × 20 m LED filament Edison festoon spans + warm amber PARs backlighting the perforated *jaali* screens on top of ANY of the 6 prototypes! **Auto-linked to `Floods`:** turning `Bulbs` ON automatically switches stadium `Floods` OFF (and jumps into `7:12 PM` if daytime); turning `Bulbs` OFF restores `Floods` ON. *(Manual `Floods` button remains clickable anytime.)*
- **Mobile Ready:** Adaptive portrait FOV (prevents horizontal cropping on vertical phones), `100dvh` + iOS safe-area insets, single-row swipeable camera strip, and touch-friendly dock bars.
- **3-Court Event Zoning (`3-Court` default | `240 Seated` | `Mingling`):**
  - **Court 1 (Front · Seating):** ~160 seats facing stage with center aisle runner.
  - **Court 2 (Middle · Social Hub):** **Photo Booth #1 (Signature Arch, 10 × 8 ft, shaded)** on the left + **Food Court** (twin buffet tables, chafing dishes, chai/beverage counter, `FOOD COURT` fascia, cocktail tables) on the right.
  - **Court 3 (Entry · Sunlit):** **Photo Booth #2 (Sun-Kissed Linen Arch, 10 × 8.4 ft)** angled toward open-arch sunlight on the left + **Registration Desk** (facing incoming alumni) on the right + **`WELCOME HOME · NOSTALGIA` Entry Portal Arch**.
  - Dedicated camera presets (`Booth 1`, `Sun Booth`, `Food`, `Entry`) + downloadable **`Photo Booth Build Sheet PNG`** (front elevations, dimensions, materials & lighting guide).
- **Clock (`12:00 PM` → `8:00 PM`) + `Floods`:** Continuous daylight → dusk → 7 PM stadium-light simulation.
- **Camera Views (`Hero`, `Stage`, `Canopy`, `Booth 1`, `Sun Booth`, `Food`, `Entry`, `Arch`, `Plan`):** Clicking `Plan` automatically hides the corrugated metal roof for a true top-down cutaway!
- **42s Camera Tour + Exports:** Open `Budget & Specs` for indicative Hyderabad line items, **Viewport PNG Still**, **Centered Top-Down Vendor Plan PNG**, **CSV Bill of Quantities**, and **42s WebM Tour Video** (`MediaRecorder` — canvas only, Chrome recommended).
  - To convert `.webm` to WhatsApp-ready H.264 `.mp4`:
    `ffmpeg -i nostalgia-tour-cloth.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart nostalgia-tour.mp4`

## Venue Grounding Notes
Dimensions are estimated from the Panoee 360° tour (`OPEN-AIR AUDITORIUM`) and real past Nostalgia photographs (`18 m W × 40 m total D × 13.8 m eaves / 17.8 m apex`, single right-side grey utility door, red-brick stage riser, 18 cm mid-courtyard step). **Verify exact width, brick recess, and 1st-floor window spans with a tape measure before printing flex or cutting cloth.**
