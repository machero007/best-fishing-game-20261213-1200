// The fishing itself: charge and cast, read the nibbles, strike on the
// bite, then a reel fight where holding through a surge snaps the line.

import { WATER_Y, RODS, BAITS, hourOf, say } from "./state.js";
import { SPOTS, pickSpecies, rollCatch } from "./species.js";
import { castTarget, rodTip } from "./scene.js";
import { sound } from "./audio.js";

export function spawnRipple(state, x, y, big = false) {
  state.ripples.push({ x, y, r: big ? 16 : 8, a: 1, speed: big ? 74 : 44 });
}

export function spawnSplash(state, x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    state.splashes.push({
      x: x + (state.rng() - 0.5) * 46,
      y,
      vx: (state.rng() - 0.5) * 190 * power,
      vy: -(90 + state.rng() * 230) * power,
      r: 2 + state.rng() * 3.6,
      life: 0.7 + state.rng() * 0.6,
    });
  }
}

function advanceClock(state, minutes) {
  state.minutes += minutes;
  if (state.minutes >= 19 * 60 + 30 && state.phase !== "fight") {
    state.phase = "summary";
    say(state, "The light is gone. Time to count the day.", 6);
  }
}

export function startCharge(state) {
  if (state.phase !== "aim") return;
  state.phase = "charging";
  state.power = 0;
  state.powerDir = 1;
}

export function releaseCast(state) {
  if (state.phase !== "charging") return;
  const target = castTarget(state);
  const tip = rodTip({ ...state, phase: "aim" });
  state.castFrac = target.frac;
  state.bobber = {
    x: tip.x, y: tip.y, landed: false,
    tx: target.x, ty: target.y, t: 0,
    sx: tip.x, sy: tip.y,
  };
  state.phase = "flying";
  sound.cast();
  advanceClock(state, 14 + state.rng() * 10);
}

function landBobber(state) {
  const b = state.bobber;
  b.landed = true;
  b.x = b.tx; b.y = b.ty;
  spawnRipple(state, b.x, b.y + 6, true);
  spawnSplash(state, b.x, b.y, 10, 0.6);
  sound.plop();
  const bait = BAITS[state.baitTier];
  const base = 3.2 + state.rng() * 4.6;
  state.waitLeft = base / bait.bite;
  state.nibbles = 0;
  state.nibbleAt = state.waitLeft * (0.35 + state.rng() * 0.3);
  state.phase = "waiting";
  say(state, "Now we wait. Watch the bobber, not the clock.", 2.6);
}

export function strike(state) {
  if (state.phase === "bite") {
    hookFish(state);
  } else if (state.phase === "waiting") {
    state.escaped++;
    state.bobber = null;
    state.phase = "aim";
    state.power = 0;
    say(state, "Too soon — you struck at a nibble and scared it off.", 3.4);
    sound.deny();
  }
}

function hookFish(state) {
  const spot = SPOTS[state.spot];
  const sp = pickSpecies(state.rng, spot.id, hourOf(state), state.castFrac ?? 0.4, BAITS[state.baitTier].rare);
  const caught = rollCatch(state.rng, sp);
  const sizeFrac = (caught.kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  state.hooked = {
    sp: sp.id, catch: caught, seed: 1 + Math.floor(state.rng() * 900),
    dist: 62 + (state.castFrac ?? 0.4) * 38,     // metres of line to win back
    tension: 34, stamina: 1,
    strength: sp.fight * (0.75 + sizeFrac * 0.7),
    surge: 0, surgeIn: 1.6 + state.rng() * 1.8, warned: false,
    x: state.bobber.x, y: state.bobber.y + 16,
    len: 74 + Math.cbrt(caught.kg) * 62,
    angle: 0, flip: -1, leapT: 0,
  };
  state.phase = "fight";
  spawnSplash(state, state.hooked.x, state.bobber.y, 26, 1.1);
  spawnRipple(state, state.hooked.x, state.bobber.y + 8, true);
  sound.hook();
  say(state, "Fish on! Hold to reel — ease off when it surges.", 3.4);
}

function landFish(state) {
  const h = state.hooked;
  state.lastCatch = h.catch;
  state.basket.push(h.catch);
  state.log.unshift({ ...h.catch, day: state.day, spot: SPOTS[state.spot].name });
  state.caughtTotal++;
  state.bestKg = Math.max(state.bestKg, h.catch.kg);
  state.hooked = null;
  state.bobber = null;
  state.phase = "card";
  spawnSplash(state, 392, 512, 22, 0.9);
  sound.catch();
  advanceClock(state, 10);
}

function loseFish(state, snapped) {
  if (snapped) { state.snapped++; sound.snap(); }
  else state.escaped++;
  if (state.hooked) spawnSplash(state, state.hooked.x, WATER_Y + 34, 18, 0.9);
  state.hooked = null;
  state.bobber = null;
  state.phase = "aim";
  state.power = 0;
  say(state, snapped
    ? "The line sang, then snapped. Ease off during a surge."
    : "It shook the hook and was gone.", 3.6);
  advanceClock(state, 8);
}

function updateFight(state, dt) {
  const h = state.hooked;
  const grace = RODS[state.rodTier].grace;
  h.surgeIn -= dt;
  if (h.surgeIn <= 0.55 && h.surge <= 0 && !h.warned) {
    h.warned = true;                                   // the fish telegraphs
  }
  if (h.surgeIn <= 0 && h.surge <= 0) {
    h.surge = 0.85 + state.rng() * 0.7;
    h.surgeIn = (2.1 + state.rng() * 2.2) / Math.max(0.35, h.stamina);
    h.warned = false;
    h.leapT = state.rng() < 0.55 ? 0.62 : 0;           // some surges break the surface
    spawnSplash(state, h.x, WATER_Y + 36, 20, 1);
    sound.surge();
  }
  const surging = h.surge > 0;
  if (surging) h.surge -= dt;

  const pull = h.strength * h.stamina * (surging ? 2.15 : 0.85);
  if (state.holding) {
    h.tension += (13 + pull * 17) * dt / grace;
    h.dist -= (surging ? 1.6 : 9.5) * dt * (1.25 - h.stamina * 0.45);
    h.stamina -= dt * (surging ? 0.012 : 0.07) * (1.3 - h.strength * 0.22);
  } else {
    h.tension -= 30 * dt;
    h.dist += pull * 2.6 * dt;                          // give line, lose ground
    h.stamina += dt * 0.008;
  }
  h.tension = Math.max(4, h.tension);
  h.stamina = Math.max(0.12, Math.min(1, h.stamina));
  h.dist = Math.min(118, h.dist);

  // where the fish is: nearer the dock as dist falls, leaping on a surge
  const nearX = 430, farX = 1150;
  h.x = nearX + (h.dist / 100) * (farX - nearX) * 0.92;
  if (h.leapT > 0) {
    h.leapT -= dt;
    const lt = 1 - Math.max(0, h.leapT) / 0.62;
    h.y = WATER_Y + 40 - Math.sin(lt * Math.PI) * 128;
    h.angle = -0.85 + lt * 1.7;
    h.flip = -1;
    if (Math.abs(lt - 0.5) < dt) spawnSplash(state, h.x, WATER_Y + 38, 8, 0.7);
  } else {
    h.y = WATER_Y + 44 + Math.sin(state.t * 2.1) * 9 + h.stamina * 22;
    h.angle = Math.sin(state.t * 3.2) * 0.16 * (surging ? 2.2 : 1);
    h.flip = -1;
  }
  if (state.rng() < dt * 2.2) spawnRipple(state, h.x, WATER_Y + 40);

  if (h.tension >= 100) return loseFish(state, true);
  if (h.dist <= 2) return landFish(state);
  if (h.dist >= 117) return loseFish(state, false);
}

export function updateFishing(state, dt) {
  state.t += dt;
  for (const r of state.ripples) { r.r += r.speed * dt; r.a -= dt * 0.55; }
  state.ripples = state.ripples.filter((r) => r.a > 0);
  for (const p of state.splashes) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt * 1.4;
  }
  state.splashes = state.splashes.filter((p) => p.life > 0 && p.y < WATER_Y + 90);
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    if (s.x > 1240) { s.x = 1240; s.dir = -1; }
    if (s.x < 410) { s.x = 410; s.dir = 1; }
    s.y += Math.sin(state.t * 0.9 + s.phase) * 6 * dt;
  }
  state.nibbleDip = false;

  switch (state.phase) {
    case "charging":
      state.power += state.powerDir * dt * 88;
      if (state.power >= 100) { state.power = 100; state.powerDir = -1; }
      if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
      break;
    case "flying": {
      const b = state.bobber;
      b.t += dt / 0.95;
      const t = Math.min(1, b.t);
      b.x = b.sx + (b.tx - b.sx) * t;
      b.y = b.sy + (b.ty - b.sy) * t - Math.sin(t * Math.PI) * 210;
      if (t >= 1) landBobber(state);
      break;
    }
    case "waiting": {
      state.waitLeft -= dt;
      if (state.waitLeft <= state.nibbleAt && state.nibbles < 2) {
        state.nibbles++;
        state.nibbleDip = true;
        state.nibbleUntil = state.t + 0.4;
        spawnRipple(state, state.bobber.x, state.bobber.y + 8);
        sound.nibble();
        state.nibbleAt = state.waitLeft * 0.45;
      }
      if (state.nibbleUntil && state.t < state.nibbleUntil) state.nibbleDip = true;
      if (state.waitLeft <= 0) {
        state.phase = "bite";
        state.biteLeft = 0.95 * RODS[state.rodTier].grace;
        spawnRipple(state, state.bobber.x, state.bobber.y + 8, true);
        spawnSplash(state, state.bobber.x, state.bobber.y, 8, 0.5);
        sound.bite();
      }
      break;
    }
    case "bite":
      state.biteLeft -= dt;
      if (state.biteLeft <= 0) {
        state.escaped++;
        state.bobber = null;
        state.phase = "aim";
        state.power = 0;
        say(state, "It took the bait and left. Strike on the plunge.", 3.4);
        advanceClock(state, 6);
      }
      break;
    case "fight":
      updateFight(state, dt);
      break;
  }
  // gentle camera push-in while a fish is on
  const wantZoom = state.phase === "fight" ? 1.14 : 1;
  state.zoom += (wantZoom - state.zoom) * Math.min(1, dt * 2.2);
  if (state.hooked) {
    state.zoomX += ((state.hooked.x + 300) / 2 - state.zoomX) * Math.min(1, dt * 2);
    state.zoomY = 470;
  }
}

export function sellBasket(state) {
  const value = state.basket.reduce((a, c) => a + c.coins, 0);
  if (value <= 0) { sound.deny(); return 0; }
  state.coins += value;
  state.soldTotal += value;
  state.basket = [];
  sound.coin();
  return value;
}

export function buyGear(state, kind) {
  const table = kind === "rod" ? RODS : BAITS;
  const tier = kind === "rod" ? state.rodTier : state.baitTier;
  if (tier >= table.length - 1) { sound.deny(); return false; }
  const next = table[tier + 1];
  if (state.coins < next.price) { sound.deny(); say(state, "Not enough coins for the " + next.name + " yet.", 2.6); return false; }
  state.coins -= next.price;
  if (kind === "rod") state.rodTier++; else state.baitTier++;
  sound.coin();
  say(state, "The " + next.name + " is yours. " + next.note + ".", 3.4);
  return true;
}

export function nextDay(state) {
  state.day++;
  state.minutes = 5 * 60 + 40;
  state.phase = "aim";
  state.power = 0;
  say(state, "Day " + state.day + " on Ambermere. The mist is back.", 4);
}
