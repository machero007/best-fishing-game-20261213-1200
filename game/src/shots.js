// Seeded screenshot staging: ?shot=cover|reel|catch|shop freezes a composed
// moment of a real day — same state, same painters, no special art.

import { WATER_Y } from "./state.js";

const DAY_LOG = [
  { species: "trout",   kg: 1.84, cm: 47, coins: 81,  trophy: false, day: 1, spot: "Dawn Dock" },
  { species: "perch",   kg: 0.92, cm: 31, coins: 20,  trophy: false, day: 1, spot: "Dawn Dock" },
  { species: "bream",   kg: 1.47, cm: 39, coins: 44,  trophy: false, day: 1, spot: "Dawn Dock" },
  { species: "perch",   kg: 1.31, cm: 36, coins: 29,  trophy: true,  day: 1, spot: "Dawn Dock" },
  { species: "minnow",  kg: 0.18, cm: 17, coins: 3,   trophy: false, day: 1, spot: "Dawn Dock" },
  { species: "carp",    kg: 2.63, cm: 52, coins: 95,  trophy: false, day: 1, spot: "Dawn Dock" },
];

function seedDay(state) {
  state.day = 1;
  state.minutes = 6 * 60 + 24;
  state.coins = 184;
  state.rodTier = 1;
  state.baitTier = 1;
  state.log = DAY_LOG.map((c) => ({ ...c }));
  state.basket = DAY_LOG.slice(0, 4).map(({ day, spot, ...c }) => c);
  state.caughtTotal = 7;
  state.bestKg = 2.63;
  state.soldTotal = 132;
  state.escaped = 2;
  state.snapped = 1;
  state.t = 12.4;
  state.messageUntil = 0;
  state.ripples = [
    { x: 812, y: WATER_Y + 44, r: 66, a: 0.85, speed: 0 },
    { x: 812, y: WATER_Y + 44, r: 118, a: 0.5, speed: 0 },
    { x: 560, y: 560, r: 40, a: 0.4, speed: 0 },
  ];
}

function stageFight(state, opts) {
  seedDay(state);
  state.phase = "fight";
  state.holding = true;
  state.hooked = {
    sp: opts.sp, catch: opts.catch, seed: 42,
    dist: opts.dist, tension: opts.tension, stamina: opts.stamina,
    strength: 1.2, surge: opts.surge, surgeIn: 9, warned: false,
    x: opts.x, y: opts.y, len: opts.len, angle: opts.angle, flip: -1, leapT: 0,
  };
  state.bobber = { x: opts.x, y: WATER_Y + 40, landed: true };
  for (let i = 0; i < 26; i++) {
    state.splashes.push({
      x: opts.x + Math.sin(i * 2.7) * 86,
      y: WATER_Y + 40 - Math.abs(Math.cos(i * 1.9)) * 46,
      vx: 0, vy: 0, r: 1.8 + (i % 3), life: 0.95,
    });
  }
}

export function applyShot(state, name) {
  state.shot = name;
  if (name === "cover") {
    // hero moment: an Ember Salmon clear of the water, line singing
    stageFight(state, {
      sp: "salmon", catch: { species: "salmon", kg: 3.42, cm: 63, coins: 315, trophy: false },
      dist: 44, tension: 71, stamina: 0.58, surge: 0.6,
      x: 806, y: WATER_Y - 58, len: 212, angle: -0.58,
    });
    state.spot = 2;
    state.minutes = 6 * 60 + 12;
  } else if (name === "reel") {
    // the dangerous second: red-zone tension, fish thrashing at the surface
    stageFight(state, {
      sp: "pike", catch: { species: "pike", kg: 3.08, cm: 71, coins: 179, trophy: false },
      dist: 23, tension: 88, stamina: 0.31, surge: 0.8,
      x: 730, y: WATER_Y + 16, len: 238, angle: 0.3,
    });
    state.spot = 1;
    state.minutes = 8 * 60 + 47;
    state.zoom = 1.08; state.zoomX = 600; state.zoomY = 470;
  } else if (name === "catch") {
    seedDay(state);
    state.phase = "card";
    state.lastCatch = { species: "trout", kg: 1.84, cm: 47, coins: 81, trophy: false };
    state.bobber = null;
    state.minutes = 7 * 60 + 5;
  } else if (name === "shop") {
    seedDay(state);
    state.phase = "shop";
    state.bobber = null;
    state.minutes = 17 * 60 + 38;
    state.basket = [
      { species: "salmon", kg: 3.42, cm: 63, coins: 315, trophy: false },
      { species: "trout",  kg: 1.84, cm: 47, coins: 81,  trophy: false },
      { species: "bream",  kg: 1.47, cm: 39, coins: 44,  trophy: false },
      { species: "perch",  kg: 1.31, cm: 36, coins: 29,  trophy: true },
      { species: "perch",  kg: 0.92, cm: 31, coins: 20,  trophy: false },
    ];
    state.log = [
      { species: "salmon", kg: 3.42, cm: 63, coins: 315, trophy: false, day: 1, spot: "Lantern Rocks" },
      ...DAY_LOG.slice(0, 5),
    ];
    state.caughtTotal = 9;
    state.bestKg = 3.42;
  }
}
