// Starward Survey — the hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (open game/index.html in
// a desktop browser and play, no build step, no network). This program
// hands it in the make.fun way: it copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json
// there with buildDossier from the vendored, unmodified kit library,
// using exactly the caps the competition's gate uses, so the dossier in
// the output is byte for byte the one the gate rebuilds.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program reads only files inside its own repository, writes only
// inside the output directory, and is deterministic: two runs over the
// same repository write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty (see RULES.txt, "The gate"): only
// text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse — more than 4 screenshots or one over 256 KiB,
// more than 993 entries or 48 MiB under game/, a path over 1000 bytes.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, GATE_CAPS));
console.log('Starward Survey handed in: game/, screenshots/ and dossier.json written to ' + outputDir);
