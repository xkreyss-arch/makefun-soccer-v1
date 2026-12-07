// PRESSURE — the hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ beside this file
// into the output directory and writes output/dossier.json with
// buildDossier from the vendored make.fun library.
//
// The grader runs it with no arguments, in a fresh container, as
// `node main.ts` (or with MAKEFUN_OUTPUT_DIR set): no argument means
// the default grader mode, never an error, never a non-zero exit
// just because argv is empty. Paths resolve from import.meta.url,
// never from the working directory. The output directory itself is
// never removed, renamed, or re-permissioned — only files inside it
// are written.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// Where this file lives — the only anchor for every other path.
const here = fileURLToPath(new URL('.', import.meta.url));

// The grader's /output, or MAKEFUN_OUTPUT_DIR outside the grader.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this competition: the dossier text cap, at
// most 4 screenshots of at most 256 KiB, game/ within its file and
// byte limits. buildDossier refuses anything over them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  mkdirSync(outDir, { recursive: true });
  mkdirSync(join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: wrote ${outDir}/dossier.json`);
}

handIn();
