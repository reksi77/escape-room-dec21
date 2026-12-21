// input.js — the clickable geography of the room. Each hotspot is a named
// rectangle over something the render draws; main.js routes clicks to
// puzzles.js. Floating things move with the tide, so their boxes follow it.

import { floatingY } from "./tide.js";

export function roomHotspots(state, timeMs) {
  const keyY = floatingY(state, 2.6, timeMs);
  const bottleY = floatingY(state, 4.1, timeMs);
  return [
    { id: "bookshelf", name: "Bookshelf — take the oil lamp", x: 26, y: 92, w: 172, h: 380 },
    { id: "tide-lever", name: state.crankFitted ? "Tide lever — pull to move the sea" : "Tide lever — its crank is missing", x: 252, y: 238, w: 150, h: 232 },
    { id: "window", name: "Storm window", x: 392, y: 40, w: 248, h: 282 },
    { id: "painting", name: "Painting — five gulls, three stars", x: 659, y: 53, w: 208, h: 232 },
    { id: "clock", name: "Dead clock — stopped at 7:42", x: 892, y: 54, w: 84, h: 300 },
    { id: "desk", name: state.drawerOpen ? "Desk drawer — look inside" : "Locked desk drawer", x: 646, y: 380, w: 312, h: 150 },
    { id: "rug", name: "Rug — something bumps underneath", x: 330, y: 540, w: 476, h: 92 },
    { id: "grate", name: "Floor grate — carved letters", x: 812, y: 540, w: 150, h: 84 },
    { id: "bottle", name: "Floating bottle", x: 662, y: bottleY - 52, w: 88, h: 76 },
    { id: "floating-key", name: "Brass key on a cork float", x: 828, y: keyY - 78, w: 118, h: 96 },
    { id: "lock-key", name: "Lock 1 · brass keyhole", x: 1064, y: 110, w: 158, h: 96 },
    { id: "lock-keypad", name: "Lock 2 · 4-digit keypad", x: 1064, y: 222, w: 158, h: 96 },
    { id: "lock-dial", name: "Lock 3 · compass dial — click to turn", x: 1064, y: 334, w: 158, h: 96 },
    { id: "dial-confirm", name: "★ Confirm dial point ★", x: 1091, y: 446, w: 104, h: 30 },
    { id: "door", name: "The only door — three locks", x: 1032, y: 58, w: 222, h: 512 },
  ];
}

// Smallest matching hotspot wins, so locks beat the door behind them and
// floating things beat the rug and grate beneath them.
export function hotspotAt(state, timeMs, px, py) {
  const hits = roomHotspots(state, timeMs).filter(
    (h) => px >= h.x && px <= h.x + h.w && py >= h.y && py <= h.y + h.h,
  );
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] ?? null;
}
