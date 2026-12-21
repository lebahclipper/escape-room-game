// room-art.js — draws the whole workshop in one frame: brass, dark teal, amber lamplight.
// One room, three locks, the clue in plain sight: a tower clock stopped at 11:47,
// a circled calendar 11, a chalkboard riddle and a carpet corner that will not lie flat.

export const LAYOUT = {
  window:   { x: 78,  y: 92,  w: 148, h: 148, label: "Round window" },
  chalk:    { x: 48,  y: 258, w: 256, h: 156, label: "Chalkboard — read the clue" },
  drawer:   { x: 44,  y: 448, w: 336, h: 134, label: "LOCK 1 · Workbench drawer" },
  calendar: { x: 330, y: 300, w: 122, h: 142, label: "Calendar — the 11th, circled" },
  clock:    { x: 498, y: 74,  w: 254, h: 508, label: "Tower clock — stopped at 11:47" },
  carpet:   { x: 356, y: 546, w: 452, h: 58,  label: "Carpet — its corner will not lie flat" },
  safe:     { x: 792, y: 322, w: 192, h: 216, label: "LOCK 2 · Safe with keypad" },
  door:     { x: 1006, y: 88, w: 234, h: 494, label: "LOCK 3 · Gear door with dial" },
};

const INK = "#1a1206", BRASS = "#c9973f", BRASS_L = "#f0c66d", AMBER = "#ffb84d";
const TEAL_D = "#0d2b31", TEAL = "#17454d", CREAM = "#f6e3b8";

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export function labelPill(ctx, cx, y, text, fill = "#2a1c08") {
  ctx.font = "bold 17px Georgia, serif";
  const w = ctx.measureText(text).width + 26;
  rr(ctx, cx - w / 2, y, w, 30, 15);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = BRASS_L; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, cx, y + 16);
}
export function gearPath(ctx, cx, cy, r, teeth, rot = 0) {
  ctx.beginPath();
  const inner = r * 0.78;
  for (let i = 0; i < teeth * 2; i++) {
    const a0 = rot + (i / (teeth * 2)) * Math.PI * 2;
    const a1 = rot + ((i + 0.5) / (teeth * 2)) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : inner;
    ctx.lineTo(cx + Math.cos(a0) * rad, cy + Math.sin(a0) * rad);
    ctx.lineTo(cx + Math.cos(a1) * rad, cy + Math.sin(a1) * rad);
  }
  ctx.closePath();
}
export function drawGear(ctx, cx, cy, r, rot, fill = BRASS, hole = TEAL_D) {
  gearPath(ctx, cx, cy, r, 12, rot);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = hole; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.13, 0, Math.PI * 2);
  ctx.fillStyle = BRASS_L; ctx.fill(); ctx.stroke();
}
export function drawPadlock(ctx, cx, cy, s, open) {
  ctx.strokeStyle = "#d9d9d9"; ctx.lineWidth = 6 * s;
  ctx.beginPath();
  ctx.arc(cx + (open ? 10 * s : 0), cy - 14 * s, 15 * s, Math.PI, open ? Math.PI * 1.55 : Math.PI * 2);
  ctx.stroke();
  rr(ctx, cx - 22 * s, cy - 14 * s, 44 * s, 38 * s, 7 * s);
  ctx.fillStyle = open ? "#7fae5a" : "#b03a2e"; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + 2 * s, 6 * s, 0, Math.PI * 2);
  ctx.fillStyle = INK; ctx.fill();
  ctx.fillRect(cx - 2.5 * s, cy + 2 * s, 5 * s, 11 * s);
}
/** Inventory / pickup icons: small key, winding crank, golden gear. */
export function drawItemIcon(ctx, id, cx, cy, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.lineCap = "round";
  if (id === "key") {
    ctx.strokeStyle = BRASS_L; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(-16, 0, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(30, 0); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 13); ctx.moveTo(29, 0); ctx.lineTo(29, 16); ctx.stroke();
  } else if (id === "crank") {
    ctx.strokeStyle = "#d8dde2"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-26, 14); ctx.lineTo(2, 14); ctx.lineTo(2, -14); ctx.lineTo(26, -14); ctx.stroke();
    ctx.strokeStyle = "#8a4b21"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.lineTo(30, -14); ctx.stroke();
    ctx.beginPath(); ctx.arc(-26, 14, 8, 0, Math.PI * 2);
    ctx.fillStyle = BRASS; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  } else if (id === "gear") {
    drawGear(ctx, 0, 0, 27, 0.3, "#e8b33c", "#3a2a08");
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, t, dark) {
  const wall = ctx.createLinearGradient(0, 52, 0, 548);
  wall.addColorStop(0, "#1b4a52"); wall.addColorStop(0.65, "#12363e"); wall.addColorStop(1, "#0c272d");
  ctx.fillStyle = wall; ctx.fillRect(0, 52, 1280, 496);
  ctx.strokeStyle = "rgba(240,198,109,.13)"; ctx.lineWidth = 2;
  for (let x = 40; x < 1280; x += 80) { ctx.beginPath(); ctx.moveTo(x, 52); ctx.lineTo(x, 548); ctx.stroke(); }
  ctx.fillStyle = "rgba(255,184,77,.10)";
  ctx.beginPath(); ctx.ellipse(640, 300, 560, 270, 0, 0, Math.PI * 2); ctx.fill();
  // skirting + floorboards in light perspective
  ctx.fillStyle = "#3a2410"; ctx.fillRect(0, 534, 1280, 14);
  const floor = ctx.createLinearGradient(0, 548, 0, 606);
  floor.addColorStop(0, "#5a3a1c"); floor.addColorStop(1, "#33200f");
  ctx.fillStyle = floor; ctx.fillRect(0, 548, 1280, 58);
  ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath(); ctx.moveTo(640 + (i - 5) * 70, 548); ctx.lineTo(640 + (i - 5) * 150, 606); ctx.stroke();
  }
  // hanging lamp glow, swaying a touch
  const sway = Math.sin(t * 0.7) * 6;
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(640, 52); ctx.lineTo(640 + sway, 96); ctx.stroke();
  const glow = ctx.createRadialGradient(640 + sway, 112, 4, 640 + sway, 112, 130);
  glow.addColorStop(0, "rgba(255,205,110,.85)"); glow.addColorStop(1, "rgba(255,184,77,0)");
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(640 + sway, 112, 130, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(640 + sway, 106, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd98a"; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  if (dark) { ctx.fillStyle = "rgba(2,6,8,.72)"; ctx.fillRect(0, 52, 1280, 554); }
}

function drawWindow(ctx) {
  const cx = 152, cy = 166;
  ctx.beginPath(); ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fillStyle = "#0a1e33"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 9; ctx.stroke();
  ctx.fillStyle = "#f4ead0";
  ctx.beginPath(); ctx.arc(cx + 26, cy - 28, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#0a1e33";
  ctx.beginPath(); ctx.arc(cx + 38, cy - 34, 18, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  for (const [dx, dy] of [[-42, -30], [-18, 18], [8, -48], [44, 26], [-48, 34]]) {
    ctx.beginPath(); ctx.arc(cx + dx, cy + dy, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx - 74, cy); ctx.lineTo(cx + 74, cy);
  ctx.moveTo(cx, cy - 74); ctx.lineTo(cx, cy + 74); ctx.stroke();
}

function drawChalkboard(ctx) {
  const { x, y, w, h } = LAYOUT.chalk;
  rr(ctx, x, y, w, h, 8); ctx.fillStyle = "#5a3a1c"; ctx.fill();
  rr(ctx, x + 10, y + 10, w - 20, h - 20, 5); ctx.fillStyle = "#20362f"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#f2f0df"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillText("THE SAFE REMEMBERS", x + w / 2, y + 36);
  ctx.fillText("THE HOUR SHE STOPPED", x + w / 2, y + 64);
  ctx.font = "bold 40px Georgia, serif"; ctx.fillStyle = "#ffe9b0";
  ctx.fillText("XI : XLVII", x + w / 2, y + 108);
  ctx.font = "italic 16px Georgia, serif"; ctx.fillStyle = "#cfd8c8";
  ctx.fillText("wind her home to midnight", x + w / 2, y + 138);
}

function drawCalendar(ctx) {
  const { x, y, w, h } = LAYOUT.calendar;
  rr(ctx, x, y, w, h, 6); ctx.fillStyle = CREAM; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#b03a2e"; ctx.fillRect(x, y, w, 30);
  ctx.fillStyle = "#fff"; ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("NOVEMBER", x + w / 2, y + 16);
  ctx.fillStyle = INK; ctx.font = "bold 62px Georgia, serif";
  ctx.fillText("11", x + w / 2, y + 78);
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + 76, 44, 38, -0.12, 0, Math.PI * 2); ctx.stroke();
  ctx.font = "bold 15px Georgia, serif"; ctx.fillStyle = "#5a4632";
  ctx.fillText("stopped today", x + w / 2, y + 126);
}

function drawToolShelf(ctx, t) {
  // pegboard of tools + spare gears, right of the tower, above the safe
  rr(ctx, 792, 96, 192, 150, 8); ctx.fillStyle = "#2c1d0e"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = BRASS_L; ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("TOOL RACK", 888, 116);
  drawGear(ctx, 836, 168, 30, t * 0.15, "#9aa4ab", "#2c1d0e");
  drawGear(ctx, 892, 158, 22, -t * 0.2, BRASS, "#2c1d0e");
  drawGear(ctx, 942, 176, 26, t * 0.12, "#7d8a91", "#2c1d0e");
  ctx.strokeStyle = "#d8dde2"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(824, 222); ctx.lineTo(856, 202); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(896, 226); ctx.lineTo(896, 196); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(946, 224); ctx.lineTo(928, 198); ctx.stroke();
  ctx.fillStyle = AMBER;
  for (const cx of [824, 896, 946]) { ctx.beginPath(); ctx.arc(cx, 228, 6, 0, Math.PI * 2); ctx.fill(); }
  // small wall clock echoing the stopped hour, left of the tower
  ctx.beginPath(); ctx.arc(391, 176, 52, 0, Math.PI * 2);
  ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 7; ctx.stroke();
  drawHands(ctx, 391, 176, 40, 11 * 60 + 47);
  ctx.fillStyle = INK; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("11:47", 391, 244);
}

function drawHands(ctx, cx, cy, r, minutes) {
  const hourA = ((minutes / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (minutes % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = "round"; ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(4, r * 0.09);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * r * 0.55, cy + Math.sin(hourA) * r * 0.55); ctx.stroke();
  ctx.lineWidth = Math.max(3, r * 0.06);
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minA) * r * 0.85, cy + Math.sin(minA) * r * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.09, 0, Math.PI * 2); ctx.fillStyle = "#b03a2e"; ctx.fill();
}

function drawTowerClock(ctx, s, t) {
  const { x, y, w } = LAYOUT.clock, cx = x + w / 2;
  // cabinet
  rr(ctx, x + 18, y + 118, w - 36, 390, 14);
  const wood = ctx.createLinearGradient(x, 0, x + w, 0);
  wood.addColorStop(0, "#4a2d12"); wood.addColorStop(0.5, "#6e451c"); wood.addColorStop(1, "#3c240e");
  ctx.fillStyle = wood; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  // pediment + finial gear
  ctx.beginPath(); ctx.moveTo(x + 2, y + 132); ctx.lineTo(cx, y + 58); ctx.lineTo(x + w - 2, y + 132); ctx.closePath();
  ctx.fillStyle = "#54340f"; ctx.fill(); ctx.stroke();
  drawGear(ctx, cx, y + 44, 26, s.doorOpen ? t * 1.4 : 0.2, BRASS, TEAL_D);
  // face
  const fy = y + 212;
  ctx.beginPath(); ctx.arc(cx, fy, 96, 0, Math.PI * 2);
  ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 11; ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, fy, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  const numerals = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 62, fy + Math.sin(a) * 62);
  });
  drawHands(ctx, cx, fy, 78, s.dialMinutes);
  // engraved plate: the stopped hour, in plain sight
  rr(ctx, cx - 76, fy + 108, 152, 40, 8);
  ctx.fillStyle = "#2a1c08"; ctx.fill(); ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 28px Georgia, serif";
  ctx.fillText(s.doorOpen ? "12:00" : "11:47", cx, fy + 129);
  // pendulum window
  rr(ctx, cx - 58, fy + 162, 116, 118, 10);
  ctx.fillStyle = "#160f04"; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  const swing = s.phase === "playing" || s.doorOpen ? Math.sin(t * 2.4) * 0.32 : 0.18;
  const px = cx + Math.sin(swing) * 68, py = fy + 170 + Math.cos(swing) * 68;
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, fy + 170); ctx.lineTo(px, py); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py, 25, 0, Math.PI * 2);
  ctx.fillStyle = BRASS; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
}

function drawWorkbench(ctx, s) {
  const { x, y, w } = LAYOUT.drawer;
  // bench top with clock parts
  rr(ctx, x, y, w, 26, 6); ctx.fillStyle = "#7a5124"; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  drawGear(ctx, x + 52, y - 6, 22, 0.4, "#9aa4ab", TEAL_D);
  drawGear(ctx, x + 292, y - 4, 17, 1.1, BRASS, TEAL_D);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("W O R K B E N C H", x + 168, y + 13);
  // body + drawer (LOCK 1)
  rr(ctx, x + 12, y + 26, w - 24, 108, 8); ctx.fillStyle = "#4a2d12"; ctx.fill(); ctx.stroke();
  const dx = x + 34, dy = y + 42, dw = 196, dh = 76;
  rr(ctx, dx, dy, dw, dh, 6);
  ctx.fillStyle = s.drawerOpen ? "#1d1206" : "#6e451c"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  if (s.drawerOpen && !s.crankTaken) drawItemIcon(ctx, "crank", dx + dw / 2, dy + dh / 2, 1.25);
  if (s.drawerOpen && s.crankTaken) {
    ctx.fillStyle = "#8a7350"; ctx.font = "italic 16px Georgia, serif";
    ctx.fillText("drawer empty", dx + dw / 2, dy + dh / 2);
  }
  if (!s.drawerOpen) {
    ctx.strokeStyle = BRASS_L; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 24, 15, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 40, 8, 0, Math.PI * 2);
    ctx.fillStyle = BRASS_L; ctx.fill();
  }
  // cupboard doors right of drawer
  rr(ctx, dx + dw + 14, dy, 62, dh, 6); ctx.fillStyle = "#5a3a1c"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  drawPadlock(ctx, dx + dw / 2, dy + dh + 2, 0.95, s.drawerOpen);
  labelPill(ctx, x + w / 2, y - 34, s.drawerOpen ? "LOCK 1 · DRAWER OPEN" : "LOCK 1 · LOCKED DRAWER");
}

function drawCarpet(ctx, s, t) {
  // patterned rug; chevrons march toward the corner that will not lie flat
  ctx.beginPath();
  ctx.moveTo(372, 552); ctx.lineTo(792, 552); ctx.lineTo(824, 600); ctx.lineTo(340, 600); ctx.closePath();
  ctx.fillStyle = "#6e2233"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(396, 560); ctx.lineTo(768, 560); ctx.lineTo(790, 594); ctx.lineTo(374, 594); ctx.closePath();
  ctx.strokeStyle = "rgba(240,198,109,.75)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 5; i++) {
    const cx = 452 + i * 58;
    ctx.beginPath(); ctx.moveTo(cx - 13, 566); ctx.lineTo(cx + 8, 577); ctx.lineTo(cx - 13, 588); ctx.stroke();
  }
  // lifted corner (the clue in plain sight) + the key beneath it
  const lift = s.carpetLifted ? 52 : 20;
  ctx.beginPath();
  ctx.moveTo(792, 552); ctx.lineTo(824, 600); ctx.lineTo(792 - lift, 600 - lift * 0.4); ctx.closePath();
  ctx.fillStyle = "#c04a63"; ctx.fill(); ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(792, 552); ctx.lineTo(792 - lift, 600 - lift * 0.4); ctx.lineTo(760, 552); ctx.closePath();
  ctx.fillStyle = "#2a0f16"; ctx.fill();
  if (s.carpetLifted && !s.keyTaken) {
    const glint = 0.75 + Math.sin(t * 5) * 0.25;
    ctx.save(); ctx.globalAlpha = glint;
    drawItemIcon(ctx, "key", 748, 578, 0.95);
    ctx.restore();
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("a key!", 748, 556);
  } else if (!s.carpetLifted) {
    ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 20px Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText("?", 796, 566);
  }
}

function drawSafe(ctx, s) {
  const { x, y, w, h } = LAYOUT.safe;
  labelPill(ctx, x + w / 2, y - 38, s.safeOpen ? "LOCK 2 · SAFE OPEN" : "LOCK 2 · SAFE KEYPAD");
  rr(ctx, x, y, w, h, 14);
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, "#3d5a61"); steel.addColorStop(0.5, "#24424a"); steel.addColorStop(1, "#162e35");
  ctx.fillStyle = steel; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 5; ctx.stroke();
  rr(ctx, x + 14, y + 14, w - 28, h - 28, 10);
  ctx.strokeStyle = "rgba(240,198,109,.55)"; ctx.lineWidth = 2; ctx.stroke();
  if (s.safeOpen) {
    rr(ctx, x + 26, y + 30, 92, 128, 8); ctx.fillStyle = "#0a1418"; ctx.fill();
    if (!s.gearTaken) drawItemIcon(ctx, "gear", x + 72, y + 94, 1.5);
    else {
      ctx.fillStyle = "#8fb3ba"; ctx.font = "italic 15px Georgia, serif";
      ctx.textAlign = "center"; ctx.fillText("empty", x + 72, y + 94);
    }
    // door swung ajar
    ctx.beginPath();
    ctx.moveTo(x + w - 18, y + 16); ctx.lineTo(x + w + 26, y + 44);
    ctx.lineTo(x + w + 26, y + h - 30); ctx.lineTo(x + w - 18, y + h - 16); ctx.closePath();
    ctx.fillStyle = "#2c4a52"; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  } else {
    // combination dial
    ctx.beginPath(); ctx.arc(x + 52, y + 66, 34, 0, Math.PI * 2);
    ctx.fillStyle = "#101d21"; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 52 + Math.cos(a) * 26, y + 66 + Math.sin(a) * 26);
      ctx.lineTo(x + 52 + Math.cos(a) * 32, y + 66 + Math.sin(a) * 32);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x + 52, y + 66, 9, 0, Math.PI * 2);
    ctx.fillStyle = BRASS; ctx.fill();
    drawPadlock(ctx, x + 52, y + 150, 1.05, false);
  }
  // keypad, readable even in the full-room frame
  const kx = x + 108, ky = y + 34;
  rr(ctx, kx - 8, ky - 26, 76, 148, 8); ctx.fillStyle = "#0d1b1f"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = s.safeOpen ? "#8fe388" : "#ffb84d";
  ctx.font = "bold 17px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(s.safeOpen ? "OPEN" : (s.keypadEntry.padEnd(4, "•") || "••••"), kx + 30, ky - 12);
  ctx.font = "bold 16px Georgia, serif";
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
  keys.forEach((k, i) => {
    const bx = kx + (i % 3) * 24, by = ky + 6 + Math.floor(i / 3) * 27;
    rr(ctx, bx, by, 20, 22, 4); ctx.fillStyle = "#274b54"; ctx.fill();
    ctx.strokeStyle = "rgba(240,198,109,.6)"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = CREAM; ctx.fillText(k, bx + 10, by + 12);
  });
  ctx.fillStyle = BRASS_L; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("KEYPAD", x + w / 2, y + h - 18);
}

function drawGearDoor(ctx, s, t) {
  const { x, y, w, h } = LAYOUT.door, cx = x + w / 2;
  labelPill(ctx, cx, y - 30, s.doorOpen ? "LOCK 3 · DOOR OPEN" : "LOCK 3 · GEAR DOOR");
  // stone arch
  rr(ctx, x - 8, y, w + 16, h, 70); ctx.fillStyle = "#23343a"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  if (s.doorOpen) {
    const light = ctx.createLinearGradient(0, y, 0, y + h);
    light.addColorStop(0, "#ffe9b0"); light.addColorStop(1, "#ffb84d");
    rr(ctx, x + 18, y + 26, w - 36, h - 26, 56); ctx.fillStyle = light; ctx.fill();
    ctx.fillStyle = "#7a4a12"; ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("MIDNIGHT", cx, y + 120);
    ctx.fillText("STREET", cx, y + 158);
    drawGear(ctx, cx, y + 268, 62, t * 0.9, "#b97f26", "#ffe9b0");
    // door leaf swung wide
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 40); ctx.lineTo(x - 44, y + 96); ctx.lineTo(x - 44, y + h - 40); ctx.lineTo(x + 18, y + h);
    ctx.closePath(); ctx.fillStyle = "#31545e"; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
    return;
  }
  rr(ctx, x + 18, y + 26, w - 36, h - 26, 56);
  const iron = ctx.createLinearGradient(x, y, x + w, y + h);
  iron.addColorStop(0, "#31545e"); iron.addColorStop(1, "#162e35");
  ctx.fillStyle = iron; ctx.fill(); ctx.stroke();
  // rivets + the great wheel (golden gear fills the empty socket)
  ctx.fillStyle = BRASS;
  for (let i = 0; i < 7; i++) {
    for (const rx of [x + 38, x + w - 38]) {
      ctx.beginPath(); ctx.arc(rx, y + 80 + i * 62, 5, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (s.gearFitted) drawGear(ctx, cx, y + 196, 74, (s.dialMinutes - 707) * 0.12, "#e8b33c", "#162e35");
  else {
    ctx.beginPath(); ctx.arc(cx, y + 196, 58, 0, Math.PI * 2);
    ctx.setLineDash([10, 8]); ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffb84d"; ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("GEAR", cx, y + 186); ctx.fillText("MISSING", cx, y + 210);
  }
  drawGear(ctx, x + 58, y + 320, 34, 0.5, "#7d8a91", "#162e35");
  drawGear(ctx, x + w - 58, y + 320, 34, 1.0, "#7d8a91", "#162e35");
  // dial with the frozen hour
  ctx.beginPath(); ctx.arc(cx, y + 356, 44, 0, Math.PI * 2);
  ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 6; ctx.stroke();
  drawHands(ctx, cx, y + 356, 36, s.dialMinutes);
  ctx.fillStyle = BRASS_L; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("DIAL", cx, y + 418);
  // crank socket
  if (s.crankFitted) drawItemIcon(ctx, "crank", cx, y + 452, 1.05);
  else {
    rr(ctx, cx - 52, y + 436, 104, 34, 17);
    ctx.setLineDash([6, 5]); ctx.strokeStyle = "#ffb84d"; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ffb84d"; ctx.font = "bold 16px Georgia, serif";
    ctx.fillText("CRANK?", cx, y + 454);
  }
  drawPadlock(ctx, cx + 74, y + 262, 1.0, false);
}

/** Draw the room (wall, floor, every hotspot object) for the current state. */
export function drawRoom(ctx, s, t, hoverId) {
  drawWallsAndFloor(ctx, t, s.phase === "lost");
  drawWindow(ctx);
  drawChalkboard(ctx);
  drawCalendar(ctx);
  drawToolShelf(ctx, t);
  drawTowerClock(ctx, s, t);
  drawSafe(ctx, s);
  drawGearDoor(ctx, s, t);
  drawWorkbench(ctx, s);
  drawCarpet(ctx, s, t);
  if (hoverId && LAYOUT[hoverId] && s.phase === "playing" && !s.panel) {
    const b = LAYOUT[hoverId];
    rr(ctx, b.x - 5, b.y - 5, b.w + 10, b.h + 10, 14);
    ctx.strokeStyle = "rgba(255,217,138,.95)"; ctx.lineWidth = 4; ctx.stroke();
    labelPill(ctx, Math.min(1140, Math.max(140, b.x + b.w / 2)), Math.max(58, b.y - 40), b.label, "#12363e");
  }
}
