// tide.js — the room's one impossible machine: a brass lever that lets the
// sea in and out. Water level decides what floats, what drowns, what shows.

import { TIDE_LOW, TIDE_MID, TIDE_HIGH } from "./state.js";

// Canvas y of the water surface at each tide step (room canvas is 646 tall).
export const TIDE_SURFACE_Y = { [TIDE_LOW]: 612, [TIDE_MID]: 520, [TIDE_HIGH]: 424 };

export function tideName(level) {
  return ["LOW TIDE", "RISING TIDE", "HIGH TIDE"][level];
}

// Pulling the lever cycles the sea: low -> mid -> high -> mid -> low ...
export function nextTideLevel(state) {
  if (state.tideTarget === TIDE_LOW) return TIDE_MID;
  if (state.tideTarget === TIDE_HIGH) return TIDE_MID;
  return state.tideDirection === "falling" ? TIDE_LOW : TIDE_HIGH;
}

export function pullTideLever(state) {
  const from = state.tideTarget;
  const to = nextTideLevel(state);
  state.tideDirection = to > from ? "rising" : "falling";
  state.tideTarget = to;
  return { from, to };
}

// Ease the visible surface toward its target; returns true while moving.
export function animateWater(state, dtSeconds) {
  const target = TIDE_SURFACE_Y[state.tideTarget];
  const speed = 46; // px per second — the sea is in no hurry, but it is coming
  if (Math.abs(state.waterY - target) < 0.6) {
    state.waterY = target;
    state.tide = state.tideTarget;
    return false;
  }
  state.waterY += Math.sign(target - state.waterY) * speed * dtSeconds;
  return true;
}

// Things that ride the surface: the cork float carrying the brass key, a
// crate, and the bottle. Their y follows the water, so at high tide the key
// rises within reach and at low tide it sits stranded in the grate.
export function floatingY(state, bobPhase, timeMs) {
  return state.waterY + Math.sin(timeMs / 620 + bobPhase) * 4;
}

export function keyIsReachable(state) {
  return state.tideTarget === TIDE_HIGH && state.waterY < TIDE_SURFACE_Y[TIDE_MID];
}

export function grateClueIsReadable(state) {
  return state.tideTarget === TIDE_LOW && state.waterY > TIDE_SURFACE_Y[TIDE_MID];
}
