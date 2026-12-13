// Ambermere Dawn hand-in: copy game/ and screenshots/ to the output
// directory and write the dossier the judge reads. Deterministic: sorted
// traversal, no timestamps, identical bytes on every run.

import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Refuse to hand in onto ourselves: copying game/ over the source tree
// would corrupt the entry the dossier is built from.
if (resolve(out) === resolve(root)) {
  throw new Error("MAKEFUN_OUTPUT_DIR must not be the repository root");
}
const shots = readdirSync(join(root, "screenshots")).filter((f) =>
  /\.(jpe?g|png)$/i.test(f),
);
if (shots.length < 3 || shots.length > 4) {
  throw new Error("expected 3 or 4 screenshots, found " + shots.length);
}

mkdirSync(out, { recursive: true });
for (const part of ["game", "screenshots"]) {
  cpSync(join(root, part), join(out, part), { recursive: true, force: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log("Ambermere Dawn handed in: game/, screenshots/, dossier.json -> " + out);
