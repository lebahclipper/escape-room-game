// panels.js — HUD, the always-visible inventory bar, message strip and zoom panels
// (keypad, gear-door dial, chalkboard) plus title / win / loss screens.
import { rr, labelPill, drawGear, drawItemIcon, drawPadlock } from "./room-art.js";
import { ITEMS, clockText, timerText, scoreOf, locksOpen } from "./puzzle-state.js";

const BRASS = "#c9973f", BRASS_L = "#f0c66d", CREAM = "#f6e3b8", INK = "#1a1206";

export const KEYPAD_BUTTONS = [];
export const DIAL_BUTTON = { x: 520, y: 548, w: 240, h: 58 };
export const PANEL_CLOSE = { x: 852, y: 96, w: 44, h: 44 };
export const HINT_BUTTON = { x: 1096, y: 8, w: 168, h: 38 };
export const START_BUTTON = { x: 490, y: 520, w: 300, h: 64 };
export const AGAIN_BUTTON = { x: 140, y: 540, w: 300, h: 60 };

function button(ctx, b, text, fill = "#6e451c", font = "bold 24px Georgia, serif") {
  rr(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffe9b0"; ctx.font = font;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

/** Top bar: game name, countdown, locks, score, hint button. */
export function drawHud(ctx, s) {
  ctx.fillStyle = "#0a2026"; ctx.fillRect(0, 0, 1280, 52);
  ctx.fillStyle = BRASS; ctx.fillRect(0, 52, 1280, 3);
  ctx.textBaseline = "middle"; ctx.textAlign = "left";
  ctx.fillStyle = BRASS_L; ctx.font = "bold 22px Georgia, serif";
  ctx.fillText("THE CLOCKMAKER'S LAST HOUR", 18, 27);
  const urgent = s.phase === "playing" && s.secondsLeft <= 60;
  ctx.font = "bold 30px monospace";
  ctx.fillStyle = urgent ? "#ff7a5c" : "#ffe9b0";
  ctx.fillText("⏱ " + timerText(s.secondsLeft), 520, 28);
  ctx.font = "bold 20px Georgia, serif"; ctx.fillStyle = CREAM;
  ctx.fillText(`LOCKS ${locksOpen(s)}/3`, 668, 27);
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(806 + i * 34, 26, 12, 0, Math.PI * 2);
    ctx.fillStyle = i < locksOpen(s) ? "#8fe388" : "#3d2c12"; ctx.fill();
    ctx.strokeStyle = BRASS; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = INK; ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(String(i + 1), 806 + i * 34, 27); ctx.textAlign = "left";
  }
  ctx.font = "bold 20px Georgia, serif"; ctx.fillStyle = CREAM;
  ctx.fillText(`SCORE ${scoreOf(s)}`, 912, 27);
  button(ctx, HINT_BUTTON, `HINT (${Math.max(0, 3 - s.hintsUsed)} left)`, "#274b54", "bold 19px Georgia, serif");
}

/** Message strip: what just happened, or what the room is telling you. */
export function drawMessage(ctx, s) {
  ctx.fillStyle = "rgba(10,32,38,.94)"; ctx.fillRect(0, 604, 1280, 44);
  ctx.fillStyle = BRASS; ctx.fillRect(0, 604, 1280, 2);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "italic 21px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(s.message, 640, 627);
}

/** Inventory bar — always on screen, slots show icon + name of everything found. */
export function drawInventory(ctx, s) {
  ctx.fillStyle = "#0a2026"; ctx.fillRect(0, 648, 1280, 72);
  ctx.fillStyle = BRASS; ctx.fillRect(0, 648, 1280, 3);
  ctx.fillStyle = BRASS_L; ctx.font = "bold 19px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("INVENTORY", 18, 684);
  const ids = ["key", "crank", "gear"];
  ids.forEach((id, i) => {
    const x = 170 + i * 252, held = s.inventory.includes(id);
    rr(ctx, x, 656, 236, 56, 10);
    ctx.fillStyle = held ? "#2a1c08" : "rgba(255,255,255,.045)"; ctx.fill();
    ctx.strokeStyle = held ? BRASS_L : "rgba(201,151,63,.4)";
    ctx.lineWidth = held ? 3 : 2; ctx.stroke();
    if (held) {
      drawItemIcon(ctx, id, x + 44, 684, 0.85);
      ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 19px Georgia, serif";
      ctx.fillText(ITEMS[id].name, x + 84, 684);
    } else {
      ctx.fillStyle = "rgba(246,227,184,.35)"; ctx.font = "italic 18px Georgia, serif";
      ctx.fillText("— not found yet —", x + 34, 684);
    }
  });
  ctx.fillStyle = "rgba(246,227,184,.75)"; ctx.font = "16px Georgia, serif";
  ctx.fillText("Keys C·D·S·G·B · H hint", 944, 684);
}

function panelShell(ctx, title) {
  ctx.fillStyle = "rgba(4,14,17,.68)"; ctx.fillRect(0, 52, 1280, 552);
  rr(ctx, 384, 84, 512, 512, 20);
  const g = ctx.createLinearGradient(0, 84, 0, 596);
  g.addColorStop(0, "#1d454e"); g.addColorStop(1, "#0e2b31");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 30px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(title, 640, 124);
  button(ctx, PANEL_CLOSE, "✕", "#6e2a1c", "bold 24px Georgia, serif");
}

/** Zoomed safe keypad: big readable digits, display of the entry so far. */
export function drawKeypadPanel(ctx, s) {
  panelShell(ctx, "LOCK 2 · SAFE KEYPAD");
  ctx.fillStyle = CREAM; ctx.font = "italic 19px Georgia, serif";
  ctx.fillText("Four digits: the hour she stopped.", 640, 158);
  rr(ctx, 500, 178, 280, 62, 10); ctx.fillStyle = "#08161a"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffb84d"; ctx.font = "bold 44px monospace";
  const shown = (s.keypadEntry + "••••").slice(0, 4).split("").join(" ");
  ctx.fillText(shown, 640, 211);
  KEYPAD_BUTTONS.length = 0;
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "enter"];
  keys.forEach((k, i) => {
    const b = { x: 500 + (i % 3) * 98, y: 262 + Math.floor(i / 3) * 78, w: 84, h: 64, key: k };
    KEYPAD_BUTTONS.push(b);
    const label = k === "clear" ? "CLR" : k === "enter" ? "OPEN" : k;
    button(ctx, b, label, k === "enter" ? "#3f6e2a" : k === "clear" ? "#6e2a1c" : "#274b54",
      k.length > 1 ? "bold 22px Georgia, serif" : "bold 34px Georgia, serif");
  });
  ctx.fillStyle = "rgba(246,227,184,.8)"; ctx.font = "17px Georgia, serif";
  ctx.fillText("Type digits on your keyboard, Enter to open, Esc to step back.", 640, 580);
}

/** Zoomed gear-door dial: wind minute by minute from 11:47 to 12:00. */
export function drawDialPanel(ctx, s, t) {
  panelShell(ctx, "LOCK 3 · GEAR DOOR DIAL");
  drawGear(ctx, 640, 300, 118, (s.dialMinutes - 707) * 0.12 + Math.sin(t * 2) * 0.01, "#e8b33c", "#0e2b31");
  ctx.beginPath(); ctx.arc(640, 300, 74, 0, Math.PI * 2);
  ctx.fillStyle = CREAM; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 6; ctx.stroke();
  const minA = (s.dialMinutes % 60) / 60 * Math.PI * 2 - Math.PI / 2;
  const hourA = ((s.dialMinutes / 60) % 12) / 12 * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = "round"; ctx.strokeStyle = INK;
  ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(640, 300);
  ctx.lineTo(640 + Math.cos(hourA) * 40, 300 + Math.sin(hourA) * 40); ctx.stroke();
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(640, 300);
  ctx.lineTo(640 + Math.cos(minA) * 62, 300 + Math.sin(minA) * 62); ctx.stroke();
  ctx.fillStyle = INK; ctx.font = "bold 24px Georgia, serif";
  ctx.fillText("XII", 640, 248);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 40px monospace";
  ctx.fillText(clockText(s.dialMinutes), 640, 462);
  ctx.fillStyle = CREAM; ctx.font = "italic 19px Georgia, serif";
  ctx.fillText(`${720 - s.dialMinutes} minute(s) of winding to midnight — do not overshoot the chime.`, 640, 498);
  button(ctx, DIAL_BUTTON, "⟳  WIND +1 MINUTE", "#6e451c", "bold 24px Georgia, serif");
}

/** Zoomed chalkboard so the clue reads at a glance. */
export function drawChalkPanel(ctx) {
  panelShell(ctx, "THE CHALKBOARD");
  rr(ctx, 444, 176, 392, 300, 10); ctx.fillStyle = "#20362f"; ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#f2f0df"; ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("THE SAFE REMEMBERS", 640, 238);
  ctx.fillText("THE HOUR SHE STOPPED", 640, 282);
  ctx.fillStyle = "#ffe9b0"; ctx.font = "bold 64px Georgia, serif";
  ctx.fillText("XI : XLVII", 640, 360);
  ctx.fillStyle = "#cfd8c8"; ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("eleven, and forty-seven ticks", 640, 418);
  ctx.fillText("wind her home to midnight", 640, 450);
  ctx.fillStyle = "rgba(246,227,184,.85)"; ctx.font = "18px Georgia, serif";
  ctx.fillText("Roman numerals, four digits for the keypad.", 640, 540);
}

export function drawTitle(ctx, s) {
  ctx.fillStyle = "rgba(4,14,17,.55)"; ctx.fillRect(0, 52, 1280, 552);
  rr(ctx, 290, 118, 700, 470, 24);
  ctx.fillStyle = "rgba(13,43,49,.93)"; ctx.fill();
  ctx.strokeStyle = BRASS_L; ctx.lineWidth = 4; ctx.stroke();
  drawGear(ctx, 640, 196, 44, 0.3, "#e8b33c", "#0d2b31");
  ctx.fillStyle = "#ffe9b0"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 52px Georgia, serif";
  ctx.fillText("THE CLOCKMAKER'S", 640, 282);
  ctx.fillText("LAST HOUR", 640, 340);
  ctx.fillStyle = CREAM; ctx.font = "italic 22px Georgia, serif";
  ctx.fillText("One room. Three locks. A clock stopped at 11:47.", 640, 392);
  ctx.fillText("Find the clue in plain sight, open the keypad safe,", 640, 426);
  ctx.fillText("and wind the gear door to midnight — in 10 minutes.", 640, 458);
  button(ctx, START_BUTTON, "▶  START ESCAPING", "#3f6e2a", "bold 28px Georgia, serif");
}

export function drawEnd(ctx, s) {
  const won = s.phase === "won";
  ctx.fillStyle = won ? "rgba(30,24,4,.45)" : "rgba(2,6,8,.62)";
  ctx.fillRect(0, 52, 1280, 552);
  rr(ctx, 40, 150, 500, 450, 24);
  ctx.fillStyle = "rgba(13,43,49,.94)"; ctx.fill();
  ctx.strokeStyle = won ? "#8fe388" : "#b03a2e"; ctx.lineWidth = 4; ctx.stroke();
  if (won) drawGear(ctx, 290, 226, 40, 0.6, "#e8b33c", "#0d2b31");
  else drawPadlock(ctx, 290, 226, 1.5, false);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = won ? "#c9ffb8" : "#ffb0a0"; ctx.font = "bold 54px Georgia, serif";
  ctx.fillText(won ? "YOU ESCAPED!" : "TIME'S UP", 290, 312);
  ctx.fillStyle = CREAM; ctx.font = "22px Georgia, serif";
  if (won) {
    ctx.fillText("Twelve chimes, an open gear door,", 290, 356);
    ctx.fillText("midnight street air.", 290, 386);
    ctx.font = "bold 30px Georgia, serif"; ctx.fillStyle = "#ffe9b0";
    ctx.fillText(`Time left ${timerText(s.secondsLeft)}  ·  Hints ${s.hintsUsed}`, 290, 430);
    ctx.fillText(`FINAL SCORE ${scoreOf(s)}`, 290, 472);
    labelPill(ctx, 290, 502, s.hintsUsed === 0 ? "NO-HINT BONUS EARNED" : "THE CLOCKMAKER SALUTES YOU", "#2a1c08");
  } else {
    ctx.fillText("The candles die and the clock", 290, 356);
    ctx.fillText("keeps 11:47 forever.", 290, 386);
    ctx.fillText(`Locks opened: ${locksOpen(s)} of 3.`, 290, 430);
    ctx.font = "bold 28px Georgia, serif"; ctx.fillStyle = "#ffe9b0";
    ctx.fillText(`SCORE ${scoreOf(s)}`, 290, 472);
  }
  button(ctx, AGAIN_BUTTON, "↻  PLAY AGAIN", "#3f6e2a", "bold 26px Georgia, serif");
}
