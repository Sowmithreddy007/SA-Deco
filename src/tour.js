import * as THREE from 'three';
import { TOUR_DURATION, TOUR_POS_KEYS, TOUR_TGT_KEYS, TOUR_SHOTS } from './spec.js';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function createTourController() {
  const posCurve = new THREE.CatmullRomCurve3(
    TOUR_POS_KEYS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    'catmullrom',
    0.45
  );
  const tgtCurve = new THREE.CatmullRomCurve3(
    TOUR_TGT_KEYS.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    false,
    'catmullrom',
    0.45
  );

  const tmpPos = new THREE.Vector3();
  const tmpTgt = new THREE.Vector3();

  function sample(sec) {
    const clamped = Math.max(0, Math.min(TOUR_DURATION, sec));
    const u = easeInOutCubic(clamped / TOUR_DURATION);
    posCurve.getPoint(u, tmpPos);
    tgtCurve.getPoint(u, tmpTgt);

    const shot = TOUR_SHOTS.find((s) => clamped >= s.start && clamped <= s.end) || TOUR_SHOTS[TOUR_SHOTS.length - 1];
    let wipe = shot.wipe ?? 1.0;
    if (shot.wipeAnim) {
      const local = (clamped - shot.start) / (shot.end - shot.start);
      // Smooth left-to-right wipe sweep across viewport
      wipe = Math.max(0.02, Math.min(0.98, 0.08 + local * 0.84));
    }

    // Interpolate time of day smoothly across shot boundaries
    let time = shot.time;
    const idx = TOUR_SHOTS.indexOf(shot);
    if (idx < TOUR_SHOTS.length - 1) {
      const local = (clamped - shot.start) / (shot.end - shot.start);
      time = shot.time + (TOUR_SHOTS[idx + 1].time - shot.time) * Math.max(0, local - 0.55) / 0.45;
    }

    return {
      pos: tmpPos,
      target: tmpTgt,
      shot,
      compare: shot.compare,
      wipe,
      time,
      progress: clamped / TOUR_DURATION,
      done: sec >= TOUR_DURATION,
    };
  }

  return { sample, duration: TOUR_DURATION };
}
