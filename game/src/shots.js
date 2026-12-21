// shots.js — deterministic screenshot states (?shot=cover|start|hightide|
// escaped). Each one sets up a real moment of play so the maker's
// screenshots show the room, the tide, the locks and the inventory honestly.

import { TIDE_LOW, TIDE_MID, TIDE_HIGH, learn } from "./state.js";
import { TIDE_SURFACE_Y } from "./tide.js";
import { giveItem } from "./inventory.js";

export function applyShotState(state, shot) {
  if (!shot) return null;
  state.startedAt = Date.now() - 184000; // a believable 03:04 on the timer
  if (shot === "start") {
    return "The door has three locks. The floor is wet, and something under the rug is not flat.";
  }
  if (shot === "hightide") {
    state.rugLifted = true;
    state.crankFitted = true;
    giveItem(state, "crank");
    giveItem(state, "lamp");
    state.tide = TIDE_HIGH;
    state.tideTarget = TIDE_HIGH;
    state.waterY = TIDE_SURFACE_Y[TIDE_HIGH];
    learn(state, "At HIGH TIDE the room floods knee-deep and floating things rise within reach.");
    return "You haul the lever over — and the SEA comes in. The brass key swims up on its cork float!";
  }
  if (shot === "cover") {
    state.rugLifted = true;
    state.crankFitted = true;
    state.drawerOpen = true;
    giveItem(state, "crank");
    giveItem(state, "key");
    giveItem(state, "logbook");
    giveItem(state, "lamp");
    giveItem(state, "bottle");
    state.selectedItem = "logbook";
    state.locks.key = true;
    state.dialIndex = 1; // NE — the first bright star
    state.dialProgress = 1;
    state.keypadEntry = "742";
    state.tide = TIDE_MID;
    state.tideTarget = TIDE_MID;
    state.waterY = TIDE_SURFACE_Y[TIDE_MID];
    learn(state, "Logbook: “Keypad: the hour the clock died, then count the gulls. Dial: follow the three bright stars.”");
    return "Lock 1 open. Logbook in hand: “the hour the clock died, then count the gulls…” — 7, 4, 2, and one digit to go.";
  }
  if (shot === "escaped") {
    state.rugLifted = true;
    state.crankFitted = true;
    state.drawerOpen = true;
    giveItem(state, "crank");
    giveItem(state, "key");
    giveItem(state, "logbook");
    giveItem(state, "lamp");
    giveItem(state, "bottle");
    state.locks = { key: true, keypad: true, dial: true };
    state.dialProgress = 3;
    state.escaped = true;
    state.tide = TIDE_LOW;
    state.tideTarget = TIDE_LOW;
    state.waterY = TIDE_SURFACE_Y[TIDE_LOW];
    return "All three locks open. You shoulder the great door wide — dawn, gulls, and the whole grey sea.";
  }
  return null;
}

export function shotFromQuery() {
  return new URLSearchParams(window.location.search).get("shot");
}
