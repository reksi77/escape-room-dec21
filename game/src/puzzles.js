// puzzles.js — the chain of the room, in the order it can be worked out:
// rug -> crank -> tide lever -> high sea floats the key up -> key opens the
// desk drawer -> logbook teaches the code (dead clock 7:42 + five gulls)
// and the dial (three bright stars NE, S, NW) -> three locks -> door.

import { TIDE_LOW, TIDE_HIGH, KEYPAD_CODE, DIAL_SEQUENCE, COMPASS_POINTS, learn, markProgress, allLocksOpen } from "./state.js";
import { pullTideLever, keyIsReachable, grateClueIsReadable, tideName } from "./tide.js";
import { hasItem, giveItem, ITEMS } from "./inventory.js";
import { sounds } from "./audio.js";

// Every action returns the message line to show the player.
export function examineRug(state) {
  if (!hasItem(state, "crank")) {
    state.rugLifted = true;
    giveItem(state, "crank");
    markProgress(state);
    sounds.pickup();
    learn(state, "A brass crank handle was hidden under the rug. Its socket matches the tide lever's bare shaft.");
    return "Under the rug: a heavy brass CRANK HANDLE, still greased. Someone hid it from the sea — or from you.";
  }
  return "The rug is soaked through and smells of kelp. Nothing else hides under it.";
}

export function examineBookshelf(state) {
  if (!hasItem(state, "lamp")) {
    giveItem(state, "lamp");
    markProgress(state);
    sounds.pickup();
    return "Between tide tables and a book of knots you take the keeper's OIL LAMP. It is still warm.";
  }
  sounds.page();
  return "Tide tables, knot diagrams, a novel with the last page torn out. The keeper read about leaving.";
}

export function useTideLever(state) {
  if (!state.crankFitted) {
    if (hasItem(state, "crank")) {
      state.crankFitted = true;
      state.selectedItem = null;
      markProgress(state);
      sounds.clink();
      learn(state, "The crank fits the tide lever. Pull it and the sea itself moves: low, rising, high.");
      return "The crank slides onto the lever shaft with a satisfying clunk. Now PULL the lever — click it again.";
    }
    sounds.denied();
    return "The tide lever is a bare square shaft — its crank handle is missing. The gauge beside it reads LOW TIDE.";
  }
  const { to } = pullTideLever(state);
  state.leverKick = true;
  setTimeout(() => { state.leverKick = false; }, 450);
  markProgress(state);
  sounds.lever();
  sounds.water();
  if (to === TIDE_HIGH) {
    learn(state, "At HIGH TIDE the room floods knee-deep and floating things rise within reach.");
    return "You haul the lever over. Somewhere below, a sluice groans — and the SEA comes in. Watch what floats up…";
  }
  if (to === TIDE_LOW) return "The sluice sighs shut and the room drains, leaving weed and shells on the floorboards.";
  return `The water ${state.tideDirection === "rising" ? "climbs" : "falls"} to a RISING TIDE, slapping at the furniture legs.`;
}

export function examineWindow(state) {
  sounds.water();
  return "Through salt-streaked glass: a storm sea, and the lighthouse beam sweeping past. Your lamp room. Your prison. The window is barred with iron.";
}

export function examinePainting(state) {
  sounds.click();
  learn(state, "The painting: exactly FIVE gulls, and three bright stars joined by a dotted line — top-right, bottom-centre, top-left.");
  return "A keeper's painting: a night sea, FIVE white gulls, and THREE bright stars joined by a dotted line — top-right, bottom-centre, top-left. The plaque reads “FIVE GULLS, THREE STARS”.";
}

export function examineClock(state) {
  sounds.click();
  learn(state, "The wall clock is dead, its hands frozen at 7:42. Nobody wound it the night the keeper vanished.");
  return "The pendulum hangs still. The hands stopped at 7:42 — the hour this room's time died. It has not ticked since.";
}

export function examineDesk(state) {
  if (state.drawerOpen) {
    if (!hasItem(state, "logbook")) {
      giveItem(state, "logbook");
      markProgress(state);
      sounds.page();
      learn(state, "Logbook: “Keypad: the hour the clock died, then count the gulls. Dial: follow the three bright stars — where each sits in the sky.”");
      return "Inside the drawer: the keeper's TIDE LOGBOOK. Last entry: “Keypad: the hour the clock died, then count the gulls. Dial: follow the three bright stars.”";
    }
    return "Charts, an inkwell, a cold mug. The drawer holds nothing more.";
  }
  if (hasItem(state, "key")) {
    state.drawerOpen = true;
    markProgress(state);
    sounds.lockOpen();
    return "The brass key turns in the drawer lock. Click the drawer again to look inside.";
  }
  sounds.denied();
  return "The desk drawer is locked. Its keyhole is brass, green with salt — the same green as the key you saw floating.";
}

export function examineGrate(state) {
  if (grateClueIsReadable(state)) {
    learn(state, "Carved around the floor grate: “HIGH SEA, KEY SWIMS UP.”");
    return "Around the iron grate, carved deep: “HIGH SEA, KEY SWIMS UP.” Below the bars, black water moves.";
  }
  return "The grate is under the flood now. Whatever is carved there will have to wait for low tide.";
}

export function takeFloatingKey(state) {
  if (hasItem(state, "key")) return "The cork float bobs empty now.";
  if (!keyIsReachable(state)) {
    sounds.denied();
    return "The brass key rides its cork float just out of reach, down by the grate. If only the water stood higher…";
  }
  giveItem(state, "key");
  markProgress(state);
  sounds.clink();
  sounds.pickup();
  learn(state, "The brass key swam up on its cork float at high tide, exactly as the carving promised.");
  return "You snatch the BRASS KEY off its cork float as it swims past. Cold, heavy, green with salt.";
}

export function takeBottle(state) {
  if (hasItem(state, "bottle")) return ITEMS.bottle.blurb;
  if (state.tideTarget !== TIDE_HIGH) {
    return "A bottle bobs down by the floorboards, just out of reach. Higher water would bring it to your hand.";
  }
  giveItem(state, "bottle");
  state.bottleRead = true;
  markProgress(state);
  sounds.pickup();
  learn(state, "Bottle note: “When the sea stands high in this room, my key swims up to meet you. — E. Vane, keeper”");
  return "You fish out the bottle and unroll the note: “When the sea stands high in this room, my key swims up to meet you. — E. Vane, keeper”";
}

export function useKeyOnDoorLock(state) {
  if (state.locks.key) return "Lock 1 stands open, the brass key still warm in your hand.";
  if (!hasItem(state, "key")) {
    sounds.denied();
    return "Lock 1 is a great brass keyhole. It wants the keeper's key — the one that swims.";
  }
  state.locks.key = true;
  markProgress(state);
  sounds.lockOpen();
  return "The brass key turns with a deep, oiled THUNK. LOCK 1 IS OPEN. Two to go.";
}

export function pressKeypadDigit(state, digit) {
  if (state.locks.keypad) return "Lock 2 already stands open.";
  sounds.keypadBeep();
  state.keypadEntry = (state.keypadEntry + digit).slice(-4);
  if (state.keypadEntry.length < 4) return null;
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    state.keypadEntry = "";
    markProgress(state);
    sounds.lockOpen();
    return "7-4-2-5. The dead clock and the five gulls. LOCK 2 IS OPEN with a magnetic clack.";
  }
  state.keypadEntry = "";
  sounds.denied();
  return "The keypad buzzes red and clears. Four digits the room already told you — check your journal (J).";
}

export function turnDial(state, direction) {
  if (state.locks.dial) return "Lock 3 stands open; the dial spins free and useless now.";
  state.dialIndex = (state.dialIndex + direction + COMPASS_POINTS.length) % COMPASS_POINTS.length;
  sounds.dialTurn();
  return `The dial clicks round to ${COMPASS_POINTS[state.dialIndex]}. Press ★ CONFIRM ★ if a bright star sits there.`;
}

export function confirmDial(state) {
  if (state.locks.dial) return "Lock 3 already stands open.";
  const point = COMPASS_POINTS[state.dialIndex];
  if (point === DIAL_SEQUENCE[state.dialProgress]) {
    state.dialProgress += 1;
    markProgress(state);
    if (state.dialProgress >= DIAL_SEQUENCE.length) {
      state.locks.dial = true;
      sounds.lockOpen();
      return "NE… S… NW. The three bright stars, in order. LOCK 3 IS OPEN — the dial sighs and lets go.";
    }
    sounds.clink();
    return `★ ${point} — a star locks in (${state.dialProgress} of 3). Turn to where the next bright star sits.`;
  }
  state.dialProgress = 0;
  sounds.denied();
  return `${point} is dark sky — no bright star there. The dial resets. The painting knows the order.`;
}

export function tryDoor(state) {
  if (state.escaped) return "You are already out, breathing salt air.";
  if (allLocksOpen(state)) {
    state.escaped = true;
    markProgress(state);
    sounds.doorOpen();
    return "All three locks open. You shoulder the great door wide — dawn, gulls, and the whole grey sea.";
  }
  const shut = [
    state.locks.key ? null : "the brass keyhole",
    state.locks.keypad ? null : "the keypad",
    state.locks.dial ? null : "the compass dial",
  ].filter(Boolean);
  sounds.denied();
  return `The door does not move. Still holding: ${shut.join(", ")}.`;
}

// A hint only once the room has stalled — it points at the next link of the
// chain, never at the whole answer.
export function nextHint(state) {
  if (!hasItem(state, "crank")) return "Hint: something under the rug is not flat. Click the rug's bumpy corner.";
  if (!state.crankFitted) return "Hint: the crank in your inventory belongs on the tide lever's bare shaft. Click the lever.";
  if (!hasItem(state, "key")) return "Hint: pull the tide lever until the gauge reads HIGH TIDE, then take what swims up by the grate.";
  if (!state.drawerOpen) return "Hint: the brass key fits more than the door. Try the locked desk drawer.";
  if (!hasItem(state, "logbook")) return "Hint: the open drawer is holding something worth reading.";
  if (!state.locks.key) return "Hint: Lock 1 wants the brass key. Click the keyhole plate on the door.";
  if (!state.locks.keypad) return "Hint: the logbook's recipe — the hour the clock died (look at it), then count the painting's gulls.";
  if (!state.locks.dial) return "Hint: three bright stars — top-right, bottom-centre, top-left of the painting. On a compass those are NE, S, NW. Turn, confirm, repeat.";
  return "Hint: every lock is open. Click the door and walk out into the dawn.";
}
