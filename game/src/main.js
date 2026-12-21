// main.js — wires the room together: the animation loop, mouse and keyboard,
// the keypad and journal panels, the hint that waits for a stall, and restart.

import { createRoomState, elapsedSeconds, formatClock } from "./state.js";
import { animateWater } from "./tide.js";
import { paintRoom } from "./render.js";
import { hotspotAt } from "./input.js";
import { renderInventory, ITEMS } from "./inventory.js";
import { sounds } from "./audio.js";
import { applyShotState, shotFromQuery } from "./shots.js";
import * as puzzles from "./puzzles.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const messageEl = document.getElementById("message");
const inventoryEl = document.getElementById("inventory");
const selectedEl = document.getElementById("selected-label");
const timerEl = document.getElementById("timer");
const keypadEl = document.getElementById("keypad");
const keypadDisplay = document.getElementById("keypad-display");
const journalEl = document.getElementById("journal");
const journalList = document.getElementById("journal-list");
const winEl = document.getElementById("win");
const winTime = document.getElementById("win-time");

let state = createRoomState();
let hover = null;
let lastFrame = performance.now();

function say(text) {
  if (text) messageEl.textContent = text;
}

function refreshInventory() {
  renderInventory(state, inventoryEl, (id) => {
    state.selectedItem = state.selectedItem === id ? null : id;
    sounds.click();
    say(`${ITEMS[id].icon} ${ITEMS[id].name} — ${ITEMS[id].blurb}`);
    refreshInventory();
  });
  selectedEl.textContent = state.selectedItem
    ? `Holding: ${ITEMS[state.selectedItem].name}. Click where to use it.`
    : "Click an object in the room, or pick an item then click where to use it. Keys: H hint · J journal · R restart · 0-9 keypad";
}

function refreshKeypad() {
  const entry = state.keypadEntry.padEnd(4, "_").split("").join(" ");
  keypadDisplay.textContent = entry;
}

function openKeypad() {
  keypadEl.hidden = false;
  refreshKeypad();
  sounds.click();
}

function closePanels() {
  keypadEl.hidden = true;
  journalEl.hidden = true;
}

function openJournal() {
  journalList.innerHTML = state.journal.map((note) => `<li>${note}</li>`).join("");
  journalEl.hidden = false;
  sounds.page();
}

function pressDigit(digit) {
  const result = puzzles.pressKeypadDigit(state, digit);
  refreshKeypad();
  if (result) say(result);
  if (state.locks.keypad) {
    setTimeout(() => { keypadEl.hidden = true; }, 650);
  }
  refreshInventory();
}

function checkEscape() {
  if (state.escaped && winEl.hidden) {
    winTime.textContent = `Escaped in ${formatClock(elapsedSeconds(state))} · hints used: ${state.hintsUsed}`;
    setTimeout(() => { winEl.hidden = false; }, 700);
  }
}

function actOnHotspot(hotspot, event) {
  if (!hotspot) return;
  const actions = {
    "bookshelf": () => puzzles.examineBookshelf(state),
    "tide-lever": () => puzzles.useTideLever(state),
    "window": () => puzzles.examineWindow(state),
    "painting": () => puzzles.examinePainting(state),
    "clock": () => puzzles.examineClock(state),
    "desk": () => puzzles.examineDesk(state),
    "rug": () => puzzles.examineRug(state),
    "grate": () => puzzles.examineGrate(state),
    "bottle": () => puzzles.takeBottle(state),
    "floating-key": () => puzzles.takeFloatingKey(state),
    "lock-key": () => puzzles.useKeyOnDoorLock(state),
    "lock-keypad": () => { openKeypad(); return state.locks.keypad ? "Lock 2 stands open." : "Lock 2: a brass keypad. Four digits. The logbook's recipe, if you have read it."; },
    "lock-dial": () => puzzles.turnDial(state, event && event.shiftKey ? -1 : 1),
    "dial-confirm": () => puzzles.confirmDial(state),
    "door": () => puzzles.tryDoor(state),
  };
  say(actions[hotspot.id]());
  refreshInventory();
  checkEscape();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

canvas.addEventListener("mousemove", (event) => {
  const p = canvasPoint(event);
  hover = hotspotAt(state, performance.now(), p.x, p.y);
  canvas.style.cursor = hover ? "pointer" : "default";
});
canvas.addEventListener("click", (event) => {
  const p = canvasPoint(event);
  actOnHotspot(hotspotAt(state, performance.now(), p.x, p.y), event);
});
canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  const p = canvasPoint(event);
  const hit = hotspotAt(state, performance.now(), p.x, p.y);
  if (hit && hit.id === "lock-dial") {
    say(puzzles.turnDial(state, -1));
    refreshInventory();
  }
});

// Keypad buttons 1-9, C, 0, ⌫.
const grid = document.getElementById("keypad-grid");
for (const key of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"]) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = key;
  btn.addEventListener("click", () => {
    if (key === "C") { state.keypadEntry = ""; sounds.click(); refreshKeypad(); }
    else if (key === "⌫") { state.keypadEntry = state.keypadEntry.slice(0, -1); sounds.click(); refreshKeypad(); }
    else pressDigit(key);
  });
  grid.appendChild(btn);
}
document.getElementById("keypad-close").addEventListener("click", closePanels);
document.getElementById("journal-close").addEventListener("click", closePanels);
document.getElementById("journal-btn").addEventListener("click", openJournal);

let hintReadyAt = 0;
function askHint() {
  const stalledFor = Date.now() - state.lastProgressAt;
  if (Date.now() < hintReadyAt) {
    say("The keeper's ghost shakes its head. Sit with the room a moment longer.");
    return;
  }
  if (stalledFor < 45000 && state.hintsUsed > 0) {
    say("You are making progress — the room believes in you. (Hints come once you have stalled a while.)");
    return;
  }
  state.hintsUsed += 1;
  hintReadyAt = Date.now() + 30000;
  sounds.page();
  say(puzzles.nextHint(state));
}
document.getElementById("hint-btn").addEventListener("click", askHint);

function restart() {
  state = createRoomState();
  closePanels();
  winEl.hidden = true;
  say("The door has three locks. The floor is wet, and something under the rug is not flat.");
  refreshInventory();
  refreshKeypad();
}
document.getElementById("restart-btn").addEventListener("click", restart);
document.getElementById("win-restart").addEventListener("click", restart);

window.addEventListener("keydown", (event) => {
  const k = event.key.toLowerCase();
  if (/^[0-9]$/.test(k) && !keypadEl.hidden) pressDigit(k);
  else if (k === "h") askHint();
  else if (k === "j") journalEl.hidden ? openJournal() : closePanels();
  else if (k === "r") restart();
  else if (k === "escape") closePanels();
});

// Screenshot states set up a real mid-game moment before the first frame.
const shotMessage = applyShotState(state, shotFromQuery());
if (shotMessage) say(shotMessage);
if (shotFromQuery() === "cover") openKeypad();
if (shotFromQuery() === "escaped") {
  winTime.textContent = `Escaped in ${formatClock(elapsedSeconds(state))} · hints used: 0`;
  winEl.hidden = false;
}
refreshInventory();
refreshKeypad();

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  animateWater(state, dt);
  paintRoom(ctx, state, now, hover);
  timerEl.textContent = formatClock(elapsedSeconds(state));
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
