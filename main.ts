// Lanternlight at Mirewick Quay — the hand-in program.
//
// Node 22, standard library only. It copies this repository's game/ and
// screenshots/ into the output directory and writes dossier.json there,
// using the vendored make.fun library to build the dossier. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program is deterministic: the same repository always produces the
// same bytes in /output, so the grader's two runs agree.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate enforces, so a refusal here names the same limit the
// scorer would: the dossier text cap, at most 4 screenshots of 256 KiB,
// game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// Copy the game and the screenshots into place first; buildDossier then
// reads them from the output directory it is handed.
mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(repoRoot, 'game'))) fail('game/ is missing from the repository');
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at the first refusal it meets. List every problem
  // this entry has, so a local run shows them all at once.
  const problems = checkEntry(outputDir);
  problems.push(`buildDossier stopped at: ${err.message}`);
  fail(`no dossier.json written (${problems.length} problem${problems.length === 1 ? '' : 's'}):\n  ${problems.join('\n  ')}`);
}

// Every refusal buildDossier could make of the copied entry, one line each.
// It walks game/ the way buildDossier does and reads only the first bytes
// of each screenshot, so it stays fast on a large tree.
function checkEntry(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const entries: string[] = [];
  let gameBytes = 0;
  const walk = (path: string, rel: string): void => {
    for (const name of readdirSync(path)) {
      const full = join(path, name);
      const sub = rel ? `${rel}/${name}` : name;
      const st = statSync(full);
      entries.push(sub);
      if (Buffer.byteLength(sub, 'utf8') > GAME_PATH_MAX_BYTES) {
        found.push(`game/${sub} has a path over ${GAME_PATH_MAX_BYTES} bytes`);
      }
      if (st.isDirectory()) walk(full, sub);
      else if (st.isFile()) gameBytes += st.size;
      else found.push(`game/${sub} is not a plain file or directory`);
    }
  };
  if (!existsSync(gameDir)) {
    found.push('game/ is missing');
  } else {
    walk(gameDir, '');
    if (entries.length > 993) found.push(`game/ holds ${entries.length} entries (max 993)`);
    if (gameBytes > 50331648) found.push(`game/ holds ${gameBytes} bytes (max 50331648)`);
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) found.push('game/index.html is missing');
    else if (statSync(index).size > INDEX_HTML_MAX_BYTES) {
      found.push(`game/index.html is ${statSync(index).size} bytes (max ${INDEX_HTML_MAX_BYTES})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
    if (shots.length === 0) found.push('screenshots/ holds no image');
    if (shots.length > DOSSIER_MAX_IMAGES) {
      found.push(`screenshots/ holds ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
    }
    for (const name of shots) {
      const full = join(shotsDir, name);
      const size = statSync(full).size;
      if (size > DOSSIER_MAX_BYTES) found.push(`screenshots/${name} is ${size} bytes (max ${DOSSIER_MAX_BYTES})`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        found.push(`screenshots/${name} has a name outside letters, digits and . _ -`);
      }
    }
  }
  return found;
}
