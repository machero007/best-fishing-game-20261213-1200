// Painting fish: one parametric body, bent by each species' depth, tail,
// colours and markings, so the log reads like a field guide.

function bodyPath(ctx, len, dep) {
  const hl = len / 2, hd = dep / 2;
  ctx.beginPath();
  ctx.moveTo(hl, 0);                                            // nose
  ctx.bezierCurveTo(hl * 0.55, -hd, -hl * 0.35, -hd * 0.92, -hl, -hd * 0.18);
  ctx.bezierCurveTo(-hl * 0.82, 0, -hl * 0.82, 0, -hl, hd * 0.18);
  ctx.bezierCurveTo(-hl * 0.35, hd * 0.92, hl * 0.55, hd, hl, 0);
  ctx.closePath();
}

function tailPath(ctx, len, dep, fork) {
  const hl = len / 2, th = dep * (0.34 + fork * 0.34);
  ctx.beginPath();
  ctx.moveTo(-hl * 0.92, 0);
  ctx.quadraticCurveTo(-hl - len * 0.16, -th, -hl - len * 0.24, -th * 1.05);
  ctx.quadraticCurveTo(-hl - len * 0.1, 0, -hl - len * 0.24, th * 1.05);
  ctx.quadraticCurveTo(-hl - len * 0.16, th, -hl * 0.92, 0);
  ctx.closePath();
}

function paintMarkings(ctx, sp, len, dep, seed) {
  const hl = len / 2, hd = dep / 2;
  ctx.save();
  bodyPath(ctx, len, dep);
  ctx.clip();
  if (sp.pattern === "stripes") {
    ctx.fillStyle = "rgba(70,38,18,0.5)";
    for (let i = 0; i < 5; i++) {
      const x = hl * 0.45 - i * len * 0.17;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.035, hd * 1.05, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "spots") {
    ctx.fillStyle = "rgba(40,26,16,0.45)";
    let s = seed * 7919 + 13;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 26; i++) {
      const x = (rnd() * 1.7 - 0.85) * hl;
      const y = (rnd() * 1.5 - 0.85) * hd;
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + rnd() * len * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "bands") {
    ctx.fillStyle = "rgba(255,240,220,0.2)";
    for (let i = 0; i < 4; i++) {
      const x = hl * 0.3 - i * len * 0.22;
      ctx.fillRect(x, -hd, len * 0.045, dep);
    }
  } else if (sp.pattern === "glow") {
    for (let i = 0; i < 9; i++) {
      const x = hl * 0.7 - i * len * 0.17;
      const g = ctx.createRadialGradient(x, -hd * 0.25, 0, x, -hd * 0.25, len * 0.07);
      g.addColorStop(0, "rgba(170,225,255,0.95)");
      g.addColorStop(1, "rgba(170,225,255,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, -hd * 0.25, len * 0.07, 0, Math.PI * 2); ctx.fill();
    }
  }
  // wet sheen along the flank
  const sheen = ctx.createLinearGradient(0, -hd, 0, hd);
  sheen.addColorStop(0, "rgba(255,255,255,0.34)");
  sheen.addColorStop(0.45, "rgba(255,255,255,0)");
  sheen.addColorStop(1, "rgba(10,20,40,0.22)");
  ctx.fillStyle = sheen;
  ctx.fillRect(-hl, -hd, len, dep);
  ctx.restore();
}

// Draw a fish centred on (x, y), facing +x when flip is 1, tilted by angle.
// len is nose-to-tail-base in pixels; wag bends the tail for swimming.
export function drawFish(ctx, sp, x, y, len, angle = 0, flip = 1, wag = 0, seed = 3) {
  const dep = len * sp.depth;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(flip, 1);

  // tail, wagging
  ctx.save();
  ctx.translate(-len / 2, 0);
  ctx.rotate(wag * 0.5);
  ctx.translate(len / 2, 0);
  tailPath(ctx, len, dep, sp.tail);
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.92;
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;

  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(len * 0.1, -dep * 0.42);
  ctx.quadraticCurveTo(-len * 0.04, -dep * 0.68, -len * 0.22, -dep * 0.4);
  ctx.quadraticCurveTo(-len * 0.04, -dep * 0.3, len * 0.1, -dep * 0.42);
  ctx.fillStyle = sp.fin;
  ctx.fill();

  // body: dark back fading to pale belly
  const grad = ctx.createLinearGradient(0, -dep / 2, 0, dep / 2);
  grad.addColorStop(0, sp.back);
  grad.addColorStop(0.55, sp.back);
  grad.addColorStop(1, sp.belly);
  bodyPath(ctx, len, dep);
  ctx.fillStyle = grad;
  ctx.fill();
  paintMarkings(ctx, sp, len, dep, seed);

  // pectoral fin
  ctx.beginPath();
  ctx.moveTo(len * 0.22, dep * 0.12);
  ctx.quadraticCurveTo(len * 0.02, dep * 0.62, -len * 0.08, dep * 0.55);
  ctx.quadraticCurveTo(len * 0.08, dep * 0.2, len * 0.22, dep * 0.12);
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  // gill curve and eye
  ctx.strokeStyle = "rgba(30,30,40,0.35)";
  ctx.lineWidth = Math.max(1.2, len * 0.012);
  ctx.beginPath();
  ctx.arc(len * 0.3, 0, dep * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = "#fdfdf8";
  ctx.beginPath(); ctx.arc(len * 0.36, -dep * 0.14, Math.max(1.6, len * 0.022), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#17202c";
  ctx.beginPath(); ctx.arc(len * 0.372, -dep * 0.14, Math.max(1, len * 0.013), 0, Math.PI * 2); ctx.fill();

  // mouth, and whiskers for the bottom-dwellers
  ctx.strokeStyle = "rgba(30,30,40,0.5)";
  ctx.beginPath();
  ctx.moveTo(len / 2, dep * 0.04);
  ctx.quadraticCurveTo(len * 0.44, dep * 0.1, len * 0.4, dep * 0.05);
  ctx.stroke();
  if (sp.whiskers) {
    ctx.lineWidth = Math.max(1, len * 0.01);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.46, dep * 0.1);
      ctx.quadraticCurveTo(len * 0.62, dep * (0.1 + 0.28 * s), len * 0.72, dep * (0.05 + 0.42 * s));
      ctx.stroke();
    }
  }
  ctx.restore();
}

// A dark cruising silhouette under the surface.
export function drawShadowFish(ctx, x, y, len, flip, wag) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = "rgba(8,34,52,0.4)";
  tailPath(ctx, len, len * 0.3, 0.6);
  ctx.fill();
  bodyPath(ctx, len, len * 0.3);
  ctx.fill();
  ctx.restore();
}
