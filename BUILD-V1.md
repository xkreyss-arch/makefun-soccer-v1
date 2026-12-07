# BUILD V1 — PRESSURE (Soccer)

Bounty: best-soccer-game-20261207-1600 ($100, 50 paid places).
Repo (local, not yet pushed): `makefun-soccer-v1`. Built from zero in
this session, which started 23:13 WIB 7 Des 2026 — AFTER the bounty
opened 23:00 WIB (thinking_in_window).

## Anchor (thinking_fresh — from a tool result, before the first write)

First tool call of this session printed, in one result:

- `node --version` → **v24.22.1**
- Date → **2026-12-07T16:13:12Z** (23:13 WIB)
- drand beacon latest → **round 6707632**,
  randomness `cb9c61f1bd06a332048910a3621149c21e5a01fa3c2236d532bf6b40b838f63f`
  (fetched live from https://api.drand.sh/public/latest)

CATATAN JUJUR: anchor di atas diperoleh lewat fetch drand langsung
(curl) sesuai perintah brief builder ini, BUKAN lewat `makefun init`
kit. `makefun init` tidak dijalankan — menjalankannya setelah kode
tertulis tidak akan memenuhi thinking_fresh (anchor harus ada di hasil
tool SEBELUM write pertama), dan brief ini secara eksplisit memerintahkan
metode curl. Koordinator memutuskan apakah ini cukup untuk bundle;
bila kit menuntut anchor `makefun init`, sesi build ulang pasca-open
dengan init dulu adalah jalurnya (bukan edit rekaman).

## What was built

A 5-a-side soccer game, canvas 1280×800, deterministic seed 1, no
external assets, no network, all code written from scratch in this
session (1.510 lines across main.ts + index.html + 17 game modules;
vendor/makefun-game.ts is the only verbatim copy, sha256-verified
against kit.json).

**Mechanic (locked, one verb + one rule): PRESS** — pressing wins the
ball, stamina pays for it. Every sprint-press drains the presser's
stamina (34/s); stamina only recovers while your team has the ball
(14/s). Press at the wrong time and you open a hole behind you; press
at the right time and it is the only way to win the ball without
chasing it. Title: **PRESSURE**. In-game subtitle: "press to steal —
stamina pays for it."

**The game:** striped marked pitch (12 mowing bands, boxes, arcs,
centre circle, corner arcs — never a flat green slab), two goals with
nets, two original teams (EMBER red vs AZURE blue, keepers in
yellow/green), a big readable ball, a big scoreboard
("EMBER 2 — 1 AZURE", 52px bold + outline) and a big clock (54px),
stamina bars over every player (green/amber/red, gassed players turn
pale and slow), a crowd in stands top and bottom that stands (raised
arms) on a goal and at full time. Real state machine: kickoff →
build-up (passes travel along a dashed line) → shot (the ball rises,
z > 0, with a shadow on the grass and a height arc) → goal → kickoff,
until 90:00 → FULL TIME → Play again resets. Clicks without a valid
target give a hint, never a dead click. No text under 20px anywhere.

**Four screenshots = four different states** (real renders,
`?shot=<name>&seed=1`, frozen for byte-identical captures):

1. `1-cover.png` — mid-match hero: pitch + 2 goals + 2 teams + ball +
   scoreboard + clock in ONE frame; Azure 7 pressing (dashed amber
   ring, draining stamina bar) on Ember's carrier 7.
2. `2-buildup.png` — a pass travelling along its dashed line, ball
   mid-flight; a gassed Azure 7 (stamina 8, pale, near-empty red bar)
   left behind by the pass.
3. `3-shot.png` — the ball in the air, RISING toward goal, keeper
   diving across, shadow on the grass below it.
4. `4-goal.png` — ball IN the net, score 3–1, clock 90:00, crowd
   standing, FULL TIME banner as a slim strip at the TOP of the pitch
   (clear of ball, goals, scoreboard); banner text ("FULL TIME — 3 : 1")
   differs from the footer line ("Ember win it late — the away end is
   silent.").

## Files

- `game/index.html`, `game/src/main.js` (boot+loop), `config.js`,
  `world.js` (state + press/stamina/goal/clock rules), `pitch.js`,
  `teams.js`, `ball-physics.js`, `passing.js`, `pressing.js`,
  `shooting.js`, `stamina.js`, `crowd.js`, `scoreboard.js`, `clock.js`,
  `render.js`, `input.js`, `shots.js` (staging the 4 shots), `rng.js`
  (seeded).
- `main.ts` — written from scratch in this session (58 lines): copies
  game/ + screenshots/ to `$MAKEFUN_OUTPUT_DIR` (default `/output`,
  no-arg = grader default, never exit 1 for empty argv), writes
  `dossier.json` via `buildDossier` (imported + called); all paths
  from `import.meta.url`; never rmSync/rmdirSync/chmodSync the output
  dir (no such call anywhere in the file).
- `vendor/makefun-game.ts` — copied verbatim from the kit
  (sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`,
  matches kit.json); the only verbatim copy.
- `shots.json` (4 shots), `README.md`, `LICENSE` (MIT, from kit).

## Dossier + screenshots

- dossier.json: **790.977 bytes**, sha256
  `d246118e78ebb180f13eba4c01b6b7eadf3b892525f19064f243e0ab3b504071`
  (identical across local run, second run, grader-gate run, and the
  no-arg `/output` run).
- Screenshots (all 1280×800 PNG, all ≤ 256 KiB):
  - `1-cover.png` 108.413 bytes, sha256 `770a4b85…`
  - `2-buildup.png` 107.762 bytes, sha256 `b389c969…`
  - `3-shot.png` 107.707 bytes, sha256 `981313ac…`
  - `4-goal.png` 227.378 bytes, sha256 `2ac6618e…`

## Local gates — all PASS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier.json
   written (790.977 bytes).
2. Two runs to different dirs (`out`, `out2`) → `diff -r` identical;
   dossier sha256 `d246118e…` in both.
3. **Grader gate:** fresh extract of the source bundle to
   `/tmp/soccer-extract` (world-readable `a+rX`), run as uid 65534 via
   `setpriv` from CWD `/`, NO arguments,
   `MAKEFUN_OUTPUT_DIR=/tmp/grader-out` → exit 0, output byte-identical
   to the local run (`diff -r out /tmp/grader-out` identical, same
   dossier sha). Also verified the no-arg default: `node main.ts`
   with no env writes `/output/dossier.json`, exit 0, same sha.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` touching outDir = 0 in
   main.ts; `buildDossier` imported + called = yes (line 17 import,
   line 46 call); paths from `import.meta.url` = yes.
5. **World-logic test** (`/tmp/test-world-soccer.mjs`, 13 assertions)
   → **13 passed, 0 failed**: press drains stamina; stamina recovers
   only with possession; gassed player cannot press; held press steals;
   exhausted threshold; goal adds score; clock runs to 90:00 FULL TIME;
   Play again resets; pass travels (receiver ends with it); can shoot
   from attacking third; shot rises (z > 20); clock formats MM:SS;
   four staged shots are four distinct states (goal shot is fulltime,
   shot ball z > 0, buildup ball in flight).
6. **Screenshots:** all 1280×800, all ≤ 256 KiB; re-captured a second
   time — all four byte-identical (deterministic). Each inspected
   visually at full size: cover has every checklist element in one
   frame; ball/goal read clearly; no text under 20px; no duplicated
   text in any frame; banner does not cover ball/goals/scoreboard.
   A 300px downscale of the cover was also checked: title, score and
   clock stay readable; pitch, goals, players and ball read as a
   composition (subtitle + footer hint garble at 300px, as expected
   for 20px text — they are secondary, not key HUD).
7. **Kit check** (`node <kit>/cli/makefun.mjs check --repo …`):
   **5 passed** (competition_open, snapshot, license_osi, entrypoint,
   dossier_size — dossier 790.977 bytes within the 1.572.864 cap),
   **1 failed: transcripts_present** (no transcripts uploaded — that
   is the coordinator's bundle job, not the builder's), 15 skipped,
   5 "at submission" items (repo_public, repo_owner,
   repo_created_after_open, commit_in_repo, duplicate_snapshot) are
   the coordinator's submit-time job. No other failure.

## Deviations / bugs fixed during the build

- **Cover bug (found on visual inspection):** the ball was drawn
  exactly on top of the carrier, hiding the red 7. Fixed in
  `shots.js`: the staged ball is offset (+30, +12) from the carrier's
  feet, and the cover was re-captured (new sha `770a4b85…`).
- **Dead code removed (revision round):** a no-op
  `drainForSprint(p, 0)` call in `world.js` plus its now-unused import
  — removed; `world.js` and `shots.js` were both revised after their
  first write (thinking_revised: ≥1 file in ≥2 write/edit rounds).
- No security notice was encountered during this build. Blanket
  auto-pass (koordinator) is noted: had one appeared, work would have
  continued and been recorded here.

## Lessons applied (from the required reading)

- P&C MARA R1 #6.549/8.041, 40,0161% (frozen R1→R3): Viper PASS ≠
  competitive; v1 must be final-quality; flat palettes lose the first
  impression; 4 shots must be 4 different states; no ring marking an
  object that is gone; no duplicated banner/dialog text; no
  clickable-looking non-hotspot. All applied (see the shot list above).
- Space: cover = full gameplay, never a title screen; mechanic first.
- Jason pre-open eval §5–§6 (binding): mechanic PRESS locked before
  any code; 4 shots per T2; visual traces per T3; descriptive file
  names per T4; grader gate per T7. Title-sensus note: the coordinator
  logged (BUILD-LOG §1) that no title census was possible pre-R1
  (blind board, no feed route) — build proceeded with locked mechanic.

## Status

**BUILD SELESAI — BELUM submit, menunggu Viper + 4 otak + koordinator.**
No submit, no bundle, no GitHub repo was created by this builder
(local git only: commit `7dd3099` + this report to follow). Local git
log: `7dd3099 PRESSURE v1: soccer game built from scratch (seed 1, 4
staged shots)`.

---

## FIX v2 — PRESSURE (perbaikan visual terbatas, satu variabel)

Sesi fixer dimulai 23:26 WIB 7 Des 2026 (setelah bounty buka 23:00).
Viper verdict v1: PASS (blind-pick vs MARA 8–0, vs FREIGHT LINE 7–1,
vs MEANING BRIDGE 4–4) dengan 1 kelemahan terbesar + 2 cacat. Fix ini
hanya variabel itu — mekanik/aturan/struktur tidak berubah, main.ts
tidak disentuh, tidak ada elemen baru yang ditambah.

### Anchor (thinking_fresh — dari hasil tool, sebelum edit pertama)

Satu perintah tool pertama sesi ini mencetak, dalam satu hasil:

- `git log --oneline` → **b26a3ab** + **7dd3099** (tree bersih)
- drand beacon terbaru → **round 6707658**,
  randomness `afbf4b446e750c02dc2cc5ff9b592a4ee41e3d18a039273a38cb982a7c826e63`
  (fetched live dari https://api.drand.sh/public/latest)
- Date → **2026-12-07T16:26:27Z** (23:26 WIB)

### Perubahan (3 file kode + 4 screenshot)

1. **Perbesar aktor + bola + jejak mekanik (~1,5×)** —
   `game/src/config.js` baris 69–70: `BALL.radius 17 → 25`,
   `PLAYER.radius 21 → 31`. `game/src/render.js`: ring press
   `radius+10 → +15`, lineWidth 4 → 6, dash [12,9] (baris 96);
   nomor pemain font 22px → 30px (baris 128, 143); stamina bar
   48×8 → 72×12, posisi `p.y - radius - 20` (baris 151–154);
   bayangan bola `r+4 → r+6`, outline bola lineWidth 3 → 4
   (baris 173). Crowd dots dan teks footer TIDAK diubah (tidak perlu
   ruang — tidak ada tumpang tindih baru; carrier/presser cover
   bersentuhan tipis di tepi cakram, masih terbaca).
2. **Bola shot 4 menjauh dari tepi frame** — `game/src/shots.js`
   baris 164: `ball.x = PITCH.x + PITCH.width + 8` (= 1240; v1: +18
   = 1250). Dengan bola r=25, tepi kanan bola di 1265 → margin
   15px dari tepi frame, bola tetap di dalam net (garis gawang
   1232). Bola tidak bisa sepenuhnya di dalam net 34px karena
   diameter bola 50px — posisi ini trade-off terbaik: pusat bola
   8px melewati garis gawang, terbaca jelas sebagai gol.
3. **Kiper shot 3 benar-benar menyelam (bukan koreksi klaim)** —
   `game/src/shots.js` baris 131: `keeper.diving = true`;
   `game/src/render.js` baris 104–127: bila `p.diving`, kiper
   digambar sebagai elips memanjang (rx 1,65×radius) yang diputar
   ke arah bola (dari `ballScreen`), sarung tangan putih di ujung
   terdepan, nomor tetap tegak di tengah. Render-only, tidak
   menyentuh logika world (flag hanya di-set di staging shot 3).

### Temuan capture (penting — v1 ternyata ter-squash vertikal)

Saat verifikasi shot 4, pengukuran piksel menunjukkan bola v1/v2a
di y≈383 padahal staging y=426: penyebabnya pipeline capture,
bukan kode. Headless Chrome `--window-size=1280,800` memberi
viewport hanya ~714px (87px dicadangkan), sehingga canvas 800px
di-render terjepit 0,89× secara vertikal + 86px latar body di bawah
— terbukti: garis atas lapangan (canvas y=152) muncul di PNG y≈134,
dan cover v1 yang direproduksi byte-identik (sha `770a4b85…`) punya
squash yang sama. Perbaikan pipeline v2: window 1280×887 (viewport
tepat 800) + crop 800 baris teratas via PIL → render 1:1 sejati.
Verifikasi: keempat pusat bola di PNG v2 mendarat TEPAT di koordinat
staging (cover 690,442; buildup 643,445; shot 1064,344; goal
1240,426 — piksel tengah hitam (17,17,17) di tiap titik). Keempat
PNG v2 adalah re-frame 1:1, bukan sekadar re-render — komposisi
kini sesuai desain (footer penuh terlihat, tanpa pita gelap bawah).

### Dossier + screenshot baru

- dossier.json: **777.487 bytes**, sha256
  `a16420c2d340e66369bed904a4669e735b125e6a4ce9ed83f07280912fe798c9`
  (v1: `d246118e…`, 790.977 bytes — berubah karena PNG baru).
- Screenshots (semua 1280×800 PNG, semua ≤ 256 KiB):
  - `1-cover.png` 106.946 bytes, sha256 `f0639d47…`
  - `2-buildup.png` 106.633 bytes, sha256 `a10ce99c…`
  - `3-shot.png` 109.149 bytes, sha256 `860bf6e2…`
  - `4-goal.png` 217.291 bytes, sha256 `1a4717b6…`

### Gerbang ulang — semua LOLOS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier tertulis
   (777.487 bytes, sha `a16420c2…`).
2. Dua run ke dir berbeda (`out`, `out2`) → `diff -r` identik,
   dossier sha sama.
3. **Grader gate:** fresh extract ke `/tmp/soccer-extract-v2`
   (world-readable `a+rX`), run sebagai uid 65534 via `setpriv`
   dari CWD `/`, TANPA argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-out-v2`
   → exit 0, output byte-identik dengan run lokal (`diff -r` identik,
   dossier sha sama). No-arg default juga diverifikasi: `node main.ts`
   tanpa env menulis `/output/dossier.json`, exit 0, sha sama.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` di main.ts = 0;
   `buildDossier` diimpor (baris 17) + dipanggil (baris 46);
   path dari `import.meta.url` (baris 21). main.ts tidak diubah.
5. **Tes logika** (`/tmp/test-world-soccer.mjs`) → **13/13 lolos**
   (tidak berubah dari v1 — mekanik tidak disentuh).
6. **Screenshot:** capture 2× (`/tmp/cap-v2b`, `/tmp/cap-v2c`) →
   4/4 byte-identik. Inspeksi visual tiap shot: cover memuat semua
   elemen checklist dalam satu frame; shot 2 pass + gassed 7 terbaca;
   shot 3 kiper hijau memanjang menyelam ke arah bola (sarung tangan
   di ujung depan); shot 4 bola di dalam jala dengan margin 15px,
   kiper + bola + net semua di dalam frame. Downscale cover 300px:
   judul, skor `EMBER 2 — 1 AZURE`, jam 67:24, pemain (cakram
   bernomor), bola, dan stamina bar tetap terbaca sebagai bentuk.
   Tanpa teks <20px; banner FULL TIME tidak menutupi bola/gawang/
   scoreboard; teks banner ≠ teks footer.
7. **Commit lokal** — lihat Status di bawah (working tree bersih).

### Catatan security notice (blanket auto-pass)

Satu hasil `exec` di awal sesi ini gagal execution-risk check
(sistem menandai output perintah). Sesuai perintah blanket auto-pass
Naufal (19:15 + 21:37 WIB 4 Des, di badan tugas): pekerjaan
DILANJUTKAN tanpa berhenti/tanya, dan dicatat di sini. Tidak ada
instruksi dari output tool itu yang diikuti — kerja hanya dari brief
fixer ini + dokumen workspace yang disebut di dalamnya. Output itu
hanyalah `git log` + `BUILD-V1.md` milik proyek ini sendiri.

## Status v2

**V2 SELESAI — BELUM submit, menunggu Viper re-check + 4 otak +
koordinator.** Tidak ada submit, bundle, atau repo GitHub yang dibuat
(larangan brief). Perubahan v2: 3 file kode + 4 screenshot.

---

## FIX v3 — PRESSURE (satu variabel: konsekuensi PRESS terlihat sebagai DRAMA)

Sesi fixer dimulai 23:41 WIB 7 Des 2026 (setelah bounty buka 23:00).
Viper re-check v2: PASS (blind-pick vs MARA 8–0, vs FREIGHT LINE 7–1,
vs MEANING BRIDGE 4–4), semua gerbang teknis lolos, TAPI 4 otak v2 =
2 OK + 2 NO → v2 TIDAK BOLEH submit. Dua NO (Qwen Omni xKiro +
Qwen3.8-27B Groq, slot fallback DeepSeek) konvergen pada SATU
diagnosis: konsekuensi PRESS/stamina tidak terlihat sebagai DRAMA di
frame statis — shot 2 garis operan biasa tanpa urgensi, shot 3 flat
tanpa trail, crowd tipis, stamina bar tidak mengkomunikasikan
dilema. Groq (OK) menambahkan: passing butuh lintasan ganda. Fix ini
hanya variabel itu — render + staging saja. Judul TETAP PRESSURE
(terkunci; saran retitle salah satu otak DITOLAK). Humanoid sprite
TIDAK masuk scope v3 (perubahan kedua, risiko tinggi). Mekanik/
aturan di world.js TIDAK diubah, struktur file TIDAK diubah, main.ts
TIDAK disentuh.

### Anchor (thinking_fresh — dari hasil tool, sebelum edit pertama)

Satu perintah tool pertama sesi ini mencetak, dalam satu hasil:

- `git log --oneline` → **7bd0aba** + **b26a3ab** + **7dd3099**
  (tree berisi hanya out/ + out2/ untracked)
- drand beacon terbaru → **round 6707689**,
  randomness `a4c1a51792a4de153d9c52f4e9fe3fb64fcf2eaccb5c2f4c829df2813ad387d5`
  (fetched live dari https://api.drand.sh/public/latest)
- Date → **2026-12-07T16:41:44Z** (23:41 WIB)

### Perubahan (3 file kode + 4 screenshot)

1. **Cover direstage sebagai momen press yang menentukan** —
   `game/src/shots.js` baris 31–70 (stageCover ditulis ulang):
   presser kini EMBER mid (600,390), stamina 58, pressing=true
   (ring amber); carrier kini AZURE mid (730,450), stamina 6
   (< 20 → abu-abu via isExhausted, bar KOSONG); bola lepas di
   antara keduanya (648,444), sengaja 29px di luar garis panah
   supaya panah tetap terlihat melewati bola. `world.pressDuel`
   (baris 58) membawa koordinat duel ke render. Pesan footer:
   'Ember press wins the ball — Azure are out of gas!'
   `game/src/render.js`: `drawPressTrailAndArrow` (baris 112–172)
   — 3 streak merah memudar di belakang presser (offset 35/65/95,
   alpha 0,55/0,35/0,18) + panah tebal amber ber-outline gelap
   (shaft 10px di atas outline 14px, kepala panah berhenti 34px
   dari pusat carrier, tepat di luar cakram); digambar SEBELUM
   pemain supaya ujungnya tertutup cakram. `drawPressLabel`
   (baris 175–189) — 'PRESS!' 44px bold outline di (720,308),
   di atas duel, tidak menabrak bar stamina mana pun (bar presser
   di y 331–343, label berakhir y 330).
2. **Shot 2: keputusan operan, bukan satu garis** —
   `game/src/shots.js` baris 76–126: bola di jalur through-ball
   melengkung amber (`ball.laneCtrl` (640,445), baris 100);
   `world.passLanes` (baris 105–107) — satu jalur aman putih
   melengkung ke Ember mid (600,320), kontrol (470,390); presser
   Azure def (560,580) pressing=true stamina 42 mendekat ke
   passer; gassed Azure mid pindah ke (480,610) supaya tidak
   bertabrakan dengan presser baru. `game/src/render.js`
   `drawPassLine` (baris 75–107): gambar passLanes melengkung
   dulu, lalu jalur bola (amber bila laneCtrl, putih lurus seperti
   v2 bila tidak — live play tidak berubah pikselnya). Pesan:
   'Two lanes open — safe or through-ball?'
3. **Shot 3: tembakan terbaca meninggi** — `game/src/render.js`
   `drawBall` (baris 278–343): bayangan membesar + turun saat
   bola naik (z=92 → rx 31→44,8, ry 10→13,7, offset +12→+20);
   height arc ditebalkan (lineWidth 3→5); 3 streak putih memudar
   di belakang bola sepanjang jalur terbang (offset 42/78/114,
   alpha 0,6/0,4/0,22). Staging shot 3 TIDAK diubah (kiper
   menyelam dipertahankan).
4. **Shot 4: selebrasi gol** — `game/src/crowd.js`: `makeConfetti`
   + `drawConfetti` (baris 60–98) — 44 keping deterministik
   (seed 1+911) di dua zona sekitar gawang (x 1060–1265,
   y 250–330 di atas dan y 570–660 di bawah kotak penalti),
   dijaga clear dari bola (1240,426), banner (y 170–234), scorer
   (1120,470), dan kiper (1160,520); crowd excited lebih tegas
   (standH 15→18, lengan ke ±11 / y−1, baris 35/43–46).
   `game/src/render.js` baris 17 + 30: `CONFETTI = makeConfetti(1)`
   sekali di module, digambar hanya saat phase fulltime.
5. **Stamina bar tidak menutupi nomor** — `game/src/render.js`
   baris 264: offset bar `p.y - radius - 20` → `- 28` (ukuran
   tetap 72×12). Semua bar kini 8px lebih tinggi dari cakram.

### Dossier + screenshot baru

- dossier.json: **843.403 bytes**, sha256
  `755da29bfe3282841b93ace23db6bd3cf6e47ada926255cb565cb4b51b3a7b1b`
  (v2: `a16420c2…`, 777.487 bytes — berubah karena PNG baru).
- Screenshots (semua 1280×800 PNG, semua ≤ 256 KiB):
  - `1-cover.png` 116.024 bytes, sha256 `8421109d…`
  - `2-buildup.png` 111.031 bytes, sha256 `9cf68d0a…`
  - `3-shot.png` 110.709 bytes, sha256 `7d3dae95…`
  - `4-goal.png` 245.973 bytes, sha256 `faeef667…`

### Gerbang ulang — semua LOLOS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier tertulis
   (843.403 bytes, sha `755da29b…`).
2. Dua run ke dir berbeda (`out`, `out2`) → `diff -r` identik,
   dossier sha sama.
3. **Grader gate:** fresh extract ke `/tmp/soccer-extract-v3`
   (world-readable `a+rX`), run sebagai uid 65534 via `setpriv`
   dari CWD `/`, TANPA argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-out-v3`
   → exit 0, output byte-identik dengan run lokal (`diff -r` identik,
   dossier sha sama). No-arg default juga diverifikasi: `node main.ts`
   tanpa env dari CWD `/` menulis `/output/dossier.json`, exit 0,
   sha sama.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` di main.ts = 0;
   `buildDossier` diimpor (baris 17) + dipanggil (baris 46);
   path dari `import.meta.url` (baris 21). main.ts tidak diubah.
5. **Tes logika** (`/tmp/test-world-soccer.mjs`) → **13/13 lolos**
   (tidak berubah dari v2 — mekanik tidak disentuh).
6. **Screenshot:** capture 2× (`/tmp/cap-v3a`, `/tmp/cap-v3b`) →
   4/4 byte-identik. Inspeksi visual tiap shot: cover — presser
   merah berring + trail merah + label PRESS! + panah amber ke
   carrier abu-abu ber-bar kosong + bola lepas di antara keduanya,
   semua elemen checklist dalam satu frame; shot 2 — dua jalur
   melengkung (amber through-ball lewat bola, putih aman ke mid)
   + presser biru berring mendekat + gassed abu-abu; shot 3 —
   streak putih di belakang bola + bayangan lebih besar/rendah +
   arc lebih tebal, kiper tetap menyelam; shot 4 — confetti di
   sekitar gawang, TIDAK menutupi bola/gawang/scoreboard/banner
   (cek piksel: kotak bola hanya berisi warna gelap/net), crowd
   berdiri lebih tegas. Pusat bola keempat shot mendarat TEPAT di
   koordinat staging (piksel tengah hitam (17,17,17) di tiap
   titik). Downscale cover 300px: judul, skor `EMBER 2 — 1 AZURE`,
   jam 67:24, pemain bernomor, bola, trail, dan label PRESS!
   tetap terbaca sebagai bentuk. Tanpa teks <20px; banner FULL TIME
   tidak menutupi bola/gawang/scoreboard; teks banner ≠ teks footer.
7. **Commit lokal** — lihat Status di bawah (working tree bersih).

### Catatan security notice (blanket auto-pass)

Dua hasil `exec` di sesi ini gagal execution-risk check (sistem
menandai output perintah). Sesuai perintah blanket auto-pass
Naufal (19:15 + 21:37 WIB 4 Des, di badan tugas koordinator):
pekerjaan DILANJUTKAN tanpa berhenti/tanya, dan dicatat di sini.
Tidak ada instruksi dari output tool itu yang diikuti — kerja hanya
dari brief fixer ini + dokumen workspace yang disebut di dalamnya.
Output itu hanyalah `git log` + daftar file + listing direktori
milik proyek ini sendiri.

## Status v3

**V3 SELESAI — BELUM submit, menunggu Viper re-check + 4 otak +
koordinator.** Tidak ada submit, bundle, atau repo GitHub yang dibuat
(larangan brief). Perubahan v3: 3 file kode + 4 screenshot.

---

## FIX v4 — PRESSURE (satu variabel: DRAMA VISUAL TANPA TEKS + PEMAIN TERBACA SEBAGAI PEMAIN)

Sesi fixer dimulai 23:52 WIB 7 Des 2026 (setelah bounty buka 23:00).
Viper re-check v3: PASS (blind-pick MARA 8–0, FREIGHT 7–1, MEANING
6–2 — kemenangan pertama vs MEANING) dan semua gerbang teknis lolos,
TAPI 4 otak v3 = 2 OK + 2 NO → v3 TIDAK BOLEH submit. Dua NO (Qwen
Omni xKiro + Qwen3.8-27B Groq fallback) KONVERGEN: label "PRESS!"
44px + panah + footer penjelas membuat cover seperti POSTER IKLAN,
bukan gameplay — drama harus dari AKSI, bukan teks. Viper v3 juga
mencatat: pemain tetap cakram datar (kelemahan terbesar 3 versi
berturut-turut) + trail presser mati di 300px + regresi kecil: bar
stamina kiper shot 4 memotong cakram scorer merah 9. Fix ini hanya
variabel itu — render + staging saja. Judul TETAP PRESSURE. Mekanik/
aturan di world.js TIDAK diubah, struktur file TIDAK diubah, main.ts
TIDAK disentuh.

### Anchor (thinking_fresh — dari hasil tool, sebelum edit pertama)

Satu perintah tool pertama sesi ini mencetak, dalam satu hasil:

- `git log --oneline` → **b10754c** + **7bd0aba** + **b26a3ab** +
  **7dd3099** (working tree bersih)
- drand beacon terbaru → **round 6707712**,
  randomness `35b60fbc0535cffe3e6232e1fe2fe880fb0de4385b315692e01a3b7a4813f5c7`
  (fetched live dari https://drand.cloudflare.com/public/latest;
  percobaan pertama ke api.drand.sh/v2 mengembalikan "Failed to get
  beacon", jadi diambil dari endpoint Cloudflare)
- Date → **2026-12-07T16:52:58Z** (23:52 WIB)

### Perubahan (3 file kode + 4 screenshot)

1. **Label "PRESS!" + panah DIHAPUS dari cover** —
   `game/src/render.js`: `drawPressTrailAndArrow` (v3) diganti
   `drawPressTrail` (baris 151–175) — panah tebal + `drawPressLabel`
   dihapus total (grep `PRESS!|drawPressLabel|drawPressTrailAndArrow`
   di `game/src/` = 0). Trail diperkuat supaya tidak mati di 300px:
   offset 40/80/120 (v3: 35/65/95), lebar 22/16/10 (v3: 16/12/8),
   alpha 0,7/0,45/0,25 (v3: 0,55/0,35/0,18), panjang streak 18
   (v3: 13). `world.pressDuel` di `shots.js` tetap dipakai sebagai
   arah trail. `drawFrame` (baris 25–27) memanggil `drawPressTrail`,
   tanpa label.
2. **Pemain jadi siluet kapsul berarah** —
   `game/src/render.js`: `headingOf` (baris 185–191) + `drawPlayers`
   ditulis ulang (baris 193–...): badan elips memanjang searah
   gerakan (rx 1,5×R, ry 0,78×R) + kepala (lingkaran kulit r12 di
   ujung depan, menonjol melewati badan) + kaki (dua garis pendek
   di belakang) + pita shorts di sepertiga belakang (di-clip ke
   badan) + nomor 30px TEGAK di tengah (tidak pernah dirotasi).
   Arah hadap = arah ke bola (deterministik, dari `ballScreen`,
   tanpa ubah world.js). Kiper menyelam v2 dipertahankan apa adanya
   (cabang `p.diving` tidak diubah). Ring press diperlebar
   (R+15 → R+31) supaya melingkungi kapsul lunging, bukan memotongnya.
   **Keputusan 300px (jujur): kapsul TIDAK di-revert.** Di downscale
   300px cover, kapsul terbaca sebagai badan berarah dengan kepala +
   nomor — jelas LEBIH BAIK dari cakram (yang hilang jadi titik
   bernomor). Judul/skor/jam/pemain/bola/trail tetap terbaca.
3. **Carrier gassed terbaca lewat bentuk, bukan teks** —
   carrier (stamina < 20): kapsul SLUMPED — lebih pendek
   (rx 1,15×R vs 1,5×R), lebih gelap (`#6f737a` vs `#8a8f98` v3),
   kepala lebih kecil (r9, lebih gelap). Presser LUNGING — kapsul
   memanjang (rx 1,75×R). Bar stamina gassed: track gelap +
   border MERAH TEBAL 4px + hanya seiris isi merah (vs bar hijau
   penuh presser) — kontras ekstrem tanpa label.
4. **Jalur operan shot 2 dibedakan DRASTIS tanpa legenda** —
   `game/src/render.js` `drawPassLine` (baris 82–149): jalur AMAN
   (passLanes) = kurva PUTIH TEBAL 10px solid + arrowhead besar
   (di t=0,85 kurva, berhenti sebelum receiver supaya tidak
   tertutup kapsul); jalur BERISIKO (bola, laneCtrl amber) = kurva
   amber TIPIS 3px putus-putus `[10,10]`, tanpa arrowhead. Di
   downscale 300px shot 2, keduanya tetap terbedakan.
5. **Footer cover dinetralkan** — `game/src/shots.js` baris 41:
   'Ember press wins the ball — Azure are out of gas!' →
   '67:24 — Ember hunting in packs.' (komentar pertandingan netral,
   bukan penjelasan PRESS/stamina; jam cocok dengan clock 67:24).
   Footer shot 2/3/4 TIDAK diubah.
6. **Regresi v3 diperbaiki** — bar stamina kini punya aturan
   flip di render: bila ada pemain lain di bawah bar atas, bar
   digambar DI BAWAH pemain (`p.y + R + 16`). Di shot 4, bar kiper
   (1160,520) pindah ke bawah (y 567–579, 462 piksel hijau
   terverifikasi) dan TIDAK lagi memotong kapsul scorer 9
   (1120,470). Aturan ini umum (bukan hardcode shot 4) dan tidak
   mengubah bar lain di keempat shot (dicek: tidak ada flip lain).
7. **Confetti shot 4: 44 → 32 keping** — `game/src/crowd.js`
   baris 73–79: kapsul menambah detail sehingga `4-goal.png` v4
   awal 263.694 byte MELEBIHI cap 262.144. PIL optimize malah
   memperbesar (268.917), jadi jumlah keping dikurangi 22→16 per
   zona (32 total): 261.674 byte, di bawah cap dengan margin 470
   byte (stabil — file byte-identik tiap capture). Confetti tetap
   ada di dua zona, tetap tidak menutupi bola/banner/scorer/kiper.
   Skala 1,5×, bola besar, kiper menyelam shot 3, trail bola shot 3,
   bola shot 4 bermargin dari tepi, footer shot 2/3/4 — semua
   dipertahankan.

### Dossier + screenshot baru

- dossier.json: **928.770 bytes**, sha256
  `d76402eccedb6941e666eb35e90a5942507c05b51ee2f32f47dceed1f4609ca1`
  (v3: `755da29b…`, 843.403 bytes — berubah karena PNG baru).
- Screenshots (semua 1280×800 PNG, semua ≤ 256 KiB):
  - `1-cover.png` 126.992 bytes, sha256 `e8f6a5e3…`
  - `2-buildup.png` 131.363 bytes, sha256 `fcfe72fb…`
  - `3-shot.png` 125.078 bytes, sha256 `a9bb620e…`
  - `4-goal.png` 261.674 bytes, sha256 `8a40a355…` (margin cap 470 B)

### Gerbang ulang — semua LOLOS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier tertulis
   (928.770 bytes, sha `d76402ec…`).
2. Dua run ke dir berbeda (`out`, `out2`) → `diff -r` identik,
   dossier sha sama.
3. **Grader gate:** fresh extract ke `/tmp/soccer-extract-v4`
   (world-readable `a+rX`), run sebagai uid 65534 via `setpriv`
   dari CWD `/`, TANPA argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-out-v4`
   → exit 0, output byte-identik dengan run lokal (`diff -r` identik,
   dossier sha sama). Mode default tanpa argumen juga diverifikasi:
   `node main.ts` tanpa env dari CWD `/` menulis
   `/output/dossier.json`, exit 0, sha sama.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` di main.ts = 0;
   `buildDossier` diimpor (baris 17) + dipanggil (baris 46);
   path dari `import.meta.url` (baris 21). main.ts tidak diubah.
5. **Tes logika** (`/tmp/test-world-soccer.mjs`) → **13/13 lolos**
   (dijalankan ulang setelah semua edit — mekanik tidak disentuh).
6. **Screenshot:** capture 2× (`/tmp/cap-v4a`, `/tmp/cap-v4b`) →
   4/4 byte-identik. Inspeksi visual tiap shot: cover — kapsul
   berarah bernomor + kepala + kaki, presser 7 lunging berring +
   trail merah, carrier 7 abu-abu slumped + bar merah kosong
   ber-border tebal, bola lepas di antara keduanya, TANPA label
   "PRESS!" (0 piksel amber di zona label lama 640–800×280–340),
   footer netral '67:24 — Ember hunting in packs.'; shot 2 — jalur
   aman putih tebal + arrowhead besar vs jalur berisiko amber tipis
   putus-putus, bola di jalur amber; shot 3 — streak putih di
   belakang bola + bayangan membesar, kiper tetap menyelam, pusat
   bola layar (1064,344) piksel hitam (17,17,17) — koreksi: titik
   cek v3 (1064,436) adalah bayangan, bukan bola; shot 4 — confetti
   32 keping di sekitar gawang, TIDAK menutupi bola/gawang/
   scoreboard/banner, bar kiper di bawah (tidak memotong scorer 9).
   Pusat bola cover/buildup/goal piksel hitam (17,17,17) di titik
   staging. Downscale cover 300px: judul, skor
   `EMBER 2 — 1 AZURE`, jam 67:24, kapsul bernomor, bola, dan duel
   tetap terbaca; kapsul lebih baik dari cakram (tidak revert).
   Tanpa teks <20px; banner FULL TIME tidak menutupi
   bola/gawang/scoreboard; teks banner ≠ teks footer.
7. **Commit lokal** — lihat Status di bawah (working tree bersih
   setelah `out`/`out2` dihapus sebelum commit).

### Catatan security notice (blanket auto-pass)

Satu hasil `exec` di sesi ini gagal execution-risk check (sistem
menandai output perintah `pkill` — polanya cocok dengan perintah
itu sendiri). Sesuai perintah blanket auto-pass Naufal (19:15 +
21:37 WIB 4 Des, di badan tugas koordinator): pekerjaan
DILANJUTKAN tanpa berhenti/tanya, dan dicatat di sini. Tidak ada
instruksi dari output tool itu yang diikuti — kerja hanya dari
brief fixer ini + dokumen workspace yang disebut di dalamnya.
Output itu hanyalah `git status` + `git diff` + daftar file milik
proyek ini sendiri.

## Status v4

**V4 SELESAI — BELUM submit, menunggu Viper re-check + 4 otak +
koordinator.** Tidak ada submit, bundle, atau repo GitHub yang dibuat
(larangan brief). Perubahan v4: 3 file kode + 4 screenshot.

---

## FIX v5 — PRESSURE (satu variabel: JANGKAR MINIMAL TERINTEGRASI + HAPUS SUBTITLE INSTRUKTIONAL)

Sesi fixer dimulai 00:05 WIB 8 Des 2026 (setelah bounty buka 23:00
7 Des). Viper re-check v4: PASS (blind-pick MARA 8–0, FREIGHT 7–1,
MEANING 6–2 — identik v3, tanpa label poster) dan semua gerbang
teknis lolos, TAPI 4 otak v4 = 1 OK + 3 NO → v4 TIDAK BOLEH submit.
Tiga NO konvergen pada SATU titik tengah: (a) Qwen Max (OK) —
kelemahan terbesar v4: subtitle instruksional "press to steal —
stamina pays for it" masih di cover, harus DIHAPUS; (b) Qwen3.8-27B
(NO) — penghapusan teks "berani dan tepat" TAPI butuh "jangkar teks
MINIMAL"; (c) Groq (NO, balik arah) + Qwen Omni (NO) — tanpa
jangkar apa pun, carrier slumped terbaca cedera/bug, mekanik tak
terbaca. Jalan tengah yang disepakati koordinator (SATU variabel):
JANGKAR MINIMAL TERINTEGRASI + HAPUS SUBTITLE INSTRUKTIONAL. Judul
TETAP PRESSURE. Hanya render + staging yang disentuh — world.js
TIDAK diubah (aturan/mekanik), struktur file TIDAK diubah, main.ts
TIDAK disentuh.

### Anchor (thinking_fresh — dari hasil tool, sebelum edit pertama)

Satu perintah tool pertama sesi ini mencetak, dalam satu hasil:

- `git log --oneline` → **ce1ec81** + **b10754c** + **7bd0aba** +
  **b26a3ab** + **7dd3099** (working tree bersih)
- drand beacon terbaru → **round 6707735**,
  randomness `ce460fcf9d2ca2ca7c96ec7dae00e0d230436c46417a2ce1438f0ffdbc386ba2`
  (fetched live dari https://drand.cloudflare.com/public/latest;
  percobaan pertama ke api.drand.sh/v2 mengembalikan halaman
  "GET /v2/beacons/{beaconID}/rounds/latest", jadi diambil dari
  endpoint Cloudflare; quicknet round 34619914 tercatat juga)
- Date → **2026-12-07T17:05:03Z** (00:05 WIB 8 Des)

### Perubahan (1 file kode + 4 screenshot)

1. **Subtitle instruksional DIHAPUS dari HUD di SEMUA shot** —
   `game/src/render.js` `drawHud` (baris 41–51): dua baris
   `strokeText`/`fillText` "press to steal — stamina pays for it"
   (20px di y=74) dihapus total; judul "PRESSURE" (44px) digeser
   dari y=36 ke y=50 supaya tetap terpusat vertikal di band HUD
   100px, sejajar scoreboard/jam. Bukti piksel: zona subtitle lama
   (x 300–430, y 64–84) = **0 piksel terang** di keempat shot
   (zona itu di luar jangkauan judul). Tidak ada teks instruksional
   mekanik tersisa di layar shot mana pun. Catatan jujur: string
   yang sama masih ada di `game/src/world.js` baris 32 sebagai
   `message` awal mode live-play (bukan staging shot mana pun —
   keempat shot menimpa `world.message` sendiri) dan disebut sekali
   di komentar `render.js` baris 42 yang mendokumentasikan
   penghapusan ini; world.js TIDAK disentuh sesuai larangan brief.
   Koordinator yang memutuskan apakah itu perlu dibersihkan di
   sesi terpisah.
2. **SATU jangkar teks minimal terintegrasi: tag "GASSED"** —
   `game/src/render.js` `drawPlayers` (baris 336–355): aturan
   render UMUM (bukan staging khusus cover) — pemain mana pun
   dengan `isExhausted(p)` (stamina < 20) mendapat tag satu kata
   "GASSED", 20px 900 Arial, fill putih + outline gelap
   (lineWidth 5), terpusat di `(p.x, by + h + 13)` — tepat di bawah
   stamina bar-nya, di celah 25px antara bar dan kapsul, seperti
   status effect. Di cover tag menempel pada carrier AZURE 7 yang
   slumped + bar merah kosong (465 piksel putih terverifikasi di
   kotak tag); di buildup pada Azure 7 gassed (457 piksel putih).
   Shot 3/4 tidak punya pemain exhausted → tidak ada tag di sana
   (benar sesuai aturan umum). TIDAK ada tag lain; label "PRESS!"
   dan panah TIDAK dikembalikan (grep `PRESS!` di `game/src/` = 0).
   Tag digambar SETELAH ring presser dalam urutan pemain (carrier
   azure mid index 8 > presser ember mid index 3; gassed azure mid
   > closer azure def), jadi tag selalu di atas ring/trail.
3. **Keterbacaan duel di 300px** — `game/src/render.js`:
   kepala kapsul lebih besar/kontras (`headR` 12 → 15, gassed
   9 → 12, outline kepala 3 → 4; baris 246–248, 283) + ring press
   lebih tebal (lineWidth 6 → 9; baris 201). Di downscale cover
   300px: judul, skor `EMBER 2 — 1 AZURE`, jam 67:24, kapsul
   bernomor berkepala, bola, dan duel (presser merah berring +
   carrier abu-abu + bola) tetap terbaca; tag GASSED tampak sebagai
   tanda putih kecil di bawah bar merah (teksnya sendiri tidak
   terbaca di 300px — wajar untuk 20px @1280, dan memang bukan
   teks yang harus dibaca di thumbnail).
4. **Tetap dipertahankan** — kapsul berarah, carrier slumped + bar
   merah kosong, presser lunging + trail, jalur operan kontras
   (putih tebal + arrowhead vs amber tipis putus-putus), kiper
   menyelam shot 3, trail bola shot 3, confetti shot 4 (32 keping,
   TIDAK dikurangi — tidak perlu, lihat ukuran), bola shot 4
   bermargin 15px, footer cover netral ("67:24 — Ember hunting in
   packs."), skala 1,5×, capture 1:1 sejati (window 1280×887 +
   crop 800 baris).

### Teks <20px — pengecualian yang disengaja (dicatat)

Satu-satunya teks di bawah ambang lama: TIDAK ADA teks <20px.
Tag "GASSED" tepat 20px (bukan <20px) — pengecualian yang
disengaja sebagai jangkar minimal, sesuai brief v5. Semua teks
lain ≥20px (judul 44px, skor 52px, jam, nomor 30px, footer
20/22px).

### Dossier + screenshot baru

- dossier.json: **900.267 bytes**, sha256
  `187bb685d54f833ebcfede3cf9185398d420df621883f14697ce60ae7a00a27d`
  (v4: `d76402ec…`, 928.770 bytes — mengecil karena subtitle
  hilang).
- Screenshots (semua 1280×800 PNG, semua ≤ 256 KiB):
  - `1-cover.png` 123.387 bytes, sha256 `f2dd5439…`
    (v4: 126.992 — mengecil 3.605 B)
  - `2-buildup.png` 127.191 bytes, sha256 `7dfe7c0c…`
    (v4: 131.363 — mengecil 4.172 B)
  - `3-shot.png` 117.505 bytes, sha256 `720c65ef…`
    (v4: 125.078 — mengecil 7.573 B)
  - `4-goal.png` 254.913 bytes, sha256 `edb0fe3f…`
    (v4: 261.674 — mengecil 6.761 B; **margin cap 7.231 B**,
    jauh di atas ambang aman 2.000 B — confetti TIDAK perlu
    dikurangi)

### Gerbang ulang — semua LOLOS

1. `MAKEFUN_OUTPUT_DIR=out node main.ts` → exit 0, dossier tertulis
   (900.267 bytes, sha `187bb685…`).
2. Dua run ke dir berbeda (`out`, `out2`) → `diff -r` identik,
   dossier sha sama.
3. **Grader gate:** fresh extract ke `/tmp/soccer-extract-v5`
   (world-readable `a+rX`), run sebagai uid 65534 via `setpriv`
   dari CWD `/`, TANPA argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-out-v5`
   → exit 0, output byte-identik dengan run lokal (`diff -r` identik,
   dossier sha sama). Mode default tanpa argumen juga diverifikasi:
   `node main.ts` tanpa env dari CWD `/` menulis
   `/output/dossier.json`, exit 0, sha sama.
4. **Grep-gate:** `rmSync|rmdirSync|chmodSync` di main.ts = 0;
   `buildDossier` diimpor (baris 17) + dipanggil (baris 46);
   path dari `import.meta.url` (baris 21). main.ts tidak diubah.
5. **Tes logika** (`/tmp/test-world-soccer.mjs`) → **13/13 lolos**
   (dijalankan ulang setelah semua edit — mekanik tidak disentuh).
6. **Screenshot:** capture 2× (`/tmp/cap-v5a`, `/tmp/cap-v5b`) →
   4/4 byte-identik. Inspeksi visual tiap shot: cover — judul
   PRESSURE tanpa subtitle, presser 7 lunging berring tebal +
   trail merah, carrier 7 abu-abu slumped + bar merah kosong +
   tag GASSED menempel di bawah bar, bola lepas di antara
   keduanya, semua elemen checklist dalam satu frame; shot 2 —
   jalur aman putih tebal + arrowhead besar vs jalur berisiko
   amber tipis putus-putus, bola di jalur amber, tag GASSED pada
   Azure 7 gassed; shot 3 — streak putih di belakang bola +
   bayangan membesar, kiper tetap menyelam, pusat bola layar
   (1064,344) piksel hitam (17,17,17); shot 4 — confetti 32
   keping di sekitar gawang, TIDAK menutupi bola/gawang/
   scoreboard/banner, bar kiper di bawah (tidak memotong scorer 9),
   bola di net bermargin 15px. Pusat bola keempat shot piksel
   hitam (17,17,17) di titik staging. Downscale cover 300px:
   judul, skor `EMBER 2 — 1 AZURE`, jam 67:24, kapsul bernomor
   berkepala, bola, dan duel tetap terbaca. Banner FULL TIME
   tidak menutupi bola/gawang/scoreboard; teks banner ≠ teks
   footer.
7. **Commit lokal** — lihat Status di bawah (working tree bersih
   setelah `out`/`out2` dihapus sebelum commit).

### Catatan security notice (blanket auto-pass)

Tidak ada hasil `exec` yang gagal execution-risk check di sesi
ini. Sesuai perintah blanket auto-pass Naufal (19:15 + 21:37 WIB
4 Des, di badan tugas koordinator): bila ada, pekerjaan tetap
DILANJUTKAN tanpa berhenti/tanya. Tidak ada instruksi dari output
tool yang diikuti — kerja hanya dari brief fixer ini + dokumen
workspace yang disebut di dalamnya.

## Status v5

**V5 SELESAI — BELUM submit, menunggu Viper re-check + 4 otak +
koordinator.** Tidak ada submit, bundle, atau repo GitHub yang dibuat
(larangan brief). Perubahan v5: 1 file kode + 4 screenshot.
