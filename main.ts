// main.ts — hand-in program for The Clockmaker's Last Hour (Node 22, stdlib only).
// The game is plain static files under game/ (offline, keyboard + mouse, no build
// step). This program copies game/ and screenshots/ beside it into /output — or
// MAKEFUN_OUTPUT_DIR outside the grader — and writes /output/dossier.json with
// the vendored make.fun library, under the same caps the scorer enforces.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the gate: at most 4 screenshots of 256 KiB, game/ within 993
// entries / 48 MiB / 1000-byte paths, dossier text capped at 160 KiB.
const gateCaps: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoRoot, name);
  if (!existsSync(from)) throw new Error(`main.ts: ${name}/ is missing beside main.ts`);
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');

const shotNames = readdirSync(join(repoRoot, 'screenshots'))
  .filter((name) => !name.startsWith('.'))
  .sort();
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`main.ts: screenshots/ holds ${shotNames.length} images, the gate wants 3 or 4`);
}

try {
  const dossier = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(
    `handed in game/ + ${shotNames.length} screenshots (${shotNames.join(', ')}); ` +
    `dossier.json is ${dossier.length} bytes`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
