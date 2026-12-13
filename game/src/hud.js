// Everything the player reads: the top bar, the catch log, tension and
// power meters, the catch card, the tackle shop, and the day's reckoning.

import { W, H, RODS, BAITS, clockText, basketValue } from "./state.js";
import { SPOTS, speciesById, rarityStars } from "./species.js";
import { drawFish } from "./fish-art.js";
import { sellBasket, buyGear, nextDay } from "./fishing.js";

const INK = "#f4ead2";
const PANEL = "rgba(16,28,42,0.86)";
const EDGE = "rgba(244,222,180,0.35)";
const GOLD = "#ffd23e";

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size = 18, color = INK, align = "left", font = "Georgia, serif", weight = "") {
  ctx.fillStyle = color;
  ctx.font = weight + " " + size + "px " + font;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, label, value, accent = GOLD) {
  ctx.font = "600 17px system-ui, sans-serif";
  const wdt = ctx.measureText(label + "  " + value).width + 34;
  ctx.fillStyle = "rgba(10,20,34,0.72)";
  ctx.strokeStyle = "rgba(244,222,180,0.28)";
  ctx.beginPath(); ctx.roundRect(x, y, wdt, 38, 19); ctx.fill(); ctx.stroke();
  text(ctx, label, x + 16, y + 20, 15, "rgba(244,234,210,0.75)", "left", "system-ui, sans-serif", "600");
  const lw = ctx.measureText(label).width;
  text(ctx, value, x + 24 + lw, y + 20, 18, accent, "left", "system-ui, sans-serif", "700");
  return wdt;
}

function button(ctx, state, x, y, w, h, label, action, enabled = true) {
  ctx.fillStyle = enabled ? "rgba(201,79,56,0.92)" : "rgba(90,100,112,0.7)";
  ctx.strokeStyle = "rgba(255,230,190,0.5)";
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 17, "#fff6e2", "center", "system-ui, sans-serif", "700");
  if (enabled) state.buttons.push({ x, y, w, h, action });
}

function paintTopBar(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, 74);
  grad.addColorStop(0, "rgba(10,18,30,0.82)");
  grad.addColorStop(1, "rgba(10,18,30,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 74);
  text(ctx, "AMBERMERE DAWN", 26, 30, 27, "#ffe9bd", "left", "Georgia, serif", "700");
  text(ctx, SPOTS[state.spot].name + " · " + SPOTS[state.spot].hint, 28, 56, 15, "rgba(244,234,210,0.8)", "left", "Georgia, serif", "italic");
  let x = 430;
  x += pill(ctx, x, 14, "DAY", state.day + " · " + clockText(state)) + 10;
  x += pill(ctx, x, 14, "COINS", "● " + state.coins) + 10;
  x += pill(ctx, x, 14, "CAUGHT", String(state.caughtTotal), "#9fe0b0") + 10;
  pill(ctx, x, 14, "BASKET", basketValue(state) + "c", "#ffc98a");
}

function paintLog(ctx, state) {
  const x = 1018, y = 84, w = 238, rows = Math.min(6, state.log.length);
  const h = 52 + Math.max(1, rows) * 40;
  panel(ctx, x, y, w, h, 14);
  text(ctx, "CATCH LOG", x + 18, y + 24, 16, GOLD, "left", "system-ui, sans-serif", "800");
  text(ctx, state.caughtTotal + " fish", x + w - 16, y + 24, 15, "rgba(244,234,210,0.75)", "right", "system-ui, sans-serif");
  if (rows === 0) {
    text(ctx, "Nothing yet. The lake", x + 18, y + 66, 16, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
    text(ctx, "is keeping its secrets.", x + 18, y + 90, 16, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
    return;
  }
  state.log.slice(0, 6).forEach((c, i) => {
    const sp = speciesById(c.species);
    const ry = y + 58 + i * 40;
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.beginPath(); ctx.roundRect(x + 8, ry - 17, w - 16, 36, 8); ctx.fill();
    }
    drawFish(ctx, sp, x + 46, ry, 46, 0, 1, 0, i * 7 + 2);
    text(ctx, sp.name, x + 76, ry - 8, 15.5, INK, "left", "system-ui, sans-serif", "600");
    text(ctx, c.kg.toFixed(2) + " kg · " + c.coins + "c" + (c.trophy ? " · trophy!" : ""),
         x + 76, ry + 11, 14, c.trophy ? GOLD : "rgba(244,234,210,0.72)", "left", "system-ui, sans-serif");
  });
}

function meter(ctx, x, y, w, frac, zones, label, valueText) {
  text(ctx, label, x, y - 16, 15, INK, "left", "system-ui, sans-serif", "800");
  if (valueText) text(ctx, valueText, x + w, y - 16, 15, GOLD, "right", "system-ui, sans-serif", "800");
  ctx.fillStyle = "rgba(8,16,28,0.8)";
  ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, 24, 12); ctx.fill();
  let zx = x;
  for (const [zf, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(zx, y, w * zf, 18);
    zx += w * zf;
  }
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, 18, 9); ctx.clip();
  ctx.fillStyle = "rgba(8,16,28,0.62)";
  ctx.fillRect(x + w * Math.max(0, Math.min(1, frac)), y, w, 18);
  ctx.restore();
  const nx = x + w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = "#fff6e2";
  ctx.beginPath();
  ctx.moveTo(nx - 7, y - 6); ctx.lineTo(nx + 7, y - 6); ctx.lineTo(nx, y + 4);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 1.6, y, 3.2, 18);
}

function paintFightMeters(ctx, state) {
  if (state.phase !== "fight" || !state.hooked) return;
  const h = state.hooked;
  const sp = speciesById(h.sp);
  panel(ctx, 352, 538, 576, 142, 16);
  const surging = h.surge > 0;
  text(ctx, sp.name + " on the line", 380, 564, 21, "#ffe9bd", "left", "Georgia, serif", "700");
  text(ctx, surging ? "SURGE — EASE OFF!" : h.warned ? "it is gathering itself…" : state.holding ? "reeling…" : "hold to reel",
       900, 564, 18, surging ? "#ff8a70" : GOLD, "right", "system-ui, sans-serif", "800");
  meter(ctx, 380, 606, 520, h.tension / 100,
        [[0.55, "#58b368"], [0.27, "#e8b93e"], [0.18, "#d64533"]],
        "LINE TENSION", Math.round(h.tension) + "%" + (h.tension > 82 ? "  SNAP RISK" : ""));
  meter(ctx, 380, 654, 520, h.stamina,
        [[1, "#5d9fd6"]], "FISH STAMINA · " + Math.max(0, Math.round(h.dist)) + " m of line out",
        Math.round(h.stamina * 100) + "%");
}

function paintPower(ctx, state) {
  if (state.phase !== "charging" && state.phase !== "aim") return;
  const x = 352, y = 640, w = 520;
  panel(ctx, x - 26, y - 52, w + 52, 86, 16);
  meter(ctx, x, y, w, state.power / 100,
        [[0.34, "#7fb6c9"], [0.3, "#58b368"], [0.36, "#e8a13e"]],
        state.phase === "charging" ? "CAST POWER — release to fly" : "CAST POWER — hold SPACE or mouse",
        state.power < 34 ? "shallows" : state.power < 64 ? "the drop-off" : "deep water");
}

function paintMessageAndHelp(ctx, state) {
  if (state.t < state.messageUntil && state.phase !== "shop" && state.phase !== "summary" && state.phase !== "card") {
    ctx.font = "italic 600 21px Georgia, serif";
    const wdt = ctx.measureText(state.message).width + 48;
    panel(ctx, (W - wdt) / 2, 84, wdt, 44, 22);
    text(ctx, state.message, W / 2, 107, 21, "#ffe9bd", "center", "Georgia, serif", "italic 600");
  }
  ctx.fillStyle = "rgba(8,16,28,0.78)";
  ctx.fillRect(0, H - 36, W, 36);
  const help = state.phase === "fight"
    ? "HOLD mouse / SPACE to reel   ·   RELEASE through a surge or the line snaps"
    : state.phase === "bite"
    ? "STRIKE!  Click or press SPACE now"
    : "Hold + release: cast   ·   Click / SPACE on the plunge: strike   ·   1/2/3: fishing spot   ·   B: tackle shop";
  text(ctx, help, W / 2, H - 17, 16.5, "rgba(244,234,210,0.92)", "center", "system-ui, sans-serif", "600");
}

function paintCatchCard(ctx, state) {
  if (state.phase !== "card" || !state.lastCatch) return;
  const c = state.lastCatch;
  const sp = speciesById(c.species);
  ctx.fillStyle = "rgba(6,12,22,0.45)";
  ctx.fillRect(0, 0, W, H);
  const x = 330, y = 128, w = 620, h = 440;
  panel(ctx, x, y, w, h, 22);
  text(ctx, c.trophy ? "TROPHY CATCH!" : "CAUGHT!", W / 2, y + 48, 38, GOLD, "center", "Georgia, serif", "700");
  // the fish, big, over a painted ripple
  const fy = y + 168;
  ctx.strokeStyle = "rgba(150,210,235,0.5)";
  ctx.lineWidth = 2.4;
  for (const r of [150, 205, 258]) {
    ctx.beginPath(); ctx.ellipse(W / 2, fy + 56, r, r * 0.2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawFish(ctx, sp, W / 2, fy, 340, -0.06, 1, Math.sin(state.t * 6) * 0.35, 11);
  text(ctx, sp.name, W / 2, y + 288, 34, "#ffe9bd", "center", "Georgia, serif", "700");
  text(ctx, rarityStars(sp.rarity), W / 2, y + 322, 24, GOLD, "center", "system-ui, sans-serif");
  const stats = [
    ["Weight", c.kg.toFixed(2) + " kg"],
    ["Length", c.cm + " cm"],
    ["Worth", c.coins + " coins"],
    ["In basket", basketValue(state) + " coins"],
  ];
  stats.forEach(([label, value], i) => {
    const sx = x + 58 + i * 138;
    text(ctx, label.toUpperCase(), sx + 56, y + 362, 13, "rgba(244,234,210,0.65)", "center", "system-ui, sans-serif", "700");
    text(ctx, value, sx + 56, y + 388, 21, INK, "center", "system-ui, sans-serif", "700");
  });
  button(ctx, state, W / 2 - 150, y + h - 24, 300, 48, "Keep fishing  (Enter)", () => { state.phase = "aim"; state.power = 0; });
}

function gearRow(ctx, state, x, y, w, kind, table, tier) {
  const owned = table[tier];
  text(ctx, kind === "rod" ? "ROD" : "BAIT", x, y, 14, GOLD, "left", "system-ui, sans-serif", "800");
  text(ctx, owned.name, x + 62, y, 19, INK, "left", "Georgia, serif", "700");
  text(ctx, owned.note, x + 62, y + 24, 15, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
  if (tier < table.length - 1) {
    const next = table[tier + 1];
    const afford = state.coins >= next.price;
    button(ctx, state, x, y + 40, 238, 46,
           "Buy " + next.name + " · " + next.price + "c",
           () => buyGear(state, kind), afford);
    text(ctx, next.note, x + 252, y + 63, 14.5, "rgba(244,234,210,0.65)", "left", "Georgia, serif", "italic");
  } else {
    text(ctx, "the best there is", x + w, y + 6, 16, GOLD, "right", "Georgia, serif", "italic");
  }
}

function paintShop(ctx, state) {
  if (state.phase !== "shop" && state.phase !== "summary") return;
  const summary = state.phase === "summary";
  ctx.fillStyle = "rgba(6,12,22,0.52)";
  ctx.fillRect(0, 0, W, H);
  const x = 218, y = 92, w = 844, h = 516;
  panel(ctx, x, y, w, h, 22);
  text(ctx, summary ? "DAY " + state.day + " — THE RECKONING" : "THE TACKLE SHOP",
       W / 2, y + 44, 34, "#ffe9bd", "center", "Georgia, serif", "700");
  text(ctx, summary ? "what the lake gave, and what it kept"
                    : "sell the basket, mend the gear, mind the light",
       W / 2, y + 76, 17, "rgba(244,234,210,0.75)", "center", "Georgia, serif", "italic");

  // left: the basket, itemised
  const lx = x + 40, lw = 372;
  text(ctx, "BASKET · " + state.basket.length + " fish", lx, y + 122, 16, GOLD, "left", "system-ui, sans-serif", "800");
  if (state.basket.length === 0) {
    text(ctx, "Empty. Sell nothing,", lx, y + 158, 17, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
    text(ctx, "gain nothing — go fish.", lx, y + 182, 17, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
  }
  state.basket.slice(0, 6).forEach((c, i) => {
    const sp = speciesById(c.species);
    const ry = y + 152 + i * 38;
    drawFish(ctx, sp, lx + 42, ry, 50, 0, 1, 0, i * 5 + 1);
    text(ctx, sp.name, lx + 74, ry - 7, 16, INK, "left", "system-ui, sans-serif", "600");
    text(ctx, c.kg.toFixed(2) + " kg", lx + 74, ry + 12, 14, "rgba(244,234,210,0.7)", "left", "system-ui, sans-serif");
    text(ctx, c.coins + "c", lx + lw, ry, 17, GOLD, "right", "system-ui, sans-serif", "700");
  });
  if (state.basket.length > 6) {
    text(ctx, "…and " + (state.basket.length - 6) + " more", lx + 74, y + 152 + 6 * 38, 15, "rgba(244,234,210,0.7)", "left", "Georgia, serif", "italic");
  }
  button(ctx, state, lx, y + 408, lw, 50,
         "Sell basket · +" + basketValue(state) + " coins",
         () => sellBasket(state), state.basket.length > 0);

  // right: gear
  const rx = x + 452, rw = 352;
  ctx.strokeStyle = "rgba(244,222,180,0.22)";
  ctx.beginPath(); ctx.moveTo(x + 428, y + 108); ctx.lineTo(x + 428, y + 458); ctx.stroke();
  gearRow(ctx, state, rx, y + 122, rw, "rod", RODS, state.rodTier);
  gearRow(ctx, state, rx, y + 232, rw, "bait", BAITS, state.baitTier);

  // the day in numbers
  const stats = [
    ["Coins", "● " + state.coins],
    ["Caught", String(state.caughtTotal)],
    ["Best fish", state.bestKg ? state.bestKg.toFixed(2) + " kg" : "—"],
    ["Sold so far", state.soldTotal + "c"],
    ["Got away", String(state.escaped + state.snapped)],
  ];
  stats.forEach(([label, value], i) => {
    const sx = rx + (i % 3) * 122, sy = y + 352 + Math.floor(i / 3) * 56;
    text(ctx, label.toUpperCase(), sx, sy, 12.5, "rgba(244,234,210,0.6)", "left", "system-ui, sans-serif", "700");
    text(ctx, value, sx, sy + 24, 20, INK, "left", "system-ui, sans-serif", "700");
  });

  if (summary) {
    button(ctx, state, W / 2 - 170, y + h - 26, 340, 50, "Sleep, then fish day " + (state.day + 1), () => nextDay(state));
  } else {
    button(ctx, state, W / 2 - 140, y + h - 26, 280, 50, "Back to the water  (B)", () => { state.phase = "aim"; });
  }
}

export function paintHud(ctx, state) {
  state.buttons = [];
  paintTopBar(ctx, state);
  if (state.phase !== "shop" && state.phase !== "summary") paintLog(ctx, state);
  paintPower(ctx, state);
  paintFightMeters(ctx, state);
  paintMessageAndHelp(ctx, state);
  paintCatchCard(ctx, state);
  paintShop(ctx, state);
}
