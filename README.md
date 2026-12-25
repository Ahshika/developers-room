# THE DEVELOPER'S ROOM

**FROM ONE SCAN TO A WORLD OF POSSIBILITIES.**

A cinematic 3D entry into the portfolio of Ahmed Hassan Mostafa:

1. A QR code opens the URL.
2. A spaceship crosses space, dives at a violet world and comes down over a neon city built from the QR code itself.
3. It hovers over an empty spot, a blue beam reaches the ground, and an astronaut floats down inside it.
4. The astronaut walks through a glowing door, the camera follows, and the last frame is the first frame of the real portfolio at https://ahshika.github.io/.

> **Status (2026-12-25): intro on, with a new film.** The first film (a developer in his room) was switched off on 2026-12-19 because the redesigned portfolio, *ah://cosmos*, no longer matched it. The new film was made for *ah://cosmos*. Opening the link always plays the film; only Back from the portfolio shows the ending panel. The portfolio's own address starts with the film too (its `intro-gate.js`). To send the QR straight to the portfolio again, set `intro.enabled: false` in [`src/config/experience.config.ts`](src/config/experience.config.ts). See [`docs/testing/NEW_INTRO_REPORT.md`](docs/testing/NEW_INTRO_REPORT.md).
>
> **Status: Phase 3.** The intro is a pre-rendered Blender video (landscape and portrait). The first film is described in [`docs/testing/PHASE3_REPORT.md`](docs/testing/PHASE3_REPORT.md). The real-time 3D prototype from Phase 2 is still available with `mode: '3d'`.

## The current film

The scenes, the soundtrack and the encoding are scripted (Blender 5.2, Python, FFmpeg). The scripts are kept on the owner's machine, not in this repository. Files used by the site, in `public/media/`: `intro-{landscape,portrait}.{webm,mp4}`, a poster (first frame) and an end frame (`intro-end-*.jpg`, shown by the hand-off overlay). If the film is re-cut, update `video.beats` and `video.calm` in the config.

## Rebuilding the first film (Blender 5.2, scripted; no longer shipped)

```bash
python -I tools/fetch_polyhaven.py blender/sources/polyhaven
```

```bash
"D:/Programs/Blender/blender.exe" --background --factory-startup --python tools/blender/build_character_ch06.py -- blender/character.fbx "blender/incoming/Pirate By P. Konstantinov@Typing.fbx" blender/work/character_ch06.blend
```

```bash
"D:/Programs/Blender/blender.exe" --background --factory-startup --python tools/blender/build_room.py -- blender/work/character_ch06.blend blender/sources/polyhaven blender/work/room.blend
```

```bash
python -I tools/calibrate_grid.py landscape
```

Then build the story once per aspect:

```bash
DR_ASPECT=landscape DR_GRID_GAIN=2.41,2.187,1.977 "D:/Programs/Blender/blender.exe" --background --factory-startup --python tools/blender/build_story.py -- blender/work/room.blend "blender/incoming/Pirate By P. Konstantinov@Sitting Idle.fbx" "blender/incoming/Pirate By P. Konstantinov@Pointing.fbx" node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-600-normal.woff blender/work/story_landscape.blend
```

Render the frames (resumable: finished frames are skipped), then encode them with FFmpeg into `public/media/story-{landscape,portrait}.{webm,mp4}`:

```bash
"D:/Programs/Blender/blender.exe" --background blender/work/story_landscape.blend --python tools/blender/render_frames.py -- blender/renders/final_landscape cycles 48 100 1-661
```

The Mixamo files (`blender/incoming`, `blender/*.fbx`) stay local and are git-ignored.

Stable URL (QR destination): `https://ahshika.github.io/developers-room/`.

## Requirements

- Node.js ≥ 22.12 (developed on 26.2)
- Python 3 (only for `tools/verify-layout.py`)
- Optional: Grafana k6 for `tests/performance`

## Install, run, build

```bash
npm install
```

```bash
npm run dev
```

The dev server runs at http://localhost:5173/developers-room/. The CSP is applied to builds only.

```bash
npm run build
```

```bash
npm run preview
```

The preview of the production build runs at http://localhost:4173/developers-room/.

## Test

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm test
```

```bash
npx playwright install chromium webkit firefox
```

```bash
npm run test:e2e
```

E2E runs against the preview server, so run `npm run build` first. The portfolio origin is stubbed in tests, so no traffic reaches the live site.

```bash
npm run verify:layout
```

```bash
k6 run -e SCENARIO=smoke tests/performance/static-delivery.k6.js
```

k6 only ever runs against the local preview server; the script refuses other hosts.

## Configuration: one file

Everything lives in [`src/config/experience.config.ts`](src/config/experience.config.ts):

- **`portfolioUrl`, `fallbackUrl`, `experienceEntryUrl`.** Change the destination here. It must be https and on `allowedNavigationOrigins` (an open-redirect guard). The QR code never needs to change.
- **`intro.enabled`** (false = go straight to the portfolio), **`skipEnabled`**, **`loadTimeoutMs`** and **`reducedMotionMode`** (`calm` or `skip`).
- **`timeline`**: every beat in seconds. `calmTimeline` holds the reduced-motion version.
- **`quality.presets`** (low / medium / high) and the `adaptive` DPR rules.
- **`text`**: the mandatory lines are validated to stay exact.

Room layout and camera shots are in [`src/config/layout.ts`](src/config/layout.ts), in metres. `validateConfig()` checks the configuration at start-up; an invalid configuration shows the fallback.

The texts and URLs in `index.html` are filled from this config at build time.

**Debug flags** (they cannot change where the visitor is sent):

| Flag | Values | Effect |
|---|---|---|
| `?quality=` | `low`, `medium`, `high` | forces a quality preset |
| `?speed=` | 0.25–8 | timeline speed |
| `?pauseAt=` | seconds | freezes the intro at that second |

## Replacing assets

Placeholders are built in `src/experience/environment/Room.ts` and `src/experience/character/Mannequin.ts`. The final character must implement `CharacterController` (`src/experience/character/CharacterController.ts`), the same contract the timeline already drives. Asset rules (origins on the floor, exact screen size, budgets) are in [`docs/ASSET_INVENTORY.md`](docs/ASSET_INVENTORY.md).

## Docs

| Document | Contents |
|---|---|
| [`docs/PROJECT_AUDIT.md`](docs/PROJECT_AUDIT.md) | the existing portfolio and the toolchain |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | system design and Phase 2 changes (§0) |
| [`docs/STORYBOARD.md`](docs/STORYBOARD.md) | layout, shots, timeline, animation, lighting |
| [`docs/ASSET_INVENTORY.md`](docs/ASSET_INVENTORY.md) | assets, budgets, sources |
| [`docs/PERFORMANCE_PLAN.md`](docs/PERFORMANCE_PLAN.md) | performance targets |
| [`docs/testing/PERFORMANCE_REPORT.md`](docs/testing/PERFORMANCE_REPORT.md) | measured performance results |
| [`docs/REFERENCE_ANALYSIS.md`](docs/REFERENCE_ANALYSIS.md) | what was taken from the reference video |
| [`LICENSES.md`](LICENSES.md) | licences |

## Deployment and QR

**Live:** https://ahshika.github.io/developers-room/ (repo `Ahshika/developers-room`).

Every push to `main` runs lint, the unit tests and the build in GitHub Actions, then deploys `dist/` to GitHub Pages ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)). Every push requires the owner's confirmation.

The QR code is in [`qr/`](qr/), as `developers-room-qr.svg` for print and `developers-room-qr.png` (1024 px). To regenerate it from `experienceEntryUrl`, run the command below; it decodes the PNG to check it.

```bash
npm run qr
```

The QR points at the stable entry URL. To change the destination, edit `portfolioUrl` in the config; the QR stays the same.
