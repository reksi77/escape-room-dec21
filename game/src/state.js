// state.js — the single source of truth for the room: tide level, inventory,
// the three door locks, and what the player has learned. No rendering here.

export const TIDE_LOW = 0;
export const TIDE_MID = 1;
export const TIDE_HIGH = 2;

// The code is never written down whole: the dead clock stopped at 7:42 and
// five gulls cross the painting, so the keypad wants 7-4-2-5.
export const KEYPAD_CODE = "7425";
// The painted constellation's three bright stars sit NE, then S, then NW.
export const DIAL_SEQUENCE = ["NE", "S", "NW"];
export const COMPASS_POINTS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function createRoomState() {
  return {
    tide: TIDE_LOW,            // current water level in the room
    tideTarget: TIDE_LOW,      // where the water is flowing to
    waterY: 612,               // animated surface height (canvas px)
    crankFitted: false,        // crank handle attached to the tide lever
    inventory: [],             // item ids, in pickup order
    selectedItem: null,
    locks: { key: false, keypad: false, dial: false },
    keypadEntry: "",
    dialIndex: 0,              // compass point the dial pointer shows
    dialProgress: 0,           // correct points confirmed so far
    drawerOpen: false,
    rugLifted: false,
    bottleRead: false,
    escaped: false,
    startedAt: Date.now(),
    lastProgressAt: Date.now(),
    hintsUsed: 0,
    journal: [
      "Three locks on the door: a brass keyhole, a 4-digit keypad, and a compass dial.",
      "The floor is wet. The sea gets in here somehow — and the keeper let it.",
    ],
  };
}

export function learn(state, note) {
  if (!state.journal.includes(note)) state.journal.push(note);
}

export function markProgress(state) {
  state.lastProgressAt = Date.now();
}

export function allLocksOpen(state) {
  return state.locks.key && state.locks.keypad && state.locks.dial;
}

export function elapsedSeconds(state) {
  return Math.floor((Date.now() - state.startedAt) / 1000);
}

export function formatClock(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}
