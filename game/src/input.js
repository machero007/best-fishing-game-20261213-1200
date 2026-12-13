// Mouse and keyboard: one button does the fishing (hold, release, strike,
// reel), number keys move spots, B opens the shop.

import { W, H, say } from "./state.js";
import { SPOTS } from "./species.js";
import { startCharge, releaseCast, strike } from "./fishing.js";
import { wakeAudio } from "./audio.js";

function pressDown(state) {
  wakeAudio();
  state.holding = true;
  if (state.phase === "aim") startCharge(state);
  else if (state.phase === "waiting" || state.phase === "bite") strike(state);
}

function pressUp(state) {
  state.holding = false;
  if (state.phase === "charging") releaseCast(state);
}

function clickButton(state, x, y) {
  for (const b of state.buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      wakeAudio();
      b.action();
      return true;
    }
  }
  return false;
}

export function attachInput(canvas, state) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  };
  canvas.addEventListener("pointermove", (e) => {
    const p = toGame(e);
    state.aimX = p.x; state.aimY = p.y;
  });
  canvas.addEventListener("pointerdown", (e) => {
    const p = toGame(e);
    if (clickButton(state, p.x, p.y)) return;
    pressDown(state);
  });
  window.addEventListener("pointerup", () => pressUp(state));
  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    wakeAudio();
    if (e.code === "Space") { e.preventDefault(); pressDown(state); }
    else if (e.code === "Enter" && state.phase === "card") { state.phase = "aim"; state.power = 0; }
    else if (e.code === "KeyB") {
      if (state.phase === "aim") state.phase = "shop";
      else if (state.phase === "shop") state.phase = "aim";
    } else if (["Digit1", "Digit2", "Digit3"].includes(e.code) && state.phase === "aim") {
      state.spot = Number(e.code.slice(-1)) - 1;
      say(state, SPOTS[state.spot].name + " — " + SPOTS[state.spot].hint + ".", 3);
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") pressUp(state);
  });
}
