// Ambermere Dawn — boot, the frame loop, and the cruising shadows.

import { createState } from "./state.js";
import { updateFishing } from "./fishing.js";
import { paintWorld } from "./scene.js";
import { paintHud } from "./hud.js";
import { attachInput } from "./input.js";
import { applyShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 20261213;
const state = createState(seed);

// fish shadows cruising the shallows, seeded so screenshots compose
for (let i = 0; i < 7; i++) {
  state.shadows.push({
    x: 470 + state.rng() * 700,
    y: 520 + state.rng() * 150,
    len: 52 + state.rng() * 66,
    dir: state.rng() < 0.5 ? 1 : -1,
    speed: 14 + state.rng() * 22,
    phase: state.rng() * 6.28,
  });
}

const shot = params.get("shot");
if (shot) applyShot(state, shot);

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
attachInput(canvas, state);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shot) updateFishing(state, dt);
  paintWorld(ctx, state);
  paintHud(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
