// The fish of Ambermere: what lives where, when it feeds, what it is worth,
// and how it is painted. Every species is drawn from these numbers, so a
// Reed Pike never looks like a Moon Carp.

export const SPOTS = [
  { id: "dock",  name: "Dawn Dock",   hint: "calm water, honest fish",     sky: 0, depth: 1.0 },
  { id: "reeds", name: "Reed Bend",   hint: "pike hide in the green",      sky: 1, depth: 0.85 },
  { id: "rocks", name: "Lantern Rocks", hint: "deep, cold, old things",    sky: 2, depth: 1.25 },
];

// pattern: stripes | spots | bands | plain | glow
// shape:   body depth and tail fork as fractions of length
export const SPECIES = [
  { id: "minnow", name: "Glass Minnow", rarity: 1, kg: [0.05, 0.3], price: 14,
    spots: ["dock", "reeds"], hours: [5, 19], fight: 0.25, bite: 1.5,
    back: "#7fb6c9", belly: "#e8f4f2", fin: "#a8d4de", pattern: "plain", depth: 0.24, tail: 0.5 },
  { id: "perch", name: "Amber Perch", rarity: 1, kg: [0.3, 1.4], price: 22,
    spots: ["dock", "reeds"], hours: [5, 12], fight: 0.5, bite: 1.2,
    back: "#c96f2e", belly: "#f6d9a0", fin: "#e08a3c", pattern: "stripes", depth: 0.38, tail: 0.45 },
  { id: "bream", name: "Sunscale Bream", rarity: 2, kg: [0.6, 2.2], price: 30,
    spots: ["dock"], hours: [8, 17], fight: 0.55, bite: 1.0,
    back: "#d9a83c", belly: "#fbeec2", fin: "#c98f2a", pattern: "spots", depth: 0.5, tail: 0.4 },
  { id: "trout", name: "Copper Trout", rarity: 2, kg: [0.5, 2.6], price: 44,
    spots: ["rocks", "dock"], hours: [5, 10], fight: 0.85, bite: 0.95,
    back: "#8a5a34", belly: "#f3ddba", fin: "#b5763f", pattern: "spots", depth: 0.3, tail: 0.65 },
  { id: "carp", name: "Moon Carp", rarity: 2, kg: [1.2, 4.5], price: 36,
    spots: ["reeds", "dock"], hours: [16, 19], fight: 0.8, bite: 0.8,
    back: "#5d7d8c", belly: "#e6e2cf", fin: "#87a3ad", pattern: "plain", depth: 0.42, tail: 0.5 },
  { id: "pike", name: "Reed Pike", rarity: 3, kg: [1.0, 5.0], price: 58,
    spots: ["reeds"], hours: [5, 19], fight: 1.1, bite: 0.85,
    back: "#4d6b35", belly: "#dfe6bd", fin: "#6d8f45", pattern: "spots", depth: 0.22, tail: 0.55 },
  { id: "catfish", name: "Velvet Catfish", rarity: 3, kg: [2.0, 7.5], price: 52,
    spots: ["rocks", "reeds"], hours: [17, 19], fight: 1.15, bite: 0.7,
    back: "#4a4258", belly: "#b9b0c4", fin: "#655b78", pattern: "plain", depth: 0.3, tail: 0.35, whiskers: true },
  { id: "salmon", name: "Ember Salmon", rarity: 4, kg: [1.8, 6.0], price: 92,
    spots: ["rocks"], hours: [5, 9], fight: 1.45, bite: 0.75,
    back: "#b04a3a", belly: "#f6cfb4", fin: "#cf6a4a", pattern: "bands", depth: 0.32, tail: 0.8 },
  { id: "eel", name: "Starback Eel", rarity: 4, kg: [0.8, 3.0], price: 110,
    spots: ["rocks", "reeds"], hours: [18, 19], fight: 1.3, bite: 0.6,
    back: "#2c3e63", belly: "#93a7c9", fin: "#46598a", pattern: "glow", depth: 0.16, tail: 0.25 },
  { id: "sturgeon", name: "Old Lantern Sturgeon", rarity: 5, kg: [6.0, 16.0], price: 150,
    spots: ["rocks"], hours: [5, 7], fight: 1.9, bite: 0.5,
    back: "#6b6250", belly: "#ddd3b8", fin: "#8a7f66", pattern: "bands", depth: 0.28, tail: 0.7, whiskers: true },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// Pick what takes the bait: spot and hour gate the table, cast distance
// favours deep-water species, better bait lifts the rare end.
export function pickSpecies(rng, spotId, hour, castFrac, baitTier) {
  const pool = [];
  for (const sp of SPECIES) {
    if (!sp.spots.includes(spotId)) continue;
    const inHours = hour >= sp.hours[0] && hour <= sp.hours[1];
    let w = Math.pow(0.5, sp.rarity - 1) * (inHours ? 1 : 0.12);
    w *= 0.55 + castFrac * (sp.rarity * 0.35);          // long casts, bigger fish
    w *= 1 + baitTier * 0.35 * (sp.rarity - 1);          // good bait, rarer fish
    pool.push([sp, w]);
  }
  let total = pool.reduce((a, [, w]) => a + w, 0);
  let roll = rng() * total;
  for (const [sp, w] of pool) { roll -= w; if (roll <= 0) return sp; }
  return pool[pool.length - 1][0];
}

export function rollCatch(rng, sp) {
  const t = Math.pow(rng(), 1.35);                       // most fish are modest
  const kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
  const cm = Math.round(14 + Math.cbrt(kg) * 26 + rng() * 4);
  const coins = Math.max(1, Math.round(kg * sp.price));
  return { species: sp.id, kg: Math.round(kg * 100) / 100, cm, coins, trophy: t > 0.88 };
}

export function rarityStars(rarity) {
  return "★".repeat(rarity) + "☆".repeat(5 - rarity);
}
