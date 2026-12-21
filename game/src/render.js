// render.js — paints the whole room in one frame: stone wall, storm window,
// tide machine, painting, dead clock, desk, the three-lock door, and the sea
// itself when it comes in. Everything is drawn; there are no image files.

import { TIDE_LOW, TIDE_HIGH, COMPASS_POINTS } from "./state.js";
import { floatingY, tideName } from "./tide.js";

export const ROOM_W = 1280;
export const ROOM_H = 646;

// Deterministic pseudo-random so the stonework is the same every frame.
function seeded(n) {
  let x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function label(ctx, text, x, y, { size = 15, color = "#ffe9bb", align = "center", spacing = 2 } = {}) {
  ctx.save();
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.fillStyle = "rgba(0,0,0,.55)";
  ctx.fillText(text.split("").join(" ".repeat(spacing > 2 ? 1 : 0)), x + 1, y + 1);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function paintStoneWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 470);
  g.addColorStop(0, "#1d3942");
  g.addColorStop(0.7, "#16303a");
  g.addColorStop(1, "#10262e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, ROOM_W, 472);
  // Stone courses with damp variation.
  for (let row = 0; row < 9; row++) {
    const y = row * 54;
    const offset = row % 2 ? -60 : 0;
    for (let col = 0; col < 12; col++) {
      const x = offset + col * 122;
      const v = seeded(row * 31 + col * 7);
      ctx.fillStyle = `rgba(${38 + v * 26},${72 + v * 30},${80 + v * 26},0.55)`;
      rr(ctx, x + 3, y + 3, 116, 48, 7);
      ctx.fill();
      ctx.strokeStyle = "rgba(4,14,18,.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  // Damp streaks running down from the ceiling.
  for (let i = 0; i < 14; i++) {
    const x = 40 + seeded(i * 13) * 1200;
    const len = 90 + seeded(i * 29) * 260;
    const grad = ctx.createLinearGradient(0, 0, 0, len);
    grad.addColorStop(0, "rgba(6,20,24,.5)");
    grad.addColorStop(1, "rgba(6,20,24,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 7 + seeded(i) * 12, len);
  }
}

function paintFloor(ctx) {
  const g = ctx.createLinearGradient(0, 470, 0, ROOM_H);
  g.addColorStop(0, "#4a3420");
  g.addColorStop(1, "#2b1d10");
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, ROOM_W, ROOM_H - 470);
  // Planks converging slightly toward the back wall.
  ctx.strokeStyle = "rgba(12,7,3,.8)";
  ctx.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    const topX = i * 128;
    const botX = 640 + (topX - 640) * 1.28;
    ctx.beginPath();
    ctx.moveTo(topX, 470);
    ctx.lineTo(botX, ROOM_H);
    ctx.stroke();
  }
  for (let i = 0; i < 4; i++) {
    const y = 500 + i * 42;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(ROOM_W, y);
    ctx.stroke();
  }
  // Wet sheen near the back wall where the sea comes in.
  const sheen = ctx.createLinearGradient(0, 470, 0, 560);
  sheen.addColorStop(0, "rgba(120,200,205,.20)");
  sheen.addColorStop(1, "rgba(120,200,205,0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 470, ROOM_W, 90);
}

function paintRug(ctx, state) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(392, 548);
  ctx.lineTo(748, 548);
  ctx.lineTo(806, 628);
  ctx.lineTo(330, 628);
  ctx.closePath();
  ctx.fillStyle = "#5e2230";
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = "#c8a24d";
  ctx.lineWidth = 4;
  ctx.strokeRect(392, 556, 356, 64);
  ctx.strokeStyle = "rgba(200,162,77,.55)";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(430 + i * 48, 588, 17, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  if (!state.rugLifted) {
    // A suspicious bump under the rug's near corner.
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath();
    ctx.ellipse(420, 612, 52, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#6e2a3a";
    ctx.beginPath();
    ctx.ellipse(420, 606, 50, 12, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
}

function paintBookshelf(ctx, state, timeMs) {
  const x = 26, y = 92, w = 172, h = 380;
  ctx.fillStyle = "#2e1f11";
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = "#120b04"; ctx.lineWidth = 4; ctx.stroke();
  const bookColors = ["#7a2e2e", "#27536b", "#3d5a34", "#8a6a2a", "#4a3060", "#6b3a24", "#24565a", "#71354f"];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 18 + shelf * 92;
    let bx = x + 12;
    for (let b = 0; b < 9; b++) {
      const bw = 12 + seeded(shelf * 40 + b) * 9;
      const bh = 58 + seeded(shelf * 17 + b * 3) * 16;
      ctx.fillStyle = bookColors[(shelf * 3 + b) % bookColors.length];
      ctx.fillRect(bx, sy + 74 - bh, bw, bh);
      ctx.fillStyle = "rgba(255,225,160,.75)";
      ctx.fillRect(bx + 2, sy + 74 - bh + 7, bw - 4, 3);
      bx += bw + 3;
      if (bx > x + w - 26) break;
    }
    ctx.fillStyle = "#1d1308";
    ctx.fillRect(x + 6, sy + 74, w - 12, 9);
  }
  if (!state.inventory.includes("lamp")) {
    // The keeper's oil lamp waits on the top shelf, glowing.
    const lx = x + w - 34, ly = y + 44;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 62);
    glow.addColorStop(0, "rgba(255,190,90,.55)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 62, ly - 62, 124, 124);
    ctx.font = "34px serif";
    ctx.textAlign = "center";
    ctx.fillText("🏮", lx, ly + 12 + Math.sin(timeMs / 900) * 1.5);
  }
  label(ctx, "BOOKSHELF", x + w / 2, y + h + 24, { size: 14, color: "#b9d2d8" });
}

function paintTideMachine(ctx, state, timeMs) {
  // Gauge column: a glass tube showing the sea level inside the room.
  const gx = 222, gy = 118, gw = 46, gh = 330;
  ctx.fillStyle = "#241a0c";
  rr(ctx, gx - 8, gy - 34, gw + 16, gh + 48, 10); ctx.fill();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 3; ctx.stroke();
  label(ctx, "TIDE", gx + gw / 2, gy - 12, { size: 17, color: "#ffd98a" });
  const tube = ctx.createLinearGradient(0, gy, 0, gy + gh);
  tube.addColorStop(0, "#0a2028");
  tube.addColorStop(1, "#06141a");
  ctx.fillStyle = tube;
  rr(ctx, gx, gy, gw, gh, 20); ctx.fill();
  // Water inside the gauge mirrors the room's surface.
  const frac = (612 - state.waterY) / (612 - 424);
  const fillH = 26 + frac * (gh - 46);
  const wg = ctx.createLinearGradient(0, gy + gh - fillH, 0, gy + gh);
  wg.addColorStop(0, "#3fa8a0");
  wg.addColorStop(1, "#14555e");
  ctx.fillStyle = wg;
  rr(ctx, gx + 4, gy + gh - fillH, gw - 8, fillH - 4, 16); ctx.fill();
  ctx.fillStyle = "rgba(220,255,248,.85)";
  ctx.fillRect(gx + 4, gy + gh - fillH, gw - 8, 3);
  for (let i = 0; i < 3; i++) {
    const my = gy + gh - 26 - i * ((gh - 46) / 2);
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx - 4, my); ctx.lineTo(gx + 8, my); ctx.stroke();
    label(ctx, ["LOW", "MID", "HIGH"][i], gx + gw / 2, my - 7, { size: 12.5, color: i === state.tideTarget ? "#eafffa" : "rgba(185,210,216,.75)" });
  }
  // The great lever: bare shaft until the crank is fitted, then a long arm.
  const px = 336, py = 392;
  ctx.fillStyle = "#3a2a12";
  rr(ctx, px - 46, py + 52, 96, 26, 6); ctx.fill();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 2; ctx.stroke();
  const angle = -0.9 + state.tideTarget * 0.75 + (state.leverKick ? Math.sin(timeMs / 60) * 0.03 : 0);
  ctx.strokeStyle = "#8a8f96";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.sin(angle) * (state.crankFitted ? 118 : 34), py - Math.cos(angle) * (state.crankFitted ? 118 : 34));
  ctx.stroke();
  if (state.crankFitted) {
    const hx = px + Math.sin(angle) * 118, hy = py - Math.cos(angle) * 118;
    ctx.fillStyle = "#c33b2e";
    ctx.beginPath(); ctx.arc(hx, hy, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.arc(hx - 5, hy - 6, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#d8dde2";
    ctx.fillRect(px - 9, py - 44, 18, 18);
    label(ctx, "NO CRANK!", px + 4, py - 58, { size: 15, color: "#ffb3a0" });
  }
  ctx.fillStyle = "#b98a3e";
  ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241a0c";
  ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2); ctx.fill();
  label(ctx, "TIDE LEVER", px, py + 100, { size: 16, color: "#ffd98a" });
  label(ctx, tideName(state.tideTarget), px, py + 122, { size: 14, color: "#9fe8d8" });
}

function paintStormWindow(ctx, timeMs) {
  const x = 392, y = 54, w = 248, h = 252;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#0b1e33");
  sky.addColorStop(0.55, "#173a4d");
  sky.addColorStop(1, "#1d5a63");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 20, w, h + 20);
  // Moon behind racing cloud.
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath(); ctx.arc(x + 58, y + 58, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(16,38,54,.88)";
  ctx.beginPath(); ctx.ellipse(x + 74 + Math.sin(timeMs / 2600) * 12, y + 52, 52, 17, 0, 0, Math.PI * 2); ctx.fill();
  // The lighthouse on its rock, beam sweeping the storm.
  const lx = x + 196, ly = y + 196;
  ctx.fillStyle = "#0a141c";
  ctx.beginPath();
  ctx.moveTo(lx - 34, y + h); ctx.lineTo(lx - 12, ly + 26); ctx.lineTo(lx + 16, ly + 26); ctx.lineTo(lx + 36, y + h);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? "#8c2f2a" : "#d9d2c0";
    const ty = ly - i * 26;
    ctx.fillRect(lx - 11 + i * 1.6, ty - 26, 22 - i * 3.2, 26);
  }
  const beamAngle = Math.sin(timeMs / 1900) * 0.5 - 2.6;
  const beam = ctx.createRadialGradient(lx, ly - 108, 2, lx, ly - 108, 210);
  beam.addColorStop(0, "rgba(255,232,160,.75)");
  beam.addColorStop(1, "rgba(255,232,160,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 108);
  ctx.arc(lx, ly - 108, 210, beamAngle - 0.14, beamAngle + 0.14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath(); ctx.arc(lx, ly - 108, 8, 0, Math.PI * 2); ctx.fill();
  // Storm sea: layered animated wave crests.
  for (let layer = 0; layer < 3; layer++) {
    const baseY = y + 196 + layer * 34;
    ctx.fillStyle = ["#175263", "#1d6a72", "#26828a"][layer];
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) {
      ctx.lineTo(x + px, baseY + Math.sin(px / 34 + timeMs / (420 + layer * 130) + layer * 2) * 8);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(230,255,250,.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const wy = baseY + Math.sin(px / 34 + timeMs / (420 + layer * 130) + layer * 2) * 8;
      if (px === 0) ctx.moveTo(x + px, wy); else ctx.lineTo(x + px, wy);
    }
    ctx.stroke();
  }
  // Rain streaks on the glass.
  ctx.strokeStyle = "rgba(200,230,240,.4)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) {
    const rx = x + ((seeded(i * 7) * w + timeMs / 9) % w);
    const ry = y + ((seeded(i * 11) * h + timeMs / 3.2) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 15); ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = "#241a0c";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  label(ctx, "THE STORM", x + w / 2, y + h + 26, { size: 14, color: "#b9d2d8" });
}

function paintPainting(ctx, state) {
  const x = 668, y = 62, w = 190, h = 188;
  ctx.fillStyle = "#6d5426";
  rr(ctx, x - 9, y - 9, w + 18, h + 18, 5); ctx.fill();
  ctx.strokeStyle = "#2e2110"; ctx.lineWidth = 3; ctx.stroke();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#101f3a");
  sky.addColorStop(0.6, "#274b63");
  sky.addColorStop(1, "#2b6a72");
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Faint stars, then three bright ones: NE, S, NW — the dial's secret.
  for (let i = 0; i < 46; i++) {
    ctx.fillStyle = `rgba(255,246,214,${0.25 + seeded(i * 3) * 0.5})`;
    ctx.fillRect(x + seeded(i * 13) * w, y + seeded(i * 17) * (h * 0.62), 2, 2);
  }
  const bright = [[0.82, 0.16], [0.5, 0.78], [0.16, 0.14]];
  ctx.strokeStyle = "rgba(255,217,138,.65)";
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  bright.forEach(([fx, fy], i) => {
    const sx = x + fx * w, sy = y + fy * h;
    if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [fx, fy] of bright) {
    const sx = x + fx * w, sy = y + fy * h;
    const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 17);
    glow.addColorStop(0, "rgba(255,233,168,.95)");
    glow.addColorStop(1, "rgba(255,233,168,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sx - 17, sy - 17, 34, 34);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(sx, sy, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  // Painted sea and exactly five gulls.
  ctx.fillStyle = "#1d5a63";
  ctx.fillRect(x, y + h * 0.72, w, h * 0.28);
  ctx.strokeStyle = "#f4ead0";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  const gulls = [[0.24, 0.34], [0.42, 0.27], [0.58, 0.38], [0.7, 0.3], [0.34, 0.46]];
  for (const [fx, fy] of gulls) {
    const gx = x + fx * w, gy = y + fy * h;
    ctx.beginPath();
    ctx.moveTo(gx - 11, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 7, gx + 11, gy);
    ctx.stroke();
  }
  // Brass plaque.
  ctx.fillStyle = "#b98a3e";
  rr(ctx, x + w / 2 - 88, y + h + 14, 152, 22, 4); ctx.fill();
  label(ctx, "“FIVE GULLS, THREE STARS”", x + w / 2 - 12, y + h + 29, { size: 11, color: "#241a0c" });
}

function paintDeadClock(ctx) {
  const x = 892, y = 54, w = 84;
  ctx.fillStyle = "#2e1f11";
  rr(ctx, x, y, w, 292, 10); ctx.fill();
  ctx.strokeStyle = "#120b04"; ctx.lineWidth = 3; ctx.stroke();
  // Face, stopped forever at 7:42.
  const cx = x + w / 2, cy = y + 62, r = 37;
  ctx.fillStyle = "#f0e3c2";
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = "#241a0c";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("12", cx, cy - r + 17);
  ctx.fillText("6", cx, cy + r - 6);
  ctx.fillText("3", cx + r - 11, cy + 5);
  ctx.fillText("9", cx - r + 11, cy + 5);
  const hourAngle = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAngle = (42 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = "#241a0c";
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourAngle) * 19, cy + Math.sin(hourAngle) * 19); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAngle) * 29, cy + Math.sin(minAngle) * 29); ctx.stroke();
  ctx.fillStyle = "#8c2f2a";
  ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  // Glass pendulum case, pendulum hanging dead still.
  ctx.fillStyle = "rgba(160,210,220,.13)";
  rr(ctx, x + 12, y + 118, w - 24, 150, 6); ctx.fill();
  ctx.strokeStyle = "#6d5426"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, y + 124); ctx.lineTo(cx + 13, y + 232); ctx.stroke();
  ctx.fillStyle = "#d8a84e";
  ctx.beginPath(); ctx.arc(cx + 14, y + 240, 13, 0, Math.PI * 2); ctx.fill();
  label(ctx, "DEAD AT 7:42", cx, y + 316, { size: 14, color: "#ffb3a0" });
}

function paintDesk(ctx, state, timeMs) {
  const x = 656, y = 392, w = 292;
  // Legs and body.
  ctx.fillStyle = "#33220f";
  ctx.fillRect(x + 14, y + 96, 20, 66);
  ctx.fillRect(x + w - 34, y + 96, 20, 66);
  const body = ctx.createLinearGradient(0, y, 0, y + 110);
  body.addColorStop(0, "#54391c");
  body.addColorStop(1, "#3a2712");
  ctx.fillStyle = body;
  rr(ctx, x, y + 18, w, 92, 6); ctx.fill();
  ctx.strokeStyle = "#170e05"; ctx.lineWidth = 3; ctx.stroke();
  // Desktop with charts, an inkwell, a mug.
  ctx.fillStyle = "#6b4a24";
  rr(ctx, x - 10, y, w + 20, 24, 5); ctx.fill();
  ctx.strokeStyle = "#241a0c"; ctx.stroke();
  ctx.save();
  ctx.translate(x + 74, y + 12);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(-52, -9, 104, 17);
  ctx.strokeStyle = "rgba(60,80,110,.8)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-46, 3);
  for (let i = 0; i <= 10; i++) ctx.lineTo(-46 + i * 9.4, 3 + Math.sin(i * 1.4) * 4.5);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#1c2f4a";
  rr(ctx, x + 196, y - 12, 22, 20, 4); ctx.fill();
  ctx.fillStyle = "#8c2f2a";
  rr(ctx, x + 238, y - 16, 26, 24, 4); ctx.fill();
  ctx.strokeStyle = "#8c2f2a"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 268, y - 4, 8, -1.2, 1.2); ctx.stroke();
  // The locked drawer.
  const dx = x + 66, dy = y + 38, dw = 160, dh = 56;
  ctx.fillStyle = state.drawerOpen ? "#170e05" : "#4a3016";
  rr(ctx, dx, dy, dw, dh, 5); ctx.fill();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 2.5; ctx.stroke();
  if (state.drawerOpen && !state.inventory.includes("logbook")) {
    ctx.font = "36px serif";
    ctx.textAlign = "center";
    ctx.fillText("📖", dx + dw / 2, dy + 42);
  }
  ctx.fillStyle = "#d8a84e";
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh - 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(dx + dw / 2 - 2.4, dy + dh - 12, 4.8, 9);
  label(ctx, state.drawerOpen ? "DRAWER OPEN" : "LOCKED DRAWER", dx + dw / 2, dy + dh + 22, { size: 13.5, color: state.drawerOpen ? "#9fe8d8" : "#ffb3a0" });
}

function paintLockPlate(ctx, x, y, title, open, drawFace) {
  const w = 158, h = 96;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#4d4230");
  g.addColorStop(1, "#2c2517");
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = open ? "#57d9a3" : "#b98a3e";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  for (const [rx, ry] of [[x + 11, y + 11], [x + w - 11, y + 11], [x + 11, y + h - 11], [x + w - 11, y + h - 11]]) {
    ctx.fillStyle = "#d8dde2";
    ctx.beginPath(); ctx.arc(rx, ry, 4, 0, Math.PI * 2); ctx.fill();
  }
  label(ctx, title, x + w / 2 - 12, y + 24, { size: 15.5, color: "#ffd98a" });
  // Status lamp: red locked, green open — readable at thumbnail size.
  ctx.fillStyle = open ? "#2ee6a8" : "#e5483c";
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x + w - 22, y + 19, 9, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  drawFace(x + w / 2, y + 60);
  label(ctx, open ? "OPEN ✓" : "LOCKED", x + w / 2, y + h - 9, { size: 13, color: open ? "#2ee6a8" : "#ff9d8f" });
}

function paintDoor(ctx, state, timeMs) {
  const x = 1032, y = 58, w = 222, h = 512;
  // Stone architrave.
  ctx.fillStyle = "#0d2129";
  rr(ctx, x - 14, y - 14, w + 28, h + 14, 12); ctx.fill();
  ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 3; ctx.stroke();
  if (state.escaped) {
    // Open doorway: dawn light and the sea beyond.
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, "#ffe9b0");
    g.addColorStop(0.55, "#f7c873");
    g.addColorStop(1, "#2b8a92");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#fff6da";
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(23,82,99,.9)";
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let px = 0; px <= w; px += 8) ctx.lineTo(x + px, y + 392 + Math.sin(px / 30 + timeMs / 500) * 7);
    ctx.lineTo(x + w, y + h);
    ctx.closePath(); ctx.fill();
    // The door itself, swung toward the viewer.
    ctx.fillStyle = "#2e4a3a";
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 58, y + 42); ctx.lineTo(x - 58, y + h - 26); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#12241a"; ctx.lineWidth = 3; ctx.stroke();
    label(ctx, "ESCAPED!", x + w / 2, y + 262, { size: 34, color: "#5a3a10" });
    return;
  }
  // Riveted iron-bound door.
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#274435");
  g.addColorStop(0.5, "#33543f");
  g.addColorStop(1, "#1f3829");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "rgba(6,18,10,.85)";
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 4) * i, y); ctx.lineTo(x + (w / 4) * i, y + h); ctx.stroke();
  }
  for (const by of [y + 34, y + h - 44]) {
    ctx.fillStyle = "#1a1f24";
    ctx.fillRect(x, by, w, 26);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = "#9aa4ac";
      ctx.beginPath(); ctx.arc(x + 20 + i * 31, by + 13, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  label(ctx, "THE ONLY DOOR", x + w / 2, y + 24, { size: 17, color: "#ffd98a" });
  const plateX = x + (w - 158) / 2;
  paintLockPlate(ctx, plateX, y + 52, "LOCK 1 · KEY", state.locks.key, (cx, cy) => {
    ctx.fillStyle = "#d8a84e";
    ctx.beginPath(); ctx.arc(cx, cy - 6, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 2); ctx.lineTo(cx + 6, cy - 2); ctx.lineTo(cx + 10, cy + 18); ctx.lineTo(cx - 10, cy + 18);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#241a0c";
    ctx.beginPath(); ctx.arc(cx, cy - 6, 6.5, 0, Math.PI * 2); ctx.fill();
  });
  paintLockPlate(ctx, plateX, y + 164, "LOCK 2 · CODE", state.locks.keypad, (cx, cy) => {
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = state.keypadEntry.length > r * 4 + c ? "#9fe8d8" : "#10161a";
        rr(ctx, cx - 44 + c * 24, cy - 26 + r * 15, 18, 12, 3);
        ctx.fill();
        ctx.strokeStyle = "#8a8f96"; ctx.lineWidth = 1.4; ctx.stroke();
      }
    }
  });
  paintLockPlate(ctx, plateX, y + 276, "LOCK 3 · DIAL", state.locks.dial, (cx, cy) => {
    ctx.fillStyle = "#10161a";
    ctx.beginPath(); ctx.arc(cx, cy - 9, 23, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d8a84e"; ctx.lineWidth = 3; ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = "#ffe9bb";
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * 17, cy - 9 + Math.sin(a) * 17, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    const pa = (state.dialIndex / 8) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = "#e5483c"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx + Math.cos(pa) * 19, cy - 9 + Math.sin(pa) * 19); ctx.stroke();
    ctx.fillStyle = "#d8a84e";
    ctx.beginPath(); ctx.arc(cx, cy - 9, 5, 0, Math.PI * 2); ctx.fill();
    label(ctx, COMPASS_POINTS[state.dialIndex], cx + 52, cy + 4, { size: 19, color: "#9fe8d8" });
    // Confirmed points so far, as three star pips.
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < state.dialProgress ? "#ffd98a" : "rgba(255,233,187,.25)";
      ctx.font = "17px serif";
      ctx.textAlign = "center";
      ctx.fillText("★", cx - 58 + i * 19, cy + 6);
    }
  });
  // Confirm button under the dial.
  ctx.fillStyle = "#8c2f2a";
  rr(ctx, x + w / 2 - 52, y + 388, 104, 30, 8); ctx.fill();
  ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, "★ CONFIRM ★", x + w / 2, y + 409, { size: 14.5, color: "#ffe9bb" });
  label(ctx, "click dial to turn · right-click back", x + w / 2, y + 440, { size: 12.5, color: "#b9d2d8" });
}

function paintGrate(ctx, state) {
  const x = 812, y = 552, w = 150, h = 66;
  ctx.fillStyle = "#10161a";
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = "#3d4a52"; ctx.lineWidth = 4; ctx.stroke();
  ctx.strokeStyle = "#57666f"; ctx.lineWidth = 5;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(x + (w / 6) * i, y + 5); ctx.lineTo(x + (w / 6) * i, y + h - 5); ctx.stroke();
  }
  if (state.tideTarget === TIDE_LOW) {
    label(ctx, "carved: “HIGH SEA, KEY SWIMS UP”", x + w / 2, y - 10, { size: 13.5, color: "#9fe8d8" });
  }
}

function paintWater(ctx, state, timeMs) {
  const surface = state.waterY;
  if (surface >= 600) {
    // Even at low tide a skin of seawater shines on the floorboards.
    ctx.fillStyle = "rgba(38,110,118,.28)";
    ctx.fillRect(0, 612, ROOM_W, ROOM_H - 612);
    return;
  }
  const g = ctx.createLinearGradient(0, surface, 0, ROOM_H);
  g.addColorStop(0, "rgba(52,158,160,.62)");
  g.addColorStop(0.35, "rgba(26,104,118,.72)");
  g.addColorStop(1, "rgba(10,54,72,.88)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, ROOM_H);
  for (let px = 0; px <= ROOM_W; px += 10) {
    ctx.lineTo(px, surface + Math.sin(px / 46 + timeMs / 380) * 4.5 + Math.sin(px / 19 - timeMs / 240) * 2);
  }
  ctx.lineTo(ROOM_W, ROOM_H);
  ctx.closePath();
  ctx.fill();
  // Foam crest and drifting sparkle.
  ctx.strokeStyle = "rgba(235,255,250,.9)";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let px = 0; px <= ROOM_W; px += 10) {
    const wy = surface + Math.sin(px / 46 + timeMs / 380) * 4.5 + Math.sin(px / 19 - timeMs / 240) * 2;
    if (px === 0) ctx.moveTo(px, wy); else ctx.lineTo(px, wy);
  }
  ctx.stroke();
  ctx.fillStyle = "rgba(220,255,248,.5)";
  for (let i = 0; i < 42; i++) {
    const sx = (seeded(i * 19) * ROOM_W + timeMs / (26 + (i % 5) * 9)) % ROOM_W;
    const sy = surface + 12 + seeded(i * 23) * Math.max(8, ROOM_H - surface - 22);
    ctx.fillRect(sx, sy, 9 + seeded(i) * 16, 2.2);
  }
  label(ctx, `🌊 ${tideName(state.tideTarget)} — THE SEA IS IN THE ROOM 🌊`, 560, surface + 40, { size: 19, color: "#eafffa" });
}

function paintFloatingThings(ctx, state, timeMs) {
  const bob = (phase) => floatingY(state, phase, timeMs);
  // A crate rides the water near the window.
  const crateY = bob(1.7);
  ctx.save();
  ctx.translate(308, crateY - 16);
  ctx.rotate(Math.sin(timeMs / 800) * 0.045);
  ctx.fillStyle = "#6b4a24";
  ctx.fillRect(-42, -30, 84, 52);
  ctx.strokeStyle = "#33220f"; ctx.lineWidth = 4; ctx.strokeRect(-42, -30, 84, 52);
  ctx.beginPath(); ctx.moveTo(-42, -30); ctx.lineTo(42, 22); ctx.moveTo(42, -30); ctx.lineTo(-42, 22); ctx.moveTo(-14, -30); ctx.lineTo(-14, 22); ctx.moveTo(14, -30); ctx.lineTo(14, 22); ctx.stroke();
  ctx.restore();
  // The bottle with the keeper's note.
  if (!state.inventory.includes("bottle")) {
    const by = bob(4.1);
    ctx.save();
    ctx.translate(706, by - 8);
    ctx.rotate(1.25 + Math.sin(timeMs / 700) * 0.08);
    ctx.font = "44px serif";
    ctx.textAlign = "center";
    ctx.fillText("🍾", 0, 14);
    ctx.restore();
    if (state.tideTarget === TIDE_HIGH) label(ctx, "a bottle bobs past!", 706, by + 38, { size: 14.5, color: "#eafffa" });
  }
  // The brass key on its cork float — stranded low, swimming high.
  if (!state.inventory.includes("key")) {
    const ky = bob(2.6);
    const glow = ctx.createRadialGradient(887, ky - 26, 2, 887, ky - 26, 56);
    glow.addColorStop(0, "rgba(255,217,138,.75)");
    glow.addColorStop(1, "rgba(255,217,138,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(887 - 56, ky - 82, 112, 112);
    ctx.fillStyle = "#c8a24d";
    ctx.beginPath(); ctx.ellipse(887, ky + 2, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6d5426"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = "52px serif";
    ctx.textAlign = "center";
    ctx.fillText("🗝️", 887, ky - 8);
    label(ctx, state.tideTarget === TIDE_HIGH ? "THE KEY SWAM UP — TAKE IT!" : "the key, out of reach…", 887, ky > 560 ? ky - 62 : ky + 40, {
      size: 15.5, color: state.tideTarget === TIDE_HIGH ? "#ffd98a" : "#b9d2d8",
    });
  }
}

function paintLampGlowAndVignette(ctx, timeMs) {
  const flicker = 0.92 + Math.sin(timeMs / 130) * 0.04 + Math.sin(timeMs / 47) * 0.03;
  const warm = ctx.createRadialGradient(790, 330, 40, 790, 330, 560 * flicker);
  warm.addColorStop(0, "rgba(255,186,92,.20)");
  warm.addColorStop(1, "rgba(255,186,92,0)");
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);
  const vig = ctx.createRadialGradient(640, 310, 330, 640, 310, 900);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,.52)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, ROOM_W, ROOM_H);
}

export function paintRoom(ctx, state, timeMs, hover) {
  paintStoneWall(ctx);
  paintFloor(ctx);
  paintRug(ctx, state);
  paintGrate(ctx, state);
  paintBookshelf(ctx, state, timeMs);
  paintStormWindow(ctx, timeMs);
  paintTideMachine(ctx, state, timeMs);
  paintPainting(ctx, state);
  paintDeadClock(ctx);
  paintDesk(ctx, state, timeMs);
  paintDoor(ctx, state, timeMs);
  paintWater(ctx, state, timeMs);
  paintFloatingThings(ctx, state, timeMs);
  paintLampGlowAndVignette(ctx, timeMs);
  if (hover) {
    ctx.strokeStyle = "rgba(255,217,138,.95)";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    rr(ctx, hover.x, hover.y, hover.w, hover.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    const tw = Math.max(120, hover.name.length * 9.4);
    const tx = Math.min(ROOM_W - tw - 8, Math.max(8, hover.x + hover.w / 2 - tw / 2));
    const ty = Math.max(8, hover.y - 40);
    ctx.fillStyle = "rgba(7,17,22,.92)";
    rr(ctx, tx, ty, tw, 31, 7); ctx.fill();
    ctx.strokeStyle = "#b98a3e"; ctx.lineWidth = 1.6; ctx.stroke();
    label(ctx, hover.name, tx + tw / 2, ty + 21, { size: 15.5, color: "#ffe9bb" });
  }
}
