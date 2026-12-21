// main.js — input, the render loop and screenshot poses for The Clockmaker's Last Hour.
// Mouse: click hotspots, keypad buttons and the dial. Keyboard: C/D/S/G/B jump to
// hotspots, digits + Enter work the keypad, arrows wind the dial, H hint, R restart.
import { createState, act, pressKeypad, turnDial, tickTimer, poseForShot } from "./puzzle-state.js";
import { drawRoom, LAYOUT } from "./room-art.js";
import {
  drawHud, drawMessage, drawInventory, drawKeypadPanel, drawDialPanel, drawChalkPanel,
  drawTitle, drawEnd, KEYPAD_BUTTONS, DIAL_BUTTON, PANEL_CLOSE, HINT_BUTTON,
  START_BUTTON, AGAIN_BUTTON,
} from "./panels.js";
import { playCue } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const state = createState();
let hoverId = null;
let lastFrame = performance.now();

// Deterministic poses: ?shot=title|mid|keypad|dial|win|loss freezes the timer so
// screenshots are stable; normal play (no query) runs the real countdown.
const shot = params.get("shot");
if (shot) {
  poseForShot(state, shot);
  // Screenshot pose: the canvas fills the frame exactly, no page chrome around it.
  document.body.style.padding = "0";
  document.body.style.display = "block";
  document.body.style.minHeight = "720px";
  const stage = document.getElementById("stage");
  stage.style.width = "1280px"; stage.style.height = "720px";
  canvas.style.width = "1280px"; canvas.style.height = "720px";
  document.getElementById("fallback").style.display = "none";
  canvas.style.border = "none";
  canvas.style.borderRadius = "0";
  canvas.style.boxShadow = "none";
}

function cue(name) { if (!shot) playCue(name); }

function render(nowMs) {
  const t = nowMs / 1000;
  drawRoom(ctx, state, shot ? 2.5 : t, hoverId);
  drawHud(ctx, state);
  drawMessage(ctx, state);
  drawInventory(ctx, state);
  if (state.phase === "title") drawTitle(ctx, state);
  else if (state.phase === "won" || state.phase === "lost") drawEnd(ctx, state);
  else if (state.panel === "keypad") drawKeypadPanel(ctx, state);
  else if (state.panel === "dial") drawDialPanel(ctx, state, shot ? 2.5 : t);
  else if (state.panel === "chalk") drawChalkPanel(ctx);
}

function frame(nowMs) {
  const dt = Math.min(0.1, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (!shot) cue(tickTimer(state, dt));
  render(nowMs);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const inBox = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
function canvasPoint(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * (1280 / r.width), y: (ev.clientY - r.top) * (720 / r.height) };
}
function hotspotAt(p) {
  // Smaller, more specific targets win over the big furniture behind them.
  for (const id of ["carpet", "safe", "drawer", "door", "chalk", "calendar", "clock", "window"]) {
    if (inBox(p, LAYOUT[id])) return id;
  }
  return null;
}

canvas.addEventListener("pointermove", (ev) => { hoverId = hotspotAt(canvasPoint(ev)); });
canvas.addEventListener("pointerleave", () => { hoverId = null; });
canvas.addEventListener("click", (ev) => {
  canvas.focus();
  const p = canvasPoint(ev);
  if (state.phase === "title") { if (inBox(p, START_BUTTON)) cue(act(state, "start")); return; }
  if (state.phase === "won" || state.phase === "lost") {
    if (inBox(p, AGAIN_BUTTON)) cue(act(state, "restart"));
    return;
  }
  if (inBox(p, HINT_BUTTON)) { cue(act(state, "hint")); return; }
  if (state.panel) {
    if (inBox(p, PANEL_CLOSE)) { cue(act(state, "close-panel")); return; }
    if (state.panel === "keypad") {
      const b = KEYPAD_BUTTONS.find((btn) => inBox(p, btn));
      if (b) cue(pressKeypad(state, b.key));
      return;
    }
    if (state.panel === "dial" && inBox(p, DIAL_BUTTON)) { cue(turnDial(state)); return; }
    if (state.panel === "chalk") { cue(act(state, "close-panel")); return; }
    return;
  }
  const id = hotspotAt(p);
  if (id) cue(act(state, id));
});

const KEY_ACTIONS = { c: "carpet", d: "drawer", s: "safe", g: "door", b: "chalk", h: "hint" };
window.addEventListener("keydown", (ev) => {
  const k = ev.key.toLowerCase();
  if (state.phase === "title" && (k === "enter" || k === " ")) { cue(act(state, "start")); return; }
  if ((state.phase === "won" || state.phase === "lost") && (k === "r" || k === "enter")) {
    cue(act(state, "restart")); return;
  }
  if (state.phase !== "playing") return;
  if (k === "escape" && state.panel) { cue(act(state, "close-panel")); return; }
  if (state.panel === "keypad") {
    if (/^[0-9]$/.test(k)) cue(pressKeypad(state, k));
    else if (k === "enter") cue(pressKeypad(state, "enter"));
    else if (k === "backspace") cue(pressKeypad(state, "clear"));
    return;
  }
  if (state.panel === "dial") {
    if (k === "arrowright" || k === "arrowup" || k === " ") { ev.preventDefault(); cue(turnDial(state)); }
    return;
  }
  if (k === "r") { cue(act(state, "restart")); return; }
  if (KEY_ACTIONS[k]) cue(act(state, KEY_ACTIONS[k]));
});

// Headless verification hook: scripted full playthroughs (?test=win / ?test=loss)
// drive the real puzzle logic and publish the outcome on <body data-*> + title.
function runScriptedTest(kind) {
  const s = createState();
  const log = [];
  const step = (name, fn) => { fn(); log.push(`${name}:${s.phase}/${s.inventory.join("+") || "-"}`); };
  step("start", () => act(s, "start"));
  if (kind === "loss") {
    step("wait", () => tickTimer(s, 601));
  } else {
    step("lift-carpet", () => act(s, "carpet"));
    step("take-key", () => act(s, "carpet"));
    step("unlock-drawer", () => act(s, "drawer"));
    step("take-crank", () => act(s, "drawer"));
    step("open-keypad", () => act(s, "safe"));
    step("wrong-code", () => { for (const d of "0000") pressKeypad(s, d); pressKeypad(s, "enter"); });
    step("right-code", () => { for (const d of "1147") pressKeypad(s, d); pressKeypad(s, "enter"); });
    step("take-gear", () => act(s, "safe"));
    step("fit-crank", () => act(s, "door"));
    step("fit-gear", () => act(s, "door"));
    step("open-dial", () => act(s, "door"));
    step("wind-to-midnight", () => { for (let i = 0; i < 13; i++) turnDial(s); });
  }
  Object.assign(state, s);
  document.body.dataset.test = kind;
  document.body.dataset.phase = s.phase;
  document.body.dataset.inventory = s.inventory.join(",");
  document.body.dataset.log = log.join(" ");
  document.title = `TEST ${kind} phase=${s.phase} inventory=${s.inventory.join(",")}`;
}
const test = params.get("test");
if (test === "win" || test === "loss") runScriptedTest(test);

// Small debug surface for playtesting in devtools.
window.__clockmaker = { state, act: (a) => act(state, a), pressKeypad: (k) => pressKeypad(state, k), turnDial: () => turnDial(state) };
