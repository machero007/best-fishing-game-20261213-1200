// One state object for the whole lake: the day, the gear, the basket,
// and the moment-to-moment fishing machine (aim, cast, wait, bite, fight).

export const W = 1280;
export const H = 720;
export const WATER_Y = 438;          // where sky becomes lake
export const DOCK_Y = 512;           // planks the angler stands on
export const ANGLER_X = 238;

export const RODS = [
  { name: "Twig Rod",      price: 0,   cast: 1.0,  grace: 1.0,  note: "it bends, mostly" },
  { name: "Bamboo Rod",    price: 90,  cast: 1.16, grace: 1.12, note: "longer casts, kinder line" },
  { name: "Carbon Rod",    price: 240, cast: 1.32, grace: 1.28, note: "reach the deep water" },
  { name: "Lantern Rod",   price: 520, cast: 1.48, grace: 1.5,  note: "built for old fish" },
];

export const BAITS = [
  { name: "Bread Crust", price: 0,   bite: 1.0,  rare: 0, note: "the minnows approve" },
  { name: "Garden Worms", price: 60, bite: 1.3,  rare: 1, note: "bites come sooner" },
  { name: "Glow Lure",   price: 180, bite: 1.55, rare: 2, note: "rare fish notice it" },
];

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createState(seed) {
  return {
    rng: makeRng(seed),
    t: 0,                       // seconds since boot, drives every shimmer
    day: 1,
    minutes: 5 * 60 + 40,       // the day starts before sunrise
    spot: 0,
    coins: 40,
    rodTier: 0,
    baitTier: 0,
    basket: [],                 // unsold catches {species, kg, cm, coins, trophy}
    log: [],                    // every catch this run, newest first
    caughtTotal: 0,
    soldTotal: 0,
    bestKg: 0,
    escaped: 0,
    snapped: 0,

    phase: "aim",               // aim | charging | flying | waiting | bite | fight | card | shop | summary
    aimX: 760, aimY: 470,       // where the mouse is pointing the cast
    power: 0, powerDir: 1,
    bobber: null,               // {x, y, vx, vy, landed}
    waitLeft: 0, nibbleAt: 0, nibbles: 0, biteLeft: 0,
    hooked: null,               // {sp, catch, dist, tension, stamina, surge, surgeIn, x, y, leap}
    lastCatch: null,
    message: "Hold to charge your cast, release to let it fly.",
    messageUntil: 0,
    ripples: [],                // {x, y, r, a}
    splashes: [],               // {x, y, vx, vy, life}
    shadows: [],                // fish silhouettes cruising under the surface
    buttons: [],                // clickable rects rebuilt each frame
    holding: false,
    zoom: 1, zoomX: 640, zoomY: 420,
    shot: null,                 // frozen screenshot staging, when set
  };
}

export function clockText(state) {
  const h = Math.floor(state.minutes / 60);
  const m = Math.floor(state.minutes % 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function hourOf(state) { return state.minutes / 60; }

export function basketValue(state) {
  return state.basket.reduce((a, c) => a + c.coins, 0);
}

export function say(state, text, seconds = 3.2) {
  state.message = text;
  state.messageUntil = state.t + seconds;
}
