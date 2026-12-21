// puzzle-state.js — the whole escape-room logic, with no drawing in it.
// Three locks chain in one order: carpet key -> locked drawer (crank),
// stopped-clock code -> safe keypad (golden gear), crank + gear -> gear door dial.

export const SAFE_CODE = "1147";          // the hour the tower clock stopped: 11:47
export const START_MINUTES = 11 * 60 + 47; // dial starts where the clock stopped
export const MIDNIGHT = 12 * 60;           // ...and the door opens at 12:00
export const TIME_LIMIT = 600;             // ten minutes on the room timer

export const ITEMS = {
  key:   { id: "key",   name: "SMALL KEY",   blurb: "A brass key, still warm from under the carpet." },
  crank: { id: "crank", name: "CRANK",       blurb: "The winding crank from the locked drawer." },
  gear:  { id: "gear",  name: "GOLDEN GEAR", blurb: "The missing tooth-wheel from the safe." },
};

const HINTS = [
  "The carpet's lifted corner is pointing at something. Look under it.",
  "A small key wants a small lock — try the workbench drawer.",
  "The safe remembers the hour she stopped. Read the tower clock, the calendar and the chalkboard.",
  "Fit the crank and the golden gear to the door, then wind the dial to midnight.",
];

export function createState() {
  return {
    phase: "title",            // title | playing | won | lost
    panel: null,               // null | keypad | dial | chalk
    inventory: [],             // item ids, in pickup order
    carpetLifted: false,
    keyTaken: false,
    drawerOpen: false,
    crankTaken: false,
    safeOpen: false,
    gearTaken: false,
    crankFitted: false,
    gearFitted: false,
    doorOpen: false,
    keypadEntry: "",
    dialMinutes: START_MINUTES,
    secondsLeft: TIME_LIMIT,
    hintsUsed: 0,
    wrongCodes: 0,
    message: "Locked in the clockmaker's workshop. Midnight is the only key.",
    toastAt: 0,
  };
}

export const has = (s, id) => s.inventory.includes(id);
export const locksOpen = (s) => (s.drawerOpen ? 1 : 0) + (s.safeOpen ? 1 : 0) + (s.doorOpen ? 1 : 0);

export function scoreOf(s) {
  const timeBonus = Math.max(0, Math.floor(s.secondsLeft)) * 10;
  const hintBonus = s.hintsUsed === 0 ? 500 : Math.max(0, 300 - s.hintsUsed * 100);
  return locksOpen(s) * 250 + (s.phase === "won" ? timeBonus + hintBonus : 0);
}

function say(s, text) { s.message = text; return s; }
function give(s, id, text) {
  if (!has(s, id)) s.inventory.push(id);
  return say(s, text);
}

/** One named action from a hotspot click or a key press. Returns a sound cue name. */
export function act(s, action) {
  if (s.phase === "title" && action !== "start") return "none";
  if ((s.phase === "won" || s.phase === "lost") && action !== "restart") return "none";
  switch (action) {
    case "start":
      s.phase = "playing";
      say(s, "Ten minutes to midnight. Three locks stand between you and the street.");
      return "chime";
    case "restart": {
      const fresh = createState();
      Object.assign(s, fresh, { phase: "playing" });
      say(s, "The workshop resets. The clock still says 11:47 — for now.");
      return "chime";
    }
    case "carpet":
      if (!s.carpetLifted) {
        s.carpetLifted = true;
        say(s, "Under the lifted carpet corner: a SMALL KEY, hidden in plain sight.");
        return "rustle";
      }
      if (!s.keyTaken) {
        s.keyTaken = true;
        give(s, "key", "Picked up the SMALL KEY. It fits a drawer-sized lock.");
        return "pickup";
      }
      say(s, "Only dust and a carpet arrow pointing at the workbench.");
      return "click";
    case "drawer":
      if (!s.drawerOpen) {
        if (!has(s, "key")) { say(s, "LOCK 1 — the workbench drawer is locked. A small keyhole glints."); return "rattle"; }
        s.drawerOpen = true;
        say(s, "The small key turns. Inside the drawer: a winding CRANK.");
        return "unlock";
      }
      if (!s.crankTaken) {
        s.crankTaken = true;
        give(s, "crank", "Picked up the CRANK. Something in here wants winding.");
        return "pickup";
      }
      say(s, "The drawer holds only screws, springs and one very smug mouse sketch.");
      return "click";
    case "safe":
      if (!s.safeOpen) { s.panel = "keypad"; say(s, "LOCK 2 — a four-digit keypad. The safe remembers the hour she stopped."); return "click"; }
      if (!s.gearTaken) {
        s.gearTaken = true;
        give(s, "gear", "Picked up the GOLDEN GEAR. One wheel short of a door.");
        return "pickup";
      }
      say(s, "The safe is empty but for a note: 'Wind her home.'");
      return "click";
    case "chalk":
      s.panel = s.panel === "chalk" ? null : "chalk";
      say(s, "Chalk, in a careful hand: the safe remembers the hour she stopped.");
      return "click";
    case "clock":
      say(s, `The tower clock stopped at ${clockText(s.dialMinutes)}. Its plate is engraved with the same hour.`);
      return "tick";
    case "calendar":
      say(s, "The calendar's 11th is circled three times. Eleven, eleven, eleven.");
      return "click";
    case "window":
      say(s, "Moonlight through the round window. The street is thirteen minutes away.");
      return "click";
    case "door": {
      if (s.doorOpen) { say(s, "The gear door stands open. You are already free."); return "chime"; }
      if (!s.crankFitted && has(s, "crank")) {
        s.crankFitted = true;
        say(s, "The CRANK slots into the door's winding socket with a heavy clunk.");
        return "unlock";
      }
      if (!s.gearFitted && has(s, "gear")) {
        s.gearFitted = true;
        say(s, "The GOLDEN GEAR meshes with the door wheels. The dial wakes up.");
        return "unlock";
      }
      if (s.crankFitted && s.gearFitted) { s.panel = "dial"; say(s, "LOCK 3 — wind the dial from 11:47 to 12:00. Every minute counts."); return "click"; }
      const missing = [!s.crankFitted && "a crank", !s.gearFitted && "a golden gear"].filter(Boolean).join(" and ");
      say(s, `LOCK 3 — the gear door is missing ${missing}. Its dial is frozen at 11:47.`);
      return "rattle";
    }
    case "hint": {
      if (s.hintsUsed >= 3) { say(s, "No hints left. The room believes in you now."); return "rattle"; }
      const step = !s.keyTaken ? 0 : !s.crankTaken ? 1 : !s.gearTaken ? 2 : 3;
      s.hintsUsed += 1;
      say(s, `Hint ${s.hintsUsed}/3: ${HINTS[step]}`);
      return "tick";
    }
    case "close-panel":
      s.panel = null;
      return "click";
    default:
      return "none";
  }
}

/** One keypad press: a digit, "clear" or "enter". Returns a sound cue name. */
export function pressKeypad(s, key) {
  if (s.panel !== "keypad" || s.safeOpen) return "none";
  if (key === "clear") { s.keypadEntry = ""; return "click"; }
  if (key === "enter") {
    if (s.keypadEntry === SAFE_CODE) {
      s.safeOpen = true; s.panel = null; s.keypadEntry = "";
      say(s, "11:47 — the hour she stopped. The safe swings open: a GOLDEN GEAR inside.");
      return "unlock";
    }
    s.wrongCodes += 1; s.keypadEntry = "";
    say(s, "Wrong code. The keypad buzzes: the hour she stopped, four digits.");
    return "buzz";
  }
  if (/^[0-9]$/.test(key) && s.keypadEntry.length < 4) { s.keypadEntry += key; return "beep"; }
  return "none";
}

/** Wind the door dial one minute toward midnight. Returns a sound cue name. */
export function turnDial(s) {
  if (!s.crankFitted || !s.gearFitted || s.doorOpen) return "rattle";
  if (s.dialMinutes < MIDNIGHT) s.dialMinutes += 1;
  if (s.dialMinutes >= MIDNIGHT) {
    s.doorOpen = true; s.panel = null; s.phase = "won";
    say(s, "Twelve chimes. The gear door rolls open — you escaped the clockmaker's last hour!");
    return "chime";
  }
  say(s, `The dial clicks to ${clockText(s.dialMinutes)}. ${MIDNIGHT - s.dialMinutes} minute(s) to midnight.`);
  return "tick";
}

/** Advance the room timer; running out of time loses the game. */
export function tickTimer(s, dtSeconds) {
  if (s.phase !== "playing") return "none";
  s.secondsLeft -= dtSeconds;
  if (s.secondsLeft <= 0) {
    s.secondsLeft = 0; s.phase = "lost"; s.panel = null;
    say(s, "The last candle dies at 11:47 forever. The workshop keeps you — try again.");
    return "buzz";
  }
  return "none";
}

export function clockText(minutes) {
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return `${h}:${String(m).padStart(2, "0")}`;
}
export function timerText(seconds) {
  const t = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

/** Deterministic poses for screenshots and headless playthrough checks. */
export function poseForShot(s, shot) {
  if (shot === "title") return s;
  s.phase = "playing";
  if (shot === "loss") { s.secondsLeft = 1; tickTimer(s, 2); return s; }
  // Mid-game: lock 1 solved, key + crank in the inventory, safe and door still shut.
  s.carpetLifted = true; s.keyTaken = true; s.drawerOpen = true; s.crankTaken = true;
  s.inventory = ["key", "crank"];
  s.secondsLeft = 462; // 07:42 left
  s.message = "Lock 1 open. The safe keypad waits — the clock stopped at 11:47.";
  if (shot === "keypad") { s.panel = "keypad"; s.keypadEntry = "11"; }
  if (shot === "dial" || shot === "win") {
    s.safeOpen = true; s.gearTaken = true; s.inventory = ["key", "crank", "gear"];
    s.crankFitted = true; s.gearFitted = true;
    if (shot === "dial") { s.panel = "dial"; s.dialMinutes = START_MINUTES + 6; }
  }
  if (shot === "win") {
    s.dialMinutes = MIDNIGHT; s.doorOpen = true; s.phase = "won"; s.secondsLeft = 318;
    s.message = "Twelve chimes. The gear door rolls open — you escaped!";
  }
  return s;
}
