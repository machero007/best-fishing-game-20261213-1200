// Painting Ambermere: sky by the hour, three moods of shoreline, the lake,
// the dock, the angler, the rod, and the line that ties it all together.

import { W, H, WATER_Y, DOCK_Y, ANGLER_X, hourOf } from "./state.js";
import { drawFish, drawShadowFish } from "./fish-art.js";
import { speciesById } from "./species.js";

// Sky palettes keyed by hour: [top, horizon, sun, waterTop, waterDeep]
const SKIES = [
  { h: 5.5,  top: "#2c3e63", hor: "#e88a5a", sun: "#ffb37a", wt: "#4a6b8a", wd: "#16324a" },
  { h: 7.5,  top: "#5d8fc0", hor: "#f7c98b", sun: "#ffd98f", wt: "#5d8fae", wd: "#1d4258" },
  { h: 12,   top: "#6fb3dd", hor: "#cfe8ef", sun: "#fff3c4", wt: "#63a8c4", wd: "#20506e" },
  { h: 16.5, top: "#5d84b8", hor: "#f2b879", sun: "#ffc98a", wt: "#54809e", wd: "#1c3c56" },
  { h: 19.5, top: "#33355e", hor: "#e2704e", sun: "#ff9a66", wt: "#3f5a7d", wd: "#12283e" },
];

function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "rgb(" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",") + ")";
}

export function skyAt(hour) {
  const hs = Math.max(SKIES[0].h, Math.min(SKIES[SKIES.length - 1].h, hour));
  for (let i = 0; i < SKIES.length - 1; i++) {
    const a = SKIES[i], b = SKIES[i + 1];
    if (hs >= a.h && hs <= b.h) {
      const t = (hs - a.h) / (b.h - a.h);
      return { top: mixHex(a.top, b.top, t), hor: mixHex(a.hor, b.hor, t),
               sun: mixHex(a.sun, b.sun, t), wt: mixHex(a.wt, b.wt, t), wd: mixHex(a.wd, b.wd, t) };
    }
  }
  return SKIES[0];
}

function ridge(ctx, baseY, amp, color, seed, jag) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 4);
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  let y = baseY;
  for (let x = 0; x <= W; x += 46) {
    y += (rnd() - 0.5) * jag;
    y = Math.max(baseY - amp, Math.min(baseY + amp * 0.4, y));
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - h * 0.03, y - h * 0.18, h * 0.06, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const wdt = h * (0.42 - i * 0.1), ty = y - h * (0.16 + i * 0.27);
    ctx.beginPath();
    ctx.moveTo(x - wdt / 2, ty);
    ctx.lineTo(x + wdt / 2, ty);
    ctx.lineTo(x, ty - h * 0.34);
    ctx.closePath();
    ctx.fill();
  }
}

function paintSkyAndShore(ctx, state, sky) {
  const hour = hourOf(state);
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky.top);
  g.addColorStop(0.75, sky.hor);
  g.addColorStop(1, sky.hor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);

  // sun riding its arc, low and amber at both ends of the day
  const dayFrac = (hour - 5.5) / 14;
  const sunX = 180 + dayFrac * 920;
  const sunY = WATER_Y - 30 - Math.sin(Math.max(0, Math.min(1, dayFrac)) * Math.PI) * 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 190);
  glow.addColorStop(0, sky.sun);
  glow.addColorStop(0.18, sky.sun + "");
  glow.addColorStop(1, "rgba(255,180,110,0)");
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.globalAlpha = 1;
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();

  // drifting dawn clouds, lit from beneath
  ctx.fillStyle = "rgba(255,225,200,0.34)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + state.t * (4 + i)) % (W + 320)) - 160;
    const cy = 52 + (i % 3) * 46;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, r * 1.7, r * 0.52, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // far birds
  ctx.strokeStyle = "rgba(30,40,60,0.65)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const bx = 700 + i * 58 + Math.sin(state.t * 0.4 + i) * 12;
    const by = 96 + (i % 2) * 26 + Math.cos(state.t * 0.7 + i * 2) * 5;
    const flap = Math.sin(state.t * 6 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap);
    ctx.quadraticCurveTo(bx - 3, by - 4, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 4, bx + 11, by + flap);
    ctx.stroke();
  }

  ridge(ctx, 300, 90, "rgba(58,80,116,0.55)", 12345, 54);
  ridge(ctx, 356, 60, "rgba(38,66,84,0.8)", 987, 40);

  // shoreline by spot: pines at the dock, reeds at the bend, rocks at the lanterns
  if (state.spot === 0) {
    for (let i = 0; i < 26; i++) {
      const x = i * 52 + ((i * 37) % 23);
      pine(ctx, x, WATER_Y + 6, 66 + ((i * 53) % 58), "rgba(22,48,52,0.92)");
    }
  } else if (state.spot === 1) {
    for (let i = 0; i < 15; i++) pine(ctx, i * 92 + 20, WATER_Y + 4, 52 + ((i * 41) % 40), "rgba(26,56,48,0.9)");
    ctx.strokeStyle = "rgba(46,92,54,0.95)";
    ctx.lineWidth = 4;
    for (let i = 0; i < 90; i++) {
      const x = 430 + ((i * 97) % 830);
      const hgt = 46 + ((i * 61) % 60);
      const sway = Math.sin(state.t * 1.3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 26);
      ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y + 26 - hgt * 0.6, x + sway, WATER_Y + 26 - hgt);
      ctx.stroke();
    }
  } else {
    for (let i = 0; i < 12; i++) pine(ctx, i * 116 + 10, WATER_Y + 4, 58 + ((i * 47) % 44), "rgba(24,42,60,0.92)");
    ctx.fillStyle = "#3c4658";
    for (const [x, wdt, hgt] of [[880, 210, 74], [1060, 190, 96], [700, 130, 48]]) {
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 16);
      ctx.lineTo(x + wdt * 0.3, WATER_Y + 16 - hgt);
      ctx.lineTo(x + wdt * 0.68, WATER_Y + 16 - hgt * 0.72);
      ctx.lineTo(x + wdt, WATER_Y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,210,160,0.16)";
      ctx.beginPath();
      ctx.moveTo(x + wdt * 0.3, WATER_Y + 16 - hgt);
      ctx.lineTo(x + wdt * 0.68, WATER_Y + 16 - hgt * 0.72);
      ctx.lineTo(x + wdt * 0.5, WATER_Y + 16);
      ctx.lineTo(x + wdt * 0.22, WATER_Y + 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#3c4658";
    }
    // the lanterns that give the rocks their name
    for (const lx of [905, 982]) {
      const ly = WATER_Y - 66 + (lx === 905 ? 12 : -4);
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 54);
      lg.addColorStop(0, "rgba(255,205,120,0.95)");
      lg.addColorStop(1, "rgba(255,180,90,0)");
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 56, ly - 56, 112, 112);
      ctx.fillStyle = "#2a2f3a";
      ctx.fillRect(lx - 3, ly, 6, 58);
      ctx.fillStyle = "#ffcf7d";
      ctx.fillRect(lx - 6, ly - 10, 12, 14);
    }
  }
  // morning mist lying on the far water
  ctx.fillStyle = "rgba(240,238,230,0.16)";
  for (let i = 0; i < 4; i++) {
    const mx = ((i * 390 + state.t * 9) % (W + 480)) - 240;
    ctx.beginPath();
    ctx.ellipse(mx, WATER_Y - 8 - i * 7, 250, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintWater(ctx, state, sky) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, sky.wt);
  g.addColorStop(0.35, sky.wd);
  g.addColorStop(1, sky.wd);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  const dayFrac = (hourOf(state) - 5.5) / 14;
  const sunX = 180 + dayFrac * 920;
  for (let i = 0; i < 90; i++) {
    const yy = WATER_Y + 8 + ((i * 47) % (H - WATER_Y - 24));
    const spread = 26 + (yy - WATER_Y) * 0.55;
    const xx = sunX + Math.sin(i * 12.9898) * spread + Math.sin(state.t * 1.6 + i * 2.3) * 7;
    const len = 14 + ((i * 29) % 38) * (0.4 + (yy - WATER_Y) / (H - WATER_Y));
    ctx.strokeStyle = "rgba(255,205,140," + (0.1 + 0.3 * Math.abs(Math.sin(state.t * 2 + i))) + ")";
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(xx - len / 2, yy); ctx.lineTo(xx + len / 2, yy); ctx.stroke();
  }
  // general sparkle
  for (let i = 0; i < 70; i++) {
    const xx = (i * 173 + Math.sin(state.t + i * 3) * 9) % W;
    const yy = WATER_Y + 14 + ((i * 89) % (H - WATER_Y - 30));
    ctx.strokeStyle = "rgba(220,240,250," + (0.05 + 0.13 * Math.abs(Math.sin(state.t * 1.4 + i * 1.9))) + ")";
    ctx.lineWidth = 1.8;
    const len = 10 + (i % 5) * 7;
    ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + len, yy); ctx.stroke();
  }
  // depth zones the cast can reach, faint rings on the surface
  if (state.phase === "aim" || state.phase === "charging") {
    for (const [fx, label] of [[0.34, "shallows"], [0.58, "the drop-off"], [0.84, "deep water"]]) {
      const zx = 380 + fx * 800;
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.setLineDash([7, 9]);
      ctx.beginPath(); ctx.ellipse(zx, 540, 105, 26, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.font = "italic 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(label, zx, 578);
    }
  }
  // lily pads near the dock
  for (const [lx, ly, r] of [[420, 636, 30], [486, 668, 22], [366, 682, 26], [1130, 676, 28], [1048, 700, 20]]) {
    ctx.fillStyle = "rgba(38,96,62,0.9)";
    ctx.beginPath();
    ctx.ellipse(lx, ly, r, r * 0.34, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(lx, ly);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,190,130,0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.ellipse(lx, ly, r * 0.7, r * 0.23, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "#f2a7c3";
  ctx.beginPath(); ctx.ellipse(424, 628, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
}

function paintDockAndAngler(ctx, state) {
  // posts and planks
  ctx.fillStyle = "#4c3826";
  for (const px of [36, 150, 262, 348]) ctx.fillRect(px, DOCK_Y, 17, H - DOCK_Y);
  ctx.fillStyle = "rgba(20,40,60,0.35)";
  for (const px of [36, 150, 262, 348]) ctx.fillRect(px - 8, H - 46, 34, 8);
  for (let i = 0; i < 6; i++) {
    const y = DOCK_Y - 6 + i * 3;
    ctx.fillStyle = i % 2 ? "#7a5a38" : "#86643f";
    ctx.fillRect(-6, y, 392, 15);
    ctx.fillStyle = "rgba(40,24,12,0.45)";
    ctx.fillRect(-6, y + 13, 392, 2);
  }
  ctx.strokeStyle = "rgba(52,34,18,0.55)";
  ctx.lineWidth = 1.6;
  for (let x = 22; x < 386; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, DOCK_Y - 6); ctx.lineTo(x, DOCK_Y + 12); ctx.stroke();
  }
  // bucket, tackle box, lantern on the planks
  ctx.fillStyle = "#8c97a3";
  ctx.beginPath();
  ctx.moveTo(112, DOCK_Y - 4); ctx.lineTo(120, DOCK_Y - 42); ctx.lineTo(158, DOCK_Y - 42); ctx.lineTo(166, DOCK_Y - 4);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#5d6a76";
  ctx.fillRect(118, DOCK_Y - 48, 42, 8);
  ctx.fillStyle = "#a03c30";
  ctx.fillRect(306, DOCK_Y - 34, 58, 30);
  ctx.fillStyle = "#7c2c22";
  ctx.fillRect(306, DOCK_Y - 40, 58, 9);
  ctx.strokeStyle = "#e8dcc4"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(335, DOCK_Y - 42, 13, Math.PI, 0); ctx.stroke();
  const lg = ctx.createRadialGradient(66, DOCK_Y - 34, 2, 66, DOCK_Y - 34, 66);
  lg.addColorStop(0, "rgba(255,210,130,0.9)");
  lg.addColorStop(1, "rgba(255,190,100,0)");
  ctx.fillStyle = lg; ctx.fillRect(0, DOCK_Y - 104, 140, 140);
  ctx.fillStyle = "#2c2c34"; ctx.fillRect(56, DOCK_Y - 52, 20, 36);
  ctx.fillStyle = "#ffd98f"; ctx.fillRect(60, DOCK_Y - 47, 12, 24);

  // the angler: hat, coat, boots, leaning into the moment
  const lean = state.phase === "fight" ? -0.1 - (state.hooked ? state.hooked.tension / 900 : 0)
             : state.phase === "charging" ? 0.12 : 0.02;
  const ax = ANGLER_X, ay = DOCK_Y - 4;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(lean);
  ctx.strokeStyle = "#26313f";
  ctx.lineCap = "round";
  ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(-4, -96); ctx.lineTo(-20, -8); ctx.stroke();   // back leg
  ctx.beginPath(); ctx.moveTo(6, -96); ctx.lineTo(26, -8); ctx.stroke();     // front leg
  ctx.fillStyle = "#1d2733";
  ctx.fillRect(-34, -12, 30, 11);
  ctx.fillRect(16, -12, 32, 11);
  // coat
  ctx.fillStyle = "#2e6b6e";
  ctx.beginPath();
  ctx.moveTo(-24, -98);
  ctx.quadraticCurveTo(-30, -168, -8, -186);
  ctx.quadraticCurveTo(20, -196, 28, -172);
  ctx.quadraticCurveTo(34, -128, 24, -96);
  ctx.quadraticCurveTo(0, -86, -24, -98);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,190,120,0.28)";                                  // dawn rim light
  ctx.beginPath();
  ctx.moveTo(20, -192);
  ctx.quadraticCurveTo(34, -140, 24, -96);
  ctx.quadraticCurveTo(14, -92, 12, -100);
  ctx.quadraticCurveTo(22, -150, 10, -190);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c94f38";                                                  // scarf
  ctx.fillRect(-10, -196, 34, 13);
  ctx.beginPath();
  ctx.moveTo(-8, -186); ctx.lineTo(-26, -146 + Math.sin(state.t * 2.2) * 4); ctx.lineTo(-12, -142); ctx.lineTo(2, -184);
  ctx.closePath(); ctx.fill();
  // head and hat
  ctx.fillStyle = "#e0aa7e";
  ctx.beginPath(); ctx.arc(8, -210, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a5230";
  ctx.beginPath(); ctx.ellipse(8, -222, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -222);
  ctx.quadraticCurveTo(-10, -248, 8, -249);
  ctx.quadraticCurveTo(28, -248, 30, -222);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#c94f38";
  ctx.fillRect(-13, -230, 42, 7);
  // arms reaching to the rod grip
  const grip = rodGrip(state);
  ctx.strokeStyle = "#2e6b6e";
  ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(14, -172); ctx.quadraticCurveTo(38, -150, grip.x - ax, grip.y - ay); ctx.stroke();
  ctx.strokeStyle = "#275b5e";
  ctx.beginPath(); ctx.moveTo(6, -158); ctx.quadraticCurveTo(30, -132, grip.x - ax - 16, grip.y - ay + 12); ctx.stroke();
  ctx.fillStyle = "#e0aa7e";
  ctx.beginPath(); ctx.arc(grip.x - ax, grip.y - ay, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function rodGrip(state) {
  return { x: ANGLER_X + 52, y: DOCK_Y - 128 };
}

// Where the rod tip sits: raised to cast, bowed hard in a fight.
export function rodTip(state) {
  const g = rodGrip(state);
  if (state.phase === "charging") {
    const back = state.power / 100;
    return { x: g.x + 150 - back * 190, y: g.y - 190 - back * 40 };
  }
  if (state.phase === "fight" && state.hooked) {
    const bend = 30 + state.hooked.tension * 0.9;
    return { x: g.x + 235 - bend * 0.55, y: g.y - 205 + bend * 0.72 };
  }
  if (state.phase === "bite") return { x: g.x + 218, y: g.y - 196 };
  return { x: g.x + 232, y: g.y - 188 };
}

function paintRodAndLine(ctx, state) {
  const g = rodGrip(state), tip = rodTip(state);
  const ctrl = { x: (g.x + tip.x) / 2 + 26, y: (g.y + tip.y) / 2 - 34 };
  ctx.strokeStyle = "#5a4030";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(g.x - 26, g.y + 16);
  ctx.quadraticCurveTo(ctrl.x, ctrl.y, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "rgba(240,230,210,0.75)";
  ctx.lineWidth = 1.6;
  for (let i = 1; i <= 4; i++) {
    const t = i / 5;
    const x = (1 - t) * (1 - t) * (g.x - 26) + 2 * (1 - t) * t * ctrl.x + t * t * tip.x;
    const y = (1 - t) * (1 - t) * (g.y + 16) + 2 * (1 - t) * t * ctrl.y + t * t * tip.y;
    ctx.beginPath(); ctx.arc(x, y + 4, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  // reel
  ctx.fillStyle = "#39434f";
  ctx.beginPath(); ctx.arc(g.x - 4, g.y + 17, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c8b280";
  ctx.beginPath(); ctx.arc(g.x - 4, g.y + 17, 4.5, 0, Math.PI * 2); ctx.fill();

  // the line itself: slack curve at rest, a taut wire in a fight
  const end = lineEnd(state);
  if (end) {
    const taut = state.phase === "fight" ? Math.min(1, state.hooked.tension / 70) : 0;
    const sag = (1 - taut) * 66;
    const midX = (tip.x + end.x) / 2, midY = (tip.y + end.y) / 2 + sag;
    ctx.strokeStyle = state.phase === "fight" && state.hooked.tension > 82
      ? "rgba(255,120,90,0.95)" : "rgba(245,248,250,0.88)";
    ctx.lineWidth = state.phase === "fight" ? 2.2 : 1.7;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, end.x, end.y);
    ctx.stroke();
  }
}

export function lineEnd(state) {
  if (state.phase === "fight" && state.hooked) {
    const h = state.hooked;
    return { x: h.x + h.flip * Math.cos(h.angle) * h.len * 0.48,
             y: h.y + h.flip * Math.sin(h.angle) * h.len * 0.48 };
  }
  if (state.bobber) return { x: state.bobber.x, y: state.bobber.y };
  if (state.phase === "aim" || state.phase === "charging") {
    const tip = rodTip(state);
    return { x: tip.x + 6, y: tip.y + 34 + Math.sin(state.t * 2.4) * 3 };
  }
  return null;
}

function paintBobberAndRipples(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = "rgba(235,248,255," + (r.a * 0.55) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(235,248,255," + (r.a * 0.3) + ")";
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.19, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const b = state.bobber;
  if (b && state.phase !== "fight") {
    const dip = state.phase === "bite" ? 13 : state.nibbleDip ? 6 : 0;
    const bob = b.landed ? Math.sin(state.t * 2.6) * 2.4 : 0;
    ctx.save();
    ctx.translate(b.x, b.y + bob + dip);
    ctx.fillStyle = "rgba(10,30,50,0.3)";
    ctx.beginPath(); ctx.ellipse(2, 9, 15, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = "#e2483a"; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = "#f6f1e2"; ctx.fill();
    ctx.fillStyle = "#2c2c34";
    ctx.fillRect(-1.6, -22, 3.2, 13);
    ctx.fillStyle = "#ffd23e";
    ctx.beginPath(); ctx.arc(0, -24, 4.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (state.phase === "bite") {
      ctx.font = "900 64px Georgia, serif";
      ctx.textAlign = "center";
      const pop = 1 + Math.sin(state.t * 18) * 0.08;
      ctx.save();
      ctx.translate(b.x, b.y - 74);
      ctx.scale(pop, pop);
      ctx.lineWidth = 8; ctx.strokeStyle = "rgba(90,20,10,0.85)";
      ctx.strokeText("!", 0, 0);
      ctx.fillStyle = "#ffd23e";
      ctx.fillText("!", 0, 0);
      ctx.restore();
    }
  }
}

function paintSplashes(ctx, state) {
  ctx.fillStyle = "rgba(235,248,255,0.9)";
  for (const p of state.splashes) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.r, p.r * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintHookedFish(ctx, state) {
  const h = state.hooked;
  if (!h || state.phase !== "fight") return;
  const sp = speciesById(h.sp);
  if (h.y > WATER_Y + 26) {                       // still deep: a thrashing shadow
    drawShadowFish(ctx, h.x, h.y, h.len, h.flip, Math.sin(state.t * 9) * 0.7);
    ctx.strokeStyle = "rgba(235,248,255,0.5)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(h.x, WATER_Y + 30 + (h.y - WATER_Y) * 0.12, h.len * 0.55, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {                                        // at the surface, in full colour
    drawFish(ctx, sp, h.x, h.y, h.len, h.angle, h.flip,
             Math.sin(state.t * 11) * 0.85, h.seed);
    ctx.fillStyle = "rgba(235,248,255,0.75)";
    for (let i = 0; i < 7; i++) {
      const fx = h.x + Math.sin(state.t * 7 + i * 2.4) * h.len * 0.4;
      const fy = WATER_Y + 24 + Math.abs(Math.sin(state.t * 5 + i)) * 9;
      ctx.beginPath(); ctx.ellipse(fx, fy, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function paintAimGuide(ctx, state) {
  if (state.phase !== "aim" && state.phase !== "charging") return;
  const tip = rodTip(state);
  const target = castTarget(state);
  ctx.fillStyle = "rgba(255,240,210,0.85)";
  for (let i = 1; i < 16; i++) {
    const t = i / 16;
    const x = tip.x + (target.x - tip.x) * t;
    const y = tip.y + (target.y - tip.y) * t - Math.sin(t * Math.PI) * (120 + state.power * 0.7);
    ctx.globalAlpha = 0.25 + t * 0.55;
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(255,210,62,0.9)";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(target.x, target.y, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(target.x, target.y, 12, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
}

// Where a cast at the current power would land.
export function castTarget(state) {
  const reach = 430 + (state.power / 100) * 640 * (0.82 + state.rodTier * 0.14);
  const x = Math.min(1210, 400 + reach * 0.92);
  const y = 486 + (state.power / 100) * 66;
  return { x, y, frac: Math.max(0, Math.min(1, (x - 430) / 760)) };
}

export function paintWorld(ctx, state) {
  const sky = skyAt(hourOf(state));
  ctx.save();
  if (state.zoom !== 1) {
    ctx.translate(state.zoomX, state.zoomY);
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-state.zoomX, -state.zoomY);
  }
  paintSkyAndShore(ctx, state, sky);
  paintWater(ctx, state, sky);
  for (const s of state.shadows) {
    drawShadowFish(ctx, s.x, s.y, s.len, s.dir, Math.sin(state.t * 3.4 + s.phase) * 0.55);
  }
  paintDockAndAngler(ctx, state);
  paintAimGuide(ctx, state);
  paintHookedFish(ctx, state);
  paintRodAndLine(ctx, state);
  paintBobberAndRipples(ctx, state);
  paintSplashes(ctx, state);
  ctx.restore();
}
